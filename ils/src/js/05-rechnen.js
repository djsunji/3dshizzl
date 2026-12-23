// Rechenkern des Modells «ILS from the Inside» (auch mit node prüfbar, siehe ../pruefen.js): Antennengruppe des Localizers mit CSB und
// SBO, zweite Frequenz (Clearance), Gleitweg-Antennen mit Spiegelbild im Boden, Empfänger (DDM, Zeiger, Flagge), Störung durch
// Flugzeuge als Reflektoren, Überwachung, Flüge als Zeitreihe, Übungsfragen.
// Bild und Rechnung: 1 Einheit = 1 km, x nach Osten, z nach Süden (Nord = −z), Höhen in ft. Antennenrechnung in m.
const NMK = 1.852, FTK = 0.0003048, G0 = 9.80665, KT = 0.514444, D2R = Math.PI / 180;
const w360 = a => ((a % 360) + 360) % 360;
const w180 = a => { const b = w360(a); return b > 180 ? b - 360 : b; };
const r3 = a => String(Math.round(w360(a)) % 360 || 360).padStart(3, '0');
function dirT(t) { const r = t * D2R; return { x: Math.sin(r), z: -Math.cos(r) }; }
function brgT(a, b) { return w360(Math.atan2(b.x - a.x, -(b.z - a.z)) / D2R); }
const dist = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- Flugplatz und Anlagen ---------- */
// Waldau (erfunden, aus circling/): Piste 09/27, 2,600 m, 1,400 ft. ILS 27: Localizer 300 m hinter dem Pistenende im Westen,
// Gleitwegmast 300 m nach der Schwelle, 120 m südlich der Achse (gegenüber den Rollwegen).
const THR_FT = 1400, GPA = 3, RWY_LEN = 2.6;
const THR27 = { x: RWY_LEN / 2, z: 0 }, THR09 = { x: -RWY_LEN / 2, z: 0 };
const THR = THR27, RWY_TRK = 270;                            // für das Gelände
function rwyDist(x, z) { const u = clampN(x, THR09.x, THR27.x); return Math.hypot(x - u, z); }
const LOC = { x: THR09.x - 0.3, z: 0, f: 109.5, h: 3 }, GS = { x: THR27.x - 0.3, z: 0.12, f: 332.6 };
LOC.lam = 299.792458 / LOC.f; GS.lam = 299.792458 / GS.f; LOC.k = 2 * Math.PI / LOC.lam; GS.k = 2 * Math.PI / GS.lam;
const LOC_D = 2.7, LOC_THR = (THR27.x - LOC.x) * 1000;       // Abstand der Antennen (m), Localizer bis Schwelle (m)
const SECT = Math.atan(105 / LOC_THR) / D2R;                 // halber Kurssektor: 105 m neben der Achse an der Schwelle
const FS_LOC = 0.155, FS_GS = 0.175;                         // DDM bei vollem Zeigerausschlag (150 µA)
const GH1 = GS.lam / (4 * Math.sin(GPA * D2R));              // untere Antenne; die obere steht doppelt so hoch
const uA = (d, gs) => d / (gs ? FS_GS : FS_LOC) * 150;       // DDM → µA

/* ---------- Localizer: Antennengruppe ---------- */
// CSB (Träger mit beiden Tönen) gleichphasig, SBO (nur Seitenbänder) links und rechts gegenphasig. Winkel az in Grad ab Mittellinie,
// + = rechts im Anflug 27 (Norden, 150 Hz überwiegt), − = links (Süden, 90 Hz).
const LPAT = {};
const elem = a => { const c = Math.cos(a * D2R); return c > 0 ? Math.pow(c, 1.5) : 0; };   // eine Antenne für sich, nach vorn
function arrayAt(n, az) {
  const s = Math.sin(az * D2R), k = LOC.k; let C = 0, B = 0, c0 = 0, b1 = 0;
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * LOC_D, a = Math.cos(Math.PI * x / (LOC_D * (n + 1))), b = a * x; C += a * Math.cos(k * x * s); B += b * Math.sin(k * x * s); c0 += a; b1 += b * x; }
  return { C: C / c0, B: B / b1 / k };                       // B ≈ sin(az) nahe der Mitte
}
const locGain = n => { const p = arrayAt(n, SECT); return FS_LOC * p.C / p.B; };
// Tabelle −90…90°: Feldstärke und Unterschied der Töne von Kursträger und Clearance-Träger
function locPat(n) {
  if (LPAT[n]) return LPAT[n];
  const N = 3601, C = new Float64Array(N), S = new Float64Array(N), g = locGain(n);
  // im Kurssektor ist der Tonunterschied genau proportional zum Winkel (Annex 10: lineare Ablageempfindlichkeit)
  for (let i = 0; i < N; i++) { const a = -90 + i * 0.05, p = arrayAt(n, a), e = elem(a); C[i] = p.C * e; S[i] = Math.abs(a) <= SECT ? C[i] * FS_LOC * a / SECT : p.B * g * e; }
  return LPAT[n] = { C, S, N };
}
const lerpT = (T, u) => { const i = clampN(Math.floor(u), 0, T.length - 2); return T[i] + (T[i + 1] - T[i]) * (u - i); };
const CLR_L = 0.2;                                           // Clearance rund 14 dB schwächer als der Kursträger auf der Mittellinie
const sst = (a, b, x) => { const u = clampN((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const clrC = a => CLR_L * (1 - 0.97 * sst(37, 62, Math.abs(a)));
const clrD = a => 0.36 * Math.tanh(a / 2.6);                 // Tonunterschied der Clearance: überall mehr als Vollausschlag
// Feld in Richtung az (−180…180); back: Anteil nach hinten
function locDir(E, az) {
  if (E.shift) az += E.shift / LOC_THR / D2R;                 // Fehler im Sender: Kurs um `shift` m an der Schwelle nach links (Süden) verschoben
  const f = Math.abs(az) <= 90, a = f ? az : (az > 0 ? 180 - az : -180 - az), g = f ? 1 : E.back, P = locPat(E.n), u = (a + 90) / 0.05;
  return { C: lerpT(P.C, u) * g, S: lerpT(P.S, u) * g, Cc: E.clr ? clrC(a) * g : 0, Sc: E.clr ? clrC(a) * clrD(a) * g : 0 };
}
const ENV0 = { n: 20, clr: true, back: 0.03, shift: 0, h1: GH1, snow: 0, ob: null, locOn: true, gsOn: true };
const locAz = p => Math.atan2(-(p.z - LOC.z), p.x - LOC.x) / D2R;   // + = Norden

/* ---------- Gleitweg: zwei Antennen und ihr Spiegelbild ---------- */
// Null-Referenz: unten CSB in Höhe h1, oben SBO in 2 · h1. Mit dem Spiegelbild im Boden ergibt sich sin(k h sin θ). Schnee hebt den Boden.
const GK = 0.0875 / (2 * Math.abs(Math.cos(Math.PI / 2 * Math.sin((GPA + 0.36) * D2R) / Math.sin(GPA * D2R))));
function gsDir(E, el) { const s = Math.sin(el * D2R), h = E.h1 - E.snow, H = 2 * E.h1 - E.snow; return el <= 0 ? { C: 0, S: 0 } : { C: Math.sin(GS.k * h * s), S: -GK * Math.sin(GS.k * H * s) }; }   // S/C > 0: 90 Hz überwiegt (zu hoch)
const gsAngle = E => Math.asin(GS.lam / (2 * (2 * E.h1 - E.snow))) / D2R;   // Gleitwinkel: erste Nullstelle der oberen Antenne
const snowFor = th => 2 * GH1 - GS.lam / (2 * Math.sin(th * D2R));          // Schneehöhe (m), die den Gleitwinkel auf th hebt
const gsEl = p => Math.atan2((p.ft - THR_FT) * FTK, Math.hypot(p.x - GS.x, p.z - GS.z)) / D2R;

/* ---------- Störkörper ---------- */
// Flugzeuge als senkrechte Metallflächen: Länge, Höhe, Mitte über Boden, Lage der Mitte hinter der Flugzeugmitte (m)
const OBJ = {
  c172: { n: 'Cessna 172', tail: 2.7, pl: [[5.5, 1.1, 1.3, 0], [1.2, 1.3, 2.0, 3.6]] },
  a321: { n: 'A321neo', tail: 11.8, pl: [[38, 4.0, 3.9, 0], [4.6, 6.0, 8.8, 18]] },
  b747: { n: '747-8', tail: 19.5, pl: [[66, 7.2, 6.2, 0], [8.5, 10.0, 14.3, 31]] },
};
const sinc = x => (Math.abs(x) < 1e-6 ? 1 : Math.sin(x) / x);
// Beitrag einer Fläche: Antenne A (x, z in km), Empfänger p; f1(az|el, Höhe, Abstand) liefert das einfallende Feld. Rückgabe je Kanal komplex.
function plates(ob, k, lam) {
  const o = OBJ[ob.id], d = dirT(ob.trk), L = [], y0 = (ob.y || 0) * 1000;
  for (const [l, h, hc, back] of o.pl) for (const q of [-1 / 3, 0, 1 / 3]) L.push({ x: ob.x - d.x * back / 1000, z: ob.z - d.z * back / 1000, h: y0 + hc + q * h, l, a: l * h / 3, tx: d.x, tz: d.z });
  return L;
}
function scatter(ob, A, p, py, k, lam, inc, R) {
  const out = [];
  for (const q of plates(ob, k, lam)) {
    const ax = (q.x - A.x) * 1000, az = (q.z - A.z) * 1000, r1 = Math.max(20, Math.hypot(ax, az)), bx = (p.x - q.x) * 1000, bz = (p.z - q.z) * 1000, r2 = Math.max(20, Math.hypot(bx, bz));
    const ci = (ax * q.tx + az * q.tz) / r1, co = (bx * q.tx + bz * q.tz) / r2, si = Math.sqrt(Math.max(0, 1 - ci * ci)), so = Math.sqrt(Math.max(0, 1 - co * co));
    const g = q.a / lam * (si + so) / 2 * sinc(0.5 * k * q.l * (ci - co)) * R / (r1 * r2) * 2 * Math.sin(k * q.h * py / Math.hypot(r2, py)), F = inc(q, r1);
    const dl = Math.hypot(r1, q.h) + Math.hypot(r2, py - q.h) - Math.hypot(R, py), ph = -k * dl;
    out.push({ g, F, c: Math.cos(ph), s: Math.sin(ph), q });
  }
  return out;
}
// Unterschied der Töne nach dem Gleichrichter: Realteil von S/C (S und C komplex)
const demod = (cr, ci, sr, si) => { const m = cr * cr + ci * ci; return m > 1e-12 ? (sr * cr + si * ci) / m : 0; };
/* ---------- Empfänger ---------- */
// p: { x, z, ft }; Rückgabe Localizer: ddm > 0 = 150 Hz überwiegt = nach links fliegen; Gleitweg: ddm > 0 = 90 Hz überwiegt = nach unten fliegen.
// a90/a150: Modulationsgrad je Ton; lvl: Feldstärke (1 = auf der Mittellinie in 18.5 km); flag: Anzeige ungültig
function rxLoc(E, p) {
  const R = Math.max(30, Math.hypot(p.x - LOC.x, p.z - LOC.z) * 1000), py = Math.max(2.5, (p.ft - THR_FT) * 0.3048 + 3), k = LOC.k, D = locDir(E, locAz(p)), hg = Math.max(0.02, Math.abs(2 * Math.sin(Math.min(k * LOC.h * py / Math.hypot(R, py), Math.PI / 2))));
  let c = [D.C * hg, 0], s = [D.S * hg, 0], cc = [D.Cc * hg, 0], sc = [D.Sc * hg, 0];
  if (E.ob) for (const w of scatter(E.ob, LOC, p, py, k, LOC.lam, (q, r1) => { const d = locDir(E, locAz(q)), g = 2 * Math.sin(Math.min(k * LOC.h * q.h / Math.hypot(r1, q.h), Math.PI / 2)); return [d.C * g, d.S * g, d.Cc * g, d.Sc * g]; }, R)) {
    const F = w.F; for (const [v, f] of [[c, F[0]], [s, F[1]], [cc, F[2]], [sc, F[3]]]) { v[0] += w.g * f * w.c; v[1] += w.g * f * w.s; }
  }
  const A1 = Math.hypot(...c), A2 = Math.hypot(...cc), d1 = demod(...c, ...s), d2 = A2 ? demod(...cc, ...sc) : 0, w = Math.pow(A1, 6) / (Math.pow(A1, 6) + Math.pow(A2, 6) + 1e-30);
  const ddm = clampN(w * d1 + (1 - w) * d2, -0.4, 0.4), lvl = Math.max(A1, A2) * 18520 / R / 0.32, flag = !E.locOn || lvl < 0.02;
  return { ddm: flag ? 0 : ddm, a90: 0.2 - ddm / 2, a150: 0.2 + ddm / 2, lvl, flag, crs: w > 0.5, dots: clampN(ddm / FS_LOC * 2, -2.4, 2.4) };
}
function rxGs(E, p) {
  const R = Math.max(30, Math.hypot(p.x - GS.x, p.z - GS.z) * 1000), py = Math.max(1, (p.ft - THR_FT) * 0.3048 + 3 * sst(300, 0, R)), k = GS.k, front = p.x > GS.x, el = Math.atan2(py, R) / D2R, D = gsDir(E, el), azg = Math.abs(Math.atan2(p.z - GS.z, p.x - GS.x)) / D2R, side = front ? 1 - 0.9 * sst(10, 30, azg) : 0;
  let c = [2 * D.C * side, 0], s = [2 * D.S * side, 0];
  if (E.ob) for (const w of scatter(E.ob, GS, p, py, k, GS.lam, (q, r1) => { const e = Math.atan2(q.h, r1) / D2R, d = gsDir(E, e), f = q.x > GS.x ? 1 : 0; return [2 * d.C * f, 2 * d.S * f]; }, R)) { const F = w.F; c[0] += w.g * F[0] * w.c; c[1] += w.g * F[0] * w.s; s[0] += w.g * F[1] * w.c; s[1] += w.g * F[1] * w.s; }
  const A = Math.hypot(...c), ddm = clampN(demod(...c, ...s), -0.6, 0.6), lvl = A * 18520 / R / 2, flag = !E.gsOn || A < 0.12 || lvl < 0.03 || el > 18;
  return { ddm: flag ? 0 : ddm, a90: 0.4 + ddm / 2, a150: 0.4 - ddm / 2, lvl, flag, el, dots: clampN(ddm / FS_GS * 2, -2.4, 2.4) };
}
const rx = (E, p) => ({ loc: rxLoc(E, p), gs: rxGs(E, p) });

/* ---------- Schutzbereiche, Überwachung, Kursbiegungen ---------- */
// Beispiele aus ICAO Annex 10, Anhang C, Bilder C-3A und C-3B für die Boeing 747: Länge ab Antenne und halbe Breite (m). LOC bei einer
// Antenne von 27 m; für CAT II und III zählt der Sensitive Area mit.
const AREA = { loc: { I: [600, 60], II: [1220, 90], III: [2750, 90] }, gs: { I: [915, 60], II: [975, 90], III: [975, 90] } };
// Überwachung (Annex 10, 3.1.3.11 und 3.1.5.7): Kursverschiebung an der Schwelle (m), Zeit bis zum Abschalten (s), Gleitwinkel −0.075 θ … +0.10 θ
const MON = { I: { m: 10.5, tl: 10, tg: 6 }, II: { m: 7.5, tl: 5, tg: 2 }, III: { m: 6, tl: 2, tg: 2 } };
const gsLim = [GPA * (1 - 0.075), GPA * 1.1];
function monitor(cat, E) { const a = gsAngle(E), l = Math.abs(E.shift || 0) > MON[cat].m + 1e-6, g = a < gsLim[0] - 1e-6 || a > gsLim[1] + 1e-6; return { ang: a, loc: !l, gs: !g, tl: MON[cat].tl, tg: MON[cat].tg }; }
// Grenze der Kursbiegungen (DDM, 95 %) nach Abstand zur Schwelle (km): aussen 0.031 bis Punkt A (4 NM), dann linear bis Punkt B (1,050 m)
function bendLim(cat, km) { const A = 4 * NMK, B = 1.05, b = cat === 'I' ? 0.015 : 0.005; return km >= A ? 0.031 : km <= B ? b : b + (0.031 - b) * (km - B) / (A - B); }
const onPath = (km, z) => ({ x: THR27.x + km, z: z || 0, ft: THR_FT + (THR27.x + km - GS.x) * Math.tan(GPA * D2R) / FTK });
// Fehler entlang des Anflugs (µA) von `a` bis `b` km vor der Schwelle; ch: 'loc' oder 'gs'
function bends(E, ch, a, b, n) { const L = []; for (let i = 0; i <= n; i++) { const km = a + (b - a) * i / n, p = onPath(km), E0 = { ...E, ob: null }, q = ch === 'loc' ? rxLoc(E, p) : rxGs(E, p); L.push([km, q.flag ? 0 : clampN(ch === 'loc' ? uA(q.ddm - rxLoc(E0, p).ddm) : uA(q.ddm - rxGs(E0, p).ddm, 1), -150, 150)]); } return L; }
// seitliche Lage der angezeigten Kurslinie (km nach Norden): dort ist DDM = 0
const courseOff = (E, km) => { const p = onPath(km), q = rxLoc(E, p); return -q.ddm / FS_LOC * 0.105 * (p.x - LOC.x) * 1000 / LOC_THR; };

/* ---------- Wege der Störkörper ---------- */
// at: loc (verlässt die Piste beim Localizer), gs (rollt von Süden vor dem Gleitwegmast zur Piste), dep (startet, fliegt über den
// Localizer); s: 0…1 entlang des Wegs
const EXIT_U = 2.58, LINK_X = THR27.x - 0.02, R_EX = 0.08;
const LOC_LEN = [0.24, R_EX * Math.PI / 2, 0.13], LOC_SUM = LOC_LEN[0] + LOC_LEN[1] + LOC_LEN[2];
function obPos(at, s) {
  s = clampN(s, 0, 1);
  if (at === 'gs') return { x: LINK_X, z: 0.34 - 0.31 * s, y: 0, trk: 0 };
  if (at === 'dep') { const x = 0.4 - 3.6 * s, y = x < -0.75 ? Math.min(1, (-0.75 - x) * 0.075 + 0) : 0; return { x, z: -0.004 - 0.028 * sst(-0.75, -1.7, x), y, trk: 270 }; }   // leicht nach rechts versetzt (Seitenwind)
  let d = s * LOC_SUM; const x1 = THR27.x - EXIT_U + R_EX;
  if (d < LOC_LEN[0]) return { x: x1 + LOC_LEN[0] - d, z: 0, y: 0, trk: 270 };
  d -= LOC_LEN[0]; if (d < LOC_LEN[1]) { const a = d / R_EX; return { x: x1 - Math.sin(a) * R_EX, z: -R_EX * (1 - Math.cos(a)), y: 0, trk: w360(270 + a / D2R) }; }
  return { x: x1 - R_EX, z: -R_EX - (d - LOC_LEN[1]), y: 0, trk: 0 };
}
// steht der Störkörper im Schutzbereich? (Mitte des Flugzeugs)
function inArea(at, cat, o) { const [X, Y] = AREA[at][cat], A = at === 'loc' ? LOC : GS, u = (o.x - A.x) * 1000, v = Math.abs(o.z - A.z) * 1000; return u > -30 && u < X && v < Y; }

/* ---------- Flüge ---------- */
// fly(mode, o): ils (Vektor, Localizer, Gleitweg, Landung), above (zu hoch, falscher Gleitweg), level (waagrecht auf die Anlage zu),
// arc (Kreisbogen um den Localizer), back (Rückkurs, Kurs 090). o: env, ob ('none' …), at, s, mv (rollt), fault ('loc'), cat
// Zeile: x, z, ft, trk, bank, pitch, kt, vs, ph
const DT = 0.25, FL_KEYS = ['x', 'z', 'ft', 'trk', 'bank', 'pitch', 'kt', 'vs'];
const INT_FT = 3000, ARC_R = 13, ARC_FT = 4200, LVL_FT = 3000, BACK_FT = 3800, SHAKER = 113;
function fly(mode, o) {
  o = Object.assign({ env: ENV0, ob: 'none', at: 'loc', s: 0.5, mv: false, fault: null, cat: 'I' }, o);
  const rows = [], P = {}, EV = [], ev = (t, c, s, b) => EV.push({ t, c, s, b });
  let t = 0; const mark = n => { if (P[n] === undefined) P[n] = t; };
  if (mode === 'arc') {
    const kt = 180, w = kt * KT / 1000 / ARC_R, a0 = -43 * D2R, T = 86 * D2R / w; mark('go');
    for (; t <= T; t += DT) { const a = a0 + w * t; rows.push([LOC.x + ARC_R * Math.cos(a), -ARC_R * Math.sin(a), ARC_FT, w360(0 - a / D2R), -4, 3.5, kt, 0, 'arc']); const d = a / D2R; if (d > -35) mark('in'); if (d > -10) mark('ten'); if (d > -SECT) mark('sect'); if (d > 0) mark('mid'); if (d > 35) mark('out'); }
    return pack(mode, rows, P, EV, o);
  }
  if (mode === 'level') {
    const kt = 180; let x = GS.x + 21; mark('go');
    for (; x > GS.x + 1.45; t += DT, x -= kt * KT / 1000 * DT) { rows.push([x, 0, LVL_FT, 270, 0, 3.5, kt, 0, 'level']); const e = gsEl({ x, z: 0, ft: LVL_FT }); for (const [n, a] of [['a26', 2.6], ['a3', 3], ['a5', 5], ['a6', 5.9], ['a8', 8], ['a9', 9], ['a12', 12]]) if (e >= a) mark(n); }
    return pack(mode, rows, P, EV, o);
  }
  if (mode === 'back') {
    const kt = 170; let x = -9.2, z = -0.62, trk = 90; mark('go');   // links (nördlich) der Kurslinie, der Pilot fliegt nach Aussen­sicht zurück
    for (; x < LOC.x - 0.9; t += DT) { const want = t < 22 ? 90 : 90 + clampN((0 - z) * 40, -25, 25), e = clampN(w180(want - trk), -3 * DT, 3 * DT); trk = w360(trk + e); const v = kt * KT / 1000 * DT, d = dirT(trk); if (t >= 22) mark('turn'); rows.push([x, z, BACK_FT, trk, e / DT * 6, 3.5, kt, 0, 'back']); x += d.x * v; z += d.z * v; }
    return pack(mode, rows, P, EV, o);
  }
  // Anflug mit Autopilot: folgt dem, was der Empfänger liefert
  const above = mode === 'above', nm0 = o.nm || (above ? 6.2 : 10);
  let x = THR27.x + nm0 * NMK, z = o.nm || above ? 0 : -2.3, trk = o.nm || above ? 270 : 240, bank = 0, kt = above ? 160 : 170, vs = 0, ft = INT_FT, pitch = 3, ph = above ? 'vs' : o.nm ? 'ils' : 'hdg', dl = 0, dg = 0, tga = null, gsC = false, locC = ph !== 'hdg', tShk = null, tFl = null, zT = 0;
  if (above) { ft = THR_FT + (x - GS.x) * Math.tan(3 * D2R) / FTK + 1000; vs = -800; }
  if (o.nm) { ft = Math.min(INT_FT, onPath(nm0 * NMK).ft); gsC = ft < INT_FT; if (gsC) mark('gs'); mark('loc'); kt = 145; }
  mark('go'); let tEnd = 900, tGA0 = null;
  for (; t < tEnd; t += DT) {
    const nm = (x - THR27.x) / NMK, agl = ft - THR_FT, E = envAt(o, t, P), q = rxLoc(E, { x, z, ft }), g = rxGs(E, { x, z, ft }), v = kt * KT;
    dl += (q.dots - dl) * DT / 0.8; dg += (g.dots - dg) * DT / 0.8;
    if (o.fault === 'loc' && nm < 4.5 && P.fault === undefined) { mark('fault'); ev(t, 'amber', 'Ground', 'The localizer transmitter shifts the course by ' + o.shift + ' m'); }
    if (P.fault !== undefined && P.off === undefined && t >= P.fault + MON[o.cat].tl && !monitor(o.cat, { ...E, shift: o.shift }).loc) { mark('off'); ev(t, 'red', 'Monitor', 'Limit exceeded for ' + MON[o.cat].tl + ' s: localizer switched off'); }
    // seitlich
    let tc = 270;
    if (ph === 'hdg') { tc = 240; if (!q.flag && Math.abs(q.dots) < 1.75 && q.crs && nm < 12) { ph = 'ils'; locC = true; dl = q.dots; mark('loc'); ev(t, 'green', 'Flight mode', 'LOC captured'); } }
    else if (ph === 'ils' || ph === 'vs' || ph === 'flare' || ph === 'roll') { const off = dl / 2 * 105 * ((x - LOC.x) * 1000 / LOC_THR); tc = 270 - clampN(off * (ph === 'roll' ? 0.06 : 0.035), -28, 28); if (q.flag) tc = 270; }
    if (ph === 'roll') { trk = w360(trk + clampN(w180(tc - trk), -1.5 * DT, 1.5 * DT)); bank = 0; }
    else { const e = w180(tc - trk), b = clampN(e * 1.6, -25, 25); bank += clampN(b - bank, -5 * DT, 5 * DT); trk = w360(trk + G0 * Math.tan(bank * D2R) / v / D2R * DT); }
    // Höhe
    const v3 = -v * Math.tan(GPA * D2R) * 196.85, Rg = Math.hypot(x - GS.x, z - GS.z) / FTK; let vc = 0, nz = 0.06, acc = 0;
    if (ph === 'hdg' || ph === 'ils') {
      kt += clampN((nm > 5.5 ? 160 : 138) - kt, -0.9 * DT, 0.9 * DT);
      if (!gsC && locC && !g.flag && g.el < 4 && g.dots > -0.25) { gsC = true; dg = g.dots; mark('gs'); ev(t, 'green', 'Flight mode', 'G/S captured'); }
      if (gsC && !g.flag) { const he = dg * 0.36 * D2R * Rg; vc = clampN(v3 - he * 5, -1700, 900); if (agl < 100) vc = clampN(vc, v3 - 250, v3 + 250); } else if (gsC) vc = v3;
      if (gsC && agl < 700 && agl > 90 && Math.abs(dg) > 1.05 && !o.noGa) { ph = 'ga'; tga = t; mark('ga'); ev(t, 'red', 'Crew', 'More than one dot off the glide path: go around'); }
      if ((q.flag && locC && nm < 8) && ph === 'ils' && P.off !== undefined && t > P.off + 2.5) { ph = 'ga'; tga = t; mark('ga'); ev(t, 'red', 'Crew', 'LOC flag: go around'); }
      if (gsC && agl < 50 && ph === 'ils') { ph = 'flare'; mark('flare'); }
      if (nm < 4) mark('nm4'); if (nm < 2) mark('nm2'); if (agl < 200) mark('dh');
    }
    if (ph === 'flare') { vc = -140; nz = 0.09; kt -= 0.9 * DT; if (agl <= 0.5) { ph = 'roll'; mark('td'); ft = THR_FT; vs = 0; } }
    if (ph === 'roll') { kt = Math.max(30, kt - (kt > 60 ? 3.4 : 1.8) * DT); vc = 0; vs = 0; ft = THR_FT; if (kt <= 45 && tFl === null) { tFl = t; tEnd = Math.min(tEnd, t + 4); mark('end'); } }
    if (ph === 'vs') {   // über dem Gleitweg: sinkt mit fester Rate, G/S ist scharf
      kt += clampN(146 - kt, -0.9 * DT, 0.9 * DT); vc = -v * Math.tan(3 * D2R) * 196.85; if (g.el > 5) mark('a5'); if (g.el > 6) mark('a6'); if (g.el > 7.5) mark('a75');
      if (g.el > 7 && !g.flag && Math.abs(g.dots) < 0.8 && !o.disc) { ph = 'false'; dg = g.dots; mark('cap'); ev(t, 'amber', 'Flight mode', 'G/S captured: the false glide path at 9°'); }
      if (o.disc && g.el > 5) { ph = 'ga'; tga = t; mark('ga'); ev(t, 'green', 'Crew', 'Too high for the distance: go around'); }
    }
    if (ph === 'false') {
      vc = clampN(vs + (-dg * 2200 + 0) * 0.9 - 60, -1300, 4600); nz = 0.28; if (dg < -0.25) mark('up'); const gam = Math.asin(clampN(vs / 196.85 / v, -0.5, 0.5)); acc = -G0 * Math.sin(gam) + (P.up !== undefined && t > P.up + 5 ? 0.9 : 0.1) - 0.15;
      if (kt < SHAKER && tShk === null) { tShk = t; mark('shk'); ev(t, 'red', 'Stick shaker', 'Speed ' + Math.round(kt) + ' kt, close to the stall'); }
      if (tShk !== null && t > tShk + 1.5) { ph = 'ga'; tga = t; mark('ga'); ev(t, 'amber', 'Crew', 'Autopilot off, nose down, full thrust, go around'); }
    }
    if (ph === 'ga') { const u = t - tga; if (tga !== null && tGA0 === null) { tGA0 = kt; } nz = 0.2; vc = kt < 130 ? 300 : ft > 4300 ? 0 : 2000; acc = kt < 150 ? 1.5 : 0; tEnd = Math.min(tEnd, tga + 45); }
    if (ph === 'false' || ph === 'ga') kt += acc / KT * DT;
    if (ph !== 'roll') { const m = nz * G0 * 196.85 * DT; vs += clampN(vc - vs, -m, m); ft = Math.max(THR_FT, ft + vs / 60 * DT); }
    const gam = Math.atan2(vs / 196.85, v) / D2R, al = ph === 'roll' ? 0 : clampN(5.5 + (138 - kt) * 0.16, 2, 12), pc = ph === 'roll' ? Math.max(0, 5 - (t - P.td) * 1.2) : gam + al - (kt > 155 ? 0 : 0.5); pitch += clampN(pc - pitch, -5 * DT, 5 * DT);
    rows.push([x, z, ft, trk, bank, pitch, kt, vs, ph]);
    const d = dirT(trk); x += d.x * kt * KT / 1000 * DT; z += d.z * kt * KT / 1000 * DT; zT = Math.max(zT, Math.abs(z));
  }
  return pack(mode, rows, P, EV, o);
}
// Zustand der Anlage zur Zeit t: Störkörper (steht, rollt oder startet), Fehler, Abschaltung
const DEP_LEAD = 9;                                          // s: der Start beginnt so, dass das Flugzeug beim Abfangen über dem Localizer ist
function obS(o, t, P) {
  if (!o.mv) return o.s;
  if (o.at === 'dep') { const t0 = o.t0 || 0; return clampN((t - t0) / 46, 0, 1); }
  return clampN(o.s + (t - (o.t0 || 0)) * 0.0085, 0, 1);
}
function envAt(o, t, P) {
  const E = Object.assign({}, o.env); if (o.ob !== 'none') E.ob = Object.assign({ id: o.ob }, obPos(o.at, obS(o, t, P)));
  E.shift = P && P.fault !== undefined && t >= P.fault ? o.shift : 0; if (P && P.off !== undefined && t >= P.off) E.locOn = false; return E;
}
function pack(mode, S, P, EV, o) { return { mode, S, P, EV, o, end: (S.length - 1) * DT }; }
function at(F, t) {
  const u = clampN(t / DT, 0, F.S.length - 1), i = Math.min(F.S.length - 2, Math.floor(u)), f = u - i, a = F.S[i], b = F.S[i + 1], r = {};
  FL_KEYS.forEach((k, j) => { r[k] = k === 'trk' ? w360(a[j] + w180(b[j] - a[j]) * f) : a[j] + (b[j] - a[j]) * f; });
  r.ph = f > 0.5 ? b[8] : a[8]; r.nm = (r.x - THR27.x) / NMK; r.E = envAt(F.o, t, F.P); return r;
}

/* ---------- Übungsfragen ---------- */
const rng = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const gpFt = (nm, th) => Math.round(nm * 6076.12 * Math.tan((th || 3) * D2R) / 10) * 10 + 50;
const fm = n => n.toLocaleString('en-US');
const QBANK = [
  ['sig', 'What does an ILS receiver compare to find the localizer deviation?', ['The modulation depth of the 90 Hz and 150 Hz tones', 'The phase of two 30 Hz signals', 'The time between two pulses', 'The strength of two different carrier frequencies'], 'The difference in depth of modulation (DDM) drives the needle.'],
  ['sig', 'On an ILS approach you are left of the localizer course. Which tone predominates?', ['90 Hz', '150 Hz', 'Both are equal', '1,020 Hz'], '90 Hz on the left, 150 Hz on the right as seen on the approach.'],
  ['sig', 'The localizer needle is centred. What is true?', ['The DDM is zero', 'Only the 90 Hz tone is received', 'The carrier has disappeared', 'Both tones have disappeared'], 'Equal modulation depth of both tones means DDM = 0.'],
  ['sig', 'In which band does the localizer transmit?', ['VHF, 108 to 111.975 MHz', 'UHF, 329 to 335 MHz', 'VHF, 112 to 117.975 MHz', 'SHF, 5,031 to 5,091 MHz'], 'The localizer shares the lower VHF NAV band with some VORs.'],
  ['sig', 'Which frequency can belong to an ILS localizer?', ['110.30 MHz', '110.20 MHz', '112.10 MHz', '113.50 MHz'], 'Localizers use the odd first decimal between 108.10 and 111.95 MHz.'],
  ['sig', 'How does the pilot tune the glide path?', ['Automatically with the localizer frequency', 'On a separate UHF control panel', 'With the DME channel only', 'It needs no frequency'], 'Each localizer frequency is paired with a fixed UHF glide path frequency.'],
  ['sig', 'Why do large localizer arrays use a second, slightly offset carrier?', ['To give a correct full-scale indication outside the narrow course beam', 'To carry the glide path information', 'To double the range of the course beam', 'To transmit the RVR'], 'The clearance signal covers the area where the course array has only weak side lobes.'],
  ['sig', 'How wide may the localizer course sector be at most?', ['6°', '2.5°', '10°', '35°'], 'It is set so that full scale is about 105 m from the centre line at the threshold, but never more than 6°.'],
  ['gp', 'Above the glide path, which tone predominates?', ['90 Hz', '150 Hz', '1,020 Hz', 'Neither'], '90 Hz above gives fly down, 150 Hz below gives fly up.'],
  ['gp', 'What forms the glide path of a null-reference system?', ['Two antennas and the ground in front of them as a mirror', 'One rotating antenna', 'Three marker beacons', 'The localizer array'], 'Direct and ground-reflected waves add up to lobes in the vertical plane.'],
  ['gp', 'Where are false glide paths found?', ['Above the true glide path', 'Below the true glide path', 'Left and right of it at the same height', 'Only behind the antenna'], 'They come from the higher lobes, so they are always steeper than the true path.'],
  ['gp', 'What is the safest way to avoid a false glide path?', ['Intercept from below and check height against distance', 'Intercept from above with the autopilot', 'Switch off the localizer', 'Use only the back course'], 'Below the true path there is no false one.'],
  ['gp', 'The autopilot captures the 9° null and the aircraft goes slightly above it. What does the needle command?', ['Fly up, because the signal is reversed', 'Fly down, as at 3°', 'Nothing, the needle stays centred', 'A turn to the localizer'], 'At 9° the sense is reversed, so the error grows and the nose pitches up.'],
  ['gp', 'Wet snow raises the reflecting surface in front of the glide path mast. What happens to the path?', ['The angle becomes steeper', 'The angle becomes shallower', 'The localizer moves', 'Nothing can happen'], 'The antennas are then lower above the reflecting surface, so the lobes tilt up.'],
  ['cov', 'Localizer coverage within ±10° of the course line is normally …', ['25 NM', '17 NM', '10 NM', '40 NM'], '25 NM within 10°, 17 NM between 10° and 35°.'],
  ['cov', 'You are 25° off the localizer course. Up to which distance is the localizer protected?', ['17 NM', '25 NM', '8 NM', '35 NM'], 'Between 10° and 35° either side: 17 NM.'],
  ['cov', 'What is the standard glide path coverage?', ['10 NM, 8° either side of the centre line', '25 NM, 10° either side', '17 NM, 35° either side', '5 NM, 2° either side'], 'In the vertical it reaches from 0.45 θ to 1.75 θ.'],
  ['cov', 'Up to which angle is a 3° glide path usable?', ['5.25°', '3.7°', '9°', '6°'], '1.75 × 3° = 5.25°. Above that nothing is guaranteed.'],
  ['cov', 'Down to which angle is a 3° glide path usable?', ['1.35°', '0.45°', '2.3°', '3°'], '0.45 × 3° = 1.35°.'],
  ['crit', 'Where must no vehicle or aircraft be during any ILS operation?', ['In the critical area', 'In the obstacle free zone of another runway', 'On the parallel taxiway', 'Anywhere within 1,000 m'], 'The critical area is kept free whenever the ILS is in use.'],
  ['crit', 'What is the sensitive area?', ['An area beyond the critical area where parked or moving aircraft are controlled', 'The area inside the critical area', 'The area behind the localizer', 'The area with the approach lights'], 'It prevents unacceptable interference, above all in CAT II and III operations.'],
  ['crit', 'Which aircraft disturbs the localizer most?', ['One with a high, large tail fin', 'A light aircraft', 'Any aircraft in level cruise above', 'All disturb it equally'], 'Large vertical metal surfaces reflect the signal.'],
  ['crit', 'You fly a practice autoland in CAT I weather. What must you expect?', ['Bends in the localizer from aircraft in the sensitive area', 'A steeper glide path', 'No localizer signal at all', 'Full protection as in CAT III'], 'Without low visibility procedures the sensitive area is not protected. Tell ATC and be ready to take over.'],
  ['crit', 'The localizer monitor of a CAT III system finds the course out of limits. How long may it radiate wrong guidance?', ['2 s', '10 s', '30 s', '5 s'], 'CAT I 10 s, CAT II 5 s, CAT III 2 s for the localizer.'],
  ['rx', 'Full-scale deflection of the localizer needle corresponds to about …', ['2.5° off course', '10° off course', '0.7° off course', '5° off course'], 'About 2.5°, four times as sensitive as a VOR with 10°.'],
  ['rx', 'Full-scale deflection of the glide path needle corresponds to about …', ['0.7°', '2.5°', '5°', '0.1°'], 'The glide path needle is about 3.5 times as sensitive as the localizer needle.'],
  ['rx', 'The localizer flag appears. What can be the reason?', ['The received signal is too weak or a tone is missing', 'The aircraft is exactly on course', 'The glide path is captured', 'The aircraft is one dot left'], 'The flag comes when the sum of both tones or the signal level is too low.'],
  ['rx', 'You fly an inbound back course with a conventional CDI without back-course switching. How is the needle read?', ['Reversed: fly away from the needle', 'Normally: fly towards the needle', 'It is always centred', 'It shows the glide path'], 'On the back course the tones are on the opposite sides of your nose.'],
  ['rx', 'What does the glide path receiver show on a back course?', ['Nothing usable, ignore it', 'The normal 3° path', 'A path of 1.5°', 'A path of 9°'], 'The glide path antenna radiates only towards the front course.'],
];
const QTYPES = ['sig', 'gp', 'cov', 'crit', 'rx', 'num'];
function shuffleQ(R, type, q, a, why) { const o = a.map((x, i) => [x, i]); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { type, q, a: o.map(x => x[0]), c: o.findIndex(x => x[1] === 0), why }; }
function numQ(R) {
  const k = Math.floor(R() * 4);
  if (k === 0) { const nm = 2 + Math.floor(R() * 7), h = gpFt(nm); return ['num', `At ${nm} NM from the threshold, how high should you be above it on a 3° glide path?`, [`about ${fm(h)} ft`, `about ${fm(Math.round(h * 1.45 / 10) * 10)} ft`, `about ${fm(Math.round(h * 0.62 / 10) * 10)} ft`, `about ${fm(Math.round(h * 2.05 / 10) * 10)} ft`], `3° is about 320 ft per NM: ${nm} × 320 + 50 ft ≈ ${fm(h)} ft.`]; }
  if (k === 1) { const kt = 110 + Math.floor(R() * 7) * 10, v = kt * 5; return ['num', `Ground speed ${kt} kt on a 3° glide path. Which rate of descent do you need?`, [`${v} ft/min`, `${kt * 3} ft/min`, `${kt * 8} ft/min`, `${kt * 10} ft/min`], `Ground speed × 5 = ${v} ft/min.`]; }
  if (k === 2) { const nm = 3 + Math.floor(R() * 5), h = gpFt(nm, 9); return ['num', `You are ${nm} NM from the threshold and ${fm(h)} ft above it, the glide path needle is centred. Where are you?`, ['On a false glide path', 'On the true 3° glide path', 'One dot low', 'Below the glide path coverage'], `3° would be about ${fm(gpFt(nm))} ft. You are three times as high, on the 9° null.`]; }
  const d = 1 + Math.floor(R() * 4), nm = 4 + Math.floor(R() * 4), off = Math.round(d * 0.5 / 57.3 * (nm * 1852 + LOC_THR) / 10) * 10; return ['num', `A localizer needle has five dots of 0.5° each. It shows ${d} dot${d > 1 ? 's' : ''}. How far off course are you ${nm} NM from the threshold, with the localizer ${fm(LOC_THR)} m beyond it?`, [`about ${fm(off)} m`, `about ${fm(off * 3)} m`, `about ${fm(Math.max(10, Math.round(off / 40) * 10))} m`, `about ${fm(off * 6)} m`], `${(d * 0.5).toFixed(1)}° at ${((nm * 1852 + LOC_THR) / 1000).toFixed(1)} km gives about ${fm(off)} m (1 in 60).`];
}
function makeQuestion(R, type, last) {
  for (let i = 0; i < 40; i++) { const ty = type || QTYPES[Math.floor(R() * QTYPES.length)], L = QBANK.filter(q => q[0] === ty), q = ty === 'num' ? numQ(R) : L[Math.floor(R() * L.length)]; if (q[1] !== last || i > 30) return shuffleQ(R, ...q); }
}
if (typeof module !== 'undefined' && module.exports) module.exports = { NMK, FTK, D2R, THR_FT, GPA, RWY_LEN, THR27, LOC, GS, LOC_THR, SECT, FS_LOC, FS_GS, GH1, ENV0, arrayAt, locPat, locDir, gsDir, gsAngle, snowFor, gsEl, locAz, rx, rxLoc, rxGs, OBJ, AREA, MON, monitor, bendLim, bends, courseOff, onPath, obPos, inArea, fly, at, DT, uA, QBANK, QTYPES, makeQuestion, rng, w180, gpFt };
