// Rechenkern: Blickfolgen im Cockpit, wann eine Abweichung angesehen und wann sie bemerkt wird, Flugprofil mit Anfälligkeit,
// Flug 214, Studien und die Pläne der drei Versuche. Ohne Bild und ohne Browser prüfbar (../pruefen.js).
const R = (function () {
  const D = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const lerp = (a, b, u) => a + (b - a) * u;
  const rng = seed => { let s = (seed * 7919) % 2147483647 || 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const EYE = [18.35, 4.685, -0.56];                                    // Augpunkt des Kapitäns im A321neo-Modell

  /* ---------- Blickziele ---------- */
  const AOI = { spd: 'Speed', path: 'Flight path', alt: 'Height and sink rate', fma: 'Modes', nd: 'Map', eng: 'Engines', mcdu: 'Flight computer', out: 'Outside' };
  /* ---------- Endanflug im Lehrmodell: Soll 140 kt; ab T0 fehlt Schub, das Tempo fällt ---------- */
  const VT = 140, T0 = 10, RATE = 0.7, TEND = 46, LIMIT = 5, REACT = 1.5;
  // tn: Zeit, zu der jemand es sagt; REACT s später kommt Schub
  function speed(t, tn) { const fix = tn === null || tn === undefined ? 1e9 : tn + REACT; if (t <= T0) return VT; const low = VT - RATE * (Math.min(t, fix) - T0); return t <= fix ? low : Math.min(VT, low + 1.6 * (t - fix)); }
  // Blickmuster der beiden: [Ziel, Dauer s], reihum
  const LOOP = { good: [['path', 0.9], ['spd', 0.6], ['path', 0.7], ['alt', 0.7], ['out', 1.1], ['spd', 0.6], ['fma', 0.6], ['path', 0.8], ['nd', 0.7], ['spd', 0.5], ['eng', 0.6], ['alt', 0.6]],
    pf: [['out', 1.6], ['path', 1.0], ['alt', 0.6], ['out', 1.3], ['path', 0.8], ['nd', 0.6]] };
  // kind: good vergleicht mit dem Sollwert; blank gleiche Blicke ohne Vergleich; stuck Kopf im Flugrechner; both beide; split einer rechnet, einer fliegt; rate Abstand zwischen zwei Blicken aufs Tempo
  const KINDS = { good: 'Look and compare', blank: 'Look only', stuck: 'Stuck on one task', both: 'Both heads down', split: 'One down, one up', rate: 'Your interval' };
  const HD = [7, 38];                                                   // so lange steckt der Kopf im Flugrechner
  function gaze(kind, who, every) {                                     // who: 1 Pilot Monitoring, 0 Pilot Flying
    const L = []; let t = 0, i = 0; const put = (k, d) => { L.push({ k, t, d: Math.min(d, TEND - t) }); t += d; };
    const down = who ? kind === 'stuck' || kind === 'both' || kind === 'split' : kind === 'both', P = who || kind === 'split' ? LOOP.good : LOOP.pf;
    if (kind === 'rate' && who) { const O = LOOP.good.filter(x => x[0] !== 'spd'); const c = T0 + LIMIT / RATE - 0.7; let nx = c % every; while (t < TEND - 1e-6) { if (t >= nx - 1e-6) { put('spd', 0.6); nx += every; } else { const [k, d] = O[i++ % O.length]; put(k, Math.min(d, Math.max(0.05, nx - t))); } } return L; }
    while (t < TEND - 1e-6) { if (down && t >= HD[0] && t < HD[1]) { put('mcdu', HD[1] - t); continue; } const [k, d] = P[i++ % P.length]; put(k, d); }
    return L;
  }
  const at = (L, t) => { let a = L[0]; for (const f of L) { if (f.t > t + 1e-9) break; a = f; } return a; };
  // bemerkt wird am Ende eines Blicks aufs Tempo, wenn die Abweichung die Schwelle des Betrachters erreicht (Lehrwerte)
  const SEE = { compare: LIMIT, blank: 18 };
  function run(kind, every) {
    const F = [gaze(kind, 0, every), gaze(kind, 1, every)]; let tn = null, by = -1; const T = kind === 'blank' ? SEE.blank : SEE.compare;
    F.forEach((L, w) => { if (!w && kind !== 'split') return; for (const f of L) { const e = f.t + f.d; if (f.k === 'spd' && VT - speed(f.t, null) >= T && f.d > 0.3 && (tn === null || e < tn)) { tn = e; by = w; break; } } });
    const over = T0 + LIMIT / RATE, stop = tn === null ? TEND : tn, seen = F[1].filter(f => f.k === 'spd' && f.t >= over && f.t + f.d < stop - 1e-6).length;
    return { kind, F, tn, by, over, seen, end: TEND, lost: VT - speed(tn === null ? TEND : tn + REACT, tn), low: tn === null ? VT - speed(TEND, null) : VT - speed(tn + REACT, tn) };
  }
  // Blickzeit je Ziel bis t
  function dwell(L, t) { const o = {}; for (const k in AOI) o[k] = 0; for (const f of L) if (f.t < t) o[f.k] += Math.min(f.d, t - f.t); return o; }

  /* ---------- Flugprofil: wie anfällig ist der Flugweg gerade? Stufen nach dem Leitfaden der Flight Safety Foundation 2014 ---------- */
  // [Ende in % der Strecke, Höhe am Ende ft, Stufe 0…2, Name, Grund]
  const SEG = [
    [4, 0, 0, 'Parked, brakes set', 'Nothing moves'], [10, 0, 1, 'Taxi', 'Time to react is shorter'], [17, 5000, 2, 'Take-off and first climb', 'Close to the ground, speed and flaps change'],
    [19, 6000, 2, 'Last 1,000 ft', 'About to level off'], [25, 6000, 1, 'Level below 10,000 ft', 'Busy airspace'], [36, 34000, 1, 'Climb', 'The height is changing'], [38, 35000, 2, 'Last 1,000 ft', 'About to level off'],
    [60, 35000, 0, 'Cruise', 'Stable path, plenty of time'], [73, 11000, 1, 'Descent', 'The height is changing'], [75, 10000, 2, 'Last 1,000 ft', 'About to level off'], [79, 10000, 1, 'Level at 10,000 ft', 'Only a short pause'],
    [84, 4000, 1, 'Descent', 'The height is changing'], [88, 3000, 2, 'Turn and slow down', 'Direction, speed and flaps change'], [96, 0, 2, 'Approach and landing', 'Close to the ground'], [100, 0, 1, 'Taxi in', 'Time to react is shorter'],
  ];
  const LEVEL = ['Low', 'Medium', 'High'], GAP = [1.7, 0.75, 0.32];     // Abstand der Blickmarken in % der Strecke (Lehrwerte)
  function prof(u) { u = clamp(u, 0, 100); let a = 0, h = 0; for (const s of SEG) { if (u <= s[0] + 1e-9) { const f = (u - a) / (s[0] - a); return { u, h: s[3] === 'Take-off and first climb' ? s[1] * Math.pow(f, 1.25) : lerp(h, s[1], f), lv: s[2], n: s[3], why: s[4], u0: a, u1: s[0] }; } a = s[0]; h = s[1]; } }
  // Versuch «Now or later»: a: now = beiläufig möglich, pm = nur der Überwachende, schnell, wait = später. ess: nötig, urg: eilt
  const TASKS = [
    { u: 48, s: 'Eat your lunch.', ess: 0, urg: 0, why: 'Stable cruise with plenty of time. One of you eats while the other one watches.' },
    { u: 90, s: 'ATC gives a new tower frequency.', ess: 1, urg: 1, why: 'It cannot wait. The pilot monitoring does it, short, and the pilot flying keeps looking at the flight path.' },
    { u: 37.4, s: 'Tidy up the flight documents. 600 ft to go to your cruising level.', ess: 0, urg: 0, why: 'Both pilots watch the level-off. The paper has hours of time.' },
    { u: 30, s: 'Enter the new route that ATC has just cleared.', ess: 1, urg: 0, why: 'Needed for the flight path, so do it now: one types, the other one watches. Both check the result before it is activated.' },
    { u: 68, s: 'Make a passenger announcement about the weather in Nice.', ess: 0, urg: 0, why: 'In the descent only necessary work is done. This one belongs in the cruise.' },
    { u: 55, s: 'Brief the approach.', ess: 1, urg: 0, why: 'Now is the best moment. Crews who briefed only after the top of descent made more errors later.' },
    { u: 86, s: 'Reprogramme the flight computer for a nicer arrival.', ess: 0, urg: 0, why: 'Turning, slowing down, flaps moving: nobody has a head to spare. Fly the simple way.' },
    { u: 14, s: 'Engine fire warning.', ess: 1, urg: 1, why: 'Time-critical, so it is dealt with. But the pilot flying keeps flying, and the pilot monitoring works on the drill.' },
  ];
  const right = t => { const l = prof(t.u).lv; return l === 2 ? (t.ess && t.urg ? 'pm' : 'wait') : l === 1 ? (t.ess ? 'pm' : 'wait') : 'now'; };

  /* ---------- Flug 214, San Francisco, 6.7.2013: Werte aus dem Bericht NTSB AAR-14/01, t in s ab 1126:54.9 ---------- */
  // [t, Radiohöhe ft, kt, weisse PAPI-Lampen]
  const SFO = [[0, 1000, 150.5, 4], [19.9, 500, 136.7, 3], [20.2, 495, 135.9, 3], [24.9, 404, 134, 2], [28.4, 344, 130.5, 2], [36.1, 219, 121.9, 0], [37.4, 198, 120.4, 0], [38.7, 180, 117.6, 0], [44.4, 124, 113.9, 0], [47.9, 90, 109.8, 0], [51.5, 46, 103.6, 0], [52.9, 29, 103.8, 0], [55.4, 5, 105.5, 0]];
  const SAID = [[24.9, '“On glide path, sir”'], [38.7, '“It\'s low”'], [47.9, '“Speed”'], [52.9, '“Go around”']], SFT = 137, SFE = 55.4, SFL = 20.2;
  function sfo(t) { t = clamp(t, 0, SFE); let i = 0; while (i < SFO.length - 2 && t >= SFO[i + 1][0]) i++; const a = SFO[i], b = SFO[i + 1], u = clamp((t - a[0]) / (b[0] - a[0]), 0, 1); return { t, h: lerp(a[1], b[1], u), kt: lerp(a[2], b[2], u), papi: t >= b[0] ? b[3] : a[3], said: SAID.filter(s => s[0] <= t + 1e-6).pop() || null }; }

  /* ---------- Studien ---------- */
  const DEV = [['Monitoring', 391, 22], ['Checklists', 194, 28], ['Other procedures', 314, 111]];   // Dismukes und Berman 2010: Abweichungen auf 60 Flügen, davon bemerkt
  const MIS = [['Callout late or missing', 211], ['Check left out', 113], ['Aircraft not watched', 67]];
  const WHEN = [['Busy with something else', 89], ['Climb, descent or approach', 75], ['Typing into the FMS', 30]];   // 200 Meldungen (Sumwalt u. a.)

  /* ---------- Versuch «You are the monitor»: 4 Anzeigen, je Runde 5 Abweichungen ---------- */
  const WATCH = { spd: { n: 'Speed', ok: '140', call: '“Speed!”' }, path: { n: 'Path', ok: 'centred', call: '“Glide slope!”' }, sink: { n: 'Sink rate', ok: '700', call: '“Sink rate!”' }, fma: { n: 'Modes', ok: 'SPEED · G/S · LOC', call: '“Check modes!”' } };
  const WK = Object.keys(WATCH), WT = 75, HOLD = 14;                    // Rundendauer; so lange bleibt eine Abweichung, dann hilft der PF selbst
  function monPlan(seed) {
    const r = rng(seed); let ks = shuffle(WK, r); ks.push(ks[(r() * 3) | 0]); return ks.map((k, i) => ({ k, t: 6 + i * 13 + r() * 2.6, s: r() < 0.5 && k !== 'sink' ? 1 : -1 }));
  }
  // Grösse der Abweichung, 1 = Grenze erreicht (5 kt, halber Punkt, 1000 ft/min); Betriebsart springt sofort
  const grow = (e, t) => t < e.t ? 0 : e.k === 'fma' ? 1.6 : (t - e.t) / 4;
  const crossed = e => e.k === 'fma' ? e.t : e.t + 4;
  // looks: [{ k, t0, t1 }], calls: [{ k, t }]
  function monScore(P, looks, calls) {
    const ev = P.map(e => { const a = crossed(e), z = e.t + HOLD, c = calls.find(q => q.k === e.k && q.t >= e.t + (e.k === 'fma' ? 0 : 2) && q.t <= z), end = c ? c.t : z, L = looks.filter(l => l.k === e.k && l.t1 > a && l.t0 < end), first = L.length ? Math.max(a, L[0].t0) : null; return { k: e.k, t: e.t, a, hit: c ? Math.max(0, c.t - a) : null, first: first === null ? null : first - a, looks: L.length, blind: !c && L.length > 0 }; });
    const fa = calls.filter(q => !P.some(e => q.k === e.k && q.t >= e.t && q.t <= e.t + HOLD + 1)).length, H = ev.filter(e => e.hit !== null); return { ev, fa, hit: H.length, n: ev.length, mean: H.length ? H.reduce((s, e) => s + e.hit, 0) / H.length : null, seen: ev.filter(e => e.blind).length, never: ev.filter(e => e.hit === null && !e.looks).length };
  }
  // Nebenaufgabe: Wegpunkt mit der Freigabe vergleichen
  const WPT = ['LIVEN', 'RAMOX', 'TOLVA', 'KERIN', 'BASUR', 'MOPAN', 'GOLKE', 'SUVEX', 'DITON', 'PERAK'];
  function fmsTask(i, seed) { const r = rng(seed * 31 + i * 7 + 3), w = shuffle(WPT, r).slice(0, 3); return { ask: w[(r() * 3) | 0], a: w }; }

  /* ---------- Versuch «Say it»: derselbe Anflug, vier Stufen ---------- */
  const SAY = [
    { kt: 134, h: 900, st: 'Speed 134, target 140. The captain flies and looks outside.', a: [['“Speed, six knots slow.”', 1], ['“Everything all right?”', 0, 'A question without a fact. The captain says yes and flies on.'], ['“It is windy today, isn\'t it?”', 0, 'A hint. The captain takes it as small talk.']], ok: 'What is off, and by how much. That is what the captain needs. But this time nothing happens.' },
    { kt: 131, h: 760, st: 'No answer, no thrust. Speed 131.', a: [['Wait, the captain must have heard it', 0, 'Heard is not done. No answer and no change means: say it again, stronger.'], ['“Captain, speed nine knots slow. Add thrust.”', 1], ['“Hm, the speed …”', 0, 'Half a sentence is easy to miss.']], ok: 'Name, fact, and what to do. A little thrust comes, but not enough.' },
    { kt: 128, h: 480, st: 'Speed 128, twelve below target, below 500 ft.', a: [['“Speed, twelve slow.”', 0, 'Correct, but too late for correcting. This approach is no longer stable.'], ['Say nothing now, the landing is close', 0, 'The lower you are, the less time is left. Silence is the worst choice.'], ['“Unstable. Go around!”', 1]], ok: 'An unstable approach ends in a go-around. Either pilot may call it. Suppose the captain still does not react.' },
    { kt: 124, h: 330, st: 'Go-around called twice. No reaction. Speed 124.', a: [['“I have control”, and fly the go-around', 1], ['Call it a third time', 0, 'Two calls without any reaction: treat the pilot as unable to act.'], ['Call the cabin crew', 0, 'Later. First somebody has to fly.']], ok: 'Take over clearly, with the words everybody knows. Then climb, and sort out the reason up there.' },
  ];

  return { D, clamp, smooth, lerp, rng, shuffle, EYE, AOI, VT, T0, RATE, TEND, LIMIT, REACT, speed, KINDS, HD, gaze, at, SEE, run, dwell, SEG, LEVEL, GAP, prof, TASKS, right, SFO, SAID, SFT, SFE, SFL, sfo, DEV, MIS, WHEN, WATCH, WK, WT, HOLD, monPlan, grow, crossed, monScore, fmsTask, SAY };
})();
if (typeof module !== 'undefined') module.exports = R;
