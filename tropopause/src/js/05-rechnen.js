// Rechenkern: ISA, echte Felder aus ERA5 (../daten/), Tropopause nach WMO aus einem Vertikalprofil, Schnitte entlang von Flugstrecken,
// aufsteigende Luft in vier echten Gewitterlagen. Auch mit node ladbar (tropopause/src/pruefen.js).
const TP = (() => {
  const G = 9.80665, RD = 287.05, CP = 1004.7, KTS = 1.943844, FTM = 3.28084, D2R = Math.PI / 180, RE = 6371;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- Standardatmosphäre: Druck (hPa), Flugfläche, Temperatur (°C) ---------- */
  const pH = h => h < 11 ? 1013.25 * Math.pow(1 - 0.0225577 * h, 5.25588) : 226.32 * Math.exp(-(h - 11) / 6.34162);                  // h in km
  const hP = p => p > 226.32 ? (1 - Math.pow(p / 1013.25, 0.190263)) / 0.0225577 : 11 - 6.34162 * Math.log(p / 226.32);
  const pFL = fl => pH(fl / FTM / 10), flP = p => hP(p) * FTM * 10, isaH = h => h < 11 ? 15 - 6.5 * h : -56.5, isaFL = fl => isaH(fl / FTM / 10), ftK = km => km * 1000 * FTM;

  /* ---------- Daten entpacken: Zeilen als Differenzen, ein oder zwei Byte je Wert ---------- */
  const WX = {}, raw = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
  function unpack(name, M, B) {
    let o = 0; const W = Object.assign({}, M, { F: {} });
    for (const [f, sh, lo, st, wide] of M.f) { const n = sh.reduce((a, b) => a * b, 1), w = sh[sh.length - 1], A = new Float32Array(n), msk = wide ? 65535 : 255;
      for (let r = 0; r < n; r += w) { let v = 0; for (let i = 0; i < w; i++) { v = (v + B[o + i] + (wide ? B[o + w + i] << 8 : 0)) & msk; A[r + i] = lo + v * st; } o += wide ? 2 * w : w; }
      W.F[f] = { a: A, sh, lo, st }; }
    WX[name] = W; return W;
  }
  // Bilinear auf einem Gitter, Zeile 0 = Nordpol, Spalte 0 = Greenwich
  function bil(F, off, ny, nx, lon, lat) {
    const x = ((lon % 360 + 360) % 360) / 360 * nx, y = cl((90 - lat) / 180 * (ny - 1), 0, ny - 1), i = Math.floor(x) % nx, i1 = (i + 1) % nx, j = Math.min(ny - 2, Math.floor(y)), u = x - Math.floor(x), v = y - j, a = off + j * nx;
    return (F[a + i] * (1 - u) + F[a + i1] * u) * (1 - v) + (F[a + nx + i] * (1 - u) + F[a + nx + i1] * u) * v;
  }

  /* ---------- Das Jahr: Mittel jedes Monats (Mitte des Monats) ---------- */
  const NYX = 120, NYY = 61;
  function yearAt(f, m, lon, lat) { const F = WX.jahr.F[f].a, t = ((m - 0.5) % 12 + 12) % 12, a = Math.floor(t), b = (a + 1) % 12, u = t - a, n = NYX * NYY; return bil(F, a * n, NYY, NYX, lon, lat) * (1 - u) + bil(F, b * n, NYY, NYX, lon, lat) * u; }
  // Temperatur (K) oder Westwind (m/s) auf Fläche k aus Jahresmittel und Jahresgang; m = 0 … 12 (0 = 1. Januar)
  function harm(q, k, m, lon, lat) { const W = WX.jahr.F, n = NYX * NYY, L = W[q + 0].sh[0], ph = m / 12 * 2 * Math.PI; return bil(W[q + 0].a, k * n, NYY, NYX, lon, lat) + bil(W[q + 1].a, k * n, NYY, NYX, lon, lat) * Math.cos(ph) + bil(W[q + 1].a, (L + k) * n, NYY, NYX, lon, lat) * Math.sin(ph); }
  // Säule an einem Ort: Höhe aus dem Mittel je Breite, von unten nach oben
  function yearProf(m, lon, lat) { const W = WX.jahr, L = W.lv, y = cl((90 - lat) / 3, 0, 60), j = Math.min(59, Math.floor(y)), u = y - j, P = []; for (let k = L.length - 1; k >= 0; k--) P.push({ p: L[k], h: W.zl[k][j] * (1 - u) + W.zl[k][j + 1] * u, T: harm('t', k, m, lon, lat) - 273.15, U: harm('u', k, m, lon, lat) }); return P; }
  // Wert auf einer Höhe (km) in einer Säule
  function onH(P, h, q) { let i = 0; while (i < P.length - 2 && P[i + 1].h < h) i++; const a = P[i], b = P[i + 1], u = (h - a.h) / (b.h - a.h); return a[q] + (b[q] - a[q]) * cl(u, -0.5, 1); }

  /* ---------- Acht Tage im Februar 2022 und der 19. Juli 2022: t = 0 … 14 in Schritten von 12 Stunden, 15 = Juli ---------- */
  const DX = 360, DY = 181, CX = 240, CY = 121;
  function dayAt(f, t, lon, lat) { const F = WX.tage.F[f], [n, ny, nx] = F.sh, a = cl(Math.floor(t), 0, n - 1), b = t >= 14 ? a : Math.min(a + 1, n - 1), u = t - a, N = ny * nx, va = bil(F.a, a * N, ny, nx, lon, lat); return u < 1e-6 || a === b ? va : va * (1 - u) + bil(F.a, b * N, ny, nx, lon, lat) * u; }
  const DAY = 86400000, T0 = Date.UTC(2022, 1, 14), MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dateOf = t => t > 14.5 ? '19 Jul 2022, 12 UTC' : (d => `${d.getUTCDate()} ${MON[d.getUTCMonth()]} 2022, ${String(d.getUTCHours()).padStart(2, '0')} UTC`)(new Date(T0 + Math.round(t * 12) * 3600000));

  /* ---------- Thermische Tropopause nach WMO aus einem Profil [{ h km, T °C }] von unten nach oben ----------
     Das Profil wird monoton interpoliert (Fritsch-Carlson), die Abnahme über 500 m gemittelt. Regel: die tiefste Höhe, wo die Abnahme auf 2 °C/km
     oder weniger sinkt und im Mittel bis zu jeder Höhe in den 2 km darüber 2 °C/km nicht übersteigt. Zweite: darüber muss es über 1 km wieder um mehr als 3 °C/km kälter werden. */
  const HS = 0.05;
  function curve(P) {
    const n = P.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1].T - P[i].T) / (P[i + 1].h - P[i].h)); m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
    const h0 = P[0].h, N = Math.floor((P[n - 1].h - h0) / HS), Y = new Float32Array(N + 1); let i = 0;
    for (let k = 0; k <= N; k++) { const h = h0 + k * HS; while (i < n - 2 && P[i + 1].h < h) i++; const w = P[i + 1].h - P[i].h, u = (h - P[i].h) / w, u2 = u * u, u3 = u2 * u; Y[k] = (2 * u3 - 3 * u2 + 1) * P[i].T + (u3 - 2 * u2 + u) * w * m[i] + (3 * u2 - 2 * u3) * P[i + 1].T + (u3 - u2) * w * m[i + 1]; }
    return { h0, N, Y, at: h => { const x = cl((h - h0) / HS, 0, N - 0.001), k = Math.floor(x); return Y[k] + (Y[k + 1] - Y[k]) * (x - k); } };
  }
  const lapse = (C, h, w) => -(C.at(h + w / 2) - C.at(h - w / 2)) / w;                                             // Abnahme in °C je km
  function wmo(P, from, pmin) {
    const C = P.Y ? P : curve(P), top = C.h0 + C.N * HS; let h = Math.max(from || 5, C.h0 + 1);
    for (; h < top - 2.05; h += HS) { if (lapse(C, h, 0.5) > 2) continue; let ok = true; const T0 = C.at(h); for (let q = 0.25; q <= 2.001 && ok; q += 0.25) if ((T0 - C.at(h + q)) / q > 2) ok = false; if (ok) return { h, T: T0, C }; }
    return null;
  }
  function wmo2(P) { const a = wmo(P); if (!a) return [null, null]; const C = a.C, top = C.h0 + C.N * HS; for (let h = a.h + 1; h < top - 3; h += HS) if (lapse(C, h, 1) > 3) return [a, wmo(C, h)]; return [a, null]; }

  /* ---------- Schnitte entlang der Strecken ---------- */
  const NR = 161;
  const rIdx = k => WX.strecken.r.findIndex(r => r.k === k);
  function cell(f, r, u, p) {                                                                                        // Wert auf Druck p (hPa) am Bruchteil u des Weges
    const W = WX.strecken, F = W.F[f].a, L = W.lv, nl = L.length, x = cl(u, 0, 1) * (NR - 1), i = Math.min(NR - 2, Math.floor(x)), a = x - i; let k = 0; while (k < nl - 2 && L[k + 1] < p) k++;
    const v = cl(Math.log(p / L[k]) / Math.log(L[k + 1] / L[k]), 0, 1), o = r * nl * NR; return (F[o + k * NR + i] * (1 - a) + F[o + k * NR + i + 1] * a) * (1 - v) + (F[o + (k + 1) * NR + i] * (1 - a) + F[o + (k + 1) * NR + i + 1] * a) * v;
  }
  function colAt(r, u) { const W = WX.strecken, P = []; for (let k = W.lv.length - 1; k >= 0; k--) { const p = W.lv[k]; P.push({ p, h: cell('H', r, u, p), T: cell('T', r, u, p) - 273.15 }); } return P; }
  // Tropopause am Weg: 2 PVU von oben her oder 380 K, was tiefer liegt (km); dazu alle Durchgänge der 2-PVU-Linie (Falte)
  const TRC = {};
  function tropR(r) {
    if (TRC[r]) return TRC[r]; const W = WX.strecken, L = W.lv, nl = L.length, z = [], p = [], o = r * nl * NR, V = (f, k, i) => W.F[f].a[o + k * NR + i], th = (k, i) => V('T', k, i) * Math.pow(1000 / L[k], 0.2857);
    for (let i = 0; i < NR; i++) { let a = 99, b = 99, pa = 0, pb = 0; for (let k = 1; k < nl - 6; k++) { if (a > 90 && V('pv', k, i) < 2 && V('pv', k - 1, i) >= 2) { const u = (2 - V('pv', k, i)) / (V('pv', k - 1, i) - V('pv', k, i)); a = V('H', k, i) + u * (V('H', k - 1, i) - V('H', k, i)); pa = L[k] * Math.pow(L[k - 1] / L[k], u); } if (b > 90 && th(k, i) < 380 && th(k - 1, i) >= 380) { const u = (380 - th(k, i)) / (th(k - 1, i) - th(k, i)); b = V('H', k, i) + u * (V('H', k - 1, i) - V('H', k, i)); pb = L[k] * Math.pow(L[k - 1] / L[k], u); } } z.push(Math.min(a, b)); p.push(a < b ? pa : pb); }
    return TRC[r] = { z, p };
  }
  const lerpA = (A, u) => { const x = cl(u, 0, 1) * (A.length - 1), i = Math.min(A.length - 2, Math.floor(x)); return A[i] + (A[i + 1] - A[i]) * (x - i); };
  const MACH = 0.78, CLB = 0.035;
  // Flughöhe am Weg: Steigflug und Sinkflug mit 3 Grad im Bild vereinfacht, dazwischen die Flugfläche
  const lenKm = r => WX.strecken.r[r].km, flAt = (r, u, fl) => { const x = u * lenKm(r), y = (1 - u) * lenKm(r); return Math.min(fl, 20 + x * 1.75, 20 + y * 1.65); };
  function flyAt(r, u, fl0) {
    const fl = flAt(r, u, fl0), p = pFL(fl), T = cell('T', r, u, p), pv = cell('pv', r, u, p), ul = cell('ul', r, u, p), uq = cell('uq', r, u, p), tas = MACH * 661.4786 * Math.sqrt(T / 288.15) / KTS, Pt = lerpA(tropR(r).p, u), h = cell('H', r, u, p), zt = lerpA(tropR(r).z, u), str = h > zt;
    return { u, fl, p, h, T: T - 273.15, dev: T - 273.15 - isaFL(fl), tail: ul * KTS, cross: uq * KTS, wind: Math.hypot(ul, uq) * KTS, gs: (Math.sqrt(Math.max(0, tas * tas - uq * uq)) + ul) * KTS, tas: tas * KTS, o3: Math.pow(10, cell('o3', r, u, p)), rh: cell('rh', r, u, p), cc: cell('cc', r, u, p), pv, str, trop: zt, tropFL: flP(Pt), km: u * lenKm(r) };
  }
  const RUN = {};
  // Der ganze Flug: Stützstellen, Dauer (min), Anteil in der Stratosphäre, Extremwerte im Reiseflug
  function run(k, fl) {
    const key = k + fl; if (RUN[key]) return RUN[key]; const r = rIdx(k), P = [], N = 320, L = lenKm(r); let t = 0, ts = 0, o = 0, om = 0, tm = 0, x = 0;
    for (let i = 0; i <= N; i++) { const a = flyAt(r, i / N, fl); a.t = t; P.push(a); const dt = L / N / (Math.max(a.gs, 250) * 1.852) * 60; if (i < N) { t += dt; if (a.str) ts += dt; o += a.o3 * dt; om = Math.max(om, a.o3); tm += a.tail * dt; if (i && P[i - 1].str !== a.str && a.fl >= fl - 1) x++; } }
    const C = P.filter(a => a.fl >= fl - 1); return RUN[key] = { k, r, fl, P, min: t, strat: ts / t, o3: o / t, o3m: om, tail: tm / t, cross: x, Tmin: Math.min(...C.map(a => a.T)), Tmax: Math.max(...C.map(a => a.T)), lo: Math.min(...tropR(r).z), hi: Math.max(...tropR(r).z) };
  }
  // Punkt auf dem Grosskreis
  const unit = (la, lo) => [Math.cos(la * D2R) * Math.cos(lo * D2R), Math.cos(la * D2R) * Math.sin(lo * D2R), Math.sin(la * D2R)];
  function gcAt(A, B, u) { const a = unit(...A), b = unit(...B), w = Math.acos(cl(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)), s = Math.sin((1 - u) * w) / Math.sin(w), q = Math.sin(u * w) / Math.sin(w), v = [0, 1, 2].map(i => a[i] * s + b[i] * q); return [Math.atan2(v[1], v[0]) / D2R, Math.asin(cl(v[2], -1, 1)) / D2R]; }

  /* ---------- Gewitter: ein Paket aus der bodennahen Luft steigt auf ----------
     Bodennahe Luft = Mittel der untersten 600 m, dT = zusätzliche Erwärmung. Unter der Wolke trockenadiabatisch, darin feuchtadiabatisch (das Wasser fällt aus).
     EL: letzte Höhe, wo das Paket wärmer (leichter) ist. Darüber bremst es; ein Viertel der Energie bleibt nach Vermischung übrig (Lehrwert) und trägt den Dom. */
  const es = T => 6.112 * Math.exp(17.67 * (T - 273.15) / (T - 29.65)), qs = (T, p) => 0.622 * es(T) / Math.max(1, p - es(T));
  let ST = []; const SN = { hector: { n: 'Tiwi Islands, Australia', s: '30 Nov 2005, tropics', w: 'Hector', dT: 2 }, reno: { n: 'Oklahoma, USA', s: '31 May 2013, spring', w: 'El Reno', dT: 2 }, luzern: { n: 'Lucerne, Switzerland', s: '28 June 2021, summer', w: 'Hail', dT: 1 }, celtic: { n: 'Celtic Sea', s: '18 Feb 2022, winter', w: 'Polar air', dT: 2 } }, SC = {};
  const setStorms = L => { ST = L; };
  function storm(k, dT) {
    if (dT === undefined) dT = SN[k].dT; const key = k + Math.round(dT * 10); if (SC[key]) return SC[key]; const s = ST.find(x => x.k === k), n = s.p.length, P = []; for (let i = n - 1; i >= 0; i--) if (s.H[i] > s.z0 - 0.02 || (s.H[i - 1] > s.z0 && s.H[i] <= s.z0)) P.push({ p: s.p[i], h: s.H[i], T: s.T[i], q: s.q[i] / 1000, u: s.u[i], v: s.v[i] });
    const lnp = h => { let i = 0; while (i < P.length - 2 && P[i + 1].h < h) i++; const a = P[i], b = P[i + 1]; return Math.exp(mix(Math.log(a.p), Math.log(b.p), (h - a.h) / (b.h - a.h))); }, C = curve(P);
    let sth = 0, sq = 0, c = 0; for (let h = s.z0; h <= s.z0 + 0.6; h += 0.05) { sth += (C.at(h) + 273.15) * Math.pow(1000 / lnp(h), 0.2857); sq += onH(P, h, 'q'); c++; } const q0 = sq / c, p0 = lnp(s.z0); let T = sth / c * Math.pow(p0 / 1000, 0.2857) + dT;
    const Ts = T - 273.15, dh = 0.05, L = [], M = Math.floor((20.5 - s.z0) / dh); let e = 0, base = null, el = s.z0, eEl = 0, wm = 0;
    for (let i = 0; i <= M; i++) { const h = s.z0 + i * dh, p = lnp(h); let q = q0; if (i) { for (let j = 4; j >= 0; j--) { const r = qs(T, p * (1 + j * dh / 40)); if (q0 <= r) T -= G / CP * dh * 200; else { if (base === null) base = h - j * dh / 5; const lv = 2.5e6 - 2361 * (T - 273.15); T -= G / CP * (1 + lv * r / RD / T) / (1 + lv * lv * r * 0.622 / CP / RD / T / T) * dh * 200; } } if (base !== null) q = qs(T, p); }   // fünf Teilschritte, damit die Wolkenbasis genau liegt
      const Te = C.at(h) + 273.15, qe = onH(P, h, 'q'), b = G * (T * (1 + 0.608 * q) / (Te * (1 + 0.608 * qe)) - 1); e += b * dh * 1000; L.push({ h, p, T: T - 273.15, Te: Te - 273.15, b, e }); }
    let mx = 0; for (const a of L) if (a.e > mx) { mx = a.e; el = a.h; } eEl = mx; let top = el; if (mx > 20) { for (const a of L) if (a.h > el && eEl - a.e > 0.25 * eEl) { top = a.h; break; } if (top === el) top = L[L.length - 1].h; }
    const w = wmo(P), all = wmo2(P), tr = w || { h: s.wmo, T: 0 }, i = L.findIndex(a => a.h >= el), vWind = h => [onH(P, h, 'u'), onH(P, h, 'v')], we = vWind(Math.max(el, 3)), wb = vWind(1.5 + s.z0);
    return SC[key] = { k, s, dT, Ts, P, C, L, base: base === null ? s.z0 + 0.6 : base, el, top, cape: eEl, wmax: Math.sqrt(2 * eEl * 0.25), trop: tr.h, tropT: tr.T, all, Tel: L[Math.max(0, i)].T, over: top - el, shear: Math.hypot(we[0] - wb[0], we[1] - wb[1]) * KTS, wEl: Math.hypot(we[0], we[1]) * KTS, deep: eEl > 60 && el > 2.5 };
  }
  return { G, KTS, FTM, D2R, RE, cl, mix, sm, pH, hP, pFL, flP, isaH, isaFL, ftK, WX, raw, unpack, bil, yearAt, harm, yearProf, onH, DX, DY, CX, CY, dayAt, dateOf, curve, lapse, wmo, wmo2, NR, rIdx, cell, colAt, tropR, lerpA, flAt, flyAt, lenKm, run, gcAt, unit, SN, setStorms, storm };
})();
if (typeof module !== 'undefined') module.exports = TP;
