// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Zustand und Ansicht ein.
const LESSONS = [
  { g: 'From the engine to the rotor' },
  { t: 'Why a gearbox?', s: 'From 20,900 to 258 turns a minute', labels: ['Engine', 'Main gearbox', 'Main rotor'],
    set: { mode: 'air', heli: 'uh60', view: 'all' },
    b: `<p>This is a UH-60 Black Hawk with a glass skin. Its engines turn at <b>20,900 rpm</b>. The rotor needs <b>258 rpm</b>. The main gearbox between them does the rest.</p>
<ul><li>The rotor must turn slowly, or the blade tips would reach the speed of sound.</li><li>A turbine must turn fast to be small and light.</li><li>The gearbox slows the rotation by a factor of <b>81</b> and turns the drive from horizontal to vertical.</li><li>It also drives the tail rotor, the generators and the hydraulic pumps.</li></ul>`,
    acts: [['view:roof', 'Look at the gearbox'], ['view:all', 'Whole helicopter'], ['view:tail', 'Look at the tail']],
    x: 'The main gearbox (MGB) reduces the engine speed to rotor speed, changes the direction of the drive, joins the engines, and drives the tail rotor and the accessories.',
    q: { q: 'What is the main task of the main gearbox?', a: ['To reduce the engine speed to rotor speed and turn the drive to the mast', 'To increase the engine speed', 'To store energy for autorotation', 'To change the pitch of the blades'], c: 0, why: 'Engines are light when they turn fast, rotors must turn slowly. The gearbox connects the two.' } },
  { t: 'Three steps down', s: 'The real gearbox, cut open', labels: ['Input module', 'Main bevel gear', 'Planetary stage'],
    set: { mode: 'box', view: 'all' },
    b: `<p>The housing is cut open. Follow the arrows from the left engine: three pairs of gears, each one slower than the one before.</p>
<ul><li><b>Input module</b>, 22 on 80 teeth: 20,900 to 5,750 rpm.</li><li><b>Main bevel gear</b>, 17 on 81 teeth: 5,750 to 1,207 rpm.</li><li><b>Planetary stage</b>, 62, 83 and 228 teeth: 1,207 to 258 rpm.</li><li>Orange turns with the engine, blue with the rotor, green goes to the tail. Every gear in the power path has its real number of teeth.</li></ul>`,
    acts: [['view:input', '1 Input module'], ['view:main', '2 Main bevel gear'], ['view:plan', '3 Planetary stage'], ['view:all', 'Whole gearbox']],
    x: 'Reduction of a gear pair = teeth of the driven gear ÷ teeth of the driving gear. Stages multiply: 3.64 × 4.76 × 4.68 = 81.',
    q: { q: 'A pinion with 20 teeth drives a gear with 80 teeth. The pinion turns at 6,000 rpm. How fast is the gear?', a: ['1,500 rpm', '24,000 rpm', '3,000 rpm', '6,000 rpm'], c: 0, why: '80 ÷ 20 = 4. The gear turns four times slower: 6,000 ÷ 4 = 1,500 rpm.' } },
  { t: 'Slow and strong', s: 'Speed falls, torque grows', labels: ['Engine shaft', 'Main rotor shaft', 'Main bevel gear'],
    set: { mode: 'box', view: 'all', coll: 1 },
    b: `<p>Power hardly changes on its way through the gearbox. But <b>power = torque × speed</b>. So when the speed falls 81 times, the torque grows 81 times.</p>
<ul><li>Look at the values: a thin shaft is enough at the engine, the mast is as thick as a fence post.</li><li>Raise and lower the collective: the speed stays, the torque follows the power.</li><li>Friction costs only about <b>2.5 %</b>. That is still about 50 kW of heat, and the oil has to carry it away.</li></ul>`,
    acts: [['coll:0.2', 'Low collective'], ['coll:0.6', 'Cruise'], ['coll:1', 'Full power'], ['view:mast', 'Look at the mast']],
    x: 'Power = torque × angular speed. At constant rotor speed, torque is a direct measure of power. This is why pilots set power with the torquemeter.',
    q: { q: 'A gearbox reduces the speed to one tenth. Friction is ignored. What happens to the torque?', a: ['It becomes ten times larger', 'It becomes ten times smaller', 'It stays the same', 'It falls to zero'], c: 0, why: 'The power stays the same, so torque must grow by the factor by which the speed falls.' } },
  { t: 'Round the corner', s: 'Bevel gears join two engines', labels: ['Combining pinion', 'Main bevel gear', 'Tail take-off'],
    set: { mode: 'box', view: 'main' },
    b: `<p>Two pinions, one from each engine, push the same large gear. Here the power of both engines is <b>joined</b> and turned from almost horizontal to vertical.</p>
<ul><li><b>Bevel gears</b> have teeth on a cone. They connect shafts that meet at an angle.</li><li>The teeth are curved: <b>spiral bevel</b>. Several teeth share the load, so the gear runs smoother, quieter and can carry more.</li><li>A second ring of teeth on top of the same gear drives the <b>tail take-off</b>. So the tail rotor is always geared to the main rotor.</li></ul>`,
    acts: [['view:main', 'The mesh'], ['view:top', 'From above'], ['view:tailout', 'Tail take-off'], ['view:all', 'Whole gearbox']],
    x: 'Bevel gears change the direction of the drive. Spur gears connect parallel shafts. In a twin the engines are joined in the main gearbox, behind their freewheels.',
    q: { q: 'Which gears change the direction of a shaft drive by an angle?', a: ['Bevel gears', 'Spur gears', 'Planet gears', 'Ring gears'], c: 0, why: 'Bevel gears have conical teeth and connect shafts that meet at an angle. Spur gears need parallel shafts.' } },
  { t: 'The planetary stage', s: 'Sun, planets, ring and carrier', labels: ['Sun gear', 'Planet gear', 'Ring gear', 'Carrier'],
    set: { mode: 'epi', view: 'all', hold: 'ring' },
    b: `<p>The last step, seen from above. The <b>sun</b> in the middle drives. The <b>ring</b> outside is bolted to the housing. The <b>planets</b> must roll along inside the ring and take their <b>carrier</b> along. The carrier turns the mast.</p>
<ul><li>Watch the red marks: the sun turns 4.68 times for one turn of the carrier.</li><li>Release the ring: it simply runs backwards and the carrier stops. No torque reaches the mast.</li><li>Hold the carrier instead: the ring turns the wrong way round.</li></ul>`,
    acts: [['hold:ring', 'Ring fixed (normal)'], ['hold:free', 'Ring released'], ['hold:car', 'Carrier held'], ['view:mesh', 'Look at the teeth']],
    x: 'Epicyclic gearbox of a helicopter: sun = input, ring = fixed, planet carrier = output to the mast. Ratio = 1 + ring ÷ sun = 1 + 228 ÷ 62 = 4.68.',
    q: { q: 'In the planetary stage of a main gearbox, which part turns the main rotor shaft?', a: ['The planet carrier', 'The ring gear', 'The sun gear', 'One of the planets'], c: 0, why: 'The sun drives, the ring is fixed. The planets roll in the ring and take the carrier along.' } },
  { t: 'Five share the load', s: 'Why the last stage is planetary', labels: ['Sun gear', 'Planet gear'],
    set: { mode: 'epi', view: 'mesh', hold: 'ring' },
    b: `<p>The last stage carries the largest torque. With two normal gears, one single tooth contact would have to take it all. Here <b>five planets</b> push at the same time.</p>
<ul><li>Each contact at the sun carries only a <b>fifth</b> of the load. The teeth can be small and the gearbox light.</li><li>The five forces lie around the sun and <b>balance</b> each other. Nothing pushes the shaft sideways.</li><li>Input and output lie on the <b>same axis</b>. The mast can pass right through the middle.</li></ul>`,
    acts: [['view:mesh', 'The teeth'], ['view:all', 'All five planets'], ['mode:box/plan', 'In the gearbox']],
    x: 'Advantages of epicyclic gears: large reduction in a small, light package, load shared by several planets, input and output on one axis. Disadvantage: many parts.',
    q: { q: 'What is an advantage of a planetary (epicyclic) reduction gear?', a: ['The load is shared by several planet gears', 'It needs no lubrication', 'It needs only two gears', 'It can only be used at low torque'], c: 0, why: 'Several planets carry the torque together, so the stage is compact and light for its strength.' } },
  { t: 'What carries the helicopter', s: 'The lift does not go through the gears', labels: ['Rotor lift', 'Thrust bearing', 'Mounting foot'],
    set: { mode: 'box', view: 'lift', lift: true },
    b: `<p>In flight the whole helicopter hangs on the rotor shaft. The pink arrows show the way of this force.</p>
<ul><li>From the hub down the <b>shaft</b>, through a <b>thrust bearing</b> into the <b>housing</b>, and through the mounting feet into the roof of the cabin.</li><li>The gears carry only <b>torque</b>, not the weight.</li><li>The housing also takes the reaction torque of the rotor. It wants to turn the fuselage the other way, and the tail rotor stops that.</li><li>Many helicopters hang the gearbox on struts with rubber or metal laminate mounts, to keep the vibration away from the cabin.</li></ul>`,
    acts: [['lift:1', 'Show the lift'], ['lift:0', 'Show the power'], ['view:thrust', 'Thrust bearing'], ['view:lift', 'Whole way']],
    x: 'Rotor lift and hub moments go through the mast bearings into the gearbox housing or a separate mast support, then into the airframe. The gears see only torque.',
    q: { q: 'How does the rotor lift reach the fuselage in this helicopter?', a: ['Through the mast bearing and the gearbox housing', 'Through the teeth of the planetary gears', 'Through the tail drive shaft', 'Through the swashplate'], c: 0, why: 'A thrust bearing passes the lift from the shaft to the housing, which is bolted to the airframe.' } },

  { g: 'Freewheels and clutches' },
  { t: 'The freewheel', s: 'It drives in one direction only', labels: ['Engine side', 'Rotor side'],
    set: { mode: 'fw', view: 'sprag' },
    b: `<p>Between engine and gearbox sits a <b>freewheel</b>. The outer ring (orange) belongs to the engine, the inner one (blue) to the rotor. Stop the engine and watch the red marks.</p>
<ul><li>The engine pushes: the small <b>sprags</b> tilt upright. They are a little taller than the gap, so they jam and the two rings turn as one.</li><li>The engine becomes slower than the rotor: the sprags lie down and let go. The rotor turns on alone.</li><li>No lever, no pilot, no delay. It happens <b>by itself</b>.</li></ul>`,
    acts: [['e1:0', 'Engine fails'], ['e1:1', 'Engine runs again'], ['view:sclose', 'Look at the sprags'], ['view:sprag', 'Whole freewheel']],
    x: 'The freewheel (free-wheeling unit, overrunning clutch) disconnects the engine automatically as soon as the engine turns slower than the rotor. Without it autorotation would be impossible.',
    q: { q: 'When does the freewheeling unit disconnect the engine from the rotor?', a: ['As soon as the engine drive turns slower than the rotor drive', 'When the pilot pulls the rotor brake', 'When the rotor turns slower than the engine', 'Only on the ground'], c: 0, why: 'It transmits torque only from the engine to the rotor. If the engine falls behind, it lets go by itself.' } },
  { t: 'Sprags or rollers', s: 'Two ways to jam', labels: ['Sprag type', 'Roller type', 'Engine side', 'Rotor side'],
    set: { mode: 'fw', view: 'all' },
    b: `<p>Left the sprag type of a Robinson R44, right the ramp and roller type of the Black Hawk. They do the same job.</p>
<ul><li><b>Sprag</b>: shaped like a flat figure 8. Upright it is taller than the gap.</li><li><b>Ramp and roller</b>: round rollers lie on ramps. Driving rolls them into the <b>narrow</b> end, where they jam. Overrunning rolls them back to the wide end.</li><li>Small springs keep all parts ready, so they catch at once.</li></ul>`,
    acts: [['e1:0', 'Engine fails'], ['e1:1', 'Engine runs again'], ['view:rclose', 'Look at the rollers'], ['view:sclose', 'Look at the sprags']],
    x: 'Both types need no control. A freewheel needs lubrication, above all while it overruns, for example in a long autorotation.',
    q: { q: 'What locks a ramp and roller freewheel when the engine drives?', a: ['The rollers are wedged in the narrow end of the ramps', 'Oil pressure pushes the rollers out', 'An electric magnet', 'The pilot’s clutch lever'], c: 0, why: 'The driving ring carries the rollers into the narrow part of the gap. The harder it drives, the harder they jam.' } },
  { t: 'One engine fails', s: 'The other one carries on', labels: ['Freewheel', 'Input module'],
    set: { mode: 'box', view: 'all', coll: 0.6, e1: false },
    b: `<p>The left engine has failed. Its orange parts stop, the blue shaft right next to them keeps turning. Between them the freewheel has let go.</p>
<ul><li>Each engine has <b>its own</b> freewheel. The dead engine is not dragged along.</li><li>The right engine takes over the load. One engine may give more than half of the total for a limited time.</li><li>If the collective asks for more than one engine can give, the <b>rotor speed falls</b>. Lower the collective.</li></ul>`,
    acts: [['e1:0', 'Left engine fails'], ['coll:0.9', 'Too much collective'], ['coll:0.5', 'Lower the collective'], ['e1:1', 'Left engine back'], ['view:free', 'Look at the freewheel']],
    x: 'CS-29 requires for each engine a unit that automatically disconnects it from the main and auxiliary rotors if that engine fails.',
    q: { q: 'In a twin-engine helicopter one engine seizes in flight. What prevents it from stopping the rotor?', a: ['The freewheel of that engine', 'The rotor brake', 'The planetary gear', 'The torquemeter'], c: 0, why: 'Every engine drives through its own freewheel. The rotor side overruns the dead engine.' } },
  { t: 'Autorotation', s: 'Now the rotor drives the gearbox', labels: ['Main rotor', 'Tail drive shaft', 'Main gearbox'],
    set: { mode: 'air', heli: 'uh60', view: 'all', e1: false, e2: false, coll: 0 },
    b: `<p>Both engines have stopped and the collective is down. The air flows up through the rotor and keeps it turning. The violet arrows run the other way: from the rotor into the gearbox.</p>
<ul><li>Main rotor, gearbox, <b>tail rotor</b>, hydraulic pumps and generators are all on the rotor side of the freewheels. They keep turning.</li><li>So the pilot still has yaw control and hydraulics.</li><li>Raise the collective and watch the rotor speed: without an engine it falls within seconds.</li></ul>`,
    acts: [['coll:0', 'Collective down'], ['coll:0.6', 'Collective up'], ['eng:1', 'Both engines on'], ['eng:0', 'Both engines fail'], ['view:tail', 'Look at the tail']],
    x: 'The tail rotor is driven from the main gearbox, behind the freewheel. It is therefore always turned by the main rotor, also in autorotation.',
    q: { q: 'What drives the tail rotor during autorotation?', a: ['The main rotor through the main gearbox', 'The engine at idle', 'An electric motor', 'Nothing, it only windmills'], c: 0, why: 'Main and tail rotor are permanently geared together on the rotor side of the freewheels.' } },
  { t: 'The needles split', s: 'What you see in the cockpit', labels: ['Engine side', 'Rotor side'],
    set: { mode: 'fw', view: 'roller', e1: false, coll: 0 },
    b: `<p>The dual tachometer shows engine and rotor speed on one dial. With power on, both needles lie on top of each other.</p>
<ul><li><b>Needles joined</b>: the freewheel is locked, the engine drives.</li><li><b>Needles split</b>: the engine needle falls, the rotor needle stays. The freewheel overruns.</li><li>For an engine restart or a power recovery, the needles come together again first. Then the freewheel takes up the torque.</li><li>In normal flight the engine needle can never be <b>above</b> the rotor needle. If it is, the drive is slipping or broken.</li></ul>`,
    acts: [['e1:0', 'Engine fails'], ['e1:1', 'Power recovery'], ['view:rclose', 'Look at the rollers'], ['view:roller', 'Whole freewheel']],
    x: 'Rotor speed above engine speed = freewheel overrunning, for example in autorotation. Check after engine start and in the autorotation check that the needles split.',
    q: { q: 'The engine needle and the rotor needle split, and the rotor speed is higher. What does this mean?', a: ['The freewheel is overrunning', 'The rotor brake is on', 'The clutch slips under power', 'The gearbox has lost its oil'], c: 0, why: 'The engine side is slower than the rotor side, so the freewheel has disconnected.' } },
  { t: 'The belt clutch', s: 'Starting a piston helicopter', labels: ['Engine sheave', 'Upper sheave', 'V-belts'],
    set: { mode: 'air', heli: 'r44', view: 'belt', belt: false },
    b: `<p>A piston engine cannot start with the heavy rotor attached. In the Robinson R44 the <b>V-belts</b> hang loose during the start. Then an electric actuator pushes the upper sheave away and tightens them.</p>
<ul><li>First the belts <b>slip</b> and the rotor turns up gently. When they are tight, everything turns together and the pilot adds power.</li><li>The <b>CLUTCH light</b> is on while the actuator moves. No take-off while it is on.</li><li>The freewheel is inside the hub of the upper sheave.</li></ul>`,
    acts: [['belt:1', 'Tighten the belts'], ['belt:0', 'Loosen the belts'], ['view:all', 'Whole helicopter'], ['view:belt', 'Look at the belts']],
    x: 'Piston helicopters need a clutch (belt or centrifugal) so that the engine can be started without the load of the rotor. The clutch and the freewheel are two different parts.',
    q: { q: 'Why does a piston helicopter need a clutch?', a: ['So that the engine can start without the load of the rotor', 'So that the rotor can autorotate', 'To limit the torque in cruise', 'To change the rotor speed in flight'], c: 0, why: 'Autorotation is the task of the freewheel. The clutch lets the engine start and warm up without the rotor.' } },
  { t: 'The centrifugal clutch', s: 'It engages with the engine speed', labels: ['Shoe', 'Drum', 'Spring'],
    set: { mode: 'cen', view: 'all', ceng: 30 },
    b: `<p>Other piston helicopters use a <b>centrifugal clutch</b>. Shoes sit on the engine shaft inside a drum that belongs to the rotor.</p>
<ul><li>At low speed <b>springs</b> hold the shoes in. Engine idles, rotor stands.</li><li>Faster: the centrifugal force throws the shoes out against the drum. They <b>slip</b> and get warm while the rotor turns up.</li><li>When both speeds are equal, the needles are joined and nothing slips any more.</li><li>Open the throttle slowly: slipping for too long burns the linings.</li></ul>`,
    acts: [['ceng:30', 'Idle'], ['ceng:60', 'More throttle'], ['ceng:100', 'Flight speed'], ['view:shoe', 'Look at a shoe']],
    x: 'Centrifugal clutch: engagement is automatic and depends on engine speed. It is complete when engine and rotor needles are superimposed.',
    q: { q: 'What presses the shoes of a centrifugal clutch against the drum?', a: ['The rotation of the engine shaft', 'Hydraulic pressure', 'An electric actuator', 'Springs'], c: 0, why: 'The centrifugal force grows with the square of the speed and overcomes the springs. The springs pull the shoes back.' } },
  { t: 'Turbines need no clutch', s: 'Only gas connects engine and rotor', labels: ['Engine', 'Main gearbox', 'Freewheel'],
    set: { mode: 'air', heli: 'uh60', view: 'engine' },
    b: `<p>A turboshaft engine of today has a <b>free power turbine</b>. Only hot gas connects it with the gas generator, no shaft.</p>
<ul><li>During the start the gas generator can turn up while the rotor still stands. The gas flow is the clutch.</li><li>So there is no belt and no centrifugal clutch. A <b>freewheel is still needed</b> for each engine.</li><li>With the <b>rotor brake</b> on, some helicopters start an engine while the rotor stands still. The flight manual says if and how long.</li></ul>`,
    acts: [['view:engine', 'Look at an engine'], ['view:roof', 'Engines and gearbox'], ['eng:0', 'Both engines fail'], ['eng:1', 'Both engines on']],
    x: 'Free turbine engine: no mechanical clutch needed, but a freewheel is always needed. Piston engine: clutch and freewheel.',
    q: { q: 'Why does a helicopter with a free turbine engine need no clutch?', a: ['The power turbine has no mechanical link to the gas generator', 'The rotor is very light', 'The rotor brake replaces it', 'It has no freewheel'], c: 0, why: 'The gas generator can start and run while the power turbine and the rotor still stand or turn slowly.' } },

  { g: 'Tail drive and rotor brake' },
  { t: 'The tail drive line', s: 'Shaft, two gearboxes, four speeds', labels: ['Tail drive shaft', 'Intermediate gearbox', 'Tail gearbox'],
    set: { mode: 'air', heli: 'uh60', view: 'tail' },
    b: `<p>From the main gearbox a long shaft runs along the top of the tail to the tail rotor.</p>
<ul><li>It turns fast, at <b>4,117 rpm</b>. Fast means little torque, so the shaft can be thin and light.</li><li>The <b>intermediate gearbox</b> bends the drive up into the fin: about 3,300 rpm.</li><li>The <b>tail gearbox</b> turns it to the side and slows it to <b>1,190 rpm</b>.</li><li>Bearings with their own grease hold the shaft. The two small gearboxes have their own oil, splashed around by the gears.</li></ul>`,
    acts: [['view:tail', 'The tail'], ['view:all', 'Whole helicopter'], ['mode:cpl', 'Look at a coupling'], ['mode:box/tailout', 'Where it begins']],
    x: 'The tail rotor turns faster than the main rotor because it is smaller. Intermediate and tail gearboxes are usually splash lubricated and air cooled, with a chip detector each.',
    q: { q: 'What does the intermediate gearbox do?', a: ['It changes the direction of the tail drive at the foot of the fin', 'It joins the two engines', 'It disconnects the tail rotor in autorotation', 'It changes the pitch of the tail rotor blades'], c: 0, why: 'It bends the drive line upwards into the fin and often changes its speed too.' } },
  { t: 'Flexible couplings', s: 'A shaft that may bend', labels: ['Thin steel discs', 'Bearing in rubber'],
    set: { mode: 'cpl', view: 'all', mis: 1.5 },
    b: `<p>The tail boom bends in flight. A stiff shaft would break. So the shaft has several pieces with <b>flexible couplings</b> between them.</p>
<ul><li>Two flanges with three arms each are bolted in turn to a pack of <b>thin steel discs</b>. The discs bend a little with every turn.</li><li>No grease, no play, and cracks can be seen in the inspection.</li><li>The <b>bearing</b> sits in rubber and stops the shaft from swinging.</li><li>The angle is drawn four times too large, so that you can see it.</li></ul>`,
    acts: [['mis:0', 'Straight'], ['mis:1.5', 'Boom bends a little'], ['mis:3', 'Too much'], ['view:disc', 'Look at the discs']],
    x: 'Flexible couplings allow small angles and changes of length between shaft sections. Splined couplings do the same job but need lubrication.',
    q: { q: 'Why does a tail rotor drive shaft have flexible couplings?', a: ['To allow for the bending of the tail boom', 'To let the tail rotor freewheel', 'To reduce the speed', 'To make the shaft heavier'], c: 0, why: 'The boom flexes and expands. The couplings take up small misalignments without stressing the shaft.' } },
  { t: 'The rotor brake', s: 'Slow blades are dangerous', labels: ['Brake disc', 'Caliper'],
    set: { mode: 'box', view: 'brake', brk: false, e1: false, e2: false, coast: 100 },
    b: `<p>After shutdown the rotor turns for a long time. A slow blade flaps up and down in the wind and can hit the tail boom or a person. The <b>rotor brake</b> shortens this phase.</p>
<ul><li>It is a disc with pads, here on the <b>tail take-off</b>. At this place the torque is small, because the shaft turns fast.</li><li>Brake at full speed: all the energy goes into the disc, and it <b>glows</b>.</li><li>Wait until the rotor is slow. The energy falls with the <b>square</b> of the speed: at 40 % only 16 % is left.</li><li>Before the next start, check that the brake is <b>off</b>.</li></ul>`,
    acts: [['stop:100/0', 'No brake'], ['stop:100/1', 'Brake at 100 %'], ['stop:40/1', 'Brake at 40 %'], ['view:brake', 'Look at the disc']],
    x: 'Never apply the rotor brake with the engine driving or above the rotor speed in the flight manual. Danger: overheating and fire. The control must be guarded against use in flight.',
    q: { q: 'Why may the rotor brake only be used below a certain rotor speed?', a: ['The brake would absorb too much energy and overheat', 'The freewheel would lock', 'The tail rotor would turn backwards', 'The oil pressure would be too high'], c: 0, why: 'The energy of the rotor grows with the square of its speed. At high speed the disc can get hot enough to start a fire.' } },

  { g: 'The swashplate' },
  { t: 'From still to turning', s: 'Two rings and one bearing', labels: ['Non-rotating ring', 'Rotating ring', 'Ball bearing'],
    set: { mode: 'sw', view: 'cut' },
    b: `<p>The controls stand still, the blades turn. The <b>swashplate</b> connects them. Here it is cut open and stands still.</p>
<ul><li>The lower ring (grey) does <b>not rotate</b>. The controls push it.</li><li>The upper ring (blue) turns with the rotor. Between them runs a large <b>ball bearing</b>.</li><li>Both rings always tilt and rise <b>together</b>.</li><li>In the middle they sit on a <b>ball</b> on a sleeve. The ball lets them tilt, the sleeve lets them slide up and down.</li></ul>`,
    acts: [['view:cut', 'Cut open'], ['view:all', 'Turning'], ['sc:1', 'Move it up'], ['cyc:1/0', 'Tilt it']],
    x: 'Swashplate: the stationary star receives the pilot’s inputs, the rotating star passes them to the pitch links. The bearing between them separates turning from standing parts.',
    q: { q: 'Which part of the swashplate is connected to the pitch links of the blades?', a: ['The rotating star', 'The stationary star', 'The ball on the mast', 'The servo actuators'], c: 0, why: 'The pitch links turn with the blades, so they must be fixed to the ring that turns.' } },
  { t: 'Collective', s: 'The whole plate goes up', labels: ['Pitch link', 'Rotating ring', 'Servo'],
    set: { mode: 'sw', view: 'all', sc: 0.2 },
    b: `<p>Pull the collective lever: all three servos push at the same time, and the whole swashplate slides <b>up</b> without tilting.</p>
<ul><li>All pitch links go up by the same amount. All blades get the <b>same</b> extra pitch angle, everywhere on the circle.</li><li>The rotor makes more lift and needs more torque.</li><li>The curve under <b>Values</b> and in the Swash tab shows the pitch around the circle: a straight line that moves up and down.</li></ul>`,
    acts: [['sc:0', 'Lever down'], ['sc:0.5', 'Half'], ['sc:1', 'Lever up'], ['view:link', 'Look at a pitch link']],
    x: 'Collective = swashplate moves axially, pitch of all blades changes equally and at the same time. In this design up means more pitch.',
    q: { q: 'What does the swashplate do when only the collective is raised?', a: ['It moves along the mast without tilting', 'It tilts forward', 'It turns faster', 'It stops rotating'], c: 0, why: 'Axial movement changes the pitch of all blades by the same amount.' } },
  { t: 'Cyclic', s: 'The plate tilts', labels: ['Pitch link', 'Rotor disc', 'Servo'],
    set: { mode: 'sw', view: 'all', sc: 0.35, sf: 1 },
    b: `<p>Push the stick: the servos move by different amounts and the plate <b>tilts</b>. Now each pitch link goes up and down once per turn.</p>
<ul><li>The pitch of each blade grows and shrinks once per revolution: a <b>wave</b> in the pitch curve.</li><li>Stick forward: the pitch is lowest on the <b>right</b>, where the blade advances. It reaches its lowest point about 90° later, over the nose. The rotor disc tilts forward.</li><li>So the plate need not tilt in the same direction as the disc.</li></ul>`,
    acts: [['cyc:1/0', 'Stick forward'], ['cyc:-1/0', 'Stick back'], ['cyc:0/1', 'Stick right'], ['cyc:0/0', 'Centre'], ['view:link', 'Look at a pitch link']],
    x: 'Cyclic = swashplate tilts, pitch changes once per revolution. The blade reaches its highest or lowest flapping position about 90° after the largest pitch change (phase lag). Seen from above this rotor turns anticlockwise.',
    q: { q: 'How often does the pitch of a blade go up and down when the cyclic is held forward?', a: ['Once per revolution', 'Twice per revolution', 'Never, it only changes when the stick moves', 'Four times per revolution with four blades'], c: 0, why: 'The plate stays tilted, and each link runs once around it per turn.' } },
  { t: 'Scissors and servos', s: 'Who holds, who turns, who pushes', labels: ['Fixed scissor', 'Rotating scissor', 'Servo'],
    set: { mode: 'sw', view: 'scis', sc: 0.35 },
    b: `<p>Two pairs of hinged arms look like scissors. They fold when the plate moves, but they cannot twist.</p>
<ul><li>The <b>rotating scissor</b> connects the mast with the upper ring and turns it. Without it, the thin pitch links would have to drag the ring around.</li><li>The <b>fixed scissor</b> connects the housing with the lower ring and stops it from being dragged along by the bearing.</li><li>Three <b>hydraulic servos</b> carry the plate. They hold back the forces from the blades. Large helicopters have two independent hydraulic systems for them.</li></ul>`,
    acts: [['view:scis', 'Look at the scissors'], ['sc:1', 'Move it up'], ['sc:0', 'Move it down'], ['cyc:1/0', 'Tilt it'], ['view:servo', 'Look at a servo']],
    x: 'Rotating scissors (drive link) turn the upper star. Non-rotating scissors (anti-drive link) hold the lower star. Servos are irreversible: blade loads do not reach the pilot’s hand.',
    q: { q: 'What is the task of the rotating scissor link?', a: ['To turn the upper swashplate ring together with the mast', 'To limit the collective pitch', 'To carry the lift of the rotor', 'To damp the lead-lag movement'], c: 0, why: 'It drives the rotating ring, so that the pitch links only push and pull and are not bent.' } },

  { g: 'Oil and warnings' },
  { t: 'Oil: lubricate and cool', s: 'The gearbox has its own system', labels: ['Oil pump', 'Oil cooler', 'Sump', 'Filter'],
    set: { mode: 'box', view: 'oil', oil: true },
    b: `<p>The main gearbox has its <b>own</b> oil system, separate from the engines. Follow the yellow arrows.</p>
<ul><li>The <b>pump</b> is driven by the gearbox itself. It works as long as the rotor turns, also in autorotation.</li><li>Oil flows from the <b>sump</b> through filter and <b>cooler</b>, then through fine jets onto teeth and bearings.</li><li>Friction makes about 50 kW of heat at full power. Nearly all of it leaves with the oil.</li><li>The cooler needs air. Its fan is often driven by the tail drive shaft.</li></ul>`,
    acts: [['oilf:', 'Normal'], ['oilf:cool', 'Cooler fan fails'], ['view:oil', 'Whole oil system'], ['view:jets', 'Look at the jets']],
    x: 'Main gearbox: pressure lubricated with pump, filter, cooler, and indication of pressure and temperature. High temperature with normal pressure points to the cooling.',
    q: { q: 'The oil temperature of the main gearbox rises, the oil pressure stays almost normal. What is the most likely cause?', a: ['A failure of the oil cooling, for example the cooler fan', 'A total loss of oil', 'A locked freewheel', 'A slipping clutch'], c: 0, why: 'With a leak the pressure would fall first. Here the oil still flows, but it is no longer cooled.' } },
  { t: 'Oil pressure lost', s: 'How long will it run?', labels: ['Sump', 'Planetary stage'],
    set: { mode: 'box', view: 'oil', oil: true, oilf: 'leak' },
    b: `<p>A pipe has broken. The oil runs out, the pressure falls to zero, and the temperature climbs. One second here is one minute in flight.</p>
<ul><li>For large helicopters in <b>Category A</b> the rules (CS-29) ask for at least <b>30 minutes</b> of flight after such a failure.</li><li>That time is for a landing, not for reaching the destination. Many flight manuals say: <b>land immediately</b> or as soon as possible.</li><li>When all the oil is gone, the temperature sensor hangs in air. Its reading can then be <b>wrong</b>. Trust the pressure warning.</li></ul>`,
    acts: [['oilf:leak', 'Leak again'], ['oilf:', 'Repaired'], ['view:oil', 'Whole oil system'], ['view:plan', 'Planetary stage']],
    x: 'Loss of main gearbox oil pressure is one of the most serious failures: if the gearbox seizes, rotor and tail rotor stop, and autorotation is no longer possible. Follow the flight manual, reduce power, land.',
    q: { q: 'Why is a seized main gearbox worse than a failure of all engines?', a: ['The rotor stops, so autorotation is impossible', 'The fuel pumps stop', 'The engines overspeed for a moment', 'The freewheels lock the engines'], c: 0, why: 'The freewheels only disconnect the engines. The rotor hangs directly on the gearbox and stops with it.' } },
  { t: 'Chips in the oil', s: 'A magnet gives early warning', labels: ['Magnet', 'Insulation', 'Metal chips', 'Warning light'],
    set: { mode: 'chip', view: 'all', chip: 'fuzz' },
    b: `<p>When a gear or bearing begins to fail, it loses small pieces of steel. The <b>chip detector</b> is a magnetic plug in the sump that catches them.</p>
<ul><li>Magnet and brass sleeve are separated by <b>insulation</b>. When chips bridge this gap, current flows and the <b>warning light</b> comes on.</li><li>Fine <b>fuzz</b> is normal wear. Some systems can burn it off with a short pulse of current.</li><li>If the light stays on or comes back, there are <b>large chips</b>: something is breaking. Land and have it checked.</li></ul>`,
    acts: [['chip:clean', 'Clean oil'], ['chip:fuzz', 'Fine fuzz'], ['chip:big', 'Large chips'], ['burn:1', 'Burn off'], ['view:gap', 'Look at the gap']],
    x: 'Chip detectors are found in engine, main, intermediate and tail gearbox. They find only magnetic metal. A chip light together with rising temperature, falling pressure or noise: land immediately.',
    q: { q: 'How does an electric chip detector work?', a: ['Metal particles close the gap between two contacts', 'It measures the colour of the oil', 'It weighs the oil filter', 'It counts particles with a laser'], c: 0, why: 'A magnet collects the particles. When they bridge the insulated gap, the circuit is closed and the light comes on.' } },
  { t: 'Who sets the limit?', s: 'Torque or temperature', labels: ['Engine shaft', 'Main rotor shaft'],
    set: { mode: 'box', view: 'all', coll: 1 },
    b: `<p>A gearbox is designed for a certain <b>torque</b>. More would overload the teeth, even if the engines could give it.</p>
<ul><li>Low and cold: the engines have more power than the gearbox may carry. The <b>torque limit</b> comes first.</li><li>High and hot: the engines reach their <b>temperature</b> or speed limit first, and the torque stays below its limit.</li><li>With one engine out, the limit for the remaining side is higher, but only for a limited time.</li><li>After an <b>overtorque</b> the gearbox must be inspected, even if everything feels normal.</li></ul>`,
    acts: [['coll:1', 'Both, full power'], ['e1:0', 'Left engine fails'], ['coll:0.6', 'Cruise'], ['e1:1', 'Left engine back']],
    x: 'The torquemeter measures the twist of the engine output shaft. Transmission limit = torque limit. An overtorque must always be written in the technical log.',
    q: { q: 'At sea level on a cold day, what usually limits the power of a turbine helicopter?', a: ['The torque limit of the transmission', 'The turbine temperature', 'The oil temperature of the tail gearbox', 'The rotor brake'], c: 0, why: 'In dense, cold air the engines can give more than the gearbox is allowed to transmit.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'getriebe-helikopter', open: openLesson, act, isActive }); }
function openLesson(k) {
  const s = LESSONS.filter(x => x.t)[k].set, d = (n, v) => s[n] === undefined ? v : s[n]; S.play = true;
  S.on = [true, true]; S.coll = d('coll', 0.6); S.lift = d('lift', false); S.oil = d('oil', false); S.oilF = d('oilf', ''); S.power = true; S.hold = d('hold', 'ring'); S.ceng = d('ceng', 30); S.belt = d('belt', true); S.sc = d('sc', 0.3); S.sf = d('sf', 0); S.sr = d('sr', 0); S.mis = d('mis', 1.5); S.heli = d('heli', 'uh60'); S.chip = d('chip', 'clean'); S.brk = d('brk', false);
  Object.assign(SIM, R.newSim()); if (s.e1 === false) S.on[0] = false; if (s.e2 === false) S.on[1] = false; Object.assign(OIL, R.newOil()); Object.assign(CEN, { e: S.ceng, r: 0 }); Object.assign(BELT, S.belt ? { b: 1, e: 100, r: 100 } : { b: 0, e: 58, r: 0 }); coastTo(s.coast || 0, S.brk); if (B.chip) { B.chip.n = 0; B.chip.big = 0; }
  if (s.mode === 'air' && s.e1 === false) { SIM.nr = 100; SIM.e = [40, 40]; }
  setMode(s.mode, s.view); syncUi();
}
