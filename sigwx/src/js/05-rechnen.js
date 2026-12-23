// Rechenkern: Karte, die zwei Wetterlagen, Karten mit ihren Höhengrenzen, Wind der Strahlströme, Tropopause, Meldungen (SIGMET,
// AIRMET, GAMET) und die Strecken mit allem, was sie auf ihrer Fläche treffen. Auch mit node ladbar (sigwx/src/pruefen.js).
// Karte, Raum, Meldungen und Schnitt lesen alle dieselben Listen. Orte als [Länge, Breite] um 12 UTC, Höhen als Flugfläche.
const SW = (() => {
  const RE = 6371, D = Math.PI / 180, NM = 1.852, VT = 12;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, ss = (a, b, x) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- Karte: winkeltreue Azimutalprojektion um 47°N 3°W (wie werkzeug/karte.py); x nach Osten, n nach Norden (km) ---------- */
  const P0 = 47 * D, L0 = -3 * D, XW = 2700, NW = 2160;
  const proj = (lon, lat) => { const f = lat * D, l = lon * D - L0, k = 2 * RE / (1 + Math.sin(P0) * Math.sin(f) + Math.cos(P0) * Math.cos(f) * Math.cos(l)); return [k * Math.cos(f) * Math.sin(l), k * (Math.cos(P0) * Math.sin(f) - Math.sin(P0) * Math.cos(f) * Math.cos(l))]; };
  const unproj = (x, n) => { const r = Math.hypot(x, n) || 1e-9, c = 2 * Math.atan(r / 2 / RE); return [(L0 + Math.atan2(x * Math.sin(c), r * Math.cos(P0) * Math.cos(c) - n * Math.sin(P0) * Math.sin(c))) / D, Math.asin(Math.cos(c) * Math.sin(P0) + n * Math.sin(c) * Math.cos(P0) / r) / D]; };
  const dist = (a, b) => { const u = Math.sin((b[1] - a[1]) * D / 2) ** 2 + Math.cos(a[1] * D) * Math.cos(b[1] * D) * Math.sin((b[0] - a[0]) * D / 2) ** 2; return 2 * RE * Math.asin(Math.sqrt(u)); };
  // Punkt nach km Weg in Richtung brg (rechtweisend)
  const go = (p, brg, km) => { const f = p[1] * D, d = km / RE, b = brg * D, g = Math.asin(Math.sin(f) * Math.cos(d) + Math.cos(f) * Math.sin(d) * Math.cos(b)); return [p[0] + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(f), Math.cos(d) - Math.sin(f) * Math.sin(g)) / D, g / D]; };
  const inPoly = (P, x, n) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > n) !== (b[1] > n) && x < (b[0] - a[0]) * (n - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
  // geschlossene Linie weich machen (zweimal Ecken abschneiden)
  const round = P => { for (let k = 0; k < 2; k++) { const Q = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; Q.push([a[0] * 0.8 + b[0] * 0.2, a[1] * 0.8 + b[1] * 0.2], [a[0] * 0.2 + b[0] * 0.8, a[1] * 0.2 + b[1] * 0.8]); } P = Q; } return P; };
  // offene Linie mit Zwischenpunkten (Catmull-Rom), alle Zahlen eines Punkts werden mitgeführt
  const curve = (P, m) => { const R = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < m; k++) { const f = k / m, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; R.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f))); } R.push(P[P.length - 1]); return R; };
  const pts = L => L.map(p => proj(p[0], p[1]).concat(p.slice(2)));
  const mid = P => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
  const zkm = fl => fl * 0.03048;

  /* ---------- Karten ---------- */
  const CHART = {
    swh: { n: 'High level', c: 'SWH', b: 250, t: 630, new: 600 },
    swm: { n: 'Medium level', c: 'SWM', b: 100, t: 450, new: 450 },
    low: { n: 'Low level', c: 'SWL', b: 0, t: 100, new: 100 },
  };

  /* ---------- Wetterlagen ----------
     k: jet, cb, turb, ice, mtw (Gebiete der Karte), cld (nur Himmel), vis, st, wind, mt (untere Karte); mv: [Richtung wohin, kt]
     cov: ISOL, OCNL, FRQ; emb: eingebettet; at: Platz der Beschriftung auf der Karte. */
  const E = 90, NE = 45, ENE = 67.5, NNE = 22.5, SE = 135;
  const SCN = {
    jan: { n: 'January storm', s: 'Jets, icing, embedded CB', d: 14, mon: 'JAN', T: 'winter', F: [
      { id: 'jp', k: 'jet', mv: [E, 15], path: [[-37, 41, 80, 340], [-29, 43.5, 110, 330], [-21, 47.3, 140, 330], [-14, 52.6, 170, 300], [-6, 56.6, 170, 300], [1, 57.6, 150, 330], [9, 56.2, 130, 340], [16.5, 52.8, 120, 340], [24, 48.8, 100, 360], [32, 46, 80, 360]], lab: [2, 3, 5, 7, 8] },
      { id: 'js', k: 'jet', mv: [E, 5], path: [[-34, 29.5, 90, 400], [-18, 31.2, 110, 390], [-6, 31.8, 120, 390], [6, 33.2, 130, 390], [18, 34.2, 120, 390], [30, 33.6, 100, 390], [36, 33, 90, 390]], lab: [1, 3, 4] },
      { id: 't1', k: 'turb', sev: 'MOD', base: 240, top: 390, mv: [E, 15], no: 1, poly: [[-22, 51.5], [-18, 56], [-10, 60], [1, 61.2], [5, 58.6], [-3, 57.2], [-9.5, 54.6], [-15.5, 50.6]], at: [-17.8, 53.6] },
      { id: 't2', k: 'turb', sev: 'SEV', base: 270, top: 370, mv: [E, 15], no: 2, poly: [[-13, 55.4], [-8, 58.4], [-1, 59.8], [1.5, 58.6], [-4.5, 57.4], [-10.5, 54.9]], at: [-5.6, 58.5] },
      { id: 't3', k: 'turb', sev: 'MOD', base: 290, top: 390, mv: [E, 10], no: 3, poly: [[13, 57.2], [21, 55.2], [28.5, 51.4], [31.5, 48.6], [28, 47.2], [21, 50.4], [13.5, 54.2]], at: [22.5, 52.9] },
      { id: 't4', k: 'turb', sev: 'MOD', base: 340, top: 430, mv: [E, 5], no: 4, poly: [[-1, 34.2], [6, 36], [15, 37], [17, 34.6], [7, 33.6], [0, 32.4]], at: [8, 35] },
      { id: 'm1', k: 'mtw', sev: 'SEV', base: 100, top: 280, mv: [0, 0], no: 5, poly: [[5.6, 45.4], [6, 46.8], [8.6, 47.5], [13, 47.9], [14, 46.6], [10.4, 45.8], [7.6, 45.1]], at: [16.6, 47.2] },
      { id: 'c1', k: 'cb', cov: 'OCNL', emb: 1, base: 20, top: 290, mv: [E, 25], poly: [[-10.6, 55.2], [-7.4, 54.4], [-7.8, 51.2], [-10.8, 47.6], [-15.4, 44.2], [-18.4, 45.2], [-14.4, 48.8], [-11.6, 52]], at: [-20.6, 43.2] },
      { id: 'c2', k: 'cb', cov: 'ISOL', emb: 0, base: 20, top: 220, mv: [E, 25], poly: [[-32, 54], [-22, 56.4], [-17.5, 52.4], [-24, 47.4], [-33, 48.4]] },
      { id: 'c3', k: 'cb', cov: 'ISOL', emb: 1, base: 30, top: 280, mv: [NE, 10], poly: [[7.6, 43.6], [10, 44], [14, 42], [15, 39.6], [12, 38.6], [8, 40.4]], at: [18.8, 40.4] },
      { id: 'i1', k: 'ice', sev: 'MOD', base: 40, top: 180, mv: [NE, 15], poly: [[-6, 57], [2, 57], [10, 55.6], [18, 54.8], [21.4, 51.6], [15.4, 49.4], [8.4, 48.2], [3, 50.4], [-3, 53.2]], at: [6.4, 52.6] },
      { id: 'i2', k: 'ice', sev: 'SEV', base: 0, top: 60, mv: [E, 10], fz: 1, poly: [[14.6, 53.4], [18.6, 53.8], [20.4, 52], [18, 50.6], [15.4, 51]], at: [26.4, 55] },
      { id: 'i3', k: 'ice', sev: 'MOD', base: 60, top: 200, mv: [E, 25], poly: [[-12.4, 56], [-6.6, 55], [-7, 51.4], [-10, 47.2], [-15, 43.4], [-22.4, 41.4], [-23.6, 43], [-16, 48], [-13, 52]], at: [-26.4, 45.4] },
      { id: 'l1', k: 'cld', kind: 'lay', base: 15, top: 230, mv: [NE, 15], den: 1, poly: [[-7, 57.4], [2, 57], [10, 55.4], [18, 54.6], [21, 51.4], [15, 49.4], [8, 48], [3, 50.2], [-3, 53], [-8, 55]] },
      { id: 'l2', k: 'cld', kind: 'lay', base: 15, top: 230, mv: [E, 25], den: 1, poly: [[-13, 56], [-6.6, 55], [-7, 51.4], [-10, 47.2], [-15, 43.4], [-23, 40.6], [-29, 38.4], [-30, 39.6], [-23, 43], [-16, 48], [-13, 52]] },
      { id: 'l3', k: 'cld', kind: 'lay', base: 20, top: 190, mv: [NE, 18], den: 0.95, poly: [[-19, 62.4], [-14, 62.6], [-8, 60], [-6, 56.4], [-9, 55.6], [-12.4, 58.4], [-17, 59.4]] },
      { id: 'l4', k: 'cld', kind: 'ci', base: 280, top: 320, mv: [NE, 15], den: 0.8, poly: [[0, 58], [10, 58], [22, 56], [28, 51.4], [22, 48.6], [16, 50], [8, 52], [0, 55]] },
      { id: 's1', k: 'st', base: 5, top: 25, cov: 'BKN', vis: 3000, wx: 'BR', mv: [0, 0], poly: [[-5, 50.6], [0, 51.4], [5, 49], [5.4, 45.6], [0, 43.8], [-5, 47]], at: [-0.6, 47.4] },
      { id: 's2', k: 'st', base: 0, top: 10, cov: 'OVC', vis: 800, wx: 'FG', mv: [0, 0], poly: [[7.4, 45.1], [10, 45.7], [13.2, 45.9], [12.6, 44.4], [9, 44.7]], at: [15.6, 44] },
      { id: 'w1', k: 'wind', dir: 230, kt: 45, mv: [E, 20], poly: [[-15, 56], [-8, 58.6], [-3, 57.4], [-4, 53], [-9, 51], [-13.6, 53]], at: [-17.4, 55.4] },
      { id: 'mt1', k: 'mt', base: 50, top: 100, mv: [0, 0], poly: [[6, 45.4], [7, 46.8], [10, 47.4], [13.6, 47.5], [13.8, 46.6], [10, 46], [7.6, 45.4]], at: [18, 48.2] },
      { id: 'mt2', k: 'mt', base: 20, top: 60, mv: [0, 0], poly: [[-6, 56.6], [-5.4, 58.4], [-3.4, 57.6], [-4, 56.2]], at: [-1, 59.8] },
    ], fronts: [
      { k: 'o', mv: [NE, 20], path: [[-16.6, 60.4], [-12.4, 59.6], [-9.2, 57.8], [-8, 55.6]] },
      { k: 'c', mv: [E, 25], path: [[-8, 55.6], [-9.2, 52], [-12.2, 48.4], [-17, 44.8], [-23, 41.4], [-30, 38.6]], sp: 2 },
      { k: 'w', mv: [NE, 15], path: [[-8, 55.6], [-3, 54], [2, 51.8], [6, 49.2], [8, 47.7]], sp: 2 },
    ], press: [{ k: 'L', p: [-17, 60.8], hpa: 962, mv: [NE, 20] }, { k: 'H', p: [28, 41], hpa: 1027, mv: [0, 0] }],
      trop: { north: 275, mid: 385, south: 500, dips: [[-20, 58, -35, 700], [6, 43, 30, 800]] },
      tbox: [[-20, 58.4, 'L'], [-31, 52, ''], [14, 61, ''], [-3, 42.6, ''], [6.5, 42.2, 'H'], [24, 44, ''], [-24, 36, ''], [4, 29.6, ''], [27, 30.4, '']],
      fz: [[-27, 52.6, 20], [-12, 44.6, 80], [1.6, 41.6, 85], [9, 59.4, 10], [24.6, 50, 0], [2, 35.4, 110], [-24, 36.4, 110]], spots: [] },
    sep: { n: 'September storms', s: 'CB, cyclone, ash, sand', d: 16, mon: 'SEP', T: 'summer', F: [
      { id: 'jq', k: 'jet', mv: [E, 10], path: [[-38, 56, 100, 330], [-29, 54.4, 110, 330], [-20, 48.6, 110, 330], [-11, 43.4, 100, 350], [-2.5, 42, 90, 360], [5, 44.6, 100, 360], [11, 49.6, 110, 340], [16, 54.8, 110, 330], [21, 59.6, 90, 330], [26, 63, 80, 330]], lab: [1, 2, 4, 6, 8] },
      { id: 'u1', k: 'turb', sev: 'MOD', base: 280, top: 390, mv: [E, 10], no: 1, poly: [[-24, 53.4], [-17, 51], [-10.5, 46.8], [-9, 45], [-12, 42.4], [-19, 46.4], [-26, 51.4]], at: [-15.4, 49] },
      { id: 'u2', k: 'turb', sev: 'MOD', base: 290, top: 400, mv: [NE, 10], no: 2, poly: [[7.4, 55.4], [12, 59.4], [18, 62], [22, 61.4], [18, 56.6], [14.4, 54.2], [9.4, 53.8]], at: [14.6, 58.6] },
      { id: 'd1', k: 'cb', cov: 'FRQ', emb: 0, base: 30, top: 430, mv: [ENE, 25], sql: 1, poly: [[1.6, 39.4], [3.8, 39.2], [6.6, 42], [8, 44], [6.8, 45.4], [4.8, 44.8], [3.6, 42.6], [1.8, 41]], at: [-3.6, 39.4] },
      { id: 'd2', k: 'cb', cov: 'OCNL', emb: 0, base: 40, top: 390, mv: [NE, 25], poly: [[8, 47.4], [10.6, 47], [14.6, 49], [15, 52.4], [10.6, 53], [8, 50.6]], at: [21.4, 50.6] },
      { id: 'd3', k: 'cb', cov: 'ISOL', emb: 0, base: 40, top: 350, mv: [E, 10], poly: [[17, 46.6], [24, 46.4], [26.4, 42], [22, 40], [18, 42.6]] },
      { id: 'd4', k: 'cb', cov: 'FRQ', emb: 0, base: 15, top: 480, mv: [NNE, 12], tc: 1, circ: [-24, 33.6, 280], at: [-15.6, 35.8] },
      { id: 'e1', k: 'ice', sev: 'MOD', base: 130, top: 220, mv: [ENE, 20], poly: [[-1, 54.6], [6, 53.6], [8, 49.6], [6.4, 46.4], [4, 46.6], [3.4, 50], [0, 52.4]], at: [-3.4, 56.4] },
      { id: 'g1', k: 'cld', kind: 'lay', base: 20, top: 250, mv: [ENE, 20], den: 0.9, poly: [[-3, 55], [6, 54.4], [8, 50], [6.6, 46.4], [4, 46], [3, 50], [-1, 52]] },
      { id: 'g2', k: 'cld', kind: 'lay', base: 25, top: 200, mv: [NE, 20], den: 0.85, poly: [[2, 53], [7, 54], [13, 56], [18, 59.4], [15, 60.4], [8, 57.4], [2, 55]] },
      { id: 'g3', k: 'cld', kind: 'ci', base: 330, top: 370, mv: [NE, 25], den: 0.75, poly: [[6, 46], [12, 48], [18, 54], [22, 60], [18, 60.4], [12, 55], [7, 50]] },
      { id: 'g4', k: 'cld', kind: 'cu', base: 25, top: 80, mv: [E, 20], den: 0.7, poly: [[-15, 53], [-6, 52], [-3, 47], [-8, 44], [-16, 48]] },
      { id: 'ash', k: 'ash', base: 100, top: 240, mv: [SE, 0], poly: [[14.2, 38], [16.4, 38.1], [20.2, 36.6], [20, 34.8], [17, 35.9]], at: [21, 38] },
      { id: 'snd', k: 'sand', base: 0, top: 120, mv: [0, 0], poly: [[1, 31.4], [3, 33], [7.4, 33.2], [8.4, 31.4], [5.6, 30], [2, 30]], at: [-3.4, 31.6] },
      { id: 'n1', k: 'st', base: 8, top: 40, cov: 'BKN', vis: 4000, wx: 'DZ', mv: [ENE, 15], poly: [[-6, 54.6], [0, 55.4], [3, 53], [2, 50.4], [-4, 50.6]], at: [-8.6, 51.4] },
      { id: 'n2', k: 'wind', dir: 330, kt: 40, mv: [0, 0], poly: [[3, 43.4], [5.4, 43.6], [6.4, 42], [5, 40], [3, 40.6]], at: [-0.6, 43.8] },
      { id: 'n3', k: 'mt', base: 60, top: 100, mv: [0, 0], poly: [[6, 44.6], [7, 46.6], [10, 47.4], [13.6, 47.5], [13.8, 46.6], [10, 46], [7.6, 45]], at: [17.4, 47.6] },
    ], fronts: [
      { k: 'o', mv: [NE, 15], path: [[-4, 54], [-0.6, 54.4], [2, 53]] },
      { k: 'c', mv: [ENE, 20], path: [[2, 53], [4, 50], [4.4, 47], [3, 44], [0, 41], [-4, 38.4]], sp: 2 },
      { k: 'w', mv: [NE, 15], path: [[2, 53], [7, 54], [12, 56], [16, 58.6]], sp: 2 },
    ], press: [{ k: 'L', p: [-4.6, 54], hpa: 994, mv: [NE, 15] }, { k: 'H', p: [27, 48.6], hpa: 1023, mv: [0, 0] }],
      trop: { north: 340, mid: 415, south: 500, dips: [[-9, 50, -40, 700], [20, 45, 25, 800]] },
      tbox: [[-7.4, 51.6, 'L'], [-32, 59, ''], [6, 61, ''], [20, 44.4, 'H'], [-16, 40.6, ''], [27, 55.6, ''], [11, 39.6, ''], [-7, 30.4, ''], [26, 31, '']],
      fz: [[-20, 54, 70], [-9, 47.4, 75], [-8, 40, 120], [12, 44, 130], [24, 53, 110], [12, 34, 150], [-28, 37, 150]],
      spots: [{ id: 'tc', k: 'tc', p: [-24, 33.6], n: 'MARLA', mv: [NNE, 12] }, { id: 'vo', k: 'va', p: [15, 37.75], n: 'ETNA', mv: [0, 0] }, { id: 'ss', k: 'ss', p: [4.8, 31.6], n: 'SANDSTORM', mv: [0, 0], low: 120 }] },
  };

  const JW = 300, UP = 78, DN = 100;                                         // Strahlstrom: Breite (km) und Dicke (FL) der Abnahme

  /* ---------- Vorrechnen: Kartenkilometer ---------- */
  const vec = (p, mv) => { if (!mv || !mv[1]) return [0, 0]; const a = proj(p[0], p[1]), q = go(p, mv[0], 100), b = proj(q[0], q[1]); return [(b[0] - a[0]) / 100 * NM * mv[1], (b[1] - a[1]) / 100 * NM * mv[1]]; };   // km je Stunde auf der Karte
  for (const s in SCN) {
    const Z = SCN[s]; Z.id = s; Z.by = {};
    for (const f of Z.F) {
      Z.by[f.id] = f; f.scn = s;
      if (f.k === 'jet') { f.P = curve(pts(f.path), 14); f.st = pts(f.path); f.v = vec(f.path[f.path.length >> 1], f.mv); f.max = Math.max(...f.path.map(q => q[2])); f.base = 1e3; f.top = 0; for (const q of f.path) { const l = layer(q[2], q[3]); f.base = Math.min(f.base, l ? l[0] : q[3]); f.top = Math.max(f.top, l ? l[1] : q[3]); } f.c = f.st[f.path.length >> 1]; continue; }
      if (f.circ) { const c = proj(f.circ[0], f.circ[1]); f.raw = f.poly = [...Array(28)].map((_, i) => go([f.circ[0], f.circ[1]], i / 28 * 360, f.circ[2])); f.P = pts(f.poly); f.c = c; } else { f.P = round(pts(f.poly)); f.c = mid(f.P); }
      f.v = vec(unproj(f.c[0], f.c[1]), f.mv); f.L = f.at ? proj(f.at[0], f.at[1]) : f.c;
    }
    for (const f of Z.fronts) { f.P = curve(pts(f.path), 12); f.v = vec(f.path[f.path.length >> 1], f.mv); }
    for (const p of Z.press) { p.xy = proj(p.p[0], p.p[1]); p.v = vec(p.p, p.mv); } for (const p of Z.spots) { p.xy = proj(p.p[0], p.p[1]); p.v = vec(p.p, p.mv); Z.by[p.id] = p; p.scn = s; }
    Z.dips = Z.trop.dips.map(d => proj(d[0], d[1]).concat(d.slice(2)));
  }
  const at = (f, t) => [f.v[0] * (t - VT), f.v[1] * (t - VT)];
  const has = (f, t, x, n) => { const d = at(f, t); return inPoly(f.P, x - d[0], n - d[1]); };

  /* ---------- Strahlstrom: Wind nimmt vom Kern nach allen Seiten ab ---------- */
  function layer(kt, fl) { if (kt < 120) return null; const q = Math.sqrt(Math.log(kt / 80)); return [Math.round((fl - DN * q) / 10) * 10, Math.round((fl + UP * q) / 10) * 10]; }   // Schicht mit 80 kt und mehr
  const depth = (kt, fl, lim) => { const q = kt > lim ? Math.sqrt(Math.log(kt / lim)) : 0; return { b: fl - DN * q, t: fl + UP * q, w: JW * q }; };
  function nearJet(f, x, n) { let b = 1e12, bi = 0; for (let i = 0; i < f.P.length; i++) { const d = (f.P[i][0] - x) ** 2 + (f.P[i][1] - n) ** 2; if (d < b) { b = d; bi = i; } } const a = f.P[Math.max(0, bi - 1)], c = f.P[Math.min(f.P.length - 1, bi + 1)], tx = c[0] - a[0], tn = c[1] - a[1], l = Math.hypot(tx, tn), p = f.P[bi]; return { d: Math.sqrt(b), side: (tx * (n - p[1]) - tn * (x - p[0])) / l, u: tx / l, v: tn / l, kt: p[2], fl: p[3], i: bi }; }
  function wind(s, t, x, n, fl) { let u = 0, v = 0, kt = 0; for (const f of SCN[s].F) { if (f.k !== 'jet') continue; const d = at(f, t), q = nearJet(f, x - d[0], n - d[1]), z = fl > q.fl ? (fl - q.fl) / UP : (q.fl - fl) / DN, w = q.kt * Math.exp(-((q.d / JW) ** 2) - z * z); u += q.u * w; v += q.v * w; } kt = Math.hypot(u, v); return { u, v, kt }; }
  // Tropopause: tief auf der kalten Seite des Strahlstroms, hoch auf der warmen; FL
  function trop(s, t, x, n) {
    const Z = SCN[s], J = Z.F.filter(f => f.k === 'jet'), d = at(J[0], t), a = nearJet(J[0], x - d[0], n - d[1]); let h = mix(Z.trop.mid, Z.trop.north, ss(-230, 230, a.side));
    if (J[1]) { const e = at(J[1], t), b = nearJet(J[1], x - e[0], n - e[1]); h = mix(Z.trop.south, h, ss(-260, 260, b.side)); } else h = mix(Z.trop.south, h, ss(-1650, -900, n));
    for (const q of Z.dips) h += q[2] * Math.exp(-(((x - q[0]) ** 2 + (n - q[1]) ** 2) / q[3] ** 2)); return h;
  }

  /* ---------- Was steht auf welcher Karte? ---------- */
  const fl3 = v => String(Math.round(v)).padStart(3, '0');
  const lims = (c, style) => ({ b: CHART[c].b, t: style === 'new' ? CHART[c].new : CHART[c].t });
  // zurück: null (nicht auf der Karte) oder { code, top, base } wie gedruckt (XXX = ausserhalb der Karte)
  function onChart(f, c, style) {
    const L = lims(c, style); if (f.k === 'cld') return null;
    if (f.k === 'jet') return c === 'low' ? null : { code: 'JET', top: '', base: '' };
    if (f.k === 'tc') return { code: 'TC ' + f.n }; if (f.k === 'va') return { code: 'VA ' + f.n }; if (f.k === 'ss') return c === 'swh' || (style === 'new' && c !== 'low') ? null : { code: 'SS' };
    if (f.k === 'ash' || f.k === 'sand') return null;                        // die Karte zeigt nur das Symbol, das Gebiet steht im SIGMET
    if (Math.max(f.base, L.b) >= Math.min(f.top, L.t)) return null;
    const base = f.base < L.b ? 'XXX' : fl3(f.base), top = f.top > L.t ? 'XXX' : fl3(f.top), low = c === 'low';
    if (f.k === 'cb') { if (low) return { code: f.cov + (f.emb ? ' EMBD' : '') + ' CB', base, top }; if (style === 'new') return f.cov === 'ISOL' ? null : { code: f.cov + ' CB', base, top }; return f.cov === 'ISOL' && !f.emb ? null : { code: f.cov + (f.emb ? ' EMBD' : '') + ' CB', base, top }; }
    if (['st', 'wind', 'mt'].includes(f.k)) return low ? { code: f.k === 'st' ? f.cov + ' ' + fl3(f.base) + '/' + fl3(f.top) + ' ' + f.vis + ' M ' + f.wx : f.k === 'mt' ? 'MT OBSC' : 'SFC WIND ' + fl3(f.dir) + '/' + f.kt + ' KT', base, top } : null;
    if (f.k === 'ice' && c === 'swh') return null;                           // Vereisung in Wolken nur auf der mittleren und der unteren Karte
    if (f.k === 'mtw') return { code: style === 'new' ? f.sev + ' TURB' : f.sev + ' MTW', base, top };
    return { code: f.sev + ' ' + (f.k === 'ice' ? 'ICE' : 'TURB'), base, top };
  }
  const tropBox = s => SCN[s].tbox.map(b => { const p = proj(b[0], b[1]); return { xy: p, fl: Math.round(trop(s, VT, p[0], p[1]) / 10) * 10, k: b[2] }; });

  /* ---------- Fluginformationsgebiete (Grenzen vereinfacht) ---------- */
  const FIR = {
    LSAS: { n: 'SWITZERLAND FIR/UIR', o: 'LSZH', p: [[6, 46.1], [6.1, 46.6], [7, 47.5], [8.5, 47.8], [9.6, 47.5], [9.6, 47.1], [10.5, 46.9], [10.3, 46.3], [9.2, 46], [8.9, 45.8], [8, 46], [7, 45.9]] },
    EGPX: { n: 'SCOTTISH FIR', o: 'EGRR', p: [[-10, 61], [0, 61], [0, 60], [5, 57], [5, 55], [-5.5, 55], [-8, 54.4], [-8, 55.4], [-10, 56.6]] },
    EPWW: { n: 'WARSZAWA FIR', o: 'EPWA', p: [[14.2, 53.9], [16.6, 55], [19.2, 54.9], [23, 54.3], [23.8, 52.6], [23.6, 51.4], [24.1, 50.6], [22.7, 49.1], [18.8, 49.5], [15, 51], [14.6, 52.4]] },
    EISN: { n: 'SHANNON FIR/UIR', o: 'EIDB', p: [[-15, 54], [-10, 54.6], [-8.2, 54.4], [-6.4, 54], [-5.5, 53.9], [-5.5, 52.3], [-8, 51], [-8, 48.5], [-15, 48.5], [-15, 51]] },
    LFFF: { n: 'PARIS FIR/UIR', o: 'LFPW', p: [[-0.2, 50], [1.5, 51], [2.5, 51.1], [4.4, 49.9], [4.8, 48], [3.4, 46.6], [0.4, 46.4], [0, 47], [-0.2, 49.6]] },
    LFMM: { n: 'MARSEILLE FIR/UIR', o: 'LFPW', p: [[2.4, 46.4], [6, 46.4], [7, 45.8], [7.6, 43.8], [8.4, 43.2], [9.8, 43.2], [9.8, 41.3], [8, 41], [8, 39], [4.6, 39], [4.6, 42], [3.2, 42.5], [2, 42.7]] },
    LIRR: { n: 'ROMA FIR/UIR', o: 'LIIB', p: [[9.8, 43.2], [12, 43.4], [14, 41.8], [16.4, 40.6], [19, 38.4], [19, 36.5], [15.4, 36.5], [11.5, 36.5], [11.4, 37.6], [8, 39], [8, 41], [9.8, 41.3]] },
    LPPO: { n: 'SANTA MARIA OCEANIC FIR', o: 'LPMG', p: [[-40, 45], [-13, 45], [-13, 43], [-15, 42], [-15, 36], [-18.2, 34.3], [-18.2, 31.7], [-20, 30], [-25, 30], [-25, 24], [-40, 24]] },
    DAAA: { n: 'ALGER FIR', o: 'DAAA', p: [[-2.2, 35.1], [0, 38.6], [4.6, 39], [8, 39], [8.6, 36.9], [8.2, 34.4], [9.5, 30.2], [9.8, 27], [3, 24.6], [-4, 26], [-8.6, 27.6], [-8.6, 28.8], [-1.2, 32.1]] },
    EDMM: { n: 'MUENCHEN FIR', o: 'EDZM', p: [[10, 51.6], [12.4, 51.8], [15, 51.2], [12.2, 50.2], [13.8, 48.6], [13, 47.5], [10.4, 47.4], [9.6, 47.5], [10.2, 49.4]] },
  };
  for (const k in FIR) { FIR[k].id = k; FIR[k].P = pts(FIR[k].p); }

  /* ---------- Meldungen ---------- */
  const dm = (v, w) => { const a = Math.round(Math.abs(v) * 12) * 5; return String(Math.floor(a / 60)).padStart(w, '0') + String(a % 60).padStart(2, '0'); };
  const co = p => (p[1] < 0 ? 'S' : 'N') + dm(p[1], 2) + ' ' + (p[0] < 0 ? 'W' : 'E') + dm(p[0], 3);
  const DIRS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'], dirT = d => DIRS[Math.round(d / 22.5) % 16];
  const DIRW = { N: 'north', NNE: 'north-north-east', NE: 'north-east', ENE: 'east-north-east', E: 'east', SE: 'south-east' };
  const hh = h => String(h).padStart(2, '0') + '00', ftS = fl => (fl * 100).toLocaleString('en-US') + ' ft';
  const MSG = [
    { id: 'S1', scn: 'jan', k: 'SIGMET', fir: 'EGPX', no: 3, a: 10, b: 14, f: 't2', ph: 'SEV TURB', w: 'severe turbulence outside convective cloud', obs: 'FCST', lv: [270, 370], ch: 'WKN', poly: [[-9, 56.8], [-6, 58.8], [-2.6, 59.4], [-3.4, 58.2], [-7, 57]] },
    { id: 'S2', scn: 'jan', k: 'SIGMET', fir: 'LSAS', no: 2, a: 11, b: 15, f: 'm1', ph: 'SEV MTW', w: 'severe mountain waves: vertical currents of 600 ft/min or more', obs: 'OBS', ot: '1040', lv: [100, 280], ch: 'NC', poly: [[7, 46.2], [7.2, 46.9], [9.3, 47.1], [9.5, 46.5], [8.3, 46.2]] },
    { id: 'S3', scn: 'jan', k: 'SIGMET', fir: 'EPWW', no: 1, a: 10, b: 14, f: 'i2', ph: 'SEV ICE (FZRA)', w: 'severe icing caused by freezing rain', obs: 'OBS', ot: '0930', lv: [0, 60], ch: 'NC', poly: [[15.4, 52.6], [15.6, 53.2], [18, 53.3], [19, 52], [17.4, 51]] },
    { id: 'S4', scn: 'jan', k: 'SIGMET', fir: 'EISN', no: 4, a: 11, b: 15, f: 'c1', ph: 'EMBD TS', w: 'thunderstorms embedded in cloud layers, hard to see', obs: 'FCST', lv: ['TOP', 290], ch: 'NC', poly: [[-11.2, 50], [-11.2, 51.4], [-10.6, 53], [-9.2, 53], [-9.4, 51.2], [-10, 49.8]] },
    { id: 'A1', scn: 'jan', k: 'AIRMET', fir: 'LFFF', no: 1, a: 10, b: 14, f: 's1', ph: 'SFC VIS 3000M BR', w: 'widespread surface visibility 3,000 m in mist, so below 5,000 m', obs: 'FCST', lv: null, ch: 'NC', poly: [[0.8, 47.4], [1, 49.4], [2.6, 49.4], [3.4, 48], [2.4, 47.2]] },
    { id: 'A2', scn: 'jan', k: 'AIRMET', fir: 'LSAS', no: 2, a: 11, b: 15, f: 'mt1', ph: 'MT OBSC', w: 'mountains obscured by cloud', obs: 'FCST', lv: null, ch: 'NC', poly: [[7.4, 46], [7.6, 46.6], [9.4, 46.8], [10.2, 46.7], [9.3, 46.2]] },
    { id: 'G1', scn: 'jan', k: 'GAMET', fir: 'LSAS', a: 12, b: 18, f: 'mt1' },
    { id: 'S5', scn: 'sep', k: 'SIGMET', fir: 'LFMM', no: 5, a: 11, b: 15, f: 'd1', ph: 'SQL TSGR', w: 'a squall line: thunderstorms with hail along a line with little or no space between the clouds', obs: 'OBS', ot: '1040', lv: ['TOP', 430], ch: 'INTSF', poly: [[4.7, 41], [5, 42.6], [5.2, 44], [6.4, 44.2], [6.2, 42.6], [5.4, 41.3]] },
    { id: 'S6', scn: 'sep', k: 'SIGMET', wv: 'VA', fir: 'LIRR', no: 2, a: 10, b: 16, f: 'ash', ph: 'VA', obs: 'OBS', ot: '0945', lv: [100, 240], poly: [[15.1, 37.8], [15.9, 37.9], [17.2, 37.5], [17, 36.7], [16, 37]], to: [[15, 37.9], [16.6, 37.9], [18.8, 37.2], [18.4, 36.6], [16.8, 36.6]] },
    { id: 'S7', scn: 'sep', k: 'SIGMET', wv: 'TC', fir: 'LPPO', no: 1, a: 9, b: 15, f: 'd4', ph: 'TC MARLA', obs: 'OBS', ot: '0900', lv: ['TOP', 480], ch: 'INTSF', rad: 150 },
    { id: 'S8', scn: 'sep', k: 'SIGMET', fir: 'DAAA', no: 1, a: 10, b: 14, f: 'snd', ph: 'HVY SS', w: 'heavy sandstorm: visibility below 200 m', obs: 'OBS', ot: '0930', lv: [0, 120], ch: 'WKN', poly: [[2, 31], [3.4, 32.4], [6.6, 32.6], [7.2, 31.4], [5.2, 30.6]] },
    { id: 'A3', scn: 'sep', k: 'AIRMET', fir: 'EDMM', no: 3, a: 10, b: 14, f: 'd2', ph: 'OCNL TSGR', w: 'occasional thunderstorms with hail, well separated: 50 to 75 % of the area', obs: 'FCST', lv: ['TOP', 390], ch: 'NC', poly: [[10.4, 47.8], [10.6, 50], [11.6, 51.2], [11.8, 50.2], [13, 48.6], [11.4, 47.8]] },
  ];
  const poly = P => P.concat([P[0]]).map(co).join(' - ');
  // Meldung als Liste [Text, Erklärung, Zeilenumbruch davor]
  function tokens(m) {
    const F = FIR[m.fir], f = SCN[m.scn].by[m.f], d = SCN[m.scn].d, R = [], add = (t, w, nl) => R.push({ t, w, nl: !!nl });
    add(m.fir, `Location indicator of the flight information region, here ${m.fir}.`); add(m.k, m.k === 'SIGMET' ? 'Significant weather for all aircraft, whatever the level.' : m.k === 'AIRMET' ? 'Weather that matters to low-level flights and was not in their forecast.' : 'Area forecast for low-level flights in abbreviated plain language.');
    if (m.no) add(String(m.no), `Sequence number: message number ${m.no} for this region since 0001 UTC.`);
    add(`VALID ${d}${hh(m.a)}/${d}${hh(m.b)}`, `Valid on the ${d}th from ${hh(m.a)} to ${hh(m.b)} UTC: ${m.b - m.a} hours.`); add(F.o + '-', `${F.o}: the meteorological watch office that wrote it.`); add(m.fir + ' ' + F.n, 'Name of the flight information region.', 1);
    if (m.k === 'GAMET') { for (const [t, w, nl] of GAM) add(t, w, nl); return R; }
    if (m.wv === 'VA') { add('EXER', 'Exercise. This eruption is invented.'); add(`VA ERUPTION MT ETNA PSN ${co([15, 37.75])}`, 'Volcanic ash from Mount Etna and the position of the volcano.', 1); add('VA CLD', 'The ash cloud.'); }
    else if (m.wv === 'TC') { const p = pos(m, m.a); add(`TC MARLA PSN ${co(p)}`, 'Tropical cyclone, its name and the position of its centre.', 1); add('CB', 'The cumulonimbus around it.'); }
    else add(m.ph, 'What: ' + m.w + '.', 1);
    add(m.obs === 'OBS' ? `OBS AT ${m.ot}Z` : 'FCST', m.obs === 'OBS' ? `Observed at ${m.ot} UTC and expected to continue.` : 'Forecast, not yet observed.');
    if (m.rad) add(`WI ${m.rad}NM OF TC CENTRE`, `Within ${m.rad} NM of the centre of the cyclone.`, 1); else add('WI ' + poly(m.poly), `Where: within this polygon, ${m.poly.length} corners. The last one repeats the first.`, 1);
    if (m.lv) { if (m.lv[0] === 'TOP') add(`TOP FL${fl3(m.lv[1])}`, `Tops at flight level ${m.lv[1]}.`, 1); else add(m.lv[0] ? `FL${fl3(m.lv[0])}/${fl3(m.lv[1])}` : `SFC/FL${fl3(m.lv[1])}`, m.lv[0] ? `Between flight levels ${m.lv[0]} and ${m.lv[1]}.` : `From the surface up to flight level ${m.lv[1]}.`, 1); }
    if (m.wv === 'VA') { add(`FCST AT ${hh(m.b)}Z VA CLD WI ${poly(m.to)}`, 'Forecast position of the ash at the end of the validity. It replaces the MOV group.', 1); return R; }
    if (!m.wv) { if (f.mv[1]) add(`MOV ${dirT(f.mv[0])} ${f.mv[1]}KT`, `Moves ${DIRW[dirT(f.mv[0])]} at ${f.mv[1]} kt.`); else add('STNR', 'Stationary: it does not move.', !m.lv); }
    if (m.ch) add(m.ch, { NC: 'No change in intensity expected.', INTSF: 'Intensifying.', WKN: 'Weakening.' }[m.ch]);
    if (m.wv === 'TC') { const p = pos(m, m.b); add(`FCST AT ${hh(m.b)}Z TC CENTRE PSN ${co(p)}`, 'Forecast position of the centre at the end of the validity. It replaces the MOV group.', 1); }
    return R;
  }
  const GAM = [['BLW FL150', 'For the layer below FL150: over mountains the low level reaches higher than FL100.'], ['SECN I', 'Section I: hazards. Only what is expected is listed.', 1], ['SFC WIND: 12/18 ALPINE VALLEYS 160/35KT', 'Widespread surface wind above 30 kt, here föhn from 12 to 18 UTC.', 1], ['MT OBSC: ALPS S SIDE', 'Mountains in cloud on the south side of the Alps.', 1], ['ICE: MOD FL050/120 N OF ALPS', 'Moderate icing in the layer FL050 to FL120.', 1], ['MTW: MOD ABV FL080', 'Moderate mountain waves above FL080.', 1], ['SIGMET APPLICABLE: 2', 'SIGMET number 2 is valid for this region. Read it too.', 1], ['SECN II', 'Section II: the wider picture for planning.', 1], [`PSYS: 12 L 962 HPA ${co([-17, 60.8])} MOV NE 20KT NC`, 'Pressure systems and fronts: the low at 12 UTC and its movement.', 1], ['WIND/T: 5000FT 200/35KT PS03 10000FT 220/50KT MS06', 'Wind and temperature at given heights. PS means plus, MS minus.', 1], ['CLD: BKN SC 4000/8000FT AMSL', 'Cloud that is not already in section I.', 1], ['FZLVL: 6500FT AMSL', 'Height of the 0 °C level.', 1], ['MNM QNH: 1006 HPA', 'Lowest QNH expected in the period.', 1], ['VA: NIL', 'No volcanic eruption.', 1]];
  // Lage des Gebiets einer Meldung zur Zeit t (Kartenkilometer)
  function pos(m, t) { const f = SCN[m.scn].by[m.f], d = at(f, t); return unproj(f.c[0] + d[0], f.c[1] + d[1]); }
  function msgPoly(m, t) {
    const f = SCN[m.scn].by[m.f]; if (m.rad) { const c = pos(m, t); return [...Array(36)].map((_, i) => { const q = go(c, i * 10, m.rad * NM); return proj(q[0], q[1]); }); } if (!m.poly) return FIR[m.fir].P;
    const A = pts(m.poly); if (m.to) { const B = pts(m.to), u = cl((t - m.a) / (m.b - m.a), 0, 1); return A.map((p, i) => [mix(p[0], B[i][0], u), mix(p[1], B[i][1], u)]); } return A.map(p => [p[0] + f.v[0] * (t - m.a), p[1] + f.v[1] * (t - m.a)]);
  }
  const text = m => tokens(m).map((k, i) => (i ? (k.nl ? '\n' : ' ') : '') + k.t).join('') + '=';

  /* ---------- Strecken ---------- */
  const AP = { LSZH: ['Zürich', 8.55, 47.46], BIKF: ['Keflavík', -22.6, 63.98], LEMD: ['Madrid', -3.56, 40.47], EPWA: ['Warsaw', 20.97, 52.17], LGAV: ['Athens', 23.94, 37.94], EGPF: ['Glasgow', -4.43, 55.87], LMML: ['Malta', 14.48, 35.86], LPPD: ['Ponta Delgada', -25.7, 37.74], GCTS: ['Tenerife', -16.57, 28.04], EDDB: ['Berlin', 13.5, 52.37] };
  const RT = { r1: { scn: 'jan', a: 'LSZH', b: 'BIKF' }, r2: { scn: 'jan', a: 'LEMD', b: 'EPWA' }, r3: { scn: 'jan', a: 'LPPD', b: 'EGPF' }, r4: { scn: 'sep', a: 'LEMD', b: 'EDDB' }, r5: { scn: 'sep', a: 'LMML', b: 'LGAV' }, r6: { scn: 'sep', a: 'LPPD', b: 'GCTS' } };
  const TAS = 450, NS = 160;
  for (const k in RT) { const r = RT[k], a = AP[r.a].slice(1), b = AP[r.b].slice(1), q = p => [Math.cos(p[1] * D) * Math.cos(p[0] * D), Math.cos(p[1] * D) * Math.sin(p[0] * D), Math.sin(p[1] * D)], A = q(a), B = q(b), w = Math.acos(A[0] * B[0] + A[1] * B[1] + A[2] * B[2]); r.id = k; r.km = w * RE; r.P = [...Array(NS + 1)].map((_, i) => { const u = i / NS, c = [0, 1, 2].map(j => (A[j] * Math.sin((1 - u) * w) + B[j] * Math.sin(u * w)) / Math.sin(w)); return proj(Math.atan2(c[1], c[0]) / D, Math.asin(c[2]) / D); }); }
  const prof = (r, u, fl) => { const nm = u * r.km / NM, L = r.km / NM; return Math.min(fl, nm / 0.34, (L - nm) / 0.32); };        // 100 ft je 0.34 NM steigen, je 0.32 NM sinken
  const HZ = ['cb', 'turb', 'ice', 'mtw', 'ash', 'sand'];
  // Flug: Zeiten, Wind und alles, was die Linie auf der gewählten Fläche trifft
  function fly(id, fl, dep) {
    const r = RT[id], Z = SCN[r.scn], step = r.km / NM / NS, T = [dep], K = [], W = []; let wc = 0;
    for (let i = 0; i <= NS; i++) { const p = r.P[i], q = r.P[Math.min(NS, i + 1)], o = r.P[Math.max(0, i - 1)], l = Math.hypot(q[0] - o[0], q[1] - o[1]), z = prof(r, i / NS, fl), w = wind(r.scn, T[i], p[0], p[1], z), c = (w.u * (q[0] - o[0]) + w.v * (q[1] - o[1])) / l; K.push(z); W.push(c); if (i < NS) { wc += c / NS; T.push(T[i] + step / (TAS + c)); } }
    const hits = [], near = []; for (const f of Z.F) { if (!HZ.includes(f.k)) continue; let cur = null, below = null; for (let i = 0; i <= NS; i++) { const p = r.P[i], on = has(f, T[i], p[0], p[1]); if (on) { below = below || { f, i0: i, i1: i }; below.i1 = i; } if (on && K[i] >= f.base && K[i] <= f.top) { if (!cur) { cur = { f, i0: i, i1: i }; hits.push(cur); } cur.i1 = i; } else cur = null; } if (below) near.push(below); }
    hits.sort((a, b) => a.i0 - b.i0); return { r, T, K, W, wc, hits, near, end: T[NS], dep, fl };
  }
  // Flugflächen, auf denen im Reiseflug nichts im Weg liegt
  const clear = (id, dep) => [...Array(23)].map((_, i) => 190 + i * 10).filter(fl => { const q = fly(id, fl, dep), a = 0.34 * fl / (q.r.km / NM) * NS, b = NS - 0.32 * fl / (q.r.km / NM) * NS; return !q.hits.some(h => h.i1 > a && h.i0 < b); });

  /* ---------- Windfahne ---------- */
  const barb = kt => { let v = Math.round(kt / 5) * 5; const f = Math.floor(v / 50); v -= f * 50; const l = Math.floor(v / 10); v -= l * 10; return { f, l, h: v ? 1 : 0 }; };
  // Doppelstriche: zwischen zwei Stationen mit 20 kt oder 3000 ft Unterschied
  const bars = f => { const R = []; for (let j = 1; j < f.lab.length; j++) { const a = f.path[f.lab[j - 1]], b = f.path[f.lab[j]]; if (Math.abs(a[2] - b[2]) >= 20 || Math.abs(a[3] - b[3]) >= 30) R.push(Math.round((f.lab[j - 1] + f.lab[j]) / 2 * 14)); } return R; };

  return { RE, D, NM, VT, XW, NW, cl, mix, ss, proj, unproj, dist, go, inPoly, round, curve, pts, mid, zkm, CHART, SCN, at, has, JW, UP, DN, layer, depth, nearJet, wind, trop, fl3, lims, onChart, tropBox, FIR, co, dirT, hh, ftS, MSG, tokens, text, pos, msgPoly, AP, RT, NS, TAS, prof, fly, clear, barb, bars, HZ };
})();
if (typeof module !== 'undefined') module.exports = SW;
