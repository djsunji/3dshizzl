// Rechenkern: Gelände (../mindesthoehen/alpen-data.js), Sichtlinien, Radar, ADS-B-Empfänger, Multilateration, sechs Luftfahrzeuge über den
// Alpen, die 112 Bit einer ADS-B-Nachricht (DF17 mit CPR und CRC), dazu der Nordatlantik mit ADS-C-Meldungen und Satelliten.
// Ohne Browser prüfbar: node adsb/src/pruefen.js
// Lage in km: x nach Osten, z nach Süden, x = (Länge − 8.5) · KX, z = −(Breite − 46.5) · KZ. Höhen in ft über Meer. Zeit in Sekunden.
const FTM = 0.3048, NMK = 1.852, LON0 = 8.5, LAT0 = 46.5, KX = 76.63, KZ = 111.2, CUS = 0.299792458;   // CUS: km je µs
const _cl = (v, a, b) => Math.max(a, Math.min(b, v)), _D = Math.PI / 180, _lp = (a, b, u) => a + (b - a) * u;
const w360 = a => (a % 360 + 360) % 360, w180 = a => ((a + 180) % 360 + 360) % 360 - 180;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const ll = (lat, lon) => ({ x: (lon - LON0) * KX, z: -(lat - LAT0) * KZ });
const latOf = z => LAT0 - z / KZ, lonOf = x => LON0 + x / KX;
const trkT = (a, b) => w360(Math.atan2(b.x - a.x, a.z - b.z) / _D);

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

/* ---------- Bodenstationen: Berge und Orte sind echt, das Netz ist erfunden ---------- */
const RE43 = 6371 * 4 / 3, HMK = FTM / 1000;
const site = (id, n, lat, lon, mast, o) => { const p = ll(lat, lon), g = gFt(p.x, p.z); return Object.assign({ id, n, ...p, g, top: g + mast }, o); };
const RAD = {
  N: site('N', 'Radar Lägern', 47.482, 8.397, 90, { psr: 60 * NMK, ssr: 200 * NMK, per: 5, ph: 0 }),
  S: site('S', 'Radar Varese', 45.868, 8.771, 90, { psr: 0, ssr: 200 * NMK, per: 5, ph: 0.4 }),
};
const RX = [
  site('KLO', 'Zurich', 47.458, 8.555, 60), site('RIG', 'Rigi', 47.056, 8.485, 60), site('SAE', 'Säntis', 47.249, 9.343, 60),
  site('TIT', 'Titlis', 46.772, 8.438, 60), site('ALT', 'Altdorf', 46.872, 8.632, 60), site('GUE', 'Gütsch', 46.655, 8.618, 60),
  site('CIM', 'Cimetta', 46.201, 8.790, 60), site('MXP', 'Malpensa', 45.63, 8.723, 60),
  ...[[46.784, 8.652], [46.824, 8.676], [46.616, 8.580], [46.752, 8.676], [46.784, 8.700], [46.600, 8.532]].map(([a, b], i) => site('V' + (i + 1), 'Valley ' + (i + 1), a, b, 60, { val: 1 })),
];
const rxOf = id => RX.find(r => r.id === id);
const RXSET = { none: [], one: ['KLO'], two: ['KLO', 'MXP'], peaks: ['RIG', 'TIT', 'SAE', 'CIM'], all: RX.filter(r => !r.val).map(r => r.id), val: ['GUE', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'], wam: ['RIG', 'TIT', 'SAE', 'GUE'], tri: ['RIG', 'TIT', 'SAE'] };

/* ---------- Sichtlinie über das Gelände, 4/3-Erdradius ---------- */
// Winkel der Sichtlinie gegen das höchste Hindernis: > 0 frei. Liefert auch die Stelle des Hindernisses.
function los(s, x, z, ft) {
  const L = Math.hypot(x - s.x, z - s.z), h0 = s.top * HMK; if (L < 0.7) return { ok: true, L, x: s.x, z: s.z };
  const n = Math.max(6, Math.ceil(L / 0.35)), kT = (ft * HMK - L * L / (2 * RE43) - h0) / L; let m = -9, at = 0;
  for (let i = 1; i < n; i++) { const q = L * i / n; if (q < 0.5 || L - q < 0.3) continue; const k = (hM(s.x + (x - s.x) * i / n, s.z + (z - s.z) * i / n) / 1000 - q * q / (2 * RE43) - h0) / q; if (k > m) { m = k; at = i / n; } }
  return { ok: kT > m, L, x: _lp(s.x, x, at), z: _lp(s.z, z, at) };
}
// Tiefste sichtbare Höhe (ft) auf einem Raster: strahlenweise nach aussen, darum schnell
const COV = { nx: 134, nz: 194, d: 2, x0: 0, z0: 0 };
COV.x0 = HG.x0 + ((HG.nx - 1) * HG.d - (COV.nx - 1) * COV.d) / 2; COV.z0 = HG.z0 + ((HG.nz - 1) * HG.d - (COV.nz - 1) * COV.d) / 2;
const NAZ = 1080, NRG = 520, DRG = 0.7;
function needField(s, maxKm) {
  if (s.need) return s.need; const P = new Float32Array(NAZ * NRG), h0 = s.top * HMK, X1 = HG.x0 + (HG.nx - 1) * HG.d, Z1 = HG.z0 + (HG.nz - 1) * HG.d;
  for (let a = 0; a < NAZ; a++) { const t = a / NAZ * 2 * Math.PI, sx = Math.sin(t), sz = -Math.cos(t); let m = -9; for (let r = 1; r < NRG; r++) { const q = r * DRG, x = s.x + sx * q, z = s.z + sz * q, inn = x > HG.x0 && x < X1 && z > HG.z0 && z < Z1, g = inn ? hM(x, z) : 0; P[a * NRG + r] = Math.max((h0 + m * q + q * q / (2 * RE43)) / HMK, g / FTM); m = Math.max(m, (g / 1000 - q * q / (2 * RE43) - h0) / q); } P[a * NRG] = s.g; }
  const F = new Float32Array(COV.nx * COV.nz);
  for (let j = 0; j < COV.nz; j++) for (let i = 0; i < COV.nx; i++) {
    const x = COV.x0 + i * COV.d - s.x, z = COV.z0 + j * COV.d - s.z, r = Math.hypot(x, z); if (maxKm && r > maxKm) { F[j * COV.nx + i] = 99999; continue; }
    const a = w360(Math.atan2(x, -z) / _D) / 360 * NAZ, a0 = Math.floor(a) % NAZ, a1 = (a0 + 1) % NAZ, q = _cl(r / DRG, 0, NRG - 1.01), r0 = Math.floor(q), u = a - Math.floor(a), v = q - r0;
    F[j * COV.nx + i] = _lp(_lp(P[a0 * NRG + r0], P[a0 * NRG + r0 + 1], v), _lp(P[a1 * NRG + r0], P[a1 * NRG + r0 + 1], v), u);
  }
  return s.need = F;
}
// Abdeckung: k-kleinste nötige Höhe über alle Stationen (k = 1 ADS-B und Radar, 3 oder 4 Multilateration)
function coverField(sites, k, maxKm) {
  const n = COV.nx * COV.nz, F = new Float32Array(n).fill(99999); if (sites.length < k) return F; const L = sites.map(s => needField(s, maxKm)), v = new Array(L.length);
  for (let c = 0; c < n; c++) { for (let i = 0; i < L.length; i++) v[i] = L[i][c]; if (k === 1) F[c] = Math.min(...v); else F[c] = v.slice().sort((a, b) => a - b)[k - 1]; }
  return F;
}
function sharePct(F, ft) { let a = 0, b = 0; for (let j = 0; j < COV.nz; j++) for (let i = 0; i < COV.nx; i++) { if (gFt(COV.x0 + i * COV.d, COV.z0 + j * COV.d) > ft) continue; b++; if (F[j * COV.nx + i] <= ft) a++; } return b ? a / b * 100 : 0; }

/* ---------- Luftfahrzeuge: Wege über den Alpen, TEND Sekunden ---------- */
const TEND = 900;
const W = (la, lo, ft) => ({ ...ll(la, lo), ft });
// kg, TAS: höchste Startmasse und Reisegeschwindigkeit; xp: Transponder, ads: ADS-B-Sender
const AC = {
  a321: { cs: 'RDY321', n: 'A321neo', kg: 97000, tas: 450, xp: 'S', ads: 1, icao: '4B1A2C', kt: 430, p: [W(47.40, 8.50, 9000), W(46.95, 8.58, 18000), W(46.55, 8.65, 24000), W(45.55, 8.85, 24000)] },
  b779: { cs: 'RDY77', n: '777-9', kg: 351500, tas: 490, xp: 'S', ads: 1, icao: '4B1A77', kt: 480, p: [W(46.42, 7.02, 35000), W(46.62, 9.95, 35000)] },
  dash: { cs: 'RDY84', n: 'Dash 8-400', kg: 29600, tas: 360, xp: 'S', ads: 1, icao: '4B1A84', kt: 275, p: [W(46.72, 9.86, 17000), W(47.05, 9.38, 13000), W(47.33, 8.92, 8000), W(47.42, 8.62, 5000)] },
  h145: { cs: 'HELI 5', n: 'H145', kg: 3800, tas: 130, xp: 'S', ads: 1, icao: '4B1A05', kt: 105, agl: 900, p: [W(46.90, 8.62), W(46.855, 8.640), W(46.80, 8.655), W(46.765, 8.665), W(46.735, 8.625), W(46.706, 8.598), W(46.668, 8.588), W(46.640, 8.590), W(46.625, 8.55), W(46.612, 8.50)] },
  c172: { cs: 'HB-RDC', n: 'Cessna 172', kg: 1111, tas: 120, xp: 'S', ads: 0, icao: '4B1A17', kt: 105, p: [W(47.13, 8.42, 5500), W(47.05, 8.33, 5500), W(46.95, 8.27, 5500), W(46.88, 8.24, 5500), W(46.80, 8.17, 5200), W(46.76, 8.12, 4900)] },
  ask21: { cs: '', n: 'ASK 21', kg: 600, tas: 65, xp: '', ads: 0, icao: '', kt: 55, circ: { ...ll(47.06, 8.93), r: 0.55, ft: 8600 } },
};
for (const k in AC) {
  const a = AC[k]; a.k = k; if (a.circ) continue; a.v = a.kt * NMK / 3600; a.d = [0]; for (let i = 1; i < a.p.length; i++) a.d.push(a.d[i - 1] + Math.hypot(a.p[i].x - a.p[i - 1].x, a.p[i].z - a.p[i - 1].z)); a.L = a.d[a.d.length - 1];
}
function along(a, s) { let i = 0; while (i < a.p.length - 2 && s > a.d[i + 1]) i++; const p = a.p[i], q = a.p[i + 1], u = (s - a.d[i]) / (a.d[i + 1] - a.d[i]); return { x: _lp(p.x, q.x, u), z: _lp(p.z, q.z, u), ft: p.ft === undefined ? 0 : _lp(p.ft, q.ft, _cl(u, 0, 1)) }; }
const smoothP = (a, s, w) => { let x = 0, z = 0, ft = 0; for (let i = -3; i <= 3; i++) { const q = along(a, s + i / 3 * w); x += q.x; z += q.z; ft += q.ft; } return { x: x / 7, z: z / 7, ft: ft / 7 }; };
// Lage zur Zeit t: x, z, ft, Kurs, Querlage, Sinkrate, Geschwindigkeit
function acAt(k, t) {
  const a = AC[k]; if (a.circ) { const c = a.circ, w = a.kt * NMK / 3600 / c.r, h = w * t; return { x: c.x + Math.sin(h) * c.r, z: c.z - Math.cos(h) * c.r, ft: c.ft + 250 * Math.sin(t / 90), hdg: w360(h / _D + 90), bank: 32, vs: 0, kt: a.kt }; }
  let s = a.v * t; const ret = k === 'h145' && s > a.L; if (ret) s = Math.max(0, 2 * a.L - s); s = Math.min(s, a.L); const w = k === 'h145' || k === 'c172' ? 0.9 : 4, f = q => { const p = smoothP(a, q, w); if (a.agl) { let g = 0; for (let i = -4; i <= 4; i++) { const e = smoothP(a, q + i * 0.45, w); g = Math.max(g, gFt(e.x, e.z)); } p.ft = g + a.agl; } return p; };
  const p = f(s), e = 0.25, p0 = f(s - e), p1 = f(s + e), dr = ret ? -1 : 1, hdg = trkT(dr > 0 ? p0 : p1, dr > 0 ? p1 : p0), pf = smoothP(a, s + w, w), pb = smoothP(a, s - w, w), turn = w180(trkT(p, pf) - trkT(pb, p)) * dr;
  const om = turn / (w / a.v) * _D, bank = _cl(Math.atan(om * a.v * 1000 / 9.81) / _D, -35, 35);
  return { x: p.x, z: p.z, ft: p.ft, hdg, bank: Math.abs(bank) < 0.3 ? 0 : bank, vs: (p1.ft - p0.ft) / (2 * e / a.v) * 60 * dr, kt: a.kt };
}

/* ---------- GNSS gestört: Störsender im Süden ---------- */
const JAM = { ...ll(45.98, 8.78), r: 55 };
const inJam = p => Math.hypot(p.x - JAM.x, p.z - JAM.z) < JAM.r;
const jamIn = {};   // Zeit, zu der ein Luftfahrzeug ins gestörte Gebiet kommt
for (const k in AC) { let q = null; for (let t = 0; t <= TEND; t += 2) if (inJam(acAt(k, t))) { q = t; break; } jamIn[k] = q; }
// Was der Sender als eigene Position meldet: { ok, x, z, off (km neben der wahren Lage) }
function reported(k, t, gnss) {
  const p = acAt(k, t); if (gnss === 'jam' && inJam(p)) return { ok: false, x: p.x, z: p.z, off: 0 };
  if (gnss === 'spoof' && inJam(p) && jamIn[k] !== null) { const o = Math.min(24, (t - jamIn[k]) * 0.075); return { ok: true, x: p.x + o * 0.94, z: p.z - o * 0.34, off: o }; }
  return { ok: true, x: p.x, z: p.z, off: 0 };
}

/* ---------- Multilateration: Genauigkeit aus der Geometrie ---------- */
function inv(M) { const n = M.length, A = M.map((r, i) => [...r, ...r.map((_, j) => i === j ? 1 : 0)]); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; if (Math.abs(A[p][c]) < 1e-12) return null; [A[c], A[p]] = [A[p], A[c]]; const q = A[c][c]; for (let j = 0; j < 2 * n; j++) A[c][j] /= q; for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c]; if (f) for (let j = 0; j < 2 * n; j++) A[r][j] -= f * A[c][j]; } } return A.map(r => r.slice(n)); }
const dist3 = (s, x, z, ft) => Math.hypot(s.x - x, s.z - z, (s.top - ft) * HMK);
// alt: Höhe schon bekannt (Mode C) → drei Empfänger genügen
function dop(sites, x, z, ft, alt) {
  const m = alt ? 3 : 4; if (sites.length < m) return null; const N = [...Array(m)].map(() => new Array(m).fill(0));
  for (const s of sites) { const d = dist3(s, x, z, ft) || 1e-6, u = alt ? [(x - s.x) / d, (z - s.z) / d, 1] : [(x - s.x) / d, (z - s.z) / d, (ft - s.top) * HMK / d, 1]; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) N[i][j] += u[i] * u[j]; }
  const C = inv(N); if (!C || C[0][0] < 0 || C[1][1] < 0) return null; return { h: Math.sqrt(C[0][0] + C[1][1]), v: alt ? 0 : Math.sqrt(Math.abs(C[2][2])), C };
}
// Fehlerellipse (km) in der Ebene für den Zeitfehler ns: Halbachsen und Richtung
function ellipse(D, ns) { const s = ns * 1e-3 * CUS, a = D.C[0][0], b = D.C[1][1], c = D.C[0][1], q = Math.sqrt((a - b) ** 2 / 4 + c * c), m = (a + b) / 2; return { a: Math.sqrt(Math.max(0, m + q)) * s, b: Math.sqrt(Math.max(0, m - q)) * s, rot: 0.5 * Math.atan2(2 * c, a - b) }; }
// Lösung aus gemessenen Ankunftszeiten (µs) nach Gauss-Newton; ohne bekannte Höhe wird sie mitgelöst
function solve(sites, toa, alt, g0) {
  const kn = alt !== null && alt !== undefined; if (!kn) { let b = null; for (const f of [5000, 15000, 25000, 35000]) { const a = solve(sites, toa, f, g0), r = a && newton(sites, toa, a, false); if (r && r.ft > 0 && r.ft < 60000 && (!b || r.res < b.res)) b = r; } return b; }
  return newton(sites, toa, { x: g0 ? g0.x : sites.reduce((a, s) => a + s.x, 0) / sites.length, z: g0 ? g0.z : sites.reduce((a, s) => a + s.z, 0) / sites.length, ft: alt }, true);
}
function newton(sites, toa, g, kn) {
  let { x, z } = g, y = g.ft * HMK, b = Math.min(...toa) * CUS - 20, res = 0; const m = kn ? 3 : 4;
  for (let it = 0; it < 60; it++) {
    const N = [...Array(m)].map(() => new Array(m).fill(0)), r = new Array(m).fill(0); res = 0;
    sites.forEach((s, i) => { const d = Math.hypot(x - s.x, z - s.z, y - s.top * HMK) || 1e-6, e = toa[i] * CUS - b - d, u = kn ? [(x - s.x) / d, (z - s.z) / d, 1] : [(x - s.x) / d, (z - s.z) / d, (y - s.top * HMK) / d, 1]; res += e * e; for (let p = 0; p < m; p++) { r[p] += u[p] * e; for (let q = 0; q < m; q++) N[p][q] += u[p] * u[q]; } });
    const C = inv(N); if (!C) return null; const dl = C.map(q => q.reduce((a, v, i) => a + v * r[i], 0)), st = Math.min(1, 40 / (Math.hypot(...dl) || 1)); x += dl[0] * st; z += dl[1] * st; if (!kn) y += dl[2] * st; b += dl[m - 1] * st; if (Math.hypot(...dl) < 1e-8) break;
  }
  return { x, z, ft: y / HMK, res };
}
// Hyperbel: Orte in der Höhe ft mit |P − A| − |P − B| = D (km); Ast um A, je Richtung eine Lösung
function hyper(A, B, D, ft, n) {
  const parts = []; let cur = null; const f = (t, r) => { const x = A.x + Math.sin(t) * r, z = A.z - Math.cos(t) * r; return dist3(A, x, z, ft) - dist3(B, x, z, ft) - D; };
  for (let i = 0; i <= n; i++) { const t = i / n * 2 * Math.PI, F1 = f(t, 420), F0 = f(t, 0.01); if (F0 * F1 > 0) { cur = null; continue; } let a = 0.01, b = 420; for (let q = 0; q < 34; q++) { const m = (a + b) / 2; if (f(t, m) * F0 > 0) a = m; else b = m; } if (!cur) { cur = []; parts.push(cur); } cur.push({ x: A.x + Math.sin(t) * a, z: A.z - Math.cos(t) * a }); }
  if (parts.length > 1 && parts[0].length && parts[parts.length - 1].length) { const p = parts[0][0], q = parts[parts.length - 1], e = q[q.length - 1]; if (Math.hypot(p.x - e.x, p.z - e.z) < 1) { parts[0] = q.concat(parts[0].slice(1)); parts.pop(); } }
  return parts.filter(p => p.length > 1);
}

/* ---------- Was jeder Sensor sieht ---------- */
// c: { rx: [Kennungen], radN, radS, xpOff: Kennzeichen ohne Transponder, gnss, psr, ssr, ads, mlat }
const hash = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
const gau = (a, b, c) => Math.sqrt(-2 * Math.log(hash(a, b, c) + 1e-9)) * Math.cos(2 * Math.PI * hash(b, c, a));
const hasXp = (k, c) => !!AC[k].xp && c.xpOff !== k;
const heard = (k, t, c) => { const p = acAt(k, t); return RX.filter(r => c.rx.includes(r.id) && los(r, p.x, p.z, p.ft).ok); };
const KN = Object.keys(AC);
// Ergebnis: { ok, why, by, x, z, err }
function sense(src, k, t, c) {
  const p = acAt(k, t), no = (why, o) => Object.assign({ ok: false, why }, o);
  if (src === 'psr' || src === 'ssr') {
    if (src === 'ssr' && !hasXp(k, c)) return no(AC[k].xp ? 'transponder off' : 'no transponder'); const R = (src === 'psr' ? [RAD.N] : [RAD.N, RAD.S]).filter(r => r.id === 'N' ? c.radN : c.radS); if (!R.length) return no('switched off'); let last = null;
    for (const r of R) {
      const q = los(r, p.x, p.z, p.ft); if (q.L > r[src]) { last = last || no('out of range'); continue; } if (!q.ok) { last = no('behind a mountain', { b: q, r }); continue; }
      if (Math.atan2((p.ft - r.top) * HMK, q.L) > 45 * _D) { last = no('overhead the radar'); continue; }
      return { ok: true, by: r, L: q.L };
    }
    return last || no('out of range');
  }
  if (src === 'ads') { if (!AC[k].ads) return no(AC[k].xp ? 'no ADS-B' : 'no transponder'); if (!hasXp(k, c)) return no('transponder off'); if (!c.rx.length) return no('no receiver'); const h = heard(k, t, c); if (!h.length) return no('behind a mountain'); const q = reported(k, t, c.gnss); if (!q.ok) return no('no GNSS position', { h }); return { ok: true, h, x: q.x, z: q.z, off: q.off }; }
  if (!hasXp(k, c)) return no(AC[k].xp ? 'transponder off' : 'no transponder'); const h = heard(k, t, c); if (h.length < 3) return no(h.length + (h.length === 1 ? ' receiver' : ' receivers') + ' only', { h }); const D = dop(h, p.x, p.z, p.ft, h.length === 3); if (!D || D.h > 60) return no('poor geometry', { h }); return { ok: true, h, D };
}
// Letzter Messpunkt vor der Zeit t (n = 0, 1, 2 … weiter zurück): Zeit und gemessene Lage
const PER = { psr: 5, ssr: 5, ads: 1, mlat: 1 };
function plot(src, k, t, c, n) {
  n = n || 0; const i = KN.indexOf(k); let tk;
  if (src === 'psr' || src === 'ssr') { const r = src === 'ssr' && !(c.radN && sense(src, k, t, { ...c, radS: false }).ok) && c.radS ? RAD.S : RAD.N, p = acAt(k, t), ph = (w360(trkT(r, p)) / 360 + r.ph) * r.per; tk = Math.floor((t - ph) / r.per) * r.per + ph - n * r.per; }
  else tk = Math.floor(t) - n;
  if (tk < 0) return null; const s = sense(src, k, tk, c); if (!s.ok) return null; const p = acAt(k, tk); let x = p.x, z = p.z;
  if (src === 'psr' || src === 'ssr') { const r = s.by, b = trkT(r, p) * _D + gau(i, tk, src === 'psr' ? 1 : 2) * (src === 'psr' ? 0.15 : 0.06) * _D, d = Math.hypot(p.x - r.x, p.z - r.z) + gau(i, tk, 3) * 0.05; x = r.x + Math.sin(b) * d; z = r.z - Math.cos(b) * d; }
  else if (src === 'ads') { x = s.x; z = s.z; } else { const e = s.D.h * 10e-3 * CUS / 1.4; x += gau(i, tk, 5) * e; z += gau(i, tk, 6) * e; }
  return { t: tk, x, z, ft: p.ft, kt: p.kt, hdg: p.hdg, s };
}
// Zusammengeführte Spur: bestes Ziel aus allen Quellen; warn: ADS-B passt nicht zur unabhängigen Messung
const SRC = ['psr', 'ssr', 'mlat', 'ads'];
function track(k, t, c) {
  const P = {}; for (const s of SRC) if (c[s]) { const q = plot(s, k, t, c); if (q) P[s] = q; } const ks = Object.keys(P); if (!ks.length) return null;
  const ind = P.mlat || P.ssr || P.psr; let warn = false, best = P.ads || P.mlat || P.ssr || P.psr;
  if (P.ads && ind) { const q = reported(k, ind.t, c.gnss); if (Math.hypot(q.x - ind.x, q.z - ind.z) > 0.5 * NMK) { warn = true; best = ind; } }
  return { P, best, warn, id: !!(P.ads || P.ssr || P.mlat), src: ks };
}

/* ---------- Wer muss was haben? (EU) 2023/1770, IFR als GAT ---------- */
function must(kg, tas, rotor) { const big = kg > 5700 || tas > 250; return { els: true, ads: big, ehs: big && !rotor }; }

/* ---------- ADS-B-Nachricht: 112 Bit, DF17 ---------- */
const bitsOf = (v, n) => { let s = ''; for (let i = n - 1; i >= 0; i--) s += Math.floor(v / 2 ** i) % 2; return s; };
const toHex = b => { let s = ''; for (let i = 0; i < b.length; i += 4) s += parseInt(b.slice(i, i + 4), 2).toString(16).toUpperCase(); return s; };
const toBits = h => [...h].map(c => bitsOf(parseInt(c, 16), 4)).join('');
const POLY = '1111111111111010000001001';
function crc(b88) { const a = [...(b88 + '0'.repeat(24))].map(Number); for (let i = 0; i < b88.length; i++) if (a[i]) for (let j = 0; j < 25; j++) a[i + j] ^= +POLY[j]; return a.slice(b88.length).join(''); }
const NZ = 15;
function NL(lat) { const a = Math.abs(lat); if (a < 1e-9) return 59; if (a > 87) return 1; return Math.floor(2 * Math.PI / Math.acos(1 - (1 - Math.cos(Math.PI / (2 * NZ))) / Math.cos(a * _D) ** 2)); }
const md = (a, b) => a - b * Math.floor(a / b);
function cpr(lat, lon, odd) { const dl = 360 / (4 * NZ - odd), Yz = Math.floor(131072 * md(lat, dl) / dl + 0.5), rl = dl * (Yz / 131072 + Math.floor(lat / dl)), n = Math.max(1, NL(rl) - odd), dn = 360 / n, Xz = Math.floor(131072 * md(lon, dn) / dn + 0.5); return { y: md(Yz, 131072), x: md(Xz, 131072) }; }
// Lage aus einem geraden und einem ungeraden Paar (das gerade ist das neuere)
function uncpr(e, o) {
  const ye = e.y / 131072, yo = o.y / 131072, j = Math.floor(59 * ye - 60 * yo + 0.5); let a = 6 * (md(j, 60) + ye), b = 360 / 59 * (md(j, 59) + yo); if (a >= 270) a -= 360; if (b >= 270) b -= 360; if (NL(a) !== NL(b)) return null;
  const nl = NL(a), xe = e.x / 131072, xo = o.x / 131072, m = Math.floor(xe * (nl - 1) - xo * nl + 0.5), n = Math.max(nl, 1); let lo = 360 / n * (md(m, n) + xe); if (lo >= 180) lo -= 360; return { lat: a, lon: lo };
}
const CHR = '#ABCDEFGHIJKLMNOPQRSTUVWXYZ##### ###############0123456789######';
const F = (n, b, t) => ({ n, b, t });
function frame112(icao, me) { const head = bitsOf(17, 5) + bitsOf(5, 3) + toBits(icao), b = head + me.map(f => f.b).join(''), c = crc(b); return { f: [F('Format', bitsOf(17, 5), 'DF 17'), F('Capability', bitsOf(5, 3), 'airborne'), F('Address', toBits(icao), icao), ...me, F('Parity', c, 'error check')], bits: b + c, hex: toHex(b + c) }; }
const MSG = {
  id: (icao, cs) => frame112(icao, [F('Type', bitsOf(4, 5) + bitsOf(cs === 'HELI 5' ? 7 : 3, 3), cs === 'HELI 5' ? 'rotorcraft' : 'large'), F('Identification', [...cs.replace(' ', '').padEnd(8).slice(0, 8)].map(c => bitsOf(CHR.indexOf(c), 6)).join(''), cs.replace(' ', ''))]),
  pos: (icao, lat, lon, ft, odd, ok) => { const n = Math.round((ft + 1000) / 25), b = bitsOf(n, 11), alt = b.slice(0, 7) + '1' + b.slice(7), c = cpr(lat, lon, odd); if (ok === false) return frame112(icao, [F('Type', '00000000', 'no position'), F('Altitude', alt, `${(n * 25 - 1000).toLocaleString('en-US')} ft`), F('Time and format', '00', '–'), F('Latitude', '0'.repeat(17), 'missing'), F('Longitude', '0'.repeat(17), 'missing')]); return frame112(icao, [F('Type', bitsOf(11, 5) + '000', 'NIC 8'), F('Altitude', alt, `${(n * 25 - 1000).toLocaleString('en-US')} ft`), F('Time and format', '0' + odd, odd ? 'odd' : 'even'), F('Latitude', bitsOf(c.y, 17), lat.toFixed(4) + '°'), F('Longitude', bitsOf(c.x, 17), lon.toFixed(4) + '°')]); },
  vel: (icao, kt, trk, vs) => { const e = Math.round(kt * Math.sin(trk * _D)), n = Math.round(kt * Math.cos(trk * _D)), r = Math.round(Math.abs(vs) / 64); return frame112(icao, [F('Type', bitsOf(19, 5) + bitsOf(1, 3) + '00' + bitsOf(2, 3), 'NACv 2'), F('East–west', (e < 0 ? '1' : '0') + bitsOf(Math.abs(e) + 1, 10), `${Math.abs(e)} kt ${e < 0 ? 'W' : 'E'}`), F('North–south', (n < 0 ? '1' : '0') + bitsOf(Math.abs(n) + 1, 10), `${Math.abs(n)} kt ${n < 0 ? 'S' : 'N'}`), F('Vertical rate', '1' + (vs < 0 ? '1' : '0') + bitsOf(r + 1, 9), `${vs < 0 ? '−' : ''}${(r * 64).toLocaleString('en-US')} ft/min`), F('GNSS height', '00' + '0' + bitsOf(1, 7), '0 ft')]); },
  st: (icao, nac, sil) => frame112(icao, [F('Type', bitsOf(31, 5) + '000', 'status'), F('Equipment', '0'.repeat(32), '–'), F('Version', bitsOf(2, 3), '2'), F('NIC supplement', '0', '0'), F('NACp', bitsOf(nac, 4), String(nac)), F('GVA', bitsOf(2, 2), '2'), F('SIL', bitsOf(sil, 2), String(sil)), F('Other', '1000', '–')]),
};

/* ---------- Nordatlantik: Zürich – New York auf dem Grosskreis, FL350 ---------- */
const O = { from: [47.458, 8.555], to: [40.64, -73.78], kt: 480, fl: 350, t0: 1.75, t1: 6.0 };   // t in Stunden nach dem Start
const uv = (la, lo) => [Math.cos(la * _D) * Math.cos(lo * _D), Math.sin(la * _D), -Math.cos(la * _D) * Math.sin(lo * _D)];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => { const l = Math.hypot(...a); return a.map(v => v / l); }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
{ const a = uv(...O.from), b = uv(...O.to); O.u = a; O.N = unit(crs(a, b)); O.w = crs(O.N, a); O.L = Math.acos(dot(a, b)); O.nm = O.L * 6371 / NMK; }
const geo = u => ({ lat: Math.asin(_cl(u[1], -1, 1)) / _D, lon: Math.atan2(-u[2], u[0]) / _D });
const oDir = (nm, off) => { const s = nm * NMK / 6371, o = (off || 0) * NMK / 6371, p = O.u.map((v, i) => v * Math.cos(s) + O.w[i] * Math.sin(s)); return unit(p.map((v, i) => v * Math.cos(o) + O.N[i] * Math.sin(o))); };   // off > 0: rechts der Strecke
const nmAtLon = lon => { let a = 0, b = O.nm; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (geo(oDir(m)).lon > lon) a = m; else b = m; } return a; };
O.wp = [-10, -20, -30, -40, -50, -60].map(l => { const nm = nmAtLon(l); return { lon: l, nm, t: nm / O.kt, ...geo(oDir(nm)) }; });
O.D = 2.95;                                                // Stunde, in der die Abweichung beginnt
const sm = u => { u = _cl(u, 0, 1); return u * u * (3 - 2 * u); };
// wahre Lage: dev '' | 'alt' (steigt ohne Freigabe 600 ft) | 'lat' (weicht einem Gewitter 14 NM nach rechts aus)
function oPos(t, dev) { const nm = O.kt * t, ft = O.fl * 100 + (dev === 'alt' ? 600 * sm((t - O.D) * 60 / 4) : 0), off = dev === 'lat' ? 14 * sm((t - O.D) * 60 / 10) * (1 - sm((t - O.D - 0.6) * 60 / 10)) : 0; return { nm, ft, off, u: oDir(nm, off), t }; }
const LVL = 300, LATD = 5, EMG = 64 / 3600;
// Alle ADS-C-Meldungen bis t: { t, k: periodic | waypoint | level | lateral | demand | emergency, p }
function oReports(t, o) {
  const L = [], add = (q, k) => { if (q <= t && q >= O.t0) L.push({ t: q, k, p: oPos(q, o.dev) }); }, iv = o.iv / 60;
  if (o.per !== false) for (let q = O.t0; q <= t; q += iv) { if (o.emg && q >= o.emg) break; add(q, 'periodic'); }
  if (o.ev) { for (const w of O.wp) add(w.t, 'waypoint'); if (o.dev) { let q = O.D; while (q < O.D + 1) { const p = oPos(q, o.dev); if (o.dev === 'alt' ? Math.abs(p.ft - O.fl * 100) > LVL : Math.abs(p.off) > LATD) { add(q, o.dev === 'alt' ? 'level' : 'lateral'); break; } q += 1 / 3600; } } }
  for (const q of o.dem || []) add(q, 'demand'); if (o.emg) for (let q = o.emg; q <= t; q += EMG) add(q, 'emergency');
  return L.sort((a, b) => a.t - b.t);
}
// Bild des Lotsen: letzte Meldung, auf der freigegebenen Strecke weitergerechnet
function oSeen(t, o) { const L = oReports(t, o); if (!L.length) return null; const r = L[L.length - 1]; return { r, n: L.length, age: (t - r.t) * 3600, nm: r.p.nm + O.kt * (t - r.t), off: r.p.off, ft: r.p.ft, u: oDir(r.p.nm + O.kt * (t - r.t), r.p.off) }; }
/* Satelliten: 66 Stück, 6 Bahnen zu 11, 780 km hoch, Umlauf rund 100 min */
const SATH = 780, SATN = 66, SATP = 2 * Math.PI * Math.sqrt((6371 + SATH) ** 3 / 398600.4418);
function satU(i, t) { const p = Math.floor(i / 11), q = i % 11, inc = 86.4 * _D, ra = p * 31.6 * _D - (t * 3600) * 7.2921e-5, a = q / 11 * 2 * Math.PI + (p % 2) * Math.PI / 11 + t * 3600 / SATP * 2 * Math.PI; const x = Math.cos(a), y = Math.sin(a) * Math.cos(inc), h = Math.sin(a) * Math.sin(inc); return [x * Math.cos(ra) - y * Math.sin(ra), h, -(x * Math.sin(ra) + y * Math.cos(ra))]; }
const SATC = (() => { const e = 8.2 * _D; return Math.PI / 2 - e - Math.asin(6371 * Math.cos(e) / (6371 + SATH)); })();   // halber Öffnungswinkel des Fussabdrucks am Erdmittelpunkt
const satsSee = (u, t) => { const L = []; for (let i = 0; i < SATN; i++) { const c = dot(satU(i, t), u); if (c > Math.cos(SATC)) L.push({ i, a: Math.acos(_cl(c, -1, 1)) }); } return L.sort((a, b) => a.a - b.a); };
const horizonNm = (h1, h2) => 1.23 * (Math.sqrt(Math.max(0, h1)) + Math.sqrt(Math.max(0, h2)));
// Bodenempfänger rund um den Atlantik (erfundenes Netz an echten Orten)
const OGS = [['Shannon', 52.7, -8.92], ['Brest', 48.45, -4.42], ['Keflavik', 63.98, -22.6], ['Zurich', 47.46, 8.55], ['London', 51.47, -0.45], ['Qaqortoq', 60.72, -46.03], ['St John’s', 47.62, -52.75], ['Goose Bay', 53.32, -60.42], ['Halifax', 44.88, -63.51], ['New York', 40.64, -73.78]].map(([n, la, lo]) => ({ n, la, lo, u: uv(la, lo) }));
const ogsSee = (u, ft) => OGS.filter(g => Math.acos(_cl(dot(g.u, u), -1, 1)) * 6371 / NMK < horizonNm(100, ft));
const oce = lon => lon > -15 ? 'Shannon' : lon > -30 ? 'Shanwick' : 'Gander';
if (typeof module !== 'undefined' && module.exports) module.exports = { HG, hM, gFt, ll, RAD, RX, rxOf, RXSET, los, needField, coverField, sharePct, COV, TEND, AC, KN, acAt, JAM, inJam, jamIn, reported, dop, ellipse, solve, dist3, hyper, sense, plot, track, SRC, must, MSG, uncpr, cpr, crc, toBits, toHex, NL, O, geo, oDir, oPos, oReports, oSeen, satU, satsSee, SATC, SATP, horizonNm, OGS, ogsSee, CUS, NMK, KX, KZ, HMK, rng, w180, w360, trkT, latOf, lonOf, heard, LVL, LATD };
