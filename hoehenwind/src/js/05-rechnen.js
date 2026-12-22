// Rechenkern: ein frei erfundenes, aber physikalisch geschlossenes Höhenwetter über Nordatlantik, Europa und Nordafrika.
// Vorgegeben sind nur der Druck am Boden und die Temperatur (Polarfront als Welle, Tropopause mit zwei Brüchen). Daraus folgt
// alles andere: Höhe der Druckflächen (hypsometrische Gleichung), geostrophischer Wind, Gradientwind, thermischer Wind,
// Strahlströme, Scherung und CAT. Auch mit node ladbar (hoehenwind/src/pruefen.js).
const WX = (() => {
  const RD = 287.05, G = 9.80665, OM = 7.2921e-5, RE = 6371, D2R = Math.PI / 180, KTS = 1.943844, FTM = 3.28084, NM = 1.852;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), th = Math.tanh, sq = x => x * x;
  const fCor = lat => 2 * OM * Math.sin(lat * D2R);

  /* ---------- Karte: winkeltreue Kegelprojektion (Lambert, 35°/60°), Ursprung 47°N 8°W; x nach Osten, n nach Norden (km) ---------- */
  const L0 = -8, P0 = 47, p1 = 35 * D2R, p2 = 60 * D2R, tq = p => Math.tan(Math.PI / 4 + p / 2);
  const nn = Math.log(Math.cos(p1) / Math.cos(p2)) / Math.log(tq(p2) / tq(p1)), FF = Math.cos(p1) * Math.pow(tq(p1), nn) / nn, r0 = RE * FF / Math.pow(tq(P0 * D2R), nn);
  const proj = (lon, lat) => { const r = RE * FF / Math.pow(tq(lat * D2R), nn), a = nn * (lon - L0) * D2R; return [r * Math.sin(a), r0 - r * Math.cos(a)]; };
  const unproj = (x, n) => { const dy = r0 - n, r = Math.hypot(x, dy), a = Math.atan2(x, dy); return [L0 + a / nn / D2R, (2 * Math.atan(Math.pow(RE * FF / r, 1 / nn)) - Math.PI / 2) / D2R]; };
  // Meridiankonvergenz: Richtung Nord im Bild, im Uhrzeigersinn von +n (rad)
  const conv = lon => -nn * (lon - L0) * D2R;

  /* ---------- Gitter ---------- */
  const DX = 50, NX = 133, NY = 105, X0 = -3300, N0 = -2700, NP = 37, PB = 1000, PT = 100, DZ = Math.log(PB / PT) / (NP - 1);
  const X1 = X0 + DX * (NX - 1), N1 = N0 + DX * (NY - 1), SZ = NX * NY;
  const kOf = p => Math.log(PB / p) / DZ, pOf = k => PB * Math.exp(-k * DZ);
  const LON = new Float64Array(SZ), LAT = new Float64Array(SZ), COR = new Float64Array(SZ);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const q = unproj(X0 + i * DX, N0 + j * DX), o = j * NX + i; LON[o] = q[0]; LAT[o] = q[1]; COR[o] = fCor(Math.max(15, q[1])); }

  /* ---------- Normatmosphäre ---------- */
  const isaZ = p => p >= 226.32 ? 44330.77 * (1 - Math.pow(p / 1013.25, 0.190263)) : 11000 + 6341.62 * Math.log(226.32 / p);   // m
  const isaP = ft => { const h = ft / FTM; return h <= 11000 ? 1013.25 * Math.pow(1 - h / 44330.77, 5.25588) : 226.32 * Math.exp(-(h - 11000) / 6341.62); };
  const isaT = ft => ft / FTM < 11000 ? 15 - 0.0065 * ft / FTM : -56.5;   // °C
  const LEVELS = [[850, 50], [700, 100], [500, 180], [300, 300], [250, 340], [200, 390]].map(([p, fl]) => ({ p, fl }));

  /* ---------- Wetterlagen ---------- */
  // A Ausschlag der Welle (° Breite), c Temperaturgegensatz (K), lat0 mittlere Lage, cut Kaltlufttropfen [lon, lat, K, km], sfc [lon, lat, hPa, km]
  const SCN = {
    wave: { n: 'Trough and ridge', s: 'A big wave', A: 7.5, c: 16, lat0: 50, sfc: [[-36, 57, -26, 900], [21, 58, -22, 850], [-14, 41, 14, 1300], [36, 44, 8, 1000]] },
    zonal: { n: 'Zonal flow', s: 'Straight from the west', A: 1.8, c: 20, lat0: 51, sfc: [[-22, 63, -30, 1100], [18, 64, -22, 900], [-20, 35, 12, 1500], [15, 38, 6, 1200]] },
    cut: { n: 'Cut-off low', s: 'Cold pool off Portugal', A: 4, c: 17, lat0: 54, cut: [-13, 39, -13, 520], sfc: [[-13, 39, -8, 600], [-30, 62, -22, 900], [14, 55, 14, 1100], [-40, 38, 10, 1000]] },
  };
  const frontLat = (o, lon) => o.lat0 + o.A * Math.cos(2 * Math.PI * (lon + 22) / 60);
  const gaus = (lon, lat, s) => { const a = proj(lon, lat), b = proj(s[0], s[1]); return Math.exp(-(sq(a[0] - b[0]) + sq(a[1] - b[1])) / (2 * sq(s[3] / 1.6))); };

  // Temperatur der Luftsäule (K) an der Druckfläche p; zurück auch der Druck der Tropopause
  function column(o, lon, lat, cutw) {
    const s = lat - frontLat(o, lon), streak = 1 + 0.12 * Math.exp(-sq((lon + 9) / 20)), c = o.c * streak;
    const pt = 303 + 52 * th(skew(s + 0.4) / 2) - 36 * (1 - th((lat - 30.5) / 2.4)) / 2 + (cutw ? 95 * cutw : 0);   // 355 hPa in der Kaltluft, 251 in der Warmluft, 215 in den Subtropen
    return { s, c, pt, cutw: cutw || 0, lat, cut: o.cut ? o.cut[2] : 0 };
  }
  // Warmluftseite breiter als die Kaltluftseite: dort ist die Scherung kleiner
  const skew = s => s * (0.72 + 0.28 * th(s / 2));
  function tropT(C, p) {
    const z = Math.log(PB / p), s = skew(C.s + 4.5 - 4.2 * z);     // Front neigt sich mit der Höhe zur Kaltluft
    const broad = 0.3 * (47 - C.lat), pf = -1.1 * C.c * (0.15 + 0.55 * cl(z / 1.2, 0, 1)) * (0.62 * th(s / 6.5) + 0.38 * th(s / 1.9));
    const stj = 3.3 * th((30.5 - C.lat) / 3.2) * cl((z - 0.25) / 0.6, 0, 1);
    const Ts = 282.5 + broad + pf + stj + C.cut * C.cutw;
    return Ts * Math.pow(p / PB, 0.186);
  }
  function tempAt(C, p) {
    if (p >= C.pt) return tropT(C, p);
    const Tt = tropT(C, C.pt), w = Math.log(C.pt / p);        // Stratosphäre: rasch auf fast gleichbleibende Temperatur
    const Te = 209 + 8 * th(C.s / 2.6) * (1 - 0.9 * cl((w - 0.55) / 0.4, 0, 1)) + 1.5 * th(C.s / 8) + 11 * th((C.lat - 30.5) / 3.5);
    return Tt + (Te - Tt) * (1 - Math.exp(-w * 3.6));
  }
  function build(key) {
    const o = SCN[key], n = SZ * NP, Z = new Float32Array(n), Te = new Float32Array(n), U = new Float32Array(n), W = new Float32Array(n), GU = new Float32Array(n), GV = new Float32Array(n), R = new Float32Array(n), PTR = new Float32Array(SZ), SLP = new Float32Array(SZ);
    for (let q = 0; q < SZ; q++) {
      let sl = 1013; for (const a of o.sfc) sl += a[2] * gaus(LON[q], LAT[q], a);
      const cw = o.cut ? gaus(LON[q], LAT[q], o.cut) : 0, C = column(o, LON[q], LAT[q], cw);
      SLP[q] = sl; PTR[q] = C.pt;
      let T0 = tempAt(C, PB), z = RD * T0 / G * Math.log(sl / PB); Z[q] = z; Te[q] = T0;
      for (let k = 1; k < NP; k++) { const T1 = tempAt(C, pOf(k)); z += RD * (T0 + T1) / 2 / G * DZ; Z[k * SZ + q] = z; Te[k * SZ + q] = T1; T0 = T1; }
    }
    const h = DX * 1000;
    for (let k = 0; k < NP; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const b = k * SZ, i0 = Math.max(1, Math.min(NX - 2, i)), j0 = Math.max(1, Math.min(NY - 2, j)), c = b + j0 * NX + i0, q = b + j * NX + i;
      const zx = (Z[c + 1] - Z[c - 1]) / (2 * h), zy = (Z[c + NX] - Z[c - NX]) / (2 * h);
      const zxx = (Z[c + 1] - 2 * Z[c] + Z[c - 1]) / (h * h), zyy = (Z[c + NX] - 2 * Z[c] + Z[c - NX]) / (h * h), zxy = (Z[c + NX + 1] - Z[c + NX - 1] - Z[c - NX + 1] + Z[c - NX - 1]) / (4 * h * h);
      const f = COR[j * NX + i], g2 = zx * zx + zy * zy, gm = Math.sqrt(g2) + 1e-9, vg = G / f * gm;
      const K = cl((zxx * zy * zy - 2 * zx * zy * zxy + zyy * zx * zx) / (gm * gm * gm), -1 / 6e5, 1 / 4e5);
      R[q] = 2 / (1 + Math.sqrt(Math.max(0.3, 1 + 4 * K * vg / f))); GU[q] = -G / f * zy; GV[q] = G / f * zx;
    }
    // Krümmungsfaktor glätten (zweite Ableitungen rauschen), dann Gradientwind = Faktor × geostrophischer Wind
    for (let k = 0; k < NP; k++) {
      let A = R.subarray(k * SZ, (k + 1) * SZ); for (let w = 0; w < 3; w++) { const B = new Float32Array(SZ); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { let t = 0, m = 0; for (let b = Math.max(0, j - 1); b <= Math.min(NY - 1, j + 1); b++) for (let a = Math.max(0, i - 1); a <= Math.min(NX - 1, i + 1); a++) { t += A[b * NX + a]; m++; } B[j * NX + i] = t / m; } A = B; }
      for (let q = 0; q < SZ; q++) { U[k * SZ + q] = GU[k * SZ + q] * A[q]; W[k * SZ + q] = GV[k * SZ + q] * A[q]; }
    }
    return { key, o, Z, T: Te, U, V: W, GU, GV, PTR, SLP };
  }

  /* ---------- Ablesen (bilinear in der Karte, linear in ln p) ---------- */
  function bil(A, b, x, n) {
    const u = cl((x - X0) / DX, 0, NX - 1.001), v = cl((n - N0) / DX, 0, NY - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, c = v - j, o = b + j * NX + i;
    return (A[o] * (1 - a) + A[o + 1] * a) * (1 - c) + (A[o + NX] * (1 - a) + A[o + NX + 1] * a) * c;
  }
  function tri(A, x, n, p) { const k = cl(kOf(p), 0, NP - 1.001), i = Math.floor(k), a = k - i; return bil(A, i * SZ, x, n) * (1 - a) + bil(A, (i + 1) * SZ, x, n) * a; }
  const dirOf = (u, v) => ((Math.atan2(-u, -v) / D2R) % 360 + 360) % 360;    // woher, im Bild
  // alles an einem Ort: Höhe (m, ft), Temperatur (°C), Wind im Bild (u, v m/s), kt, wahre Richtung
  function at(F, x, n, p) {
    const u = tri(F.U, x, n, p), v = tri(F.V, x, n, p), gu = tri(F.GU, x, n, p), gv = tri(F.GV, x, n, p), q = unproj(x, n), z = tri(F.Z, x, n, p), T = tri(F.T, x, n, p) - 273.15, cv = conv(q[0]) / D2R;
    return { x, n, p, lon: q[0], lat: q[1], z, ft: z * FTM, T, u, v, kt: Math.hypot(u, v) * KTS, dir: (dirOf(u, v) - cv + 720) % 360, gkt: Math.hypot(gu, gv) * KTS, gu, gv, isaD: T - isaT(isaZ(p) * FTM), dval: (z - isaZ(p)) * FTM };
  }
  // Bodenwind (10 m): Reibung, 60 % und 25° zum Tief hin
  function sfcWind(F, x, n) { const a = at(F, x, n, 985), c = Math.cos(25 * D2R), s = Math.sin(25 * D2R), u = 0.55 * (a.u * c - a.v * s), v = 0.55 * (a.u * s + a.v * c); return { u, v, kt: Math.hypot(u, v) * KTS, dir: (dirOf(u, v) - conv(a.lon) / D2R + 720) % 360 }; }
  // Scherung: senkrecht kt je 1,000 ft, waagrecht kt je 150 NM (quer zum Wind); Mass für CAT (1 = mässige CAT wahrscheinlich, FAA AC 00-30C)
  function shear(F, x, n, p) {
    const e = 0.05, a = at(F, x, n, p * Math.exp(e)), b = at(F, x, n, p * Math.exp(-e)), dft = (b.ft - a.ft) / 1000;
    const vs = Math.hypot(b.u - a.u, b.v - a.v) * KTS / dft, m = at(F, x, n, p), s = Math.hypot(m.u, m.v) + 1e-6, d = 60, nx = -m.v / s, ny = m.u / s;
    const l = at(F, x + nx * d, n + ny * d, p), r = at(F, x - nx * d, n - ny * d, p), hs = (r.kt - l.kt) / (2 * d / NM) * 150;   // > 0: links langsamer (zyklonal, kalte Seite)
    const c = Math.max(vs / 5, Math.abs(hs) / 40) * cl((m.kt - 35) / 45, 0, 1);
    return { vs, hs, c, kt: m.kt };
  }
  const ptrop = (F, x, n) => bil(F.PTR, 0, x, n);
  // Kern des Strahlstroms auf einem Meridian: stärkster Wind zwischen latA und latB
  function core(F, lon, latA, latB) {
    let m = null; for (let lat = latA; lat <= latB; lat += 0.5) { const q = proj(lon, lat); if (q[0] < X0 + 60 || q[0] > X1 - 60 || q[1] < N0 + 60 || q[1] > N1 - 60) continue; for (let k = 14; k < NP - 1; k++) { const p = pOf(k), s = Math.hypot(tri(F.U, q[0], q[1], p), tri(F.V, q[0], q[1], p)) * KTS; if (!m || s > m.kt) m = { lon, lat, x: q[0], n: q[1], p, kt: s }; } }
    return m;
  }

  /* ---------- Höhenlinien: Marching Squares, zu Linienzügen verkettet (Gitterkoordinaten) ---------- */
  function contours(A, b, w, h, lv) {
    const segs = new Map(), key = (e, i, j) => (e ? 1e7 : 0) + j * w + i, pt = new Map();
    const link = (a, c) => { (segs.get(a) || segs.set(a, []).get(a)).push(c); (segs.get(c) || segs.set(c, []).get(c)).push(a); };
    const H = (i, j) => { const k = key(0, i, j); if (!pt.has(k)) { const a = A[b + j * w + i], c = A[b + j * w + i + 1]; pt.set(k, [i + (lv - a) / (c - a), j]); } return k; };
    const Ve = (i, j) => { const k = key(1, i, j); if (!pt.has(k)) { const a = A[b + j * w + i], c = A[b + (j + 1) * w + i]; pt.set(k, [i, j + (lv - a) / (c - a)]); } return k; };
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
      const o = b + j * w + i, a = A[o] > lv, c = A[o + 1] > lv, d = A[o + w + 1] > lv, e = A[o + w] > lv, m = a | c << 1 | d << 2 | e << 3;
      if (m === 0 || m === 15) continue;
      const B = () => H(i, j), R = () => Ve(i + 1, j), T = () => H(i, j + 1), L = () => Ve(i, j);
      if (m === 1 || m === 14) link(L(), B()); else if (m === 2 || m === 13) link(B(), R()); else if (m === 4 || m === 11) link(R(), T()); else if (m === 8 || m === 7) link(T(), L());
      else if (m === 3 || m === 12) link(L(), R()); else if (m === 6 || m === 9) link(B(), T()); else if (m === 5) { link(L(), B()); link(R(), T()); } else { link(B(), R()); link(T(), L()); }
    }
    const out = [], used = new Set();
    const walk = s => { const l = [pt.get(s)]; used.add(s); let c = s, closed = false; for (;;) { const nx = segs.get(c).find(k => !used.has(k)); if (nx === undefined) { closed = l.length > 3 && segs.get(c).includes(s); break; } used.add(nx); l.push(pt.get(nx)); c = nx; } if (closed) l.push(l[0]); return l; };
    for (const [k, v] of segs) if (v.length === 1 && !used.has(k)) out.push(walk(k));
    for (const k of segs.keys()) if (!used.has(k)) out.push(walk(k));
    return out.filter(l => l.length > 2);
  }

  /* ---------- Flug auf einer Druckfläche ---------- */
  const ROUTES = {
    low: { n: 'Algiers → Oslo', s: 'Towards the low', a: [3, 36.7], b: [10.8, 59.9] },
    high: { n: 'Oslo → Algiers', s: 'Towards the high', a: [10.8, 59.9], b: [3, 36.7] },
    east: { n: 'Newfoundland → Zürich', s: 'Eastbound', a: [-44, 50], b: [8.5, 47.4] },
    west: { n: 'Zürich → Newfoundland', s: 'Westbound', a: [8.5, 47.4], b: [-44, 50] },
  };
  // Grosskreis ≈ Gerade in der Lambert-Karte
  function flight(F, key, p, tas) {
    const r = ROUTES[key], A = proj(...r.a), B = proj(...r.b), L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, N = 160, pts = []; let t = 0;
    for (let i = 0; i <= N; i++) {
      const d = L * i / N, a = at(F, A[0] + ux * d, A[1] + uy * d, p), along = (a.u * ux + a.v * uy) * KTS, xw = (a.u * uy - a.v * ux) * KTS;   // xw > 0: Wind von links, versetzt nach rechts
      const wca = Math.asin(cl(-xw / tas, -1, 1)), gs = tas * Math.cos(wca) + along; if (i) t += L / N / NM / gs;
      pts.push(Object.assign(a, { d, t, along, xw, wca: wca / D2R, gs, drift: -wca / D2R }));
    }
    return { key, r, A, B, L, ux, uy, pts, nm: L / NM, h: t, gs: L / NM / t, wc: L / NM / t - tas };
  }
  const flightAt = (f, u) => { const k = cl(u, 0, 1) * (f.pts.length - 1), i = Math.min(f.pts.length - 2, Math.floor(k)), a = k - i, P = f.pts[i], Q = f.pts[i + 1], o = {}; for (const m of ['x', 'n', 'z', 'ft', 'T', 'kt', 'along', 'xw', 'wca', 'gs', 'drift', 't', 'd', 'dval', 'isaD', 'lat', 'lon', 'u', 'v']) o[m] = P[m] * (1 - a) + Q[m] * a; const dd = ((Q.dir - P.dir + 540) % 360) - 180; o.dir = (P.dir + dd * a + 360) % 360; return o; };

  /* ---------- Wind als Text ---------- */
  const r10 = d => { const v = Math.round(d / 10) * 10 % 360; return v || 360; };
  const windS = (d, k) => String(r10(d)).padStart(3, '0') + '° / ' + Math.round(k) + ' kt';
  // Fahnen: Wimpel 50, Strich 10, halber Strich 5
  const barb = kt => { let k = Math.round(kt / 5) * 5; const f = Math.floor(k / 50); k -= f * 50; const l = Math.floor(k / 10); return { f, l, h: (k - l * 10) / 5 }; };
  // Differenz zweier Winde (Richtung, kt)
  const vec = (d, k) => [-Math.sin(d * D2R) * k, -Math.cos(d * D2R) * k];
  const wdiff = (d1, k1, d0, k0) => { const a = vec(d1, k1), b = vec(d0, k0), u = a[0] - b[0], v = a[1] - b[1]; return { kt: Math.hypot(u, v), dir: dirOf(u, v) }; };
  // Drehung des Windes mit der Höhe: > 0 rechtsdrehend (veering), < 0 rückdrehend (backing)
  const turn = (d0, d1) => ((d1 - d0 + 540) % 360) - 180;
  const geo = (dzPerKm, lat) => G * dzPerKm / 1000 / fCor(lat) * KTS;
  return { RD, G, D2R, KTS, FTM, NM, fCor, proj, unproj, conv, DX, NX, NY, NP, SZ, X0, X1, N0, N1, PB, PT, DZ, kOf, pOf, isaZ, isaP, isaT, LEVELS, SCN, frontLat, build, bil, tri, at, sfcWind, shear, ptrop, core, contours, ROUTES, flight, flightAt, windS, r10, barb, vec, wdiff, turn, geo, dirOf };
})();
if (typeof module !== 'undefined') module.exports = WX;
