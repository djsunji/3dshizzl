// Rechenkern des Modells «GBAS & MLS» (auch mit node prüfbar, siehe ../pruefen.js): Satelliten und ihre Fehler, Korrekturen der
// Bodenstation, Position nach kleinsten Quadraten, Schutzgrenzen, berechnete Ablage zum gesendeten Anflugweg (GLS), Kanalnummer,
// MLS mit zeitlich abgetasteten Strahlen, Flüge als Zeitreihe, Übungsfragen.
// Bild und Rechnung: 1 Einheit = 1 km, x nach Osten, z nach Süden (Nord = −z), Höhen in ft über Meer.
const NMK = 1.852, FTK = 0.0003048, G0 = 9.80665, KT = 0.514444, D2R = Math.PI / 180;
const w360 = a => ((a % 360) + 360) % 360;
const w180 = a => { const b = w360(a); return b > 180 ? b - 360 : b; };
function dirT(t) { const r = t * D2R; return { x: Math.sin(r), z: -Math.cos(r) }; }
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
const sst = (a, b, x) => { const u = clampN((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

/* ---------- Flugplatz und Anlagen ---------- */
// Waldau (erfunden, wie in ils/): Piste 09/27, 2,600 m, 1,400 ft.
const THR_FT = 1400, GPA = 3, RWY_LEN = 2.6;
const THR27 = { x: RWY_LEN / 2, z: 0 }, THR09 = { x: -RWY_LEN / 2, z: 0 };
const THR = THR27, RWY_TRK = 270;                            // für das Gelände
function rwyDist(x, z) { const u = clampN(x, THR09.x, THR27.x); return Math.hypot(x - u, z); }
// MLS 27: Azimut-Antenne 300 m hinter dem Pistenende (dort stünde sonst der Localizer), Höhenwinkel-Antenne 300 m nach der Schwelle und
// 120 m neben der Achse (dort stünde sonst der Gleitwegmast), Rück-Azimut 300 m vor der Schwelle 27.
const MAZ = { x: THR09.x - 0.3, z: 0 }, MEL = { x: THR27.x - 0.3, z: 0.12 }, MBZ = { x: THR27.x + 0.3, z: 0 };
const LOC = MAZ, GS = MEL;
// GBAS: vier Referenzempfänger, Rechner und VDB-Antenne auf der Wiese südlich der Piste
const GREF = [[-0.58, 0.2], [-0.42, 0.32], [-0.22, 0.2], [-0.4, 0.13]].map(p => ({ x: p[0], z: p[1] })), GHUT = { x: -0.33, z: 0.235 }, VDB = { x: -0.27, z: 0.27 };
const GCEN = { x: GREF.reduce((s, p) => s + p.x, 0) / 4, z: GREF.reduce((s, p) => s + p.z, 0) / 4 };

/* ---------- Satelliten, Fehler und Korrekturen ---------- */
// Azimut und Höhenwinkel (°), Restfehler aus Bahn und Uhr (m)
const SATS = [
  { n: 'G05', az: 40, el: 62, oc: 0.8 }, { n: 'G12', az: 96, el: 35, oc: -1.1 }, { n: 'G13', az: 150, el: 24, oc: 1.4 },
  { n: 'G15', az: 205, el: 50, oc: -0.6 }, { n: 'G18', az: 250, el: 20, oc: 0.9 }, { n: 'G24', az: 292, el: 57, oc: -1.6 },
  { n: 'G25', az: 328, el: 30, oc: 0.5 }, { n: 'G29', az: 12, el: 16, oc: 1.2 },
];
for (const s of SATS) { const a = s.az * D2R, e = s.el * D2R; s.e = Math.cos(e) * Math.sin(a); s.nn = Math.cos(e) * Math.cos(a); s.u = Math.sin(e); s.F = 1 / Math.sqrt(1 - Math.pow(6371 * Math.cos(e) / 6721, 2)); }
const IONO = { calm: { v: 2, g: 0.004 }, storm: { v: 12, g: 0.4 } };   // senkrechte Verzögerung (m), Gefälle (m je km)
const wob = (i, t) => 0.35 * Math.sin(t / 23 + i * 2.1) + 0.2 * Math.sin(t / 7.3 + i * 4.7);
// Fehler der gemessenen Entfernung zum Satelliten i (m), am Boden (d = 0) oder d km davon entfernt
const satErr = (E, i, d, t) => { const s = SATS[i], I = IONO[E.iono]; return s.F * (I.v + I.g * d * (s.az > 180 ? 1 : 0.25)) + s.oc + 0.25 / s.u + wob(i, t) + (E.bad === i ? 25 : 0); };
const noise = (i, t) => 0.12 * Math.sin(t * 1.7 + i * 1.3) + 0.08 * Math.sin(t * 3.1 + i * 2.9);   // Empfängerrauschen im Flugzeug (geglättet)
// verwendete Satelliten: ohne die abgeschalteten; die Bodenstation schliesst einen fehlerhaften aus
const usedSats = (E, cor) => SATS.map((_, i) => i).filter(i => !(E.off & (1 << i)) && !(cor && E.bad === i));
function inv4(M) { const A = M.map((r, i) => [...r, ...[0, 1, 2, 3].map(j => (i === j ? 1 : 0))]); for (let c = 0; c < 4; c++) { let p = c; for (let r = c + 1; r < 4; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; if (Math.abs(A[p][c]) < 1e-9) return null; [A[c], A[p]] = [A[p], A[c]]; const d = A[c][c]; for (let j = 0; j < 8; j++) A[c][j] /= d; for (let r = 0; r < 4; r++) if (r !== c) { const f = A[r][c]; for (let j = 0; j < 8; j++) A[r][j] -= f * A[c][j]; } } return A.map(r => r.slice(4)); }
const sigOf = (i, E, d) => { const s = SATS[i], g = IONO[E.iono].g; return Math.sqrt(0.0225 + Math.pow(0.16 + 0.45 * Math.exp(-s.el / 15), 2) + Math.pow(s.F * Math.min(g, 0.02) * d, 2)); };
// Lösung nach kleinsten Quadraten: aus Fehlern der Entfernungen wird ein Fehler der Position (Ost, Nord, oben in m)
function solve(L, err, sig) {
  if (L.length < 4) return null; const M = [0, 1, 2, 3].map(() => [0, 0, 0, 0]), H = L.map(i => [-SATS[i].e, -SATS[i].nn, -SATS[i].u, 1]), w = L.map(i => 1 / Math.pow(sig(i), 2));
  H.forEach((h, k) => { for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) M[a][b] += h[a] * h[b] * w[k]; }); const Q = inv4(M); if (!Q) return null;
  const S = Q.map(q => H.map((h, k) => w[k] * (q[0] * h[0] + q[1] * h[1] + q[2] * h[2] + q[3] * h[3]))), x = S.map(r => r.reduce((s, v, k) => s + v * err(L[k]), 0));
  return { e: x[0], n: x[1], u: x[2], S };
}
const KFF = 5.847;                                           // Faktor für 4 Referenzempfänger (verpasster Fehler ohne Defekt)
// Schutzgrenzen gegen Alarmgrenzen. Alarmgrenzen nach Annex 10, Anlage B: 10 m und 40 m am kritischen Punkt, weiter aussen grösser
const vAL = h => (h <= 200 ? 10 : h <= 1340 ? 0.02925 * h + 4.15 : 43.35), lAL = d => (d <= 873 ? 40 : d <= 7500 ? 0.0044 * d + 36.15 : 69.15);
// E: { off, bad, iono, jam, stn, cor }; p: { x, z, ft }; A: Anflug; t in s
function gps(E, p, A, t) {
  const d = Math.hypot(p.x - GCEN.x, p.z - GCEN.z), bars = SATS.map((_, i) => { const g = satErr(E, i, 0, t), a = satErr(E, i, d, t) + noise(i, t); return { raw: a, cor: -g, left: a - g }; });
  const Lr = usedSats(E, false), Lc = usedSats(E, true), one = i => sigOf(i, E, d);
  const raw = solve(Lr, i => bars[i].raw, one), cor = solve(Lc, i => bars[i].left, one); let vpl = 99, lpl = 99;
  if (cor) { const tg = Math.tan(A.gpa * D2R), sx = -A.s, sg = (a, b) => Math.sqrt(Lc.reduce((s, i, k) => s + Math.pow(a(k) * one(i), 2), 0)); vpl = KFF * sg(k => cor.S[2][k] + cor.S[0][k] * tg * sx); lpl = KFF * sg(k => cor.S[1][k]); }
  return { d, bars, raw, cor, used: Lc, vpl: Math.min(99, vpl), lpl: Math.min(99, lpl) };
}
const mag = q => (q ? Math.hypot(q.e, q.n, q.u) : NaN);

/* ---------- Anflüge der einen Bodenstation (FAS-Datenblöcke) ---------- */
// s: +1 = Anflug von Osten (Piste 27), −1 = von Westen (Piste 09); in: Schwelle versetzt um km; rpds: Auswahl des Anflugs
const VDBF = 113.35;
const APPS = {
  A: { id: 'G27A', n: 'GLS Z 27', s: 1, gpa: 3, in: 0, rpds: 3, crs: 270 },
  B: { id: 'G27B', n: 'GLS Y 27', s: 1, gpa: 3.2, in: 0, rpds: 4, crs: 270 },
  C: { id: 'G27C', n: 'GLS X 27', s: 1, gpa: 3, in: 0.6, rpds: 5, crs: 270 },
  D: { id: 'G09A', n: 'GLS 09', s: -1, gpa: 3, in: 0, rpds: 6, crs: 90 },
};
const chan = (f, s) => 20000 + Math.round(40 * (f - 108)) + 411 * s;   // Annex 10, Anlage B 3.6.5.7
const unchan = c => { const k = c - 20001, s = Math.floor(k / 411), f = 108 + (k % 411 + 1) / 40; return { f, s }; };
const TCH = 50, ltpX = A => A.s * (RWY_LEN / 2 - A.in), garpD = A => RWY_LEN - A.in + 0.305;   // GARP: Bezugspunkt 305 m hinter dem Pistenende
// Lage im Anflug: u = km vor der Schwelle, r = km rechts der Kurslinie
const along = (A, p) => ({ u: (p.x - ltpX(A)) * A.s, r: -p.z * A.s });
const gpip = A => TCH * FTK / Math.tan(A.gpa * D2R);         // km hinter der Schwelle trifft der Gleitweg den Boden
const pathFt = (A, u) => THR_FT + (u + gpip(A)) * Math.tan(A.gpa * D2R) / FTK;
const FSL = 105;                                             // m neben der Achse an der Schwelle = Vollausschlag, wie beim ILS
// Ablage in Punkten (2 = Vollausschlag): l > 0 = rechts der Kurslinie, v > 0 = über dem Gleitweg
function dev(A, p, gpa) {
  const q = along(A, p), D = garpD(A), al = Math.atan2(q.r, Math.max(0.05, q.u + D)) / D2R, fl = Math.atan(FSL / 1000 / D) / D2R, R = Math.max(0.03, q.u + gpip(A)), el = Math.atan2((p.ft - THR_FT) * FTK, R) / D2R, g = gpa || A.gpa;
  return { l: clampN(al / fl * 2, -2.4, 2.4), v: clampN((el - g) / (0.25 * g) * 2, -2.4, 2.4), az: al, el, fl, fv: 0.25 * g, u: q.u, r: q.r };
}
// Abdeckung GBAS (Annex 10, 3.7.3.5.3): ±35° bis 15 NM, ±10° bis 20 NM, Höhe 0.30 θ bis zum grösseren Wert aus 7° und 1.75 θ, bis 10,000 ft
function inGbas(A, p) { const q = along(A, p), d = Math.hypot(q.u, q.r), a = Math.abs(Math.atan2(Math.max(0, Math.abs(q.r) - 0.14), q.u)) / D2R, el = Math.atan2((p.ft - THR_FT) * FTK, Math.max(0.03, q.u + gpip(A))) / D2R; return (a <= 10 ? d <= 20 * NMK : a <= 35 && d <= 15 * NMK) && el >= 0.3 * A.gpa - 0.01 && el <= Math.max(7, 1.75 * A.gpa) && p.ft - THR_FT <= 10000; }
const DMAX = 23 * NMK;                                       // grösste Entfernung, in der die Korrekturen gelten (typischer Wert)
// Empfänger GLS: Position mit Restfehler, Ablage dazu, Flagge mit Grund
function rxGls(E, A, p, t) {
  const G = gps(E, p, A, t), hat = p.ft - THR_FT, q0 = along(A, p), VAL = vAL(hat), LAL = lAL(Math.max(0, q0.u) * 1000); let why = '';
  if (E.jam) why = 'no GPS'; else if (!E.stn) why = 'no VDB'; else if (G.d > DMAX) why = 'beyond Dmax'; else if (!G.cor || G.used.length < 4) why = 'too few satellites'; else if (G.vpl > VAL || G.lpl > LAL) why = 'protection level'; else if (q0.u > -0.4 && !inGbas(A, p)) why = 'outside coverage';
  const e = G.cor || { e: 0, n: 0, u: 0 }, D = dev(A, { x: p.x + e.e / 1000, z: p.z - e.n / 1000, ft: p.ft + e.u / 0.3048 });
  return { G, VAL, LAL, why, flag: !!why, l: why ? 0 : D.l, v: why ? 0 : D.v, D };
}

/* ---------- MLS ---------- */
// Zeitlich abgetastete Strahlen: Der Strahl schwenkt hin (TO) und zurück (FRO), 0.02° je µs. Aus dem Abstand der beiden Impulse folgt
// der Winkel: θ = (T0 − t) · V / 2. θ > 0 im Uhrzeigersinn, von oben gesehen, also links aus Sicht des Anflugs.
const SV = 0.02, SC = {
  az: { n: 'Azimuth', lo: -62, hi: 62, T0: 6800, pause: 600, rate: 13, bw: 2 },
  el: { n: 'Elevation', lo: -1.5, hi: 29.5, T0: 3350, pause: 400, rate: 39, bw: 1.5 },
  bz: { n: 'Back azimuth', lo: -42, hi: 42, T0: 4800, pause: 600, rate: 6.5, bw: 2 },
};
for (const k in SC) { const s = SC[k]; s.one = (s.hi - s.lo) / SV; s.all = 2 * s.one + s.pause; }
const tGap = (k, th) => SC[k].T0 - 2 * th / SV, thOf = (k, t) => (SC[k].T0 - t) * SV / 2;
const tTo = (k, th) => (th - SC[k].lo) / SV, tFro = (k, th) => SC[k].one + SC[k].pause + (SC[k].hi - th) / SV;
// Strahlrichtung zur Zeit T (µs seit Beginn der Abtastung)
function beamAt(k, T) { const s = SC[k]; if (T < 0 || T > s.all) return { on: false, ph: '', th: s.lo }; if (T <= s.one) return { on: true, ph: 'TO', th: s.lo + T * SV }; if (T < s.one + s.pause) return { on: false, ph: 'pause', th: s.hi }; return { on: true, ph: 'FRO', th: s.hi - (T - s.one - s.pause) * SV }; }
// Ablauf der Zeitlupe: Folge der Abtastungen mit kurzer Lücke
const GAPT = 1300, SEQ = { az: ['az'], el: ['el'], both: ['az', 'el'], bz: ['bz'] };
const seqLen = m => SEQ[m].reduce((s, k) => s + SC[k].all + GAPT, 0);
function scanAt(m, T) { const L = seqLen(m); T = ((T % L) + L) % L; for (const k of SEQ[m]) { const w = SC[k].all + GAPT; if (T < w) return Object.assign({ k, T }, beamAt(k, T)); T -= w; } return { k: SEQ[m][0], T: 0, on: false, ph: '', th: 0 }; }
const pulse = (k, d) => Math.pow(2, -Math.pow(d / (SC[k].bw / 2), 2));     // Empfang, wenn der Strahl d° daneben zeigt (halbe Leistung am Rand)
// Winkel des Flugzeugs: az > 0 = rechts der Achse aus Sicht des Anflugs 27
const mlsAz = p => Math.atan2(-(p.z - MAZ.z), p.x - MAZ.x) / D2R, mlsEl = p => Math.atan2((p.ft - THR_FT) * FTK, Math.hypot(p.x - MEL.x, p.z - MEL.z)) / D2R;
const mlsBz = p => Math.atan2(-(p.z - MBZ.z), MBZ.x - p.x) / D2R;           // > 0 = rechts beim Wegflug nach Westen
const mlsTh = (k, p) => (k === 'az' ? -mlsAz(p) : k === 'el' ? mlsEl(p) : -mlsBz(p));
const MCOV = { az: 40, r: 20 * NMK, e0: 0.9, e1: 15, h: 20000, bz: 20, br: 10 * NMK, bh: 10000 };
function inMls(p) { const a = mlsAz(p), e = mlsEl(p), d = Math.hypot(p.x - THR27.x, p.z), rw = p.x < THR27.x + 0.3; return p.x > MAZ.x && Math.abs(a) <= MCOV.az && d <= MCOV.r && p.ft - THR_FT <= MCOV.h && (rw || (e >= MCOV.e0 && e <= MCOV.e1)); }
function inBack(p) { const a = mlsBz(p), d = Math.hypot(p.x - THR09.x, p.z), e = Math.atan2((p.ft - THR_FT) * FTK, Math.max(0.05, MBZ.x - p.x)) / D2R; return p.x < THR09.x && Math.abs(a) <= MCOV.bz && d <= MCOV.br && e >= 0.9 && e <= 15 && p.ft - THR_FT <= MCOV.bh; }
// Empfänger MLS: gewählter Azimut (° rechts der Achse) und gewählter Höhenwinkel; dahinter führt der Rück-Azimut
function rxMls(E, p, sel) {
  const back = inBack(p), ok = E.mls !== false && (inMls(p) || back), az = mlsAz(p), el = mlsEl(p), fl = Math.atan(FSL / (RWY_LEN + 0.3) / 1000) / D2R, a = sel.az || 0, e = sel.el || GPA;
  return { flag: !ok, why: ok ? '' : 'outside coverage', back, az, el, bz: mlsBz(p), l: !ok ? 0 : clampN((back ? mlsBz(p) / 2.5 : (az - a) / fl) * 2, -2.4, 2.4), v: !ok || back ? 0 : clampN((el - e) / (0.25 * e) * 2, -2.4, 2.4), vflag: !ok || back || p.x < MEL.x, dme: Math.hypot(p.x - MAZ.x, p.z - MAZ.z, (p.ft - THR_FT) * FTK) / NMK };
}
const mlsFreq = c => 5031 + 0.3 * (c - 500);

/* ---------- Störkörper: 747-8 verlässt die Piste beim Localizer (Weg wie in ils/) ---------- */
const EXIT_U = 2.58, R_EX = 0.08, LOC_LEN = [0.24, R_EX * Math.PI / 2, 0.13], LOC_SUM = LOC_LEN[0] + LOC_LEN[1] + LOC_LEN[2];
function obPos(s) {
  let d = clampN(s, 0, 1) * LOC_SUM; const x1 = THR27.x - EXIT_U + R_EX;
  if (d < LOC_LEN[0]) return { x: x1 + LOC_LEN[0] - d, z: 0, y: 0, trk: 270 };
  d -= LOC_LEN[0]; if (d < LOC_LEN[1]) { const a = d / R_EX; return { x: x1 - Math.sin(a) * R_EX, z: -R_EX * (1 - Math.cos(a)), y: 0, trk: w360(270 + a / D2R) }; }
  return { x: x1 - R_EX, z: -R_EX - (d - LOC_LEN[1]), y: 0, trk: 0 };
}

/* ---------- Flüge ---------- */
// Wege als Punkte mit Kurvenradien, daraus eine glatte Bahn; Höhe und Tempo nach dem Weg bis zur Schwelle.
// Zeile: x, z, ft, trk, bank, pitch, kt, vs, ph
const DT = 0.25, FL_KEYS = ['x', 'z', 'ft', 'trk', 'bank', 'pitch', 'kt', 'vs'], INT_FT = 3000;
function route(P, st) {   // P: [x, z, Radius (km)]
  const L = [], put = (x, z) => L.push([x, z]); let a = P[0]; put(a[0], a[1]);
  for (let i = 1; i < P.length; i++) {
    const b = P[i], c = P[i + 1], n = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / n, (b[1] - a[1]) / n];
    if (!c || !b[2]) { put(b[0], b[1]); a = b; continue; }
    const m = Math.hypot(c[0] - b[0], c[1] - b[1]), v = [(c[0] - b[0]) / m, (c[1] - b[1]) / m], cr = u[0] * v[1] - u[1] * v[0], an = Math.acos(clampN(u[0] * v[0] + u[1] * v[1], -1, 1)), tl = b[2] * Math.tan(an / 2), s = Math.sign(cr), p = [b[0] - u[0] * tl, b[1] - u[1] * tl], o = [p[0] - u[1] * s * b[2], p[1] + u[0] * s * b[2]], a0 = Math.atan2(p[1] - o[1], p[0] - o[0]), k = Math.max(4, Math.ceil(an / 0.02));
    for (let j = 0; j <= k; j++) { const q = a0 + s * an * j / k; put(o[0] + b[2] * Math.cos(q), o[1] + b[2] * Math.sin(q)); } a = [o[0] + b[2] * Math.cos(a0 + s * an), o[1] + b[2] * Math.sin(a0 + s * an)];
  }
  const D = [0]; for (let i = 1; i < L.length; i++) D.push(D[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
  let j = 0; return { len: D[D.length - 1], at(s) { s = clampN(s, 0, D[D.length - 1]); if (s < D[j]) j = 0; while (j < D.length - 2 && D[j + 1] < s) j++; const f = D[j + 1] > D[j] ? (s - D[j]) / (D[j + 1] - D[j]) : 0; return [L[j][0] + (L[j + 1][0] - L[j][0]) * f, L[j][1] + (L[j + 1][1] - L[j][1]) * f]; } };
}
// Bahnen im Anflugsystem: u vor der Schwelle (km), r rechts der Kurslinie (km)
const SHAPES = {
  ils: [[19.5, 0.9 + 2.5], [13.4, 0, 3.2], [-9, 0]], line: [[13, 0], [-9, 0]],
  seg: [[17.5, 6.6], [11.2, 5.2, 3], [6.3, 0, 3.4], [-9, 0]],                // zwei Knicke
  curve: [[14.5, 6.4], [6.7, 6.4, 3.2], [4.9, 0, 3.0], [-9, 0]],             // zwei Kurven, nur 2 NM geradeaus
  mis: [[7, 0], [-26, 0]],
};
const smooth = (a, n) => a.map((_, i) => { let s = 0, k = 0; for (let j = Math.max(0, i - n); j <= Math.min(a.length - 1, i + n); j++) { s += a[j]; k++; } return s / k; });
// mode: ils (Vektor und Landung), line, seg, curve, mis (Fehlanflug mit Rück-Azimut); o: { app, gpa, nm (Start), fail: 'jam' | 'stn', failNm }
function fly(mode, o) {
  o = Object.assign({ app: 'A', nm: 0, fail: null, failNm: 3 }, o); const A = APPS[o.app], g = o.gpa || A.gpa, R = route(SHAPES[mode], 0), P = {}, EV = [], ev = (t, c, s, b) => EV.push({ t, c, s, b });
  // Weg bis zur Schwelle: Länge ab dem Punkt u = 0
  let sT = 0; for (let s = 0; s < R.len; s += 0.01) { if (R.at(s)[0] <= 0) { sT = s; break; } }
  const X0 = ltpX(A), GP = TCH * FTK / Math.tan(g * D2R), rows = [], raw = [], tg = Math.tan(g * D2R); let s = o.nm ? Math.max(0, sT - o.nm * NMK) : 0, t = 0, ph = 'in', kt = o.nm ? 145 : mode === 'mis' ? 145 : 175, tga = null, ft = null, vs = 0, tEnd = 1200, tTd = 0;
  const mark = n => { if (P[n] === undefined) P[n] = t; }; mark('go');
  for (; t < tEnd && s < R.len - 0.02; t += DT) {
    const q = R.at(s), dT = sT - s, nm = dT / NMK, pf = THR_FT + (dT + GP) * tg / FTK, agl = (ft === null ? INT_FT : ft) - THR_FT;
    if (ft === null) ft = Math.min(INT_FT, pf);
    if (o.fail && P.fail === undefined && nm < o.failNm) { mark('fail'); ev(t, 'amber', o.fail === 'jam' ? 'Jammer' : 'Ground station', o.fail === 'jam' ? 'GPS reception at the airport is lost' : 'The VHF data broadcast stops'); }
    if (P.fail !== undefined && P.flag === undefined && t >= P.fail + 2.5) { mark('flag'); ev(t, 'red', 'Receiver', 'No valid corrections any more: flags'); }
    if (P.flag !== undefined && ph === 'gp' && t >= P.flag + 2 && agl > 120) { ph = 'ga'; tga = t; mark('ga'); ev(t, 'red', 'Crew', 'GLS lost: go around'); }
    if (ph === 'in' && pf <= INT_FT + 1) { ph = 'gp'; mark('gp'); if (mode !== 'mis' && !o.nm) ev(t, 'green', 'Flight mode', 'Final approach path captured'); }
    if (mode === 'mis' && ph === 'gp' && agl < 210) { ph = 'ga'; tga = t; mark('dh'); mark('ga'); ev(t, 'amber', 'Crew', 'Nothing in sight at 200 ft: go around'); }
    if (ph === 'gp' && agl < 200) mark('dh'); if (ph === 'gp' && agl < 52) { ph = 'flare'; mark('flare'); }
    if (nm < 6) mark('nm6'); if (nm < 4) mark('nm4'); if (nm < 2) mark('nm2'); if (nm < 0) mark('thr');
    const v = kt * KT, tgt = ph === 'ga' ? 165 : nm > 6 ? 170 : 138;
    if (ph === 'roll') kt = Math.max(28, kt - (kt > 60 ? 3.6 : 1.8) * DT); else if (ph !== 'flare') kt += clampN(tgt - kt, -0.9 * DT, 1.2 * DT); else kt -= 0.8 * DT;
    let vc; if (ph === 'in') vc = 0; else if (ph === 'gp') vc = -v * tg * 196.85 + clampN((pf - ft) * 12, -700, 700); else if (ph === 'flare') vc = -(110 + agl * 11); else if (ph === 'ga') vc = ft > 4600 ? 0 : 2100; else vc = 0;
    const nz = ph === 'ga' ? 0.16 : ph === 'flare' ? 0.1 : 0.06, m = nz * G0 * 196.85 * DT; vs += clampN(vc - vs, -m, m); if (o.nm && t === 0 && ph === 'gp') vs = vc;
    if (ph === 'roll') { ft = THR_FT; vs = 0; if (kt <= 45) { mark('end'); tEnd = Math.min(tEnd, t + 3); } } else { ft = Math.max(THR_FT, ft + vs / 60 * DT); if (ph === 'flare' && ft <= THR_FT + 0.5) { ph = 'roll'; mark('td'); tTd = t; } }
    if (tga !== null) tEnd = Math.min(tEnd, tga + (mode === 'mis' ? 130 : 45));
    raw.push([q[0], q[1], ft, kt, vs, ph]); s += kt * KT / 1000 * DT;
    if (P.join === undefined && s > 1 && Math.abs(q[1]) < 0.004) mark('join');
    if (mode === 'seg' || mode === 'curve') { if (Math.abs(q[1]) > 0.004 && raw.length > 3) { const a = raw[raw.length - 2], b = raw[raw.length - 3], h1 = Math.atan2(q[1] - a[1], q[0] - a[0]), h0 = Math.atan2(a[1] - b[1], a[0] - b[0]); if (Math.abs(w180((h1 - h0) / D2R)) > 0.05) { if (P.t1 === undefined) mark('t1'); else if (P.e1 !== undefined) mark('t2'); } else if (P.t1 !== undefined) mark('e1'); } }
  }
  // ins Weltsystem drehen, Kurs, Querlage und Nase daraus
  const n = raw.length, X = raw.map(r => X0 + A.s * r[0]), Z = raw.map(r => -A.s * r[1]), H = [];
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), h = Math.atan2(X[b] - X[a], -(Z[b] - Z[a])) / D2R; H.push(i ? H[i - 1] + w180(h - H[i - 1]) : h); }
  const Hs = smooth(H, 8), bk = smooth(Hs.map((h, i) => { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), w = (Hs[b] - Hs[a]) / ((b - a) * DT || 1) * D2R; return raw[i][5] === 'roll' ? 0 : clampN(Math.atan(w * raw[i][3] * KT / G0) / D2R, -28, 28); }), 8);
  const pt = smooth(raw.map((r, i) => { const v = r[3] * KT, gam = Math.atan2(r[4] / 196.85, v) / D2R; return r[5] === 'roll' ? Math.max(0, 5 - (i * DT - tTd) * 1.3) : r[5] === 'flare' ? 5.2 : gam + clampN(5.5 + (138 - r[3]) * 0.1, 2, 7); }), 5);
  for (let i = 0; i < n; i++) rows.push([X[i], Z[i], raw[i][2], w360(Hs[i]), bk[i], pt[i], raw[i][3], raw[i][4], raw[i][5]]);
  return { mode, S: rows, P, EV, o, A, end: (n - 1) * DT };
}
function at(F, t) {
  const u = clampN(t / DT, 0, F.S.length - 1), i = Math.min(F.S.length - 2, Math.floor(u)), f = u - i, a = F.S[i], b = F.S[i + 1], r = {};
  FL_KEYS.forEach((k, j) => { r[k] = k === 'trk' ? w360(a[j] + w180(b[j] - a[j]) * f) : a[j] + (b[j] - a[j]) * f; });
  r.ph = f > 0.5 ? b[8] : a[8]; r.u = (r.x - ltpX(F.A)) * F.A.s; r.nm = r.u / NMK; r.failed = F.P.flag !== undefined && t >= F.P.flag; return r;
}

/* ---------- Übungsfragen ---------- */
const rng = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const fm = n => n.toLocaleString('en-US');
const QBANK = [
  ['gbas', 'What does a GBAS ground station measure?', ['The errors of the satellite signals at a precisely known place', 'The position of the aircraft by radar', 'The wind along the approach', 'The signal strength of the ILS'], 'The receivers know where they are, so every difference to the calculated range is an error.'],
  ['gbas', 'How do GBAS corrections reach the aircraft?', ['By VHF data broadcast (VDB)', 'By geostationary satellites', 'By Mode S data link on 1,030 MHz', 'By HF radio'], 'Geostationary satellites belong to SBAS, for example EGNOS.'],
  ['gbas', 'In which band does the GBAS data link work?', ['VHF, 108 to 118 MHz', 'UHF, 329 to 335 MHz', 'SHF, 5,031 to 5,091 MHz', 'HF, 3 to 30 MHz'], 'It shares the VHF band with ILS localizers and VORs.'],
  ['gbas', 'What does the FAS data block contain?', ['The geometry of the final approach segment', 'The satellite almanac', 'The weather at the airport', 'The aircraft position'], 'Threshold, direction, threshold crossing height and glide path angle.'],
  ['gbas', 'How many approaches can one GBAS station serve?', ['Several, also to different runway ends', 'One runway end only', 'Two, one for each direction', 'None, it only improves en-route navigation'], 'Each approach has its own FAS data block and its own channel number.'],
  ['gbas', 'What is an approach called that uses GBAS?', ['GLS approach', 'LPV approach', 'RNP AR approach', 'LOC approach'], 'GLS stands for GBAS landing system. LPV approaches normally use SBAS.'],
  ['gbas', 'Which error does GBAS correct least well?', ['Errors that differ between the station and the aircraft', 'Satellite clock errors', 'Satellite orbit errors', 'An ionospheric delay that is the same everywhere'], 'Only errors common to both places cancel. Local multipath at the aircraft or a steep ionospheric gradient remains.'],
  ['gbas', 'How is a GLS approach selected in the cockpit?', ['With a five-digit channel number', 'With the localizer frequency', 'With a transponder code', 'With the NDB frequency'], 'Numbers from 20,001 to 39,999. The aircraft derives frequency and approach from it.'],
  ['gbas', 'GBAS that is based on GPS is sometimes also called …', ['LAAS', 'WAAS', 'EGNOS', 'RAIM'], 'LAAS: local area augmentation system. WAAS and EGNOS are SBAS.'],
  ['integ', 'What does the vertical protection level (VPL) describe?', ['A limit that the vertical error exceeds only with extremely small probability', 'The actual vertical error', 'The decision height', 'The height of the ionosphere'], 'The true error is unknown in flight. The receiver calculates a safe limit for it.'],
  ['integ', 'When must GLS guidance be withdrawn?', ['When the protection level exceeds the alert limit', 'When the alert limit exceeds the protection level', 'When more than eight satellites are in view', 'When the aircraft descends below 1,000 ft'], 'Then the position is no longer proven to be good enough.'],
  ['integ', 'What makes the protection level grow?', ['Fewer satellites or poor geometry', 'More satellites', 'A lower ground speed', 'A longer runway'], 'Accuracy and integrity depend on number and distribution of the satellites.'],
  ['integ', 'A jammer blocks GPS reception around an airport with GBAS. What is lost?', ['GLS guidance to all runway ends', 'Only the approach to one runway', 'Only the vertical guidance', 'The ILS localizer'], 'All approaches depend on the same satellites and the same station.'],
  ['integ', 'One satellite suddenly sends a wrong range. What does the GBAS station do?', ['It detects it and sends no usable correction for it', 'It switches the satellite off', 'It moves the threshold', 'It informs only ATC'], 'Aircraft then leave this satellite out.'],
  ['mls', 'How does an MLS receiver find its angle?', ['From the time between the TO and FRO passages of the beam', 'From the difference in depth of modulation', 'From the phase of two 30 Hz signals', 'From the Doppler shift of the carrier'], 'MLS uses a time-referenced scanning beam.'],
  ['mls', 'In which frequency band does MLS transmit its angles?', ['SHF, about 5,031 to 5,091 MHz', 'VHF, 108 to 112 MHz', 'UHF, 329 to 335 MHz', 'LF, 190 to 1,750 kHz'], '200 channels, 300 kHz apart.'],
  ['mls', 'How many channels does MLS have?', ['200', '40', '20', '126'], 'The ILS has only 40.'],
  ['mls', 'What does MLS need so that curved and segmented approaches can be flown?', ['DME/P', 'Marker beacons', 'A localizer', 'A second elevation antenna'], 'Only with a precise distance does the aircraft know its position in space.'],
  ['mls', 'An aircraft has no DME/P. What can it do with MLS?', ['Fly a straight approach like an ILS', 'Fly curved approaches', 'Nothing', 'Fly only the missed approach'], 'Angles alone give an ILS lookalike straight-in approach.'],
  ['mls', 'What is the back azimuth used for?', ['Guidance for the missed approach and departure', 'Distance to the threshold', 'The glide path', 'Taxi guidance'], 'It transmits in the other direction from a second antenna.'],
  ['mls', 'Why can MLS be installed where an ILS has siting problems?', ['Its narrow beams hardly touch buildings and terrain and need no flat ground as a mirror', 'It uses a lower frequency', 'It has no antennas on the ground', 'It works only by night'], 'An ILS glide path needs flat ground in front of the mast.'],
  ['mls', 'Who can choose the glide path angle on an MLS approach?', ['The crew, within the coverage of the elevation beam', 'Only the ground station', 'Nobody, it is always 3°', 'Only ATC'], 'The elevation beam sweeps through all angles. The aircraft compares its own angle with the selected one.'],
  ['cov', 'MLS azimuth coverage in the approach direction is …', ['±40° out to 20 NM', '±10° out to 25 NM', '±35° out to 17 NM', '±8° out to 10 NM'], '±10°/25 NM and ±35°/17 NM belong to the localizer.'],
  ['cov', 'What is the minimum GBAS coverage close to the approach direction (±10°)?', ['20 NM', '10 NM', '40 NM', '60 NM'], 'Between 10° and 35° it is 15 NM.'],
  ['cov', 'What is the minimum GBAS coverage between 10° and 35° beside the final approach path?', ['15 NM', '25 NM', '5 NM', '40 NM'], '35° out to 15 NM, 10° out to 20 NM.'],
  ['cov', 'Up to which elevation angle does MLS cover the approach?', ['15°', '5.25°', '3°', '45°'], 'From 0.9° to 15°, up to 20,000 ft.'],
  ['cov', 'What happens outside the GBAS approach coverage?', ['The final approach data are not used', 'The accuracy doubles', 'The aircraft uses the ILS automatically', 'The glide path becomes steeper'], 'Guidance is given only inside the service volume.'],
  ['cmp', 'Which system needs its own antennas for each runway end?', ['ILS and MLS', 'Only GBAS', 'None of them', 'SBAS'], 'One GBAS station serves the whole airport.'],
  ['cmp', 'Why can GLS or MLS allow more landings in fog than ILS?', ['There are no large ILS critical and sensitive areas to keep free', 'The aircraft fly faster', 'The runway is longer', 'The decision height is higher'], 'Landing aircraft leave the ILS sensitive area only late, so spacing must grow.'],
  ['cmp', 'What does the crew see on the display during a GLS approach?', ['Deviations like on an ILS', 'A map only', 'The distance to each satellite', 'Raw pseudo-ranges'], 'This is called ILS lookalike.'],
  ['cmp', 'Which receiver can use ILS, MLS and GLS?', ['The multi-mode receiver (MMR)', 'The ADF receiver', 'The radio altimeter', 'The transponder'], 'One box, the same output to displays and autopilot.'],
];
const QTYPES = ['gbas', 'integ', 'mls', 'cov', 'cmp', 'num'];
function shuffleQ(R, type, q, a, why) { const o = a.map((x, i) => [x, i]); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { type, q, a: o.map(x => x[0]), c: o.findIndex(x => x[1] === 0), why }; }
function numQ(R) {
  const k = Math.floor(R() * 5);
  if (k === 0) { const a = 1 + Math.floor(R() * 9), t = 6800 + 100 * a; return ['num', `MLS azimuth: the time between TO and FRO is 6,800 µs on the centre line and changes by 100 µs per degree. You measure ${fm(t)} µs. How far off the centre line are you?`, [`${a}°`, `${a * 2}°`, `${a / 10}°`, `${a + 20}°`], `(${fm(t)} − 6,800) / 100 = ${a}°. A longer time means right of the centre line on the approach.`]; }
  if (k === 1) { const g = [2.5, 3, 3.5, 4, 4.5][Math.floor(R() * 5)], t = 3350 - 100 * g; return ['num', `MLS elevation: 3,350 µs means 0°, each degree shortens the time by 100 µs. The receiver measures ${fm(t)} µs. What is the elevation angle?`, [`${g}°`, `${g * 2}°`, `${g + 6}°`, `${(g / 5).toFixed(1)}°`], `(3,350 − ${fm(t)}) / 100 = ${g}°.`]; }
  if (k === 2) { const g = [3, 3.2, 3.5][Math.floor(R() * 3)], nm = 3 + Math.floor(R() * 5), h = Math.round((nm * 6076.12 * Math.tan(g * D2R) + 50) / 10) * 10, z = f => fm(Math.round(h * f / 10) * 10); return ['num', `A GLS approach has a glide path of ${g}° and a threshold crossing height of 50 ft. How high above the threshold should you be ${nm} NM before it?`, [`about ${fm(h)} ft`, `about ${z(1.5)} ft`, `about ${z(0.6)} ft`, `about ${z(2.1)} ft`], `${nm} × 6,076 ft × tan ${g}° + 50 ft ≈ ${fm(h)} ft.`]; }
  if (k === 3) { const c = 520 + Math.floor(R() * 16) * 10, f = mlsFreq(c); return ['num', `MLS channel 500 is 5,031.0 MHz and the channels are 300 kHz apart. Which frequency has channel ${c}?`, [`${fm(f)}${Number.isInteger(+f.toFixed(1)) ? '.0' : ''} MHz`.replace('.0.0', '.0'), `${fm(+(f + 9).toFixed(1))} MHz`, `${fm(+(f - 3).toFixed(1))} MHz`, `${fm(5031 + (c - 500))} MHz`], `5,031.0 + ${c - 500} × 0.3 = ${f.toFixed(1)} MHz.`]; }
  const kt = 120 + Math.floor(R() * 4) * 10, g = [3, 3.5, 4][Math.floor(R() * 3)], v = Math.round(kt * 101.27 * Math.tan(g * D2R) / 10) * 10; return ['num', `Ground speed ${kt} kt, glide path ${g}°. Which rate of descent do you need?`, [`about ${v} ft/min`, `about ${Math.round(v * 0.6 / 10) * 10} ft/min`, `about ${Math.round(v * 1.5 / 10) * 10} ft/min`, `about ${v * 2} ft/min`], `${kt} kt × 101.3 × tan ${g}° ≈ ${v} ft/min.`];
}
function makeQuestion(R, type, last) {
  for (let i = 0; i < 40; i++) { const ty = type || QTYPES[Math.floor(R() * QTYPES.length)], L = QBANK.filter(q => q[0] === ty), q = ty === 'num' ? numQ(R) : L[Math.floor(R() * L.length)]; if (q[1] !== last || i > 30) return shuffleQ(R, ...q); }
}
if (typeof module !== 'undefined' && module.exports) module.exports = { NMK, FTK, D2R, THR_FT, GPA, THR27, THR09, MAZ, MEL, MBZ, GREF, GCEN, SATS, satErr, gps, solve, mag, usedSats, vAL, lAL, APPS, VDBF, chan, unchan, dev, along, pathFt, ltpX, inGbas, DMAX, rxGls, SC, SV, tGap, thOf, tTo, tFro, beamAt, scanAt, seqLen, mlsAz, mlsEl, mlsTh, inMls, inBack, rxMls, mlsFreq, obPos, fly, at, DT, QBANK, QTYPES, makeQuestion, rng, w180, SHAPES };
