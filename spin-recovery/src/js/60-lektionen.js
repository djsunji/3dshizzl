// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» wählt Ablauf, Zeit und Ansicht. Inhalt nach den EASA-Lernzielen 081
// (Trudeln: Entstehung, Autorotation, Phasen, Ausleiten, Schwerpunkt). Werte aus der Simulation: <span data-v="…">, gefüllt in lesAfter.
const v_ = k => `<b><span data-v="${k}"></span></b>`, dot = i => `<i class="c" style="--c:${CO[i]}"></i>`;
const VW = { side: ['view:side', 'Path'], follow: ['view:follow', 'Follow'], ride: ['view:ride', 'Ride'], front: ['view:front', 'Front'], above: ['view:above', 'Above'], pilot: ['view:pilot', 'Pilot'], beam: ['view:beam', 'Side'] };
const SLOW = ['rate:0.5', 'Half speed'], NORM = ['rate:1', 'Real time'], AGAIN = ['again', 'Start again'];
const WINGC = '<canvas class="scr chart" data-chart="wing" aria-label="Lift and drag against angle of attack, with both wings marked"></canvas>', BARC = '<canvas class="scr chart bars" data-chart="bars" aria-label="Height lost in each case"></canvas>';
const LESSONS = [
  { g: 'How a spin starts' },
  { t: 'Stall plus yaw', s: 'Two stalls side by side', set: { cmp: 'yaw', view: 'side' }, labels: ['Feet keep it straight', 'Full left pedal', '8,000 ft', '7,500 ft', '7,000 ft', '6,000 ft', '5,000 ft'],
    b: `<p>Two Cessna 172 stall at the same moment. The <b style="color:#2478c8">blue</b> pilot keeps the nose straight with the pedals. The <b style="color:#b87400">orange</b> pilot pushes full left pedal. Only one of them spins.</p>
<ul><li class="lr">Height lost: ${dot(0)}${v_('L0')} without yaw, ${dot(1)}${v_('L1')} with one turn of spin.</li><li>A spin needs both: a <b>stalled wing</b> and <b>yaw</b>.</li><li>Take one of them away and the spin cannot start.</li><li>The band behind each aircraft is the track of its wings. The colour shows the phase.</li></ul>${BARC}`,
    acts: [AGAIN, SLOW, NORM, VW.side],
    x: 'No stall, no spin. A stalled aircraft without yaw drops its nose and flies again. That is why the ball matters most close to the stall.',
    q: { q: 'What must come together for a spin?', a: ['A stall and yaw', 'A stall and high power', 'High speed and yaw', 'Bank and a high load factor'], c: 0, why: 'The yaw makes one wing drop, the stall makes sure that it keeps dropping.' } },
  { t: 'One wing drops', s: 'Angle of attack, left and right', set: { turns: 1, wing: 'flow', view: 'front', t0: 2.3, stop: 5.2, rate: 0.25 }, labels: ['Left wing', 'Right wing'],
    b: `<p>Seen from the front, in slow motion. The left pedal yaws the nose. The left wing slows down and drops. Now the air meets it <b>from below</b>: its angle of attack jumps.</p>
<ul><li class="lr">Left wing ${v_('aL')}, right wing ${v_('aR')}.</li><li><b style="color:#0284c7">Blue arrow</b>: the air that meets the wing. White line: where the nose points. The arc between them is the <b>angle of attack</b>.</li><li>The wing that goes down gets the larger angle, the rising wing the smaller one.</li></ul>`,
    acts: [AGAIN, ['rate:0.25', 'Slow motion'], NORM, VW.front, VW.follow],
    x: 'Down-going wing: larger angle of attack. Up-going wing: smaller angle of attack. This is true in every roll, stalled or not.',
    q: { q: 'An aircraft rolls to the left. Which wing has the larger angle of attack?', a: ['The left wing, because it moves down', 'The right wing, because it moves up', 'Both the same', 'The wing with the lowered aileron only'], c: 0, why: 'Moving down adds a flow from below.' } },
  { t: 'Why the roll does not stop', s: 'Below and beyond the stall', set: { cmp: 'auto', view: 'side', t0: 1.8, rate: 0.5 }, labels: ['Below the stall', 'Stalled', '8,000 ft', '7,500 ft', '7,000 ft', '6,000 ft', '5,000 ft'],
    b: `<p>Both pilots push the stick left for half a second and let go. In normal flight the roll <b>dies out</b>. The stalled aircraft keeps rolling <b>by itself</b>. This is <b>autorotation</b>.</p>
<ul><li class="lr">Rate of roll now: ${dot(0)}${v_('p0')}, ${dot(1)}${v_('p1')}.</li><li>Below the stall the down-going wing gains lift and stops the roll.</li><li>Beyond the stall more angle means <b>less lift</b>. The down-going wing loses lift and falls on.</li><li>See it on the green curve: left of the top it climbs, right of it it falls.</li></ul>${WINGC}`,
    acts: [AGAIN, SLOW, NORM, VW.side],
    x: 'Autorotation: past the critical angle the slope of the lift curve is negative, so roll damping turns into roll drive.',
    q: { q: 'Why does a stalled wing keep on rolling?', a: ['The down-going wing gets less lift with a larger angle of attack', 'The ailerons are stuck', 'The down-going wing gets more lift', 'The propeller torque is larger than the weight'], c: 0, why: 'Beyond the stall the lift curve goes down.' } },
  { t: 'Two wings, two forces', s: 'Lift rolls, drag yaws', set: { turns: 99, wing: 'force', view: 'ride', t0: 14, stop: 23, rate: 0.5 }, labels: ['Down-going wing', 'Up-going wing'],
    b: `<p>A left spin. Every arrow is the force on one strip of the wing. Red strips are stalled. <b>Both wings are stalled</b>, but the inner left wing much deeper.</p>
<ul><li class="lr">Left wing ${v_('aL')}: lift ${v_('clL')}, drag ${v_('cdL')}. Right wing ${v_('aR')}: lift ${v_('clR')}, drag ${v_('cdR')}.</li><li>Less lift on the inner wing keeps the <b>roll</b> going.</li><li>More drag on the inner wing keeps the <b>yaw</b> going.</li><li>In the chart: red dots for the inner wing, blue dots for the outer wing.</li></ul>${WINGC}`,
    acts: [['wing:force', 'Forces'], ['wing:flow', 'Airflow'], VW.ride, VW.front, SLOW, NORM],
    x: 'Inner wing: larger angle of attack, less lift, more drag. Outer wing: smaller angle of attack, more lift, less drag. Both are stalled.',
    q: { q: 'What keeps the yaw going in a spin?', a: ['The higher drag of the inner wing', 'The higher drag of the outer wing', 'The weight of the engine', 'The thrust'], c: 0, why: 'The inner wing is deeper in the stall and is held back more.' } },
  { t: 'The skid onto final', s: 'A spin 500 ft above the ground', set: { cmp: 'low', low: true, view: 'side' }, labels: ['Ball centred', 'Skidding', 'Ground', '2,500 ft', '2,000 ft'],
    b: `<p>Two Cessnas stall while turning onto final, <b>500 ft</b> above the red ground. One turns with the ball centred. The other pushes the turn with <b>too much rudder</b>: it skids.</p>
<ul><li class="lr">Height needed: ${dot(0)}${v_('L0')} or ${dot(1)}${v_('L1')}.</li><li>The skidding aircraft rolls to the inside and starts to spin.</li><li>Its pilot does everything right after less than half a turn, and still goes below the ground.</li><li>Overshot the centreline? <b>Go around.</b> Do not pull the nose round with the rudder.</li></ul>${BARC}`,
    acts: [AGAIN, SLOW, NORM, VW.side],
    x: 'Skid = ball on the outside, too much rudder into the turn. A stall in a skid rolls towards the low wing.',
    q: { q: 'You overshoot the final approach track. What is the safe answer?', a: ['Go around', 'More rudder into the turn', 'Raise the nose and wait', 'Opposite aileron and full rudder'], c: 0, why: 'Rudder into the turn plus pulling is the classic way into a spin at low height.' } },

  { g: 'The phases of a spin' },
  { t: 'Incipient spin', s: 'The first two turns', set: { turns: 3, view: 'follow', t0: 2.4, stop: 11, rate: 0.5 }, labels: ['Cessna 172'],
    b: `<p>The wild part. The wing drops, the nose falls almost straight down and comes up again. The path bends from level to vertical, the rotation speeds up. Nothing is steady yet.</p>
<ul><li class="lr">${v_('turns')} turns, rotation ${v_('om')}, sinking ${v_('vs')}.</li><li>NASA: in light aircraft this phase lasts about <b>two turns</b> or 4 to 6 seconds.</li><li>Recovery is still quick here. Act now, do not wait.</li></ul>`,
    acts: [AGAIN, SLOW, NORM, VW.follow, VW.side, VW.pilot],
    x: 'Incipient spin = from stall and rotation until the path is vertical and the spin is steady.',
    q: { q: 'What is typical of the incipient spin?', a: ['Attitude, speed and rotation keep changing', 'All values are steady', 'The aircraft is not stalled', 'The speed is near VNE'], c: 0, why: 'Only the developed spin is steady.' } },
  { t: 'Developed spin', s: 'Everything in balance', set: { turns: 99, view: 'ride', t0: 14, stop: 24 }, labels: ['Down-going wing', 'Up-going wing'],
    b: `<p>We ride along, so the world turns around us. Speed, sink rate and rotation hardly change any more. The spin will go on like this <b>until the pilot changes something</b>.</p>
<ul><li class="lr">Rotation ${v_('om')}, speed ${v_('ias')}, sinking ${v_('vs')}.</li><li>One turn takes ${v_('T')} and costs ${v_('ftT')}.</li><li>The speed stays <b>low</b>: the stalled wings make huge drag.</li><li>Rising speed means that it is not a spin, but a spiral dive.</li></ul>`,
    acts: [VW.ride, VW.follow, VW.above, VW.pilot, SLOW, NORM],
    x: 'Developed spin: low, nearly constant airspeed, high rate of descent, load factor only a little above 1.',
    q: { q: 'What does the airspeed do in a developed spin?', a: ['It stays low and nearly constant', 'It rises quickly', 'It drops to zero', 'It swings between stall speed and VNE'], c: 0, why: 'Drag balances the weight.' } },
  { t: 'Nose and path', s: 'Where the large angle comes from', set: { turns: 99, vec: true, view: 'beam', t0: 14, stop: 24, rate: 0.25 }, labels: ['Nose', 'Flight path', 'Angle of attack'],
    b: `<p>The nose points ${v_('pit')} below the horizon. The aircraft, however, falls almost <b>straight down</b>. The angle between both is the angle of attack.</p>
<ul><li class="lr">Angle of attack ${v_('a')}.</li><li>The nose looks low, so many pilots pull. That keeps the wing <b>stalled</b>.</li><li>NASA sorts spins by this angle: steep 20 to 30°, moderately steep 30 to 45°, moderately flat 45 to 65°, <b>flat 65 to 90°</b>.</li></ul>`,
    acts: [VW.beam, VW.ride, VW.follow, ['rate:0.25', 'Slow motion'], NORM],
    x: 'Nose low does not mean unstalled. The angle of attack is measured to the flight path, not to the horizon.',
    q: { q: 'Nose 40° below the horizon, path straight down. How large is the angle of attack?', a: ['About 50°', 'About 40°', 'About 10°', 'About 130°'], c: 0, why: '90° − 40° = 50°.' } },
  { t: 'What the pilot sees', s: 'From the left seat', set: { turns: 99, view: 'pilot', t0: 13, stop: 24, rate: 0.5 },
    b: `<p>The windshield is full of ground and the ground is spinning. Look at the instruments: the <b>speed is low</b>, the altimeter unwinds, the turn needle is <b>hard over</b>.</p>
<ul><li class="lr">Speed ${v_('ias')}, altitude ${v_('ft')}, sinking ${v_('vs')}.</li><li>First ask: low speed or rising speed? <b>Low and steady = spin.</b></li><li>The speed reading itself is a little too low, because the air meets the pitot tube at an angle.</li></ul>`,
    acts: [VW.pilot, VW.ride, SLOW, NORM],
    x: 'Spin: speed low, turn needle fully deflected. Spiral dive: speed rising, load factor rising.',
    q: { q: 'Full turn needle, 55 kt and steady, altimeter unwinding fast. What is it?', a: ['A spin', 'A spiral dive', 'A steep turn', 'A slow glide'], c: 0, why: 'In a spiral dive the speed would run away.' } },
  { t: 'Which way am I spinning?', s: 'Trust the needle', set: { turns: 99, dir: 1, view: 'pilot', t0: 13, stop: 24, rate: 0.5 },
    b: `<p>To stop the spin you must know its direction. Dizziness can fool you. The small aircraft in the <b>turn coordinator</b> leans to the side you spin to.</p>
<ul><li class="lr">Now it leans to the ${v_('dir')}: push the ${v_('opp')} pedal.</li><li>Do <b>not</b> use the ball. In a spin it can lie on either side.</li><li>The attitude indicator may have toppled.</li><li>Outside: the ground moves across the nose the opposite way.</li></ul>`,
    acts: [['dir:-1', 'Spin left'], ['dir:1', 'Spin right'], VW.pilot, VW.above, SLOW, NORM],
    x: 'Direction of the spin: turn needle or turn coordinator. Never the ball.',
    q: { q: 'The turn needle is fully left. Which pedal stops the rotation?', a: ['Right', 'Left', 'None, only the ailerons', 'Both'], c: 0, why: 'Needle left means spin left. Full opposite rudder is right.' } },

  { g: 'Getting out' },
  { t: 'PARE, step by step', s: 'Power, ailerons, rudder, elevator', set: { turns: 3, view: 'follow', t0: 11.2, stop: 17.5, rate: 0.25 }, labels: ['Cessna 172'],
    b: `<p>Watch the small control panel in the picture. <b>P</b>ower idle. <b>A</b>ilerons neutral. <b>R</b>udder fully against the rotation. Then <b>E</b>levator: stick briskly forward. The rotation stops.</p>
<ul><li class="lr">Stopped after ${v_('rT')} turns or ${v_('rS')}.</li><li>Order matters: <b>rudder first</b>, stick forward right after it reaches the stop.</li><li>Hold both until the rotation <b>stops</b>. Letting go early prolongs the spin.</li><li>Your handbook has the last word. For the Cessna 172 it says just this.</li></ul>`,
    acts: [AGAIN, ['rate:0.25', 'Slow motion'], NORM, VW.follow, VW.ride, VW.pilot],
    x: 'Power idle, ailerons neutral, full opposite rudder, elevator forward, hold until the rotation stops, rudder neutral, ease out of the dive.',
    q: { q: 'What do you do directly after full opposite rudder?', a: ['Stick briskly forward', 'Stick fully back', 'Full power', 'Flaps down'], c: 0, why: 'The rudder slows the rotation, the elevator ends the stall.' } },
  { t: 'Rudder and stick, both', s: 'One alone is not enough', set: { cmp: 'one', view: 'side', t0: 10.5 }, labels: ['Rudder and stick', 'Rudder only', 'Stick only', '8,000 ft', '7,500 ft', '7,000 ft', '6,000 ft', '5,000 ft'],
    b: `<p>Three pilots start the recovery after three turns. One uses rudder and stick. The second only pushes the pedal. The third only pushes the stick. <b>Only the first</b> gets out.</p>
<ul><li class="lr">Rotation now: ${dot(0)}${v_('o0')}, ${dot(1)}${v_('o1')}, ${dot(2)}${v_('o2')}.</li><li><b>Rudder only</b>: the stick still holds the wing in the stall. It turns into a stalled spiral with rising speed.</li><li><b>Stick only</b>: at first the aircraft spins <b>faster</b>. That is why the rudder comes first.</li></ul>${BARC}`,
    acts: [AGAIN, SLOW, NORM, VW.side],
    x: 'Stick forward without opposite rudder can raise the spin rate. The usual order is rudder, then elevator.',
    q: { q: 'What can happen if the stick goes forward before the opposite rudder?', a: ['The rotation gets faster', 'The rotation stops at once', 'The engine stops', 'The aircraft climbs'], c: 0, why: 'Less drag and a steeper nose let it turn faster, like a skater pulling in the arms.' } },
  { t: 'Leave the ailerons alone', s: 'They work differently now', set: { cmp: 'ail', view: 'side', t0: 10.5 }, labels: ['Ailerons neutral', 'Held with the spin', '8,000 ft', '7,500 ft', '7,000 ft', '6,000 ft', '5,000 ft'],
    b: `<p>Both use rudder and stick correctly. But the <b style="color:#b87400">orange</b> pilot also holds the ailerons <b>with the spin</b>. The spin gets flatter and takes longer to stop.</p>
<ul><li class="lr">Turns until it stopped: ${dot(0)}${v_('r0')}, ${dot(1)}${v_('r1')}.</li><li>A lowered aileron on a stalled wing brings little lift but a lot of <b>drag</b>.</li><li>In which direction it helps or harms depends on the type and on where the weight is.</li><li>So the rule for light aircraft: <b>neutral</b>, unless the handbook says otherwise.</li></ul>${BARC}`,
    acts: [AGAIN, SLOW, NORM, VW.side],
    x: 'A pilot wants to lift the low wing with aileron. Near and beyond the stall this deepens the stall of that wing. Use rudder, keep ailerons neutral.',
    q: { q: 'Where do the ailerons belong during the recovery of a light aircraft?', a: ['Neutral', 'Fully against the spin', 'Fully with the spin', 'Moving from side to side'], c: 0, why: 'Beyond the stall their effect is unreliable.' } },
  { t: 'Throttle closed', s: 'Idle against full power', set: { cmp: 'power', view: 'side', t0: 2.4 }, labels: ['Idle', 'Full power', '8,000 ft', '7,500 ft', '7,000 ft', '6,000 ft', '5,000 ft'],
    b: `<p>The same spin, once with the engine at idle, once at full power. With power this Cessna rotates <b>faster</b> and sinks faster.</p>
<ul><li class="lr">Rotation: ${dot(0)}${v_('O0')}, ${dot(1)}${v_('O1')}. Sink rate: ${v_('S0')} and ${v_('S1')}.</li><li>NASA found that power helps in some types and harms in others. Nobody can count on it.</li><li>After the recovery the nose points steeply down. Power would only add speed there.</li></ul>`,
    acts: [AGAIN, SLOW, NORM, VW.side],
    x: 'First action in the standard recovery: throttle to idle. On a twin, power on one side adds a strong yaw.',
    q: { q: 'Why is the throttle closed at the start of the recovery?', a: ['Power can speed up the spin and adds speed in the dive', 'So that the propeller stops', 'To lower the stall speed', 'To make the rudder heavier'], c: 0, why: 'Its effect in the spin differs by type, and in the dive it is unwanted.' } },
  { t: 'Rudder back to neutral', s: 'Or it spins the other way', set: { cmp: 'after', view: 'side', t0: 11 }, labels: ['Rudder to neutral', 'Rudder held', '8,000 ft', '7,500 ft', '7,000 ft', '6,000 ft', '5,000 ft'],
    b: `<p>The rotation has stopped. One pilot centres the pedals. The other <b>keeps them pushed</b> and pulls. The wing stalls again with yaw, and a spin starts <b>in the opposite direction</b>.</p>
<ul><li class="lr">Height lost: ${dot(0)}${v_('L0')}, ${dot(1)}${v_('L1')}.</li><li>The pink part of the band is the second spin.</li><li>Stopped rotation: rudder neutral <b>first</b>, then pull.</li></ul>${BARC}`,
    acts: [AGAIN, SLOW, NORM, VW.side],
    x: 'Stall plus yaw makes a spin. After the recovery the held rudder is the yaw and the pull is the stall.',
    q: { q: 'The rotation stops, but the opposite rudder stays in. You pull. What can happen?', a: ['A spin in the other direction', 'A normal climb', 'The first spin continues', 'Nothing'], c: 0, why: 'The yaw of the held rudder meets a new stall.' } },
  { t: 'Out of the dive', s: 'Not late, not hard', set: { cmp: 'dive', view: 'side', t0: 11.5 }, labels: ['Pull out at once', 'Two seconds late', 'Hard pull', '8,000 ft', '7,500 ft', '7,000 ft', '6,000 ft', '5,000 ft'],
    b: `<p>The wing flies again, the nose points to the ground. The speed now rises quickly. Two seconds of waiting cost height and speed. A hard pull saves height, but eats up the load limit.</p>
<ul><li class="lr">Highest speed: ${dot(0)}${v_('V0')}, ${dot(1)}${v_('V1')}, ${dot(2)}${v_('V2')}.</li><li>Highest load factor: ${v_('G0')}, ${v_('G1')}, ${v_('G2')}. The limit is <b>4.4 g</b> in the utility category, 3.8 g in normal.</li><li>VNE is 163 kt. Ease out smoothly, then add power in level flight.</li></ul>${BARC}`,
    acts: [AGAIN, SLOW, NORM, VW.side],
    x: 'Two traps in the pull-out: too hard gives a second stall or too many g, too gentle gives too much speed.',
    q: { q: 'Which limits must you watch while pulling out?', a: ['VNE, load factor and a new stall', 'Only the engine speed', 'Only the altitude', 'Rate of turn and bank'], c: 0, why: 'Speed and load factor rise together in the dive.' } },

  { g: 'What changes a spin' },
  { t: 'Centre of gravity', s: 'Aft means flatter', set: { cmp: 'cg', view: 'side', t0: 2.4 }, labels: ['Forward, 20 %', 'Aft limit, 36 %', 'Behind the limit, 48 %', '8,000 ft', '7,500 ft', '7,000 ft', '6,000 ft', '5,000 ft'],
    b: `<p>Three loadings, the same pilot. The further <b>aft</b> the centre of gravity, the <b>flatter</b> the spin and the longer it takes to stop.</p>
<ul><li class="lr">Angle of attack: ${dot(0)}${v_('A0')}, ${dot(1)}${v_('A1')}, ${dot(2)}${v_('A2')}.</li><li>Time until it stopped: ${v_('t0')}, ${v_('t1')}, ${v_('t2')}.</li><li>The tail has a shorter arm and the nose is less heavy, so the stick has less to work with.</li><li>In the Cessna 172S spins are only allowed with the centre of gravity ahead of 25 %. The third case is forbidden.</li></ul>`,
    acts: [AGAIN, SLOW, NORM, VW.side],
    x: 'Forward: steeper, harder to enter, easier to stop. Aft: easier to enter, flatter, harder to stop.',
    q: { q: 'What does an aft centre of gravity do to a spin?', a: ['Flatter and harder to stop', 'Steeper and easier to stop', 'It prevents the spin', 'It only changes the direction'], c: 0, why: 'There is less nose-down moment to break the stall.' } },
  { t: 'The flat spin', s: 'Beyond 65°', set: { cg: 45, ail: 1, turns: 4, view: 'ride', t0: 11, wing: 'flow' }, labels: ['Left wing', 'Right wing'],
    b: `<p>Centre of gravity behind the limit, ailerons held with the spin. The nose rises towards the horizon and the aircraft falls <b>flat, like a leaf</b>. The air comes from straight below.</p>
<ul><li class="lr">Angle of attack ${v_('a')}, nose ${v_('pit')} below the horizon.</li><li>Fin and rudder lie in the dead air behind the tailplane. The rudder hardly works.</li><li>Here it still stops after ${v_('rS')}, more than twice as long as normal. In many aircraft a flat spin <b>cannot be stopped</b>.</li></ul>`,
    acts: [AGAIN, ['wing:flow', 'Airflow'], ['wing:force', 'Forces'], VW.ride, VW.follow, VW.pilot, SLOW, NORM],
    x: 'Flat spin: angle of attack above about 65°, nose near the horizon, lower sink rate, controls weak. Main causes: centre of gravity aft, wrong ailerons, power.',
    q: { q: 'Why is a flat spin so dangerous?', a: ['Rudder and elevator lose much of their effect', 'The speed exceeds VNE', 'The load factor is above 6 g', 'The altimeter fails'], c: 0, why: 'The tail stands in the wake and the flow comes from below.' } },
  { t: 'Nose and tail pull outwards', s: 'The aircraft as a flywheel', set: { turns: 99, mass: true, view: 'beam', t0: 12, stop: 24, rate: 0.5 }, labels: ['Axis of rotation', 'Engine', 'Tail'],
    b: `<p>Think of the engine and the tail as two weights. Both want to move <b>away from the axis</b>. The nose is thrown up and out, the tail down and out: together they <b>raise the nose</b>.</p>
<ul><li class="lr">Rotation ${v_('om')}, nose ${v_('pit')} below the horizon.</li><li>The tailplane pushes the nose down, the masses push it up. The balance sets the attitude.</li><li>Faster rotation throws harder: the spin gets flatter.</li></ul>`,
    acts: [VW.beam, VW.follow, VW.above, SLOW, NORM],
    x: 'In a steady spin the nose-down moment of the air equals the nose-up moment of the rotating masses.',
    q: { q: 'What effect do the masses in nose and tail have in a spin?', a: ['They raise the nose and flatten the spin', 'They lower the nose', 'They stop the rotation', 'They cancel the weight'], c: 0, why: 'They are pulled away from the vertical axis.' } },
  { t: 'Weight in wings or fuselage', s: 'Which control does the work', set: { cmp: 'mass', view: 'side', t0: 10.5 }, labels: ['Weight in the wings', 'Weight in the fuselage', '8,000 ft', '7,500 ft', '7,000 ft', '6,000 ft', '5,000 ft'],
    b: `<p>Two Cessnas with extra weight, once in the wing tips, once in nose and tail. Both pilots only push the <b>stick forward</b>. It works for one of them.</p>
<ul><li class="lr">Rotation now: ${dot(0)}${v_('o0')}, ${dot(1)}${v_('o1')}.</li><li>NASA: with the weight in the <b>wings</b> the <b>elevator</b> is the main recovery control.</li><li>With the weight in the <b>fuselage</b>, as in fighters, it is the <b>ailerons with the spin</b>.</li><li>Light aircraft are in between: the <b>rudder</b> is always important.</li></ul>`,
    acts: [AGAIN, SLOW, NORM, VW.side],
    x: 'Rudder against the spin is always used. Mass in the wings: elevator matters. Mass in the fuselage: aileron with the spin helps.',
    q: { q: 'Full tip tanks: which control becomes more important for the recovery?', a: ['The elevator', 'The flaps', 'The trim', 'The throttle'], c: 0, why: 'With wing-heavy loading stick forward is the main recovery control.' } },
  { t: 'What the handbook allows', s: 'Cessna 172S', set: { turns: 1, view: 'side' }, labels: ['Cessna 172', '8,000 ft', '7,500 ft', '7,000 ft', '6,000 ft', '5,000 ft'],
    b: `<p>One turn and the recovery cost ${v_('loss')} here. The Cessna handbook tells you to plan <b>1,000 ft</b> for this and to finish 4,000 ft above the ground.</p>
<ul><li>Spins only in the <b>utility category</b>: at most 2,200 lb, rear seat and baggage compartment empty, centre of gravity forward.</li><li>In the normal category spins are <b>prohibited</b>.</li><li>Certification (CS-23 up to Amendment 4, FAR 23.221): a normal category single must stop a <b>one-turn or 3-second</b> spin within <b>one more turn</b>. Nothing longer has been shown.</li><li>If the aircraft is not approved for it, never spin it.</li></ul>${BARC}`,
    acts: [AGAIN, SLOW, NORM, VW.side, VW.follow],
    x: 'Not approved for spins does not mean cannot spin. It means that nobody has shown that a longer spin can be stopped.',
    q: { q: 'What did a normal category single have to prove?', a: ['Recovery from a one-turn or 3-second spin within one more turn', 'Recovery from any spin', 'Six turns and recovery', 'That the wing never stalls'], c: 0, why: 'It is only a margin for a mistake, not an approval.' } },

  { g: 'Height is everything' },
  { t: 'Every turn costs height', s: 'Half a turn to six turns', set: { cmp: 'turns', view: 'side' }, labels: ['After ½ turn', 'After 1 turn', 'After 3 turns', 'After 6 turns', '8,000 ft', '7,500 ft', '7,000 ft', '6,000 ft', '5,000 ft'],
    b: `<p>Four pilots, the same recovery, only started at different times. Look at the bands: green is the recovery, blue the pull-out.</p>
<ul><li class="lr">Height lost: ${dot(0)}${v_('L0')}, ${dot(1)}${v_('L1')}, ${dot(2)}${v_('L2')}, ${dot(3)}${v_('L3')}.</li><li>Once it is developed, each turn costs about 230 ft.</li><li>The <b>pull-out</b> alone needs 600 to 1,000 ft. You cannot save on it.</li><li>The dashed line in the chart is the height of a circuit.</li></ul>${BARC}`,
    acts: [AGAIN, NORM, ['rate:2', 'Double speed'], VW.side],
    x: 'Height lost = entry + turns + recovery + pull-out. Even a perfect recovery from one turn needs about 1,000 ft in a light aircraft.',
    q: { q: 'Which part of the height loss is there even after the shortest spin?', a: ['The pull-out from the dive', 'The developed spin', 'The second spin', 'None'], c: 0, why: 'The aircraft points down and first has to be brought back to level.' } },
  { t: 'Stop it before it starts', s: 'The first second counts', set: { cmp: 'early', view: 'side' }, labels: ['At the first wing drop', 'After ¼ turn', 'After 1 turn', '8,000 ft', '7,500 ft', '7,000 ft', '6,000 ft', '5,000 ft'],
    b: `<p>The cheapest spin is the one that never starts. The <b style="color:#2478c8">blue</b> pilot reacts as soon as the wing drops: stick forward, pedal against the yaw.</p>
<ul><li class="lr">Height lost: ${dot(0)}${v_('L0')}, ${dot(1)}${v_('L1')}, ${dot(2)}${v_('L2')}.</li><li>Stall warning or buffet: <b>stick forward at once</b>.</li><li>A wing drops: stop the <b>yaw with the rudder</b>, do not lift the wing with the aileron.</li><li>Keep the ball centred whenever you fly slowly.</li></ul>${BARC}`,
    acts: [AGAIN, SLOW, NORM, VW.side],
    x: 'Stall recovery with a wing drop: reduce the angle of attack first, prevent further yaw with the rudder, level the wings when the stall is broken.',
    q: { q: 'A wing drops in the stall. What is the right reaction?', a: ['Stick forward and rudder against the yaw', 'Full opposite aileron', 'Pull and add power', 'Wait for a full turn'], c: 0, why: 'This removes both causes of a spin: the stall and the yaw.' } },
];
const lessonItems = LESSONS.filter(l => !l.g); let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'spin-recovery', open: k => setupLesson(k), act, isActive: lesActive, after: () => lesAfter() }); }
const degT = v => Math.round(Math.abs(v)) + '°', sinkT = v => v > -150 ? 'hardly' : fmt(Math.round(-v / 100) * 100) + ' ft/min', omT = v => Math.abs(v) < 8 ? 'none' : Math.round(Math.abs(v) / 5) * 5 + '°/s';
const STC = new Map(), st_ = f => { if (!STC.has(f)) STC.set(f, steadyOf(f)); return STC.get(f); };
const lossT = f => f.loss ? f10(f.loss) + ' ft' : 'no recovery';
function lesVal(k) {
  const s = F[0]; if (!s || !s.l) return ''; const m = k.match(/^([a-zA-Z])(\d)$/);
  if (m) { const f = FL[+m[2]], q = F[+m[2]]; if (!f || !q) return ''; switch (m[1]) { case 'L': return lossT(f); case 'r': return f.recTurns === null ? '–' : f.recTurns.toFixed(1); case 't': return f.recTime === null ? '–' : f.recTime.toFixed(1) + ' s'; case 'o': return omT(q.l.om); case 'p': return Math.abs(q.l.p) < 6 ? 'none' : Math.round(Math.abs(q.l.p)) + '°/s'; case 'O': return omT(st_(f).om); case 'A': return degT(st_(f).a); case 'S': return sinkT(st_(f).vs); case 'V': return kt(f.vmax); case 'G': return f.nmax.toFixed(1) + ' g'; } }
  const f = FL[0]; switch (k) {
    case 'aL': return degT(AW.l ? AW.l.a : 0); case 'aR': return degT(AW.r ? AW.r.a : 0); case 'clL': return AW.l ? AW.l.cl.toFixed(2) : ''; case 'cdL': return AW.l ? AW.l.cd.toFixed(2) : ''; case 'clR': return AW.r ? AW.r.cl.toFixed(2) : ''; case 'cdR': return AW.r ? AW.r.cd.toFixed(2) : '';
    case 'a': return degT(s.l.a); case 'om': return omT(s.l.om); case 'turns': return Math.abs(s.x.turns).toFixed(1); case 'vs': return sinkT(s.l.vs); case 'ias': return kt(s.l.ias); case 'ft': return f10(s.ft) + ' ft'; case 'pit': return degT(s.l.pitch);
    case 'T': return f ? (360 / Math.abs(st_(f).om)).toFixed(1) + ' s' : ''; case 'ftT': return f ? f10(-st_(f).vs / 60 * 360 / Math.abs(st_(f).om)) + ' ft' : ''; case 'dir': return S.dir < 0 ? 'left' : 'right'; case 'opp': return S.dir < 0 ? 'right' : 'left';
    case 'rT': return f && f.recTurns !== null ? f.recTurns.toFixed(1) : '–'; case 'rS': return f && f.recTime !== null ? f.recTime.toFixed(1) + ' s' : '–'; case 'loss': return f ? lossT(f) : '';
  } return '';
}
function lesAfter() { if (F[0] && F[0].x) wings(F[0]); $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); charts(); }
function setupLesson(k) { if (k < 0) return; quizOff(); setup(lessonItems[k].set); }
function setup(o) { manOff(); Object.assign(S, DEF); for (const k in o) if (k !== 'view') S[k] = o[k]; S.play = true; rebuild(); go(o.view || 'follow'); syncUi(); }
// Knöpfe: «view:…», «rate:…», «again», «wing:…», «dir:…»
function act(c) {
  const [k, v] = c.split(':'); if (k === 'view') go(v); else if (k === 'rate') S.rate = +v; else if (k === 'again') { S.t = S.t0; S.play = true; } else if (k === 'wing') S.wing = v; else if (k === 'dir') { S.dir = +v; rebuild(); go(S.view); } syncUi();
}
function lesActive(c) { const [k, v] = c.split(':'); return k === 'view' ? S.view === v : k === 'rate' ? S.rate === +v : k === 'wing' ? S.wing === v : k === 'dir' ? S.dir === +v : false; }
