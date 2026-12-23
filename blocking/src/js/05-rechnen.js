// Rechenkern: Karte, Wetterfelder aus ERA5 (../wetter/*.js, aus werkzeug/wetter.py), Zentren, Höhenlinien, Bahnen, Blockierungs-Index,
// Wetter an Orten, Rossby-Wellen und Flug. Ohne Browser ladbar (pruefen.js).
const BK = (() => {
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
  const kmTrue = (a, b) => dist(unproj(...a), unproj(...b));
  const vec = (len, deg) => [Math.sin(deg * D) * len, Math.cos(deg * D) * len];

  /* ---------- Wetterlagen ---------- */
  const CASES = {
    west: { n: 'Westerly train', s: 'February 2020', k: 'No block', t0: 24, d: 'One storm after the other: Ciara on the 9th, Dennis on the 15th and 16th.' },
    omega: { n: 'Omega block', s: 'August 2010', k: 'Block', t0: 252, d: 'A high stands over western Russia for weeks, with a low on each side.' },
    dipole: { n: 'High over low', s: 'February and March 2018', k: 'Block', t0: 144, d: 'The high sits near Greenland and Iceland, the lows pass south of it. Siberian air reaches Britain.' },
    fog: { n: 'Winter high', s: 'December 2016', k: 'Block', t0: 96, d: 'High pressure over Europe in the darkest weeks: dry above, grey below.' },
    cut: { n: 'Birth of a cut-off low', s: 'September 2019', k: 'Cut-off low', t0: 72, d: 'A trough over France is pinched off and drops to Spain.' },
    flood: { n: 'Parked cut-off low', s: 'July 2021', k: 'Cut-off low', t0: 96, d: 'A cold pool turns over central Europe for days and rains itself out there.' },
  };
  const WX = {};
  // Ein Paket auspacken: bytes = entpackte Felder (je Feld alle Zeiten, zeilenweise Differenzen)
  function unpack(key, M, bytes) {
    const SZ = M.nx * M.ny, F = {}; let o = 0;
    for (const [f, lo, st, w] of M.f) {
      const A = F[f] = []; for (let t = 0; t < M.n; t++) { const a = new Float32Array(SZ), hi = o + SZ, mask = w ? 65535 : 255; let up = 0, v = 0; for (let j = 0; j < M.ny; j++) for (let i = 0; i < M.nx; i++) { const q = j * M.nx + i, d = bytes[o + q] | (w ? bytes[hi + q] << 8 : 0); v = ((i ? v : up) + d) & mask; if (!i) up = v; a[q] = lo + v * st; } A.push(a); o += w ? SZ * 2 : SZ; }
    }
    return WX[key] = Object.assign({ key, F, end: (M.n - 1) * M.h }, M);
  }
  const raw = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); return u; };
  const GX = 49, GY = 39, DX = 2 * XW / (GX - 1), UP = 3, UX = (GX - 1) * UP + 1, UY = (GY - 1) * UP + 1;
  function mixT(W, f, t) { const u = cl(t / W.h, 0, W.n - 1), i = Math.min(W.n - 2, Math.floor(u)), a = u - i, A = W.F[f][i], B = W.F[f][i + 1], o = new Float32Array(A.length); for (let q = 0; q < o.length; q++) o[q] = A[q] + (B[q] - A[q]) * a; return o; }
  // glatt vergrössern (Catmull-Rom), 3-fach
  const CR = []; for (let k = 0; k < UP; k++) { const u = k / UP; CR.push([-0.5 * u + u * u - 0.5 * u * u * u, 1 - 2.5 * u * u + 1.5 * u * u * u, 0.5 * u + 2 * u * u - 1.5 * u * u * u, -0.5 * u * u + 0.5 * u * u * u]); }
  function upsample(A, out) {
    const H = new Float32Array(UX * GY), O = out || new Float32Array(UX * UY);
    for (let j = 0; j < GY; j++) for (let x = 0; x < UX; x++) { const i = Math.floor(x / UP), w = CR[x % UP], b = j * GX, at = k => A[b + cl(k, 0, GX - 1)]; H[j * UX + x] = x % UP ? w[0] * at(i - 1) + w[1] * at(i) + w[2] * at(i + 1) + w[3] * at(i + 2) : A[b + i]; }
    for (let y = 0; y < UY; y++) { const j = Math.floor(y / UP), w = CR[y % UP], r = k => cl(k, 0, GY - 1) * UX, a = r(j - 1), b = r(j), c = r(j + 1), d = r(j + 2), o = y * UX; if (y % UP) for (let x = 0; x < UX; x++) O[o + x] = w[0] * H[a + x] + w[1] * H[b + x] + w[2] * H[c + x] + w[3] * H[d + x]; else for (let x = 0; x < UX; x++) O[o + x] = H[b + x]; }
    return O;
  }
  const GC = {}; let gn = 0;                                                  // zuletzt gebrauchte Gitter merken
  function grid(key, f, t) { const k = key + f + t.toFixed(2); if (GC[k]) return GC[k]; if (++gn > 160) { for (const q in GC) delete GC[q]; gn = 0; } return GC[k] = upsample(mixT(WX[key], f, t)); }
  function bil(A, nx, ny, x, n) { const u = cl((x + XW) / (2 * XW) * (nx - 1), 0, nx - 1.001), v = cl((NW - n) / (2 * NW) * (ny - 1), 0, ny - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, c = v - j, o = j * nx + i; return (A[o] * (1 - a) + A[o + 1] * a) * (1 - c) + (A[o + nx] * (1 - a) + A[o + nx + 1] * a) * c; }
  function val(key, f, t, x, n) { const W = WX[key], u = cl(t / W.h, 0, W.n - 1), i = Math.min(W.n - 2, Math.floor(u)), a = u - i; return mix(bil(W.F[f][i], GX, GY, x, n), bil(W.F[f][i + 1], GX, GY, x, n), a); }

  /* ---------- Zeit ---------- */
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const date = (key, t) => new Date(Date.parse(WX[key].d0 + 'T00:00:00Z') + t * 36e5), z2 = v => String(v).padStart(2, '0');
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

  /* ---------- Zentren und Bahnen ---------- */
  // Zentrum: äusserster Wert im Umkreis; geschlossen, wenn der Ring in 600 km um mindestens «min» höher liegt (Hoch: im Mittel tiefer, denn Hochs sind breit und langgezogen)
  const CC = {};
  function centres(key, f, t, kind, min) {
    const id = [key, f, t.toFixed(2), kind, min].join(); if (CC[id]) return CC[id]; const A = grid(key, f, t), g = kind === 'L' ? 1 : -1, out = [], sx = 2 * XW / (UX - 1), R = 8;
    for (let j = 4; j < UY - 4; j++) for (let i = 4; i < UX - 4; i++) {
      const v = A[j * UX + i] * g; let ok = true; for (let b = -R; b <= R && ok; b++) for (let a = -R; a <= R; a++) { const y = j + b, x = i + a; if ((a || b) && x >= 0 && y >= 0 && x < UX && y < UY && a * a + b * b <= R * R) { const w = A[y * UX + x] * g; if (w < v || (w === v && (b < 0 || (b === 0 && a < 0)))) { ok = false; break; } } } if (!ok) continue;
      let ring = 1e9, av = 0; const x = i * sx - XW, n = NW - j * sx; for (let a = 0; a < 24; a++) { const w = bil(A, UX, UY, x + 620 * Math.cos(a / 24 * 2 * Math.PI), n + 620 * Math.sin(a / 24 * 2 * Math.PI)) * g; ring = Math.min(ring, w); av += w / 24; } if (kind === 'H') ring = av; if (ring - v >= min) out.push({ x, n, v: v * g, dep: ring - v, k: kind });
    }
    return CC[id] = out.sort((a, b) => b.dep - a.dep);
  }
  // Bahnen: von Zeitschritt zu Zeitschritt das nächste Zentrum im Umkreis, das in der Zeit erreichbar ist
  const TC = {};
  function tracks(key, f, kind, min, vmax) {
    const id = [key, f, kind, min].join(); if (TC[id]) return TC[id]; const W = WX[key], done = []; let live = [];
    for (let s = 0; s < W.n; s++) {
      const t = s * W.h, C = centres(key, f, t, kind, min).map(c => Object.assign({ t }, c)), next = [];
      const P = []; for (const l of live) { const a = l[l.length - 1], b = l[l.length - 2], g = b ? [a.x + (a.x - b.x) * 0.7, a.n + (a.n - b.n) * 0.7] : [a.x, a.n]; for (const c of C) { const d = Math.hypot(c.x - g[0], c.n - g[1]); if (d < (vmax || 75) * W.h) P.push([d, l, c]); } } P.sort((a, b) => a[0] - b[0]); const ul = new Set(), uc = new Set();
      for (const [, l, c] of P) if (!ul.has(l) && !uc.has(c)) { ul.add(l); uc.add(c); l.push(c); next.push(l); } for (const l of live) if (!ul.has(l)) done.push(l); for (const c of C) if (!uc.has(c)) next.push([c]); live = next;
    }
    return TC[id] = done.concat(live).filter(l => l.length >= 3).sort((a, b) => b.length - a.length);
  }
  const trackKm = l => { let s = 0; for (let i = 1; i < l.length; i++) s += kmTrue([l[i - 1].x, l[i - 1].n], [l[i].x, l[i].n]); return s; };

  /* ---------- Blockierungs-Index (Tibaldi und Molteni 1990) ---------- */
  const step = (W, t) => cl(Math.round(t / W.h), 0, W.n - 1);
  const blocked = (key, t) => { const W = WX[key]; return W.idx[step(W, t)]; };
  const gradAt = (key, t, lon) => { const W = WX[key], i = cl(Math.round((lon + 60) / 3), 0, W.lons.length - 1); return { lon: W.lons[i], s: W.gr[step(W, t)][i][0], n: W.gr[step(W, t)][i][1], on: W.idx[step(W, t)][i] === '1' }; };
  // längste Zeit (Tage), in der irgendwo zwischen a und b Grad Länge mindestens drei Nachbarn blockiert sind
  function runDays(key, a, b) { const W = WX[key]; let best = 0, c = 0; for (let s = 0; s < W.n; s++) { const r = W.lons.map((l, i) => l >= a && l <= b ? W.idx[s][i] : '0').join(''); if (/111/.test(r)) { c++; best = Math.max(best, c); } else c = 0; } return best * W.h / 24; }

  /* ---------- Wetter an einem Ort ---------- */
  const CITY = [['London', -0.5, 51.5], ['Zurich', 8.5, 47.4], ['Moscow', 37.6, 55.7], ['Madrid', -3.7, 40.4], ['Valencia', -0.5, 39.5], ['Paris', 2.4, 48.9], ['Cologne', 7.0, 50.9], ['Berlin', 13.4, 52.5], ['Oslo', 10.8, 59.9], ['Stockholm', 18.0, 59.4], ['Helsinki', 25.0, 60.2], ['Reykjavik', -21.9, 64.1], ['Shannon', -8.9, 52.7], ['Lisbon', -9.1, 38.8], ['Rome', 12.4, 41.8], ['Athens', 23.8, 38.0], ['Vienna', 16.5, 48.2], ['Kyiv', 30.6, 50.4], ['Warsaw', 21.0, 52.2], ['Istanbul', 28.8, 41.1], ['Algiers', 3.2, 36.7], ['Azores', -25.7, 37.7], ['Gander', -54.6, 48.9], ['Tromso', 18.9, 69.7], ['Greenland south', -44, 61], ['Kazan', 49.1, 55.8]].map(([n, lon, lat]) => { const p = proj(lon, lat); return { n, lon, lat, x: p[0], y: p[1] }; });
  const city = n => CITY.find(c => c.n === n);
  const WT = { ts: 'Thunderstorms', hr: 'Heavy rain', ra: 'Rain', lr: 'Light rain', sn: 'Snow', hs: 'Heavy snow', st: 'Fog or low stratus', ov: 'Overcast', bk: 'Cloudy', sc: 'Some cloud', cl: 'Clear' };
  function at(key, t, x, n) {
    const v = f => val(key, f, t, x, n), nr = north(x, n), us = v('us'), vs = v('vs'), u3 = v('u3'), v3 = v('v3'), dir = (u, w) => ((Math.atan2(-u, -w) / D - nr) % 360 + 720) % 360, pr = v('pr') ** 2, T = v('t2') - 273.15, cc = cl(v('cc'), 0, 1), cb = v('cb'), rl = v('rl'), rm = v('rm');
    const kt = Math.hypot(us, vs) * KTS, o = { x, n, p: v('pm'), T, z5: v('z5'), t5: v('t5') - 273.15, z3: v('z3'), t3: v('t3') - 273.15, t8: v('t8') - 273.15, ff: kt, dd: dir(us, vs), f3: Math.hypot(u3, v3) * KTS, d3: dir(u3, v3), u3, v3, zt: v('zt'), cc, mm: pr, cb, rl, rm };
    const snow = T < 1 && o.t8 < -2; o.w = cb > 0.42 && pr > 1 ? 'ts' : pr > 9 ? (snow ? 'hs' : 'hr') : pr > 2 ? (snow ? 'sn' : 'ra') : pr > 0.6 ? (snow ? 'sn' : 'lr') : rl > 0.86 && rm < 0.62 && cc > 0.55 && kt < 14 ? 'st' : cc > 0.88 ? 'ov' : cc > 0.6 ? 'bk' : cc > 0.25 ? 'sc' : 'cl'; return o;
  }
  // Tagebuch: ein Eintrag je Schritt; daraus die mittlere Änderung von einem Tag zum nächsten
  const DC = {}; function diary(key, x, n) { const k = [key, Math.round(x), Math.round(n)].join(); if (DC[k]) return DC[k]; const W = WX[key], L = []; for (let s = 0; s < W.n; s++) L.push(Object.assign({ t: s * W.h }, at(key, s * W.h, x, n))); const q = 24 / W.h; let dp = 0, dT = 0, c = 0, z = 0; for (let i = q; i < L.length; i++) { dp += Math.abs(L[i].p - L[i - q].p); dT += Math.abs(L[i].T - L[i - q].T); z += Math.abs(L[i].z5 - L[i - q].z5); c++; } let wet = 0; const days = Math.floor((W.n - 1) / q); for (let d = 0; d < days; d++) { let r = 0; for (let i = 0; i < q; i++) r += L[d * q + i].mm * W.h / 6; if (r > 1) wet++; } return DC[k] = { L, dp: dp / c, dT: dT / c, dz: z / c, wet, days, pmin: Math.min(...L.map(o => o.p)), pmax: Math.max(...L.map(o => o.p)) }; }

  /* ---------- Rossby-Wellen auf der Halbkugel (Modellrechnung) ---------- */
  const LATW = 55, CIRC = 2 * Math.PI * RE * Math.cos(LATW * D), BETA = 2 * OM * Math.cos(LATW * D) / (RE * 1000);
  const waveL = n => CIRC / n, swim = Lkm => BETA * (Lkm * 1000) ** 2 / (4 * Math.PI ** 2), phase = (U, n) => U - swim(waveL(n)), statL = U => 2 * Math.PI * Math.sqrt(U / BETA) / 1000;   // km, m/s
  // Höhe der 500-hPa-Fläche: Westwindband um 52° N plus Welle (Ausschlag A in m)
  const uJet = (U, lat) => U * (0.32 + 1.05 * Math.exp(-(((lat - 52) / 11) ** 2))), envW = lat => Math.exp(-(((lat - 56) / 14) ** 2));
  const ZB = {}; function zBase(U, lat) { if (!ZB[U]) { const a = ZB[U] = [5870]; for (let i = 1; i <= 260; i++) { const l = 25 + (i - 0.5) * 0.25; a.push(a[i - 1] - fCor(l) / G * uJet(U, l) * 0.25 * D * RE * 1000); } } const q = cl((lat - 25) / 0.25, 0, 259.99), i = Math.floor(q); return mix(ZB[U][i], ZB[U][i + 1], q - i); }
  const zWave = (w, lon, lat, ph) => zBase(w.U, lat) + w.A * envW(lat) * Math.cos(w.n * lon * D - ph);
  // Wind (m/s) nach Osten und Norden, geostrophisch
  function windW(w, lon, lat, ph) { const f = fCor(lat), a = RE * 1000, e = envW(lat), de = -2 * (lat - 56) / 196 * e / D; const c = Math.cos(w.n * lon * D - ph), s = Math.sin(w.n * lon * D - ph); return [uJet(w.U, lat) - G / f / a * w.A * de * c, G / f / (a * Math.cos(lat * D)) * -w.A * e * w.n * s]; }
  // Blockiert die Welle? Kleinster Westwind auf der Achse des Rückens (Norden) und des Trogs (Süden)
  function closed(w) { let r = 1e9, t = 1e9; for (let l = 34; l <= 74; l += 0.5) { r = Math.min(r, windW(w, 0, l, 0)[0]); t = Math.min(t, windW(w, 180 / w.n, l, 0)[0]); } return { ridge: r, trough: t }; }

  /* ---------- Flug ---------- */
  const ISA = z => z < 11000 ? 15 - 0.0065 * z : -56.5, FLS = { 180: { f: 'z5', T: 't5', p: 500 }, 300: { f: 'z3', T: 't3', p: 300 } };
  const ROUTES = { 'gan-snn': ['Gander', 'Shannon'], 'snn-gan': ['Shannon', 'Gander'], 'lis-rom': ['Lisbon', 'Rome'], 'par-vie': ['Paris', 'Vienna'], 'lon-hel': ['London', 'Helsinki'], 'ber-mow': ['Berlin', 'Moscow'], 'mad-osl': ['Madrid', 'Oslo'] };
  const TAS = 440;
  function gc(a, b, u) { const v = q => [Math.cos(q[1] * D) * Math.cos(q[0] * D), Math.cos(q[1] * D) * Math.sin(q[0] * D), Math.sin(q[1] * D)], A = v(a), B = v(b), w = Math.acos(cl(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)), s = Math.sin(w), p = Math.sin((1 - u) * w) / s, q = Math.sin(u * w) / s, r = [0, 1, 2].map(i => p * A[i] + q * B[i]); return [Math.atan2(r[1], r[0]) / D, Math.asin(r[2]) / D]; }
  function flight(key, route, t, fl) {
    const [A, B] = ROUTES[route].map(city), L = dist([A.lon, A.lat], [B.lon, B.lat]) / NM, N = 80, P = [], q = FLS[fl], vv = (f, x, n) => val(key, f, t, x, n); let h = 0;
    for (let i = 0; i <= N; i++) {
      const ll = gc([A.lon, A.lat], [B.lon, B.lat], i / N), p = proj(...ll), a = proj(...gc([A.lon, A.lat], [B.lon, B.lat], Math.min(1, i / N + 0.01))), b = proj(...gc([A.lon, A.lat], [B.lon, B.lat], Math.max(0, i / N - 0.01))), d = Math.hypot(a[0] - b[0], a[1] - b[1]), ux = (a[0] - b[0]) / d, un = (a[1] - b[1]) / d;
      let u, w; if (fl === 300) { u = vv('u3', ...p); w = vv('v3', ...p); } else { const e = 120, k = scale(...p), f = fCor(ll[1]); u = -G / f * (vv('z5', p[0], p[1] + e) - vv('z5', p[0], p[1] - e)) / (2000 * e) * k; w = G / f * (vv('z5', p[0] + e, p[1]) - vv('z5', p[0] - e, p[1])) / (2000 * e) * k; }
      const al = (u * ux + w * un) * KTS, xw = (u * un - w * ux) * KTS, gs = Math.sqrt(Math.max(1, TAS * TAS - xw * xw)) + al, z = vv(q.f, ...p), T = vv(q.T, ...p) - 273.15; if (i) h += L / N / gs;
      P.push({ i, d: L * i / N, h, x: p[0], n: p[1], ux, un, al, xw, gs, kt: Math.hypot(u, w) * KTS, dir: ((Math.atan2(-u, -w) / D - north(...p)) % 360 + 720) % 360, z, ft: z * FTM, T, dev: T - ISA(fl * 100 / FTM), zt: vv('zt', ...p), cb: vv('cb', ...p), pr: vv('pr', ...p) ** 2, rl: vv('rl', ...p), rm: vv('rm', ...p), rh: vv('rh', ...p), cc: vv('cc', ...p) });
    }
    return { P, nm: L, h, wc: L / h - TAS, A, B, fl, route };
  }
  function flightAt(F, u) { const k = cl(u, 0, 1) * (F.P.length - 1), i = Math.min(F.P.length - 2, Math.floor(k)), a = k - i, p = F.P[i], q = F.P[i + 1], o = {}; for (const m in p) o[m] = mix(p[m], q[m], a); o.dir = (p.dir + ((q.dir - p.dir + 540) % 360 - 180) * a + 360) % 360; return o; }
  // Dieselbe Strecke jeden Tag um 12 UTC: Flugzeit in Minuten
  const WC = {}; function week(key, route, fl) { const k = key + route + fl; if (WC[k]) return WC[k]; const W = WX[key], o = []; for (let t = 12; t <= W.end; t += 24) { const f = flight(key, route, t, fl); o.push({ t, min: f.h * 60, wc: f.wc }); } return WC[k] = o; }

  const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { RE, D, NM, G, KTS, FTM, XW, NW, GX, GY, UX, UY, DX, proj, unproj, scale, north, dist, kmTrue, vec, cl, mix, ss, fCor, CASES, WX, unpack, raw, mixT, upsample, grid, bil, val, date, dayS, dateS, MON, contours, centres, tracks, trackKm, step, blocked, gradAt, runDays, CITY, city, WT, at, diary, LATW, CIRC, BETA, waveL, swim, phase, statL, uJet, zBase, zWave, windW, closed, ROUTES, FLS, TAS, ISA, flight, flightAt, week, rng };
})();
if (typeof module !== 'undefined') module.exports = BK;
