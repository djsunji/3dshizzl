// Rechnungen ohne Bild, mit node prüfbar. Lage o: { src: 'enso' | 'nao' | 'ev', p: −1 … +1, s: 'djf' | 'jjas', m: 0 … 23 }.
//   enso: p = +1 ist das Mittel der sieben starken El-Niño-Winter, −1 das der neun La-Niña-Winter, 0 das Mittel aller Jahre.
//   nao:  p = +1 ist das Mittel der Wintermonate mit stark positiver, −1 mit stark negativer NAO.
//   ev:   Monat m ab Januar 1997 (tropischer Pazifik).
const NK = (() => {
  const D = typeof KD !== 'undefined' ? KD : require('./02-klimadaten.js');
  const DEG = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), KTS = 1.943844;
  const bytes = s => { if (typeof atob === 'function') { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; } return new Uint8Array(Buffer.from(s, 'base64')); };
  const NX = 120, NY = 61, NC = NX * NY, DC = new Map();
  // f: { a, d } (Abweichung, ein Byte mit Vorzeichen) oder { lo, hi, w, d }
  function dec(f) {
    let o = DC.get(f); if (o) return o; const b = bytes(f.d);
    if (f.a !== undefined) { const h = new Int8Array(b.buffer); o = new Float32Array(h.length); for (let i = 0; i < o.length; i++) o[i] = h[i] / 127 * f.a; }
    else { const w = f.w === 2, n = w ? b.length / 2 : b.length, top = w ? 65535 : 255; o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = f.lo + (w ? b[2 * i] + 256 * b[2 * i + 1] : b[i]) / top * (f.hi - f.lo); }
    DC.set(f, o); return o;
  }
  /* ---------- Karten 120 × 61 ---------- */
  const FC = new Map(), keep = (k, f) => { let o = FC.get(k); if (!o) { o = f(); if (FC.size > 160) FC.delete(FC.keys().next().value); FC.set(k, o); } return o; };
  const q2 = p => Math.round(clamp(p, -1, 1) * 50) / 50;
  // Abweichung vom Mittel
  function ano(k, o) {
    const p = q2(o.p); return keep(['a', k, o.src, p, o.s].join(), () => {
      const G = o.src === 'nao' ? D.nao[k] : D[o.s || 'djf'][k], r = new Float32Array(NC); if (!G || !p) return r;
      const A = dec(o.src === 'nao' ? (p > 0 ? G.p : G.n) : p > 0 ? G.en : G.ln), w = Math.abs(p); for (let i = 0; i < NC; i++) r[i] = A[i] * w; return r;
    });
  }
  const mean = (k, o) => dec(D[o.src === 'nao' ? 'djf' : o.s || 'djf'][k].m);
  function map(k, o) { return keep(['m', k, o.src, q2(o.p), o.s].join(), () => { const M = mean(k, o), A = ano(k, o), r = new Float32Array(NC), pos = k === 'rain' || k === 'cloud'; for (let i = 0; i < NC; i++) r[i] = pos ? Math.max(0, M[i] + A[i]) : M[i] + A[i]; return r; }); }
  function bil(F, lon, lat) {
    let x = (lon + 180) / 3; const y = clamp((lat + 90) / 3, 0, NY - 1.0001), j = Math.floor(y), v = y - j; x = ((x % NX) + NX) % NX;
    const i = Math.floor(x), u = x - i, i1 = (i + 1) % NX, a = j * NX, b = a + NX; return (F[a + i] * (1 - u) + F[a + i1] * u) * (1 - v) + (F[b + i] * (1 - u) + F[b + i1] * u) * v;
  }
  const at = (k, lon, lat, o) => bil(map(k, o), lon, lat), dif = (k, lon, lat, o) => bil(ano(k, o), lon, lat);
  // Wie einig sind sich die einzelnen Winter? → [Anzahl mit Plus, Anzahl gesamt] an der nächsten Zelle; NAO: Monate
  function agree(k, lon, lat, o) {
    const i = ((Math.round((lon + 180) / 3) % NX) + NX) % NX, j = clamp(Math.round((lat + 90) / 3), 0, NY - 1), G = o.src === 'nao' ? D.nao[k] : D[o.s || 'djf'][k], up = o.p >= 0; if (!G) return null;
    const s = o.src === 'nao' ? (up ? G.cp : G.cn) : up ? G.cen : G.cln; if (!s) return null; const c = keep('c' + o.src + k + (o.s || '') + up, () => bytes(s))[j * NX + i], n = o.src === 'nao' ? (up ? D.nao.np : D.nao.nn) : up ? 7 : 9; return [o.src === 'nao' ? Math.round(c / 100 * n) : c, n];
  }

  /* ---------- Pazifik am Äquator ---------- */
  // Karten 1997/98: 68 × 21, Länge 99 … 300, Breite −30 … 30
  const EX = 68, EY = 21, evF = (k, m) => { const a = dec(D.ev[k]), n = EX * EY, i = clamp(Math.floor(m), 0, 23), j = Math.min(23, i + 1), f = clamp(m - i, 0, 1), r = new Float32Array(n); for (let q = 0; q < n; q++) r[q] = a[i * n + q] * (1 - f) + a[j * n + q] * f; return r; };
  const evMap = (k, m) => keep('ev' + k + Math.round(m * 10), () => evF(k, Math.round(m * 10) / 10));
  function evAt(k, lon, lat, m) { const F = evMap(k, m), x = clamp(((lon + 360) % 360 - 99) / 3, 0, EX - 1.0001), y = clamp((lat + 30) / 3, 0, EY - 1.0001), i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = j * EX + i; return (F[a] * (1 - u) + F[a + 1] * u) * (1 - v) + (F[a + EX] * (1 - u) + F[a + EX + 1] * u) * v; }
  // Feld im Pazifik, gleich für Phase und Ereignis; lon 0 … 360
  const pac = (k, lon, lat, o) => o.src === 'ev' ? evAt(k, lon, lat, o.m) : at(k, lon, lat, o);
  const pacA = (k, lon, lat, o) => o.src === 'ev' ? evAt(k + 'A', lon, lat, o.m) : dif(k, lon, lat, o);
  // Schnitt durch das Meer: 55 Längen ab 120°E je 3°, 21 Tiefen je 20 m
  const SX = 55, SZ = 21;
  function sea(o) { return keep('sea' + (o.src === 'ev' ? 'e' + Math.round(o.m * 10) : q2(o.p)), () => { const n = SX * SZ, r = new Float32Array(n);
    if (o.src === 'ev') { const a = dec(D.ev.sea), m = Math.round(o.m * 10) / 10, i = clamp(Math.floor(m), 0, 23), j = Math.min(23, i + 1), f = clamp(m - i, 0, 1); for (let q = 0; q < n; q++) r[q] = a[i * n + q] * (1 - f) + a[j * n + q] * f; }
    else { const M = dec(D.sea.m), p = q2(o.p), A = dec(p > 0 ? D.sea.en : D.sea.ln), w = Math.abs(p); for (let q = 0; q < n; q++) r[q] = M[q] + A[q] * w; } return r; }); }
  function seaA(o) { return keep('seaA' + (o.src === 'ev' ? 'e' + Math.round(o.m * 10) : q2(o.p)), () => { const n = SX * SZ, r = new Float32Array(n);
    if (o.src === 'ev') { const a = dec(D.ev.seaA), m = Math.round(o.m * 10) / 10, i = clamp(Math.floor(m), 0, 23), j = Math.min(23, i + 1), f = clamp(m - i, 0, 1); for (let q = 0; q < n; q++) r[q] = a[i * n + q] * (1 - f) + a[j * n + q] * f; }
    else { const p = q2(o.p), A = dec(p > 0 ? D.sea.en : D.sea.ln), w = Math.abs(p); for (let q = 0; q < n; q++) r[q] = A[q] * w; } return r; }); }
  function seaAt(F, lon, z) { const x = clamp((lon - 120) / 3, 0, SX - 1.0001), y = clamp(z / 20, 0, SZ - 1.0001), i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = j * SX + i; return (F[a] * (1 - u) + F[a + 1] * u) * (1 - v) + (F[a + SX] * (1 - u) + F[a + SX + 1] * u) * v; }
  // Thermokline als Tiefe der 20-°C-Fläche (m)
  function d20(lon, o) { const F = sea(o); let a = seaAt(F, lon, 0); if (a <= 20) return 0; for (let z = 5; z <= 400; z += 5) { const b = seaAt(F, lon, z); if (b <= 20) return z - 5 + 5 * (a - 20) / (a - b); a = b; } return 400; }
  // Meereshöhe aus der Wärmeausdehnung der obersten 400 m (m, gegen Wasser von 10 °C)
  function height(lon, o) { const F = sea(o); let h = 0; for (let z = 0; z < 400; z += 20) { const T = (seaAt(F, lon, z) + seaAt(F, lon, z + 20)) / 2, al = (0.7 + 0.1 * (T + 10) / 2) * 1e-4; h += al * (T - 10) * 20; } return h; }
  const sst = (lon, o) => (pac('sst', lon, 0, o));
  // Kennzahl: Mittel der Abweichung in einem Gebiet
  const BOX = { n12: [270, 280, -10, 0], n3: [210, 270, -5, 5], n34: [190, 240, -5, 5], n4: [160, 210, -5, 5] };
  function box(id, o) { const b = BOX[id]; let s = 0, w = 0; for (let la = b[2] + 0.5; la < b[3]; la++) for (let lo = b[0] + 1; lo < b[1]; lo += 2) { const c = Math.cos(la * DEG); s += c * pacA('sst', lo, la, o); w += c; } return s / w; }

  /* ---------- Walker-Zirkulation: Stromfunktion aus der Vertikalbewegung (5°S–5°N) ---------- */
  const LEV = D.walk.lev, WX = 64;
  function omega(o) { return keep('om' + (o.src === 'ev' ? 'e' + Math.round(o.m * 10) : q2(o.p)), () => { const n = 13 * WX, r = new Float32Array(n);
    if (o.src === 'ev') { const a = dec(D.ev.ww), m = Math.round(o.m * 10) / 10, i0 = clamp(Math.floor(m), 0, 23); // Mittel über drei Monate: einzelne Monate sind unruhig
      let c = 0; for (let k = -1; k <= 2; k++) { const i = i0 + k; if (i < 0 || i > 23) continue; const w = Math.max(0, 1.6 - Math.abs(i - m)); c += w; for (let q = 0; q < n; q++) r[q] += w * a[i * n + q]; } for (let q = 0; q < n; q++) r[q] /= c; }
    else { const M = dec(D.walk.wm), p = q2(o.p), A = dec(p > 0 ? D.walk.we : D.walk.wl), w = Math.abs(p); for (let q = 0; q < n; q++) r[q] = M[q] + A[q] * w; } return r; }); }
  // ψ auf 180 Längen (je 2°, ab 0°E) × 35 Höhen (je 0,5 km); steigende Luft (ω < 0) links von sinkender
  const zOf = p => p > 226.32 ? (1 - Math.pow(p / 1013.25, 1 / 5.25588)) / 0.0225577 : 11 + 6.34162 * Math.log(226.32 / p), pOf = z => z < 11 ? 1013.25 * Math.pow(1 - 0.0225577 * z, 5.25588) : 226.32 * Math.exp(-(z - 11) / 6.34162);
  const PX = 180, PZ = 35;
  function omAt(F, lon, p) { const x = ((lon % 360) + 360) % 360 / 5.625, i = Math.floor(x) % WX, u = x - Math.floor(x), i1 = (i + 1) % WX; if (p < 50) return 0; if (p >= 1000) p = 1000; let k = 0; while (k < 11 && p > LEV[k + 1]) k++; const v = clamp((p - LEV[k]) / (LEV[k + 1] - LEV[k]), 0, 1), a = k * WX, b = a + WX; return (F[a + i] * (1 - u) + F[a + i1] * u) * (1 - v) + (F[b + i] * (1 - u) + F[b + i1] * u) * v; }
  function psi(o) { return keep('psi' + (o.src === 'ev' ? 'e' + Math.round(o.m * 10) : q2(o.p)), () => { const F = omega(o), r = new Float32Array(PX * PZ);
    for (let j = 0; j < PZ; j++) { const z = j * 0.5, p = pOf(z), fade = clamp(z / 1.2, 0, 1) * clamp((17 - z) / 2.5, 0, 1); let m = 0; const w = []; for (let i = 0; i < PX; i++) { w.push(omAt(F, i * 2, p)); m += w[i]; } m /= PX;
      let s = 0, t = 0; const c = []; for (let i = 0; i < PX; i++) { s += (w[i] - m) + (w[(i + 1) % PX] - m); c.push(s); t += s; } for (let i = 0; i < PX; i++) r[j * PX + i] = (c[i] - t / PX) * fade; } return r; }); }

  /* ---------- Druckzentren des Nordatlantiks und Zahlen zur NAO ---------- */
  function ext(k, b, hi, o) { const F = map(k, o); let q = null; for (let lo = b[0]; lo <= b[1]; lo++) for (let la = b[2]; la <= b[3]; la++) { const v = bil(F, lo, la); if (!q || (hi ? v > q.v : v < q.v)) q = { v, lon: lo, lat: la }; } return q; }
  function centres(o) { const a = ext('slp', [-50, -5, 26, 48], true, o), i = ext('slp', [-55, 0, 54, 74], false, o); return { az: a, ic: i, d: at('slp', -9.1, 38.7, o) - at('slp', -22, 64.1, o) }; }   // d: Lissabon − Reykjavik
  function jet(o) { const U = map('u2', o), V = map('v2', o); let q = { v: 0 }; for (let lo = -85; lo <= -5; lo += 2) for (let la = 20; la <= 66; la += 2) { const v = Math.hypot(bil(U, lo, la), bil(V, lo, la)) * KTS; if (v > q.v) q = { v, lon: lo, lat: la }; } let s = 0, w = 0; for (let lo = -30; lo <= 0; lo += 3) for (let la = 20; la <= 70; la += 1) { const c = Math.max(0, bil(U, lo, la) - 12); s += c * la; w += c; } q.exit = s / w; return q; }   // exit: mittlere Breite des Westwinds am Ausgang

  /* ---------- Flug Zürich–New York auf FL390: beste Strecke im mittleren Wind ---------- */
  const TAS = 487, A = [8.55, 47.46], B = [-73.78, 40.64], vec = (lo, la) => [Math.cos(la * DEG) * Math.cos(lo * DEG), Math.cos(la * DEG) * Math.sin(lo * DEG), Math.sin(la * DEG)], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  function track(a, b, off1, off2, U, V, N) {   // Grosskreis, seitlich verschoben (Grad) mit zwei Sinuswellen
    const w = Math.acos(dot(a, b)), n = cross(a, b), nl = Math.hypot(...n), P = [], nn = n.map(x => x / nl); let h = 0, nm = 0;
    for (let i = 0; i <= N; i++) { const u = i / N, s = Math.sin((1 - u) * w) / Math.sin(w), t = Math.sin(u * w) / Math.sin(w), e = (off1 * Math.sin(Math.PI * u) + off2 * Math.sin(2 * Math.PI * u)) * DEG, g = [0, 1, 2].map(k => (a[k] * s + b[k] * t) * Math.cos(e) + nn[k] * Math.sin(e)); P.push({ lat: Math.asin(clamp(g[2], -1, 1)) / DEG, lon: Math.atan2(g[1], g[0]) / DEG, g }); }
    for (let i = 0; i < N; i++) { const p = P[i], q = P[i + 1], d = Math.acos(clamp(dot(p.g, q.g), -1, 1)) / DEG * 60, lo = (p.lon + q.lon) / 2, la = (p.lat + q.lat) / 2, dx = (q.lon - p.lon) * Math.cos(la * DEG), dy = q.lat - p.lat, L = Math.hypot(dx, dy), uu = bil(U, lo, la) * KTS, vv = bil(V, lo, la) * KTS, tail = (uu * dx + vv * dy) / L, cr = (uu * dy - vv * dx) / L, gs = Math.sqrt(TAS * TAS - cr * cr) + tail; p.h = h; p.nm = nm; p.tail = tail; p.u = uu; p.v = vv; p.crs = (Math.atan2(dx, dy) / DEG + 360) % 360; h += d / gs; nm += d; }
    Object.assign(P[N], { h, nm, tail: P[N - 1].tail, u: P[N - 1].u, v: P[N - 1].v, crs: P[N - 1].crs }); return { P, h, nm };
  }
  function flight(west, o) { return keep('fl' + west + o.src + q2(o.p) + o.s, () => { const U = map('u2', o), V = map('v2', o), a = vec(...(west ? A : B)), b = vec(...(west ? B : A)); let x = [0, 0], best = track(a, b, 0, 0, U, V, 40).h; const gc = track(a, b, 0, 0, U, V, 120);
    for (const st of [6, 3, 1.5, 0.75]) for (let go = true, n = 0; go && n < 12; n++) { go = false; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const y = [clamp(x[0] + i * st, -18, 18), clamp(x[1] + j * st, -9, 9)], h = track(a, b, y[0], y[1], U, V, 40).h; if (h < best - 1e-5) { best = h; x = y; go = true; } } }
    const f = track(a, b, x[0], x[1], U, V, 120); return Object.assign(f, { off: x, gc: gc.h, gcNm: gc.nm, mean: f.nm / f.h - TAS, top: Math.max(...f.P.map(p => p.lat)) }); }); }

  // RONI Dezember–Februar der Winter 1980 … 2026 (NOAA CPC, Abruf Dezember 2026)
  const RONI = [0.7, 0, 0.1, 2.4, -0.6, -0.8, -0.3, 1.5, 0.5, -1.6, 0.3, 0.6, 2.1, 0.6, 0.3, 1.2, -0.9, -0.2, 2.1, -1.6, -1.5, -0.8, -0.2, 0.9, 0.2, 0.5, -0.9, 0.6, -1.7, -1.0, 1.4, -1.4, -0.8, -0.5, -0.4, 0.5, 2.1, -0.6, -1.1, 0.7, 0.1, -1.3, -1.2, -0.9, 1.1, -1.1, -0.9];
  const n34 = m => { const a = 18 * 12 + clamp(m, 0, 23.99), i = Math.floor(a), f = a - i; return D.n34[i] * (1 - f) + D.n34[i + 1] * f; }, soi = m => { const a = 18 * 12 + clamp(m, 0, 23.99), i = Math.floor(a), f = a - i; return D.soi[i] * (1 - f) + D.soi[i + 1] * f; };
  return { D, NX, NY, map, ano, mean, bil, at, dif, agree, pac, pacA, evMap, evAt, EX, EY, sea, seaA, seaAt, SX, SZ, d20, height, sst, box, BOX, omega, omAt, psi, PX, PZ, zOf, pOf, centres, jet, flight, RONI, n34, soi, KTS, TAS, clamp };
})();
if (typeof module !== 'undefined') module.exports = NK;
