// Rechnungen: Flügelbiegung, Rumpfdruck, Risswachstum, Wöhlerlinie, Prüfplan. Ohne Bild, auch mit node prüfbar (pruefen.js).
// Alle Zahlen sind gerundete Lehrwerte in der Grösse einer A321neo, keine Daten des Herstellers.
const R = (() => {
  const g = 9.81, B2 = 17.9, ROOT = 1.98, ENG_S = 5.75, GEAR_S = 3.79, NS = 64;     // Halbspannweite, Rumpfrand, Triebwerk, Fahrwerk (m)
  const MTOM = 97, MZFM = 75.6, WTANK = 12.4, MSTR = 4.4, MENG = 3.9;                // t; Flügeltanks (beide), Struktur und Triebwerk je Seite
  const NLIM = 2.5, NNEG = -1, FOS = 1.5;
  const S0 = Array.from({ length: NS }, (_, i) => i / (NS - 1) * B2), DS = B2 / (NS - 1);
  const chord = s => s < 6.4 ? 6.1 - (s / 6.4) * 2.3 : 3.8 - (s - 6.4) / (B2 - 6.4) * 2.2;
  const norm = f => { const a = S0.map(f), t = a.reduce((x, y) => x + y, 0) * DS; return a.map(v => v / t); };
  const dLift = norm(s => Math.sqrt(Math.max(0, 1 - (s / B2) ** 2))), dStr = norm(s => s < ROOT ? 0 : chord(s)), dFuel = norm(s => s < 2.2 || s > 14.5 ? 0 : chord(s) ** 2);
  const wingFuel = fuel => Math.min(fuel, WTANK);
  // Biegemoment (kNm) je Station; positiv = Flügel nach oben gebogen (Oberseite gedrückt, Unterseite gezogen)
  function bending(c) {
    const m = c.zfm + c.fuel, n = c.n, q = [], pt = [[ENG_S, -MENG * n * g]];
    const L = c.ground ? 0 : n * m * g / 2;
    if (c.ground) pt.push([GEAR_S, 0.94 * m * g * n / 2]);
    for (let i = 0; i < NS; i++) q[i] = L * dLift[i] - n * g * (MSTR * dStr[i] + wingFuel(c.fuel) / 2 * dFuel[i]);
    const M = [];
    for (let i = 0; i < NS; i++) { let v = 0; for (let j = i; j < NS; j++) v += q[j] * (S0[j] - S0[i]) * DS; for (const [s, F] of pt) if (s > S0[i]) v += F * (s - S0[i]); M[i] = v; }
    return M;
  }
  const at = (M, s) => { const u = Math.max(0, Math.min(NS - 1, Math.abs(s) / DS)), i = Math.min(NS - 2, Math.floor(u)); return M[i] + (M[i + 1] - M[i]) * (u - i); };
  const root = M => at(M, ROOT);
  // Zulässig: das grössere aus voller Masse und grösster Masse ohne Treibstoff, je bei 2,5 g
  const mA = bending({ n: NLIM, zfm: MZFM, fuel: MTOM - MZFM }), mB = bending({ n: NLIM, zfm: MZFM, fuel: 0 });
  const LIMIT = mA.map((v, i) => Math.max(v, mB[i]) * 1.0 + 25);
  const rootLimit = Math.max(root(mA), root(mB));
  // Durchbiegung: w'' = M / EI, EI fällt nach aussen; so gewählt, dass die Spitze im Reiseflug (1 g, 97 t) 1,2 m hochgeht
  const ei = s => Math.pow(1 - 0.72 * s / B2, 3) + 0.03;
  function deflect(M, k) { const w = [], sl = []; let a = 0, y = 0; for (let i = 0; i < NS; i++) { if (S0[i] > ROOT) { a += M[i] / ei(S0[i]) * DS; y += a * DS; } w[i] = y * (k === undefined ? K : k); sl[i] = a; } return w; }
  let K = 1; K = 1.2 / deflect(bending({ n: 1, zfm: MZFM, fuel: MTOM - MZFM }), 1)[NS - 1];
  // Lastvielfaches nach CS 25.337: 2,1 + 24 000 / (W + 10 000), mindestens 2,5, höchstens 3,8 (W in lb)
  const nLimit = kg => Math.max(2.5, Math.min(3.8, 2.1 + 24000 / (kg * 2.20462 + 10000)));
  // Böen: Folge von Stössen, n um 1
  function gust(t) { const w = (a, f, p) => a * Math.sin(t * f + p); let n = 1 + w(0.09, 2.3, 0) + w(0.06, 5.1, 1) + w(0.04, 8.7, 2); const c = t % 9; const b = (t0, T, A) => c > t0 && c < t0 + T ? A * (1 - Math.cos((c - t0) / T * 2 * Math.PI)) / 2 : 0; return n + b(1.5, 1.4, 0.62) - b(2.9, 1.2, 0.45) + b(6, 1.2, 0.35); }

  /* ---- Rumpf unter Druck ---- */
  const RAD = 1.975, SKIN = 1.2, PSI = 6.894757, DPN = 8.1;                           // m, mm, kPa je psi, psi
  const hoop = dp => dp * PSI * 1e-3 * RAD / (SKIN * 1e-3), longi = dp => hoop(dp) / 2;   // MPa
  // Ein Flug: Differenzdruck (psi) über Minuten
  const FL = { T: 120, to: 8, toc: 33, tod: 88, ld: 112 };
  function flight(t) { const s = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }; const up = s((t - FL.to) / (FL.toc - FL.to)), dn = s((t - FL.tod) / (FL.ld - FL.tod)); return { h: 37000 * (up - dn), dp: DPN * (up - dn), ph: t < FL.to ? 'On the ground' : t < FL.toc ? 'Climb' : t < FL.tod ? 'Cruise' : t < FL.ld ? 'Descent' : 'Landed' }; }

  /* ---- Risswachstum (Paris): da/dN = C · (Δσ β √(π a))³, a = halbe Risslänge in m, Spannung in MPa ---- */
  const C = 1.1e-10, BETA = 1.2, KC = 100, A0 = 1.27e-3, BAY = 0.5333, PITCH = 0.025;
  const kP = dp => C * Math.pow(hoop(dp) * BETA, 3) * Math.pow(Math.PI, 1.5) / 2;
  const aCrit = dp => Math.pow(KC / (hoop(dp) * BETA), 2) / Math.PI;
  const nOf = (a, dp) => (1 / Math.sqrt(A0) - 1 / Math.sqrt(a)) / kP(dp);
  function aOf(N, dp) { const q = 1 / Math.sqrt(A0) - kP(dp) * N, ac = aCrit(dp); return q <= 1 / Math.sqrt(ac) ? ac : 1 / (q * q); }
  // Risse an jedem Niet: sie verbinden sich, wenn sie sich treffen (halbe Risslänge = halbe Nietteilung)
  const nLink = dp => nOf(PITCH / 2, dp);
  const DET = { visual: 0.025 / 2, eddy: 0.005 / 2 };                                 // auffindbare halbe Risslänge (Sicht, Wirbelstrom)
  function plan(dp, how) { const nd = nOf(DET[how], dp), nc = nOf(aCrit(dp), dp); return { nd, nc, win: nc - nd, step: (nc - nd) / 2 }; }

  /* ---- Wöhlerlinie: Lastwechsel bis zum Bruch bei Oberspannung S (MPa) ---- */
  const MATS = { al: { n: 'Aluminium 2024-T3', S5: 210, m: 5.5, lim: 0, c: '#1d6fe0', ult: 470 }, st: { n: 'Steel', S5: 640, m: 9, lim: 2e6, c: '#5a6b80', ult: 1100 } };
  function snN(S, k) { const M = MATS[k]; if (S >= M.ult) return 1; const N = 1e5 * Math.pow(S / M.S5, -M.m); return M.lim && N > M.lim ? Infinity : N; }
  const snS = (N, k) => { const M = MATS[k]; return Math.min(M.ult, M.S5 * Math.pow((M.lim ? Math.min(N, M.lim) : N) / 1e5, -1 / M.m)); };

  /* ---- Spannungs-Dehnungs-Linie Aluminium: Dehnung in %, Spannung in MPa ---- */
  const ST = { E: 72, y: 0.47, sy: 340, eu: 13, su: 470, ef: 18, sf: 420 };
  function sigma(e) { if (e <= ST.y) return ST.sy * e / ST.y; if (e <= ST.eu) { const u = (e - ST.y) / (ST.eu - ST.y); return ST.sy + (ST.su - ST.sy) * (1 - Math.pow(1 - u, 2.4)); } if (e < ST.ef) { const u = (e - ST.eu) / (ST.ef - ST.eu); return ST.su - (ST.su - ST.sf) * u * u; } return 0; }
  const setOf = e => Math.max(0, e - sigma(e) / (ST.sy / ST.y));                       // bleibende Dehnung nach dem Entlasten

  /* ---- Drei Auslegungen über Flugzyklen (Lehrablauf) ---- */
  const CON = { T: 60000, life: 20000, scatter: 4, fsCrack: 22000, fsBreak: 27000, fsFound: 32000, dt0: 24000, dtStep: 8000, dtFix: 40000 };
  function concept(N) {
    const k = Math.floor(N / CON.life), used = N - k * CON.life;
    const fsA = N < CON.fsCrack ? 0 : N < CON.fsBreak ? Math.pow((N - CON.fsCrack) / (CON.fsBreak - CON.fsCrack), 2) : N < CON.fsFound ? 1 : 0;
    const insp = N < CON.dt0 ? 0 : Math.floor((N - CON.dt0) / CON.dtStep) + 1;
    const fixed = N >= CON.dtFix;
    const a = fixed ? 0 : 0.004 + 0.06 * Math.pow(N / CON.dtFix, 9);                   // halbe Risslänge am Muster (m)
    return { sl: { k, used, u: used / CON.life }, fs: { crack: fsA, broken: N >= CON.fsBreak && N < CON.fsFound, fixed: N >= CON.fsFound }, dt: { a, insp, fixed, found: fixed } };
  }
  return { g, B2, ROOT, ENG_S, GEAR_S, NS, S0, DS, MTOM, MZFM, WTANK, MENG, MSTR, NLIM, NNEG, FOS, dLift, chord, bending, at, root, LIMIT, rootLimit, deflect, nLimit, gust,
    RAD, SKIN, DPN, PSI, hoop, longi, FL, flight, A0, BAY, PITCH, KC, aCrit, nOf, aOf, nLink, DET, plan, MATS, snN, snS, ST, sigma, setOf, CON, concept, wingFuel };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
