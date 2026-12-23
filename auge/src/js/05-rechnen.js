// Rechenkern: Optik des Auges (paraxial), Netzhaut (Zapfen, Stäbchen), Sehschärfe, Dunkelanpassung, Sauerstoff, Ausguck.
// Ohne Browser prüfbar: node auge/src/pruefen.js
const R = (function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, DEG = Math.PI / 180;
  const smooth = (v, a, b) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const tab = (L, x) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) return lerp(L[i - 1][1], L[i][1], (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1]; };

  /* ---------- Optik: Hornhaut (eine Fläche), Linse (zwei Flächen), paraxial. Längen in mm, Brechkraft in dpt ---------- */
  const N = 1.336, NL = 1.42, RC = 7.8, CORN = (1.3375 - 1) / RC * 1000, DL = 3.6, TL = 3.8;      // Linse 3,6 mm hinter dem Scheitel, 3,8 mm dick
  const lensR = acc => ({ r1: 10.2 - 4.9 * clamp(acc / 12, 0, 1), r2: 6 - 0.9 * clamp(acc / 12, 0, 1) });   // runder beim Nahsehen
  // Strahl (Höhe h in mm am Scheitel, Winkel u) durch das Auge; gibt Höhen an den Flächen und den Winkel im Glaskörper; p: Zusatzkraft der Linse
  function trace(h, u, acc, x) {
    const q = lensR(acc), P1 = (NL - N) / q.r1 * 1000, P2 = (NL - N) / q.r2 * 1000; let nu = u - h * (CORN + (x || 0)) / 1000; const h0 = h, u1 = nu / N;
    const h1 = h0 + u1 * DL; nu = N * u1 - h1 * P1 / 1000; const u2 = nu / NL, h2 = h1 + u2 * TL; nu = NL * u2 - h2 * P2 / 1000; const u3 = nu / N;
    return { h0, h1, h2, u3, z2: DL + TL };
  }
  const focusAt = (acc, D, x) => { const t = trace(1, (D || 0) / 1000, acc, x); return t.z2 - t.h2 / t.u3; };  // Lage des Bildpunkts hinter dem Scheitel, D = 1/Abstand des Gegenstands
  const L0 = focusAt(0, 0);                                       // Baulänge des normalsichtigen Auges
  // Länge des Auges für einen Fehler e (dpt, kurzsichtig negativ): ein Gegenstand im Abstand 1/|e| ist entspannt scharf
  const lengthFor = e => { const P = N / (L0 / 1000); return N / (P + e) * 1000; };
  const amplitude = age => Math.max(0.5, 18.5 - 0.3 * age);       // Hofstetter, Mittelwert
  const nearPoint = age => 1 / amplitude(age);
  // Zustand: Fehler e, Alter, Abstand d (m), Brille an → Akkommodation, Unschärfe (dpt), scharf?
  const FAULT = { none: 0, myopia: -2.5, hyper: 4, presb: 0, astig: 0, cat: 0, glau: 0 };
  function see(o) {
    const e = FAULT[o.fault] || 0, amp = amplitude(o.age), want = 1 / o.d, corr = o.glasses ? (o.fault === 'myopia' || o.fault === 'hyper' ? e : o.fault === 'presb' && o.d < 1.5 ? Math.max(0, want - amp * 0.5) : 0) : 0;
    // nötige Akkommodation: Vergenz des Gegenstands + Fehler − Brille
    const need = want + e - corr, acc = clamp(need, 0, amp), def = need - acc;       // def > 0: Bild hinter der Netzhaut
    const cyl = o.fault === 'astig' && !o.glasses ? 2 : 0;
    return { e, amp, corr, need, acc, def, cyl, sharp: Math.abs(def) < 0.3 && !cyl };
  }
  const blurDeg = (def, pupil) => Math.abs(def) * pupil / 1000 / DEG;                 // Durchmesser des Zerstreuungskreises in Grad
  const pupil = logL => clamp(5 - 3 * Math.tanh(0.4 * (logL - 0.3)), 2, 8);            // mm, nach Moon und Spencer (gerundet)

  /* ---------- Netzhaut: Dichten in 1000 je mm² nach Winkel (waagrecht), nach Curcio u. a. 1990, gerundet ---------- */
  const CO = [[0, 199], [0.3, 140], [0.6, 95], [1, 62], [2, 30], [4, 16], [7, 10], [12, 7], [20, 5], [40, 3.6], [70, 3]];
  const RO = [[0, 0], [0.62, 0], [1, 9], [2, 40], [4, 82], [8, 118], [14, 143], [19, 150], [26, 132], [40, 92], [60, 62], [80, 40]];
  const BLIND = { a: 12.7, b: 18.3, mid: 15.5 };                                       // Schläfenseite des Gesichtsfelds, Grad
  const inBlind = e => e > BLIND.a && e < BLIND.b;
  const cones = e => inBlind(e) ? 0 : tab(CO, Math.abs(e)), rods = e => inBlind(e) ? 0 : tab(RO, Math.abs(e));
  const acuity = e => 1 / (1 + Math.abs(e) / 2.3);                                     // Tag, Anteil der vollen Sehschärfe

  /* ---------- Dunkelanpassung: Schwelle als log10 der Leuchtdichte (cd/m²), Zeit in min ---------- */
  const CTAU = 1.8, RTAU = 9.5, coneThr = dc => -1.35 + 3 * dc, rodThr = dr => -4 + 5.9 * dr;
  // Lampe: weiss oder rot, bei LAMP min eine Minute lang. Defizite dc, dr: 1 = voll geblendet, 0 = voll angepasst
  const LAMP = 30, LEN = 1, TN = 45;
  function adapt(t, lamp, covered) {
    let dc = Math.exp(-t / CTAU), dr = Math.exp(-t / RTAU);
    if (lamp && lamp !== 'none' && !covered && t > LAMP) {
      const w = lamp === 'white', on = Math.min(t - LAMP, LEN) / LEN, k = 1 - Math.exp(-on * 9), c0 = Math.exp(-LAMP / CTAU), r0 = Math.exp(-LAMP / RTAU);
      const c1 = lerp(c0, w ? 0.9 : 0.42, k), r1 = lerp(r0, w ? 0.88 : 0.09, k), q = Math.max(0, t - LAMP - LEN); dc = c1 * Math.exp(-q / CTAU); dr = r1 * Math.exp(-q / RTAU);
    }
    const c = coneThr(dc), r = rodThr(dr); return { dc, dr, cone: c, rod: r, thr: Math.min(c, r), by: r < c ? 'rods' : 'cones', lampOn: lamp !== 'none' && t > LAMP && t < LAMP + LEN };
  }
  const breakT = (() => { let t = 0; while (rodThr(Math.exp(-t / RTAU)) > coneThr(Math.exp(-t / CTAU))) t += 0.01; return t; })();
  // Nachtsehen und Höhe ohne Sauerstoff (McFarland und Halperin 1940: 5, 20 und 35 %), Rauchen wie rund 5000 ft mehr
  const OX = [[0, 0], [3500, 5], [10000, 20], [13000, 35], [16000, 50]];
  const physAlt = (ft, smoke, oxy) => (oxy ? 0 : ft) + (smoke ? 5000 : 0);
  const nightLoss = (ft, smoke, oxy) => tab(OX, physAlt(ft, smoke, oxy));
  const lampRange = (loss, best) => (best || 10) * Math.sqrt(1 - loss / 100);           // schwaches Licht: Reichweite mit der Wurzel der Empfindlichkeit
  // Blendung: Rest nach s Sekunden
  const FLASH_T = 5, glare = (s, kind) => s < FLASH_T ? 0 : Math.exp(-(s - FLASH_T) / (kind === 'laser' ? 10 : 7));

  /* ---------- Ausguck: Gegenverkehr auf Kollisionskurs ---------- */
  const KT = 0.514444, V0 = 110 * KT, TC = 60, SPAN = 11, RT = 12.5;                      // Flugzeug 11 m, Zusammenstoss nach 60 s
  const REACT = [['See the object', 0.1], ['Recognise an aircraft', 1], ['Notice the collision course', 5], ['Decide which way to turn', 4], ['Move the controls', 0.4], ['The aircraft responds', 2]];
  // Peilung b (Grad, rechts +). Kollisionskurs bei gleicher Fahrt: Annäherung 2 v cos b
  const closing = b => 2 * V0 * Math.cos(b * DEG);
  function traffic(t, o) {      // o: { b, kind: 'conv' | 'cross' } → Abstand in m, Peilung, Winkelgrösse in Winkelminuten
    const vc = closing(o.b), d0 = Math.max(12, vc * (TC - t)); let x = Math.sin(o.b * DEG) * d0, y = Math.cos(o.b * DEG) * d0;
    if (o.kind === 'cross') x += 14 * (t - 12);
    const d = Math.hypot(x, y); return { d, b: Math.atan2(x, y) / DEG, size: Math.atan(SPAN / d) / DEG * 60, left: TC - t, x, y };
  }
  const GRID = [-30, -20, -10, 0, 10, 20, 30];
  // Blickrichtung (Grad) zur Zeit t: starr geradeaus, gleitend oder in Schritten von 10°
  function gazeAt(t, how) {
    if (how === 'sweep') { const p = 6, u = (t % p) / p; return { g: u < 0.5 ? lerp(-32, 32, u * 2) : lerp(32, -32, u * 2 - 1), still: 0 }; }
    if (how === 'steps') { const n = GRID.length, per = 1.15, i = Math.floor(t / per), k = i % (2 * n - 2), a = k < n ? k : 2 * n - 2 - k, w = t - i * per; const prev = i ? (() => { const q = (i - 1) % (2 * n - 2); return GRID[q < n ? q : 2 * n - 2 - q]; })() : GRID[0]; return { g: w < 0.12 ? lerp(prev, GRID[a], w / 0.12) : GRID[a], still: Math.max(0, w - 0.12) }; }
    return { g: 0, still: t };
  }
  const needSize = e => 8 / acuity(e);                                               // nötige Grösse in Winkelminuten, damit man es bemerkt
  function detect(how, o) {     // wann fällt der Verkehr auf? Schritt 0,05 s
    let hold = 0; for (let t = 0; t < TC; t += 0.05) { const T = traffic(t, o), G = gazeAt(t, how), e = T.b - G.g, moving = how === 'sweep' ? 7 : 1; if (G.still > 0.25 || how === 'sweep') { if (T.size > needSize(e) * moving) hold += 0.05; else hold = 0; } else hold = 0; if (hold >= 0.15) return { t, left: TC - t, d: T.d, ok: TC - t > RT }; }
    return { t: TC, left: 0, d: 0, ok: false };
  }
  const converge = d => 2 * Math.atan(0.032 / d) / DEG;                                // Winkel zwischen den beiden Sehachsen (6,4 cm)
  return { clamp, lerp, smooth, rng, tab, DEG, N, L0, DL, TL, lensR, trace, focusAt, lengthFor, amplitude, nearPoint, FAULT, see, blurDeg, pupil, cones, rods, BLIND, inBlind, acuity, coneThr, rodThr, adapt, breakT, LAMP, LEN, TN, OX, physAlt, nightLoss, lampRange, FLASH_T, glare, TC, RT, REACT, SPAN, closing, traffic, GRID, gazeAt, needSize, detect, converge };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
