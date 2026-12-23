// Rechenkern: Karte, Wetterfelder aus ERA5 (../wetter/*.js, aus werkzeug/wetter.py), Bahn des Sturms, Wetter an Orten, Höhenlinien,
// idealer Wirbel (Holland), Obergrenze des Windes aus Meer und Höhenluft (Emanuel), Durchzug über einen Flugplatz, Flug und Form der Wolken.
// Ohne Browser ladbar (pruefen.js).
const MC = (() => {
  const RE = 6371, D = Math.PI / 180, NM = 1.852, G = 9.80665, KTS = 1.943844, FTM = 3.28084, P0 = 37, L0 = 16, XW = 1860, NW = 960;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, ss = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- Karte: winkeltreue Azimutalprojektion um 37° N 16° E; x nach Osten, n nach Norden (km) ---------- */
  const s0 = Math.sin(P0 * D), c0 = Math.cos(P0 * D);
  const proj = (lon, lat) => { const l = (lon - L0) * D, p = lat * D, k = 2 * RE / (1 + s0 * Math.sin(p) + c0 * Math.cos(p) * Math.cos(l)); return [k * Math.cos(p) * Math.sin(l), k * (c0 * Math.sin(p) - s0 * Math.cos(p) * Math.cos(l))]; };
  const unproj = (x, n) => { const r = Math.hypot(x, n) + 1e-9, c = 2 * Math.atan(r / 2 / RE), la = Math.asin(Math.cos(c) * s0 + n * Math.sin(c) * c0 / r); return [L0 + Math.atan2(x * Math.sin(c), r * c0 * Math.cos(c) - n * s0 * Math.sin(c)) / D, la / D]; };
  const north = (x, n) => { const q = unproj(x, n), p = proj(q[0], q[1] + 0.05); return Math.atan2(p[0] - x, p[1] - n) / D; };   // Richtung Nord im Bild, ° im Uhrzeigersinn
  const dist = (a, b) => { const p = a[1] * D, q = b[1] * D, h = Math.sin((q - p) / 2) ** 2 + Math.cos(p) * Math.cos(q) * Math.sin((b[0] - a[0]) * D / 2) ** 2; return 2 * RE * Math.asin(Math.sqrt(h)); };   // km, Grosskreis
  const kmTrue = (a, b) => dist(unproj(...a), unproj(...b));
  const dirOf = (u, v, nr) => ((Math.atan2(-u, -v) / D - (nr || 0)) % 360 + 720) % 360;                                          // woher der Wind weht

  /* ---------- Die vier Fälle; meas = gemessene Werte: [Stunde, hPa, Ort], Quellen in der README ---------- */
  const CASES = {
    ian: { n: 'Ianos', s: 'September 2020', t0: 66, mat: 72, d: 'Forms in the Gulf of Sidra over a sea of 27 °C, grows an eye on the Ionian Sea and hits the Greek islands.', meas: [78, 984, 'Kefalonia'], mTxt: '984 to 988 hPa on Kefalonia', gust: 105, pc: 985 },
    qen: { n: 'Qendresa', s: 'November 2014', t0: 39, mat: 39, d: 'Grows within hours south of Sicily. Its eye passes right over Malta.', meas: [40, 978.6, 'Malta'], mTxt: '978.6 hPa on Malta', gust: 83, pc: 979 },
    jan: { n: 'The winter medicane', s: 'January 1995', t0: 51, mat: 36, d: 'Forms over a sea of only 16 °C, turns over the Ionian Sea and dies on the coast of Libya.', meas: [37, 990.6, 'Research ship'], mTxt: '990.6 hPa on a research ship', gust: 0, pc: 990 },
    dan: { n: 'Daniel', s: 'September 2023', t0: 135, mat: 138, d: 'First floods in Greece, then four days over a warm sea, then landfall in Libya with extreme rain.', meas: [144, 996, 'Libya'], mTxt: '996 hPa over Libya', gust: 0, pc: 996 },
  };
  const WX = {};
  // Ein Paket auspacken: bytes = entpackte Felder (je Feld alle Zeiten, zeilenweise Differenzen); h = 0 heisst ein einziges Bild
  function unpack(key, M, bytes) {
    const F = {}, HF = {}; let o = 0;
    for (const [f, lo, st, w, h] of M.f) {
      const sl = f === 'sl', nx = sl ? 57 : M.nx, ny = sl ? M.slP.length : M.ny, n = sl ? M.slT.length : h ? Math.floor(M.end / h) + 1 : 1, SZ = nx * ny, A = F[f] = []; HF[f] = h;
      for (let t = 0; t < n; t++) { const a = new Float32Array(SZ), hi = o + SZ, mask = w ? 65535 : 255; let up = 0, v = 0; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = j * nx + i, d = bytes[o + q] | (w ? bytes[hi + q] << 8 : 0); v = ((i ? v : up) + d) & mask; if (!i) up = v; a[q] = lo + v * st; } A.push(a); o += w ? SZ * 2 : SZ; }
    }
    // Bahn glätten: das Gitter springt in Viertelgraden
    const T = M.tr.map(q => { const p = proj(q.lon, q.lat); return Object.assign({ x: p[0], n: p[1] }, q); });
    for (let k = 0; k < 3; k++) { const S = T.map((q, i) => { const a = T[Math.max(0, i - 1)], b = T[Math.min(T.length - 1, i + 1)]; return [(a.x + 2 * q.x + b.x) / 4, (a.n + 2 * q.n + b.n) / 4]; }); T.forEach((q, i) => { q.x = S[i][0]; q.n = S[i][1]; }); }
    let L = null; for (const q of T) if (q.VL !== undefined) L = q;
    T.forEach((q, i) => { if (q.VL !== undefined) return; const a = T.slice(0, i).reverse().find(z => z.VL !== undefined) || L, b = T.slice(i).find(z => z.VL !== undefined) || a; for (const k of ['VL', 'VU', 't5']) q[k] = (a[k] + b[k]) / 2; });
    return WX[key] = { key, F, HF, end: M.end, d0: M.d0, nx: M.nx, ny: M.ny, T, slT: M.slT, slP: M.slP };
  }
  const raw = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); return u; };
  const GX = 125, GY = 65, UP = 2, UX = (GX - 1) * UP + 1, UY = (GY - 1) * UP + 1;
  const idx = (W, f, t) => { const L = W.F[f]; if (L.length < 2) return [0, 0, 0]; const u = cl(t / W.HF[f], 0, L.length - 1), i = Math.min(L.length - 2, Math.floor(u)); return [i, i + 1, u - i]; };
  function mixT(W, f, t) { const [i, j, a] = idx(W, f, t), A = W.F[f][i], B = W.F[f][j]; if (!a) return A; const o = new Float32Array(A.length); for (let q = 0; q < o.length; q++) o[q] = A[q] + (B[q] - A[q]) * a; return o; }
  // glatt vergrössern (Catmull-Rom), 2-fach
  const C2 = [-0.0625, 0.5625, 0.5625, -0.0625];
  function upsample(A, out) {
    const H = new Float32Array(UX * GY), O = out || new Float32Array(UX * UY);
    for (let j = 0; j < GY; j++) for (let x = 0; x < UX; x++) { const i = x >> 1, b = j * GX, at = k => A[b + cl(k, 0, GX - 1)]; H[j * UX + x] = x & 1 ? C2[0] * at(i - 1) + C2[1] * at(i) + C2[2] * at(i + 1) + C2[3] * at(i + 2) : A[b + i]; }
    for (let y = 0; y < UY; y++) { const j = y >> 1, r = k => cl(k, 0, GY - 1) * UX, a = r(j - 1), b = r(j), c = r(j + 1), d = r(j + 2), o = y * UX; if (y & 1) for (let x = 0; x < UX; x++) O[o + x] = C2[0] * H[a + x] + C2[1] * H[b + x] + C2[2] * H[c + x] + C2[3] * H[d + x]; else for (let x = 0; x < UX; x++) O[o + x] = H[b + x]; }
    return O;
  }
  const GC = {}; let gn = 0;
  function grid(key, f, t) { const k = key + f + t.toFixed(2); if (GC[k]) return GC[k]; if (++gn > 60) { for (const q in GC) delete GC[q]; gn = 0; } return GC[k] = upsample(mixT(WX[key], f, t)); }
  function bil(A, nx, ny, x, n) { const u = cl((x + XW) / (2 * XW) * (nx - 1), 0, nx - 1.001), v = cl((NW - n) / (2 * NW) * (ny - 1), 0, ny - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, c = v - j, o = j * nx + i; return (A[o] * (1 - a) + A[o + 1] * a) * (1 - c) + (A[o + nx] * (1 - a) + A[o + nx + 1] * a) * c; }
  function val(key, f, t, x, n) { const W = WX[key], [i, j, a] = idx(W, f, t), p = bil(W.F[f][i], GX, GY, x, n); return a ? mix(p, bil(W.F[f][j], GX, GY, x, n), a) : p; }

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

  /* ---------- Der Sturm auf seiner Bahn ---------- */
  // Stärke s und Auge e aus den Daten: s = wie tief das Tief im Vergleich zur Umgebung ist, e = warmer Kern unten und oben
  const TOPK = { jan: 8.2, qen: 9.6, ian: 11, dan: 11 };                       // Oberkante der Wolken (km), passend zur Jahreszeit
  function storm(key, t) {
    const W = WX[key]; if (!W) return null; const T = W.T, a0 = T[0].t, a1 = T[T.length - 1].t; if (t < a0 - 0.01 || t > a1 + 0.01) return null;
    const u = cl((t - a0) / 3, 0, T.length - 1), i = Math.min(T.length - 2, Math.floor(u)), f = u - i, A = T[i], B = T[i + 1], o = { key, t }; for (const k of ['x', 'n', 'p', 'cl', 'w', 'g', 'rm', 'VL', 'VU', 't5']) o[k] = mix(A[k], B[k], f);
    o.st = A.st === null ? B.st : B.st === null ? A.st : mix(A.st, B.st, f); o.hf = A.hf === null ? B.hf : B.hf === null ? A.hf : mix(A.hf, B.hf, f); const c = unproj(o.x, o.n); o.lon = c[0]; o.lat = c[1];
    o.s = ss(o.cl, 1.5, 9.5); o.e = ss(o.VL, 5, 42) * ss(o.VU, -42, 8) * ss(o.cl, 4.5, 8.5); o.fade = Math.min(1, (t - a0 + 3) / 9, (a1 - t + 3) / 9);
    const k = T[Math.max(0, i - 2)], q = T[Math.min(T.length - 1, i + 3)], h = q.t - k.t; o.vx = (q.x - k.x) / h; o.vn = (q.n - k.n) / h; o.spd = kmTrue([q.x, q.n], [k.x, k.n]) / h / NM; o.top = TOPK[key]; return o;
  }
  const kern = q => q.VL < 0 ? 'cold' : q.VU < 0 ? 'low' : 'deep', KERN = { cold: 'Cold core', low: 'Warm core, low levels only', deep: 'Deep warm core' };
  // Dauer mit tiefem warmem Kern (Stunden)
  const deepH = key => WX[key].T.filter(q => q.VL > 0 && q.VU > 0).length * 3;

  // Warmer Kern: grösste Abweichung (K) bis 100 km vom Zentrum zwischen 850 und 300 hPa, zum nächsten Schnitt
  function coreA(key, t) { const W = WX[key], T = W.slT; let b = 0, m = -99; T.forEach((q, i) => { if (Math.abs(q - t) < Math.abs(T[b] - t)) b = i; }); W.slP.forEach((p, j) => { if (p >= 300 && p <= 850) for (let i = 24; i <= 32; i++) m = Math.max(m, W.F.sl[b][j * 57 + i]); }); return m; }

  /* ---------- Wetter an einem Ort ---------- */
  const CITY = [['Malta', 14.48, 35.85], ['Athens', 23.94, 37.94], ['Rome', 12.25, 41.8], ['Tunis', 10.23, 36.85], ['Cairo', 31.4, 30.12], ['Catania', 15.07, 37.47], ['Kefalonia', 20.5, 38.12], ['Zakynthos', 20.88, 37.75], ['Corfu', 19.91, 39.6], ['Benghazi', 20.27, 32.1], ['Tripoli', 13.16, 32.66], ['Heraklion', 25.18, 35.34], ['Naples', 14.29, 40.88], ['Palermo', 13.1, 38.18], ['Istanbul', 28.75, 41.26], ['Barcelona', 2.08, 41.3], ['Algiers', 3.21, 36.69], ['Derna', 22.64, 32.76], ['Lampedusa', 12.62, 35.5], ['Venice', 12.35, 45.5], ['Larnaca', 33.62, 34.88], ['Marseille', 5.21, 43.44], ['Volos', 22.94, 39.36]].map(([n, lon, lat]) => { const p = proj(lon, lat); return { n, lon, lat, x: p[0], y: p[1] }; });
  const city = n => CITY.find(c => c.n === n);
  function at(key, t, x, n) { const v = f => val(key, f, t, x, n), u = v('us'), w = v('vs'), nr = north(x, n), rr = v('pr') ** 2; const q = storm(key, t); return { p: v('pm'), ff: Math.hypot(u, w) * KTS, dd: dirOf(u, w, nr), g: Math.max(v('gu'), Math.hypot(u, w)) * KTS, rr, lc: cl(v('lc'), 0, 1), mc: cl(v('mc'), 0, 1), hc: cl(v('hc'), 0, 1), hf: v('hf'), st: v('st'), z5: v('z5'), t5: v('t5'), rt: v('rt') ** 2, d: q ? kmTrue([x, n], [q.x, q.n]) : null }; }
  const DC = {}; function diary(key, x, n) { const k = [key, Math.round(x), Math.round(n)].join(); if (DC[k]) return DC[k]; const W = WX[key], L = []; for (let t = 0; t <= W.end; t += 3) L.push(Object.assign({ t }, at(key, t, x, n))); return DC[k] = { L, pmin: Math.min(...L.map(o => o.p)), pmax: Math.max(...L.map(o => o.p)), gmax: Math.max(...L.map(o => o.g)), rain: L[0].rt }; }

  /* ---------- Idealer Wirbel nach Holland (1980): Druck und Wind mit dem Abstand vom Zentrum ---------- */
  const FC = 2 * 7.2921e-5 * Math.sin(36 * D), RHO = 1.15;
  const mkV = (vk, rm, B) => { const v = vk / KTS / 0.8; return { rm, B, dp: v * v * RHO * Math.E / B / 100, vk }; };                 // vk = stärkster mittlerer Bodenwind (kt), rm = Radius des stärksten Windes (km)
  const pAt = (V, r) => 1012 - V.dp + V.dp * Math.exp(-((V.rm / Math.max(r, 0.5)) ** V.B));
  const vAt = (V, r) => { const q = (V.rm / Math.max(r, 0.5)) ** V.B, c = r * 500 * FC; return 0.8 * (Math.sqrt(V.B / RHO * V.dp * 100 * q * Math.exp(-q) + c * c) - c) * KTS; };   // Bodenwind, kt
  // Wind (kt, nach Osten und Norden) an (dx, dn) km vom Zentrum, das mit (tx, tn) kt zieht: gegen den Uhrzeigersinn, 22° nach innen, rechts der Bahn stärker
  function wind(V, dx, dn, tx, tn) { const r = Math.hypot(dx, dn) + 1e-6, v = vAt(V, r), a = Math.atan2(dn, dx) + Math.PI / 2 + 22 * D * ss(r, V.rm * 0.5, V.rm * 1.3), k = 0.5 * Math.min(1, v / Math.max(1, V.vk)); return [v * Math.cos(a) + k * (tx || 0), v * Math.sin(a) + k * (tn || 0)]; }

  /* ---------- Wie stark kann er werden? Obergrenze des Windes nach Emanuel, vereinfacht ---------- */
  // Unten der Dampfdruck der Meeresoberfläche, oben Luft, die nach Gewittern genau so warm ist wie bei 500 hPa gemessen
  const es = T => 6.112 * Math.exp(17.62 * T / (243.12 + T)), the = (T, p) => { const r = 0.622 * es(T) / (p - es(T)), K = T + 273.15; return K * (1000 / p) ** 0.2857 * Math.exp(2.5e6 * r / (1004 * K)); };
  const THEO = (sst, t5) => ({ sea: the(sst, 1010), air: the(t5, 500), out: -75 - 1.09 * (t5 + 5) });
  function vmax(sst, t5) { const o = THEO(sst, t5), Ts = sst + 273.15, To = o.out + 273.15, l = Math.log(o.sea / o.air); return l <= 0 ? 0 : Math.sqrt(0.36 * (Ts - To) / To * l * 1004 * Ts) * KTS; }
  const klass = kt => kt < 34 ? 'No storm-force circulation' : kt < 48 ? 'Up to gale force' : kt < 64 ? 'Up to storm force' : 'Up to hurricane force';

  /* ---------- Durchzug über einen Flugplatz ---------- */
  // rw = Pisten [Name, Richtung °], to = Zugrichtung des Sturms (°), ref = wirkliches Beispiel
  const PORTS = {
    Malta: { ic: 'LMML', rw: [['13/31', 130], ['05/23', 50]], to: 75, ref: 'Qendresa, 7 November 2014' }, Kefalonia: { ic: 'LGKF', rw: [['14/32', 140]], to: 60, ref: 'Ianos, 18 September 2020' }, Zakynthos: { ic: 'LGZA', rw: [['16/34', 160]], to: 60, ref: 'Ianos, 18 September 2020' }, Catania: { ic: 'LICC', rw: [['08/26', 80]], to: 20, ref: 'Qendresa, 8 November 2014' }, Benghazi: { ic: 'HLLB', rw: [['15/33', 150]], to: 95, ref: 'Daniel, 10 September 2023' },
  };
  const FORCE = { mod: mkV(45, 45, 1.35), str: mkV(62, 35, 1.5) }, GF = 1.4, XWL = 35;                                              // XWL: Seitenwind mit Böen (kt), Lehrwert
  function pass(name, off, force, spd, tt) {
    const A = city(name), P = PORTS[name], V = FORCE[force], h = P.to * D, tx = Math.sin(h), tn = Math.cos(h), s = spd * NM * tt, cx = A.x + tx * s + tn * off, cn = A.y + tn * s - tx * off;   // off > 0: Zentrum zieht rechts am Platz vorbei
    const dx = A.x - cx, dn = A.y - cn, r = Math.hypot(dx, dn), w = wind(V, dx, dn, tx * spd, tn * spd), ff = Math.hypot(...w), dd = dirOf(w[0], w[1]), ga = GF * ff, p = pAt(V, r), band = Math.max(ss(r, V.rm * 0.55, V.rm * 0.85) * (1 - ss(r, V.rm * 1.9, V.rm * 2.7)), 0.75 * arm(r, Math.atan2(dn, dx), 0.3 * tt) * ss(r, 60, 100) * (1 - ss(r, 190, 260)));
    let best = null; for (const [n, q] of P.rw) for (const e of [0, 180]) { const b = (q + e) % 360, a = (dd - b) * D, x = Math.abs(ga * Math.sin(a)), hd = ff * Math.cos(a), k = x + Math.max(0, -hd) * 3; if (!best || k < best.k) best = { k, x, hd, n: String(Math.round(b / 10) || 36).padStart(2, '0'), pair: n }; }
    const vis = band > 0.6 ? 800 : band > 0.3 ? 2500 : band > 0.1 ? 6000 : 9999, base = band > 0.6 ? 500 : band > 0.3 ? 900 : r < V.rm * 0.5 ? 1500 : 2200, eye = r < V.rm * 0.45;
    const st = ga > 60 ? 'closed' : best.x > XWL ? 'cross' : band > 0.6 ? 'cb' : eye ? 'eye' : 'ok'; return { A, P, V, cx, cn, tx, tn, r, ff, dd, ga, p, band, best, vis, base, eye, st, tt };
  }
  const PST = { closed: 'Do not operate', cross: 'Crosswind beyond the limit', cb: 'CB overhead', eye: 'Trap: this is the eye', ok: 'Usable for now' };
  const metar = q => { const d = q.ff < 1 ? '000' : String(Math.round(q.dd / 10) * 10 % 360 || 360).padStart(3, '0'), f = String(Math.round(q.ff)).padStart(2, '0'), g = Math.round(q.ga), T = q.eye ? 19 : 17; return `${d}${f}${g - q.ff >= 10 ? 'G' + g : ''}KT ${q.vis} ${q.band > 0.6 ? '+TSRA ' : q.band > 0.3 ? '+SHRA ' : q.band > 0.1 ? 'SHRA ' : ''}${q.eye ? 'SCT' : 'BKN'}${String(q.base / 100).padStart(3, '0')}${q.band > 0.3 ? 'CB' : ''} ${T}/${T - (q.eye ? 2 : 1)} Q${String(Math.floor(q.p)).padStart(4, '0')}`; };

  /* ---------- Form der Wolken (auch im Schattierer, 30-raum.js): Spiralarme und Augenwand ---------- */
  const KS = 0.42;                                                            // Steigung der Spirale
  const arm = (r, th, ph) => { const a = th + Math.log(Math.max(r, 8) / 30) / KS - ph; return ss(0.62 * Math.cos(a) + 0.38 * Math.cos(2 * a + 1.1), 0.15, 0.95); };
  // Quellwolke an (r km, Richtung) eines Sturms der Stärke s: 0…1
  const tower = (o, r, th, ph) => { const w = Math.exp(-(((r - 46) / 20) ** 2)) * mix(0.55, 1, o.e), fill = (1 - o.e) * (1 - ss(r, 40, 75)) * 0.7, b = arm(r, th, ph) * ss(r, 45, 80) * (1 - 0.85 * ss(r, 90, 230)) * (1 - ss(r, 230, 300)); return cl(Math.max(w, fill, b) * mix(0.35, 1, o.s) * o.fade, 0, 1); };
  const PHS = t => 0.11 * t;                                                   // Drehung der Arme (rad je Stunde), langsamer als der Wind

  /* ---------- Flug ---------- */
  const ROUTES = { 'mla-ath': ['Malta', 'Athens'], 'rom-cai': ['Rome', 'Cairo'], 'tun-ath': ['Tunis', 'Athens'], 'rom-tip': ['Rome', 'Tripoli'], 'ath-ben': ['Athens', 'Benghazi'], 'tun-cai': ['Tunis', 'Cairo'] }, TAS = 450, FLK = 10.67;   // FL350 in km
  const ROUTE0 = { ian: 'mla-ath', qen: 'tun-ath', jan: 'rom-cai', dan: 'ath-ben' }, FT0 = { ian: 66, qen: 42, jan: 36, dan: 126 };
  // off = seitlicher Umweg in NM (nach rechts positiv), am grössten querab vom Sturm
  function flight(key, route, t, off) {
    const [A, B] = ROUTES[route].map(city), q = storm(key, t), N = 120, P = [], ex = B.x - A.x, en = B.y - A.y, L = Math.hypot(ex, en), ux = ex / L, un = en / L, m = q ? cl(((q.x - A.x) * ux + (q.n - A.y) * un) / L, 0.25, 0.75) : 0.5; let h = 0, d = 0, cb = 0, near = 1e9;
    const pos = u => { const b = off * NM * Math.sin(Math.PI * (u < m ? u / m : (1 - u) / (1 - m)) / 2) ** 2; return [A.x + ex * u + un * b, A.y + en * u - ux * b]; };
    for (let i = 0; i <= N; i++) {
      const p = pos(i / N), a = pos(Math.min(1, i / N + 0.004)), b = pos(Math.max(0, i / N - 0.004)), dx = a[0] - b[0], dn = a[1] - b[1], l = Math.hypot(dx, dn), wx = dx / l, wn = dn / l, u = val(key, 'u3', t, ...p), v = val(key, 'v3', t, ...p), al = (u * wx + v * wn) * KTS, xw = (u * wn - v * wx) * KTS, gs = Math.sqrt(Math.max(1, TAS * TAS - xw * xw)) + al, st = i ? kmTrue(p, [P[i - 1].x, P[i - 1].n]) / NM : 0; d += st; h += st / gs;
      let c = 0, r = 1e9, top = 0; if (q) { const ax = p[0] - q.x, an = p[1] - q.n; r = kmTrue(p, [q.x, q.n]) / NM; c = tower(q, Math.hypot(ax, an), Math.atan2(an, ax), PHS(t)); top = c > 0.18 ? mix(4, q.top + 0.4, ss(c, 0.15, 0.6)) * (1 - 0.32 * ss(Math.hypot(ax, an), 80, 190)) : 0; }
      const rain = val(key, 'pr', t, ...p) ** 2, hit = top > FLK - 1.2 && c > 0.4; if (hit) cb += st; near = Math.min(near, r); P.push({ i, d, h, x: p[0], n: p[1], ux: wx, un: wn, al, xw, gs, kt: Math.hypot(u, v) * KTS, dir: dirOf(u, v, north(...p)), c, top, r, hit: hit ? 1 : 0, rain });
    }
    return { P, nm: d, h, cb, near, wc: d / h - TAS, A, B, route, q };
  }
  function flightAt(F, u) { const k = cl(u, 0, 1) * (F.P.length - 1), i = Math.min(F.P.length - 2, Math.floor(k)), a = k - i, p = F.P[i], q = F.P[i + 1], o = {}; for (const m in p) o[m] = mix(p[m], q[m], a); o.dir = (p.dir + ((q.dir - p.dir + 540) % 360 - 180) * a + 360) % 360; return o; }

  /* ---------- Lebenslauf für den Reiter «Engine»: g = 0 Kaltluft … 4 über Land ---------- */
  const STG = [['Cold low aloft', 'A pool of cold air has cut itself off high above the warm sea. At the surface there is only a weak low.'], ['Thunderstorms', 'The cold air makes the column unstable. Thunderstorms grow over the warm sea and gather around the low.'], ['The core warms', 'Condensation heats the middle of the storm. The cold pool above it disappears and the pressure falls.'], ['Eye and eyewall', 'A small ring of cumulonimbus stands around a calm centre. The sea now feeds the storm directly.'], ['Landfall', 'Over land the heat from the sea is cut off. The wind drops within hours, the rain goes on.']];
  function ideal(g, kt) { const f = L => { const i = Math.min(3, Math.floor(g)), u = ss(g - i, 0, 1); return mix(L[i], L[i + 1], u); }, k = cl(kt / 60, 0.35, 1.25); return { s: f([0.12, 0.55, 0.85, 1, 0.55]) * Math.min(1, k + 0.15), e: f([0, 0, 0.35, 1, 0.1]) * ss(kt, 30, 50), fade: 1, warm: f([-5, -2.5, 2, 6, 2.5]) * (g > 1.4 ? k : 1), v: Math.max(12, f([0.2, 0.4, 0.72, 1, 0.5]) * kt * 0.6), top: 10.2 }; }
  // Temperatur gegen die Umgebung im idealen Sturm (K): oben kalt am Anfang, dann warm in der Mitte
  const anomI = (o, r, z) => { const R2 = Math.exp(-((r / 210) ** 2)); if (o.warm < 0) return o.warm * R2 * Math.exp(-(((z - 5.8) / 3) ** 2)) * 1.3; const c = Math.exp(-((r / 62) ** 2)); return o.warm * c * (0.35 + 0.65 * Math.exp(-(((z - 5.2) / 3.4) ** 2))) * ss(z, 0, 1) - 0.8 * (1 - c) * R2 * Math.exp(-(((z - 6.5) / 2.5) ** 2)); };

  const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { RE, D, NM, G, KTS, FTM, XW, NW, GX, GY, UX, UY, KS, proj, unproj, north, dist, kmTrue, dirOf, cl, mix, ss, CASES, WX, unpack, raw, mixT, upsample, grid, bil, val, idx, date, dayS, dateS, MON, contours, storm, kern, KERN, deepH, coreA, CITY, city, at, diary, mkV, pAt, vAt, wind, es, the, THEO, vmax, klass, PORTS, FORCE, GF, XWL, pass, PST, metar, arm, tower, PHS, ROUTES, ROUTE0, FT0, TAS, FLK, flight, flightAt, STG, ideal, anomI, rng };
})();
if (typeof module !== 'undefined') module.exports = MC;
