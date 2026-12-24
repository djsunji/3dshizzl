// Lektionen: jede setzt Muster, Fahrt, Leistung, Steuereingabe, Zeichen und Ansicht. Werte in <span data-v> kommen laufend aus der Rechnung.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
const VAL = k => `<b><span data-v="${k}"></span></b>`;
const CTLS = [['ctl:pitch', 'Nose down'], ['ctl:roll', 'Roll right'], ['ctl:yaw', 'Yaw right'], ['ctl:up', 'Climb']];
const LESSONS = [
  { g: 'One problem, four answers' },
  { t: 'The torque problem', s: 'What a single rotor does to the fuselage', labels: ['Torque on the fuselage', 'Tail rotor holds against it', 'Tail rotor thrust'], set: { id: 'single', mom: true, view: 'top' },
    b: `<p>The engines of this UH-60L turn the main rotor <b>counter-clockwise</b>, seen from above. The rotor pushes back on the fuselage and wants to turn it <b>clockwise</b>: orange arc.</p><ul><li>The tail rotor pushes sideways with ${VAL('tt')} and holds the nose straight.</li><li>That costs ${VAL('ptail')} of the power in the hover, and it lifts nothing.</li></ul>`,
    acts: [['view:top', 'Top'], ['view:behind', 'Behind'], ['view:side', 'Side'], ['mom:1', 'Torque'], ['mom:0', 'No torque']],
    x: '<b>Torque reaction</b>: the fuselage wants to turn <b>opposite</b> to the main rotor. The more power, the more torque, the more tail rotor thrust.',
    q: { q: 'Main rotor turning counter-clockwise seen from above. Which way does torque want to turn the fuselage?', a: ['Clockwise, nose to the right', 'Counter-clockwise, nose to the left', 'Nose down', 'It does not turn the fuselage'], c: 0, why: 'Action and reaction: the fuselage is pushed the opposite way.' } },
  { t: 'Four ways to hold the nose', s: 'One tail rotor or two main rotors', labels: ['UH-60L', 'CH-47F', 'Ka-32', 'K-MAX'], set: { id: 'quad', view: 'front' },
    b: `<p>Four real helicopters, drawn to the same scale.</p><ul><li><b>UH-60L</b>: single rotor and tail rotor.</li><li><b>CH-47F</b>: <b>tandem</b>, one rotor behind the other.</li><li><b>Ka-32</b>: <b>coaxial</b>, two rotors on one mast.</li><li><b>K-MAX</b>: <b>intermeshing</b>, two rotors side by side whose blades mesh.</li></ul>`,
    acts: [['view:front', 'Front'], ['view:top', 'Top'], ['view:side', 'Side'], ['view:behind', 'Behind']],
    x: 'All helicopters with <b>two main rotors</b> let them turn in <b>opposite directions</b>. A fourth layout, <b>side by side</b>, is used today by tiltrotors.',
    q: { q: 'What do tandem, coaxial and intermeshing helicopters have in common?', a: ['Two main rotors turning in opposite directions', 'Two main rotors turning in the same direction', 'A tail rotor inside the fin', 'Rotors without collective'], c: 0, why: 'Opposite directions make the two torques cancel.' } },
  { t: 'Who turns which way', s: 'Counter-rotating pairs', labels: ['UH-60L', 'CH-47F', 'Ka-32', 'K-MAX'], set: { id: 'quad', dreh: true, view: 'top' },
    b: `<p>Follow the arrows from above. On each pair one rotor turns counter-clockwise and the other clockwise.</p><ul><li>CH-47F: front counter-clockwise, rear clockwise.</li><li>Ka-32: lower counter-clockwise, upper clockwise.</li><li>K-MAX: left counter-clockwise, right clockwise. At the nose the blades move <b>outward</b>, at the tail inward.</li></ul>`,
    acts: [['muster:quad', 'All four'], ['muster:tandem', 'CH-47F'], ['muster:coax', 'Ka-32'], ['muster:mesh', 'K-MAX']],
    x: 'The torques cancel only if both rotors take the <b>same torque</b>. Any difference turns the nose. Pilots use exactly that to steer.',
    q: { q: 'On a twin-rotor helicopter both rotors turn opposite, but one takes more torque. What happens?', a: ['The helicopter yaws', 'Nothing, opposite rotation is enough', 'It rolls over at once', 'Both rotors stop'], c: 0, why: 'Only equal and opposite torques add up to zero.' } },
  { t: 'Size on the ground', s: 'Same area, different footprint', labels: ['UH-60L', 'CH-47F', 'Ka-32', 'K-MAX'], set: { id: 'quad', scheibe: true, groesse: true, view: 'top' },
    b: `<p>Orange and blue show the rotor discs.</p><table class="res"><tr><td>UH-60L</td><td>19.8 × 16.4 m, <b>10 t</b></td></tr><tr><td>CH-47F</td><td>30.1 × 18.3 m, <b>22.7 t</b></td></tr><tr><td>Ka-32</td><td>15.9 × 15.9 m, <b>11 t</b></td></tr><tr><td>K-MAX</td><td>15.9 × 15.7 m, <b>3.2 t</b></td></tr></table><ul><li>The Ka-32 is heavier than the UH-60L and still needs less room.</li></ul>`,
    acts: [['scheibe:1', 'Discs'], ['scheibe:0', 'No discs'], ['view:top', 'Top'], ['view:front', 'Front']],
    x: 'A <b>coaxial</b> helicopter is the most <b>compact</b>: no long tail boom, nothing sticks out beyond the rotor. That is why it fits on small ship decks.',
    q: { q: 'Which layout needs the smallest landing area for its mass?', a: ['Coaxial', 'Single rotor with tail rotor', 'Tandem', 'Side by side'], c: 0, why: 'Both rotors share the same circle and there is no tail rotor behind it.' } },
  { g: 'Tandem: CH-47F' },
  { t: 'Two rotors, one shaft', s: 'Overlap needs perfect timing', labels: ['Overlap', 'Front rotor', 'Rear rotor'], set: { id: 'tandem', scheibe: true, dreh: true, view: 'top', rate: 20 },
    b: `<p>The hubs are 11.9 m apart, but each blade is 9.1 m long. The discs <b>overlap</b>: ${VAL('ovl')} of each disc lies over the other one.</p><ul><li>A <b>synchronising shaft</b> joins both gearboxes. The blades of one rotor always pass between the blades of the other.</li><li>If one engine stops, the other one drives <b>both</b> rotors through this shaft.</li></ul>`,
    acts: [['view:top', 'Top'], ['view:side', 'Side'], ['view:rotor', 'Close up'], ['scheibe:1', 'Discs'], ['scheibe:0', 'No discs']],
    x: 'Without the <b>synchronising shaft</b> the blades would hit each other. The rear rotor also sits <b>higher</b> than the front rotor.',
    q: { q: 'Why are the two rotors of a tandem helicopter connected by a shaft?', a: ['To keep the overlapping blades in step and to share the engine power', 'To turn both rotors in the same direction', 'To tilt the rear rotor', 'To cool the gearboxes'], c: 0, why: 'The shaft fixes the blade timing. It also lets either engine drive both rotors.' } },
  { t: 'Nose down without tilting', s: 'Differential collective', labels: ['Front rotor', 'Rear rotor'], set: { id: 'tandem', ctl: 'pitch', kraft: true, view: 'side' },
    b: `<p>The pilot pushes the stick forward. Watch the arrows: front ${VAL('t0')}, rear ${VAL('t1')}.</p><ul><li>The front rotor gets <b>less</b> blade pitch, the rear rotor <b>more</b>. The tail lifts and the nose goes down.</li><li>On a single rotor the disc has to tilt instead.</li></ul>`,
    acts: [['muster:tandem', 'CH-47F'], ['muster:single', 'UH-60L'], ['ctl:pitch', 'Stick forward'], ['ctl:', 'Stick centred']],
    x: 'Tandem, <b>pitch</b>: <b>differential collective</b> between the front and the rear rotor. The long distance between the rotors makes it powerful.',
    q: { q: 'How does a tandem helicopter lower its nose?', a: ['Less collective pitch in front, more at the rear', 'More collective pitch in front, less at the rear', 'With an elevator at the tail', 'By slowing down the front rotor'], c: 0, why: 'More thrust at the rear lifts the tail.' } },
  { t: 'Turning on the spot', s: 'The discs lean opposite ways', labels: ['Front rotor', 'Rear rotor'], set: { id: 'tandem', ctl: 'yaw', kraft: true, view: 'behind' },
    b: `<p>Right pedal: the <b>front</b> disc leans right, the <b>rear</b> disc leans left. The two side forces turn the helicopter about its middle.</p><ul><li>Stick to the right: <b>both</b> discs lean right and the helicopter rolls.</li></ul>`,
    acts: [['ctl:yaw', 'Right pedal'], ['ctl:roll', 'Stick right'], ['view:behind', 'Behind'], ['view:front', 'Front'], ['view:top', 'Top']],
    x: 'Tandem, <b>yaw</b>: <b>differential lateral cyclic</b>. <b>Roll</b>: lateral cyclic on both rotors in the same direction.',
    q: { q: 'Right pedal in a tandem helicopter. What do the rotors do?', a: ['Front disc leans right, rear disc leans left', 'Both discs lean right', 'The front rotor gets more collective', 'The rear rotor turns faster'], c: 0, why: 'Opposite side forces in front and at the rear make a yawing moment.' } },
  { t: 'Loads far from the middle', s: 'Centre of gravity', labels: ['Front rotor', 'Rear rotor', 'Centre of gravity'], set: { id: 'tandem', kraft: true, zeigCg: true, cg: 0, view: 'side' },
    b: `<p>Move the load. Front rotor ${VAL('t0')}, rear rotor ${VAL('t1')}.</p><ul><li>The weight hangs <b>between two rotors</b>, like a bag carried by two people. The rotor closer to the load simply lifts more.</li><li>A single rotor would have to tilt its disc, and it soon runs out of stick travel.</li></ul>`,
    acts: [['cg:1', 'Load forward'], ['cg:0', 'Middle'], ['cg:-1', 'Load aft']],
    x: 'The <b>tandem</b> has by far the largest <b>CG range</b> along the fuselage. Coaxial and intermeshing helicopters have their rotors in one place and behave more like a single rotor here.',
    q: { q: 'Which layout tolerates the largest movement of the centre of gravity along the fuselage?', a: ['Tandem', 'Coaxial', 'Intermeshing', 'Single rotor'], c: 0, why: 'The two rotors can share the weight unequally.' } },
  { t: 'The rear rotor flies in used air', s: 'Wake of the front rotor', labels: ['Front rotor', 'Rear rotor'], set: { id: 'tandem', kt: 50, air: true, view: 'side' },
    b: `<p>At ${VAL('kt')} the front rotor meets fresh air (yellow). The rear rotor flies into air that is <b>already moving down</b> (blue). To make the same thrust it needs more power.</p>${CV('hinten', 'Power to push air down for front and rear rotor against airspeed')}<ul><li>Mounting the rear rotor higher helps a little.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:50', '50 kt'], ['kt:80', '80 kt'], ['kt:120', '120 kt'], ['air:1', 'Air'], ['air:0', 'No air']],
    x: 'In forward flight the <b>rear rotor</b> of a tandem works in the <b>downwash</b> of the front rotor. That is its main aerodynamic weakness.',
    q: { q: 'Why does the rear rotor of a tandem need more power in forward flight?', a: ['It works in the downwash of the front rotor', 'It turns faster', 'It has more blades', 'It gets no airspeed'], c: 0, why: 'Air that already moves down has to be accelerated further.' } },
  { g: 'Coaxial: Ka-32' },
  { t: 'Two rotors on one mast', s: 'Shaft inside a shaft', labels: ['Lower rotor', 'Upper rotor', 'From the lower rotor', 'From the upper rotor'], set: { id: 'coax', dreh: true, view: 'rotor' },
    b: `<p>The upper rotor sits on a thin shaft that runs <b>inside</b> the hollow shaft of the lower rotor. The hubs are ${VAL('sep')} apart.</p><ul><li>The torques cancel right at the mast. The fuselage stays free of twist.</li><li>The price: a tall, complicated rotor head with a lot of drag.</li></ul>`,
    acts: [['view:rotor', 'Close up'], ['view:side', 'Side'], ['view:top', 'Top'], ['mom:1', 'Torque'], ['mom:0', 'No torque']],
    x: '<b>Coaxial</b>: two counter-rotating rotors on concentric shafts. All engine power goes into lift. No tail rotor means no sideways push and no tail rotor to lose.',
    q: { q: 'What is typical of a coaxial helicopter?', a: ['Concentric shafts turning in opposite directions', 'Two masts tilted outward', 'A long synchronising shaft along the cabin', 'A tail rotor driven by its own engine'], c: 0, why: 'One shaft turns inside the other.' } },
  { t: 'Fresh air for the lower rotor', s: 'Why two rotors share one circle so well', labels: ['Fresh air from outside', 'Lower rotor', 'Upper rotor'], set: { id: 'coax', air: true, view: 'side' },
    b: `<p>Blue air has gone through the upper rotor. Its stream gets <b>narrower</b> on the way down, so it covers only the inner part of the lower rotor.</p><ul><li>Around it the lower rotor pulls in <b>fresh air</b> (green).</li><li>That softens the loss. In the hover a coaxial pair needs about as much power as one single rotor with the same total blade area, or even slightly less.</li></ul>`,
    acts: [['air:1', 'Air'], ['air:0', 'No air'], ['view:side', 'Side'], ['view:front', 'Front'], ['kt:0', 'Hover'], ['kt:60', '60 kt']],
    x: 'The lower rotor works partly in the <b>downwash</b> of the upper one. The <b>contracting wake</b> leaves it an outer ring of fresh air. NASA found about <b>5% less</b> hover power than for an equal single rotor.',
    q: { q: 'Why does the lower rotor of a coaxial pair still find fresh air in the hover?', a: ['The wake of the upper rotor contracts', 'The upper rotor blows air upward', 'It turns in the same direction', 'The fuselage sucks air in'], c: 0, why: 'The stream below a hovering rotor becomes narrower and faster.' } },
  { t: 'Turning with torque', s: 'Pedals on a coaxial helicopter', labels: ['Lower rotor', 'Upper rotor', 'From the lower rotor', 'From the upper rotor'], set: { id: 'coax', ctl: 'yaw', kraft: true, mom: true, view: 'front' },
    b: `<p>Right pedal: the lower rotor gets <b>more</b> blade pitch, the upper rotor <b>less</b>. Total thrust stays the same.</p><ul><li>The lower rotor now takes more torque. It turns counter-clockwise, so it pushes the nose to the <b>right</b>.</li><li>Thrust now: lower ${VAL('t0')}, upper ${VAL('t1')}.</li></ul>`,
    acts: [['ctl:yaw', 'Right pedal'], ['ctl:', 'Pedals neutral'], ['view:front', 'Front'], ['view:top', 'Top'], ['view:rotor', 'Close up']],
    x: 'Coaxial, <b>yaw</b>: <b>differential collective</b>, more on one rotor and less on the other. The nose follows the <b>difference in torque</b>.',
    q: { q: 'How does a coaxial helicopter yaw in the hover?', a: ['More collective on one rotor, less on the other', 'One disc tilts forward, the other back', 'With a small tail rotor', 'By speeding up one rotor'], c: 0, why: 'Thrust stays the same, but the torques no longer cancel.' } },
  { t: 'When the pedals turn around', s: 'Autorotation and low power', labels: ['Lower rotor', 'Upper rotor', 'From the lower rotor', 'From the upper rotor'], set: { id: 'coax', kt: 60, pw: 0, umk: false, ctl: 'yaw', mom: true, view: 'front' },
    b: `<p>Engine power ${VAL('pw')}. Right pedal: the nose goes ${VAL('nase')}.</p>${CV('gier', 'Yaw effect of the pedal against power')}<ul><li>In autorotation the <b>air</b> drives the rotors. More blade pitch takes more energy from this air, and the torque difference points the <b>other way</b>.</li><li>A <b>reverser</b> in the controls swaps the pedal effect at low collective.</li></ul>`,
    acts: [['pw:1', '100% power'], ['pw:0.5', '50%'], ['pw:0.2', '20%'], ['pw:0', 'Autorotation'], ['umk:0', 'No reverser'], ['umk:1', 'With reverser']],
    x: 'Yaw by <b>differential collective</b> fades at low power and <b>reverses in autorotation</b>. Helicopters that use it need a control reverser, and fins with <b>rudders</b> help at speed.',
    q: { q: 'Yaw control by differential collective, no reverser fitted. What happens in autorotation?', a: ['The pedals work the wrong way round', 'The pedals work twice as well', 'Nothing changes', 'The rotors stop'], c: 0, why: 'The torque difference changes its sign when the air drives the rotor.' } },
  { t: 'Keep the blades apart', s: 'The gap gets smaller with speed', labels: ['Gap'], set: { id: 'coax', kt: 0, gap: true, scheibe: true, view: 'front' },
    b: `<p>The hubs are 1.40 m apart. In flight the blades flap up and down, and the smallest gap between the tips shrinks to ${VAL('gap')} at ${VAL('kt')}.</p>${CV('spalt', 'Smallest gap between the blade tips against airspeed')}<ul><li>On each side one rotor has its advancing blade and the other its retreating blade. They flap in opposite directions.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:40', '40 kt'], ['kt:80', '80 kt'], ['kt:140', '140 kt'], ['view:front', 'Front'], ['view:rotor', 'Close up']],
    x: 'Coaxial helicopters need a large <b>rotor spacing</b> so that the blades never meet. Hard manoeuvres at high speed use up the margin.',
    q: { q: 'Why are the two rotors of a coaxial helicopter mounted so far apart?', a: ['So that flapping blades do not touch', 'To make room for the engines', 'To let the pilot see upward', 'To raise the rotor speed'], c: 0, why: 'Flapping brings the tips closer together, most of all in fast flight and in turns.' } },
  { g: 'Intermeshing: K-MAX' },
  { t: 'Blades like gear teeth', s: 'Two masts side by side', labels: ['Right rotor', 'Left rotor', 'Blade clearance'], set: { id: 'mesh', naht: true, view: 'rotor', rate: 30 },
    b: `<p>The two hubs are only about 1.3 m apart. Each blade sweeps right <b>over the hub</b> of the other rotor. Clearance now: ${VAL('naht')}.</p><ul><li>When the blades of one rotor point sideways, those of the other point fore and aft.</li><li>One gearbox drives both masts, so the timing is fixed.</li></ul>`,
    acts: [['view:rotor', 'Close up'], ['view:top', 'Top'], ['view:front', 'Front'], ['rate:30', 'Very slow'], ['rate:12', 'Slow']],
    x: 'The intermeshing layout is also called <b>synchropter</b> or Flettner system, after Anton Flettner. The two-blade rotors run <b>90°</b> out of step.',
    q: { q: 'Why do the blades of an intermeshing helicopter not collide?', a: ['One gearbox keeps them in fixed timing and the masts are tilted', 'The rotors turn at different speeds', 'The rotors are stacked 1.4 m apart', 'The pilot corrects the timing with the pedals'], c: 0, why: 'Fixed timing and tilted masts let each blade pass above the other hub.' } },
  { t: 'If the timing were wrong', s: 'Try it yourself', labels: ['Blade clearance'], set: { id: 'mesh', naht: true, ph: 90, view: 'rotor', rate: 30 },
    b: `<p>Turn one rotor against the other. Timing error: ${VAL('ph')}. Smallest clearance in one turn: ${VAL('nahtm')}.</p>${CV('naht', 'Smallest clearance between the blades against timing error')}<ul><li>Tap the diagram to choose any error.</li></ul>`,
    acts: [['ph:90', 'Correct'], ['ph:60', '30° wrong'], ['ph:40', '50° wrong'], ['ph:0', '90° wrong'], ['view:rotor', 'Close up'], ['view:top', 'Top']],
    x: 'Intermeshing and tandem rotors <b>must stay synchronised</b>. The drive between them is built so that it can never slip.',
    q: { q: 'Which two layouts depend on exact blade timing between the rotors?', a: ['Tandem with overlap and intermeshing', 'Coaxial and single rotor', 'Single rotor and tandem', 'Only the coaxial'], c: 0, why: 'Their discs cut through each other. Coaxial rotors are separated in height.' } },
  { t: 'Thrust that points outward', s: 'Tilted masts', labels: ['Upward part', 'Side part'], set: { id: 'mesh', kraft: true, teil: true, view: 'front' },
    b: `<p>Each mast leans outward by <b>12.5°</b>. The thrust leans with it.</p><ul><li>Green: the part that lifts, ${VAL('hoch')} of the thrust.</li><li>Red: the part that points sideways. Left and right <b>cancel</b>.</li></ul>`,
    acts: [['teil:1', 'Split up'], ['teil:0', 'Thrust only'], ['view:front', 'Front'], ['view:behind', 'Behind']],
    x: 'Lifting part = thrust × <b>cos 12.5°</b> = 97.6%. The tilt costs only about <b>2.4%</b> of the thrust, but it makes the meshing possible.',
    q: { q: 'Two rotors with masts tilted 12.5° outward. What happens to the sideways parts of the thrust?', a: ['They cancel each other', 'They push the helicopter to the right', 'They hold the nose straight', 'They double the lift'], c: 0, why: 'They are equal and point in opposite directions.' } },
  { t: 'Steering the K-MAX', s: 'Torque, cyclic and rudder together', labels: ['Right rotor', 'Left rotor'], set: { id: 'mesh', ctl: 'yaw', kraft: true, mom: true, view: 'front' },
    b: `<p>Right pedal: the <b>left</b> rotor (counter-clockwise) gets more pitch, the right rotor less. The torque difference turns the nose right.</p><ul><li>At the same time the left disc tilts forward and the right disc aft.</li><li>At low power the torque effect fades, as on the coaxial. The K-MAX has a <b>reverser</b> and a rudder.</li></ul>`,
    acts: [['ctl:yaw', 'Right pedal'], ['ctl:pitch', 'Nose down'], ['ctl:roll', 'Roll right'], ['view:front', 'Front'], ['view:top', 'Top'], ['view:rotor', 'Close up']],
    x: 'Intermeshing, <b>yaw</b>: mainly <b>differential collective</b>, supported by differential fore and aft cyclic. Pitch and roll: both discs tilt the same way.',
    q: { q: 'Right pedal in a K-MAX in the hover. Which rotor gets more collective pitch?', a: ['The left rotor, which turns counter-clockwise', 'The right rotor, which turns clockwise', 'Both the same', 'Neither, only the rudder moves'], c: 0, why: 'More torque on a counter-clockwise rotor turns the fuselage clockwise, to the right.' } },
  { t: 'Small flaps move big blades', s: 'Servo flaps', labels: ['Servo flap'], set: { id: 'mesh', klappe: true, ctl: 'up', view: 'klappe', rate: 60 },
    b: `<p>Behind each blade sits a small <b>servo flap</b>. The pilot moves only this flap. The air then twists the whole blade to a new pitch.</p><ul><li>Flap trailing edge <b>up</b>: it presses the rear of the blade down, the nose of the blade comes up, more lift.</li><li>That takes so little force that the K-MAX needs <b>no hydraulics</b>.</li></ul>`,
    acts: [['view:klappe', 'At the flap'], ['view:rotor', 'All blades'], ['ctl:up', 'More pitch'], ['ctl:', 'Neutral']],
    x: '<b>Servo flap</b>: aerodynamic help for the pilot. On other helicopters a swashplate and pitch links turn the blade at its root, usually with hydraulic actuators.',
    q: { q: 'What does a servo flap on a rotor blade do?', a: ['It uses the airflow to change the pitch of the blade', 'It brakes the rotor after landing', 'It adds lift like a wing flap for landing', 'It balances the blade'], c: 0, why: 'The flap twists the blade, and the blade makes the lift.' } },
  { t: 'Approach only from the front', s: 'Low blades at the sides', labels: ['Blade tip'], set: { id: 'mesh', gnd: true, man: 'side', scheibe: true, view: 'front' },
    b: `<p>The tilted masts bring the blades down at the sides. At the side the tips pass at about ${VAL('spitze')}, and <b>lower</b> when the blades flap or droop. A person with a raised arm reaches over 2.1 m.</p><ul><li>In front of the nose the blades are much higher.</li></ul>`,
    acts: [['man:front', 'From the front'], ['man:side', 'From the side'], ['view:front', 'Front'], ['view:side', 'Side']],
    x: 'Intermeshing: approach <b>from the front</b>, in view of the pilot, never from the side. Tandem: the <b>front</b> rotor is the low one, so approach from the side or rear as briefed by the crew.',
    q: { q: 'Where are the blades of an intermeshing helicopter lowest?', a: ['At the left and right side', 'In front of the nose', 'Behind the tail', 'Equal all round'], c: 0, why: 'Both masts lean outward, so each disc is lowest on its outer side.' } },
  { g: 'Side by side' },
  { t: 'Same command, four answers', s: 'Watch all four at once', labels: ['UH-60L', 'CH-47F', 'Ka-32', 'K-MAX'], set: { id: 'quad', ctl: 'yaw', kraft: true, view: 'front' },
    b: `<p>All pilots give the same command. The stick and pedals feel the same, the rotors do different things.</p><table class="res"><tr><td></td><td><b>Pitch</b></td><td><b>Yaw</b></td></tr><tr><td>Single</td><td>disc tilts</td><td>tail rotor</td></tr><tr><td>Tandem</td><td>diff. collective</td><td>diff. lateral cyclic</td></tr><tr><td>Coaxial</td><td>both discs tilt</td><td>diff. collective</td></tr><tr><td>Intermesh.</td><td>both discs tilt</td><td>diff. collective + cyclic</td></tr></table>`,
    acts: CTLS.concat([['view:front', 'Front'], ['view:top', 'Top']]),
    x: 'Remember: <b>differential collective</b> pitches the <b>tandem</b> but yaws the <b>coaxial</b> and the <b>intermeshing</b> helicopter.',
    q: { q: 'On which layout does differential collective control pitch?', a: ['Tandem', 'Coaxial', 'Intermeshing', 'Single rotor'], c: 0, why: 'Only on the tandem are the rotors one behind the other.' } },
  { t: 'No sideways push', s: 'Drift and dissymmetry', labels: ['Advancing side', 'Tail rotor thrust'], set: { id: 'coax', kt: 80, spitze: true, view: 'top' },
    b: `<p>The arrows mark the <b>advancing side</b>, where the blade moves with the flight. At ${VAL('kt')} a pair has one advancing side on the left and one on the right.</p><ul><li>What one rotor does to the left, the other does to the right.</li><li>A single rotor has it only on one side. In the hover its tail rotor also <b>pushes</b> it sideways.</li></ul>`,
    acts: [['muster:coax', 'Ka-32'], ['muster:tandem', 'CH-47F'], ['muster:mesh', 'K-MAX'], ['muster:single', 'UH-60L'], ['kt:0', 'Hover'], ['kt:80', '80 kt']],
    x: 'Without a tail rotor there is no <b>translating tendency</b> (tail rotor drift) and no loss of tail rotor effectiveness. In a pair, dissymmetry of lift <b>balances out</b> left to right.',
    q: { q: 'Which effect does NOT occur on a coaxial helicopter?', a: ['Tail rotor drift (translating tendency)', 'Downwash', 'Blade flapping', 'Vortex ring state'], c: 0, why: 'There is no tail rotor thrust that could push it sideways.' } },
  { t: 'Power in the hover', s: 'Where the power goes', labels: ['UH-60L', 'CH-47F', 'Ka-32', 'K-MAX'], set: { id: 'quad', scheibe: true, kt: 0, view: 'top' },
    b: `<p>Each at its highest mass without a load on the hook. Three things use power: pushing air down, blade drag and the tail rotor.</p>${CV('teil', 'Hover power per tonne in parts for four helicopters')}<ul><li>Only the UH-60L pays for a tail rotor.</li><li>The K-MAX has a light load per square metre of disc: ${VAL('dlm')} against ${VAL('dls')} on the UH-60L.</li></ul>`,
    acts: [['view:top', 'Top'], ['view:front', 'Front'], ['scheibe:1', 'Discs'], ['scheibe:0', 'No discs']],
    x: 'A <b>tail rotor</b> takes roughly <b>5 to 15%</b> of the power in the hover. Twin rotors put that into lift, but lose some of it again through <b>interference</b> between the rotors.',
    q: { q: 'What eats up part of the power a twin-rotor helicopter saves on the tail rotor?', a: ['Interference between the two rotors', 'The rudder', 'A larger tail rotor', 'Lower tip speed'], c: 0, why: 'Where the discs overlap, one rotor works in the downwash of the other.' } },
  { t: 'Power in fast flight', s: 'From the hover to top speed', labels: ['UH-60L', 'CH-47F', 'Ka-32', 'K-MAX'], set: { id: 'quad', kt: 0, sweep: true, view: 'front' },
    b: `<p>All four accelerate together. Speed now: ${VAL('kts')}. Each label shows when its helicopter has reached its top speed in the model.</p>${CV('pow', 'Power per tonne against airspeed for four helicopters')}<ul><li>Tap the diagram to choose a speed.</li></ul>`,
    acts: [['sweep:1', 'Run again'], ['kt:0', 'Hover'], ['kt:70', '70 kt'], ['kt:100', '100 kt'], ['kt:140', '140 kt'], ['kt:160', '160 kt']],
    x: 'The tall mast of the <b>coaxial</b> and the two pylons of the <b>intermeshing</b> layout make drag. The K-MAX stops at <b>100 kt</b>. It is a lifter, not a traveller.',
    q: { q: 'Why is a K-MAX slow compared with the others?', a: ['It is built for lifting: large light rotors and high drag', 'Its rotors turn in the same direction', 'It has too little disc area', 'It has no engine power in cruise'], c: 0, why: 'Low disc loading helps in the hover, not at speed.' } },
  { t: 'Which one for which job', s: 'The four in one table', labels: ['UH-60L', 'CH-47F', 'Ka-32', 'K-MAX'], set: { id: 'quad', kt: 0, view: 'front' },
    b: `<table class="res"><tr><td>Single</td><td>Simple and light, good at speed. Pays for a tail rotor.</td></tr><tr><td>Tandem</td><td>Long cabin, large CG range, heavy loads. Long and complex drive.</td></tr><tr><td>Coaxial</td><td>Very compact, no wind side to fear. Tall mast with high drag, blade spacing.</td></tr><tr><td>Intermesh.</td><td>Superb lifter for its size: the K-MAX hooks up 2,722 kg and weighs 2,334 kg empty. Slow, low blades at the sides.</td></tr></table>`,
    acts: [['muster:quad', 'All four'], ['muster:single', 'UH-60L'], ['muster:tandem', 'CH-47F'], ['muster:coax', 'Ka-32'], ['muster:mesh', 'K-MAX']],
    x: 'Every layout solves the <b>torque</b> problem. They differ in <b>size, CG range, drag and complexity</b>. Rotors side by side on wing tips are covered in the Tiltrotor model.',
    q: { q: 'A ship with a small deck and changing wind needs a helicopter. Which layout suits it best?', a: ['Coaxial', 'Tandem', 'Single rotor with a long tail boom', 'Side by side'], c: 0, why: 'Compact and without a tail rotor that reacts to crosswind.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
// Antworten der Lektionsfragen stehen oben richtig zuerst und werden hier fest gemischt
lessonItems.forEach((l, i) => { const q = l.q, k = [2, 0, 3, 1][i % 4], a = q.a.slice(), r = a.shift(); a.splice(k, 0, r); q.a = a; q.c = k; });
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'rotor-configurations', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }
const proz = x => Math.round(x * 100) + '%', t1 = i => CN && CN.T1 && CN.T1[i] ? kn(CN.T1[i]) : '';
const naseV = () => { const w = pedalW(S.id); return Math.abs(w) < 0.12 ? 'almost nowhere' : w > 0 ? 'right, as it should' : 'left, the wrong way'; };
function lesVal(k) {
  const c = CN; if (!c) return '';
  switch (k) {
    case 'kt': return Math.round(c.kt) + ' kt'; case 'kts': return S.kt + ' kt'; case 'tt': return kn(c.Tt || 0); case 'ptail': return proz(c.Pt * 1.04 / zustand('single', 0).P); case 't0': return t1(0); case 't1': return t1(1); case 'ovl': return proz(ueberlapp(HD.tandem)); case 'sep': return '1.40 m'; case 'pw': return proz(S.pw); case 'nase': return naseV(); case 'gap': return spalt(S.kt).toFixed(2) + ' m';
    case 'naht': return NAHT.ok ? NAHT.d.toFixed(2) + ' m' : 'none, collision'; case 'nahtm': { const d = merk('nm' + S.ph, () => meshMin(S.ph)); return d < 0.05 ? 'none' : d.toFixed(2) + ' m'; } case 'ph': return Math.abs(S.ph - 90) + '°'; case 'hoch': return (schubS() * 100).toFixed(1) + '%'; case 'spitze': return spitzeH().toFixed(1) + ' m'; case 'dlm': return Math.round(dichteP(HD.mesh)) + ' kg/m²'; case 'dls': return Math.round(dichteP(HD.single)) + ' kg/m²';
  } return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { if (e.offsetParent === null) return; const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) { if (k < 0) { S.les = false; return; } quizOff(); setzen(lessonItems[k].set); S.les = true; go(S.view, !lastAnchor); syncUi(); }
// Knöpfe: view, kt, ctl, muster, pw (Leistung), ph (Versatz), cg, man, rate, sweep und Schalter 1/0
const SCHALT = ['kraft', 'air', 'scheibe', 'dreh', 'mom', 'teil', 'umk', 'spitze'];
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  switch (k) {
    case 'view': go(v); break; case 'kt': S.kt = n; S.sweep = false; if (S.spitze) S.kraft = n === 0 && S.id === 'single'; go(S.view); break; case 'ctl': S.ctl = v; PHASE = 0; S.play = true; break; case 'pw': S.pw = n; if (!S.ctl) S.ctl = 'yaw'; PHASE = 0; S.play = true; break; case 'ph': S.ph = n; break; case 'cg': S.cg = n; break; case 'man': S.man = v; PHASE = 0; S.play = true; break; case 'rate': S.rate = n; break;
    case 'sweep': S.sweep = true; S.kt = 0; swK = 0; S.play = true; break;
    case 'muster': S.id = v; if (v !== 'quad') S.kt = Math.min(S.kt, HD[v].vne); if (S.spitze) S.kraft = S.kt === 0 && v === 'single'; luftRes(); go(S.view, true); break;
    default: if (SCHALT.includes(k)) { S[k] = v === '1'; luftRes(); if (k === 'umk') PHASE = 0; }
  }
  syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  switch (k) { case 'view': case 'man': return S[k] === v; case 'ctl': return (S.ctl || '') === v; case 'kt': return S.kt === n && !S.sweep; case 'pw': case 'ph': case 'cg': case 'rate': return S[k] === n; case 'sweep': return !!S.sweep; case 'muster': return S.id === v; default: if (SCHALT.includes(k)) return !!S[k] === (v === '1'); } return false;
}
