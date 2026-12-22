// Lektionen (Englisch, EASA-Begriffe): Watch · Try it · Exam tip · Question. set stellt Ort, Zustand, Zeit und Ansicht ein.
const LESSONS = [
  { g: 'The papers of the aircraft' },
  { t: 'May this aircraft fly?', s: 'Two questions before every flight', labels: ['Type certificate', 'Registration', 'Certificate of airworthiness', 'Airworthiness review certificate', 'Release to service'],
    set: { mode: 'docs', set: 'chain', cas: 'ok', view: 'all' },
    b: `<p>An airliner may only fly when it is <b>airworthy</b>. That means it matches its approved design <b>and</b> is in a condition for safe operation.</p><p>The sheets in front of the nose stand for the first half: the papers. Each one leans on the one behind it.</p>
<ul><li><b>Papers:</b> is the aircraft approved, registered, reviewed and released?</li><li><b>Condition:</b> is everything working, and if not, does the MEL allow the flight? That is the second part of this course.</li></ul>`,
    acts: [['view:face', 'Read the sheets'], ['view:all', 'All papers'], ['cas:arc', 'Let one fall'], ['cas:ok', 'Everything valid']],
    x: 'Airworthy = the aircraft <b>conforms to its approved design</b> and is <b>in a condition for safe operation</b>. Both are needed.',
    q: { q: 'What does it mean that an aircraft is airworthy?', a: ['It conforms to its approved design and is in a condition for safe operation', 'It has flown within the last 90 days', 'It carries no open entries in the technical log', 'It is insured and has a noise certificate'], c: 0, why: 'Both halves count. An open defect can be acceptable under the MEL, but the design and the condition must be right.' } },
  { t: 'From the design to the aircraft', s: 'Type certificate and certificate of airworthiness', labels: ['Type certificate', 'Registration', 'Certificate of airworthiness'],
    set: { mode: 'docs', set: 'chain', cas: 'ok', view: 'face' },
    b: `<p>The <b>type certificate</b> (purple) approves a design, for example the A321neo. It belongs to the manufacturer and covers every aircraft of the type.</p><p>The <b>certificate of airworthiness</b>, CofA (blue), belongs to <b>one</b> aircraft. The <b>State of Registry</b> issues it when this aircraft conforms to the type design.</p>
<ul><li>In the EU the CofA is issued for an <b>unlimited</b> duration. It stays valid only while its conditions are met.</li><li>Other ICAO States must recognise it if it meets at least the standards of <b>Annex 8</b>.</li></ul>`,
    acts: [['view:face', 'Read the sheets'], ['view:side', 'From the side'], ['view:all', 'All papers']],
    x: 'Type certificate: the <b>design</b>. CofA: the <b>individual aircraft</b>, issued or rendered valid by the <b>State of Registry</b> (Chicago Convention, Article 31). Standards: ICAO <b>Annex 8</b>.',
    q: { q: 'Which State issues the certificate of airworthiness of an aircraft or renders it valid?', a: ['The State of Registry', 'The State of Manufacture', 'The State of the Operator in every case', 'The State of Destination'], c: 0, why: 'Article 31 of the Chicago Convention gives this duty to the State in which the aircraft is registered.' } },
  { t: 'The yearly review', s: 'The airworthiness review certificate, ARC', labels: ['Certificate of airworthiness', 'Airworthiness review certificate'],
    set: { mode: 'docs', set: 'chain', cas: 'arc', view: 'all' },
    b: `<p>The CofA has no end date, so somebody must check again and again. The result is the <b>airworthiness review certificate</b>, ARC. It is valid for <b>1 year</b>.</p><p>Watch what happens when it runs out: the CofA still stands, but the light turns red.</p>
<ul><li>The review covers the records <b>and</b> a physical survey of the aircraft.</li><li>In a <b>controlled environment</b> the CAMO may extend the ARC <b>twice, by 1 year each</b>. Then a full review is due again.</li><li>Controlled: for the last 12 months managed by one CAMO and maintained by approved organisations.</li></ul>`,
    acts: [['cas:arc', 'ARC expired'], ['cas:ok', 'Everything valid'], ['view:face', 'Read the sheets']],
    x: 'ARC: valid for <b>1 year</b>. In a controlled environment it can be <b>extended twice for 1 year</b>. A full review may be done up to <b>90 days</b> early without losing time.',
    q: { q: 'How long is an airworthiness review certificate valid, and how often can it be extended in a controlled environment?', a: ['1 year, extended at most twice for 1 year each', '1 year, extended without limit', '3 years, no extension', 'Unlimited, as long as the CofA is valid'], c: 0, why: 'One year plus two extensions of one year. A full airworthiness review follows at the latest after three years.' } },
  { t: 'When the papers fall', s: 'What ends the validity', labels: ['Type certificate', 'Registration', 'Certificate of airworthiness', 'Airworthiness review certificate', 'Release to service'],
    set: { mode: 'docs', set: 'chain', cas: 'mod', view: 'all' },
    b: `<p>Somebody screwed an extra antenna to the fuselage without <b>approved data</b>. The aircraft no longer matches its type design, and the CofA loses its basis. Everything that builds on it falls too.</p><p>Try the other causes and watch where the row starts to fall.</p>
<ul><li><b>Off the register:</b> the certificates end with the registration.</li><li><b>Type certificate suspended:</b> all aircraft of the type stay on the ground.</li><li>An overdue <b>airworthiness directive</b>, AD, also makes the aircraft not airworthy.</li></ul>`,
    acts: [['cas:mod', 'Unapproved change'], ['cas:reg', 'Off the register'], ['cas:tc', 'Type certificate suspended'], ['cas:ok', 'Everything valid']],
    x: 'The CofA stays valid only while the aircraft <b>conforms to the type design</b>, meets the <b>continuing airworthiness</b> requirements and <b>stays on the same register</b>. Airworthiness directives are <b>mandatory</b>.',
    q: { q: 'A mandatory airworthiness directive was not carried out in time. What follows?', a: ['The aircraft must not fly until the directive is complied with', 'The flight may continue under MEL category C', 'The commander may accept it for one flight', 'Only the insurance is affected'], c: 0, why: 'Compliance with airworthiness directives is a condition of continuing airworthiness. Neither the MEL nor the commander can set it aside.' } },
  { t: 'Signed after the work', s: 'The certificate of release to service', labels: ['Release to service'],
    set: { mode: 'docs', set: 'chain', cas: 'crs', view: 'all' },
    b: `<p>Last night a wheel was changed. The wheel is fine, but the green sheet falls: nobody signed the <b>certificate of release to service</b>, CRS.</p><p>Without this signature the aircraft may not fly after maintenance.</p>
<ul><li>For airliners, <b>certifying staff</b> of an approved maintenance organisation (Part-145) sign it.</li><li>It confirms that the ordered work was done properly and that no known defect endangers flight safety.</li><li>The crew find it in the <b>aircraft technical log</b>.</li></ul>`,
    acts: [['cas:crs', 'Work not signed'], ['cas:ok', 'Signed'], ['view:side', 'From the side']],
    x: 'A <b>CRS</b> must be issued <b>before flight</b> at the completion of any maintenance. Large aeroplanes and airlines: a <b>Part-145</b> organisation.',
    q: { q: 'Who issues the certificate of release to service after maintenance on an airliner?', a: ['Certifying staff on behalf of the approved maintenance organisation', 'The commander before the flight', 'The competent authority', 'The manufacturer of the aircraft'], c: 0, why: 'The Part-145 organisation releases the aircraft through its authorised certifying staff. The commander checks that the release is there.' } },
  { t: 'One flight to the workshop', s: 'The permit to fly', labels: ['Permit to fly', 'Airworthiness review certificate'],
    set: { mode: 'docs', set: 'chain', cas: 'ptf', view: 'all' },
    b: `<p>The ARC has expired and the review can only be done at another airport. For such cases there is the <b>permit to fly</b>. Watch the light: it changes to amber.</p><p>The permit is for an aircraft that does not meet all airworthiness requirements, but is <b>capable of safe flight under defined conditions</b>.</p>
<ul><li>Typical: ferry flight to maintenance, test flights, delivery or export.</li><li>The <b>flight conditions</b> are approved first, for example crew only and no icing.</li><li>It is limited to its purpose and valid for 12 months at most.</li></ul>`,
    acts: [['cas:ptf', 'Ferry flight'], ['view:face', 'Read the permit'], ['cas:arc', 'Without a permit']],
    x: 'A <b>permit to fly</b> is not a licence for normal operation. It needs <b>approved flight conditions</b> and lasts at most <b>12 months</b>. Flights abroad need the agreement of the States overflown, because it is not a standard CofA.',
    q: { q: 'An aircraft without a valid ARC must be flown to its maintenance base. What makes this possible?', a: ['A permit to fly with approved flight conditions', 'A category A entry in the MEL', 'A signature of the commander in the technical log', 'An extension by the flight dispatcher'], c: 0, why: 'The permit to fly covers aircraft that do not meet the airworthiness requirements but can fly safely under defined conditions.' } },
  { t: 'Who does what', s: 'Five people around one aircraft', labels: ['Design organisation', 'Authority', 'CAMO engineer', 'Certifying staff', 'Commander'],
    set: { mode: 'docs', set: 'team', cas: 'ok', view: 'team' },
    b: `<p>Five roles keep the aircraft airworthy. From left to right: design, authority, continuing airworthiness, maintenance and flight crew.</p>
<ul><li>The <b>CAMO</b> plans the maintenance, follows the airworthiness directives and keeps the records. It does not hold the spanner.</li><li>The <b>Part-145</b> organisation does the work and releases the aircraft.</li><li>The <b>commander</b> makes sure that the pre-flight inspection is done and decides whether to accept the aircraft.</li></ul>`,
    acts: [['view:team', 'The team'], ['view:side', 'From the side'], ['set:chain', 'Back to the papers']],
    x: 'The <b>operator</b> is responsible for the continuing airworthiness of its aircraft and works through a <b>CAMO</b>. Maintenance is done by a <b>Part-145</b> organisation.',
    q: { q: 'What is the task of the CAMO?', a: ['It manages continuing airworthiness: programme, directives, records', 'It certifies the design of the aircraft', 'It trains the flight crews', 'It issues the air operator certificate'], c: 0, why: 'CAMO stands for continuing airworthiness management organisation. It manages, and the maintenance organisation carries out the work.' } },
  { t: 'Papers on board', s: 'What must be original', labels: ['Certificate of airworthiness', 'Certificate of registration', 'Radio licence', 'Technical log', 'AOC'],
    set: { mode: 'docs', set: 'board', cas: 'ok', view: 'all' },
    b: `<p>These papers travel with every commercial flight. A <b>golden foot</b> means that the <b>original</b> must be on board.</p>
<ul><li><b>Original:</b> certificate of airworthiness, certificate of registration and the radio licence, if one is required.</li><li><b>AOC:</b> a certified true copy.</li><li>Also on board: the MEL, the flight manual, journey log, mass and balance, weather and NOTAM.</li><li>Lost or stolen on the way? The flight may continue to a place where a replacement can be provided.</li></ul>`,
    acts: [['view:face', 'Read them'], ['view:all', 'All papers']],
    x: 'CAT.GEN.MPA.180: <b>originals</b> of the certificate of registration, the CofA and the aircraft radio licence. The AOC is carried as a <b>certified true copy</b>.',
    q: { q: 'Which of these documents must be carried as an original on a commercial flight?', a: ['The certificate of airworthiness', 'The air operator certificate', 'The insurance certificate', 'The type certificate'], c: 0, why: 'The AOC is a certified true copy, the insurance may be a copy, and the type certificate stays with its holder.' } },
  { g: 'A defect before the flight' },
  { t: 'A defect at the gate', s: 'MMEL and MEL', labels: ['Thrust reverser 1'],
    set: { mode: 'ramp', def: 'rev', view: 'all' },
    b: `<p>The crew arrive and find an entry in the technical log: <b>thrust reverser 1 does not deploy</b>. In principle everything must work. But modern airliners have reserves, so some items may be broken for a limited time.</p>
<ul><li><b>MMEL</b>, master minimum equipment list: written by the manufacturer for the type and approved by EASA.</li><li><b>MEL</b>: the operator's own list, based on the MMEL and approved by its authority. It may be <b>stricter</b> than the MMEL, never more generous.</li><li>The MEL allows flying <b>with</b> a defect. It never says that a defect is good.</li></ul>`,
    acts: [['view:spot', 'The defect'], ['view:all', 'Whole aircraft'], ['tab:dispatch', 'Other defects']],
    x: 'MEL = operator, approved by the <b>competent authority</b>. It is based on the MMEL and must be <b>no less restrictive</b>.',
    q: { q: 'How may the MEL of an operator differ from the MMEL?', a: ['It may be more restrictive, but not less restrictive', 'It may be less restrictive if the commander agrees', 'It must be identical word for word', 'It may add items that the MMEL forbids'], c: 0, why: 'The MMEL is the outer limit. Operators adapt the list to their equipment and routes within it.' } },
  { t: 'Read an entry', s: 'Interval, installed, required, remarks', labels: ['Thrust reverser 1'],
    set: { mode: 'ramp', def: 'rev', view: 'spot' },
    b: `<p>Every item in the MEL has its own entry. In the next step the box at the top right shows the most important lines of it. Each line answers one question.</p>
<ul><li><b>Interval C:</b> how long may it stay broken?</li><li><b>Installed 2, required 1:</b> how many are there and how many must work?</li><li><b>(M)</b> and <b>(O):</b> is there something to do for maintenance and for operations?</li><li><b>Remarks:</b> the conditions, and all of them must be met. Here: deactivated and locked in the stowed position.</li></ul><p>Now let the technician secure the reverser.</p>`,
    acts: [['fix:1', 'Secure it'], ['fix:0', 'As reported'], ['view:all', 'Whole aircraft'], ['tab:dispatch', 'The full entry']],
    x: '<b>Number required for dispatch</b> is the minimum that must work, <b>provided</b> that all conditions in the remarks are met.',
    q: { q: 'An MEL entry shows: installed 2, required 1, with conditions in the remarks. What does this mean?', a: ['One may be inoperative if all conditions are met', 'One may be inoperative without any condition', 'Both must work before the first flight of the day', 'One of them may be removed for good'], c: 0, why: 'The number and the remarks belong together. If one condition is not met, the item must be repaired before the flight.' } },
  { t: 'Maintenance and operations', s: 'The letters (M) and (O)', labels: ['Thrust reverser 1', 'One main wheel brake'],
    set: { mode: 'ramp', def: 'brake', view: 'spot', fix: 1 },
    b: `<p>One brake of the left main gear is <b>deactivated</b>: line capped, flag and placard attached, the wheel turns freely. That was the <b>(M)</b> procedure.</p><p>Now the crew have their part, the <b>(O)</b> procedure: a new calculation for take-off and landing with three brakes.</p>
<ul><li><b>(M)</b> must be complete <b>before</b> the flight. Normally maintenance staff do it.</li><li><b>(O)</b> applies when planning and during the flight. Normally the crew do it.</li><li>A <b>placard</b> at the control reminds everybody that the item is out of use.</li></ul>`,
    acts: [['fix:0', 'Before (M)'], ['fix:1', 'After (M)'], ['view:all', 'Whole aircraft']],
    x: '<b>(M)</b> maintenance procedure: before operating with the item inoperative. <b>(O)</b> operational procedure: when planning for and operating with the item inoperative. The <b>operator</b> is responsible for both.',
    q: { q: 'What does the symbol (O) in the MEL mean?', a: ['An operational procedure must be applied for planning and flight', 'The item is optional', 'The item must be overhauled', 'Only one item may be inoperative'], c: 0, why: 'O stands for operational. Examples are a performance correction, a lower flight level or a switch that must stay off.' } },
  { t: 'The conditions decide', s: 'Same defect, different flight', labels: ['Left navigation light'],
    set: { mode: 'ramp', def: 'nav', view: 'spot' },
    b: `<p>The red light on the left wing tip is dark. Can we go? That depends on the flight. The entry says: <b>daylight operation only</b>.</p><p>Switch to night and watch the verdict. Then try the wing anti-ice and the wiper.</p>
<ul><li>At night other aircraft read your direction from these lights.</li><li>A return flight after sunset is a new question. Think about the <b>whole day</b>.</li></ul>`,
    acts: [['fl:none', 'By day'], ['fl:night', 'At night'], ['go2:wai.ice', 'Anti-ice and icing'], ['go2:wiper.rain', 'Wiper and rain'], ['go2:nav', 'Back to the light']],
    x: 'Check the conditions for the <b>complete planned operation</b>: day or night, icing, precipitation, thunderstorms, the runway and the route.',
    q: { q: 'The wing anti-ice valve is inoperative and secured closed. The MEL allows flight outside known or forecast icing conditions. Icing is forecast at the destination. What applies?', a: ['The flight must not be dispatched with this defect', 'The flight may go if the crew promise to leave the ice quickly', 'The flight may go at reduced speed', 'The condition applies only to the departure'], c: 0, why: 'Forecast icing is enough. The condition covers the whole flight, not only the departure.' } },
  { t: 'Flying with limits', s: 'One pack, one lower level', labels: ['Air conditioning pack 1'],
    set: { mode: 'ramp', def: 'pack', view: 'spot' },
    b: `<p>The fairing under the belly is taken off. Of the two <b>air conditioning packs</b>, number 1 (red) gives no air. Number 2 (green) can supply the cabin alone, but only up to a lower level.</p>
<ul><li>In this MEL: <b>at or below FL 315</b>. Lower means more fuel and maybe other weather.</li><li>No <b>EDTO</b> flight: far from any aerodrome, one pack is not enough of a reserve.</li><li>The dispatcher makes a new flight plan, and the crew check it.</li></ul>`,
    acts: [['fl:edto', 'EDTO flight'], ['fl:none', 'Short flight'], ['go2:apu', 'APU inoperative'], ['go2:pack', 'Back to the pack']],
    x: 'An MEL item can change <b>altitude, mass, fuel, route or runway</b>. The flight planning must be redone with the limit.',
    q: { q: 'One of two packs is inoperative and the MEL limits the flight level. What must be done before the flight?', a: ['Plan the flight again with the lower level and its fuel', 'Nothing, the limit is only a recommendation', 'Ask ATC for permission to use the MEL', 'Climb to the normal level if the cabin stays cool'], c: 0, why: 'The limit is a condition of the entry. The fuel for the lower level must be on board.' } },
  { t: 'Not in the list', s: 'Fuel leak and coffee maker', labels: ['Fuel leak', 'Coffee maker'],
    set: { mode: 'ramp', def: 'leak', view: 'spot' },
    b: `<p>Fuel drips from the left wing. You search the MEL and find <b>nothing</b>. That is not a permission. It means the opposite.</p>
<ul><li>Everything that concerns <b>airworthiness</b> and is not listed must work. Wings, flaps, engines and landing gear are not listed, because they are always needed.</li><li>Comfort items like the coffee maker are <b>not related to safety</b>. The operator has its own process for them.</li><li>In doubt, ask maintenance. Do not guess.</li></ul>`,
    acts: [['go2:leak', 'Fuel leak'], ['go2:cof', 'Coffee maker']],
    x: 'Items related to airworthiness that are <b>not in the MEL</b> are automatically <b>required to be operative</b>.',
    q: { q: 'A defective item that is important for safety does not appear in the MEL. What follows?', a: ['It must be repaired before the flight', 'It may be ignored, because no limit is given', 'It falls into category D automatically', 'The commander may accept it for three days'], c: 0, why: 'The list names what may be inoperative. Everything else that belongs to airworthiness must work.' } },
  { t: 'A part is missing', s: 'The configuration deviation list, CDL', labels: ['Flap track fairing'],
    set: { mode: 'ramp', def: 'cdl', view: 'spot' },
    b: `<p>The rear part of one <b>flap track fairing</b> is gone. Nothing is broken inside, but a piece of the outer shape is missing. For this there is another list: the <b>CDL</b>.</p>
<ul><li><b>MEL:</b> equipment that does not work.</li><li><b>CDL:</b> secondary airframe and engine parts that are missing, such as fairings, seals and covers.</li><li>The CDL belongs to the flight manual. It gives the penalty for mass, performance and fuel.</li></ul>`,
    acts: [['fix:1', 'After the inspection'], ['fix:0', 'As found'], ['go2:rev', 'Compare: MEL item'], ['go2:cdl', 'Back to the fairing']],
    x: '<b>MEL</b> = inoperative equipment. <b>CDL</b> = missing secondary airframe or engine parts. The commander accepts the aircraft in accordance with the <b>CDL or MEL</b>.',
    q: { q: 'A small fairing is missing from the wing. In which document does the crew look first?', a: ['The configuration deviation list', 'The minimum equipment list', 'The cabin defect list', 'The type certificate'], c: 0, why: 'Missing external parts belong to the CDL. The MEL is about equipment that does not work.' } },
  { t: 'Two defects together', s: 'Each one allowed, both not', labels: ['Cockpit voice recorder', 'Flight data recorder'],
    set: { mode: 'ramp', def: 'cvr', def2: 'fdr', view: 'spot' },
    b: `<p>The tail is cut open. The cockpit voice recorder may fail for a short time, <b>provided the flight data recorder works</b>. The entry of the data recorder says the same the other way round. Today both are broken: no dispatch.</p>
<ul><li>Always read all open items <b>together</b>.</li><li>The MEL cannot foresee every combination. Do two items need the same reserve? Do they load the crew at the same moment?</li><li>Second example: a reverser and a brake. Both are allowed, but both make stopping harder.</li></ul>`,
    acts: [['go2:cvr', 'Only the voice recorder'], ['go2:cvr+fdr', 'Both recorders'], ['go2:rev+brake', 'Reverser and brake'], ['view:all', 'Whole aircraft']],
    x: 'Before dispatch with <b>several items</b>, make sure that the interaction does not reduce safety to an unacceptable level or increase the workload unduly.',
    q: { q: 'Two different items are inoperative and each one is allowed by the MEL. What must the commander consider?', a: ['How the two defects act together', 'Nothing more, two permissions are enough', 'Only the item with the shorter interval', 'Only the item that was reported first'], c: 0, why: 'The MEL cannot cover all combinations. The interaction and the workload must be judged in addition.' } },
  { g: 'How long?' },
  { t: 'The clock is running', s: 'Categories B, C and D', labels: ['Today', 'Last day'],
    set: { mode: 'cal', cat: 'C', ext: 0, view: 'all', play: true },
    b: `<p>Every tile is one day. The aircraft rolls through the calendar until it reaches the barrier: the end of the <b>rectification interval</b>. After that it must not fly with the defect.</p>
<ul><li><b>B:</b> 3 calendar days.</li><li><b>C:</b> 10 calendar days.</li><li><b>D:</b> 120 calendar days.</li><li>These are calendar days, so weekends and days on the ground count too.</li></ul>`,
    acts: [['cat:B', 'B: 3 days'], ['cat:C', 'C: 10 days'], ['cat:D', 'D: 120 days'], ['view:along', 'Along the days']],
    x: '<b>B = 3, C = 10, D = 120</b> consecutive calendar days, always <b>excluding the day of discovery</b>.',
    q: { q: 'Within which time must a category C item be rectified?', a: ['10 calendar days, excluding the day of discovery', '3 calendar days, including the day of discovery', '10 flights', '120 calendar days'], c: 0, why: 'C is ten calendar days. B is three and D is 120.' } },
  { t: 'Day zero', s: 'When does the count start?', labels: ['Day of discovery', 'Last day', 'Today'],
    set: { mode: 'cal', cat: 'B', ext: 0, view: 'start', t: 0 },
    b: `<p>The grey tile is the <b>day of discovery</b>: the calendar day on which the defect was written into the technical log. It does <b>not</b> count, no matter if it was 06:00 or 23:50.</p>
<ul><li>Entry on Monday 4 January, category B.</li><li>Day 1 is Tuesday, day 2 Wednesday, day 3 <b>Thursday 7 January</b>.</li><li>The repair must be done by the end of Thursday.</li></ul>`,
    acts: [['play:1', 'Let it roll'], ['view:start', 'Day zero'], ['view:all', 'All days'], ['cat:C', 'Category C']],
    x: 'Count from the <b>day after</b> the entry. Entry on the 4th, category C: last day is the <b>14th</b>.',
    q: { q: 'A category B defect is entered in the technical log on 4 January at 09:00. What is the last day for the repair?', a: ['7 January', '6 January', '8 January', '14 January'], c: 0, why: 'The 4th is day zero. The 5th, 6th and 7th are the three calendar days.' } },
  { t: 'Category A', s: 'The entry names its own limit', labels: ['Last flight', 'Today'],
    set: { mode: 'cal', cat: 'A', ext: 0, view: 'all', play: true },
    b: `<p>Category <b>A</b> has no standard interval. The remarks say how long. The example is the cockpit voice recorder: at most <b>8 further flights</b> and <b>72 hours</b>, whichever comes first. Now every tile is one flight.</p>
<ul><li>A limit can be in flights, hours, days or "until the next base".</li><li>A busy short-haul aircraft uses 8 flights in two days.</li></ul>`,
    acts: [['cat:A', 'A: 8 flights'], ['cat:B', 'B for comparison'], ['view:along', 'Along the flights']],
    x: '<b>A</b>: no standard interval, the time is stated in the <b>remarks</b>. Category A cannot be extended.',
    q: { q: 'What is the rectification interval of a category A item?', a: ['The one stated in the remarks of the entry', 'Always 1 calendar day', 'Always 3 calendar days', 'No limit'], c: 0, why: 'For A, no standard interval is given. The entry itself names the condition.' } },
  { t: 'One more time', s: 'Rectification interval extension', labels: ['Extension', 'Last day', 'Today'],
    set: { mode: 'cal', cat: 'C', ext: 1, view: 'all', play: true },
    b: `<p>Day 10, and the spare part is stuck at customs. The operator may use a <b>one-time extension</b>. The yellow tiles show it: at most the <b>same length</b> again.</p>
<ul><li>Only for <b>B, C and D</b>, and only if the authority has approved the procedure of the operator.</li><li>Only when something <b>beyond the control</b> of the operator prevents the repair.</li><li>The operator informs its authority within 1 month and repairs at the earliest opportunity.</li></ul>`,
    acts: [['ext:0', 'Without extension'], ['ext:1', 'With extension'], ['cat:B', 'Category B'], ['cat:C', 'Category C']],
    x: 'Extension: <b>once</b>, for B, C or D, <b>not longer than the original interval</b>. Lack of time or a convenient schedule is no reason.',
    q: { q: 'By how much may a category B interval be extended at most?', a: ['Once, by 3 more days', 'Twice, by 3 days each', 'By 10 days', 'It cannot be extended at all'], c: 0, why: 'One extension, not longer than the original interval. For category B that is three days.' } },
  { g: 'Go or no go' },
  { t: 'Until when does the MEL apply?', s: 'Pushback and own power', labels: ['Tug', 'Flight has started'],
    set: { mode: 'push', view: 'all', t: 0, play: true },
    b: `<p>The tug pushes the aircraft back. It moves, but <b>not under its own power</b>, so the MEL still applies. A defect now means: look in the MEL, and return to the stand if needed.</p><p>At the blue line the aircraft starts to roll by itself. From here the <b>flight has started</b>.</p>
<ul><li>A failure after this point belongs to the <b>abnormal procedures</b> and good airmanship.</li><li>The commander may still look in the MEL before deciding to continue. It shows what the next dispatch would need.</li></ul>`,
    acts: [['t:14', 'Failure in the pushback'], ['t:56', 'Failure while taxiing'], ['t:0', 'From the start'], ['view:deck', 'From the flight deck']],
    x: 'The MEL applies up to the <b>commencement of the flight</b>: the point at which the aircraft begins to move <b>under its own power</b> for the purpose of taking off.',
    q: { q: 'Until which moment do the provisions of the MEL apply?', a: ['Until the aircraft moves under its own power for take-off', 'Until the doors are closed', 'Until the take-off run begins', 'During the whole flight'], c: 0, why: 'Commencement of flight is the moment of moving under own power. After that, abnormal procedures and the judgement of the commander apply.' } },
  { t: 'The commander decides', s: 'Allowed does not mean obliged', labels: ['Weather radar'],
    set: { mode: 'ramp', def: 'radar', view: 'spot', fl: { storm: 1 } },
    b: `<p>The nose is open and the weather radar is dead. Thunderstorms are forecast, so the entry says no. But look at the case <b>without</b> a thunderstorm forecast: the MEL allows it. Must the commander fly?</p>
<ul><li>No. The commander may <b>refuse</b> an item that the MEL allows and ask for a repair, for example because of the route, the crew or other open items.</li><li>The other way round is <b>not</b> possible: the commander cannot accept less than the MEL demands.</li></ul>`,
    acts: [['fl:none', 'No thunderstorms'], ['fl:storm', 'Thunderstorms'], ['view:all', 'Whole aircraft'], ['tab:practice', 'Decide yourself']],
    x: 'The commander <b>decides on acceptance</b> of the aircraft with unserviceabilities in accordance with the CDL or MEL. The commander may be <b>stricter</b>, never more generous.',
    q: { q: 'The MEL allows the flight with a certain defect. What may the commander do?', a: ['Refuse the item and require a repair before the flight', 'Nothing, the MEL obliges to fly', 'Accept further defects outside the MEL', 'Extend the rectification interval alone'], c: 0, why: 'The final acceptance is with the commander, who can demand more than the MEL but not less.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'lufttuechtigkeit', open: setupLesson, act, isActive, after: () => changed() }); }
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; Object.assign(S, DEFS(), s); S.fl = Object.assign(FL0(), s.fl || {}); setMode(s.mode, s.t || 0, s.view, !!s.play || s.mode === 'docs'); }
function openLesson(k, st) { if (k < 0) LES.list(); else LES.open(k, st || 0); }
const split = c => { const i = c.indexOf(':'); return [c.slice(0, i), c.slice(i + 1)]; };
// go2: Defekte (mit + verbunden), nach dem Punkt die Bedingung des Fluges
const go2 = v => { const [d, f] = v.split('.'), [a, b] = d.split('+'); return { a, b: b || '', f: f || '' }; };
const noFl = () => !Object.values(S.fl).some(Boolean);
function isActive(c) {
  const [k, v] = split(c);
  if (k === 'view') return S.view === v; if (k === 'fl') return v === 'none' ? noFl() : !!S.fl[v]; if (k === 'fix' || k === 'ext') return S[k] === +v; if (k === 'cas') return S.mode === 'docs' && S.set === 'chain' && S.cas === v; if (k === 'set') return S.set === v; if (k === 'cat') return S.cat === v;
  if (k === 'go2') { const g = go2(v); return S.def === g.a && S.def2 === g.b && (!g.f || !!S.fl[g.f]); } return false;
}
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = split(g), stay = () => { applyMode(); lightMode(); if (LES) LES.refresh(); changed(); syncUi(); };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (views().some(q => q[0] === v)) go(v); return; }
  if (k === 't') { S.t = clamp(+v, 0, TMAX()); S.play = true; S.pfail = v === '0' ? 0 : +v; shadowT = 0; go(S.view, true); syncUi(); return; }
  if (k === 'play') { S.t = 0; S.play = true; go('all'); syncUi(); return; }
  if (k === 'fl') { const on = v !== 'none' && !S.fl[v]; if (S.tab === 'lessons') S.fl = FL0(); if (v === 'none') S.fl = FL0(); else S.fl[v] = S.tab === 'lessons' ? 1 : on ? 1 : 0; stay(); return; }
  if (k === 'fix') { S.fix = +v; stay(); return; }
  if (k === 'go2') { const q = go2(v); S.def = q.a; S.def2 = q.b; S.fix = 0; S.fl = FL0(); if (q.f) S.fl[q.f] = 1; setMode('ramp', 0, S.view === 'all' ? 'all' : 'spot', false); return; }
  if (k === 'def') { S.def = v; if (S.def2 === v) S.def2 = ''; S.fix = 0; setMode('ramp', 0, 'spot', false); return; }
  if (k === 'def2') { S.def2 = v === S.def ? '' : v; S.fix = 0; setMode('ramp', 0, S.def2 ? 'spot2' : 'spot', false); return; }
  if (k === 'cas') { const same = S.mode === 'docs' && S.set === 'chain'; S.cas = v; S.set = 'chain'; setMode('docs', 0, same && S.view !== 'face' ? S.view : 'all', true); return; }
  if (k === 'set') { S.set = v; S.cas = 'ok'; setMode('docs', 0, v === 'team' ? 'team' : 'all', false); return; }
  if (k === 'cat' || k === 'ext') { S[k] = k === 'ext' ? +v : v; if (S.cat === 'A') S.ext = 0; setMode('cal', k === 'ext' && +v ? CALT() * 0.42 : 0, S.mode === 'cal' && S.view !== 'start' ? S.view : 'all', true); }
}
