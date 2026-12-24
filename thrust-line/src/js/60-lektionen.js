// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug, Gleichgewicht oder Vergleich und die Ansicht ein.
// Inhalt nach EASA-Lernzielen 081 (Längsstabilität, Steuerung, Einfluss des Schubs), FAA AC 120-109A (Stall), AAIB AAR 3/2009 (Bournemouth)
// und veröffentlichten Berichten zu Bagdad 2003.
const LESSONS = [
  { g: 'The lever arm' },
  { t: 'Force times arm', s: 'Why thrust can turn the nose',
    set: { lab: { ac: 'a321', T: 1 }, view: 'arm' }, labels: ['Thrust', 'Arm', 'CG'],
    b: `<p>An aircraft in flight turns around its <b>centre of gravity</b>. The yellow line is the <b>thrust line</b>. On this A321neo it passes about 1.5 m <b>below</b> the centre of gravity. The pink bar is the <b>lever arm</b>.</p>
<ul><li>Moment = thrust × arm. No arm, no moment.</li><li>Double the thrust and the moment doubles.</li><li>The arm is measured at a right angle from the centre of gravity to the line, not to the engine itself.</li></ul>`,
    acts: [['lab:ac=a321,T=0', 'Idle'], ['lab:ac=a321,T=0.5', 'Half thrust'], ['lab:ac=a321,T=1', 'Full thrust'], ['view:side', 'See the whole aircraft']],
    x: 'Pitching moment of the thrust = thrust × perpendicular distance between thrust line and centre of gravity. The distance forward or aft plays no role for a line parallel to the fuselage.',
    q: { q: 'What decides the size of the pitching moment caused by thrust?', a: ['Thrust and the vertical distance of the thrust line from the CG', 'Thrust and the distance of the engine from the nose', 'Only the number of engines', 'The weight of the engines'], c: 0, why: 'A force turns a body by force times arm. The arm is the shortest distance from the CG to the line of the force.' } },
  { t: 'Engines below: power up', s: 'The nose rises',
    set: { run: 'up,a321', view: 'side' }, labels: ['Thrust', 'Nose', 'Arm'],
    b: `<p>The A321neo flies level and in trim at 230 kt. After three seconds both levers go to full thrust. <b>Nobody touches the stick</b> and the flight computers do not help here.</p>
<ul><li>The thrust pushes below the centre of gravity, so the nose turns <b>up</b>.</li><li>The engines need a few seconds to spin up. The moment grows with them.</li><li>To stay level the pilot has to <b>push</b>.</li></ul>`,
    acts: [['run:up,a321', 'Full thrust again'], ['view:arm', 'Look at the lever arm'], ['run:fbw,a321', 'With normal law'], ['slow:0.5', 'Half speed']],
    x: 'Thrust line below the CG: more thrust gives a nose-up moment. This is the case for airliners with engines under the wing.',
    q: { q: 'An airliner with engines under the wing flies level and in trim. Thrust is increased. What happens first?', a: ['The nose rises', 'The nose drops', 'The aircraft rolls', 'Only the speed changes'], c: 0, why: 'The thrust line passes below the centre of gravity. More thrust means a nose-up moment.' } },
  { t: 'Engines below: power off', s: 'The nose drops',
    set: { run: 'down,a321', view: 'side' }, labels: ['Thrust', 'Nose', 'Arm'],
    b: `<p>Now the levers go to idle. The nose-up moment that was part of the balance is <b>missing</b>, so the nose drops.</p>
<ul><li>In trim the tail had balanced the thrust. The tail still does its part, but the thrust does not.</li><li>For slowing down that is helpful: the nose drops and speed is kept.</li><li>In the flare it is not: closing the levers high lets the nose fall. Hold the attitude.</li></ul>`,
    acts: [['run:down,a321', 'Idle again'], ['run:up,a321', 'Compare: full thrust'], ['lab:ac=a321,T=0', 'Steady state at idle'], ['view:behind', 'From behind']],
    x: 'Trim is always for one thrust setting. Any thrust change needs a new elevator position and then new trim.',
    q: { q: 'On final approach the thrust levers of a jet with engines below the wing are closed. Without a control input the nose', a: ['drops', 'rises', 'stays where it is', 'yaws to the left'], c: 0, why: 'The nose-up moment of the thrust disappears, while the tail load stays the same at first.' } },
  { t: 'Engine above the hull', s: 'Everything the other way round',
    set: { run: 'up,lake', view: 'side' }, labels: ['Thrust', 'Nose', 'Arm'],
    b: `<p>The Lake Buccaneer is an amphibian. Its propeller must stay clear of the water, so the engine sits on a pylon and pushes 1.2 m <b>above</b> the centre of gravity.</p>
<ul><li>More power: the nose goes <b>down</b>. The pilot pulls.</li><li>Less power: the nose comes <b>up</b>. The pilot pushes.</li><li>Pilots who change from a normal trainer must learn this reaction again.</li></ul>`,
    acts: [['run:up,lake', 'Full power'], ['run:down,lake', 'Power to idle'], ['view:arm', 'Look at the lever arm'], ['view:behind', 'From behind']],
    x: 'Thrust line above the CG: more thrust gives a nose-down moment. Typical for seaplanes and motor gliders with an engine on a pylon.',
    q: { q: 'A flying boat has its engine on a pylon above the fuselage. Power is reduced to idle. What does the nose do?', a: ['It rises', 'It drops', 'It stays level', 'It drops only on water'], c: 0, why: 'The nose-down moment of the high thrust line disappears.' } },
  { t: 'Engines at the tail', s: 'A short arm above the CG',
    set: { run: 'up,pc24', view: 'side' }, labels: ['Thrust', 'Arm'],
    b: `<p>The PC-24 carries its two jets on the rear fuselage. The thrust line passes a little <b>above</b> the centre of gravity, so the nose first wants to go <b>down</b>. The effect is small.</p>
<ul><li>The engines sit far behind the centre of gravity. For the pitching moment that does not matter, only the height of the line does.</li><li>Shortly after, the growing speed raises the nose again. That is stability, not thrust.</li></ul>`,
    acts: [['run:up,pc24', 'Full thrust'], ['run:down,pc24', 'Idle'], ['view:arm', 'Look at the lever arm'], ['lab:ac=pc24,T=1', 'Steady state']],
    x: 'Rear-mounted engines usually lie slightly above the CG: more thrust gives a small nose-down moment. The change is smaller than with engines under the wing.',
    q: { q: 'How do rear fuselage engines slightly above the CG react to more thrust?', a: ['A small nose-down moment', 'A large nose-up moment', 'A large nose-down moment because they sit far aft', 'A yawing moment'], c: 0, why: 'The height of the line above the CG counts. The distance behind the CG gives no arm for a horizontal force.' } },
  { t: 'Tilt the jet', s: 'A nozzle that hides the effect',
    set: { cmp: 'nozzle', view: 'side' },
    b: `<p>The engines of the PC-24 have a trick: at high thrust and low speed the nozzle turns the jet slightly <b>upwards</b>. The second aircraft has a straight nozzle for comparison.</p>
<ul><li>The tilted thrust line runs closer to the centre of gravity. The arm shrinks from 0.8 m to about 0.5 m.</li><li>With the tilted jet the nose dips <b>less</b>.</li><li>There are no moving parts. The airflow in the nozzle does it by itself.</li></ul>`,
    acts: [['cmp:nozzle', 'Both again'], ['lab:ac=pc24,T=1,conf=1', 'Tilted, close look'], ['lab:ac=pc24,T=1,conf=1,straight=1', 'Straight, close look'], ['view:arm', 'Lever arm']],
    x: 'Engine nacelles are often tilted so that the thrust line passes nearer to the CG. The aim is less trim change with power.',
    q: { q: 'Why do designers tilt an engine or its jet by a few degrees?', a: ['To bring the thrust line closer to the CG and reduce the pitch change', 'To increase the maximum thrust', 'To cool the fuselage', 'To reduce the take-off weight'], c: 0, why: 'A smaller arm gives a smaller moment for the same thrust.' } },
  { t: 'Four aircraft, one lever', s: 'Compare the reactions',
    set: { cmp: 'power', view: 'side' },
    b: `<p>All four fly level and in trim. At the same moment all get full power and nobody touches the controls. They are drawn equally long.</p>
<ul><li><b>A321neo</b>: line below, nose up.</li><li><b>PC-24</b>: line slightly above, hardly any change.</li><li><b>Cessna 172</b>: line almost through the centre of gravity, and still the nose rises. The next lesson shows why.</li><li><b>Lake</b>: line high above, nose down.</li></ul>`,
    acts: [['cmp:power', 'Full power'], ['cmp:idle', 'All to idle'], ['view:quart', 'From an angle'], ['slow:0.5', 'Half speed']],
    x: 'Remember the pair: line below the CG, power means nose up. Line above the CG, power means nose down.',
    q: { q: 'Which aircraft pitches nose down when full power is set?', a: ['One with the thrust line above the CG', 'One with the thrust line below the CG', 'One with the thrust line through the CG', 'Every aircraft with a propeller'], c: 0, why: 'A forward force above the CG turns the nose down.' } },
  { g: 'The tail joins in' },
  { t: 'Slipstream on the tail', s: 'Pitch without a thrust arm',
    set: { run: 'up,c172', view: 'side' }, labels: ['Slipstream', 'Nose', 'Thrust'],
    b: `<p>On the Cessna 172 the thrust line runs almost through the centre of gravity. Yet the nose rises clearly with full power. Follow the blue <b>slipstream</b> back to the tail.</p>
<ul><li>It makes the air at the tail <b>faster</b>. A tail that pushes down then pushes down harder.</li><li>It also bends the air further <b>down</b>, so the tail meets it at a smaller angle.</li><li>Both add a nose-up moment. It appears at once, before the speed changes.</li></ul>`,
    acts: [['run:up,c172', 'Full power'], ['view:tail', 'Look at the tail'], ['run:down,c172', 'Power to idle'], ['lab:ac=c172,T=1', 'Steady state']],
    x: 'Propeller aircraft: slipstream and downwash over the tail can matter more than the lever arm of the thrust. In most trainers power up means nose up.',
    q: { q: 'The thrust line of a single-engine trainer passes almost through the CG. Why does the nose rise with full power?', a: ['Slipstream and downwash change the load on the tail', 'The engine gets lighter', 'The wing stalls', 'The fuel moves aft'], c: 0, why: 'Faster air and more downwash at the tailplane increase the download, which lifts the nose.' } },
  { t: 'When the wash fades', s: 'Closing the throttle in a trainer',
    set: { run: 'down,c172', view: 'tail' }, labels: ['Slipstream', 'Elevator'],
    b: `<p>Power to idle: the slipstream over the tail disappears within a second. The download on the tail gets smaller and the nose <b>drops</b>.</p>
<ul><li>The elevator also becomes <b>less effective</b>, because less air flows over it.</li><li>That is why an engine failure in the climb needs a quick push, and the flare without power needs more pull.</li><li>A T-tail stays outside the wash and reacts less.</li></ul>`,
    acts: [['run:down,c172', 'Idle again'], ['run:climbcut,c172', 'Engine fails in the climb'], ['view:side', 'From the side'], ['run:up,c172', 'Compare: full power']],
    x: 'With less slipstream both the tail download and the elevator effectiveness decrease. A T-tail is hardly affected by the propeller wash.',
    q: { q: 'Which change comes with closing the throttle in a low-tail, single-engine aircraft?', a: ['Less download on the tail and a less effective elevator', 'More download on the tail', 'A more effective elevator', 'No change at the tail'], c: 0, why: 'The slipstream had raised the dynamic pressure at the tail.' } },
  { t: 'The nacelles lift too', s: 'Big engines ahead of the wing',
    set: { lab: { ac: 'a321', T: 1, conf: 1, kt: 130 }, view: 'arm' }, labels: ['Thrust', 'Arm'],
    b: `<p>At a high angle of attack the air enters the inlets at an angle. The engine turns this flow into its own direction and gets an <b>upward force</b> in return. Large nacelles ahead of the centre of gravity then add a <b>nose-up</b> moment.</p>
<ul><li>The effect grows with <b>thrust</b> and <b>angle of attack</b>.</li><li>It reduces static stability close to the stall.</li><li>On the 737 MAX the larger engines sit higher and further forward. MCAS was added so that the stick force near the stall meets the rules.</li></ul>`,
    acts: [['lab:ac=a321,T=1,conf=1,kt=130', '130 kt, large angle'], ['lab:ac=a321,T=1,conf=1,kt=180', '180 kt, small angle'], ['view:side', 'Whole aircraft'], ['tab:lab', 'Try the sliders']],
    x: 'Nacelles and propellers ahead of the CG are destabilising. The normal force at the inlet acts nose up at a positive angle of attack.',
    q: { q: 'How do large nacelles ahead of the CG act at a high angle of attack?', a: ['They add a nose-up moment and reduce stability', 'They add a nose-down moment and increase stability', 'They have no aerodynamic effect', 'They only add drag'], c: 0, why: 'The force at the inlet points up and lies ahead of the CG. It grows with the angle of attack.' } },
  { g: 'Speed and trim' },
  { t: 'Slow is the hard case', s: 'Same thrust, less elevator power',
    set: { cmp: 'speed', view: 'side' },
    b: `<p>Three times the same A321neo and the same full thrust, at 170, 230 and 290 kt. The slowest one pitches up the most.</p>
<ul><li>The thrust moment hardly depends on speed.</li><li>The force of elevator and tail grows with the <b>square</b> of the speed. At half the speed only a <b>quarter</b> is left.</li><li>So the critical moment is full thrust at <b>low</b> speed: go-around and stall recovery.</li></ul>`,
    acts: [['cmp:speed', 'All three again'], ['lab:ac=a321,T=1,conf=1,kt=130', 'Elevator needed at 130 kt'], ['lab:ac=a321,T=1,conf=0,kt=290', 'Elevator needed at 290 kt'], ['tab:lab', 'Move the speed slider']],
    x: 'Elevator effectiveness follows the dynamic pressure ½ρV². The pitching moment of the thrust does not. The nose-up tendency is strongest at low speed and high thrust.',
    q: { q: 'At which moment is the pitch-up of underslung engines hardest to control?', a: ['Low speed and high thrust', 'High speed and high thrust', 'High speed and idle', 'Low speed and idle'], c: 0, why: 'The thrust moment is large while the elevator has little dynamic pressure to work with.' } },
  { t: 'Trim that eats the elevator', s: 'Nose-up trim and full thrust',
    set: { lab: { ac: 'a321', T: 1, conf: 1, kt: 135, tr: 9 }, view: 'side' }, labels: ['Nose', 'Elevator', 'Thrust'],
    b: `<p>The stabiliser is set far <b>nose up</b>, as it is after a long and slow deceleration with the autopilot. The elevator needs most of its travel just to hold that. Then full thrust comes on top.</p>
<ul><li>Look at “Elevator used”. At the <b>stop</b> nothing is left to push the nose down.</li><li>Three ways out: <b>less thrust</b>, <b>nose-down trim</b>, or more speed.</li><li>In the chart the green curve must stay above the red line.</li></ul>`,
    acts: [['lab:ac=a321,T=1,conf=1,kt=135,tr=9', 'Full thrust'], ['lab:ac=a321,T=0.5,conf=1,kt=135,tr=9', 'Half thrust'], ['lab:ac=a321,T=1,conf=1,kt=135,tr=0', 'Full thrust, in trim'], ['tab:lab', 'Try it yourself']],
    x: 'The stabiliser is much larger than the elevator. A stabiliser far out of trim plus high thrust can exceed the elevator authority at low speed.',
    q: { q: 'Full forward stick does not stop the nose from rising at high thrust and low speed. What helps?', a: ['Reduce thrust and trim nose down', 'Add the remaining thrust', 'Extend the landing gear', 'Trim nose up'], c: 0, why: 'Both reduce the nose-up moment. More thrust makes it worse.' } },
  { t: 'Where it settles', s: 'Thrust moves the trim speed',
    set: { run: 'long,lake', view: 'path' }, labels: ['Start'],
    b: `<p>More power and nobody touches the trim. After a few long swings the aircraft settles. A high thrust line pulls the nose down, so the Lake ends up <b>faster</b> than before.</p>
<ul><li>With engines below the wing it is the opposite: the A321neo climbs and settles <b>slower</b>.</li><li>With the line through the centre of gravity the trim speed would stay about the same and the aircraft would only climb.</li><li>The long swings are the <b>phugoid</b>.</li></ul>`,
    acts: [['run:long,lake', 'Lake, more power'], ['run:long,a321', 'A321neo, more thrust'], ['run:long,c172', 'Cessna 172, more power'], ['slow:4', 'Four times faster']],
    x: 'With the trim unchanged, more thrust mainly makes an aircraft climb. A low thrust line also reduces the trim speed, a high one increases it.',
    q: { q: 'Thrust line below the CG, trim not touched. More thrust leads in the long run to', a: ['a climb at a lower speed', 'level flight at a higher speed', 'a descent at a higher speed', 'a climb at a higher speed'], c: 0, why: 'The nose-up moment demands a larger angle of attack, which belongs to a lower speed. The extra thrust goes into the climb.' } },
  { t: 'Stable or not', s: 'What speed does to the thrust moment',
    set: { lab: { ac: 'lake', T: 1, kt: 70 }, view: 'arm' }, labels: ['Thrust', 'Arm'],
    b: `<p>The thrust of a propeller falls when the speed rises. That changes the balance with speed, even if the lever stays where it is.</p>
<ul><li><b>High line</b>: faster means less nose-down moment, so the nose comes up and slows the aircraft. That <b>supports</b> speed stability.</li><li><b>Low line</b>: faster means less nose-up moment, so the nose drops and the aircraft gets even faster. That <b>weakens</b> it.</li><li>The effect of the tail is usually much larger.</li></ul>`,
    acts: [['lab:ac=lake,T=1,kt=65', 'Lake at 65 kt'], ['lab:ac=lake,T=1,kt=110', 'Lake at 110 kt'], ['lab:ac=c172,T=1,kt=65', 'Cessna at 65 kt'], ['tab:lab', 'Move the speed slider']],
    x: 'Thrust line above the CG: stabilising with speed. Thrust line below the CG: destabilising. Power on is therefore often the less stable case.',
    q: { q: 'What is the effect of a thrust line below the CG on static longitudinal stability with a propeller?', a: ['It is reduced', 'It is increased', 'It is unchanged', 'Only lateral stability changes'], c: 0, why: 'When speed rises, thrust and its nose-up moment decrease. The nose drops and the speed grows further.' } },
  { t: 'Fly-by-wire hides it', s: 'The moment is still there',
    set: { run: 'fbw,a321', view: 'side' }, labels: ['Thrust', 'Elevator', 'Nose'],
    b: `<p>The same full thrust, now in <b>normal law</b>. The stick is not touched, but the nose stays. The computers hold the flight path and move elevator and stabiliser for the pilot.</p>
<ul><li>Watch the green arrow at the tail: it grows with the thrust.</li><li>The thrust moment is as large as before. Only the work moved to the computer.</li><li>In <b>direct law</b> the pilot has to do it again, and trim by hand. Then the surprise is big.</li></ul>`,
    acts: [['run:fbw,a321', 'Normal law'], ['run:up,a321', 'No help'], ['view:tail', 'Look at the tail'], ['hand:ga', 'Fly it in direct law']],
    x: 'Airbus normal law: with the stick neutral the load factor is held and pitch changes due to thrust are compensated. In direct law there is no compensation and no autotrim.',
    q: { q: 'Full thrust in an A320 family aircraft, normal law, stick neutral. What does the pilot notice?', a: ['Almost no pitch change, the computers compensate', 'A strong pitch-up', 'A strong pitch-down', 'A loss of autotrim'], c: 0, why: 'The law keeps the flight path. Elevator and stabiliser balance the thrust moment automatically.' } },
  { g: 'In operation' },
  { t: 'Go-around: be ready to push', s: 'Full thrust, low and slow',
    set: { scn: 'ga,ok', view: 'side' }, labels: ['Thrust', 'Elevator', 'Nose'],
    b: `<p>Go-around at 140 kt in direct law. The pilot lets the nose rise to <b>15°</b> and then <b>stops it there</b> with forward stick. After that the pilot trims nose down.</p>
<ul><li>First the thrust comes up, then the pitch. The moment follows the engines by some seconds.</li><li>Fly an <b>attitude</b>, not a feeling. In cloud the acceleration also feels like pitching up.</li><li>Compare what happens if nobody reacts.</li></ul>`,
    acts: [['scn:ga,ok', 'By the book'], ['scn:ga,none', 'Hands off'], ['cmp:ga', 'Compare three flights'], ['hand:ga', 'Fly it yourself']],
    x: 'Go-around with engines below the wing: expect a nose-up moment, set the target pitch, hold it with forward control force, then retrim.',
    q: { q: 'What must the pilot of a jet with underslung engines expect when setting go-around thrust?', a: ['A nose-up moment that needs forward stick', 'A nose-down moment that needs back stick', 'No pitch change below 1,000 ft', 'A roll to the left'], c: 0, why: 'At low speed the thrust moment is strong compared with the elevator.' } },
  { t: 'Full thrust with nose-up trim', s: 'Bournemouth, 2007',
    set: { scn: 'trim,full', view: 'side' }, labels: ['Nose', 'Elevator', 'Thrust'],
    b: `<p>A Boeing 737-300 slowed down on approach with the thrust at idle. Nobody noticed that the autothrottle had disconnected, while the autopilot trimmed <b>nose up</b>. The crew set full thrust.</p>
<ul><li>With the column fully forward the nose rose to <b>44°</b>, the speed fell to 82 kt.</li><li>The aircraft stalled and recovered. Nobody was hurt.</li><li>Here an A321neo in direct law shows the same trap. Then see the way out: <b>less thrust, trim nose down</b>.</li></ul>`,
    acts: [['scn:trim,full', 'Full thrust stays on'], ['scn:trim,ok', 'Less thrust and trim'], ['cmp:trim', 'Compare both'], ['hand:trim', 'Fly it yourself']],
    x: 'If full nose-down elevator is not enough: reduce thrust and use nose-down trim. Watch the trim whenever the speed has decayed with the autopilot on.',
    q: { q: 'What had used up the elevator authority in the Bournemouth event?', a: ['Nose-up trim together with high thrust', 'Ice on the tail', 'A failed hydraulic system', 'An aft shift of cargo'], c: 0, why: 'The stabiliser had been trimmed nose up during the unnoticed deceleration. Then the thrust moment came on top.' } },
  { t: 'Stall: angle first', s: 'Then thrust, and smoothly',
    set: { cmp: 'stall', view: 'side' },
    b: `<p>Both aircraft are at the stall. One pilot lowers the nose first and then adds thrust. The other sets full thrust first.</p>
<ul><li>“Thrust first” keeps the height, but stays at the <b>stall</b> about twice as long. The nose even rises.</li><li>“Angle first” pays with height and gets its lift back quickly.</li><li>That is why the procedure says: <b>nose down</b>, then thrust <b>as needed</b>. Full thrust is not always right.</li></ul>`,
    acts: [['cmp:stall', 'Both again'], ['scn:stall,ok', 'Angle first'], ['scn:stall,thrust', 'Thrust first'], ['hand:stall', 'Fly it yourself']],
    x: 'Stall recovery: autopilot and autothrust off, nose down until the warning stops, wings level, thrust as needed, speed brakes in, return to the path. With underslung engines thrust may even have to be reduced first.',
    q: { q: 'Why does the stall recovery put “nose down” before “thrust”?', a: ['High thrust can pitch the nose up and delay the recovery', 'Thrust has no effect at the stall', 'The engines would flame out', 'Nose down saves fuel'], c: 0, why: 'The stall ends when the angle of attack gets smaller. A nose-up moment from the engines works against that.' } },
  { t: 'High line, close to the water', s: 'Power pushes the nose down',
    set: { scn: 'galake,ok', view: 'side' }, labels: ['Thrust', 'Nose', 'Elevator'],
    b: `<p>Go-around in the Lake. Full power turns the nose <b>down</b> while the aircraft is low. The pilot has to <b>pull</b> at the same moment.</p>
<ul><li>Without a reaction the aircraft first dives. Compare the height lost.</li><li>After a bounce this is dangerous: low, slow and nose high, a burst of power drops the nose towards the surface.</li><li>Closing the throttle in the flare has the opposite effect: the nose comes up.</li></ul>`,
    acts: [['scn:galake,ok', 'By the book'], ['scn:galake,none', 'Hands off'], ['cmp:galake', 'Compare three flights'], ['hand:galake', 'Fly it yourself']],
    x: 'High thrust line: go-around needs back pressure, power reduction needs forward pressure. Know your aircraft before you react from habit.',
    q: { q: 'Go-around in an amphibian with a pylon engine. Which control input goes with the power?', a: ['Pull to stop the nose from dropping', 'Push to stop the nose from rising', 'Rudder only', 'None, it is self-trimming'], c: 0, why: 'Thrust above the CG gives a nose-down moment.' } },
  { t: 'Engine lost in the climb', s: 'Low line helps, high line does not',
    set: { cmp: 'cut', view: 'side' },
    b: `<p>Both climb with full thrust. Then the thrust is gone and nobody reacts.</p>
<ul><li><b>A321neo</b>, line below: the nose drops by itself. That keeps the speed.</li><li><b>Lake</b>, line above: the nose goes <b>up</b>. Without thrust the speed falls quickly and the stall comes close.</li><li>In both cases the pilot must set the glide attitude. In the Lake it has to be done <b>at once</b>.</li></ul>`,
    acts: [['cmp:cut', 'Both again'], ['run:climbcut,lake', 'Only the Lake'], ['run:climbcut,a321', 'Only the A321neo'], ['run:climbcut,c172', 'And the Cessna']],
    x: 'Loss of thrust: with a low line the nose drops, with a high line it rises. The second case needs an immediate push.',
    q: { q: 'Engine failure in the climb. Which thrust line makes the pitch reaction dangerous?', a: ['Above the CG, because the nose rises while speed is lost', 'Below the CG, because the nose drops', 'Through the CG', 'None, the nose never moves'], c: 0, why: 'The missing nose-down moment lets the nose rise at the worst moment.' } },
  { t: 'Only the thrust levers left', s: 'Baghdad, 2003',
    set: { scn: 'tot,none', view: 'path' }, labels: ['Start'],
    b: `<p>A DHL Airbus A300 was hit by a missile and lost <b>all hydraulics</b>. No elevator, no trim. The crew landed it with the engines alone. Thrust was their only pitch control.</p>
<ul><li>The aircraft keeps its trim speed, about 215 kt then. Thrust makes it climb or descend.</li><li>After every change it swings up and down for a long time.</li><li>Here an A321neo swings and nobody acts. See the next lesson for how to stop it.</li></ul>`,
    acts: [['scn:tot,none', 'Leave it alone'], ['scn:tot,ok', 'Damp it with thrust'], ['view:side', 'From the side'], ['slow:4', 'Four times faster']],
    x: 'With engines below the CG: thrust up, nose up, climb. Thrust down, nose down, descent. The speed stays near the trim speed.',
    q: { q: 'Without elevator and trim, how is the descent controlled in a jet with underslung engines?', a: ['With small thrust changes', 'With the spoilers only', 'With the flaps only', 'It cannot be controlled'], c: 0, why: 'The nose follows the thrust moment and the path follows the thrust. The trim speed stays nearly constant.' } },
  { t: 'Damp the phugoid', s: 'Small, early, against the movement',
    set: { cmp: 'tot', view: 'path' },
    b: `<p>The long swing trades height for speed and back. For an airliner one swing takes half a minute or more. Thrust can stop it, if the timing is right.</p>
<ul><li>Nose starts to <b>fall</b>: add thrust. Nose starts to <b>rise</b>: take it off.</li><li>React to the <b>movement</b>, not to the position, and remember that the engines are slow.</li><li>Thrust the wrong way makes every swing larger.</li></ul>`,
    acts: [['cmp:tot', 'Damped or left alone'], ['scn:tot,wrong', 'Thrust the wrong way'], ['hand:tot', 'Try it yourself'], ['slow:4', 'Four times faster']],
    x: 'Phugoid: long period, nearly constant angle of attack, height and speed exchange. It is weakly damped. Short period: seconds, angle of attack changes, normally well damped.',
    q: { q: 'What stays almost constant during a phugoid?', a: ['Angle of attack', 'Airspeed', 'Altitude', 'Pitch attitude'], c: 0, why: 'The aircraft exchanges height and speed at nearly constant angle of attack.' } },
  { t: 'Your turn', s: 'Fly the go-around',
    set: { hand: 'ga', view: 'side' },
    b: `<p>You have control. The A321neo is on approach in <b>direct law</b>. After three seconds: go around.</p>
<ul><li>Set <b>full thrust</b> with the lever on the left. Then watch the pitch.</li><li>Stop the nose at <b>15°</b>: drag the stick up to push. It stays where you leave it.</li><li>Trim nose down until the stick can go back to the middle.</li><li>Then try the Lake, and feel your hands go the wrong way.</li></ul>`,
    acts: [['hand:ga', 'A321neo go-around'], ['hand:galake', 'Lake go-around'], ['hand:trim', 'Slow and trimmed nose up'], ['hand:tot', 'Throttles only']],
    x: 'Before every thrust change ask: where is the line, above or below? Then your hand moves before the nose does.',
    q: { q: 'You reduce thrust in an aircraft with the thrust line above the CG. What do you prepare for?', a: ['To push, because the nose rises', 'To pull, because the nose drops', 'To use rudder', 'To trim nose up'], c: 0, why: 'Less thrust above the CG means less nose-down moment.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'thrust-line', open: setupLesson, act, isActive: lesActive }); }
const labArg = v => { const o = { ac: 'a321', T: 1, kt: 0, cg: 0, conf: 0, tr: 0, straight: false }; v.split(',').forEach(p => { const [k, x] = p.split('='); o[k] = k === 'ac' ? x : k === 'straight' ? x === '1' : +x; }); return o; };
function setupLesson(k) {
  const s = lessonItems[k].set; S.slow = 1; PR.on = false; if (s.view) S.view = s.view;
  if (s.lab) lab(s.lab); else if (s.run) { const [a, b] = s.run.split(','); runScr(a, b); } else if (s.cmp) compare(s.cmp); else if (s.hand) hand(s.hand); else { const [a, b] = s.scn.split(','); demo(a, b); } viewsFor(s.view);
}
// Knöpfe: «run:ablauf,flugzeug», «scn:flug,technik», «cmp:…», «lab:ac=…,T=…», «hand:…» (selbst fliegen), «view:…», «slow:…», «tab:…»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), [a, b] = v.split(',');
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'slow') { S.slow = S.slow === +v ? 1 : +v; if (S.phase === 'done') replay(); syncUi(); return; }
  if (k === 'view') { if (S.mode === 'cmp' && !VIEWS[viewKey()].some(x => x[0] === v)) { const C = CMP[S.cmp]; if (C.run) lab({ ac: C.ac[0], conf: C.over && C.over[0].conf || 0 }); else demo(C.scn, 'ok'); } viewsFor(v); return; }
  if (k === 'lab') { const o = labArg(v); if (S.mode === 'lab' && LAB.ac === o.ac) { const f = LAB.conf !== o.conf; labSet(o); if (f || !o.kt) labSet({ kt: o.kt || AC[o.ac].kt[o.conf] }); syncUi(); } else { lab(o); viewsFor(S.view === 'path' ? 'side' : ''); } return; }
  if (k === 'scn') demo(a, b); else if (k === 'cmp') compare(v); else if (k === 'run') runScr(a, b); else if (k === 'hand') hand(v); viewsFor(k === 'hand' && S.view !== 'behind' ? 'side' : '');
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), [a, b] = v.split(',');
  if (k === 'view') return S.view === v; if (k === 'slow') return S.slow === +v; if (k === 'run') return S.mode === 'fly' && S.who === 'run' && S.run === a && S.ac === b; if (k === 'cmp') return S.mode === 'cmp' && S.cmp === v;
  if (k === 'lab') { if (S.mode !== 'lab') return false; const o = labArg(v); if (!o.kt) o.kt = AC[o.ac].kt[o.conf]; return ['ac', 'T', 'conf', 'kt', 'tr', 'straight'].every(q => (LAB[q] || 0) === (o[q] || 0)); }
  if (k === 'hand') return S.mode === 'fly' && S.who === 'user' && S.scn === v; if (k === 'scn') return S.mode === 'fly' && S.who === 'demo' && S.scn === a && S.tech === (b || 'ok'); return false;
}
