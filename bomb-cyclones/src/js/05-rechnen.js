// Rechenkern: Karte, Wetterfelder aus ERA5 (../wetter/*.js, aus werkzeug/wetter.py), Bahn und Vertiefung des Sturms (Bergeron), Wetter an Orten,
// METAR, Höhenmesserfehler, Höhenlinien, Lehrbild eines Sturms nach Shapiro und Keyser (als dieselben Felder), Flug über den Atlantik.
// Ohne Browser ladbar (pruefen.js).
const BC = (() => {
  const RE = 6371, D = Math.PI / 180, NM = 1.852, KTS = 1.943844, P0 = 53, L0 = -36, XW = 4200, NW = 2050;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, ss = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- Karte: winkeltreue Azimutalprojektion um 53° N 36° W; x nach rechts, n nach oben (km) ---------- */
  const s0 = Math.sin(P0 * D), c0 = Math.cos(P0 * D);
  const proj = (lon, lat) => { const l = (lon - L0) * D, p = lat * D, k = 2 * RE / (1 + s0 * Math.sin(p) + c0 * Math.cos(p) * Math.cos(l)); return [k * Math.cos(p) * Math.sin(l), k * (c0 * Math.sin(p) - s0 * Math.cos(p) * Math.cos(l))]; };
  const unproj = (x, n) => { const r = Math.hypot(x, n) + 1e-9, c = 2 * Math.atan(r / 2 / RE), la = Math.asin(Math.cos(c) * s0 + n * Math.sin(c) * c0 / r); return [L0 + Math.atan2(x * Math.sin(c), r * c0 * Math.cos(c) - n * s0 * Math.sin(c)) / D, la / D]; };
  const north = (x, n) => { const q = unproj(x, n), p = proj(q[0], q[1] + 0.05); return Math.atan2(p[0] - x, p[1] - n) / D; };   // Richtung Nord im Bild, ° im Uhrzeigersinn
  const dist = (a, b) => { const p = a[1] * D, q = b[1] * D, h = Math.sin((q - p) / 2) ** 2 + Math.cos(p) * Math.cos(q) * Math.sin((b[0] - a[0]) * D / 2) ** 2; return 2 * RE * Math.asin(Math.sqrt(h)); };   // km, Grosskreis
  const kmTrue = (a, b) => dist(unproj(...a), unproj(...b));
  const dirOf = (u, v, nr) => ((Math.atan2(-u, -v) / D - (nr || 0)) % 360 + 720) % 360;                                          // woher der Wind weht

  /* ---------- Die vier Stürme; meas = tiefster Druck nach Messung oder Analyse, Quellen in der README ---------- */
  const CASES = {
    gra: { n: 'New York blizzard', s: 'January 2018', t0: 42, d: 'Born off Florida, a snowstorm for New York and Boston one day later. The storm that made the name “bomb cyclone” famous.', meas: [42, 950, 'weather service'], },
    lot: { n: 'Lothar', s: 'December 1999', t0: 33, d: 'A small, very fast low under an extreme jet stream. It deepened over land and hit Paris, southern Germany and Switzerland.', meas: [30, 961, 'near Paris'] },
    bra: { n: 'Braer storm', s: 'January 1993', t0: 51, d: 'The deepest low known over the North Atlantic. It broke up the tanker Braer on the coast of Shetland.', meas: [51, 914, 'analysis'] },
    eun: { n: 'Eunice', s: 'February 2022', t0: 30, d: 'Deepened over the open Atlantic and then swept across southern England. Millions watched the landings at Heathrow.', meas: null },
  };
  const WX = {};
  // Ein Paket auspacken: bytes = entpackte Felder (je Feld alle Zeiten, zeilenweise Differenzen)
  function unpack(key, M, bytes) {
    const F = {}, HF = {}; let o = 0;
    for (const [f, lo, st, w, h] of M.f) {
      const sl = f[0] === 's', nx = sl ? 61 : M.nx, ny = sl ? M.slP.length : M.ny, n = sl ? M.slT.length : Math.floor(M.end / h) + 1, SZ = nx * ny, A = F[f] = []; HF[f] = h;
      for (let t = 0; t < n; t++) { const a = new Float32Array(SZ), hi = o + SZ, mask = w ? 65535 : 255; let up = 0, v = 0; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = j * nx + i, d = bytes[o + q] | (w ? bytes[hi + q] << 8 : 0); v = ((i ? v : up) + d) & mask; if (!i) up = v; a[q] = lo + v * st; } A.push(a); o += w ? SZ * 2 : SZ; }
    }
    const T = M.tr.map(q => { const p = proj(q.lon, q.lat); return Object.assign({ x: p[0], n: p[1] }, q); });
    for (let k = 0; k < 2; k++) { const S = T.map((q, i) => { const a = T[Math.max(0, i - 1)], b = T[Math.min(T.length - 1, i + 1)]; return [(a.x + 2 * q.x + b.x) / 4, (a.n + 2 * q.n + b.n) / 4]; }); T.forEach((q, i) => { if (i && i < T.length - 1) { q.x = S[i][0]; q.n = S[i][1]; } }); }
    T.forEach(q => { q.in = Math.abs(q.x) < XW * 0.96 && Math.abs(q.n) < NW * 0.96; }); const I = T.filter(q => q.in);
    return WX[key] = { key, F, HF, end: M.end, d0: M.d0, T, a0: I[0].t, a1: I[I.length - 1].t, slT: M.slT, slP: M.slP };
  }
  const raw = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); return u; };
  const GX = 169, GY = 83, UP = 2, UX = (GX - 1) * UP + 1, UY = (GY - 1) * UP + 1, SX = 2 * XW / (GX - 1), SY = 2 * NW / (GY - 1);
  function bil(A, nx, ny, x, n) { const u = cl((x + XW) / (2 * XW) * (nx - 1), 0, nx - 1.001), v = cl((NW - n) / (2 * NW) * (ny - 1), 0, ny - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, c = v - j, o = j * nx + i; return (A[o] * (1 - a) + A[o + 1] * a) * (1 - c) + (A[o + nx] * (1 - a) + A[o + nx + 1] * a) * c; }
  const idx = (W, f, t) => { const L = W.F[f]; if (L.length < 2) return [0, 0, 0]; const u = cl(t / W.HF[f], 0, L.length - 1), i = Math.min(L.length - 2, Math.floor(u)); return [i, i + 1, u - i]; };
  // Der Sturm zieht in 3 Stunden bis zu 400 km weit. Damit er dazwischen nicht doppelt erscheint, werden beide Felder in seiner Umgebung mit ihm verschoben.
  function shift(W, i, a) { const T = W.T, p = T.find(q => q.t === i * 3), q = T.find(z => z.t === i * 3 + 3); if (!p || !q || !a || a === 1) return null; return { dx: q.x - p.x, dn: q.n - p.n, x: mix(p.x, q.x, a), n: mix(p.n, q.n, a), a }; }
  const wgt = (M, x, n) => Math.exp(-((x - M.x) ** 2 + (n - M.n) ** 2) / 1.7e6);
  function mixT(W, f, t) {
    const [i, j, a] = idx(W, f, t), A = W.F[f][i], B = W.F[f][j]; if (a < 1e-4) return A; const o = new Float32Array(A.length), M = shift(W, i, a);
    for (let y = 0, q = 0; y < GY; y++) for (let x = 0; x < GX; x++, q++) {
      if (M) { const X = x * SX - XW, N = NW - y * SY, w = wgt(M, X, N); if (w > 0.01) { const p = bil(A, GX, GY, X - w * a * M.dx, N - w * a * M.dn), r = bil(B, GX, GY, X + w * (1 - a) * M.dx, N + w * (1 - a) * M.dn); o[q] = p + (r - p) * a; continue; } }
      o[q] = A[q] + (B[q] - A[q]) * a;
    } return o;
  }
  function val(key, f, t, x, n) { const W = WX[key], [i, j, a] = idx(W, f, t), A = W.F[f][i], B = W.F[f][j]; if (a < 1e-4) return bil(A, GX, GY, x, n); const M = shift(W, i, a), w = M ? wgt(M, x, n) : 0; return M ? mix(bil(A, GX, GY, x - w * a * M.dx, n - w * a * M.dn), bil(B, GX, GY, x + w * (1 - a) * M.dx, n + w * (1 - a) * M.dn), a) : mix(bil(A, GX, GY, x, n), bil(B, GX, GY, x, n), a); }
  // Druckänderung in 3 Stunden (hPa, minus = fällt)
  function fall(W, t) { if (W.ideal) return W.F.fa[0]; const a = Math.max(0, Math.min(W.end - 3, t - 3)), A = mixT(W, 'pm', a), B = mixT(W, 'pm', a + 3), o = new Float32Array(A.length); for (let q = 0; q < o.length; q++) o[q] = B[q] - A[q]; return o; }
  const field = (W, f, t) => f === 'fa' ? fall(W, t) : mixT(W, f, t);
  // glatt vergrössern (Catmull-Rom), 2-fach
  const C2 = [-0.0625, 0.5625, 0.5625, -0.0625];
  function upsample(A, out) {
    const H = new Float32Array(UX * GY), O = out || new Float32Array(UX * UY);
    for (let j = 0; j < GY; j++) for (let x = 0; x < UX; x++) { const i = x >> 1, b = j * GX, at = k => A[b + cl(k, 0, GX - 1)]; H[j * UX + x] = x & 1 ? C2[0] * at(i - 1) + C2[1] * at(i) + C2[2] * at(i + 1) + C2[3] * at(i + 2) : A[b + i]; }
    for (let y = 0; y < UY; y++) { const j = y >> 1, r = k => cl(k, 0, GY - 1) * UX, a = r(j - 1), b = r(j), c = r(j + 1), d = r(j + 2), o = y * UX; if (y & 1) for (let x = 0; x < UX; x++) O[o + x] = C2[0] * H[a + x] + C2[1] * H[b + x] + C2[2] * H[c + x] + C2[3] * H[d + x]; else for (let x = 0; x < UX; x++) O[o + x] = H[b + x]; }
    return O;
  }
  const grid = (key, f, t) => upsample(field(WX[key], f, t));

  /* ---------- Zeit ---------- */
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const date = (key, t) => new Date(Date.parse(WX[key].d0) + t * 36e5), z2 = v => String(v).padStart(2, '0');
  const dayS = (key, t) => { const d = date(key, t); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()].slice(0, 3); }, dateS = (key, t) => { const d = date(key, t); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${z2(d.getUTCHours())} UTC`; };

  /* ---------- Höhenlinien (Gitter in Bildkilometern) ---------- */
  function contours(A, lv) {
    const w = UX, h = UY, sx = 2 * XW / (w - 1), sy = 2 * NW / (h - 1), pt = new Map(), seg = new Map(), out = [], used = new Set();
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

  /* ---------- Bergeron: Druckfall in 24 Stunden, gemessen an 24 hPa auf 60° ---------- */
  const thr = lat => 24 * Math.sin(lat * D) / Math.sin(60 * D), bergOf = (dp, lat) => dp / thr(lat);
  /* ---------- Der Sturm auf seiner Bahn ---------- */
  function storm(key, t) {
    const W = WX[key]; if (!W || W.ideal) return null; const T = W.T; if (t < T[0].t - 0.01 || t > T[T.length - 1].t + 0.01) return null;
    const u = cl((t - T[0].t) / 3, 0, T.length - 1), i = Math.min(T.length - 2, Math.floor(u)), f = u - i, A = T[i], B = T[i + 1], o = { key, t }; for (const k of ['x', 'n', 'p', 'w', 'g', 'j', 'lat', 'lon']) o[k] = mix(A[k], B[k], f);
    const k = T[Math.max(0, i - 1)], q = T[Math.min(T.length - 1, i + 2)], h = q.t - k.t; o.vx = (q.x - k.x) / h; o.vn = (q.n - k.n) / h; o.spd = kmTrue([q.x, q.n], [k.x, k.n]) / h / NM; return o;
  }
  // Fall der letzten 24 Stunden (oder seit Beginn der Bahn, dann h < 24) in hPa und Bergeron
  function berg(key, t) { const q = storm(key, t); if (!q) return null; const a = WX[key].T[0].t, h = Math.min(24, t - a), p = storm(key, t - h), dp = p.p - q.p, lat = (p.lat + q.lat) / 2; return { h, dp, lat, thr: thr(lat), b: dp / thr(lat), t0: t - h, p0: p.p, p1: q.p }; }
  const BM = {}; const best = key => BM[key] || (BM[key] = WX[key].T.filter(q => q.t >= WX[key].T[0].t + 24).map(q => Object.assign({ t: q.t }, berg(key, q.t))).reduce((a, b) => b.b > a.b ? b : a));
  const BEST = [['2018', 31, 49.4], ['Lothar', 47.1, 27.3], ['Braer', 56.5, 74.4], ['Eunice', 45.9, 43.9]];                // dasselbe fest notiert (Breite, hPa), damit das Bild ohne alle vier Datensätze auskommt; pruefen.js vergleicht
  const deepest = key => WX[key].T.reduce((a, b) => b.p < a.p ? b : a);

  /* ---------- Orte, Wetter, METAR ---------- */
  const CITY = [['New York', -73.78, 40.64], ['Boston', -71.0, 42.36], ['Halifax', -63.51, 44.88], ['Washington', -77.46, 38.94], ['Montreal', -73.74, 45.47], ['St. John’s', -52.75, 47.62], ['Reykjavik', -22.61, 63.98], ['Shannon', -8.92, 52.7], ['Dublin', -6.27, 53.42], ['London', -0.46, 51.47], ['Paris', 2.55, 49.01], ['Zurich', 8.55, 47.46], ['Stuttgart', 9.22, 48.69], ['Amsterdam', 4.76, 52.31], ['Lerwick', -1.3, 59.88], ['Stornoway', -6.33, 58.21], ['Bergen', 5.22, 60.29], ['Lisbon', -9.13, 38.77], ['Madrid', -3.57, 40.47], ['Azores', -25.17, 36.97], ['Hamburg', 9.99, 53.63], ['Brest', -4.42, 48.45], ['Bermuda', -64.68, 32.36], ['Nuuk', -51.68, 64.19], ['Copenhagen', 12.65, 55.62], ['Vienna', 16.57, 48.11]].map(([n, lon, lat]) => { const p = proj(lon, lat); return { n, lon, lat, x: p[0], y: p[1] }; });
  const city = n => CITY.find(c => c.n === n);
  function at(key, t, x, n) { const v = f => val(key, f, t, x, n), u = v('us'), w = v('vs'), rr = Math.max(0, v('pr')) ** 2, t3 = Math.max(0, t - 3); return { p: v('pm'), fa: v('pm') - val(key, 'pm', t3, x, n), ff: Math.hypot(u, w) * KTS, dd: dirOf(u, w, north(x, n)), g: Math.max(v('gu'), Math.hypot(u, w)) * KTS, rr, lc: cl(v('lc'), 0, 1), mc: cl(v('mc'), 0, 1), hc: cl(v('hc'), 0, 1), t2: v('t2'), td: Math.min(v('td'), v('t2')) }; }
  const DC = {}; function diary(key, x, n) { const k = [key, Math.round(x), Math.round(n)].join(); if (DC[k]) return DC[k]; const W = WX[key], L = []; for (let t = 0; t <= W.end; t += 3) L.push(Object.assign({ t }, at(key, t, x, n))); L.forEach((o, i) => { o.fa = i ? o.p - L[i - 1].p : 0; }); return DC[k] = { L, pmin: Math.min(...L.map(o => o.p)), pmax: Math.max(...L.map(o => o.p)), gmax: Math.max(...L.map(o => o.g)), fmin: Math.min(...L.map(o => o.fa)) }; }

  /* ---------- Flugplätze: Pisten [Name, Richtung ° rechtweisend, gerundet] ---------- */
  const PORTS = {
    'New York': { ic: 'KJFK', cas: 'gra', rw: [['04/22', 31], ['13/31', 121]] }, Boston: { ic: 'KBOS', cas: 'gra', rw: [['04/22', 20], ['15/33', 135], ['09/27', 77]] }, Halifax: { ic: 'CYHZ', cas: 'gra', rw: [['05/23', 34], ['14/32', 125]] },
    Paris: { ic: 'LFPG', cas: 'lot', rw: [['08/26', 85]] }, Stuttgart: { ic: 'EDDS', cas: 'lot', rw: [['07/25', 74]] }, Zurich: { ic: 'LSZH', cas: 'lot', rw: [['10/28', 95], ['16/34', 155], ['14/32', 137]] },
    Reykjavik: { ic: 'BIKF', cas: 'bra', rw: [['10/28', 90], ['01/19', 0]] }, Stornoway: { ic: 'EGPO', cas: 'bra', rw: [['18/36', 176], ['06/24', 58]] }, Bergen: { ic: 'ENBR', cas: 'bra', rw: [['17/35', 173]] },
    London: { ic: 'EGLL', cas: 'eun', rw: [['09/27', 90]] }, Amsterdam: { ic: 'EHAM', cas: 'eun', rw: [['18/36', 183], ['06/24', 58], ['09/27', 87]] }, Shannon: { ic: 'EINN', cas: 'eun', rw: [['06/24', 57]] },
  };
  const APT0 = { gra: 'New York', lot: 'Zurich', bra: 'Reykjavik', eun: 'London' }, XWL = 35, FTH = 27;                            // Seitenwind mit Böen (kt), ft je hPa: Lehrwerte
  function port(name, t) {
    const A = city(name), P = PORTS[name], q = at(P.cas, t, A.x, A.y); let best = null;
    for (const [n, h] of P.rw) for (const [k, e] of [[0, 0], [1, 180]]) { const b = (h + e) % 360, a = (q.dd - b) * D, x = Math.abs(q.g * Math.sin(a)), hd = q.ff * Math.cos(a), c = x + Math.max(0, -hd) * 3; if (!best || c < best.k) best = { k: c, x, hd, n: n.split('/')[k], pair: n }; }
    const snow = q.t2 < 0.8, vis = snow ? (q.rr > 1.6 ? 400 : q.rr > 0.8 ? 1000 : q.rr > 0.25 ? 3000 : 9999) : q.rr > 4 ? 2500 : q.rr > 1.5 ? 5000 : 9999;
    return Object.assign(q, { A, P, best, snow, vis, name, st: q.g > 60 ? 'closed' : vis < 550 ? 'snow' : best.x > XWL ? 'cross' : q.g > 40 || vis < 3000 ? 'care' : 'ok' });
  }
  const PST = { closed: 'Stop the ground work', snow: 'Below minima in snow', cross: 'Crosswind beyond the limit', care: 'Gusty: plan a go-around', ok: 'Usable' };
  const sg = v => (v < -0.5 ? 'M' : '') + z2(Math.abs(Math.round(v)));
  const metar = q => { const d = q.ff < 2 ? '000' : String(Math.round(q.dd / 10) * 10 % 360 || 360).padStart(3, '0'), base = Math.max(3, Math.min(40, Math.round((q.t2 - q.td) * 4 / 1) + (q.rr > 1 ? 5 : 12))), am = c => c > 0.94 ? 'OVC' : c > 0.6 ? 'BKN' : c > 0.3 ? 'SCT' : 'FEW', wx = q.rr > 0.1 ? (q.rr > 4 || q.snow && q.rr > 1.6 ? '+' : q.rr < 0.8 ? '-' : '') + (q.snow ? 'SN' : 'RA') + (q.snow && q.ff > 22 ? ' BLSN' : '') + ' ' : ''; return `${d}${z2(Math.round(q.ff))}${q.g - q.ff >= 10 ? 'G' + Math.round(q.g) : ''}KT ${String(q.vis).padStart(4, '0')} ${wx}${q.lc < 0.1 ? 'NSC' : am(q.lc) + String(base).padStart(3, '0')} ${sg(q.t2)}/${sg(q.td)} Q${String(Math.floor(q.p)).padStart(4, '0')}`; };
  // QNH, das vor «age» Stunden eingestellt wurde: so viele Fuss liegt das Flugzeug unter der Anzeige (plus = zu tief)
  const altErr = (name, t, age) => { const A = city(name), k = PORTS[name].cas, a = val(k, 'pm', Math.max(0, t - age), A.x, A.y), b = val(k, 'pm', t, A.x, A.y); return { old: a, now: b, ft: (a - b) * FTH }; };

  /* ---------- Lehrbild: ein Sturm nach Shapiro und Keyser (1990), g = 0 Welle … 4 Einschluss der warmen Luft ---------- */
  const STG = [['Small wave', 'A weak wave on a sharp temperature contrast. A jet stream lies above.'], ['The jet takes over', 'The low slides under the left exit of the jet streak. Air is pumped out aloft and the pressure falls.'], ['The front breaks', 'The cold front separates from the low. The warm front begins to bend back around the west side.'], ['T-bone and sting jet', 'Cold and warm front stand at right angles. The strongest wind blows south of the centre.'], ['Warm air trapped', 'The bent-back front has rolled up around warm air in the centre. The low has reached its lowest pressure.']];
  const IX = [200, -150], IP = [1008, 997, 979, 962, 954];
  // Fronten je Schritt, km gegen das Zentrum; WF von hinten (Westen) nach vorn, CF von Norden nach Süden
  const WF = [[[-60, -20], [0, 0], [120, 10], [260, 5], [420, -10], [700, -60], [1050, -150], [1500, -300]], [[-120, 10], [-40, 40], [90, 80], [230, 95], [400, 80], [700, 20], [1050, -90], [1500, -260]], [[-270, 40], [-190, 130], [-40, 190], [140, 210], [350, 190], [680, 120], [1050, 0], [1500, -180]], [[-250, -160], [-330, 0], [-240, 190], [0, 280], [280, 280], [640, 220], [1050, 90], [1500, -90]], [[90, -170], [-150, -210], [-260, -20], [-150, 220], [150, 320], [600, 300], [1050, 170], [1500, 0]]];
  const CF = [[[0, 0], [-150, -90], [-400, -230], [-800, -400], [-1300, -560]], [[20, -20], [-60, -220], [-280, -480], [-650, -760], [-1150, -960]], [[190, -90], [190, -330], [40, -650], [-250, -950], [-700, -1200]], [[420, 90], [480, -250], [380, -640], [130, -1000], [-300, -1300]], [[760, 180], [830, -220], [740, -660], [500, -1060], [80, -1380]]];
  const spl = (P, n) => { const o = [], L = P.length; for (let i = 0; i < L - 1; i++) for (let k = 0; k < n; k++) { const u = k / n, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(L - 1, i + 2)]; o.push(b.map((_, m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u * u * u))); } o.push(P[L - 1]); return o; };
  const stg = (L, g) => { const i = Math.min(3, Math.floor(g)), u = ss(g - i, 0, 1); return Array.isArray(L[0]) ? L[i].map((p, k) => p.map((v, m) => mix(v, L[i + 1][k][m], u))) : mix(L[i], L[i + 1], u); };
  const near = (P, x, y) => { let b = 1e9, s = 1, w = 0; for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], ex = P[i + 1][0] - ax, ey = P[i + 1][1] - ay, u = cl(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey), 0, 1), dx = x - ax - ex * u, dy = y - ay - ey * u, d = dx * dx + dy * dy; if (d < b) { b = d; s = ex * dy - ey * dx >= 0 ? 1 : -1; w = (i + u) / (P.length - 1); } } return [Math.sqrt(b), s, w]; };   // Abstand, Seite (+1 links der Richtung), Ort auf der Linie
  function fronts(g) { return { wf: spl(stg(WF, g), 5), cf: spl(stg(CF, g), 5) }; }
  // die Felder des Lehrbildes auf demselben Gitter wie ERA5
  function ideal(g) {
    const F = {}, SZ = GX * GY, K = ['pm', 'us', 'vs', 'gu', 'lc', 'mc', 'hc', 'pr', 'z5', 't8', 'rh', 'u2', 'v2', 'ct', 'fa']; for (const k of K) F[k] = [new Float32Array(SZ)]; const { wf, cf } = fronts(g), dp = 1014 - stg(IP, g), rm = mix(420, 330, ss(g, 0, 4)), sec = ss(g, 2.6, 4), bent = ss(g, 1.2, 2.6), dry = ss(g, 0.8, 2.4), str = ss(g, 0, 3);
    for (let j = 0, q = 0; j < GY; j++) for (let i = 0; i < GX; i++, q++) {
      const x = i * SX - XW - IX[0], y = NW - j * SY - IX[1], r = Math.hypot(x, y), R = r / rm, bg = 1014 - y * 0.0045 + x * 0.0008, fade = Math.exp(-((r / 2300) ** 6)); F.z5[0][q] = 5420 - y * 0.16 - 120 * Math.exp(-(((x + 420) / 700) ** 2) - ((y - 100) / 800) ** 2) * (0.6 + str);
      let [dw, sw, ww] = near(wf, x, y), [dc, sc, wc] = near(cf, x, y); const wv = 1 + 0.22 * Math.sin(x / 190 + 1.7 * Math.sin(y / 260)) + 0.16 * Math.sin(y / 145 - x / 330); dw /= wv; dc /= wv; const cold = sw, front = sc;                          // cold = +1: kalte Seite der Warmfront; front = +1: vor der Kaltfront
      F.pm[0][q] = bg - dp / (1 + R * R * 0.55) ** 1.15 - 4.5 * Math.exp(-((dc / 170) ** 2)) * fade;
      const warm = ss(cold < 0 ? dw : -dw, -260, 90) * ss(front > 0 ? dc : -dc, -330, 60) * (y < 420 ? 1 : 0.6); F.t8[0][q] = mix(-9 - 0.004 * y, 9 - 0.0035 * y, cl(warm, 0, 1)) + 11 * sec * Math.exp(-((r / 150) ** 2));
      // Wolken: Schirm vor der Warmfront und Wolkenkopf auf der kalten Seite, Band an der Kaltfront, trockener Keil dahinter
      const head = mix(260, 330, bent), sh = cold > 0 ? 1 - ss(dw, head * 0.55, head * mix(1.0, 2.1, ss(ww, 0.4, 0.75))) : 1 - ss(dw, 30, 110), en = ss(ww, -0.01, 0.06) * (1 - ss(ww, 0.72, 1)), tail = 1 - ss(wc, 0.62, 1), band = (1 - ss(front > 0 ? dc * 0.55 : dc, 40, 190)) * tail, ci = (front > 0 ? 1 - ss(dc, 120, 620) : 1 - ss(dc, 30, 130)) * (0.35 + 0.65 * tail), slot = dry * (front < 0 ? 1 : 0) * (cold < 0 ? 1 : 0) * ss(dc, 60, 200) * (1 - ss(r, 700, 1100)); let cu = (front < 0 && cold < 0 ? 0.86 * ss(dc, 120, 320) : 0.5) * (1 - 0.8 * slot);
      const eye = sec * (1 - ss(r, 70, 170)); F.hc[0][q] = cl(Math.max(sh * en * 0.95, ci * 0.85) - eye, 0, 1) * fade; F.mc[0][q] = cl(Math.max(sh * en, band * 0.95) - eye, 0, 1) * fade; F.lc[0][q] = cl(Math.max(sh * en, band, cu, warm * 0.3) - eye * 0.6, 0, 1) * fade; F.pr[0][q] = Math.sqrt(cl(sh * en * (1 - ss(dw, 60, 280)) * mix(1.6, 5, str) + band * mix(1.5, 6, str) - eye * 5, 0, 12)) * fade; F.rh[0][q] = cl(0.35 + 0.6 * Math.max(F.hc[0][q], F.mc[0][q]) - 0.33 * slot, 0.02, 1);
    }
    const P = F.pm[0], fc = 2 * 7.2921e-5 * Math.sin(52 * D); for (let j = 0, q = 0; j < GY; j++) for (let i = 0; i < GX; i++, q++) {
      const gx = (P[j * GX + Math.min(GX - 1, i + 1)] - P[j * GX + Math.max(0, i - 1)]) * 100 / (2e3 * SX), gn = (P[Math.max(0, j - 1) * GX + i] - P[Math.min(GY - 1, j + 1) * GX + i]) * 100 / (2e3 * SY), G = Math.hypot(gx, gn) / 1.25, x = i * SX - XW - IX[0], y = NW - j * SY - IX[1], r = Math.hypot(x, y) + 40, rr = Math.max(r, 250) * 1e3, vg = 0.72 * (Math.sqrt((fc * rr / 2) ** 2 + rr * G) - fc * rr / 2), a = Math.atan2(gx, -gn) + 20 * D, ccb = str * bent * Math.exp(-(((x + 20) / 260) ** 2) - ((y + 210) / 110) ** 2), v = vg * (1 + 0.45 * ccb);
      F.us[0][q] = v * Math.cos(a); F.vs[0][q] = v * Math.sin(a); const stj = ss(g, 1.9, 2.7) * (1 - ss(g, 3.2, 3.8)) * Math.exp(-(((x - 60) / 130) ** 2) - ((y + 250) / 70) ** 2); F.gu[0][q] = v * 1.35 + 14 * stj;
      const jy = y + 520 - 380 * ss(x, -300, 1100), jt = Math.exp(-((jy / 330) ** 2)) * (0.45 + 0.55 * (1 - ss(x, -350, 500))) + 0.75 * Math.exp(-(((y - 420) / 300) ** 2)) * ss(x, 200, 900); F.u2[0][q] = 18 + 72 * jt; F.v2[0][q] = 16 * jt * ss(x, -500, 500) - 8; F.ct[0][q] = 22 * Math.exp(-(((jy - 260) / 130) ** 2)) * (1 - ss(Math.abs(x + 100), 400, 900));
    }
    { const a = stg(IP, g), b = stg(IP, Math.max(0, g - 0.5)), d = (a - b) * 0.6; for (let j = 0, q = 0; j < GY; j++) for (let i = 0; i < GX; i++, q++) { const x = i * SX - XW - IX[0], y = NW - j * SY - IX[1]; F.fa[0][q] = d * Math.exp(-(((x - 230) / 420) ** 2) - ((y - 130) / 380) ** 2) * 1.35 - d * 1.1 * Math.exp(-(((x + 380) / 380) ** 2) - ((y + 220) / 380) ** 2); } }
    return WX.idl = { key: 'idl', ideal: true, F, HF: {}, end: 0, T: [], g };
  }
  // Luftströme im Lehrbild: [Name, Farbe, ab Schritt, bis Schritt, Punkte x, n (km gegen das Zentrum), Höhe km]
  const BELT = {
    wcb: { n: 'Warm conveyor belt', c: '#e8402c', a: 0.6, b: 9, P: [[300, -1350, 0.8], [520, -950, 1.0], [690, -520, 1.5], [760, -120, 3.0], [740, 240, 5.4], [860, 520, 7.6], [1200, 640, 8.8], [1600, 560, 9.2]] },
    ccb: { n: 'Cold conveyor belt', c: '#2f7df0', a: 1.3, b: 9, P: [[1500, 330, 0.7], [1050, 420, 0.8], [600, 480, 1.0], [150, 470, 1.4], [-260, 330, 1.5], [-450, 60, 1.2], [-330, -200, 0.8], [-20, -300, 0.5], [230, -230, 0.4]] },
    dry: { n: 'Dry air from the stratosphere', c: '#f2b01e', a: 0.9, b: 9, P: [[-1500, 700, 9.6], [-1100, 250, 8.6], [-700, -200, 7.0], [-300, -420, 5.4], [80, -380, 4.4], [300, -120, 4.0], [340, 150, 4.2]] },
    stj: { n: 'Sting jet', c: '#ff2f9a', a: 2, b: 3.7, P: [[-440, 60, 4.0], [-430, -110, 3.7], [-330, -250, 2.7], [-150, -345, 1.4], [40, -370, 0.45], [230, -330, 0.3]] },
    jet: { n: 'Jet streak', c: '#9b5cff', a: 0, b: 9, P: [[-2100, -330, 9.8], [-1500, -480, 9.8], [-900, -560, 9.8], [-350, -520, 9.8], [150, -330, 9.9], [600, -100, 10]] },
  };
  const beltOn = (k, g) => ss(g, BELT[k].a - 0.25, BELT[k].a + 0.1) * (1 - ss(g, BELT[k].b, BELT[k].b + 0.25));

  /* ---------- Flug auf FL340 (250 hPa) ---------- */
  const ROUTES = { 'jfk-lhr': ['New York', 'London'], 'lhr-jfk': ['London', 'New York'], 'par-bos': ['Paris', 'Boston'], 'bos-kef': ['Boston', 'Reykjavik'], 'kef-par': ['Reykjavik', 'Paris'], 'lis-zrh': ['Lisbon', 'Zurich'], 'snn-cph': ['Shannon', 'Copenhagen'], 'ber-hal': ['Bermuda', 'Halifax'] }, TAS = 450, FLK = 10.36;
  const ROUTE0 = { gra: 'lhr-jfk', lot: 'jfk-lhr', bra: 'jfk-lhr', eun: 'lhr-jfk' }, DEP0 = { gra: 36, lot: 24, bra: 48, eun: 24 }, CTM = 10, CTS = 18;      // Schwellen des Turbulenzindex (Lehrwerte): mässig, stark
  // dep = Abflug (Stunde), off = seitlicher Umweg in NM (rechts positiv), am grössten in der Mitte
  function flight(key, route, dep, off) {
    const [A, B] = ROUTES[route].map(city), W = WX[key], N = 110, P = [], v3 = (lo, la) => [Math.cos(la * D) * Math.cos(lo * D), Math.cos(la * D) * Math.sin(lo * D), Math.sin(la * D)], a = v3(A.lon, A.lat), b = v3(B.lon, B.lat), w = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]), c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], cn = Math.hypot(...c); let h = 0, d = 0, md = 0, sv = 0, near = 1e9;
    const pos = u => { const s1 = Math.sin((1 - u) * w) / Math.sin(w), s2 = Math.sin(u * w) / Math.sin(w), e = -off * NM / RE * Math.sin(Math.PI * u) ** 1.5, p = [0, 1, 2].map(k => (a[k] * s1 + b[k] * s2) * Math.cos(e) + c[k] / cn * Math.sin(e)); return proj(Math.atan2(p[1], p[0]) / D, Math.asin(p[2]) / D); };
    for (let i = 0; i <= N; i++) {
      const p = pos(i / N), e = pos(Math.min(1, i / N + 0.004)), f = pos(Math.max(0, i / N - 0.004)), dx = e[0] - f[0], dn = e[1] - f[1], l = Math.hypot(dx, dn), wx = dx / l, wn = dn / l, t = Math.min(W.end, dep + h), u = val(key, 'u2', t, ...p), v = val(key, 'v2', t, ...p), al = (u * wx + v * wn) * KTS, xw = (u * wn - v * wx) * KTS, gs = Math.sqrt(Math.max(1, TAS * TAS - xw * xw)) + al, st = i ? kmTrue(p, [P[i - 1].x, P[i - 1].n]) / NM : 0; d += st; h += st / gs;
      const ct = val(key, 'ct', t, ...p), q = storm(key, t), r = q ? kmTrue(p, [q.x, q.n]) / NM : 1e9; if (ct > CTM) md += st; if (ct > CTS) sv += st; near = Math.min(near, r); P.push({ i, d, h, t, x: p[0], n: p[1], ux: wx, un: wn, al, xw, gs, kt: Math.hypot(u, v) * KTS, dir: dirOf(u, v, north(...p)), ct, r, hc: val(key, 'hc', t, ...p) });
    }
    return { P, nm: d, h, md, sv, near, wc: d / h - TAS, A, B, route };
  }
  function flightAt(F, u) { const k = cl(u, 0, 1) * (F.P.length - 1), i = Math.min(F.P.length - 2, Math.floor(k)), a = k - i, p = F.P[i], q = F.P[i + 1], o = {}; for (const m in p) o[m] = mix(p[m], q[m], a); o.dir = (p.dir + ((q.dir - p.dir + 540) % 360 - 180) * a + 360) % 360; return o; }
  const DEVS = [-600, -450, -300, -150, 0, 150, 300, 450, 600], VC = {}; const devs = (key, route, dep) => { const k = [key, route, dep].join(); return VC[k] || (VC[k] = DEVS.map(o => { const f = flight(key, route, dep, o); return { o, h: f.h, nm: f.nm, md: f.md, out: f.P.some(p => Math.abs(p.x) > XW * 0.98 || Math.abs(p.n) > NW * 0.98) }; })); };

  const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { RE, D, NM, KTS, XW, NW, GX, GY, UX, UY, proj, unproj, north, dist, kmTrue, dirOf, cl, mix, ss, CASES, WX, unpack, raw, mixT, field, upsample, grid, bil, val, idx, date, dayS, dateS, MON, contours, thr, bergOf, storm, berg, best, BEST, deepest, CITY, city, at, diary, PORTS, APT0, XWL, FTH, port, PST, metar, altErr, STG, IX, IP, stg, spl, fronts, ideal, BELT, beltOn, ROUTES, ROUTE0, DEP0, TAS, FLK, CTM, CTS, flight, flightAt, DEVS, devs, rng };
})();
if (typeof module !== 'undefined') module.exports = BC;
