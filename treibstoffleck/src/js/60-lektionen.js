// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter, Fall, Uhrzeit, Handgriffe und Ansicht ein. Ohne Angabe gilt: Fall ok, 4.600 kg je Flügel.
// v: 0 = Wertekarte bleibt im Schritt Watch zu.
// log: [Minute, Handgriff, Wert]. Quellen: Untersuchungsberichte Air Transat 236, EI-HEZ (AAIB), VH-VZT (ATSB), Airbus Safety first, EASA Air OPS.
const LESSONS = [
  { g: 'The fuel check' },
  { v: 0, t: 'Where the fuel sits', s: 'Three tanks, two feed lines', labels: ['Left tank', 'Right tank', 'Centre tank', 'Crossfeed'],
    set: { mode: 'flight', view: 'tanks', L: 6150, R: 6150, C: 2600, t: 0 },
    b: `<p>This A321neo has a tank in each wing and a <b>centre tank</b> between them. Each engine is fed from <b>its own wing tank</b>.</p>
<p>The centre tank empties first. It keeps topping up the wings, because heavy wings bend less under lift.</p>
<ul><li>Green squares: fuel pumps. Rings: valves, open when the bar follows the pipe.</li><li>The <b>crossfeed</b> valve joins both sides. Normally it is closed.</li></ul>`,
    acts: [['t:0', 'Start'], ['t:66', 'Centre tank empty'], ['t:100', 'After 100 minutes'], ['view:engine', 'Pylon and engine']],
    x: 'Centre tank fuel is used first. The weight in the wings relieves the wing root.',
    q: { q: 'Crossfeed closed. What feeds the left engine of this aircraft?', a: ['The left wing tank', 'The centre tank directly', 'Both wing tanks equally', 'The fuller of the two wing tanks'], c: 0, why: 'Each engine draws from its own wing tank. The centre tank only refills the wing tanks.' } },
  { t: 'The fuel check', s: 'On board plus used', labels: ['Left tank', 'Right tank'],
    set: { mode: 'flight', view: 'tanks', t: 0 },
    b: `<p>Two systems measure your fuel. The <b>tank gauges</b> show the fuel on board. The <b>flowmeters</b> count what the engines have used.</p>
<p>Add them. The sum must stay equal to the <b>fuel at departure</b>, here 9,200 kg.</p>
<ul><li>Do it at every waypoint, or at least every 30 minutes, and write it down.</li><li>A small difference is normal. A <b>growing</b> one is not.</li></ul>`,
    acts: [['t:0', 'Start'], ['t:30', 'After 30 minutes'], ['t:60', 'After 60 minutes'], ['t:90', 'After 90 minutes']],
    x: 'Fuel on board + fuel used = fuel at departure. In-flight fuel checks must be made at regular intervals and recorded.',
    q: { q: 'Departure fuel 9,200 kg, fuel used 3,100 kg, fuel on board 5,200 kg. What do you conclude?', a: ['900 kg are missing', 'Everything is normal', '900 kg too much on board', '3,100 kg are missing'], c: 0, why: '5,200 + 3,100 = 8,300 kg. Compared with 9,200 kg, 900 kg have gone somewhere else than the engines.' } },
  { t: 'When the sum shrinks', s: 'A leak at the pylon', labels: ['Leak', 'Left tank', 'Right tank'],
    set: { mode: 'flight', view: 'tanks', case: 'line', t: 0 },
    b: `<p>The red line leaks at the pylon, <b>before</b> the flowmeter. The gauge falls, but the flowmeter never sees the lost fuel.</p>
<p>So the sum shrinks: every 10 minutes about <b>430 kg</b> more are missing.</p>
<ul><li>Compare the two tanks: only one side is falling fast.</li></ul>`,
    acts: [['t:0', 'Start'], ['t:10', '10 minutes'], ['t:20', '20 minutes'], ['t:35', '35 minutes']],
    x: 'If fuel on board plus fuel used keeps falling below the departure fuel, suspect a fuel leak.',
    q: { q: 'Which finding points most clearly to a fuel leak?', a: ['Fuel on board + fuel used is falling steadily', 'Fuel on board is falling steadily', 'Fuel used is rising steadily', 'The centre tank is empty'], c: 0, why: 'Fuel on board always falls and fuel used always rises. Only their sum has to stay constant.' } },
  { t: 'What the check cannot see', s: 'A leak after the flowmeter', labels: ['Leak', 'Left tank', 'Right tank'],
    set: { mode: 'flight', view: 'engine', case: 'hp', t: 8 },
    b: `<p>This leak is <b>inside the engine</b>, after the flowmeter. The lost fuel is counted as used, so the sum still fits.</p>
<p>Look at the values: the left <b>fuel flow</b> is about three times the right, at the same thrust.</p>
<ul><li>Always compare the fuel used with the <b>flight plan</b> too.</li></ul>`,
    acts: [['case:hp', 'After the flowmeter'], ['case:line', 'Before the flowmeter'], ['t:30', 'After 30 minutes'], ['view:tanks', 'Tanks']],
    x: 'A correct sum does not rule out a leak. Check fuel flow and compare fuel used with the plan.',
    q: { q: 'Fuel on board + fuel used is correct, but one engine shows a far higher fuel flow at equal thrust. What is possible?', a: ['A leak downstream of the flowmeter', 'A leak in the wing tank', 'A leak in the centre tank', 'A tank gauge that reads too low'], c: 0, why: 'Fuel that leaks after the flowmeter has already been counted as used.' } },
  { v: 0, t: 'Signs of a leak', s: 'Several clues, one answer', labels: ['Leak'],
    set: { mode: 'flight', view: 'behind', case: 'line', t: 12 },
    b: `<p>From behind you see it at once: a white <b>spray</b> trailing from the left pylon. The pilots cannot see this from their seats.</p>
<p>Clues in the cockpit and the cabin:</p>
<ul><li>One tank falls too fast, or an imbalance grows.</li><li>Fuel flow is too high.</li><li>Passengers or crew see spray or smell fuel.</li><li>Odd <b>oil</b> readings: a high flow of cold fuel cools the oil.</li></ul>`,
    acts: [['view:behind', 'From behind'], ['view:engine', 'Pylon'], ['view:winL', 'Cabin window, left'], ['view:tanks', 'Tanks']],
    x: 'Any single clue is a reason for a full fuel check. Do not explain clues away one by one.',
    q: { q: 'Why can a fuel leak at the engine show up as low oil temperature?', a: ['More cold fuel flows through the oil cooler', 'Fuel mixes with the oil', 'The oil leaks out too', 'The engine turns more slowly'], c: 0, why: 'Engine oil is cooled by fuel. A large leak pulls more cold fuel through the cooler.' } },
  { g: 'Imbalance' },
  { t: 'Why tanks drift apart', s: 'Without any leak', labels: ['Left tank', 'Right tank', 'Engine 1', 'Engine 2'],
    set: { mode: 'flight', view: 'tanks', case: 'burn', L: 4350, t: 0 },
    b: `<p>The left engine burns a little more than the right. After an hour the tanks differ, but the <b>sum still fits</b>: no fuel is lost.</p>
<p>With <b>one engine shut down</b> the drift is much faster, because only one tank is used.</p>
<ul><li>Other causes: uneven refuelling, APU running, a crossfeed valve in the wrong position.</li></ul>`,
    acts: [['case:burn', 'Engine burns more'], ['case:eo', 'Left engine off'], ['t:30', '30 minutes'], ['t:60', '60 minutes']],
    x: 'An imbalance is a symptom. Find the cause before you act.',
    q: { q: 'Engine 1 is shut down, crossfeed closed. What happens?', a: ['The right tank becomes the lighter one', 'The left tank becomes the lighter one', 'Both tanks fall equally', 'The centre tank fills up'], c: 0, why: 'Only engine 2 burns fuel, and it draws from the right tank.' } },
  { t: 'Balancing with the crossfeed', s: 'Feed both from the heavy side', labels: ['Left tank', 'Right tank', 'Crossfeed'],
    set: { mode: 'flight', view: 'tanks', case: 'ok', L: 3500, R: 4500, t: 4, log: [[8, 'xf', 1], [8, 'pL', 0]] },
    b: `<p>The left tank is 1,000 kg lighter and the fuel check is correct. The crew opens the <b>crossfeed</b> and switches off the pumps of the <b>lighter</b> side.</p>
<p>Now the right tank feeds both engines. No fuel is pumped from wing to wing: the heavy side is simply <b>burned off</b>.</p>
<ul><li>When level: pumps on, then crossfeed closed.</li></ul>`,
    acts: [['xf:1', 'Open the crossfeed'], ['pL:0', 'Left pumps off'], ['t:33', 'Level after 25 minutes'], ['pL:1', 'Left pumps on'], ['xf:0', 'Close the crossfeed']],
    x: 'Crossfeed open, pumps off on the side with less fuel. Only after a leak has been ruled out.',
    q: { q: 'The left tank holds less fuel, no leak. How do you balance?', a: ['Crossfeed open, left pumps off', 'Crossfeed open, right pumps off', 'Crossfeed closed, left pumps off', 'Crossfeed closed, right pumps off'], c: 0, why: 'With the light side switched off, the heavy right tank feeds both engines.' } },
  { t: 'The forgotten crossfeed', s: 'Perth to Adelaide, 2021', labels: ['Left tank', 'Right tank', 'Crossfeed'],
    set: { mode: 'flight', view: 'tanks', case: 'xopen', t: 0 },
    b: `<p>The crossfeed was left open. One pump pushes a little harder, so the left tank feeds almost everything. The sum <b>still fits</b>.</p>
<p>On 25 October 2021 a Boeing 737 left Perth like this. The crew believed in a leak, <b>shut down a healthy engine</b> and diverted to Kalgoorlie. No fuel had been lost.</p>
<ul><li>Look at the valve position before you look for a leak.</li></ul>`,
    acts: [['t:30', 'After 30 minutes'], ['xf:0', 'Close the crossfeed'], ['t:60', '60 minutes'], ['xf:1', 'Open it again']],
    x: 'Fast imbalance with a correct fuel check: first suspect the crossfeed valve and the pump switches.',
    q: { q: 'One tank falls much faster, but fuel on board + fuel used is exactly right and both fuel flows are equal. Most likely?', a: ['The crossfeed valve is open', 'A leak in the wing tank', 'A leak at the pylon', 'A leak after the flowmeter'], c: 0, why: 'No fuel is missing and no flow is too high. Both engines are drawing from one tank.' } },
  { t: 'How much does it matter?', s: '1,500 kg in cruise', labels: ['Fuel weight, left', 'Fuel weight, right', 'Aileron force'],
    set: { mode: 'balance', view: 'behind', L: 4500, R: 3000, kt: 280 },
    b: `<p>The left wing carries <b>1,500 kg</b> more. The ailerons hold it up with a small, constant deflection.</p>
<p>At high speed this takes only <b>a few percent</b> of the roll control. An advisory at 1,500 kg gives you time to think.</p>
<ul><li>There is <b>no hurry</b> to balance. There is always time for a fuel check first.</li></ul>`,
    acts: [['R:4500', 'Level'], ['R:3000', '1,500 kg apart'], ['R:1500', '3,000 kg apart'], ['hands:0', 'Let go of the controls'], ['hands:1', 'Hold wings level']],
    x: 'An imbalance is rarely urgent. Feeding a leak through the crossfeed can cost you all the fuel.',
    q: { q: 'What is the first thing to do when a fuel imbalance advisory appears?', a: ['Check for a fuel leak', 'Open the crossfeed at once', 'Shut down the engine on the light side', 'Descend immediately'], c: 0, why: 'Balancing is harmless without a leak and dangerous with one. So rule out the leak first.' } },
  { t: 'Slow is worse', s: 'One wing full, one empty', labels: ['Fuel weight, left', 'Fuel weight, right', 'Aileron force'],
    set: { mode: 'balance', view: 'behind', L: 5200, R: 700, kt: 130 },
    b: `<p>Same weight, less speed: the ailerons have less air to work with. On approach 4,500 kg of difference need about <b>40 %</b> of the roll control.</p>
<p>That leaves less for gusts and crosswind.</p>
<ul><li>Drag the speed slider in the Balance tab and watch the ailerons.</li></ul>`,
    acts: [['kt:130', '130 kt'], ['kt:160', '160 kt'], ['kt:250', '250 kt'], ['L:2200', '1,500 kg apart'], ['L:5200', '4,500 kg apart'], ['tab:balance', 'Open the Balance tab']],
    x: 'Aileron force grows with the square of speed. A large imbalance matters most on approach. Follow the flight manual for speed and flaps.',
    q: { q: 'Why does a lateral fuel imbalance need more aileron at low speed?', a: ['Aileron force falls with the square of speed', 'The fuel gets heavier', 'The arm of the fuel gets longer', 'The flaps pull fuel outwards'], c: 0, why: 'The rolling moment of the fuel is constant. The aileron moment falls with dynamic pressure.' } },
  { g: 'Leak or imbalance?' },
  { t: 'Same advisory, two causes', s: 'Ask the sum first', labels: ['Left tank', 'Right tank'],
    set: { mode: 'flight', view: 'top', case: 'line', t: 36 },
    b: `<p>Left tank low, imbalance advisory. It looks like a balancing job. But <b>1,500 kg are missing</b> from the sum.</p>
<p>Switch between both cases. The tank picture is almost the same, only the <b>fuel check</b> tells them apart.</p>
<ul><li>Fuel missing: <b>leak</b> procedure. Crossfeed stays closed.</li><li>Nothing missing, flows equal: imbalance.</li></ul>`,
    acts: [['case:line', 'Case 1'], ['case:xopen', 'Case 2'], ['t:36', 'After 36 minutes'], ['view:winL', 'Look outside']],
    x: 'Never start the imbalance procedure when a leak is suspected. The leak procedure comes first.',
    q: { q: 'Imbalance advisory, and 1,500 kg are missing in the fuel check. What do you do with the crossfeed?', a: ['Keep it closed', 'Open it to balance the tanks', 'Open it for 10 minutes as a test', 'Open it and switch off all pumps'], c: 0, why: 'An open crossfeed can feed the good fuel into the leak.' } },
  { t: '500 lb in 30 minutes', s: 'Venice to Manchester, 2025', labels: ['Right tank', 'Left tank'],
    set: { mode: 'flight', view: 'tanks', case: 'line', side: 1, rate: 620, t: 0 },
    b: `<p>A small leak hides well. Here the right side loses only about <b>100 kg every 10 minutes</b>.</p>
<p>In April 2025 a Boeing 737 crew saw this drift and <b>balanced twice from memory</b> before they opened the checklist. They landed at Stansted. Its leak test: <b>500 lb (about 230 kg) or more within 30 minutes</b> means a leak.</p>
<ul><li>Note the tanks, wait, compare. Crossfeed closed.</li></ul>`,
    acts: [['t:0', 'Note the tanks'], ['t:10', '10 minutes'], ['t:20', '20 minutes'], ['t:30', '30 minutes: compare']],
    x: 'Compare the tank quantities over time with the crossfeed closed. The numbers are in the checklist of your aircraft.',
    q: { q: 'How do you find out which side is leaking?', a: ['Close the crossfeed and compare the tanks over time', 'Open the crossfeed and compare the tanks', 'Switch off all fuel pumps', 'Compare the oil quantity of both engines'], c: 0, why: 'Only with separated sides does each tank show the loss of its own side.' } },
  { v: 0, t: 'Look out of the window', s: 'The cheapest leak detector', labels: ['Leak'],
    set: { mode: 'flight', view: 'winL', case: 'line', t: 12 },
    b: `<p>Send someone to look. From the cabin, behind the wing, a leak at the pylon shows as a <b>white streak</b> under the flaps.</p>
<p>Compare with the right side: nothing there.</p>
<ul><li>A leak from the wing tank starts at the wing itself, here between engine and fuselage.</li><li>At night use a torch or the wing light. <b>No spray seen</b> does not prove that there is no leak.</li></ul>`,
    acts: [['view:winL', 'Left window'], ['view:winR', 'Right window'], ['case:line', 'Leak at the pylon'], ['case:tank', 'Leak in the wing tank']],
    x: 'A visual check from the cabin can confirm a leak and its position. It cannot rule one out.',
    q: { q: 'The cabin crew sees no spray. The fuel check still shows more and more fuel missing. What now?', a: ['Continue to treat it as a leak', 'Treat it as a gauge error', 'Balance the tanks', 'Repeat the check after landing'], c: 0, why: 'Not seeing the spray proves nothing. Trust the growing difference.' } },
  { t: 'The shut-down test', s: 'Leak at engine or pylon', labels: ['Leak', 'Engine 1', 'Left tank'],
    set: { mode: 'flight', view: 'engine', case: 'line', t: 14, log: [[20, 'eL', 0]] },
    b: `<p>Watch the ring in the pylon. When the crew shuts down the left engine, the <b>fuel valve closes</b> and the spray stops.</p>
<p>So the leak was in the line or the engine, behind this valve. The rest of the left fuel is <b>saved</b>.</p>
<ul><li>Now the crossfeed may be opened, to use the left fuel for the right engine.</li><li>The engine stays off: <b>no restart</b>.</li></ul>`,
    acts: [['t:14', 'Leak running'], ['eL:0', 'Shut down engine 1'], ['xf:1', 'Crossfeed open'], ['pR:0', 'Right pumps off'], ['view:tanks', 'Tanks']],
    x: 'Leak stops after engine shutdown: engine or pylon leak. Do not restart. The crossfeed may then be used.',
    q: { q: 'You shut down the engine on the leaking side and the leak stops. What follows?', a: ['The fuel on that side can be used through the crossfeed', 'The engine should be restarted', 'The crossfeed must stay closed for good', 'The leak is in the wing tank'], c: 0, why: 'The closed valve isolates the leak. The tank itself is sound.' } },
  { t: 'A leak in the wing tank', s: 'No valve can stop it', labels: ['Leak', 'Left tank', 'Crossfeed'],
    set: { mode: 'flight', view: 'wing', case: 'tank', t: 14, log: [[20, 'eL', 0], [32, 'eL', 1]] },
    b: `<p>The same test, another answer. With the left engine off, the tank <b>keeps falling</b>. The hole is in the tank itself.</p>
<p>So the crew restarts the engine and lets it burn the left fuel <b>while it lasts</b>.</p>
<ul><li>Crossfeed closed, no balancing.</li><li>The left engine will run dry before the right one. Plan for that.</li></ul>`,
    acts: [['t:14', 'Leak running'], ['eL:0', 'Shut down engine 1'], ['eL:1', 'Restart it'], ['view:tanks', 'Tanks'], ['view:winL', 'From the cabin']],
    x: 'Leak continues after shutdown: wing leak. Restart may be considered, keep the crossfeed closed, never balance.',
    q: { q: 'The engine is off, but its tank keeps losing fuel. Where is the leak?', a: ['In the wing tank', 'In the pylon line', 'In the engine', 'At the flowmeter'], c: 0, why: 'The engine line is shut off. Only the tank itself can still lose fuel.' } },
  { t: 'The wrong move', s: 'Feeding the leak', labels: ['Leak', 'Left tank', 'Right tank', 'Crossfeed'],
    set: { mode: 'flight', view: 'tanks', case: 'line', t: 14, log: [[20, 'xf', 1], [20, 'pL', 0]] },
    b: `<p>The left tank is low, so the crew “balances”: crossfeed open, left pumps off. It is the right drill for the <b>wrong problem</b>.</p>
<p>Now the good right tank feeds the leak. The left quantity stops falling, which <b>looks like success</b>.</p>
<ul><li>Jump ahead: the good right tank is empty, over 2 t of it went overboard.</li></ul>`,
    acts: [['t:20', 'Crossfeed opens'], ['t:50', '30 minutes later'], ['t:90', '70 minutes later'], ['xf:0', 'Close it again']],
    x: 'With an engine or pylon leak, an open crossfeed connects both tanks to the leak.',
    q: { q: 'What is the danger of opening the crossfeed with a leak in the left engine line?', a: ['Fuel from the right tank is lost too', 'The right tank overflows', 'The left engine gets too much fuel', 'The centre tank collapses'], c: 0, why: 'Both tanks now feed the leaking line. A leak on one side becomes a leak on both.' } },
  { t: 'When the gauge is wrong', s: 'Missing on paper only', labels: ['Left tank', 'Right tank'],
    set: { mode: 'flight', view: 'tanks', case: 'gauge', t: 4 },
    b: `<p>Within three minutes 900 kg disappear from the left gauge. Then <b>nothing more</b> happens.</p>
<p>A leak keeps going. A gauge fault jumps and then stays, while fuel flow and the view outside are normal.</p>
<ul><li>The <b>low level</b> warning has its own sensors. If it comes on, believe it, even if the gauge shows more.</li></ul>`,
    acts: [['t:4', 'Before'], ['t:10', 'After the jump'], ['t:40', '30 minutes later'], ['case:line', 'Compare with a leak']],
    x: 'Constant difference: gauge error is likely. Growing difference: leak. Low level sensors are independent of the gauges.',
    q: { q: 'The fuel check shows 900 kg missing. After 30 minutes it still shows 900 kg. Most likely?', a: ['A gauge error', 'A leak in the wing tank', 'A leak at the pylon', 'An open crossfeed'], c: 0, why: 'A leak would have made the difference grow.' } },
  { g: 'Getting it on the ground' },
  { t: 'Which fuel still counts?', s: 'Divert early', labels: ['Leak', 'Left tank', 'Right tank'],
    set: { mode: 'flight', view: 'tanks', case: 'tank', t: 20, rc: 1 },
    b: `<p>Plan as if the leaking tank were <b>already empty</b>. Only the right tank counts.</p>
<p>The values show what is left at landing, at the destination and at the nearest airport. With the good side alone, the destination is <b>out of reach</b>.</p>
<ul><li>Land as soon as possible. Every minute costs fuel twice: burn and leak.</li></ul>`,
    acts: [['div:1', 'Divert now'], ['t:60', 'After 60 minutes'], ['view:behind', 'From behind'], ['tab:flight', 'Open the Flight tab']],
    x: 'With a confirmed leak: land as soon as possible, and do not count on the fuel of the leaking side.',
    q: { q: 'Left wing tank leaking, 3,300 kg in it, 4,200 kg in the right tank. Which fuel do you plan with?', a: ['4,200 kg', '7,500 kg', '5,850 kg', '3,300 kg'], c: 0, why: 'Nobody knows how long the left fuel will last. Only the right tank is reliable.' } },
  { v: 0, t: 'Landing with a leak', s: 'Fuel meets hot brakes', labels: ['Leak'],
    set: { mode: 'flight', view: 'engine', case: 'hp', t: 16 },
    b: `<p>In the air the wind carries the fuel away. On the ground it <b>collects</b>, close to a hot engine and hot brakes.</p>
<p>That is why the plan for landing includes:</p>
<ul><li><b>No reverse thrust</b>: it blows fuel forward, around the engine.</li><li>Tell ATC early and ask for the <b>fire service</b>.</li><li>Let it inspect the aircraft before you taxi to the stand.</li></ul>`,
    acts: [['eL:0', 'Shut down engine 1'], ['eL:1', 'Running'], ['view:behind', 'From behind'], ['view:engine', 'Engine']],
    x: 'Fuel leak: do not use reverse thrust, inform ATC and have the fire service ready.',
    q: { q: 'Why should reverse thrust not be used after a fuel leak?', a: ['Leaking fuel could catch fire', 'The tanks could collapse', 'The aircraft would tip back', 'It uses too much fuel'], c: 0, why: 'Reverse air carries leaking fuel towards hot parts of the engine and the brakes.' } },
  { t: 'Minimum fuel, Mayday fuel', s: 'Two calls, two meanings', labels: ['Left tank', 'Right tank'],
    set: { rc: 1, mode: 'flight', view: 'tanks', case: 'ok', L: 1700, R: 1700, t: 0, log: [[0, 'div', 1]] },
    b: `<p>The leak is stopped, but little fuel is left. Diverting now, you land just above the <b>final reserve</b> of about 1,200 kg: 30 minutes of holding.</p>
<p><b>MINIMUM FUEL</b> tells ATC that any delay may take you below it. <b>MAYDAY FUEL</b> declares that you <b>will</b> land with less.</p>
<ul><li>The amber LO LVL message comes at about 750 kg per wing.</li></ul>`,
    acts: [['t:0', 'Diverting'], ['t:25', '25 minutes'], ['t:45', '45 minutes'], ['t:55', 'Before landing']],
    x: 'MINIMUM FUEL: no emergency, but no more delay. MAYDAY MAYDAY MAYDAY FUEL: landing below final reserve is expected.',
    q: { q: 'You calculate that you will land with less than final reserve fuel. What do you declare?', a: ['MAYDAY MAYDAY MAYDAY FUEL', 'MINIMUM FUEL', 'PAN PAN FUEL', 'Nothing until the engines stop'], c: 0, why: 'Predicted landing fuel below final reserve is an emergency.' } },
  { g: 'Air Transat 236' },
  { t: 'The leak nobody saw', s: '24 August 2001, 04:38 UTC', labels: ['Flight 236', 'Lajes', 'Lisbon'],
    set: { mode: 'atlantic', view: 'map', tA: 8, stop: 94 },
    b: `<p>An Airbus A330 flies from Toronto to Lisbon with 306 people. The height of the curtain is the <b>fuel on board</b>.</p>
<p>At <b>04:38</b> a fuel line on the right engine cracks. The red area is the fuel that should still be there.</p>
<ul><li>At 05:04 the crew sees strange oil readings and works on those.</li><li>Only at <b>05:33</b> an imbalance advisory draws them to the fuel. By then about 7 t are gone.</li></ul>`,
    acts: [['t:8', '04:08'], ['t:38', '04:38 leak starts'], ['t:64', '05:04 oil readings'], ['t:93', '05:33 advisory']],
    x: 'A regular fuel check would have shown the loss long before the first alert.',
    q: { q: 'What could have revealed the leak of flight 236 almost an hour earlier?', a: ['Comparing fuel on board and fuel used', 'Checking the cabin pressure', 'Testing the fuel pumps', 'Opening the crossfeed'], c: 0, why: 'From 04:38 on, the sum of fuel on board and fuel used was falling.' } },
  { t: 'Crossfeed from memory', s: '05:36 UTC', labels: ['Flight 236', 'Fuel missing', 'Lajes'],
    set: { mode: 'atlantic', view: 'chase', tA: 90, stop: 134 },
    b: `<p>The crew opens the <b>crossfeed</b> and switches off the right pumps, from memory. The good left tank now feeds the leaking right engine.</p>
<p>The fuel falls at up to <b>13 t per hour</b>. At 05:45 they turn towards Lajes on the Azores. At <b>06:13</b> the right engine stops.</p>
<ul><li>They doubted the gauges: nobody had ever seen such a loss.</li><li>The imbalance checklist warned about leaks. It was not read.</li></ul>`,
    acts: [['t:93', '05:33 advisory'], ['t:96', '05:36 crossfeed'], ['t:105', '05:45 diversion'], ['t:133', '06:13 engine 2 out']],
    x: 'Read the checklist, even for a familiar drill. The warning about the leak stands there.',
    q: { q: 'What did opening the crossfeed do on flight 236?', a: ['It fed fuel from the good tank to the leaking engine', 'It stopped the leak', 'It moved fuel into the left tank', 'It switched off the left engine'], c: 0, why: 'With the right pumps off, the left tank supplied both engines and the leak.' } },
  { t: 'Nineteen minutes of silence', s: 'The glide to Lajes', labels: ['Flight 236', 'Lajes'],
    set: { mode: 'atlantic', view: 'lajes', tA: 130, stop: 165 },
    b: `<p>At <b>06:26</b> the left engine stops too, 65 NM from Lajes at about 34,500 ft. The green ring shows how far the aircraft can still glide.</p>
<p>The crew arrives high, turns a full circle and touches down at <b>06:45</b>. Everyone survives.</p>
<ul><li>The diversion at 05:45 saved them.</li><li>Now find the leak yourself in the Practice tab.</li></ul>`,
    acts: [['t:133', '06:13'], ['t:146', '06:26 no engines'], ['t:157', '06:37'], ['tab:practice', 'Open Practice']],
    x: 'A leak that is found early is a diversion. A leak that is found late is a glide.',
    q: { q: 'Which decision made the landing of flight 236 possible?', a: ['Diverting to Lajes while the engines still ran', 'Balancing the tanks', 'Shutting down the right engine at 04:38', 'Continuing to Lisbon'], c: 0, why: 'The turn at 05:45 brought the airfield within gliding range.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'treibstoffleck', open: openLesson, act, isActive, after: (k, st) => { const b = $('[data-fk=vals]'); if (st === 'Watch' && b && LESSONS.filter(l => l.t)[k].v !== 0 && b.getAttribute('aria-pressed') !== 'true') b.click(); } }); }
const initOf = s => ({ case: s.case || 'ok', side: s.side || 0, rate: s.rate || 2600, L: s.L || 4600, R: s.R || 4600, C: s.C || 0 });
function openLesson(k) {
  const s = LESSONS.filter(l => l.t)[k].set; Object.assign(S, DEF, { pr: 0, dg: '', seen: {}, stop: s.stop || 0, play: true, rc: s.rc || 0, les: s }); bank = 0;
  if (s.mode === 'balance') Object.assign(S, { L: s.L, R: s.R, kt: s.kt }); else if (s.mode === 'atlantic') S.tA = s.tA; else newFlight(initOf(s), s.log, s.t);
  setMode(s.mode, s.view); syncUi();
}
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (/^(L|R|kt|hands)$/.test(k)) { if (S.mode !== 'balance') setMode('balance'); S[k] = +v; if (k === 'hands' && +v) S.hands = 1; syncUi(); return; }
  if (k === 't') { if (S.mode === 'atlantic') { S.tA = +v; S.stop = 0; } else { if (S.mode !== 'flight') setMode('flight'); if (S.les && +v <= F.t && (S.les.case || 'ok') === INIT.case) { LOG = (S.les.log || []).map(e => e.slice()); calcEnd(); } seek(+v); } S.play = +v === 0 || S.mode === 'atlantic' && +v === AP.t0; syncUi(); return; }
  if (S.mode !== 'flight') setMode('flight');
  if (k === 'case') { const t = F.t; newFlight(Object.assign({}, INIT, { case: v, L: v === 'burn' ? 4350 : INIT.case === 'burn' ? 4600 : INIT.L }), [], t > 1 && !F.done ? t : 0); if (v === 'line' || v === 'tank' || v === 'hp') { if (S.view === 'engine' && v === 'tank') go('wing'); else if (S.view === 'wing' && v !== 'tank') go('engine'); } if (isWin(S.view)) go(INIT.side ? 'winR' : 'winL'); S.play = true; }
  else if (k === 'side') newFlight(Object.assign({}, INIT, { side: +v }), [], 0);
  else if (k === 'div') doAct('div', 1); else { doAct(k, +v); S.play = true; }
  syncUi();
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); if (k === 'tab') return false; if (k === 't') return !S.play && Math.abs((S.mode === 'atlantic' ? S.tA : F.t) - v) < 0.01; if (k === 'view') return S.view === v; if (/^(L|R|kt|hands)$/.test(k)) return S.mode === 'balance' && S[k] === +v;
  if (k === 'case') return INIT.case === v; if (k === 'side') return INIT.side === +v; if (k === 'xf') return F.xf === +v; if (k === 'pL' || k === 'pR') return F.pump[k === 'pR' ? 1 : 0] === +v; if (k === 'eL' || k === 'eR') return (F.eng[k === 'eR' ? 1 : 0] ? 1 : 0) === +v; if (k === 'div') return !!F.div; return false;
}
