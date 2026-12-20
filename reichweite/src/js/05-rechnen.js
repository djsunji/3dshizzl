// Rechnungen (auch mit node prüfbar, siehe ../pruefen.js): ISA, Widerstandspolare, Schub, Leistung und Verbrauch des A321neo
// (Strahltriebwerk) und der Dash 8-400 (Propellerturbine), gerundete Lehrwerte, keine Herstellerdaten.
// Daraus: Kurven über der Fahrt (Widerstand, Leistung, Verbrauch, spezifische Reichweite), die benannten Fahrten (VMD, VMP,
// MRC, LRC, Vx, Vy, ECON nach Cost Index), und Abläufe mit Treibstoffverbrauch: Reichweite mit fester Treibstoffmenge,
// Warteschleife bis der Treibstoff aufgebraucht ist, Steigflug mit Vx und Vy, Gleitflug mit VMD und VMP.
// Einheiten innen SI (m, m/s, N, kg, W), aussen wie in der Prüfung: ft, kt, NM, t, kg/h.
const G0 = 9.80665, FT = 0.3048, KT = 0.514444, NM = 1852, RHO0 = 1.225;

/* ---------- ISA ---------- */
function atm(ft, dT) {
  const h = ft * FT, dt = dT || 0;
  let Ti, p;
  if (h < 11000) { Ti = 288.15 - 0.0065 * h; p = Math.pow(Ti / 288.15, 5.25588); }
  else { Ti = 216.65; p = 0.22336 * Math.exp(-(h - 11000) / 6341.62); }
  const Tk = Ti + dt, sigma = p * 288.15 / Tk;
  return { T: Tk, sigma, rho: RHO0 * sigma, a: Math.sqrt(1.4 * 287.05 * Tk), delta: p };
}

/* ---------- Die beiden Flugzeuge (Lehrwerte) ---------- */
// jet: Schub fast unabhängig von der Fahrt, Verbrauch ∝ Schub (TSFC).  prop: Leistung fast unabhängig von der Fahrt,
// Verbrauch ∝ Wellenleistung (PSFC), Schub = η · P / V.
const ACS = {
  a321: {
    n: 'A321neo', kind: 'jet', S: 122.6, CD0: 0.0210, dCD0eo: 0.0035, k: 0.040, Mcr: 0.75, mcl: 0.3, kw: 60, CLmax: 1.45,  // Wellenwiderstand ab Mcr, das mit dem Auftriebsbeiwert sinkt
    Tclb: 95000,      // Steigschub je Triebwerk auf Meereshöhe ohne Fahrt (N), fällt mit σ^0.85
    Tmct: 100000, lapse: 0.85, flat: 10,
    tsfc: 0.0545,     // kg je N und Stunde im Reiseflug (≈ 0.53 lb/lbf/h), ∝ √(T/216.65 K), höher bei wenig Schub
    vmo: 350, mmo: 0.82, mMin: 58, mMax: 97, mTyp: 78, fuelMax: 32.9,
  },
  dash: {
    n: 'Dash 8-400', kind: 'prop', S: 63.08, CD0: 0.0270, dCD0eo: 0.0040, k: 0.0319, Mcr: 0.62, kw: 40, CLmax: 1.5,
    Pmcr: 3100000,    // höchste Reiseleistung je Triebwerk auf Meereshöhe (W), fällt mit σ^0.75
    Pmct: 3600000, lapse: 0.75, flat: 15,
    psfc: 0.272,      // kg je kWh Wellenleistung (≈ 0.45 lb/shp/h)
    eta: 0.82,        // Propellerwirkungsgrad im Reiseflug, langsam weniger
    vmo: 286, mmo: 0.62, mMin: 18, mMax: 29.5, mTyp: 26, fuelMax: 5.3,
  },
};
const CLmd = (A, oei) => Math.sqrt((A.CD0 + (oei ? A.dCD0eo : 0)) / A.k);
// Geschwindigkeit des geringsten Widerstands als EAS (m/s), Masse in t
const vmdE = (A, m, oei) => Math.sqrt(2 * m * 1000 * G0 / (RHO0 * A.S * CLmd(A, oei)));
// Überziehgeschwindigkeit (EAS, glatt) und höchste Fahrt (EAS) in dieser Höhe
const vsE = (A, m) => Math.sqrt(2 * m * 1000 * G0 / (RHO0 * A.S * A.CLmax));
function vmaxE(A, ft, dT) { const Q = atm(ft, dT); return Math.min(A.vmo * KT, A.mmo * Q.a * Math.sqrt(Q.sigma)); }
const etaOf = (A, vt) => A.eta * Math.min(1, Math.pow(vt / 105, 0.35)) * (1 - 0.6 * Math.max(0, vt / KT - 330) / 100);

// Alles zu einem Flugzustand: Masse t, Höhe ft, EAS m/s; o = { dT, oei, n (laufende Triebwerke), rating 'clb'|'mct' }
function perf(A, m, ft, ve, o) {
  o = o || {};
  const Q = atm(ft, o.dT), W = m * 1000 * G0, q = 0.5 * RHO0 * ve * ve, CL = W / (q * A.S);
  const vt = ve / Math.sqrt(Q.sigma), M = vt / Q.a;
  const mcr = A.Mcr - (A.mcl || 0) * (CL - 0.5), cd0 = A.CD0 + (o.oei ? A.dCD0eo : 0), cdw = M > mcr ? A.kw * Math.pow(M - mcr, A.kp || 4) : 0;
  const Dp = q * A.S * cd0, Dw = q * A.S * cdw, Di = q * A.S * A.k * CL * CL, D = Dp + Dw + Di;
  const n = o.n == null ? 2 : o.n, hot = (o.dT || 0) > A.flat ? 1 - 0.006 * ((o.dT || 0) - A.flat) : 1;
  let Tav, Pav = 0, ff, sfcNote;
  if (A.kind === 'jet') {
    Tav = (o.rating === 'mct' ? A.Tmct : A.Tclb) * Math.pow(Q.sigma, A.lapse) * hot * n;
    const r = D / Math.max(1, A.Tclb * Math.pow(Q.sigma, A.lapse) * hot * 2);          // Schubstellung (Anteil am Steigschub)
    const sfc = A.tsfc * Math.sqrt(Q.T / 216.65) * (1 + 0.9 * Math.pow(Math.max(0, 0.78 - r), 2));
    ff = sfc * D; sfcNote = sfc;
  } else {
    const eta = etaOf(A, vt);
    Pav = (o.rating === 'mct' ? A.Pmct : A.Pmcr) * Math.pow(Q.sigma, A.lapse) * hot * n;
    Tav = eta * Pav / Math.max(vt, 30);
    const Pshaft = D * vt / eta;
    ff = A.psfc * Pshaft / 1000; sfcNote = A.psfc;
  }
  return { ve, vt, M, D, Dp, Di, Dw, CL, W, Tav, Pav, P: D * vt, ff, sfc: sfcNote, A: Q, ld: W / D };
}

/* ---------- Kurven über der Fahrt und die benannten Fahrten ---------- */
// o: { ac, m, fl, dT, wind (kt, + Rückenwind), ci (kg/min) }
function curves(o) {
  const A = ACS[o.ac], w = (o.wind || 0) * KT, lo = vsE(A, o.m) * 1.08, hi = vmaxE(A, o.fl, o.dT) * 1.06, N = o.N || 160, rows = [];
  for (let i = 0; i <= N; i++) {
    const p = perf(A, o.m, o.fl, lo + (hi - lo) * i / N, { dT: o.dT });
    const gs = p.vt + w;
    p.gs = gs; p.sr = p.vt / KT / p.ff * 1000; p.srg = gs > 0 ? gs / KT / p.ff * 1000 : 0;   // NM je t Treibstoff
    p.xsT = p.Tav - p.D; p.roc = p.xsT * p.vt / p.W; p.gam = p.xsT / p.W;
    p.cost = gs > 1 ? (p.ff + (o.ci || 0) * 60) / (gs / KT) : 1e9;                          // kg-Gleichwert je NM
    p.ok = p.ve <= vmaxE(A, o.fl, o.dT) + 0.01;
    rows.push(p);
  }
  const okRows = rows.filter(r => r.ok);
  const best = (f, sgn, L) => (L || okRows).reduce((a, r) => (f(r) * sgn > f(a) * sgn ? r : a), (L || okRows)[0]);
  const vmd = best(r => r.D, -1), vmp = best(r => r.P, -1), minff = best(r => r.ff, -1);
  const mrc = best(r => r.sr, 1), mrcw = best(r => r.srg, 1), econ = best(r => r.cost, -1);
  const vy = best(r => r.roc, 1), vx = best(r => r.gam, 1);
  let lrc = mrc; for (const r of okRows) if (r.vt > mrc.vt && r.sr >= 0.99 * mrc.sr) lrc = r;
  const vmax = okRows[okRows.length - 1];
  return { rows, vmd, vmp, minff, mrc, mrcw, lrc, econ, vy, vx, vmax, lo, hi, A, wind: w };
}
// Fahrt nach Namen (oder feste EAS-Zahl in kt, oder 'M0.80') aus den Kurven
function pickSpeed(C, k) {
  if (typeof k === 'number') return k * KT;
  if (/^M/.test(k)) { const M = +k.slice(1); const r = C.rows.filter(x => x.ok).reduce((a, x) => Math.abs(x.M - M) < Math.abs(a.M - M) ? x : a); return r.ve; }
  if (/^x/.test(k)) return C.vmd.ve * +k.slice(1);                                       // Vielfaches von VMD (EAS)
  const r = C[k] || C.mrc; return r.ve;
}

/* ---------- Reiseflug mit fester Treibstoffmenge ---------- */
// L: { ac, m (Startmasse t), fl, fuel (t), wind, dT, spd (Name), ci }
// Schritt 2 min: Fahrt neu wählen (die Masse sinkt), verbrauchen, fliegen. Ergebnis: Proben {t h, d NM, fuel t, m t, ve, vt, gs, ff}.
function cruiseRun(L) {
  const A = ACS[L.ac], dt = 2 / 60, pts = []; let t = 0, d = 0, fuel = L.fuel, m = L.m;
  for (let k = 0; k < 2000 && fuel > 0 && !(L.dist && d >= L.dist); k++) {
    const C = curves({ ac: L.ac, m, fl: L.fl, dT: L.dT, wind: L.wind, ci: L.ci, N: 90 }), ve = pickSpeed(C, L.spd);
    const p = perf(A, m, L.fl, ve, { dT: L.dT }), gs = Math.max(20 * KT, p.vt + (L.wind || 0) * KT);
    pts.push({ t, d, fuel, m, ve, vt: p.vt, gs, ff: p.ff, M: p.M });
    const burn = p.ff * dt / 1000, step = gs / KT * dt;
    const u = Math.min(burn > fuel ? fuel / burn : 1, L.dist && d + step > L.dist ? (L.dist - d) / step : 1);
    t += dt * u; d += gs / KT * dt * u; fuel -= burn * u; m -= burn * u;
  }
  const last = pts[pts.length - 1];
  pts.push({ t, d, fuel: Math.max(0, fuel), m, ve: last.ve, vt: last.vt, gs: last.gs, ff: last.ff, M: last.M });
  return { pts, T: t, D: d, used: L.fuel - Math.max(0, fuel), nmPerT: d / (L.fuel - Math.max(0, fuel)), ff0: pts[0].ff, ve0: pts[0].ve, vt0: pts[0].vt, M0: pts[0].M, gs0: pts[0].gs };
}
// Probe zur Zeit t (h): linear zwischen zwei Proben
function runAt(R, t) {
  const P = R.pts; if (t <= 0) return Object.assign({ done: false }, P[0]);
  if (t >= R.T) return Object.assign({ done: true }, P[P.length - 1]);
  let i = 1; while (i < P.length - 1 && P[i].t < t) i++;
  const a = P[i - 1], b = P[i], u = (t - a.t) / ((b.t - a.t) || 1), o = { done: false };
  for (const n of ['t', 'd', 'fuel', 'm', 've', 'vt', 'gs', 'ff', 'M', 'h', 'x']) if (a[n] !== undefined) o[n] = a[n] + (b[n] - a[n]) * u;
  return o;
}

/* ---------- Warteschleife: wie lange reicht der Treibstoff? ---------- */
// L: { ac, m, fl, fuel, dT, spd }. Wind ändert nur die Form der Bahn über Grund, nicht die Zeit.
function holdRun(L) { const R = cruiseRun(Object.assign({}, L, { wind: 0 })); R.air = R.D; return R; }

/* ---------- Gleitflug ohne Schub ---------- */
// L: { ac, m, fl (Start ft), wind, dT, spd ('vmd'|'vmp'|'x1.3'|'mrcw' …), oei } bis 0 ft.
// Sinkrate = V · D / W (der Widerstand zieht die Energie ab). Schritt 10 s.
function glideRun(L) {
  const A = ACS[L.ac], dt = 10 / 3600, pts = []; let t = 0, x = 0, h = L.fl;
  const sp = L.spd;
  for (let k = 0; k < 5000 && h > 0; k++) {
    let ve;
    if (sp === 'best') { // beste Gleitzahl über Grund: Fahrt mit dem flachsten Winkel über Grund bei diesem Wind
      let b = null; for (let f = 0.85; f <= 1.6; f += 0.01) { const p = perf(A, L.m, h, vmdE(A, L.m) * f, { dT: L.dT }), sink = p.vt * p.D / p.W, g = (p.vt + (L.wind || 0) * KT) / sink; if (!b || g > b.g) b = { g, ve: p.ve }; } ve = b.ve;
    } else ve = sp === 'vmd' ? vmdE(A, L.m) : sp === 'vmp' ? vmdE(A, L.m) * Math.pow(1 / 3, 0.25) : /^x/.test(sp) ? vmdE(A, L.m) * +sp.slice(1) : sp * KT;
    const p = perf(A, L.m, Math.max(0, h), ve, { dT: L.dT }), sink = p.vt * p.D / p.W, gs = p.vt + (L.wind || 0) * KT;
    pts.push({ t, x, h, ve, vt: p.vt, gs, sink, ld: p.ld });
    const u = h - sink / FT * dt * 3600 < 0 ? h / (sink / FT * dt * 3600) : 1;
    t += dt * u; x += gs / KT * dt * u; h -= sink / FT * dt * 3600 * u;
  }
  const last = pts[pts.length - 1];
  pts.push(Object.assign({}, last, { t, x, h: 0 }));
  return { pts, T: t, X: x, ld0: pts[0].ld, sink0: pts[0].sink, ve0: pts[0].ve, vt0: pts[0].vt };
}

/* ---------- Steigflug mit Vx oder Vy ---------- */
// L: { ac, m, h0 (ft, Platzhöhe), dh (ft zu steigen), dT, spd ('vx'|'vy'|EAS kt), n (Triebwerke) }. Schritt 5 s.
function climbRun(L) {
  const A = ACS[L.ac], dt = 5 / 3600, pts = []; let t = 0, x = 0, h = L.h0, oei = L.n === 1;
  for (let k = 0; k < 4000 && h < L.h0 + L.dh; k++) {
    let ve;
    if (L.spd === 'vx' || L.spd === 'vy') {
      let b = null; for (let f = 0.7; f <= 1.9; f += 0.01) { const v = vmdE(A, L.m, oei) * f; if (v < vsE(A, L.m) * 1.13 || v > vmaxE(A, h, L.dT)) continue; const p = perf(A, L.m, h, v, { dT: L.dT, n: L.n, oei, rating: 'clb' }), val = L.spd === 'vx' ? p.Tav - p.D : (p.Tav - p.D) * p.vt; if (!b || val > b.val) b = { val, ve: v }; } ve = b ? b.ve : vmdE(A, L.m, oei);
    } else ve = L.spd * KT;
    const p = perf(A, L.m, h, ve, { dT: L.dT, n: L.n, oei, rating: 'clb' }), gam = (p.Tav - p.D) / p.W, roc = gam * p.vt;
    pts.push({ t, x, h, ve, vt: p.vt, roc, gam });
    if (roc <= 0.05) break;
    t += dt; x += p.vt * Math.sqrt(Math.max(0, 1 - gam * gam)) / KT * dt; h += roc / FT * dt * 3600;
  }
  const last = pts[pts.length - 1];
  pts.push(Object.assign({}, last, { t, x, h: Math.min(h, L.h0 + L.dh) }));
  const at = (k, v) => { for (let i = 1; i < pts.length; i++) if (pts[i][k] >= v) { const a = pts[i - 1], b = pts[i], u = (v - a[k]) / ((b[k] - a[k]) || 1); return { t: a.t + (b.t - a.t) * u, x: a.x + (b.x - a.x) * u, h: a.h + (b.h - a.h) * u }; } return null; };
  return { pts, T: t, X: x, H: h, at, roc0: pts[0].roc, gam0: pts[0].gam, ve0: pts[0].ve, top: h >= L.h0 + L.dh - 1 };
}
// Vx und Vy (EAS kt) und die grösste Steigrate über der Höhe bis zur Gipfelhöhe (für die Tafel)
function climbEnvelope(o) {
  const A = ACS[o.ac], out = []; const oei = o.n === 1;
  for (let ft = 0; ft <= 45000; ft += 1000) {
    let bx = null, by = null;
    for (let f = 0.6; f <= 2.0; f += 0.01) {
      const v = vmdE(A, o.m, oei) * f; if (v < vsE(A, o.m) || v > vmaxE(A, ft, o.dT)) continue;
      const p = perf(A, o.m, ft, v, { dT: o.dT, n: o.n, oei, rating: 'clb' }), xs = p.Tav - p.D, xp = xs * p.vt;
      if (!bx || xs > bx.v) bx = { v: xs, ve: v, vt: p.vt }; if (!by || xp > by.v) by = { v: xp, ve: v, vt: p.vt, roc: xp / p.W };
    }
    if (!bx || bx.v <= 0) { out.push({ ft, ceil: true, vx: bx ? bx.ve : 0, vy: by ? by.ve : 0, roc: 0 }); break; }
    out.push({ ft, vx: bx.ve, vy: by.ve, vxT: bx.vt, vyT: by.vt, roc: by.roc });
  }
  return out;
}

/* ---------- Optimale Höhe: beste spezifische Reichweite je Höhe ---------- */
function srByLevel(o) {
  const out = [];
  for (let fl = 10000; fl <= 41000; fl += 1000) { const C = curves(Object.assign({}, o, { fl, N: 90 })); const r = C.mrc; out.push({ fl, sr: r.sr, srg: C.mrcw.srg, M: r.M, ve: r.ve, vt: r.vt, ok: C.vmax.Tav >= r.D }); }
  const ok = out.filter(r => r.ok), best = ok.reduce((a, r) => (r.sr > a.sr ? r : a), ok[0]);
  return { rows: out, opt: best };
}

if (typeof module !== 'undefined') module.exports = { atm, ACS, CLmd, vmdE, vsE, vmaxE, perf, curves, pickSpeed, cruiseRun, runAt, holdRun, glideRun, climbRun, climbEnvelope, srByLevel, KT, FT, NM, G0 };
