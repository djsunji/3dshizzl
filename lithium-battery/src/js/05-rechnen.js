// Rechenkern: Zellen, die sich gegenseitig aufheizen, Abläufe in Kabine und Cockpit, Regeln für die Mitnahme, Fragen.
// Ohne Browser prüfbar (../pruefen.js). Zeit in Sekunden, Temperatur in °C, Energie in Wh und J.
const LB = (function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- Geräte: Zahl der Zellen und Energie (typische Werte) ---------- */
  const DEV = {
    phone: { n: 'Phone', cells: 1, wh: 15, mah: 4000 }, tablet: { n: 'Tablet', cells: 2, wh: 30, mah: 8100 },
    bank: { n: 'Power bank', cells: 4, wh: 74, mah: 20000 }, laptop: { n: 'Laptop', cells: 6, wh: 60, mah: 16200 },
  };
  const wh = (mah, v) => mah * (v || 3.7) / 1000;

  /* ---------- Durchgehen einer Zelle und Übergreifen auf die Nachbarn ----------
     Jede Zelle ist eine Wärmekapazität C. Ab T_SELF heizt sie sich selbst, ab T_RUN geht sie durch und gibt in BURN Sekunden ihre Wärme ab. */
  const TA = 24, T_SELF = 90, T_SEP = 130, T_RUN = 170, BURN = 5, RISE = 640, DT = 0.1, TMAX = 900;
  const heat = soc => 0.1 + 0.9 * Math.pow(soc, 1.2);           // Anteil der Wärme je nach Ladung
  // o: { dev, soc 0…1, trig: 'short'|'crush'|'over', acts: [[t, 'halon'|'water'|'glass'|'ice'|'cover'|'dunk']] }
  function sim(o) {
    const D = DEV[o.dev], n = D.cells, C = 4.8 * D.wh / n, h = heat(o.soc), T = new Array(n).fill(TA), on = new Array(n).fill(null), acts = (o.acts || []).slice().sort((a, b) => a[0] - b[0]);
    const S = [], steps = Math.round(TMAX / DT); let W = 0, wet = 0, bag = 0, ice = 0, dunk = 0, hal = -99, ai = 0, sm = 0, fl = 0, tm = TA, steam = 0;
    const HEATR = { short: 5.2, over: 1.45, crush: 0 }[o.trig], t0 = o.trig === 'crush' ? 6 : 4;
    for (let k = 0; k <= steps; k++) {
      const t = k * DT;
      while (ai < acts.length && acts[ai][0] <= t) { const a = acts[ai++][1]; if (a === 'halon') hal = t; else if (a === 'water') { W += 390e3; ice = bag = 0; } else if (a === 'glass') { W += 16e3; } else if (a === 'ice') ice = 1; else if (a === 'cover') bag = 1; else if (a === 'dunk') dunk = 1; }
      const gas = t - hal >= 0 && t - hal < 25, q = new Array(n).fill(0); let vent = 0, burn = 0, st = 0;
      for (let i = 0; i < n; i++) {
        if (on[i] === null) {
          if (T[i] > T_SELF) q[i] += C * 0.16 * h * smooth(T[i], T_SELF, 150);
          if (i === 0 && t > t0) { if (HEATR) q[i] += C * HEATR * Math.min(1, 0.35 + o.soc); else T[i] = Math.max(T[i], T_RUN); }
          if (T[i] > 118) vent += 0.16 * smooth(T[i], 118, 165);
          if (T[i] >= T_RUN) on[i] = t;
        }
        if (on[i] !== null) { const u = t - on[i]; if (u < BURN) { q[i] += C * RISE * h / BURN; vent += 1 * (0.45 + 0.55 * h); burn += h; } else { const d = Math.exp(-(u - BURN) / 16); vent += 0.75 * d * (0.4 + 0.6 * h); burn += h * smooth(d, 0.28, 0.9) * (u < 40 ? 1 : 0); } }
      }
      // Wärme zu den Nachbarn und nach aussen
      const fire = !gas && !dunk && burn > 0.22 ? burn : 0;
      for (let i = 0; i < n; i++) {
        const G = C * 0.0062 * (fire > 0 ? 1.25 : 1) * (ice || bag ? 1.15 : 1); if (i > 0) { const f = G * (T[i - 1] - T[i]); q[i] += f; q[i - 1] -= f; }
      }
      wet = W > 0 || dunk ? 1 : 0; const open = ice || bag ? 0.0005 : gas ? 0.0032 : 0.0016;
      for (let i = 0; i < n; i++) { let l = C * open * (T[i] - TA); if (dunk) l += C * 0.4 * (T[i] - TA - 4); else if (W > 0 && T[i] > 45) { const c = Math.min(W, C * 0.2 * (T[i] - 40) * DT); W -= c; l += c / DT; if (T[i] > 100) st += c / DT; } q[i] -= l; }
      for (let i = 0; i < n; i++) T[i] += q[i] * DT / C;
      const water = wet && !dunk ? 0.35 : dunk ? 0.05 : 1, vis = vent * water * (bag ? 0.45 : 1) * (gas ? 1.15 : 1) * (0.35 + 0.65 * Math.sqrt(D.wh / 74 / n * 4));
      sm += (vis - sm) * Math.min(1, DT / 0.8); fl += (Math.min(1.6, fire * (wet ? 0.35 : 1) * (bag ? 0.4 : 1)) - fl) * Math.min(1, DT / 0.5); steam += (Math.min(1, st / 9000) - steam) * Math.min(1, DT / 0.7);
      tm = Math.max(tm, ...T); if (k % 5 === 0) S.push({ t, T: T.slice(), sm, fl, st: steam, wet, W, gas, ice, bag, dunk });
    }
    const lost = on.filter(v => v !== null).length, end = on.reduce((a, b) => b === null ? a : Math.max(a, b), 0);
    let cool = null; for (let i = S.length - 1; i >= 0; i--) { if (Math.max(...S[i].T) > 50) { cool = i + 1 < S.length ? S[i + 1].t : null; break; } }
    const at = t => { const u = clamp(t / (DT * 5), 0, S.length - 1), i = Math.floor(u), j = Math.min(S.length - 1, i + 1), f = u - i, a = S[i], b = S[j]; return { t, T: a.T.map((v, k) => lerp(v, b.T[k], f)), sm: lerp(a.sm, b.sm, f), fl: lerp(a.fl, b.fl, f), st: lerp(a.st, b.st, f), wet: a.wet, gas: a.gas, ice: a.ice, bag: a.bag, dunk: a.dunk, on: on.map(v => v !== null && v <= t ? t - v : null), lost: on.filter(v => v !== null && v <= t).length }; };
    return { S, at, on, lost, n, tm, end, cool, C, dev: o.dev };
  }

  /* ---------- Abläufe: Aufgaben mit Dauer, Person und Vorbedingung ---------- */
  const WAIT = 12, SKIP = 588;                                   // 12 s im Bild stehen für 10 Minuten Abkühlen
  const PLACE = {
    seat: { n: 'On a seat', dev: 'phone', X: 20.35, y: 4.03, z: 0.49, src: 'Unplug the phone', srcS: 'Seat power off, cable out' },
    bin: { n: 'In an overhead bin', dev: 'bank', X: 20.2, y: 4.86, z: 0.86, src: 'Feel the bin, open a gap', srcS: 'Back of the hand, then a few cm' },
    mech: { n: 'Jammed in a seat', dev: 'phone', X: 20.6, y: 3.99, z: 0.5, src: 'Nobody moves the seat', srcS: 'Seat power off, passenger gets up' },
  };
  const CAB = [
    { k: 'call', n: 'Call for help', s: 'Shout, ring, point at two people', d: 3, who: 'ff', need: [] },
    { k: 'ext', n: 'Get extinguisher and smoke hood', s: 'The nearest one', d: 9, who: 'ff', need: ['call'] },
    { k: 'pax', n: 'Move the passengers away', s: 'Several rows, low and calm', d: 13, who: 'as', need: ['call'] },
    { k: 'com', n: 'Tell the pilots', s: 'Where, what, how bad, how much smoke', d: 14, who: 'co', need: ['call'] },
    { k: 'src', n: 'Source', s: '', d: 4, who: 'ff', need: ['ext'] },
    { k: 'halon', n: 'Discharge the extinguisher', s: 'At the base of the flames', d: 7, who: 'ff', need: ['src'] },
    { k: 'water', n: 'Pour water on it', s: 'Or any drink without alcohol', d: 14, who: 'as', need: ['halon'] },
    { k: 'wait', n: 'Leave it and watch', s: '10 to 15 minutes, do not touch', d: WAIT, who: 'ff', need: ['water'] },
    { k: 'store', n: 'Put it in water, in a lavatory', s: 'Gloves on, container full of water', d: 14, who: 'ff', need: ['wait'] },
    { k: 'watch', n: 'Guard it until landing', s: 'One crew member, reports to the pilots', d: 6, who: 'as', need: ['store'] },
  ];
  const DECK = [
    { k: 'mask', n: 'Oxygen masks and goggles', s: '100 %, both pilots', d: 5, who: 'all', need: [] },
    { k: 'fly', n: 'Split the work', s: 'One flies, the one near the fire fights it', d: 4, who: 'all', need: ['mask'] },
    { k: 'power', n: 'Cut the power', s: 'Unplug the tablet', d: 3, who: 'ff', need: ['fly'] },
    { k: 'cabin', n: 'Call the cabin crew', s: 'Container, water, gloves', d: 6, who: 'pf', need: ['fly'] },
    { k: 'divert', n: 'MAYDAY and turn to an airport', s: 'Nearest suitable one', d: 9, who: 'pf', need: ['fly'] },
    { k: 'halon', n: 'Discharge the extinguisher', s: 'At the base of the flames', d: 6, who: 'ff', need: ['power'] },
    { k: 'water', n: 'Cool it with water', s: 'Pour slowly, away from the panels', d: 11, who: 'ff', need: ['halon'] },
    { k: 'out', n: 'Out of the cockpit', s: 'In a container full of water', d: 14, who: 'cc', need: ['water', 'cabin'] },
    { k: 'air', n: 'Clear the smoke', s: 'With the smoke removal checklist', d: 10, who: 'pf', need: ['halon', 'divert'] },
  ];
  const TRAPS = {
    cab: [{ k: 'ice', n: 'Pack ice around it', s: 'From the galley', w: 'Ice and blankets keep the heat in, and the next cell can go. Use liquid.' }, { k: 'grab', n: 'Pick it up and run', s: 'To the lavatory', w: 'Never move a device that smokes or burns. It can flare up in your hands.' }],
    deck: [{ k: 'win', n: 'Throw it out of the window', s: 'Quick and final', w: 'The windows cannot be opened in a pressurised aircraft, and you must not carry a burning device.' }, { k: 'door', n: 'Leave the door wide open', s: 'So that the smoke leaves', w: 'Smoke would fill the cabin, and the cockpit would be open. Open the door only to hand the device over.' }],
  };
  const listOf = sc => (sc === 'cab' ? CAB : DECK), T0 = 22;       // Entdeckt nach 22 s
  // Kann k jetzt beginnen? Sonst der Grund
  function early(sc, done, k) {
    const L = listOf(sc), q = L.find(x => x.k === k), miss = q.need.filter(n => !done.includes(n)); if (!miss.length) return null; const m = miss[0];
    const W = {
      cab: { call: 'First call for help. Nobody can do this alone.', ext: 'You need the extinguisher and the smoke hood first.', src: 'First deal with the place itself.', halon: 'Knock the flames down first. Then the water can reach the battery.', water: 'It is still hot. Cool it with water first.', wait: 'Too early. The battery can flare up again while you carry it.', store: 'First it must lie in water.' },
      deck: { mask: 'Oxygen first. A pilot who breathes smoke is out within minutes.', fly: 'Somebody has to fly. Split the work first.', power: 'Unplug it first, or the charger keeps feeding the fire.', halon: 'Flames first, then the rest.', water: 'Halon does not cool. Cool the battery before anybody carries it.', cabin: 'Nobody is there to take it. Call the cabin crew.', divert: 'Turn towards an airport first. Clearing the smoke is a job for the way.' },
    }; return W[sc][m];
  }
  // Startzeiten: frei gewählte Reihenfolge ab Zeitpunkt; ohne H alles so früh wie möglich («Show me»)
  function plan(sc, late) { const L = listOf(sc), st = {}, free = {}; const end = k => st[k] + L.find(q => q.k === k).d; for (const q of L) { let t = T0 + (late || 0); for (const n of q.need) t = Math.max(t, end(n) + 0.5); const A = q.who === 'all' ? ['ff', 'pf'] : [q.who]; for (const a of A) t = Math.max(t, free[a] || 0); st[q.k] = t; for (const a of A) free[a] = t + q.d + 0.5; } return st; }
  function startFor(sc, st, k, now) { const L = listOf(sc), D = x => L.find(q => q.k === x), q = D(k); let t = now + 0.2; for (const n of q.need) t = Math.max(t, st[n] + D(n).d); for (const j in st) { const p = D(j); if (p.who === q.who || p.who === 'all' || q.who === 'all') t = Math.max(t, st[j] + p.d); } return t; }
  const clkOf = st => t => st.wait === undefined || t < st.wait ? t : t < st.wait + WAIT ? t + (t - st.wait) / WAIT * SKIP : t + SKIP;   // Uhr im Bild → wahre Zeit

  // Szene rechnen: Batterie, Rauch im Raum, Sicht, Rauch in den Lungen der Piloten
  function scene(o) {
    const sc = o.sc, st = o.st, dev = sc === 'cab' ? PLACE[o.place].dev : 'tablet', acts = [], t1 = 14, clk = clkOf(st), L = listOf(sc);
    if (st.halon !== undefined && o.no !== 'halon') acts.push([clk(st.halon + 1.5), 'halon']); if (st.water !== undefined && o.no !== 'water') acts.push([clk(st.water + 2), 'water']);
    const dk = sc === 'cab' ? 'store' : 'out'; if (st[dk] !== undefined) acts.push([clk(st[dk] + (sc === 'cab' ? 5 : 7)), 'dunk']);
    const B = sim({ dev, soc: 0.9, trig: 'crush', acts: acts.map(([t, k]) => [t - t1, k]) }); const R = [], tau = sc === 'cab' ? 150 : 75, k = sc === 'cab' ? 0.016 : 0.045; let a = 0, dose = 0, pk = 0;
    const maskT = sc === 'deck' && st.mask !== undefined ? clk(st.mask + 3) : 1e9, airT = st.air !== undefined ? clk(st.air + 3) : 1e9;
    for (let t = 0; t <= TMAX; t++) { const b = B.at(Math.max(0, t - t1)); a += b.sm * k * (sc === 'cab' && o.place === 'bin' && st.src === undefined ? 0.75 : 1) - a / (t > airT ? 28 : tau); a = Math.max(0, a); if (t < maskT) dose += a * 0.011; pk = Math.max(pk, a); R.push([a, Math.min(1, dose)]); }
    const last = Math.max(0, ...Object.keys(st).map(q => st[q] + L.find(x => x.k === q).d)), all = L.every(q => st[q.k] !== undefined);
    return { sc, B, t1, st, clk, pk, bat: t => B.at(Math.max(0, clk(t) - t1)), air: t => { const u = clamp(clk(t), 0, TMAX), i = Math.min(TMAX - 1, Math.floor(u)); return { a: lerp(R[i][0], R[i + 1][0], u - i), dose: lerp(R[i][1], R[i + 1][1], u - i) }; }, end: all ? last + 8 : Math.max(last + 25, 150), all };
  }
  const vis = a => (a < 0.02 ? 30 : Math.min(30, 1.3 / a));       // Sicht in m

  /* ---------- Mitnahme durch Fluggäste ---------- */
  const ITEM = {
    dev: { n: 'Device', s: 'phone, laptop, camera' }, bank: { n: 'Power bank', s: 'counts as a spare battery' }, spare: { n: 'Spare battery', s: 'loose, for a camera or drone' }, ecig: { n: 'E-cigarette', s: 'vape' }, ride: { n: 'E-scooter', s: 'or hoverboard' },
  };
  // place: 'cabin' | 'hold'; n Anzahl
  function rule(item, w, place, n) {
    const no = t => ({ v: 'no', t }), ok = t => ({ v: 'ok', t }), ask = t => ({ v: 'ask', t });
    if (item === 'ecig') return place === 'hold' ? no('Only on the person or in cabin baggage. Its heating coil can switch on by itself.') : ok('Carried on the person or in cabin baggage. No smoking and no charging on board.');
    if (w > 160) return no('More than 160 Wh is not allowed for passengers. It must travel as cargo.' + (item === 'ride' ? ' Wheelchairs and other mobility aids have their own rules.' : ''));
    if (item === 'bank') return place === 'hold' ? no('Spare batteries and power banks never go into the hold.') : w > 100 ? no('Since 27 March 2026 a power bank may have 100 Wh at most.') : n > 2 ? no('Two power banks per passenger since 27 March 2026.') : ok('Terminals protected, within reach, and not charged on board.');
    if (item === 'spare') return place === 'hold' ? no('Spare batteries never go into the hold.') : w > 100 ? (n > 2 ? no('Between 100 and 160 Wh: two spares at most, with approval.') : ask('Between 100 and 160 Wh the operator must approve it. Two at most.')) : ok('Each battery protected against a short circuit, for example in its own bag.');
    if (w > 100) return ask('Between 100 and 160 Wh the operator must approve it.' + (place === 'hold' ? ' In the hold it must be switched off completely and protected.' : ''));
    return place === 'hold' ? ok('Allowed when it is switched off completely and protected against damage. The cabin is the better place.') : ok('Allowed. Keep it within reach, and never move the seat to search for it.');
  }

  /* ---------- Übungsfragen ---------- */
  const Q = (type, q, a, why) => ({ type, q, a, why });           // a[0] ist richtig
  const QBANK = [
    Q('bat', 'What is thermal runaway?', ['A cell heats itself faster than it can lose heat', 'A battery that discharges too fast in the cold', 'A fire in a charging cable', 'A cell that has lost its electrolyte'], 'The reactions inside give off heat, and heat makes them faster.'),
    Q('bat', 'Why can a lithium battery fire flare up again after the flames are out?', ['The next cell is still being heated', 'Halon burns after some minutes', 'The cabin air is very dry', 'The charger stores energy'], 'The heat of the first cell moves on. Only cooling stops it.'),
    Q('bat', 'Which battery releases the most heat in a thermal runaway?', ['A fully charged one', 'An empty one', 'One at 30 %', 'All the same'], 'Peak temperature and heat rise with the state of charge.'),
    Q('bat', 'Which sign can come before a battery catches fire?', ['Swelling and heat', 'A blue screen', 'A colder case', 'A louder ringtone'], 'Gas swells the cell. Hissing, a sweet smell and smoke may follow.'),
    Q('bat', 'A phone falls into the seat mechanism and the seat is moved. Why is that dangerous?', ['Crushing causes a short circuit inside the cell', 'The seat motor draws too much power', 'The phone loses its network', 'The seat cannot be locked for landing'], 'The layers touch each other, and the cell can go into runaway within seconds.'),
    Q('act', 'A power bank burns on a seat. What is used first against the flames?', ['The hand fire extinguisher', 'A pack of ice', 'A dry blanket', 'A carbon dioxide cartridge'], 'Halon or its replacement knocks the flames down. Then the battery is cooled.'),
    Q('act', 'The flames of a lithium battery are out. What comes next?', ['Pour water or another liquid without alcohol on it', 'Discharge a second extinguisher in any case', 'Put it into the waste bin', 'Open the doors after landing only'], 'The extinguisher does not cool the cells.'),
    Q('act', 'Why is ice not used on a burning lithium battery?', ['It insulates and keeps the heat in', 'It contains salt', 'It makes halon toxic', 'It is needed in the galley'], 'Liquid carries the heat away. Ice and covers hold it back.'),
    Q('act', 'How long should a cooled device be left alone before it is moved?', ['10 to 15 minutes', '30 seconds', '2 minutes', '3 hours'], 'FAA guidance. Then it goes into a container with water.'),
    Q('act', 'Who fights the fire in the cabin?', ['The first crew member who finds it', 'Always the purser', 'The captain', 'The crew member with the most service years'], 'The second one informs the pilots, the third brings equipment and helps.'),
    Q('act', 'Smoke comes out of a closed overhead bin. How do you open it?', ['Only a small gap for the nozzle', 'Wide, to see everything', 'Not at all until landing', 'With the crash axe'], 'Much fresh air would feed the fire. Discharge through the gap and close it again.'),
    Q('act', 'Where does the device go after it has cooled?', ['Into a container with water, for example in a lavatory', 'Back to its owner', 'Into the cargo hold', 'Into the overhead bin'], 'It stays under water and is watched until landing.'),
    Q('deck', 'Smoke from a tablet on the flight deck. What do the pilots do first?', ['Put on the oxygen masks', 'Read the approach chart', 'Open the cockpit door', 'Reset the circuit breakers'], 'Masks and goggles at the first sign of smoke.'),
    Q('deck', 'A tablet burns beside the captain, who is flying. Who should fight the fire?', ['The captain, after handing over control', 'The co-pilot, across the captain', 'Nobody before landing', 'Both pilots together'], 'The pilot nearest to the fire fights it. The other one flies.'),
    Q('deck', 'Oxygen masks in cockpit smoke are set to …', ['100 %', 'normal, diluted', 'off after one minute', '50 %'], 'Diluted oxygen contains cockpit air, and that means smoke.'),
    Q('deck', 'When does the crew plan the landing for a fire that is not surely out?', ['At once', 'After the device is stored', 'After the second extinguisher', 'At the top of descent'], 'A hidden fire may leave as little as 15 to 20 minutes to land.'),
    Q('deck', 'A burning tablet cannot be removed from its mount. What now?', ['Extinguish it, then cool it where it is', 'Tear it off with bare hands', 'Cover it with paper charts', 'Wait until the battery is empty'], 'Cool it in place with water, away from the electrical panels.'),
    Q('rule', 'Where must a passenger carry a power bank?', ['In the cabin', 'In the hold', 'In either one', 'In a special cargo box'], 'In the cabin a fire is seen and can be fought.'),
    Q('rule', 'How many power banks may a passenger carry since 27 March 2026?', ['2', '1', '5', '20'], 'ICAO addendum of March 2026. They must not be recharged on board.'),
    Q('rule', 'A camera battery has 150 Wh. May a passenger take it as a spare?', ['Yes, with approval of the operator, in the cabin', 'Yes, without conditions', 'Yes, but only in the hold', 'No, never'], 'Between 100 and 160 Wh: approval, two spares at most, cabin only.'),
    Q('rule', 'A battery is marked 20,000 mAh and 3.7 V. How much energy is that?', ['74 Wh', '20 Wh', '54 Wh', '740 Wh'], '20 Ah × 3.7 V = 74 Wh.'),
    Q('rule', 'A cabin bag must go into the hold at the gate. What has to come out?', ['Power banks and spare batteries', 'All clothes', 'Books', 'Phones only'], 'Spare batteries are not allowed in the hold.'),
    Q('rule', 'From which energy is a passenger battery forbidden in any case?', ['Above 160 Wh', 'Above 74 Wh', 'Above 27 Wh', 'Above 20 Wh'], 'Mobility aids such as wheelchairs have their own rules.'),
  ];
  function question(rnd, type, prev) { let L = QBANK.filter(q => !type || q.type === type); if (L.length > 1) L = L.filter(q => q.q !== prev); const q = L[Math.floor(rnd() * L.length)], id = q.a.map((_, i) => i); for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [id[i], id[j]] = [id[j], id[i]]; } return { type: q.type, q: q.q, a: id.map(i => q.a[i]), c: id.indexOf(0), why: q.why }; }

  return { clamp, lerp, smooth, DEV, wh, sim, heat, TA, T_SELF, T_SEP, T_RUN, RISE, TMAX, PLACE, CAB, DECK, TRAPS, listOf, T0, WAIT, SKIP, early, plan, startFor, clkOf, scene, vis, ITEM, rule, QBANK, question };
})();
if (typeof module !== 'undefined') module.exports = LB;
