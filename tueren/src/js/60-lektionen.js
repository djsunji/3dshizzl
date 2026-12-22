// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Ort, Ansicht und Zustand ein. Werte aus dem Bild: <span data-v="…">.
// Inhalt nach EASA-Lernzielen 021 (Airframe, Doors and windows; Ice and rain protection). Quellen im README.
const LESSONS = [
  { g: 'Cabin doors' },
  { t: 'Every opening in the hull', s: 'Doors, exits and hatches', set: { place: 'ac', view: 'left', look: 'all' }, labels: ['Passenger door', 'Emergency exit', 'Cargo door', 'Bulk'],
    b: `<p>Each door is a hole in the pressure cabin. The skin around it carries the load past the hole, so the frame is reinforced.</p><ul><li><b>Blue</b>: passenger doors 1 and 4.</li><li><b>Green</b>: emergency exits 2 and 3.</li><li><b>Orange</b>: two cargo doors on the right side. They open outwards and up.</li><li><b>Purple</b>: the small bulk cargo door. It opens inwards.</li></ul>`,
    acts: [['look:pax', 'Passenger doors'], ['look:exit', 'Emergency exits'], ['look:cargo', 'Cargo doors'], ['open:1', 'Open doors']],
    x: 'Doors either use cabin pressure to stay shut (plug type) or need latches that carry the load. Know which is which.',
    q: { q: 'Which door of the A321neo opens inwards?', a: ['The bulk cargo door', 'The forward cargo door', 'Passenger door 1', 'Emergency exit 3'], c: 0, why: 'The bulk door swings into the hold, so cabin pressure holds it shut. The two big cargo doors open outwards to save space in the hold.' } },
  { t: 'Pressure holds it shut', s: 'The plug principle', set: { place: 'door', view: 'cutv', psi: 8 }, labels: ['Stop on the frame', 'Fitting on the door', 'Cabin pressure'],
    b: `<p>You look at the door from outside, the skin is see-through. Blue <b>fittings on the door</b> sit behind orange <b>stops on the frame</b>. Cabin pressure pushes the door outwards against these stops.</p><ul><li>Differential pressure: <b><span data-v="psi"></span></b></li><li>Force on the door: <b><span data-v="dforce"></span></b></li><li>The more pressure, the tighter the door sits. The latches carry almost none of this load.</li></ul>`,
    acts: [['psi:0', '0 psi'], ['psi:2', '2 psi'], ['psi:8', '8 psi'], ['view:stop', 'Look at one stop']],
    x: 'Plug-type door: cabin pressure presses the door against its frame. It cannot blow open, even if the locks are not engaged, as long as it stays in line with its stops.',
    q: { q: 'What is the main advantage of a plug-type door?', a: ['Cabin pressure keeps it closed', 'It needs no seal', 'It is lighter than any other door', 'It can be opened at any altitude'], c: 0, why: 'The load goes through stops into the frame. Latches only keep the door in position.' } },
  { t: 'First up, then out', s: 'How the door gets past its stops', set: { place: 'door', view: 'cutv', psi: 0 }, labels: ['Stop on the frame', 'Fitting on the door', 'Handle'],
    b: `<p>Outwards is blocked by the stops. So the handle first <b>lifts the door by a few centimetres</b>. Now the fittings stand in the gaps between the stops.</p><ul><li>Step 1: the handle turns the shaft and frees the hooks.</li><li>Step 2: the door rises.</li><li>Step 3: it moves out and swings forward on its arm, parallel to the fuselage.</li></ul>`,
    acts: [['door:1', 'Open the door'], ['door:0', 'Close the door'], ['view:inside', 'From inside'], ['cut:0', 'Solid skin']],
    x: 'Other types move the door slightly inwards first and then turn it through the opening. In both cases the first movement goes against the cabin pressure or across its stops.',
    q: { q: 'Why does this door have to rise before it can swing out?', a: ['To move its fittings clear of the stops', 'To drain water from the sill', 'To arm the escape slide', 'To release the cabin seal pressure by heating it'], c: 0, why: 'Behind the stops the door cannot move outwards. Raised, the fittings pass through the gaps.' } },
  { t: 'Can someone open it in flight?', s: 'Force against the handle', set: { place: 'door', view: 'inside', psi: 8 }, labels: ['Handle', 'Fitting on the door'],
    b: `<p>To rise, the door must slide up while the pressure jams it against the stops. Try it at different pressures.</p><ul><li>Differential pressure: <b><span data-v="psi"></span></b></li><li>Force to slide the door up: <b><span data-v="slide"></span></b></li><li>In cruise nobody can do that. Close to the ground the difference is small and a door <b>can</b> open: in 2023 a passenger opened an exit of an Airbus A321 on approach to Daegu, at about 700 ft.</li></ul>`,
    acts: [['try:8', 'Try at 8 psi'], ['try:2', 'Try at 2 psi'], ['try:0.3', 'Try at 0.3 psi'], ['try:0', 'Try at 0 psi']],
    x: 'In cruise the pressure protects the door. At low level only the crew, the locks and the seat belts do.',
    q: { q: 'Why can a plug-type door not be opened by hand in cruise?', a: ['The differential pressure jams it against its stops', 'The handle is electrically disconnected on every type', 'The hinges are locked by the slide', 'The outside air is too cold'], c: 0, why: 'At 8 psi more than 8 tonnes press on this door. Friction at the stops makes it impossible to move.' } },
  { t: 'Red light: do not open', s: 'Residual pressure on the ground', set: { place: 'door', view: 'win', psi: 0.3, cut: false }, labels: ['Residual pressure light'],
    b: `<p>The aircraft is parked, but the outflow valve did not open fully. A little pressure is left: <b><span data-v="psi"></span></b>. On the door that is <b><span data-v="dforce"></span></b>.</p><ul><li>The <b>red light</b> at the window flashes. On this type it works when the slide is disarmed, the engines are off and pressure remains.</li><li>If someone opens now, the door <b>flies open</b> and can throw a person out.</li><li>Stop, tell the flight crew and let the pressure escape first.</li></ul>`,
    acts: [['view:out', 'Door from outside'], ['try:0.3', 'Open anyway'], ['psi:0', 'Release the pressure'], ['psi:0.3', 'Pressure again']],
    x: 'Before opening: check that differential pressure is zero. Fully open outflow valve on the ground, no residual pressure.',
    q: { q: 'After parking, the red cabin pressure light at the door flashes. What do you do?', a: ['Leave the door closed and inform the flight crew', 'Open the door quickly to release the pressure', 'Arm the slide and then open', 'Ignore it, the engines are off'], c: 0, why: 'Even 0.3 psi pushes with about 3 kN, the weight of 300 kg. The door would open violently.' } },
  { t: 'Nothing may let it creep up', s: 'Alaska Airlines 1282', set: { place: 'door', view: 'cutv', psi: 8, bolts: false }, labels: ['Stop on the frame', 'Fitting on the door'],
    b: `<p>Stops only work while the door stays in line with them. Here the parts that hold it down are <b>missing</b>. With every flight the door creeps up a little, until the fittings slip past the stops.</p><ul><li>This happened to a Boeing 737-9 in January 2024. An unused exit was closed with a <b>door plug</b>.</li><li>The four bolts that stop it from moving up had not been put back in the factory.</li><li>The plug left the aircraft in the climb, at about 15,000 ft.</li></ul>`,
    acts: [['bolts:0', 'Bolts missing'], ['bolts:1', 'Bolts fitted'], ['view:stop', 'Look at one stop'], ['view:inside', 'From inside']],
    x: 'Pressure holds a plug against the stops, but only locks or bolts hold it in line with them.',
    q: { q: 'What did the missing bolts of the 737-9 door plug allow?', a: ['The plug moved up, clear of its stops', 'The plug was pulled inwards', 'The seal froze', 'The stops melted'], c: 0, why: 'The NTSB found the stops intact. The plug had moved up and was then pushed out by cabin pressure.' } },
  { t: 'The flight deck door', s: 'Locked, but not in a decompression', set: { place: 'ac', view: 'fd', look: 'none' }, labels: ['Flight deck door'],
    b: `<p>The door behind the pilots is <b>reinforced</b> against intruders and bullets and is locked in flight. The crew sees who is outside and unlocks it from the cockpit.</p><ul><li>An <b>emergency code</b> from the cabin opens it after a delay, if the pilots do not react. The pilots can refuse.</li><li>In a sudden <b>decompression</b> of the cockpit the pressure in the cabin pushes the door open, so that the wall is not damaged.</li><li>If electrical power is lost, the lock of this type releases.</li></ul>`,
    acts: [['fd:1', 'Decompression'], ['fd:0', 'Door locked'], ['view:fd2', 'From the cabin']],
    x: 'The flight deck door must stop intruders, but still let pressure equalise and let the crew escape.',
    q: { q: 'What happens to a locked flight deck door in a rapid decompression of the cockpit?', a: ['It unlocks and opens towards the cockpit', 'It locks more tightly', 'It must be opened with the crash axe', 'It stays shut until landing'], c: 0, why: 'Sensors release the lock and the higher cabin pressure pushes the door open. That limits the load on the wall.' } },

  { g: 'Cargo doors' },
  { t: 'A door that wants to open', s: 'Outward opening, held by hooks', set: { place: 'cargo', view: 'all', seq: 'ok', t: 0 }, labels: ['Cargo door', 'Hook', 'Spool'],
    b: `<p>The big cargo door opens <b>outwards</b>. That saves space in the hold, but there are no stops: cabin pressure tries to push it open.</p><ul><li>Hooks on the door grip round pins on the sill, the <b>spools</b>. They carry the whole load.</li><li>At 8 psi that is <b><span data-v="cforce"></span></b> on this door.</li><li>On the A321neo yellow hydraulic pressure lifts the door. In flight it is held mechanically, without hydraulics.</li></ul>`,
    acts: [['t:0', 'From the start'], ['view:hold', 'Hooks close up'], ['view:big', 'Large model']],
    x: 'Non-plug door: the latches carry the pressure load. That is why it needs locks, a warning and a means to prevent pressurisation.',
    q: { q: 'What carries the pressure load on an outward opening cargo door?', a: ['The latches (hooks) around their spools', 'The hydraulic actuators', 'The door seal', 'The hinge alone'], c: 0, why: 'Hydraulics only move the door. In flight the hooks are held by the mechanism and secured by locks.' } },
  { t: 'Latch and lock', s: 'Two words, two jobs', set: { place: 'cargo', view: 'big', seq: 'ok', t: 2.6 }, labels: ['Latch', 'Lock pin', 'Spool'],
    b: `<p>The large model shows one hook. Watch the order:</p><ul><li>The <b>latch</b> (green hook) holds the door. The brass disc turns it around the spool.</li><li>The <b>lock</b> (red pin) holds the latch. It only fits into the notch of the disc when the hook is <b>fully home</b>.</li><li>So a lock that goes in proves that the latch is closed.</li></ul>`,
    acts: [['t:2.6', 'Play it'], ['seq:short', 'Hook not home'], ['seq:ok', 'Hook home'], ['view:hold', 'On the door']],
    x: 'CS 25.783: latches must stay closed under load without the locks. Each latch has a separate lock, and it must not be possible to lock a latch that is not closed.',
    q: { q: 'What does the lock of a door do?', a: ['It keeps the latch from opening', 'It carries the pressure load', 'It seals the door', 'It lifts the door'], c: 0, why: 'The latch holds the door, the lock holds the latch and monitors its position.' } },
  { t: 'The vent door', s: 'No pressure without locks', set: { place: 'cargo', view: 'big', seq: 'short', t: 4 }, labels: ['Vent door', 'Lock pin', 'Latch'],
    b: `<p>The hook is not fully home. The pin hits the disc and stops. The small <b>vent door</b> is linked to the same pin, so it <b>stays open</b>.</p><ul><li>Air escapes through it. The cabin cannot be pressurised: <b><span data-v="cpsi"></span></b>.</li><li>The crew notices this at once, at low altitude.</li><li>An open vent door is visible from outside.</li></ul>`,
    acts: [['seq:short', 'Hook not home'], ['seq:ok', 'Everything closed'], ['view:all', 'Whole stand']],
    x: 'If a door is not fully closed, latched and locked, something must prevent pressurisation to an unsafe level. The guideline is less than ½ psi.',
    q: { q: 'What is the purpose of the vent door in a cargo door?', a: ['To prevent pressurisation if the door is not locked', 'To cool the cargo hold', 'To let the crew look at the cargo', 'To drain water'], c: 0, why: 'It may only close when the locks are engaged. If it stays open, no dangerous pressure can build up.' } },
  { t: 'Paris, 1974', s: 'The indication lied', set: { place: 'cargo', view: 'all', seq: 'dc10', t: 5 }, labels: ['Cargo door', 'Vent door', 'Control cables'],
    b: `<p>A Turkish Airlines DC-10. The hooks were not fully home and the lock pins did not engage. But the linkage bent: the <b>vent door closed anyway</b> and the warning light went out.</p><ul><li>The aircraft climbed. Differential pressure now: <b><span data-v="cpsi"></span></b>.</li><li>At about <b>11,000 ft</b> the door burst open.</li><li>The cabin floor collapsed and cut the control cables. All 346 people died.</li></ul>`,
    acts: [['t:5', 'From closing the door'], ['t:12.5', 'Just before 11,000 ft'], ['view:under', 'Under the floor'], ['view:big', 'Large model']],
    x: 'The rules now demand a direct visual check of the locks, a reliable warning in the cockpit and a linkage that cannot show «locked» when it is not.',
    q: { q: 'Why did the crew of the DC-10 not notice the unlocked door?', a: ['The vent door had closed and the light was out', 'The door had no warning light', 'The crew had switched off the pressurisation', 'The door was a plug type'], c: 0, why: 'The bent mechanism closed the vent door without the lock pins being engaged. All indications showed a safe door.' } },
  { t: 'Why the floor collapsed', s: 'Pressure on both sides', set: { place: 'cargo', view: 'under', seq: 'dc10', vents: true, t: 12.5 }, labels: ['Control cables', 'Floor vents'],
    b: `<p>When the hold loses its pressure, the cabin above still has it. The full difference presses on the floor: at 4.5 psi about <b><span data-v="floor"></span></b> on every square metre.</p><ul><li>Now the floor has <b>vents</b> that blow open. Air flows down and the load disappears.</li><li>Compare it with the floor without vents.</li><li>Since then floors have been stronger, better vented and control lines better separated.</li></ul>`,
    acts: [['vents:1', 'Floor with vents'], ['vents:0', 'Floor without vents'], ['view:all', 'Whole stand']],
    x: 'A sudden opening in one compartment must not destroy the floor. Vents (often in the side wall panels) equalise the pressure between cabin and hold.',
    q: { q: 'Why does a cabin floor have large vent openings to the cargo hold?', a: ['To equalise pressure in a sudden decompression', 'To heat the cargo', 'To save weight only', 'To drain spilled drinks'], c: 0, why: 'Without them the pressure difference would push the floor down onto cables and pipes.' } },
  { t: 'What the crew sees', s: 'Closed, latched and locked', set: { place: 'ac', view: 'right', look: 'all', light: 1 }, labels: ['Cargo door', 'Passenger door'],
    b: `<p>Sensors at each door tell the cockpit if it is not closed, latched and locked. The door page shows it: <b>green</b> is safe, <b>amber</b> is not.</p><canvas class="scr sq" id="ecamLes" width="640" height="640" aria-label="Door page of the ECAM"></canvas><ul><li>For doors that would be dangerous there must also be an <b>aural warning</b> before or during the take-off roll.</li><li>The ground crew checks by eye: handle flush, indicators, vent door closed.</li></ul>`,
    acts: [['open:1', 'Open doors'], ['open:0', 'Close doors'], ['view:left', 'Left side']],
    x: 'Two independent checks: indication in the cockpit and a direct view of the locking mechanism from outside.',
    q: { q: 'A door shows amber on the door page before taxi. What does it mean?', a: ['The door is not closed and locked', 'The slide is armed', 'The door is under pressure', 'The door heater is on'], c: 0, why: 'Do not taxi. Have the door checked and closed properly first.' } },

  { g: 'Windows' },
  { t: 'A windshield is a sandwich', s: 'Glass, film and soft layers', set: { place: 'glass', view: 'lay', apart: true, heat: 'fly', wx: 'cold' }, labels: ['Outer glass', 'Heating film', 'Soft layer', 'Main glass', 'Inner glass'],
    b: `<p>The front window of the A321neo, pulled apart. Outside is on the right.</p><ul><li><b>Outer glass</b>: thin and hard, resists wipers, sand and hail. It carries no pressure load.</li><li><b>Heating film</b>: transparent, right behind the outer glass.</li><li><b>Main and inner glass</b>: thick. Each of them can carry the cabin pressure alone.</li><li><b>Soft layers</b> of plastic hold everything together, even when the glass breaks.</li></ul>`,
    acts: [['apart:1', 'Pull apart'], ['apart:0', 'Put together'], ['view:edge', 'From the side']],
    x: 'Laminated structure, fail-safe: after any single failure the window must still carry the maximum differential pressure.',
    q: { q: 'Which layers of the windshield carry the cabin pressure?', a: ['The main and the inner glass', 'The outer glass only', 'The heating film', 'The soft layers only'], c: 0, why: 'Two thick plies share this job, and one is enough if the other one breaks.' } },
  { t: 'Two reasons to heat it', s: 'Clear view and strength', set: { place: 'glass', view: 'all', gl: 'heat', heat: 'fly', wx: 'cold' }, labels: ['Heating film', 'Temperature sensor'],
    b: `<p>Outside it is −30 °C. The film warms the window from inside the sandwich. Temperature at the film: <b><span data-v="temp"></span></b>.</p><ul><li><b>Clear view</b>: no ice outside and no mist inside.</li><li><b>Strength</b>: the soft layer stays elastic. Cold plastic is brittle and the window takes less energy from a bird strike.</li></ul>`,
    acts: [['heat:fly', 'Heating on'], ['heat:off', 'Heating off'], ['apart:1', 'Pull apart'], ['apart:0', 'Put together']],
    x: 'Classic exam answer: window heating prevents icing and misting <b>and</b> improves the resistance to bird strikes.',
    q: { q: 'Why is a windshield heated even in dry, clear air?', a: ['To keep the plastic layer elastic and impact-resistant', 'To harden the glass by heat treatment', 'To make rain repellent work', 'To reduce the pressure load'], c: 0, why: 'A cold interlayer is brittle. Heated, it can bend and absorb the energy of an impact.' } },
  { t: 'The controller', s: 'Low on the ground, normal in flight', set: { place: 'glass', view: 'all', gl: 'heat', heat: 'gnd', wx: 'gnd' }, labels: ['Temperature sensor', 'Heating film'],
    b: `<p>A computer switches the film on and off and keeps it near <b>35 to 42 °C</b>. Now: <b><span data-v="temp"></span></b>, heating <b><span data-v="hon"></span></b>.</p><canvas class="scr chart" id="tmpLes" width="640" height="300" aria-label="Temperature of the window over time"></canvas><ul><li><b>Low power</b> on the ground: no airflow cools the glass, full power would stress it.</li><li><b>Normal power</b> in flight, switched automatically.</li><li>If the control fails and the glass gets too hot, a protection cuts the power.</li></ul>`,
    acts: [['heat:gnd', 'Ground, low'], ['heat:fly', 'Flight, normal'], ['heat:stuck', 'Control fails'], ['heat:off', 'Off']],
    x: 'On the A320 family the heating starts automatically with the first engine. Two independent computers: one for each side.',
    q: { q: 'Why does window heating use low power on the ground?', a: ['Without airflow full power would overheat and stress the glass', 'Because the generators are off', 'To save fuel', 'Because ice cannot form on the ground'], c: 0, why: 'In flight cold air carries the heat away. On the ground too much heat causes thermal stress.' } },
  { t: 'Four pounds at cruise speed', s: 'The bird strike test', set: { place: 'glass', view: 'gun', gl: 'bird', heat: 'fly', wx: 'cold', kts: 340 }, labels: ['Test body', 'Air cannon'],
    b: `<p>A gelatine body of <b>4 lb (1.8 kg)</b> is shot at the window. Speed <b><span data-v="kts"></span></b>, energy <b><span data-v="energy"></span></b>.</p><ul><li>The window must not be penetrated at the design cruise speed at sea level.</li><li>The outer glass may break. The soft layer holds the pieces.</li><li>Try the cold window: the same bird goes through. Slower, it holds.</li></ul>`,
    acts: [['shot:warm', 'Warm, 340 kt'], ['shot:cold', 'Cold, 340 kt'], ['shot:slow', 'Cold, 250 kt']],
    x: 'If window heat fails, some types limit the speed at low level (for example 250 kt below 10,000 ft). Energy grows with the square of the speed.',
    q: { q: 'What must a windshield withstand without penetration?', a: ['A 4 lb bird at design cruise speed at sea level', 'A 1 lb bird at landing speed', 'A 20 lb bird at any speed', 'Hail only'], c: 0, why: 'CS and FAR 25.775 ask for this. Heating is part of the reason why the window passes.' } },
  { t: 'Which layer is cracked?', s: 'Touch the inside', set: { place: 'glass', view: 'all', gl: 'crack', crack: 'outer', heat: 'fly', wx: 'cold' }, labels: ['Outer glass', 'Inner glass', 'Main glass'],
    b: `<p>A cracked window looks frightening. What matters is <b>which layer</b> it is.</p><ul><li>Run a pen or fingernail over the inside. You feel nothing: the crack is further out, the inner glass is intact.</li><li>You feel the crack: the <b>inner glass</b> is broken. Assume that the middle one may be damaged too.</li><li>Then reduce the load. On the A320 family: descend to FL 230 or below, so that the difference is 5 psi.</li><li>Switch off the heating of this window if there is arcing.</li></ul>`,
    acts: [['crack:outer', 'Outer glass'], ['crack:main', 'Main glass'], ['crack:inner', 'Inner glass'], ['apart:1', 'Pull apart']],
    x: 'Less differential pressure means a lower flight level. Always follow the checklist of your type, and fasten the harness.',
    q: { q: 'You can feel the crack on the inside of the windshield. What is the sensible action?', a: ['Reduce the differential pressure by descending', 'Climb to reduce the outside pressure', 'Turn the heating to maximum', 'Continue, only the outer glass is broken'], c: 0, why: 'The inner ply is damaged. With less differential pressure the remaining glass carries less load.' } },
  { t: 'Water in the edge', s: 'Sichuan Airlines 8633', set: { place: 'glass', view: 'corner', gl: 'arc', heat: 'fly', wx: 'cold' }, labels: ['Water in the seal', 'Electric arc'],
    b: `<p>May 2018, an Airbus A319 at 32,100 ft. The seal of the right windshield was damaged. Moisture got to the <b>electrical connection</b> of the heating at the lower edge.</p><ul><li>The insulation failed and a permanent <b>arc</b> made the glass locally very hot.</li><li>The glass cracked, and the whole window flew <b>outwards</b>.</li><li>The crew landed about 30 minutes later. The first signs were a warning for the window heating and a loud bang.</li></ul>`,
    acts: [['arc:0', 'From the start'], ['arc:6', 'The glass cracks'], ['view:all', 'Whole window']],
    x: 'Smell of burning, arcing or bubbles at the edge of a window: heating of this window off, then act as with a crack.',
    q: { q: 'What started the windshield failure of Sichuan 8633?', a: ['Moisture in the seal that led to arcing', 'A bird strike', 'Wrong bolts', 'Hail'], c: 0, why: 'The investigation found damp insulation and continuous arcing. The heat broke the glass.' } },
  { t: 'Ninety screws', s: 'British Airways 5390', set: { place: 'fit', view: 'all', fit: 'thin' }, labels: ['Fitted from inside', 'Fitted from outside'],
    b: `<p>Left: a window fitted <b>from inside</b>. Pressure presses it into the frame like a plug. Right: fitted <b>from outside</b>. Here the screws carry the load.</p><ul><li>June 1990, a BAC One-Eleven at 17,300 ft: the windshield flew off and pulled the captain halfway out. He survived.</li><li>84 of 90 screws were about 0.66 mm too thin, the others too short. They had been changed the night before.</li></ul>`,
    acts: [['fit:thin', 'Thin screws'], ['fit:ok', 'Correct screws'], ['view:scr', 'Screws close up']],
    x: 'Same idea as with doors: a part that is pressed into its seat by cabin pressure is safer than one that is held only by fasteners.',
    q: { q: 'Why could the windshield of the One-Eleven be pushed out?', a: ['It was fitted from outside and held by undersized screws', 'It was a plug type window', 'The heating had failed', 'The cabin pressure was too low'], c: 0, why: 'Pressure pushed it away from the frame. The thin screws could not hold this load.' } },
  { t: 'Three panes in the cabin', s: 'And a tiny hole', set: { place: 'cab', view: 'lay', apart: true, psi: 8, fog: 1 }, labels: ['Outer pane', 'Middle pane', 'Breather hole', 'Scratch pane'],
    b: `<p>A cabin window has three panes of acrylic. The small <b>breather hole</b> in the middle pane lets cabin pressure into the gap.</p><ul><li>So only the <b>outer pane</b> carries the load: at 8 psi about <b><span data-v="wforce"></span></b>.</li><li>If it breaks, the <b>middle pane</b> takes over. The air loss through the hole is tiny.</li><li>The hole also lets moisture out, so the window stays clear. Frost often shows around it.</li><li>The pane that you touch is only a cover.</li></ul>`,
    acts: [['pane:outer', 'Outer pane breaks'], ['pane:ok', 'All intact'], ['apart:0', 'Put together'], ['apart:1', 'Pull apart']],
    x: 'Fail-safe: two load-carrying panes, each able to take the full differential pressure. Rounded corners avoid stress peaks.',
    q: { q: 'What is the breather hole in a cabin window for?', a: ['Cabin pressure reaches the outer pane and moisture escapes', 'Passengers get fresh air', 'It releases excess cabin pressure', 'It is a drain for rain'], c: 0, why: 'It makes the outer pane carry the load, keeps the middle pane as a reserve and prevents misting.' } },
  { t: 'The window that opens', s: 'Direct view and escape', set: { place: 'ac', view: 'slide', look: 'none' }, labels: ['Sliding window', 'Windshield'],
    b: `<p>The side window next to each pilot <b>slides</b> back. It opens inwards first, so cabin pressure holds it shut.</p><ul><li><b>Direct view</b>: if the windshields are covered with ice or broken, a pilot can still see the runway. Pressure must be released first.</li><li><b>Emergency exit</b> for the pilots, with a rope above the window.</li><li>On the ground: if this window opens, no pressure is left in the cabin.</li></ul>`,
    acts: [['view:slide', 'From outside'], ['view:nose', 'Nose'], ['view:seat', "Captain's seat"]],
    x: 'On the A320 family the window may be open in flight up to 200 kt, with the cabin depressurised.',
    q: { q: 'What are the two safety functions of an openable cockpit side window?', a: ['Direct view and escape for the pilots', 'Cooling and smoking', 'Pressure relief and refuelling', 'Loading of baggage and ventilation in cruise'], c: 0, why: 'It gives a view when the windshields are unusable, and it is an exit with a rope.' } },

  { g: 'Rain protection' },
  { t: 'What rain does to the view', s: 'A film that bends light', set: { place: 'rain', view: 'seat', rain: 3 }, labels: [],
    b: `<p>Final approach to runway 28 in heavy rain, no wipers. Water spreads into a <b>film</b> and bends the light. Lights smear and jump.</p><ul><li>Clear view: about <b><span data-v="clear"></span></b>.</li><li>Rain on the window can also mislead you about your <b>height</b>: you may feel too high and fly too low.</li><li>Use the PAPI and the glide slope. The PAPI lights stand to the left of the runway.</li></ul>`,
    acts: [['rain:0', 'No rain'], ['rain:1', 'Light rain'], ['rain:3', 'Heavy rain'], ['wip:2', 'Wipers on']],
    x: 'Rain on the windshield: refraction can create the illusion of being higher than you are. The danger is a low approach.',
    q: { q: 'Which approach error can water on the windshield cause?', a: ['Too low, because you feel too high', 'Too fast, because the wipers brake', 'Too high, because you feel too low', 'None, rain has no optical effect'], c: 0, why: 'Refraction changes the apparent position of the runway. Cross-check with PAPI and instruments.' } },
  { t: 'Wipers', s: 'Simple, loud and limited', set: { place: 'rain', view: 'seat', rain: 3, wL: 2, wR: 2 }, labels: [],
    b: `<p>Electric wipers clear a part of each window. Each pilot has an own motor and switch, so one failure never blinds both. Clear view: <b><span data-v="clear"></span></b>.</p><ul><li><b>Slow</b> or <b>fast</b>, as needed.</li><li>They are for taxi, take-off, approach and landing. In cruise the airflow does the work.</li><li>At high speed the airflow lifts the blade and loads the arm. Limit on the A320 family: <b>230 kt</b>.</li></ul>`,
    acts: [['wip:1', 'Slow'], ['wip:2', 'Fast'], ['one:1', 'Left one fails'], ['ias:260', 'Too fast: 260 kt']],
    x: 'Wipers: two independent systems, a maximum speed, and never on dry glass.',
    q: { q: 'Why do windshield wipers have a maximum speed?', a: ['The airflow overloads the arm and lifts the blade', 'The motor would overheat in cold air', 'The rain would freeze', 'The blades would become too quiet'], c: 0, why: 'Air loads grow with the square of the speed. The wiper no longer cleans and can be damaged.' } },
  { t: 'Never on dry glass', s: 'Scratches and smears', set: { place: 'rain', view: 'seat', rain: 0, wL: 1, wR: 1, dry: 1 }, labels: [],
    b: `<p>No rain, wipers on. Dust and insects under the blade work like sandpaper. The marks stay, and in low sun they dazzle.</p><ul><li>Clear view: <b><span data-v="clear"></span></b>.</li><li>The hydrophobic coating wears off as well.</li><li>Clean a dirty window on the ground with water and the approved cleaner.</li></ul>`,
    acts: [['drywipe:1', 'Wipe dry glass'], ['drywipe:0', 'Clean window'], ['view:nose', 'From outside']],
    x: 'Never operate the wipers on a dry windshield.',
    q: { q: 'Why must wipers not run on a dry windshield?', a: ['They scratch the glass and damage the coating', 'They drain the battery', 'They trip the window heating', 'They disturb the compass'], c: 0, why: 'Dirt under the blade scratches. Water works as a lubricant.' } },
  { t: 'Rain repellent', s: 'A spray that makes beads', set: { place: 'rain', view: 'seat', rain: 3, wL: 2, wR: 2 }, labels: [],
    b: `<p>A button sprays a measured dose of fluid on the wet window. Rain and wipers spread it. Water no longer forms a film: it stands up in <b>round beads</b> and the airflow blows them away.</p><ul><li>Clear view: <b><span data-v="clear"></span></b>.</li><li>Only in <b>moderate to heavy rain</b>. On dry glass it leaves a white smear.</li><li>Sprayed by mistake? Do <b>not</b> use the wipers. Wait for rain and wash it off after landing.</li><li>Many airlines have switched it off, because newer windows have a coating.</li></ul>`,
    acts: [['rep:3', 'Spray'], ['rep:0', 'Without'], ['repdry:1', 'On dry glass'], ['repdry:2', 'Dry, plus wipers']],
    x: 'Rain repellent: heavy rain only, never on a dry windshield, never to clean the window.',
    q: { q: 'You sprayed rain repellent on a dry windshield by mistake. What should you avoid?', a: ['Using the wipers', 'Using the PAPI', 'Descending', 'Looking through the side window'], c: 0, why: 'The wipers spread the thick fluid into an even worse smear.' } },
  { t: 'Coated windows', s: 'Hydrophobic layer', set: { place: 'rain', view: 'seat', rain: 3, coat: 1 }, labels: [],
    b: `<p>Most new windshields leave the factory with a thin <b>hydrophobic coating</b>. Water cannot wet the glass, so it beads and runs off.</p><ul><li>Clear view without wipers: <b><span data-v="clear"></span></b> at <b><span data-v="ias"></span></b>.</li><li>It needs <b>airflow</b>. At taxi speed the drops stay where they are and you need the wipers.</li><li>It wears off and has to be renewed.</li></ul>`,
    acts: [['ias:140', 'Approach, 140 kt'], ['ias:10', 'Taxi, 10 kt'], ['coat:0', 'Without coating'], ['coat:1', 'With coating']],
    x: 'The coating is passive: no switch, no fluid. It works best with speed, and least in drizzle at taxi speed.',
    q: { q: 'What does a hydrophobic coating need to clear the windshield?', a: ['Airflow that blows the beads away', 'Electrical power', 'A dose of fluid every minute', 'Low temperature'], c: 0, why: 'It only makes beads. The airflow has to move them.' } },
  { t: 'Hot air instead of wipers', s: 'Pneumatic rain removal', set: { place: 'rain', view: 'seat', rain: 3, blow: 1 }, labels: [],
    b: `<p>Some aircraft, many of them business and military jets, blow a <b>sheet of hot air</b> over the windshield. The A321neo does not have it, here you see the effect.</p><ul><li>The air comes from the engines (bleed air) or from a blower.</li><li>It breaks the drops up and carries them away before they wet the glass. The heat also prevents ice.</li><li>Clear view: <b><span data-v="clear"></span></b>.</li><li>Price: it takes engine power, and too much heat can damage the window.</li></ul>`,
    acts: [['blow:1', 'Hot air on'], ['blow:0', 'Hot air off'], ['view:nose', 'From outside']],
    x: 'Three ways to remove rain: wipers, chemical repellent and hot air. Plus the passive coating.',
    q: { q: 'What does a pneumatic rain removal system use?', a: ['Hot air blown over the windshield', 'Compressed water', 'An electric field', 'Suction through small holes'], c: 0, why: 'Bleed or blower air breaks up the drops and also keeps ice away.' } },
  { t: 'No heat, no view', s: 'Mist and ice on the approach', set: { place: 'rain', view: 'seat', rain: 1, fog: 1 }, labels: [],
    b: `<p>Descent from cold air into moist air with the window heating <b>off</b>. The cold glass mists over and freezes.</p><ul><li>Clear view: <b><span data-v="clear"></span></b>. Wipers do not help against ice.</li><li>With heating the window becomes clear again.</li><li>The rules demand a clear view for both pilots in heavy rain and in icing, and no single failure may take it away from both.</li></ul>`,
    acts: [['fog:0', 'Heating on'], ['fog:1', 'Heating off'], ['wip:1', 'Wipers']],
    x: 'CS 25.773: enough clear window for the normal flight path in heavy rain (up to 1.5 V<sub>SR1</sub>) and in icing conditions.',
    q: { q: 'Which system keeps the inside of the windshield free of mist?', a: ['The electrical window heating', 'The wipers', 'The rain repellent', 'The hydrophobic coating'], c: 0, why: 'Only a warm inner surface stops condensation. The other systems work on the outside.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'tueren', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const kN = n => n >= 1e5 ? fmt(n / 1000) + ' kN' : f1(n / 1000) + ' kN', tTxt = n => { const t = R.tonnes(n); return t >= 1 ? f1(t) + ' tonnes' : fmt(Math.round(t * 1000 / 5) * 5) + ' kg'; }, load = n => n < 1 ? 'nothing' : kN(n) + ' (' + tTxt(n) + ')', degC = v => String(Math.round(v)).replace('-', '−') + ' °C', psiT = p => f1(p) + ' psi';
const doorPsi = () => S.bolts ? S.psi : DR.p || 0;
function lesVal(k) {
  switch (k) {
    case 'psi': return psiT(doorPsi()); case 'dforce': return load(R.force(doorPsi(), R.AREA.door)); case 'slide': return load(R.slide(S.psi));
    case 'cforce': return load(R.force(8, R.AREA.cargo)); case 'cpsi': return psiT(CG.st ? CG.st.psi : 0); case 'floor': return f1(R.floorLoad(4.5) / 1000) + ' tonnes';
    case 'temp': return degC(GL.st.T); case 'hon': return GL.st.trip ? 'cut off' : GL.st.on ? 'on' : 'off'; case 'kts': return S.kts + ' kt'; case 'energy': return f1(R.energy(S.kts) / 1000) + ' kJ';
    case 'wforce': return load(R.force(8, R.AREA.win)); case 'clear': return clearNow() + ' %'; case 'ias': return S.ias + ' kt';
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; Object.assign(S, DEF()); for (const n in s) if (n !== 'place' && n !== 'view') S[n] = s[n];
  S.f = s.gl === 'arc' || s.gl === 'bird' || s.place === 'fit' ? 0 : -1; startStand(); setPlace(s.place, s.view); syncUi();
}
// Anfangszustand der Stände (nach Lektion oder Menü)
function startStand() { resetDoor(); if (!S.bolts) DR.cyc = 0; GL.st = { T: S.heat === 'off' ? -30 : S.wx === 'gnd' ? 5 : 38, on: false, trip: false }; GL.bT = undefined; TMPH.length = 0; glK = S.apart ? 1 : 0; CW0.k = glK; RA.ph.L = RA.ph.R = 0; RA.spread.L = RA.spread.R = 0; fdU = S.fd ? 1 : 0; }
// Knöpfe der Lektionen und im Menü
function act(c) {
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = i < 0 ? '' : c.slice(i + 1), n = +v;
  if (k === 'view') { go(v); return; }
  if (k === 't') { S.t = n; S.play = true; }
  else if (k === 'look') { S.look = v; go({ pax: 'left', exit: 'exits', cargo: 'right', all: 'left', none: 'left' }[v]); } else if (k === 'open') { S.open = n; if (S.view !== 'left' && S.view !== 'right') go('right'); } else if (k === 'fd') { S.fd = n; }
  else if (k === 'psi') { S.psi = n; if (n > 0.05 && DR.u > 0.05) { S.want = 0; DR.u = 0; } DR.msg = ''; } else if (k === 'door') { if (n) S.psi = 0; S.cut = S.view !== 'out' && S.cut; tryDoor(!!n); } else if (k === 'try') { S.want = 0; DR.u = 0; S.psi = n; tryDoor(true); if (S.view === 'win') go('out'); }
  else if (k === 'bolts') { S.bolts = !!n; S.psi = 8; S.want = 0; resetDoor(); } else if (k === 'cut') { S.cut = S.cut === !!n ? !n : !!n; }
  else if (k === 'seq') { S.seq = v; S.t = 2.6; S.play = true; } else if (k === 'vents') { S.vents = !!n; S.seq = 'dc10'; S.t = 12.5; S.play = true; if (S.view === 'big') go('under'); }
  else if (k === 'apart') { S.apart = !!n; if (n && S.place === 'glass') { if (S.gl === 'arc' || S.gl === 'bird') { S.gl = 'all'; S.f = -1; } go('lay'); } else if (S.place === 'glass') go('all'); else go(n ? 'lay' : 'all'); }
  else if (k === 'heat') { S.heat = v; S.wx = v === 'gnd' ? 'gnd' : S.wx === 'gnd' ? 'cold' : S.wx; S.gl = 'heat'; S.f = -1; S.crack = ''; if (v === 'stuck') { GL.st.trip = false; GL.st.on = true; } }
  else if (k === 'shot') { S.gl = 'bird'; S.crack = ''; S.apart = false; S.kts = v === 'slow' ? 250 : 340; S.heat = v === 'warm' ? 'fly' : 'off'; S.wx = 'cold'; GL.st = { T: v === 'warm' ? 38 : -30, on: v === 'warm', trip: false }; GL.bT = GL.st.T; S.f = 0; go('gun'); }
  else if (k === 'crack') { S.gl = 'crack'; S.crack = v; S.f = -1; } else if (k === 'arc') { S.gl = 'arc'; S.crack = ''; S.apart = false; S.heat = 'fly'; S.f = n; go(n ? 'all' : 'corner'); }
  else if (k === 'fit') { S.fit = v; S.f = 0; if (S.view === 'scr' && v === 'thin') go('scr'); } else if (k === 'pane') { S.pane = v === 'outer' ? 'outer' : ''; }
  else if (k === 'rain') { S.rain = n; if (n) S.dry = 0; else if (S.rep) S.rep = 0; } else if (k === 'wip') { S.wL = S.wR = S.wL === n && S.wR === n ? 0 : n; if (S.rain && S.dry === 1) S.dry = 0; if (!S.rain && !S.dry && S.wL) { S.dry = 1; RA.spread.L = RA.spread.R = 0; } if (S.ias > 230) S.ias = 140; } else if (k === 'one') { S.wL = 0; S.wR = 2; }
  else if (k === 'ias') { S.ias = n; if (n > 230 && !S.wL) S.wL = S.wR = 2; if (n > 230) go('nose'); else if (S.view === 'nose') go('seat'); }
  else if (k === 'drywipe') { S.rain = 0; S.rep = 0; S.coat = 0; S.dry = n; S.wL = S.wR = n; RA.spread.L = RA.spread.R = 0; }
  else if (k === 'rep') { S.rep = n; S.dry = 0; S.coat = 0; RA.spread.L = RA.spread.R = 0; if (n && !S.rain) { S.dry = 2; } else if (S.rain < 2) S.rain = 3; }
  else if (k === 'repdry') { S.rain = 0; S.rep = 3; S.dry = 2; S.coat = 0; S.wL = S.wR = n === 2 ? 1 : 0; if (n === 1) RA.spread.L = RA.spread.R = 0; else RA.spread.L = RA.spread.R = 1.2; }
  else if (k === 'coat') { S.coat = n; S.rep = 0; S.dry = 0; } else if (k === 'blow') S.blow = n; else if (k === 'fog') S.fog = n;
  changed(); syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = c.slice(i + 1), n = +v;
  switch (k) {
    case 'view': return S.view === v; case 'look': return S.look === v; case 'open': return S.open === n; case 'fd': return (S.fd || 0) === n; case 'psi': return Math.abs(S.psi - n) < 0.01; case 'door': return S.want === n; case 'try': return Math.abs(S.psi - n) < 0.01; case 'bolts': return S.bolts === !!n; case 'cut': return S.cut === !!n;
    case 'seq': return S.seq === v; case 'vents': return S.vents === !!n; case 'apart': return S.apart === !!n; case 'heat': return S.heat === v; case 'shot': return S.gl === 'bird' && (v === 'slow' ? S.kts === 250 : S.kts === 340 && (v === 'warm') === (S.heat === 'fly')); case 'crack': return S.crack === v; case 'fit': return S.fit === v; case 'pane': return (S.pane || 'ok') === v;
    case 'rain': return S.rain === n; case 'wip': return S.wL === n && S.wR === n; case 'one': return S.wL === 0 && S.wR === 2; case 'ias': return S.ias === n; case 'drywipe': return S.dry === n; case 'rep': return S.rep === n && S.dry !== 2; case 'repdry': return S.dry === 2 && (S.wL ? 2 : 1) === n; case 'coat': return S.coat === n; case 'blow': return S.blow === n; case 'fog': return S.fog === n;
  }
  return false;
}
