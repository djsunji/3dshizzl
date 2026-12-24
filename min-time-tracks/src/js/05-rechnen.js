// Rechenkern ohne Bild, auch mit node prüfbar: Kugelgeometrie, Winddreieck, Zeitfronten, schnellste Strecke, ein Steuerkurs.
// Winkel als Einheitsvektoren [x, y, z] (Nordpol nach +y, Länge 0 nach +x, 90° West nach +z wie im Bild), Strecken in NM, Zeiten in Stunden, Wind in kt.
const MT = (() => {
  const D = Math.PI / 180, NM = 60 / D, KTS = 1.943844, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const vec = (lon, lat) => [Math.cos(lat * D) * Math.cos(lon * D), Math.sin(lat * D), -Math.cos(lat * D) * Math.sin(lon * D)];
  const ll = p => [Math.atan2(-p[2], p[0]) / D, Math.asin(clamp(p[1], -1, 1)) / D];
  const ang = (a, b) => { const c = cross(a, b); return Math.atan2(Math.hypot(c[0], c[1], c[2]), dot(a, b)); };
  const PORTS = { lon: ['London', -0.46, 51.47, 'EGLL'], nyc: ['New York', -73.78, 40.64, 'KJFK'], zrh: ['Zürich', 8.55, 47.46, 'LSZH'], sfo: ['San Francisco', -122.37, 37.62, 'KSFO'], tyo: ['Tokyo', 140.39, 35.76, 'RJAA'], lax: ['Los Angeles', -118.41, 33.94, 'KLAX'], syd: ['Sydney', 151.18, -33.95, 'YSSY'], scl: ['Santiago', -70.79, -33.39, 'SCEL'], sin: ['Singapore', 103.99, 1.36, 'WSSS'] };
  const ROUTES = { atl: ['nyc', 'lon'], pac: ['tyo', 'lax'], zrh: ['zrh', 'sfo'], sou: ['syd', 'scl'], sin: ['sfo', 'sin'] };
  const LV = [300, 340, 390];

  /* ---------- Wind ---------- */
  // Tag: { u: [3 × Float32Array], v, z } auf 240 × 121 Punkten (1,5°, Länge ab 0° nach Osten, Breite ab −90°), u und v in kt, z in m (250 hPa)
  const DAYS = {}, NX = 240, NY = 121;
  function setDay(k, meta, raw) {
    const n = NX * NY, F = { u: [], v: [], z: null, meta }; let q = 0;
    const get = (lo, st, wide) => { const o = new Float32Array(n), d = new Int32Array(n); for (let i = 0; i < n; i++) d[i] = wide ? raw[q + i] | raw[q + n + i] << 8 : raw[q + i]; q += wide ? 2 * n : n; const M = wide ? 65535 : 255; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const p = j * NX + i, b = i ? d[p - 1] : j ? d[p - NX] : 0; d[p] = (d[p] + b) & M; o[p] = lo + d[p] * st; } return o; };
    for (let l = 0; l < 3; l++) { F.u.push(get(-256, 2)); F.v.push(get(-256, 2)); } F.z = get(8500, 0.5, true); DAYS[k] = F; return F;
  }
  const bil = (F, lon, lat) => { let x = (((lon % 360) + 360) % 360) / 1.5, y = clamp((lat + 90) / 1.5, 0, 119.9999); const i = Math.floor(x) % NX, j = Math.floor(y), a = x - Math.floor(x), b = y - j, i2 = (i + 1) % NX, p = j * NX; return (F[p + i] * (1 - a) + F[p + i2] * a) * (1 - b) + (F[p + NX + i] * (1 - a) + F[p + NX + i2] * a) * b; };
  // o: { day, fl, tas, wk } ; wk: Stärke des Windes (1 = wie gemessen)
  const windLL = (o, lon, lat) => { const F = DAYS[o.day], l = LV.indexOf(o.fl), k = o.wk; return [bil(F.u[l], lon, lat) * k, bil(F.v[l], lon, lat) * k]; };
  function wind3(o, p) { const c = Math.max(1e-6, Math.hypot(p[0], p[2])), q = ll(p), [u, v] = windLL(o, q[0], q[1]), e = [p[2] / c, 0, -p[0] / c], n = [-p[1] * p[0] / c, c, -p[1] * p[2] / c]; return [u * e[0] + v * n[0], v * n[1], u * e[2] + v * n[2]]; }

  /* ---------- Strecke im eigenen Netz: a entlang des Grosskreises, b quer dazu (links positiv), beides in Radiant ---------- */
  function frame(A, B) { const n = norm(cross(A, B)), e = cross(n, A); return { A, B, n, e, L: ang(A, B), at: (a, b) => { const c = Math.cos(b), x = c * Math.cos(a), y = c * Math.sin(a), z = Math.sin(b); return [A[0] * x + e[0] * y + n[0] * z, A[1] * x + e[1] * y + n[1] * z, A[2] * x + e[2] * y + n[2] * z]; }, of: p => [Math.atan2(dot(p, e), dot(p, A)), Math.asin(clamp(dot(p, n), -1, 1))] }; }
  const frameOf = o => { const [a, b] = ROUTES[o.rt], P = PORTS[o.dir ? b : a], Q = PORTS[o.dir ? a : b]; return frame(vec(P[1], P[2]), vec(Q[1], Q[2])); };
  // Geschwindigkeit über Grund bei Wind (längs, quer) und TAS
  const gsOf = (tas, al, xw) => { const r = tas * tas - xw * xw; return r > 0 ? Math.max(20, al + Math.sqrt(r)) : 20; };
  // Gesperrtes Gebiet: Strafzeit je Stunde im Innern, nach innen steiler
  const barr = (o, p) => { if (!o.zone) return 0; const d = ang(p, o.zone.c) / o.zone.r; return d < 1 ? 6 * (1 - d) + 1.5 : 0; };
  function leg(o, p, q) {
    const L = ang(p, q); if (L < 1e-9) return { h: 0, nm: 0, gs: o.tas, al: 0, xw: 0, w: [0, 0, 0] }; const m = norm([p[0] + q[0], p[1] + q[1], p[2] + q[2]]), w = wind3(o, m); let d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]]; const k = dot(d, m); d = norm([d[0] - k * m[0], d[1] - k * m[1], d[2] - k * m[2]]);
    const al = dot(w, d), xw = dot(w, cross(d, m)), gs = gsOf(o.tas, al, xw); return { h: L * NM / gs, nm: L * NM, gs, al, xw, w };   // xw > 0: Wind nach rechts, also von links
  }

  /* ---------- Zeitfronten: früheste Ankunft in jedem Punkt eines Netzes (Dijkstra mit 48 Richtungen) ---------- */
  const NB = []; for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const g = (a, b) => b ? g(b, a % b) : Math.abs(a); if ((i || j) && g(i, j) === 1 && Math.abs(i) + Math.abs(j) <= 7) NB.push([i, j]); }
  function grid(o, f, back) {
    const st = f.L / 100, W = clamp(f.L * 0.58, 18 * D, 42 * D), ny = 2 * Math.round(W / st) + 1, j0 = (ny - 1) / 2, i0 = 20, nx = 100 + 2 * i0 + 1, n = nx * ny, T = new Float32Array(n).fill(1e9), P = new Int32Array(n).fill(-1), wa = new Float32Array(n), wb = new Float32Array(n), bl = new Float32Array(n), sg = back ? -1 : 1;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = (i - i0) * st, b = (j - j0) * st, p = f.at(a, b), w = wind3(o, p), q = j * nx + i, ea = [-Math.sin(a) * f.A[0] + Math.cos(a) * f.e[0], -Math.sin(a) * f.A[1] + Math.cos(a) * f.e[1], -Math.sin(a) * f.A[2] + Math.cos(a) * f.e[2]]; wa[q] = sg * dot(w, ea); wb[q] = sg * dot(w, cross(p, ea)); bl[q] = barr(o, p); }
    const H = [], K = []; let hn = 0;   // Halde nach Zeit
    const push = (t, q) => { let i = hn++; while (i > 0) { const p = (i - 1) >> 1; if (K[p] <= t) break; K[i] = K[p]; H[i] = H[p]; i = p; } K[i] = t; H[i] = q; };
    const pop = () => { const r = H[0], t = K[--hn], q = H[hn]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= hn) break; if (c + 1 < hn && K[c + 1] < K[c]) c++; if (K[c] >= t) break; K[i] = K[c]; H[i] = H[c]; i = c; } K[i] = t; H[i] = q; return r; };
    const s = j0 * nx + i0 + (back ? 100 : 0), done = new Uint8Array(n); T[s] = 0; push(0, s);
    while (hn) {
      const q = pop(); if (done[q]) continue; done[q] = 1; const i = q % nx, j = (q - i) / nx;
      for (const [di, dj] of NB) { const x = i + di, y = j + dj; if (x < 0 || y < 0 || x >= nx || y >= ny) continue; const r = y * nx + x; if (done[r]) continue; const dx = di * st * Math.cos(((j + y) / 2 - j0) * st), dy = dj * st, L = Math.hypot(dx, dy), A = (wa[q] + wa[r]) / 2, B = (wb[q] + wb[r]) / 2, al = (A * dx + B * dy) / L, xw = (A * dy - B * dx) / L, h = L * NM / gsOf(o.tas, al, xw) * (1 + (bl[q] + bl[r]) / 2), t = T[q] + h; if (t < T[r]) { T[r] = t; P[r] = q; push(t, r); } }
    }
    return { T, P, nx, ny, i0, j0, st, s, e: j0 * nx + i0 + (back ? 0 : 100) };
  }
  const gAt = (G, a, b) => { const x = clamp(a / G.st + G.i0, 0, G.nx - 1.001), y = clamp(b / G.st + G.j0, 0, G.ny - 1.001), i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, p = j * G.nx + i, T = G.T; return (T[p] * (1 - u) + T[p + 1] * u) * (1 - v) + (T[p + G.nx] * (1 - u) + T[p + G.nx + 1] * u) * v; };

  /* ---------- Schnellste Strecke: Weg aus dem Netz, dann von grob nach fein verbessert ---------- */
  const NS = 96;
  function relax(o, f, b, its) {   // b: Ablagen an n + 1 Stellen, Enden fest
    const n = b.length - 1, st = f.L / n, P = b.map((x, i) => f.at(i * st, x)); let h = 0.004;
    const c = (i, x) => { const p = f.at(i * st, x), z = o.zone ? barr(o, p) * 0.4 * st * NM / o.tas : 0; return leg(o, P[i - 1], p).h + leg(o, p, P[i + 1]).h + z; };
    for (let k = 0; k < its; k++) { let mx = 0; for (let i = 1; i < n; i++) { const x = b[i], y0 = c(i, x), y1 = c(i, x - h), y2 = c(i, x + h), g = (y2 - y1) / 2 / h, q = (y1 + y2 - 2 * y0) / h / h; let d = q > 0 ? clamp(-g / q * 1.5, -0.03, 0.03) : clamp(-g * 1e3, -0.01, 0.01); while (Math.abs(d) > 1e-7 && c(i, x + d) > y0) d /= 3; if (c(i, x + d) <= y0) { b[i] = x + d; P[i] = f.at(i * st, b[i]); mx = Math.max(mx, Math.abs(d)); } } if (mx < 2e-6) break; if (k === 6) h = 0.0015; }
    return b;
  }
  function path(o, f, raw) {
    const at = a => { let k = 1; while (k < raw.length - 1 && raw[k][0] < a) k++; const p = raw[k - 1], q = raw[k]; return p[1] + (q[1] - p[1]) * clamp((a - p[0]) / Math.max(1e-9, q[0] - p[0]), 0, 1); };
    let n = 12, b = [...Array(n + 1)].map((_, i) => i && i < n ? at(i / n * f.L) : 0); relax(o, f, b, 60);
    while (n < NS) { const c = []; for (let i = 0; i < n; i++) { const p = b[Math.max(0, i - 1)], q = b[Math.min(n, i + 2)]; c.push(b[i], i && i < n - 1 ? (9 * (b[i] + b[i + 1]) - p - q) / 16 : (b[i] + b[i + 1]) / 2); } c.push(b[n]); b = c; n *= 2; relax(o, f, b, n < 90 ? 60 : 40); }
    return b;
  }
  function best(o, f, G) { const raw = []; for (let q = G.e; q >= 0; q = G.P[q]) { const i = q % G.nx; raw.unshift([(i - G.i0) * G.st, ((q - i) / G.nx - G.j0) * G.st]); } return path(o, f, raw); }

  /* ---------- Einen Weg abfliegen ---------- */
  // b: Ablagen an gleich verteilten Stellen → { P: [{ p, lon, lat, h, nm, gs, al, xw, wca, trk }], h, nm, gcNm, gs, al, air }
  function fly(o, f, b) {
    const n = b.length - 1, Q = b.map((x, i) => f.at(i / n * f.L, x)), P = []; let h = 0, nm = 0;
    for (let i = 0; i <= n; i++) { const k = Math.min(i, n - 1), l = leg(o, Q[k], Q[k + 1]); if (i) { const m = leg(o, Q[i - 1], Q[i]); h += m.h; nm += m.nm; } const g = ll(Q[i]), a = Q[k], c = Q[k + 1], t = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], p = Q[i], r = Math.max(1e-6, Math.hypot(p[0], p[2])), e = (t[0] * p[2] - t[2] * p[0]) / r, no = -p[1] * (t[0] * p[0] + t[2] * p[2]) / r + t[1] * r; P.push({ p, lon: g[0], lat: g[1], h, nm, gs: l.gs, al: l.al, xw: l.xw, wca: -Math.asin(clamp(l.xw / o.tas, -1, 1)) / D, trk: (Math.atan2(e, no) / D + 360) % 360 }); }
    const gs = nm / h; return { P, h, nm, gcNm: f.L * NM, gs, wc: gs - o.tas, air: h * o.tas };
  }
  const gcB = () => Array(NS + 1).fill(0);
  const posAt = (F, h) => { const P = F.P; let lo = 0, hi = P.length - 1; if (h >= F.h) return Object.assign({ i: hi - 1, u: 1 }, P[hi]); while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m].h <= h) lo = m; else hi = m; } const a = P[lo], b = P[hi], u = clamp((h - a.h) / Math.max(1e-9, b.h - a.h), 0, 1), p = norm([0, 1, 2].map(k => a.p[k] + (b.p[k] - a.p[k]) * u)), g = ll(p), o = { i: lo, u, p, lon: g[0], lat: g[1], h, nm: a.nm + (b.nm - a.nm) * u }; for (const k of ['gs', 'al', 'xw', 'wca']) o[k] = a[k] + (b[k] - a[k]) * u; let d = b.trk - a.trk; d = ((d + 540) % 360) - 180; o.trk = (a.trk + d * u + 360) % 360; return o; };
  // Eigene Strecke: Ablagen an wenigen Griffen, dazwischen eine glatte Kurve (natürlicher Spline)
  function spline(H) {
    const y = [0, ...H, 0], n = y.length - 1, M = Array(n + 1).fill(0), c = [], d = []; for (let i = 1; i < n; i++) { const r = 6 * (y[i + 1] - 2 * y[i] + y[i - 1]), m = 4 - (c[i - 1] || 0); c[i] = 1 / m; d[i] = (r - (d[i - 1] || 0)) / m; } for (let i = n - 1; i > 0; i--) M[i] = d[i] - c[i] * M[i + 1];
    return [...Array(NS + 1)].map((_, k) => { const x = k / NS * n, i = Math.min(n - 1, Math.floor(x)), t = x - i, s = 1 - t; return s * y[i] + t * y[i + 1] + ((s * s * s - s) * M[i] + (t * t * t - t) * M[i + 1]) / 6; });
  }
  /* ---------- Ein einziger Steuerkurs (Pressure Pattern Flying) ---------- */
  // Der Winkel g zwischen Flugzeugachse und Richtung des Grosskreises bleibt gleich; gesucht ist g, bei dem der Wind das Flugzeug genau ans Ziel trägt.
  function drift(o, f, g, n) {
    const N = n || 400, B = [0]; let a = 0, b = 0; const dt = f.L * NM / o.tas / N * 1.0; const pts = [[0, 0]]; let h = 0;
    for (let k = 0; k < N * 3 && a < f.L; k++) { const p = f.at(a, b), w = wind3(o, p), ea = [-Math.sin(a) * f.A[0] + Math.cos(a) * f.e[0], -Math.sin(a) * f.A[1] + Math.cos(a) * f.e[1], -Math.sin(a) * f.A[2] + Math.cos(a) * f.e[2]], va = o.tas * Math.cos(g) + dot(w, ea), vb = o.tas * Math.sin(g) + dot(w, cross(p, ea)); const da = va * dt / NM / Math.cos(b), db = vb * dt / NM, u = a + da > f.L ? (f.L - a) / da : 1; a += da * u; b += db * u; h += dt * u; pts.push([a, b]); }
    void B; return { pts, h, b };
  }
  function single(o, f) { let lo = -0.7, hi = 0.7; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (drift(o, f, m, 160).b > 0) hi = m; else lo = m; } const g = (lo + hi) / 2, r = drift(o, f, g, 400), P = r.pts; let k = 1; const b = [...Array(NS + 1)].map((_, i) => { const a = i / NS * f.L; while (k < P.length - 1 && P[k][0] < a) k++; const p = P[k - 1], q = P[k]; return i === NS ? 0 : p[1] + (q[1] - p[1]) * clamp((a - p[0]) / Math.max(1e-9, q[0] - p[0]), 0, 1); }); return { b, g: g / D, h: r.h }; }
  // Bellamy: seitliche Versetzung in NM aus der Höhe der Druckfläche am Anfang und am Ende (Fuss), TAS (kt) und mittlerer Breite
  const bellamy = (z1, z2, tas, lat) => 21.5 * (z2 - z1) / (tas * Math.sin(lat * D));
  const zAt = (o, p) => { const q = ll(p); return bil(DAYS[o.day].z, q[0], q[1]); };

  /* ---------- Alles zu einer Lage, mit Zwischenspeicher ---------- */
  const mem = new Map(), key = o => [o.day, o.rt, o.dir, o.fl, o.tas, o.wk.toFixed(2), o.zone ? 1 : 0].join();
  const keep = (k, f) => { if (mem.has(k)) return mem.get(k); const v = f(); mem.set(k, v); if (mem.size > 160) mem.delete(mem.keys().next().value); return v; };
  // Kosten eines Umwegs: Minuten mehr als die schnellste Strecke, wenn man durch diesen Punkt des Netzes fliegt
  function valleyOf(r) { const n = r.G.T.length, V = new Float32Array(n); let m = 1e9; for (let q = 0; q < n; q++) { V[q] = (r.G.T[q] + r.B.T[q]) * 60; if (V[q] < m) m = V[q]; } for (let q = 0; q < n; q++) V[q] -= m; return V; }
  // Zweites Tal: beste Strecke, die auf halbem Weg mindestens 250 NM neben der schnellsten liegt
  function second(r) {
    const { G, B, V } = r, i = G.i0 + 50, b0 = r.b[NS / 2]; let e = null;
    for (let j = 2; j < G.ny - 2; j++) { const v = V[j * G.nx + i], b = (j - G.j0) * G.st; if (v < V[(j - 1) * G.nx + i] && v <= V[(j + 1) * G.nx + i] && Math.abs(b - b0) * NM > 250 && (!e || v < e.v)) e = { v, q: j * G.nx + i }; } if (!e) return null;
    const pt = q => { const i = q % G.nx; return [(i - G.i0) * G.st, ((q - i) / G.nx - G.j0) * G.st]; }, L = []; for (let q = e.q; q >= 0; q = G.P[q]) L.unshift(pt(q)); for (let q = B.P[e.q]; q >= 0; q = B.P[q]) L.push(pt(q));
    const b = path(r.o, r.f, L); return Math.abs(b[NS / 2] - b0) * NM > 150 ? { b, fl: fly(r.o, r.f, b) } : null;
  }
  const ZR = 330 / NM;
  function full(o) { const q = { day: o.day, rt: o.rt, dir: o.dir ? 1 : 0, fl: o.fl, tas: o.tas, wk: o.wk }; if (o.zone) { const z = solve(Object.assign({}, q)); q.zone = { c: z.mtt.P[Math.round(NS * 0.5)].p, r: ZR }; } return q; }
  // Die schnellste Strecke und, wo es eines gibt, das zweite Tal daneben; das Netz ist gröber als die Strecke, darum entscheidet erst die Flugzeit
  function solve(o) { const q = o.zone && o.zone.c ? o : full(o); return keep('s' + key(q), () => {
    const f = frameOf(q), G = grid(q, f), B = grid(q, f, true), r = { o: q, f, G, B, b: best(q, f, G), gc: fly(q, f, gcB()) }; r.mtt = fly(q, f, r.b); r.V = valleyOf(r); const a = second(r);
    if (a && a.fl.h < r.mtt.h) { r.alt = { b: r.b, fl: r.mtt }; r.b = a.b; r.mtt = a.fl; } else r.alt = a; return r; }); }
  const valley = o => solve(o).V, solveAlt = o => solve(o).alt;
  const solveOne = o => { const q = full(o); q.zone = undefined; return keep('h' + key(q), () => { const f = frameOf(q), s = single(q, f); return Object.assign(s, { fl: fly(q, f, s.b) }); }); };
  return { D, NM, KTS, PORTS, ROUTES, LV, DAYS, NX, NY, NS, ZR, NB, setDay, bil, windLL, wind3, vec, ll, ang, dot, cross, norm, frame, frameOf, gsOf, leg, grid, gAt, best, fly, gcB, posAt, spline, single, drift, bellamy, zAt, full, solve, solveOne, valley, solveAlt };
})();
if (typeof module !== 'undefined') module.exports = MT;
