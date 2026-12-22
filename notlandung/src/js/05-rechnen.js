// Rechenkern: Gelände (orbe-data.js), Gleitpolare der Cessna 172S, Wind, Felder und Hindernisse, Flug als Zeitreihe (Autopilot oder
// eigene Hand, beide mit derselben Funktion step), Volte per Suche auf den Aufsetzpunkt, Übungsfragen.
// Ohne Browser prüfbar: node notlandung/src/pruefen.js
// Lage in km: x nach Osten, z nach Süden, Ursprung LV95 2 536 500 / 1 176 500. Höhen in ft über Meer, Gelände in km.
const FTK = 0.0003048, KTM = 0.514444, G0 = 9.81;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const _cl = (v, a, b) => Math.max(a, Math.min(b, v)), _D = Math.PI / 180;
const w180 = a => ((a + 180) % 360 + 360) % 360 - 180, w360 = a => (a % 360 + 360) % 360;
const sstep = (a, b, v) => { const u = _cl((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/* ---------- Gelände ---------- */
const GEO = (typeof window !== 'undefined' ? window : globalThis).ORBE;
const _bin = b => typeof atob === 'function' ? atob(b) : Buffer.from(b, 'base64').toString('latin1');
function unpack(o) {                                   // Dezimeter → km
  const s = _bin(o.b), n = o.n, H = new Float32Array(n * n), I = new Int32Array(n * n); let k = 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const p = i && j ? I[j * n + i - 1] + I[(j - 1) * n + i] - I[(j - 1) * n + i - 1] : i ? I[j * n + i - 1] : j ? I[(j - 1) * n + i] : 0; let d = s.charCodeAt(k++);
    if (d === 127) { d = (s.charCodeAt(k) << 8 | s.charCodeAt(k + 1)) - 32768; k += 2; } else if (d > 127) d -= 256;
    I[j * n + i] = p + d;
  }
  for (let i = 0; i < n * n; i++) H[i] = I[i] / 10000;
  return { H, n, x0: o.x0, z0: o.z0, d: o.d };
}
const bil = (R, x, z) => { const u = _cl((x - R.x0) / R.d, 0, R.n - 1.001), v = _cl((z - R.z0) / R.d, 0, R.n - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * R.n + i; return (R.H[k] * (1 - a) + R.H[k + 1] * a) * (1 - b) + (R.H[k + R.n] * (1 - a) + R.H[k + R.n + 1] * a) * b; };
const HI = unpack(GEO.in), HO = unpack(GEO.out);
const bits = b => { const s = _bin(b), A = new Uint8Array(360000); for (let i = 0; i < 360000; i++) A[i] = s.charCodeAt(i >> 3) >> (7 - (i & 7)) & 1; return A; };
const WALD = bits(GEO.wald), SEE = bits(GEO.see), LAKE_FT = 1407;
const bitAt = (A, x, z) => { const i = Math.floor((x + 9) / 0.03), j = Math.floor((z + 9) / 0.03); return i >= 0 && j >= 0 && i < 600 && j < 600 ? A[j * 600 + i] : 0; };

/* ---------- Felder: Ecken aus dem Luftbild, dir = Landerichtung längs des Feldes (Grad), surf = Oberfläche ----------
   Lage und Umriss sind echt, die Oberfläche und die Stromleitung hat das Modell festgelegt. */
const FIELDS = {
  meadow: { n: 'Long meadow', c: [[-5.238, 4.425], [-4.915, 4.425], [-4.945, 4.985], [-5.262, 4.915]], dir: 183, surf: 'grass', side: -1 },
  plough: { n: 'Ploughed field', c: [[-4.872, 4.40], [-4.612, 4.375], [-4.60, 4.94], [-4.905, 4.86]], dir: 183, surf: 'plough', side: -1 },
  crop: { n: 'Tall maize', c: [[-4.825, 3.935], [-4.61, 3.84], [-4.605, 4.32], [-4.86, 4.385]], dir: 183, surf: 'crop', side: -1 },
  strip: { n: 'Short strip', c: [[-3.932, 4.222], [-3.842, 4.246], [-3.912, 4.515], [-3.998, 4.488]], dir: 196, surf: 'stubble', side: 1 },
  wide: { n: 'Stubble field', c: [[-3.819, 3.52], [-3.44, 3.872], [-3.485, 4.044], [-3.93, 3.906]], dir: 196, surf: 'stubble', side: 1 },
  slope: { n: 'Sloping pasture', c: [[-1.955, 3.765], [-1.375, 3.982], [-1.475, 4.205], [-2.022, 4.007]], dir: 110, surf: 'grass', side: 1 },
  ahead: { n: 'Field ahead', c: [[-2.095, -0.965], [-1.42, -1.405], [-1.19, -1.235], [-1.9, -0.88]], dir: 240, surf: 'firm', side: 1 },
};
const RWY = { a: { x: 0.125, z: -2.510 }, b: { x: 0.765, z: -3.095 }, w: 0.009, ft: 1421 };   // 04 bei a, 22 bei b
RWY.hdg = Math.atan2(RWY.b.x - RWY.a.x, -(RWY.b.z - RWY.a.z)) / _D; RWY.len = dist(RWY.a, RWY.b);
const SURF = {                                         // Bremswirkung (Teil von g); aus dem Handbuch: 575 ft Rollstrecke, Gras +45 %
  runway: { n: 'runway', mu: 0.165 }, grass: { n: 'short, dry grass', mu: 0.115 }, firm: { n: 'firm bare soil', mu: 0.14 }, stubble: { n: 'stubble', mu: 0.135 },
  plough: { n: 'soft ploughed soil', mu: 0.42 }, crop: { n: 'tall maize', mu: 0.6 }, field: { n: 'another field', mu: 0.15 }, water: { n: 'water', mu: 0.85 }, trees: { n: 'trees', mu: 1 },
};
const inPoly = (c, x, z) => { let r = false; for (let i = 0, j = c.length - 1; i < c.length; j = i++) if ((c[i][1] > z) !== (c[j][1] > z) && x < (c[j][0] - c[i][0]) * (z - c[i][1]) / (c[j][1] - c[i][1]) + c[i][0]) r = !r; return r; };
for (const k in FIELDS) {
  const F = FIELDS[k]; F.k = k; F.x = F.c.reduce((s, p) => s + p[0], 0) / 4; F.z = F.c.reduce((s, p) => s + p[1], 0) / 4;
  // Länge durch die Mitte in Landerichtung
  const u = Math.sin(F.dir * _D), v = -Math.cos(F.dir * _D); let a = 0, b = 0; while (inPoly(F.c, F.x + u * a, F.z + v * a)) a += 0.002; while (inPoly(F.c, F.x - u * b, F.z - v * b)) b += 0.002;
  F.t0 = -b; F.t1 = a; F.len = a + b;
}
// Felder und Piste als schiefe Ebene ins Gelände legen (das Höhenmodell ist dort nicht genau genug)
(function eben() {
  const S = Object.values(FIELDS).map(F => ({ c: F.c, x: F.x, z: F.z, r: 0.5 })); S.push({ c: [[0.03, -2.50], [0.72, -3.16], [0.84, -3.03], [0.17, -2.40]], x: 0.445, z: -2.8, r: 0.6 });
  for (const s of S) {
    const P = []; for (let j = 0; j < HI.n; j++) for (let i = 0; i < HI.n; i++) { const x = HI.x0 + i * HI.d, z = HI.z0 + j * HI.d; if (inPoly(s.c, x, z)) P.push([x - s.x, z - s.z, HI.H[j * HI.n + i]]); }
    let sx = 0, sz = 0, sh = 0, xx = 0, zz = 0, xz = 0, xh = 0, zh = 0; for (const [x, z, h] of P) { sx += x; sz += z; sh += h; } const n = P.length; sx /= n; sz /= n; sh /= n; for (const [x, z, h] of P) { xx += (x - sx) ** 2; zz += (z - sz) ** 2; xz += (x - sx) * (z - sz); xh += (x - sx) * (h - sh); zh += (z - sz) * (h - sh); }
    const D = xx * zz - xz * xz, gx = (xh * zz - zh * xz) / D, gz = (zh * xx - xh * xz) / D, near = (x, z) => { let d = 9; for (let i = 0; i < s.c.length; i++) { const a = s.c[i], b = s.c[(i + 1) % s.c.length], ex = b[0] - a[0], ez = b[1] - a[1], t = _cl(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez), 0, 1); d = Math.min(d, Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t)); } return d; };
    s.gx = gx; s.gz = gz;
    for (let j = 0; j < HI.n; j++) for (let i = 0; i < HI.n; i++) { const x = HI.x0 + i * HI.d, z = HI.z0 + j * HI.d; if (Math.hypot(x - s.x, z - s.z) > 0.9) continue; const e = inPoly(s.c, x, z) ? 0 : near(x, z), k = 1 - sstep(0.04, 0.11, e); if (k > 0) { const c = j * HI.n + i; HI.H[c] += (sh + (x - s.x - sx) * gx + (z - s.z - sz) * gz - HI.H[c]) * k; } }
  }
  FIELDS.slope.up = 100 * (S[5].gx * Math.sin(110 * _D) - S[5].gz * Math.cos(110 * _D));
  // See: eben auf 429 m; Rand innen = aussen
  for (let j = 0; j < HI.n; j++) for (let i = 0; i < HI.n; i++) { const x = HI.x0 + i * HI.d, z = HI.z0 + j * HI.d, c = j * HI.n + i; if (bitAt(SEE, x, z)) HI.H[c] = LAKE_FT * FTK; const e = Math.min(i, j, HI.n - 1 - i, HI.n - 1 - j); if (e < 14) HI.H[c] += (bil(HO, x, z) - HI.H[c]) * (1 - e / 14); }
})();
const hAt = (x, z) => Math.abs(x) < 9 && Math.abs(z) < 9 ? bil(HI, x, z) : bil(HO, x, z);
const gFt = (x, z) => hAt(x, z) / FTK;

/* ---------- Hindernisse: Baumreihen [ax, az, bx, bz, Höhe m], Stromleitung ---------- */
const ROWS = [
  [-5.155, 3.42, -5.17, 3.68, 18], [-5.17, 3.68, -5.215, 4.12, 18], [-5.215, 4.12, -5.262, 4.55, 18], [-5.262, 4.55, -5.312, 5.0, 18],
  [-4.845, 3.96, -4.89, 4.40, 17], [-4.89, 4.40, -4.965, 5.07, 17], [-4.58, 4.04, -4.56, 5.2, 20], [-4.58, 4.04, -4.18, 4.155, 18],
  [-5.31, 5.01, -4.96, 5.09, 18], [-4.96, 5.09, -4.58, 5.19, 18], [-5.0, 3.62, -5.03, 4.04, 7], [-5.23, 4.318, -4.90, 4.40, 3.5], [-4.86, 4.40, -4.61, 4.335, 4],
];
const LINE = { p: [[-4.47, 3.36], [-4.08, 3.825], [-3.69, 4.455], [-3.40, 4.93]], h: 34, sag: 9 };   // Mast 34 m, tiefster Draht 25 m
const segD = (a, b, c, d, x, z) => { const ex = c - a, ez = d - b, t = _cl(((x - a) * ex + (z - b) * ez) / (ex * ex + ez * ez), 0, 1); return [Math.hypot(x - a - ex * t, z - b - ez * t), t]; };
function obstacle(x, z, aglM, wires) {
  if (aglM > 40) return ''; for (const r of ROWS) if (aglM < r[4] && segD(r[0], r[1], r[2], r[3], x, z)[0] < (r[4] > 10 ? 0.011 : 0.007)) return r[4] > 10 ? 'trees' : 'hedge';
  if (wires) for (let i = 0; i < LINE.p.length - 1; i++) { const [d, t] = segD(...LINE.p[i], ...LINE.p[i + 1], x, z), h = LINE.h - LINE.sag * 4 * t * (1 - t); if (d < 0.012 && aglM < h && aglM > h - 9) return 'wires'; }
  return aglM < 16 && bitAt(WALD, x, z) && !Object.values(FIELDS).some(F => inPoly(F.c, x, z)) && !(x > -5.35 && x < -4.5 && z > 3.4 && z < 5.2) ? 'trees' : '';
}
function onRwy(x, z) { const [d] = segD(RWY.a.x, RWY.a.z, RWY.b.x, RWY.b.z, x, z); return d < 0.012; }
function surfAt(x, z, over) {
  if (onRwy(x, z)) return 'runway'; if (bitAt(SEE, x, z)) return 'water'; for (const k in FIELDS) if (inPoly(FIELDS[k].c, x, z)) return over && over.k === k ? over.surf : FIELDS[k].surf; return bitAt(WALD, x, z) && !(x > -5.35 && x < -4.5 && z > 3.4 && z < 5.2) ? 'trees' : 'field';
}

/* ---------- Gleiten der Cessna 172S: 68 kt bei 2,550 lb, rund 1.5 NM je 1,000 ft (Gleitzahl 9.1), Propeller dreht im Fahrtwind ---------- */
const MTOW = 2550, LD = 9.1, FL_CD = { 0: 0, 10: 0.02, 20: 0.052, 30: 0.088 }, SLIP_CD = 0.075;
const vBest = m => 68 * Math.sqrt((m || MTOW) / MTOW), vMinSink = m => vBest(m) / Math.pow(3, 0.25);
const flapCd = f => { const a = Math.floor(_cl(f, 0, 29.99) / 10) * 10; return FL_CD[a] + (FL_CD[a + 10] - FL_CD[a]) * (f - a) / 10; };
const VS0 = f => 48 - 8 * Math.min(1, f / 25);                                     // Überziehgeschwindigkeit in KIAS: 48 ohne, 40 mit vollen Klappen
const nz = b => 1 / Math.cos(b * _D), stallV = (f, b, m) => VS0(f) * Math.sqrt(nz(b || 0) * (m || MTOW) / MTOW);
// Widerstand durch Gewicht
const dragW = (ias, o) => { const q = Math.pow(ias / vBest(o.m), 2), n = nz(o.bank || 0); return 0.5 / LD * (q * (o.stop ? 0.8 : 1) + n * n / q) + (flapCd(o.flap || 0) + (o.slip ? SLIP_CD : 0)) * Math.pow(ias / 68, 2); };
const isaT = ft => 15 - 1.98 * ft / 1000, sigma = da => Math.pow(1 - 6.8756e-6 * da, 4.2559), tasOf = (ias, ft) => ias / Math.sqrt(sigma(ft));
const sinkOf = (ias, ft, o) => dragW(ias, o || {}) * tasOf(ias, ft) * 101.27;     // ft/min
const glideOver = (ias, ft, hw, o) => (tasOf(ias, ft) - hw) * 101.27 / sinkOf(ias, ft, o);   // über Grund, hw = Gegenwind kt
const turnR = (tas, bank) => Math.pow(tas * KTM, 2) / (G0 * Math.tan(bank * _D)) / 1000;     // km
const orbitLoss = (ias, ft, bank) => { const v = tasOf(ias, ft); return 2 * Math.PI * v * KTM / (G0 * Math.tan(bank * _D)) / 60 * sinkOf(ias, ft, { bank }); };   // ft je Vollkreis
// Reichweite in Richtung trk (Grad) von ft bis auf Höhe zu, in km
function reach(ft, to, trk, W, ias, o) {
  const m = (ft + to) / 2, v = tasOf(ias, m), wx = W ? -Math.sin(W.wd * _D) * W.ws : 0, wz = W ? Math.cos(W.wd * _D) * W.ws : 0, ux = Math.sin(trk * _D), uz = -Math.cos(trk * _D), al = wx * ux + wz * uz, cr = wx * -uz + wz * ux;
  const gs = al + Math.sqrt(Math.max(0, v * v - cr * cr)); return Math.max(0, gs * KTM * (ft - to) / sinkOf(ias, m, o) * 60 / 1000);
}
const windAt = (aglFt, W) => { const s = W.ws * (0.62 + 0.38 * sstep(0, 900, aglFt)); return { s, u: -Math.sin(W.wd * _D) * s, v: Math.cos(W.wd * _D) * s }; };   // am Boden schwächer

/* ---------- Ein Zeitschritt; s: Zustand, c: Befehl { bank, ias, flap, slip }, E: Umgebung { W, m, wires, over, target, stop } ---------- */
const FLARE = 21;                                      // ft über Grund: Abfangen
function start(o) { return Object.assign({ x: 0, z: 0, ft: 4000, g: 0, hdg: 0, trk: 0, bank: 0, ias: 105, tas: 105, gs: 105, vs: 0, flap: 0, slip: false, ph: 'cruise', on: 'air', t: 0, pow: 1, td: null, end: '', pitch: 2, roll: 0 }, o); }
function step(s, c, E, dt) {
  s.t += dt; s.g = gFt(s.x, s.z); const agl = s.ft - s.g, w = windAt(agl, E.W); let vs = 0, vx, vz;
  s.flap += _cl((c.flap || 0) - s.flap, -4 * dt, 4 * dt); s.slip = !!c.slip && s.on === 'air';
  if (s.on === 'air' || s.on === 'flare') {
    const o = { m: E.m, bank: s.bank, flap: s.flap, slip: s.slip, stop: E.stop && !s.pow };
    if (s.on === 'air' && !s.pow && agl < FLARE && s.vs < 0) { s.on = 'flare'; s.fl = Math.max(4, -s.vs / 60); }
    const V = stallV(s.flap, s.bank, E.m); let bk = s.on === 'flare' ? 0 : c.bank || 0; s.bank += _cl(bk - s.bank, -20 * dt, 20 * dt);
    s.tas = tasOf(s.ias, s.ft); s.hdg = w360(s.hdg + G0 * Math.tan(s.bank * _D) / (s.tas * KTM) / _D * dt);
    if (s.on === 'flare') {
      const h0 = s.hdg * _D, sl = (hAt(s.x + Math.sin(h0) * 0.03, s.z - Math.cos(h0) * 0.03) - s.g * FTK) / 0.03, fs = _cl(0.55 + 0.5 * Math.max(0, agl), 0.55, s.fl); s.ias -= (dragW(s.ias, o) * 0.8 + sl) * G0 / KTM * dt;   // dem Boden folgen, Fahrt abbauen
      if (s.ias < VS0(s.flap) + 1) { s.ias = VS0(s.flap) + 1; vs = -6 * 60; } else vs = -fs * 60; vs += sl * s.tas * 101.27;
    } else {
      const a = s.pow && c.climb ? 0 : _cl((c.ias - s.ias) * 0.4, s.ias > 75 ? -Math.max(2.3, dragW(s.ias, o) * G0 / KTM) : -2.3, 2.3);   // Überfahrt: Höhe halten, bis die Gleitfahrt da ist
      s.ias += a * dt;
      if (s.pow) vs = c.climb || 0; else vs = _cl(-sinkOf(s.ias, s.ft, o) - s.tas * a * KTM * KTM / G0 * 196.85, -3500, 1500);
      if (!s.pow && s.ias < V) { s.stall = true; vs -= 900 + 260 * (V - s.ias); } else s.stall = false;
    }
    vx = Math.sin(s.hdg * _D) * s.tas + w.u; vz = -Math.cos(s.hdg * _D) * s.tas + w.v; s.gs = Math.hypot(vx, vz); s.trk = w360(Math.atan2(vx, -vz) / _D); s.vs = vs;
    const pt = s.on === 'flare' ? _cl(3 + (V + 14 - s.ias) * 0.5, 1, 9) : _cl(Math.atan2(vs / 101.27, s.tas) / _D + _cl(9.5 * Math.pow(60 / s.ias, 2) - 4 - s.flap * 0.11, -8, 14), -16, 13); s.pitch += _cl(pt - s.pitch, -9 * dt, 9 * dt);
  } else {                                             // am Boden rollen
    const sf = surfAt(s.x, s.z, E.over), mu = SURF[sf].mu, u = Math.sin(s.trk * _D), v = -Math.cos(s.trk * _D), sl = (hAt(s.x + u * 0.02, s.z + v * 0.02) - hAt(s.x - u * 0.02, s.z - v * 0.02)) / 0.04;
    if (E.F && s.td && !s.out && s.surf === E.surf0 && sf !== s.surf) { s.out = Math.round(s.gs); } s.surf = sf;
    if (s.pow) s.gs += 1.9 * dt / KTM; else s.gs = Math.max(0, s.gs - G0 * _cl(mu + sl, 0.02, 1.2) / KTM * dt); if (!s.pow && (sf === 'plough' || sf === 'crop') && s.gs > 6) s.nose = 1;
    vx = u * s.gs; vz = v * s.gs; s.ias = Math.max(0, s.gs - (w.u * u + w.v * v)); s.tas = s.ias; s.bank *= Math.max(0, 1 - 4 * dt); s.hdg = w360(s.hdg + w180(s.trk - s.hdg) * Math.min(1, 3 * dt)); vs = 0; s.vs = 0; s.pitch += ((s.nose ? -7 : s.pow ? 0 : 0.5) - s.pitch) * Math.min(1, 2.5 * dt);
    if (!s.pow && s.gs <= 0.4) { s.gs = 0; s.end = s.end || 'stop'; }
  }
  s.x += vx * KTM * dt / 1000; s.z += vz * KTM * dt / 1000; s.ft += vs / 60 * dt; s.g = gFt(s.x, s.z); const h = s.ft - s.g;
  if (s.on === 'air' || s.on === 'flare') {
    if (h <= 0.05) { s.ft = s.g; s.surf = surfAt(s.x, s.z, E.over); s.td = { x: s.x, z: s.z, gs: s.gs, ias: s.ias, vs, bank: s.bank, surf: s.surf, t: s.t, trk: s.trk }; if (s.surf === 'trees' || Math.abs(s.bank) > 14 || vs < -1150) { s.end = s.surf === 'trees' ? 'trees' : 'hard'; } s.on = 'ground'; }
    else if (!s.pow) { const ob = obstacle(s.x, s.z, h * 0.3048, E.wires); if (ob) s.end = ob; }
  } else { s.ft = s.g; const ob = obstacle(s.x, s.z, 1, false); if (ob && !s.pow && s.gs > 3) { s.end = ob; s.hitGs = s.gs; } }
  return s;
}

/* ---------- Zeitreihe ---------- */
const DT = 0.25, KEYS = ['t', 'x', 'z', 'ft', 'g', 'hdg', 'trk', 'bank', 'ias', 'tas', 'gs', 'vs', 'flap', 'pitch'];
function rec() { const R = { ph: [], on: [], slip: [], stall: [], fail: -1, s: null, res: null }; for (const k of KEYS) R[k] = []; return R; }
function push(R, s) { for (const k of KEYS) R[k].push(s[k]); R.ph.push(s.ph); R.on.push(s.on); R.slip.push(s.slip); R.stall.push(!!s.stall); }
// Lage im Feld: t in Landerichtung, q nach rechts, vom Zielpunkt aus (km)
const toF = (A, x, z) => { const u = Math.sin(A.dir * _D), v = -Math.cos(A.dir * _D), dx = x - A.x, dz = z - A.z; return { t: dx * u + dz * v, q: -dx * v + dz * u }; };
const frF = (A, t, q) => { const u = Math.sin(A.dir * _D), v = -Math.cos(A.dir * _D); return [A.x + u * t - v * q, A.z + v * t + u * q]; };
// Ergebnis lesen: wo aufgesetzt, wo gestanden, was im Weg
function result(s, E) {
  const F = E.F, r = { end: s.end, td: s.td, x: s.x, z: s.z, out: s.out || 0, hitGs: s.hitGs || 0, k: 'ok' }; if (F) { const A = { x: F.x, z: F.z, dir: E.dir }, a = E.b0, b = E.b1; r.tdT = s.td ? toF(A, s.td.x, s.td.z).t - a : null; r.left = b - toF(A, s.x, s.z).t; r.roll = s.td ? dist(s.td, s) : 0; r.inF = s.td ? inPoly(F.c, s.td.x, s.td.z) : false; r.stopIn = inPoly(F.c, s.x, s.z); }
  r.k = s.end === 'wires' ? 'wires' : s.end === 'trees' && !s.td ? 'trees' : s.end === 'hard' ? 'hard' : s.td && s.td.surf === 'trees' ? 'trees' : s.td && s.td.surf === 'water' ? 'water' : s.end === 'hedge' && !s.td ? 'short' : F && s.td && !r.inF ? (r.tdT < 0 ? 'short' : 'long') : s.out > 4 || s.end === 'trees' || s.end === 'hedge' ? 'over' : s.nose ? 'nose' : 'ok'; if (s.td && s.td.surf === 'runway' && r.k !== 'over') r.k = 'ok'; return r;
}
const spline = P => { const out = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.02)); for (let k = 0; k < n; k++) out.push({ x: a[0] + (b[0] - a[0]) * k / n, z: a[1] + (b[1] - a[1]) * k / n, i }); } const l = P[P.length - 1]; out.push({ x: l[0], z: l[1], i: P.length - 1 }); return out; };
// Bahn verfolgen: Kurs auf einen Punkt voraus, Wind eingerechnet
function follow(way, st, s, E, bank, look) {
  let m = 1e9, b = st.i; for (let j = st.i; j < Math.min(way.length, st.i + 40); j++) { const d = (way[j].x - s.x) ** 2 + (way[j].z - s.z) ** 2; if (d < m) { m = d; b = j; } } st.i = b;
  const p = way[Math.min(way.length - 1, b + Math.round((look || 0.24) / 0.02))], w = windAt(s.ft - s.g, E.W), want = Math.atan2(p.x - s.x, -(p.z - s.z)), cr = w.u * Math.cos(want) + w.v * Math.sin(want), h = want / _D - Math.asin(_cl(cr / s.tas, -0.7, 0.7)) / _D;
  return _cl(w180(h - s.hdg) * 1.7, -bank, bank);
}

/* ---------- Flug 1: Motorausfall im Reiseflug, Volte zum Feld ----------
   o: field, dir ('auto' = längs in den Wind), ft (Höhe am Ausfall über Meer), W, m, bank, aim (Anteil der Feldlänge), err ('', 'high', 'low'), fix, ias, wires, surf */
const START1 = { x: -2.35, z: 5.75, hdg: 318 };
function fieldEnv(o) {
  const F = FIELDS[o.field], d0 = F.dir, hw = d => o.W.ws * Math.cos(w180(o.W.wd - d) * _D), flip = o.dir === 'rev' ? true : o.dir === 'main' ? false : hw(d0) < -0.5, dir = w360(d0 + (flip ? 180 : 0)), b0 = flip ? -F.t1 : F.t0, b1 = flip ? -F.t0 : F.t1;
  const u = Math.sin(dir * _D), v = -Math.cos(dir * _D), t = b0 + (o.aim === undefined ? 1 / 3 : o.aim) * (b1 - b0);
  return { F, dir, b0, b1, flip, A: { x: F.x + u * t, z: F.z + v * t, dir }, W: o.W, m: o.m || MTOW, wires: !!o.wires, surf0: o.surf || F.surf, over: o.surf ? { k: o.field, surf: o.surf } : null, hw: hw(dir) };
}
const CRUISE = 14;                                     // s Reiseflug vor dem Ausfall
function run1(o, plan, dbg) {
  const E = plan.E, A = E.A, sd = plan.side, q0 = plan.q, R = rec(), P = (t, q) => frF(A, t, q * sd), S0 = o.start || START1;
  const f = { x: S0.x, z: S0.z }, s = start({ x: f.x - Math.sin(S0.hdg * _D) * CRUISE * 105 * KTM / 1000, z: f.z + Math.cos(S0.hdg * _D) * CRUISE * 105 * KTM / 1000, ft: o.ft, hdg: S0.hdg, trk: S0.hdg, ias: 100 });
  // Bahn: Ausfall → High Key → Low Key → Quer → Endteil
  const pts = [[f.x, f.z]], tag = ['glide'], add = (p, n) => { pts.push(p); tag.push(n); };
  if (plan.kind === 'hk') {
    add(P(0.75, q0 * 0.42), 'high');
    for (let k = 0; k < plan.orb; k++) for (let a = 30; a <= 360; a += 30) { const r = 0.27, c = P(0.75, q0 * 0.42 + r), b = a * _D; const T = A.dir * _D, u = Math.sin(T), v = -Math.cos(T); const tt = Math.sin(b) * r * -1, qq = -Math.cos(b) * r; add([c[0] + u * -tt * -1 - v * qq * sd, c[1] + v * -tt * -1 + u * qq * sd], 'orbit'); }
    add(P(0.7, q0 * 0.8), 'down'); add(P(0.45, q0), 'down');
  }
  if (plan.kind !== 'base') { add(P(0, q0), 'low'); add(P(-plan.xb, q0), 'base'); add(P(-plan.xb, 0), 'final'); } else { add(P(-plan.xb, q0 * 0.5), 'base'); add(P(-plan.xb, 0), 'final'); }
  add(P(0.9, 0), 'final'); const way = spline(pts), st = { i: 0 }, best = o.ias || vBest(E.m);
  for (let k = 0; k < 5200 && !s.end; k++) {
    const c = { bank: 0, ias: 100, flap: 0, slip: false }, seg = way[st.i].i, ph = tag[Math.min(tag.length - 1, seg + 1)], agl = s.ft - s.g;
    if (s.t < CRUISE) { s.ph = 'cruise'; } else {
      if (s.pow) { s.pow = 0; R.fail = R.t.length; }
      const tf = s.t - CRUISE; s.ph = s.on === 'flare' ? 'flare' : s.on === 'ground' ? 'roll' : tf < 9 ? 'react' : ph; c.ias = tf < 1.5 ? 100 : best;
      if (tf > 3) c.bank = follow(way, st, s, E, o.bank || 30, ph === 'final' ? 0.2 : 0.24);
      if (ph === 'base' || ph === 'final') { c.flap = 10; c.ias = Math.min(best, 66); } const fin = ph === 'final' && Math.abs(toF(A, s.x, s.z).q) < 0.13;
      if (fin && o.err !== 'low') { c.flap = plan.f20 === undefined || agl < plan.f20 ? 20 : 10; if (agl < 420) c.flap = 30; if (o.err === 'high' && o.fix === 'none') c.flap = 30; c.ias = 65; if (o.err === 'high' && o.fix === 'slip' && agl > 130) c.slip = true; if (o.err === 'high' && o.fix === 'slip') c.flap = 30; }
      if (o.err === 'low') { c.flap = 0; c.ias = best; if (o.fix === 'stretch' && (ph === 'final' || ph === 'base')) c.ias = 50; if (o.fix === 'cut' && fin && agl < 300) { c.flap = 30; c.ias = 65; } }
    }
    if (s.on === 'ground') c.flap = 30; step(s, c, E, DT); push(R, s);
  }
  R.s = s; R.E = E; R.plan = plan; R.res = result(s, E); R.way = way; return R;
}
const tdErr = (R) => { const p = R.res.td || R.s; return toF(R.E.A, p.x, p.z).t; };
function solve(o, E, base) {                           // Quer-Anflug so legen, dass am Zielpunkt aufgesetzt wird
  let a = base.kind === 'base' ? 0.45 : 0.25, b = 2.4, Ra = run1(o, { ...base, E, xb: a }), Rb = run1(o, { ...base, E, xb: b }); const goal = o.goal || 0; if (tdErr(Ra) < goal || tdErr(Rb) > goal) return null;
  let R = Ra; for (let k = 0; k < 13; k++) { const m = (a + b) / 2; R = run1(o, { ...base, E, xb: m }); if (tdErr(R) > goal) a = m; else b = m; if (Math.abs(tdErr(R) - goal) < 0.012) break; } return Math.abs(tdErr(R) - goal) < 0.09 ? R : null;
}
function flyField(o) {
  o = { W: { wd: 200, ws: 10 }, bank: 30, ft: 4000, err: '', fix: 'slip', ...o }; const E = fieldEnv(o), F = E.F, S0 = o.start || START1, sideOf = o.side || Math.sign(toF(E.A, S0.x, S0.z).q) || 1;
  const T = []; for (const side of [sideOf]) { for (const orb of [0, 1, 2, 3, 4, 5]) for (const q of [0.95, 1.15]) T.push({ kind: 'hk', orb, q, side }); T.push({ kind: 'lk', orb: 0, q: 0.95, side }); T.push({ kind: 'lk', orb: 0, q: 0.7, side }); T.push({ kind: 'base', orb: 0, q: 1.1, side }); T.push({ kind: 'base', orb: 0, q: 0.7, side }); }
  const o1 = o.err === 'high' ? { ...o, fix: 'slip' } : o.err === 'low' && o.fix !== 'cut' ? { ...o, err: '', fix: '' } : o; let best = null;
  for (const p of T) { const R = solve(o1, E, p); if (R && (R.plan.xb < 1.5 || p.kind === 'base')) { best = R; break; } if (R && !best) best = R; }
  if (!best) { const R = run1(o, { kind: 'base', orb: 0, q: 0.8, side: sideOf, E, xb: 0.7 }); R.noway = true; return R; }
  if (o.err === 'high' && o.fix !== 'slip') return run1(o, best.plan);
  if (o.err === 'low' && o.fix !== 'cut') { let xb = best.plan.xb, R; for (let k = 0; k < 40; k++) { R = run1({ ...o, fix: 'glide' }, { ...best.plan, xb }); if (tdErr(R) < E.b0 - toF({ x: E.F.x, z: E.F.z, dir: E.dir }, E.A.x, E.A.z).t + 0.05) break; xb += 0.04; } return o.fix === 'stretch' ? run1(o, { ...best.plan, xb }) : R; }
  return best;
}

/* ---------- Flug 2: geradeaus gleiten von Südwesten zum Flugplatz Yverdon (für Geschwindigkeit, Wind, Gewicht) ---------- */
const START2 = { x: -5.0, z: 5.7, ft: 5100, hdg: 32 };
function flyGlide(o) {
  const E = { W: o.W, m: o.m || MTOW, wires: false, F: null }, R = rec(), T = Math.atan2(RWY.a.x - START2.x, -(RWY.a.z - START2.z)) / _D, s = start({ x: START2.x, z: START2.z, ft: START2.ft, hdg: T, trk: T, ias: o.ias, pow: 0, ph: 'glide' }); R.fail = 0;
  const way = spline([[START2.x, START2.z], [RWY.a.x, RWY.a.z], [RWY.a.x + 0.61 * 0.4, RWY.a.z - 0.56 * 0.4], [RWY.b.x + 3.2, RWY.b.z - 3]]), st = { i: 0 };
  for (let k = 0; k < 4000 && !s.end; k++) { s.ph = s.on === 'air' ? 'glide' : s.on === 'flare' ? 'flare' : 'roll'; const c = { ias: o.ias, bank: follow(way, st, s, E, 25, 0.3), flap: 0 }; step(s, c, E, DT); push(R, s); }
  R.s = s; R.E = E; R.res = result(s, E); R.res.k = s.td && s.td.surf === 'runway' ? 'ok' : R.res.k === 'ok' ? 'short' : R.res.k; R.dist = dist(START2, s.td || s); R.home = dist(START2, RWY.a); return R;
}

/* ---------- Flug 3: Start auf der 22, Ausfall kurz nach dem Abheben. choice: 'ahead' | 'back' ---------- */
function flyEfato(o) {
  const mk = (f30, full, dog) => {
    const E = o.choice === 'back' ? { W: o.W, m: o.m || MTOW, F: null } : { ...fieldEnv({ field: 'ahead', dir: 'main', W: o.W, m: o.m, aim: 0.33 }) }, R = rec(), hd = w360(RWY.hdg + 180), s = start({ x: RWY.b.x - 0.02, z: RWY.b.z + 0.018, ft: gFt(RWY.b.x, RWY.b.z), hdg: hd, trk: hd, ias: 0, tas: 0, gs: 0, on: 'ground', ph: 'takeoff' });
    let tf = -1, back = 0; const way = o.choice === 'back' ? null : spline([[RWY.b.x, RWY.b.z], [-0.75, -1.72], ...(dog ? [[-0.95 - dog * 0.35, -1.52 - dog]] : []), [E.A.x + 0.35 * 0.87, E.A.z - 0.35 * 0.5], [E.A.x - 0.7 * 0.87, E.A.z + 0.7 * 0.5]]), st = { i: 0 }; const L = spline([[RWY.a.x - 0.8, RWY.a.z + 0.73], [RWY.a.x, RWY.a.z], [RWY.b.x + 0.4, RWY.b.z - 0.37]]), sb = { i: 0 };
    for (let k = 0; k < 3000 && !s.end; k++) {
      const agl = s.ft - s.g, c = { bank: 0, ias: 74, flap: 0 };
      if (tf < 0) {
        if (s.on === 'ground') { s.ph = 'takeoff'; if (s.ias >= 56) { s.on = 'air'; s.ias = 58; s.ft += 0.6; } } else { s.ph = 'climb'; c.climb = _cl((s.ias - 50) * 60, 0, 700); s.ias = Math.min(74, s.ias + 1.1 * DT); c.bank = _cl(w180(hd - s.hdg), -5, 5); if (agl >= o.agl) { tf = s.t; s.pow = 0; R.fail = R.t.length; } }
      } else {
        const e = s.t - tf; s.ph = s.on === 'flare' ? 'flare' : s.on === 'ground' ? 'roll' : e < 4 ? 'react' : o.choice === 'back' ? 'turnback' : 'ahead'; c.ias = o.choice === 'back' ? 70 : s.flap > 5 ? 65 : 70;
        if (e < 1.2) c.ias = 74;
        if (e > 4 && s.on === 'air') { if (o.choice === 'back') { if (!back) { const turn = Math.abs(w180(s.hdg - RWY.hdg)); c.bank = -45; if (turn < 24 && e > 9 || e > 26) back = 1; } else { c.bank = follow(L, sb, s, E, 35, 0.22); if (onRwy(s.x, s.z) && agl > 60) c.flap = 30; } if (agl < 60) c.bank = _cl(c.bank, -8, 8); } else { c.bank = follow(way, st, s, E, 25, 0.24); if (e > f30) c.flap = full; } }
      }
      step(s, c, E, DT); push(R, s);
    }
    R.s = s; R.E = E; R.res = result(s, E); if (o.choice === 'back') R.res.k = s.td && s.td.surf === 'runway' && !s.out ? 'ok' : ['trees', 'hard', 'wires'].includes(R.res.k) ? R.res.k : 'short'; return R;
  };
  if (o.choice === 'back') return mk(0, 0);
  let a = 4, b = 80; if (tdErr(mk(b, 30)) < 0) return mk(b, 30); let R; if (tdErr(mk(a, 30)) > 0) { let q = 9; for (const f of [8, 22, 36]) for (let d = -1.2; d < 1.6; d += 0.1) { const A = mk(f, 30, d), e = Math.abs(tdErr(A)) + (A.res.k === 'ok' ? 0 : 5); if (e < q) { q = e; R = A; } } return R; } for (let k = 0; k < 9; k++) { const m = (a + b) / 2; R = mk(m, 30); if (tdErr(R) < 0) a = m; else b = m; } return R;
}

/* ---------- Flug 4: Start auf der 04, Ausfall über der Stadt, Wasserung vor dem Strand ---------- */
const DITCH = { x: 3.35, z: -6.05, dir: 28 };
function flyLake(o) {
  const mk = (xb) => {
    const E = { W: o.W, m: o.m || MTOW, F: null, dir: DITCH.dir, A: DITCH }, R = rec(), hd = RWY.hdg, s = start({ x: 1.35, z: -3.62, ft: gFt(1.35, -3.62) + 900, hdg: hd, trk: hd, ias: 76, ph: 'climb' }); let tf = -1;
    const e = frF(DITCH, -xb, 0), way = spline([[1.35, -3.62], [2.05, -4.25], e, frF(DITCH, 0, 0), frF(DITCH, 1.5, 0)]), st = { i: 0 };
    for (let k = 0; k < 2400 && !s.end; k++) {
      const agl = s.ft - s.g, c = { bank: 0, ias: 76, flap: 0 }; if (tf < 0) { s.ph = 'climb'; c.climb = 650; c.bank = _cl(w180(hd - s.hdg), -5, 5); if (s.t > 12) { tf = s.t; s.pow = 0; R.fail = R.t.length; } }
      else { const q = s.t - tf; s.ph = s.on === 'flare' ? 'flare' : s.on === 'ground' ? 'roll' : q < 6 ? 'react' : 'water'; c.ias = agl < 450 ? 62 : 68; if (q > 3) c.bank = follow(way, st, s, E, 30, 0.24); if (agl < 450) c.flap = 20; if (agl < 250) c.flap = 30; }
      step(s, c, E, DT); push(R, s);
    }
    R.s = s; R.E = E; R.res = result(s, E); return R;
  };
  return mk(0.7);
}

/* ---------- Fragen: [Thema, Frage, [richtig, falsch …], Begründung] ---------- */
const QBANK = [
  ['glide', 'Which speed gives the longest glide distance in still air?', ['The speed for the best lift/drag ratio', 'The speed for minimum sink', 'The stalling speed plus 5 kt', 'The normal cruising speed'], 'Distance per height lost equals the lift/drag ratio, so its maximum gives the longest glide.'],
  ['glide', 'How does the speed for minimum sink compare with the best glide speed?', ['It is lower', 'It is higher', 'It is the same', 'It is higher only with flaps'], 'Minimum sink needs minimum power, which lies below the speed for minimum drag.'],
  ['glide', 'The aircraft is lighter than at maximum mass. In still air, what changes in the glide?', ['The best glide speed is lower, the distance is the same', 'The distance is longer at the same speed', 'The distance is shorter', 'Nothing changes'], 'The lift/drag ratio depends on angle of attack, not on mass. The same angle is reached at a lower speed.'],
  ['glide', 'You glide into a strong headwind. How do you get the best distance over the ground?', ['Fly a little faster than the still-air speed', 'Fly at minimum sink speed', 'Fly just above the stall', 'Extend 10° of flap'], 'A higher speed shortens the time in which the headwind holds you back.'],
  ['glide', 'You glide with a strong tailwind. Which speed gives the longest distance over the ground?', ['A little below the still-air best glide speed', 'Well above it', 'Exactly VNE', 'The speed makes no difference'], 'More time in the air lets the tailwind carry you further.'],
  ['glide', 'Glide ratio 9 : 1, height 3,000 ft, no wind. How far do you glide, about?', ['4.4 NM', '2.2 NM', '9 NM', '27 NM'], '3,000 × 9 = 27,000 ft. Divided by 6,076 ft that is 4.4 NM.'],
  ['glide', 'What does flap do to the glide?', ['It makes the path steeper', 'It makes the path flatter', 'It has no effect on the path', 'It increases the range'], 'Flaps add more drag than lift, so the lift/drag ratio falls and the path gets steeper.'],
  ['glide', 'Why does a turn cost height in the glide?', ['More lift is needed, so induced drag grows', 'The wing area gets smaller', 'The propeller stops', 'The mass increases'], 'In a bank the load factor is above 1. More lift means more induced drag and a higher rate of descent.'],
  ['glide', 'TAS 70 kt, headwind 20 kt, sink rate 750 ft/min. How far over the ground from 3,000 ft?', ['3.3 NM', '4.7 NM', '6.0 NM', '1.7 NM'], '3,000 ÷ 750 = 4 min. Ground speed 50 kt × 4/60 h = 3.3 NM.'],
  ['first', 'The engine stops in cruise. What do you do first?', ['Set the best glide attitude and trim', 'Send a MAYDAY', 'Read the restart checklist', 'Extend full flap'], 'Fly the aircraft first. Without speed control nothing else helps.'],
  ['first', 'What is the best glide speed in the Cessna 172S handbook (maximum mass, flaps up)?', ['68 KIAS', '48 KIAS', '85 KIAS', '105 KIAS'], 'Maximum glide 68 KIAS. Landing without power: 70 KIAS flaps up, 65 KIAS with flaps.'],
  ['first', 'You are at 105 kt when the engine fails. What do you do with the extra speed?', ['Convert it into height, then hold best glide', 'Push down to keep it', 'Use the brakes', 'Lower full flap at once'], 'Hold the nose up gently until the speed falls to best glide: you gain some height or distance.'],
  ['first', 'Which items belong to a restart attempt in the C172S?', ['Shutoff valve on, selector both, pump on, mixture rich, magnetos both', 'Master off, doors open, flaps full', 'Carburettor heat cold, mixture lean, pump off', 'Alternator off, avionics off, lights on'], 'Fuel, mixture and ignition. The C172S has fuel injection and so no carburettor heat.'],
  ['first', 'Which frequency and transponder code do you use in distress with no ATC contact?', ['121.5 MHz and 7700', '121.5 MHz and 7600', '123.45 MHz and 7700', '118.0 MHz and 7500'], '7700 is emergency, 7600 radio failure, 7500 unlawful interference.'],
  ['field', 'Two fields are the same size. Which direction do you prefer to land?', ['Into the wind', 'With the wind', 'Across the wind', 'It makes no difference'], 'Headwind lowers the ground speed and the energy, and shortens the ground roll.'],
  ['field', 'What is usually the best surface for a forced landing?', ['Short grass or stubble', 'A freshly ploughed field', 'A field of tall maize', 'A field with cattle'], 'Firm and even. Soft soil and tall crops can dig in the nose wheel and turn the aircraft over.'],
  ['field', 'You must land in a ploughed field. How?', ['Along the furrows', 'Across the furrows', 'At 45° to the furrows', 'As fast as possible'], 'Along the furrows the wheels meet no ridges.'],
  ['field', 'The best field has a clear slope and the wind is light. How do you land?', ['Uphill', 'Downhill', 'Along the contour, fast', 'Never on a slope'], 'Uphill the flare needs more pull but the roll is short. Downhill the aircraft floats and hardly stops.'],
  ['field', 'You see a row of pylons near the field. What do you assume?', ['There are wires, even if you cannot see them', 'There are no wires', 'The wires are on the ground', 'The wires are always below 5 m'], 'Wires are almost invisible from the air. The pylons and poles give them away.'],
  ['field', 'What shows the surface wind direction best during the glide?', ['Smoke from a chimney or fire', 'The shadow of the aircraft', 'The direction of the roads', 'The altimeter'], 'Smoke, ripples on water, moving crops, cloud shadows and your own drift.'],
  ['plan', 'What is the low key point?', ['About 1,000 ft above the field, abeam the aiming point', 'The threshold at 50 ft', 'The point where the engine failed', 'The end of the ground roll'], 'It is a checkpoint like downwind in the circuit: from here you judge the turn to base.'],
  ['plan', 'Where do you put the first aiming point in the field?', ['About one third into the field', 'On the near fence', 'In the last quarter', 'In the middle of the far hedge'], 'It protects against undershooting. When the field is assured, flap moves the touchdown towards the near end.'],
  ['plan', 'On final the aiming point moves up the windscreen at constant speed and attitude. What does it mean?', ['You will undershoot', 'You will overshoot', 'You are exactly on the path', 'The wind has stopped'], 'Moves up: you land short of it. Moves down: you overshoot. Stays: you will meet it.'],
  ['plan', 'You are too low on final without an engine. What is right?', ['Hold best glide, delay flap, take the nearest safe ground', 'Raise the nose to stretch the glide', 'Extend full flap', 'Turn back to downwind'], 'Below best glide speed drag rises: a raised nose shortens the glide and leads to a stall.'],
  ['plan', 'You are clearly too high on final. What helps?', ['Flaps, a sideslip or S-turns', 'Raising the nose to 50 kt', 'Diving at the field', 'Switching the master off'], 'They add drag or distance. A dive brings speed, and you float over the field.'],
  ['plan', 'When do you select full flap in a glide approach?', ['When you are sure to reach the field', 'At the low key point', 'Directly after the engine failure', 'Never'], 'Flap cannot be taken back without losing height.'],
  ['ground', 'Touchdown at 60 kt instead of 45 kt ground speed. How much more energy is there?', ['About 78 % more', 'About 33 % more', 'About 15 % more', 'Twice as much exactly'], 'Energy grows with speed squared: (60 ÷ 45)² = 1.78.'],
  ['ground', 'Why do you unlatch the doors before a forced landing?', ['A bent frame cannot jam them shut', 'To cool the cabin', 'To increase drag', 'To see better'], 'After a hard landing the frame may be bent.'],
  ['ground', 'Engine failure after take-off at 400 ft. What is the normal plan?', ['Lower the nose and land ahead', 'Turn back to the runway', 'Climb to 500 ft first', 'Try three restarts'], 'There is seldom enough height for the turn back, which needs more than 180°.'],
  ['ground', 'Why does a turn back to the runway need more than 180°?', ['The turn takes you off to the side of the centre line', 'The compass is wrong', 'The wind always blows from the side', 'The flaps are up'], 'After 180° you are one turn diameter beside the runway. You must turn on and then back.'],
  ['ground', 'You must ditch near a lake shore. Where?', ['Close to the shore or to a boat, along the swell', 'In the middle of the lake', 'Directly against high waves', 'As far from boats as possible'], 'Help and land are close. With a big swell land parallel to it.'],
];
function makeQuestion(R, type, last) {
  const pool = QBANK.filter(q => (!type || q[0] === type) && q[1] !== last), q = pool[Math.floor(R() * pool.length)], a = q[2].slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return { type: q[0], q: q[1], a, c: a.indexOf(q[2][0]), why: q[3] };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { FTK, KTM, DT, hAt, gFt, FIELDS, RWY, SURF, ROWS, LINE, DITCH, inPoly, obstacle, surfAt, bitAt, WALD, SEE, vBest, vMinSink, stallV, dragW, sinkOf, glideOver, orbitLoss, turnR, reach, tasOf, windAt, start, step, rec, push, result, flyField, flyGlide, flyEfato, flyLake, fieldEnv, toF, frF, QBANK, makeQuestion, rng, w180, w360, dist, HI };
