// Rechenkern ohne Bild (auch mit node prüfbar, siehe pruefen.js): ein Hubschrauber in sechs Freiheitsgraden vom Schwebeflug bis 100 kt,
// dazu Flugregler (Dämpfung, Lagehaltung, Zusatzfunktionen), Aktuatoren mit begrenztem Weg, Böen, Pilot und Ausfälle.
// Grundlage sind gemessene Zahlen, keine Lehrwerte: die Stabilitätsbeiwerte aus NASA CR-3144 (Heffley u. a., 1979), Tabellen III-3 und V-3.
//   H145: Werte der BO 105 C (2096 kg), seines Vorgängers mit gleichem gelenklosem Rotor aus demselben Haus.
//   R44:  Werte der Bell UH-1H ohne Stabilisierungsstange (halbstarrer Zweiblattrotor wie beim R44), nach Froude auf den Rotor des R44 verkleinert.
// Zwischen den Geschwindigkeiten wird interpoliert; Trimmlage und Trimmsteuerung entstehen durch Aufsummieren der Beiwerte.
// Achsen: x vorn, y rechts, z unten; th > 0 Nase hoch, ph > 0 rechts geneigt, ps > 0 nach rechts gedreht.
// Steuer in % des ganzen Wegs: dc Blatthebel hoch, db Cyclic vorn, da Cyclic rechts, dp Pedal rechts.
const G = 9.81, KTM = 0.514444, FTM = 0.3048, D2 = Math.PI / 180;
const clampR = (v, a, b) => Math.max(a, Math.min(b, v)), lerpR = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clampR((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/* Zeilen X Z M Y L N, Spalten u w q v p r | dc db da dp (SI, Steuer je cm am Griff) */
const BO = {
  0: [[-0.0166, 0.0124, 0.4909, 0.0004, -0.2213, -0.0363, 0.0536, 0.0947, -0.0005, -0.0144], [0.0100, -0.3317, 0.1006, -0.0010, 0.0449, 0.5581, -1.1857, 0.0051, -0.0019, -0.0016], [0.0663, -0.0087, -3.3972, -0.0130, -0.8400, 0.0439, -0.0317, -0.3830, 0.0629, 0.0227], [-0.0012, -0.0054, -0.1473, -0.0320, -0.5320, 0.0625, -0.0059, 0.0046, 0.0962, -0.1966], [-0.0365, -0.0396, 2.3000, -0.2075, -9.2439, -0.2240, -0.0502, 0.1807, 1.0412, -0.3987], [-0.0025, 0.0061, -0.1215, 0.0325, -0.0759, -0.3270, 0.2225, -0.0018, 0.0134, 0.5485]],
  20: [[-0.0154, 0.0193, 0.5601, -0.0004, -0.1695, -0.0301, 0.0289, 0.0938, -0.0052, -0.0131], [-0.1978, -0.4699, 0.0196, 0.0021, -0.1383, 0.4159, -1.1252, 0.0626, 0.0111, 0.0001], [0.0671, 0.0056, -3.4423, -0.0113, -0.8750, 0.0500, 0.0324, -0.3824, 0.0645, 0.0267], [0.0093, -0.0026, -0.1733, -0.0725, -0.5497, 0.0276, -0.0084, 0.0080, 0.0962, -0.1808], [-0.0171, -0.0090, 2.3300, -0.2236, -9.1973, -0.2979, -0.0659, 0.1908, 1.0183, -0.3684], [-0.0391, -0.0047, 0.1101, 0.0544, -0.2249, -0.2290, 0.1861, -0.0022, 0.0108, 0.5046]],
  40: [[-0.0245, 0.0253, 0.6431, 0.0013, -0.1330, -0.0260, 0.0198, 0.0884, -0.0091, -0.0122], [-0.1277, -0.6648, -0.0234, 0.0023, -0.1362, 0.3343, -1.2198, 0.1334, 0.0181, 0.0032], [0.0731, 0.0327, -3.4724, -0.0077, -0.9120, 0.0647, 0.1010, -0.3826, 0.0701, 0.0236], [0.0044, -0.0001, -0.0563, -0.0779, -0.7423, 0.0728, -0.0119, 0.0118, 0.0919, -0.1891], [-0.0358, -0.0175, 2.3650, -0.2232, -9.4976, -0.2071, -0.0834, 0.1900, 1.0299, -0.3859], [-0.0190, -0.0264, -0.0142, 0.0765, 0.0934, -0.3490, 0.1359, 0.0035, 0.0161, 0.5278]],
  60: [[-0.0338, 0.0311, 0.6384, 0.0014, -0.1137, -0.0195, 0.0190, 0.0844, -0.0105, -0.0124], [-0.0564, -0.7886, 0.0565, 0.0039, -0.2896, 0.4867, -1.3723, 0.2157, 0.0333, 0.0061], [0.0586, 0.0423, -3.6151, -0.0061, -0.9460, 0.0252, 0.2033, -0.3922, 0.0683, 0.0254], [0.0059, -0.0051, -0.1146, -0.0910, -0.7155, 0.1808, -0.0179, 0.0116, 0.0926, -0.2082], [-0.0327, -0.0338, 2.3950, -0.2259, -9.3541, -0.0251, -0.1205, 0.1915, 1.0296, -0.4258], [-0.0181, -0.0304, 0.2080, 0.0825, -0.0220, -0.6627, 0.1203, 0.0148, 0.0116, 0.5810]],
  80: [[-0.0423, 0.0292, 0.6129, 0.0012, -0.1215, -0.0244, 0.0062, 0.0835, -0.0096, -0.0124], [-0.0158, -0.8734, 0.0051, 0.0091, -0.5216, 0.4669, -1.5257, 0.3076, 0.0498, 0.0062], [0.0503, 0.0559, -3.6267, -0.0060, -0.9620, 0.0246, 0.3010, -0.4088, 0.0639, 0.0273], [0.0060, -0.0078, -0.1784, -0.1083, -0.6730, 0.1320, -0.0227, 0.0114, 0.0929, -0.2258], [-0.0334, -0.0471, 2.4250, -0.2409, -9.1807, -0.1203, -0.1571, 0.1901, 1.0308, -0.4621], [-0.0108, -0.0235, 0.4221, 0.0911, -0.0607, -0.5253, 0.1162, 0.0205, 0.0117, 0.6303]],
  100: [[-0.0524, 0.0269, 0.5652, 0.0013, -0.1618, -0.0305, -0.0130, 0.0883, -0.0066, -0.0111], [0.0026, -0.9441, -0.0451, 0.0097, -0.6807, 0.5150, -1.6683, 0.4034, 0.0685, 0.0092], [0.0601, 0.0821, -3.6032, -0.0055, -1.0170, 0.0396, 0.3979, -0.4312, 0.0574, 0.0341], [0.0101, -0.0083, -0.1336, -0.1265, -0.6283, 0.1797, -0.0275, 0.0107, 0.0994, -0.2355], [-0.0269, -0.0601, 2.4600, -0.2640, -9.0127, -0.0095, -0.1938, 0.1879, 1.0451, -0.4828], [-0.0177, -0.0107, 0.2566, 0.0932, -0.0359, -0.6641, 0.1442, 0.0180, 0.0052, 0.6579]],
};
// UH-1H: im Bericht zählt das Pedal nach links positiv, hier umgedreht (letzte Spalte, siehe TAB)
const UH = {
  0: [[-0.0034, 0.0250, 0.1767, -0.0077, -0.4225, -0.0777, 0.0817, 0.1249, -0.0009, -0.0007], [-0.0991, -0.3850, 0.0888, -0.0982, -0.1209, 0.6745, -1.1729, 0.0386, 0.0036, 0.0084], [0.0062, -0.0124, -0.1900, 0.0044, 0.2342, 0.0385, -0.0013, -0.0666, 0.0004, 0.0062], [0.0150, -0.0040, -0.4071, -0.0451, -0.2670, 0.2678, -0.0348, 0.0017, 0.1061, 0.1959], [0.0253, -0.0162, -0.8779, -0.0417, -0.5720, 0.1391, -0.0443, 0.0033, 0.2217, 0.1666], [-0.0054, -0.0206, -0.0597, 0.0687, -0.3176, -0.7094, 0.1718, -0.0004, 0.0326, -0.4712]],
  20: [[-0.0046, 0.0380, 0.3259, -0.0045, -0.4020, -0.0730, 0.0676, 0.1221, -0.0001, -0.0016], [-0.1978, -0.5667, 0.3570, -0.0378, -0.2149, 0.5683, -1.1151, 0.1055, 0.0039, 0.0035], [0.0039, -0.0029, -0.2947, 0.0070, 0.2266, 0.0148, 0.0062, -0.0682, -0.0000, -0.0035], [0.0133, -0.0014, -0.4076, -0.0654, -0.4093, 0.2674, -0.0170, 0.0049, 0.1067, 0.1692], [0.0127, -0.0100, -0.8152, -0.0397, -0.8210, 0.1442, -0.0129, 0.0106, 0.2227, 0.1430], [-0.0285, -0.0232, 0.1064, 0.0709, -0.2786, -0.7396, 0.1390, 0.0059, 0.0326, -0.4070]],
  40: [[-0.0144, 0.0545, 0.4243, -0.0003, -0.3800, -0.0812, 0.0841, 0.1113, -0.0015, -0.0033], [-0.0668, -0.7689, -0.0969, -0.0262, -0.3615, 0.5508, -1.2403, 0.2072, 0.0000, -0.0064], [0.0083, -0.0060, -0.4184, 0.0047, 0.2138, 0.0088, 0.0072, -0.0681, 0.0007, -0.0079], [0.0070, -0.0023, -0.3944, -0.0942, -0.5223, 0.3658, -0.0090, 0.0037, 0.1051, 0.1917], [0.0055, -0.0122, -0.7981, -0.0474, -1.0403, 0.2255, -0.0021, 0.0092, 0.2193, 0.1626], [-0.0194, -0.0381, 0.0279, 0.0902, -0.2508, -1.0228, 0.1027, 0.0120, 0.0307, -0.4614]],
  60: [[-0.0244, 0.0665, 0.4981, 0.0022, -0.3545, -0.0829, 0.0970, 0.1003, -0.0018, -0.0067], [0.0123, -0.8757, -0.4929, -0.0235, -0.5291, 0.5848, -1.3829, 0.3382, -0.0012, -0.0046], [0.0106, -0.0088, -0.5230, 0.0030, 0.2043, 0.0131, 0.0049, -0.0686, 0.0007, -0.0054], [0.0010, -0.0056, -0.3787, -0.1248, -0.5765, 0.4629, -0.0096, 0.0060, 0.1051, 0.2338], [-0.0027, -0.0200, -0.7735, -0.0524, -1.1266, 0.2915, -0.0064, 0.0158, 0.2194, 0.1992], [-0.0093, -0.0490, -0.0281, 0.1099, -0.1946, -1.2827, 0.0826, 0.0226, 0.0311, -0.5625]],
  80: [[-0.0340, 0.0788, 0.5267, 0.0041, -0.3332, -0.0917, 0.1141, 0.0849, -0.0025, -0.0096], [0.0571, -0.9464, -0.8209, -0.0242, -0.7223, 0.6116, -1.4946, 0.4712, -0.0051, -0.0130], [0.0131, -0.0142, -0.6126, 0.0017, 0.1967, 0.0192, -0.0001, -0.0683, 0.0008, -0.0036], [0.0020, -0.0115, -0.3763, -0.1534, -0.5926, 0.5423, -0.0179, 0.0090, 0.1054, 0.2692], [0.0012, -0.0324, -0.7824, -0.0556, -1.1435, 0.3434, -0.0248, 0.0227, 0.2200, 0.2295], [-0.0026, -0.0527, -0.1171, 0.1232, -0.1555, -1.4981, 0.0746, 0.0290, 0.0305, -0.6475]],
  100: [[-0.0451, 0.0925, 0.5403, 0.0063, -0.3005, -0.0963, 0.1368, 0.0668, -0.0022, -0.0171], [0.0888, -0.9963, -1.0513, -0.0285, -0.9070, 0.6602, -1.5753, 0.6089, -0.0034, -0.0064], [0.0166, -0.0218, -0.7012, 0.0010, 0.1838, 0.0173, -0.0088, -0.0680, 0.0006, -0.0005], [0.0038, -0.0195, -0.3702, -0.1815, -0.5688, 0.6159, -0.0305, 0.0170, 0.1082, 0.2980], [0.0059, -0.0483, -0.7883, -0.0585, -1.0889, 0.3945, -0.0495, 0.0392, 0.2257, 0.2545], [0.0031, -0.0485, -0.2407, 0.1325, -0.1554, -1.7052, 0.0828, 0.0322, 0.0317, -0.7158]],
};
const KN = [0, 20, 40, 60, 80, 100], UU = 0, WW = 1, QQ = 2, VV = 3, PP = 4, RR = 5;
// weg: ganzer Weg am Griff in cm (Blatthebel, Cyclic längs, quer, Pedal); lam: Massstab der Rotoren (R44 5.03 m, UH-1H 7.32 m)
const ART = {
  h145: { n: 'H145', tab: BO, lam: 1, weg: [22.86, 30.78, 21.97, 11.02], th0: 2.64, ph0: -2.97, ped: 1, R: 5.4, cg: 1.7, hub: 3.36, rotor: 'hingeless', vy: 65 },
  r44: { n: 'R44', tab: UH, lam: 5.03 / 7.32, weg: [27, 32.8, 32, 17.5], th0: 4.04, ph0: -1.07, ped: -1, R: 5.03, cg: 1.35, hub: 3.15, rotor: 'teetering', vy: 55 },
};
/* ---------- Lineare Algebra ---------- */
function loes(A, b) { const n = b.length, M = A.map((r, i) => r.concat(b[i])); for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; } } return M.map((r, i) => r[n] / r[i]); }
// Eigenwerte: charakteristisches Polynom (Faddeev-LeVerrier), Nullstellen nach Durand-Kerner
function eigen(A) {
  const n = A.length, c = [1]; let K = A.map((r, i) => r.map((_, j) => i === j ? 1 : 0));
  for (let k = 1; k <= n; k++) { const P = A.map(r => r.map((_, j) => { let s = 0; for (let m = 0; m < n; m++) s += r[m] * K[m][j]; return s; })); let t = 0; for (let i = 0; i < n; i++) t += P[i][i]; const q = -t / k; c.push(q); K = P.map((r, i) => r.map((v, j) => i === j ? v + q : v)); }
  const z = [...Array(n)].map((_, i) => [2 * Math.pow(0.9, i) * Math.cos(i * 2.1 + 0.4), 2 * Math.pow(0.9, i) * Math.sin(i * 2.1 + 0.4)]), mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  for (let it = 0; it < 600; it++) { let mx = 0; for (let i = 0; i < n; i++) { let p = [1, 0], q = [1, 0]; for (let k = 1; k <= n; k++) { p = mul(p, z[i]); p[0] += c[k]; } for (let j = 0; j < n; j++) if (j !== i) q = mul(q, [z[i][0] - z[j][0], z[i][1] - z[j][1]]); const d = q[0] * q[0] + q[1] * q[1] || 1e-30, x = (p[0] * q[0] + p[1] * q[1]) / d, y = (p[1] * q[0] - p[0] * q[1]) / d; z[i][0] -= x; z[i][1] -= y; mx = Math.max(mx, Math.abs(x) + Math.abs(y)); } if (mx < 1e-11) break; }
  return z;
}
/* ---------- Beiwerte und Trimm über der Geschwindigkeit ---------- */
// Froude: Zeiten und Geschwindigkeiten mit Wurzel lam, Beschleunigungen bleiben gleich; Drehbeschleunigungen mit 1 / lam
function skal(M, a) { const l = a.lam, w = Math.sqrt(l); return M.map((r, i) => r.map((v, j) => { const rot = i === 2 || i === 4 || i === 5, ge = j === UU || j === WW || j === VV; let x = v; if (j < 6) x *= rot ? (ge ? 1 / (l * w) : 1 / w) : (ge ? 1 / w : w); else { x *= a.weg[j - 6] / 100 * (rot ? 1 / l : 1); if (j === 9) x *= a.ped; } return x; })); }
for (const k in ART) {
  const a = ART[k]; a.M = KN.map(v => skal(a.tab[v], a)); a.kn = KN.map(v => v * KTM * Math.sqrt(a.lam)); a.vmax = a.kn[5];
  // Trimm: entlang des waagrechten Geradeausflugs bleiben alle sechs Summen null; aufsummiert in Schritten von 0.25 m/s
  const h = 0.25, N = Math.ceil(a.vmax * 1.25 / h), P = [[a.th0 * D2, a.ph0 * D2, 0, 0, 0, 0]]; a.dv = h;
  for (let i = 0; i < N; i++) { const V = (i + 0.5) * h, M = beiw(a, V), p = P[i], ct = Math.cos(p[0]), st = Math.sin(p[0]), cp = Math.cos(p[1]), sp = Math.sin(p[1]);
    // Unbekannte: dth, dph, ddc, ddb, dda, ddp je m/s; w = V sin th
    const g = [[-G * ct, 0], [-G * st * cp, -G * ct * sp], [0, 0], [-G * st * sp, G * ct * cp], [0, 0], [0, 0]], A = M.map((r, j) => [r[WW] * V * ct + g[j][0], g[j][1], r[6], r[7], r[8], r[9]]), b = M.map(r => -r[UU] - r[WW] * st), d = loes(A, b); P.push(p.map((v, j) => v + d[j] * h)); }
  a.trim = P;
}
function beiw(a, V) { const v = clampR(V, 0, a.vmax); let i = 0; while (i < 4 && v > a.kn[i + 1]) i++; const t = (v - a.kn[i]) / (a.kn[i + 1] - a.kn[i]), A = a.M[i], B = a.M[i + 1]; return A.map((r, j) => r.map((x, k) => x + (B[j][k] - x) * t)); }
function trimm(a, V) { const f = clampR(V / a.dv, 0, a.trim.length - 1.001), i = Math.floor(f), t = f - i; return a.trim[i].map((x, k) => x + (a.trim[i + 1][k] - x) * t); }   // th, ph, dc, db, da, dp

/* ---------- Flugregler ---------- */
// Verstärkungen: % Steuerweg je rad und je rad/s. lim: Weg der schnellen Aktuatoren je Kanal (% des ganzen Wegs), zwei Kanäle
const REG = {
  h145: { kth: 24, kq: 9, kph: 25, kp: 5, kps: 14, kr: 16, lim: [5, 5, 5], trimR: 5, n: 2 },
  r44: { kth: 72, kq: 58, kph: 40, kp: 20, kps: 0, kr: 0, lim: [8, 8, 0], trimR: 8, n: 1 },
};
const MODES = ['off', 'hand', 'sas', 'att', 'hov', 'cru'];
// Systemmatrix (u w q th v p ph r) samt Regler, für Eigenwerte. mode: off, sas, att
function sysA(heli, kt, mode, r) {
  const a = ART[heli], V = kt * KTM, M = beiw(a, V), T0 = trimm(a, V), ct = Math.cos(T0[0]), st = Math.sin(T0[0]), cp = Math.cos(T0[1]), sp = Math.sin(T0[1]), U = V * ct, W = V * st, A = [...Array(8)].map(() => Array(8).fill(0)), Z = [0, 1, 2, 4, 5, 7], S = [0, 1, 2, 4, 5, 7];
  M.forEach((R, i) => { S.forEach((s, j) => { A[Z[i]][s] = R[j]; }); }); A[0][2] -= W; A[0][3] -= G * ct; A[1][2] += U; A[1][3] -= G * st * cp; A[1][6] -= G * ct * sp; A[3][2] = cp; A[3][7] = -sp; A[4][5] += W; A[4][7] -= U; A[4][6] += G * ct * cp; A[4][3] -= G * st * sp; A[6][5] = 1; A[6][7] = Math.tan(T0[0]);
  if (mode === 'sas' || mode === 'att') { const K = r || REG[heli]; M.forEach((R, i) => { const z = A[Z[i]]; z[2] += R[7] * K.kq; z[5] -= R[8] * K.kp; z[7] -= R[9] * K.kr; if (mode === 'att') { z[3] += R[7] * K.kth; z[6] -= R[8] * K.kph; } }); }
  return A;
}
// Bewegungsformen: Dauer einer Schwingung, Zeit bis zur Verdopplung (tau < 0: Halbierung)
function formen(heli, kt, mode) { return eigen(sysA(heli, kt, mode)).filter(z => z[1] > -1e-6).map(z => ({ re: z[0], im: z[1] < 1e-4 ? 0 : z[1], T: z[1] < 1e-4 ? null : 2 * Math.PI / z[1], t2: Math.LN2 / z[0] })).sort((x, y) => y.re - x.re); }
const MK = {}; const schlimm = (heli, kt, mode) => { const k = heli + Math.round(kt * 2) + mode; return MK[k] || (MK[k] = formen(heli, Math.round(kt * 2) / 2, mode)[0]); };

/* ---------- Störungen ---------- */
// Luftbewegung zur Zeit t in Erdachsen [nach vorn, nach rechts, nach unten] (m/s). dir: Richtung, aus der es kommt (0 = von vorn, 90 = von rechts)
const T0G = 2;
function luft(o, t) {
  const A = o.amp * KTM, d = o.dir * D2, x = t - T0G; let f = 0, gx = 0, gy = 0, gz = 0;
  if (o.dist === 'gust') f = x > 0 && x < 3 ? 0.5 * (1 - Math.cos(2 * Math.PI * x / 3)) : 0; else if (o.dist === 'wind') f = sst(0, 4, x);
  gx = -Math.cos(d) * A * f; gy = -Math.sin(d) * A * f;
  const tu = o.dist === 'turb' ? A * sst(0, 2, t) : o.dist === 'wind' ? A * 0.12 * f : 0;
  if (tu) { const s = (w, p) => Math.sin(w * t + p); gx += tu * (0.42 * s(0.53, 1.1) + 0.34 * s(1.27, 4.0) + 0.22 * s(2.6, 0.4)); gy += tu * (0.42 * s(0.61, 2.7) + 0.32 * s(1.09, 0.3) + 0.24 * s(2.3, 5.1)); gz += tu * 0.35 * (0.6 * s(0.9, 2.2) + 0.4 * s(2.1, 1.3)); }
  return [gx, gy, gz];
}

/* ---------- Rechenschritt ---------- */
// s: Zustand; st: Griffe in % ab Trimmlage beim Start (dc, db, da, dp), se: schnelle Aktuatoren (db, da, dp), sa: Rotor und Servo verzögert
const NEW = () => ({ t: 0, x: 0, y: 0, h: 30, u: 0, v: 0, w: 0, p: 0, q: 0, r: 0, th: 0, ph: 0, ps: 0, st: [0, 0, 0, 0], pl: [0, 0, 0, 0], e1: [0, 0, 0], e2: [0, 0, 0], se: [0, 0, 0], d: [0, 0, 0, 0], lt: 0, lp: 0, lr: 0, thr: 0, phr: 0, psr: 0, ix: 0, iy: 0, ic: 0, iv: 0, ax: 0, by: 0, V: 0, air: [0, 0, 0] });
function step(s, e, o, dt) {
  const a = e.a, L = s.air = o.ruhig ? [0, 0, 0] : luft(o, s.t), c = Math.cos(s.ps), n = Math.sin(s.ps), ct = Math.cos(s.th), st = Math.sin(s.th), cp = Math.cos(s.ph), sp = Math.sin(s.ph);
  const lx = L[0] * c + L[1] * n, ly = -L[0] * n + L[1] * c, u = s.u - lx * ct + L[2] * st, v = s.v - ly * cp - L[2] * sp, w = s.w - lx * st - L[2] * ct * cp, V = Math.max(0, u), T = trimm(a, V), M = beiw(a, V), du = Math.min(0, u) + Math.max(0, u - a.vmax * 1.24), dw = w - V * Math.sin(T[0]);
  for (let i = 0; i < 4; i++) s.d[i] += (clampR(s.st[i] + s.pl[i] + (i ? s.se[i - 1] : 0) + e.t0[i], -60, 60) - s.d[i]) * Math.min(1, dt / (i ? 0.09 : 0.2));
  const d = [0, 1, 2, 3].map(i => s.d[i] - T[2 + i]), F = M.map(r => r[UU] * du + r[WW] * dw + r[QQ] * s.q + r[VV] * v + r[PP] * s.p + r[RR] * s.r + r[6] * d[0] + r[7] * d[1] + r[8] * d[2] + r[9] * d[3]);
  s.ax = -F[0] / G; s.by = F[3] / G; s.V = V; s.cr = T[2];
  // Luftkraft der Trimmlage hebt das Gewicht der Trimmlage auf
  const X = F[0] + G * Math.sin(T[0]), Y = F[3] - G * Math.cos(T[0]) * Math.sin(T[1]), Z = F[1] - G * Math.cos(T[0]) * Math.cos(T[1]);
  s.nz = -Z / G; const U = s.u, W = s.w, Vq = s.v; s.u += (X - G * st - s.q * W + s.r * Vq) * dt; s.v += (Y + G * ct * sp - s.r * U + s.p * W) * dt; s.w += (Z + G * ct * cp + s.q * U - s.p * Vq) * dt;
  s.p += F[4] * dt; s.q += F[2] * dt; s.r += F[5] * dt; s.ph += (s.p + Math.tan(s.th) * (s.q * sp + s.r * cp)) * dt; s.th += (s.q * cp - s.r * sp) * dt; s.ps += (s.q * sp + s.r * cp) / ct * dt;
  const vx = s.u * ct + (s.v * sp + s.w * cp) * st, vy = s.v * cp - s.w * sp; s.gx = vx; s.gy = vy; s.vs = s.u * st - (s.v * sp + s.w * cp) * ct;
  s.x += (vx * c - vy * n) * dt; s.y += (vx * n + vy * c) * dt; s.h += s.vs * dt; s.t += dt;
}
const wi = x => { x = (x + Math.PI) % (2 * Math.PI); return (x < 0 ? x + 2 * Math.PI : x) - Math.PI; };
// Flugregler: schreibt se (schnell, begrenzt) und verschiebt st (Trimmmotor). m: { sas, att, hov, hdg, alt, ias, ax, lane, trim, fail }
function regler(s, e, m, dt) {
  const K = e.K, k = m.sas || m.att; s.lt += (s.th - s.lt) * dt / 4; s.lp += (s.ph - s.lp) * dt / 4; s.lr += (s.r - s.lr) * dt / 3;
  const cru = s.V > 40 * KTM; let c = [0, 0, 0];
  if (m.att) {
    if (m.hov) {                                                                       // Ort halten: Lage aus Ort und Geschwindigkeit über Grund
      const cx = Math.cos(s.ps), sx = Math.sin(s.ps), ex = m.px - s.x, ey = m.py - s.y, bx = ex * cx + ey * sx, by = -ex * sx + ey * cx, gx = clampR(bx * 0.15, -2, 2) - s.gx, gy = clampR(by * 0.15, -2, 2) - s.gy; s.ix = clampR(s.ix + gx * dt * 0.004, -0.16, 0.16); s.iy = clampR(s.iy + gy * dt * 0.004, -0.16, 0.16);
      const zt = s.thb - s.ix - clampR(gx * 0.08, -0.12, 0.12), zp = s.phb + s.iy + clampR(gy * 0.08, -0.12, 0.12); s.thr += clampR(zt - s.thr, -0.2 * dt, 0.2 * dt); s.phr += clampR(zp - s.phr, -0.25 * dt, 0.25 * dt);
    } else {
      if (m.hdg !== null && cru) { const z = clampR(wi(m.hdg - s.ps) * 1.1, -20 * D2, 20 * D2) + s.phb; s.phr += clampR(z - s.phr, -4 * D2 * dt, 4 * D2 * dt); }
      if (m.ias !== null) { const f = s.V - m.ias; s.iv = clampR(s.iv + f * dt * 0.002, -0.12, 0.12); const z = s.thb + clampR(f * 0.02 + s.iv + 0.03 * (s.gx - (s.gm === undefined ? s.gx : s.gm)), -0.16, 0.16); s.gm = s.gm === undefined ? s.gx : s.gm + (s.gx - s.gm) * dt / 2; s.thr += clampR(z - s.thr, -0.05 * dt, 0.05 * dt); }
      if (m.alt !== null && m.ax === 3) { const f = m.alt - s.h; s.iv = clampR(s.iv + f * dt * 0.0011, -0.35, 0.35); const z = s.thb + clampR(f * 0.011 - s.vs * 0.026 + s.iv, -0.2, 0.32); s.thr += clampR(z - s.thr, -0.05 * dt, 0.05 * dt); }
    }
    if (m.alt !== null && m.ax === 4) { const f = clampR((m.alt - s.h) * 0.4, -4, 4) - s.vs; s.ic = clampR(s.ic + f * dt * 1.2, -30, 30); const z = s.c0 + s.ic + f * 3.5; s.st[0] += clampR(z - s.st[0], -14 * dt, 14 * dt); }
    c = [K.kth * (s.th - s.thr) + K.kq * s.q, -K.kph * (s.ph - s.phr) - K.kp * s.p, 0];
  } else if (k) c = [K.kth * 0.7 * (s.th - s.lt) + K.kq * s.q, -K.kph * 0.7 * (s.ph - s.lp) - K.kp * s.p, 0];
  if (k && K.kr) { const rs = cru ? G * Math.tan(s.ph - s.phb) / Math.max(12, s.V) : 0; c[2] = -K.kr * (cru ? s.r - rs : m.att ? s.r : s.r - s.lr) + (m.att && !cru && m.psr !== null ? K.kps * clampR(wi(m.psr - s.ps), -0.6, 0.6) : 0) - (cru ? -0.8 * s.v : 0); }
  if (m.aus) c = [0, 0, 0];                                                            // Pilot drückt gegen die Trimmung: nur noch Dämpfung
  if (m.aus && k) c = [K.kq * s.q, -K.kp * s.p, K.kr ? -K.kr * s.r : 0];
  const n = m.lane, lim = K.lim, lane = (E, on, f, B) => { for (let i = 0; i < 3; i++) { const z = f && i === f.i ? f.v * lim[i] : on ? clampR(B && m.fail === 'hard' ? c[i] - B[i] : c[i] / n, -lim[i], lim[i]) : 0; E[i] += clampR(z - E[i], -60 * dt, 60 * dt) * (f && i === f.i ? 1 : Math.min(1, 1 / (60 * dt) * dt / 0.05 + 0.35)); } };
  lane(s.e1, k && !(m.fail === 'dead'), m.fail === 'hard' ? { i: 0, v: -1 } : null); lane(s.e2, k && n === 2, null, s.e1); for (let i = 0; i < 3; i++) s.se[i] = s.e1[i] + s.e2[i];
  if (m.att && m.trim && !m.aus) for (let i = 0; i < 3; i++) { const L = lim[i] * n || 1; s.st[i + 1] += clampR(s.se[i] / L * K.trimR * 0.3, -K.trimR, K.trimR) * dt; }
}
// Mensch am Steuer: sieht verspätet, hält Lage und Ort ungefähr. mem: Verzögerungsspeicher
function mensch(s, e, o, mem, dt, frei) {
  const K = e.P; mem.b.push([s.th, s.q, s.ph, s.p, s.gx - mem.vx, s.gy, s.ps, s.r, s.vs, s.h]); const N = Math.max(1, Math.round((o.delay || 0.25) / dt)); while (mem.b.length > N + 1) mem.b.shift(); const z = mem.b[0], cx = Math.cos(s.ps), sx = Math.sin(s.ps), bx = -s.x * cx - s.y * sx, by = s.x * sx - s.y * cx, hov = mem.vx < 5;
  mem.ix = clampR(mem.ix + ((hov ? clampR(bx * 0.15, -1, 1) : 0) - z[4]) * dt * 0.008, -0.15, 0.15); mem.iy = clampR(mem.iy + ((hov ? clampR(by * 0.15, -1, 1) : 0) - z[5]) * dt * 0.008, -0.15, 0.15);
  const tr = s.thb - mem.ix - clampR(((hov ? clampR(bx * 0.15, -1, 1) : 0) - z[4]) * 0.035, -0.12, 0.12), pr = s.phb + mem.iy + (hov ? clampR((clampR(by * 0.15, -1, 1) - z[5]) * 0.035, -0.12, 0.12) : 0), u = Math.sin(s.t * 1.7 + 0.4) * Math.sin(s.t * 0.61), v2 = Math.sin(s.t * 1.9 + 2) * Math.sin(s.t * 0.53 + 1);
  const Z = [clampR(-1.5 * z[8] - 0.4 * (z[9] - mem.h0), -8, 8), K.kth * (z[0] - tr) + K.kq * z[1] + u * K.zit, -K.kph * (z[2] - pr) - K.kp * z[3] + v2 * K.zit, K.kps * clampR(-z[6], -0.5, 0.5) - K.kr * z[7]], f = Math.min(1, dt / 0.12);
  for (let i = 0; i < 4; i++) { if (frei) continue; s.pl[i] += (clampR(Z[i], -25, 25) - s.pl[i]) * f; }
}
const PIL = { h145: { kth: 17, kq: 6, kph: 6, kp: 0.6, kps: 8, kr: 9, zit: 0.3 }, r44: { kth: 34, kq: 34, kph: 20, kp: 14, kps: 12, kr: 8, zit: 0.7 } };
function envOf(o) { const a = ART[o.heli], T = trimm(a, o.kt * KTM); return { a, K: REG[o.heli], P: PIL[o.heli], T, t0: [T[2], T[3], T[4], T[5]] }; }
function setz(s, e, o) { const V = o.kt * KTM, T = e.T; s.u = V * Math.cos(T[0]); s.w = V * Math.sin(T[0]); s.V = V; s.gx = V; s.gy = 0; s.vs = 0; s.th = s.thr = s.thb = s.lt = T[0]; s.ph = s.phr = s.phb = s.lp = T[1]; s.d = e.t0.slice(); s.h = o.h0; s.ps = (o.ps0 || 0) * D2; s.psr = s.ps; s.c0 = 0; }

/* ---------- Abläufe ---------- */
// mode: off (Hände weg, ohne Hilfe), hand (Pilot fliegt), sas, att, hov (Ort halten), cru (HDG, ALT, IAS)
// act: none, tap (kurzer Druck nach vorn), step (nach vorn und halten), push (rechts gegen die Trimmung, dann loslassen), ftr (mit gedrücktem Trimmknopf), beep, low (Blatthebel etwas tiefer), turn, hovon
// fail: none, dead (Regler fällt aus), hard (Kanal 1 läuft an den Anschlag); lane: Kanäle; catch: Zeit, bis der Pilot übernimmt (0 = nie)
const DEF = { heli: 'h145', kt: 0, mode: 'off', dist: 'gust', amp: 12, dir: 0, act: 'none', fail: 'none', lane: 2, trim: 1, ax: 4, hdg: null, delay: 0.25, catch: 0, h0: 30, ps0: 0, T: 30 };
const CHAN = ['x', 'y', 'h', 'th', 'ph', 'ps', 'p', 'q', 'r', 'V', 'vs', 'gx', 'gy', 'ax', 'by', 'nz', 'thr', 'phr', 'psr', 'sc', 'sb', 'sa', 'sp', 'eb', 'ea', 'ep', 'e1', 'e2', 'dc', 'db', 'da', 'dp', 'wx', 'wy', 'wz', 'plb', 'pla'];
const DT = 1 / 30, SUB = 4, T_ACT = 2;
const kanal = (s, e, c) => { switch (c) { case 'sc': return s.st[0] + s.pl[0] + e.t0[0]; case 'sb': return s.st[1] + s.pl[1]; case 'sa': return s.st[2] + s.pl[2]; case 'sp': return s.st[3] + s.pl[3]; case 'eb': return s.se[0]; case 'ea': return s.se[1]; case 'ep': return s.se[2]; case 'e1': return s.e1[0]; case 'e2': return s.e2[0]; case 'dc': return s.d[0]; case 'db': return s.d[1] - e.t0[1]; case 'da': return s.d[2] - e.t0[2]; case 'dp': return s.d[3] - e.t0[3]; case 'wx': return s.air[0]; case 'wy': return s.air[1]; case 'wz': return s.air[2]; case 'plb': return s.pl[1]; case 'pla': return s.pl[2]; } return s[c] === undefined ? 0 : s[c]; };
function modus(o, s) { const m = { sas: 0, att: 0, hov: 0, hdg: null, alt: null, ias: null, ax: o.ax, lane: Math.min(o.lane, REG[o.heli].n), trim: o.trim, fail: 'none', psr: s.ps, px: 0, py: 0, aus: 0 }; if (o.mode === 'sas') m.sas = 1; if (['att', 'hov', 'cru'].includes(o.mode)) m.sas = m.att = 1; if (o.mode === 'hov') { m.hov = 1; m.alt = o.h0; m.psr = o.hdg === null ? s.ps : o.hdg * D2; } if (o.mode === 'cru') { m.hdg = s.ps; m.alt = o.h0; if (o.ax === 4) m.ias = o.kt * KTM; } return m; }
function flight(o) {
  o = Object.assign({}, DEF, o); const e = envOf(o), s = NEW(), R = { o, e, T: [], M: {}, dt: DT, n: 0, end: null, tEnd: o.T }; setz(s, e, o); for (const c of CHAN) R[c] = []; const m = modus(o, s), mem = { b: [], ix: 0, iy: 0, vx: o.kt * KTM, h0: o.h0 }, dt = DT / SUB, zu = o.act === 'hovon'; if (zu) { m.hov = 0; m.psr = s.ps; }
  const mk = (k, t) => { if (R.M[k] === undefined) R.M[k] = t; }; let hand = o.mode === 'hand';
  for (let i = 0; i <= o.T / DT; i++) {
    R.T.push(i * DT); for (const c of CHAN) R[c].push(kanal(s, e, c)); if (R.end) { if (s.t > R.tEnd + 1.2 || R.end === 'ground') break; }
    for (let k = 0; k < SUB; k++) {
      const t = s.t, x = t - T_ACT; if (o.act !== 'none' && x > 0) mk('act', T_ACT);
      if (o.act === 'tap') s.pl[1] = x > 0 && x < 0.7 ? (o.heli === 'r44' ? 9 : 5) : 0; if (o.act === 'step') s.pl[1] = 3 * sst(0, 0.25, x);
      if (o.act === 'push' || o.act === 'ftr') { const on = x > 0 && x < 4; if (on) { const z = o.heli === 'r44' ? 1.1 : 1; s.pl[2] = clampR(z * (REG[o.heli].kph * 0.55 * (15 * D2 + s.phb - s.ph) - REG[o.heli].kp * 0.6 * s.p) + (s.lose || 0), -12, 12); s.lose = clampR((s.lose || 0) + (15 * D2 + s.phb - s.ph) * dt * 8, -8, 8); } else if (x >= 4 && !s.los) { s.los = 1; mk('rel', t); if (o.act === 'ftr') { s.phr = s.ph; s.thr = s.th; m.psr = s.ps; } s.pl[2] = 0; } m.aus = on ? 1 : 0; if (o.act === 'push' && x >= 4 && x < 4.02) m.psr = s.ps; }
      if (o.act === 'beep') { const n = x > 0 && x < 3 ? 1 : 0; s.phr += n * 5 * D2 * dt; if (x >= 3) mk('rel', T_ACT + 3); if (o.kt < 40) m.psr = null; }
      if (o.act === 'low') s.pl[0] = -(o.heli === 'r44' ? 5 : 4) * sst(0, 1, x) * (o.ax === 3 || !m.att ? 1 : 0); if (o.act === 'turn' && x > 0) m.hdg = o.hdg * D2;
      if (zu && x > 0 && !m.hov) { m.hov = 1; m.px = s.x; m.py = s.y; m.alt = s.h; m.psr = o.hdg === null ? s.ps : o.hdg * D2; }
      if (o.fail !== 'none' && t > 3) { m.fail = o.fail; mk('fail', 3); if (o.fail === 'dead') m.lane = m.sas = m.att = m.hov = 0; } if (o.catch && t > 3 + o.catch && !hand) { hand = true; mk('catch', t); m.sas = m.att = m.hov = 0; mem.h0 = s.h; }
      if (!R.end) { regler(s, e, m, dt); if (hand) mensch(s, e, o, mem, dt); else if (o.heli === 'r44' && m.sas) s.pl[3] += (clampR(12 * wi(m.psr - s.ps) - 8 * s.r, -20, 20) * (s.V > 40 * KTM ? 0 : 1) - s.pl[3]) * Math.min(1, dt / 0.3);   // HeliSAS hat keinen Gierkanal: die Füsse bleiben am Pedal
        step(s, e, o, dt); } else { s.t += dt; }
    }
    if (!R.end) { if (s.h < 1.2) { R.end = 'ground'; R.tEnd = s.t; } else if (Math.abs(s.th - s.thb) > 45 * D2 || Math.abs(s.ph - s.phb) > 55 * D2) { R.end = 'lost'; R.tEnd = s.t; } }
  }
  R.n = R.T.length; if (!R.end) { R.end = 'ok'; R.tEnd = R.T[R.n - 1]; } R.thm = mx(R, 'th', e.T[0]); R.phm = mx(R, 'ph', e.T[1]); R.drift = Math.max(...R.x.map((x, i) => Math.hypot(x - o.kt * KTM * R.T[i], R.y[i]))); R.stick = R.T.reduce((q, _, i) => i ? q + Math.abs(R.sb[i] - R.sb[i - 1]) + Math.abs(R.sa[i] - R.sa[i - 1]) : 0, 0); return R;
}
const mx = (R, k, b) => Math.max(...R[k].map(v => Math.abs(v - b))) / D2;
function stateAt(R, t) { const f = clampR(t / R.dt, 0, R.n - 1.001), i = Math.floor(f), k = f - i, h = {}; for (const c of CHAN) h[c] = lerpR(R[c][i], R[c][i + 1], k); return h; }
if (typeof module !== 'undefined') module.exports = { ART, REG, DEF, BO, UH, beiw, trimm, eigen, sysA, formen, schlimm, luft, NEW, envOf, setz, step, regler, modus, flight, stateAt, CHAN, KN, G, D2, KTM, FTM };
