// Lektionen «Schritt für Schritt» (gemeinsamer Rahmen): Watch · Try it · Exam tip · Question.
const LESSONS = [
  { g: 'One wrong number' },
  { t: 'One wrong digit', s: '64.6 instead of 84.6', id: 'l-digit', set: { id: 'digit', view: 'tail', at: 'vr', back: 6 }, labels: ['Tail strike', 'Pitch', 'Tail on the runway', 'Lift-off'],
    b: `<p>This A321neo weighs <b>84.6 t</b>. On the tablet somebody typed <b>64.6 t</b>. The tablet calculated correctly, but for an aircraft that is 20 t lighter.</p><p>The crew rotates at 126 kt instead of 144 kt. The wing cannot carry the weight yet, the nose keeps rising and the <b>tail hits the runway</b>.</p>
<ul><li>Watch the pitch angle and the red limit line.</li><li>Then look at the tablet and find the wrong digit.</li></ul>`,
    acts: [['view:tail', 'Look at the tail'], ['view:over', 'Overview'], ['view:efb', 'The tablet'], ['id:none', 'With 84.6 t'], ['id:digit', 'With 64.6 t']],
    x: 'A take-off mass that is too low gives V speeds that are too low and too little thrust. The first sign is often the tail strike.',
    q: { q: 'The take-off mass entered in the EFB is much too low. What follows?', a: ['V<sub>R</sub> and V<sub>2</sub> too low, thrust too low', 'V<sub>R</sub> and V<sub>2</sub> too high, thrust too low', 'V<sub>R</sub> too low, thrust too high', 'Only the fuel calculation is wrong'], c: 0, why: 'A lighter aircraft needs less speed and less thrust. The heavy aircraft gets both.' } },
  { t: 'The way of a number', s: 'Paper, tablet, FMS, engines', id: 'l-way', set: { id: 'digit', view: 'cockpit', still: 1 },
    b: `<p>A number passes through several hands. The <b>loadsheet</b> gives the mass. The pilot types it into the <b>tablet</b>. The tablet gives speeds and a flex temperature. The pilot types these into the <b>FMS</b>. The engines then deliver exactly the thrust that was ordered.</p><p>In this cockpit the two systems are not connected. Every step by hand is a chance for a slip, and nothing behind it knows the truth.</p>
<ul><li>Follow the number from the tablet to the FMS page TAKE OFF and to the engine display.</li></ul>`,
    acts: [['view:efb|page:load', 'Loadsheet'], ['view:efb|page:perf', 'Tablet'], ['ck:mcdu', 'FMS'], ['ck:ewd', 'Engine display'], ['view:cockpit', 'Whole cockpit']],
    x: 'EFB software is only as good as its input. The EFB does not weigh the aircraft and does not look out of the window.',
    q: { q: 'A tablet shows V speeds without any warning. What does this prove?', a: ['Only that a result exists for the numbers typed in', 'That the mass is correct', 'That the FMS has the same mass', 'That the runway is long enough for the real aircraft'], c: 0, why: 'The calculation can be perfect and still belong to another aircraft, runway or day.' } },
  { t: 'The wrong mass from the right paper', s: 'Zero fuel mass as take-off mass', id: 'l-zfm', set: { id: 'zfm', view: 'side', at: 'vr', back: 5 }, labels: ['Pitch', 'Rotate', 'Lift-off', 'With the error', 'Correct numbers'],
    b: `<p>No typing error this time. The pilot read the loadsheet correctly but took the line above: the <b>zero fuel mass</b>, 68.9 t. The 15.7 t of fuel are missing.</p><p>The nose rises to almost 11° before the wheels leave the ground. The tail stays clear by half a degree. At the runway end the aircraft is 110 ft high instead of 225 ft.</p>
<ul><li>Open the loadsheet and compare the grey line with the yellow one.</li></ul>`,
    acts: [['view:efb|page:load', 'Loadsheet'], ['view:efb|page:perf', 'Tablet'], ['view:side', 'From the side'], ['view:end', 'Runway end']],
    x: 'Known trap: ZFM entered as TOM. The number looks sensible because it is a real mass of this aircraft.',
    q: { q: 'Why is a zero fuel mass typed as take-off mass so hard to notice?', a: ['It is a plausible value printed on the same loadsheet', 'The tablet always shows an error for it', 'It differs by less than 100 kg', 'It is not printed on the loadsheet'], c: 0, why: 'A value like 68.9 t is normal for an A321neo. Only a comparison with a second source shows the mistake.' } },
  { t: 'Wrong intersection', s: 'Lisbon 2019, twice in one airline', id: 'l-pos', set: { id: 'pos', view: 'over' }, labels: ['Left', 'Lift-off', 'With the error', 'Correct numbers'],
    b: `<p>The tablet is set to <b>full length</b>, 2,800 m. The aircraft lines up at intersection C and has only <b>1,650 m</b>. The tablet therefore allows too much flex.</p><p>With both engines it still flies, but it crosses the end at 50 ft instead of 100 ft. In Lisbon in 2019 two A320 of one airline did the same within months. The runway was 1,395 m shorter than calculated, and one of them lifted off with 110 m left.</p>
<ul><li>See what happens if the crew has to stop.</li></ul>`,
    acts: [['fail:none', 'Normal take-off'], ['fail:stop', 'Engine fails at V1, stop'], ['fail:go', 'Engine fails, continue'], ['view:efb|page:chart', 'Chart on the tablet'], ['view:efb|page:perf', 'Tablet']],
    x: 'Before every take-off compare the runway length in the calculation with the chart, and check at the holding point that you are at the planned intersection.',
    q: { q: 'The calculation used the full length, but the aircraft departs from an intersection. Which value is certainly too large?', a: ['The available distances TORA, TODA and ASDA', 'The take-off mass', 'V<sub>MCG</sub>', 'The obstacle height'], c: 0, why: 'All declared distances start at the line-up point. From the intersection they are shorter.' } },
  { t: 'Headwind or tailwind', s: 'A plus instead of a minus', id: 'l-wind', set: { id: 'wind', view: 'end' }, labels: ['Past the end', 'Lift-off', 'With the error', 'Correct numbers'],
    b: `<p>The wind is 090° at 10 kt, so it blows from <b>behind</b> on runway 27. The tablet got 10 kt headwind. That is a mistake of <b>20 kt</b> over the ground.</p><p>The aircraft lifts off about 235 m before the end and crosses it at only 20 ft.</p>
<ul><li>Look at the windsock behind the start of the runway.</li><li>Let an engine fail.</li></ul>`,
    acts: [['fail:none', 'Normal take-off'], ['fail:go', 'Engine fails, continue'], ['fail:stop', 'Engine fails, stop'], ['view:over', 'Overview'], ['view:efb', 'Tablet']],
    x: 'Tailwind counts heavily: regulations use at least 150 % of the reported tailwind but only 50 % of the headwind.',
    q: { q: 'Runway 27, wind 090° at 10 kt. What must the performance application use?', a: ['10 kt tailwind', '10 kt headwind', '10 kt crosswind', 'Calm'], c: 0, why: 'The wind direction says where the wind comes from. 090° is behind an aircraft taking off towards 270°.' } },
  { t: 'It started to rain', s: 'The calculation is older than the weather', id: 'l-wet', set: { id: 'wet', view: 'over', o: { fail: 'stop' } }, labels: ['Off the end', 'Past the end', 'Brake', 'Blue stops', 'V1'],
    b: `<p>At the gate the runway was dry. During the taxi it began to rain. Nobody calculated again.</p><p>In a normal take-off nobody notices anything. But the engine fails at V<sub>1</sub>. The crew starts to stop at 125 kt. For the wet runway V<sub>1</sub> should be 117 kt. The aircraft reaches the end at about 15 kt.</p>
<ul><li>Compare with the blue aircraft, which used the wet runway.</li></ul>`,
    acts: [['fail:stop', 'Stop at V1'], ['fail:none', 'Normal take-off'], ['fail:go', 'Continue at V1'], ['view:end', 'Runway end'], ['id:none|fail:stop', 'Dry, correct numbers']],
    x: 'New weather, new runway or new intersection: the old result is void. Calculate again and check again, with the aircraft standing still.',
    q: { q: 'Which value changes most clearly between a dry and a wet runway?', a: ['V<sub>1</sub>, it becomes lower', 'V<sub>R</sub>, it becomes higher', 'V<sub>2</sub>, it becomes lower', 'The green dot speed'], c: 0, why: 'Braking is weaker on the wet runway, so the decision has to come earlier.' } },
  { t: 'Flaps do not match', s: 'Calculated for 3, set to 1+F', id: 'l-flap', set: { id: 'flap', view: 'tail', at: 'vr', back: 5 }, labels: ['Pitch', 'Flap lever', 'Rotate', 'Lift-off'],
    b: `<p>The tablet used flaps <b>3</b>. The lever stands at <b>1+F</b>. With less flap the wing needs more speed, but the crew rotates at 133 kt instead of 145 kt.</p><p>With two engines it works. With one engine the nose reaches about 10° and the tail comes close to the runway. The configuration warning stays silent, because 1+F is a permitted take-off position.</p>
<ul><li>Compare the lever and the tablet.</li></ul>`,
    acts: [['fail:none', 'Two engines'], ['fail:go', 'Engine fails at V1'], ['ck:flap', 'Flap lever'], ['view:efb', 'Tablet'], ['id:none', 'Everything matches']],
    x: 'The take-off configuration warning only checks that the flaps are in a take-off range. It does not know which setting was calculated.',
    q: { q: 'Flaps 1+F are set, but the speeds belong to flaps 3. Does the configuration warning sound?', a: ['No, 1+F is a valid take-off setting', 'Yes, because the speeds differ', 'Yes, but only above 80 kt', 'Yes, on the tablet'], c: 0, why: 'The warning compares the lever with a permitted range, not with the EFB.' } },
  { t: 'Old speeds in the FMS', s: 'The tablet was right', id: 'l-fms', set: { id: 'fms', view: 'side', at: 'vr', back: 5 }, labels: ['Pitch', 'Rotate', 'Lift-off', 'With the error', 'Correct numbers'],
    b: `<p>The mass changed late, so the crew calculated again. The tablet now shows the correct 135, 144 and 148 kt. In the FMS the <b>old speeds</b> 118, 126 and 130 kt are still there.</p><p>The flex temperature is new, so the thrust is right. Only the rotation comes 18 kt too early.</p>
<ul><li>Put the tablet and the FMS side by side.</li></ul>`,
    acts: [['view:efb', 'Tablet'], ['ck:mcdu', 'FMS'], ['view:side', 'From the side'], ['fail:go', 'Engine fails at V1'], ['fail:none', 'Two engines']],
    x: 'After a new calculation every take-off value in the FMS is checked again, also those that seem unchanged.',
    q: { q: 'The tablet is correct but the FMS holds old V speeds. Which check finds this?', a: ['Reading the FMS values against the tablet', 'A second calculation on the other tablet', 'Checking the runway length on the chart', 'Checking the battery level'], c: 0, why: 'Both tablets are right. The error sits in the transfer, so only a comparison with the FMS shows it.' } },
  { t: 'A slip without damage', s: 'And one that nearly was a disaster', id: 'l-oat', set: { id: 'oat', view: 'over' }, labels: ['Lift-off', 'Left', 'With the error'],
    b: `<p>It is 30 °C, but the tablet got 3 °C. Here nothing happens: the result is the same. The <b>flex temperature</b> of 32° orders the thrust, and it is still above the real temperature.</p><p>That was luck. In Belfast in 2017 a Boeing 737 crew entered <b>−52 °C</b>, the temperature at cruise level, into the FMS. There the outside temperature itself set the thrust. The aircraft used almost the whole runway and hit a light 29 m behind the end.</p>
<ul><li>Compare both columns under Calc.</li></ul>`,
    acts: [['view:efb', 'Tablet'], ['view:over', 'Overview'], ['id:oat', '3 °C typed'], ['id:none', 'Correct day'], ['tab:calc', 'Compare the numbers']],
    x: 'A wrong input can stay without effect. It is still an error, because the next day or the next aircraft may not forgive it.',
    q: { q: 'Why did the wrong temperature change nothing here?', a: ['The assumed (flex) temperature sets the thrust, and the runway did not limit', 'Engines do not depend on temperature', 'The tablet corrected the entry', 'The FMS measured the mass again'], c: 0, why: 'The flex temperature stays the same as long as mass, runway and climb set the limit.' } },

  { g: 'On the runway' },
  { t: 'You cannot feel it', s: 'Eight seconds too slow', id: 'l-feel', set: { id: 'digit', view: 'cockpit', at: 'v0' },
    b: `<p>The engines give only 72 % of full thrust. The aircraft reaches 100 kt after 30 seconds instead of 22. That sounds like a lot, but <b>no instrument in this cockpit complains</b>.</p><p>Every take-off feels different: light or heavy, much flex or none. In Belfast and Melbourne the crews noticed the slow acceleration late or did not act on it.</p>
<ul><li>Sit in the cockpit and try to decide whether something is wrong.</li><li>Then compare with the blue aircraft.</li></ul>`,
    acts: [['view:cockpit', 'In the cockpit'], ['ck:pfdL', 'Speed and attitude'], ['view:side', 'With the blue one'], ['id:none', 'Correct numbers'], ['id:digit', 'Wrong mass']],
    x: 'Pilots judge acceleration badly, above all at night. The error must be found before the thrust levers move.',
    q: { q: 'Why is a slow acceleration no reliable warning for the crew?', a: ['It varies from flight to flight and is hard to judge by feel', 'It is always shown by a red light', 'It only occurs above V<sub>1</sub>', 'The autothrust corrects it'], c: 0, why: 'With reduced thrust every take-off accelerates differently. Without a reference value nobody notices the missing part.' } },
  { t: 'And then an engine fails', s: 'Two problems at once', id: 'l-fail', set: { id: 'digit', view: 'end', o: { fail: 'go' }, at: 'vr', back: 3 }, labels: ['Never flew', 'Tail strike', 'With the error', 'Correct numbers', 'Localizer antenna'],
    b: `<p>The wrong mass alone ended with damage. Now an engine fails at the wrong V<sub>1</sub> of 118 kt.</p><p>In this model the aircraft does <b>not get airborne</b>. It drags its tail over the end and through the localizer antenna. The blue one, with correct numbers, passes the end at 35 ft.</p>
<ul><li>Try to stop at the wrong V<sub>1</sub> instead.</li></ul>`,
    acts: [['fail:go', 'Continue'], ['fail:stop', 'Stop at V1'], ['view:end', 'Runway end'], ['view:over', 'Overview'], ['fail:none', 'No failure']],
    x: 'The performance rules cover one engine failure, but only for the correct mass, runway and weather. A wrong input uses up that protection.',
    q: { q: 'What do the calculated take-off distances protect against?', a: ['One engine failure, as long as the inputs are correct', 'Every input error', 'An engine failure and a wrong mass together', 'Wrong flap settings'], c: 0, why: 'The margins belong to the certified case. They are not a reserve for typing errors.' } },
  { t: 'TOGA', s: 'The quickest help', id: 'l-toga', set: { id: 'digit', view: 'side', o: { toga: 'rot' }, at: 'vr', back: 3 }, labels: ['With the error', 'Correct numbers', 'Pitch', 'Tail strike'],
    b: `<p>If something is wrong during rotation, one action helps at once: thrust levers to <b>TOGA</b>. Full thrust is always available, flex only reduces it.</p><p>The aircraft now crosses the end at 105 ft instead of 60 ft. In Melbourne in 2009 the captain did the same, and the A340 became airborne 3 seconds later.</p>
<ul><li>Compare with and without TOGA.</li></ul>`,
    acts: [['toga:rot', 'TOGA at rotation'], ['toga:none', 'Flex stays'], ['view:end', 'Runway end'], ['view:tail', 'Tail'], ['ck:ewd', 'Engine display']],
    x: 'With assumed temperature (flex) the crew may select full thrust at any time. With a derate this can be restricted, because of V<sub>MCG</sub>.',
    q: { q: 'During the take-off with flex thrust you realise that the acceleration is far too low and you are above V<sub>1</sub>. What do you do?', a: ['Set TOGA thrust', 'Reduce the thrust', 'Type the mass again', 'Wait for 1,500 ft'], c: 0, why: 'Full thrust is available immediately and needs no calculation.' } },

  { g: 'Finding the error in time' },
  { t: 'Two separate calculations', s: 'Not one that is read twice', id: 'l-two', set: { id: 'digit', view: 'cockpit', ck: 'pads', still: 1 },
    b: `<p>Each pilot calculates <b>alone</b>, from the original papers. Then both compare their inputs and results. Here the first officer gets 135, 144 and 148 kt, the captain 118, 126 and 130 kt. The error is obvious.</p><p>If the first officer just copies the 64.6 t from the captain, both tablets agree and both are <b>wrong</b>.</p>
<ul><li>Look at both tablets. Then switch the first officer between own calculation and copying.</li></ul>`,
    acts: [['ck:pads', 'Both tablets'], ['view:efb', 'Captain’s tablet'], ['ck:padR', 'First officer’s tablet'], ['copy:0', 'Own calculation'], ['copy:1', 'Copied'], ['tab:checks', 'All checks']],
    x: 'EASA (SPA.EFB): performance and mass and balance are calculated independently by each pilot, then formally cross-checked before the data are used.',
    q: { q: 'What makes the second calculation valuable?', a: ['It starts independently from the original documents', 'It is faster', 'It uses the captain’s inputs', 'It is made after take-off'], c: 0, why: 'A copy repeats the error. Only a separate start from the loadsheet and the ATIS can disagree.' } },
  { t: 'The gross error check', s: 'Green dot: 2 × mass + 85', id: 'l-gd', set: { id: 'digit', view: 'cockpit', ck: 'mcdu', still: 1 },
    b: `<p>The FMS knows the mass from its own entry. From this it calculates the <b>green dot</b> speed, the best speed with clean wings. The tablet does the same with its mass. On the A320 family a rule of thumb helps: 2 × mass in tonnes + 85.</p><p>The FMS shows <b>254</b>, the tablet <b>214</b>. A gap of 40 kt means 20 t.</p><p>In Melbourne the values were 265 and 225. The crew read both aloud and did not notice the difference.</p>
<ul><li>Look at the last O= value in the FMS and at the green dot on the tablet.</li></ul>`,
    acts: [['ck:mcdu', 'FMS: O = 254'], ['view:efb', 'Tablet: 214'], ['id:none', 'Correct mass'], ['id:digit', 'Wrong mass']],
    x: 'A gross error check compares with a rough value from another source. It finds big errors in the mass, not a wrong intersection or wind.',
    q: { q: 'Mass 80 t. Which green dot speed do you expect on an A320 family aircraft at low altitude?', a: ['245 kt', '205 kt', '225 kt', '285 kt'], c: 0, why: '2 × 80 + 85 = 245 kt.' } },
  { t: 'What each check can find', s: 'No check finds everything', id: 'l-all', set: { id: 'pos', view: 'cockpit', still: 1 },
    b: `<p>The wrong intersection does not change the mass, so the green dot is right. Only the second calculation and the runway length on the <b>chart</b> find it.</p><p>Each check has its own blind spot. That is why the crew does several, in a fixed order, and does not skip one when time is short.</p>
<ul><li>Load different errors under Checks and see which line turns red.</li></ul>`,
    acts: [['tab:checks', 'Open the checks'], ['view:efb|page:chart', 'Runway length on the chart'], ['view:efb|page:perf', 'Runway length in the calculation'], ['ck:mcdu', 'FMS']],
    x: 'Safety barriers work in layers. Two pilots with the same old ATIS get the same wrong answer, however carefully they calculate.',
    q: { q: 'Which error stays hidden from the green dot comparison?', a: ['Wrong intersection', 'Zero fuel mass as take-off mass', 'Take-off mass 20 t too low', 'Take-off mass 10 t too high'], c: 0, why: 'Green dot depends on the mass. It does not contain the runway.' } },
  { t: 'Late change', s: 'Stop, calculate, check again', id: 'l-late', set: { id: 'wet', view: 'efb', still: 1 },
    b: `<p>Rain, a new runway or five more passengers: changes arrive when time is shortest. Both pilots still have the <b>old ATIS</b>. Their two calculations agree perfectly and are both out of date.</p>
<ul><li>Tap “Runway” on the tablet to change it to wet.</li><li>Calculate, then enter the result into the FMS.</li><li>Look at the new V<sub>1</sub>.</li></ul>`,
    acts: [['view:efb|fix:sfc', 'Set the runway to wet'], ['do:calc', 'Calculate'], ['do:send', 'Into the FMS'], ['id:wet|view:efb', 'Back to dry']],
    x: 'After a change the crew repeats the whole procedure: both calculations, the cross-check and the FMS entries. If this is not possible while taxiing, the aircraft stops.',
    q: { q: 'During taxi the tower reports a runway change. When do you make the new calculation?', a: ['With the aircraft stopped, by both pilots, with all checks', 'While taxiing, by the pilot who steers', 'After take-off', 'Not at all, if the runways are equally long'], c: 0, why: 'Typing while the aircraft moves causes the next error and takes the eyes off the taxiway.' } },

  { g: 'The tablet as equipment' },
  { t: 'What is inside', s: 'Portable or installed', id: 'l-inside', set: { id: 'none', view: 'inside', still: 1 }, labels: ['Glass', 'Display', 'Processor board', 'Lithium-ion', 'Case', 'Mounting', 'Power'],
    b: `<p>Most airlines use an ordinary tablet with approved software: a <b>portable EFB</b>. It is not part of the certified aircraft. An <b>installed EFB</b> is an aircraft part and is covered by the airworthiness approval.</p><p>The <b>mounting device</b> bolted to the cockpit is an aircraft part in both cases.</p>
<ul><li>Turn the parts and find the battery and the mounting device.</li></ul>`,
    acts: [['view:inside', 'Taken apart'], ['view:efb', 'Put together'], ['view:cockpit', 'In the cockpit'], ['tab:tablet', 'All parts']],
    x: 'An EFB is a system: host platform (the device) and applications. The old classes 1, 2 and 3 were replaced by portable and installed.',
    q: { q: 'Which statement about a portable EFB is correct?', a: ['It is not part of the certified aircraft configuration', 'It must be riveted to the instrument panel', 'It needs its own type certificate', 'It may only be used on the ground'], c: 0, why: 'The device is a controlled portable electronic device. The mounting device, if there is one, is certified with the aircraft.' } },
  { t: 'In view or stowed', s: 'Take-off with a loose tablet', id: 'l-mount', set: { id: 'none', view: 'cockpit', still: 1 },
    b: `<p>In the mount the tablet stays in view, can be reached and cannot fly around. That is <b>viewable stowage</b>. It must not block the controls, the view outside or the way out.</p><p>Without it the tablet lies on the lap. In critical phases, such as take-off, approach and landing, it has to be <b>put away</b>. In a rejected take-off it would slide into the pedals or the sidestick.</p>
<ul><li>Take the tablet out of the mount and put it back.</li></ul>`,
    acts: [['mount:1', 'In the mount'], ['mount:0', 'On the lap'], ['view:cockpit', 'Cockpit'], ['view:inside', 'Mounting device']],
    x: 'A portable EFB without viewable stowage is stowed during critical phases of flight.',
    q: { q: 'A portable EFB has no viewable stowage. What applies during take-off?', a: ['It is stowed', 'It lies on the glareshield', 'The pilot flying holds it', 'It is placed on the pedestal'], c: 0, why: 'A loose object can block the controls or injure somebody. It is therefore stowed in critical phases.' } },
  { t: 'Type A and type B', s: 'What if the app is wrong?', id: 'l-type', set: { id: 'none', view: 'efb', page: 'home', still: 1 },
    b: `<p>The software is sorted by one question: what happens if it fails or is misused?</p>
<ul><li><b>Type A</b>: no effect on safety. Examples: certificates, crew rest, forms.</li><li><b>Type B</b>: at most a minor failure condition. Examples: charts, manuals, performance, mass and balance, weather.</li></ul><p>An airline needs an <b>approval</b> for type B applications (SPA.EFB). No EFB application may replace an instrument that the rules require.</p>`,
    acts: [['view:efb|page:home', 'The apps'], ['page:perf', 'Performance'], ['page:load', 'Mass and balance'], ['page:chart', 'Charts']],
    x: 'Type A: no safety effect. Type B: minor failure condition or less, operational approval under SPA.EFB.100 in commercial air transport.',
    q: { q: 'To which type does an application for take-off performance belong?', a: ['Type B', 'Type A', 'Neither, it is an aircraft system', 'Type A if it is on a tablet'], c: 0, why: 'A wrong result has an effect on safety, so it cannot be type A.' } },
  { t: 'Battery empty', s: 'Backup before the flight', id: 'l-bat', set: { id: 'none', view: 'cockpit', ck: 'pads', still: 1, dead: 1 },
    b: `<p>The captain’s tablet has gone dark. All charts and manuals on it are gone at once. The <b>second tablet</b> takes over, and that is why the crew planned it before the flight.</p><p>If tablets replace the paper, the power must last for the <b>whole flight</b>. For example, at least one EFB is connected to aircraft power. The devices should also not fail together: other causes are an update with an error, overheating and a rapid decompression.</p>
<ul><li>Switch the tablet off and on.</li></ul>`,
    acts: [['dead:1', 'Captain’s battery empty'], ['dead:0', 'Charged'], ['ck:pads', 'Both tablets'], ['view:inside', 'Battery and cable']],
    x: 'Without paper on board the operator must show how the information stays available: a second EFB, aircraft power, a minimum charge or a paper backup.',
    q: { q: 'Why should at least one of two tablets be on aircraft power?', a: ['So that the information lasts for the whole flight', 'So that the FMS can work', 'So that the calculation becomes more accurate', 'So that the tablet becomes an installed EFB'], c: 0, why: 'If the EFB replaces paper documents, its power supply must be secured until the end of the flight.' } },
  { t: 'Own ship on the chart', s: 'A help, not an instrument', id: 'l-own', set: { id: 'none', view: 'efb', page: 'chart', still: 1 },
    b: `<p>Many chart applications show the aircraft as a symbol. This helps against taxiing errors. But the position of a tablet can be late, inaccurate or gone, for example when GNSS is disturbed.</p><p>The rule: the moving map on the tablet is <b>never the primary means of navigation</b>. Signs, markings and the view outside count.</p>
<ul><li>Let the take-off run and watch the symbol on the chart.</li></ul>`,
    acts: [['run:1', 'Start the take-off'], ['view:efb|page:chart', 'Chart'], ['view:over', 'Overview']],
    x: 'Airport moving map (AMMD) on an EFB: improves awareness, but not the primary reference for taxiing.',
    q: { q: 'The own-ship symbol says taxiway B, the sign outside says taxiway C. What do you do?', a: ['Stop and clarify, the sign counts', 'Follow the symbol', 'Take the average', 'Continue and switch off the tablet'], c: 0, why: 'The tablet is only a help. In doubt the aircraft stops and the crew asks.' } },

  { g: 'It really happened' },
  { t: 'Melbourne 2009', s: '262.9 instead of 362.9 t', id: 'l-mel', set: { id: 'digit', view: 'end', at: 'vr', back: 4 }, labels: ['Localizer antenna', 'With the error', 'Tail strike', 'Lift-off'],
    b: `<p>Emirates 407, an A340-500 with 275 people. In the EFB laptop stood <b>262.9 t</b> instead of 362.9 t. The tail struck, the captain selected TOGA, and the aircraft left the ground only <b>148 m behind</b> the runway. It hit lights and the localizer antenna and returned safely.</p><p>Several checks failed one after another. One was left out because of a distraction. In another the first officer read 326.9, corrected it to 362.9 and took it for a writing mistake.</p>
<ul><li>Here you see the A321neo with the same kind of error.</li></ul>`,
    acts: [['toga:rot', 'With TOGA'], ['toga:none', 'Without TOGA'], ['view:end', 'Runway end'], ['view:tail', 'Tail']],
    x: 'Distraction, similar digits and habit defeat a check. Read the number itself, do not confirm what you expect.',
    q: { q: 'What does the accident in Melbourne show about cross-checks?', a: ['A check only works if the numbers are really compared', 'One check is always enough', 'A laptop detects every typing error', 'Mass errors cannot be found on the ground'], c: 0, why: 'There were several chances. Each time a difference was overlooked or explained away.' } },
  { t: 'Halifax 2004', s: 'The mass of the last flight', id: 'l-hal', set: { id: 'zfm', view: 'over', o: { fail: 'go' }, at: 'vr', back: 4 }, labels: ['Never flew', 'Tail strike', 'With the error', 'Correct numbers'],
    b: `<p>A Boeing 747 freighter of MK Airlines. The crew used a laptop tool for the performance. Very likely the <b>mass of the previous take-off</b> was still in it. Speeds and thrust were much too low.</p><p>The aircraft ran past the end, the tail hit an earth bank and broke off. All <b>seven</b> crew members died. The investigators found that the gross error check and the independent check were not done, that the crew was tired, and that the company had no formal training for the tool.</p>
<ul><li>The picture shows an A321neo with much too low a mass and an engine failure. It also does not fly.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:end', 'Runway end'], ['view:tail', 'Tail'], ['view:efb', 'Tablet']],
    x: 'Operators must train crews on the EFB, have an EFB administrator and clear or check old data before each flight.',
    q: { q: 'Which danger is typical for an EFB that is used on several flights in a day?', a: ['Data of the previous flight stay in the fields', 'The runway becomes shorter', 'The take-off mass is measured automatically', 'V<sub>1</sub> becomes higher than V<sub>2</sub>'], c: 0, why: 'Old values look complete and plausible. Each field must be compared with today’s papers.' } },
  { t: 'Now you', s: 'Find the wrong number', id: 'l-catch', set: { id: 'none', view: 'efb', still: 1 },
    b: `<p>Under <b>Catch it</b> you get a new flight every time: loadsheet, ATIS, clearance, tablet and FMS. At most <b>one</b> number is wrong, and sometimes none.</p><p>Go through it in a fixed order, as in the cockpit: papers against tablet, then tablet against FMS.</p>
<ul><li>Afterwards you can watch what the error would have done.</li></ul>`,
    acts: [['tab:catch', 'Start'], ['tab:calc', 'Calculate a flight yourself'], ['tab:checks', 'Which check helps?']],
    x: 'Errors in take-off data come from every step: reading, typing, transferring and late changes.',
    q: { q: 'In which order is the comparison most useful?', a: ['Papers with tablet, then tablet with FMS', 'Only FMS with tablet', 'Tablet with itself', 'Only the V speeds with the last flight'], c: 0, why: 'If the tablet already has a wrong input, a perfect transfer into the FMS does not help.' } },
];
let LES = null, curLes = -1, atNow = null, still = false; const lessonItems = LESSONS.filter(l => !l.g);
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'efb', open: setupLesson, act, isActive }); }
const evTime = (k, back) => { const e = RUN.a.get(k); return e ? Math.max(0, e.t - (back === undefined ? 4 : back)) : 0; };
function setupLesson(k) {
  curLes = k; if (k < 0) return; const s = lessonItems[k].set || {}; atNow = s.at ? [s.at, s.back] : null; still = !!s.still; S.rate = 1; S.cmp = true; S.ck = s.ck || null; loadCase(s.id || 'none', s.o); PAD.page = s.page || 'perf'; S.dead = !!s.dead; PADS.forEach(p => { p.dirty = true; });
  if (still) { setTime(0); S.play = false; } else replay(s.view || 'over'); go(s.view || 'over', false, !!s.ck); syncUi();
}
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
// Nach einer Wahl läuft der Start neu: kurz vor der Stelle der Lektion, sonst ab 100 kt
function replay(v) { if (RUN.a.park) { S.play = false; return; } if (!/efb|inside/.test(v || S.view)) { const a = atNow; setTime(a && a[0] === 'v0' ? 0 : a && RUN.a.get(a[0]) ? evTime(a[0], a[1]) : evTime('kt100', 5)); S.play = true; } }
function act(g) {
  let need = false, view = null, ck = null; const parts = g.split('|');
  for (const q of parts) {
    const i = q.indexOf(':'), k = q.slice(0, i), v = q.slice(i + 1);
    if (k === 'tab') { Rahmen.show(v, true); return; }
    if (k === 'view') view = v; else if (k === 'ck') { view = 'cockpit'; ck = v; } else if (k === 'page') { PAD.page = v; PAD.edit = null; PAD.dirty = true; if (!inCk() || S.view === 'cockpit' || S.view === 'inside') view = view || 'efb'; }
    else if (k === 'id') { const o = parts.some(p => /^fail:/.test(p)) ? null : S.o; loadCase(v, o); if (!parts.some(p => /^page:/.test(p))) PAD.page = 'perf'; need = true; } else if (k === 'fail' || k === 'toga') { S.o = Object.assign({}, S.o, { [k]: v }); need = true; if (inCk()) view = view || 'over'; }
    else if (k === 'cmp') { S.cmp = v === '1'; need = true; } else if (k === 'copy') { S.copy = v === '1'; PADR.dirty = true; ck = 'padR'; view = 'cockpit'; }
    else if (k === 'mount') { S.mount = v === '1'; view = 'cockpit'; } else if (k === 'dead') { S.dead = v === '1'; PAD.dirty = true; ck = 'pads'; view = 'cockpit'; }
    else if (k === 'fix') { S.e = Object.assign({}, S.e, { [v]: S.q[v] }); touched(); PAD.page = 'perf'; PAD.edit = null; PAD.dirty = true; } else if (k === 'do') { if (v === 'send' && !PAD.res) padDo('calc'); PAD.page = 'perf'; padDo(v); }
    else if (k === 'run') { still = false; if (S.t >= RUN.T - 0.1 || S.t === 0) setTime(0); S.play = true; }
  }
  if (need) recompute(); if (ck) S.ck = ck; if (view) go(view, false, !!ck); 
  if (need && !(still && inCk())) replay(); else if (view && !inCk() && (S.t >= RUN.T - 0.1 || !S.play)) replay(); syncUi();
}
function isActive(g) {
  return g.split('|').every(q => { const i = q.indexOf(':'), k = q.slice(0, i), v = q.slice(i + 1);
    if (k === 'view') return S.view === v && !S.ck; if (k === 'ck') return S.view === 'cockpit' && S.ck === v; if (k === 'page') return S.view === 'efb' && PAD.page === v; if (k === 'id') return S.id === v; if (k === 'fail' || k === 'toga') return S.o[k] === v; if (k === 'cmp') return S.cmp === (v === '1'); if (/^(copy|mount|dead)$/.test(k)) return S[k] === (v === '1'); if (k === 'fix') return S.e[v] === S.q[v]; if (k === 'do') return v === 'calc' ? !!PAD.res && !PAD.sent : PAD.sent && !!S.fms && S.fms.v1 === (EF.calc(S.e).v1); if (k === 'run') return S.play; return false; });
}
