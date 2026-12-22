// Rechnungen ohne Bild, mit node prüfbar: Klimafelder je Monat, Sonne, Druckgürtel und Zellen des Lehrbuchs, Druckzentren,
// Klimazonen nach Köppen, Klimastationen und Flüge. Monat t = 0 … 12 (0.5 = Mitte Januar, 6.5 = Mitte Juli).
const GC = (() => {
  const D = typeof KD !== 'undefined' ? KD : require('./02-klimadaten.js');
  const DEG = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const bytes = s => { if (typeof atob === 'function') { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; } return new Uint8Array(Buffer.from(s, 'base64')); };
  const NX = 120, NY = 61, NC = NX * NY, NL = 121;
  /* ---------- Felder: Mittel und zwei Harmonische → Monat ---------- */
  const DEC = {};
  function dec(k) {
    if (DEC[k]) return DEC[k]; const f = D[k], m = bytes(f.m), h = new Int8Array(bytes(f.h).buffer), n = h.length / 4, a = new Float32Array(n), top = f.w === 2 ? 65535 : 255;
    for (let i = 0; i < n; i++) a[i] = f.lo + (f.w === 2 ? m[2 * i] + 256 * m[2 * i + 1] : m[i]) / top * (f.hi - f.lo);
    return DEC[k] = { n, a, h, amp: f.amp / 127 };
  }
  const FC = new Map();
  function field(k, t) {
    t = Math.round((((t % 12) + 12) % 12) * 20) / 20; const key = k + t; let o = FC.get(key); if (o) return o;
    const d = dec(k), w = t / 12 * 2 * Math.PI, c = [Math.cos(w), Math.sin(w), Math.cos(2 * w), Math.sin(2 * w)].map(x => x * d.amp), n = d.n; o = new Float32Array(n);
    for (let i = 0; i < n; i++) o[i] = d.a[i] + d.h[i] * c[0] + d.h[i + n] * c[1] + d.h[i + 2 * n] * c[2] + d.h[i + 3 * n] * c[3];
    if (k === 'rain') for (let i = 0; i < n; i++) o[i] = Math.max(0, o[i]);
    if (FC.size > 90) FC.delete(FC.keys().next().value); FC.set(key, o); return o;
  }
  // bilinear auf der Karte, die Länge läuft rund
  function bil(F, lon, lat) {
    let x = (lon + 180) / 3; const y = clamp((lat + 90) / 3, 0, NY - 1.0001), j = Math.floor(y), v = y - j; x = ((x % NX) + NX) % NX;
    const i = Math.floor(x), u = x - i, i1 = (i + 1) % NX, a = j * NX, b = a + NX; return (F[a + i] * (1 - u) + F[a + i1] * u) * (1 - v) + (F[b + i] * (1 - u) + F[b + i1] * u) * v;
  }
  const at = (k, lon, lat, t) => bil(field(k, t), lon, lat);
  // Schnitt: k = zu, zt auf den Druckflächen D.lev, psi auf den Grenzen D.half
  function sec(k, lat, p, t) {
    const F = field(k, t), L = k === 'psi' ? D.half : D.lev, y = clamp((lat + 90) / 1.5, 0, NL - 1.0001), j = Math.floor(y), v = y - j; let i = 0; while (i < L.length - 2 && p > L[i + 1]) i++;
    const u = clamp((p - L[i]) / (L[i + 1] - L[i]), 0, 1), g = q => F[q * NL + j] * (1 - v) + F[q * NL + j + 1] * v; return g(i) * (1 - u) + g(i + 1) * u;
  }
  // Höhe (km) und Druck (hPa) der Normatmosphäre
  const pOf = z => z < 11 ? 1013.25 * Math.pow(1 - 0.0225577 * z, 5.25588) : 226.32 * Math.exp(-(z - 11) / 6.34162);
  const zOf = p => p > 226.32 ? (1 - Math.pow(p / 1013.25, 1 / 5.25588)) / 0.0225577 : 11 + 6.34162 * Math.log(226.32 / p);

  /* ---------- Sonne ---------- */
  const doy = t => (((t % 12) + 12) % 12) / 12 * 365.25;
  const decl = t => 23.44 * Math.sin(2 * Math.PI * (doy(t) - 80.5) / 365.25);
  const noon = (lat, t) => 90 - Math.abs(lat - decl(t));                    // Sonnenhöhe am Mittag, negativ = Polarnacht
  function insol(lat, t) {                                                  // Tagesmittel der Einstrahlung am Oberrand, W/m²
    const f = lat * DEG, d = decl(t) * DEG, c = -Math.tan(f) * Math.tan(d), h = c <= -1 ? Math.PI : c >= 1 ? 0 : Math.acos(c);
    return Math.max(0, 1361 / Math.PI * (h * Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.sin(h)));
  }
  const dayLen = (lat, t) => { const c = -Math.tan(clamp(lat, -89.9, 89.9) * DEG) * Math.tan(decl(t) * DEG); return c <= -1 ? 24 : c >= 1 ? 0 : 24 * Math.acos(c) / Math.PI; };

  /* ---------- Lehrbuch: Gürtel wandern der Sonne mit rund einem Monat Verzug nach ---------- */
  function belts(t) {
    const s = decl(t - 1) / 23.44;                                          // −1 Südsommer … +1 Nordsommer
    return { s, itcz: 5 + 9 * s, hiN: 30 + 5 * s, hiS: -30 + 5 * s, pfN: 58 + 6 * s, pfS: -58 + 4 * s };
  }
  // Zellen: von, nach (Breite des Aufsteigens → Absinkens), Obergrenze in km, Name
  function cells(t, spin) {
    const b = belts(t);
    if (!spin) return [{ id: 'one', up: b.itcz, dn: 88, top: 15, n: 'One cell' }, { id: 'one', up: b.itcz, dn: -88, top: 15, n: 'One cell' }];
    return [{ id: 'had', up: b.itcz, dn: b.hiN, top: 15.5, n: 'Hadley cell' }, { id: 'fer', up: b.pfN, dn: b.hiN, top: 11, n: 'Ferrel cell' }, { id: 'pol', up: b.pfN, dn: 88, top: 8, n: 'Polar cell' },
      { id: 'had', up: b.itcz, dn: b.hiS, top: 15.5, n: 'Hadley cell' }, { id: 'fer', up: b.pfS, dn: b.hiS, top: 11, n: 'Ferrel cell' }, { id: 'pol', up: b.pfS, dn: -88, top: 8, n: 'Polar cell' }];
  }
  // Tropopause (km): hoch über den Tropen, Sprünge am Subtropen- und am Polarfrontstrahlstrom
  function trop(lat, t) { const b = belts(t), n = lat >= b.itcz, h = n ? b.hiN : b.hiS, f = n ? b.pfN : b.pfS, a = Math.abs(lat), H = Math.abs(h), P = Math.abs(f), sum = n ? b.s : -b.s; return 16.6 - 4.9 * sm(H - 3, H + 4, a) - 2.9 * sm(P - 5, P + 4, a) + 0.6 * sum * sm(H, H + 8, a); }
  // Wind des Lehrbuchs am Boden (m/s, nach Osten und Norden) und oben
  function idealWind(lat, t, spin) {
    const b = belts(t);
    if (!spin) { const d = lat - b.itcz, a = Math.abs(d); return { u: 0, v: -Math.sign(d) * 7 * sm(0, 14, a) * (1 - sm(72, 88, Math.abs(lat))), kind: 'one' }; }
    const n = lat >= b.itcz, hi = n ? b.hiN : b.hiS, pf = n ? b.pfN : b.pfS, a = Math.abs(lat), H = Math.abs(hi), P = Math.abs(pf), s = n ? 1 : -1;
    if (a > P) { const f = sm(P, P + 7, a) * (1 - sm(76, 88, a)); return { u: -5 * f, v: -s * 3 * f, kind: 'pole' }; }
    if (a > H && (lat > 0) === n) { const f = sm(H, H + 7, a) * (1 - sm(P - 6, P, a)); return { u: 9 * f, v: s * 3.4 * f, kind: 'west' }; }
    // Passat: hinter dem Äquator lenkt die Corioliskraft auf die andere Seite ab
    const e = Math.abs(lat - b.itcz), f = sm(1, 7, e) * (1 - sm(H - 7, H, (lat > 0) === n ? a : -a)), x = (lat > 0) === n ? 1 : -sm(0, 8, Math.abs(lat)); return { u: -6 * f * x, v: -s * 4 * f, kind: x < 0 ? 'mons' : 'trade' };
  }
  const idealSlp = (lat, t, spin) => { const b = belts(t), g = (c, w, h) => h * Math.exp(-Math.pow((lat - c) / w, 2)); return spin ? 1012 + g(b.itcz, 11, -4) + g(b.hiN, 9, 8) + g(b.hiS, 9, 8) + g(b.pfN, 9, -10) + g(b.pfS, 9, -18) + g(90, 14, 5) + g(-90, 14, -1) : 1012 + g(b.itcz, 30, -12) + g(90, 34, 14) + g(-90, 34, 14); };

  /* ---------- Druckzentren: Extremwert des Monats im Gebiet ---------- */
  const CENT = [
    { id: 'siber', n: 'Siberian high', hi: 1, b: [70, 125, 38, 60], on: 1025 }, { id: 'azor', n: 'Azores high', hi: 1, b: [-60, -12, 24, 42], on: 1018 }, { id: 'pacN', n: 'North Pacific high', hi: 1, b: [-170, -124, 24, 45], on: 1018 },
    { id: 'pacS', n: 'South Pacific high', hi: 1, b: [-125, -78, -40, -20], on: 1017 }, { id: 'atlS', n: 'South Atlantic high', hi: 1, b: [-28, 8, -40, -20], on: 1017 }, { id: 'indS', n: 'Indian Ocean high', hi: 1, b: [52, 108, -40, -22], on: 1017 },
    { id: 'icel', n: 'Icelandic low', hi: 0, b: [-52, -8, 54, 70], on: 1010 }, { id: 'aleu', n: 'Aleutian low', hi: 0, b: [155, 205, 44, 60], on: 1009 }, { id: 'heat', n: 'Asian heat low', hi: 0, b: [52, 82, 22, 35], on: 1004 },
    { id: 'aust', n: 'Australian heat low', hi: 0, b: [116, 142, -24, -14], on: 1008 }, { id: 'sout', n: 'Circumpolar trough', hi: 0, b: [-40, 60, -70, -60], on: 992 },
  ];
  function centres(t) {
    const F = field('slp', t); return CENT.map(c => { let best = null; for (let lo = c.b[0]; lo <= c.b[1]; lo += 3) for (let la = c.b[2]; la <= c.b[3]; la += 3) { const p = bil(F, lo, la); if (!best || (c.hi ? p > best.p : p < best.p)) best = { p, lon: lo > 180 ? lo - 360 : lo, lat: la }; }
      return Object.assign({ id: c.id, n: c.n, hi: !!c.hi, on: c.hi ? best.p >= c.on : best.p <= c.on }, best); });
  }
  // ITCZ: schematische Lage, übernommen aus gemeinsam/wetter/extra/58-welt.js (Mitte Januar, April, Juli, Oktober)
  const IZL = [-180, -160, -140, -120, -100, -85, -75, -60, -50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180];
  const IZ = [[-7, -3, 4, 5, 5, 4, -2, -10, -10, -4, 2, 3, 4, 6, 2, -8, -14, -15, -15, -12, -10, -9, -8, -9, -11, -13, -15, -13, -11, -9, -8, -7], [3, 5, 5, 5, 6, 5, 0, -3, -2, 0, 2, 3, 4, 6, 5, 2, -2, -4, -5, -3, -1, 0, 2, 0, -2, -3, -5, -4, 0, 2, 3, 3],
    [7, 7, 9, 10, 13, 12, 10, 8, 7, 8, 9, 10, 14, 19, 19, 18, 17, 15, 17, 22, 28, 27, 25, 20, 18, 17, 15, 12, 10, 8, 7, 7], [6, 8, 9, 10, 12, 10, 5, 2, 2, 6, 8, 8, 10, 12, 10, 7, 5, 4, 3, 4, 6, 8, 10, 12, 12, 11, 10, 8, 7, 6, 6, 6]];
  const cr = (a, b, c, d, f) => 0.5 * (2 * b + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (-a + 3 * b - 3 * c + d) * f * f * f);
  function itcz(lon, t) {
    const u = (((t - 0.5) / 3) % 4 + 4) % 4, k = Math.floor(u), f = u - k; lon = ((lon + 180) % 360 + 360) % 360 - 180; let i = 0; while (i < IZL.length - 2 && lon > IZL[i + 1]) i++; const g = clamp((lon - IZL[i]) / (IZL[i + 1] - IZL[i]), 0, 1), n = IZL.length - 1;
    const Z = q => { const A = IZ[(k + q + 4) % 4], w = j => A[((j % n) + n) % n]; return cr(w(i - 1), w(i), w(i + 1), w(i + 2), g); }; return cr(Z(-1), Z(0), Z(1), Z(2), f);
  }

  /* ---------- Klimazonen und Stationen ---------- */
  const ZONES = [null, { n: 'Tropical rain', k: 'Af · Am', c: '#1c7d3a' }, { n: 'Savannah', k: 'Aw', c: '#8fc24a' }, { n: 'Desert', k: 'BW', c: '#f0a43c' }, { n: 'Steppe', k: 'BS', c: '#f5d383' }, { n: 'Mediterranean', k: 'Cs', c: '#e2589b' },
    { n: 'Mid-latitude', k: 'Cf · Cw', c: '#3f9ad6' }, { n: 'Subarctic (snow forest)', k: 'D', c: '#6d5bd0' }, { n: 'Tundra', k: 'ET', c: '#a9b8c9' }, { n: 'Ice cap', k: 'EF', c: '#eef4fb' }];
  // Mittel 1991–2020, gerechnet aus den Tageswerten von GHCN-Daily (NOAA). Temperatur: Tagesmittel, in Darwin,
  // Phoenix und Utqiagvik Mitte aus Höchst- und Tiefstwert. Südpol: Schnee zu wenig für den Messbecher.
  const ST = [
    { id: 'sin', n: 'Singapore', lon: 103.99, lat: 1.35, el: 7, z: 1, t: [26.9, 27.4, 27.9, 28.3, 28.7, 28.6, 28.2, 28.1, 28.1, 27.9, 27.3, 26.8], r: [228, 110, 162, 178, 166, 147, 197, 179, 157, 170, 246, 317] },
    { id: 'drw', n: 'Darwin', lon: 130.89, lat: -12.42, el: 30, z: 2, t: [28.5, 28.4, 28.6, 28.6, 27.3, 25.6, 25.2, 25.8, 28.0, 29.3, 29.6, 29.2], r: [471, 412, 314, 105, 21, 2, 1, 1, 14, 69, 144, 279] },
    { id: 'phx', n: 'Phoenix', lon: -112.0, lat: 33.43, el: 337, z: 3, t: [13.8, 15.5, 19.0, 22.8, 27.7, 33.0, 35.2, 34.6, 31.8, 25.2, 18.3, 13.2], r: [22, 22, 21, 6, 3, 1, 23, 24, 15, 14, 15, 19] },
    { id: 'rom', n: 'Rome', lon: 12.58, lat: 41.78, el: 105, z: 5, t: [7.5, 8.1, 10.7, 13.7, 17.9, 22.5, 25.2, 25.4, 21.1, 17.0, 12.5, 8.5], r: [68, 65, 59, 74, 60, 32, 22, 33, 71, 95, 116, 104] },
    { id: 'zrh', n: 'Zürich', lon: 8.57, lat: 47.38, el: 555, z: 6, t: [1.0, 1.8, 5.8, 9.7, 13.6, 17.2, 19.0, 18.6, 14.4, 10.0, 4.9, 1.7], r: [61, 60, 71, 80, 128, 128, 126, 119, 87, 85, 76, 83] },
    { id: 'mow', n: 'Moscow', lon: 37.62, lat: 55.83, el: 156, z: 7, t: [-6.2, -5.9, -0.7, 6.9, 13.5, 17.2, 19.8, 17.5, 11.6, 5.5, -0.5, -4.4], r: [53, 44, 39, 37, 59, 76, 83, 81, 68, 71, 52, 51] },
    { id: 'yks', n: 'Yakutsk', lon: 129.72, lat: 62.02, el: 98, z: 7, t: [-36.9, -32.9, -19.1, -3.7, 8.0, 17.0, 19.8, 15.6, 6.3, -6.9, -26.0, -37.0], r: [10, 8, 6, 8, 20, 30, 40, 37, 30, 19, 16, 9] },
    { id: 'brw', n: 'Utqiagvik', lon: -156.74, lat: 71.29, el: 8, z: 8, t: [-24.2, -24.4, -23.6, -15.5, -5.2, 2.3, 5.4, 4.3, 0.9, -6.0, -14.6, -21.3], r: [4, 5, 5, 4, 7, 11, 25, 28, 20, 14, 9, 6] },
    { id: 'pol', n: 'South Pole', lon: 0, lat: -89.9, el: 2835, z: 9, t: [-27.5, -40.1, -53.3, -57.5, -56.6, -57.7, -59.9, -59.6, -59.0, -50.3, -36.7, -26.8], r: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], dry: true },
  ];
  // Köppen-Geiger aus zwölf Temperaturen und Regenmengen (Schwellen nach Peel et al. 2007, C/D bei 0 °C) → [Kürzel, Klasse]
  function koppen(t, r, south) {
    const sum = a => a.reduce((x, y) => x + y, 0), P = sum(r), M = sum(t) / 12, hot = Math.max(...t), cold = Math.min(...t), su = south ? [9, 10, 11, 0, 1, 2] : [3, 4, 5, 6, 7, 8], wi = [...Array(12).keys()].filter(i => !su.includes(i)), Ps = sum(su.map(i => r[i])), dry = Math.min(...r);
    if (hot < 0) return ['EF', 9]; const th = 10 * (2 * M + (Ps >= 0.7 * P ? 28 : P - Ps >= 0.7 * P ? 0 : 14));
    if (hot < 10) return ['ET', 8];                                          // wie Rubel: E vor B
    if (P < th) { const w = P < th / 2; return ['B' + (w ? 'W' : 'S') + (M >= 18 ? 'h' : 'k'), w ? 3 : 4]; }
    if (cold >= 18) return dry >= 60 ? ['Af', 1] : dry >= 100 - P / 25 ? ['Am', 1] : ['Aw', 2];
    const sd = Math.min(...su.map(i => r[i])), wd = Math.min(...wi.map(i => r[i])), sw = Math.max(...su.map(i => r[i])), ww = Math.max(...wi.map(i => r[i])), s = sd < 40 && sd < ww / 3, w = wd < sw / 10, n10 = t.filter(x => x >= 10).length, l = hot >= 22 ? 'a' : n10 >= 4 ? 'b' : cold < -38 ? 'd' : 'c';
    return cold > 0 ? ['C' + (s ? 's' : w ? 'w' : 'f') + l, s ? 5 : 6] : ['D' + (s ? 's' : w ? 'w' : 'f') + l, 7];
  }

  /* ---------- Flüge: Grosskreis auf FL390 mit dem Wind des Monats auf 200 hPa ---------- */
  const vec = (lon, lat) => [Math.cos(lat * DEG) * Math.cos(lon * DEG), Math.cos(lat * DEG) * Math.sin(lon * DEG), Math.sin(lat * DEG)];
  const ROUTES = { jnb: { n: 'Zürich → Johannesburg', a: [8.55, 47.46], b: [28.24, -26.13] }, syd: { n: 'Los Angeles → Sydney', a: [-118.41, 33.94], b: [151.18, -33.95] }, hnl: { n: 'Tokyo → Los Angeles', a: [140.39, 35.77], b: [-118.41, 33.94] }, nrt: { n: 'Los Angeles → Tokyo', a: [-118.41, 33.94], b: [140.39, 35.77] } };
  const KTS = 1.943844, TAS = 487, LEV = 390;                                // Mach 0.85 bei −56,5 °C
  function flight(id, t) {
    const R = ROUTES[id], a = vec(...R.a), b = vec(...R.b), w = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]), nm = w / DEG * 60, N = 240, P = []; let h = 0;
    for (let i = 0; i <= N; i++) {
      const u = i / N, p = Math.sin((1 - u) * w) / Math.sin(w), q = Math.sin(u * w) / Math.sin(w), c = [0, 1, 2].map(k => a[k] * p + b[k] * q), lat = Math.asin(c[2]) / DEG, lon = Math.atan2(c[1], c[0]) / DEG;
      // Kurs: Ableitung des Grosskreises
      const d = [0, 1, 2].map(k => -a[k] * Math.cos((1 - u) * w) + b[k] * Math.cos(u * w)), e = [-Math.sin(lon * DEG), Math.cos(lon * DEG), 0], n = [-Math.sin(lat * DEG) * Math.cos(lon * DEG), -Math.sin(lat * DEG) * Math.sin(lon * DEG), Math.cos(lat * DEG)], de = d[0] * e[0] + d[1] * e[1], dn = d[0] * n[0] + d[1] * n[1] + d[2] * n[2], L = Math.hypot(de, dn);
      const U = at('u2', lon, lat, t) * KTS, V = at('v2', lon, lat, t) * KTS, tail = (U * de + V * dn) / L, cross = (U * dn - V * de) / L, gs = Math.sqrt(TAS * TAS - cross * cross) + tail;
      if (i) h += nm / N / ((gs + P[i - 1].gs) / 2); P.push({ lat, lon, crs: (Math.atan2(de, dn) / DEG + 360) % 360, u: U, v: V, tail, gs, h, T: sec('zt', lat, 196.7, t), nm: nm * u });
    }
    return { id, t, nm, h, P, still: nm / TAS, mean: nm / h - TAS };
  }
  // In welchem Gürtel liegt der Ort im Monat t? (aus der Lage der Gürtel; ITCZ mit der Länge)
  function belt(lat, lon, t) {
    const b = belts(t), z = itcz(lon, t); if (Math.abs(lat - z) < 4.5) return 'itcz'; const n = lat > z, hi = n ? b.hiN : b.hiS, pf = n ? b.pfN : b.pfS, a = Math.abs(lat);
    if (Math.abs(lat - hi) < 4.5) return 'high'; if ((n && lat > hi) || (!n && lat < hi)) return a > Math.abs(pf) + 4 ? 'pole' : a > Math.abs(pf) - 5 ? 'front' : 'west'; return 'trade';
  }
  return { D, NX, NY, NL, field, bil, at, sec, pOf, zOf, decl, noon, insol, dayLen, belts, cells, trop, idealWind, idealSlp, centres, itcz, ZONES, ST, koppen, ROUTES, flight, belt, KTS, TAS, LEV, vec, clamp, sm };
})();
if (typeof module !== 'undefined') module.exports = GC;
