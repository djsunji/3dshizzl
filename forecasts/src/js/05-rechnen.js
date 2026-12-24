// Rechenkern: Karte, Läufe des Ensembles (../laeufe/*.js, aus werkzeug/laeufe.py), Mittel und Streuung, Beobachtungen und Analyse, Rechengitter,
// Lorenz-Modell, Güte der Vorhersagen. Ohne Browser ladbar (pruefen.js).
const FC = (() => {
  const RE = 6371, D = Math.PI / 180, NM = 1.852, G = 9.80665, OM = 7.2921e-5, KTS = 1.943844, FTM = 3.28084, P0 = 54, L0 = 3, XW = 3600, NW = 2880;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, ss = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const fCor = lat => 2 * OM * Math.sin(lat * D);

  /* ---------- Karte: winkeltreue Azimutalprojektion um 54° N 3° E; x nach Osten, n nach Norden (km) ---------- */
  const s0 = Math.sin(P0 * D), c0 = Math.cos(P0 * D);
  const proj = (lon, lat) => { const l = (lon - L0) * D, p = lat * D, k = 2 * RE / (1 + s0 * Math.sin(p) + c0 * Math.cos(p) * Math.cos(l)); return [k * Math.cos(p) * Math.sin(l), k * (c0 * Math.sin(p) - s0 * Math.cos(p) * Math.cos(l))]; };
  const unproj = (x, n) => { const r = Math.hypot(x, n) + 1e-9, c = 2 * Math.atan(r / 2 / RE), la = Math.asin(Math.cos(c) * s0 + n * Math.sin(c) * c0 / r); return [L0 + Math.atan2(x * Math.sin(c), r * c0 * Math.cos(c) - n * s0 * Math.sin(c)) / D, la / D]; };
  const scale = (x, n) => 1 + (x * x + n * n) / (4 * RE * RE);               // km im Bild je km in Wirklichkeit
  const north = (x, n) => { const q = unproj(x, n), p = proj(q[0], Math.min(89, q[1] + 0.05)); return Math.atan2(p[0] - x, p[1] - n) / D; };   // Richtung Nord im Bild, ° im Uhrzeigersinn
  const dist = (a, b) => { const p = a[1] * D, q = b[1] * D, h = Math.sin((q - p) / 2) ** 2 + Math.cos(p) * Math.cos(q) * Math.sin((b[0] - a[0]) * D / 2) ** 2; return 2 * RE * Math.asin(Math.sqrt(h)); };   // km, Grosskreis

  /* ---------- Wetterlagen ---------- */
  // q: Grösse der Wahrscheinlichkeitskarte (w Wind, r Regen, h Hitze), sp: Linien der 500-hPa-Fläche (m), at: Ort, bal: Ballon
  const CASES = {
    ciaran: { n: 'Storm Ciarán', s: '2 November 2023', d: 'Six days before, every run already has a deep low near the British Isles. Only the place is open.', q: 'w', sp: [5340, 5640], at: 'Brest', bal: 'Shannon' },
    darragh: { n: 'Storm Darragh', s: '7 December 2024', d: 'Until three days before, the runs do not agree where the storm will be, or how strong.', q: 'w', sp: [5280, 5580], at: 'Dublin', bal: 'Azores' },
    heat: { n: 'Heatwave', s: '1 July 2025', d: 'A large, slow high. Nearly all runs show the heat in Paris days ahead. Berlin is a different story.', q: 'h', sp: [5700, 5880], at: 'Paris', bal: 'Reykjavik' },
  };
  const Q = { w: { f: 'pw', n: 'Wind 30 kt or more', s: 'wind', u: 'kt' }, r: { f: 'pr', n: '10 mm of rain or more in 24 h', s: 'rain', u: 'mm' }, h: { f: 'ph', n: '32 °C or more', s: 'heat', u: '°C' } };
  const RUN = {}, NM_ = 50;                                                  // 50 Läufe, Index 50 = die spätere Analyse («was geschah»)
  const GX = 49, GY = 39, DX = 2 * XW / (GX - 1), UP = 3, UX = (GX - 1) * UP + 1, UY = (GY - 1) * UP + 1;
  // glatt vergrössern (Catmull-Rom), 3-fach
  const CR = []; for (let k = 0; k < UP; k++) { const u = k / UP; CR.push([-0.5 * u + u * u - 0.5 * u * u * u, 1 - 2.5 * u * u + 1.5 * u * u * u, 0.5 * u + 2 * u * u - 1.5 * u * u * u, -0.5 * u * u + 0.5 * u * u * u]); }
  function upsample(A, out) {
    const H = new Float32Array(UX * GY), O = out || new Float32Array(UX * UY);
    for (let j = 0; j < GY; j++) for (let x = 0; x < UX; x++) { const i = Math.floor(x / UP), w = CR[x % UP], b = j * GX, at = k => A[b + cl(k, 0, GX - 1)]; H[j * UX + x] = x % UP ? w[0] * at(i - 1) + w[1] * at(i) + w[2] * at(i + 1) + w[3] * at(i + 2) : A[b + i]; }
    for (let y = 0; y < UY; y++) { const j = Math.floor(y / UP), w = CR[y % UP], r = k => cl(k, 0, GY - 1) * UX, a = r(j - 1), b = r(j), c = r(j + 1), d = r(j + 2), o = y * UX; if (y % UP) for (let x = 0; x < UX; x++) O[o + x] = w[0] * H[a + x] + w[1] * H[b + x] + w[2] * H[c + x] + w[3] * H[d + x]; else for (let x = 0; x < UX; x++) O[o + x] = H[b + x]; }
    return O;
  }
  const raw = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); return u; };
  // Paket auspacken: je Feld alle Bilder hintereinander, zeilenweise Differenzen; am Schluss die Bahnen der Ballone (2 Byte)
  function unpack(key, M, bytes) {
    const F = {}; let o = 0;
    for (const [f, lo, st, sh, nx, ny] of M.f) {
      const n = sh.reduce((a, b) => a * b, 1), L = []; for (let t = 0; t < n; t++) { const a = new Float32Array(nx * ny); let up = 0, v = 0; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const d = bytes[o++]; v = ((i ? v : up) + d) & 255; if (!i) up = v; a[j * nx + i] = lo + v * st; } L.push(a); }
      F[f] = L;
    }
    const nb = M.bal.length, B = new Int16Array(bytes.slice(o, o + 51 * nb * M.nt * 4).buffer), tr = M.bal.map((b, i) => Array.from({ length: 51 }, (_, m) => Array.from({ length: M.nt }, (_, t) => { const q = ((m * nb + i) * M.nt + t) * 2; return [B[q] * 2, B[q + 1] * 2]; })));
    const R = Object.assign({ key, F, tr, end: (M.nt - 1) * 6, tT: M.main * 24 }, M); R.city = M.cities.map(([n, lon, lat], i) => { const p = proj(lon, lat); return { n, lon, lat, x: p[0], y: p[1], i }; }); return RUN[key] = R;
  }
  function bil(A, nx, ny, x, n) { const u = cl((x + XW) / (2 * XW) * (nx - 1), 0, nx - 1.001), v = cl((NW - n) / (2 * NW) * (ny - 1), 0, ny - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, c = v - j, o = j * nx + i; return (A[o] * (1 - a) + A[o + 1] * a) * (1 - c) + (A[o + nx] * (1 - a) + A[o + nx + 1] * a) * c; }
  // Feld eines Laufs zur Stunde t (Bilder alle 12 h)
  function member(R, f, m, t) { const u = cl(t / 12, 0, 20), i = Math.min(19, Math.floor(u)), a = u - i, A = R.F[f][m * 21 + i], B = R.F[f][m * 21 + i + 1], o = new Float32Array(A.length); for (let q = 0; q < o.length; q++) o[q] = A[q] + (B[q] - A[q]) * a; return o; }
  function stats(L) { const n = L.length, z = L[0].length, m = new Float32Array(z), s = new Float32Array(z); for (const A of L) for (let q = 0; q < z; q++) m[q] += A[q] / n; for (const A of L) for (let q = 0; q < z; q++) s[q] += (A[q] - m[q]) ** 2 / n; for (let q = 0; q < z; q++) s[q] = Math.sqrt(s[q]); return { m, s }; }
  const runsAt = (R, f, t) => Array.from({ length: NM_ }, (_, m) => member(R, f, m, t)), lead = (R, d) => R.leads.indexOf(d), lp = (R, d, m) => m === NM_ ? member(R, 'pm', NM_, R.tT) : R.F.lp[lead(R, d) * NM_ + m];
  // Streuung im Mittel über die Karte, ohne Rand
  const inner = (f) => { let s = 0, n = 0; for (let j = 5; j < GY - 5; j++) for (let i = 5; i < GX - 5; i++) { s += f(j * GX + i) ** 2; n++; } return Math.sqrt(s / n); };
  const spread = (R, f, t) => { const q = stats(runsAt(R, f, t)); return inner(i => q.s[i]); }, spreadLead = (R, d) => { const q = stats(Array.from({ length: NM_ }, (_, m) => lp(R, d, m))); return inner(i => q.s[i]); };
  // Güte an diesem einen Fall: Fehler des Mittels und eines Laufs
  const err = (A, B) => inner(i => A[i] - B[i]);

  /* ---------- Orte ---------- */
  const CV = { p: { f: 'cp', n: 'Pressure', u: 'hPa' }, w: { f: 'cw', n: 'Wind', u: 'kt' }, t: { f: 'ct', n: 'Temperature', u: '°C' }, r: { f: 'cr', n: 'Rain', u: 'mm in 6 h' } };
  const plume = (R, c, v, m) => { const A = R.F[CV[v].f][R.city.find(q => q.n === c).i], o = []; for (let t = 0; t < R.nt; t++) { const x = A[m * R.nt + t]; o.push(v === 'r' ? x * x : x); } return o; };
  const plumes = (R, c, v) => Array.from({ length: NM_ }, (_, m) => plume(R, c, v, m)), pct = (L, p) => { const s = L.slice().sort((a, b) => a - b), k = (s.length - 1) * p, i = Math.floor(k); return s[i] + (s[Math.min(s.length - 1, i + 1)] - s[i]) * (k - i); };
  // Wahrscheinlichkeit in Prozent aus den Läufen
  const chance = (L, f) => Math.round(L.filter(f).length / L.length * 100);

  /* ---------- Sturm in jedem Lauf ---------- */
  function lows(R, d) { if (!R.lows) return null; const c = R.low, L = R.lows[lead(R, d)].map(([lon, lat, p], m) => { const q = proj(lon, lat); return { m, lon, lat, p, x: q[0], n: q[1], km: dist([lon, lat], c) }; }); return { L, c: { lon: c[0], lat: c[1], p: c[2], x: proj(c[0], c[1])[0], n: proj(c[0], c[1])[1] }, near: L.filter(l => l.km < 300).length, med: pct(L.map(l => l.km), 0.5) }; }

  /* ---------- Ballone ---------- */
  function fan(R, b, t) { const T = R.tr[R.bal.indexOf(b)], u = cl(t / 6, 0, R.nt - 1), i = Math.min(R.nt - 2, Math.floor(u)), a = u - i, P = T.map(l => [mix(l[i][0], l[i + 1][0], a), mix(l[i][1], l[i + 1][1], a)]); let far = 0; const L = P.slice(0, 50), g = L.map(p => unproj(p[0], p[1])); for (let j = 0; j < 50; j++) for (let k = 0; k < j; k++) far = Math.max(far, dist(g[j], g[k])); const cx = L.reduce((s, p) => s + p[0], 0) / 50, cy = L.reduce((s, p) => s + p[1], 0) / 50; return { P, far, sd: Math.sqrt(L.reduce((s, p) => s + (p[0] - cx) ** 2 + (p[1] - cy) ** 2, 0) / 50) }; }

  /* ---------- Beobachtungen und Analyse ---------- */
  // Orte der Ballonstationen (gerundet); Flugzeuge auf Strecken, Bodenstationen und Bojen gestreut, Satelliten als Raster
  const SONDE = [[-10.2, 51.9], [-5.3, 50.2], [0.3, 50.9], [-1.2, 60.1], [-22.6, 64], [-6.8, 62], [9.6, 63.7], [5.6, 58.9], [14.4, 67.3], [-8.7, 70.9], [19, 74.5], [17.5, 62.5], [22.1, 65.5], [12.3, 57.7], [23.5, 60.8], [26.6, 67.4], [24.6, 59.4], [2, 48.8], [-4.4, 48.4], [4.4, 43.9], [-0.7, 44.8], [8.8, 41.9], [6.9, 46.8], [11.5, 48.2], [9.2, 48.8], [7, 51.4], [14.1, 52.2], [9.9, 52.8], [14.4, 50], [16.4, 48.2], [19.2, 47.4], [21, 52.4], [16, 45.8], [13, 46], [12.4, 41.7], [12.5, 37.9], [9.1, 39.2], [-3.6, 40.5], [-8.4, 43.4], [-9.1, 38.8], [-1.2, 38], [2.6, 39.6], [27.2, 38.4], [23.7, 37.9], [26.1, 44.5], [23.4, 42.7], [30.6, 50.4], [37.6, 55.9], [30.7, 60], [-45.4, 61.2], [-22, 70.5], [-18.7, 76.8], [-27.1, 38.8], [-16.9, 32.6], [-52.7, 47.6], [3.2, 36.7], [32, 31.3], [40, 48], [44, 56]];
  const AIR = [[[-52, 49], [-10, 52.5]], [[-52, 53], [-10, 55]], [[-50, 57], [-8, 57]], [[-0.5, 51.5], [8.5, 47.5], [16.5, 48.2], [28.8, 41.1]], [[-0.5, 51.5], [2.5, 49], [-3.7, 40.4], [-9.1, 38.8]], [[12.5, 41.8], [8.5, 50], [12.6, 55.6], [18, 59.6], [25, 60.3]], [[2.5, 49], [13.4, 52.4], [21, 52.2], [37.6, 55.8]], [[-3.7, 40.4], [2.5, 49], [4.8, 52.3], [10.8, 60]], [[-15, 28], [-3.7, 40.4]]];
  const NETS = { b: { n: 'Weather balloons', c: '#e8590c', s: 8 }, a: { n: 'Aircraft', c: '#1d6fe0', s: 14 }, g: { n: 'Ground stations, ships, buoys', c: '#16a34a', s: 40 }, s: { n: 'Satellites', c: '#7c3aed', s: 28 } };
  let OBS = null;
  function network(land) {                                                    // land(x, n) → true über Land; Lage je Netz in Bildkilometern
    const r = rng(11), O = { b: SONDE.map(q => proj(...q)), a: [], g: [], s: [] }, inn = q => Math.abs(q[0]) < XW * 0.97 && Math.abs(q[1]) < NW * 0.96;
    for (const l of AIR) for (let i = 1; i < l.length; i++) { const a = proj(...l[i - 1]), b = proj(...l[i]), n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 240)); for (let k = i > 1 ? 1 : 0; k <= n; k++) O.a.push([mix(a[0], b[0], k / n) + (r() - 0.5) * 60, mix(a[1], b[1], k / n) + (r() - 0.5) * 60]); }
    for (let i = 0; i < 900 && O.g.length < 150; i++) { const q = [(r() * 2 - 1) * XW, (r() * 2 - 1) * NW], ll = unproj(...q); if ((land(...q) && ll[1] > 34 && ll[0] < 45) || r() < 0.05) O.g.push(q); }
    for (let j = 0; j < 14; j++) for (let i = 0; i < 18; i++) O.s.push([((i + (j % 2 ? 0.75 : 0.25)) / 18 * 2 - 1) * XW, (1 - (j + 0.5) / 14 * 2) * NW]);
    for (const k in O) O[k] = O[k].filter(inn).map(q => ({ x: q[0], n: q[1], e: (r() + r() + r() + r() - 2) * 1.73 })); return OBS = O;   // e: Messfehler in Standardabweichungen
  }
  const LB = 520;                                                             // Reichweite einer Messung (km), Lehrwert
  // Optimale Interpolation: Analyse = erster Schätzwert + Gewicht × (Messung − Schätzwert)
  function analyse(first, truth, nets) {
    const sb = Math.max(5, err(first, truth)), P = []; for (const k of nets) for (const o of OBS[k]) { const f = bil(first, GX, GY, o.x, o.n), t = bil(truth, GX, GY, o.x, o.n); P.push({ x: o.x, n: o.n, k, d: t + o.e * NETS[k].s - f, v: NETS[k].s ** 2 }); }
    const n = P.length, out = new Float32Array(first), sd = new Float32Array(first.length).fill(1), b2 = sb * sb, c = (dx, dn) => b2 * Math.exp(-(dx * dx + dn * dn) / (2 * LB * LB)); if (!n) return { A: out, e0: err(first, truth), e1: err(first, truth), P, sb };
    const A = new Float64Array(n * n), w = new Float64Array(n); for (let i = 0; i < n; i++) { for (let j = 0; j <= i; j++) A[i * n + j] = c(P[i].x - P[j].x, P[i].n - P[j].n) + (i === j ? P[i].v + b2 * 0.004 : 0); w[i] = P[i].d; }
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = A[i * n + j]; const a = i * n, b = j * n; for (let k = 0; k < j; k++) s -= A[a + k] * A[b + k]; A[a + j] = i === j ? Math.sqrt(Math.max(1e-6, s)) : s / A[b + j]; }
    for (let i = 0; i < n; i++) { let s = w[i]; for (let k = 0; k < i; k++) s -= A[i * n + k] * w[k]; w[i] = s / A[i * n + i]; } for (let i = n - 1; i >= 0; i--) { let s = w[i]; for (let k = i + 1; k < n; k++) s -= A[k * n + i] * w[k]; w[i] = s / A[i * n + i]; }
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const x = i * DX - XW, y = NW - j * DX; let s = 0; for (let k = 0; k < n; k++) { const dx = P[k].x - x, dn = P[k].n - y; if (dx * dx + dn * dn < 5e6) s += w[k] * c(dx, dn); } out[j * GX + i] += s; }
    void sd; return { A: out, e0: err(first, truth), e1: err(out, truth), P, sb };
  }

  /* ---------- Rechengitter (Alpen, 268 × 214 km) ---------- */
  const AW = 268.1, AH = AW * 0.8, ALON = 8.5, ALAT = 46.5 + 22 / 111.2, aProj = (lon, lat) => [(lon - ALON) * 76.63, (lat - ALAT) * 111.2];
  const CELLS = [[100, 'A climate model', 'about 100 km'], [31, 'ERA5, AIFS', 'reanalysis and AI model'], [9, 'ECMWF', 'global model'], [2.1, 'ICON-CH2', 'MeteoSwiss, 5 days'], [1, 'ICON-CH1', 'MeteoSwiss, 33 hours']];
  const PLACES = [['Zurich Airport', 8.55, 47.46, 432], ['Jungfraujoch', 7.98, 46.55, 3463], ['Sion', 7.33, 46.22, 482], ['Samedan', 9.88, 46.53, 1707], ['Lugano', 8.91, 46.0, 279], ['Säntis', 9.34, 47.25, 2502]].map(([n, lon, lat, h]) => { const p = aProj(lon, lat); return { n, lon, lat, h, x: p[0], y: p[1] }; });
  // Mittel je Zelle; f(x, n) liest das feine Feld, km = Kantenlänge
  function cells(f, km, k) { const nx = Math.ceil(AW / km - 1e-6), ny = Math.ceil(AH / km - 1e-6), A = new Float32Array(nx * ny), s = k || Math.max(3, Math.min(24, Math.round(km / 0.5))); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let a = 0, c = 0; for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) { const x = (i + (u + 0.5) / s) * km - AW / 2, n = AH / 2 - (j + (v + 0.5) / s) * km; if (x > AW / 2 || n < -AH / 2) continue; a += f(x, n); c++; } A[j * nx + i] = c ? a / c : 0; } return { A, nx, ny, km }; }
  const cellAt = (G, x, n) => { const i = cl(Math.floor((x + AW / 2) / G.km), 0, G.nx - 1), j = cl(Math.floor((AH / 2 - n) / G.km), 0, G.ny - 1); return G.A[j * G.nx + i]; };
  // Aufwand gegenüber einem anderen Gitter: Zellen in zwei Richtungen und kürzerer Zeitschritt
  const cost = (a, b) => (b / a) ** 3, columns = km => 510.1e6 / (km * km);  // Säulen auf der ganzen Erde

  /* ---------- Lorenz-Modell (1963) ---------- */
  const LZ = { s: 10, r: 28, b: 8 / 3 };
  function lzStep(p, h) { const d = q => [LZ.s * (q[1] - q[0]), q[0] * (LZ.r - q[2]) - q[1], q[0] * q[1] - LZ.b * q[2]], a = (q, k, u) => [q[0] + k[0] * u, q[1] + k[1] * u, q[2] + k[2] * u], k1 = d(p), k2 = d(a(p, k1, h / 2)), k3 = d(a(p, k2, h / 2)), k4 = d(a(p, k3, h)); return [0, 1, 2].map(i => p[i] + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])); }
  const LH = 0.01, lzPath = (p, n) => { const o = [p]; for (let i = 0; i < n; i++) o.push(p = lzStep(p, LH)); return o; };
  let attr = null; const attractor = () => attr || (attr = lzPath(lzPath([1, 1, 20], 2000)[2000], 6000));
  // Startwolke: N Punkte in einer kleinen Kugel um einen Punkt der Bahn
  function cloud(p, e, N, seed) { const r = rng(seed || 4), o = []; while (o.length < N) { const q = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1]; if (q[0] ** 2 + q[1] ** 2 + q[2] ** 2 <= 1) o.push(q.map((v, i) => p[i] + v * e)); } return o; }
  const lzSpread = P => { const n = P.length, m = [0, 1, 2].map(i => P.reduce((a, p) => a + p[i], 0) / n); return Math.sqrt(P.reduce((a, p) => a + (p[0] - m[0]) ** 2 + (p[1] - m[1]) ** 2 + (p[2] - m[2]) ** 2, 0) / n); };
  // Zeit, bis zwei fast gleiche Starts weiter als 10 auseinander sind; Median über viele Starts
  const HZ = {}; function horizon(e) { if (HZ[e]) return HZ[e]; const A = attractor(), o = []; for (let k = 0; k < 60; k++) { let p = A[k * 95 + 40], q = [p[0] + e, p[1], p[2]], t = 0; while (t < 60) { p = lzStep(p, LH); q = lzStep(q, LH); t += LH; if (Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 10) break; } o.push(t); } return HZ[e] = pct(o, 0.5); }

  /* ---------- Güte: mittlerer Fehler der Höhe von 500 hPa über Europa im Jahr 2020 (m), alle 12 h; WeatherBench 2 ---------- */
  const SKILL = {one:[3.1,4.9,7.6,10.9,15.0,19.8,25.2,31.3,38.4,45.8,53.8,61.5,69.5,78.3,87.0,94.6,101.9,108.8,115.3,121.7,127.2,131.5,135.3,138.8,141.9,144.0,145.4,147.0,148.6,149.8,150.7],mean:[2.1,3.4,5.0,7.0,9.5,12.8,16.5,20.8,25.9,31.5,37.5,43.4,49.6,56.0,62.3,68.4,73.8,78.7,83.0,86.7,89.8,92.6,94.9,97.0,98.8,100.3,101.8,103.0,104.1,105.1,106.0],pers:[0.0,45.8,76.5,97.5,111.4,120.8,127.2,132.3,136.6,140.3,143.2,145.5,147.2,148.8,150.4,151.9,153.0,154.0,155.0,156.3,157.2,157.4,157.0,156.6,156.4,156.8,157.6,158.3,158.7,159.1,159.4],clim:[117.1,117.1,117.1,117.1,117.1,117.0,117.1,117.1,117.2,117.3,117.4,117.4,117.5,117.5,117.5,117.4,117.3,117.3,117.3,117.3,117.3,117.3,117.3,117.2,117.2,117.2,117.2,117.2,117.2,117.2,117.2],ai:[0,3.1,4.8,6.9,9.6,12.7,16.1,20.2,24.8,29.9,35.3,41.0,47.0,53.1,59.3,65.2,70.7,75.7,80.5,84.8,88.6,91.6,94.0,96.0,98.0,99.9,101.7,103.3,104.5,105.5,106.4]};

  /* ---------- Zeit ---------- */
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], z2 = v => String(v).padStart(2, '0');
  const date = (R, t) => new Date(Date.parse(R.t0) + t * 36e5), dS = d => `${d.getUTCDate()} ${MON[d.getUTCMonth()].slice(0, 3)}`, dayS = (R, t) => dS(date(R, t)), dateS = (R, t) => { const d = date(R, t); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}, ${z2(d.getUTCHours())} UTC`; };
  /* ---------- Höhenlinien (Gitter in Bildkilometern) ---------- */
  function contours(A, lv, W, H) {
    const w = W || UX, h = H || UY, sx = 2 * XW / (w - 1), sy = 2 * NW / (h - 1), pt = new Map(), seg = new Map(), out = [], used = new Set();
    const P = (e, i, j) => { const k = (e ? 1e6 : 0) + j * w + i; if (!pt.has(k)) { const a = A[j * w + i], b = e ? A[(j + 1) * w + i] : A[j * w + i + 1], u = (lv - a) / (b - a); pt.set(k, [(i + (e ? 0 : u)) * sx - XW, NW - (j + (e ? u : 0)) * sy]); } return k; };
    const L = (a, b) => { (seg.get(a) || seg.set(a, []).get(a)).push(b); (seg.get(b) || seg.set(b, []).get(b)).push(a); };
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
      const o = j * w + i, m = (A[o] > lv ? 1 : 0) | (A[o + 1] > lv ? 2 : 0) | (A[o + w + 1] > lv ? 4 : 0) | (A[o + w] > lv ? 8 : 0); if (!m || m === 15) continue;
      const t = () => P(0, i, j), b = () => P(0, i, j + 1), l = () => P(1, i, j), r = () => P(1, i + 1, j);
      if (m === 1 || m === 14) L(l(), t()); else if (m === 2 || m === 13) L(t(), r()); else if (m === 4 || m === 11) L(r(), b()); else if (m === 8 || m === 7) L(b(), l()); else if (m === 3 || m === 12) L(l(), r()); else if (m === 6 || m === 9) L(t(), b()); else if (m === 5) { L(l(), t()); L(r(), b()); } else { L(t(), r()); L(b(), l()); }
    }
    const walk = s => { const l = [pt.get(s)]; used.add(s); let c = s, closed = false; for (;;) { const nx = seg.get(c).find(k => !used.has(k)); if (nx === undefined) { closed = l.length > 3 && seg.get(c).includes(s); break; } used.add(nx); l.push(pt.get(nx)); c = nx; } return { P: l, closed }; };
    for (const [k, v] of seg) if (v.length === 1 && !used.has(k)) out.push(walk(k)); for (const k of seg.keys()) if (!used.has(k)) out.push(walk(k)); return out.filter(l => l.P.length > 4);
  }

  const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { RE, D, NM, G, KTS, FTM, XW, NW, GX, GY, UX, UY, DX, N: NM_, proj, unproj, scale, north, dist, cl, mix, ss, CASES, Q, RUN, raw, unpack, upsample, bil, member, stats, runsAt, lead, lp, spread, spreadLead, err, CV, plume, plumes, pct, chance, lows, fan, NETS, network, get OBS() { return OBS; }, analyse, LB, AW, AH, aProj, CELLS, PLACES, cells, cellAt, cost, columns, lzStep, LH, lzPath, attractor, cloud, lzSpread, horizon, SKILL, MON, date, dayS, dateS, dS, contours, rng };
})();
if (typeof module !== 'undefined') module.exports = FC;
