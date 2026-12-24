// Lektionen: jede setzt Muster, Fahrt, Gondelwinkel, Zeichen und Ansicht. Werte in <span data-v> kommen laufend aus der Rechnung.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
const VAL = k => `<b><span data-v="${k}"></span></b>`;
const NACS = [['kn:0,90', 'Hover, 90°'], ['kn:70,79', '70 kt, 79°'], ['kn:110,66', '110 kt, 66°'], ['kn:145,30', '145 kt, 30°'], ['kn:200,0', '200 kt, 0°']];
const LESSONS = [
  { g: 'Why helicopters are slow' },
  { t: 'The slow side of the rotor', s: 'The retreating blade runs out of speed', labels: ['Retreating tip', 'Advancing tip', 'Stalled area'], set: { id: 'heli', kt: 140, spitze: true, view: 'top' },
    b: `<p>An H145 at ${VAL('kt')}. On one side the blade moves <b>with</b> the flight, on the other side <b>against</b> it. The blue tip meets only ${VAL('ret')} of air.</p><ul><li>To lift as much as the fast side, the slow blade needs more and more angle. In the end it <b>stalls</b>: red area.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:80', '80 kt'], ['kt:120', '120 kt'], ['kt:140', '140 kt'], ['view:top', 'Top'], ['view:front', 'Front']],
    x: 'First speed limit of a helicopter: <b>retreating blade stall</b>. The faster it flies, the less air the retreating blade meets.',
    q: { q: 'Why can a conventional helicopter not simply fly faster and faster?', a: ['The retreating blade stalls and the advancing tip gets close to the speed of sound', 'The tail rotor stops at high speed', 'The wing becomes too small', 'The engine gets too much air'], c: 0, why: 'Both limits come from the same thing: the airspeed is added on one side and taken away on the other.' } },
  { t: 'The fast side of the rotor', s: 'Close to the speed of sound', labels: ['Advancing tip', 'Retreating tip'], set: { id: 'heli', kt: 140, spitze: true, view: 'top' },
    b: `<p>The advancing tip meets rotation <b>plus</b> airspeed: ${VAL('adv')}, or ${VAL('mach')}. Close to Mach 0.9 shock waves bring drag, noise and vibration.</p>${CV('mach', 'Mach number at the advancing blade tip against airspeed')}<ul><li>Tap the diagram to choose a speed.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:80', '80 kt'], ['kt:140', '140 kt']],
    x: 'Second speed limit: <b>compressibility</b> at the advancing tip. A slower rotor would help here, but it makes the retreating side <b>worse</b>.',
    q: { q: 'What happens if you simply slow down the rotor of a conventional helicopter in fast flight?', a: ['The advancing tip gets better, the retreating blade stalls earlier', 'Both sides get better', 'Both sides get worse', 'Nothing changes'], c: 0, why: 'Less rotation means less airflow on the retreating side. The rotor has to be relieved of its load first.' } },
  { t: 'Two ways out', s: 'Take the work away from the rotor', labels: ['H145', 'RACER', 'AW609'], set: { id: 'trio', kt: 0, view: 'front' },
    b: `<p>All three hover: the <b>H145</b> is a conventional helicopter, the <b>RACER</b> a compound helicopter and the <b>AW609</b> a tiltrotor.</p><ul><li><b>Tiltrotor</b>: the rotors tilt forward and become propellers. A wing carries the weight.</li><li><b>Compound</b>: the rotor stays on top. A wing helps to lift and propellers push.</li></ul>`,
    acts: [['view:front', 'Front'], ['view:top', 'Top'], ['view:behind', 'Behind'], ['view:side', 'Side']],
    x: 'Both ideas <b>unload the rotor</b> in fast flight. A <b>compound</b> helicopter has a wing (lift compounding), extra thrust (thrust compounding) or both.',
    q: { q: 'What do a tiltrotor and a winged compound helicopter have in common?', a: ['A wing takes over lift from the rotor in fast flight', 'Both tilt their rotors forward', 'Both have a tail rotor', 'Neither can hover'], c: 0, why: 'With less lift to make, the rotor no longer sets the speed limit so early.' } },
  { t: 'The race', s: 'From the hover to 275 kt', labels: ['H145', 'RACER', 'AW609'], set: { id: 'trio', kt: 0, view: 'front', sweep: true },
    b: `<p>All three accelerate together. Speed now: ${VAL('kts')}. Each label shows when its aircraft has reached its limit.</p>${CV('pow', 'Power per tonne against airspeed for three aircraft')}<ul><li>Watch the nacelles of the AW609 tilt.</li></ul>`,
    acts: [['sweep:1', 'Run again'], ['kt:0', 'Hover'], ['kt:140', '140 kt'], ['kt:220', '220 kt'], ['kt:275', '275 kt']],
    x: 'H145: V<sub>NE</sub> about <b>140 kt</b> in the model. RACER: <b>240 kt</b> flown in level flight in 2025. AW609: maximum cruise speed about <b>275 kt</b>.',
    q: { q: 'Which of these reaches the highest cruise speed?', a: ['The tiltrotor in airplane mode', 'The compound helicopter', 'The conventional helicopter', 'All are equal'], c: 0, why: 'In airplane mode there is no edgewise flow through the rotor at all, so there is no advancing and no retreating blade.' } },
  { t: 'The price in the hover', s: 'Disc loading', labels: ['H145', 'RACER', 'AW609'], set: { id: 'trio', kt: 0, scheibe: true, view: 'top' },
    b: `<p>Look at the coloured discs. The AW609 weighs about as much as the RACER but has <b>much less disc area</b>. Each square metre has to carry more.</p>${CV('dload', 'Ideal hover power against disc loading')}<ul><li>High disc loading: a small amount of air pushed down fast. That costs power.</li></ul>`,
    acts: [['view:top', 'Top'], ['view:front', 'Front'], ['scheibe:1', 'Discs'], ['scheibe:0', 'No discs']],
    x: '<b>Disc loading</b> = weight divided by disc area. A large, slow-moving column of air hovers best. Tiltrotors accept a worse hover for a faster cruise.',
    q: { q: 'A tiltrotor has a higher disc loading than a helicopter of the same mass. What follows?', a: ['More power per tonne and stronger downwash in the hover', 'Less power in the hover', 'No downwash in the hover', 'A better autorotation'], c: 0, why: 'Induced velocity grows with the square root of disc loading.' } },
  { g: 'Tiltrotor: hover and conversion' },
  { t: 'Three ways to fly', s: 'Helicopter, conversion, airplane', labels: ['Proprotor', 'Nacelle', 'Flaperons'], set: { kt: 0, nac: 90, teile: true, view: 'front' },
    b: `<p>This is the Leonardo <b>AW609</b>. Engine, gearbox and rotor sit in a <b>nacelle</b> at each wing tip. The angle of the nacelle decides how the aircraft flies. Now ${VAL('nac')} at ${VAL('kt')}.</p><ul><li>About 90°: <b>helicopter mode</b>.</li><li>In between: <b>conversion mode</b>.</li><li>0° and locked: <b>airplane mode</b>.</li></ul>`,
    acts: NACS,
    x: 'The rotor is called a <b>proprotor</b>: propeller and rotor in one. The nacelles move from about <b>95°</b> (tilted slightly back) to <b>0°</b>.',
    q: { q: 'Nacelle angle 0° on a tiltrotor means:', a: ['Airplane mode, rotor axes point forward', 'Helicopter mode, rotor axes point up', 'Engines are off', 'The aircraft is on the ground'], c: 0, why: '90° is vertical, 0° is horizontal.' } },
  { t: 'Two rotors, no tail rotor', s: 'Torque cancels out', labels: ['Counter-clockwise', 'Clockwise'], set: { kt: 0, dreh: true, view: 'top' },
    b: `<p>Seen from above, the right rotor turns <b>counter-clockwise</b> and the left rotor <b>clockwise</b>. Each one twists the airframe, but in opposite directions. The two torques <b>cancel</b>.</p><ul><li>All engine power goes into lift. Nothing is spent on a tail rotor.</li></ul>`,
    acts: [['view:top', 'Top'], ['view:front', 'Front'], ['view:behind', 'Behind']],
    x: '<b>Counter-rotating</b> rotors of equal size and equal thrust need no tail rotor. Left and right rotor also mirror each other in forward flight, so dissymmetry of lift does not roll the aircraft.',
    q: { q: 'Why does a tiltrotor need no tail rotor?', a: ['Its two rotors turn in opposite directions', 'Its rotors have no torque', 'The wing stops any yaw', 'The rudder does the work in the hover'], c: 0, why: 'Equal and opposite torques add up to zero.' } },
  { t: 'Rotor wash on the wing', s: 'Why the flaperons hang down', labels: ['Download', 'Flaperons'], set: { kt: 0, air: true, lay: true, view: 'front' },
    b: `<p>In the hover the wing sits right in the <b>downwash</b>. The air hits it from above and pushes it down. This <b>download</b> costs lift: ${VAL('dl')}.</p><ul><li>The flaperons turn down by 66°, so the air finds a <b>smaller surface</b>.</li></ul>`,
    acts: [['klappe:1', 'Flaperons down'], ['klappe:0', 'Flaperons up'], ['view:front', 'Front'], ['view:side', 'Side'], ['view:behind', 'Behind']],
    x: 'NASA measured about <b>11 to 12%</b> of the thrust as download on the XV-15 tiltrotor. Large flap angles in the hover reduce it.',
    q: { q: 'Why are the flaperons of a tiltrotor fully down in the hover?', a: ['To reduce the wing area hit by the rotor wash', 'To increase wing lift in still air', 'To act as air brakes', 'To protect the engines'], c: 0, why: 'Without airspeed the wing gives no lift. It is only in the way of the downwash.' } },
  { t: 'Steering in the hover', s: 'Two rotors, three axes', labels: ['Rotor thrust'], set: { kt: 0, ctl: 'roll', kraft: true, view: 'behind' },
    b: `<p>Watch the rotors, then what the aircraft does.</p><ul><li><b>Roll</b>: more collective on one side, less on the other.</li><li><b>Pitch</b>: both discs tilt the same way.</li><li><b>Yaw</b>: one disc tilts forward, the other one back.</li></ul>`,
    acts: [['ctl:roll', 'Roll right'], ['ctl:pitch', 'Nose down'], ['ctl:yaw', 'Yaw right'], ['view:behind', 'Behind'], ['view:side', 'Side'], ['view:top', 'Top']],
    x: 'Roll: <b>differential collective</b>. Yaw: <b>differential longitudinal cyclic</b>. Pitch: longitudinal cyclic on both rotors together.',
    q: { q: 'How does a tiltrotor yaw in the hover?', a: ['One rotor disc tilts forward, the other one back', 'With more collective on one side', 'With the rudder', 'By changing the speed of one rotor'], c: 0, why: 'The two forward and backward forces at the wing tips turn the aircraft about its vertical axis.' } },
  { t: 'Starting the conversion', s: 'Let the speed lead', labels: ['Rotor thrust', 'Wing lift'], set: { kind: 'take', kraft: true, view: 'side' },
    b: `<p>From the hover the pilot tilts the nacelles only to about <b>75°</b>. That is enough to accelerate. Speed ${VAL('kt')}, nacelles ${VAL('nac')}.</p>${CV('flug', 'Airspeed, nacelle angle, wing lift and height during the conversion')}<ul><li>Then the nacelles follow the speed, step by step.</li></ul>`,
    acts: [['re:0', 'Start again'], ['re:h', 'Wing takes over'], ['re:l', 'Airplane mode'], ['view:side', 'Side'], ['view:front', 'Front'], ['view:behind', 'Behind']],
    x: 'Rule for the conversion: <b>first speed, then angle</b>. The pilot moves a switch, and the nacelles turn at up to a few degrees per second.',
    q: { q: 'What does the pilot do first when leaving the hover in a tiltrotor?', a: ['Tilts the nacelles a little and builds up speed', 'Tilts the nacelles straight to 0°', 'Raises the flaperons fully', 'Switches one engine off'], c: 0, why: 'The wing needs airspeed before it can take over the weight.' } },
  { t: 'The conversion corridor', s: 'Every angle has its speeds', labels: ['Wing lift', 'Rotor thrust'], set: { kt: 110, nac: 66, kraft: true, view: 'side' },
    b: `<p>Green is safe. For each nacelle angle there is a <b>lowest</b> and a <b>highest</b> speed. Now ${VAL('kt')} at ${VAL('nac')}: ${VAL('korr')}.</p>${CV('corr', 'Conversion corridor: nacelle angle against airspeed')}<ul><li>Tap anywhere in the diagram to put the aircraft there.</li></ul>`,
    acts: [['kn:50,82', '50 kt, 82°'], ['kn:110,66', '110 kt, 66°'], ['kn:145,30', '145 kt, 30°'], ['kn:60,30', '60 kt, 30°'], ['kn:160,75', '160 kt, 75°']],
    x: 'Lower edge: the <b>wing would stall</b>. Upper edge: <b>loads</b> on the tilted rotors and the airframe get too high. The shape follows the XV-15, the numbers are teaching values.',
    q: { q: 'What limits the conversion corridor on the slow side?', a: ['Stall of the wing', 'Shock waves at the rotor tips', 'Engine temperature', 'The landing gear'], c: 0, why: 'With the thrust pointing forward the wing has to carry the weight, and that needs airspeed.' } },
  { t: 'Lift moves to the wing', s: 'From rotor to wing', labels: ['Wing lift', 'Rotor thrust', 'Weight'], set: { kt: 0, nac: null, kraft: true, view: 'front' },
    b: `<p>Step through the speeds. The orange arrows get shorter and lean forward, the green arrows grow. The wing now carries ${VAL('share')} of the weight.</p>${CV('share', 'Share of the weight carried by the wing against airspeed')}`,
    acts: [['ka:0', 'Hover'], ['ka:80', '80 kt'], ['ka:110', '110 kt'], ['ka:130', '130 kt'], ['ka:160', '160 kt'], ['ka:240', '240 kt']],
    x: 'In airplane mode the wing carries <b>all</b> the weight and the rotors only overcome <b>drag</b>. Their thrust falls to a small part of the hover thrust.',
    q: { q: 'Tiltrotor in airplane mode at constant speed and height. What does the rotor thrust balance?', a: ['The drag', 'The weight', 'Weight and drag together', 'The torque'], c: 0, why: 'Weight is balanced by wing lift, as in any airplane.' } },
  { t: 'Too early', s: 'Below the corridor', labels: ['Rotor thrust', 'Wing lift'], set: { kind: 'early', kraft: true, view: 'side' },
    b: `<p>Here the pilot sends the nacelles straight to 0°. The thrust turns forward <b>before</b> the wing has any speed. Wing lift ${VAL('share')}, sink rate ${VAL('vs')}.</p>${CV('flug', 'Airspeed, nacelle angle, wing lift and height')}<ul><li>Red band: outside the corridor.</li></ul>`,
    acts: [['re:0', 'Start again'], ['re:o', 'Leaving the corridor'], ['kind:take', 'Done right'], ['kind:early', 'Too early']],
    x: 'Too slow for the angle: <b>nothing carries the weight</b>. The rotors pull forward and the wing is stalled. Real tiltrotors have a protection that stops or slows the nacelles.',
    q: { q: 'Nacelles go fully forward at 40 kt. What happens?', a: ['The aircraft sinks because neither rotor nor wing carries the weight', 'It climbs steeply', 'It stays level and accelerates', 'It turns to the right'], c: 0, why: 'The thrust points forward and at 40 kt the wing gives far too little lift.' } },
  { t: 'Too late', s: 'Above the corridor', labels: ['Rotor thrust', 'Wing lift'], set: { kind: 'late', view: 'side', from: 14 },
    b: `<p>Now the nacelles stay at 75° while the speed grows. The rotors stand almost upright in a strong wind from the front. Speed ${VAL('kt')}, ${VAL('korr')}.</p>${CV('corr', 'Conversion corridor with the flight path')}<ul><li>Blades flap more and more with every turn. Loads and vibration go up.</li></ul>`,
    acts: [['re:0', 'Start again'], ['re:o', 'Leaving the corridor'], ['kind:take', 'Done right'], ['kind:late', 'Too late']],
    x: 'Too fast for the angle: <b>high oscillating loads</b> on blades, hub and nacelle. Upright rotors have an advancing and a retreating side like any helicopter.',
    q: { q: 'What is the danger on the fast side of the conversion corridor?', a: ['High loads on rotor and airframe', 'Stall of the wing', 'Vortex ring state', 'Loss of rotor speed'], c: 0, why: 'The rotor is hit from the front instead of along its axis.' } },
  { g: 'Tiltrotor: airplane mode' },
  { t: 'Slower rotor, faster flight', s: 'RPM drops to 84%', labels: ['Wing lift'], set: { kt: 240, nac: null, air: true, view: 'side' },
    b: `<p>With the nacelles locked, the rotor speed is reduced to ${VAL('rpm')}. Rotation and flight now add up: each blade tip flies along a <b>screw line</b>. Tip: ${VAL('mach')}.</p>${CV('mach', 'Mach number at the blade tip against airspeed')}<ul><li>Every blade meets the same air all the way round.</li></ul>`,
    acts: [['ka:0', 'Hover'], ['ka:140', '140 kt'], ['ka:200', '200 kt'], ['ka:275', '275 kt'], ['view:side', 'Side'], ['view:front', 'Front']],
    x: 'The AW609 turns its rotors at <b>84%</b> in airplane mode. That keeps the tips below critical Mach number, makes the propeller more efficient and the cabin quieter.',
    q: { q: 'Why is the rotor speed reduced in airplane mode?', a: ['To keep the tip Mach number low and the propeller efficient', 'To make more lift', 'To save the battery', 'To start an autorotation'], c: 0, why: 'The forward speed is added to the rotation, so less rotation is enough.' } },
  { t: 'Turning without a rudder', s: 'Control moves to the wing', labels: ['Rotor thrust', 'Wing lift', 'Elevator'], set: { kt: 200, nac: null, ctl: 'roll', kraft: true, view: 'behind' },
    b: `<p>Same stick, other surfaces. In airplane mode the controls work like this:</p><ul><li><b>Roll</b>: flaperons, one up, one down.</li><li><b>Pitch</b>: elevator on top of the fin.</li><li><b>Yaw</b>: the AW609 has <b>no rudder</b>. One rotor pulls harder than the other.</li></ul>`,
    acts: [['ctl:roll', 'Roll right'], ['ctl:pitch', 'Nose down'], ['ctl:yaw', 'Yaw right'], ['view:behind', 'Behind'], ['view:side', 'Side'], ['view:front', 'Front']],
    x: 'Between the modes a <b>flight control computer</b> mixes rotor and wing controls and fades one into the other. The pilot notices no change at the stick.',
    q: { q: 'How does the AW609 yaw in airplane mode?', a: ['With different thrust on the left and right rotor', 'With a large rudder', 'With a tail rotor', 'By tilting one nacelle up'], c: 0, why: 'This is called differential collective. The same input that rolls the aircraft in the hover now makes it yaw.' } },
  { t: 'One blade, two jobs', s: 'The twist is a compromise', labels: ['Blade root', 'Blade tip'], set: { kt: 0, nac: 90, dreiB: true, view: 'rotor', play: false, psi: 1.95 },
    b: `<p>The blade is strongly <b>twisted</b>: 40° between root and tip. A propeller at 260 kt would like even more, a rotor in the hover less.</p>${CV('twist', 'Blade angle along the radius: hover, cruise and the real blade')}<ul><li>From hover to cruise the whole blade turns by about 35°.</li></ul>`,
    acts: [['ka:0', 'Hover'], ['ka:240', '240 kt'], ['view:rotor', 'Close up'], ['view:front', 'Front']],
    x: 'Proprotor blades are <b>more twisted</b> than helicopter blades and <b>less loaded</b> as propeller blades. They are not perfect in either mode.',
    q: { q: 'Compared with a helicopter main rotor, a proprotor blade has:', a: ['Much more twist', 'No twist', 'Twist in the opposite direction', 'The same twist'], c: 0, why: 'In airplane mode the root moves slowly and the tip fast while all sections fly forward equally, as on a propeller.' } },
  { t: 'Back to the hover', s: 'Reconversion', labels: ['Rotor thrust', 'Wing lift'], set: { kind: 'land', kraft: true, view: 'side', from: 8 },
    b: `<p>Everything in reverse: slow down first, then raise the nacelles. The rotors take the weight back. Wing ${VAL('share')}, power ${VAL('pw')}.</p>${CV('corr', 'Conversion corridor with the flight path')}<ul><li>Raised nacelles also act as a strong brake.</li></ul>`,
    acts: [['re:0', 'Start again'], ['re:g', 'Nacelles come up'], ['re:h', 'Rotors take over'], ['view:side', 'Side'], ['view:front', 'Front']],
    x: 'On the way back the <b>power rises</b> as the wing loses lift. Plan the hover power before you slow down: a tiltrotor with its high disc loading needs a lot of it.',
    q: { q: 'What happens to the power during reconversion from cruise to hover?', a: ['It falls at first and rises strongly near the hover', 'It falls steadily to zero', 'It stays constant', 'It is highest in the middle of the corridor'], c: 0, why: 'In the hover the rotors carry all the weight again with a small mass of air.' } },
  { t: 'Why it cannot land like an airplane', s: 'The rotors are too big', labels: ['Blades hit the ground'], set: { kt: 0, nac: 0, gnd: true, view: 'front', play: false },
    b: `<p>Nacelles at ${VAL('nac')} on the ground: the rotors reach <b>below the wheels</b>. A normal landing in airplane mode is impossible.</p><ul><li>With about 75° there is enough room. So the aircraft can <b>roll</b> for take-off and landing.</li></ul>`,
    acts: [['kn:0,90', '90°'], ['kn:0,75', '75°'], ['kn:0,45', '45°'], ['kn:0,0', '0°'], ['view:front', 'Front'], ['view:side', 'Side']],
    x: 'A <b>rolling take-off</b> or roll-on landing with nacelles at about 75° uses wing lift as well. It allows more mass, or less power, than a vertical take-off.',
    q: { q: 'Why would a tiltrotor make a rolling take-off?', a: ['Wing lift helps, so more mass can be carried', 'It cannot hover at all', 'To cool the brakes', 'The rotors turn faster on the ground'], c: 0, why: 'Even a little airspeed gives wing lift and lowers the power for the rotors.' } },
  { g: 'Tiltrotor: when something fails' },
  { t: 'One engine out', s: 'The shaft in the wing', labels: ['Interconnect shaft', 'Engine off', 'Engine running'], set: { kt: 0, nac: 90, glas: true, out: 1, view: 'front' },
    b: `<p>The right engine has failed, but <b>both rotors keep turning</b>. A shaft through the wing connects the two gearboxes. The left engine now drives both sides.</p><ul><li>Power needed: ${VAL('kw')}. One engine gives ${VAL('kw1')} for 30 seconds.</li></ul>`,
    acts: [['out:0', 'Both engines'], ['out:1', 'Right engine off'], ['ka:0', 'Hover'], ['ka:100', '100 kt'], ['ka:200', '200 kt'], ['glas:0', 'Closed'], ['glas:1', 'See through']],
    x: 'Without the <b>interconnect shaft</b> an engine failure in the hover would roll the aircraft over at once. With both engines running the shaft carries almost no load.',
    q: { q: 'What is the job of the interconnect shaft of a tiltrotor?', a: ['It lets one engine drive both rotors', 'It tilts the nacelles', 'It moves the flaperons', 'It slows the rotors after landing'], c: 0, why: 'Both rotors must always turn at the same speed and give the same thrust.' } },
  { t: 'Both engines out', s: 'Glide or autorotation', labels: [], set: { fall: 'glide', view: 'side' },
    b: `<p>A tiltrotor can <b>choose</b>. In airplane mode it <b>glides</b> on its wing: ${VAL('ld')}. With the nacelles fully up it <b>autorotates</b>, but the small rotors make it sink fast: ${VAL('sink')} now.</p>${CV('sink', 'Rate of descent in the glide and in autorotation')}`,
    acts: [['fall:glide', 'Glide'], ['fall:auto', 'Autorotation'], ['view:side', 'Side'], ['view:front', 'Front']],
    x: 'High disc loading and light rotors: <b>poor autorotation</b>. The XV-15 sank at about 3,100 ft/min at 80 kt. The glide gives more time and range, but the touchdown needs the nacelles up.',
    q: { q: 'Why does a tiltrotor autorotate worse than a helicopter of the same mass?', a: ['Small, light rotors: high disc loading and little stored energy', 'The rotors turn the wrong way', 'It has no freewheel', 'The wing gives too much lift'], c: 0, why: 'High disc loading means a high rate of descent, and low rotor inertia leaves little energy for the flare.' } },
  { t: 'Vortex ring on one side', s: 'Sinking turns into rolling', labels: ['Vortex ring', 'Normal thrust'], set: { fall: 'vrs', air: true, view: 'front' },
    b: `<p>Steep descent, almost no forward speed: the right rotor falls into its <b>own downwash</b> first and loses thrust. The left one still pulls. The aircraft does not only sink, it <b>rolls</b> to the right.</p><ul><li>Bank ${VAL('bank')}.</li><li>Raising the collective makes it worse.</li></ul>`,
    acts: [['fall:vrs', 'Start again'], ['view:front', 'Front'], ['view:behind', 'Behind']],
    x: 'Way out: <b>tilt the nacelles forward</b>. That brings airspeed quickly. Prevention: keep the rate of descent low at low speed. A V-22 was lost this way in Marana in <b>2000</b>.',
    q: { q: 'What makes vortex ring state special on a tiltrotor?', a: ['One rotor can lose thrust alone, and the aircraft rolls', 'It can only happen in airplane mode', 'It makes the aircraft climb', 'It stops the engines'], c: 0, why: 'The rotors stand side by side. Unequal thrust gives a large rolling moment.' } },
  { g: 'Compound helicopter' },
  { t: 'Meet the RACER', s: 'Rotor, wing and propellers', labels: ['Main rotor', 'Joined wing', 'Pusher propeller', 'No tail rotor'], set: { id: 'comp', kt: 60, teile: true, view: 'front' },
    b: `<p>The Airbus <b>RACER</b> is a flying demonstrator, first flight in April 2024. The rotor stays on top. Two <b>pusher propellers</b> sit where the upper and the lower wing meet.</p><ul><li>One gearbox drives rotor and propellers. Nothing tilts.</li></ul>`,
    acts: [['view:front', 'Front'], ['view:behind', 'Behind'], ['view:side', 'Side'], ['view:top', 'Top'], ['view:rotor', 'Close up']],
    x: 'Separate jobs: the <b>rotor</b> lifts, the <b>wing</b> helps in fast flight, the <b>propellers</b> push. The forerunner X3 flew at 255 kt in 2013.',
    q: { q: 'Which statement describes a compound helicopter?', a: ['A helicopter with a wing or extra thrust, the rotor stays on top', 'An airplane with folding rotors', 'A helicopter with two tail rotors', 'A tiltrotor with one nacelle'], c: 0, why: 'The rotor is always needed for lift, in contrast to a tiltrotor in airplane mode.' } },
  { t: 'Torque without a tail rotor', s: 'One forward, one in reverse', labels: ['Left propeller', 'Right propeller', 'Torque on the fuselage', 'Rotor turns clockwise'], set: { id: 'comp', kt: 0, dreh: true, kraft: true, view: 'top' },
    b: `<p>The rotor turns clockwise, so the fuselage wants to turn the other way. In the hover the <b>left propeller pushes forward</b> and the <b>right one pushes back</b> with reversed pitch. Together they stop the turn.</p><ul><li>For a yaw the pilot changes this difference with the pedals.</li></ul>`,
    acts: [['ctl:', 'Steady'], ['ctl:yaw', 'Yaw right'], ['kt:0', 'Hover'], ['kt:100', '100 kt'], ['kt:200', '200 kt'], ['view:top', 'Top'], ['view:behind', 'Behind']],
    x: 'The propellers do <b>two jobs</b>: anti-torque in the hover, forward thrust in cruise. In fast flight the fins take over most of the anti-torque.',
    q: { q: 'How does the RACER balance rotor torque in the hover?', a: ['With different thrust on the two propellers', 'With a tail rotor', 'With a second main rotor', 'It does not need to'], c: 0, why: 'A forward force on the left and a backward force on the right make a yawing moment.' } },
  { t: 'Rest for the rotor', s: 'Wing lifts, rotor slows down', labels: ['Rotor thrust', 'Wing lift', 'Left propeller'], set: { id: 'comp', kt: 200, kraft: true, view: 'front' },
    b: `<p>At ${VAL('kt')} the wing carries ${VAL('share')} of the weight. The rotor has less to do, so it can turn <b>slower</b>: ${VAL('rpm')}. That lowers the advancing tip to ${VAL('mach')}.</p>${CV('mach', 'Mach number at the advancing blade tip against airspeed')}`,
    acts: [['kt:0', 'Hover'], ['kt:120', '120 kt'], ['kt:200', '200 kt'], ['kt:240', '240 kt'], ['slow:1', 'Rotor slowed'], ['slow:0', 'Full RPM']],
    x: 'Order of the idea: wing <b>unloads</b> the rotor, the retreating blade needs less angle, the rotor may <b>slow down</b> by up to 15%, the advancing tip stays away from the speed of sound.',
    q: { q: 'Why can the rotor of a compound helicopter turn slower in fast flight?', a: ['The wing carries part of the weight, so the blades are less loaded', 'The propellers turn the rotor', 'The air is thinner at high speed', 'The rotor is switched off'], c: 0, why: 'Without the wing a slower rotor would stall on the retreating side.' } },
  { t: 'Fast with a level nose', s: 'Who makes the thrust?', labels: ['Drag', 'Rotor thrust'], set: { id: 'comp', kt: 160, kraft: true, view: 'side' },
    b: `<p>The propellers balance the drag, so the rotor does not have to pull forward. The fuselage stays <b>level</b> and has less drag. Nose attitude now: ${VAL('pit')}.</p><ul><li>Try it without propellers: the whole rotor has to lean forward and takes the nose with it.</li></ul>`,
    acts: [['push:1', 'With propellers'], ['push:0', 'Without propellers'], ['kt:80', '80 kt'], ['kt:160', '160 kt'], ['muster:heli', 'H145 at 140 kt']],
    x: 'Propeller thrust separates <b>speed</b> from <b>attitude</b>. The pilot can accelerate and slow down almost without pitching. Reversed propellers also work as a brake.',
    q: { q: 'What does propeller thrust change on a compound helicopter in cruise?', a: ['The rotor no longer has to be tilted forward to beat the drag', 'The rotor must be tilted further forward', 'The wing is not needed', 'The rotor torque becomes zero'], c: 0, why: 'The nose stays level, the drag of the fuselage is lower and the rotor only has to lift.' } },
  { g: 'Compare' },
  { t: 'Power against speed', s: 'Three curves', labels: ['H145', 'RACER', 'AW609'], set: { id: 'trio', kt: 120, view: 'front' },
    b: `<p>All start high in the hover, the tiltrotor highest. At about 80 kt they are close together. Then the helicopter climbs steeply, the compound later, the tiltrotor last.</p>${CV('pow', 'Power per tonne against airspeed for three aircraft')}<ul><li>Tap the diagram to set the speed.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:60', '60 kt'], ['kt:120', '120 kt'], ['kt:180', '180 kt'], ['kt:240', '240 kt']],
    x: 'The better the aircraft <b>cruises</b>, the more it pays in the <b>hover</b>. The curves are calculated with teaching values and show the trend, not certified data.',
    q: { q: 'Which order is correct for the power per tonne in the hover, lowest first?', a: ['Helicopter, compound helicopter, tiltrotor', 'Tiltrotor, compound helicopter, helicopter', 'Compound helicopter, tiltrotor, helicopter', 'All three are equal'], c: 0, why: 'The order follows the disc loading, and the compound also has to carry and drive its wing and propellers.' } },
  { t: 'Which one for which job?', s: 'Mission decides', labels: ['H145', 'RACER', 'AW609'], set: { id: 'trio', kt: 0, view: 'front' },
    b: `<table class="res"><tr><td>Long hover, hoist, load on the hook</td><td><b>Helicopter</b>: low disc loading</td></tr><tr><td>Rescue at 100 to 200 NM, short hover</td><td><b>Compound</b>: about 1.5 times as fast</td></tr><tr><td>Long legs, high altitude, pressurised cabin</td><td><b>Tiltrotor</b>: up to 25,000 ft</td></tr></table><ul><li>More speed also means more mass, more gearboxes and more maintenance.</li></ul>`,
    acts: [['view:front', 'Front'], ['view:side', 'Side'], ['scheibe:1', 'Discs'], ['scheibe:0', 'No discs'], ['kt:0', 'Hover'], ['kt:240', '240 kt']],
    x: 'EASA and FAA treat tiltrotors as their own kind of aircraft: <b>powered-lift</b>. The licence is not a helicopter licence. A compound helicopter stays a helicopter.',
    q: { q: 'A mission needs 30 minutes of hovering with a hoist, 20 NM from the base. What fits best?', a: ['A conventional helicopter', 'A tiltrotor', 'A compound helicopter at 220 kt', 'An airplane'], c: 0, why: 'Hover efficiency counts here, and the short distance gives speed no advantage.' } },
  { t: 'From the hover into fast cruise', s: 'Summary', labels: ['Rotor thrust', 'Wing lift'], set: { kt: 0, nac: null, kraft: true, view: 'front', sweep: true },
    b: `<p>One slow run with the AW609 from 0 to 275 kt. Speed ${VAL('kt')}, nacelles ${VAL('nac')}, wing ${VAL('share')}.</p><ul><li><b>Hover</b>: rotors carry everything, flaperons down.</li><li><b>Corridor</b>: speed first, then angle.</li><li><b>Airplane mode</b>: wing lifts, rotors pull at 84% RPM.</li><li><b>Compound</b>: rotor keeps lifting, wing helps, propellers push.</li></ul>`,
    acts: [['sweep:1', 'Run again'], ['muster:tilt', 'AW609'], ['muster:comp', 'RACER'], ['muster:heli', 'H145']],
    x: 'Both designs answer the same problem: <b>edgewise flow</b> through the rotor. The tiltrotor removes it, the compound helicopter makes it bearable.',
    q: { q: 'Which pair is correct?', a: ['Tiltrotor: rotor becomes a propeller. Compound: rotor stays a rotor', 'Tiltrotor: rotor stays a rotor. Compound: rotor becomes a propeller', 'Both stop their rotors in cruise', 'Both need a tail rotor'], c: 0, why: 'In the tiltrotor the axis turns by 90°. In the compound helicopter wing and propellers support the rotor.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
// Antworten der Lektionsfragen stehen oben richtig zuerst und werden hier fest gemischt
lessonItems.forEach((l, i) => { const q = l.q, k = [2, 0, 3, 1][i % 4], a = q.a.slice(), r = a.shift(); a.splice(k, 0, r); q.a = a; q.c = k; });
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'tiltrotor', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }
const proz = x => Math.round(x * 100) + '%', KORR = { '-1': 'too slow for this angle', 0: 'inside the corridor', 1: 'too fast for this angle' };
function lesVal(k) {
  const c = CN; if (!c) return ''; const t = () => tipsJ();
  switch (k) {
    case 'kt': return Math.round(c.kt) + ' kt'; case 'kts': return S.kt + ' kt'; case 'nac': return Math.round(c.nac === undefined ? 90 : c.nac) + '°'; case 'share': return proz(c.share || 0); case 'rpm': return proz(nJ()); case 'adv': return Math.round(t().adv) + ' m/s'; case 'ret': return Math.round(t().ret) + ' m/s'; case 'mach': return 'Mach ' + t().M.toFixed(2);
    case 'korr': return KORR[korr(c.kt, c.nac)]; case 'dl': return `about ${S.klappe === false ? 17 : 11}% of the weight, or ${fmt(rund(HD.tilt.m * (S.klappe === false ? 0.17 : 0.11), 10))} kg`; case 'pw': return proz((c.P || 0) / c.H.P); case 'kw': return fmt(rund((c.P || 0) / 1000, 10)) + ' kW'; case 'kw1': return fmt(rund(HD.tilt.P1 / 1000, 10)) + ' kW'; case 'vs': return c.w < -0.2 ? fmt(rund(-c.w * FPM, 50)) + ' ft/min' : 'none';
    case 'ld': return c.ld ? f1(glide(150).ld) + ' km forward per km of height' : ''; case 'sink': return c.sink ? fmt(rund(c.sink * FPM, 50)) + ' ft/min' : ''; case 'bank': return VR ? Math.round(VR.rol / DEG) + '° right' : ''; case 'pit': { const a = Math.round((c.th || 0) / DEG); return a === 0 ? 'level' : Math.abs(a) + '° ' + (a > 0 ? 'nose up' : 'nose down'); }
  } return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { if (e.offsetParent === null) return; const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) { if (k < 0) { S.les = false; return; } quizOff(); setzen(lessonItems[k].set); S.les = true; go(S.view, !lastAnchor); syncUi(); }
// Knöpfe: view, kt, ka (Fahrt mit passendem Winkel), kn (Fahrt, Winkel), kind (Flug), re (0 von vorn, g Gondeln, h Flügel zur Hälfte, l verriegelt, o aus dem Korridor), sweep, ctl, out, fall, muster und Schalter 1/0
const SCHALT = ['kraft', 'air', 'glas', 'scheibe', 'klappe', 'slow', 'push', 'dreh', 'spitze', 'trace'];
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  switch (k) {
    case 'view': go(v); break; case 'kt': S.kt = n; S.sweep = false; break; case 'ka': S.kt = n; S.nac = null; S.sweep = false; break; case 'kn': { const [a, b] = v.split(',').map(Number); S.kt = a; S.nac = b; S.sweep = false; break; }
    case 'kind': S.kind = v; S.from = v === 'late' ? 14 : 0; neuFlug(); go(S.view, true); break; case 're': { const M = FL.M; startAt(v === '0' ? S.from || 0 : Math.max(0, ({ g: M.go, h: M.half, l: M.lock, o: M.out }[v] || 0) - 2)); S.play = true; break; }
    case 'sweep': S.sweep = true; S.kt = 0; S.nac = null; S.play = true; break; case 'ctl': S.ctl = v; PHASE = 0; S.play = true; break; case 'out': S.out = n; break; case 'fall': S.fall = v; PHASE = 0; S.play = true; go(S.view, true); break;
    case 'muster': { const s = S.sweep; S.id = v; if (v === 'heli') S.kt = 140; else if (S.kt > HD[v].vne) S.kt = HD[v].vne; if (S.les && LES.current === lessonItems.length - 1) { S.kt = 0; S.sweep = true; } S.nac = null; go(S.view, true); break; }
    default: if (SCHALT.includes(k)) { S[k] = v === '1'; luftRes(); }
  }
  syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  switch (k) { case 'view': case 'kind': case 'fall': return S[k] === v && !(k === 'fall' && v === 'vrs'); case 'ctl': return (S.ctl || '') === v; case 'kt': case 'ka': return S.kt === n && !S.sweep && S.nac === null; case 'kn': { const [a, b] = v.split(',').map(Number); return S.kt === a && Math.abs(nacJ() - b) < 1.5 && !S.sweep; } case 'out': return S.out === n; case 'sweep': return !!S.sweep; case 'muster': return S.id === v; default: if (SCHALT.includes(k)) return !!S[k] === (v === '1'); } return false;
}
