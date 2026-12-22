// Rechenkern: Gelände (../mindesthoehen/alpen-data.js), vereinfachte Lufträume von Zürich und Mailand, FIR-Grenze, der IFR-Flug der
// A321neo vom Standplatz bis zum Abrollen, der VFR-Flug der Cessna 172, zuständige Stelle zu jeder Zeit, Fragen.
// Ohne Browser prüfbar: node flugsicherung/src/pruefen.js. Der Flughafen selbst (Netz der Rollwege) kommt aus rollen/ (TX).
// Lage in km: x nach Osten, z nach Süden, x = (Länge − 8.5) · KX, z = −(Breite − 46.5) · KZ. Höhen in ft über Meer.
const XT = typeof TX !== 'undefined' ? TX : require('../../../rollen/src/js/05-rechnen.js');
const FTM = 0.3048, NMK = 1.852, LON0 = 8.5, LAT0 = 46.5, KX = 76.63, KZ = 111.2;
const _cl = (v, a, b) => Math.max(a, Math.min(b, v)), _D = Math.PI / 180;
const w360 = a => (a % 360 + 360) % 360, w180 = a => ((a + 180) % 360 + 360) % 360 - 180;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const ll = (lat, lon) => ({ x: (lon - LON0) * KX, z: -(lat - LAT0) * KZ });
const ip = (T, v) => { if (v <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (v <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (v - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[T.length - 1][1]; };

/* ---------- Gelände ---------- */
const HG = (() => {
  const o = (typeof window !== 'undefined' ? window : globalThis).ALPEN, s = typeof atob === 'function' ? atob(o.b) : Buffer.from(o.b, 'base64').toString('latin1');
  const n = o.nx, m = o.nz, I = new Int32Array(n * m), H = new Float32Array(n * m); let k = 0;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const c = j * n + i, p = i && j ? I[c - 1] + I[c - n] - I[c - n - 1] : i ? I[c - 1] : j ? I[c - n] : 0; let d = s.charCodeAt(k++);
    if (d === 127) { d = (s.charCodeAt(k) << 8 | s.charCodeAt(k + 1)) - 32768; k += 2; } else if (d > 127) d -= 256;
    I[c] = p + d; H[c] = I[c] * o.u;
  }
  return { H, nx: n, nz: m, x0: o.x0, z0: o.z0, d: o.d };
})();
function hM(x, z) {   // Meter über Meer
  const u = _cl((x - HG.x0) / HG.d, 0, HG.nx - 1.001), v = _cl((z - HG.z0) / HG.d, 0, HG.nz - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * HG.nx + i, H = HG.H;
  return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + HG.nx] * (1 - a) + H[k + HG.nx + 1] * a) * b;
}
const gFt = (x, z) => hM(x, z) / FTM;

/* ---------- Orte ---------- */
const ZRH = { ...ll(47.458, 8.548), el: 1416 }, MXP = { ...ll(45.63, 8.723), el: 768 }, SMV = { ...ll(46.534, 9.884), el: 5600 };
// Sitz der Stellen (Tower und Anflug am Flughafen, Zentralen in Dübendorf und Mailand)
const SITE = { zrh: ZRH, zac: ll(47.41, 8.64), mac: ll(45.45, 9.27), mxp: MXP };
// Grenze der Fluginformationsgebiete, vereinfacht dem Alpenkamm entlang
const FIRL = [[45.92, 6.76], [45.92, 7.0], [45.93, 7.55], [45.95, 7.9], [46.22, 8.12], [46.42, 8.42], [46.1, 8.7], [45.95, 8.95], [46.15, 9.15], [46.48, 9.3], [46.35, 9.65], [46.4, 10.0], [46.5, 10.24]].map(([a, b]) => ll(a, b));
const firZ = x => ip(FIRL.map(p => [p.x, p.z]), x);
const swiss = (x, z) => z < firZ(x);

/* ---------- Lufträume: Umrisse [x, z], Unter- und Obergrenze in ft (vereinfacht) ---------- */
const disc = (x, z, r, n) => [...Array(n || 72)].map((_, i) => [x + Math.cos(i / (n || 72) * 2 * Math.PI) * r, z + Math.sin(i / (n || 72) * 2 * Math.PI) * r]);
function capsule(c, hdg, h, r) { const a = hdg * _D, u = [Math.sin(a), -Math.cos(a)], R = [], b = Math.atan2(u[1], u[0]); for (const s of [1, -1]) for (let i = 0; i <= 18; i++) { const t = b + (s > 0 ? 0 : Math.PI) - Math.PI / 2 + i / 18 * Math.PI; R.push([c.x + s * u[0] * h + Math.cos(t) * r, c.z + s * u[1] * h + Math.sin(t) * r]); } return R; }
const X0 = -44, X1 = 80, TOPC = 24500, FLOORC = 15000, ZC = { x: ZRH.x, z: ZRH.z, r: 52 }, MC = { x: 17, z: 110, r: 42 };
function ctaRing(n) {   // Rand der TMA (Kreisbogen) auf der einen, die FIR-Grenze auf der anderen Seite
  const c = n ? ZC : MC, s = n ? 1 : -1, A = [], B = [];
  for (let x = X0; x <= X1 + 0.01; x += 2) { const q = c.r * c.r - (x - c.x) * (x - c.x); A.push([x, q > 0 ? c.z + s * (Math.sqrt(q) - 0.4) : c.z]); }
  B.push([X1, firZ(X1)]); for (const p of FIRL.slice().reverse()) if (p.x < X1 && p.x > X0) B.push([p.x, p.z]); B.push([X0, firZ(X0)]);
  return A.concat(B);
}
const RUNS = { zrh: 270, mxp: 350 };
const AIR = [
  { id: 'zctr', k: 'ctr', at: 'zrh', name: 'Zurich CTR', ring: capsule(ZRH, 270, 6, 9.6), lo: 0, hi: 4500 },
  { id: 'ztma1', k: 'tma', at: 'zrh', name: 'Zurich TMA', ring: disc(ZRH.x, ZRH.z, 24), lo: 4500, hi: 6500 },
  { id: 'ztma2', k: 'tma', at: 'zrh', name: 'Zurich TMA', ring: disc(ZRH.x, ZRH.z, 38), lo: 6500, hi: 9500 },
  { id: 'ztma3', k: 'tma', at: 'zrh', name: 'Zurich TMA', ring: disc(ZC.x, ZC.z, ZC.r), lo: 9500, hi: 19500 },
  { id: 'zcta', k: 'cta', at: 'zac', name: 'Zurich CTA', ring: ctaRing(true), lo: FLOORC, hi: TOPC },
  { id: 'mcta', k: 'cta', at: 'mac', name: 'Milan CTA', ring: ctaRing(false), lo: FLOORC, hi: TOPC },
  { id: 'mctr', k: 'ctr', at: 'mxp', name: 'Milan CTR', ring: capsule(MXP, 350, 5, 9.6), lo: 0, hi: 3000 },
  { id: 'mtma1', k: 'tma', at: 'mxp', name: 'Milan TMA', ring: disc(17, 103, 25), lo: 3000, hi: 5000 },
  { id: 'mtma2', k: 'tma', at: 'mxp', name: 'Milan TMA', ring: disc(17, 104, 32), lo: 5000, hi: 9500 },
  { id: 'mtma3', k: 'tma', at: 'mxp', name: 'Milan TMA', ring: disc(MC.x, MC.z, MC.r), lo: 9500, hi: 19500 },
];
function inRing(r, x, z) { let c = false; for (let i = 0, k = r.length - 1; i < r.length; k = i++) { const a = r[i], b = r[k]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
const inAir = (a, x, z, ft) => ft >= a.lo && ft < a.hi && inRing(a.ring, x, z);
// Luftraum an einer Stelle; wo sich zwei überlappen, zählt der Raum der zuständigen Stelle (pref: Liste der ids)
const airAt = (x, z, ft, pref) => AIR.find(a => pref && pref.includes(a.id) && inAir(a, x, z, ft)) || AIR.find(a => inAir(a, x, z, ft)) || null;

/* ---------- Stellen, in der Reihenfolge des Fluges ---------- */
// c: Farbe nach Art der Stelle; svc: Dienst; area: Zuständigkeitsraum
const CU = { twr: '#f0a010', gnd: '#7d8ea6', app: '#1fa463', acc: '#2f6fe4', fis: '#8b5cf0', alr: '#e0364b' };
const UNITS = [
  { id: 'zdel', s: 'DEL', n: 'Zurich Delivery', kind: 'gnd', at: 'zrh', svc: 'Aerodrome control', d: 'Passes on the ATC clearance before engine start. Often a position of its own in the tower.' },
  { id: 'zgnd', s: 'GND', n: 'Zurich Ground', kind: 'gnd', at: 'zrh', svc: 'Aerodrome control', d: 'Guides aircraft on the taxiways. Push-back and stands may belong to a separate apron control.' },
  { id: 'ztwr', s: 'TWR', n: 'Zurich Tower', kind: 'twr', at: 'zrh', svc: 'Aerodrome control', d: 'Runway, take-off, landing and all traffic around the aerodrome.' },
  { id: 'zapp', s: 'APP', n: 'Zurich Approach', kind: 'app', at: 'zrh', svc: 'Approach control', d: 'Arriving and departing controlled flights in the TMA. A busy unit has separate positions for departures and arrivals.' },
  { id: 'zacc', s: 'ACC', n: 'Zurich Area Control', kind: 'acc', at: 'zac', svc: 'Area control', d: 'Controlled flights en route in the control area of the Swiss side.' },
  { id: 'macc', s: 'ACC', n: 'Milan Area Control', kind: 'acc', at: 'mac', svc: 'Area control', d: 'En route on the Italian side, first part of the descent.' },
  { id: 'mapp', s: 'APP', n: 'Milan Approach', kind: 'app', at: 'mxp', svc: 'Approach control', d: 'Descent in the TMA, vectors, sequence for the final approach.' },
  { id: 'mtwr', s: 'TWR', n: 'Malpensa Tower', kind: 'twr', at: 'mxp', svc: 'Aerodrome control', d: 'Landing clearance and runway.' },
  { id: 'mgnd', s: 'GND', n: 'Malpensa Ground', kind: 'gnd', at: 'mxp', svc: 'Aerodrome control', d: 'From the runway exit to the apron.' },
];
const UI = Object.fromEntries(UNITS.map((u, i) => [u.id, i]));
// Volumen, das zu einer Stelle gehört
const AREA = { zdel: ['zctr'], zgnd: ['zctr'], ztwr: ['zctr'], zapp: ['ztma1', 'ztma2', 'ztma3'], zacc: ['zcta'], macc: ['mcta'], mapp: ['mtma1', 'mtma2', 'mtma3'], mtwr: ['mctr'], mgnd: ['mctr'] };

/* ---------- Boden in Zürich: Standplatz, Zurückstossen, Rollen, Halt vor der Piste, Start (Netz aus rollen/) ---------- */
const PUSH = XT.pathOf(['TP', 'TS', 'G']), TAXI = XT.pathOf(['TP', 'TS', 'T2', 'T1', 'J1', 'X', 'E1', 'R1', 'RB', 'RC', 'RD', 'RW']);
const GROUND = (() => {   // Reihe je Sekunde: { m: 'push' | 'taxi', s, v }
  const L = [], H = XT.holdsOn(TAXI).filter(o => o.toward && o.h.pat === 'A'), hx = H.find(o => o.h.rwy === '33').s - 4, h1 = H.find(o => o.h.id === 'H1').s - 4, T0 = {}; let s = PUSH.len - 1, v = 0, t = 0;
  const dt = 0.25, rec = m => { if (Math.abs(t - Math.round(t)) < 1e-6) L.push({ m, s, v }); t += dt; };
  T0.del = 0; for (; t < 60;) rec('push'); T0.push = t;
  while (s > 42) { v = Math.min(1.8, v + 0.3 * dt); s = Math.max(42, s - v * dt); rec('push'); } v = 0; for (let e = t + 20; t < e;) rec('push'); T0.taxi = t;
  const run = (stop, vm) => { while (s < stop - 0.6) { const w = Math.min(vm, XT.vMax(TAXI, s, stop)); v = Math.max(0.4, v + _cl(w - v, -1.6 * dt, 0.7 * dt)); s += v * dt; rec('taxi'); } v = 0; };
  run(hx, 10.3); T0.cross = t; for (let e = t + 14; t < e;) rec('taxi'); run(h1, 10.3); T0.hold = t; for (let e = t + 25; t < e;) rec('taxi');
  const r1 = TAXI.corners.find(c => c.i === 7), up = r1.s + 75; T0.line = t; run(up, 6); T0.lined = t; for (let e = t + 14; t < e;) rec('taxi'); T0.roll = t; const s0 = s;
  while (s - s0 < 1550) { v = Math.min(79, v + 2.05 * dt); s += v * dt; rec('taxi'); }
  T0.lift = Math.ceil(t); return { L, T: T0, sLift: s, vLift: v };
})();
const TLIFT = GROUND.T.lift, liftPose = XT.poseAt(TAXI, GROUND.sLift), LIFTX = ZRH.x + 1.4 - liftPose.x / 1000;

/* ---------- Weg in der Luft: Geraden mit Bögen ---------- */
function fillet(P, R, step) {
  const out = [], add = (x, z) => { const l = out[out.length - 1]; if (!l || Math.hypot(x - l[0], z - l[1]) > 1e-5) out.push([x, z]); };
  const line = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / step)); for (let i = 0; i <= n; i++) add(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); };
  let cur = P[0];
  for (let i = 1; i < P.length; i++) {
    const p = P[i], q = P[i + 1]; if (!q) { line(cur, p); break; }
    const u = [p[0] - P[i - 1][0], p[1] - P[i - 1][1]], v = [q[0] - p[0], q[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v); u[0] /= lu; u[1] /= lu; v[0] /= lv; v[1] /= lv;
    const cr = u[0] * v[1] - u[1] * v[0], th = Math.atan2(Math.abs(cr), u[0] * v[0] + u[1] * v[1]); if (th < 0.01) { line(cur, p); cur = p; continue; }
    const t = Math.min((R[i] || 4) * Math.tan(th / 2), lu * 0.48, lv * 0.48), r = t / Math.tan(th / 2), s = Math.sign(cr), a = [p[0] - u[0] * t, p[1] - u[1] * t], c = [a[0] - u[1] * r * s, a[1] + u[0] * r * s]; line(cur, a);
    const n = Math.max(2, Math.ceil(r * th / step)), a0 = Math.atan2(a[1] - c[1], a[0] - c[0]); for (let k = 1; k <= n; k++) { const w = a0 + s * th * k / n; add(c[0] + Math.cos(w) * r, c[1] + Math.sin(w) * r); } cur = out[out.length - 1];
  }
  return out;
}
const fin = 350 * _D, tdp = [MXP.x - Math.sin(fin) * 1.2, MXP.z + Math.cos(fin) * 1.2], onFinal = d => [tdp[0] - Math.sin(fin) * d, tdp[1] + Math.cos(fin) * d];
const WAY = [[LIFTX, ZRH.z], [-9, ZRH.z], [-8, -72], [3, -12], [11, 34], [31, 72], [39, 122], onFinal(26), onFinal(0)], WR = [0, 3.4, 9, 12, 12, 9, 4.2, 3.6];
const SPD_C = [[1400, 158], [3000, 200], [10000, 300], [15000, 380], [23000, 440]], SPD_D = [[768, 138], [2500, 150], [4500, 190], [10000, 285], [15000, 370], [23000, 440]], CRZ = 23000;
function racetrack(p, h) {   // eine Warteschleife links herum (zur Grenze bleibt Platz): 4 km Radius, 16 km Schenkel
  const L = [], a = h * _D, f = [Math.sin(a), -Math.cos(a)], r = [-Math.cos(a), -Math.sin(a)], R = 4, leg = 16, put = (u, v) => L.push([p[0] + f[0] * u + r[0] * v, p[1] + f[1] * u + r[1] * v]);
  for (let i = 1; i <= 24; i++) { const t = i / 24 * Math.PI; put(Math.sin(t) * R, R - Math.cos(t) * R); } for (let i = 1; i <= 24; i++) put(-leg * i / 24, 2 * R);
  for (let i = 1; i <= 24; i++) { const t = i / 24 * Math.PI; put(-leg - Math.sin(t) * R, R + Math.cos(t) * R); } for (let i = 1; i <= 24; i++) put(-leg + leg * i / 24, 0); return L;
}
// o: { dep: 'lvl' | 'vmc' | 'imc' (Übergabe Tower → Anflug), hold: Mailand nimmt den Flug noch nicht an }
function fly(o) {
  o = Object.assign({ dep: 'lvl', hold: false }, o); let P = fillet(WAY, WR, 0.4); const F = { X: [], Z: [], FT: [], HDG: [], BANK: [], GS: [], D: [], o };
  const iF = P.findIndex(p => !swiss(p[0], p[1])); let holdA = -1, holdB = -1;
  if (o.hold) { let i = iF, d = 0; while (i > 1 && d < 13) { d += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); i--; } const h = Math.atan2(P[i + 1][0] - P[i - 1][0], P[i - 1][1] - P[i + 1][1]) / _D, L = racetrack(P[i], h); P = [...P.slice(0, i + 1), ...L, ...P.slice(i + 1)]; holdA = i; holdB = i + L.length; }
  const C = [0]; for (let i = 1; i < P.length; i++) C.push(C[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) / NMK); const L = C[C.length - 1]; let d = 0, k = 0, alt = ZRH.el;
  const put = (gs, ft, hd) => { while (k < P.length - 2 && C[k + 1] < d) k++; const u = _cl((d - C[k]) / Math.max(1e-6, C[k + 1] - C[k]), 0, 1); F.X.push(P[k][0] + (P[k + 1][0] - P[k][0]) * u); F.Z.push(P[k][1] + (P[k + 1][1] - P[k][1]) * u); F.FT.push(ft); F.GS.push(gs); F.D.push(d); F.HDG.push(hd === undefined ? w360(Math.atan2(P[k + 1][0] - P[k][0], P[k][1] - P[k + 1][1]) / _D) : hd); F.kk = k; };
  F.hold = null; let climb = true;
  while (d < L) {
    const des = MXP.el + (L - d) * 318; if (alt > des || alt >= CRZ) climb = climb && alt < des && alt < CRZ; const gs = Math.min(ip(SPD_C, alt), ip(SPD_D, Math.max(alt, 768)) + (climb ? 200 : 0));
    put(gs, alt); const dd = gs / 3600; if (F.hold === null && holdA >= 0 && k >= holdA) F.hold = [F.X.length - 1, 0]; if (F.hold && !F.hold[1] && k >= holdB) F.hold[1] = F.X.length - 1; d += dd;
    alt = Math.min(CRZ, MXP.el + (L - Math.min(L, d)) * 318, alt + dd * (alt < 15000 ? 450 : 300));
  }
  // Landung: ausrollen und von der Piste
  { const n = F.X.length - 1, h = 350; let v = 135, q = 0; const x = F.X[n], z = F.Z[n]; F.nTd = n; for (let i = 0; i < 95; i++) { v = Math.max(i < 60 ? 28 : 15, v - 3.1); q += v / 3600 * NMK; F.X.push(x + Math.sin(h * _D) * Math.min(q, 1.7) + (q > 1.7 ? (q - 1.7) * 0.98 : 0)); F.Z.push(z - Math.cos(h * _D) * Math.min(q, 1.7)); F.FT.push(MXP.el); F.GS.push(v); F.D.push(L); F.HDG.push(q > 1.7 ? 80 : h); if (F.nVac === undefined && q > 1.78) F.nVac = F.X.length - 1; } }
  F.n = F.X.length; const n = F.n;
  for (let i = 0; i < n; i++) { const a = F.HDG[Math.max(0, i - 4)], b = F.HDG[Math.min(n - 1, i + 4)]; F.BANK.push(F.FT[i] < 800 ? 0 : _cl(w180(b - a) / 8 * Math.max(120, F.GS[i]) / 1091 * 60, -25, 25)); }
  { const S = []; for (let i = 0; i < n; i++) { let a = 0, c = 0; for (let q = -5; q <= 5; q++) if (F.BANK[i + q] !== undefined) { a += F.BANK[i + q]; c++; } S.push(a / c); } F.BANK = S; }
  // Übergaben: Zeit der Verantwortung (at) und Zeit des Frequenzwechsels (fr), s seit dem Standplatz
  const G = GROUND.T, idx = f => { let i = 0; while (i < n && !f(i)) i++; return TLIFT + i; }, tZ = AIR.find(a => a.id === 'mtma3');
  const zapp = o.dep === 'imc' ? TLIFT + 4 : o.dep === 'vmc' ? idx(i => !inRing(AIR[0].ring, F.X[i], F.Z[i]) || F.FT[i] >= 4400) : idx(i => F.FT[i] >= 3000);
  const at = { zdel: 0, zgnd: G.push - 6, ztwr: G.hold - 4, zapp, zacc: idx(i => F.FT[i] >= 15200), macc: idx(i => !swiss(F.X[i], F.Z[i])), mapp: idx(i => inAir(tZ, F.X[i], F.Z[i], F.FT[i]) && F.Z[i] > 40), mtwr: idx(i => F.Z[i] > 90 && F.D[F.nTd] - F.D[i] < 8), mgnd: TLIFT + F.nVac };
  const lead = { zdel: 0, zgnd: 0, ztwr: 0, zapp: 0, zacc: 15, macc: 40, mapp: 25, mtwr: 10, mgnd: 0 }; F.T = UNITS.map(u => ({ id: u.id, at: Math.round(at[u.id]), fr: Math.max(0, Math.round(at[u.id] - lead[u.id])) }));
  F.end = TLIFT + n - 1; F.tFir = at.macc; if (F.hold) F.hold = F.hold.map(i => i + TLIFT); return F;
}
const unitAt = (F, t) => { let k = 0; for (let i = 0; i < F.T.length; i++) if (t >= F.T[i].at) k = i; return k; };
const freqAt = (F, t) => { let k = 0; for (let i = 0; i < F.T.length; i++) if (t >= F.T[i].fr) k = i; return k; };

/* ---------- Cessna 172, VFR von Birrfeld über den Gotthard nach Locarno ---------- */
const VWP = [[47.4436, 8.2336, 1300], [47.36, 8.25, 4200], [47.18, 8.30, 5000], [47.05, 8.42, 5800], [46.985, 8.60, 7300], [46.88, 8.635, 8700], [46.76, 8.665, 9200], [46.64, 8.59, 9400], [46.556, 8.565, 9400], [46.525, 8.62, 9300], [46.47, 8.83, 8400], [46.36, 8.965, 6800], [46.2, 9.02, 3800], [46.163, 8.95, 1900], [46.161, 8.879, 650]];
const VFR = (() => {
  const P = VWP.map(([a, b, f]) => ({ ...ll(a, b), f })), Q = fillet(P.map(p => [p.x, p.z]), P.map(() => 1.6), 0.25), C = [0]; for (let i = 1; i < Q.length; i++) C.push(C[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]) / NMK);
  const M = P.map(p => { let b = 0, m = 1e9; Q.forEach((q, i) => { const e = Math.hypot(q[0] - p.x, q[1] - p.z); if (e < m) { m = e; b = i; } }); return [C[b], p.f]; }), L = C[C.length - 1], GS = 105;
  const at = d => { d = _cl(d, 0, L); let i = 0; while (i < C.length - 2 && C[i + 1] < d) i++; const u = (d - C[i]) / Math.max(1e-6, C[i + 1] - C[i]), a = Q[Math.max(0, i - 2)], b = Q[Math.min(Q.length - 1, i + 3)]; return { x: Q[i][0] + (Q[i + 1][0] - Q[i][0]) * u, z: Q[i][1] + (Q[i + 1][1] - Q[i][1]) * u, ft: ip(M, d), hdg: w360(Math.atan2(b[0] - a[0], a[1] - b[1]) / _D), d }; };
  return { L, GS, at, M, d0: 6 };   // d0: NM auf der Strecke bei t = 0
})();
const vfrAt = t => VFR.at(VFR.d0 + t / 3600 * VFR.GS);

/* ---------- Fragen ---------- */
// [Thema, Frage, [richtig, falsch, falsch, falsch], Begründung]
const QBANK = [
  ['svc', 'Which services together form the air traffic services?', ['ATC service, flight information service and alerting service', 'ATC service and search and rescue', 'Area, approach and aerodrome control only', 'Flight information service and meteorological service'], 'ATS is the generic term: air traffic control, flight information (and advisory) and alerting service.'],
  ['svc', 'Into which three parts is the air traffic control service divided?', ['Area, approach and aerodrome control', 'Upper, lower and ground control', 'Tower, information and alerting', 'Procedural, radar and visual control'], 'Area control, approach control and aerodrome control.'],
  ['svc', 'Which objective belongs only to aerodrome control?', ['Preventing collisions between aircraft on the manoeuvring area and obstructions on that area', 'Preventing collisions between aircraft', 'Maintaining an orderly flow of traffic', 'Giving useful information'], 'Obstructions on the manoeuvring area: only the aerodrome control service has this task.'],
  ['svc', 'Which of these is NOT an objective of the air traffic services?', ['Preventing collision with terrain', 'Preventing collisions between aircraft', 'Maintaining an orderly flow of air traffic', 'Notifying organisations about aircraft in need of search and rescue'], 'Terrain is not in the list. The pilot stays responsible, except when ATC vectors an IFR flight.'],
  ['svc', 'Which service maintains an orderly flow of traffic?', ['The air traffic control service', 'The flight information service', 'The alerting service', 'The rescue coordination centre'], 'Preventing collisions and an expeditious, orderly flow are objectives of ATC.'],
  ['unit', 'Which unit provides approach control service?', ['Approach control unit, or the tower or area control centre if the tasks are combined', 'Only the flight information centre', 'The ATS reporting office', 'The apron management service'], 'Approach control may be combined with aerodrome control or area control when this is practical.'],
  ['unit', 'Who provides flight information and alerting service in an FIR if no ATC unit has been given the task?', ['The flight information centre', 'The nearest tower', 'The rescue coordination centre', 'The ATS reporting office'], 'FIC: flight information service and alerting service within the FIR.'],
  ['unit', 'What does an ATS reporting office receive?', ['Reports concerning ATS and flight plans before departure', 'Position reports of all IFR flights', 'Requests for radar vectors', 'Accident reports only'], 'It receives reports concerning air traffic services and flight plans submitted before departure.'],
  ['unit', 'Aerodrome control is a service for…', ['aerodrome traffic', 'all controlled flights within 25 NM', 'arriving controlled flights only', 'traffic on the apron only'], 'Aerodrome traffic: all traffic on the manoeuvring area and all aircraft flying in the vicinity of the aerodrome.'],
  ['unit', 'What does an AFIS unit at an uncontrolled aerodrome provide?', ['Flight information and alerting service', 'Clearances for take-off and landing', 'Separation between IFR flights', 'Approach control service'], 'AFIS is not ATC: information and alerting for aerodrome traffic, no ATC clearances of its own.'],
  ['air', 'Which airspace contains control areas and control zones?', ['They form part of the FIR in which they lie', 'They are outside of any FIR', 'They form part of the UIR only', 'They belong to the nearest airport operator'], 'The FIR covers all airspace in its lateral limits. Control areas and zones inside it are part of it.'],
  ['air', 'What is the lowest permitted lower limit of a control area?', ['200 m (700 ft) above ground or water', '300 m (1,000 ft)', '150 m (500 ft)', 'The surface'], 'A control area begins at least 200 m (700 ft) above the ground or water. Only a control zone starts at the surface.'],
  ['air', 'How far must a control zone extend at least, in the directions from which approaches may be made?', ['9.3 km (5 NM) from the centre of the aerodrome', '18.5 km (10 NM)', '5 km', '46 km (25 NM)'], 'At least 9.3 km (5 NM) from the centre of the aerodrome concerned.'],
  ['air', 'An airway is…', ['a control area, or a part of it, in the form of a corridor', 'a control zone between two airports', 'a flight information region', 'a route without air traffic services'], 'Definition: a control area or portion thereof established in the form of a corridor.'],
  ['air', 'A TMA is…', ['a control area where ATS routes meet near one or more major aerodromes', 'a control zone from the surface', 'an area with flight information service only', 'the area on the ground where aircraft are parked'], 'Terminal control area: normally at the confluence of ATS routes in the vicinity of major aerodromes.'],
  ['air', 'What is an ATS airspace with a lower limit at the surface around an aerodrome called?', ['Control zone', 'Control area', 'Terminal control area', 'Advisory area'], 'CTR: from the surface up to a specified upper limit.'],
  ['tra', 'By how many ATC units may a controlled flight be controlled at the same time?', ['One', 'Two during a transfer', 'As many as needed', 'One in the air and one on the ground'], 'A controlled flight is under the control of only one ATC unit at any given time.'],
  ['tra', 'What is needed before responsibility for a flight is transferred to the next ATC unit?', ['The consent of the accepting unit', 'A request of the pilot', 'A new flight plan', 'The consent of the flight information centre'], 'No transfer without the consent of the accepting unit.'],
  ['tra', 'Instrument meteorological conditions at the aerodrome. When may the tower transfer a departing aircraft to approach control?', ['Immediately after it is airborne', 'When it leaves the control zone', 'When it reaches cruising level', 'Before it enters the runway'], 'In IMC: immediately after airborne, or at a prescribed point or level.'],
  ['tra', 'Visual meteorological conditions at the aerodrome. When is a departing aircraft transferred from tower to approach at the latest?', ['Before it leaves the vicinity of the aerodrome or enters IMC', 'At the cruising level', 'At the FIR boundary', '10 minutes after take-off'], 'In VMC: prior to leaving the vicinity, prior to entering IMC, or at a prescribed point or level.'],
  ['tra', 'An arriving aircraft can be transferred from approach control to the tower at the latest when…', ['it has landed', 'it leaves the runway strip', 'it reaches the stand', 'it crosses the control zone boundary'], 'In the vicinity with visual reference or in VMC, at a prescribed point or level, or when it has landed.'],
  ['tra', 'What is a clearance limit?', ['The point to which an aircraft is granted an ATC clearance', 'The highest level of a clearance', 'The time when a clearance expires', 'The border of the control zone'], 'Definition: the point to which an aircraft is granted an air traffic control clearance.'],
  ['fis', 'Two VFR flights approach each other in class G. What can the flight information service do?', ['Inform both about the known traffic', 'Give both a heading for separation', 'Give one of them a clearance', 'Nothing, FIS only gives weather'], 'FIS includes collision hazards, but no separation. The pilots decide.'],
  ['fis', 'A unit provides both ATC and flight information. Which has priority?', ['The ATC service, whenever it requires', 'Flight information', 'The service that was asked for first', 'Both are always equal'], 'The provision of ATC has precedence over FIS whenever ATC requires it.'],
  ['fis', 'Does flight information service relieve the pilot-in-command of responsibility?', ['No, the pilot makes the final decision', 'Yes, for traffic avoidance', 'Yes, for weather', 'Only in class E'], 'FIS gives advice and information. Responsibility and the final decision remain with the pilot-in-command.'],
  ['fis', 'Which item belongs to the flight information service?', ['Changes in the serviceability of navigation aids', 'Take-off clearance', 'Separation from other IFR flights', 'Slot allocation'], 'SIGMET, volcanic ash, navigation aids, aerodrome conditions, free balloons, weather, traffic hazards and more.'],
  ['fis', 'What is ATIS?', ['Automatic broadcast of current, routine information to arriving and departing aircraft', 'A radar system of the tower', 'A telephone service for flight plans', 'A message about lost aircraft'], 'Automatic terminal information service.'],
  ['alr', 'Which aircraft always receive the alerting service?', ['All aircraft provided with ATC service', 'Only aircraft in distress', 'Only IFR flights', 'Only commercial flights'], 'All under ATC, as far as practicable all others with a flight plan or otherwise known, and any aircraft believed to be subject to unlawful interference.'],
  ['alr', 'A flight fails to arrive within 30 minutes of the ETA last notified. Which phase begins?', ['Uncertainty phase (INCERFA)', 'Alert phase (ALERFA)', 'Distress phase (DETRESFA)', 'None before 60 minutes'], '30 minutes after the last notified or estimated ETA, whichever is later: INCERFA.'],
  ['alr', 'An aircraft is cleared to land but does not land within 5 minutes of the estimated time, no contact. Which phase?', ['Alert phase (ALERFA)', 'Uncertainty phase (INCERFA)', 'Distress phase (DETRESFA)', 'No phase'], 'After a landing clearance the time is short: 5 minutes, and at once ALERFA.'],
  ['alr', 'Which unit collects all information about an aircraft in emergency and passes it to the rescue coordination centre?', ['The flight information centre or area control centre', 'The tower of the destination', 'The operator', 'The ATS reporting office'], 'FIC or ACC is the central point. Towers and approach units notify it immediately.'],
];
const QTYPES = ['svc', 'unit', 'air', 'tra', 'fis', 'alr'];
function shuffle(R, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// Lage im Bild: eine Zeit auf dem Flug, die Antwort ist die zuständige Stelle (mit Abstand zu den Übergaben)
function whereQ(R, F) {
  const k = Math.floor(R() * F.T.length), a = F.T[k].at, e = k + 1 < F.T.length ? F.T[k + 1].fr : F.end, t = Math.round(a + (e - a) * (0.25 + 0.5 * R())), ok = UNITS[k].n;
  return { type: 'where', t, k, q: 'Look at the aircraft: which unit is responsible for it now?', ok, w: shuffle(R, UNITS.map(u => u.n).filter(n => n !== ok)).slice(0, 3), why: `${ok}: ${UNITS[k].d}` };
}
function makeQuestion(R, type, last, F) {
  let o; if (type === 'where' || (!type && R() < 0.3)) o = whereQ(R, F);
  else { const pool = QBANK.filter(q => (!type || q[0] === type) && q[1] !== last), q = pool[Math.floor(R() * pool.length)]; o = { type: q[0], q: q[1], ok: q[2][0], w: q[2].slice(1), why: q[3] }; }
  const a = shuffle(R, [o.ok, ...o.w]); return Object.assign(o, { a, c: a.indexOf(o.ok) });
}
if (typeof module !== 'undefined' && module.exports) module.exports = { XT, HG, hM, gFt, ll, ZRH, MXP, SMV, SITE, FIRL, firZ, swiss, AIR, inRing, inAir, airAt, UNITS, UI, AREA, CU, GROUND, PUSH, TAXI, TLIFT, LIFTX, WAY, fly, unitAt, freqAt, VFR, vfrAt, QBANK, QTYPES, makeQuestion, rng, NMK, w180, FLOORC, TOPC };
