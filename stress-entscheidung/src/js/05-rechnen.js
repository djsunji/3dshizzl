// Rechenkern: Stressantwort des Körpers, Last und Belastbarkeit, Blickfeld unter Druck, Schreck, schnelle Entscheide, Denkfallen,
// Flug zum Pass bei sinkenden Wolken und das Halten vor Zürich. Ohne Browser prüfbar (../pruefen.js).
// Lehrwerte: der Verlauf stimmt, die genauen Zahlen streuen von Mensch zu Mensch und von Tag zu Tag.
const R = (function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const lerp = (a, b, u) => a + (b - a) * u;
  const rng = seed => { let s = (seed * 7919) % 2147483647 || 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Stützpunkte [[x, y], …], dazwischen linear
  const tab = (L, x) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) return lerp(L[i - 1][1], L[i][1], (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1]; };

  /* ---------- Die ersten 90 Minuten (t in min): schnelle Welle Adrenalin, langsame Welle Cortisol ---------- */
  const AT = 90, ON = 2, OFF = 7;              // Auslöser von Minute 2 bis 7
  const adr = t => { if (t <= ON) return 0; const up = x => 1 - Math.exp(-(x - ON) / 0.35); return t <= OFF ? up(t) : up(OFF) * Math.pow(0.5, (t - OFF) / 2.5); };
  const cort = t => { const x = (t - ON - 1) / 24; return x <= 0 ? 0 : x * x * Math.exp(2 * (1 - x)); };
  function acute(t) { const a = adr(t), c = cort(t); return { a, c, hr: 66 + 68 * a + 6 * c, br: 13 + 13 * a, pupil: 3 + 3.2 * a, gut: 1 - 0.75 * a - 0.12 * c, sugar: 5 + 1.1 * a + 1.3 * c, acth: t <= ON ? 0 : Math.exp(-Math.pow((t - ON - 9) / 9, 2)) * (1 - Math.exp(-(t - ON) / 1.5)) }; }

  /* ---------- Wochen unter Stress nach Selye (w in Wochen): Alarm, Widerstand, Erschöpfung ---------- */
  const GT = 12, REST = 6;
  const gasL = [[0, 100], [0.35, 78], [1.1, 104], [2, 118], [4, 124], [6.5, 120], [8, 104], [10, 74], [12, 52]];
  const gasR = [[6, 121], [6.6, 116], [7.6, 106], [9, 101], [12, 100]];
  const gas = (w, rest) => rest && w > REST ? tab(gasR, w) : tab(gasL, w);
  const gasPh = (w, rest) => rest && w > REST ? 3 : w < 1 ? 0 : w < 7.5 ? 1 : 2;

  /* ---------- Last und Belastbarkeit ---------- */
  // w in Prozent der Belastbarkeit eines ausgeruhten Piloten
  const ITEMS = [
    { k: 'flight', n: 'The flight itself', w: 32, c: 'op', base: 1 },
    { k: 'storm', n: 'Thunderstorms on route', w: 14, c: 'op' }, { k: 'slot', n: 'Slot in ten minutes', w: 12, c: 'op' },
    { k: 'noise', n: 'Heat and noise', w: 9, c: 'env' }, { k: 'sleep', n: 'Short night', w: 16, c: 'phys' }, { k: 'hunger', n: 'No lunch', w: 8, c: 'phys' },
    { k: 'home', n: 'Argument at home', w: 18, c: 'psy' }, { k: 'check', n: 'Check flight tomorrow', w: 12, c: 'psy' },
  ];
  const CLS = { op: ['Operational', '#1d6fe0'], env: ['Environmental', '#0d9488'], phys: ['Physiological', '#e8890c'], psy: ['Psychological', '#8b5cf6'] };
  // o: { on: { k: 1 }, act, cog, sym, exp }  act: Schlitz und Verkehr entschärft, cog: neu bewertet, sym: Atmen, Bewegung
  function load(o) {
    let sum = 0; const L = [];
    for (const i of ITEMS) { if (!i.base && !o.on[i.k]) continue; let w = i.w; if (o.act && (i.k === 'slot' || i.k === 'storm')) w *= i.k === 'slot' ? 0 : 0.5; if (o.cog && i.c === 'psy') w *= 0.5; if (o.exp && i.c === 'op') w *= 0.75; if (w < 0.5) continue; L.push({ k: i.k, n: i.n, c: i.c, w, y: sum }); sum += w; }
    const cap = 82 + (o.sym ? 10 : 0), r = sum / cap;
    return { L, sum, cap, r, st: r < 0.45 ? 'under' : r <= 0.85 ? 'ok' : r <= 1 ? 'tight' : 'over' };
  }
  // Lebensereignisse nach Holmes und Rahe (1967)
  const LIFE = [['Divorce', 73], ['Injury or illness', 53], ['Marriage', 50], ['Loss of the job', 47], ['Pregnancy', 40], ['New kind of work', 36], ['Moving house', 20], ['Holiday', 13]];

  /* ---------- Erregung, Leistung und Blickfeld ---------- */
  const perf = (a, complex) => { const o = complex ? 0.4 : 0.62, s = complex ? 0.2 : 0.3; return clamp(Math.exp(-Math.pow((a - o) / s, 2) / 2), 0.05, 1); };
  // Halbmesser des bewussten Blickfelds, Anteil der halben Bildbreite
  const field = a => a < 0.4 ? lerp(0.95, 1.15, a / 0.4) : lerp(1.15, 0.2, smooth(a, 0.4, 1));

  /* ---------- Schreck: Wirbelschleppe rollt das Flugzeug, 40 s ---------- */
  const ST = 40, HIT = 6;
  const SD = {
    act: { cap: 0.22, tau: 11, bank: [[0, 0], [0.7, 24], [1.2, 30], [2.2, -34], [3.2, -38], [5, 26], [7, 22], [9.5, -14], [12, 8], [15, -3], [18, 0]] },
    roc: { cap: 0.32, tau: 6, bank: [[0, 0], [0.7, 24], [1.6, 33], [2.6, 34], [4, 28], [6.5, 10], [9, 2], [11, 0]] },
    brief: { cap: 0.6, tau: 3.5, bank: [[0, 0], [0.7, 22], [1.3, 25], [2.4, 18], [4, 5], [5.5, 0]] },
  };
  function startle(t, m) {
    const d = SD[m], x = t - HIT; if (x < 0) return { x, cap: 1, bank: 0, hr: 72, st: 'calm' };
    let b = d.bank[d.bank.length - 1][1]; for (let i = 1; i < d.bank.length; i++) if (x <= d.bank[i][0]) { b = lerp(d.bank[i - 1][1], d.bank[i][1], smooth(x, d.bank[i - 1][0], d.bank[i][0])); break; }
    const cap = 1 - (1 - d.cap) * smooth(x, 0, 0.25) * Math.exp(-Math.max(0, x - 1.2) / d.tau);
    return { x, cap, bank: b, hr: 72 + 60 * (1 - Math.exp(-x / 1.5)) * Math.exp(-Math.max(0, x - 4) / (d.tau * 1.6)), st: x < 1.5 ? 'startle' : cap < 0.8 ? 'surprise' : 'back' };
  }
  const maxBank = m => Math.max(...SD[m].bank.map(q => Math.abs(q[1])));
  const recover = m => { for (let t = HIT + 1; t < ST; t += 0.1) if (startle(t, m).cap >= 0.8) return t - HIT; return ST; };

  /* ---------- Schnelle Entscheide: zwei Flugplätze, genau einer hält alle vier Grenzen ein ---------- */
  const LIM = [['Cloud base', 'ft', 500, 1, 100], ['Runway', 'm', 2000, 1, 50], ['Crosswind', 'kt', 30, -1, 1], ['Fuel at landing', 't', 1.2, 1, 0.1]];
  const okCue = (i, v) => LIM[i][3] > 0 ? v >= LIM[i][2] - 1e-9 : v <= LIM[i][2] + 1e-9;
  const NAMES = ['Basel', 'Milan', 'Bern', 'Linz', 'Lyon', 'Turin', 'Ulm', 'Graz', 'Genoa', 'Nice', 'Dijon', 'Trento', 'Verona', 'Siena', 'Pisa', 'Metz'];
  function quickPlan(seed) {
    const r = rng(seed), kill = shuffle([0, 1, 2, 2, 3, 3, 1, 3], r), nm = shuffle(NAMES, r), side = shuffle([0, 1, 0, 1, 0, 1, 0, 1], r), L = [];
    for (let i = 0; i < 8; i++) {
      // gut: knapp, aber überall in den Grenzen; Falle: überall besser, ausser in Zeile kill
      const good = [500 + 100 * Math.floor(r() * 5), 2000 + 50 * Math.floor(r() * 9), 21 + Math.floor(r() * 9), +(1.2 + 0.1 * Math.floor(r() * 4)).toFixed(1)];
      const trap = [1500 + 100 * Math.floor(r() * 25), 2700 + 50 * Math.floor(r() * 22), 4 + Math.floor(r() * 11), +(1.9 + 0.1 * Math.floor(r() * 9)).toFixed(1)], k = kill[i];
      trap[k] = [300, 1600 + 50 * Math.floor(r() * 5), 34 + Math.floor(r() * 8), +(0.7 + 0.1 * Math.floor(r() * 4)).toFixed(1)][k];
      const c = side[i]; L.push({ n: [nm[2 * i % 16], nm[(2 * i + 1) % 16]], v: c ? [trap, good] : [good, trap], c, kill: k });
    }
    const w = shuffle([1, 3, 4, 6], r).slice(0, 2 + Math.floor(r() * 3)).sort();
    return { L, warn: w };                    // warn: in diesen Durchgängen leuchtet die Vorsichtsleuchte
  }
  const QT = { calm: 15, press: 3.2 };

  /* ---------- Anker: Entfernung schätzen ---------- */
  const ANCH = [2, 20], pull = L => { const g = q => mean(L.filter(x => x.a === q).map(x => x.e / x.d)); return { lo: g(ANCH[0]), hi: g(ANCH[1]) }; };
  /* ---------- Regel finden (nach Wason 1960): jede steigende Folge passt ---------- */
  const TRI = [[8, 10, 12], [20, 22, 24], [1, 3, 5], [5, 10, 20], [2, 4, 100], [6, 4, 2], [3, 3, 3], [10, 12, 14], [7, 8, 30]];
  const fits = q => q[0] < q[1] && q[1] < q[2], plus2 = q => q[1] - q[0] === 2 && q[2] - q[1] === 2, risky = q => !plus2(q);

  /* ---------- Der Pass: Wolkenuntergrenze sinkt mit der Zeit (ft), Sicht dazu ---------- */
  const PASSFT = 6909;
  const baseAt = t => tab([[0, 11200], [30, 10400], [70, 9700], [110, 9000], [145, 8400], [175, 7950], [200, 7600], [225, 7300], [260, 7000]], t);
  const visAt = b => clamp(tab([[7000, 2.5], [7600, 5], [8400, 9], [9400, 16], [11200, 35]], b), 2, 40);
  const gapOf = b => b - PASSFT;
  const GATE = 2000;                           // eigene Grenze: Untergrenze 2,000 ft über dem Pass (Lehrwert)
  const grade = g => g >= GATE ? 'early' : g >= 1300 ? 'good' : g >= 800 ? 'late' : 'very';
  const EYES = [10600, 9600, 8900, 8300, 7800, 7400];

  /* ---------- Halten südöstlich von Zürich: A321neo, Treibstoff in kg, Zeit in min ---------- */
  const HOLD = { lat: 47.25, lon: 8.95 }, FOB0 = 4300, BURN = 40, RES = 1100, DT = 75, REOPEN = 57;
  const AP = {
    zrh: { n: 'Zürich', lat: 47.458, lon: 8.548, nm: 20 }, bsl: { n: 'Basel', lat: 47.59, lon: 7.53, nm: 62, wx: 42, why: 'Fog' },
    fdh: { n: 'Friedrichshafen', lat: 47.671, lon: 9.511, nm: 34, wx: 48, why: 'Storm' }, mxp: { n: 'Milan Malpensa', lat: 45.63, lon: 8.723, nm: 98, wx: 999, why: '' },
  };
  const burnTo = k => 500 + 9 * AP[k].nm, fob = t => FOB0 - BURN * t, tFuel = k => (FOB0 - RES - burnTo(k)) / BURN;
  const flyT = k => AP[k].nm / 6 + 4;          // Flugzeit bis zur Landung
  // offen: Treibstoff reicht bis nach der Landung mit Reserve und das Wetter hält
  function option(k, t, o) {
    if (k === 'zrh') return t >= (o && o.reopen !== undefined ? o.reopen : REOPEN) ? (t <= tFuel(k) ? 'open' : 'fuel') : 'closed';
    if (t > (o && o.wx ? o.wx[k] : AP[k].wx) - flyT(k)) return 'wx'; return t > tFuel(k) ? 'fuel' : 'open';
  }
  const lastT = k => k === 'zrh' ? tFuel(k) : Math.min(tFuel(k), AP[k].wx - flyT(k));
  const LANDK = (k, t) => fob(t) - burnTo(k);
  // Freie Reichweite (km) mit dem Treibstoff über der Reserve
  const reach = t => Math.max(0, (fob(t) - RES - 500) / 9) * 1.852;
  const MSG = [[0, 'Zürich closed by a thunderstorm', 'Expect 15 minutes'], [15, 'Zürich still closed', 'Expect another 15 minutes'], [30, 'Zürich still closed', 'Expect another 15 minutes'], [45, 'Zürich still closed', 'Expect another 10 minutes'], [57, 'Zürich open again', 'Cleared for the approach']];
  // Derselbe Plan an 100 Tagen: bis Minute d halten, dann auf den besten offenen Platz ausweichen
  function hundred(d, seed) {
    const r = rng(seed || 5), out = { home: 0, div: 0, low: 0, crit: 0, L: [] };
    for (let i = 0; i < 100; i++) {
      const g = Math.sqrt(-2 * Math.log(Math.max(1e-6, r()))) * Math.cos(6.28318 * r()), T = Math.max(6, 42 * Math.exp(0.55 * g)), wx = { bsl: AP.bsl.wx + (r() - 0.5) * 14, fdh: AP.fdh.wx + (r() - 0.5) * 14, mxp: 999 };
      let q;
      if (T <= d) q = [LANDK('zrh', T), 'home'];
      else { const o = ['bsl', 'fdh', 'mxp'].filter(k => option(k, d, { wx }) === 'open').sort((a, b) => LANDK(b, d) - LANDK(a, d))[0]; q = o ? [LANDK(o, d), 'div'] : [LANDK('zrh', T), 'home']; }
      const s = q[0] < 300 ? 'crit' : q[0] < RES ? 'low' : q[1]; out[s]++; out.L.push(s);
    }
    return out;
  }
  return { clamp, smooth, lerp, rng, mean, shuffle, tab, AT, ON, OFF, adr, cort, acute, GT, REST, gas, gasPh, ITEMS, CLS, load, LIFE, perf, field, ST, HIT, startle, maxBank, recover, LIM, okCue, quickPlan, QT, ANCH, pull, TRI, fits, plus2, risky, PASSFT, baseAt, visAt, gapOf, GATE, grade, EYES, HOLD, FOB0, BURN, RES, DT, REOPEN, AP, burnTo, fob, tFuel, flyT, option, lastT, LANDK, reach, MSG, hundred };
})();
if (typeof module !== 'undefined') module.exports = R;
