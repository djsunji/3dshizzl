// Rechenkern: Üben und Können, Griffweg der Hand, Ausrutscher, Landungen, Vergessen, Antrieb und die Pläne der Versuche.
// Ohne Bild und ohne Browser prüfbar (../pruefen.js). Längen in m, x nach vorn, y nach oben, z nach rechts.
const R = (function () {
  const D = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const lerp = (a, b, u) => a + (b - a) * u;
  const rng = seed => { let s = (seed * 7919) % 2147483647 || 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
  const gauss = r => { let s = 0; for (let i = 0; i < 6; i++) s += r(); return (s - 3) * 1.414; };
  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const EYE = [18.35, 4.685, -0.56];                                    // Augpunkt des Kapitäns im A321neo-Modell

  /* ---------- Können nach n Wiederholungen (Lehrmodell: Potenzgesetz der Übung) ---------- */
  const NMAX = 1000, FLOW = ['rmp', 'gear', 'sb', 'alt', 'mcdu', 'flap'], FLOW2 = ['rmp', 'flap', 'sb', 'alt', 'mcdu', 'gear'];
  function skill(n) {
    n = clamp(n, 1, NMAX); const k = Math.log10(n) / 3;                 // 0 … 1 über 1 … 1000 Wiederholungen
    const time = 4.3 + 25.7 * Math.pow(n, -0.42), move = lerp(0.95, 0.62, k), att = lerp(0.96, 0.12, smooth(k, 0.08, 0.95)), err = 28 * Math.pow(n, -0.6);
    const chunks = n < 12 ? 6 : n < 60 ? 3 : n < 300 ? 2 : 1, phase = n < 12 ? 0 : n < 300 ? 1 : 2;
    return { n, k, time, move, att, err, chunks, phase, wob: 0.1 * Math.pow(1 - k, 1.3) };
  }
  const PHASES = ['Cognitive phase', 'Associative phase', 'Autonomous phase'];
  // Denkpausen vor jedem Griff (s): Griffe eines Blocks laufen fast ohne Pause durch
  function pauses(n) { const s = skill(n), size = 6 / s.chunks, w = FLOW.map((_, i) => i % size === 0 ? 1 : 0.12), rest = Math.max(0, s.time - 6 * s.move), W = w.reduce((a, b) => a + b, 0); return w.map(x => rest * x / W); }

  /* ---------- Kurve durch eigene Zeiten: t = a · n^−b ---------- */
  function powerFit(L) { const n = L.length; if (n < 2) return { a: L[0] || 1, b: 0 }; let sx = 0, sy = 0, sxx = 0, sxy = 0; L.forEach((t, i) => { const x = Math.log(i + 1), y = Math.log(Math.max(0.05, t)); sx += x; sy += y; sxx += x * x; sxy += x * y; }); const b = (n * sxy - sx * sy) / (n * sxx - sx * sx); return { a: Math.exp((sy - b * sx) / n), b: -b }; }
  const EXAMPLE = [17.2, 13.1, 11.6, 9.4, 8.9, 7.6, 7.9, 6.8];          // Beispiel, bis eigene Zeiten da sind

  /* ---------- Ausrutscher: zwei Programme im Wettlauf (Lehrmodell nach Normans Aktivierung und Auslösung) ---------- */
  // att 0 … 1 Aufmerksamkeit auf den Griff, cyc frische Bewegungen des Klappenhebels, bad: seltener Zufall
  function race(att, cyc, bad) { const gear = { want: 0.2 + 0.55 * att, habit: 0.25 }, flap = { want: 0, habit: 0.25 + 0.1 * cyc + (bad ? 0.36 : 0) }; return { gear, flap, g: gear.want + gear.habit, f: flap.want + flap.habit, win: gear.want + gear.habit >= flap.want + flap.habit ? 'gear' : 'flap' }; }
  // Ablauf nach dem Abheben, Zeiten in s. kind: ok, eztz (2016), majs (2011), own (Regler); conf: berühren, hinsehen, dann bewegen
  function slipPlan(o) {
    const kind = o.kind, pre = kind === 'majs' ? 6 : kind === 'own' ? o.cyc : 0, t0 = pre ? pre * 1.5 + 1 : 0, r = race(kind === 'ok' ? 1 : kind === 'own' ? o.att : 0.2, pre, kind === 'eztz'), first = r.win, wrong = first === 'flap';
    const P = { pre, t0, r, wrong, conf: !!o.conf, call: t0 + 1, go: t0 + 3, at: t0 + 4.1 }; P.caught = wrong && P.conf; P.move = P.conf ? P.at + 1.3 : P.at + 0.15;
    if (!wrong) { P.gear = P.move; P.end = P.gear + 5; } else if (P.caught) { P.see = P.at + 0.7; P.re = P.at + 1.5; P.gear = P.re + 1.4; P.end = P.gear + 5; } else { P.flapUp = P.move; P.see = P.move + (kind === 'majs' ? 5 : 1.8); P.flapDn = kind === 'majs' ? null : P.see + 0.7; P.gear = P.see + (kind === 'majs' ? 1.6 : 3.2); P.end = P.gear + 5; }
    return P;
  }

  /* ---------- Landungen eines Schülers: Ort und Härte des Aufsetzens (Lehrmodell) ---------- */
  const AIM = 400, NL = 60;                                             // Ziel: 400 m hinter der Schwelle
  function sigma(n, kind) { if (kind === 'blind') return 1 / (1 + 0.012 * n); const a = 0.2 + 0.8 * Math.exp(-(n - 1) / 9), b = 0.13 + 0.87 * Math.exp(-(n - 1) / 13) ; const flat = 0.5; return n < 45 ? Math.max(flat, lerp(b, a, 0.5)) : Math.max(0.16, flat * Math.exp(-(n - 45) / 7)); }
  function landings(kind) {
    const r = rng(kind === 'blind' ? 5 : 23), L = []; for (let n = 1; n <= NL; n++) { const s = sigma(n, kind), bias = kind === 'blind' ? 190 : 120 * s; L.push({ n, x: clamp(AIM + bias + gauss(r) * 190 * s, 60, 1150), z: clamp(gauss(r) * 9.5 * s, -20, 20), fpm: clamp(130 + 330 * s * (0.55 + 0.75 * r()), 90, 620), s }); } return L;
  }
  // geübt in Blöcken oder gemischt: drei Winde, je 10 Landungen; Prüfung eine Woche später
  const WINDS = ['Wind from the left', 'No wind', 'Wind from the right'];
  function mixPlan(kind, test) {
    const r = rng(test ? 31 : 17), w = []; if (test) for (let i = 0; i < 12; i++) w.push(i % 3); else if (kind === 'block') for (let i = 0; i < 30; i++) w.push(Math.floor(i / 10)); else for (let i = 0; i < 10; i++) w.push(...shuffle([0, 1, 2], r));
    return w.map((c, i) => { const s = test ? (kind === 'block' ? 0.72 : 0.36) : kind === 'block' ? lerp(0.62, 0.2, Math.min(1, (i % 10) / 6)) : lerp(0.95, 0.42, Math.min(1, i / 28)); return { n: i + 1, c, s, x: clamp(AIM + 70 * s + gauss(r) * 190 * s, 60, 1150), z: clamp(gauss(r) * 8 * s + (c - 1) * 6 * s, -20, 20), fpm: clamp(130 + 330 * s * (0.55 + 0.75 * r()), 90, 620) }; });
  }
  const missOf = L => mean(L.map(l => Math.hypot(l.x - AIM, l.z)));

  /* ---------- Vergessen ---------- */
  // Ersparnis beim Neulernen: Ebbinghaus 1885 und die Wiederholung von Murre und Dros 2015 (Tabelle 3)
  const SAVE = [['20 min', 20, 0.582, 0.472], ['1 hour', 60, 0.442, 0.373], ['9 hours', 540, 0.358, 0.276], ['1 day', 1440, 0.337, 0.317], ['2 days', 2880, 0.278, 0.230], ['6 days', 8640, 0.254, 0.168], ['31 days', 44640, 0.211, 0.041]];
  const ebb = min => 1.84 / (Math.pow(Math.log10(Math.max(1.01, min)), 1.25) + 1.84);   // Formel von 1885
  // Lehrmodell für Wiederholen: Festigkeit s (Tage) wächst umso mehr, je mehr schon verblasst war
  const DAYS = 70, PLANS = { once: [0], cram: [0, 0.12, 0.24, 0.36], spread: [0, 3, 10, 24] };
  function memory(plan, day) { let s = 0, t = -1e9; for (const d of plan) { if (d > day + 1e-9) break; const p = s ? Math.pow(1 + (d - t) / s, -0.7) : 0; s = s ? s * (1 + 3.2 * Math.pow(1 - p, 0.6)) : 2; t = d; } return s ? Math.pow(1 + (day - t) / s, -0.7) : 0; }
  // Casner u. a. 2014: 16 Boeing-747-Piloten ohne Autopilot und FMC, Anteil mit Fehlern (%)
  const FADE = [['Fly to a VOR', 6, 0], ['Final approach course', 25, 1], ['Missed approach heading', 38, 1], ['Missed approach point', 44, 1], ['Slow altimeter spotted late', 75, 1], ['Stall warning, wrong airspeed', 94, 1]];

  /* ---------- Antrieb, Schwierigkeit, Leistung (Lehrmodell nach Yerkes und Dodson) ---------- */
  const best = h => lerp(0.8, 0.36, h), perf = (m, h) => { const o = best(h), w = m < o ? lerp(0.62, 0.3, h) : lerp(0.75, 0.24, h), top = lerp(1, 0.82, h); return top * Math.exp(-Math.pow((m - o) / w, 2)); };

  /* ---------- Pläne der Versuche ---------- */
  // Mitdenken: acht Ansagen, drei davon mit falschem Griff, nie die erste
  function catchPlan(seed) { const r = rng(seed); let bad; do { bad = shuffle([1, 2, 3, 4, 5, 6, 7], r).slice(0, 3).sort(); } while (bad[1] - bad[0] < 2 && bad[2] - bad[1] < 2); return Array.from({ length: 8 }, (_, i) => { const want = ['gear', 'flap', 'sb'][Math.floor(r() * 3)], other = want === 'gear' ? 'flap' : want === 'flap' ? (r() < 0.6 ? 'gear' : 'sb') : 'flap'; return { want, to: bad.includes(i) ? other : want, bad: bad.includes(i), dur: 1.5 + 0.5 * r() }; }); }
  return { D, clamp, smooth, lerp, rng, gauss, mean, shuffle, EYE, NMAX, FLOW, FLOW2, skill, PHASES, pauses, powerFit, EXAMPLE, race, slipPlan, AIM, NL, sigma, landings, WINDS, mixPlan, missOf, SAVE, ebb, DAYS, PLANS, memory, FADE, best, perf, catchPlan };
})();
if (typeof module !== 'undefined') module.exports = R;
