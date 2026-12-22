// Lektionen (Englisch, EASA-Begriffe): Watch · Try it · Exam tip · Question. set stellt Ort, Zustand, Zeit und Ansicht ein.
const LESSONS = [
  { g: 'The operator and its certificate' },
  { t: 'One airline, cut open', s: 'Who is the operator?', labels: ['Accountable manager', 'AOC', 'Operations control'],
    set: { mode: 'org', org: 'ok', view: 'all' },
    b: `<p>Passengers see an aircraft and a crew. Behind every flight stands the <b>operator</b>, the organisation that answers for it. Here its building is cut open.</p><p>The large sheet on the terrace is the <b>air operator certificate</b>, AOC. Without it nobody may carry passengers or cargo for payment.</p>
<ul><li><b>Top floor:</b> the accountable manager.</li><li><b>Middle floor:</b> the people who answer for one area each.</li><li><b>Ground floor:</b> crews and operations control.</li><li>The <b>authority</b> sits in its own building. It issues the AOC and comes back to check.</li></ul>`,
    acts: [['view:all', 'Whole airline'], ['view:offices', 'The offices'], ['view:aoc', 'The AOC'], ['view:auth', 'The authority']],
    x: 'Commercial air transport needs an <b>AOC</b>. It is issued by the <b>competent authority</b> of the State where the operator has its principal place of business.',
    q: { q: 'What does an airline need before it may carry passengers for payment?', a: ['An air operator certificate', 'Only a certificate of airworthiness for each aircraft', 'An approval of the destination airport', 'A letter of the aircraft manufacturer'], c: 0, why: 'The AOC shows that the operator has the organisation, people, aircraft and procedures for safe commercial air transport.' } },
  { t: 'The way to the AOC', s: '90 days and 60 days', labels: ['AOC', 'Authority'],
    set: { mode: 'org', org: 'ok', view: 'aoc' },
    b: `<p>Nobody gets an AOC overnight. The new airline applies at least <b>90 days</b> before the intended start. The <b>operations manual</b> may follow later, but not later than <b>60 days</b> before the start.</p><p>The authority wants to see that the organisation fits the size and the kind of operation.</p>
<ul><li>All posts must be filled with suitable people.</li><li>The aircraft must have a valid certificate of airworthiness.</li><li>An EU airline also needs an <b>operating licence</b>. The AOC is about safety, the licence is about money, ownership and insurance.</li></ul>`,
    acts: [['view:aoc', 'The AOC'], ['view:auth', 'The authority'], ['view:all', 'Whole airline']],
    x: 'Application at least <b>90 days</b> before the start, operations manual at the latest <b>60 days</b> before. AOC = <b>safety</b>, operating licence = <b>economic</b> side.',
    q: { q: 'How long before the intended start must the application for an AOC be submitted?', a: ['At least 90 days', 'At least 30 days', 'At least 12 months', 'At least 14 days'], c: 0, why: 'ORO.AOC.100 asks for 90 days. Only the operations manual may be handed in later, at the latest 60 days before the start.' } },
  { t: 'Four gates before the flight', s: 'What the operations specifications say', labels: ['A321neo'],
    set: { mode: 'gate', flt: 'std', view: 'all', play: 1 },
    b: `<p>The AOC comes with <b>operations specifications</b>. They say what this airline may do. In the model each question is a gate, and the aircraft only passes when it is open.</p><p>Watch the flight to Palma: all four gates open.</p>
<ul><li><b>1 AOC:</b> is the certificate valid?</li><li><b>2 Aircraft:</b> is this aircraft on the list?</li><li><b>3 Area:</b> is the route in the area of operation?</li><li><b>4 Approvals:</b> does the flight need a specific approval?</li></ul>`,
    acts: [['flt:std', 'Zurich to Palma'], ['flt:reg', 'New aircraft today'], ['flt:area', 'Charter to Brazil'], ['view:along', 'Along the lane']],
    x: 'The <b>operations specifications</b> belong to the AOC: aircraft model and registrations, types of operation, <b>area of operation</b>, special limitations and <b>specific approvals</b>.',
    q: { q: 'Where is written in which area an airline may operate?', a: ['In the operations specifications of the AOC', 'In the certificate of airworthiness', 'In the flight manual of the aircraft', 'In the certificate of registration'], c: 0, why: 'The operations specifications are the detailed part of the AOC. The other papers belong to the aircraft, not to the operation.' } },
  { t: 'Specific approvals', s: 'When the AOC alone is not enough', labels: ['A321neo'],
    set: { mode: 'gate', flt: 'nat', view: 'all', play: 1 },
    b: `<p>Zurich to New York with a twin-engine A321neo. The aircraft stops at the fourth gate: three <b>specific approvals</b> are missing.</p><p>Some operations need more training, equipment and procedures. The authority approves them one by one.</p>
<ul><li>Give the airline the missing approvals and watch the gate.</li><li>Then look at the landing in fog and the lithium batteries.</li><li>The approval belongs to the <b>operator</b>. An equipped aircraft and a trained crew are not enough.</li></ul>`,
    acts: [['own:all', 'Give all approvals'], ['own:none', 'Take them away'], ['flt:fog', 'Landing in fog'], ['flt:dg', 'Lithium batteries'], ['flt:nat', 'To New York']],
    x: 'Specific approvals (Part-SPA) include <b>RVSM</b>, <b>low visibility operations</b>, <b>ETOPS</b>, <b>NAT HLA</b> and <b>dangerous goods</b>.',
    q: { q: 'Aircraft and crew are ready for CAT III. What else is needed for a CAT III landing?', a: ['The operator needs an approval for low visibility operations', 'Nothing, the commander decides alone', 'A permit to fly', 'A second AOC'], c: 0, why: 'Low visibility operations need a specific approval of the operator by the authority. It is listed in the operations specifications.' } },
  { t: 'Leased aircraft', s: 'Whose AOC counts?', labels: ['A321neo'],
    set: { mode: 'gate', flt: 'dry', view: 'start', play: 1 },
    b: `<p>An airline needs one more aircraft for the summer and leases it. Look at the first gate: the question is <b>under whose AOC</b> the aircraft flies.</p>
<ul><li><b>Dry lease:</b> aircraft without crew, under the AOC of the <b>lessee</b>, who takes it.</li><li><b>Wet lease:</b> aircraft with crew, under the AOC of the <b>lessor</b>, who provides it.</li><li>Leasing in needs the approval of the authority first.</li></ul>`,
    acts: [['flt:dry', 'Dry lease'], ['flt:wet', 'Wet lease'], ['view:start', 'First gate'], ['view:all', 'All gates']],
    x: '<b>Dry</b> lease: AOC of the <b>lessee</b>. <b>Wet</b> lease: AOC of the <b>lessor</b>. Lease agreements in need <b>prior approval</b>; an operator under an operating ban must not be used.',
    q: { q: 'An airline takes an aircraft with crew from another airline (wet lease). Under whose AOC is it operated?', a: ['Under the AOC of the lessor', 'Under the AOC of the lessee', 'Under both at the same time', 'No AOC is needed'], c: 0, why: 'With the crew the lessor also keeps the operational responsibility, so its AOC applies.' } },
  { g: 'People and responsibility' },
  { t: 'The accountable manager', s: 'Money and responsibility in one hand', labels: ['Accountable manager', 'AOC'],
    set: { mode: 'org', org: 'am', view: 'all', play: 1 },
    b: `<p>The office on the top floor is empty, and the AOC falls. The <b>accountable manager</b> has the authority to make sure that everything can be <b>paid for</b> and is done according to the rules.</p><p>An airline without this person cannot promise safety. The authority sees a <b>level 1 finding</b>.</p>
<ul><li>The manager may hand over tasks, but the <b>accountability</b> stays.</li><li>The manager need not be a pilot.</li></ul>`,
    acts: [['org:am', 'Nobody accountable'], ['org:ok', 'All posts filled'], ['view:top', 'Top floor']],
    x: 'Accountable manager: ensures that all activities can be <b>financed</b> and carried out as required, and is responsible for an <b>effective management system</b>. <b>Accountability cannot be delegated.</b>',
    q: { q: 'What is the main point about the accountable manager?', a: ['Has the authority to ensure that all activities can be financed and carried out as required', 'Must hold an airline transport pilot licence', 'Signs every flight plan', 'Is appointed by the aircraft manufacturer'], c: 0, why: 'ORO.GEN.210 asks for the power over money and people. A pilot licence is not required.' } },
  { t: 'Four nominated persons', s: 'One name for each area', labels: ['Flight operations', 'Crew training', 'Ground operations', 'Airworthiness'],
    set: { mode: 'org', org: 'gnd', view: 'offices' },
    b: `<p>Under the accountable manager four <b>nominated persons</b> answer for one area each. Follow the blue lines: all of them report to the top.</p><p>The post for ground operations is empty. That is a finding.</p>
<ul><li><b>Flight operations</b></li><li><b>Crew training</b></li><li><b>Ground operations</b></li><li><b>Continuing airworthiness</b></li><li>One person may hold more than one post if this fits the size of the operation.</li></ul>`,
    acts: [['org:gnd', 'One post empty'], ['org:ok', 'All posts filled'], ['org:small', 'Small operator'], ['view:all', 'Whole airline']],
    x: 'ORO.AOC.135: nominated persons for <b>flight operations, crew training, ground operations</b> and <b>continuing airworthiness</b>. Continuing airworthiness may be contracted to a <b>CAMO</b>.',
    q: { q: 'For which areas must the AOC holder nominate persons?', a: ['Flight operations, crew training, ground operations, continuing airworthiness', 'Flight operations, marketing, finance, catering', 'Safety, security, customs, immigration', 'Only flight operations and maintenance'], c: 0, why: 'These four areas are listed in ORO.AOC.135.' } },
  { t: 'Safety and compliance', s: 'A direct line to the top', labels: ['Safety manager', 'Compliance'],
    set: { mode: 'org', org: 'ok', view: 'right' },
    b: `<p>The two magenta lines pass all other managers. The <b>safety manager</b> looks for risks. <b>Compliance monitoring</b> checks whether the airline does what the rules and its own manual say.</p><p>Both speak <b>directly</b> to the accountable manager. Bad news must not get stuck on the way.</p>
<ul><li>Now let the head of flight operations do the audits as well. Nobody finds their own mistakes: this is not allowed.</li><li>The safety manager <b>helps</b>. Each manager stays responsible for safety in the own area.</li></ul>`,
    acts: [['org:cmm', 'Checks own work'], ['org:ok', 'Independent again'], ['view:right', 'These two offices'], ['view:all', 'Whole airline']],
    x: 'Auditors must be <b>independent</b> of the function they audit. The compliance monitoring manager has <b>direct access</b> to the accountable manager and is <b>not</b> one of the nominated persons.',
    q: { q: 'Who may audit the flight operations department?', a: ['Somebody who is not responsible for flight operations', 'The head of flight operations', 'Only the oldest captain', 'Nobody inside the airline'], c: 0, why: 'Audits are done by people who are not responsible for the function, procedure or product being audited.' } },
  { t: 'When the authority finds something', s: 'Level 1 and level 2', labels: ['Authority', 'AOC'],
    set: { mode: 'org', org: 'late', view: 'all', play: 1 },
    b: `<p>The authority checks every operator again and again, normally within a cycle of <b>24 months</b>. What does not comply becomes a <b>finding</b>.</p><p>Here the empty post was a level 2 finding. Three months passed and nothing happened: it became level 1, and the sheet falls.</p>
<ul><li><b>Level 1:</b> significant, lowers safety or seriously endangers the flight. The authority acts <b>at once</b>: limit, suspend or revoke.</li><li><b>Level 2:</b> could lower safety. Time to correct: at first not more than <b>3 months</b>.</li><li>Good operators can reach a longer cycle of 36 or 48 months.</li></ul>`,
    acts: [['org:gnd', 'Level 2 finding'], ['org:late', 'Finding ignored'], ['org:ok', 'Corrected'], ['view:auth', 'The authority']],
    x: '<b>Level 1:</b> immediate action by the authority. <b>Level 2:</b> corrective action within a period of initially not more than <b>3 months</b>. A level 2 finding that is not corrected becomes level 1.',
    q: { q: 'A level 2 finding is not corrected within the agreed time. What happens?', a: ['It is raised to a level 1 finding', 'It expires', 'It becomes a recommendation', 'The commander of the next flight must correct it'], c: 0, why: 'ARO.GEN.350: without an acceptable plan or without correction in time the authority raises the finding to level 1.' } },
  { g: 'The operations manual' },
  { t: 'Four parts', s: 'A, B, C and D', labels: [],
    set: { mode: 'om', book: '', view: 'all' },
    b: `<p>The airline writes down how it works. This is the <b>operations manual</b>, OM. Everybody in the airline works by it, not only the pilots.</p><p>It has four parts, and the letter already tells you what is inside.</p>
<ul><li><b>A: general</b>, the same for every aircraft.</li><li><b>B: aircraft</b>, one for each type.</li><li><b>C: routes and aerodromes.</b></li><li><b>D: training.</b></li></ul>`,
    acts: [['book:A', 'Open part A'], ['book:B', 'Open part B'], ['book:C', 'Open part C'], ['book:D', 'Open part D'], ['book:', 'Close']],
    x: 'OM <b>A</b> general/basic · <b>B</b> aircraft operating matters · <b>C</b> route, role, area and aerodrome · <b>D</b> training.',
    q: { q: 'Which part of the operations manual contains information about routes and aerodromes?', a: ['Part C', 'Part A', 'Part B', 'Part D'], c: 0, why: 'Part C: route, role, area and aerodrome or operating site instructions and information.' } },
  { t: 'Part A or part B?', s: 'General or type-related', labels: [],
    set: { mode: 'om', book: 'B', ch: 9, view: 'read' },
    b: `<p>These two parts are often mixed up in the exam. Ask yourself one question: <b>would the answer change on another aircraft type?</b></p><p>If yes, it is part B. The open page shows the minimum equipment list, MEL, in chapter 9.</p>
<ul><li>Part A: flight time limits, crew health, dangerous goods, rules of the air, reporting of accidents.</li><li>Part B: limitations, normal and emergency procedures, performance, mass and balance, MEL and CDL.</li></ul>`,
    acts: [['ch:B9', 'MEL'], ['ch:B1', 'Limitations'], ['ch:A7', 'Flight time limits'], ['ch:A11', 'Reporting'], ['tab:manual', 'Ten questions']],
    x: '<b>MEL</b>, CDL, performance and emergency procedures: part <b>B</b>. <b>Flight time limitations</b>, dangerous goods and occurrence reporting: part <b>A</b>.',
    q: { q: 'In which part of the operations manual do you find the MEL?', a: ['Part B', 'Part A', 'Part C', 'Part D'], c: 0, why: 'The MEL is type-related. Part B covers aircraft operating matters.' } },
  { t: 'Routes and training', s: 'Part C and part D', labels: [],
    set: { mode: 'om', book: 'C', ch: 1, view: 'read' },
    b: `<p>Part C answers the question «<b>where?</b>». Before a flight to an unknown airport the crew look here: minima, runway data, procedures and what is special about the place.</p>
<ul><li>Aerodromes have <b>categories A, B and C</b>. For the difficult ones the commander needs a briefing or special training.</li><li>Part D answers «<b>how do we learn and check it?</b>»: syllabi and checking programmes for flight crew, cabin crew and operations staff.</li></ul>`,
    acts: [['ch:C1', 'Operating minima'], ['ch:C9', 'Aerodrome categories'], ['ch:D1', 'Flight crew checks'], ['view:all', 'All four parts']],
    x: 'Aerodrome operating minima and <b>aerodrome categorisation</b>: part <b>C</b>. Training syllabi and <b>checking programmes</b>: part <b>D</b>.',
    q: { q: 'Where are the training syllabi and checking programmes of the airline?', a: ['Part D', 'Part C', 'Part B', 'In the technical log'], c: 0, why: 'Part D contains all training instructions for the personnel.' } },
  { t: 'Keep it up to date', s: 'Who changes the manual?', labels: [],
    set: { mode: 'om', book: 'A', ch: 0, view: 'read' },
    b: `<p>An old manual is dangerous, because people follow it. That is why chapter 0 of part A explains how the manual is <b>changed and controlled</b>.</p>
<ul><li>The <b>operator</b> writes the manual and keeps it up to date.</li><li>Some changes need the <b>approval</b> of the authority before they apply. The others are notified to it.</li><li>If safety needs it, a change may be published and used <b>at once</b>, as long as any approval required has been applied for.</li><li>All staff must have <b>easy access</b> to the parts for their duties.</li></ul>`,
    acts: [['ch:A0', 'Administration'], ['ch:A3', 'Management system'], ['book:', 'Close']],
    x: 'The <b>operator</b> is responsible for content and amendments of the OM. It must <b>not contradict the AOC</b>, and staff must be able to understand the language it is written in.',
    q: { q: 'Who is responsible for keeping the operations manual up to date?', a: ['The operator', 'The aircraft manufacturer', 'The aerodrome', 'Each pilot for the own copy only'], c: 0, why: 'The operator establishes and amends the manual. The authority approves certain items.' } },
  { g: 'The commander' },
  { t: 'From when to when?', s: 'Two bands of responsibility', labels: ['Commander'],
    set: { mode: 'cap', view: 'all', play: 1 },
    b: `<p>The magenta pin is the <b>commander</b>. Watch the two bands grow during a flight.</p><p>The magenta band starts first and ends last: the safety of <b>everyone and everything on board</b>. The blue band is the <b>operation of the aircraft</b>.</p>
<ul><li><b>On board:</b> from arriving on board until leaving the aircraft at the end of the flight.</li><li><b>Aeroplane:</b> from the moment it is <b>ready to move for taxiing</b> until it comes to rest and the <b>engines are shut down</b>.</li></ul>`,
    acts: [['t:3', 'On board'], ['t:7', 'Ready to taxi'], ['t:22', 'Engines off'], ['t:24.5', 'Leaves the aircraft']],
    x: 'Safety of all <b>crew, passengers and cargo</b>: from arriving on board until leaving the aircraft. Operation of the <b>aeroplane</b>: from ready to taxi until at rest with engines shut down.',
    q: { q: 'From when is the commander responsible for the safety of the people on board?', a: ['From arriving on board the aircraft', 'From the take-off run', 'From the moment the doors are closed', 'From the start of the duty period'], c: 0, why: 'CAT.GEN.MPA.105: as soon as the commander arrives on board, until the commander leaves the aircraft at the end of the flight.' } },
  { t: 'Who may come on board?', s: 'Alcohol and drugs', labels: ['Commander', 'Drunk passenger'],
    set: { mode: 'cmd', sit: 'drunk', view: 'spot' },
    b: `<p>A passenger sways up the stairs, a bottle in the hand. The commander stands at the door. The ticket is paid and the slot is close. What now?</p>
<ul><li>The commander must <b>not allow</b> a person on board who appears to be under the influence of alcohol or drugs, if this is likely to endanger the aircraft or the people in it.</li><li>«<b>Appears</b>» is enough. Nobody has to measure anything.</li></ul>`,
    acts: [['view:spot', 'On the stairs'], ['view:door', 'From the door'], ['view:all', 'Whole aircraft'], ['tab:commander', 'Decide yourself']],
    x: 'Persons who <b>appear</b> to be under the influence of alcohol or drugs are not carried <b>if this is likely to endanger</b> the safety of the aircraft or its occupants.',
    q: { q: 'A passenger appears heavily drunk and is likely to endanger the flight. What must the commander do?', a: ['Not allow the passenger to be carried', 'Carry the passenger in the last row', 'Carry the passenger if a friend signs for them', 'Leave the decision to the ticket office'], c: 0, why: 'This is a duty of the commander, not a choice.' } },
  { t: 'Persons and cargo', s: 'The right to say no', labels: ['Commander', 'Leaking box', 'Deportee'],
    set: { mode: 'cmd', sit: 'parcel', view: 'spot' },
    b: `<p>A box beside the hold is leaking and nobody knows what is inside. The papers are signed. The commander may still have it taken off.</p>
<ul><li>The commander may <b>disembark</b> any person or any part of the cargo that may be a <b>hazard</b>.</li><li>Look at the deportee with two escorts. Carrying them is possible, but the commander may <b>refuse</b> if it increases the risk.</li><li>Everybody on board must follow the <b>lawful commands</b> of the commander.</li></ul>`,
    acts: [['sit:parcel', 'Leaking box'], ['sit:deport', 'Deportee'], ['view:all', 'Whole aircraft']],
    x: 'The commander has the authority to <b>give all commands</b> necessary for safety, to <b>disembark</b> persons or cargo that are a hazard, and may refuse <b>inadmissible passengers, deportees and persons in custody</b>.',
    q: { q: 'What may the commander do with cargo that seems dangerous?', a: ['Have it disembarked', 'Nothing, once the papers are signed', 'Only inform the shipper', 'Load it into the cabin'], c: 0, why: 'The authority to disembark persons and cargo belongs to the commander, whatever the papers say.' } },
  { t: 'Checklists, defects, recorders', s: 'Duties that are easy to forget', labels: ['Commander', 'Pressure to leave', 'Defect found', 'Recorder after an incident'],
    set: { mode: 'cmd', sit: 'rush', view: 'spot' },
    b: `<p>The slot runs out and somebody calls: «Can we skip the checklist this once?» The answer is no. The commander makes sure that <b>all procedures and checklists</b> are followed.</p>
<ul><li><b>Defect:</b> the commander decides on acceptance with the MEL and enters all known or suspected defects in the <b>technical log</b> after the flight.</li><li><b>Recorders:</b> never switched off in flight, never erased on purpose. After an accident or serious incident they are <b>preserved</b>.</li><li><b>Critical phases:</b> only duties needed for the safe operation.</li></ul>`,
    acts: [['sit:rush', 'Pressure to leave'], ['sit:defect', 'Defect found'], ['sit:rec', 'Recorder'], ['view:all', 'Whole aircraft']],
    x: 'After an <b>accident or serious incident</b> the recordings must not be erased. The recorders are <b>deactivated</b> right after the flight and only switched on again with the <b>agreement of the investigating authority</b>.',
    q: { q: 'After a serious incident, what happens to the recording of the cockpit voice recorder?', a: ['It is preserved for the investigation', 'It is erased to protect the crew', 'It is overwritten on the next flight', 'It is handed to the press'], c: 0, why: 'The commander makes sure that the recordings are not erased and that the recorders are deactivated after the flight.' } },
  { t: 'Emergency', s: 'When the rules step back', labels: ['Commander'],
    set: { mode: 'cap', emg: 1, t: 10, view: 'all', play: 1 },
    b: `<p>Smoke on board. The aircraft leaves its route, goes down fast and lands at the nearest suitable aerodrome. There is no time to ask anybody.</p><p>In an emergency that needs an immediate decision, the commander may take <b>any action</b> considered necessary and may <b>deviate from rules</b> and procedures <b>in the interest of safety</b>.</p>
<ul><li>«In the interest of safety» is the limit. Comfort or fuel cost do not count.</li><li>Inform air traffic services as soon as possible.</li><li>If local rules were broken, the local authority is told <b>without delay</b>. A report that is asked for normally follows within <b>10 days</b> (ICAO Annex 6).</li></ul>`,
    acts: [['t:13', 'Just before'], ['emg:0', 'Normal flight'], ['emg:1', 'Emergency'], ['view:side', 'From the side']],
    x: 'In an emergency the commander may <b>deviate</b> from rules, operational procedures and methods in the <b>interest of safety</b>.',
    q: { q: 'When may the commander deviate from the rules?', a: ['In an emergency that needs immediate action, in the interest of safety', 'Whenever the flight is delayed', 'Only with permission of the accountable manager', 'Never'], c: 0, why: 'CAT.GEN.MPA.105(b) gives this power for emergencies that need an immediate decision.' } },
  { g: 'Safety management' },
  { t: 'Four pillars', s: 'The safety management system', labels: [],
    set: { mode: 'sms', pil: '', view: 'all' },
    b: `<p>A safe airline does not wait for accidents. It has a <b>safety management system</b>, SMS. ICAO describes it with four pillars.</p><p>Take one away and see what happens to the roof.</p>
<ul><li><b>Policy:</b> what do we promise, and who is responsible?</li><li><b>Risk management:</b> what can go wrong, and what do we do about it?</li><li><b>Assurance:</b> does it work?</li><li><b>Promotion:</b> does everybody know about it?</li></ul>`,
    acts: [['pil:pol', 'Without policy'], ['pil:rsk', 'Without risk management'], ['pil:ass', 'Without assurance'], ['pil:pro', 'Without promotion'], ['pil:', 'All four']],
    x: 'ICAO <b>Annex 19</b>: safety <b>policy and objectives</b>, safety <b>risk management</b>, safety <b>assurance</b>, safety <b>promotion</b>. In the EU the SMS is part of the <b>management system</b> (ORO.GEN.200).',
    q: { q: 'Which are the four components of an SMS according to ICAO?', a: ['Policy and objectives, risk management, assurance, promotion', 'Planning, flying, landing, reporting', 'Audit, punishment, training, insurance', 'Crew, aircraft, weather, aerodrome'], c: 0, why: 'These four components and their twelve elements are in Annex 19 and Doc 9859.' } },
  { t: 'A report changes the airline', s: 'From the stand to the manual', labels: ['Ramp agent', 'Safety manager', 'New stop line'],
    set: { mode: 'rep', rep: 'yes', view: 'story', play: 1 },
    b: `<p>A tug stops <b>half a metre</b> in front of the engine. Nothing is broken and nobody is hurt. The ramp agent reports it anyway. Follow the letter.</p>
<ul><li>The safety office collects the report and looks for the <b>hazard</b> behind it: the stop line is worn away.</li><li>The group decides on a measure. A new line is painted and the manual gets a new page.</li><li>The person who reported gets <b>feedback</b>.</li><li>Then somebody <b>checks</b> whether it works. Only now the loop is closed.</li></ul>`,
    acts: [['t:0', 'The near miss'], ['t:8', 'The report'], ['t:26', 'Analysis'], ['t:34', 'Action'], ['t:48', 'Check']],
    x: 'Hazard identification is <b>reactive</b> (reports, investigations) and <b>proactive</b> (audits, flight data, surveys). A <b>near miss</b> is a free lesson.',
    q: { q: 'Nothing was damaged in a near miss at the stand. Why should it be reported?', a: ['Because the hazard behind it can be removed before damage happens', 'Because somebody has to be punished', 'Because the insurance pays for it', 'It should not be reported'], c: 0, why: 'The same hazard will cause the next event. A report makes it visible.' } },
  { t: 'The clock of a report', s: '72 hours, 30 days, 3 months', labels: ['Ramp agent', 'Authority', 'Safety manager'],
    set: { mode: 'rep', rep: 'yes', t: 8, view: 'story', play: 1 },
    b: `<p>Certain occurrences <b>must</b> be reported. Watch the day counter in the corner while the letter travels.</p>
<ul><li><b>72 hours:</b> the person reports, for example the commander, a mechanic or ground staff.</li><li><b>72 hours</b> from becoming aware of it: the operator reports to the authority.</li><li><b>30 days:</b> first results of the analysis, if there is a risk.</li><li><b>3 months:</b> final results, as a rule.</li><li>Everything else can be reported <b>voluntarily</b>. For an accident or a serious incident the investigation authority is informed <b>without delay</b>.</li></ul>`,
    acts: [['t:8', 'Report'], ['t:20', 'To the authority'], ['t:34', 'After about 30 days'], ['t:58', 'After about 3 months']],
    x: 'Regulation (EU) No <b>376/2014</b>: <b>72 h</b> for the person, <b>72 h</b> for the organisation, preliminary results within <b>30 days</b>, final results in principle within <b>3 months</b>.',
    q: { q: 'Within what time must a pilot report an occurrence that is subject to mandatory reporting?', a: ['Within 72 hours', 'Within 24 hours', 'Within 10 days', 'Within 30 days'], c: 0, why: 'Article 4 of Regulation 376/2014: within 72 hours of becoming aware of the occurrence, unless exceptional circumstances prevent this.' } },
  { t: 'Just culture', s: 'Why people talk or stay silent', labels: ['Ramp agent', 'Worn stop line'],
    set: { mode: 'rep', rep: 'no', view: 'story', play: 1 },
    b: `<p>The same near miss in another airline. Here people who report are punished. The ramp agent says nothing, and the letter falls to the ground. <b>Weeks later</b> the next tug comes.</p>
<ul><li><b>Just culture:</b> people are not punished for actions, omissions or decisions that match their <b>experience and training</b>.</li><li>But it is not a free ticket: <b>gross negligence, wilful violations and destructive acts</b> are not tolerated.</li><li>An honest mistake that is reported helps everybody.</li></ul>`,
    acts: [['t:8', 'Silence'], ['t:23', 'Again'], ['rep:yes', 'With a report'], ['rep:no', 'Without a report']],
    x: 'Just culture is <b>not</b> «no blame at all». The line is drawn at <b>gross negligence, wilful violations and destructive acts</b>.',
    q: { q: 'What is not protected by just culture?', a: ['A wilful violation', 'An honest mistake', 'A decision that matches training and experience', 'A report about the own error'], c: 0, why: 'Regulation 376/2014 excludes gross negligence, wilful violations and destructive acts.' } },
  { t: 'How big is the risk?', s: 'Probability times severity', labels: ['Risk now'],
    set: { mode: 'risk', haz: 'veh', ms: [], view: 'all' },
    b: `<p>The safety group must decide what is urgent. It asks two questions: how <b>probable</b> is it, and how <b>severe</b> would it be? The pawn stands on the field with both answers.</p><p>«Vehicle hits an engine» is occasional and hazardous: <b>4B</b>. Red means intolerable.</p>
<ul><li><b>Hazard:</b> something that can cause harm, here the worn line.</li><li><b>Risk:</b> probability and severity of what can follow.</li><li>Look at the two other hazards.</li></ul>`,
    acts: [['haz:veh', 'Vehicle and engine'], ['haz:una', 'Unstable approaches'], ['haz:fat', 'Tired crews'], ['view:top', 'From above']],
    x: 'A <b>hazard</b> is a condition, a <b>risk</b> is its possible consequence, assessed by <b>probability and severity</b>. ICAO: probability <b>5 to 1</b>, severity <b>A</b> (catastrophic) to <b>E</b> (negligible).',
    q: { q: 'What are the two factors of a safety risk?', a: ['Probability and severity', 'Cost and time', 'Hazard and crew', 'Speed and altitude'], c: 0, why: 'The risk matrix has these two axes. Together they give the risk index, for example 4B.' } },
  { t: 'Bring the risk down', s: 'Mitigation', labels: ['Risk now', 'Before'],
    set: { mode: 'risk', haz: 'veh', ms: [0], view: 'all' },
    b: `<p>A new stop line makes the event less probable, and the pawn moves one step to <b>3B</b>. The field is yellow now: tolerable. The pale pawn shows where we started.</p>
<ul><li>Some measures lower the <b>probability</b>, others the <b>severity</b>. Walking speed does not prevent the hit, but the damage is smaller.</li><li>The aim is <b>ALARP</b>: as low as reasonably practicable. Zero risk only exists for aircraft that stay on the ground.</li><li>Try the tired crews: a reminder alone moves nothing.</li></ul>`,
    acts: [['ms:0', 'New stop line'], ['ms:1', 'Guide at the wing'], ['ms:2', 'Walking speed only'], ['ms:none', 'Without measures'], ['tab:safety', 'Other hazards']],
    x: 'Intolerable: <b>stop or reduce at once</b>. Tolerable: acceptable <b>with mitigation</b>, as low as reasonably practicable. Acceptable: no further action needed.',
    q: { q: 'A risk is in the intolerable region. What follows?', a: ['The activity stops or the risk is reduced at once', 'It is written down and discussed next year', 'It is acceptable if the commander agrees', 'Only the insurance is informed'], c: 0, why: 'In the red region the operation may only go on after measures have brought the risk down.' } },
  { t: 'Did it help?', s: 'Safety assurance and flight data', labels: [],
    set: { mode: 'sms', pil: 'ass', view: 'all', play: 1 },
    b: `<p>Without assurance the roof tips. A measure on paper is worth nothing if nobody looks whether it works.</p>
<ul><li><b>Safety performance indicators:</b> for example near misses at the stand per 1000 flights.</li><li><b>Audits</b> by compliance monitoring.</li><li><b>Flight data monitoring</b>, FDM: the airline analyses recorded data of normal flights. Required for aeroplanes with a maximum take-off mass of more than <b>27 000 kg</b>, and it must be <b>non-punitive</b>.</li><li><b>Management of change:</b> new type, new base, new software: look for the risks <b>before</b>.</li></ul>`,
    acts: [['pil:ass', 'Without assurance'], ['pil:', 'All four'], ['pil:pro', 'Without promotion']],
    x: 'FDM programme: aeroplanes with MCTOM of more than <b>27 000 kg</b>, integrated in the management system, <b>non-punitive</b>, with protection of the data source.',
    q: { q: 'For which aeroplanes must an AOC holder have a flight data monitoring programme?', a: ['Maximum certificated take-off mass of more than 27 000 kg', 'More than 5 700 kg', 'More than 100 000 kg', 'Only for aircraft with four engines'], c: 0, why: 'ORO.AOC.130 sets the limit at 27 000 kg.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'operator', open: setupLesson, act, isActive, after: () => changed() }); }
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; Object.assign(S, DEFS(), s); S.ms = (s.ms || []).slice(); S.own = []; setMode(s.mode, s.t || 0, s.view, !!s.play); }
function openLesson(k, st) { if (k < 0) LES.list(); else LES.open(k, st || 0); }
const split = c => { const i = c.indexOf(':'); return [c.slice(0, i), c.slice(i + 1)]; };
function isActive(c) {
  const [k, v] = split(c), m = S.mode;
  if (k === 'view') return S.view === v; if (k === 'own') return v === 'all' ? S.own.length === OP.ALLAPP.length : !S.own.length; if (k === 'ms') return v === 'none' ? !S.ms.length : S.ms.includes(+v); if (k === 'emg') return m === 'cap' && !!S.emg === !!+v;
  if (k === 'book') return m === 'om' && S.book === v; if (k === 'ch') return m === 'om' && S.book === v[0] && S.ch === +v.slice(1);
  return { org: m === 'org' && S.org === v, flt: m === 'gate' && S.flt === v, sit: m === 'cmd' && S.sit === v, rep: m === 'rep' && S.rep === v, haz: m === 'risk' && S.haz === v, pil: m === 'sms' && S.pil === v }[k] || false;
}
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = split(g), keep = m => S.mode === m && views().some(q => q[0] === S.view) ? S.view : null;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (views().some(q => q[0] === v)) go(v); return; }
  if (k === 't') { S.t = clamp(+v, 0, TMAX()); S.play = true; shadowT = 0; storyE = -1; runAll(S.t, null); go(S.view, true); syncUi(); return; }
  if (k === 'org') { S.org = v; const l = OP.ORG[v].lev === 1; setMode('org', 0, l && S.view !== 'top' ? 'all' : keep('org'), l); return; }
  if (k === 'flt') { S.flt = v; setMode('gate', 0, keep('gate'), true); return; }
  if (k === 'own') { const was = OP.gates(S.flt, S.own).stop; if (v === 'all') S.own = OP.ALLAPP.slice(); else if (v === 'none') S.own = []; else S.own = S.own.includes(v) ? S.own.filter(a => a !== v) : [...S.own, v]; const now = OP.gates(S.flt, S.own).stop; if (S.mode !== 'gate') setMode('gate', 0, null, true); else if (was !== now) { S.t = now < 0 && S.t > 7.2 ? 7.2 : 0; S.play = true; } refresh(); return; }
  if (k === 'book') { S.book = v; S.ch = -1; const o = S.mode === 'om'; if (!o) setMode('om', 0, v ? 'read' : 'all', false); else { go(v ? 'read' : 'all'); refresh(); } return; }
  if (k === 'ch') { S.book = v[0]; S.ch = +v.slice(1); if (S.mode !== 'om') setMode('om', 0, 'read', false); else { go('read'); refresh(); } return; }
  if (k === 'sit') { S.sit = v; setMode('cmd', 0, 'spot', false); return; }
  if (k === 'emg') { S.emg = +v; setMode('cap', S.emg ? 10 : 0, keep('cap'), true); return; }
  if (k === 'rep') { S.rep = v; setMode('rep', 0, 'story', true); return; }
  if (k === 'haz') { S.haz = v; S.ms = []; if (S.mode !== 'risk') setMode('risk', 0, 'all', false); else refresh(); return; }
  if (k === 'ms') { S.ms = v === 'none' ? [] : S.ms.includes(+v) ? S.ms.filter(a => a !== +v) : [...S.ms, +v]; if (S.mode !== 'risk') setMode('risk', 0, 'all', false); else refresh(); return; }
  if (k === 'pil') { S.pil = v; setMode('sms', 0, keep('sms'), !!v); return; }
}
const refresh = () => { applyMode(); lightMode(); if (LES) LES.refresh(); changed(); syncUi(); };
