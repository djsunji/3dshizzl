// Rechenkern: Alarmstufen und Zeitleisten, Koppelort mit Abdrift, Suchmuster, Entdeckungswahrscheinlichkeit, Satelliten,
// Bodenzeichen und Übungsfragen. Ohne three.js, auch mit node prüfbar (node suche-rettung/src/pruefen.js).
// Im Suchgebiet: 1 Einheit = 1 km, x nach Osten, z nach Süden. Richtungen rechtweisend in Grad.
const NMK = 1.852, FTK = 0.0003048, RAD = Math.PI / 180;
const w360 = a => ((a % 360) + 360) % 360, w180 = a => { const b = w360(a); return b > 180 ? b - 360 : b; };
const r3 = a => String(Math.round(w360(a)) % 360).padStart(3, '0').replace('000', '360');
const dirT = a => ({ x: Math.sin(a * RAD), z: -Math.cos(a * RAD) });
const brgT = (a, b) => w360(Math.atan2(b.x - a.x, -(b.z - a.z)) / RAD);

/* ---------- Der Flug: Norvik nach Skarholm (erfunden) ---------- */
const ROUTE = { A: { x: -44, z: 2.8 }, B: { x: 40, z: 0.6 }, tas: 110 };
ROUTE.km = Math.hypot(ROUTE.B.x - ROUTE.A.x, ROUTE.B.z - ROUTE.A.z); ROUTE.trk = brgT(ROUTE.A, ROUTE.B);
ROUTE.min = ROUTE.km / NMK / ROUTE.tas * 60;                     // Flugzeit in Minuten (24.7, also ETA 10:25)
const T_LAST = 10, T_ETA = 25;                                    // Minuten nach 10:00: letzter Funkkontakt, ETA
const hhmm = m => { const t = 600 + Math.round(m); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };

/* ---------- Alarmstufen (ICAO Annex 11, 5.2; EU ATS.TR.405) ---------- */
const PHASES = {
  none: { n: 'Normal', w: 'No emergency phase', k: 'green', c: '#16a34a' },
  inc: { n: 'INCERFA', w: 'Uncertainty phase', k: 'blue', c: '#1d6fe0' },
  ale: { n: 'ALERFA', w: 'Alert phase', k: 'amber', c: '#f2a516' },
  det: { n: 'DETRESFA', w: 'Distress phase', k: 'red', c: '#e0364b' },
};
// Lagen: ev = [Minute, Stufe, was geschieht]; lost = Minute, ab der das Flugzeug nicht mehr fliegt (null = landet)
const CASES = {
  overdue: { n: 'Overdue', s: 'No news, no landing', lost: T_LAST, ev: [[0, 'none', 'Take-off from Norvik'], [T_LAST, 'none', 'Last radio contact'], [T_ETA, 'none', 'ETA Skarholm, no landing'], [T_ETA + 30, 'inc', '30 minutes after ETA'], [75, 'ale', 'Calls and inquiries without result'], [100, 'det', 'Wider inquiries also without result']] },
  landing: { n: 'Cleared to land', s: 'Does not land', lost: 24, ev: [[0, 'none', 'Take-off from Norvik'], [23, 'none', 'Cleared to land'], [T_ETA, 'none', 'Estimated time of landing'], [T_ETA + 5, 'ale', '5 minutes after estimated landing, no contact'], [50, 'det', 'Inquiries without result']] },
  mayday: { n: 'MAYDAY', s: 'Forced landing', lost: T_LAST, ev: [[0, 'none', 'Take-off from Norvik'], [T_LAST, 'det', 'MAYDAY: engine failure, ditching']] },
  rough: { n: 'Rough engine', s: 'Forced landing not likely', lost: null, ev: [[0, 'none', 'Take-off from Norvik'], [T_LAST, 'ale', 'PAN PAN: rough-running engine'], [T_ETA, 'none', 'Safe landing: phase cancelled']] },
  hijack: { n: 'Squawk 7500', s: 'Unlawful interference', lost: null, ev: [[0, 'none', 'Take-off from Norvik'], [T_LAST, 'ale', 'Transponder code 7500'], [T_ETA, 'ale', 'On the ground, interference continues']] },
  fuel: { n: 'Fuel exhausted', s: 'Endurance until 11:10', lost: T_LAST, ev: [[0, 'none', 'Take-off from Norvik'], [T_LAST, 'none', 'Last radio contact'], [T_ETA, 'none', 'ETA Skarholm, no landing'], [T_ETA + 30, 'inc', '30 minutes after ETA'], [70, 'det', 'Fuel on board considered exhausted']] },
};
const T_MAX = 120;
function eventAt(id, t) { let e = CASES[id].ev[0]; for (const x of CASES[id].ev) if (t >= x[0]) e = x; return e; }
const phaseAt = (id, t) => eventAt(id, t)[1];
function planePos(id, t) { const c = CASES[id], u = Math.min(c.lost === null ? 1e9 : c.lost, t) / T_ETA, k = Math.min(1, Math.max(0, u)); return { x: ROUTE.A.x + (ROUTE.B.x - ROUTE.A.x) * k, z: ROUTE.A.z + (ROUTE.B.z - ROUTE.A.z) * k, k }; }

/* ---------- Koppelort des Schlauchboots: Strömung und Windabdrift ---------- */
const DRIFT = { cur: { to: 70, kt: 1 }, wind: { from: 270, kt: 20 }, leeway: 0.04 };
function driftVec() { const c = dirT(DRIFT.cur.to), w = dirT(DRIFT.wind.from + 180), l = DRIFT.wind.kt * DRIFT.leeway; return { x: c.x * DRIFT.cur.kt + w.x * l, z: c.z * DRIFT.cur.kt + w.z * l }; }   // Knoten
const DV = driftVec(), DRIFT_KT = Math.hypot(DV.x, DV.z), DRIFT_TO = brgT({ x: 0, z: 0 }, DV);
// Das Suchmodell beginnt 3 h nach der Notwasserung: dann liegt der Koppelort (Datum) im Ursprung
const T_DATUM = 3, LKP = { x: -DV.x * T_DATUM * NMK, z: -DV.z * T_DATUM * NMK };
const datumAt = h => ({ x: LKP.x + DV.x * h * NMK, z: LKP.z + DV.z * h * NMK });
// wahrscheinlicher Fehler: letzter Standort 2 NM, Navigation des Suchflugzeugs 0.5 NM, Abdrift 30 % des Wegs; Suchradius 1.1 × E
const errAt = h => Math.sqrt(2 * 2 + 0.5 * 0.5 + (0.3 * DRIFT_KT * h) ** 2), radiusAt = h => 1.1 * errAt(h);

/* ---------- Suchmuster ---------- */
const PATTERNS = {
  expand: { n: 'Expanding square', s: 'Datum known well, small area' },
  sector: { n: 'Sector search', s: 'Datum known exactly' },
  parallel: { n: 'Parallel track', s: 'Large area, even coverage' },
  creep: { n: 'Creeping line', s: 'One end is more likely' },
  track: { n: 'Track line', s: 'Along the planned route' },
  contour: { n: 'Contour search', s: 'Around a mountain, top down' },
  home: { n: 'Homing', s: 'To the ELT on 121.5' },
};
const BOX = { w: 24, h: 12 };                                     // Suchrechteck in NM, Mitte = Datum
const SRCH_KT = 150;
// Ecken der Bahn (km), S = Spurabstand (NM)
function patternPts(type, S, o) {
  o = o || {}; const s = S * NMK, P = [];
  if (type === 'expand') {                                        // erster Schlag gegen den Wind, 90° rechts, 1S 1S 2S 2S 3S 3S …
    let a = o.brg === undefined ? DRIFT.wind.from : o.brg, x = 0, z = 0; P.push({ x, z });
    const n = o.legs || Math.max(5, Math.min(15, 2 * Math.round(6 / S) + 1));
    for (let i = 0; i < n; i++) { const L = (Math.floor(i / 2) + 1) * s, d = dirT(a); x += d.x * L; z += d.z * L; P.push({ x, z }); a += 90; }
  } else if (type === 'sector') {                                 // Radius R, neun gleich lange Schläge, 120° rechts; erster Schlag mit der Abdrift
    const R = (o.R || 5) * NMK; let a = o.brg === undefined ? DRIFT_TO : o.brg, x = 0, z = 0; P.push({ x, z });
    for (let i = 0; i < 9; i++) { if (i % 3) a += 120; const d = dirT(a); x += d.x * R; z += d.z * R; P.push({ x, z }); }
  } else if (type === 'parallel' || type === 'creep') {           // Beginn ½ S innerhalb der Ecke
    const W = BOX.w * NMK, H = BOX.h * NMK, par = type === 'parallel', long = par ? W : H, wide = par ? H : W, n = Math.max(1, Math.round(wide / s)), e = wide / n;
    for (let i = 0; i < n; i++) {
      const v = -wide / 2 + e / 2 + i * e, u = long / 2 - e / 2, q = i % 2 ? [u, -u] : [-u, u];
      for (const k of q) P.push(par ? { x: k, z: v } : { x: v, z: k });
    }
  } else if (type === 'track') {                                  // Hin und zurück, je ½ S neben der geplanten Strecke
    const d = dirT(ROUTE.trk), n = dirT(ROUTE.trk + 90), a = { x: LKP.x - d.x * 6, z: LKP.z - d.z * 6 }, b = { x: ROUTE.B.x - d.x * 3, z: ROUTE.B.z - d.z * 3 };
    for (const [p, k] of [[a, 0.5], [b, 0.5], [b, -0.5], [a, -0.5]]) P.push({ x: p.x + n.x * s * k, z: p.z + n.z * s * k });
  } else if (type === 'home') {
    P.push({ x: -24, z: 19 }, { x: -14, z: 11 }, { x: 2, z: 9 }, { x: o.x || 0, z: o.z || 0 });
  }
  return P;
}
const ptsLen = P => P.slice(1).reduce((a, p, i) => a + Math.hypot(p.x - P[i].x, p.z - P[i].z, (p.y || 0) - (P[i].y || 0)), 0);
const legLens = P => P.slice(1).map((p, i) => Math.hypot(p.x - P[i].x, p.z - P[i].z) / NMK);
// Bahn mit runden Kurven (Radius km), abgetastet alle ~0.15 km: X, Z, (Y), Weg D, Kurs H, Querlage B
const lerpY = (a, b, c, u) => (1 - u) * (1 - u) * a + 2 * u * (1 - u) * b + u * u * c;   // Höhe in der Kurve
function makeTrack(P, rad) {
  const Q = [P[0]];
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i - 1], b = P[i], c = P[i + 1], la = Math.hypot(b.x - a.x, b.z - a.z), lc = Math.hypot(c.x - b.x, c.z - b.z);
    const u = { x: (a.x - b.x) / la, z: (a.z - b.z) / la }, v = { x: (c.x - b.x) / lc, z: (c.z - b.z) / lc }, co = Math.max(-1, Math.min(1, u.x * v.x + u.z * v.z)), ph = Math.acos(co);
    if (ph > 3.13) { Q.push(b); continue; }
    const t = Math.min(rad / Math.tan(ph / 2), la * 0.48, lc * 0.48), n = 10;
    const p0 = { x: b.x + u.x * t, z: b.z + u.z * t }, p2 = { x: b.x + v.x * t, z: b.z + v.z * t };
    const R = t * Math.tan(ph / 2), bl = Math.hypot(u.x + v.x, u.z + v.z) || 1, m = R / Math.sin(ph / 2), cx = b.x + (u.x + v.x) / bl * m, cz = b.z + (u.z + v.z) / bl * m;
    let a0 = Math.atan2(p0.z - cz, p0.x - cx), a1 = Math.atan2(p2.z - cz, p2.x - cx), da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    const by = b.y || 0, y0 = by + ((a.y || 0) - by) * t / la, y2 = by + ((c.y || 0) - by) * t / lc;
    for (let k = 0; k <= n; k++) Q.push({ x: cx + Math.cos(a0 + da * k / n) * R, z: cz + Math.sin(a0 + da * k / n) * R, y: lerpY(y0, by, y2, k / n) });
  }
  Q.push(P[P.length - 1]);
  const T1 = { X: [], Z: [], Y: [], D: [], H: [], B: [], len: 0 };
  let d = 0;
  for (let i = 0; i < Q.length - 1; i++) {
    const a = Q[i], b = Q[i + 1], L = Math.hypot(b.x - a.x, b.z - a.z); if (L < 1e-6) continue; const n = Math.max(1, Math.ceil(L / 0.15));
    for (let k = 0; k < n; k++) { T1.X.push(a.x + (b.x - a.x) * k / n); T1.Z.push(a.z + (b.z - a.z) * k / n); T1.Y.push((a.y || 0) + ((b.y || 0) - (a.y || 0)) * k / n); T1.D.push(d + L * k / n); }
    d += L;
  }
  const e = Q[Q.length - 1]; T1.X.push(e.x); T1.Z.push(e.z); T1.Y.push(e.y || 0); T1.D.push(d); T1.len = d;
  const n = T1.X.length;
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); T1.H.push(brgT({ x: T1.X[a], z: T1.Z[a] }, { x: T1.X[b], z: T1.Z[b] })); }
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - 3), b = Math.min(n - 1, i + 3), ds = T1.D[b] - T1.D[a]; const w = ds ? w180(T1.H[b] - T1.H[a]) * RAD / ds : 0; T1.B.push(Math.max(-28, Math.min(28, w * 26))); }   // rad/km → Grad
  return T1;
}
function trackAt(t, d) {
  const D = t.D; let a = 0, b = D.length - 1; d = Math.max(0, Math.min(t.len, d));
  while (b - a > 1) { const m = (a + b) >> 1; if (D[m] <= d) a = m; else b = m; }
  const u = D[b] > D[a] ? (d - D[a]) / (D[b] - D[a]) : 0, l = (p, q) => p + (q - p) * u;
  return { x: l(t.X[a], t.X[b]), z: l(t.Z[a], t.Z[b]), y: l(t.Y[a], t.Y[b]), hdg: w360(t.H[a] + w180(t.H[b] - t.H[a]) * u), bank: l(t.B[a], t.B[b]), i: a };
}
// Abdeckung: für jede Zelle des Suchrechtecks der Weg, bei dem sie zum ersten Mal in der Suchbreite liegt (sortiert)
function coverTable(t, W, box) {
  const nx = 60, nz = 36, half = W * NMK / 2, out = [], hx = box.w * NMK / 2, hz = box.h * NMK / 2;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = -hx + (i + 0.5) / nx * 2 * hx, z = -hz + (j + 0.5) / nz * 2 * hz; let f = Infinity;
    for (let k = 0; k < t.X.length; k += 2) { const dx = t.X[k] - x, dz = t.Z[k] - z; if (dx * dx + dz * dz <= half * half) { f = t.D[k]; break; } }
    out.push(f);
  }
  return out.sort((a, b) => a - b);
}
function coverAt(tab, d) { let a = 0, b = tab.length; while (a < b) { const m = (a + b) >> 1; if (tab[m] <= d) a = m + 1; else b = m; } return a / tab.length; }
// Weg, bei dem das Ziel zum ersten Mal in der Suchbreite liegt (es treibt mit der Abdrift weiter), sonst Infinity
function sightAt(t, W, tgt, kt) {
  const half = W * NMK / 2;
  for (let k = 0; k < t.X.length; k++) { const h = t.D[k] / NMK / (kt || SRCH_KT), x = tgt.x + DV.x * h * NMK, z = tgt.z + DV.z * h * NMK; if (Math.hypot(t.X[k] - x, t.Z[k] - z) <= half) return t.D[k]; }
  return Infinity;
}

/* ---------- Deckungsfaktor und Entdeckungswahrscheinlichkeit (IAMSAR: C = W / S) ---------- */
function erf(x) { const s = x < 0 ? -1 : 1; x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); }
const podIdeal = C => erf(Math.sqrt(Math.PI) / 2 * C), podNormal = C => 1 - Math.exp(-C);
const podTwice = (p, n) => 1 - Math.pow(1 - p, n);
const searchHours = (area, S, kt) => area / (kt * S);              // Fläche (NM²) / (Geschwindigkeit × Spurabstand)

/* ---------- Satelliten von Cospas-Sarsat ---------- */
const REK = 6371;
const llDir = (lat, lon) => { const a = lat * RAD, o = lon * RAD; return { x: Math.cos(a) * Math.cos(o), y: Math.sin(a), z: -Math.cos(a) * Math.sin(o) }; };
const BEACON = { lat: 64, lon: 5 }, LUT = { lat: 27.8, lon: -15.6 }, MCC = { lat: 43.6, lon: 1.4 }, RCC = { lat: 62.5, lon: 11 };
// Kreisbahn: Höhe (km), Neigung, Knoten, Lage in der Bahn (Grad), Umlaufzeit aus Kepler
const periodMin = h => 2 * Math.PI * Math.sqrt(Math.pow(REK + h, 3) / 398600.4) / 60;
function orbitPos(h, inc, raan, u) { const i = inc * RAD, O = raan * RAD, a = u * RAD, r = REK + h, x = Math.cos(a), y = Math.sin(a) * Math.sin(i), z = Math.sin(a) * Math.cos(i); return { x: r * (x * Math.cos(O) - z * Math.sin(O)), y: r * y, z: -r * (x * Math.sin(O) + z * Math.cos(O)) }; }
const SATS = [];
for (let i = 0; i < 3; i++) SATS.push({ sys: 'leo', h: 850, inc: 98.7, raan: [78, 20, 140][i], u0: [40, 200, 300][i] });
for (const l of [-137, -75, -45, 0, 9.5, 41.5, 76, 82, 93.5, 128, 166]) SATS.push({ sys: 'geo', h: 35786, lon: l });
for (let p = 0; p < 3; p++) for (let i = 0; i < 8; i++) SATS.push({ sys: 'meo', gal: 1, h: 23222, inc: 56, raan: p * 120 + 10, u0: i * 45 + p * 15 });
for (let p = 0; p < 6; p++) for (let i = 0; i < 4; i++) SATS.push({ sys: 'meo', h: 20180, inc: 55, raan: p * 60 + 30, u0: i * 90 + p * 25 });
// Ort (km, erdfest vereinfacht: die Erddrehung ist weggelassen) nach min Minuten
function satPos(s, min) { if (s.sys === 'geo') { const d = llDir(0, s.lon), r = REK + s.h; return { x: d.x * r, y: 0, z: d.z * r }; } return orbitPos(s.h, s.inc, s.raan, s.u0 + 360 * min / periodMin(s.h)); }
function elev(ll, p) { const d = llDir(ll.lat, ll.lon), v = { x: p.x - d.x * REK, y: p.y - d.y * REK, z: p.z - d.z * REK }, L = Math.hypot(v.x, v.y, v.z); return Math.asin((v.x * d.x + v.y * d.y + v.z * d.z) / L) / RAD; }
const footprintDeg = h => Math.acos(REK / (REK + h)) / RAD;       // Radius des sichtbaren Kreises am Boden
const SYS = {
  leo: { n: 'LEOSAR', alt: '850 km', det: 'at the next pass', pos: 'Doppler shift', acc: 'about 5 km' },
  geo: { n: 'GEOSAR', alt: '35,800 km', det: 'within minutes', pos: 'from GNSS only', acc: 'none by itself' },
  meo: { n: 'MEOSAR', alt: '19,000–24,000 km', det: 'within minutes', pos: 'time and frequency of arrival', acc: 'about 5 km' },
};
const losNm = ft => 1.23 * Math.sqrt(ft);                         // Reichweite VHF (NM), Sender am Boden

/* ---------- Bodenzeichen (ICAO Annex 12, Anhang): Striche im Einheitsfeld (Höhe 1, y nach oben) ---------- */
const arrowS = (x0, y0, x1, y1) => { const a = Math.atan2(y1 - y0, x1 - x0), h = 0.34, k = 2.55; return [[x0, y0, x1, y1], [x1, y1, x1 + Math.cos(a + k) * h, y1 + Math.sin(a + k) * h], [x1, y1, x1 + Math.cos(a - k) * h, y1 + Math.sin(a - k) * h]]; };
const elS = x => [[x, 0.5, x, -0.5], [x, -0.44, x + 0.5, -0.44]], plusS = x => [[x, 0.42, x, -0.42], [x - 0.42, 0, x + 0.42, 0]], exS = x => [[x - 0.36, 0.5, x + 0.36, -0.5], [x - 0.36, -0.5, x + 0.36, 0.5]], enS = x => [[x - 0.32, -0.5, x - 0.32, 0.5], [x - 0.32, 0.46, x + 0.32, -0.46], [x + 0.32, -0.5, x + 0.32, 0.5]];
const SIGNALS = {
  V: { g: 'sur', t: 'V', m: 'Require assistance', st: [[-0.36, 0.5, 0, -0.5], [0, -0.5, 0.36, 0.5]] },
  X: { g: 'sur', t: 'X', m: 'Require medical assistance', st: exS(0) },
  N: { g: 'sur', t: 'N', m: 'No, or negative', st: enS(0) },
  Y: { g: 'sur', t: 'Y', m: 'Yes, or affirmative', st: [[-0.36, 0.5, 0, 0], [0.36, 0.5, 0, 0], [0, 0, 0, -0.5]] },
  go: { g: 'sur', t: '→', m: 'Proceeding in this direction', st: arrowS(-0.7, 0, 0.7, 0) },
  LLL: { g: 'res', t: 'LLL', m: 'Operation completed', st: [...elS(-1.1), ...elS(-0.25), ...elS(0.6)] },
  LL: { g: 'res', t: 'LL', m: 'We have found all personnel', st: [...elS(-0.7), ...elS(0.2)] },
  PP: { g: 'res', t: '+ +', m: 'We have found only some personnel', st: [...plusS(-0.6), ...plusS(0.6)] },
  XX: { g: 'res', t: 'XX', m: 'We are not able to continue. Returning to base', st: [...exS(-0.5), ...exS(0.5)] },
  split: { g: 'res', t: '↖↗', m: 'Divided into two groups, each proceeding in the direction shown', st: [...arrowS(0, -0.5, -0.75, 0.45), ...arrowS(0, -0.5, 0.75, 0.45)] },
  info: { g: 'res', t: '→ →', m: 'Information received that the aircraft is in this direction', st: [...arrowS(-1.35, 0, -0.15, 0), ...arrowS(0.15, 0, 1.35, 0)] },
  NN: { g: 'res', t: 'NN', m: 'Nothing found. Will continue to search', st: [...enS(-0.5), ...enS(0.5)] },
};

/* ---------- Übungsfragen ---------- */
function rng(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const QTYPES = ['phase', 'signal', 'search', 'beacon'];
const QB = {
  phase: [
    ['No communication from an aircraft within 30 minutes after a report was due. Which phase?', 'INCERFA', ['ALERFA', 'DETRESFA', 'No phase yet'], 'Uncertainty phase: 30 minutes after a communication should have been received.'],
    ['An aircraft has not arrived 30 minutes after its ETA. There is doubt about its safety. Which phase?', 'INCERFA', ['ALERFA', 'DETRESFA', 'MAYDAY'], '30 minutes after the ETA last notified or estimated, whichever is later: uncertainty phase.'],
    ['An aircraft is cleared to land, does not land within 5 minutes of the estimated time and does not answer. Which phase?', 'ALERFA', ['INCERFA', 'DETRESFA', 'No phase yet'], 'The 5-minute rule belongs to the alert phase.'],
    ['An aircraft is known to be subject to unlawful interference. Which phase?', 'ALERFA', ['INCERFA', 'DETRESFA', 'SECFA'], 'Unlawful interference (transponder 7500) leads to the alert phase.'],
    ['The fuel on board is considered to be exhausted and there is no contact. Which phase?', 'DETRESFA', ['INCERFA', 'ALERFA', 'FUELFA'], 'Fuel exhausted, or insufficient to reach safety: distress phase.'],
    ['The operating efficiency is impaired, but a forced landing is not likely. Which phase?', 'ALERFA', ['DETRESFA', 'INCERFA', 'No phase'], 'Forced landing not likely: alert phase. Forced landing likely: distress phase.'],
    ['The operating efficiency is impaired so much that a forced landing is likely. Which phase?', 'DETRESFA', ['ALERFA', 'INCERFA', 'No phase'], 'Forced landing likely: distress phase.'],
    ['Which unit normally tells the rescue coordination centre that an aircraft is in trouble?', 'The air traffic services unit (ACC or FIC)', ['The operator', 'The nearest police station', 'The aircraft manufacturer'], 'The alerting service is part of ATS. The ACC or FIC collects the information and passes it to the RCC.'],
    ['What do the letters RCC stand for?', 'Rescue coordination centre', ['Regional control centre', 'Radio communication channel', 'Rescue call code'], 'The RCC organises search and rescue in its search and rescue region (SRR).'],
  ],
  search: [
    ['The first leg of an expanding square search is 2 NM long. How long is the fifth leg?', '6 NM', ['10 NM', '4 NM', '5 NM'], 'Legs: 1S, 1S, 2S, 2S, 3S. With S = 2 NM the fifth leg is 3 × 2 = 6 NM.'],
    ['The first leg of an expanding square is normally flown …', 'into the wind', ['downwind', 'to the north', 'towards the coast'], 'The first leg is usually directly into the wind, which keeps navigation errors small.'],
    ['By how much does the aircraft turn at each corner of a sector search with equal legs?', '120°', ['90°', '60°', '180°'], 'Equal legs form equilateral triangles: 120° turns, normally to the right.'],
    ['Which pattern suits a position that is known accurately and a small area?', 'Sector search', ['Parallel track', 'Creeping line', 'Track line'], 'The sector search crosses the datum again and again. It needs an accurate position.'],
    ['An aircraft has disappeared on its route without a trace. Which search comes first?', 'Track line search', ['Sector search', 'Expanding square', 'Contour search'], 'The first assumption: the aircraft is on or near its planned route.'],
    ['How is a contour search flown around a mountain?', 'From the top down', ['From the bottom up', 'Only on the lee side', 'Straight across the summit'], 'Always from the highest level down, never up: the aircraft must not be forced to climb towards terrain.'],
    ['In a creeping line search the legs are parallel to …', 'the short sides of the area', ['the long sides of the area', 'the wind', 'the coast'], 'Creeping line: legs along the short side. Parallel track: legs along the long side.'],
    ['What is the datum of a search?', 'The most probable position, corrected for drift', ['The time of the last report', 'The height of the search', 'The base of the rescue unit'], 'The datum is the last known position moved by drift until the time of the search.'],
  ],
  beacon: [
    ['On which frequency do satellites receive an ELT?', '406 MHz', ['121.5 MHz', '243 MHz', '2182 kHz'], 'Since 1 February 2009 the satellites listen on 406 MHz only.'],
    ['What is the 121.5 MHz signal of a modern ELT used for?', 'Homing by the search aircraft', ['Detection by satellites', 'Voice contact with the RCC', 'Identification of the aircraft'], '406 MHz alerts and identifies; 121.5 MHz leads the search aircraft over the last miles.'],
    ['Which satellites cannot find the position of a beacon that sends no GNSS position?', 'Geostationary satellites', ['Low-orbit satellites', 'Medium-orbit satellites', 'All of them'], 'Seen from the Earth, geostationary satellites do not move: no usable Doppler shift.'],
    ['How do low-orbit satellites find the beacon?', 'By the Doppler shift', ['By radar', 'By photographs', 'By triangulation from the ground'], 'The received frequency falls as the satellite passes: this gives two possible positions.'],
    ['How often does a 406 MHz beacon send its digital message?', 'About every 50 seconds', ['Continuously', 'Every 5 minutes', 'Once'], 'A burst of about half a second roughly every 50 seconds.'],
    ['What does the return link service tell the person in distress?', 'That the alert has been received', ['How long the battery lasts', 'The weather at the site', 'The name of the pilot'], 'Galileo sends an acknowledgement to the beacon: alert received and located.'],
    ['Which ELT is switched on in flight when the aircraft is in distress?', 'ELT(DT)', ['ELT(S)', 'ELT(AP)', 'ELT(AF)'], 'DT = distress tracking: it transmits before the accident.'],
    ['You hear an ELT on 121.5 MHz in flight. What do you do first?', 'Note where you first hear it and tell ATS', ['Switch the radio off', 'Turn the squelch down', 'Send the code 7600'], 'Report position and time of first reception, leave the squelch alone and keep listening until the signal stops.'],
  ],
};
function shuffle(a, R) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function makeQuestion(R, type) {
  type = type || QTYPES[Math.floor(R() * QTYPES.length)];
  let q, right, wrong, why, sc = {};
  const pick = a => a[Math.floor(R() * a.length)];
  if (type === 'signal') {
    const ids = Object.keys(SIGNALS), id = pick(ids), s = SIGNALS[id]; sc.sig = id;
    if (R() < 0.7) { q = 'What does this ground signal mean?'; right = s.m; wrong = shuffle(ids.filter(k => k !== id), R).slice(0, 3).map(k => SIGNALS[k].m); why = `<b>${s.t}</b> = ${s.m}. It is a signal of the ${s.g === 'sur' ? 'survivors' : 'rescue units on the ground'}.`; }
    else { q = 'Who lays out this ground signal, and what does it mean?'; const o = shuffle(ids.filter(k => k !== id), R).slice(0, 2), w = g => (g === 'sur' ? 'Survivors: ' : 'Rescue unit: '), f = k => w(SIGNALS[k].g) + SIGNALS[k].m; right = f(id); wrong = [w(s.g === 'sur' ? 'res' : 'sur') + s.m, f(o[0]), f(o[1])]; why = `<b>${s.t}</b> = ${s.m}. V, X, N, Y and one arrow belong to the survivors, the others to the rescue units.`; }
  } else if (type === 'search' && R() < 0.5) {
    if (R() < 0.5) { const W = pick([1, 2, 3, 4]), S = pick([1, 2, 4]), C = W / S, f = x => String(+x.toFixed(2)); q = `Sweep width ${W} NM, track spacing ${S} NM. What is the coverage factor?`; right = f(C); wrong = shuffle([S / W, W * S, W + S, C + 0.5, C * 2, C + 1.5].map(f).filter((x, i, a) => x !== right && a.indexOf(x) === i), R).slice(0, 3); why = `C = W / S = ${W} / ${S} = ${f(C)}.`; }
    else { const v = pick([120, 150, 180]), S = pick([1, 2, 3]), h = pick([1, 2, 3]), A = v * S * h; q = `How long does one aircraft need for ${A} NM² at ${v} kt with a track spacing of ${S} NM?`; right = h + ' h'; wrong = [h * 2 + ' h', h / 2 + ' h', h * 4 + ' h']; why = `Time = area / (speed × track spacing) = ${A} / (${v} × ${S}) = ${h} h.`; }
    sc.pat = 'parallel';
  } else { const b = pick(QB[type]); q = b[0]; right = b[1]; wrong = b[2]; why = b[3]; if (type === 'search') sc.pat = /expanding|first leg/i.test(q) ? 'expand' : /sector|accurately/i.test(q) ? 'sector' : /contour/i.test(q) ? 'contour' : /creeping/i.test(q) ? 'creep' : /route/i.test(q) ? 'track' : 'expand'; }
  const a = shuffle([right, ...wrong], R);
  return { type, q, a, c: a.indexOf(right), why, sc };
}

if (typeof module !== 'undefined') module.exports = { NMK, w360, w180, r3, dirT, brgT, ROUTE, T_LAST, T_ETA, hhmm, PHASES, CASES, phaseAt, eventAt, planePos, DRIFT, DV, DRIFT_KT, DRIFT_TO, LKP, datumAt, errAt, radiusAt, PATTERNS, BOX, SRCH_KT, patternPts, ptsLen, legLens, makeTrack, trackAt, coverTable, coverAt, sightAt, podIdeal, podNormal, podTwice, searchHours, BEACON, LUT, MCC, RCC, SATS, satPos, elev, periodMin, footprintDeg, losNm, SIGNALS, QB, rng, makeQuestion, QTYPES };
