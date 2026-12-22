// Rechenkern ohne Bild: Betrieb mit Posten und Befunden, Schranken des AOC, Handbuch, Verantwortung des Kommandanten, Weg einer Meldung, Risikomatrix, Pfeiler.
// Auch mit node prüfbar (pruefen.js).
const OP = (function () {
  const DEG = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---------- Der Betrieb: Posten und Fälle ---------- */
  // off: Posten, die fehlen; dup: [Posten, besetzt durch]; lev: Befund 0 keiner, 2 Stufe 2, 1 Stufe 1
  const POST = { am: 'Accountable manager', fo: 'Flight operations', ct: 'Crew training', go: 'Ground operations', ca: 'Continuing airworthiness', sm: 'Safety manager', cm: 'Compliance monitoring' };
  const NOM = ['fo', 'ct', 'go', 'ca'];
  const ORG = {
    ok: { n: 'All posts filled', s: 'The AOC stands', lev: 0, off: [], txt: 'One accountable manager, four nominated persons, a safety manager and independent compliance monitoring.' },
    gnd: { n: 'One post empty', s: 'No ground operations', lev: 2, off: ['go'], txt: 'Nobody answers for ground operations. The authority raises a finding and the operator has to nominate somebody.' },
    cmm: { n: 'Checks own work', s: 'One person, two hats', lev: 2, off: ['cm'], dup: ['cm', 'fo'], txt: 'The head of flight operations also runs compliance monitoring. Nobody may audit their own work, so this is a finding.' },
    late: { n: 'Finding ignored', s: 'Three months are over', lev: 1, off: ['go'], txt: 'The level 2 finding was not corrected within the agreed time. It becomes level 1, and the authority limits, suspends or revokes the AOC.' },
    am: { n: 'Nobody accountable', s: 'No accountable manager', lev: 1, off: ['am'], txt: 'Without an accountable manager nobody can promise the money and the people for safe operation. That is a level 1 finding.' },
    small: { n: 'Small operator', s: 'Up to 20 people', lev: 0, off: ['ct', 'cm', 'sm'], dup: ['ct', 'fo'], txt: 'In a small, non-complex operator one person may hold several posts. Here flight operations also covers training, and the accountable manager covers safety and compliance.' },
  };
  const LEV = { 0: ['AOC valid', 'go'], 2: ['Level 2 finding', 'lim'], 1: ['Level 1 finding: AOC at risk', 'no'] };

  /* ---------- Schranken des AOC ---------- */
  const APP = { rvsm: ['RVSM', 'FL 290 to 410'], lvo: ['Low visibility', 'take-off and landing'], etops: ['ETOPS', 'twins beyond 60 minutes'], nat: ['NAT HLA', 'North Atlantic'], dg: ['Dangerous goods', 'as cargo'] };
  const GATES = ['AOC', 'Aircraft', 'Area', 'Approvals'];
  // need: besondere Genehmigungen; bad: Schranke, die aus einem anderen Grund zu bleibt
  const FLT = {
    std: { n: 'Zurich to Palma', s: 'Clear day, FL 280', need: [], why: 'The AOC is valid, the aircraft is on the list and Europe is in the area of operation. Nothing special is needed.' },
    fog: { n: 'Landing in fog', s: 'RVR 300 m', need: ['lvo'], why: 'Category II and III landings need the approval for low visibility operations.' },
    high: { n: 'Cruise at FL 360', s: '1000 ft separation', need: ['rvsm'], why: 'Between FL 290 and FL 410 the vertical separation is only 1000 ft. The operator needs an RVSM approval.' },
    nat: { n: 'Zurich to New York', s: 'A321neo, two engines', need: ['rvsm', 'etops', 'nat'], why: 'Far from every aerodrome with two engines, in the North Atlantic high level airspace: three approvals at once.' },
    dg: { n: 'Lithium batteries', s: 'Declared as cargo', need: ['dg'], why: 'Dangerous goods as cargo need an approval. Without it they stay on the ground.' },
    reg: { n: 'New aircraft today', s: 'Not on the list yet', need: [], bad: 1, why: 'The operations specifications refer to the registrations. The new aircraft has to be added before its first commercial flight.' },
    area: { n: 'Charter to Brazil', s: 'Outside the area', need: [], bad: 2, why: 'The operations specifications name the area of operation. Brazil is not part of it here.' },
    dry: { n: 'Dry lease in', s: 'Aircraft without crew', need: [], lease: 'dry', why: 'The aircraft flies under the AOC of the lessee, the airline that takes it. It is put on the list of the lessee after approval by the authority.' },
    wet: { n: 'Wet lease in', s: 'Aircraft with crew', need: [], lease: 'wet', why: 'The aircraft flies under the AOC of the lessor, the airline that provides it. Crew, maintenance and responsibility for the operation stay there.' },
  };
  // Liefert je Schranke true (offen) und den Index der ersten geschlossenen (-1: alle offen)
  function gates(k, own, aoc) { const f = FLT[k], miss = f.need.filter(a => !own.includes(a)), g = [aoc !== false, f.bad !== 1, f.bad !== 2, !miss.length]; return { g, stop: g.indexOf(false), miss }; }
  const ALLAPP = Object.keys(APP);
  // Weg auf der Bahn: 0…1, Halt kurz vor der geschlossenen Schranke
  const GX = [-9.5, -3.2, 3.1, 9.4], GT = 11; function gateX(k, own, t, aoc) { const s = gates(k, own, aoc).stop, end = s < 0 ? 14 : GX[s] - 3.1, x0 = -14.2, v = 2.9; return Math.min(end, x0 + v * smooth(t, 0, 1.5) * Math.max(0, t - 0.5)); }

  /* ---------- Betriebshandbuch ---------- */
  const BOOK = {
    A: { n: 'General / Basic', s: 'the same for every aircraft', ch: ['Administration of the manual', 'Organisation and responsibilities', 'Operational control and supervision', 'Management system', 'Crew composition', 'Qualification requirements', 'Crew health precautions', 'Flight time limitations', 'Operating procedures', 'Dangerous goods and weapons', 'Security', 'Handling of accidents and occurrences', 'Rules of the air', 'Leasing'], c0: 0 },
    B: { n: 'Aircraft operating matters', s: 'one for each type', ch: ['General information and units', 'Limitations', 'Normal procedures', 'Abnormal and emergency procedures', 'Performance', 'Flight planning', 'Mass and balance', 'Loading', 'Configuration deviation list', 'Minimum equipment list', 'Survival and emergency equipment', 'Emergency evacuation procedures', 'Aircraft systems'], c0: 0 },
    C: { n: 'Routes and aerodromes', s: 'where the airline flies', ch: ['Minimum flight levels and altitudes', 'Operating minima of aerodromes', 'Communication and navigation aids', 'Runway and aerodrome data', 'Approach and departure procedures', 'Communication failure', 'Search and rescue on the route', 'Aeronautical charts', 'Weather information', 'Aerodrome categories A, B, C', 'Special aerodrome limitations'], c0: 1 },
    D: { n: 'Training', s: 'courses and checks', ch: ['Scope', 'Training and checking: flight crew', 'Training and checking: cabin crew', 'Training: operations personnel', 'Procedures for training and checking', 'Documents to be stored'], c0: 1 },
  };
  const OMQ = [
    { q: 'How long may a crew be on duty today?', p: 'A', c: 7, w: 'Flight and duty time limits apply to every type, so they are in Part A.' },
    { q: 'What is the maximum crosswind of the A321neo?', p: 'B', c: 1, w: 'Limitations belong to one type: Part B.' },
    { q: 'Which minima apply to runway 14 in Zurich?', p: 'C', c: 1, w: 'Minima of an aerodrome are route and aerodrome information: Part C.' },
    { q: 'How often is a simulator check due, and what does it contain?', p: 'D', c: 1, w: 'Syllabi and checking programmes are in Part D.' },
    { q: 'What do we do with a passenger who is drunk at the gate?', p: 'A', c: 8, w: 'Operating procedures for passengers are the same on every aircraft: Part A.' },
    { q: 'Weather radar broken: may we go?', p: 'B', c: 9, w: 'The MEL is written for one type and is part of Part B.' },
    { q: 'How is a tail strike reported?', p: 'A', c: 11, w: 'Handling and reporting of accidents and occurrences is in Part A.' },
    { q: 'Does the captain need special training for Innsbruck?', p: 'C', c: 9, w: 'Aerodrome categories and what the crew needs for them are in Part C.' },
    { q: 'Memory items for an engine fire?', p: 'B', c: 3, w: 'Abnormal and emergency procedures belong to the type: Part B.' },
    { q: 'Who is in charge of ground operations?', p: 'A', c: 1, w: 'Organisation and responsibilities: Part A, chapter 1.' },
  ];

  /* ---------- Verantwortung des Kommandanten: ein Flug auf der Bahn ---------- */
  // t in Sekunden der Darstellung; pb: für alle an Bord, ab: für das Flugzeug
  const CAP = { T: 26, on: 3, ready: 7, lift: 10, emg: 14, down: 19, stop: 22, off: 24.5 };
  const capX = t => lerp(-14, 14, clamp((t - CAP.ready) / (CAP.stop - CAP.ready), 0, 1)), capY = t => 5.2 * smooth(t, CAP.lift, CAP.lift + 3.4) * (1 - smooth(t, CAP.down - 3.6, CAP.down));
  const duty = t => ({ pb: t >= CAP.on && t < CAP.off, ab: t >= CAP.ready && t < CAP.stop });
  const phase = t => t < CAP.on ? 'Before boarding' : t < CAP.ready ? 'On board, doors open' : t < CAP.lift ? 'Taxi and take-off' : t < CAP.down ? 'In flight' : t < CAP.stop ? 'Landing and taxi in' : t < CAP.off ? 'Engines off' : 'Commander has left';

  /* ---------- Entscheide am Flugzeug ---------- */
  const SIT = {
    drunk: { n: 'Drunk passenger', s: 'On the stairs', a: ['Take the passenger along, the ticket is paid', 'Do not let the passenger on board', 'Ask the other passengers'], c: 1, w: 'Nobody who appears to be under the influence of alcohol or drugs may be carried if this is likely to endanger the aircraft or the people on board.' },
    parcel: { n: 'Leaking box', s: 'Beside the hold', a: ['Load it, the freight papers are signed', 'Leave the choice to the loaders', 'Have it taken off'], c: 2, w: 'The commander may disembark any person or any part of the cargo that may be a hazard. A signature on a paper does not change that.' },
    deport: { n: 'Deportee', s: 'With two escorts', a: ['Every deportee must be carried', 'May refuse if carriage increases the risk', 'Deportees are never carried'], c: 1, w: 'The commander has the right to refuse inadmissible passengers, deportees or persons in custody if carrying them increases the risk to safety.' },
    rec: { n: 'Recorder after an incident', s: 'Erase the voice recording?', a: ['Preserve it and keep it switched off', 'Erase it, it is private', 'Keep recording, it does no harm'], c: 0, w: 'After an accident or a serious incident the recordings are preserved. The recorders are deactivated and not switched on again without agreement of the investigating authority.' },
    defect: { n: 'Defect found', s: 'Hydraulic oil at the wheel', a: ['Fly and report it tonight', 'Check the MEL, then decide', 'The dispatcher decides alone'], c: 1, w: 'The commander decides on accepting an aircraft with unserviceabilities, in accordance with the MEL or CDL, and may be stricter than the list.' },
    rush: { n: 'Pressure to leave', s: 'The slot runs out', a: ['Skip the checklist this once', 'Hand the decision to the ground staff', 'Finish the checklist and lose the slot'], c: 2, w: 'The commander makes sure that all procedures and checklists are followed. No slot is worth a skipped check.' },
  };

  /* ---------- Weg einer Meldung ---------- */
  // yes: gemeldet, no: niemand meldet. ev: [t, Titel, Text]
  const REP = {
    yes: { T: 62, ev: [[0, 'Almost', 'A tug stops half a metre in front of the engine.'], [8, 'Report', 'The ramp agent writes a report, at the latest within 72 hours.'], [15, 'Safety office', 'The report is registered and classified.'], [20, 'Authority', 'It must be reported: 72 hours for the operator.'], [26, 'Analysis', 'The stop line is worn away and nobody can see it at night.'], [34, 'Action', 'Ground operations changes its page in the manual.'], [38.5, 'New stop line', 'Ground staff paint it where every driver sees it.'], [42, 'Feedback', 'The person who reported hears what has changed.'], [48, 'Check', 'The next tug stops in the right place.'], [58, 'Loop closed', 'The safety office keeps watching the numbers.']] },
    no: { T: 34, ev: [[0, 'Almost', 'A tug stops half a metre in front of the engine.'], [8, 'Silence', 'The ramp agent is afraid of a punishment and says nothing.'], [15, 'Nothing changes', 'The safety office cannot know. The stop line stays worn.'], [23, 'Again', 'Another day, another tug, the same place.'], [29, 'Damage', 'This time it hits the engine.']] },
  };
  const evAt = (r, t) => { const E = REP[r].ev; let i = 0; while (i < E.length - 1 && t >= E[i + 1][0]) i++; return i; };
  // Tag seit dem Ereignis (stückweise linear)
  const DAYS = { yes: [[0, 0], [8, 0], [15, 1], [20, 1.5], [26, 3], [30, 14], [34, 28], [38.5, 34], [42, 40], [48, 55], [58, 85], [62, 90]], no: [[0, 0], [8, 0], [15, 3], [23, 60], [34, 60]] };
  function dayAt(r, t) { const D = DAYS[r]; for (let i = 1; i < D.length; i++) if (t <= D[i][0]) return lerp(D[i - 1][1], D[i][1], (t - D[i - 1][0]) / (D[i][0] - D[i - 1][0])); return D[D.length - 1][1]; }
  // Abstand Schlepper bis Triebwerk in m: erste Fahrt, zweite Fahrt (mit neuer Linie oder ohne)
  const gap1 = t => 26 - 25.5 * smooth(t, 0, 5.4), gap2 = (r, t) => r === 'yes' ? 26 - 20 * smooth(t, 48.5, 54) : 26 - 26 * Math.pow(clamp((t - 23.4) / 5.2, 0, 1), 1.0);

  /* ---------- Risikomatrix (nach ICAO Doc 9859) ---------- */
  const PROB = { 5: 'Frequent', 4: 'Occasional', 3: 'Remote', 2: 'Improbable', 1: 'Extremely improbable' }, SEV = { A: 'Catastrophic', B: 'Hazardous', C: 'Major', D: 'Minor', E: 'Negligible' };
  const RED = ['5A', '5B', '5C', '4A', '4B', '3A'], GRN = ['3E', '2D', '2E', '1B', '1C', '1D', '1E'], zone = c => RED.includes(c) ? 'no' : GRN.includes(c) ? 'go' : 'lim';
  const ZONE = { no: ['Intolerable', 'Stop, or reduce the risk at once'], lim: ['Tolerable', 'Acceptable with mitigation'], go: ['Acceptable', 'No further action needed'] };
  const HAZ = {
    veh: { n: 'Vehicle hits an engine', s: 'Worn stop line at the stand', c: '4B', m: [['New stop line', 1, 0, 'drivers see where to stop'], ['Guide at the wing', 1, 0, 'a second pair of eyes'], ['Walking speed only', 0, 1, 'a hit does less damage']] },
    una: { n: 'Unstable approaches', s: 'Too fast at 500 ft', c: '4A', m: [['Go-around without questions', 1, 0, 'nobody has to explain it'], ['Flight data monitoring', 1, 0, 'trends become visible'], ['Simulator training', 1, 0, 'practised, not only read']] },
    fat: { n: 'Tired crews at night', s: 'Two night flights in a row', c: '3B', m: [['Longer rest before', 1, 0, 'crews start fresh'], ['Later departure', 1, 0, 'outside the low of the body clock'], ['Only a reminder', 0, 0, 'a memo alone changes little']] },
  };
  const SL = 'ABCDE'; function risk(h, on) { const H = HAZ[h]; let p = +H.c[0], s = SL.indexOf(H.c[1]); H.m.forEach((m, i) => { if (on.includes(i)) { p -= m[1]; s += m[2]; } }); p = clamp(p, 1, 5); s = clamp(s, 0, 4); return { p, s, c: p + SL[s], z: zone(p + SL[s]) }; }

  /* ---------- Vier Pfeiler ---------- */
  const PIL = {
    pol: { n: 'Safety policy', s: 'and objectives', el: ['Management commitment', 'Accountability and responsibilities', 'Key safety personnel', 'Emergency response planning', 'SMS documentation'] },
    rsk: { n: 'Risk management', s: 'find and reduce', el: ['Hazard identification', 'Risk assessment and mitigation'] },
    ass: { n: 'Safety assurance', s: 'does it work?', el: ['Performance monitoring', 'Management of change', 'Continuous improvement'] },
    pro: { n: 'Safety promotion', s: 'know and talk', el: ['Training and education', 'Safety communication'] },
  };
  const tip = (off, t) => off ? 1 * Math.min(1, Math.pow(clamp((t - 1.4) / 0.9, 0, 1), 2)) : 0;
  return { DEG, clamp, lerp, smooth, POST, NOM, ORG, LEV, APP, ALLAPP, GATES, FLT, gates, GX, GT, gateX, BOOK, OMQ, CAP, capX, capY, duty, phase, SIT, REP, evAt, dayAt, gap1, gap2, PROB, SEV, SL, zone, ZONE, HAZ, risk, PIL, tip };
})();
if (typeof module !== 'undefined') module.exports = OP;
