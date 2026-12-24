// Rechenkern: echte Felder aus ERA5 (../daten/), Zeitreihen der vier Winter, die 40 grossen Erwärmungen, Höhenlinien, Höhenmesserfehler.
// Auch mit node ladbar (polar-vortex/src/pruefen.js).
const PV = (() => {
  const D2R = Math.PI / 180, RE = 6371, RAND = 72;             // Rand des Polgitters: 72° vom Pol
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const W = {}, R = {}, raw = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
  // Entpacken: jede Zeile als Differenzen, ein Byte je Wert. Die Felder bleiben als Bytes, Wert = lo + st · Byte
  function unpack(name, M, B) { let o = 0; const F = {}; for (const [f, sh, lo, st] of M.f) { const n = sh.reduce((a, b) => a * b, 1), w = sh[sh.length - 1], A = new Uint8Array(n); for (let r = 0; r < n; r += w) { let v = 0; for (let i = 0; i < w; i++) { v = (v + B[o++]) & 255; A[r + i] = v; } } F[f] = { a: A, sh, lo, st }; } W[+name.slice(1)] = Object.assign({}, M, { F }); }
  const setR = o => Object.assign(R, o);

  /* ---------- Zeit: t = Tage seit Beginn des gezeigten Winters (0 … 64), Tag im Datensatz der Reihen = t + off ---------- */
  const DAY = 86400000, MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const T0 = { 2018: Date.UTC(2018, 0, 20), 2020: Date.UTC(2020, 0, 10), 2019: Date.UTC(2018, 11, 15), 2021: Date.UTC(2020, 11, 20) }, ND = 65, off = y => Math.round((T0[y] - Date.UTC(y - 1, 11, 1)) / DAY);
  const dateOf = (y, t, noY) => { const d = new Date(T0[y] + Math.round(t) * DAY); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}${noY ? '' : ' ' + d.getUTCFullYear()}`; };
  const dayOf = (y, iso) => Math.round((Date.parse(iso + 'T00:00:00Z') - T0[y]) / DAY);
  const at = (A, x) => { const i = cl(Math.floor(x), 0, A.length - 1), j = Math.min(i + 1, A.length - 1); return mix(A[i], A[j], cl(x - i, 0, 1)); };
  const LV10 = 5, ser = y => R.w[y];
  const u10 = (y, t) => at(ser(y).U[LV10], t + off(y)), t10 = (y, t) => at(ser(y).T, t + off(y)), mx10 = (y, t) => at(ser(y).mx, t + off(y)), hf = (y, t) => at(ser(y).hf, t + off(y));
  // Normalwerte: alle 10 Tage ab 5. Dezember, Mittel von 20 Wintern
  const norm = (K, d) => at(K, cl((d - 4) / 5, 0, K.length - 1));
  const city = (c, y, t, f) => at(ser(y).c[c][f || 't'], t + off(y));
  // Tage mit Ostwind auf 10 hPa: erste Umkehr im Winter und die Dauer am Stück
  function reversal(y) { const U = ser(y).U[LV10]; const a = U.findIndex(v => v < 0); if (a < 0) return null; let b = a; while (b < U.length && U[b] < 0) b++; return { day: a, t: a - off(y), n: b - a }; }

  /* ---------- Polgitter: x zeigt nach 0° Länge, y nach 90° Ost ---------- */
  const xy = (lon, lat) => { const r = (90 - lat) / RAND; return [r * Math.cos(lon * D2R), r * Math.sin(lon * D2R)]; }, ll = (x, y) => [Math.atan2(y, x) / D2R, 90 - Math.hypot(x, y) * RAND];
  function grid(F, day, x, y) { const n = F.sh[2], u = cl((x + 1) / 2 * n - 0.5, 0, n - 1.001), v = cl((y + 1) / 2 * n - 0.5, 0, n - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, o = day * n * n + j * n + i, A = F.a; return F.lo + F.st * ((A[o] * (1 - a) + A[o + 1] * a) * (1 - b) + (A[o + n] * (1 - a) + A[o + n + 1] * a) * b); }
  function field(y, f, t, lon, lat) { const F = W[y].F[f], a = cl(Math.floor(t), 0, ND - 1), b = Math.min(ND - 1, a + 1), u = t - a, [x, z] = xy(lon, lat), p = grid(F, a, x, z); return u < 1e-6 ? p : mix(p, grid(F, b, x, z), u); }
  // Temperatur (°C) oder Wirbelstärke im Volumen auf einer Höhe
  function vol(y, f, t, lon, lat, km) { const F = W[y].F[f], [, nz, n] = F.sh, k = cl((km - 12) / 3, 0, nz - 1.001), i = Math.floor(k), [x, z] = xy(lon, lat), g = (d, q) => grid({ a: F.a, sh: [1, n, n], lo: F.lo, st: F.st }, d * nz + q, x, z), a = cl(Math.floor(t), 0, ND - 1), b = Math.min(ND - 1, a + 1), u = t - a, h = d => mix(g(d, i), g(d, i + 1), k - i); return mix(h(a), h(b), u); }

  /* ---------- Höhenlinie auf einem Polgitter: Ringe als [[lon, lat] …] ---------- */
  const NZ = 48;
  function zGrid(y, p, t) { const F = W[y].F['z' + p], n = NZ * NZ, a = cl(Math.floor(t), 0, ND - 1), b = Math.min(ND - 1, a + 1), u = t - a, G = new Float32Array(n); for (let i = 0; i < n; i++) G[i] = F.lo + F.st * mix(F.a[a * n + i], F.a[b * n + i], u); return G; }
  function meanAt(G, lat) { let s = 0; for (let k = 0; k < 72; k++) { const [x, z] = xy(k * 5, lat); s += grid({ a: G, sh: [1, NZ, NZ], lo: 0, st: 1 }, 0, x, z); } return s / 72; }
  function contour(G, lv, n = NZ) {
    const E = new Map(), key = (i, j, e) => (j * n + i) * 2 + e, V = (i, j) => G[j * n + i] - lv, link = (a, b) => { for (const [p, q] of [[a, b], [b, a]]) { const L = E.get(p); L ? L.push(q) : E.set(p, [q]); } }, P = new Map();
    const pt = (i, j, e) => { const k = key(i, j, e); if (!P.has(k)) { const a = V(i, j), b = e ? V(i, j + 1) : V(i + 1, j), u = a / (a - b); P.set(k, [(i + (e ? 0 : u) + 0.5) / n * 2 - 1, (j + (e ? u : 0) + 0.5) / n * 2 - 1]); } return k; };
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = V(i, j) > 0, b = V(i + 1, j) > 0, c = V(i + 1, j + 1) > 0, d = V(i, j + 1) > 0, S = []; if (a !== b) S.push(pt(i, j, 0)); if (b !== c) S.push(pt(i + 1, j, 1)); if (c !== d) S.push(pt(i, j + 1, 0)); if (d !== a) S.push(pt(i, j, 1)); if (S.length === 2) link(S[0], S[1]); else if (S.length === 4) { link(S[0], S[1]); link(S[2], S[3]); } }
    const out = [], seen = new Set(); for (const s of E.keys()) { if (seen.has(s)) continue; const L = []; let p = s, q = null; for (;;) { seen.add(p); L.push(P.get(p)); const nx = E.get(p).find(k => k !== q && !seen.has(k)); if (nx === undefined) break; q = p; p = nx; } if (L.length > 9) out.push({ p: L, closed: E.get(p).includes(s) && L.length > 4 }); } return out;
  }
  // Teile des Wirbels: zusammenhängende Flächen mit q > 1 auf einer Schicht, als Anteil an der Halbkugel
  function parts(y, t, km) { const F = W[y].F.q, n = F.sh[2], nz = F.sh[1], o = (Math.round(t) * nz + Math.round((km - 12) / 3)) * n * n, th = (1 - F.lo) / F.st, seen = new Uint8Array(n * n), out = []; for (let s = 0; s < n * n; s++) { if (seen[s] || F.a[o + s] < th) continue; const Q = [s]; seen[s] = 1; let ar = 0; while (Q.length) { const c = Q.pop(), i = c % n, j = (c / n) | 0, r = Math.hypot((i + 0.5) / n * 2 - 1, (j + 0.5) / n * 2 - 1) * RAND * D2R; ar += (2 / n * RAND * D2R) ** 2 * (r > 0.01 ? Math.sin(r) / r : 1) / (2 * Math.PI); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, z = j + b, k = z * n + x; if (x >= 0 && z >= 0 && x < n && z < n && !seen[k] && F.a[o + k] >= th) { seen[k] = 1; Q.push(k); } } } if (ar > 0.004) out.push(ar); } return out.sort((a, b) => b - a); }

  /* ---------- Grosskreis und Flug London – New York ---------- */
  const vec = (lon, lat) => [Math.cos(lat * D2R) * Math.cos(lon * D2R), Math.cos(lat * D2R) * Math.sin(lon * D2R), Math.sin(lat * D2R)];
  function gc(A, B, u) { const a = vec(...A), b = vec(...B), w = Math.acos(cl(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)), p = Math.sin((1 - u) * w) / Math.sin(w), q = Math.sin(u * w) / Math.sin(w), v = a.map((x, i) => p * x + q * b[i]); return [Math.atan2(v[1], v[0]) / D2R, Math.asin(cl(v[2], -1, 1)) / D2R]; }
  const LHR = [-0.5, 51.5], JFK = [-73.8, 40.6], hm = m => `${Math.floor(Math.round(m) / 60)} h ${String(Math.round(m) % 60).padStart(2, '0')}`;
  // Höhenmesser bei Kälte: Fehler in Fuss, wenn der Platz dT kälter ist als ISA (genähert nach ICAO Doc 8168: Höhe · 15 − T0 / (273 + T0 − ½ L (H + h)))
  function coldErr(hAbove, tAd, elev) { const t0 = tAd + 0.00198 * elev; return hAbove * (15 - t0) / (273 + t0 - 0.5 * 0.00198 * (hAbove + elev)); }
  // Umrundung eines Breitenkreises in Tagen
  const lap = (kmh, lat) => 2 * Math.PI * RE * Math.cos(lat * D2R) / kmh / 24;
  return { D2R, RE, RAND, ND, W, R, T0, LV10, LHR, JFK, cl, mix, sm, raw, unpack, setR, off, dateOf, dayOf, at, u10, t10, mx10, hf, norm, city, ser, reversal, xy, ll, grid, field, vol, zGrid, meanAt, contour, parts, gc, hm, coldErr, lap, NZ };
})();
if (typeof module !== 'undefined') module.exports = PV;
