// Rechnungen ohne Bild, auch mit node prüfbar (pruefen.js): ein Flügel, der sich biegt und verdreht, in 40 Streifen.
// Luftkräfte nach der Streifentheorie (Ruder aus der Theorie dünner Profile), Flügel als Balken mit Biege- und Drehsteifigkeit.
// Gleichgewicht: Luftkraft verdreht den Flügel, die Verdrehung ändert die Luftkraft. Lineares Gleichungssystem, in einem Schritt gelöst.
// Vorzeichen: Verdrehung Nase hoch +, Querruder Hinterkante nach unten +, Vorderklappe Nase hoch +, Rollen dieser Flügel nach oben +.
// Steifigkeiten sind Lehrwerte: so gewählt, dass die Umkehrgeschwindigkeit zu den Angaben im Text passt. Keine Daten der Hersteller.
const R = (() => {
  const PI = Math.PI, RAD = PI / 180, KT = 0.514444, N = 40, G = 9.81;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), q = kt => 0.5 * 1.225 * (kt * KT) ** 2, ktOf = Q => Math.sqrt(Q / (0.5 * 1.225)) / KT;
  // Beiwerte je Radiant: Ruder mit Anteil E der Tiefe hinten; Klappe mit Anteil h der Tiefe vorn. m: Moment um 25 % der Tiefe
  const VL = 0.72, VM = 0.8;                                           // Zähigkeit: Ruder wirken schwächer als in der Theorie
  const flap = E => { const t = Math.acos(2 * E - 1), s = Math.sin(t); return { l: VL * (2 * (PI - t) + 2 * s), m: -VM * 0.5 * s * (1 - Math.cos(t)) }; };
  const nose = h => { const t = Math.acos(1 - 2 * h), s = Math.sin(t); return { l: 2 * (t - s), m: 0.5 * s * (1 - Math.cos(t)) }; };
  const SPOIL = { l: -0.62, m: 0.62 * 0.2 };                           // voller Spoiler: Auftrieb weg, im Mittel bei 45 % der Tiefe

  function solveSys(A, B) {                                            // Gauss mit Pivot, B: Liste rechter Seiten; dazu das Vorzeichen der Determinante
    const n = A.length, M = A.map((r, i) => r.concat(B.map(v => v[i]))); let sg = 1;
    for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; if (p !== i) { const t = M[i]; M[i] = M[p]; M[p] = t; sg = -sg; } if (M[i][i] < 0) sg = -sg;
      for (let k = i + 1; k < n; k++) { const f = M[k][i] / M[i][i]; if (f) for (let j = i; j < M[i].length; j++) M[k][j] -= f * M[i][j]; } }
    return { sg, X: B.map((_, m) => { const x = new Array(n); for (let i = n - 1; i >= 0; i--) { let s = M[i][n + m]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; } return x; }) };
  }

  // Flügel vorbereiten. o: { y0 Einspannung, b halbe Spannweite, c(y), ea Lage der Drehachse (Anteil der Tiefe), sw Pfeilung der Achse in Grad,
  //   gj(u), ei(u) Steifigkeiten, a Auftriebsanstieg je Radiant, sf: { name: { y: [von, bis], k: flap | nose | spoil, E } } }
  function make(o) {
    const L = Math.cos(o.sw * RAD), sn = Math.sin(o.sw * RAD), dy = (o.b - o.y0) / N, y = [], c = [], t = [], F = { g: [0], e0: [0], e1: [0] };
    for (let i = 0; i < N; i++) { y.push(o.y0 + (i + 0.5) * dy); c.push(o.c(y[i])); t.push((i + 0.5) * dy / L); }
    // Nachgiebigkeit von der Einspannung bis t: Integrale von 1/GJ, 1/EI und t/EI an den Streifenmitten
    const g = [], e0 = [], e1 = []; let sg = 0, s0 = 0, s1 = 0; const dt = dy / L; void F;
    for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, G1 = 1 / o.gj(u), E1 = 1 / o.ei(u); g.push(sg + G1 * dt / 2); e0.push(s0 + E1 * dt / 2); e1.push(s1 + E1 * t[i] * dt / 2); sg += G1 * dt; s0 += E1 * dt; s1 += E1 * t[i] * dt; }
    const frac = r => y.map(v => clamp((Math.min(v + dy / 2, r[1]) - Math.max(v - dy / 2, r[0])) / dy, 0, 1)), sf = {};
    for (const k in o.sf) { const s = o.sf[k], K = s.k === 'spoil' ? SPOIL : s.k === 'nose' ? nose(s.E) : flap(s.E); sf[k] = { w: frac(s.y), l: K.l, m: K.m }; }
    const CT = [], CW = [], Wm = [];                                    // Verdrehung (in Flugrichtung) je Moment und je Kraft, Biegung dazu
    for (let i = 0; i < N; i++) { CT.push([]); CW.push([]); for (let j = 0; j < N; j++) { const m = Math.min(i, j); CT[i].push(g[m] * L * L + e0[m] * sn * sn); CW[i].push(-sn * (t[j] * e0[m] - e1[m])); } }
    void Wm; return { o, y, c, dy, t, dt, L, sn, CT, CW, sf, g, e0, e1, a: o.a };
  }
  // Lösung bei Staudruck Q. inp: { ail: rad, … , al: Anstellwinkel an der Wurzel (rad), rate: p/V in rad/m } → Verdrehung und Auftrieb je Streifen (N)
  function matrix(W, Q, k) { const A = []; for (let i = 0; i < N; i++) { const r = []; for (let j = 0; j < N; j++) { const f = Q * W.c[j] * W.dy * W.a; r.push((i === j ? 1 : 0) - k * f * (W.CT[i][j] * (W.o.ea - 0.25) * W.c[j] + W.CW[i][j])); } A.push(r); } return A; }
  function loads(W, Q, inp) {                                          // Streifenkraft und Moment um c/4 ohne Verdrehung
    const Lr = new Array(N).fill(0), Mr = new Array(N).fill(0), al = inp.al || 0, w = inp.rate || 0, dir = {};
    for (let j = 0; j < N; j++) { const S = Q * W.c[j] * W.dy; Lr[j] = S * W.a * (al - w * W.y[j]); }
    for (const k in W.sf) { const d = inp[k] || 0, s = W.sf[k]; dir[k] = new Array(N).fill(0); if (!d) continue; for (let j = 0; j < N; j++) { const S = Q * W.c[j] * W.dy * s.w[j] * d; dir[k][j] = S * s.l; Lr[j] += S * s.l; Mr[j] += S * s.m * W.c[j]; } }
    return { Lr, Mr, dir };
  }
  const rhs = (W, l) => W.y.map((_, i) => { let s = 0; for (let j = 0; j < N; j++) s += W.CT[i][j] * (l.Mr[j] + l.Lr[j] * (W.o.ea - 0.25) * W.c[j]) + W.CW[i][j] * l.Lr[j]; return s; });
  const mom = (W, L) => L.reduce((s, v, j) => s + v * W.y[j], 0), sum = L => L.reduce((s, v) => s + v, 0);
  function pack(W, Q, l, th) {
    const tw = th.map((v, j) => Q * W.c[j] * W.dy * W.a * v), L = l.Lr.map((v, j) => v + tw[j]);
    // Biegelinie: Steigung und Durchbiegung längs der Achse
    const w = [], ps = []; let s = 0, d = 0; for (let i = 0; i < N; i++) { let p = 0; for (let j = 0; j < N; j++) { const m = Math.min(i, j), Mj = l.Mr[j] + L[j] * (W.o.ea - 0.25) * W.c[j]; p += L[j] * (W.t[j] * W.e0[m] - W.e1[m]) - Mj * W.sn * W.e0[m]; } d += (s + p) / 2 * W.dt * (i ? 1 : 0.5); s = p; ps.push(p); w.push(d); }
    return { th, w, L, tw, dir: l.dir, rig: l.Lr, M: mom(W, L), Mr: mom(W, l.Lr), Mt: mom(W, tw), lift: sum(L) };
  }
  function clamped(W, kt, inp) { const Q = q(kt), l = loads(W, Q, inp), r = solveSys(matrix(W, Q, 1), [rhs(W, l)]); return Object.assign(pack(W, Q, l, r.X[0]), { sg: r.sg }); }
  // freies Rollen: Drehgeschwindigkeit, bei der das Rollmoment null ist. Beide Flügel gegengleich, darum genügt einer
  function rolling(W, kt, inp) {
    const Q = q(kt), V = kt * KT, l0 = loads(W, Q, inp), l1 = loads(W, Q, { rate: 1 }), r = solveSys(matrix(W, Q, 1), [rhs(W, l0), rhs(W, l1)]), a = pack(W, Q, l0, r.X[0]), b = pack(W, Q, l1, r.X[1]);
    const w = -a.M / b.M, wr = -a.Mr / b.Mr; return { p: w * V / RAD, pr: wr * V / RAD, st: a, all: pack(W, Q, loads(W, Q, Object.assign({ rate: w }, inp)), r.X[0].map((v, i) => v + w * r.X[1][i])) };
  }
  // Rest der Rollwirkung eines Ruders: 1 starr, 0 Umkehr, darunter verkehrt
  function eff(W, kt, k) { if (kt < 1) return 1; const r = clamped(W, kt, { [k || 'ail']: 0.1 }); return r.M / r.Mr; }
  function vRev(W, k, max) { max = max || 1500; let a = 10; for (let v = 20; v <= max; v += 10) { if (eff(W, v, k) < 0) { let b = v; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (eff(W, m, k) < 0) b = m; else a = m; } return (a + b) / 2; } a = v; } return Infinity; }
  // Divergenz: kleinster Staudruck, bei dem das System keine Lösung mehr hat
  function vDiv(W, max) { max = max || 1500; const f = v => solveSys(matrix(W, q(v), 1), []).sg; let a = 1; for (let v = 10; v <= max; v += 10) { if (f(v) < 0) { let b = v; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (f(m) < 0) b = m; else a = m; } return (a + b) / 2; } a = v; } return Infinity; }

  /* ---------- Prüfflügel im Windkanal: halber Flügel, 1 m tief, 4 m lang, an der Wand eingespannt ---------- */
  const T0 = { b: 4, y0: 0, c: 1, gj: 42271, ei: 9e4 }, POS = { in: [0.25, 1.45], mid: [1.4, 2.6], out: [2.65, 3.85] }, tc = {};
  function test(s) {                                                   // s: { k Drehsteifigkeit (1 = normal), kb Biegesteifigkeit, pos, E, sw, ea }
    const key = [s.k, s.pos, s.E, s.sw, s.ea].join(); if (tc[key]) return tc[key]; const L = Math.cos(s.sw * RAD);
    return (tc[key] = make({ y0: 0, b: T0.b, c: () => T0.c, ea: s.ea, sw: s.sw, a: 4.6 * L, gj: u => T0.gj * s.k * L ** 3 * (1 - 0.72 * u) ** 2, ei: u => T0.ei * L ** 3 * (1 - 0.72 * u) ** 2, sf: { ail: { y: POS[s.pos], k: 'flap', E: s.E } } }));
  }
  const cache = {}, memo = (k, f) => k in cache ? cache[k] : (cache[k] = f()), tKey = s => [s.k, s.pos, s.E, s.sw, s.ea].join();
  const testVd = s => memo('d' + tKey(s), () => vDiv(test(s), 600)), first = (r, d) => r < d - 2 ? r : Infinity,   // divergiert der Flügel vorher, gibt es keine Umkehr
    testVr = s => memo('r' + tKey(s), () => first(vRev(test(s), 'ail', 600), testVd(s)));
  const testMass = s => 38 + 34 * (s.k - 0.5) + 14 * Math.abs(Math.sin(s.sw * RAD));        // kg, Lehrwert: mehr Steifigkeit wiegt mehr
  /* Abriss am ausgeschlagenen Querruder: bei grossem Anstellwinkel ist der Flügel schon nahe an der Grenze */
  function stall(s) {                                                  // s: { al, ail in Grad, … } → Auftrieb je Streifen mit Grenze, Änderung durch das Querruder
    const W = test(s), Q = q(s.kt), f = W.sf.ail, L = [], sep = [], cl0 = s.al * RAD * W.a; let dM = 0; for (let j = 0; j < N; j++) { const tip = 1 - 0.35 * ((W.y[j] / T0.b) ** 6), d = s.ail * RAD * f.w[j], cl = cl0 * tip + f.l * d, lim = 1.42 + 0.2 * f.w[j] * clamp(s.ail / 20, -0.4, 1), x = clamp((cl - lim) / 0.12, 0, 1), v = cl * (1 - x) + (lim * 0.66) * x; sep.push(x); L.push(Q * W.c[j] * W.dy * v); dM += Q * W.c[j] * W.dy * (v - cl0 * tip) * W.y[j]; } return { L, sep, dM, max: Math.max(...sep) };
  }

  /* ---------- Echte Flugzeuge ---------- */
  const lin = (T, y) => { if (y <= T[0][0]) return T[0].slice(1); for (let i = 1; i < T.length; i++) if (y <= T[i][0]) { const a = T[i - 1], b = T[i], u = (y - a[0]) / (b[0] - a[0]); return a.slice(1).map((v, k) => v + (b[k + 1] - v) * u); } return T[T.length - 1].slice(1); };
  const E77 = s => s <= 32.1 ? 25.29 + 0.6435 * s : lin([[32.1, 45.946], [33.3, 46.8], [34.5, 48.24], [35.2, 49.27], [35.875, 51.02]], s)[0], T77 = s => s <= 12.4 ? 41.25 + Math.max(0, s - 3.1) * 0.0677 : s <= 32.1 ? 41.88 + (s - 12.4) * 0.3506 : lin([[32.1, 48.787], [33.3, 49.33], [34.5, 50.08], [35.2, 50.72], [35.875, 51.4]], s)[0];
  const AC = {
    spit: { n: 'Supermarine Spitfire V', s: 'Spitfire V', y0: 0.55, b: 5.61, le: y => 2.67 - 0.91 * Math.sqrt(Math.max(0, 1 - (y / 5.62) ** 2)), c: y => Math.max(0.12, 2.53 * Math.sqrt(Math.max(0, 1 - (y / 5.62) ** 2))), ea: 0.33, sw: 0, a: 4.5, gj0: 1.462e6, ei0: 6e6, kg: 2950, max: 620,
      sf: { ail: { y: [2.85, 4.95], k: 'flap', E: 0.21 } } },
    b779: { n: 'Boeing 777-9', s: '777-9', y0: 3.1, b: 35.875, le: E77, c: s => T77(s) - E77(s), ea: 0.38, sw: 28, a: 5.0, gj0: 1.5e9, ei0: 4.4e9, kg: 250000, max: 420,
      sf: { ail: { y: [25.72, 31.95], k: 'flap', E: 0.24 }, inn: { y: [12.42, 14.98], k: 'flap', E: 0.27 }, sp: { y: [15.35, 25.5], k: 'spoil' } } },
    fa18: { n: 'McDonnell Douglas F/A-18C', s: 'F/A-18C', y0: 1.41, b: 5.64, le: z => 8.02 + z * 0.5029, c: z => 4.816 - z * 0.5477, ea: 0.42, sw: 14, a: 3.7, gj0: 3.65e6, ei0: 1.6e7, kg: 16000, max: 750,
      sf: { ail: { y: [4.17, 5.61], k: 'flap', E: 0.30 }, lef: { y: [4.17, 5.62], k: 'nose', E: 0.21 } } },
  };
  function wing(id, k) { return memo('w' + id + k, () => { const a = AC[id], c0 = a.c(a.y0); return make({ y0: a.y0, b: a.b, c: a.c, ea: a.ea, sw: a.sw, a: a.a, sf: a.sf, gj: u => a.gj0 * k * Math.max(0.004, (a.c(a.y0 + (a.b - a.y0) * u) / c0) ** 3), ei: u => a.ei0 * Math.max(0.004, (a.c(a.y0 + (a.b - a.y0) * u) / c0) ** 3) }); }); }
  const acVd = (id, k) => memo('D' + id + k, () => vDiv(wing(id, k), 1600)), acVr = (id, k, s) => memo('v' + id + k + (s || 'ail'), () => first(vRev(wing(id, k), s || 'ail', 1600), acVd(id, k)));
  /* Lastfall: Auftrieb trägt n-mal das Gewicht; Verdrehung ändert die Verteilung, der Anstellwinkel gleicht die Summe aus */
  function level(id, k, kt, n) {
    const W = wing(id, k), a = AC[id], want = n * a.kg * G / 2 * 0.88, r1 = clamped(W, kt, { al: 1 }), al = want / r1.lift, r = clamped(W, kt, { al }), alR = want / r1.rig.reduce((s, v) => s + v, 0);
    return { r, al: al / RAD, alR: alR / RAD, rig: r1.rig.map(v => v * alR), tip: r.w[N - 1], tw: r.th[N - 1] / RAD, xb: mom(W, r.L) / want, xr: mom(W, r1.rig) * alR / want };
  }
  /* Rollen mit allen Rudern. s: { ac, kt, k, a: Steuerung −1 … 1 (rechts +), out, inn, sp, lef } → Grad je Sekunde, nach rechts + */
  const DEF = { spit: 5, b779: 20, fa18: 12 }, INN = 18, LEF = 6;      // Ausschläge in Grad bei vollem Steuerbefehl
  const LOCK = 270;                                                    // 777-9: darüber sind die äusseren Querruder gesperrt (Lehrwert)
  const locked = s => s.ac === 'b779' && (s.lock === 'auto' ? s.kt > LOCK : s.lock === 'on');
  function roll(s) {                                                   // gerechnet am linken Flügel: Rollen nach rechts hebt ihn
    const W = wing(s.ac, s.k), inp = {}; if (s.out !== false && !locked(s)) inp.ail = DEF[s.ac] * RAD * s.a; if (s.ac === 'b779') { if (s.inn) inp.inn = INN * RAD * s.a; if (s.sp) inp.sp = -0.5 * s.a; } if (s.ac === 'fa18' && s.lef) inp.lef = s.lef * LEF * RAD * s.a;
    return Object.assign(rolling(W, s.kt, inp), { inp, locked: locked(s) });
  }
  // Höhe: Umkehr bei fester angezeigter Geschwindigkeit, wahre Geschwindigkeit steigt mit der Höhe
  const sigma = ft => { const h = ft * 0.3048; return h <= 11000 ? (1 - 2.25577e-5 * h) ** 4.25588 : 0.29707 * Math.exp(-(h - 11000) / 6341.6); }, tas = (kt, ft) => kt / Math.sqrt(sigma(ft));
  return { RAD, KT, N, G, q, ktOf, flap, nose, SPOIL, make, clamped, rolling, eff, vRev, vDiv, T0, POS, test, testVr, testVd, testMass, stall, AC, wing, acVr, acVd, level, roll, locked, LOCK, DEF, INN, LEF, sigma, tas, mom };
})();
if (typeof module !== 'undefined') module.exports = R;
