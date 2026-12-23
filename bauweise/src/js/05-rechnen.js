// Rechnungen: Endmontage, Niet, Zugstäbe, Blechprofile, Laminat, Sandwich, Flügelbiegung, Autoklav, Stösse. Ohne Bild, auch mit node prüfbar (pruefen.js).
// Werkstoffwerte sind gerundete Lehrwerte, keine Daten eines Herstellers.
const R = (() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const DEG = Math.PI / 180;

  /* Endmontage: Stationen nach Airbus (erster A321XLR in Hamburg, 2021) */
  const FAL = [
    { n: 'Sections arrive', s: 'By road, ship and Beluga', riv: 0 },
    { n: 'Two halves', s: 'Front from Saint-Nazaire, rear from Hamburg', riv: 0 },
    { n: 'Fuselage joined', s: 'More than 3,000 rivets', riv: 3000 },
    { n: 'Wings and landing gear', s: 'About 2,400 rivets', riv: 2400 },
    { n: 'Tail, flaps, doors', s: 'Then pressure and system tests', riv: 0 },
    { n: 'Engines and paint', s: 'Last of all', riv: 0 },
  ];

  /* Niet: alles in Schaftdurchmessern D (FAA-Regeln). Der Kopf entsteht aus dem Überstand, das Volumen bleibt */
  const RV = { over: 1.5, headW: 1.5, headH: 0.5, pitch: [3, 4, 6], edge: 2, edgeC: 2.5, D: t => 3 * t };
  // q: 0 frisch eingesetzt, 1 fertig. Gibt Durchmesser und Höhe des entstehenden Kopfs; Bauch: Tonnenform
  function tail(q) { const h = lerp(RV.over, RV.headH, q), d = Math.sqrt(lerp(1, RV.headW * RV.headW, q * q) * 1), v = Math.min(1.5, h * d * d); return { h, d, v }; }
  const fill = q => lerp(0.965, 1, smooth(q, 0, 0.45));                       // der Schaft füllt zuerst die Bohrung

  /* Werkstoffe: Dichte (g/cm³), E-Modul (GPa), Festigkeit in Zug (MPa; Metalle Streckgrenze) */
  const MAT = {
    steel: { n: 'Steel', s: 'high-strength', rho: 7.85, E: 200, f: 1500, c: '#5f6b78', use: 'landing gear, bolts' },
    ti: { n: 'Titanium', s: 'Ti-6Al-4V', rho: 4.43, E: 114, f: 880, c: '#9a8f86', use: 'pylons, bolts in carbon' },
    al: { n: 'Aluminium', s: '7075-T6', rho: 2.81, E: 71, f: 500, c: '#c5ccd4', use: 'frames, stringers, upper wing' },
    cf: { n: 'Carbon fibre', s: 'all fibres along', rho: 1.58, E: 135, f: 1500, c: '#23272d', use: 'spar caps, stringers' },
    cq: { n: 'Carbon fibre', s: 'four directions', rho: 1.58, E: 52, f: 500, c: '#3a424c', use: 'skins' },
  };
  // Stab von 1 m: F in N. how: 'size' gleich dick (4 cm²), 'strength' für F gerade gross genug, 'stiff' für 1 mm Dehnung bei F
  const FB = 1e5;
  function bar(k, how) { const m = MAT[k], A = how === 'size' ? 4e-4 : how === 'strength' ? FB / (m.f * 1e6) : FB / (m.E * 1e9) * 1000; return { A, kg: A * m.rho * 1000, mm: FB / (A * m.E * 1e9) * 1000, cap: A * m.f * 1e6 }; }

  /* Blechprofile: gleicher Blechstreifen, 120 × 2 mm, verschieden gefaltet. Punkte in mm (Mittellinie) */
  const PROF = {
    flat: { n: 'Flat strip', p: [[[-60, 0], [60, 0]]] },
    L: { n: 'Angle', p: [[[-30, -30], [-30, 30]], [[-30, -30], [30, -30]]] },
    Z: { n: 'Z section', p: [[[-30, 30], [0, 30]], [[0, 30], [0, -30]], [[0, -30], [30, -30]]] },
    hat: { n: 'Hat section', p: [[[-34, -19], [-14, -19]], [[-14, -19], [-10, 10.5]], [[-10, 10.5], [10, 10.5]], [[10, 10.5], [14, -19]], [[14, -19], [34, -19]]] },
    I: { n: 'I section', p: [[[-15, 30], [15, 30]], [[0, 30], [0, -30]], [[-15, -30], [15, -30]]] },
  };
  const TB = 2, LB = 600, FBM = 100;                                         // Blechdicke, Stützweite (mm), Last (N) in der Mitte
  function sec(k) {
    let A = 0, S = 0; const seg = PROF[k].p.map(([a, b]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), y = (a[1] + b[1]) / 2, dy = Math.abs(b[1] - a[1]), dx = Math.abs(b[0] - a[0]); A += L * TB; S += L * TB * y; return { L, y, I: L * TB * dy * dy / 12 + L * TB * TB * TB * dx * dx / (L * L) / 12 }; });
    const c = S / A, I = seg.reduce((s, q) => s + q.I + q.L * TB * (q.y - c) ** 2, 0); return { A, c, I, w: FBM * LB ** 3 / (48 * 71000 * I) };
  }

  /* Laminat: klassische Laminattheorie, nur die Scheibe. Einzellage Kohlefaser und Epoxid */
  const LAM = { E1: 135, E2: 9.5, G: 5, v: 0.3, t: 0.125, rho: 1.58 };
  const LAY = { ud: { n: 'All 0°', a: [0, 0, 0, 0, 0, 0, 0, 0] }, cross: { n: '0° and 90°', a: [0, 90, 0, 90, 90, 0, 90, 0] }, quasi: { n: 'Four directions', a: [0, 45, -45, 90, 90, -45, 45, 0] }, wing: { n: 'Wing skin', a: [45, 0, -45, 0, 90, 0, -45, 0, 45] } };
  function stiff(key) {
    const a = LAY[key].a, d = 1 - LAM.v * LAM.v * LAM.E2 / LAM.E1, Q11 = LAM.E1 / d, Q22 = LAM.E2 / d, Q12 = LAM.v * LAM.E2 / d, Q66 = LAM.G, A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (const g of a) { const c = Math.cos(g * DEG), s = Math.sin(g * DEG), c2 = c * c, s2 = s * s, n = a.length;
      A[0][0] += (Q11 * c2 * c2 + 2 * (Q12 + 2 * Q66) * s2 * c2 + Q22 * s2 * s2) / n; A[1][1] += (Q11 * s2 * s2 + 2 * (Q12 + 2 * Q66) * s2 * c2 + Q22 * c2 * c2) / n; A[0][1] += ((Q11 + Q22 - 4 * Q66) * s2 * c2 + Q12 * (s2 * s2 + c2 * c2)) / n; A[2][2] += ((Q11 + Q22 - 2 * Q12 - 2 * Q66) * s2 * c2 + Q66 * (s2 * s2 + c2 * c2)) / n; A[0][2] += ((Q11 - Q12 - 2 * Q66) * s * c2 * c + (Q12 - Q22 + 2 * Q66) * s2 * s * c) / n; A[1][2] += ((Q11 - Q12 - 2 * Q66) * s2 * s * c + (Q12 - Q22 + 2 * Q66) * s * c2 * c) / n; }
    A[1][0] = A[0][1]; A[2][0] = A[0][2]; A[2][1] = A[1][2]; return inv3(A);
  }
  function inv3(m) { const [[a, b, c], [d, e, f], [g, h, i]] = m, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, D = a * A + b * B + c * C; return [[A, c * h - b * i, b * f - c * e], [B, a * i - c * g, c * d - a * f], [C, b * g - a * h, a * e - b * d]].map(r => r.map(v => v / D)); }
  const SC = {}; const comp = k => SC[k] || (SC[k] = stiff(k));
  // Steifigkeit (GPa) in Richtung th (Grad) zur 0°-Faser
  function Eat(k, th) { const S = comp(k), c = Math.cos(th * DEG), s = Math.sin(th * DEG); return 1 / (S[0][0] * c ** 4 + S[1][1] * s ** 4 + (2 * S[0][1] + S[2][2]) * s * s * c * c + 2 * S[0][2] * c ** 3 * s + 2 * S[1][2] * s ** 3 * c); }

  /* Sandwich: gleiche Deckhaut, Kern dazwischen. H = Gesamtdicke geteilt durch die Dicke der massiven Platte */
  const sand = H => { const c = H - 1; return { k: H ** 3 - c ** 3, s: (H ** 3 - c ** 3) / H, m: 1 + c * 0.03 }; };

  /* Flügelbiegung (kNm) ab der Wurzel, elliptischer Auftrieb. Mit Strebe trägt sie den inneren Teil mit */
  const WG = { c172: { b2: 5.5, r: 0.55, st: 2.55, m: 1157 }, a321: { b2: 17.9, r: 1.98, m: 97000 } };
  function wingM(type, strut) {
    const w = WG[type], N = 60, S = Array.from({ length: N }, (_, i) => w.r + i / (N - 1) * (w.b2 - w.r)), ds = S[1] - S[0], q = S.map(s => Math.sqrt(Math.max(0, 1 - (s / w.b2) ** 2))), sum = q.reduce((a, b) => a + b, 0) * ds, L = w.m * 9.81 / 2000 * 0.9;
    const M = S.map((s, i) => { let v = 0; for (let j = i; j < N; j++) v += q[j] / sum * L * (S[j] - s) * ds; return v; }); let V = 0;
    if (strut && w.st) { V = M[0] / (w.st - w.r); S.forEach((s, i) => { if (s < w.st) M[i] -= V * (w.st - s); }); }
    return { S, M, V, max: Math.max(...M.map(Math.abs)) };
  }

  /* Autoklav: Minuten → Temperatur (°C), Druck (bar), Aushärtung 0…1 */
  const CU = { end: 420, T: [[0, 20], [90, 125], [130, 125], [175, 180], [295, 180], [400, 60], [420, 40]], p: [[0, 0], [25, 7], [390, 7], [410, 0], [420, 0]] };
  const at = (A, x) => { if (x <= A[0][0]) return A[0][1]; for (let i = 1; i < A.length; i++) if (x <= A[i][0]) return lerp(A[i - 1][1], A[i][1], (x - A[i - 1][0]) / (A[i][0] - A[i - 1][0])); return A[A.length - 1][1]; };
  const cureC = (() => { const o = [0]; let c = 0; for (let t = 1; t <= CU.end; t++) { const T = at(CU.T, t); c += (1 - c) * 0.05 * Math.exp((T - 180) / 16); o.push(c); } return o; })();
  const cure = t => ({ T: at(CU.T, t), p: at(CU.p, t), c: at(cureC.map((v, i) => [i, v]).slice(Math.max(0, Math.floor(t) - 1), Math.floor(t) + 3), t), air: 1 - smooth(t, 10, 150) });

  /* Stösse: Last je Niet und Schnittflächen */
  const JT = { lap: { n: 'Lap joint', cut: 1, bend: 1 }, butt: { n: 'Butt joint, two straps', cut: 2, bend: 0 }, bond: { n: 'Bonded joint', cut: 0, bend: 0.35 }, mill: { n: 'Milled from one piece', cut: 0, bend: 0 } };

  /* Schlag: Energie (J) → Delle (mm) und Schaden innen (mm Durchmesser) */
  const HIT = { al: J => ({ dent: 0.11 * J, in: 0, crack: J > 45 }), cf: J => ({ dent: J < 6 ? 0 : 0.0135 * (J - 6), in: J < 8 ? 0 : 9.2 * Math.sqrt(J - 8), crack: J > 55 }) };
  const BVID = 0.5;                                                          // mm: darunter sieht man bei der Kontrolle kaum etwas
  return { clamp, lerp, smooth, DEG, FAL, RV, tail, fill, MAT, bar, FB, PROF, TB, LB, FBM, sec, LAM, LAY, Eat, sand, WG, wingM, CU, cure, at, JT, HIT, BVID };
})();
if (typeof module !== 'undefined') module.exports = R;
