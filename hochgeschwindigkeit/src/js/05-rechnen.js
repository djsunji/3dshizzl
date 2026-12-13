// Rechnungen (auch mit node prüfbar): Normatmosphäre, Schallgeschwindigkeit, Fahrt (CAS, TAS, Mach), Steig- und Sinkflug mit
// Umschalthöhe, ein Profil im transsonischen Bereich (Druckverteilung, Überschallgebiet, senkrechter Verdichtungsstoss nach den
// Stossgleichungen, Ablösung), Widerstands- und Auftriebsverlauf über der Machzahl, Pfeilung und die Buffet-Grenzen der E195-E2.
// Lehrmodell: Druckverteilungen sind geformte Lehrwerte (Kármán-Tsien für die Kompressibilität), die Stossgleichungen sind exakt.
const GAM = 1.4, RAIR = 287.053, KTMS = 0.514444, FTM = 0.3048, G0 = 9.80665, P0 = 101325, A0 = 340.294;

/* ---------- Normatmosphäre (ISA) ---------- */
// ft: Druckhöhe. dT: Abweichung von ISA in K. Der Druck hängt nur an der Druckhöhe, die Temperatur auch an dT.
function isa(ft, dT) {
  const h = ft * FTM; let Ts, p;
  if (h < 11000) { Ts = 288.15 - 0.0065 * h; p = P0 * Math.pow(Ts / 288.15, 5.25588); }
  else { Ts = 216.65; p = 22632.06 * Math.exp(-(h - 11000) / 6341.62); }
  const Tk = Ts + (dT || 0);
  return { T: Tk, Ts, p, rho: p / (RAIR * Tk), a: Math.sqrt(GAM * RAIR * Tk), aKt: Math.sqrt(GAM * RAIR * Tk) / KTMS };
}
// Druckhöhe (ft) zu einem statischen Druck (Pa)
function altOfP(p) { const h = p >= 22632.06 ? 288.15 / 0.0065 * (1 - Math.pow(p / P0, 1 / 5.25588)) : 11000 + 6341.62 * Math.log(22632.06 / p); return h / FTM; }
// Schallgeschwindigkeit in kt aus der Temperatur in K: a ≈ 38.95 √T
const aKtOf = Tk => Math.sqrt(GAM * RAIR * Tk) / KTMS;
// CAS (m/s) aus Mach und Druck, und umgekehrt (kompressibel, Unterschall)
const casOf = (M, p) => { const qc = p * (Math.pow(1 + 0.2 * M * M, 3.5) - 1); return A0 * Math.sqrt(5 * (Math.pow(qc / P0 + 1, 2 / 7) - 1)); };
const machOfCas = (V, p) => { const qc = P0 * (Math.pow(1 + 0.2 * (V / A0) ** 2, 3.5) - 1); return Math.sqrt(5 * (Math.pow(qc / p + 1, 2 / 7) - 1)); };
// Fahrt bei Druckhöhe ft, ISA-Abweichung dT und Mach M
function speeds(ft, dT, M) { const at = isa(ft, dT); return { at, M, tas: M * at.aKt, cas: casOf(M, at.p) / KTMS, sat: at.T - 273.15, tat: at.T * (1 + 0.2 * M * M) - 273.15 }; }
// Umschalthöhe (crossover): wo die gewählte CAS (kt) und Mach dieselbe TAS geben. Hängt nur vom Druck ab, nicht von der Temperatur.
function crossoverFt(casKt, M) { const qc = P0 * (Math.pow(1 + 0.2 * (casKt * KTMS / A0) ** 2, 3.5) - 1), p = qc / (Math.pow(1 + 0.2 * M * M, 3.5) - 1); return altOfP(p); }
// Mach im Steigflug (oder Sinkflug) nach Plan «CAS bis zur Umschalthöhe, darüber Mach»
function schedM(ft, casKt, M) { const m = machOfCas(casKt * KTMS, isa(ft).p); return Math.min(m, M); }

/* ---------- Senkrechter Verdichtungsstoss (exakte Stossgleichungen, γ = 1.4) ---------- */
function shockOf(M1) {
  if (M1 <= 1) return { M1, M2: M1, p: 1, rho: 1, T: 1, p0: 1 };
  const m2 = M1 * M1, M2 = Math.sqrt((1 + 0.2 * m2) / (1.4 * m2 - 0.2)), p = (2.8 * m2 - 0.4) / 2.4, rho = 2.4 * m2 / (0.4 * m2 + 2), T = p / rho;
  const p0 = Math.pow(rho, 3.5) * Math.pow(1 / p, 2.5); // Totaldruck hinter / vor dem Stoss
  return { M1, M2, p, rho, T, p0 };
}
// Machwinkel (Kegel) in Grad
const machAngle = M => M > 1 ? Math.asin(1 / M) * 180 / Math.PI : 90;

/* ---------- Profil: Druckverteilung bei kleiner Fahrt ---------- */
// x: Ort auf der Sehne 0 … 1. foil: 'conv' (herkömmlich, 12 % dick, Saugspitze vorne) oder 'super' (superkritisch, flache Oberseite,
// hinten gewölbt, Unterseite mit Hohlkehle). Lift: ΔCp über die Sehne, Fläche = CL. Dicke: gleiche Übergeschwindigkeit oben und unten.
const NX_F = 81, XS_F = [...Array(NX_F)].map((_, i) => 0.5 - 0.5 * Math.cos(i / (NX_F - 1) * Math.PI));
const trap = (xs, ys) => { let s = 0; for (let i = 1; i < xs.length; i++) s += (xs[i] - xs[i - 1]) * (ys[i] + ys[i - 1]) / 2; return s; };
const sm01 = (x, a, b) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
function normd(f) { const ys = XS_F.map(f), k = trap(XS_F, ys); return x => f(x) / k; }
const LIFT = {
  conv: { up: normd(x => Math.sqrt((1 - x) / (x + 0.05)) * 0.55 + 3 * x * (1 - x)), upShare: 0.62, lo: normd(x => 6 * x * (1 - x)) },
  super: { up: normd(x => (0.85 + 0.18 * Math.sqrt((1 - x) / (x + 0.06))) * (1 - sm01(x, 0.6, 1.0) * 0.8)), upShare: 0.42, lo: normd(x => Math.pow(x, 1.6) * Math.pow(1 - x, 0.55) * 2.4 + 0.25 * x * (1 - x)) },
};
const KTH = { c: 0.17, s: 0.085 };
const THICK = {
  conv: x => -KTH.c * Math.pow(4 * x * (1 - x), 0.75) * (1 - 0.25 * x) + 0.9 * Math.exp(-x / 0.006),
  super: x => -KTH.s * Math.min(1, sm01(x, 0, 0.07) * 1.05) * (1 - 0.85 * sm01(x, 0.62, 1.02)) + 0.9 * Math.exp(-x / 0.006),
  superLo: x => -0.30 * Math.pow(4 * x * (1 - x), 0.8) * (1 - 1.2 * sm01(x, 0.55, 1.0)) + 0.9 * Math.exp(-x / 0.006),
};
function cp0(x, up, foil, CL) {
  const L = LIFT[foil], th = foil === 'super' && !up ? THICK.superLo(x) : THICK[foil](x) * (up ? 1 : 1.9);
  return up ? th - L.upShare * CL * L.up(x) : th + (1 - L.upShare) * CL * L.lo(x);
}
// Kármán-Tsien: Druckbeiwert bei Mach M aus dem inkompressiblen Wert
function ktCp(c0, M) { const b = Math.sqrt(Math.max(1e-4, 1 - M * M)); return c0 / (b + M * M / (1 + b) * c0 / 2); }
// örtliche Machzahl aus dem Druckbeiwert (isentrop)
function machOfCp(cp, M) { const pr = Math.max(0.02, 1 + 0.7 * M * M * cp); return Math.sqrt(Math.max(0, 5 * ((1 + 0.2 * M * M) * Math.pow(pr, -2 / 7) - 1))); }
function cpOfMach(Ml, M, p0r) { return ((Math.pow((1 + 0.2 * M * M) / (1 + 0.2 * Ml * Ml), 3.5) * (p0r || 1)) - 1) / (0.7 * M * M); }
// höchste örtliche Machzahl auf einer Seite (ohne Stoss gerechnet)
function peakM(M, up, foil, CL) { let m = 0; for (const x of XS_F) m = Math.max(m, machOfCp(ktCp(cp0(x, up, foil, CL), Math.min(M, 0.99)), M)); return m; }
// kritische Machzahl der Seite: wo die örtliche Strömung zuerst M 1 erreicht
function mcritSide(up, foil, CL) { let a = 0.3, b = 0.99; if (peakM(b, up, foil, CL) < 1) return b; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (peakM(m, up, foil, CL) < 1) a = m; else b = m; } return (a + b) / 2; }
// Stärke und Lage des Stosses über der kritischen Machzahl. dM = M − Mcrit der Seite.
const SHK = {
  conv: { up: { x0: 0.16, kx: 2.9, k1: 3.4 }, lo: { x0: 0.3, kx: 4.6, k1: 2.6 } },
  super: { up: { x0: 0.42, kx: 2.1, k1: 2.6 }, lo: { x0: 0.5, kx: 3.6, k1: 2.2 } },
};
const SEP_M1 = 1.3; // ab dieser Machzahl vor dem Stoss löst die Grenzschicht dahinter ab (Lehrwert)

// Ganze Seite: örtliche Machzahl, Druckbeiwert, Stoss (Lage xs, M1, M2), Ablösung
function sideFlow(M, up, foil, CL, mc) {
  const s = SHK[foil][up ? 'up' : 'lo'], dM = M - mc, n = XS_F.length;
  const ml = XS_F.map(x => machOfCp(ktCp(cp0(x, up, foil, CL), Math.min(M, 0.985)), M));
  const out = { up, mc, xs: null, M1: 0, M2: 0, sep: false, xa: null, ml, cp: [] };
  if (M >= 1) {
    // Überschall: Stösse an der Hinterkante, Strömung auf der Seite überall über M 1
    out.xs = 1; out.M1 = 1 + 0.55 * (M - 0.9) + (up ? 0.2 : 0.08); out.xa = 0.02;
    for (let i = 0; i < n; i++) { const x = XS_F[i]; ml[i] = Math.max(ml[i] * 0.4 + 0.6 * (M + (up ? 0.25 : 0.1) * (1 - Math.abs(2 * x - 0.8)) ), 1.02); }
  } else if (dM > 0) {
    let xa = 0.02; for (let i = 0; i < n; i++) if (ml[i] >= 1) { xa = XS_F[i]; break; }
    const xs = Math.min(1, Math.max(xa + 0.05, s.x0 + s.kx * dM));
    const M1 = 1 + s.k1 * Math.pow(dM, 0.95) * (1 + 0.6 * Math.max(0, xs - 0.6));
    const sh = shockOf(M1);
    out.xs = xs; out.xa = xa; out.M1 = M1; out.M2 = sh.M2; out.sep = M1 >= SEP_M1;
    const mTe = ml[n - 1];
    for (let i = 0; i < n; i++) {
      const x = XS_F[i];
      if (x >= xa && x <= xs) { const u = (x - xa) / Math.max(1e-3, xs - xa); ml[i] = Math.max(ml[i] * (1 - u), 1 + (M1 - 1) * Math.pow(u, 0.7)); }
      else if (x > xs) { const u = (x - xs) / Math.max(1e-3, 1 - xs); ml[i] = out.sep ? sh.M2 + (mTe * 0.98 - sh.M2) * u * 0.35 : sh.M2 + (Math.min(mTe, sh.M2) - sh.M2) * Math.pow(u, 0.8); }
    }
  }
  const p0r = out.xs !== null && M < 1 ? shockOf(out.M1).p0 : 1;
  out.cp = ml.map((m, i) => cpOfMach(m, M, out.xs !== null && XS_F[i] > out.xs ? p0r : 1));
  out.ml = ml;
  return out;
}

// Ganzer Schnitt bei Mach M und Anstellwinkel aoa (Grad, ab Nullauftrieb). Liefert CL, Druckpunkt (Anteil der Sehne), Stösse, Felder.
const CLA_LOW = 0.105; // je Grad, inkompressibel (Lehrwert für den Flügelschnitt)
function section(M, aoa, foil) {
  const CL0 = CLA_LOW * aoa; // Auftrieb inkompressibel bei diesem Anstellwinkel
  const mcU = mcritSide(true, foil, CL0), mcL = mcritSide(false, foil, CL0), mc = Math.min(mcU, mcL);
  const U = sideFlow(M, true, foil, CL0, mcU), Lo = sideFlow(M, false, foil, CL0, mcL);
  // Auftrieb: Prandtl-Glauert bis über Mcrit, Einbruch bei Stossablösung (shock stall), im Überschall 4α/√(M²−1)
  const pg = 1 / Math.sqrt(1 - Math.min(M, 0.86) ** 2);
  let CL = CL0 * pg;
  if (U.sep && M < 1) CL *= 1 - 0.3 * sm01(U.M1, SEP_M1, SEP_M1 + 0.35);
  if (M > 0.95) { const c95 = section(0.95, aoa, foil).CL, sup = 4 * aoa * Math.PI / 180 / Math.sqrt(Math.max(0.04, M * M - 1)); CL = c95 + (Math.min(sup, c95) - c95) * sm01(M, 0.95, 1.08); }
  // Druckpunkt: wandert über Mcrit mit dem Stoss nach hinten, im Überschall gegen 50 % (superkritisch: Hinterlast, weiter hinten)
  const xcp0 = foil === 'super' ? 0.34 : 0.27, xcp = xcp0 + (0.5 - xcp0) * sm01(M, mc, 1.08) * (U.sep ? 1.05 : 1);
  const bufM1 = Math.max(U.M1, Lo.M1);
  return { M, aoa, foil, CL0, CL, xcp, mc, mcU, mcL, U, Lo, sep: U.sep || Lo.sep, buffet: (U.sep || Lo.sep) && M < 1, M1: bufM1, mdd: mddOf(mc), cd: cdOf(M, mc, U.sep) };
}
// Widerstand des Schnitts über der Machzahl (Lehrkurve): fast gleich bis Mcrit, schleichender Anstieg, steil ab MDD, Spitze bei M ≈ 1
const CD0_S = 0.0085, KW = 9.3;
const mddOf = mc => mc + Math.sqrt(0.1 / (3 * KW)); // dCD/dM = 0.1
function cdOf(M, mc, sep) {
  const w = dM => dM > 0 ? KW * dM ** 3 : 0, pk = w(1 - mc);
  let cd = M <= 1 ? CD0_S + w(M - mc) : CD0_S + pk * (1 - 0.32 * Math.min(1, (M - 1) / 0.3)) * Math.max(0.55, 1 - (M - 1) * 0.9);
  if (sep && M < 1) cd += 0.004;
  return cd;
}

/* ---------- Pfeilung ---------- */
// einfache Pfeiltheorie: nur der Anteil senkrecht zur 25-%-Linie zählt
const sweepEff = (M, lamDeg) => M * Math.cos(lamDeg * Math.PI / 180);
const mcritSwept = (mc0, lamDeg) => mc0 / Math.cos(lamDeg * Math.PI / 180);
const tcStream = (tc, lamDeg) => tc * Math.cos(lamDeg * Math.PI / 180);

/* ---------- E195-E2: Buffet-Grenzen (aus dem Modell der E195-E2, Principles of Flight) ---------- */
// Flügelfläche 103 m², MAC 3.665 m (EASA TCDS IM.A.071), MMO 0.82, höchste Flughöhe FL 410. Buffet-CL bei 1 g, glatt, fällt mit Mach.
const AC = { S: 103, MAC: 3.665, MMO: 0.82, FLMAX: 410, MTOW: 62.5 };
const BUF = [[0.2, 1.45], [0.3, 1.42], [0.4, 1.33], [0.5, 1.25], [0.6, 1.13], [0.7, 1.0], [0.74, 0.91], [0.78, 0.80], [0.8, 0.72], [0.82, 0.62], [0.84, 0.51], [0.86, 0.40], [0.88, 0.29], [0.92, 0.13]];
const tab = (t, x) => { if (x <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (x <= t[i][0]) { const a = t[i - 1], b = t[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return t[t.length - 1][1]; };
// Schwerpunkt: vorne braucht mehr Abtrieb am Höhenleitwerk, also mehr Auftrieb am Flügel (Lehrwert 4 % je 10 % MAC)
const cgFactor = cgPct => 1 + 0.004 * (25 - cgPct);
// benötigter Auftriebsbeiwert: CL = n·W / (0.7 · p · M² · S)
const clReq = (ft, mt, n, M, cg) => mt * 1000 * G0 * n * cgFactor(cg === undefined ? 25 : cg) / (0.7 * isa(ft).p * M * M * AC.S);
// tiefste und höchste Machzahl ohne Buffet (null: über der aerodynamischen Gipfelhöhe)
function buffetM(ft, mt, n, cg) {
  const k = clReq(ft, mt, n, 1, cg); let lo = null, hi = null;
  for (let M = 0.2; M <= 0.95; M += 0.001) if (k / (M * M) <= tab(BUF, M)) { if (lo === null) lo = M; hi = M; }
  if (lo === null) return null;
  const ref = (a, b, w) => { for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if ((k / (m * m) <= tab(BUF, m)) === w) b = m; else a = m; } return (a + b) / 2; };
  return [ref(lo - 0.001, lo, true), ref(hi + 0.001, hi, true)];
}
// Lastvielfaches bis zum Buffet bei FL, Masse, Mach (1 = gerade noch ohne Buffet)
const nBuffet = (ft, mt, M, cg) => tab(BUF, M) / clReq(ft, mt, 1, M, cg);
// höchste Flughöhe ohne Buffet bei Mach M und Lastvielfachem n
const buffetAlt = (M, mt, n, cg) => altOfP(mt * 1000 * G0 * n * cgFactor(cg === undefined ? 25 : cg) / (0.7 * M * M * AC.S * tab(BUF, M)));
// aerodynamische Gipfelhöhe (die beiden Grenzen treffen sich): höchste buffetAlt über alle Machzahlen
function aeroCeiling(mt, n, cg) { let best = { ft: 0, M: 0.7 }; for (let M = 0.5; M <= 0.9; M += 0.002) { const f = buffetAlt(M, mt, n, cg); if (f > best.ft) best = { ft: f, M }; } return best; }

if (typeof module !== 'undefined') module.exports = { isa, altOfP, aKtOf, casOf, machOfCas, speeds, crossoverFt, schedM, shockOf, machAngle, cp0, ktCp, machOfCp, mcritSide, sideFlow, section, cdOf, mddOf, sweepEff, mcritSwept, tcStream, AC, BUF, tab, clReq, buffetM, nBuffet, buffetAlt, aeroCeiling, XS_F };
