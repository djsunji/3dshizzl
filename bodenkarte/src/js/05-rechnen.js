// Rechenkern: Karte, vier Wetterlagen mit Druckfeld, Fronten und Wolken, Wind aus den Isobaren, Meldung einer Station (SYNOP) aus demselben
// Himmel, Zugbahnen und Aufgaben. Auch mit node ladbar (bodenkarte/src/pruefen.js).
// Karte, Himmel, Stationen und Fragen lesen alle dieselben Listen. Orte als [Länge, Breite] um 00 und 24 UTC, dazwischen gleichmässig verschoben.
const SY = (() => {
  const RE = 6371, D = Math.PI / 180, NM = 1.852, KT = 0.514444, NOW = 12;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, ss = (a, b, x) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* ---------- Karte wie in sigwx/: winkeltreue Azimutalprojektion um 47°N 3°W; x nach Osten, n nach Norden (km) ---------- */
  const P0 = 47 * D, L0 = -3 * D, XW = 2700, NW = 2160;
  const proj = (lon, lat) => { const f = lat * D, l = lon * D - L0, k = 2 * RE / (1 + Math.sin(P0) * Math.sin(f) + Math.cos(P0) * Math.cos(f) * Math.cos(l)); return [k * Math.cos(f) * Math.sin(l), k * (Math.cos(P0) * Math.sin(f) - Math.sin(P0) * Math.cos(f) * Math.cos(l))]; };
  const unproj = (x, n) => { const r = Math.hypot(x, n) || 1e-9, c = 2 * Math.atan(r / 2 / RE); return [(L0 + Math.atan2(x * Math.sin(c), r * Math.cos(P0) * Math.cos(c) - n * Math.sin(P0) * Math.sin(c))) / D, Math.asin(Math.cos(c) * Math.sin(P0) + n * Math.sin(c) * Math.cos(P0) / r) / D]; };
  const scale = (x, n) => 1 + (x * x + n * n) / (4 * RE * RE);                                     // Karten-km je wahrem km
  const north = (x, n) => { const q = unproj(x, n), a = proj(q[0], q[1] + 0.05); return Math.atan2(a[0] - x, a[1] - n) / D; };   // Richtung von Nord auf dem Blatt (Grad im Uhrzeigersinn)
  const inPoly = (P, x, n) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > n) !== (b[1] > n) && x < (b[0] - a[0]) * (n - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
  const curve = (P, m) => { const R = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < m; k++) { const f = k / m, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; R.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f))); } R.push(P[P.length - 1]); return R; };

  /* ---------- Wetterlagen ----------
     C: Druckgebilde { k, a → b (00 → 24 UTC), d: Abweichung vom Grunddruck (hPa, 00 und 24), s: Breite x, n (km) }
     fr: Fronten { k: c kalt, w warm, o Okklusion, tr Troglinie, sq Böenlinie, A: Tiefe des Knicks (hPa), L: Reichweite (km) }, Zeichen links vom Weg
     air: Grenze der Warmluft von West nach Ost (Kaltfront rückwärts, Warmfront vorwärts), warm = rechts davon */
  const SCN = {
    west: { n: 'Atlantic low', s: 'Warm sector and two fronts', d: 14, mon: 'JAN', base: 1014, T: [7, -0.42, -0.22, 2, 4, -3],
      C: [{ k: 'L', id: 'L', a: [-24, 56], b: [-10, 61], d: [-37, -41], s: [820, 700] }, { k: 'H', id: 'H1', a: [-31, 34], b: [-27, 33.6], d: [20, 20], s: [1250, 720] }, { k: 'H', id: 'H2', a: [30, 46.5], b: [34, 46], d: [17, 16], s: [1200, 900] }],
      fr: [
        { id: 'o', k: 'o', A: 5, L: 380, a: [[-24, 56], [-20, 56.6], [-17, 55.2], [-16, 52.5]], b: [[-10, 61], [-4, 61], [1.5, 59], [4, 55.5]] },
        { id: 'c', k: 'c', A: 5, L: 380, a: [[-16, 52.5], [-18, 48.5], [-23, 44.5], [-30, 41.5], [-37, 40]], b: [[4, 55.5], [1, 51], [-4, 46.5], [-12, 42.5], [-22, 40]] },
        { id: 'w', k: 'w', A: 4, L: 380, a: [[-16, 52.5], [-11, 51], [-6, 48.5], [-3, 46]], b: [[4, 55.5], [8, 53.6], [12, 50.4], [14.4, 47.4]] },
        { id: 'tr', k: 'tr', A: 3.2, L: 230, a: [[-27, 54.6], [-30, 51.4], [-34, 48]], b: [[-12.5, 58.6], [-14, 54], [-18.5, 49.6]] },
      ], air: [['c', 1], ['w', 0]] },
    high: { n: 'Winter high', s: 'Fog, stratus, light winds', d: 9, mon: 'DEC', base: 1017, T: [2, -0.42, -0.24, 3, 3, -3],
      C: [{ k: 'H', id: 'H', a: [12, 50.4], b: [16, 50], d: [25, 24], s: [1300, 880] }, { k: 'L', id: 'L', a: [-21, 65.5], b: [-8, 69], d: [-40, -40], s: [900, 800] }, { k: 'L', id: 'L2', a: [20, 35.5], b: [24, 35.5], d: [-16, -15], s: [620, 480] }],
      fr: [{ id: 'c', k: 'c', A: 4, L: 360, a: [[-18, 65], [-19, 60], [-25, 55], [-34, 51]], b: [[-1, 66.5], [-3, 61.5], [-9, 56.5], [-20, 52]] }], air: [['c', 1]] },
    flat: { n: 'Summer heat', s: 'Flat pressure and thunderstorms', d: 18, mon: 'JUL', base: 1015, T: [22, -0.5, 0.05, 5, 2, -4],
      C: [{ k: 'H', id: 'H1', a: [-29, 41], b: [-28, 42], d: [12, 12], s: [950, 700] }, { k: 'L', id: 'L', a: [-4, 39.5], b: [-3.5, 40], d: [-6, -7], s: [430, 380] }, { k: 'H', id: 'H2', a: [19, 60], b: [21, 60], d: [9, 9], s: [850, 620] }, { k: 'L', id: 'L2', a: [-19, 61], b: [-10, 62], d: [-15, -14], s: [750, 600] }, { k: 'H', id: 'H3', a: [22, 38], b: [22, 38], d: [2.5, 2.5], s: [700, 420] }],
      fr: [{ id: 'c', k: 'c', A: 2.2, L: 300, a: [[-17, 60.4], [-14, 55.5], [-14, 50], [-17, 45]], b: [[-6, 61.4], [-1.5, 56], [-2.5, 50.6], [-7, 45.4]] },
        { id: 'sq', k: 'sq', A: 1.6, L: 120, on: 11, a: [[-6.5, 48.6], [-5.5, 46], [-5, 43.4]], b: [[11, 53], [12, 49.8], [11.4, 46.8]] }], air: [['c', 1]] },
    lee: { n: 'Cold outbreak', s: 'Northerly flow and a Genoa low', d: 12, mon: 'MAR', base: 1015, T: [4, -0.5, -0.05, 4, 6, -3],
      C: [{ k: 'H', id: 'H', a: [-18, 51], b: [-13, 50], d: [24, 25], s: [1050, 900] }, { k: 'L', id: 'L', a: [8.6, 44], b: [15, 42.4], d: [-9, -15], s: [420, 380] }, { k: 'L', id: 'L2', a: [22, 61], b: [28, 60], d: [-28, -28], s: [900, 760] }],
      fr: [{ id: 'c1', k: 'c', A: 3, L: 330, a: [[22, 61], [21.5, 55.5], [17.5, 50.6], [13, 47.2], [8.6, 44]], b: [[28, 60], [31, 53.5], [28.5, 48], [22.5, 44.4], [15, 42.4]] },
        { id: 'c2', k: 'c', A: 3, L: 330, a: [[8.6, 44], [5, 41], [0, 38], [-7, 36]], b: [[15, 42.4], [13.4, 37.8], [9, 34], [2, 31.4]] },
        { id: 'w', k: 'w', A: 2.2, L: 300, a: [[8.6, 44], [12.6, 43.6], [17, 41.6]], b: [[15, 42.4], [19.6, 42.2], [24.6, 40]] },
        { id: 'tr', k: 'tr', A: 2.8, L: 210, a: [[4, 65], [2, 61], [-1, 57.4]], b: [[13, 57], [10.6, 53], [6.8, 49.6]] }], air: [['c2', 1], ['c1', 1]] },
  };
  for (const s in SCN) { const Z = SCN[s]; Z.id = s; Z.f = {}; for (const f of Z.fr) { Z.f[f.id] = f; f.pa = f.a.map(p => proj(p[0], p[1])); f.pb = f.b.map(p => proj(p[0], p[1])); } for (const c of Z.C) { c.pa = proj(...c.a); c.pb = proj(...c.b); } }

  /* ---------- Fronten: Verlauf zur Zeit t und Abstand eines Orts (km, vorne positiv) ---------- */
  const FC = new Map(), line = (f, t) => { const key = f.pa[0][0] + '|' + f.k + f.id + '|' + t.toFixed(3); let r = FC.get(key); if (!r) { const u = t / 24; r = curve(f.pa.map((p, i) => [mix(p[0], f.pb[i][0], u), mix(p[1], f.pb[i][1], u)]), 6); if (FC.size > 400) FC.clear(); FC.set(key, r); } return r; };
  function near(P, x, n) {
    let b = 1e18, bi = 0, bu = 0; for (let i = 0; i < P.length - 1; i++) { const a = P[i], c = P[i + 1], dx = c[0] - a[0], dn = c[1] - a[1], u = cl(((x - a[0]) * dx + (n - a[1]) * dn) / (dx * dx + dn * dn), 0, 1), ex = a[0] + dx * u - x, en = a[1] + dn * u - n, d = ex * ex + en * en; if (d < b) { b = d; bi = i; bu = u; } }
    const a = P[bi], c = P[bi + 1], dx = c[0] - a[0], dn = c[1] - a[1], l = Math.hypot(dx, dn); return { d: Math.sqrt(b), s: (dx * (n - a[1]) - dn * (x - a[0]) >= 0 ? 1 : -1) * Math.sqrt(b), u: (bi + bu) / (P.length - 1), p: [a[0] + dx * bu, a[1] + dn * bu], dir: [dx / l, dn / l] };
  }
  const live = (f, t) => f.on === undefined || t >= f.on, amp = (f, t) => f.A * (f.on === undefined ? 1 : ss(f.on, f.on + 2.5, t));
  // Geschwindigkeit der Front quer zu sich selbst an der Stelle u (0 … 1), in Knoten
  function frontSpeed(f, t, u) { const P = line(f, t), i = Math.round(u * (P.length - 1)), Q = line(f, Math.min(24, t + 1)), p = P[i], q = near(Q, p[0], p[1]); const k = Math.min(24, t + 1) - t; return q.d / scale(p[0], p[1]) / k / NM; }

  /* ---------- Druck auf Meereshöhe (hPa) ---------- */
  const at = (c, t) => { const u = t / 24; return [mix(c.pa[0], c.pb[0], u), mix(c.pa[1], c.pb[1], u)]; };
  function pres(s, t, x, n, noFr) {
    const Z = SCN[s]; let p = Z.base; for (const c of Z.C) { const q = at(c, t), a = (x - q[0]) / c.s[0], b = (n - q[1]) / c.s[1]; p += mix(c.d[0], c.d[1], t / 24) * Math.exp(-0.5 * (a * a + b * b)); }
    if (noFr) return p; let k = 0; for (const f of Z.fr) { if (!live(f, t)) continue; const q = near(line(f, t), x, n), free = f.k === 'tr' || f.k === 'sq', w = (free ? ss(-0.02, 0.2, q.u) : 1) * (f.k === 'o' ? 1 : 1 - ss(0.72, 1.0, q.u) * 0.7); const v = amp(f, t) * w * Math.exp(-q.d / f.L); k += v * v * v; } return p - Math.cbrt(k);
  }
  const G = { nx: 181, ny: 145 }; const GC = new Map();
  function grid(s, t) { const k = s + t.toFixed(3); let A = GC.get(k); if (A) return A; A = new Float32Array(G.nx * G.ny); for (let j = 0; j < G.ny; j++) for (let i = 0; i < G.nx; i++) A[j * G.nx + i] = pres(s, t, -XW + i / (G.nx - 1) * 2 * XW, NW - j / (G.ny - 1) * 2 * NW); if (GC.size > 12) GC.clear(); GC.set(k, A); return A; }
  // Mitte eines Hochs oder Tiefs: von der Vorgabe aus dem Druck nach bis zum tiefsten oder höchsten Punkt
  function centre(s, c, t) { let q = at(c, t), g = c.k === 'L' ? 1 : -1, st = 160, v = pres(s, t, q[0], q[1]) * g; while (st > 4) { let m = null; for (let a = 0; a < 8; a++) { const x = q[0] + st * Math.cos(a * Math.PI / 4), n = q[1] + st * Math.sin(a * Math.PI / 4), w = pres(s, t, x, n) * g; if (w < v - 1e-6) { v = w; m = [x, n]; } } if (m) q = m; else st /= 2; } return { p: q, hpa: v * g }; }

  /* ---------- Isobaren: verkettete Linien ---------- */
  function contours(A, lv) {
    const nx = G.nx, ny = G.ny, E = new Map(), pt = [], key = (i, j, h) => (j * nx + i) * 2 + h, X = i => -XW + i / (nx - 1) * 2 * XW, N = j => NW - j / (ny - 1) * 2 * NW;
    const cut = (i, j, h) => { const k = key(i, j, h); if (!E.has(k)) { const a = A[j * nx + i], b = h ? A[(j + 1) * nx + i] : A[j * nx + i + 1], u = (lv - a) / (b - a); E.set(k, pt.length); pt.push({ p: h ? [X(i), N(j + u)] : [X(i + u), N(j)], l: [] }); } return E.get(k); };
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = A[j * nx + i] > lv, b = A[j * nx + i + 1] > lv, c = A[(j + 1) * nx + i + 1] > lv, d = A[(j + 1) * nx + i] > lv, S = []; if (a !== b) S.push(cut(i, j, 0)); if (b !== c) S.push(cut(i + 1, j, 1)); if (c !== d) S.push(cut(i, j + 1, 0)); if (d !== a) S.push(cut(i, j, 1)); for (let q = 0; q + 1 < S.length; q += 2) { pt[S[q]].l.push(S[q + 1]); pt[S[q + 1]].l.push(S[q]); } }
    const seen = new Uint8Array(pt.length), R = [], walk = i0 => { const L = []; let i = i0; while (i >= 0 && !seen[i]) { seen[i] = 1; L.push(pt[i].p); i = pt[i].l.find(k => !seen[k]); if (i === undefined) i = -1; } return L; };
    pt.forEach((q, i) => { if (!seen[i] && q.l.length === 1) R.push({ P: walk(i), closed: false }); }); pt.forEach((q, i) => { if (!seen[i]) { const P = walk(i); if (P.length > 3) R.push({ P, closed: true }); } }); return R.filter(r => r.P.length > 2);
  }

  /* ---------- Wind aus den Isobaren ----------
     geostrophisch: V = (dp/dn) / (rho f). Über 2000 ft mit der Krümmung (Gradientwind). Am Boden bremst die Reibung:
     Land 50 % und 30° zum tiefen Druck gedreht, Meer 70 % und 10° (Prüfungswerte). */
  const RHO = 1.225, fc = lat => 2 * 7.2921e-5 * Math.sin(lat * D);
  const geoKt = (hpaPerKm, lat) => hpaPerKm * 0.1 / (RHO * fc(lat)) / KT;                             // hPa je wahrem km → kt
  const spacing = (kt, lat, dp) => (dp || 4) * 0.1 / (kt * KT * RHO * fc(lat));                       // Abstand der Isobaren (km)
  let water = null;                                                                                    // im Browser: Meer aus der Höhenkarte
  const vec = (sp, to) => [sp * Math.sin(to * D), sp * Math.cos(to * D)], deg = (u, v) => ((Math.atan2(u, v) / D) % 360 + 360) % 360;
  function wind(s, t, x, n, sea) {
    const h = 25, px = (pres(s, t, x + h, n) - pres(s, t, x - h, n)) / (2 * h), pn = (pres(s, t, x, n + h) - pres(s, t, x, n - h)) / (2 * h), k = scale(x, n), g = Math.hypot(px, pn) * k, lat = unproj(x, n)[1], vg = geoKt(g, lat);
    // tiefer Druck links: Wind = Gradient (zum hohen Druck) um 90° nach links gedreht
    const ux = -pn / (Math.hypot(px, pn) || 1e-9), un = px / (Math.hypot(px, pn) || 1e-9);
    // Krümmung aus dem glatten Feld, damit der Knick an der Front keine Rolle spielt; positiv = zyklonal
    const q = 70, dir = (a, b) => { const e = 30, gx = pres(s, t, a + e, b, 1) - pres(s, t, a - e, b, 1), gn = pres(s, t, a, b + e, 1) - pres(s, t, a, b - e, 1); return Math.atan2(gx, -gn); };
    let dth = dir(x + ux * q, n + un * q) - dir(x - ux * q, n - un * q); dth = Math.atan2(Math.sin(dth), Math.cos(dth)); const K = cl(dth / (2 * q) * k / 1000, -1 / 4e5, 1 / 3e5), f = fc(lat), V0 = vg * KT;
    // Gradientwind: K V² + f V = f Vg
    const disc = f * f + 4 * K * f * V0, V = Math.abs(K) < 1e-9 ? V0 : disc < 0 ? Math.min(2 * V0, -f / (2 * K)) : (-f + Math.sqrt(disc)) / (2 * K), gr = Math.max(0, V) / KT;
    const nr = north(x, n), to = deg(ux, un), from = ((to + 180 - nr) % 360 + 360) % 360, wet = sea === undefined ? (water ? water(x, n) : false) : sea, fac = wet ? 0.7 : 0.5, back = wet ? 10 : 30;
    return { g, geo: vg, kt: gr, from, to, sfc: gr * fac, sfrom: ((from - back) % 360 + 360) % 360, sto: to - back, wet, lat, sp: 4 / Math.max(g, 1e-5), K, up: [px / (Math.hypot(px, pn) || 1e-9), pn / (Math.hypot(px, pn) || 1e-9)] };
  }

  /* ---------- Luftmasse und Temperatur ---------- */
  function airLine(s, t) { const Z = SCN[s]; let P = []; for (const [id, rev] of Z.air) { let q = line(Z.f[id], t); if (rev) q = q.slice().reverse(); P = P.concat(P.length ? q.slice(1) : q); } const a = P[0], b = P[1], c = P[P.length - 1], d = P[P.length - 2], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - d[0], c[1] - d[1]); return [[a[0] + (a[0] - b[0]) / la * 2500, a[1] + (a[1] - b[1]) / la * 1200]].concat(P, [[c[0] + (c[0] - d[0]) / lc * 2500, c[1] + (c[1] - d[1]) / lc * 1200]]); }
  const AC = new Map(), warm = (s, t, x, n) => { const k = s + t.toFixed(3); let P = AC.get(k); if (!P) { P = airLine(s, t); if (AC.size > 60) AC.clear(); AC.set(k, P); } return ss(-160, 25, -near(P, x, n).s); };
  function temp(s, t, x, n, sea) { const T = SCN[s].T, q = unproj(x, n), w = warm(s, t, x, n), wet = sea === undefined ? (water ? water(x, n) : false) : sea, east = cl(q[0], 0, 32); return T[0] + T[1] * (q[1] - 50) + (wet ? 0 : T[2] * east) + (wet ? 0.6 : T[3]) * Math.cos((t - 14.5) / 24 * 2 * Math.PI) * (wet ? 0.3 : 0.8) + mix(T[5], T[4], w) * (wet ? 0.7 : 1); }

  /* ---------- Himmel: Flecken { x, n (km um 00 UTC), v: km/h, rx, ry, a, b, t (km), d, k: 0 Quellwolke 1 Schicht 2 Cirrus, c: Art, m: 0 fest, 1 Nebel mit Tagesgang, 2 Gewitter mit Tagesgang } ---------- */
  const fogF = t => cl(1 - 0.62 * ss(9, 14.5, t) + 0.5 * ss(17.5, 23, t), 0, 1), cvF = t => ss(9.5, 15.5, t) * (1 - 0.75 * ss(20, 24, t));
  const SKY = {};
  function sky(s) {
    if (SKY[s]) return SKY[s]; const Z = SCN[s], R = []; let sd = 11 + Object.keys(SCN).indexOf(s) * 31;
    const add = (p, v, rx, ry, a, b, t, d, k, c, m) => R.push({ x: p[0], n: p[1], v, rx, ry, a, b, t, d, k, c, m: m || 0 });
    // Streifen entlang einer Front: von s0 bis s1 km vor der Linie
    const strip = (id, s0, s1, st, dn, fn) => { const f = Z.f[id], A = curve(f.pa, 24), B = curve(f.pb, 24), r = rng(sd++ * 97); let L = 0; const cum = [0]; for (let i = 1; i < A.length; i++) cum.push(L += Math.hypot(B[i][0] - B[i - 1][0], B[i][1] - B[i - 1][1]));
      for (let q = 0; q <= L + 1; q += st) for (let o = s0; o <= s1; o += dn) { const w = cl(q + (r() - 0.5) * st * 0.7, 0, L); let i = 0; while (i < cum.length - 2 && cum[i + 1] < w) i++; const u = (w - cum[i]) / (cum[i + 1] - cum[i] || 1), off = o + (r() - 0.5) * dn * 0.7, pos = P => { const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [mix(a[0], b[0], u) - (b[1] - a[1]) / l * off, mix(a[1], b[1], u) + (b[0] - a[0]) / l * off, Math.atan2(b[1] - a[1], b[0] - a[0])]; }, p = pos(A), e = pos(B); fn({ p, v: [(e[0] - p[0]) / 24, (e[1] - p[1]) / 24], off, u: w / L, r, a: e[2] }); } };
    const area = (P, mv, gap, fn, keep) => { const Q = P.map(p => proj(p[0], p[1])), r = rng(sd++ * 97), xs = Q.map(p => p[0]), ns = Q.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), n0 = Math.min(...ns), n1 = Math.max(...ns), H = []; for (let i = 0; i < 7000 && H.length < 320; i++) { const x = mix(x0, x1, r()), n = mix(n0, n1, r()); if (inPoly(Q, x, n) && !H.some(q => (q[0] - x) ** 2 + (q[1] - n) ** 2 < gap * gap)) H.push([x, n]); } for (const p of H) if (!keep || r() < keep) fn({ p: [p[0] - mv[0] * NOW, p[1] - mv[1] * NOW], v: mv, r }); };   // Gebiete gelten um 12 UTC
    const cold = (id, o) => { strip(id, -150, 10, 95, 80, q => add(q.p, q.v, 125, 105, q.a, 0.8, mix(6.6, 5.2, -q.off / 160) * o.h * mix(1, 0.75, q.u), 1 - 0.25 * q.u, 1, 'ns')); strip(id, 6, 6, 105, 50, q => add(q.p, q.v, 62 * mix(0.85, 1.15, q.r()), 58, q.a, 0.7, mix(7.6, 10, q.r()) * o.h * mix(1, 0.72, q.u), 1, 0, 'cb')); strip(id, 60, 190, 150, 110, q => add(q.p, q.v, 190, 95, q.a, 7.4, 8.8, 0.55, 2, 'ci')); };
    const warmF = (id, k) => { strip(id, 20, 260 * k, 110, 85, q => add(q.p, q.v, 135, 110, q.a, 0.5, mix(5.6, 6.8, q.off / 280), 1, 1, 'ns')); strip(id, 330 * k, 520 * k, 130, 105, q => add(q.p, q.v, 150, 120, q.a, 2.2 + q.off / k / 190, 6.9, 0.72, 1, 'as')); strip(id, 480 * k, 800 * k, 170, 130, q => add(q.p, q.v, 235, 130, q.a, 7.4, 8.9, 0.85, 2, 'cs')); strip(id, 880 * k, 1060 * k, 210, 150, q => add(q.p, q.v, 250, 95, q.a + 0.5, 8.0, 9.3, 0.5 * mix(0.7, 1.1, q.r()), 2, 'ci')); };
    if (s === 'west') {
      cold('c', { h: 1 }); warmF('w', 1); strip('o', -90, 90, 95, 85, q => add(q.p, q.v, 125, 105, q.a, 0.6, 6.4 - 2 * (1 - q.u), 1, 1, 'ns')); strip('o', 130, 330, 140, 110, q => add(q.p, q.v, 170, 120, q.a, 3.4, 6.4, 0.6, 1, 'as'));
      area([[-7.5, 51.5], [0, 49.6], [4, 47], [3, 44], [-6, 43.4], [-15, 42], [-13, 46]], [52, 14], 118, q => add(q.p, q.v, 135, 115, q.r() * 3, 0.25, 1.0, 0.85, 1, 'st'));
      area([[-38, 58], [-24, 61], [-14, 57.6], [-12.6, 53], [-17, 48], [-25, 44.6], [-38, 45]], [46, 14], 150, q => { const w = mix(34, 58, q.r()), h = q.r(); add(q.p, q.v, w, w, 0, 0.7, mix(2.4, 5.6, h * h), 0.95, 0, 'cu'); }, 0.85); area([[-8, 42], [2, 42], [6, 38], [2, 34], [-10, 34], [-14, 38]], [10, 2], 190, q => add(q.p, q.v, 34, 34, 0, 1.0, 1.9, 0.85, 0, 'cu'), 0.7); strip('tr', -10, 30, 105, 60, q => add(q.p, q.v, 60, 56, 0, 0.7, mix(5.4, 7.6, q.r()), 1, 0, 'cb'));
      area([[12, 67], [28, 64], [34, 50], [26, 43], [17, 47], [17, 56]], [14, 4], 165, q => add(q.p, q.v, 120, 100, 0, 0.7, 1.5, 0.45, 1, 'sc'), 0.7);
    } else if (s === 'high') {
      cold('c', { h: 0.95 }); const fog = (P, t, g) => area(P, [0, 0], g || 78, q => add(q.p, q.v, 100, 86, q.r() * 3, 0, t * mix(0.85, 1.1, q.r()), 0.95, 1, 'fg', 1));
      fog([[5.8, 46.2], [7.4, 47.6], [9.8, 48.2], [13.4, 48.8], [13, 47.9], [9.6, 47.4], [7, 46.5]], 0.55, 66); fog([[7.4, 45], [9, 45.7], [13, 45.8], [12.6, 44.5], [9, 44.7]], 0.4, 62); fog([[10.6, 51.4], [18, 53], [24, 52.6], [23, 50.2], [16, 49.6], [11, 50]], 0.5, 88); fog([[0, 47.4], [2, 49.2], [5, 49.4], [4.6, 47], [1.6, 46]], 0.4, 78);
      area([[2, 51.6], [6, 53.8], [12, 54.6], [20, 54.6], [15, 53.2], [7, 51.4]], [4, 0], 118, q => add(q.p, q.v, 130, 105, 0, 0.35, 0.95, 0.75, 1, 'st')); area([[14, 40], [22, 41], [29, 38], [28, 33], [18, 32], [13, 35]], [4, 2], 135, q => { const w = mix(38, 60, q.r()), h = q.r(); add(q.p, q.v, w, w, 0, 0.7, mix(3, 8.6, h), 1, 0, h > 0.6 ? 'cb' : 'cu'); }, 0.85); area([[17, 39], [24, 39], [26, 35], [19, 34]], [4, 2], 130, q => add(q.p, q.v, 140, 120, 0, 1.2, 5, 0.75, 1, 'as'));
      area([[-10, 45], [-4, 47], [0, 44], [-4, 42]], [14, 5], 230, q => add(q.p, q.v, 260, 90, 0.4, 8, 9, 0.5, 2, 'ci')); area([[-28, 52], [-12, 53], [-8, 50], [-14, 42], [-30, 42]], [14, 8], 160, q => add(q.p, q.v, 120, 105, 0, 0.8, 1.6, 0.6, 1, 'sc'), 0.75); area([[4, 62], [12, 60], [28, 62], [30, 56], [16, 57], [6, 58]], [16, 4], 150, q => add(q.p, q.v, 125, 105, 0, 0.7, 1.5, 0.6, 1, 'sc'), 0.8);
    } else if (s === 'flat') {
      cold('c', { h: 0.72 }); strip('sq', 0, 0, 88, 40, q => { add(q.p, q.v, 72, 64, 0, 0.9, mix(10.4, 12.4, q.r()), 1, 0, 'cb', 2); }); strip('sq', -150, -60, 130, 90, q => add(q.p, q.v, 140, 100, q.a, 3.6, 9.4, 0.7, 1, 'as', 2));
      const hot = (P, g, mv) => area(P, mv || [6, 5], g || 130, q => { const w = mix(38, 60, q.r()); add(q.p, q.v, w, w, 0, 1.2, mix(7.5, 12, q.r()), 1, 0, 'cb', 2); }, 0.7); hot([[6, 44.4], [7, 46.6], [11, 47.6], [15, 47.6], [14, 46], [9, 45.6]], 118); hot([[1, 43], [3.6, 45.8], [5, 44.4], [3, 42.6]], 125); hot([[15, 50.4], [20, 50.6], [26, 47.6], [24, 45], [19, 48.6]], 165);
      area([[-6, 51], [8, 54], [24, 55], [27, 46], [16, 43], [4, 47]], [10, 4], 190, q => { const w = mix(26, 40, q.r()); add(q.p, q.v, w, w, 0, 1.1, 2.3, 0.85, 0, 'cu', 0); }, 0.7); area([[-34, 58], [-20, 58], [-16, 48], [-20, 44], [-32, 48]], [18, 4], 165, q => add(q.p, q.v, 120, 105, 0, 0.7, 1.5, 0.6, 1, 'sc'), 0.75);
    } else {
      cold('c1', { h: 0.95 }); cold('c2', { h: 0.85 }); warmF('w', 0.62); strip('tr', -20, 40, 100, 60, q => add(q.p, q.v, 62, 58, 0, 0.6, mix(4.6, 6.6, q.r()), 1, 0, 'cb'));
      area([[7, 46.7], [9.6, 47.6], [13.6, 47.9], [15.4, 47.4], [12, 46.9], [9, 46.4]], [0, 0], 72, q => add(q.p, q.v, 95, 80, 0, 0.6, 5, 1, 1, 'ns')); area([[7.6, 45.4], [12, 46], [15, 43.6], [12.6, 41.6], [8.6, 43]], [26, -7], 105, q => add(q.p, q.v, 125, 110, 0, 0.7, 6.2, 0.9, 1, 'ns'));
      area([[-8, 63], [12, 66], [18, 60], [13, 52], [8, 49.6], [0, 50.4], [-4, 56]], [14, -34], 150, q => { const w = mix(34, 56, q.r()), h = q.r(); add(q.p, q.v, w, w, 0, 0.6, mix(2.4, 5.4, h * h), 0.95, 0, 'cu'); }, 0.85); area([[-28, 56], [-10, 56], [-4, 48], [-8, 42], [-28, 42]], [8, -6], 160, q => add(q.p, q.v, 125, 105, 0, 0.9, 1.7, 0.6, 1, 'sc'), 0.75); area([[18, 47], [32, 50], [34, 42], [24, 36], [19, 40]], [22, 6], 170, q => add(q.p, q.v, 220, 110, 0.5, 7.6, 8.8, 0.65, 2, 'ci'), 0.7);
    }
    return SKY[s] = R;
  }
  const modT = (q, t) => q.m === 2 ? (q.k === 0 ? q.b + (q.t - q.b) * (0.12 + 0.88 * cvF(t)) : q.t) : q.t, modD = (q, t) => q.m === 1 ? q.d * fogF(t) : q.m === 2 ? q.d * ss(0.02, q.k ? 0.6 : 0.2, cvF(t)) : q.d;
  // Was steht über einem Ort? Dieselbe Rechnung wie auf der Grafikkarte, dazu die Quellwolken der Umgebung
  function above(s, t, x, n) {
    const o = { lay: 0, st: 0, fg: 0, as: 0, ns: 0, ci: 0, cs: 0, cu: 0, cut: 0, cb: 0, cbt: 0, sc: 0, amt: 0, b: 99, asb: 9, fgt: 0, anv: 0 };
    for (const q of sky(s)) { const dx = x - q.x - q.v[0] * t, dn = n - q.n - q.v[1] * t; if (Math.abs(dx) > 330 || Math.abs(dn) > 330) continue; const c = Math.cos(q.a), e = Math.sin(q.a), r = Math.hypot((dx * c + dn * e) / q.rx, (-dx * e + dn * c) / q.ry), d = modD(q, t) * (1 - ss(0.25, 1, r)), top = modT(q, t);
      if (q.k === 0) { const R = Math.hypot(dx, dn); if (modD(q, t) > 0.3 && R < 200) o.amt += Math.min(1, (q.rx / 105) ** 2) * (1 - R / 200) * 1.3; if (d > 0.3 && top > 6.6) { o.cb = Math.max(o.cb, d); o.cbt = Math.max(o.cbt, top); } else if (d > 0.3) { o.cu = Math.max(o.cu, d); } if (modD(q, t) > 0.3 && R < 150) { o.cut = Math.max(o.cut, top); if (top > 9) o.anv = 1; } }
      else if (q.k === 2) o[q.c] = Math.max(o[q.c], d); else { o[q.c] = Math.max(o[q.c], d); if (q.c === 'as' && d > 0.2) o.asb = Math.min(o.asb, q.b); if (q.c === 'fg') o.fgt = Math.max(o.fgt, top); } }
    return o;
  }

  /* ---------- Stationen ---------- */
  const STN = [['Reykjavik', -21.9, 64.1], ['Thorshavn', -6.8, 62, 1], ['Stornoway', -6.3, 58.2], ['Shannon', -8.9, 52.7], ['London', -0.5, 51.5], ['Brest', -4.4, 48.4], ['Bordeaux', -0.7, 44.8], ['Paris', 2.5, 48.8], ['Lyon', 5.1, 45.7], ['Zurich', 8.5, 47.5], ['Madrid', -3.6, 40.5], ['Lisbon', -9.1, 38.8], ['A Coruña', -8.4, 43.3], ['Palma', 2.7, 39.6, 1], ['Amsterdam', 4.8, 52.3], ['Berlin', 13.5, 52.4], ['Bergen', 5.2, 60.3], ['Stockholm', 18, 59.4], ['Gothenburg', 12.2, 57.7], ['Helsinki', 25, 60.3], ['Bodø', 14.4, 67.3], ['Riga', 24, 56.9], ['Warsaw', 21, 52.2], ['Vienna', 16.6, 48.1], ['Rome', 12.2, 41.8], ['Belgrade', 20.3, 44.8], ['Athens', 23.9, 37.9], ['Bucharest', 26.1, 44.6], ['Kyiv', 30.5, 50.4], ['Istanbul', 28.8, 41], ['Tunis', 10.2, 36.8], ['Algiers', 3.2, 36.7], ['Casablanca', -7.6, 33.4], ['Azores', -25.7, 37.7, 1], ['Madeira', -16.8, 32.7, 1], ['Milan', 9.3, 45.4], ['Cagliari', 9, 39.2, 1],
    ['Ship A', -18.5, 57.4, 2], ['Ship B', -14.6, 52.4, 2], ['Ship C', -22, 49, 2], ['Ship D', -15.4, 46.6, 2], ['Ship E', -30, 53.6, 2], ['Ship F', -25.4, 43.6, 2], ['Ship G', 3, 56.4, 2], ['Ship H', -14.6, 41.4, 2], ['Ship J', -31.6, 47.4, 2], ['Ship K', 18.4, 37.4, 2]].map(([n, lon, lat, sea]) => { const p = proj(lon, lat); return { n, lon, lat, x: p[0], y: p[1], sea: !!sea, ship: sea === 2 }; });
  const WW = { 0: 'No significant weather', 10: 'Mist', 20: 'Drizzle in the last hour', 21: 'Rain in the last hour', 22: 'Snow in the last hour', 25: 'Shower in the last hour', 28: 'Fog in the last hour', 29: 'Thunderstorm in the last hour', 41: 'Fog patches', 45: 'Fog, sky not visible', 51: 'Light drizzle, continuous', 53: 'Moderate drizzle, continuous', 61: 'Light rain, continuous', 63: 'Moderate rain, continuous', 65: 'Heavy rain, continuous', 71: 'Light snow, continuous', 73: 'Moderate snow, continuous', 80: 'Light rain shower', 81: 'Moderate or heavy rain shower', 85: 'Light snow shower', 86: 'Moderate or heavy snow shower', 95: 'Thunderstorm with rain', 96: 'Thunderstorm with hail' };
  const CLN = ['No low cloud', 'Small cumulus', 'Towering cumulus', 'Cumulonimbus without anvil', 'Stratocumulus from cumulus', 'Stratocumulus', 'Stratus', 'Ragged stratus in bad weather', 'Cumulus and stratocumulus', 'Cumulonimbus with anvil'], CMN = ['No middle cloud', 'Thin altostratus', 'Thick altostratus or nimbostratus', 'Thin altocumulus', 'Patches of altocumulus', 'Altocumulus spreading', 'Altocumulus from cumulus', 'Altocumulus in layers', 'Altocumulus with turrets', 'Chaotic altocumulus'], CHN = ['No high cloud', 'Cirrus threads', 'Dense cirrus', 'Cirrus from an anvil', 'Cirrus hooks, spreading', 'Cirrostratus, spreading', 'Cirrostratus, high in the sky', 'Cirrostratus over the whole sky', 'Cirrostratus, not spreading', 'Cirrocumulus'];
  const AN = ['Rising, then falling', 'Rising, then steady', 'Rising', 'Falling, then rising', 'Steady', 'Falling, then rising', 'Falling, then steady', 'Falling', 'Rising, then falling'];
  const NN = ['clear sky', '1 okta', '2 oktas', '3 oktas', '4 oktas', '5 oktas', '6 oktas', '7 oktas', 'overcast', 'sky not visible'];
  const wet = w => (w >= 50 && w < 100);
  function weather(s, t, x, n, sea, T) {
    const o = above(s, t, x, n), sn = T < 1.2; let w = 0;
    if (o.cb > 0.38) w = o.cbt > 8.6 && !sn ? (o.cbt > 11 ? 96 : 95) : sn ? 86 : 81; else if (o.cu > 0.5 && o.cut > 3.2) w = sn ? 85 : 80;
    else if (o.ns > 0.42) w = o.ns > 0.85 ? (sn ? 73 : 63) : sn ? 71 : 61; else if (o.fg > 0.45) w = 45; else if (o.st > 0.5) w = 51; else if (o.fg > 0.18 || o.st > 0.3) w = 10; return [w, o];
  }
  const hCode = km => { const m = km * 1000; return m < 50 ? 0 : m < 100 ? 1 : m < 200 ? 2 : m < 300 ? 3 : m < 600 ? 4 : m < 1000 ? 5 : m < 1500 ? 6 : m < 2000 ? 7 : m < 2500 ? 8 : 9; };
  const HTX = ['0–50 m', '50–100 m', '100–200 m', '200–300 m', '300–600 m', '600–1000 m', '1000–1500 m', '1500–2000 m', '2000–2500 m', 'above 2500 m or none'];
  const visOf = w => w === 45 ? 300 : w === 41 ? 900 : w === 10 ? 3000 : w === 96 ? 2500 : w === 95 ? 4000 : w === 73 ? 1000 : w === 71 ? 2500 : w === 86 ? 1200 : w === 85 ? 4000 : w === 63 ? 5000 : w === 65 ? 2500 : w === 61 ? 8000 : w === 53 ? 1800 : w === 51 ? 3500 : w === 81 ? 6000 : 20000;
  const VVc = m => m < 5000 ? Math.round(m / 100) : m <= 30000 ? Math.round(m / 1000) + 50 : 80;            // Schlüssel VV
  // Vollständige Meldung an einem Ort
  function obs(s, t, x, n, sea) {
    const W = wind(s, t, x, n, sea); let T = temp(s, t, x, n, sea); const [w0, o] = weather(s, t, x, n, sea, T); let ww = w0; if (s === 'flat' && wet(w0)) T -= 7; if (o.fg > 0.18) T -= 3.5; const back = [1, 2, 3].filter(k => t - k >= -0.01).map(k => weather(s, t - k, x, n, sea, T)[0]);
    if (!wet(w0) && w0 !== 45 && back[0]) { const b = back[0]; if (b >= 95) ww = 29; else if (b >= 80) ww = 25; else if (b >= 70) ww = 22; else if (b >= 60) ww = 21; else if (b >= 50 && w0 !== 10) ww = 20; }
    const cbN = o.cb > 0.38 || (o.cut > 6.6 && o.amt > 0.1), nsN = o.ns > 0.3; let CL = 0, CM = 0, CH = 0, Nl = 0, b = 9;
    if (o.fg > 0.45) { /* Himmel nicht sichtbar */ } else {
      if (cbN) { CL = o.cut > 9 ? 9 : 3; Nl = cl(Math.round(2 + 5 * o.amt), 2, 7); b = 0.7; } else if (o.cut > 3.6 && o.amt > 0.08) { CL = 2; Nl = cl(Math.round(1 + 5 * o.amt), 1, 6); b = 0.75; } else if (nsN) { CL = 7; Nl = 6; b = 0.35; } else if (o.st > 0.2) { CL = 6; Nl = cl(Math.round(8 * ss(0.05, 0.55, o.st)), 3, 8); b = 0.27; } else if (o.fg > 0.18) { CL = 6; Nl = 5; b = 0.15; } else if (o.sc > 0.12) { CL = 5; Nl = cl(Math.round(9 * ss(0.05, 0.5, o.sc)), 2, 7); b = 0.8; } else if (o.amt > 0.06) { CL = 1; Nl = cl(Math.round(1 + 4 * o.amt), 1, 4); b = 1.1; }
      if (nsN || o.as > 0.5) CM = 2; else if (o.as > 0.15) CM = 1; if (Nl < 7 && !(CM === 2)) { if (o.anv) CH = 3; else if (o.cs > 0.55) CH = 7; else if (o.cs > 0.15) CH = 5; else if (o.ci > 0.12) CH = 1; }
    }
    if (ww >= 60 && ww < 80 && CL && CL !== 7) { CL = 7; Nl = Math.max(Nl, 5); b = 0.35; CM = 2; CH = 0; }                                 // Dauerregen und -schnee fallen aus Nimbostratus
    const N = o.fg > 0.45 ? 9 : wet(ww) && ww < 80 && ww !== 51 ? 8 : cl(Math.max(Nl, CM === 2 ? 8 : CM === 1 ? 6 : 0, CH === 7 ? 8 : CH === 5 ? 6 : CH ? 3 : 0), ww >= 80 && wet(ww) ? 5 : 0, 8);
    const hum = ww === 45 ? 0 : wet(ww) ? 1 : o.st > 0.2 || w0 === 10 ? 1.2 : nsN ? 2 : mix(6, 3.2, warm(s, t, x, n)) + (s === 'flat' ? 8 : 0) + (sea ? -1.6 : 0), t0 = Math.max(0, t - 3), t3 = t0 + 3, p = pres(s, t, x, n), p1 = pres(s, t3 - 1.5, x, n), p0 = pres(s, t0, x, n), pe = pres(s, t3, x, n), pp = pe - p0, d1 = p1 - p0, d2 = pe - p1;
    const a = Math.abs(pp) < 0.15 && Math.abs(d1) < 0.2 ? 4 : d1 < -0.15 && d2 > 0.15 ? (pp > 0 ? 3 : 5) : d1 > 0.15 && d2 < -0.15 ? (pp >= 0 ? 0 : 8) : pp > 0 ? (d2 < d1 * 0.25 ? 1 : 2) : d2 > d1 * 0.25 ? 6 : 7;
    let W1 = 0; for (const k of back) { const c = k >= 95 ? 9 : k >= 80 ? 8 : k >= 70 ? 7 : k >= 60 ? 6 : k >= 50 ? 5 : k === 45 ? 4 : 0; W1 = Math.max(W1, c); } if (!W1 && N > 4) W1 = 2;
    if (o.fg > 0.18) W.sfc *= 0.35;                                                    // Kaltluft im Nebel liegt still, der Wind weht darüber
    const calm = W.sfc < 1.5; return { N, dd: calm ? 0 : Math.round(W.sfrom / 10) * 10 || 360, ff: calm ? 0 : Math.max(2, Math.round(W.sfc)), T: Math.round(T) + 0, Td: Math.round(T - hum) + 0, p: Math.round(p * 10) / 10, a, pp: Math.round(pp * 10) + 0, ww, W1, CL, CM, CH, Nh: Nl || (CM ? N : 0), h: ww === 45 ? 0 : hCode(b), vis: visOf(ww), W, sea: !!sea };
  }
  const ppp = p => String(Math.round(p * 10) % 1000).padStart(3, '0'), fromPpp = c => { const v = +c / 10; return v < 50 ? 1000 + v : 900 + v; };
  // Federn: Dreieck 50, lang 10, kurz 5
  const barb = kt => { let v = Math.round(kt / 5) * 5; const f = Math.floor(v / 50); v -= f * 50; const l = Math.floor(v / 10); return { f, l, h: v - l * 10 >= 5 ? 1 : 0 }; };
  // Ein Tag an einem Ort
  function meteo(s, x, n, sea, dt) { const R = []; for (let t = 0; t <= 24.001; t += dt || 0.5) R.push(Object.assign({ t }, obs(s, t, x, n, sea))); return R; }
  const track = (s, id) => { const c = SCN[s].C.find(q => q.id === id); return [0, 6, 12, 18, 24].map(t => Object.assign({ t }, centre(s, c, t))); };

  const kmTrue = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) / scale((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  return { RE, D, NM, NOW, XW, NW, proj, unproj, scale, north, inPoly, curve, SCN, line, near, live, frontSpeed, pres, G, grid, at, centre, contours, geoKt, spacing, fc, wind, warm, temp, sky, fogF, cvF, above, STN, WW, CLN, CMN, CHN, AN, NN, HTX, hCode, visOf, VVc, wet, obs, ppp, fromPpp, barb, meteo, track, kmTrue, cl, ss, mix, rng, deg, vec, get water() { return water; }, set water(f) { water = f; } };
})();
if (typeof module !== 'undefined') module.exports = SY;
