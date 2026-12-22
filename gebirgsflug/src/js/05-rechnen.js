// Rechenkern: Gelände (gotthard-data.js), Dichtehöhe und Leistung der Cessna 172S, Wind mit Auf- und Abwind am Hang, Talwind,
// Flüge als Zeitreihe (Verfolgung einer Bahn, Umkehrkurve), Übungsfragen. Ohne Browser prüfbar: node gebirgsflug/src/pruefen.js
// Lage in km: x nach Osten, z nach Süden, Ursprung LV95 2 686 500 / 1 157 500. Höhen in ft über Meer, Gelände in km.
const FTK = 0.0003048, KTM = 0.514444, G0 = 9.81;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const _cl = (v, a, b) => Math.max(a, Math.min(b, v)), _D = Math.PI / 180;
const w180 = a => ((a + 180) % 360 + 360) % 360 - 180, w360 = a => (a % 360 + 360) % 360;
const lerp2 = (a, b, u) => a + (b - a) * u;
const sstep = (a, b, v) => { const u = _cl((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/* ---------- Gelände ---------- */
const GEO = (typeof window !== 'undefined' ? window : globalThis).GOTTHARD;
function unpack(o) {
  const s = typeof atob === 'function' ? atob(o.b) : Buffer.from(o.b, 'base64').toString('latin1'), n = o.n, H = new Float32Array(n * n), I = new Int32Array(n * n); let k = 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const p = i && j ? I[j * n + i - 1] + I[(j - 1) * n + i] - I[(j - 1) * n + i - 1] : i ? I[j * n + i - 1] : j ? I[(j - 1) * n + i] : 0; let d = s.charCodeAt(k++);
    if (d === 127) { d = (s.charCodeAt(k) << 8 | s.charCodeAt(k + 1)) - 32768; k += 2; } else if (d > 127) d -= 256;
    I[j * n + i] = p + d;
  }
  for (let i = 0; i < n * n; i++) H[i] = I[i] / 1000;
  return { H, n, x0: o.x0, z0: o.z0, d: o.d };
}
const bil = (R, x, z) => { const u = _cl((x - R.x0) / R.d, 0, R.n - 1.001), v = _cl((z - R.z0) / R.d, 0, R.n - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * R.n + i; return (R.H[k] * (1 - a) + R.H[k + 1] * a) * (1 - b) + (R.H[k + R.n] * (1 - a) + R.H[k + R.n + 1] * a) * b; };
const HI = unpack(GEO.in), HO = unpack(GEO.out);
// Piste Ambrì (aus dem Luftbild): Westende, Ostende; das Gelände darunter wird zur Ebene mit dem Gefälle der Piste
const RW = { w: { x: 9.113, z: 5.344 }, e: { x: 10.487, z: 5.657 }, ft: 3214 };
(function flach() {
  const dx = RW.e.x - RW.w.x, dz = RW.e.z - RW.w.z, L = Math.hypot(dx, dz), hw = 0.985, he = 0.975;
  for (let j = 0; j < HI.n; j++) for (let i = 0; i < HI.n; i++) {
    const x = HI.x0 + i * HI.d, z = HI.z0 + j * HI.d, t = ((x - RW.w.x) * dx + (z - RW.w.z) * dz) / L, q = Math.abs((x - RW.w.x) * dz - (z - RW.w.z) * dx) / L;
    if (t < -0.25 || t > L + 0.25 || q > 0.22) continue;
    const k = (1 - sstep(0.07, 0.2, q)) * sstep(-0.24, -0.06, t) * (1 - sstep(L + 0.06, L + 0.24, t)), c = j * HI.n + i; HI.H[c] += (hw + (he - hw) * t / L - HI.H[c]) * k;
  }
  // Rand: innen und aussen gleich hoch (aussen 500 m, innen 40 m)
  for (let j = 0; j < HI.n; j++) for (let i = 0; i < HI.n; i++) { const e = Math.min(i, j, HI.n - 1 - i, HI.n - 1 - j); if (e > 12) continue; const c = j * HI.n + i; HI.H[c] += (bil(HO, HI.x0 + i * HI.d, HI.z0 + j * HI.d) - HI.H[c]) * (1 - e / 12); }
})();
const hAt = (x, z) => Math.abs(x) < 16 && Math.abs(z) < 16 ? bil(HI, x, z) : bil(HO, x, z);
const gFt = (x, z) => hAt(x, z) / FTK;
// geglättet (rund 700 m): so folgt die Luft dem Gelände
const HS = (() => {
  const d = 0.16, n = 201; let A = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) A[j * n + i] = hAt(-16 + i * d, -16 + j * d);
  for (let r = 0; r < 3; r++) for (const st of [1, n]) { const B = new Float32Array(n * n); for (let k = 0; k < n * n; k++) { let s = 0, m = 0; for (let q = -2; q <= 2; q++) { const c = k + q * st; if (c < 0 || c >= n * n || (st === 1 && Math.floor(c / n) !== Math.floor(k / n))) continue; s += A[c]; m++; } B[k] = s / m; } A = B; }
  return { H: A, n, x0: -16, z0: -16, d };
})();
const hS = (x, z) => bil(HS, x, z);
const PASS = { x: -0.44, z: 0.64, ft: 6909 };

/* ---------- Luft und Leistung ---------- */
const isaT = ft => 15 - 1.98 * ft / 1000;
const densAlt = (ft, dT) => ft + 118.8 * dT;                         // ft Dichtehöhe je Grad über ISA (Lehrbuch: 120)
const sigma = da => Math.pow(1 - 6.8756e-6 * da, 4.2559);
const tasOf = (ias, ft, dT) => ias / Math.sqrt(sigma(densAlt(ft, dT)));
// C172S: 730 ft/min auf Meereshöhe, 100 ft/min in 14,000 ft (Dienstgipfelhöhe), dazwischen linear mit der Dichtehöhe
const VY = 74, VS1 = 48, ROC0 = 730, CEIL = 14000;
const rocMax = (ft, dT) => ROC0 - (ROC0 - 100) * densAlt(ft, dT) / CEIL;
const nz = bank => 1 / Math.cos(bank * _D);
const roc = (ft, dT, bank, ias) => rocMax(ft, dT) - 340 * (nz(bank || 0) ** 2 - 1) - 250 * Math.pow(Math.max(0, (ias || VY) - 80) / 25, 2);
const turnR = (tas, bank) => Math.pow(tas * KTM, 2) / (G0 * Math.tan(bank * _D)) / 1000;      // km
const vsBank = bank => VS1 * Math.sqrt(nz(bank));
const toRoll = da => 960 * Math.pow(1.1, da / 1000), to50 = da => 1630 * Math.pow(1.1, da / 1000);   // ft, +10 % je 1,000 ft

/* ---------- Täler (Talweg bergauf) ---------- */
const VAL = {
  gott: [[1.3, -11.4], [1.75, -9.8], [1.9, -8.3], [1.2, -7.25], [0.45, -6.5], [0.33, -5.6], [0.15, -4.8], [-0.05, -4], [-0.3, -3.1], [-0.55, -2.2], [-0.62, -1.2], [-0.66, -0.2], [-0.44, 0.64]],
  unter: [[1.3, -11.4], [1.75, -9.8], [2.05, -8.5], [2.7, -7.75], [3.5, -7.45], [4.4, -7.25], [4.95, -6.82], [5.41, -6.37], [5.86, -5.71], [6.35, -5.12], [6.75, -4.6], [7.0, -4.1], [7.08, -3.5], [6.95, -3.0], [6.5, -2.8], [5.9, -2.72], [5.38, -2.9]],
  trem: [[3.0, 4.1], [2.4, 3.72], [1.7, 3.0], [1.0, 2.3], [0.5, 1.75], [0.1, 1.25], [-0.44, 0.64]],
  leve: [[15.5, 9.2], [13.2, 7.3], [11.3, 6.0], [9.6, 5.42], [8.2, 5.2], [6.8, 4.95], [5.4, 4.65], [4.2, 4.1], [2.6, 3.95], [0.6, 4.3], [-1.5, 5.0], [-3.6, 6.0], [-5.6, 7.1]],
  urs: [[1.2, -7.3], [0.1, -6.4], [-1.8, -5.6], [-3.6, -4.5], [-5.2, -3.7], [-7.5, -2.4]],
};
// Weg glatt (Catmull-Rom), Punkte alle 50 m, off = Versatz nach rechts (km oder Funktion des Anteils)
function road(P, off) {
  const out = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 0.05));
    for (let k = 0; k < n; k++) { const t = k / n, f = q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); out.push({ x: f(0), z: f(1) }); } }
  const l = P[P.length - 1]; out.push({ x: l[0], z: l[1] }); if (!off) return out;
  return out.map((p, i) => { const a = out[Math.max(0, i - 6)], b = out[Math.min(out.length - 1, i + 6)], L = Math.hypot(b.x - a.x, b.z - a.z) || 1, o = typeof off === 'function' ? off(p) : off; return { x: p.x - (b.z - a.z) / L * o, z: p.z + (b.x - a.x) / L * o }; });
}
const VROAD = ['gott', 'unter', 'trem', 'leve', 'urs'].map(k => road(VAL[k]));

/* ---------- Wind: u nach Osten, v nach Süden, w nach oben, alles in kt; W: { wd, ws, breeze } ---------- */
function windAt(x, z, ft, W) {
  const y = ft * FTK, agl = Math.max(0, y - hS(x, z)); let u = 0, v = 0, w = 0;
  if (W.ws) {
    const e = 0.12, gx = (hS(x + e, z) - hS(x - e, z)) / (2 * e), gz = (hS(x, z + e) - hS(x, z - e)) / (2 * e), q = Math.exp(-(Math.pow(x - PASS.x, 2) + Math.pow(z - PASS.z, 2)) / 1.1) * (1 - sstep(2.5, 3.1, y));
    const s = W.ws * lerp2(0.4 + 0.6 * sstep(0.05, 0.9, agl), 1.4, q);   // im Pass bis 40 % schneller als der Höhenwind
    u = -Math.sin(W.wd * _D) * s; v = Math.cos(W.wd * _D) * s; w = (u * gx + v * gz) * Math.exp(-agl / 1.1); if (w < 0) w *= 2; w = _cl(w, -14, 13);   // im Lee stärker als im Luv
  }
  if (W.breeze) {
    let b = null, bd = 9; for (const R of VROAD) for (let i = 0; i < R.length - 4; i += 4) { const d = Math.hypot(R[i].x - x, R[i].z - z); if (d < bd) { bd = d; b = [R[i], R[i + 4]]; } }
    const fl = hAt(b[0].x, b[0].z), up = W.breeze === 'day' ? 1 : -1, L = Math.hypot(b[1].x - b[0].x, b[1].z - b[0].z) || 1, high = Math.exp(-Math.pow(Math.max(0, y - fl) / (up > 0 ? 0.75 : 0.4), 2)), s = up * (up > 0 ? 13 : 6) * high * Math.exp(-Math.pow(bd / 1.3, 2));
    u += (b[1].x - b[0].x) / L * s; v += (b[1].z - b[0].z) / L * s;
    const e = 0.12, gx = (hS(x + e, z) - hS(x - e, z)) / (2 * e), gz = (hS(x, z + e) - hS(x, z - e)) / (2 * e), g = Math.hypot(gx, gz), a = Math.max(0, y - hAt(x, z)), sl = up * (up > 0 ? 6 : 3.5) * sstep(0.15, 0.5, g) * Math.exp(-Math.pow(a / 0.45, 2));
    if (g > 0.05) { u += gx / g * sl; v += gz / g * sl; w += sl * g * 0.9; }
    w -= up * 0.9 * (1 - sstep(0.12, 0.35, g)) * Math.exp(-Math.pow((a - 0.4) / 0.5, 2));                // Ausgleich in der Talmitte
  }
  return { u, v, w, fpm: w * 101.27 };
}

/* ---------- Flug als Zeitreihe ----------
   o: way, ft0, tgt(p, ft) → ft, ias(p, ft, tgt), W, dT, bank (normal), tphase(p) → Name,
      rev: { at(p, ft) → bool, bank, ias, dir (-1 links, 1 rechts, 0 = freiere Seite), tgt }, to: Start ab Piste, stop(p, ft) → bool                */
const DT = 0.5;
function fly(o) {
  let way = o.way, i = 0, p = { x: way[0].x, z: way[0].z }, ft = o.ft0, trk0 = Math.atan2(way[3].x - way[0].x, -(way[3].z - way[0].z)) / _D, hdg = w360(trk0), bank = 0, ias = o.ias0 || 85, mode = o.to ? 'to' : 'go', gs = 0, turned = 0, dir = 0, hd0 = 0, air = !o.to;
  const R = { T: [], X: [], Z: [], FT: [], G: [], HDG: [], TRK: [], BANK: [], IAS: [], TAS: [], GS: [], VS: [], W: [], WU: [], WV: [], PH: [], rev: -1, revEnd: -1, hit: -1, R: 0 };
  const roll = o.to ? toRoll(densAlt(ft, o.dT)) * FTK : 0;
  for (let k = 0; k < 9000; k++) {
    const gr = gFt(p.x, p.z), a = windAt(p.x, p.z, ft, o.W); let vs = 0, tas = tasOf(ias, ft, o.dT), vx, vz;
    if (mode === 'to') {
      gs = Math.min(tasOf(56, ft, o.dT) + 1, gs + DT * Math.pow(tasOf(55, ft, o.dT) * KTM, 2) / (2 * roll * 1000) / KTM); vx = Math.sin(hdg * _D) * gs; vz = -Math.cos(hdg * _D) * gs; ias = gs / tas * ias; tas = gs; ft = gr;
      if (dist(p, way[0]) >= roll) { mode = 'go'; ias = 58; }
    } else {
      while (i < way.length - 2 && dist(p, way[i + 1]) <= dist(p, way[i]) + 1e-6) i++;
      // Anvisierter Punkt 0.42 km voraus auf der Bahn
      let j = i, s = 0; while (j < way.length - 1 && s < 0.42) { s += dist(way[j], way[j + 1]); j++; }
      let cmd;
      if (mode === 'rev') { cmd = dir * o.rev.bank; turned = Math.abs(w180(hdg - hd0)); if (k - R.rev > 14 && turned > 165 || R.rev >= 0 && k - R.rev > 200) { mode = 'back'; R.revEnd = k; const b = way.slice(0, i + 1).reverse(); way = b.length > 30 ? b : [...b, ...road([[b[b.length - 1].x, b[b.length - 1].z], [b[b.length - 1].x, b[b.length - 1].z - 3]])]; i = 0; let m = 1e9; way.forEach((q, n) => { const d = dist(q, p); if (d < m) { m = d; i = n; } }); } }
      else {
        const want = Math.atan2(way[j].x - p.x, -(way[j].z - p.z)), cr = a.u * Math.cos(want) + a.v * Math.sin(want), h = want / _D - Math.asin(_cl(cr / tas, -0.6, 0.6)) / _D;
        cmd = _cl(w180(h - hdg) * 1.5, -o.bank, o.bank);
      }
      bank += _cl(cmd - bank, -14 * DT, 14 * DT);
      hdg = w360(hdg + G0 * Math.tan(bank * _D) / (tas * KTM) / _D * DT);
      const tg = (mode === 'rev' || mode === 'back') && o.rev.tgt ? o.rev.tgt : o.tgt(p, ft), wi = mode === 'rev' ? o.rev.ias : mode === 'back' ? 85 : o.ias(p, ft, tg);
      ias += _cl(wi - ias, -1.1 * DT, 1.1 * DT); const up = roc(ft, o.dT, bank, ias);
      vs = _cl((tg - ft) * 4 - a.fpm, -650, up) + a.fpm; if (ft - gr < 1500 && vs < 0 && tg > ft - 300 && a.fpm > -80) vs = Math.max(vs, 0);
      vx = Math.sin(hdg * _D) * tas + a.u; vz = -Math.cos(hdg * _D) * tas + a.v; gs = Math.hypot(vx, vz);
    }
    R.T.push(k * DT); R.X.push(p.x); R.Z.push(p.z); R.FT.push(ft); R.G.push(gr); R.HDG.push(hdg); R.TRK.push(w360(Math.atan2(vx, -vz) / _D)); R.BANK.push(bank); R.IAS.push(ias); R.TAS.push(tas); R.GS.push(gs); R.VS.push(vs); R.W.push(mode === 'to' ? 0 : a.fpm); R.WU.push(a.u); R.WV.push(a.v);
    R.PH.push(mode === 'go' ? o.phase(p, ft) : mode);
    if (mode === 'go' && o.rev && o.rev.at(p, ft)) {
      mode = 'rev'; R.rev = k; hd0 = hdg; const r = turnR(tasOf(o.rev.ias, ft, o.dT), o.rev.bank); R.R = r;
      const room = q => { let m = -1e9; for (let t = 0; t <= 180; t += 15) { const cx = p.x + Math.cos(hdg * _D) * q * r, cz = p.z + Math.sin(hdg * _D) * q * r, b = (hdg - q * 90 + q * t) * _D; m = Math.max(m, gFt(cx + Math.sin(b) * r, cz - Math.cos(b) * r)); } return m; };
      dir = o.rev.dir || (room(-1) <= room(1) ? -1 : 1); R.dir = dir;
    }
    if (ft - gr > 300) air = true;
    if (air && ft - gr < 90) { R.hit = k; break; }
    if (o.stop(p, ft, mode, i >= way.length - 3 || dist(p, way[way.length - 1]) < 0.35)) break;
    p = { x: p.x + vx * KTM * DT / 1000, z: p.z + vz * KTM * DT / 1000 }; if (mode !== 'to') ft += vs / 60 * DT;
  }
  return R;
}

/* ---------- Flug 1: über den Gotthardpass, von Göschenen nach Ambrì ---------- */
const REV_Z = -1.35;                               // Entscheidungspunkt: rund 2 km vor dem Pass
const SIDEK = 0.32;
function passWay(angle, side) {
  const N = VAL.gott.filter(p => p[1] < -3), s = side === 'left' ? -1 : side === 'mid' ? 0 : 1;
  const mid = angle === 45 ? [[-0.55, -2.4], [-1.02, -1.35], [-0.9, -0.35], [-0.3, 0.55], [0.45, 1.4]] : [[-0.6, -2.2], [-0.55, -1.2], [-0.5, -0.2], [-0.44, 0.64], [-0.2, 1.4]];
  const all = [...N, ...mid, [1.2, 2.4], [2.6, 3.7], [4.4, 4.3], [6.8, 4.95], [9.6, 5.42], [11.3, 6.0]];
  return road(all, p => s * SIDEK * sstep(-10.5, -8.5, p.z) * (1 - sstep(-3.6, -2.4, p.z)));
}
function flyPass(o) {
  const tgt = o.tgt || 9500;
  return fly({ way: passWay(o.angle, o.side), ft0: o.alt, dT: o.dT, W: o.W, bank: 28, ias0: 85,
    tgt: p => p.z > 1.6 ? 6000 : p.z < ENTRY_Z ? o.alt : Math.max(tgt, o.alt), ias: (p, ft, t) => ft < t - 60 ? 75 : 95,
    phase: p => p.z < -6.2 ? 'basin' : p.z < -3 ? 'valley' : p.z < PASS.z - 0.7 && p.x < 0.2 ? 'approach' : p.z < 1.5 && p.x < 0.9 ? 'pass' : 'south',
    rev: { at: (p, ft) => o.shut ? p.z > -2.9 : p.z > REV_Z && p.z < 0 && ft < PASS.ft + 500, bank: 35, ias: 75, dir: 0 }, stop: (p, ft, m, end) => end });
}
// Höhe am Taleingang (Hospental, z = -6): dort gilt die Regel
const ENTRY_Z = -6;
function entryFt(F) { const i = F.Z.findIndex(z => z > ENTRY_Z); return i < 0 ? null : F.FT[i]; }
function passFt(F) { let b = -1, m = 9; F.X.forEach((x, i) => { const d = Math.hypot(x - PASS.x, F.Z[i] - PASS.z); if (d < m) { m = d; b = i; } }); return m < 1.2 && F.rev < 0 && F.hit < 0 ? F.FT[b] : null; }

/* ---------- Flug 2: das falsche Tal (Unteralp) ---------- */
const TURNS = { early: [4.95, -6.82], mid: [5.86, -5.71], late: [6.85, -4.4] };
function flyDead(o) {
  const s = o.side === 'mid' ? 0 : o.side === 'left' ? -0.42 : 0.42, way = road(VAL.unter, p => s * sstep(2.4, 3.6, p.x)), at = TURNS[o.turn]; let near = 9, seen = false;
  return fly({ way, ft0: o.alt, dT: o.dT, W: o.W, bank: 28, ias0: 90, tgt: () => 9500, ias: () => o.ias,
    phase: p => p.x < 2.6 ? 'basin' : 'trap',
    rev: at ? { at: p => { const d = Math.hypot(p.x - at[0], p.z - at[1]); if (d < 0.7) seen = true; const r = seen && d > near; near = Math.min(near, d); return r; }, bank: o.bank, ias: o.ias, dir: s > 0 ? -1 : s < 0 ? 1 : 0, tgt: 8500 } : null, stop: (p, ft, m, end) => end || m === 'back' && p.x < 2.3 });
}

/* ---------- Flug 3: Start in Ambrì, im Tal kreisen, bis die Höhe reicht, dann nach Norden über den Pass ---------- */
function flyAmbri(o) {
  // Start auf der 11 nach Osten: dort ist das Tal am Boden am breitesten und fällt ab; Runden zwischen Piste und Osten, rechts am Hang
  const need = PASS.ft + 1000, L = [[RW.w.x + 0.03, RW.w.z + 0.0076], [RW.e.x, RW.e.z], [11.6, 6.2], [12.4, 6.75], [13.2, 7.4], [13.9, 8.0], [14.45, 8.3], [14.85, 8.05], [14.8, 7.65], [14.3, 7.5], [13.7, 7.55], [13.1, 7.15], [12.3, 6.5]];
  const loop = [[11.7, 6.05], [10.8, 5.42], [9.8, 5.15], [8.9, 5.0], [8.35, 5.2], [8.75, 5.52], [9.8, 5.85], [10.8, 6.12], [11.8, 6.6], [12.3, 6.65], [12.35, 6.3]];
  // Anzahl Runden aus dem Steigen: so lange im breiten Tal, bis die Höhe für den Pass reicht
  const make = n => { const P = [...L]; for (let k = 0; k < n; k++) P.push(...loop); P.push([11.7, 6.05], [10.8, 5.42], [9.8, 5.15], [8.9, 5.0], [7.5, 4.8], [6.0, 4.5], [4.8, 4.2], [3.6, 3.95], [2.6, 3.6], [1.9, 2.9], [1.0, 2.1], [0.2, 1.2], [-0.5, 0.4], [-0.62, -0.8], [-0.55, -2.2], [-0.2, -3.6], [0.3, -5.4], [1.1, -7.1]); return P; };
  const run = P => fly({ way: road(P), ft0: gFt(RW.w.x, RW.w.z), to: true, dT: o.dT, W: o.W, bank: 28, tgt: () => need + 600, ias: (p, ft, t) => ft < t - 60 ? VY : 95,
    phase: (p, ft) => p.x < 2.8 && p.z < 3.7 ? (p.z > 1.4 ? 'approach' : p.z > -0.4 ? 'pass' : 'north') : 'climb', rev: null, stop: (p, ft, m, end) => end });
  for (let n = 0; n < 9; n++) { const R = run(make(n)), i = R.X.findIndex((x, k) => R.PH[k] === 'approach'); if (i >= 0 && R.FT[i] >= need || o.loops === n) { R.loops = n; return R; } }
  const R = run(make(9)); R.loops = 9; return R;
}

/* ---------- Flug 4: durch die Leventina im Talwind ---------- */
function flyValley(o) {
  const s = o.side === 'mid' ? 0 : o.side === 'left' ? -0.6 : 0.6, way = road(VAL.leve.slice(1, 9), s);
  return fly({ way, ft0: o.alt, dT: o.dT, W: o.W, bank: 25, ias0: 90, tgt: () => o.alt, ias: () => 90, phase: () => 'leve', rev: null, stop: (p, ft, m, end) => end });
}

/* ---------- Fragen: [Thema, Frage, [richtig, falsch …], Begründung] ---------- */
const QBANK = [
  ['air', 'Aerodrome elevation 3,000 ft, QNH 1013, temperature 29 °C. What is the density altitude, about?', ['5,400 ft', '3,000 ft', '4,000 ft', '600 ft'], 'ISA at 3,000 ft is 9 °C. 20 °C above ISA × 120 ft = 2,400 ft more: 5,400 ft.'],
  ['air', 'Pressure altitude 8,000 ft, temperature ISA +15. What is the density altitude, about?', ['9,800 ft', '8,000 ft', '6,200 ft', '8,150 ft'], '15 × 120 ft = 1,800 ft. 8,000 + 1,800 = 9,800 ft.'],
  ['air', 'What happens to density altitude when the temperature rises?', ['It increases', 'It decreases', 'It stays the same', 'It equals the elevation'], 'Warm air is thinner. The aircraft performs as if it were higher.'],
  ['air', 'Which combination gives the longest take-off run?', ['High, hot and humid', 'High, cold and dry', 'Low, hot and dry', 'Low, cold and humid'], 'All three reduce air density, so engine, propeller and wing give less.'],
  ['air', 'At a high aerodrome you rotate at the usual IAS. How is the TAS, compared with sea level?', ['Higher', 'The same', 'Lower', 'Zero wind only: lower'], 'In thinner air the same IAS means a higher TAS, so the ground run is longer.'],
  ['air', 'How does the rate of climb of a piston aircraft without turbocharger change with density altitude?', ['It decreases steadily', 'It stays the same up to the ceiling', 'It increases', 'It halves at every 1,000 ft'], 'Excess power falls with density. At the service ceiling of a light aircraft 100 ft/min remain.'],
  ['air', 'The service ceiling of a light piston aircraft is the density altitude where the maximum rate of climb is …', ['100 ft/min', '0 ft/min', '500 ft/min', '300 ft/min'], 'At the absolute ceiling it is zero; at the service ceiling 100 ft/min.'],
  ['air', 'By how much does TAS exceed IAS, as a rule of thumb?', ['2 % per 1,000 ft', '5 % per 1,000 ft', '2 % per 10,000 ft', '10 kt per 1,000 ft'], 'At 8,000 ft that is about 16 %.'],
  ['wind', 'On a clear summer afternoon with little general wind, the wind in an Alpine valley blows …', ['up the valley', 'down the valley', 'across the valley only', 'not at all'], 'The heated slopes and valley air draw air up the valley: valley wind.'],
  ['wind', 'What is a mountain wind (mountain breeze)?', ['A flow down slope and valley at night', 'A flow up the valley by day', 'The wind above the summits', 'A foehn storm'], 'At night the slopes cool; the dense air drains downhill.'],
  ['wind', 'Winds are named after where they come from. A «valley wind» therefore blows …', ['from the valley up to the mountains', 'from the mountains down to the valley', 'only on the valley floor', 'only at night'], 'It comes from the valley. The mountain wind comes from the mountains.'],
  ['wind', 'A katabatic wind is caused by …', ['cooling of air on a slope', 'heating of a slope', 'a cold front', 'the jet stream'], 'Cooled air is denser and flows down the slope.'],
  ['wind', 'Wind blows across a valley from west to east. On which side do you find rising air?', ['On the east side', 'On the west side', 'In the middle', 'On both sides equally'], 'The air meets the eastern slope and must rise. The western side lies in the lee.'],
  ['wind', 'Which side of a ridge has the downdraughts?', ['The lee side', 'The windward side', 'Both sides equally', 'Neither, only the summit'], 'Air rises on the windward side and sinks on the lee side.'],
  ['wind', 'Wind is squeezed through a pass. What do you expect there?', ['Higher wind speed', 'Lower wind speed', 'No turbulence', 'Calm air'], 'The narrowing accelerates the flow (Venturi effect).'],
  ['wind', 'In a strong wind over a pass the static pressure falls. What does the altimeter do?', ['It reads too high', 'It reads too low', 'It reads correctly', 'It stops'], 'Lower pressure looks like more altitude: you are lower than indicated.'],
  ['pass', 'You approach a pass against a strong wind. Where is the worst sink?', ['Before the pass, in the lee', 'After the pass', 'Exactly above the pass', 'There is none'], 'With a headwind the lee is on your side of the pass. Sink meets you when you need height most.'],
  ['pass', 'You approach a pass with a strong tailwind. Where do you expect the sink?', ['After the pass', 'Before the pass', 'Nowhere', 'Only at night'], 'The lee is on the far side. You also have less time and wider turns over the ground.'],
  ['pass', 'Why cross a pass or ridge at about 45°?', ['Turning away needs a smaller turn', 'The climb is better', 'The altimeter is more accurate', 'The wind is weaker'], 'From 45° a turn of 45° already brings you parallel to the ridge; from 90° you need twice as much.'],
  ['pass', 'FOCA advice, light wind: how high should you be at the valley entrance?', ['At least 1,000 ft above the pass', 'At the height of the pass', '500 ft above the valley floor', '500 ft below the pass'], 'At the entrance, not at the pass. In wind rather 2,000 ft.'],
  ['pass', 'The pass is at 6,900 ft and it is windy. Which altitude do you want at the valley entrance?', ['8,900 ft', '7,400 ft', '6,900 ft', '5,900 ft'], '6,900 + 2,000 ft = 8,900 ft.'],
  ['pass', 'Your aircraft climbs 300 ft/min, the air sinks 500 ft/min. What does the VSI show at full power?', ['200 ft/min down', '300 ft/min up', '800 ft/min up', '500 ft/min down'], '300 − 500 = −200 ft/min.'],
  ['pass', 'You need 1,500 ft more and climb 300 ft/min at 90 kt ground speed. How far do you fly?', ['7.5 NM', '3 NM', '5 NM', '15 NM'], '1,500 ÷ 300 = 5 min; 90 kt = 1.5 NM/min; 5 × 1.5 = 7.5 NM.'],
  ['pass', 'The altitude drops suddenly on the way to the pass. What is right?', ['Turn back early and gain height', 'Raise the nose and carry on', 'Reduce power', 'Fly closer to the lee slope'], 'Raising the nose costs speed and leads to a stall. Turn towards lower ground.'],
  ['turn', 'How does the turn radius change when TAS doubles at the same bank?', ['Four times larger', 'Twice as large', 'The same', 'Half'], 'Radius grows with the square of TAS.'],
  ['turn', 'Which change makes the turn radius smaller?', ['Lower speed and more bank', 'Higher speed and more bank', 'Lower speed and less bank', 'More mass'], 'R = V² ÷ (g × tan bank). Mass does not appear.'],
  ['turn', 'What is the load factor in a level 45° turn?', ['1.41', '1.15', '2.0', '1.0'], 'n = 1 ÷ cos 45° = 1.41.'],
  ['turn', 'VS is 48 kt in level flight. What is it in a level 60° turn?', ['68 kt', '48 kt', '96 kt', '55 kt'], '48 × √2 = 68 kt, because n = 2.'],
  ['turn', 'You fly up a narrow valley. Where do you fly?', ['Close to one side', 'In the middle', 'As low as possible', 'Changing sides all the time'], 'From one side the whole width is free for the turn. In the middle you have only half.'],
  ['turn', 'With the same IAS and bank, how is the turn radius at 8,000 ft compared with sea level?', ['Larger', 'Smaller', 'The same', 'Zero'], 'TAS is higher, so the radius is larger.'],
  ['turn', 'In the valley the ground rises faster than you climb. When do you turn back?', ['At once, while there is room', 'At the end of the valley', 'When the stall warning sounds', 'When the clouds are reached'], 'Every further minute the valley becomes narrower and the ground closer.'],
  ['turn', 'You turn back in a valley with a strong tailwind up the valley. What does the wind do?', ['It pushes you further up the valley in the turn', 'It makes the turn smaller', 'It has no effect over the ground', 'It increases the IAS'], 'The air mass carries you along while you turn: over the ground the turn needs more room.'],
];
function makeQuestion(R, type, last) {
  const pool = QBANK.filter(q => (!type || q[0] === type) && q[1] !== last), q = pool[Math.floor(R() * pool.length)], a = q[2].slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return { type: q[0], q: q[1], a, c: a.indexOf(q[2][0]), why: q[3] };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { FTK, KTM, hAt, gFt, hS, PASS, RW, isaT, densAlt, sigma, tasOf, rocMax, roc, turnR, vsBank, nz, toRoll, to50, windAt, flyPass, flyDead, flyAmbri, flyValley, entryFt, passFt, TURNS, VAL, road, QBANK, makeQuestion, rng, w180, dist, HI };
