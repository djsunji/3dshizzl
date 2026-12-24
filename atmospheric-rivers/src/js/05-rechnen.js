// Rechenkern: Karten der zwei Regionen, Felder aus ERA5 (../wetter/*.js, aus werkzeug/wetter.py) in der Fläche und im Raum, der Fluss selbst
// (Achse, Länge, Breite, Wassermenge), Skala nach Ralph u. a. (2019), Regen am Gebirge, Flughäfen mit METAR und Windscherung, Flug.
// Ohne Browser ladbar (pruefen.js).
const AR = (() => {
  const RE = 6371, D = Math.PI / 180, NM = 1.852, KTS = 1.943844, FTM = 3.28084, XW = 4000, NW = 2375;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, ss = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- Karten: winkeltreue Azimutalprojektion um die Mitte der Region; x nach rechts, n nach oben (km) ---------- */
  const REG = { pac: [40, -143], atl: [43, -28] };
  const proj = (r, lon, lat) => { const [P0, L0] = REG[r], s0 = Math.sin(P0 * D), c0 = Math.cos(P0 * D), l = (lon - L0) * D, p = lat * D, k = 2 * RE / (1 + s0 * Math.sin(p) + c0 * Math.cos(p) * Math.cos(l)); return [k * Math.cos(p) * Math.sin(l), k * (c0 * Math.sin(p) - s0 * Math.cos(p) * Math.cos(l))]; };
  const unproj = (r, x, n) => { const [P0, L0] = REG[r], s0 = Math.sin(P0 * D), c0 = Math.cos(P0 * D), h = Math.hypot(x, n) + 1e-9, c = 2 * Math.atan(h / 2 / RE), la = Math.asin(Math.cos(c) * s0 + n * Math.sin(c) * c0 / h); return [L0 + Math.atan2(x * Math.sin(c), h * c0 * Math.cos(c) - n * s0 * Math.sin(c)) / D, la / D]; };
  const north = (r, x, n) => { const q = unproj(r, x, n), p = proj(r, q[0], q[1] + 0.05); return Math.atan2(p[0] - x, p[1] - n) / D; };   // Richtung Nord im Bild, ° im Uhrzeigersinn
  const dist = (a, b) => { const p = a[1] * D, q = b[1] * D, h = Math.sin((q - p) / 2) ** 2 + Math.cos(p) * Math.cos(q) * Math.sin((b[0] - a[0]) * D / 2) ** 2; return 2 * RE * Math.asin(Math.sqrt(h)); };
  const kmTrue = (r, a, b) => dist(unproj(r, ...a), unproj(r, ...b)), dirOf = (u, v, nr) => ((Math.atan2(-u, -v) / D - (nr || 0)) % 360 + 720) % 360;   // woher der Wind weht
  const scaleAt = (x, n) => 1 + (x * x + n * n) / (4 * RE * RE);                // Kartenkilometer je wahren Kilometer

  /* ---------- Die vier Fälle. meas = gemessener Regen (Quellen in der README); hit = wo der Fluss auf das Land trifft ---------- */
  const CASES = {
    des: { n: 'Desmond', s: 'England, December 2015', reg: 'atl', t0: 42, hit: [-5.5, 53.8], at: 'Carlisle', d: 'A river from the Caribbean rains on the hills of Cumbria for more than a day and sets a British record.', mm: 341, mh: 24, mp: 'Honister Pass' },
    cal: { n: 'Pineapple Express', s: 'California, February 2017', reg: 'pac', t0: 36, hit: [-123.2, 38.2], at: 'Oroville', d: 'Warm, moist air from Hawaii meets the Sierra Nevada. The spillway of the Oroville Dam breaks.', mm: 330, mh: 120, mp: 'Feather River basin' },
    bc: { n: 'British Columbia', s: 'Canada, November 2021', reg: 'pac', t0: 36, hit: [-125.2, 48.4], at: 'Hope', d: 'Two days of rain cut every road and railway between Vancouver and the rest of Canada.', mm: 277, mh: 48, mp: 'Hope' },
    vaia: { n: 'Vaia', s: 'Alps, October 2018', reg: 'atl', t0: 66, hit: [12.8, 44.8], at: 'Belluno', d: 'A short, very strong river crosses the Mediterranean and hits the southern Alps.', mm: 850, mh: 72, mp: 'Eastern Alps' },
  };
  const WX = {}, G2 = [129, 77], G3 = [81, 48], HZ = [0, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12], NZ = HZ.length;
  const lay = z => z < 2 ? cl(z, 0, 2) * 2 : z < 6 ? z + 2 : Math.min(11, 8 + (z - 6) / 2);      // Höhe (km) → Schicht 0…11
  function unpack(key, M, b) {
    const F = {}, HF = {}, DM = {}; let o = 0;
    for (const [f, lo, st, w, h, d3] of M.f) {
      const [nx, ny] = d3 === 1 ? G3 : G2, n = (h ? Math.floor(M.end / h) + 1 : 1) * (d3 ? NZ : 1), SZ = nx * ny, A = F[f] = []; HF[f] = h; DM[f] = d3 === 1 ? G3 : G2;
      for (let t = 0; t < n; t++) { const a = new Float32Array(SZ), hi = o + SZ, mask = w ? 65535 : 255; let up = 0, v = 0; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = j * nx + i, d = b[o + q] | (w ? b[hi + q] << 8 : 0); v = ((i ? v : up) + d) & mask; if (!i) up = v; a[q] = lo + v * st; } A.push(a); o += w ? SZ * 2 : SZ; }
    }
    for (const f of ['iu', 'iv']) for (const a of F[f]) for (let q = 0; q < a.length; q++) a[q] = a[q] * Math.abs(a[q]);          // war als Wurzel gespeichert
    F.ivt = F.iu.map((a, i) => { const v = F.iv[i], c = new Float32Array(a.length); for (let q = 0; q < c.length; q++) c[q] = Math.hypot(a[q], v[q]); return c; }); HF.ivt = 3; DM.ivt = G2;
    for (const a of F.q3) for (let q = 0; q < a.length; q++) a[q] = Math.max(0, a[q]) ** 2; for (const f of ['pr', 'rt']) for (const a of F[f]) for (let q = 0; q < a.length; q++) a[q] = a[q] ** 2;
    return WX[key] = { key, reg: M.reg, F, HF, DM, end: M.end, d0: M.d0, pt: M.pt };
  }
  const raw = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); return u; };
  const idx = (W, f, t) => { const L = W.F[f], n = L.length / (is3(f) ? NZ : 1); if (n < 2) return [0, 0, 0]; const u = cl(t / W.HF[f], 0, n - 1), i = Math.min(n - 2, Math.floor(u)); return [i, i + 1, u - i]; }, is3 = f => f[1] === '3';
  function mixT(W, f, t, out) { const [i, j, a] = idx(W, f, t), A = W.F[f][i], B = W.F[f][j]; if (!a && !out) return A; const o = out || new Float32Array(A.length); for (let q = 0; q < o.length; q++) o[q] = A[q] + (B[q] - A[q]) * a; return o; }
  function bil(A, dm, x, n) { const [nx, ny] = dm, u = cl((x + XW) / (2 * XW) * (nx - 1), 0, nx - 1.001), v = cl((NW - n) / (2 * NW) * (ny - 1), 0, ny - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, c = v - j, o = j * nx + i; return (A[o] * (1 - a) + A[o + 1] * a) * (1 - c) + (A[o + nx] * (1 - a) + A[o + nx + 1] * a) * c; }
  function val(key, f, t, x, n) { const W = WX[key], [i, j, a] = idx(W, f, t), p = bil(W.F[f][i], W.DM[f], x, n); return a ? mix(p, bil(W.F[f][j], W.DM[f], x, n), a) : p; }
  function val3(key, f, t, x, n, z) { const W = WX[key], [i, j, a] = idx(W, f, t), L = W.F[f], m = W.DM[f], k = lay(z), k0 = Math.min(NZ - 2, Math.floor(k)), c = k - k0, g = q => mix(bil(L[q * NZ + k0], m, x, n), bil(L[q * NZ + k0 + 1], m, x, n), c); return a ? mix(g(i), g(j), a) : g(i); }
  // glatt vergrössern (Catmull-Rom), 2-fach
  const GX = G2[0], GY = G2[1], UX = (GX - 1) * 2 + 1, UY = (GY - 1) * 2 + 1, C2 = [-0.0625, 0.5625, 0.5625, -0.0625];
  function upsample(A, out) {
    const H = new Float32Array(UX * GY), O = out || new Float32Array(UX * UY);
    for (let j = 0; j < GY; j++) for (let x = 0; x < UX; x++) { const i = x >> 1, b = j * GX, at = k => A[b + cl(k, 0, GX - 1)]; H[j * UX + x] = x & 1 ? C2[0] * at(i - 1) + C2[1] * at(i) + C2[2] * at(i + 1) + C2[3] * at(i + 2) : A[b + i]; }
    for (let y = 0; y < UY; y++) { const j = y >> 1, r = k => cl(k, 0, GY - 1) * UX, a = r(j - 1), b = r(j), c = r(j + 1), d = r(j + 2), o = y * UX; if (y & 1) for (let x = 0; x < UX; x++) O[o + x] = C2[0] * H[a + x] + C2[1] * H[b + x] + C2[2] * H[c + x] + C2[3] * H[d + x]; else for (let x = 0; x < UX; x++) O[o + x] = H[b + x]; }
    return O;
  }
  const grid = (key, f, t) => upsample(mixT(WX[key], f, t));

  /* ---------- Zeit ---------- */
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], z2 = v => String(v).padStart(2, '0');
  const date = (key, t) => new Date(Date.parse(WX[key].d0) + t * 36e5), dayS = (key, t) => { const d = date(key, t); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()].slice(0, 3); }, dateS = (key, t) => { const d = date(key, t); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${z2(d.getUTCHours())} UTC`; };

  /* ---------- Höhenlinien (Gitter in Bildkilometern) ---------- */
  function contours(A, lv, w = UX, h = UY, xw = XW, nw = NW) {
    const sx = 2 * xw / (w - 1), sy = 2 * nw / (h - 1), pt = new Map(), seg = new Map(), out = [], used = new Set();
    const P = (e, i, j) => { const k = (e ? 1e6 : 0) + j * w + i; if (!pt.has(k)) { const a = A[j * w + i], b = e ? A[(j + 1) * w + i] : A[j * w + i + 1], u = (lv - a) / (b - a); pt.set(k, [(i + (e ? 0 : u)) * sx - xw, nw - (j + (e ? u : 0)) * sy]); } return k; };
    const L = (a, b) => { (seg.get(a) || seg.set(a, []).get(a)).push(b); (seg.get(b) || seg.set(b, []).get(b)).push(a); };
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
      const o = j * w + i, m = (A[o] > lv ? 1 : 0) | (A[o + 1] > lv ? 2 : 0) | (A[o + w + 1] > lv ? 4 : 0) | (A[o + w] > lv ? 8 : 0); if (!m || m === 15) continue;
      const t = () => P(0, i, j), b = () => P(0, i, j + 1), l = () => P(1, i, j), r = () => P(1, i + 1, j);
      if (m === 1 || m === 14) L(l(), t()); else if (m === 2 || m === 13) L(t(), r()); else if (m === 4 || m === 11) L(r(), b()); else if (m === 8 || m === 7) L(b(), l()); else if (m === 3 || m === 12) L(l(), r()); else if (m === 6 || m === 9) L(t(), b()); else if (m === 5) { L(l(), t()); L(r(), b()); } else { L(t(), r()); L(b(), l()); }
    }
    const walk = s => { const l = [pt.get(s)]; used.add(s); let c = s, closed = false; for (;;) { const nx = seg.get(c).find(k => !used.has(k)); if (nx === undefined) { closed = l.length > 3 && seg.get(c).includes(s); break; } used.add(nx); l.push(pt.get(nx)); c = nx; } return { P: l, closed }; };
    for (const [k, v] of seg) if (v.length === 1 && !used.has(k)) out.push(walk(k)); for (const k of seg.keys()) if (!used.has(k)) out.push(walk(k)); return out.filter(l => l.P.length > 4);
  }

  /* ---------- Der Fluss: vom Auftreffen an der Küste gegen den Strom, immer dem stärksten Transport nach ---------- */
  const TH = 250, RC = {}; let rn = 0;                                          // Schwelle kg/m/s
  function river(key, t) {
    const k = key + t.toFixed(2); if (k in RC) return RC[k]; if (++rn > 80) { for (const q in RC) delete RC[q]; rn = 0; }
    const W = WX[key], r = W.reg, I = mixT(W, 'ivt', t), U = mixT(W, 'iu', t), N = mixT(W, 'iv', t), iv = (x, n) => bil(I, G2, x, n), h = proj(r, ...CASES[key].hit); let x = h[0], n = h[1], b = 0;
    for (let a = -450; a <= 450; a += 50) for (let c = -450; c <= 450; c += 50) { if (Math.hypot(a, c) > 450) continue; const v = iv(h[0] + a, h[1] + c) * (1 - Math.hypot(a, c) / 1500); if (v > b) { b = v; x = h[0] + a; n = h[1] + c; } }
    if (iv(x, n) < TH) return RC[k] = null;
    const go = (x, n, sg, max) => { const L = []; let du = 0, dn = 0; for (let i = 0; i < max; i++) { const u = bil(U, G2, x, n), v = bil(N, G2, x, n), m = Math.hypot(u, v) || 1; if (i) { du = 0.55 * du + 0.45 * u / m; dn = 0.55 * dn + 0.45 * v / m; } else { du = u / m; dn = v / m; } const l = Math.hypot(du, dn) || 1; du /= l; dn /= l; let bo = 0, bv = iv(x, n); for (let o = -160; o <= 160; o += 40) { const q = iv(x + dn * o, n - du * o) - Math.abs(o) * 0.3; if (q > bv) { bv = q; bo = o; } } const st = cl(bo, -22, 22); x += dn * st; n -= du * st; if (iv(x, n) < TH || Math.abs(x) > XW * 0.985 || Math.abs(n) > NW * 0.985) break; L.push([x, n]); x += sg * du * 50; n += sg * dn * 50; } return L; };
    const B = go(x, n, -1, 170), A = go(x, n, 1, 12).slice(1).reverse(); let P = A.concat(B); if (P.length < 4) return RC[k] = null;   // von der Küste flussaufwärts
    for (let q = 0; q < 4; q++) P = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; });
    let len = 0; const S = P.map((p, i) => { if (i) len += kmTrue(r, P[i - 1], p); return len; }); return RC[k] = { P, S, len, i0: A.length, key, t, max: Math.max(...P.map(p => iv(...p))) };
  }
  const riverAt = (R, u) => { const k = cl(u, 0, 1) * (R.P.length - 1), i = Math.min(R.P.length - 2, Math.floor(k)), a = k - i, p = R.P[i], q = R.P[i + 1], A = R.P[Math.max(0, i - 2)], B = R.P[Math.min(R.P.length - 1, i + 3)], l = Math.hypot(A[0] - B[0], A[1] - B[1]) || 1; return { x: mix(p[0], q[0], a), n: mix(p[1], q[1], a), tx: (A[0] - B[0]) / l, tn: (A[1] - B[1]) / l, km: mix(R.S[i], R.S[i + 1], a) }; };   // tx, tn: Strömungsrichtung
  // Querschnitt: Breite (km, IVT ≥ 250) und Wassermenge (kg/s) quer zur Strömung; o > 0 = rechts der Strömung
  function across(R, u) {
    const q = riverAt(R, u), r = WX[R.key].reg, ks = scaleAt(q.x, q.n), v = (f, o) => val(R.key, f, R.t, q.x + q.tn * o, q.n - q.tx * o), st = 20, run = sg => { let o = 0, s = 0; while (o < 1500 && v('ivt', sg * o) >= TH) { s += (v('iu', sg * o) * q.tx + v('iv', sg * o) * q.tn) * st / ks * 1000; o += st; } return [o, s]; }, a = run(1), b = run(-1);
    return Object.assign(q, { r, wr: a[0], wl: b[0], w: (a[0] + b[0]) / ks, core: ((sg => sg(1) + sg(-1))(sg => { let o = 0; const m = v('ivt', 0) / 2; while (o < 1500 && v('ivt', sg * o) >= m) o += st; return o; })) / ks, flow: a[1] + b[1] - v('ivt', 0) * st / ks * 1000, ivt: v('ivt', 0), wv: v('wv', 0) });
  }
  const AMAZON = 2.1e8, MISS = 1.7e7, RHEIN = 1.05e6;                            // mittlerer Abfluss kg/s: Amazonas, Mississippi, Rhein bei Basel

  /* ---------- Orte ---------- */
  const PL = (r, l) => l.map(([n, lon, lat]) => { const p = proj(r, lon, lat); return { n, lon, lat, x: p[0], y: p[1], r }; });
  const CITY = [...PL('pac', [['San Francisco', -122.38, 37.62], ['Sacramento', -121.59, 38.7], ['Oroville', -121.5, 39.55], ['Reno', -119.77, 39.5], ['Los Angeles', -118.4, 33.94], ['Portland', -122.6, 45.59], ['Seattle', -122.31, 47.45], ['Vancouver', -123.18, 49.19], ['Abbotsford', -122.36, 49.03], ['Hope', -121.44, 49.38], ['Honolulu', -157.92, 21.32], ['Hilo', -155.05, 19.72], ['Anchorage', -150.0, 61.17], ['Kelowna', -119.38, 49.96], ['Las Vegas', -115.15, 36.08], ['Prince Rupert', -130.4, 54.3]]),
    ...PL('atl', [['Carlisle', -2.94, 54.9], ['Isle of Man', -4.62, 54.08], ['Newcastle', -1.69, 55.04], ['Dublin', -6.27, 53.42], ['Shannon', -8.92, 52.7], ['Glasgow', -4.43, 55.87], ['Manchester', -2.27, 53.35], ['London', -0.46, 51.47], ['Lisbon', -9.14, 38.77], ['Las Palmas', -15.39, 27.93], ['Azores', -25.7, 37.74], ['Bermuda', -64.68, 32.36], ['New York', -73.78, 40.64], ['Halifax', -63.51, 44.88], ['San Juan', -66.0, 18.44], ['Reykjavik', -22.6, 63.98], ['Bergen', 5.22, 60.29], ['Paris', 2.55, 49.01], ['Zurich', 8.55, 47.46], ['Milan', 8.72, 45.63], ['Genoa', 8.84, 44.41], ['Venice', 12.35, 45.5], ['Belluno', 12.22, 46.14], ['Innsbruck', 11.34, 47.26], ['Salzburg', 13.0, 47.79], ['Rome', 12.25, 41.8], ['Tunis', 10.23, 36.85], ['Algiers', 3.21, 36.69], ['Marrakesh', -8.04, 31.61], ['Madrid', -3.56, 40.47], ['Geneva', 6.11, 46.24]])].filter(c => Math.abs(c.x) < XW * 0.99 && Math.abs(c.y) < NW * 0.99);
  const city = n => CITY.find(c => c.n === n);
  function at(key, t, x, n) { const W = WX[key], v = f => val(key, f, t, x, n), u = v('us'), w = v('vs'), nr = north(W.reg, x, n); return { ivt: v('ivt'), idir: dirOf(v('iu'), v('iv'), nr), wv: v('wv'), p: v('pm'), ff: Math.hypot(u, w) * KTS, dd: dirOf(u, w, nr), g: v('gu') * KTS, rr: v('pr'), fz: v('fz'), rt: v('rt') }; }
  /* ---------- Skala: höchster Transport und Dauer über 250 kg/m/s an einem Ort ---------- */
  function rate(mx, h) { if (mx < TH || h <= 0) return 0; const c = Math.min(5, Math.floor(mx / 250)); return cl(c + (h < 24 ? -1 : h >= 48 ? 1 : 0), 0, 5); }
  const CATN = ['Below the scale', 'AR 1, weak', 'AR 2, moderate', 'AR 3, strong', 'AR 4, extreme', 'AR 5, exceptional'], CATE = ['Too weak or too short.', 'Mostly useful rain.', 'Mostly useful, sometimes dangerous.', 'Useful and dangerous in equal parts.', 'Mostly dangerous.', 'Dangerous.'];
  function spells(L) { const E = []; let c = null; for (let i = 0; i < L.length; i++) { const a = L[i]; if (a.ivt >= TH) { if (!c) { const p = L[i - 1]; c = { t0: p ? a.t - 3 * (a.ivt - TH) / (a.ivt - p.ivt) : a.t, mx: 0, cut: !p }; E.push(c); } c.mx = Math.max(c.mx, a.ivt); c.t1 = a.t; if (i === L.length - 1) c.cut = true; } else if (c) { c.t1 = L[i - 1].t + 3 * (L[i - 1].ivt - TH) / (L[i - 1].ivt - a.ivt); c = null; } } for (const e of E) { e.h = e.t1 - e.t0; e.cat = rate(e.mx, e.h); } return E; }
  const DC = {}; function diary(key, x, n) { const k = [key, Math.round(x), Math.round(n)].join(); if (DC[k]) return DC[k]; const L = []; for (let t = 0; t <= WX[key].end; t += 3) L.push(Object.assign({ t }, at(key, t, x, n))); const E = spells(L); let b = null; for (const e of E) if (!b || e.cat > b.cat || e.cat === b.cat && e.mx > b.mx) b = e; return DC[k] = { L, E, best: b, cat: b ? b.cat : 0, mx: Math.max(...L.map(a => a.ivt)), rain: L[0].rt }; }

  /* ---------- Feuchte, Luft ---------- */
  const es = T => 6.112 * Math.exp(17.62 * T / (243.12 + T)), pZ = z => 1013.25 * Math.pow(1 - z / 44.33, 5.2559), rh = (q, T, z) => cl(q * pZ(z) / 622 / es(T) * 100, 0, 105), rhoZ = (T, z) => pZ(z) * 100 / (287 * (T + 273.15));   // q g/kg, z km
  // Profil an einem Ort: je Höhe Feuchte, Temperatur, Wind (kt), Transport ρ·q·V in g/m²/s
  function column(key, t, x, n) { const nr = north(WX[key].reg, x, n); return HZ.map(z => { const g = f => val3(key, f, t, x, n, z), q = g('q3'), T = g('t3'), u = g('u3'), v = g('v3'), V = Math.hypot(u, v); return { z, q, T, V, kt: V * KTS, dd: dirOf(u, v, nr), rh: rh(q, T, z), fl: rhoZ(T, z) * q * V, c: g('c3') }; }); }
  // Anteil des Transports unter einer Höhe (km)
  function below(C, z) { let a = 0, b = 0; for (let i = 0; i < C.length - 1; i++) { const h = C[i + 1].z - C[i].z, f = (C[i].fl + C[i + 1].fl) / 2 * h; b += f; if (C[i + 1].z <= z + 1e-6) a += f; } return a / b; }

  /* ---------- Regen am Gebirge: ein Luftpaket je Zeile, das über das wirkliche Gelände strömt (vereinfacht nach Smith und Barstad 2004) ---------- */
  // Block 360 × 180 km; h = Höhen (km) auf BX × BY Punkten, s nach rechts mit der Strömung, t nach oben
  const BX = 144, BY = 72, BL = 360, BW = 180, HM = 3.1, EFF = 0.7;             // HM: Hebung (km), bei der der Dampf auf 1/e sinkt; EFF: Anteil, der wirklich gehoben wird
  function smoothH(h, r) { let A = Float32Array.from(h); for (let q = 0; q < r; q++) { const B = new Float32Array(A.length); for (let j = 0; j < BY; j++) for (let i = 0; i < BX; i++) { let s = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) s += A[cl(j + b, 0, BY - 1) * BX + cl(i + a, 0, BX - 1)] * (2 - Math.abs(a)) * (2 - Math.abs(b)); B[j * BX + i] = s / 16; } A = B; } return A; }
  function slope(hs, o) {                                                         // o: ivt, ang (° Strömung gegen die Blockachse, + = nach links), fz
    const n = BX * BY, R = new Float32Array(n), P = new Float32Array(n), C = new Float32Array(n), ds = BL / (BX - 1), sh = Math.tan(o.ang * D) * ds / (BW / (BY - 1)), dl = ds / Math.cos(o.ang * D), Lc = 8, Lf = 8, bg = o.ivt / 1000 * 0.9, S = new Float32Array(n);
    let W = new Float32Array(BY).fill(o.ivt), K = new Float32Array(BY), H = new Float32Array(BY);
    for (let i = 0; i < BX; i++) {
      const W1 = new Float32Array(BY), K1 = new Float32Array(BY), H1 = new Float32Array(BY);
      for (let j = 0; j < BY; j++) {                                              // j = 0 oben (t = +90 km); die Strömung kommt von weiter unten, wenn ang > 0
        const a = cl(j + sh, 0, BY - 1.001), q = Math.floor(a), f = a - q, g = (A, ii) => { const b = ii * 1; return A[q * BX + b] * (1 - f) + A[(q + 1) * BX + b] * f; }, m = A => A[q] * (1 - f) + A[q + 1] * f, h0 = i ? g(hs, i - 1) : hs[j * BX], h1 = hs[j * BX + i], dh = h1 - h0;
        let w = m(W), k = m(K), r = m(H); const c = dh > 0 ? EFF * w * (1 - Math.exp(-dh / HM)) : 0; w -= c; k += c; if (dh < 0) { const e = k * (1 - Math.exp(dh / 0.5)); k -= e; w += e; const e2 = r * (1 - Math.exp(dh / 1.6)); r -= e2; w += e2; }
        const a1 = k * (1 - Math.exp(-dl / Lc)); k -= a1; r += a1; const p = r * (1 - Math.exp(-dl / Lf)); r -= p; W1[j] = w; K1[j] = k; H1[j] = r; const o1 = j * BX + i, dry = Math.exp(-Math.max(0, -dh) / dl * 40); R[o1] = w; C[o1] = k; S[o1] = dh / dl; P[o1] = p / (dl * 1000) * 3600 + bg * Math.min(1, w / o.ivt) * (0.35 + 0.65 * dry);   // mm/h
      } W = W1; K = K1; H = H1;
    }
    return { P: smoothH(P, 1), R, C: smoothH(C, 1), S, bg };
  }
  const SNOWD = 0.3;                                                            // Schnee schmilzt bis etwa 300 m unter der Nullgradgrenze
  // Föhn: Luft, die oben ihr Wasser verloren hat, sinkt trocken: Erwärmung gegenüber gleicher Höhe auf der Luvseite (K)
  const foehn = (crest, base) => Math.max(0, crest - (base === undefined ? 0.5 : base)) * (9.8 - 6);
  // Blöcke: Mitte und Strömungsrichtung wie in werkzeug/karte.py; Vorgaben aus den Daten; Punkte zum Antippen
  const BLK = { des: { la: 54.45, lo: -3.05, a: 55, ivt: 1000, fz: 2.2, hr: 24, pts: [['Honister Pass', 54.51, -3.2], ['Carlisle', 54.9, -2.94], ['Newcastle', 55.04, -1.69], ['Isle of Man', 54.08, -4.62]] }, cal: { la: 38.95, lo: -121.85, a: 45, ivt: 450, fz: 2.7, hr: 72, pts: [['San Francisco', 37.62, -122.38], ['Sacramento', 38.7, -121.59], ['Oroville', 39.54, -121.49], ['Reno', 39.5, -119.77], ['Upper Feather River', 39.85, -121.2]] }, bc: { la: 49.15, lo: -122.45, a: 52, ivt: 600, fz: 2.4, hr: 48, pts: [['Vancouver', 49.19, -123.18], ['Abbotsford', 49.03, -122.36], ['Hope', 49.38, -121.44], ['Merritt', 50.11, -120.79]] }, vaia: { la: 46.5, lo: 12.4, a: 352, ivt: 800, fz: 2.7, hr: 48, pts: [['Venice', 45.5, 12.35], ['Belluno', 46.14, 12.22], ['Dolomites', 46.38, 11.9], ['Salzburg', 47.79, 13.0]] } };
  const toBlk = (k, la, lo) => { const b = BLK[k], P0 = b.la * D, l = (lo - b.lo) * D, p = la * D, q = 2 * RE / (1 + Math.sin(P0) * Math.sin(p) + Math.cos(P0) * Math.cos(p) * Math.cos(l)), x = q * Math.cos(p) * Math.sin(l), n = q * (Math.cos(P0) * Math.sin(p) - Math.sin(P0) * Math.cos(p) * Math.cos(l)), a = b.a * D; return [x * Math.sin(a) + n * Math.cos(a), -x * Math.cos(a) + n * Math.sin(a)]; };   // km: s mit der Strömung, t nach links
  const blkAt = (A, s, t) => { const u = cl((s / BL + 0.5) * (BX - 1), 0, BX - 1.001), v = cl((0.5 - t / BW) * (BY - 1), 0, BY - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, c = v - j, o = j * BX + i; return (A[o] * (1 - a) + A[o + 1] * a) * (1 - c) + (A[o + BX] * (1 - a) + A[o + BX + 1] * a) * c; };

  /* ---------- Flughäfen: Reihen aus ERA5, Pisten rechtweisend und gerundet ---------- */
  const PORTS = { 'Isle of Man': { c: 'des', ic: 'EGNS', rw: [80, 30] }, Newcastle: { c: 'des', ic: 'EGNT', rw: [70] }, 'San Francisco': { c: 'cal', ic: 'KSFO', rw: [120, 30], nm: { 120: '10', 300: '28', 30: '01', 210: '19' } }, Sacramento: { c: 'cal', ic: 'KSMF', rw: [180], nm: { 180: '17', 360: '35' } }, Vancouver: { c: 'bc', ic: 'CYVR', rw: [100, 140], nm: { 100: '08', 280: '26', 140: '13', 320: '31' } }, Abbotsford: { c: 'bc', ic: 'CYXX', rw: [90, 30], nm: { 90: '07', 270: '25', 30: '01', 210: '19' } }, Venice: { c: 'vaia', ic: 'LIPZ', rw: [40] }, Salzburg: { c: 'vaia', ic: 'LOWS', rw: [160], nm: { 160: '15', 340: '33' } } };
  const XWL = 30;                                                               // Seitenwind mit Böen (kt), Lehrwert
  const lin = (A, h, t) => { const u = cl(t / h, 0, A.length - 1), i = Math.min(A.length - 2, Math.floor(u)); return mix(A[i], A[i + 1], u - i); };
  function port(name, t) {
    const Q = PORTS[name], W = WX[Q.c], a = W.pt[name], l = k => lin(a[k], 3, t), u = l('u'), v = l('v'), ff = Math.hypot(u, v), dd = dirOf(u, v), g = Math.max(l('g'), ff), T = l('t'), Td = Math.min(l('d'), T), rr = Math.max(0, l('r')), i6 = cl(t / 6, 0, a.up.length - 1), i = Math.min(a.up.length - 2, Math.floor(i6)), f = i6 - i, up = HZ.map((z, m) => { const e = k => mix(a.up[i][k][m], a.up[i + 1][k][m], f), uu = e(2), vv = e(3), T = e(1), q = e(0); return { z, q, T, u: uu, v: vv, kt: Math.hypot(uu, vv), dd: dirOf(uu, vv), c: e(4), rh: rh(q, T, z) }; });
    let best = null; for (const r of Q.rw) for (const e of [0, 180]) { const b = (r + e) % 360 || 360, an = (dd - b) * D, x = Math.abs(g * Math.sin(an)), hd = ff * Math.cos(an), k = x + Math.max(0, -hd) * 3; if (!best || k < best.k) best = { k, x, hd, b, n: (Q.nm && Q.nm[b]) || z2(Math.round(b / 10)) }; }
    const lo = up.find(q => q.z <= 6 && q.c > 0.3), c0 = Math.max(...up.filter(q => q.z <= 6).map(q => q.c), rr > 0.3 ? 0.6 : 0), base = lo && lo.z > 1 ? Math.round(lo.z * 3280 / 500) * 500 : Math.max(300, Math.round((T - Td) * 4) * 100), snow = T < 1.2, vis = rr > 8 ? 2000 : rr > 4 ? 3500 : rr > 1.5 ? 6000 : rr > 0.4 ? 8000 : 9999, j = up[1], sh = Math.hypot(j.u - u, j.v - v), llj = up.slice(1, 5).reduce((a, b) => b.kt > a.kt ? b : a);
    const st = best.x > XWL ? 'cross' : sh >= 25 ? 'shear' : rr > 4 ? 'rain' : 'ok';
    return { name, ic: Q.ic, t, ff, dd, g, T, Td, rr, p: l('p'), ivt: l('i'), fz: l('f') / 1000, up, best, base, vis, snow, c0, sh, llj, st, h: a.h, u, v };
  }
  const PST = { cross: 'Crosswind beyond the limit', shear: 'Strong low-level wind shear', rain: 'Moderate to heavy rain', ok: 'Usable' };
  const metar = q => { const w = q.ff < 1 ? '00000KT' : z2(0).slice(1) + String(Math.round(q.dd / 10) * 10 % 360 || 360).padStart(3, '0') + z2(Math.round(q.ff)) + (q.g - q.ff >= 10 ? 'G' + Math.round(q.g) : '') + 'KT', wx = q.rr < 0.1 ? '' : (q.rr < 2.5 ? '-' : q.rr > 10 ? '+' : '') + (q.snow ? 'SN' : 'RA') + ' ', cv = q.c0 > 0.9 ? 'OVC' : q.c0 > 0.55 ? 'BKN' : q.c0 > 0.3 ? 'SCT' : q.c0 > 0.1 ? 'FEW' : '', m = v => (Math.round(v) < 0 ? 'M' : '') + z2(Math.abs(Math.round(v))); return `${w.replace(/^0(?=\d{5}(G|K))/, '')} ${q.vis} ${wx}${cv ? cv + String(q.base / 100).padStart(3, '0') : 'NSC'} ${m(q.T)}/${m(q.Td)} Q${String(Math.floor(q.p)).padStart(4, '0')}`; };

  /* ---------- Flug durch die echten Felder ---------- */
  const ROUTES = { 'hnl-sfo': ['pac', 'Honolulu', 'San Francisco'], 'hnl-yvr': ['pac', 'Honolulu', 'Vancouver'], 'sfo-yvr': ['pac', 'San Francisco', 'Vancouver'], 'jfk-dub': ['atl', 'New York', 'Dublin'], 'lpa-man': ['atl', 'Las Palmas', 'Manchester'], 'lis-gla': ['atl', 'Lisbon', 'Glasgow'], 'tun-zrh': ['atl', 'Tunis', 'Zurich'] }, ROUTE0 = { cal: 'hnl-sfo', bc: 'hnl-yvr', des: 'lis-gla', vaia: 'tun-zrh' };
  const FLS = { 100: [3.05, 300], 180: [5.49, 380], 350: [10.67, 450] };         // Flugfläche: Höhe km, wahre Fluggeschwindigkeit kt
  function flight(key, route, t, fl, back) {
    let [r, A, B] = ROUTES[route]; if (back) [A, B] = [B, A]; A = city(A); B = city(B); const [z, TAS] = FLS[fl], N = 96, P = [], a = [A.lon * D, A.lat * D], b = [B.lon * D, B.lat * D], X = q => [Math.cos(q[1]) * Math.cos(q[0]), Math.cos(q[1]) * Math.sin(q[0]), Math.sin(q[1])], xa = X(a), xb = X(b), w = Math.acos(cl(xa[0] * xb[0] + xa[1] * xb[1] + xa[2] * xb[2], -1, 1)), pos = u => { const f = Math.sin((1 - u) * w) / Math.sin(w), g = Math.sin(u * w) / Math.sin(w), q = [0, 1, 2].map(i => xa[i] * f + xb[i] * g); return proj(r, Math.atan2(q[1], q[0]) / D, Math.asin(cl(q[2], -1, 1)) / D); };
    let d = 0, h = 0, ice = 0, cld = 0, hr = 0, riv = 0;
    for (let i = 0; i <= N; i++) { const p = pos(i / N), a1 = pos(Math.min(1, i / N + 0.004)), b1 = pos(Math.max(0, i / N - 0.004)), dx = a1[0] - b1[0], dn = a1[1] - b1[1], l = Math.hypot(dx, dn), ux = dx / l, un = dn / l, g = f => val3(key, f, t, ...p, z), u = g('u3'), v = g('v3'), al = (u * ux + v * un) * KTS, xw = (u * un - v * ux) * KTS, gs = Math.sqrt(Math.max(1, TAS * TAS - xw * xw)) + al, T = g('t3'), c = g('c3'), st = w * RE / N / NM, ic = c > 0.35 && T < 0 && T > -20 ? 1 : 0, iv = val(key, 'ivt', t, ...p); if (i) { d += st; h += st / gs; if (ic) ice += st; if (c > 0.35) cld += st; if (iv >= TH) riv += st; } P.push({ i, d, h, x: p[0], n: p[1], ux, un, al, xw, gs, kt: Math.hypot(u, v) * KTS, dir: dirOf(u, v, north(r, ...p)), T, c, ice: ic, ivt: iv, rr: val(key, 'pr', t, ...p), fz: val(key, 'fz', t, ...p) / 1000 }); }
    return { P, nm: d, h, ice, cld, riv, wc: d / h - TAS, A, B, route, z, TAS, key, t };
  }
  function flightAt(F, u) { const k = cl(u, 0, 1) * (F.P.length - 1), i = Math.min(F.P.length - 2, Math.floor(k)), a = k - i, p = F.P[i], q = F.P[i + 1], o = {}; for (const m in p) o[m] = mix(p[m], q[m], a); o.dir = (p.dir + ((q.dir - p.dir + 540) % 360 - 180) * a + 360) % 360; return o; }

  const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { RE, D, NM, KTS, FTM, XW, NW, G2, G3, HZ, NZ, GX, GY, UX, UY, REG, proj, unproj, north, dist, kmTrue, dirOf, cl, mix, ss, CASES, WX, unpack, raw, lay, mixT, idx, bil, val, val3, upsample, grid, date, dayS, dateS, MON, contours, TH, river, riverAt, across, AMAZON, MISS, RHEIN, CITY, city, at, rate, CATN, CATE, spells, diary, es, pZ, rh, rhoZ, column, below, BX, BY, BL, BW, smoothH, slope, SNOWD, foehn, BLK, toBlk, blkAt, PORTS, XWL, port, PST, metar, ROUTES, ROUTE0, FLS, flight, flightAt, rng };
})();
if (typeof module !== 'undefined') module.exports = AR;
