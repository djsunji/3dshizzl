// Rechenkern (ohne three.js, auch mit node prüfbar): Holdover-Tabellen, Alterung des Films, Abfliessen beim Startlauf, Abläufe.
// Tabellen: FAA Holdover Tables Winter 2026–2027 (Table 1 Frost, 2 und 3 Type I auf Aluminium und Verbundwerkstoff, 4 Type II, 17 Type III, 20 Type IV).
// Zeiten in Minuten [kürzeste, längste]. Eine Zeile gilt bis zur Temperatur «bis» (°C), null: keine Holdover-Zeit.
const DI = (function () {
  const DEG = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, u) => a + (b - a) * u, smooth = (v, a, b) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  /* ---------- Flüssigkeiten ---------- */
  const FL = {
    t1: { n: 'Type I', nm: 'Type I', col: '#f0862a', mix: null, h: 0.12, shear: 60, thick: false, s: 'Orange, thin, always hot' },
    t2: { n: 'Type II', nm: 'Type II', col: '#e8d774', mix: [100, 75, 50], h: 0.72, shear: 100, thick: true, s: 'Pale yellow, thickened' },
    t3: { n: 'Type III', nm: 'Type III', col: '#f7e22e', mix: [100], h: 0.45, shear: 60, thick: true, s: 'Bright yellow, for slower aircraft' },
    t4: { n: 'Type IV', nm: 'Type IV', col: '#27b25a', mix: [100, 75, 50], h: 1, shear: 100, thick: true, s: 'Green, thickened, protects longest' },
  };
  /* ---------- Niederschlag: Spalten der Tabellen ---------- */
  const WX = {
    frost: { n: 'Active frost', c: 'FROST', s: 'Clear, cold night' }, fzfg: { n: 'Freezing fog', c: 'FZFG', s: 'Tiny supercooled droplets' },
    vls: { n: 'Very light snow', c: 'very light', s: 'A few flakes' }, ls: { n: 'Light snow', c: '-SN', s: 'Steady, thin' }, ms: { n: 'Moderate snow', c: 'SN', s: 'Thick snowfall' }, hs: { n: 'Heavy snow', c: '+SN', s: 'No holdover time' },
    fzdz: { n: 'Freezing drizzle', c: 'FZDZ', s: 'Small supercooled drops' }, fzra: { n: 'Light freezing rain', c: '-FZRA', s: 'Supercooled rain' }, csw: { n: 'Rain on a cold wing', c: 'RA', s: 'Fuel below 0 °C' },
  };
  const COL = ['fzfg', 'vls', 'ls', 'ms', 'fzdz', 'fzra', 'csw'];
  const R = (bis, ...v) => ({ bis, v: Object.fromEntries(COL.map((k, i) => [k, v[i] || null])) });
  const TAB = {
    t1al: { 0: [R(-3, [11, 17], [18, 22], [11, 18], [6, 11], [9, 13], [2, 5], [2, 5]), R(-6, [8, 13], [14, 17], [8, 14], [5, 8], [5, 9], [2, 5]), R(-10, [6, 10], [11, 13], [6, 11], [4, 6], [4, 7], [2, 5]), R(-60, [5, 9], [7, 8], [4, 7], [2, 4])] },
    t1co: { 0: [R(-3, [9, 16], [12, 15], [6, 12], [3, 6], [8, 13], [2, 5], [1, 5]), R(-6, [6, 8], [11, 13], [5, 11], [2, 5], [5, 9], [2, 5]), R(-10, [4, 8], [9, 12], [5, 9], [2, 5], [4, 7], [2, 5]), R(-60, [4, 7], [7, 8], [4, 7], [2, 4])] },
    // Type II hat nur eine Schneespalte: gilt für leicht und mässig, bei sehr leichtem Schnee vorsichtig ebenso
    t2: {
      100: [R(-3, [55, 110], [30, 55], [30, 55], [30, 55], [35, 65], [25, 35], [7, 45]), R(-8, [30, 45], [20, 40], [20, 40], [20, 40], [20, 45], [15, 20]), R(-14, [30, 45], [15, 30], [15, 30], [15, 30], [20, 45], [15, 20]), R(-18, [15, 20], [2, 7], [2, 7], [2, 7]), R(-25, [15, 20], [1, 3], [1, 3], [1, 3])],
      75: [R(-3, [40, 70], [15, 30], [15, 30], [15, 30], [25, 40], [15, 25], [4, 25]), R(-8, [25, 55], [10, 25], [10, 25], [10, 25], [15, 30], [9, 20]), R(-14, [25, 55], [9, 20], [9, 20], [9, 20], [15, 30], [9, 20])],
      50: [R(-3, [15, 30], [7, 15], [7, 15], [7, 15], [9, 15], [6, 9])],
    },
    t3: { 100: [R(-3, [45, 115], [70, 90], [35, 70], [15, 35], [25, 50], [14, 25], [5, 40]), R(-10, [50, 100], [70, 90], [35, 70], [15, 35], [25, 45], [15, 25]), R(-16, [40, 105], [70, 90], [35, 70], [15, 35])] },
    t4: {
      100: [R(-3, [75, 135], [110, 135], [55, 110], [25, 55], [35, 70], [15, 30], [8, 65]), R(-8, [15, 35], [95, 120], [45, 95], [25, 45], [25, 60], [20, 25]), R(-14, [15, 35], [85, 110], [45, 85], [20, 45], [25, 60], [15, 25]), R(-18, [15, 25], [30, 45], [9, 30], [2, 9]), R(-25, [15, 25], [10, 20], [3, 10], [1, 3])],
      75: [R(-3, [85, 160], [125, 145], [75, 125], [40, 75], [60, 80], [30, 50], [9, 80]), R(-8, [40, 80], [110, 130], [65, 110], [30, 65], [20, 65], [15, 25]), R(-14, [40, 80], [105, 120], [55, 105], [25, 55], [20, 65], [15, 25])],
      50: [R(-3, [30, 55], [60, 70], [25, 60], [10, 25], [15, 40], [9, 20])],
    },
  };
  // Aktiver Reif: ein Wert je Zelle [bis °C, Minuten]
  const FROST = { t1al: { 0: [[-60, 45]] }, t1co: { 0: [[-60, 35]] }, t2: { 100: [[-10, 480], [-14, 360], [-21, 180], [-25, 120]], 75: [[-3, 300], [-10, 240], [-14, 60]], 50: [[-1, 120], [-3, 90]] }, t3: { 100: [[-25, 120]], 75: [[-14, 60]] }, t4: { 100: [[-3, 720], [-10, 600], [-14, 360], [-21, 360], [-25, 240]], 75: [[-10, 300], [-14, 60]], 50: [[-3, 180]] } };
  const key = (fl, skin) => fl === 't1' ? skin === 'co' ? 't1co' : 't1al' : fl;
  const mixOf = (fl, mix) => fl === 't1' ? 0 : FL[fl].mix.includes(+mix) ? +mix : 100;
  // Holdover-Zeit: { lo, hi, row, bis } oder { none: Grund }
  function hot(fl, mix, oat, wx, o) {
    o = o || {}; const k = key(fl, o.skin), m = mixOf(fl, mix); if (wx === 'hs') return { none: 'No holdover time exists for heavy snow.' };
    if (wx === 'csw' && oat <= 0) return { none: 'The column for rain on a cold-soaked wing is valid only above 0 °C.' };
    let lo, hi, bis, row; if (wx === 'frost') { const L = (FROST[k][m] || []); row = L.findIndex(q => oat >= q[0]); if (row < 0) return { none: 'The table has no value for this mix at this temperature.' }; lo = hi = L[row][1]; bis = L[row][0]; }
    else { const L = TAB[k][m]; row = L.findIndex(q => oat >= q.bis); const c = row < 0 ? null : L[row].v[wx]; if (row < 0) return { none: 'The table ends before this temperature. This mix must not be used here.' }; if (!c) return { none: 'No holdover time exists for this weather at this temperature.' }; lo = c[0]; hi = c[1]; bis = L[row].bis; }
    if (o.flaps) { lo = Math.floor(lo * 0.76); hi = Math.floor(hi * 0.76); }   // Klappen vor dem Enteisen ausgefahren: 76 %
    return { lo, hi, row, bis };
  }
  const HOTSTART = 10 * 60 + 42;   // 10:42 Uhr
  const clock = m => { m = Math.round(HOTSTART + m); m = (m % 1440 + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const hm = m => m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : '') : m + ' min';
  const status = (h, m) => h.none ? 'none' : m < h.lo ? 'go' : m < h.hi ? 'lim' : 'no';
  // Anteil der Fläche, auf dem der Film versagt hat (Lehrwert): beginnt zwischen kürzester und längster Zeit, danach rasch überall
  const fail = (h, m) => h.none ? smooth(m, 1.5, 9) : 0.22 * smooth(m, h.lo + (h.hi - h.lo) * 0.45, h.hi + 0.5) + 0.78 * smooth(m, h.hi, h.hi + Math.max(3, h.hi * 0.28));
  const tEnd = h => h.none ? 14 : Math.max(h.hi * 1.4, h.hi + 4);
  /* ---------- Blick in den Film: Gefrierpunkt steigt mit dem Wasser, das er aufnimmt (Lehrwerte) ---------- */
  const FP0 = { t1: o => Math.min(o, 0) - 10, t2: () => -36, t3: () => -34, t4: () => -36 };
  const fpAt = (fl, oat, h, m) => { const a = FP0[fl](oat), e = h.none ? 6 : lerp(h.lo, h.hi, 0.75), u = clamp(m / e, 0, 1.25); return Math.min(-0.5, a + (Math.min(oat, -0.5) - a) * Math.pow(u, 0.8)); };
  const buffer = fl => fl === 't1' ? 10 : 7;
  const lout = (fp, fl, aero) => Math.max(fp + buffer(fl), aero);
  /* ---------- Startlauf: Restfilm (1 = alles, 0 = weg) ---------- */
  const PL = { a321: { n: 'A321neo', vr: 140, a: 2.05 }, c172: { n: 'Cessna 172', vr: 55, a: 1.35 } }, KT = 0.514444;
  const film = (fl, kt) => { const v = FL[fl].shear; return 1 - 0.95 * smooth(kt, v * 0.42, v * 1.06); };
  const roll = (ac, t) => { const p = PL[ac], t0 = 2.5, u = Math.max(0, t - t0), a = p.a, tr = p.vr * KT / a, v = Math.min(a * u, p.vr * KT * 1.13), tm = p.vr * KT * 1.13 / a, x = u < tm ? 0.5 * a * u * u : 0.5 * a * tm * tm + v * (u - tm); return { kt: v / KT, x, rot: smooth(u, tr, tr + 3), tr: tr + t0 }; };
  const rollT = ac => roll(ac, 0).tr + 5;
  /* ---------- Abläufe auf dem Platz: [Sekunde von, bis, Minute von, bis, Phase] ---------- */
  const SEG = {
    two: [[0, 4, -8, -3, 'look'], [4, 15.5, -2.8, -0.3, 's1'], [15.5, 17.5, -0.3, 0, 'mv'], [17.5, 30, 0, 2.5, 's2'], [30, 36, 2.5, 5, 'chk'], [36, 43, 5, 7, 'go']],
    one: [[0, 4, -4, 0, 'look'], [4, 18, 0, 3, 's1'], [18, 24, 3, 5, 'chk'], [24, 31, 5, 7, 'go']],
    late: [[0, 3, -13, -11, 'look'], [3, 14, -10.5, -8, 's1'], [14, 25, -8, 0, 'gap'], [25, 34, 0, 2.5, 'bad']],
    miss: [[0, 3, -8, -3, 'look'], [3, 12.5, -2.8, -0.3, 's1'], [12.5, 14.5, -0.3, 0, 'mv'], [14.5, 25, 0, 2.5, 's2'], [25, 35, 2.5, 4, 'find']],
  };
  const TP = Object.fromEntries(Object.entries(SEG).map(([k, L]) => [k, L[L.length - 1][1]]));
  const padAt = (v, t) => { const L = SEG[v]; let q = L[L.length - 1]; for (const s of L) if (t < s[1]) { q = s; break; } const u = clamp((t - q[0]) / (q[1] - q[0]), 0, 1); return { ph: q[4], u, m: lerp(q[2], q[3], u) }; };
  // Behandlung: Anteil der beiden Schritte, Eis unter dem zweiten Film
  const treat = (v, t) => { const p = padAt(v, t), f = (n) => { const s = SEG[v].find(q => q[4] === n); return s ? clamp((t - s[0]) / (s[1] - s[0]), 0, 1) : 0; }; return { p1: f('s1'), p2: v === 'one' ? 0 : v === 'late' ? 0 : f('s2'), ice: v === 'late' ? smooth(t, 16, 25) : 0, ph: p.ph, u: p.u, m: p.m }; };
  const VAR = { two: ['Two-step', 'Hot Type I, then Type IV'], one: ['One-step', 'Frost, hot Type I'], late: ['Second step too late', 'The first film freezes'], miss: ['One side forgotten', 'Snow left on the tail'] };
  const EV = {
    two: [[0, 'Contaminated aircraft', 'snow on wings, tail and fuselage', 'amber'], [4, 'Step 1: de-icing', 'hot Type I removes the snow', 'amber'], [17.5, 'Step 2: anti-icing', 'Type IV, holdover time starts now', 'green'], [30, 'Post-treatment check', 'from the basket, all surfaces', 'blue'], [36, 'Code received', 'Type IV/100, 10:42, all clear', 'green']],
    one: [[0, 'Frost on the wings', 'thin, but it must go', 'amber'], [4, 'One step', 'hot Type I, holdover time starts now', 'amber'], [18, 'Post-treatment check', 'from the basket, all surfaces', 'blue'], [24, 'Code received', 'Type I, 10:42, all clear', 'green']],
    late: [[0, 'Contaminated aircraft', 'snow on wings, tail and fuselage', 'amber'], [3, 'Step 1: de-icing', 'hot Type I removes the snow', 'amber'], [14, 'The truck is empty', 'nobody sprays for 8 minutes', 'amber'], [19, 'The first film freezes', 'ice on a clean wing', 'red'], [25, 'Do not cover ice', 'start again with step 1', 'red']],
    miss: [[0, 'Contaminated aircraft', 'snow on wings, tail and fuselage', 'amber'], [3, 'Step 1: de-icing', 'hot Type I removes the snow', 'amber'], [14.5, 'Step 2: anti-icing', 'Type IV, holdover time starts now', 'green'], [25, 'Post-treatment check', 'the right tailplane is still white', 'red'], [30, 'Not released', 'treat the tail, check again', 'red']],
  };
  const evAt = (E, t) => { let i = 0; while (i < E.length - 1 && t >= E[i + 1][0] - 1e-6) i++; return i; };
  /* ---------- Eingetrocknetes Gel im Spalt vor dem Höhenruder ---------- */
  const GT = 30, GEV = { dirty: [[0, 'Dry residue', 'a thin powder in the gap', 'amber'], [6, 'Rain on the ground', 'the powder swells to a gel', 'amber'], [13, 'Climb', 'above the freezing level the gel turns to ice', 'red'], [20, 'Pull up', 'the elevator hardly moves', 'red']], clean: [[0, 'Clean gap', 'inspected and washed', 'green'], [6, 'Rain on the ground', 'water runs out of the gap', 'blue'], [13, 'Climb', 'nothing left to freeze', 'blue'], [20, 'Pull up', 'the elevator moves freely', 'green']] };
  const gel = (v, t) => { const d = v === 'dirty' ? 1 : 0, sw = d * smooth(t, 6.5, 12.5), ice = d * smooth(t, 14.5, 18.5), T = lerp(3, -24, smooth(t, 13, 19)), cmd = 18 * smooth(t, 20, 22.5), lim = lerp(25, 2.2, ice); return { sw, ice, T, cmd, el: clamp(cmd, -lim, lim), rain: smooth(t, 6, 7) * (1 - smooth(t, 12, 13)), fl: smooth(t, 13, 14.5) }; };
  // Kalter Tank: Haut und klares Eis über die Zeit (Lehrwerte)
  const CT = 24, cold = t => ({ ice: smooth(t, 4, 20), fuel: -12, oat: 4, skin: -5 });
  return { DEG, clamp, lerp, smooth, KT, FL, WX, COL, TAB, FROST, hot, mixOf, key, clock, hm, status, fail, tEnd, fpAt, FP0, buffer, lout, PL, film, roll, rollT, SEG, TP, padAt, treat, VAR, EV, evAt, GT, GEV, gel, CT, cold, HOTSTART };
})();
if (typeof module !== 'undefined') module.exports = DI;
