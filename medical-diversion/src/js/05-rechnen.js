// Rechenkern ohne Browser: Krankheitsbilder, Überleben beim Herzstillstand, Ablauf in der Kabine, Funk im Cockpit,
// Flug Zürich–Lissabon mit allen Ausweichflugplätzen bis zur Spitaltür, Übungsfragen. Prüfbar mit node (pruefen.js).
// Zeiten im Flug in Minuten, Abläufe in der Kabine in Sekunden, Strecken in Seemeilen, Gewichte in Tonnen.
const MD = (function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- Krankheitsbilder ---------- */
  // rush: Sekunden, Minuten oder keine Eile; big: braucht ein Zentrum; go: Ausweichlandung ja/nein
  const CASE = {
    faint: { n: 'Faint', s: 'Syncope', organ: 'Brain', what: 'Too little blood reaches the brain for a moment', do: 'Lay them flat, raise the legs', rush: 'Usually none', go: false, big: false, share: 37.4, div: 5.0 },
    heart: { n: 'Heart attack', s: 'Chest pain', organ: 'Heart', what: 'A clot blocks an artery of the heart', do: 'Rest, half upright, call the ground doctor', rush: 'Minutes count', go: true, big: true, share: 7.7, div: 18.4 },
    stroke: { n: 'Stroke', s: 'Face, arm, speech', organ: 'Brain', what: 'A clot blocks an artery of the brain', do: 'Note the time it began, nothing to eat or drink', rush: 'Minutes count', go: true, big: true, share: 2.0, div: 16.4 },
    arrest: { n: 'Cardiac arrest', s: 'No normal breathing', organ: 'Heart', what: 'The heart quivers and pumps nothing', do: 'Compressions and AED at once', rush: 'Seconds count', go: true, big: true, share: 0.3, div: 57.9 },
    infect: { n: 'Infection', s: 'Fever and rash', organ: 'Lungs', what: 'A disease that may pass to others', do: 'Mask, distance, one crew member', rush: 'Usually none', go: false, big: false, share: null, div: null },
  };

  /* ---------- Herzstillstand: Überleben in Prozent ---------- */
  // Larsen u. a. 1993: 67 % − 2,3 je Minute bis zur Herzdruckmassage − 1,1 je Minute bis zum Schock − 2,1 je Minute bis zur ärztlichen Behandlung
  const survive = (cpr, shock, als) => Math.max(0, 67 - 2.3 * cpr - 1.1 * shock - 2.1 * als);
  // Kurve über die Zeit t (min) bis zum Schock: ohne Massage oder mit Massage ab Minute c; weitere Behandlung ab dem Schock gerechnet
  const curve = (t, c) => survive(c === null ? t : Math.min(c, t), t, t);

  /* ---------- Ablauf Herzstillstand in der Kabine ---------- */
  const T0 = 6;                                                     // Zusammenbruch
  const STEPS = [
    { k: 'check', who: 'A', d: 5, n: 'Check them', s: 'Response and breathing', need: [], why: '' },
    { k: 'help', who: 'A', d: 4, n: 'Call for help', s: 'AED, medical kit, oxygen', need: ['check'], why: 'First find out what is wrong: speak to them, shake the shoulder, look at the chest for ten seconds.' },
    { k: 'floor', who: 'A', also: 'C', d: 8, n: 'Onto the floor', s: 'Where there is space', need: ['help'], why: 'Call the colleagues first. You cannot move the passenger alone.' },
    { k: 'cpr', who: 'A', d: 10, n: 'Start compressions', s: '100 to 120 a minute', need: ['floor'], why: 'A seat gives way. Compressions need a hard floor.' },
    { k: 'aed', who: 'B', d: 18, n: 'Attach the AED', s: 'Follow its voice', need: ['cpr'], why: 'Start the compressions first. The colleague is still fetching the AED.' },
    { k: 'tell', who: 'C', d: 9, n: 'Tell the pilots', s: 'By interphone', need: ['floor'], why: 'The third crew member still has to help lift.' },
    { k: 'page', who: 'C', d: 9, n: 'Page for a doctor', s: 'Announcement', need: ['help'], why: 'First call your colleagues, one of them makes the announcement.' },
    { k: 'call', who: 'D', d: 9, n: 'Ask the ground doctor', s: 'Satellite phone or ACARS', need: ['tell'], why: 'The pilots do not know anything yet.' },
    { k: 'pan', who: 'D', d: 9, n: 'Divert, PAN PAN', s: 'Pilots call ATC', need: ['tell'], why: 'The pilots do not know anything yet.' },
    { k: 'prep', who: 'C', d: 8, n: 'Prepare the landing', s: 'Aisle free, all seated', need: ['pan', 'page', 'aed'], why: 'First comes the shock, and the pilots must have decided where to land.' },
    { k: 'land', who: 'E', d: 18, n: 'Hand over', s: 'Paramedics take over', need: ['prep', 'call'], why: 'You are still in the air. Finish the other tasks first.' },
  ];
  const TRAPS = [
    { k: 'drink', n: 'Give water', s: 'A sip against shock', w: 'Never give an unconscious person anything to drink. It runs into the lungs.' },
    { k: 'wait', n: 'Wait for a doctor', s: 'Before touching anyone', w: 'Without compressions the chance falls every minute. The cabin crew is trained and starts at once.' },
  ];
  const find = k => STEPS.find(q => q.k === k), FAST = 4, JUMP = 27 * 60;     // die Szene läuft viermal so schnell; vom Entscheid bis zur offenen Tür rund 27 Minuten
  const early = (done, k) => (find(k).need.every(n => done.includes(n)) ? '' : find(k).why);
  // Frühester Beginn: nach den nötigen Schritten und wenn die Person frei ist. AED: die Massage läuft weiter, nur 5 s Vorsprung
  function startFor(st, k, now) {
    const q = find(k); let t = Math.max(now, T0 + 2); for (const n of q.need) t = Math.max(t, st[n] + (n === 'cpr' && k === 'aed' ? 5 : n === 'help' && k === 'page' ? 4 : find(n).d));
    for (const o in st) { const p = find(o); if (o !== k && (p.who === q.who || p.also === q.who || p.who === q.also)) t = Math.max(t, st[o] + p.d); } return t;
  }
  // skip: Schritt weggelassen ('aed'), late: Sekunden bis jemand etwas tut
  function plan(o) { o = o || {}; const st = {}, t0 = T0 + 2 + (o.late || 0); for (const k of ['check', 'help', 'floor', 'cpr', 'tell', 'aed', 'page', 'call', 'pan', 'prep', 'land']) { if (k === o.skip) continue; const q = find(k), sv = q.need; if (o.skip && sv.includes(o.skip)) q.need = sv.filter(n => n !== o.skip); st[k] = startFor(st, k, t0); q.need = sv; } return st; }
  const endOf = (st, k) => (st[k] === undefined ? 1e9 : st[k] + find(k).d);
  const SHOCK = 11;                                                 // Sekunden nach Beginn des AED
  function arrest(st) {
    const cpr = st.cpr === undefined ? 1e9 : st.cpr + 1, shock = st.aed === undefined ? 1e9 : st.aed + SHOCK, rosc = shock + 5, all = STEPS.every(q => st[q.k] !== undefined);
    return { cpr, shock, rosc, land: st.land === undefined ? 1e9 : st.land, all,
      // Herzdruckmassage: an, ausser bei Analyse und Schock und sobald der Puls zurück ist
      press: t => t >= cpr && t < rosc && !(t > shock - 3.5 && t < shock + 0.8),
      rhythm: t => (t < T0 ? 'sinus' : t < rosc ? 'vf' : 'sinus'),
      clk: t => (st.land !== undefined && t >= st.land ? (st.pan - T0) * FAST + JUMP + t - st.land : (t - T0) * FAST), end: st.land !== undefined ? endOf(st, 'land') + 4 : Math.max(60, ...Object.keys(st).map(k => endOf(st, k) + 20)) };
  }
  // Die übrigen Fälle: feste Zeiten
  const SOFT = {
    faint: { see: 8, floor: 14, legs: 22, back: 27, tell: 32, up: 44, end: 58 },
    heart: { see: 9, kit: 20, tell: 16, page: 28, doc: 38, call: 44, pan: 54, end: 72 },
    stroke: { see: 9, kit: 20, tell: 16, page: 28, doc: 38, call: 44, pan: 54, end: 72 },
    infect: { see: 9, mask: 16, tell: 24, zone: 32, call: 40, end: 58 },
  };

  /* ---------- EKG ---------- */
  function ecg(r, t) {
    if (r === 'flat') return 0.012 * Math.sin(t * 2.3);
    if (r === 'vf') return 0.32 * Math.sin(t * 31 + 2.1 * Math.sin(t * 3.7)) * (0.65 + 0.35 * Math.sin(t * 5.3)) + 0.16 * Math.sin(t * 47 + 1.3 * Math.sin(t * 6.1));
    const p = r === 'fast' ? 0.5 : r === 'slow' ? 1.35 : 0.82, u = ((t % p) + p) % p, g = (c, w, a) => a * Math.exp(-((u - c) * (u - c)) / (2 * w * w));
    return g(0.1, 0.022, 0.12) + g(0.2, 0.007, -0.12) + g(0.22, 0.009, 1) + g(0.245, 0.009, -0.25) + (r === 'st' ? g(0.33, 0.055, 0.42) : 0) + g(0.4, 0.035, 0.24);
  }

  /* ---------- Flug und Ausweichflugplätze ---------- */
  const RAD = Math.PI / 180, R0 = 3440.065;
  const nm = (a, b) => { const p = a[0] * RAD, q = b[0] * RAD, s = Math.sin((q - p) / 2) ** 2 + Math.cos(p) * Math.cos(q) * Math.sin((b[1] - a[1]) * RAD / 2) ** 2; return 2 * R0 * Math.asin(Math.sqrt(s)); };
  const brg = (a, b) => { const p = a[0] * RAD, q = b[0] * RAD, l = (b[1] - a[1]) * RAD; return (Math.atan2(Math.sin(l) * Math.cos(q), Math.cos(p) * Math.sin(q) - Math.sin(p) * Math.cos(q) * Math.cos(l)) / RAD + 360) % 360; };
  function gc(a, b, u) { const v = q => { const la = q[0] * RAD, lo = q[1] * RAD; return [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)]; }, p = v(a), q = v(b), w = nm(a, b) / R0; if (w < 1e-9) return a.slice(0, 2); const s = Math.sin(w), f = Math.sin((1 - u) * w) / s, g = Math.sin(u * w) / s, r = p.map((x, i) => f * x + g * q[i]); return [Math.atan2(r[2], Math.hypot(r[0], r[1])) / RAD, Math.atan2(r[1], r[0]) / RAD]; }
  // Ort, Name, Kennung, Pistenlänge, Höhe; road: Fahrzeit zum Spital, big: Zentrum für Herz und Hirn (beides für die Übung angenommen)
  const AD = {
    LSZH: [47.458, 8.548, 'Zurich', 3700, 1417, 20, 1], LSGG: [46.238, 6.109, 'Geneva', 3900, 1411, 15, 1], LFLL: [45.726, 5.091, 'Lyon', 4000, 821, 25, 1], LFLC: [45.786, 3.169, 'Clermont-Ferrand', 3015, 1090, 15, 1],
    LFBO: [43.629, 1.364, 'Toulouse', 3500, 499, 15, 1], LFBD: [44.828, -0.716, 'Bordeaux', 3100, 162, 20, 1], LFBP: [43.380, -0.419, 'Pau', 2500, 616, 15, 0], LESO: [43.356, -1.791, 'San Sebastian', 1754, 16, 20, 0],
    LEBB: [43.301, -2.911, 'Bilbao', 2600, 138, 15, 1], LEVD: [41.706, -4.852, 'Valladolid', 3000, 2776, 15, 0], LEMD: [40.472, -3.561, 'Madrid', 4100, 1998, 20, 1], LPPR: [41.248, -8.681, 'Porto', 3480, 228, 20, 1], LPPT: [38.774, -9.134, 'Lisbon', 3705, 374, 15, 1],
  };
  const ALT = Object.keys(AD), A = 'LSZH', B = 'LPPT', DIST = nm(AD[A], AD[B]), WIND = { d: 270, v: 40 }, TAS = 450, CL = { t: 20, d: 110 }, DE = { d: 118, v: 335 }, FL = 360, RMIN = 2000;
  const gsOn = c => TAS - WIND.v * Math.cos((WIND.d - c) * RAD), GS = gsOn(brg(gc(AD[A], AD[B], 0.5), AD[B]));
  const TCR = (DIST - CL.d - DE.d) / GS * 60, TDE = DE.d / DE.v * 60, TOT = CL.t + TCR + TDE;
  function at(m) {                                                  // Ort, Höhe und zurückgelegte Strecke nach m Minuten
    m = clamp(m, 0, TOT); let d, fl; if (m < CL.t) { const u = m / CL.t; d = CL.d * Math.pow(u, 1.2); fl = FL * (1 - (1 - u) ** 1.7); } else if (m < CL.t + TCR) { d = CL.d + (m - CL.t) / 60 * GS; fl = FL; } else { const u = (m - CL.t - TCR) / TDE; d = DIST - DE.d * (1 - u); fl = FL * (1 - u); }
    return { p: gc(AD[A], AD[B], d / DIST), d, fl, left: DIST - d };
  }
  // Gewicht: Start 82 t, Steigflug 1,9 t, danach 2,4 t je Stunde; grösstes Landegewicht der A321neo 79,2 t
  const TOW = 82, MLW = 79.2, mass = m => TOW - (m < CL.t ? 1.9 * m / CL.t : 1.9 + (m - CL.t) / 60 * 2.4);
  // Wetter und Betrieb je Tag: fog = unter den Minima, ts = Gewitter über dem Platz, shut = geschlossen
  const DAY = { clear: { n: 'Clear day', s: 'All open', x: { LESO: 'short' } }, fog: { n: 'Fog', s: 'In the Garonne valley', x: { LFBO: 'fog', LFBD: 'fog', LESO: 'short' } }, storm: { n: 'Storms', s: 'On the Spanish coast', x: { LEBB: 'ts', LESO: 'ts' } }, night: { n: 'Night', s: 'Small ones closed', x: { LESO: 'shut', LFBP: 'shut', LEVD: 'shut', LFLC: 'shut' } } };
  const XT = { fog: 'Fog below minima', ts: 'Thunderstorm', shut: 'Closed at night', short: 'Runway too short' };
  // Minuten bis zur Landung, dann bis zur Tür des richtigen Spitals. told: Rettungsdienst früh bestellt
  function divert(k, m, cs, day, told) {
    const q = at(m), a = AD[k], d = nm(q.p, a), need = 10 + q.fl / FL * (DE.d - 10), gs = gsOn(brg(q.p, a)), track = Math.max(d, need), fly = 1 + (track - need) / gs * 60 + need / DE.v * 60, c = CASE[cs] || CASE.arrest;
    const wait = told === false ? 15 : 0, hand = 9, road = a[5], more = c.big && !a[6] ? 45 : 0, bad = (DAY[day] || DAY.clear).x[k] || (a[3] < RMIN ? 'short' : ''), w = mass(m) - fly / 60 * 1.9;
    return { k, d, track, fly, hand, wait, road, more, total: fly + hand + wait + road + more, bad, w, heavy: w > MLW, extra: track - d };
  }
  function rank(m, cs, day, told) { return ALT.filter(k => k !== A || m < 45).map(k => divert(k, m, cs, day, told)).sort((a, b) => (a.bad ? 1 : 0) - (b.bad ? 1 : 0) || a.total - b.total); }
  const nearest = (m, day) => ALT.map(k => divert(k, m, 'arrest', day)).sort((a, b) => a.d - b.d)[0];
  // Urteil über eine Wahl. dead: Wiederbelebung beendet
  function judge(k, m, cs, day) {
    const go = cs !== 'dead' && CASE[cs].go, L = rank(m, go ? cs : 'faint', day), me = L.find(q => q.k === k) || divert(k, m, cs === 'dead' ? 'faint' : cs, day), b = L[0], nm_ = AD[k][2];
    if (!go) return k === B ? { ok: true, h: 'Right.', t: cs === 'dead' ? 'When the resuscitation has ended there is no medical reason to divert. The operator says how to go on.' : cs === 'infect' ? 'The passenger is stable. Report it to ATC early, so that the health authority can meet the flight in Lisbon.' : 'The passenger has recovered. Ask the ground doctor, tell Lisbon and continue.' } : { ok: false, h: 'Not needed.', t: `There is no medical reason to land in ${nm_}. A diversion has risks of its own.` };
    if (me.bad) return { ok: false, h: 'Not suitable.', t: `${nm_}: ${XT[me.bad].toLowerCase()}. An aerodrome where you cannot land helps nobody.` };
    const x = Math.round(me.total - b.total); if (x <= 4) return { ok: true, h: 'Good choice.', t: `On the ground in ${Math.round(me.fly)} min, in the right hospital after ${Math.round(me.total)} min.${me.heavy ? ` Landing weight ${me.w.toFixed(1)} t, above the maximum of ${MLW} t: use the overweight landing checklist.` : ''}` };
    return { ok: false, h: 'There is a better one.', t: `${nm_} takes ${Math.round(me.total)} min to the right hospital, ${AD[b.k][2]} only ${Math.round(b.total)} min.${me.more ? ' The small hospital would have to send the passenger on.' : ''}` };
  }

  /* ---------- Cockpit ---------- */
  const DECK = [
    { t: 3, d: 12, a: 'cab', n: 'Cabin calls', s: 'Who, what, since when, what is being done', x: '“Captain, medical emergency. Passenger 1C, about 60, not breathing. We are doing compressions, the AED is coming.”' },
    { t: 17, d: 9, a: 'split', n: 'Split the work', s: 'One flies, one talks', x: '“You have control and ATC. I take the cabin and the doctor.”' },
    { t: 28, d: 12, a: 'doc', n: 'Ground doctor', s: 'Satellite phone or ACARS', x: '“Doctor, male, about 60, collapsed 4 minutes ago. One shock given. Do you recommend a diversion?”' },
    { t: 42, d: 9, a: 'plan', n: 'Compare aerodromes', s: 'Time, weather, runway, hospital', x: '“Bordeaux or Toulouse? Both 22 minutes. Toulouse has the hospital next to it.”' },
    { t: 53, d: 13, a: 'pan', n: 'PAN PAN to ATC', s: 'Urgency, three times', x: '“PAN PAN, PAN PAN, PAN PAN. Bordeaux Control, Ready 321, passenger in cardiac arrest, diverting to Toulouse …”' },
    { t: 68, d: 10, a: 'ops', n: 'Tell the ground', s: 'Ambulance and stairs at the stand', x: '“Company, we divert to Toulouse. Paramedics to door 1 left, passenger is at the front.”' },
    { t: 80, d: 11, a: 'back', n: 'Tell the cabin', s: 'Minutes to landing', x: '“Landing in 18 minutes in Toulouse. I will call you two minutes before, then everybody sits down.”' },
  ];
  const DECKEND = 94;
  const PAN = [['PAN PAN, PAN PAN, PAN PAN', 'The signal'], ['Bordeaux Control', 'Station called'], ['Ready 321', 'Your call sign'], ['Passenger in cardiac arrest', 'Nature of the urgency'], ['Diverting to Toulouse, request direct', 'Your intentions'], ['50 miles north-west of Toulouse, flight level 360, heading 235', 'Position, level, heading'], ['Request ambulance at the stand', 'Other useful information']];
  const PANX = [['MAYDAY MEDICAL', 'Medical call', 'There is no such signal. PAN PAN stands for urgency, MAYDAY for distress.'], ['PAN PAN MEDICAL', 'Medical call', 'This one belongs to protected medical transports under the Geneva Conventions, not to a sick passenger.']];

  /* ---------- Übungsfragen ---------- */
  const Q = (type, q, a, why) => ({ type, q, a, why });           // a[0] ist richtig
  const QBANK = [
    Q('pat', 'Which medical event is by far the most common on board?', ['Fainting', 'Stroke', 'Cardiac arrest', 'Seizure'], 'More than a third of all cases. Most of these passengers recover soon.'),
    Q('pat', 'A passenger faints and has a pulse and normal breathing. What helps?', ['Lay them flat and raise the legs', 'Sit them upright', 'Give them coffee at once', 'Start compressions'], 'Blood flows back from the legs, and the brain is supplied again.'),
    Q('pat', 'One corner of the mouth hangs, one arm sinks, the speech is slurred. What is likely?', ['A stroke', 'A faint', 'Motion sickness', 'Hyperventilation'], 'Face, arm, speech, time. Write down when it began.'),
    Q('pat', 'Which information matters most to the hospital in case of a stroke?', ['When the first signs appeared', 'The seat number', 'The meal chosen', 'The cabin altitude'], 'Some treatments are possible only within a few hours after the start.'),
    Q('pat', 'What does the heart do in ventricular fibrillation?', ['It quivers and pumps no blood', 'It beats slowly but strongly', 'It beats normally', 'It fills with air'], 'Only compressions move the blood. Only a shock can stop the fibrillation.'),
    Q('cab', 'A passenger does not react and does not breathe normally. What comes first?', ['Call for help and start compressions', 'Wait for a doctor', 'Give oxygen and wait', 'Look for the passport'], 'Every minute without compressions lowers the chance.'),
    Q('cab', 'How fast are chest compressions given?', ['100 to 120 per minute', '60 to 80 per minute', '140 to 160 per minute', '30 per minute'], 'At least 5 cm deep, but not more than 6 cm, on a hard floor.'),
    Q('cab', 'What is the ratio of compressions to breaths for a trained rescuer?', ['30 to 2', '15 to 1', '5 to 1', '50 to 5'], 'Keep the pauses as short as possible.'),
    Q('cab', 'The AED says that it is analysing. What do you do?', ['Nobody touches the passenger', 'Go on with compressions', 'Take off the pads', 'Give water'], 'Movement disturbs the analysis. After the shock compressions start again at once.'),
    Q('cab', 'Who may give the drugs from the emergency medical kit?', ['Only appropriately qualified persons', 'Any crew member', 'Any passenger', 'Nobody'], 'CAT.IDE.A.225: the commander must make sure of it.'),
    Q('cab', 'When does EASA require an emergency medical kit?', ['More than 30 seats and more than 60 minutes from qualified medical help', 'On every aircraft', 'Only above 200 seats', 'Only on flights over water'], 'CAT.IDE.A.225. First-aid kits are required on every aeroplane.'),
    Q('cab', 'An aeroplane has 180 passenger seats. How many first-aid kits must it carry?', ['2', '1', '4', '6'], 'CAT.IDE.A.220: one kit for up to 100 seats, two for 101 to 200, and so on.'),
    Q('deck', 'Which signal fits a very sick passenger?', ['PAN PAN, three times', 'PAN PAN MEDICAL', 'SECURITE', 'No signal is allowed'], 'Urgency: the safety of a person on board is concerned.'),
    Q('deck', 'What does PAN PAN MEDICAL announce?', ['A protected medical transport under the Geneva Conventions', 'A sick passenger', 'A doctor on board', 'A sick pilot'], 'SERA.14095. For a sick passenger, PAN PAN is enough.'),
    Q('deck', 'What is the difference between distress and urgency?', ['Distress needs immediate assistance', 'Urgency has priority over distress', 'Distress is only for fire', 'There is none'], 'MAYDAY: serious and imminent danger, immediate assistance needed.'),
    Q('deck', 'Who decides whether the flight diverts?', ['The commander', 'The doctor on board', 'The ground doctor', 'The purser'], 'Doctors advise on the medical side. The commander weighs it against the safety of the flight.'),
    Q('deck', 'What does the cabin need from the pilots after the decision?', ['The time to landing', 'The fuel price', 'The QNH', 'The runway length'], 'The helpers must know when they have to stop and sit down.'),
    Q('deck', 'A passenger with fever and a rash is on board. Who passes the report on to the health authority?', ['The ATS unit that receives the report', 'The passengers', 'The pilots after the flight', 'Nobody'], 'PANS-ATM 16.6: the crew tells ATS, and ATS passes it on to the destination.'),
    Q('map', 'You are at FL 360. One aerodrome is 40 NM away, another one 110 NM. How do the flying times compare?', ['Almost the same, the descent decides', 'The near one is three times as fast', 'The far one is faster', 'It depends only on the wind'], 'You need roughly 110 to 120 NM to lose the height. A closer aerodrome only means extra track miles.'),
    Q('map', 'Which time counts most for a passenger with a heart attack?', ['The time to the right hospital', 'The time to the nearest runway', 'The time to the destination', 'The time to the gate'], 'An aerodrome without a suitable hospital costs time on the road.'),
    Q('map', 'The nearest aerodrome is in fog below minima. What now?', ['Choose the next suitable one', 'Try three approaches', 'Hold until it clears', 'Continue to the destination in any case'], 'Suitable means that weather, runway and services fit.'),
    Q('map', 'An A321neo is still above its maximum landing weight. May it land with a dying passenger?', ['Yes, the commander can decide on an overweight landing', 'No, never', 'Only after dumping fuel', 'Only with approval of ATC'], 'The A321neo cannot dump fuel. After an overweight landing the aircraft is inspected.'),
    Q('map', 'The resuscitation has been stopped without success. What follows for the route?', ['There is no medical reason to divert', 'Land at the nearest aerodrome', 'Declare MAYDAY', 'Return to the departure aerodrome'], 'European Resuscitation Council 2025. Follow the policy of the operator.'),
    Q('map', 'How often does a medical event lead to a diversion?', ['In about 2 of 100 cases', 'In about half of all cases', 'In 9 of 10 cases', 'Never'], '1.7 % of 77,790 events in 2022 and 2023.'),
  ];
  function question(rnd, type, prev) { let L = QBANK.filter(q => !type || q.type === type); if (L.length > 1) L = L.filter(q => q.q !== prev); const q = L[Math.floor(rnd() * L.length)], id = q.a.map((_, i) => i); for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [id[i], id[j]] = [id[j], id[i]]; } return { type: q.type, q: q.q, a: id.map(i => q.a[i]), c: id.indexOf(0), why: q.why }; }
  return { clamp, lerp, smooth, CASE, survive, curve, T0, STEPS, TRAPS, find, early, startFor, plan, endOf, SHOCK, arrest, SOFT, ecg, nm, brg, gc, AD, ALT, A, B, DIST, TOT, TCR, CL, FL, at, mass, TOW, MLW, DAY, XT, divert, rank, nearest, judge, DECK, DECKEND, PAN, PANX, QBANK, question, WIND, RMIN, FAST };
})();
if (typeof module !== 'undefined') module.exports = MD;
