// Rechenkern (auch mit node prüfbar): Lastvielfaches n(t) an Bord, was mit Menschen und Dingen ohne Halt geschieht, Ablauf der Besatzung,
// Zahlen aus den Unfallberichten und Übungsfragen. Im Flugzeug gemessen beschleunigt ein loser Körper mit −n · g: bei n < 0 also nach oben.
const TC = (() => {
  const G = 9.80665, T0 = 4, XCG = 21, XTAIL = 15;                      // Beginn der Böe (s), Schwerpunkt (Station, m), Hebel bis zur hinteren Küche
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const TAILK = 0.35;                                                   // Lehrwert: hinten schwankt die Last um so viel stärker, weil der Rumpf nickt

  /* ---------- Böen: n im Schwerpunkt ---------- */
  const line = (pts, t) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts[pts.length - 1][1]; };
  const wob = (t, s) => (Math.sin(t * 7.3 + s) * 0.5 + Math.sin(t * 11.9 + s * 2.3) * 0.3 + Math.sin(t * 3.1 + s * 0.7) * 0.45) / 1.0;
  const env = (t, a, b) => smooth(t, a, a + 0.8) * (1 - smooth(t, b - 1.5, b));
  const custom = (lo, hold) => { const up = 1 + (1 - lo) * 0.45, r = 0.12 + 0.12 * (1 - lo), a = T0 + r, b = a + hold, c = b + r * 1.7; return [[T0, 1], [a, lo], [b, lo], [c, up], [c + 0.35, up], [c + 0.8, 0.72], [c + 1.3, 1.18], [c + 1.9, 0.92], [c + 2.5, 1.04], [c + 3.2, 1]]; };
  const SQ = [[T0, 1], [T0 + 0.6, 1.35], [T0 + 1.2, -1.5], [T0 + 5.2, 1.5], [T0 + 5.9, 0.9], [T0 + 7, 1.1], [T0 + 9, 0.93], [T0 + 11.5, 1.06], [T0 + 14, 1]];
  const QF = [[T0, 1], [T0 + 0.4, 1.2], [T0 + 1.4, -0.06], [T0 + 1.5, -0.06], [T0 + 2.4, 1.35], [T0 + 3.4, 0.61], [T0 + 4.4, 1.59], [T0 + 5.2, 0.9], [T0 + 6, 1.08], [T0 + 7, 1]];
  const PROF = {
    calm: { n: 'Smooth air', end: 14, f: () => 1 },
    light: { n: 'Light', end: 16, f: t => 1 + 0.26 * wob(t, 1) * env(t, T0, 15) },
    moderate: { n: 'Moderate', end: 16, f: t => 1 + 0.58 * wob(t, 3.4) * env(t, T0, 15) },
    severe: { n: 'Severe', end: 16, p: [[T0, 1], [T0 + 0.35, -0.75], [T0 + 1.0, -0.6], [T0 + 1.5, 1.9], [T0 + 1.9, 1.7], [T0 + 2.5, 0.35], [T0 + 3.1, 1.55], [T0 + 3.8, 0.7], [T0 + 4.6, 1.2], [T0 + 5.6, 0.9], [T0 + 7, 1]] },
    drop: { n: 'A short, hard drop', end: 12, p: [[T0, 1], [T0 + 0.1, -0.7], [T0 + 0.42, -0.7], [T0 + 0.6, 2.35], [T0 + 1.01, 2.35], [T0 + 1.17, 1]] },
    qf: { n: 'QF520', end: 16, p: QF }, sq: { n: 'SQ321', end: 22, p: SQ },
  };
  const profile = o => o.prof === 'custom' ? { n: 'Your gust', end: 14, p: custom(o.lo, o.hold) } : PROF[o.prof];
  const nAt = (o, t) => { const p = profile(o); return p.p ? line(p.p, t) : p.f(t); };
  // Last an der Station X (m ab Nase)
  const ampl = X => 1 + TAILK * clamp((X - XCG) / XTAIL, -1.2, 1.1);
  const nLoc = (o, t, X) => 1 + (nAt(o, t) - 1) * ampl(X);
  const range = o => { let lo = 9, hi = -9; const e = profile(o).end; for (let t = 0; t <= e; t += 0.01) { const n = nAt(o, t); lo = Math.min(lo, n); hi = Math.max(hi, n); } return { lo, hi, dev: Math.max(hi - 1, 1 - lo) }; };
  // Änderung der Last im Schwerpunkt: leicht unter 0.5 g, mässig 0.5 bis 1.0 g, schwer darüber
  const sevOf = d => d < 0.04 ? 0 : d < 0.5 ? 1 : d <= 1 ? 2 : 3, SEVN = ['Smooth', 'Light', 'Moderate', 'Severe'];

  /* ---------- Loser Körper: Höhe h über Sitz oder Boden, oben die Decke (clear) oder der Gurt (slack) ---------- */
  const DT = 1 / 480, ST = 1 / 60;
  function fly(o, q) {
    const X = q.X === undefined ? XCG : q.X, end = profile(o).end, H = [], VV = [], ev = []; let h = 0, v = 0, top = q.slack === undefined || q.slack === null ? q.clear : Math.min(q.slack, q.clear), belt = top < q.clear, k = 0, on = true, from = q.from || 0;
    for (let i = 0; i <= Math.round(end / DT); i++) {
      const t = i * DT; if (i % 8 === 0) { H.push(h); VV.push(v); } const n = nLoc(o, t, X); if (t < from) continue;
      if (h <= 0 && n >= 0 && v <= 0) { h = 0; v = 0; on = true; continue; }
      if (on && n < 0) { on = false; ev.push({ t, k: 'up', v: 0 }); }
      v += -n * G * DT; h += v * DT;
      if (h >= top) { h = top; if (v > 0.15) ev.push({ t, k: belt ? 'belt' : 'ceil', v }); v = belt ? 0 : v > 0.3 ? -0.12 * v : 0; }
      if (h <= 0) { if (v < -0.15) ev.push({ t, k: 'floor', v: -v, n }); h = 0; v = 0; on = true; }
    }
    const hit = k => ev.filter(e => e.k === k).reduce((a, e) => Math.max(a, e.v), 0);
    return { H, V: VV, ev, max: Math.max(...H), ceil: hit('ceil'), floor: hit('floor'), belt: hit('belt'), worst: Math.max(hit('ceil'), hit('floor')), at(t) { const u = clamp(t / ST, 0, H.length - 1), i = Math.min(H.length - 2, Math.floor(u)); return { h: lerp(H[i], H[i + 1], u - i), v: lerp(VV[i], VV[i + 1], u - i) }; }, last(t) { let r = null; for (const e of ev) if (e.t <= t) r = e; return r; } };
  }
  const fall = v => v * v / 2 / G;                                      // gleich schnell wie ein Sturz aus dieser Höhe (m)
  const grade = v => v < 0.35 ? 0 : v < 1 ? 1 : v < 2 ? 2 : 3, GRN = ['No hit', 'Light bump', 'Hard hit', 'Very hard hit'];
  // Weg des Flugzeugs aus der Ruhe heraus (m)
  function drop(o) { const Y = []; let y = 0, v = 0; const end = profile(o).end; for (let i = 0; i <= Math.round(end / DT); i++) { if (i % 8 === 0) Y.push(y); v += (nAt(o, i * DT) - 1) * G * DT; y += v * DT; } return t => { const u = clamp(t / ST, 0, Y.length - 1), i = Math.min(Y.length - 2, Math.floor(u)); return lerp(Y[i], Y[i + 1], u - i); }; }

  /* ---------- Ablauf der Kabinenbesatzung: Aufgaben mit Dauer in Sekunden (Lehrwerte) ---------- */
  const WARN = { exp: { n: 'Expected', s: 'Briefed, 10 min', t: 600 }, lit: { n: 'Little warning', s: 'About 2 min', t: 120 }, imm: { n: 'Imminent', s: 'It starts now', t: 5 } };
  const TASK = {
    pa: { n: 'Belts on, by PA', s: 'All passengers', d: 5 }, hot: { n: 'Hot drinks away', s: 'Pour out and stow', d: 10 }, stow: { n: 'Stow the trolley', s: 'Back to the galley', d: 25 },
    lock: { n: 'Lock the trolley here', s: 'Brakes on', d: 2 }, check: { n: 'Check belts', s: 'Row by row', d: 30 }, gal: { n: 'Secure the galley', s: 'Latches, lavatories', d: 15 },
    jump: { n: 'Your jump seat', s: 'Sit, harness on', d: 15, sit: 1 }, near: { n: 'Nearest free seat', s: 'Sit, belt on', d: 3, sit: 1 }, serve: { n: 'Finish the service', s: 'Three more rows', d: 90 },
  };
  const RIGHT = { exp: ['pa', 'hot', 'stow', 'check', 'gal', 'jump'], lit: ['pa', 'hot', 'stow', 'check', 'gal', 'jump'], imm: ['near'] };
  // Szenenzeit: jede Aufgabe dauert im Bild 2 bis 6 s, die Uhr läuft entsprechend schneller. Nach dem Hinsetzen springt sie bis kurz vor die Böe.
  const sceneD = d => clamp(1.6 + d * 0.16, 2.2, 6.5), GAP = 3;
  function crew(warn, list, wait) {
    const W = WARN[warn].t, seg = []; let c = 0, s = 1, tb = null, sit = null, cut = null;
    for (const k of list) { const q = TASK[k], D = sceneD(q.d); if (c + q.d > W) { const u = (W - c) / q.d; seg.push({ k, s0: s, s1: s + D, c0: c, c1: c + q.d, cut: u }); tb = s + D * u; cut = k; c = W; break; } seg.push({ k, s0: s, s1: s + D, c0: c, c1: c + q.d }); s += D; c += q.d; if (q.sit) { sit = k; break; } }
    if (tb === null && (sit || wait)) tb = s + GAP;
    const done = seg.filter(q => q.cut === undefined).map(q => q.k), clk = t => { if (tb !== null && t >= tb) return W + (t - tb); for (const q of seg) { if (t < q.s0) return q.c0; if (t < q.s1) return lerp(q.c0, q.c1, (t - q.s0) / (q.s1 - q.s0)); } return tb !== null ? lerp(c, W, clamp((t - s) / (tb - s), 0, 1)) : c; };
    // off: Zeit in der Böe = Szenenzeit − off
    return { warn, W, seg, tb, sit, cut, done, clk, next: s, used: c, off: tb === null ? null : tb - T0, end: tb === null ? s : tb + 9, has: k => done.includes(k) };
  }
  function judge(R) {
    const L = [], h = R.has, bad = [];
    if (R.sit) L.push(['ok', 'You are strapped in.']); else { bad.push('you'); L.push(['bad', R.cut ? 'The gust hits you while you stand: «' + TASK[R.cut].n + '» took too long.' : 'You are still standing when the gust hits.']); }
    if (h('stow')) L.push(['ok', 'The trolley is stowed.']); else if (h('lock')) L.push(['mid', 'Brakes stop a trolley from rolling. They do not hold it on the floor.']); else { bad.push('trolley'); L.push([R.warn === 'imm' ? 'mid' : 'bad', 'The trolley is loose in the aisle.']); }
    if (h('hot')) L.push(['ok', 'No hot drinks around.']); else L.push([R.warn === 'imm' ? 'mid' : 'bad', 'Hot coffee flies through the cabin.']);
    if (R.warn !== 'imm') { L.push(h('pa') ? h('check') ? ['ok', 'Passengers are belted and checked.'] : ['mid', 'You asked for belts, but nobody checked them.'] : ['bad', 'Nobody told the passengers.']); if (!h('gal')) L.push(['mid', 'The galley was not secured.']); }
    const good = R.warn === 'imm' ? R.sit === 'near' : R.sit && ['pa', 'hot', 'stow', 'check', 'gal'].every(h);
    return { good: !!good, you: !!R.sit, list: L };
  }
  // Anteil der Fluggäste mit Gurt nach dem Ablauf (Lehrwerte)
  const beltShare = R => R.has('check') ? 1 : R.has('pa') ? 0.85 : 0.6;

  /* ---------- Zahlen: NTSB SS-21/01 (Part 121, 2009 bis 2018) und FAA (schwere Verletzungen je Jahr) ---------- */
  const STAT = { acc: [111, 295], fa: [97, 123], pax: 26, aft: [74, 84], gal: [56, 74], desc: [56, 111], low: [32, 49], belted: [1, 123], leg: [48, 83], legPax: [8, 20], spinePax: [6, 20], conv: [64, 111], cat: [32, 111], mtn: [8, 111], wake: [3, 111], aware: [59, 111] };
  const pct = ([a, b]) => a / b * 100;
  const YEARS = [[2009, 10, 8], [2010, 2, 10], [2011, 3, 15], [2012, 2, 12], [2013, 1, 4], [2014, 0, 6], [2015, 3, 10], [2016, 2, 11], [2017, 1, 12], [2018, 3, 7], [2019, 2, 11], [2020, 0, 5], [2021, 1, 5], [2022, 4, 13], [2023, 3, 17], [2024, 3, 20]];
  const durOf = share => share < 1 / 3 ? 'Occasional' : share <= 2 / 3 ? 'Intermittent' : 'Continuous';

  /* ---------- Übungsfragen: die erste Antwort ist richtig, gemischt wird beim Stellen ---------- */
  const QB = [
    ['ride', 'What load factor is needed for a loose object to lift off the floor?', ['Below 0 g', 'Below 1 g', 'Above 1 g', 'Exactly 1 g'], 'Between 0 and 1 g it only feels lighter. Below zero the cabin floor falls away faster than the object.'],
    ['ride', 'A passenger without a belt "flies" to the ceiling in severe turbulence. What really happens?', ['The aircraft is pushed down faster than the passenger falls', 'The passenger is pushed up by the airflow', 'The cabin pressure lifts the passenger', 'The seat springs throw the passenger up'], 'Nothing pushes the person up. The cabin accelerates downwards and the ceiling comes to the person.'],
    ['ride', 'The load factor at the centre of gravity changes from 1 g to 0.3 g and back to 1.6 g. How is this turbulence classified?', ['Moderate', 'Light', 'Severe', 'Extreme'], 'The largest change is 0.7 g. Between 0.5 and 1.0 g is moderate.'],
    ['ride', 'Occupants are forced violently against their belts and walking is impossible. Which intensity is this?', ['Severe', 'Light', 'Moderate', 'Light chop'], 'In moderate turbulence there is a definite strain against the belt and walking is difficult, but not impossible.'],
    ['ride', 'What describes "chop"?', ['Rapid bumps without appreciable changes of altitude or attitude', 'Large and abrupt changes of altitude', 'Turbulence below 1,000 ft', 'A loss of control for a moment'], 'Chop is rhythmic and fast, like a boat on small waves. It can be light or moderate.'],
    ['ride', 'Turbulence is felt for about half of the time. Which word belongs in the report?', ['Intermittent', 'Occasional', 'Continuous', 'Isolated'], 'Occasional is less than one third of the time, intermittent one third to two thirds, continuous more than two thirds.'],
    ['ride', 'Why should the seat belt be tight and low across the hips?', ['With slack the body gains speed before the belt catches it', 'A tight belt lowers the load factor', 'A loose belt opens by itself', 'It is only for comfort'], 'The longer the way to the belt, the faster the body is when it stops.'],
    ['ride', 'Which part of the cabin has the most injured cabin crew?', ['The aft galley', 'The forward galley', 'The rows over the wing', 'The cockpit'], 'NTSB: 74 of 84 injuries with a known place were in the aft cabin, 56 of them in the aft galley.'],
    ['num', 'Who suffers most serious turbulence injuries on airliners?', ['Cabin crew', 'Passengers in window seats', 'Pilots', 'Children'], 'NTSB 2009 to 2018: 97 of 123 seriously injured people were flight attendants, about 79 %.'],
    ['num', 'In which phase do most turbulence accidents happen?', ['Descent and approach', 'Take-off', 'The middle of the cruise', 'Taxi'], 'About half of the accidents. The aircraft passes the clouds while the crew tidies up the cabin.'],
    ['num', 'How many of the 123 seriously injured people were documented as wearing a belt?', ['1', '31', '62', '97'], 'A fastened belt is by far the best protection.'],
    ['num', 'Which source of turbulence was present in most of these accidents?', ['Convection', 'Clear-air turbulence', 'Mountain waves', 'Wake turbulence'], 'Convection 58 %, clear air 29 %, mountain waves 7 %, wake 3 %.'],
    ['num', 'Which injury is most common among cabin crew in turbulence?', ['Legs and feet', 'Hands', 'Eyes', 'Ribs'], '48 of 83: they are thrown up and land on their feet while the floor comes up.'],
    ['crew', 'Severe turbulence starts without warning. You are cabin crew in the aisle. What do you do first?', ['Sit down on the nearest seat and fasten the belt', 'Return to your jump seat at the door', 'Check the belts of the passengers', 'Push the trolley to the galley'], 'Personal safety first. No checks, and things are secured only if this does not delay sitting down.'],
    ['crew', 'Turbulence is expected in 20 minutes. What belongs in the briefing of the cabin crew?', ['Time, strength, duration, tasks and the all-clear signal', 'Only the name of the SIGMET', 'Only the new cruising level', 'The fuel on board'], 'The crew can then plan the service and knows when it is over.'],
    ['crew', 'There are about two minutes until the turbulence. What does the cabin crew do?', ['Stow the service, check the cabin, sit down, report to the pilots', 'Sit down at once and leave all trolleys', 'Finish the service first', 'Open the galley for more space'], 'Little warning still leaves time to stow and to check. Then the senior cabin crew member reports.'],
    ['crew', 'A trolley stands in the aisle with its brakes on. What do the brakes do in negative g?', ['Nothing: the trolley lifts off the floor', 'They hold it on the floor', 'They open the doors of the trolley', 'They lower its mass'], 'Brakes work through the wheels on the floor. Only the galley latches hold it.'],
    ['crew', 'Why is it not enough to switch on the seat belt sign in a hurry?', ['Many do not notice it, a clear announcement works faster', 'The sign works only on the ground', 'The sign is only for the cabin crew', 'It switches off by itself'], 'Sign and announcement together. The announcement also tells the cabin crew to sit down.'],
    ['crew', 'The shaking has stopped. When may the cabin crew get up?', ['After the all-clear from the pilots', 'As soon as a passenger calls', 'After one minute', 'When the coffee has cooled'], 'The next gust may follow. The pilots know the weather ahead.'],
    ['crew', 'How is an infant on the lap of an adult secured under EASA rules?', ['With a supplementary loop belt or another restraint device', 'Together with the adult under one belt', 'By holding it firmly', 'Not at all in the cruise'], 'Arms cannot hold a child in severe turbulence. An own seat with a child restraint device is safer.'],
    ['fd', 'Severe turbulence in the cruise. What do the pilots of an Airbus do with the autopilot?', ['Keep it on as long as it works properly', 'Switch it off at once', 'Switch it off and on every minute', 'Use it only with the rudder'], 'Fighting each gust by hand makes the loads worse.'],
    ['fd', 'Which speed is flown in severe turbulence?', ['The turbulence penetration speed from the QRH', 'VMO', 'Minimum clean speed', 'The landing speed'], 'It keeps margin to the stall and to the structural limits.'],
    ['fd', 'The altitude varies by 200 ft in severe turbulence. What is right?', ['Hold the attitude smoothly and accept the variation', 'Correct each change at once with large inputs', 'Use full rudder', 'Extend the landing gear'], 'Chasing the altitude adds load to the gusts.'],
    ['fd', 'What must be done after flying through severe turbulence?', ['Report it and write it in the technical log', 'Nothing if nobody is hurt', 'Only inform the passengers', 'Only inform the caterer'], 'Others need the warning, and the aircraft must be inspected before the next flight.'],
  ];
  const QBANK = QB.map(([type, q, a, why]) => ({ type, q, a, why }));
  function question(rnd, type, not) { const L = QBANK.filter(q => (!type || q.type === type) && q.q !== not), z = L[Math.floor(rnd() * L.length)], ix = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ix[i], ix[j]] = [ix[j], ix[i]]; } return { type: z.type, q: z.q, a: ix.map(i => z.a[i]), c: ix.indexOf(0), why: z.why }; }
  return { G, T0, XCG, TAILK, clamp, lerp, smooth, PROF, profile, nAt, nLoc, ampl, range, sevOf, SEVN, fly, fall, grade, GRN, drop, WARN, TASK, RIGHT, crew, judge, beltShare, STAT, pct, YEARS, durOf, QBANK, question };
})();
if (typeof module !== 'undefined') module.exports = TC;
