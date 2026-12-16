// Rechnungen (auch mit node prüfbar, siehe ../pruefen.js): ISA, Widerstandspolare und Schub des A321neo (gerundete Lehrwerte,
// keine Herstellerdaten), Driftdown mit einem Triebwerk (Brutto- und Nettoflugbahn), Gelände über den Alpen mit dem Korridor
// von 5 NM beidseits der Route, Ausweichrouten und die Kurven für den Reiseflug (Widerstand, Leistung, Vx, Vy, Reichweite, Flugdauer).
// Einheiten innen SI (m, m/s, N, kg), aussen wie in der Prüfung: ft, kt, NM, t.
const G0 = 9.80665, FT = 0.3048, KT = 0.514444, NM = 1852, RHO0 = 1.225;

/* ---------- ISA ---------- */
// Druckhöhe ft und Abweichung von der ISA (°C) → Temperatur (K), Dichteverhältnis σ, Schallgeschwindigkeit (m/s)
function atm(ft, dT) {
  const h = ft * FT, dt = dT || 0;
  let Ti, p;
  if (h < 11000) { Ti = 288.15 - 0.0065 * h; p = Math.pow(Ti / 288.15, 5.25588); }
  else { Ti = 216.65; p = 0.22336 * Math.exp(-(h - 11000) / 6341.62); }
  const Tk = Ti + dt, sigma = p * 288.15 / Tk;
  return { T: Tk, sigma, rho: RHO0 * sigma, a: Math.sqrt(1.4 * 287.05 * Tk), delta: p };
}

/* ---------- A321neo: Polare und Schub (Lehrwerte) ---------- */
const AC = {
  S: 122.6,          // Flügelfläche m²
  CD0: 0.0210,       // Nullwiderstand, glatt
  dCD0eo: 0.0035,    // mit einem Triebwerk aus: stehender Fan, Seitenruder und Querruder getrimmt
  k: 0.040,          // induzierter Widerstand: CDi = k · CL²  →  (L/D)max ≈ 17
  Mcr: 0.74, kw: 40, // Wellenwiderstand über Mcr: kw · (M − Mcr)⁴
  Tmct: 95000,       // höchster Dauerschub (MCT) je Triebwerk auf Meereshöhe, N (ohne Fahrt)
  Tmcl: 90000,       // Steigschub (CLB) je Triebwerk, N
  lapse: 0.85,       // Schub ∝ σ^lapse
  flat: 10,          // flach geregelt bis ISA +10 °C, darüber 0.5 % weniger je °C
  tsfc: 0.0158,      // spez. Verbrauch kg je N und Stunde (≈ 0.55 lb/lbf/h)
  net: 0.011,        // Nettoflugbahn: Bruttogradient minus 1.1 % (zweistrahlig)
  vmo: 350, mmo: 0.82,
};
const CLmd = (oei) => Math.sqrt((AC.CD0 + (oei ? AC.dCD0eo : 0)) / AC.k);
// Widerstand (N) bei Masse t, Höhe ft, EAS (m/s)
function drag(m, ft, ve, o) {
  o = o || {}; const A = atm(ft, o.dT), W = m * 1000 * G0, q = 0.5 * RHO0 * ve * ve, CL = W / (q * AC.S);
  const vt = ve / Math.sqrt(A.sigma), M = vt / A.a;
  const cd0 = AC.CD0 + (o.oei ? AC.dCD0eo : 0), cdw = M > AC.Mcr ? AC.kw * Math.pow(M - AC.Mcr, 4) : 0;
  const Dp = q * AC.S * (cd0 + cdw), Di = q * AC.S * AC.k * CL * CL;
  return { D: Dp + Di, Dp, Di, Dw: q * AC.S * cdw, CL, M, vt, W };
}
// Schub aller laufenden Triebwerke (N): rating 'mct' oder 'clb', n Triebwerke
function thrust(ft, o) {
  o = o || {}; const A = atm(ft, o.dT), dT = o.dT || 0;
  const per = (o.rating === 'clb' ? AC.Tmcl : AC.Tmct) * Math.pow(A.sigma, AC.lapse)
    * (dT > AC.flat ? 1 - 0.005 * (dT - AC.flat) : 1) * (o.ai ? 0.98 : 1);
  return per * (o.n == null ? 2 : o.n);
}
// Geschwindigkeit des geringsten Widerstands (green dot) als EAS m/s
const vmdE = (m, oei) => Math.sqrt(2 * m * 1000 * G0 / (RHO0 * AC.S * CLmd(oei)));

/* ---------- Gelände: ein Streifen der Alpen, frei erfunden ---------- */
// x: km entlang der Airway von Zürich (x = 0) nach Südwesten über die Alpen bis Turin (x = 270), z: km quer (+ = rechts der Flugrichtung).
// Mittelland 1,500 ft, Voralpen, lange Hochalpen mit Gipfeln bis etwa 14,500 ft (x 75 bis 210), Südhang, Poebene 1,000 ft.
const GEO = { x0: -22, x1: 292, z0: -52, z1: 52, zrh: { x: 0, z: 0, ft: 1416, n: 'Zürich' }, dest: { x: 270, z: 0, ft: 989, n: 'Turin' } };
function hash2(x, z) { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = hash2(xi, zi), b = hash2(xi + 1, zi), c = hash2(xi, zi + 1), d = hash2(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, z, n) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < (n || 5); i++) { s += a * vnoise(x * f, z * f); f *= 2.03; a *= 0.5; } return s; }
const sm = (x, a, b) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
// Gebirgsanteil 0 … 1 und Grundhöhe (ft) entlang x
function mtnOf(x) { return sm(x, 22, 62) * (1 - sm(x, 212, 244)); }
function baseFt(x) {
  const crest = sm(x, 50, 92) * (1 - sm(x, 196, 232)), plain = sm(x, 214, 246);
  return 1500 * (1 - plain) + 950 * plain + 2600 * mtnOf(x) + 6600 * crest;
}
// Tal für die Ausweichroute (Polylinie in km): vom Punkt ESKAP über ein langes Tal nach Südwesten in die Poebene
const VALLEY = [[75, 0], [90, -16], [115, -28], [150, -32], [185, -28], [215, -17], [242, -6]];
function distPoly(P, x, z) {
  let best = 1e9;
  for (let i = 0; i < P.length - 1; i++) {
    const ax = P[i][0], az = P[i][1], bx = P[i + 1][0], bz = P[i + 1][1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
    const u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)), ex = ax + dx * u - x, ez = az + dz * u - z;
    best = Math.min(best, ex * ex + ez * ez);
  }
  return Math.sqrt(best);
}
const LAKES = [{ x: 22, z: 6, a: 13, b: 1.6, r: -0.35, ft: 1340, n: 'Lake Zürich' }, { x: 40, z: -14, a: 10, b: 1.5, r: 0.6, ft: 1420, n: 'Lake Lucerne' }, { x: 238, z: 24, a: 9, b: 1.3, r: 1.2, ft: 950, n: 'Lago Maggiore' }];
function lakeIn(L, x, z) { const c = Math.cos(L.r), s = Math.sin(L.r), dx = x - L.x, dz = z - L.z, u = (dx * c + dz * s) / L.a, v = (-dx * s + dz * c) / L.b; return u * u + v * v; }
function hFt(x, z) {
  const m = mtnOf(x), b = baseFt(x);
  const peaks = (fbm(x * 0.075 + 3.1, z * 0.075 - 1.7, 5) - 0.42) * 8200 * m;
  const ridges = (0.32 - Math.abs(fbm(x * 0.11 - 9, z * 0.11 + 4, 4) - 0.5)) * 3800 * m;
  const hills = (fbm(x * 0.2 + 11, z * 0.2 + 7, 4) - 0.5) * 700 * (1 - m);
  let h = b + peaks + ridges + hills;
  // Tal der Ausweichroute: Talboden 2,500 bis 4,500 ft, Flanken steigen bis 12 km Abstand
  const d = distPoly(VALLEY, x, z);
  if (d < 16 && x > 73 && x < 246) {
    const floor = 1800 + 2600 * sm(x, 78, 115) * (1 - sm(x, 190, 240)), cap = floor + (8800 - floor) * Math.pow(Math.min(1, d / 13), 1.4) + (fbm(x * 0.2, z * 0.2, 3) - 0.5) * 900;
    const w = 1 - sm(d, 12, 16); h = h * (1 - w) + Math.min(h, cap) * w;
  }
  for (const L of LAKES) { const q = lakeIn(L, x, z); if (q < 1) h = L.ft - 60; else if (q < 1.8) h = Math.min(h, L.ft + (q - 1) * 1600); }
  return Math.max(h, 450);
}

// Höhen einmal auf ein Gitter (0.5 km) rechnen; Korridor und Gelände lesen dann nur noch nach
const HG = { d: 0.5, nx: 0, nz: 0, h: null };
function hGrid(x, z) {
  if (!HG.h) { HG.nx = Math.round((GEO.x1 - GEO.x0) / HG.d) + 1; HG.nz = Math.round((GEO.z1 - GEO.z0) / HG.d) + 1; HG.h = new Float32Array(HG.nx * HG.nz); for (let j = 0; j < HG.nz; j++) for (let i = 0; i < HG.nx; i++) HG.h[j * HG.nx + i] = hFt(GEO.x0 + i * HG.d, GEO.z0 + j * HG.d); }
  const u = Math.max(0, Math.min(HG.nx - 1.001, (x - GEO.x0) / HG.d)), v = Math.max(0, Math.min(HG.nz - 1.001, (z - GEO.z0) / HG.d)), i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, H = HG.h, n = HG.nx;
  return (H[j * n + i] * (1 - fu) + H[j * n + i + 1] * fu) * (1 - fv) + (H[(j + 1) * n + i] * (1 - fu) + H[(j + 1) * n + i + 1] * fu) * fv;
}

/* ---------- Routen und Korridor ---------- */
// Polylinie aus Punkten [x, z] → Funktion für Punkt und Richtung bei Strecke s (km)
function polyline(P) {
  const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const L = cum[cum.length - 1];
  function at(s) {
    s = Math.max(0, Math.min(L, s)); let i = 1; while (i < P.length - 1 && cum[i] < s) i++;
    const u = (s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1), x = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, z = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u;
    const dx = P[i][0] - P[i - 1][0], dz = P[i][1] - P[i - 1][1], l = Math.hypot(dx, dz) || 1;
    return { x, z, dx: dx / l, dz: dz / l };
  }
  return { P, cum, L, at };
}
const ESKAP = 75;  // km nach Zürich: hier zweigt die Ausweichroute ins Tal ab
const CORR = 9.26; // 5 NM beidseits
// Weg nach dem Ausfall bei sF (km nach Zürich auf der Airway): 'cont' weiter nach Turin,
// 'back' Umkehrkurve (Radius 4 km, nach rechts) und zurück nach Zürich, 'esc' über ESKAP ins Tal und nach Turin.
function routeAfter(kind, sF) {
  const mx = GEO.dest.x;
  if (kind === 'cont') return polyline([[sF, 0], [mx, 0]]);
  if (kind === 'back') { const R = 4, P = [[sF, 0]]; for (let k = 1; k <= 12; k++) { const a = k / 12 * Math.PI; P.push([sF + R * Math.sin(a), R - R * Math.cos(a)]); } P.push([Math.max(4, sF - 6), 2 * R], [0, 0]); return polyline(P); }
  if (kind === 'esc') { if (sF > ESKAP) return null; const P = sF < ESKAP - 0.1 ? [[sF, 0]] : []; return polyline(P.concat(VALLEY, [[mx, 0]])); }
  return null;
}
// höchstes Gelände im Korridor (±5 NM) quer zur Route, je km
function corridor(rt, half) {
  const out = [], hw = half || CORR;
  for (let s = 0; s <= rt.L + 1e-6; s += 1) {
    const p = rt.at(s), nx = -p.dz, nz = p.dx; let mx = 0;
    for (let q = -hw; q <= hw + 1e-6; q += hw / 8) for (const a of [-0.5, 0, 0.5]) mx = Math.max(mx, hGrid(p.x + nx * q + p.dx * a, p.z + nz * q + p.dz * a));
    out.push(mx);
  }
  return out;
}
const corrAt = (C, s) => { const u = Math.max(0, Math.min(C.length - 1.001, s)), i = Math.floor(u), f = u - i; return C[i] + (C[i + 1] - C[i]) * f; };

/* ---------- Driftdown ---------- */
// o: { m (t), fl (ft), sF (km), route, strat: 'gd' (green dot, Hindernis-Strategie) | 'std' (300 kt), wind (kt, + Rückenwind auf
// dem Weg nach Süden), dT (°C), ai (Enteisung), corr (Korridor ft-Array, optional) }.
// Bruttobahn: so fliegt das Flugzeug. Nettobahn: Bruttogradient − 1.1 %; sie muss das Gelände im Korridor um 2,000 ft
// überfliegen, bis sie waagrecht wird (Nettodecke) und weiter bis zum Flugplatz. Am Schluss Endanflug mit 3°.
function speedFor(o, ft) {
  if (o.strat === 'std') { const A = atm(ft, o.dT), ve = 300 * KT, vtM = 0.78 * A.a; return Math.min(ve, vtM * Math.sqrt(A.sigma)); }
  return vmdE(o.m, true);
}
function gradAt(o, ft) {
  const ve = speedFor(o, ft), d = drag(o.m, ft, ve, { oei: true, dT: o.dT }), T = thrust(ft, { n: 1, dT: o.dT, ai: o.ai });
  return { g: (T - d.D) / d.W, ve, vt: d.vt, T, D: d.D };
}
// Decke mit einem Triebwerk (ft), brutto (minus = 0) oder netto (minus = 1.1 %)
function ceiling(o, minus) { let lo = 0, hi = 45000; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (gradAt(Object.assign({}, o, { strat: 'gd' }), mid).g - (minus || 0) > 0) lo = mid; else hi = mid; } return lo; }
function driftdown(o) {
  const rt = o.rt || routeAfter(o.route, o.sF); if (!rt) return null;
  const C = o.corr || corridor(rt), dest = o.route === 'back' ? GEO.zrh : GEO.dest, step = 0.5;
  const wind = (o.route === 'back' ? -1 : 1) * (o.wind || 0) * KT;  // Wind von Norden: nach dem Umkehren Gegenwind
  // 1. Driftdown ohne Rücksicht auf die Landung: Brutto- und Nettobahn über die ganze Strecke.
  const raw = []; let hg = o.fl, hn = o.fl, lvlG = null, lvlN = null;
  for (let s = 0; s <= rt.L + 1e-6; s += step) {
    const gg = gradAt(o, hg), gn = gradAt(o, hn);
    raw.push({ s, hg, hn, terr: corrAt(C, s), vt: gg.vt, ve: gg.ve, g: gg.g, gn: gn.g - AC.net, gsG: gg.vt + wind });
    const dG = Math.min(0, gg.g) * gg.vt / Math.max(40, gg.vt + wind) * step * 1000 / FT, dN = Math.min(0, gn.g - AC.net) * gn.vt / Math.max(40, gn.vt + wind) * step * 1000 / FT;
    if (gg.g >= 0 && lvlG === null) lvlG = { s, ft: hg }; if (gn.g - AC.net >= 0 && lvlN === null) lvlN = { s, ft: hn };
    hg += dG; hn += dN;
  }
  // 2. Sinkflug zur Landung: ab dem ersten Punkt sB, von dem die gerade Linie zum Platz überall 2,000 ft über dem Gelände im
  //    Korridor bleibt (die letzten 20 km sind der Anflug). Geprüft wird die Nettobahn, wo der Driftdown sie bestimmt (unter
  //    der Linie), bis 20 km vor dem Platz. minClr = 1e9 heisst: der Driftdown begrenzt nirgends.
  const n = raw.length, ok = k => { const a = raw[k], dh = a.hg - dest.ft, d = rt.L - a.s; if (d <= 0) return true; for (let q = k + 1; q < n && rt.L - raw[q].s >= 20; q++) { const h = a.hg - dh * (raw[q].s - a.s) / d; if (h < raw[q].terr + 2000) return false; } return true; };
  let kB = n - 1; for (let k = 0; k < n; k++) if (ok(k)) { kB = k; break; }
  const sB = raw[kB].s, hB = raw[kB].hg;
  const desc = s => s < sB ? 1e9 : hB - (hB - dest.ft) * (s - sB) / Math.max(0.5, rt.L - sB);
  const pts = []; let minClr = 1e9, minAt = 0, tsec = 0, fin = null;
  for (const a of raw) {
    const cap = desc(a.s), gG = Math.min(a.hg, cap), gN = Math.min(a.hn, cap);
    if (cap < a.hg && fin === null) fin = a.s;
    if (rt.L - a.s >= 20 && a.hn <= cap) { const c = a.hn - a.terr; if (c < minClr) { minClr = c; minAt = a.s; } }
    pts.push({ s: a.s, hg: gG, hn: gN, terr: a.terr, vt: a.vt, ve: a.ve, g: a.g, gn: a.gn, fin: fin !== null });
    tsec += step * 1000 / Math.max(40, a.gsG);
  }
  const sD = sB;
  return { rt, C, pts, minClr, minAt, ok: minClr >= 1990, sD, lvlG, lvlN, fin, time: tsec, dest, ceilG: ceiling(o, 0), ceilN: ceiling(o, AC.net) };
}
// Für jeden Ausfallpunkt: welche Wege reichen (Mindestabstand netto ≥ 2,000 ft)? Liefert je km die Abstände.
function decisionMap(o, kinds, step) {
  const out = {}; step = step || 4;
  for (const k of kinds) { out[k] = []; for (let s = 0; s <= GEO.dest.x + 1e-6; s += step) { const r = driftdown(Object.assign({}, o, { route: k, sF: s, corr: null, rt: null })); out[k].push({ s, clr: r ? r.minClr : null }); } }
  return out;
}

/* ---------- Reiseflug: Kurven ---------- */
// Für Masse m (t), Höhe ft, Wind (kt, + Rückenwind), dT: Widerstand und Leistung über TAS; Vx, Vy, VMD, MRC, LRC, Vmp.
function cruise(o) {
  const A = atm(o.fl, o.dT), w = (o.wind || 0) * KT, Tav = thrust(o.fl, { n: 2, rating: 'clb', dT: o.dT });
  const vsE = Math.sqrt(2 * o.m * 1000 * G0 / (RHO0 * AC.S * 1.45));  // Überziehgeschwindigkeit glatt (CLmax 1.45); Kurven ab hier
  const vmaxE = Math.min(AC.vmo * KT, AC.mmo * A.a * Math.sqrt(A.sigma)) * 1.12;
  const N = 220, rows = [];
  for (let i = 0; i <= N; i++) {
    const ve = vsE + (vmaxE - vsE) * i / N, d = drag(o.m, o.fl, ve, { dT: o.dT });
    const ff = AC.tsfc * d.D, gs = d.vt + w; // ff kg/h
    rows.push({ ve, vt: d.vt, M: d.M, D: d.D, Dp: d.Dp, Di: d.Di, Dw: d.Dw, P: d.D * d.vt, ff, sr: gs > 0 ? (gs / KT) / ff * 1000 : 0, xs: Tav - d.D, roc: (Tav - d.D) * d.vt / d.W, gam: (Tav - d.D) / d.W });
  }
  const best = (f, sgn) => rows.reduce((a, r) => (f(r) * sgn > f(a) * sgn ? r : a), rows[0]);
  const vmd = best(r => r.D, -1), vmp = best(r => r.P, -1), mrc = best(r => r.sr, 1), vy = best(r => r.roc, 1), vx = best(r => r.gam, 1);
  // LRC: schneller als MRC, bei 99 % der besten spezifischen Reichweite
  let lrc = mrc; for (const r of rows) if (r.vt > mrc.vt && r.sr >= 0.99 * mrc.sr) lrc = r;
  return { rows, vmd, vmp, mrc, lrc, vy, vx, Tav, A, wind: w, vsE, vmaxE, vlo: vsE * 1.25 };
}
// Punkt auf der Kurve zur EAS
function cruiseAt(o, ve) { const A = atm(o.fl, o.dT), d = drag(o.m, o.fl, ve, { dT: o.dT }), ff = AC.tsfc * d.D, gs = d.vt + (o.wind || 0) * KT; return { ve, vt: d.vt, M: d.M, D: d.D, Dp: d.Dp, Di: d.Di, Dw: d.Dw, CL: d.CL, W: d.W, ff, sr: gs > 0 ? (gs / KT) / ff * 1000 : 0, A }; }

if (typeof module !== 'undefined') module.exports = { hGrid, atm, AC, drag, thrust, vmdE, CLmd, hFt, GEO, VALLEY, ESKAP, CORR, routeAfter, corridor, corrAt, driftdown, ceiling, decisionMap, cruise, cruiseAt, KT, FT, NM, G0, LAKES, lakeIn, mtnOf, fbm, hash2, polyline, gradAt, speedFor };
