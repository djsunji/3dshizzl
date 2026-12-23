// Lektionen (Englisch, EASA-Begriffe): Watch · Try it · Exam tip · Question. set stellt Ort, Zustand, Zeit und Ansicht ein.
// Fertige Änderungen für die Knöpfe «lmc:…»
const LMCS = {
  none: [], one: [{ k: 'pax', z: 3, n: 1 }, { k: 'bag', z: 4, n: 1 }], five: [{ k: 'pax', z: 3, n: 5 }, { k: 'bag', z: 4, n: 5 }], fiveA: [{ k: 'pax', z: 0, n: 5 }], fiveD: [{ k: 'pax', z: 3, n: 5 }], six: [{ k: 'pax', z: 3, n: 6 }], swap: [{ k: 'pax', z: 3, n: 5 }, { k: 'pax', z: 1, n: -5 }], swap2: [{ k: 'pax', z: 3, n: 2 }, { k: 'pax', z: 1, n: -2 }],
  gone: [{ k: 'pax', z: 3, n: -2 }], noshow: [{ k: 'pax', z: 3, n: -2 }, { k: 'bag', z: 4, n: -2 }], c400: [{ k: 'c4', n: 400 }], c500: [{ k: 'c1', n: 500 }], f500: [{ k: 'c1', n: 500 }], a500: [{ k: 'c4', n: 500 }], c600: [{ k: 'c4', n: 600 }], fuel: [{ k: 'fuel', n: 1000 }],
};
const LESSONS = [
  { g: 'The load sheet' },
  { t: 'One page before every flight', s: 'What the load sheet is for', labels: [],
    set: { mode: 'sheet', view: 'all' },
    b: `<p>This page tells the crew how heavy the aircraft is and where its weight sits. Without it the crew has no take-off speeds and no trim setting.</p>
<ul><li>The <b>top half</b> adds up the masses.</li><li>The <b>bottom half</b> gives the balance.</li><li>Under EASA rules every commercial flight needs this mass and balance documentation. It names the person who made it. The person who supervised the loading confirms it, and the <b>commander accepts it</b>.</li></ul>`,
    acts: [['view:board', 'Read the sheet'], ['hl:zfw', 'The masses'], ['hl:mac', 'The balance'], ['hl:hdr', 'Who signs?']],
    x: 'The mass and balance documentation must be <b>acceptable to the commander</b>. If the load is unclear, the flight does not go.',
    q: { q: 'Who must accept the mass and balance documentation before departure?', a: ['The commander', 'The refueller', 'Air traffic control', 'The senior cabin crew member'], c: 0, why: 'Load control prepares it and the loading supervisor confirms the loading. The commander accepts it.' } },
  { t: 'From empty to take-off', s: 'Five numbers in one chain', labels: [],
    set: { mode: 'sheet', view: 'all', hl: 'dow' },
    b: `<p>Start with the aircraft ready for service: <b>dry operating weight</b>, 50,100 kg. Then each line adds something.</p>
<ul><li>Plus traffic load 16,970 = <b>zero fuel weight</b> 67,070 kg.</li><li>Plus take-off fuel 9,500 = <b>take-off weight</b> 76,570 kg.</li><li>Minus trip fuel 6,200 = <b>landing weight</b> 70,370 kg.</li></ul>`,
    acts: [['hl:dow', 'Dry operating weight'], ['hl:ttl', 'Traffic load'], ['hl:tof', 'Take-off fuel'], ['hl:law', 'Landing weight']],
    x: 'Load sheets say <b>weight</b> (DOW, ZFW, TOW, LAW). The exam says <b>mass</b> (DOM, ZFM, TOM, LM). They mean the same thing.',
    q: { q: 'DOM 50,100 kg, traffic load 16,970 kg, take-off fuel 9,500 kg. What is the zero fuel mass?', a: ['76,570 kg', '59,600 kg', '67,070 kg', '57,570 kg'], c: 2, why: '50,100 + 16,970 = 67,070 kg. Zero fuel mass has no fuel in it.' } },
  { t: 'The letter L', s: 'Which maximum limits this flight?', labels: [],
    set: { mode: 'sheet', view: 'board', hl: 'zfw' },
    b: `<p>Three maximums stand on the sheet. Only one of them is reached first. The letter <b>L</b> marks it.</p>
<ul><li>To compare them, turn all three into a take-off weight.</li><li>Maximum ZFW + take-off fuel.</li><li>Maximum TOW as it is.</li><li>Maximum LAW + trip fuel.</li><li>The <b>lowest</b> of the three limits the flight.</li></ul>`,
    acts: [['pre:typ', 'Normal flight'], ['pre:full', 'Full aircraft, more fuel'], ['hl:law', 'Landing weight']],
    x: 'Allowed take-off mass = the lowest of <b>MZFM + take-off fuel</b>, <b>MTOM</b> (or the performance limit) and <b>MLM + trip fuel</b>.',
    q: { q: 'MZFM 75,600, MTOM 93,500, MLM 79,200 kg. Take-off fuel 15,000 and trip fuel 10,800 kg. Which one limits?', a: ['Zero fuel mass', 'Take-off mass', 'Landing mass', 'All three equally'], c: 2, why: '75,600 + 15,000 = 90,600. 79,200 + 10,800 = 90,000. MTOM is 93,500. The lowest is 90,000, from the landing mass.' } },
  { t: 'Underload', s: 'How much more could go on board?', labels: [],
    set: { mode: 'sheet', view: 'board', hl: 'und', pre: 'typ' },
    b: `<p><b>Underload</b> is the free space in kilograms: allowed take-off weight minus actual take-off weight.</p>
<ul><li>The normal flight has 8,530 kg left.</li><li>The full aircraft has only <b>490 kg</b> left. Five passengers with bags already need 485 kg.</li><li>This number decides later whether a last-minute change is possible.</li></ul>`,
    acts: [['pre:typ', 'Normal flight'], ['pre:full', 'Full aircraft'], ['view:all', 'Whole aircraft']],
    x: '<b>Underload = allowed traffic load − actual traffic load.</b> It is given before LMC, so subtract every added kilogram from it.',
    q: { q: 'The underload before LMC is 490 kg. What does this mean?', a: ['The aircraft is 490 kg too heavy', '490 kg of fuel are missing', 'The hold is 490 kg short of its maximum', 'At most 490 kg of extra load still fit'], c: 3, why: 'With 490 kg more, the first maximum mass is reached exactly.' } },
  { t: 'Where the load sits', s: 'Compartments and cabin zones', labels: ['Forward hold', 'Aft hold', 'Zone A', 'Zone D'],
    set: { mode: 'sheet', view: 'all', hl: 'zone' },
    b: `<p>Mass alone is not enough. The sheet also says <b>where</b> the load is.</p>
<ul><li><b>1/1500 4/1820</b> means 1,500 kg in compartment 1 at the front and 1,820 kg in compartment 4 at the back.</li><li><b>A36 B68 C36 D26</b> counts the passengers in each cabin zone.</li><li>The balance is only true if bags and passengers really are there.</li></ul>`,
    acts: [['hl:zone', 'Cabin zones'], ['hl:cpt', 'Compartments'], ['view:cabin', 'Into the cabin'], ['view:holds', 'Into the holds']],
    x: 'A load sheet can have the <b>right mass and the wrong balance</b>. Check the distribution, not only the totals.',
    q: { q: 'On the sheet stands «1/1500 4/1820». What is it?', a: ['Flight numbers', 'Load in kg in compartments 1 and 4', 'Passengers in zones 1 and 4', 'Fuel in tanks 1 and 4'], c: 1, why: 'First the compartment, then the load in it.' } },
  { t: 'Three centres of gravity', s: 'MACZFW, MACTOW, MACLAW', labels: ['Centre of gravity'],
    set: { mode: 'sheet', view: 'board', hl: 'mac' },
    b: `<p>The CG moves when fuel is added and burned. So the sheet gives it three times, in <b>% MAC</b>.</p>
<ul><li>On this flight: 25.8 % without fuel, 22.5 % at take-off, 24.4 % at landing.</li><li>All three dots must lie <b>inside the green envelope</b>.</li><li>Look at the two bad loads. Their masses are fine, their balance is not.</li></ul>`,
    acts: [['pre:typ', 'Normal flight'], ['pre:fwd', 'Too far forward'], ['pre:aft', 'Too far aft'], ['view:all', 'Whole aircraft']],
    x: 'The CG must stay inside the limits at <b>zero fuel, take-off and landing</b>. It is not enough to check the take-off.',
    q: { q: 'MACTOW is inside the limits, MACZFW is outside. May the flight depart?', a: ['No, all three values must be inside', 'Yes, only take-off counts', 'Yes, if the fuel is burned quickly', 'Yes, with less flap'], c: 0, why: 'The CG travels towards the zero fuel value as fuel burns. It must be inside all the time.' } },
  { t: 'From the sheet to the tail', s: 'The stabiliser trim', labels: ['Stabiliser', 'Centre of gravity'],
    set: { mode: 'sheet', view: 'tail', hl: 'trim' },
    b: `<p>The last balance line is something the crew sets directly: <b>stabiliser trim</b>. It belongs to MACTOW.</p>
<ul><li>CG 22.5 %: trim 4.5 units nose up.</li><li>CG further <b>forward</b>: more nose-up trim.</li><li>CG further <b>aft</b>: less nose-up trim.</li><li>The picture shows the movement of the tailplane twice as large.</li></ul>`,
    acts: [['pre:typ', 'CG 22.5 %'], ['pre:fwd', 'CG far forward'], ['pre:aft', 'CG far aft'], ['view:board', 'Read the sheet']],
    x: 'Trim set for a CG <b>aft</b> of the real one: the aircraft feels <b>nose heavy</b> and rotates late. The other way round, the nose comes up by itself.',
    q: { q: 'The CG moves aft. How does the take-off trim change?', a: ['More nose up', 'Less nose up', 'It does not change', 'Only the rudder trim changes'], c: 1, why: 'With an aft CG the tail has to push down less, so less nose-up trim is needed.' } },

  { g: 'From gate to cockpit' },
  { t: 'Who does what?', s: 'Five people, one page', labels: ['Ramp', 'Turnaround coordinator', 'Cabin crew', 'Pilots'],
    set: { mode: 'flow', t: 0, view: 'all', play: true },
    b: `<p>Watch 45 minutes in one and a half. The sheet fills up while people and bags come on board.</p>
<ul><li><b>Load control</b> plans the load and issues the sheet. The office is often in another city.</li><li>The <b>ramp</b> loads the holds as instructed.</li><li><b>Check-in and gate</b> report the passengers.</li><li>The <b>cabin crew</b> counts heads.</li><li>The <b>turnaround coordinator</b> brings it all together.</li></ul>`,
    acts: [['t:0', 'From the start'], ['t:16', 'Boarding'], ['t:64', 'The sheet is printed'], ['t:74', 'Two are missing']],
    x: 'No one sees everything. The sheet is only as good as the <b>reports that go into it</b>.',
    q: { q: 'Who usually calculates the load sheet of an airliner?', a: ['The first officer', 'The refueller', 'Air traffic control', 'Load control'], c: 3, why: 'Load control calculates it from the reports of gate, ramp and crew. Often this is a central office.' } },
  { t: 'The plan comes first', s: 'Loading instruction for the ramp', labels: ['Forward hold', 'Aft hold'],
    set: { mode: 'flow', t: 8, view: 'holds', play: true },
    b: `<p>Before the first bag moves, load control sends a <b>loading instruction report (LIR)</b>. It says which load goes into which compartment.</p>
<ul><li>Here: 1,500 kg cargo in compartment 1, all bags in compartment 4.</li><li>If something does not fit, the ramp may <b>not</b> simply put it elsewhere. They report it.</li><li>After loading, the supervisor confirms what was really done.</li></ul>`,
    acts: [['t:8', 'Forward hold'], ['t:24', 'Aft hold'], ['view:ramp', 'From the ramp'], ['view:board', 'Read the sheet']],
    x: 'The loading instruction is the <b>plan</b>. The load sheet must show what was <b>really</b> loaded.',
    q: { q: 'A container does not fit into the planned compartment. What must the loader do?', a: ['Put it where there is room', 'Report it, so that load control can correct the balance', 'Leave a note in the hold', 'Tell the passengers'], c: 1, why: 'A different place means a different index, a different CG and a different trim.' } },
  { t: 'Bags become kilograms', s: 'Counted, not weighed', labels: ['Aft hold'],
    set: { mode: 'flow', t: 22, view: 'ramp', play: true },
    b: `<p>This operator does not weigh every passenger and bag on this flight. The sheet uses <b>standard masses</b>.</p>
<ul><li>Adult with hand baggage: 84 kg.</li><li>Child from 2 to 12 years: 35 kg.</li><li>Infant on a lap: no mass of its own, but it is counted.</li><li>Bag within Europe: 13 kg. So 140 bags make 1,820 kg.</li></ul>`,
    acts: [['t:22', 'Bags go up'], ['hl:cpt', 'Compartments'], ['hl:pax', 'Passengers'], ['view:holds', 'Into the holds']],
    x: 'Standard masses are only as good as the <b>category</b>. An adult entered as a child is 49 kg too light on paper.',
    q: { q: '100 adults at 84 kg and 4 children at 35 kg. What is the passenger mass?', a: ['8,736 kg', '8,400 kg', '8,540 kg', '9,100 kg'], c: 2, why: '100 × 84 + 4 × 35 = 8,540 kg.' } },
  { t: 'Watch the balance move', s: 'Boarding changes the CG', labels: ['Centre of gravity', 'Zone A', 'Zone D'],
    set: { mode: 'flow', t: 14, view: 'cabin', play: true },
    b: `<p>Each passenger who sits down changes the numbers. Rows in front of the wing pull the CG forward, rows behind it push it aft.</p>
<ul><li>Zones A and B fill the front, C and D the back.</li><li>The orange ball is the CG at this moment.</li><li>If people change seats after boarding, nobody corrects the sheet by itself.</li></ul>`,
    acts: [['t:14', 'Boarding starts'], ['t:40', 'Half full'], ['view:board', 'Read the sheet'], ['hl:zone', 'Zones on the sheet']],
    x: 'With a <b>partly full</b> cabin, free seating can move the CG a lot. Then seats are assigned, or the operator takes larger safety margins.',
    q: { q: 'When is the seating of the passengers most important for the CG?', a: ['When the cabin is full', 'When only part of the seats is taken', 'Never, passengers are too light', 'Only in aircraft with propellers'], c: 1, why: 'In a full cabin there is only one way to sit. In a half-empty one, everybody could sit at one end.' } },
  { t: 'Front hold first', s: 'So that the tail stays up', labels: ['Forward hold', 'Main wheels'],
    set: { mode: 'flow', t: 6, view: 'all', play: true },
    b: `<p>The aircraft stands on the main wheels and the nose wheel. If too much load is <b>behind</b> the main wheels, the nose lifts and the tail falls down.</p>
<ul><li>That is why cargo goes into the <b>forward</b> hold first.</li><li>Unloading is the other way round: the <b>aft</b> hold first.</li><li>Fuel in the wings helps little, it sits close to the main wheels.</li></ul>`,
    acts: [['t:6', 'Again'], ['t:19', 'Aft hold starts'], ['view:ramp', 'From the ramp'], ['view:holds', 'Into the holds']],
    x: 'Loading: <b>forward first</b>. Unloading: <b>aft first</b>. The balance must also be right while the aircraft is standing.',
    q: { q: 'Both holds are full and the passengers have left through the front door. What do you unload first?', a: ['The aft hold', 'The forward hold', 'The fuel', 'It does not matter'], c: 0, why: 'Emptying the front first leaves all the weight behind the main wheels. The tail could sink to the ground.' } },
  { t: 'The final sheet arrives', s: 'On paper or on the screen', labels: ['Turnaround coordinator', 'Pilots'],
    set: { mode: 'flow', t: 63, view: 'cap', play: true },
    b: `<p>The gate is closed and the numbers are final. The sheet gets an <b>edition number</b> and goes to the cockpit.</p>
<ul><li>On <b>paper</b>, brought by the coordinator.</li><li>Or by <b>ACARS</b> data link, on the screen or printer.</li><li>If a second sheet is made, the first one is <b>no longer valid</b>. Destroy it or mark it.</li></ul>`,
    acts: [['t:63', 'Sheet arrives'], ['hl:hdr', 'Edition number'], ['view:board', 'Read the sheet'], ['ed:2', 'Edition 02']],
    x: 'Only the <b>highest edition</b> counts. A crew with edition 01 in the hand and 02 in the printer has a problem.',
    q: { q: 'After edition 01 the crew receives edition 02. What is right?', a: ['Use the average of both', 'Use edition 01, it was signed', 'Use the one with less mass', 'Use edition 02 and take edition 01 away'], c: 3, why: 'The newest edition replaces all earlier ones.' } },
  { t: 'Does it look right?', s: 'The gross error check', labels: [],
    set: { mode: 'sheet', view: 'board', hl: 'flt', pre: 'typ' },
    b: `<p>The computer adds correctly, but it believes what it is told. So the crew asks one simple question: <b>can this be true?</b></p>
<ul><li>Is it our <b>flight, registration and cabin version</b>?</li><li>Is the fuel the same as on the gauges?</li><li>Is ZFW close to the <b>planned</b> value?</li><li>Do the passengers match the headcount?</li><li>Are CG and trim in the usual range?</li></ul>`,
    acts: [['hl:flt', 'Our aircraft?'], ['hl:tof', 'Our fuel?'], ['hl:zfw', 'As planned?'], ['hl:trim', 'Usual trim?']],
    x: 'A quick test: <b>TOW + underload</b> must be one of the maximums, turned into a take-off mass. Here 76,570 + 8,530 = 85,100 = 75,600 + 9,500.',
    q: { q: 'The planned ZFW was 72,000 kg, the sheet says 66,800 kg. What do you do?', a: ['Accept it, lighter is better', 'Add fuel', 'Ask why before you use it', 'Use the planned value'], c: 2, why: 'Five tonnes are more than 50 people. Either they stayed at home, or the sheet is wrong.' } },

  { g: 'Last-minute changes' },
  { t: 'What is an LMC?', s: 'A small change after the sheet', labels: ['New on board'],
    set: { mode: 'lmc', view: 'all', ops: LMCS.one },
    b: `<p>The sheet is finished. Then one more passenger arrives with a bag. A small change like this may be <b>written on the sheet</b>. It is called a last-minute change, <b>LMC</b>.</p>
<ul><li>What: passenger, bag or cargo.</li><li>Where: zone or compartment.</li><li>Plus or minus, and how many kilograms.</li><li>The new total. Here TOW is now 76,667 kg.</li><li>And: the <b>commander must know</b>.</li></ul>`,
    acts: [['lmc:none', 'The printed sheet'], ['lmc:one', 'One passenger more'], ['view:board', 'Read the sheet'], ['view:cabin', 'Into the cabin']],
    x: 'An LMC is entered in the documentation and <b>brought to the attention of the commander</b>. Words alone in the doorway are not enough.',
    q: { q: 'One passenger is added after the load sheet was completed. What is required?', a: ['Nothing, 84 kg are negligible', 'Enter it as an LMC and tell the commander', 'Send the passenger away', 'Refuel'], c: 1, why: 'The change must be recorded, and the commander must know about it.' } },
  { t: 'How much is too much?', s: 'The limit comes from the operator', labels: ['New on board'],
    set: { mode: 'lmc', view: 'all', ops: LMCS.five },
    b: `<p>EASA gives no fixed number. The <b>operator</b> writes in its operations manual how large an LMC may be, for each aircraft type.</p>
<ul><li>Our invented operator allows <b>5 passengers</b> and <b>500 kg</b> in the holds.</li><li>Five passengers with bags: allowed.</li><li>Six passengers: a new load sheet.</li></ul>`,
    acts: [['lmc:five', 'Five more'], ['lmc:six', 'Six more'], ['lmc:a500', '500 kg cargo'], ['lmc:c600', '600 kg cargo']],
    x: 'The maximum LMC is specified in the <b>operations manual</b>. If it is exceeded, <b>new mass and balance documentation</b> must be prepared.',
    q: { q: 'Where do you find the largest allowed last-minute change?', a: ['In the ICAO flight plan', 'It is always 500 kg', 'In the operations manual of your operator', 'On the fuel receipt'], c: 2, why: 'The operator defines it, so it can be different from airline to airline and from type to type.' } },
  { t: 'Plus five, minus five', s: 'The sum is zero, the change is not', labels: ['New on board', 'Left the aircraft'],
    set: { mode: 'lmc', view: 'cabin', ops: LMCS.swap },
    b: `<p>Five passengers leave zone B and five others sit down in zone D. The mass stays <b>exactly the same</b>. Is this no change?</p>
<ul><li>The CG moves <b>aft</b>, from 22.5 to 24.2 %.</li><li>Ten people changed, not zero. Our operator counts <b>every</b> person, so a new sheet is needed.</li><li>Two against two is still allowed.</li></ul>`,
    acts: [['lmc:swap', 'Five against five'], ['lmc:swap2', 'Two against two'], ['view:board', 'Read the sheet'], ['lmc:none', 'The printed sheet']],
    x: 'Do not count only the <b>net mass</b>. Load that changes its place also changes the <b>balance</b>.',
    q: { q: 'Five passengers get off from the front, five get on at the back. What changes?', a: ['Mass and CG', 'Only the mass', 'Nothing', 'Only the CG'], c: 3, why: 'The mass stays the same, but the CG moves aft and the trim changes.' } },
  { t: 'The no-show', s: 'The person and the bag', labels: ['Missing', 'Aft hold'],
    set: { mode: 'flow', t: 73, view: 'all', play: true },
    b: `<p>166 are checked in, but the headcount says 164. Two passengers never came. Their bags are already in the hold.</p>
<ul><li>For <b>security</b>, bags do not fly without their owner, unless they get extra checks.</li><li>The bags are searched and taken off.</li><li>Then the LMC is: <b>−2 passengers, −2 bags</b>, together −194 kg.</li></ul>`,
    acts: [['t:73', 'Again'], ['t:76', 'Bags come off'], ['view:ramp', 'From the ramp'], ['view:board', 'Read the sheet']],
    x: 'No-show: think of <b>both</b> lines. If the bag stays on board by mistake, the sheet is wrong again.',
    q: { q: 'Three passengers (84 kg each) with four bags (13 kg each) do not show up. What is the LMC?', a: ['−304 kg', '−252 kg', '−291 kg', '+304 kg'], c: 0, why: '3 × 84 + 4 × 13 = 252 + 52 = 304 kg less.' } },
  { t: 'Is there room for it?', s: 'Check the underload first', labels: ['Forward hold'],
    set: { mode: 'lmc', view: 'board', pre: 'full', ops: LMCS.c500 },
    b: `<p>This aircraft is full. The underload is <b>490 kg</b>. A customer wants to send 500 kg more cargo.</p>
<ul><li>500 kg is within the LMC limit of the operator.</li><li>But it is <b>10 kg too much</b> for the landing weight. So: no.</li><li>400 kg would fit. Then 90 kg of underload are left.</li></ul>`,
    acts: [['lmc:c500', '500 kg more'], ['lmc:c400', '400 kg more'], ['lmc:none', 'The printed sheet'], ['view:all', 'Whole aircraft']],
    x: 'An LMC needs <b>two</b> yeses: it is within the operator\'s LMC limit, and <b>all masses and the CG stay inside their limits</b>.',
    q: { q: 'Underload 300 kg. LMC limit of the operator 500 kg. An extra 400 kg of cargo arrives. What now?', a: ['Load it as an LMC', 'Do not load it like this, it exceeds a maximum mass', 'Load it and carry less water', 'Load it and fly faster'], c: 1, why: 'The LMC limit does not matter if the underload is smaller. 100 kg are too much.' } },
  { t: 'Trim it again', s: 'The same five people, two places', labels: ['Centre of gravity', 'New on board'],
    set: { mode: 'lmc', view: 'all', ops: LMCS.fiveA, hl: 'trim' },
    b: `<p>Five extra passengers weigh 420 kg. For the balance it matters <b>where</b> they sit.</p>
<ul><li>In zone A: CG 22.5 to 21.2 %, trim 4.5 to <b>4.8</b>.</li><li>In zone D: CG 22.5 to 24.1 %, trim 4.5 to <b>4.2</b>.</li><li>The white ball is the CG on the sheet, the orange one is the new CG.</li></ul>`,
    acts: [['lmc:fiveA', 'Five in zone A'], ['lmc:fiveD', 'Five in zone D'], ['view:tail', 'The stabiliser'], ['view:board', 'Read the sheet']],
    x: 'After an LMC, correct <b>mass, CG and trim</b>. Operators use a small table or the electronic flight bag for it.',
    q: { q: 'Five passengers are added in the first rows. What happens?', a: ['CG aft, less nose-up trim', 'CG aft, more nose-up trim', 'CG forward, less nose-up trim', 'CG forward, more nose-up trim'], c: 3, why: 'Load in front of the CG moves it forward. The tail must push down more.' } },
  { t: 'A little more fuel', s: 'Why fuel is special', labels: ['Fuel'],
    set: { mode: 'lmc', view: 'all', ops: LMCS.fuel, hl: 'tof' },
    b: `<p>The weather at the destination gets worse. The commander orders 1,000 kg more fuel after the sheet was printed.</p>
<ul><li>Zero fuel weight stays the same.</li><li>TOW and landing weight go up.</li><li>The CG moves in its own way, because the tanks fill in a fixed order.</li><li>Most operators then want a <b>new load sheet</b>. Ours does too.</li></ul>`,
    acts: [['lmc:fuel', '1,000 kg more'], ['lmc:none', 'The printed sheet'], ['hl:tow', 'Take-off weight'], ['hl:zfw', 'Zero fuel weight']],
    x: 'More fuel changes <b>TOM, LM and performance</b>, but never the zero fuel mass.',
    q: { q: '1,000 kg extra fuel are taken and not burned before landing. Which masses rise?', a: ['Only zero fuel mass', 'Zero fuel and take-off mass', 'Take-off and landing mass', 'All masses'], c: 2, why: 'Zero fuel mass has no fuel in it. The extra fuel is there at take-off and still there at landing.' } },
  { t: 'LMC or new sheet?', s: 'Three questions in order', labels: [],
    set: { mode: 'lmc', view: 'board', ops: LMCS.one },
    b: `<p>Ask three questions, always in this order.</p>
<ul><li><b>1.</b> Are all masses and the CG still inside? If not: take load off.</li><li><b>2.</b> Is it within the LMC limit of the operator? If not: new load sheet.</li><li><b>3.</b> Is anything unclear? Then also a new load sheet.</li><li>If all is well: enter it, correct the totals, tell the commander.</li></ul>`,
    acts: [['lmc:one', 'One passenger'], ['lmc:six', 'Six passengers'], ['lmc:fuel', 'More fuel'], ['tab:lmc', 'Make your own change']],
    x: 'If there is <b>any doubt</b> about the final load, a new load sheet is made. A delay costs minutes.',
    q: { q: 'There were already three small LMCs. A fourth one comes and nobody is sure about the total. What is best?', a: ['A new load sheet', 'Estimate the total', 'Forget the smallest one', 'Decide after take-off'], c: 0, why: 'Several small changes add up. In doubt, start with a clean sheet.' } },

  { g: 'When the sheet is wrong' },
  { t: 'The wrong seat map', s: 'Luton 2020: the nose does not come up', labels: ['CG on the sheet', 'CG really'],
    set: { mode: 'case', c: 'seat', real: 1, run: 1, t: 28, view: 'side', play: true },
    b: `<p>The booking system thought an A320 would fly. An <b>A321</b> came, which is longer. All 157 passengers sat too far <b>forward</b>, and the sheet did not know.</p><p>The pilot pulls at rotation speed. Nothing happens. Only with <b>full thrust</b> does the nose rise.</p>
<ul><li>Compare the take-off as the sheet promised.</li><li>Then look into the cabin at the stand.</li></ul>`,
    acts: [['real:1', 'As it was'], ['real:0', 'As on the sheet'], ['park:all', 'At the stand'], ['park:cabin', 'Into the cabin']],
    x: 'CG too far <b>forward</b>: heavy rotation, longer take-off, higher stall speed. After an <b>aircraft change</b>, check that the seating was adapted.',
    q: { q: 'The real CG is ahead of the forward limit. What do you notice at rotation?', a: ['The nose rises by itself', 'The aircraft hardly rotates, even with full back stick', 'The aircraft turns left', 'The speed drops'], c: 1, why: 'The elevator is not strong enough to lift the heavy nose. More airspeed is needed.' } },
  { t: 'The empty front', s: 'Milan 2017: sitting on the tail', labels: ['Tail', 'CG on the sheet', 'CG really'],
    set: { mode: 'case', c: 'tip', real: 1, run: 1, t: 0, view: 'tail', play: true },
    b: `<p>103 passengers were on board an A320. The sheet had 33 at the front. In reality <b>4</b> sat there, and 52 at the back. When thrust was added, the nose lifted and the tail hit the runway. The crew rejected the take-off.</p>
<ul><li>Engines under the wing push the nose <b>up</b>.</li><li>Our A321neo shows the same pattern.</li><li>The numbers on the sheet were possible. They were just not true.</li></ul>`,
    acts: [['real:1', 'As it was'], ['real:0', 'As on the sheet'], ['park:all', 'At the stand'], ['park:cabin', 'Into the cabin']],
    x: 'CG too far <b>aft</b>: tail strike, tipping, little stability. The cabin crew can stop this chain: <b>«Almost nobody sits in front.»</b>',
    q: { q: 'What makes it even easier for an aft-loaded aircraft to tip onto its tail?', a: ['Wheel brakes', 'A headwind on the nose', 'A full forward hold', 'High thrust of engines mounted under the wing'], c: 3, why: 'The thrust acts below the CG, so it turns the nose up.' } },
  { t: '38 adults as children', s: 'Birmingham 2020: a wrong title', labels: [],
    set: { mode: 'case', c: 'miss', real: 1, run: 0, view: 'board' },
    b: `<p>A computer read the title <b>«Miss»</b> as a child. So 38 women were counted with 35 kg each. The real Boeing 737 was <b>1,244 kg</b> heavier than its sheet. With our masses it is 38 × 49 = <b>1,862 kg</b>.</p>
<ul><li>The CG hardly moves. Nothing looks strange at the stand.</li><li>The speeds and the thrust are calculated for a lighter aircraft.</li><li>It lifts off about one second later.</li></ul>`,
    acts: [['run:1', 'Take-off'], ['real:0', 'As on the sheet'], ['real:1', 'As it was'], ['park:cabin', 'Into the cabin']],
    x: 'Look at the <b>split</b>, not only at the total. 166 passengers with 38 children on a flight without a school holiday: ask.',
    q: { q: '10 adults (84 kg) are entered as children (35 kg). How wrong is the take-off mass on the sheet?', a: ['490 kg too low', '490 kg too high', '350 kg too low', '840 kg too low'], c: 0, why: '10 × (84 − 35) = 490 kg. The aircraft is heavier than the sheet says.' } },
  { t: 'Cargo in the wrong hold', s: 'Right mass, wrong place', labels: ['Forward hold', 'Aft hold', 'CG on the sheet', 'CG really'],
    set: { mode: 'case', c: 'hold', real: 1, run: 0, view: 'all' },
    b: `<p>1,500 kg of cargo should be in compartment 1. It went into compartment 4. The mass is right to the kilogram, but the CG is <b>8.5 % further aft</b>.</p>
<ul><li>The trim is set for 25.5 %, the real CG is at 34 %.</li><li>At rotation the nose rises faster than expected.</li><li>Without fuel the CG is even behind the limit.</li></ul>`,
    acts: [['real:0', 'As on the sheet'], ['real:1', 'As it was'], ['run:1', 'Take-off'], ['view:holds', 'Into the holds']],
    x: 'The loading supervisor confirms the loading <b>as it is</b>. «Loaded as planned» may only be signed by someone who looked.',
    q: { q: 'Cargo planned for the forward hold is in the aft hold. The trim is set as on the sheet. What happens at rotation?', a: ['The aircraft will not rotate', 'The aircraft swings to the side', 'The nose comes up earlier and faster than expected', 'Nothing, the mass is right'], c: 2, why: 'The CG is further aft than the trim setting assumes, so there is too much nose-up trim.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'loadsheet', open: setupLesson, act, isActive, after: () => changed() }); }
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; if (S.night !== isDark()) { S.night = isDark(); lightMode(); } S.quizOpen = null; Object.assign(S, DEFS(), s); S.base = LS.PRE[S.pre]; setMode(s.mode, s.t || 0, s.view, !!s.play); }
function openLesson(k, st) { if (k < 0) LES.list(); else LES.open(k, st || 0); }
const split = c => { const i = c.indexOf(':'); return [c.slice(0, i), c.slice(i + 1)]; }, sameOps = (a, b) => JSON.stringify(LS.norm(a)) === JSON.stringify(LS.norm(b));
function isActive(c) {
  const [k, v] = split(c), m = S.mode;
  if (k === 'view') return S.view === v; if (k === 'night') return !!S.night === !!+v; if (k === 't' || k === 'tab') return false; if (k === 'hl') return S.hl === v;
  return { pre: (m === 'sheet' || m === 'lmc') && S.pre === v, lmc: m === 'lmc' && !!LMCS[v] && sameOps(S.ops, LMCS[v]), case: m === 'case' && S.c === v, real: m === 'case' && !!S.real === !!+v, park: m === 'case' && !S.run && !!S.real && S.view === v, run: m === 'case' && !!S.run === !!+v, ed: S.ed === +v }[k] || false;
}
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = split(g), keep = m => S.mode === m && views().some(q => q[0] === S.view) ? S.view : null; if (S.quizOpen && k !== 'view' && k !== 'night') S.quizOpen = null;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (views().some(q => q[0] === v)) go(v); else if (S.mode === 'case' && S.run) { S.run = 0; setMode('case', 0, v, false); } return; }
  if (k === 'night') { S.night = !!+v; lightMode(); shadowT = 0; refresh(); return; }
  if (k === 'hl') { S.hl = v; refresh(); return; }
  if (k === 't') { S.t = clamp(+v, 0, TMAX()); S.play = true; shadowT = 0; runAll(S.t, null); go(S.view, true); syncUi(); return; }
  if (k === 'ed') { S.pre = 'typ'; S.base = LS.apply(LS.PRE.typ, LS.FLMC); S.ops = []; S.ed = 2; S.hl = 'hdr'; setMode('sheet', 0, 'board', false); return; }
  if (k === 'pre') { S.pre = v; S.base = LS.PRE[v]; S.ed = 1; S.ops = []; const m = S.mode === 'lmc' ? 'lmc' : 'sheet'; setMode(m, 0, keep(m), false); return; }
  if (k === 'lmc') { S.ops = LMCS[v].map(o => ({ ...o })); setMode('lmc', 0, keep('lmc'), false); return; }
  if (k === 'op') { const [w, z, n] = v.split('@'), o = { k: w, n: +n }; if (z !== '') o.z = +z; const N = LS.norm(S.ops.concat([o])), b = S.base; const v0 = q => q.k === 'pax' ? b.ad[q.z] : q.k === 'child' ? b.ch[q.z] : q.k === 'bag' ? b[q.z === 1 ? 'b1' : 'b4'] : q.k === 'fuel' ? b.tof : b[q.k], L = LS.apply(b, N); if (+n > 0 && L.ad.some((q, i) => q + L.ch[i] > LS.SEATS[i]) || N.some(q => v0(q) + q.n < 0)) return;   // nicht mehr Leute als Sitze, nichts unter null
    S.ops = N; if (S.mode !== 'lmc') setMode('lmc', 0, null, false); else refresh(); return; }
  if (k === 'case') { S.c = v; S.t = 0; setMode('case', 0, S.run ? keep('case') : keep('case'), !!S.run); return; }
  if (k === 'park') { S.real = 1; S.run = 0; setMode('case', 0, v, false); return; }   // am Stand, wie wirklich beladen
  if (k === 'real') { S.real = +v; setMode('case', S.run && S.c !== 'tip' ? 26 : 0, keep('case'), !!S.run); return; }
  if (k === 'run') { S.run = +v; setMode('case', S.run && S.c !== 'tip' ? 26 : 0, S.run ? S.c === 'tip' ? 'tail' : 'side' : null, !!S.run); return; }
}
const refresh = () => { S.t = Math.min(S.t, TMAX()); runAll(S.t, null); if (LES) LES.refresh(); changed(); syncUi(); };
