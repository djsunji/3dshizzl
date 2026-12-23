// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Zustand und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 021 (Fire protection and detection systems). Vorgehen der Crew bei Feuer: systeme-e195/, triebwerksstart/, notfall/.
const LESSONS = [
  { g: 'Heat detectors' },
  { t: 'Where fire is watched for', s: 'Fire zones around the engine', labels: ['Fan compartment', 'Core compartment', 'Loop A', 'Loop B'],
    set: { mode: 'eng', view: 'all', zone: 'zones' },
    b: `<p>The cowlings of this engine are open. The coloured rings are its <b>fire zones</b>: places where fuel or oil can meet something hot.</p>
<ul><li><b>Fan compartment</b>: gearbox, pumps, oil tank. <b>Core compartment</b>: hot casings and fuel nozzles.</li><li>The <b>APU</b> compartment is a fire zone too. <b>Firewalls</b> separate the zones from the rest of the aircraft.</li><li>Two heat-sensitive <b>loops</b> run through both compartments.</li><li>The fire burns <b>around</b> the engine. That is why N1 and EGT can look normal.</li></ul>`,
    acts: [['zone:zones', 'The zones'], ['zone:loops', 'Only the loops'], ['zone:fire', 'Fire below the gearbox'], ['view:fan', 'Fan compartment'], ['view:core', 'Core compartment']],
    x: 'Heat detectors: engines, APU, main wheel wells (on many types), bleed air ducts (overheat). Smoke detectors: cargo holds, lavatories, avionics bay.',
    q: { q: 'Which places are usually monitored by heat-sensitive loops?', a: ['Engine and APU compartments', 'Lavatories and cargo holds', 'The cabin and the galleys', 'The flight deck'], c: 0, why: 'Around engines and APU a fire is hot at once. In lavatories and holds it smoulders first, so smoke detectors are used there.' } },
  { t: 'The thermal switch', s: 'Two metals that bend', labels: ['Two metals', 'Contact'],
    set: { mode: 'spot', view: 'bi', sc: 'slow' },
    b: `<p>The simplest detector is a <b>spot detector</b>. Two metals are joined to one strip. The air slowly gets warmer: watch the strip bend.</p>
<ul><li>The lower metal <b>expands more</b> than the upper one. So the strip bends upwards.</li><li>At a <b>fixed temperature</b>, here 230 °C, it touches the contact. The lamp lights.</li><li>When it cools, it springs back and is <b>ready again</b>.</li><li>Several switches in <b>parallel</b> guard a zone. Any one of them can give the warning.</li></ul>`,
    acts: [['sc:slow', 'Slowly warmer'], ['sc:fire', 'Fire'], ['sc:cold', 'Cold'], ['view:bi', 'Look at the strip']],
    x: 'Thermal (bimetallic) switch: works at a set temperature, no matter how fast it was reached. Switches are in parallel with each other and in series with the warning light. It only sees its own spot.',
    q: { q: 'When does a bimetallic thermal switch give a warning?', a: ['When it reaches a fixed temperature', 'When the temperature rises quickly', 'When smoke enters the case', 'When the gas pressure falls'], c: 0, why: 'The strip bends with the temperature. The rate of rise does not matter.' } },
  { t: 'The thermocouple', s: 'It feels how fast, not how hot', labels: ['Hot junction', 'Reference junction'],
    set: { mode: 'spot', view: 'tc', sc: 'fire' },
    b: `<p>Two wires of <b>different metals</b> are joined at two places. When the two junctions have different temperatures, a small voltage drives a current.</p>
<ul><li>The <b>hot junction</b> is bare and heats up at once. The <b>reference junction</b> is packed in insulation and lags behind.</li><li>Fire: large difference, about 4 mA, and a sensitive <b>relay</b> gives the warning.</li><li>Slow warming: both junctions warm up together. <b>No warning</b>, however hot it gets.</li><li>So it is a <b>rate-of-rise</b> detector.</li></ul><p>Compare fire and slow warming.</p>`,
    acts: [['sc:fire', 'Fire'], ['sc:slow', 'Slowly warmer'], ['view:all', 'Compare both']],
    x: 'Thermocouple fire detector: responds to the rate of temperature rise. It gives no warning for a slow overheat. It makes its own voltage, no supply is needed for the sensing part.',
    q: { q: 'An engine compartment slowly overheats. What does a thermocouple fire detector do?', a: ['It gives no warning', 'It warns earlier than a thermal switch', 'It warns at exactly 230 °C', 'It shuts the engine down'], c: 0, why: 'Both junctions warm up at the same rate, so there is no temperature difference and no current.' } },
  { t: 'The electric loop', s: 'A tube that turns into a conductor', labels: ['Inconel tube', 'Centre wire', 'Core'],
    set: { mode: 'loop', view: 'all', ty: 'salt', lt: 300, ll: 0.1 },
    b: `<p>A spot detector can miss a flame half a metre away. A <b>continuous loop</b> cannot: it is a thin tube, a few metres long, here greatly enlarged and cut open.</p>
<ul><li>In the middle a <b>wire</b>, outside an <b>Inconel tube</b>, between them a <b>core</b>.</li><li>Cold, the core <b>insulates</b>. Hot, it <b>conducts</b>: the arrows show the current from wire to tube.</li><li>So <b>resistance falls</b> with heat. Below a limit the control unit warns.</li><li>When the fire is out, the core insulates again and the warning stops.</li></ul>`,
    acts: [['lt:60', 'Normal, 60 °C'], ['lt:200', '200 °C'], ['lt:300', '300 °C'], ['view:core', 'Look into the tube']],
    x: 'Continuous loop, resistive: temperature up, resistance down, current up. Negative temperature coefficient. The loop resets by itself after cooling.',
    q: { q: 'What happens in a resistive fire loop when the temperature rises?', a: ['The resistance of the core falls and more current flows', 'The resistance of the core rises and less current flows', 'The gas pressure in the tube falls', 'The centre wire melts'], c: 0, why: 'The core material has a negative temperature coefficient: hot means a lower resistance.' } },
  { t: 'One spot or the average', s: 'Salt or thermistor core', labels: ['Core', 'Centre wire'],
    set: { mode: 'loop', view: 'all', ty: 'therm', lt: 240, ll: 0.1 },
    b: `<p>Two kinds of core are in use. Heat a short piece to 240 °C, then the whole loop.</p>
<ul><li><b>Thermistor core</b>: the resistance falls <b>gradually</b>. The control unit sees all pieces in parallel, a kind of <b>average</b>. A short piece must get much hotter before it warns.</li><li>So it can give two steps: first <b>overheat</b>, then <b>fire</b>.</li><li><b>Salt core</b>: the salt <b>melts</b> at one temperature and the resistance collapses. Any short piece is enough: <b>discrete</b>.</li></ul><p>Open <b>Values</b>: the curve of the salt core falls like a cliff.</p>`,
    acts: [['lo:therm/240/0.1', 'Thermistor, short piece'], ['lo:therm/240/1', 'Thermistor, whole loop'], ['lo:salt/240/0.1', 'Salt, short piece'], ['view:core', 'Look into the tube']],
    x: 'Averaging loop: alarm temperature depends on the heated length. Discrete loop (eutectic salt): alarm at one temperature, whatever the length.',
    q: { q: 'With an averaging loop only 10 % of the length is heated. At which temperature does it warn?', a: ['At a higher temperature than if the whole loop were heated', 'At the same temperature as with the whole loop heated', 'At a lower temperature than if the whole loop were heated', 'It can never warn'], c: 0, why: 'A short piece adds little conductance. It must get hotter to bring the total resistance below the limit.' } },
  { t: 'A break in the loop', s: 'Why it is a loop and not a line', labels: ['Broken wire', 'Centre wire'],
    set: { mode: 'loop', view: 'all', ty: 'salt', lt: 300, ll: 0.1, lf: 'cut' },
    b: `<p>The centre wire is broken on the left. Still there is a fire warning. Why?</p>
<ul><li>Both ends go to the control unit. The current reaches the hot spot <b>from the other side</b>.</li><li>One break does not blind the loop. Two breaks would leave a dead piece between them.</li><li>In normal operation nobody notices the break. The <b>fire test</b> finds it (see Values): the current has to run through the <b>whole wire</b>.</li><li>That is why the crew tests the loops before flight.</li></ul>`,
    acts: [['lf:cut', 'Wire broken'], ['lf:', 'Wire sound'], ['lt:300', 'Fire'], ['lt:60', 'No fire']],
    x: 'The fire test checks the continuity of the loops and the warnings (lights, aural), not the bottles. After one break the loop can still detect a fire.',
    q: { q: 'The centre wire of a continuous loop is broken at one point. What is the result?', a: ['The loop can still detect a fire, but the test fails', 'There is a fire warning at once', 'The loop can no longer detect anything', 'The bottles discharge'], c: 0, why: 'The loop is supplied from both ends. Only the continuity test shows the break.' } },
  { t: 'Short circuit or fire?', s: 'What capacitance tells', labels: ['Short circuit', 'Inconel tube', 'Centre wire'],
    set: { mode: 'loop', view: 'all', ty: 'therm', lt: 60, ll: 0.1, lf: 'short', chk: 'r' },
    b: `<p>Someone has dented the tube. It touches the wire. The loop is cold, yet the lamp says <b>FIRE</b>.</p>
<ul><li>A unit that only measures <b>resistance</b> cannot tell a short circuit from a fire: in both cases it falls.</li><li>The loop also stores charge, like a capacitor. With heat the <b>capacitance rises</b>. With a short circuit it does not.</li><li>So a unit that checks <b>both</b> says <b>FAULT</b> instead of fire.</li><li>Other units look at the speed: in a short circuit the resistance drops faster than any fire could make it.</li></ul>`,
    acts: [['chk:r', 'Only resistance'], ['chk:rc', 'Both checked'], ['lt:350', 'Now a real fire'], ['lt:60', 'Cold again']],
    x: 'Fire: resistance down, capacitance up. The capacitive system has the advantage that a short circuit does not give a false fire warning.',
    q: { q: 'What is the advantage of a fire loop that also measures capacitance?', a: ['A short circuit does not cause a false fire warning', 'It needs no electrical power', 'It also detects smoke', 'It discharges the bottles faster'], c: 0, why: 'Only heat raises the capacitance. A short circuit lowers the resistance without it.' } },
  { t: 'The gas loop', s: 'Helium that pushes a switch', labels: ['Helium', 'Alarm switch', 'Titanium core'],
    set: { mode: 'gas', view: 'all', gs: 'all' },
    b: `<p>Modern engines often use a loop without any current in the hot zone. The tube is filled with <b>helium</b>. Now the whole compartment gets too hot.</p>
<ul><li>Hot gas needs more room. In a closed tube the <b>pressure rises</b>.</li><li>In the head it bulges a <b>diaphragm</b>. The <b>alarm switch</b> closes: fire warning.</li><li>The helium feels the whole tube: this is the <b>average</b> response.</li><li>After cooling the pressure falls and the switch opens. The detector is ready again.</li></ul>`,
    acts: [['gs:norm', 'Normal'], ['gs:all', 'All of it hot'], ['view:head', 'Look at the switches'], ['view:tube', 'Look into the tube']],
    x: 'Pneumatic (gas-filled) detector: heat raises the gas pressure, which closes a pressure switch. No electricity in the sensor itself, so no short circuits in the fire zone.',
    q: { q: 'What closes the alarm switch of a gas-filled fire detector?', a: ['Rising gas pressure', 'A falling electrical resistance', 'A bimetallic strip', 'A light beam that is scattered'], c: 0, why: 'The heated gas cannot expand in the closed tube, so its pressure rises and moves the diaphragm.' } },
  { t: 'A small flame on the gas loop', s: 'Hydrogen from the core', labels: ['Hydrogen', 'Titanium core', 'Alarm switch'],
    set: { mode: 'gas', view: 'tube', gs: 'spot' },
    b: `<p>A torching flame hits only a short piece. The helium alone would hardly notice. But there is something else in the tube.</p>
<ul><li>In the middle lies a <b>titanium core</b> that has soaked up <b>hydrogen</b>, like a sponge.</li><li>Where it gets very hot, it <b>releases</b> the hydrogen (pink). The pressure jumps up: warning.</li><li>This is the <b>discrete</b> response. So one tube does both: average and spot.</li><li>When it cools, the core <b>takes the hydrogen back</b>.</li></ul>`,
    acts: [['gs:norm', 'Normal'], ['gs:spot', 'Small hot flame'], ['view:head', 'Look at the switches'], ['view:all', 'Whole detector']],
    x: 'Gas loop: average (overheat) function by helium, discrete (local fire) function by hydrogen from the core. Both raise the pressure on the same alarm switch.',
    q: { q: 'What makes a gas-filled loop react to a flame on a short piece of the tube?', a: ['The heated core releases hydrogen', 'The helium burns', 'The tube melts and the gas escapes', 'The salt becomes a conductor'], c: 0, why: 'The released gas raises the pressure in the whole tube, although only one spot is hot.' } },
  { t: 'When the gas escapes', s: 'The integrity switch', labels: ['Leak', 'Integrity switch', 'Alarm switch'],
    set: { mode: 'gas', view: 'all', gs: 'leak' },
    b: `<p>The tube has a crack and the helium has escaped. Without a second switch nobody would know that this detector is dead.</p>
<ul><li>The normal helium pressure keeps the <b>integrity switch</b> closed all the time.</li><li>If the pressure is lost, it <b>opens</b>: <b>LOOP FAULT</b>.</li><li>At −50 °C the pressure falls too, but not that far. The switch stays closed.</li><li>So there are two switches: one for <b>too much</b> pressure and one for <b>too little</b>.</li></ul>`,
    acts: [['gs:norm', 'Normal'], ['gs:leak', 'Crack in the tube'], ['gs:cold', 'Very cold, −50 °C'], ['view:head', 'Look at the switches']],
    x: 'Integrity switch: held closed by the normal gas pressure, opens on a leak and gives a loop fault. The alarm switch is normally open.',
    q: { q: 'A gas-filled loop loses its gas. What does the crew get?', a: ['A loop fault indication', 'A fire warning', 'A bottle low pressure light', 'Nothing until the next fire'], c: 0, why: 'The integrity switch opens when the pressure is lost and reports the fault.' } },
  { t: 'Two loops, one decision', s: 'The AND gate', labels: ['AND gate', 'Fire pushbutton'],
    set: { mode: 'logic', view: 'all', la: 'fire', lb: 'ok' },
    b: `<p>Loop A says hot, loop B does not. Is there a fire? The control unit waits.</p>
<ul><li>Two loops lie side by side. The warning needs <b>both</b>: <b>AND logic</b>.</li><li>A single faulty loop cannot cause a <b>false warning</b> and an unnecessary engine shutdown.</li><li>A real fire heats both within moments.</li><li>If one loop is known to be faulty, the unit <b>ignores</b> it. The good one is then enough.</li></ul>`,
    acts: [['lg:fire/ok', 'Only A hot'], ['lg:fire/fire', 'Both hot'], ['lg:ok/fault', 'B faulty'], ['lg:fire/fault', 'B faulty, A hot']],
    x: 'Dual loop with AND logic: both must detect. With one loop inoperative the system works on the remaining one. That gives less protection from false warnings, but fires are still detected.',
    q: { q: 'Loop B is inoperative. Loop A detects a fire. What happens?', a: ['There is a fire warning', 'There is no warning because both loops are needed', 'The warning comes only after 30 seconds', 'Only the APU is protected'], c: 0, why: 'After a loop fault the logic changes to single loop operation.' } },
  { t: 'Both loops gone', s: 'The five-second rule', labels: ['AND gate', 'Fire pushbutton', 'Fire bell'],
    set: { mode: 'logic', view: 'all', la: 'fault', lb: 'fault', lq: true },
    b: `<p>Both loops fail almost at the same moment. That is no coincidence: a <b>flame has burnt through them</b>.</p>
<ul><li>Many airliners treat two loop failures within about <b>5 seconds</b> as a <b>fire</b>.</li><li>If they fail one after the other, days apart, it is simply a fault. Then there is <b>no fire detection</b> for this engine.</li></ul><p>Compare the two cases. The lamps on the loops look the same, but the warning does not.</p>`,
    acts: [['lg:fault/fault/q', 'Both within 5 s'], ['lg:fault/fault', 'One after the other'], ['lg:fire/fire', 'Normal fire'], ['view:gate', 'Look at the logic']],
    x: 'Fire warning if: both loops detect, or one detects and the other is faulty, or both fail within about 5 seconds (Airbus logic).',
    q: { q: 'Why is the loss of both loops within a few seconds treated as a fire?', a: ['A fire has probably destroyed them', 'The control unit cannot tell the time', 'The bottles would otherwise freeze', 'It is a test of the warning'], c: 0, why: 'Two independent faults at the same moment are very unlikely.' } },

  { g: 'Smoke detectors' },
  { t: 'Smoke that scatters light', s: 'The photoelectric detector', labels: ['Light source', 'Light trap', 'Photocell'],
    set: { mode: 'smoke', view: 'photo', sk: 'smoke', sd: 0.75 },
    b: `<p>In a hold or a lavatory things smoulder before they burn. So the detector looks for <b>smoke</b>.</p>
<ul><li>A light beam crosses a dark chamber and ends in a <b>light trap</b>.</li><li>The <b>photocell</b> sits to the side. In clean air it sees <b>nothing</b>.</li><li>Smoke particles <b>scatter</b> the light. Some of it reaches the cell: warning.</li><li>It is best with <b>large particles</b>, from smouldering fires. It is the usual type in cargo holds.</li></ul>`,
    acts: [['sd:0', 'Clean air'], ['sm:smoke/0.25', 'A little smoke'], ['sm:smoke/0.75', 'Thick smoke'], ['view:photo', 'Look into the chamber']],
    x: 'Photoelectric (light scatter, Tyndall effect): the cell gets light only when there is smoke. More smoke, more light on the cell.',
    q: { q: 'What does the photocell of a light-scatter smoke detector see in clean air?', a: ['No light', 'The full light beam', 'Infrared light from the fire', 'Half of the beam'], c: 0, why: 'The beam goes into the trap. Only particles can turn light towards the cell.' } },
  { t: 'Smoke that catches ions', s: 'The ionisation detector', labels: ['Radioactive source', 'Plates', 'Ions'],
    set: { mode: 'smoke', view: 'ion', sk: 'flame', sd: 0.75 },
    b: `<p>This chamber works without light. A tiny <b>radioactive source</b> makes the air conduct.</p>
<ul><li>Its radiation splits the air into charged particles, <b>ions</b>. Between the plates flows a <b>very small current</b>.</li><li>Smoke particles catch the ions. They become heavy and slow, and the <b>current falls</b>: warning.</li><li>It is best with <b>very small particles</b>, from open flames.</li></ul><p>Compare flaming and smouldering fire. This detector reacts much more to the first one.</p>`,
    acts: [['sd:0', 'Clean air'], ['sm:flame/0.75', 'Flaming fire'], ['sm:smoke/0.75', 'Smouldering fire'], ['view:ion', 'Look into the chamber']],
    x: 'Ionisation detector: smoke reduces the current between the electrodes. Compare: photoelectric, the signal rises with smoke.',
    q: { q: 'What triggers the warning of an ionisation smoke detector?', a: ['A drop of the current between the plates', 'More light on the photocell', 'A rise of the gas pressure', 'A higher temperature in the chamber'], c: 0, why: 'Smoke particles catch the ions that carry the current.' } },
  { t: 'False alarms', s: 'Dust, mist and hair spray', labels: ['Photocell', 'Plates'],
    set: { mode: 'smoke', view: 'all', sk: 'dew', sd: 0.75 },
    b: `<p>Neither detector knows what smoke is. Try mist and dust.</p>
<ul><li><b>Mist</b>, for example from fruit, vegetables or animals in the hold, scatters light like smoke.</li><li><b>Dust</b> does the same, above all right after loading.</li><li>Still, the crew must treat <b>every</b> cargo smoke warning as a real fire. Nobody can go and look.</li><li>A cargo hold system must report a fire <b>within one minute</b> of its start.</li></ul>`,
    acts: [['sk:dew', 'Mist'], ['sk:dust', 'Dust'], ['sk:smoke', 'Smouldering fire'], ['sk:flame', 'Flaming fire']],
    x: 'CS 25.858: a visual indication to the crew within one minute after the start of a fire, and the detection circuits must be testable in flight.',
    q: { q: 'Within which time must a cargo hold detection system report a fire?', a: ['1 minute after it starts', '10 seconds after it starts', '5 minutes after it starts', '15 minutes after it starts'], c: 0, why: 'CS 25.858 asks for a visual indication to the flight crew within one minute.' } },
  { t: 'The lavatory', s: 'A bottle nobody has to fire', labels: ['Fusible tip', 'Smoke detector', 'Extinguisher', 'Waste bin'],
    set: { mode: 'lav', view: 'all', lav: 'go' },
    b: `<p>A cigarette end lands in the waste bin. Watch what happens with nobody there.</p>
<ul><li>The <b>smoke detector</b> in the ceiling warns the cabin crew.</li><li>Two thin tubes run from a small bottle into the bin. Their ends are closed with a <b>fusible tip</b>.</li><li>At about <b>79 °C</b> the tip melts. The bottle <b>empties itself</b> into the bin.</li><li>Both are required in aircraft with 20 or more passenger seats.</li></ul><p>Afterwards the <b>temperature strip</b> shows that it was hot: its dots have turned black.</p>`,
    acts: [['lav:go', 'Start again'], ['lav:9', 'Smoke warning'], ['lav:13', 'Tip melted'], ['view:tip', 'Look at the tips'], ['view:bin', 'Look into the bin']],
    x: 'CS 25.854: each lavatory has a smoke detector, and each waste receptacle a built-in extinguisher that discharges automatically. Smoking is forbidden, but an ashtray at the door is still required.',
    q: { q: 'How is the extinguisher in the lavatory waste bin released?', a: ['Automatically, when a fusible tip melts', 'By the cabin crew with a switch', 'By the smoke detector', 'By the flight crew from the overhead panel'], c: 0, why: 'The heat of the fire opens the tube. No electricity and no person is needed.' } },

  { g: 'Fire bottles' },
  { t: 'Inside the bottle', s: 'Halon and nitrogen', labels: ['Halon 1301', 'Nitrogen', 'Frangible disc', 'Pressure gauge'],
    set: { mode: 'bot', view: 'all', bot: 'new' },
    b: `<p>An engine fire bottle, cut open. It is a <b>sphere</b>, because a sphere holds the most pressure with the least weight.</p>
<ul><li>Below the liquid agent, <b>Halon 1301</b>. Above it <b>nitrogen</b>, which presses it out: about <b>600 psi</b> at 21 °C.</li><li>The only way out is closed by a thin metal <b>disc</b>.</li><li>Halon does not smother the fire. It <b>breaks the chain reaction</b> in the flame. So a few per cent in the air are enough.</li><li>It leaves <b>no residue</b> and does not conduct electricity.</li></ul>`,
    acts: [['view:all', 'Whole bottle'], ['view:head', 'Discharge head'], ['view:relief', 'Relief and discs']],
    x: 'Halon 1301 (BTM): fixed systems for engines, APU and cargo. Halon 1211 (BCF): hand extinguishers. Halons stop the chemical reaction of the fire. They damage the ozone layer.',
    q: { q: 'What is the nitrogen in a fire bottle for?', a: ['It drives the agent out of the bottle', 'It puts out the fire', 'It cools the agent', 'It keeps the disc from rusting'], c: 0, why: 'Under pressure, it empties the bottle in about a second, even when the agent is cold.' } },
  { t: 'The squib', s: 'A small explosion opens the bottle', labels: ['Squib', 'Frangible disc', 'Strainer'],
    set: { mode: 'bot', view: 'head', bot: 'fire' },
    b: `<p>Agent 1 has been pressed. You see it in <b>slow motion</b>.</p>
<ul><li>A current lights the <b>squib</b>, an explosive cartridge.</li><li>Its shock breaks the <b>disc</b>. A <b>strainer</b> holds back the fragments.</li><li>The nitrogen blows the agent into the lines. After about <b>one second</b> the bottle is empty.</li><li>It must be that fast: a high concentration all at once puts out the fire. The same amount dribbling out would not.</li></ul>`,
    acts: [['bot:fire', 'Fire again'], ['bot:new', 'New bottle'], ['view:head', 'Look at the head'], ['view:all', 'Whole bottle']],
    x: 'High-rate discharge: bottle empty within about 1 to 2 seconds. The squib is fired electrically and is armed by the fire handle or pushbutton. A bottle can be fired only once.',
    q: { q: 'What opens an engine fire bottle when the crew presses the agent button?', a: ['An electrically fired cartridge breaks a disc', 'A motor turns a valve', 'Hydraulic pressure lifts a piston', 'The heat of the fire melts a plug'], c: 0, why: 'The squib ruptures the frangible disc and the agent is free.' } },
  { t: 'Is it full?', s: 'Pressure depends on temperature', labels: ['Pressure gauge', 'Nitrogen', 'Halon 1301'],
    set: { mode: 'bot', view: 'all', bt: -30 },
    b: `<p>It is −30 °C outside. The gauge shows far less than 600 psi. Has the bottle leaked?</p>
<ul><li>No. Cold gas has less pressure, and less Halon evaporates.</li><li>So the gauge is always read <b>together with the temperature</b>. A chart gives the allowed band.</li><li>A gauge below the band means a <b>leak</b>: the bottle must be replaced.</li><li>In the cockpit a <b>pressure switch</b> lights the discharge light (DISCH) when the pressure is lost, whatever the reason.</li></ul>`,
    acts: [['bt:-30', '−30 °C'], ['bt:21', '21 °C'], ['bt:50', '50 °C'], ['bot:leak', 'A leak']],
    x: 'Low or no pressure is indicated by the gauge at the bottle and by a light in the cockpit. The light comes on after firing, after a leak and after a thermal discharge.',
    q: { q: 'The pressure of a fire bottle is lower than yesterday. What must be checked first?', a: ['The temperature of the bottle', 'The colour of the agent', 'The fire loops', 'The oil quantity of the engine'], c: 0, why: 'Pressure and temperature belong together. Only the chart shows whether agent is missing.' } },
  { t: 'Red disc, yellow disc', s: 'Signs on the outside', labels: ['Red disc', 'Yellow disc', 'Fusible plug'],
    set: { mode: 'bot', view: 'relief', bot: 'hot' },
    b: `<p>A fire or a bleed air leak heats the bottle. Before it bursts, a safety device opens.</p>
<ul><li>The <b>fusible plug</b> melts and the agent goes <b>overboard</b>. On its way it blows out the <b>red disc</b>.</li><li>If the crew has fired the bottle, the agent goes to the engine and the <b>yellow disc</b> is blown out.</li><li>On the walk-round both discs must be <b>in place</b>.</li><li>Both in place, but no pressure? Then the bottle has <b>leaked</b>.</li></ul>`,
    acts: [['bot:hot', 'Bottle too hot'], ['bot:fire', 'Fired by the crew'], ['bot:leak', 'A leak'], ['bot:new', 'New bottle']],
    x: 'Red disc missing: thermal (overpressure) discharge. Yellow disc missing: normal discharge by the crew. Not every type has them, some only show the pressure in the cockpit.',
    q: { q: 'During the walk-round the red disc of a fire bottle is missing. What does it mean?', a: ['The bottle has emptied overboard because of too much heat or pressure', 'The crew has fired the bottle into the engine', 'The bottle is full', 'The squib has failed its test'], c: 0, why: 'Red stands for the thermal discharge, yellow for a discharge by the crew.' } },
  { t: 'The hand extinguisher', s: 'Pin, lever, base of the fire', labels: ['Safety pin', 'Dip tube', 'Valve', 'Halon 1211'],
    set: { mode: 'hand', view: 'all' },
    b: `<p>In the cabin and cockpit hang small bottles. Pull the pin, then squeeze.</p>
<ul><li>The <b>pin</b> blocks the lever. The <b>gauge</b> must be in the green.</li><li>The lever pushes the <b>valve</b> down. The pressure drives the liquid up the <b>dip tube</b>, so hold the bottle <b>upright</b>.</li><li>Aim at the <b>base of the flames</b> and sweep. After about ten seconds it is empty.</li><li>Release the lever and it stops. The rest is for a second attack.</li></ul>`,
    acts: [['hand:pin', 'Pull the pin'], ['hand:sq', 'Squeeze'], ['hand:off', 'Release'], ['hand:new', 'New bottle'], ['view:valve', 'Look at the valve']],
    x: 'Dry chemical (powder) should not be used in the cockpit: it takes the view and harms the instruments. Water only on solids (class A), never on electrical equipment.',
    q: { q: 'Which extinguisher should not be used on the flight deck?', a: ['Dry chemical powder', 'Halon 1211', 'A halon-free gas extinguisher', 'CO₂ in a small amount with masks on'], c: 0, why: 'The powder clouds the view and damages switches and instruments.' } },

  { g: 'The whole system' },
  { t: 'Two shots for each engine', s: 'Shared bottles', labels: ['Two heads', 'Check valves', 'Nozzles'],
    set: { mode: 'sys', view: 'all', sys: 'right' },
    b: `<p>Many twin-engined aircraft have <b>two bottles for two engines</b>. Every bottle has <b>two heads</b> with one squib each. Engine 1 burns.</p>
<ul><li>The fire pushbutton of engine 1 arms its two squibs, one on <b>each</b> bottle.</li><li>So each engine can get <b>two shots</b>.</li><li><b>Check valves</b> keep the agent of one bottle from flowing into the other, empty one.</li><li>After two shots into engine 1 there is <b>nothing left</b> for engine 2.</li></ul><p>Other types, like the A321, have two bottles of their own at each engine.</p>`,
    acts: [['sys:right', 'Watch again'], ['sys:e2', 'Engine 2 burns'], ['sys:pb', '1 · Fire pushbutton'], ['sys:ag1', '2 · Agent 1'], ['sys:ag2', '3 · Agent 2'], ['view:bottles', 'Look at the bottles']],
    x: 'Two-shot system: every engine must be able to get two discharges. The APU usually has only one bottle.',
    q: { q: 'Two bottles serve both engines. Both were fired into engine 1. What is left for engine 2?', a: ['Nothing', 'One full shot', 'Two full shots', 'The bottle of the APU'], c: 0, why: 'The bottles are shared. Each can be emptied only once, into one of the engines.' } },
  { t: 'Agent too early', s: 'Six per cent for half a second', labels: ['Nozzles', 'Check valves'],
    set: { mode: 'sys', view: 'nac', sys: 'early2' },
    b: `<p>This crew fires agent 1 at once. The engine still runs down and air blows through the cowling. The curve is under <b>Values</b>.</p>
<ul><li>To put out the fire, about <b>6 % agent</b> must reach every part of the zone, for at least <b>half a second</b>.</li><li>Too much airflow carries it away. The peak is too low or too short, and the fire lives on.</li><li>The second shot, 30 seconds later, works: the air now stands almost still.</li><li>That is why many checklists wait about <b>10 seconds</b> before agent 1 in flight.</li></ul>`,
    acts: [['sys:early2', 'Too early, then agent 2'], ['sys:right', 'Wait 10 s'], ['view:nac', 'Burning engine'], ['view:all', 'Whole system']],
    x: 'Shut down first, then extinguish. Agent 2 if the warning is still there 30 seconds after agent 1. The pushbutton also cuts the fuel, otherwise the fire would come back.',
    q: { q: 'Which concentration of Halon 1301 is required in an engine fire zone?', a: ['About 6 % for half a second', 'About 50 % for one minute', 'About 3 % for the rest of the flight', 'About 21 % for ten seconds'], c: 0, why: 'Halon works in the flame itself, so a small amount is enough. The 3 % for a long time belong to the cargo hold.' } },
  { t: 'Fire in the cargo hold', s: 'One fast bottle, one slow', labels: ['Flow regulator', 'Smouldering container', 'Nozzles'],
    set: { mode: 'cargo', view: 'all', cg: 'go' },
    b: `<p>Something smoulders in a container. The agent can hardly get inside, so the fire is not put out. It is <b>held down</b> until landing.</p>
<ul><li><b>Bottle 1</b> empties within about a minute. The hold gets more than <b>5 %</b>.</li><li>The hold always leaks a little. <b>Bottle 2</b> makes up for it, through a <b>regulator</b> with a tiny hole.</li><li>Until the end there must be at least <b>3 %</b>.</li><li>Without the second bottle the fire could flare up after less than an hour.</li></ul>`,
    acts: [['cg:go', 'Start again'], ['b2:0', 'Without bottle 2'], ['b2:1', 'With bottle 2'], ['cg:60', 'After 1 h'], ['view:bottles', 'Look at the regulator']],
    x: 'Class C cargo compartment, Halon 1301: 5 % at first (knock-down), then at least 3 % for the rest of the flight.',
    q: { q: 'Which concentrations of Halon 1301 are used in a class C cargo hold?', a: ['5 % at first, then at least 3 %', '3 % at first, then at least 6 %', '6 % for half a second only', '21 % at first, then 5 %'], c: 0, why: 'A high first shot knocks the flames down. The lower level keeps them down.' } },
  { t: 'The clock is running', s: 'How long the protection lasts', labels: ['Flow regulator', 'Smouldering container'],
    set: { mode: 'cargo', view: 'all', cg: 180 },
    b: `<p>Three hours after the first shot. The second bottle has long been empty and the hold is below 3 %.</p>
<ul><li>Here the protection lasts about <b>2 h 45 min</b>. For real aircraft the certified time is in the manual.</li><li>That time limits the route: on <b>EDTO</b> flights the diversion must fit into it, with <b>15 minutes</b> left for approach and landing.</li><li><b>Ventilation</b> must be off and its valves closed. Otherwise the agent is gone within minutes.</li><li>After landing: <b>do not open the hold</b> before passengers are out and the fire service is ready.</li></ul>`,
    acts: [['cg:120', 'After 2 h'], ['cg:180', 'After 3 h'], ['vent:1', 'Ventilation left on'], ['vent:0', 'Ventilation off']],
    x: 'Longest diversion time + 15 minutes must not exceed the certified time of the cargo fire suppression.',
    q: { q: 'The cargo fire suppression of an aircraft lasts 195 minutes. How long may the diversion be at most?', a: ['180 minutes', '195 minutes', '210 minutes', '120 minutes'], c: 0, why: '15 minutes are kept for holding, approach and landing: 195 − 15 = 180.' } },
  { t: 'Halon on its way out', s: 'What replaces it and when', labels: ['Fire bottles', 'Discharge lines'],
    set: { mode: 'eng', view: 'bottles', zone: 'agent' },
    b: `<p>Halon is an excellent agent, but it destroys the <b>ozone layer</b>. New Halon has not been made since 1994. Aviation lives on recycled stock. In the EU it must go, step by step:</p>
<ul><li><b>Lavatory bins</b>: halon-free since the end of <b>2020</b>.</li><li><b>Hand extinguishers</b>: halon-free since the end of <b>2025</b>.</li><li><b>Engines, APU and cargo holds</b>: allowed in existing aircraft until the end of <b>2040</b>.</li></ul><p>For cargo holds and engines the search for a replacement is the hardest. Other agents need larger, heavier bottles.</p>`,
    acts: [['zone:agent', 'Discharge again'], ['view:all', 'Whole engine'], ['mode:lav', 'Lavatory bottle'], ['mode:hand', 'Hand extinguisher']],
    x: 'Know Halon 1301 and 1211 for the exam, and that they are being replaced because they damage the ozone layer.',
    q: { q: 'Why is Halon being replaced in aviation?', a: ['It damages the ozone layer', 'It conducts electricity', 'It leaves a sticky residue', 'It does not work on class B fires'], c: 0, why: 'As an extinguishing agent it is very good. The reason is protection of the ozone layer.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'brandschutz', open: openLesson, act, isActive }); }
function openLesson(k) {
  const s = LESSONS.filter(x => x.t)[k].set, d = (n, v) => s[n] === undefined ? v : s[n]; S.play = true;
  S.zone = d('zone', 'loops'); if (B.eng) B.eng.ta = 0; S.sc = d('sc', 'cold'); S.ty = d('ty', 'salt'); S.lt = d('lt', 60); S.ll = d('ll', 0.1); S.lf = d('lf', ''); S.chk = d('chk', 'rc'); S.gs = d('gs', 'norm'); S.la = d('la', 'ok'); S.lb = d('lb', 'ok'); S.lq = d('lq', false);
  S.sk = d('sk', 'smoke'); S.sd = d('sd', 0); SM.d = 0; S.bT = 21; S.cb2 = true; S.vent = false; S.ct = 0; S.cgo = false; S.lvt = 0; S.lgo = false; for (const m of ['spot', 'gas', 'bot', 'hand']) newRun(m); SY.eng = 1; newRun('sys');
  setMode(s.mode, s.view); for (const n of ['bot', 'bt', 'sys', 'cg', 'lav']) if (s[n] !== undefined) act(n + ':' + s[n]); if (s.view !== S.view) go(s.view); syncUi();
}
