// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Störung, Gleichgewicht oder Ablauf, Ansicht und Zusatz im Bild ein.
// Inhalt nach EASA-Lernzielen 081 (Steuerung, Trimmung) und 022 (Trimmsysteme), CS-25, FAA-Notfallverfahren «Runaway stabilizer» und Unfallberichten.
const LESSONS = [
  { g: 'Why an airliner needs trim' },
  { t: 'What trim is for', s: 'Take the force off the column',
    set: { bal: { kt: 300, by: 'elev', tu: -0.4 }, view: 'behind' },
    b: `<p>This 737-200 was trimmed for 250 kt. Now it flies <b>300 kt</b>, so the pilot has to push all the time to stay level. Look at the column force on the right.</p>
<ul><li>Trimming moves the <b>stabiliser</b> until the force is zero. Then the aircraft holds this speed by itself.</li><li>Every change of speed, flaps, thrust or centre of gravity needs a new trim position.</li><li>The pink diamond shows the setting that is right <b>now</b>.</li></ul>`,
    acts: [['bal:kt=250,by=trim', '250 kt, in trim'], ['bal:kt=300,by=elev,tu=-0.4', '300 kt, not trimmed'], ['bal:kt=300,by=trim', '300 kt, trimmed'], ['bal:kt=200,by=elev,tu=-0.4', '200 kt, not trimmed']],
    x: 'Trim reduces the control force to zero for a chosen condition. CS-25 allows large pitch forces for a short time only (334 N with two hands). For long flight the limit is 44.5 N.',
    q: { q: 'An aircraft is trimmed at 250 kt and accelerates to 300 kt in level flight. What must the pilot do without retrimming?', a: ['Push continuously', 'Pull continuously', 'Nothing, trim holds the attitude', 'Hold rudder'], c: 0, why: 'More speed gives more lift and the nose wants to rise towards the trimmed speed. The pilot has to push until the stabiliser is retrimmed.' } },
  { t: 'Move the whole stabiliser', s: 'Instead of holding elevator',
    set: { bal: { kt: 200, by: 'elev', tu: -0.4 }, view: 'tail' },
    labels: ['Stabiliser', 'Elevator', 'Tail'],
    b: `<p>Beside the tail you see a cut through it: orange is the <b>stabiliser</b>, green the <b>elevator</b>, white the fuselage axis. At 200 kt the elevator must stay deflected to hold the nose.</p>
<ul><li>A <b>trimmable horizontal stabiliser</b> takes over the whole job. The elevator goes back to neutral and keeps its <b>full travel</b> in both directions.</li><li>No bent tail profile means <b>less drag</b>.</li><li>It is powerful enough for a wide range of speed and centre of gravity. That is also why a runaway is dangerous.</li></ul>`,
    acts: [['bal:kt=200,by=elev,tu=-0.4', 'Elevator holds'], ['bal:kt=200,by=trim', 'Stabiliser trims'], ['bal:kt=300,by=elev,tu=-0.4', 'Elevator at 300 kt'], ['bal:kt=300,by=trim', 'Trimmed at 300 kt']],
    x: 'Advantages of the trimmable stabiliser over a trim tab: less trim drag, full elevator travel stays available, larger centre of gravity and speed range. For the same moment it needs a smaller angle than the elevator.',
    q: { q: 'What is an advantage of a trimmable stabiliser compared with an elevator trim tab?', a: ['Full elevator authority remains in any trim position', 'It needs no actuator', 'It cannot run away', 'It raises the stall speed'], c: 0, why: 'After trimming the elevator is neutral again. A tab holds the elevator deflected and uses up part of its travel.' } },
  { t: 'What the tail balances', s: 'Centre of gravity and tail load',
    set: { bal: { cg: 12, by: 'trim' }, view: 'side', show: 'forces' },
    labels: ['Tail', 'Wing lift', 'Weight'],
    b: `<p>Wing lift acts <b>behind</b> the centre of gravity and pushes the nose down. The tail pushes <b>down</b> to balance it. Here the centre of gravity is far forward.</p>
<ul><li>Forward: long lever arm, <b>large</b> tail load. The wing has to carry it too, so there is more drag and a higher stall speed.</li><li>Aft: small tail load, less drag, but also <b>less stability</b>.</li><li>The tail arrow is drawn five times longer than the wing arrow.</li></ul>`,
    acts: [['bal:cg=12', 'Forward, 12 % MAC'], ['bal:cg=22', 'Middle, 22 % MAC'], ['bal:cg=30', 'Aft, 30 % MAC'], ['tab:bal', 'Try all sliders']],
    x: 'Forward centre of gravity: more nose-up trim, more tail download, more trim drag, higher stall speed, more stability. Aft: the opposite.',
    q: { q: 'The centre of gravity moves forward in cruise. What happens to stabiliser setting and drag?', a: ['More nose-up trim, more drag', 'More nose-down trim, less drag', 'More nose-up trim, less drag', 'No change'], c: 0, why: 'The nose gets heavier, so the tail must push down more. The wing carries this extra load.' } },
  { t: 'Trim holds a speed', s: 'Not an altitude, not an attitude',
    set: { run: 'hands', view: 'side' },
    labels: ['Stabiliser', 'Elevator'],
    b: `<p>A short pull, then hands off. The aircraft climbs, slows down, drops its nose and speeds up again. It swings back to its <b>trimmed speed</b> of 250 kt.</p>
<ul><li>A stable aircraft looks for the speed it is trimmed for. The slow swing is the <b>phugoid</b>.</li><li>Trim a little nose up and it settles at a <b>slower</b> speed. The thrust then decides if it climbs or descends.</li></ul>`,
    acts: [['run:hands', 'Short pull'], ['run:handsup', 'Trim nose up'], ['view:path', 'Whole path'], ['view:tail', 'Tail']],
    x: 'With fixed trim, a speed-stable aircraft returns to the trimmed speed. Nose-up trim lowers it, nose-down trim raises it.',
    q: { q: 'A stable aircraft in trim gets a little nose-up trim, thrust unchanged. Where does it settle?', a: ['At a lower speed', 'At a higher speed', 'At the same speed, higher pitch only', 'It pitches up until it stalls'], c: 0, why: 'Nose-up trim belongs to a larger angle of attack, and that belongs to a lower speed.' } },
  { t: 'The take-off setting', s: 'Units and the green band',
    set: { bal: { kt: 150, conf: 5, cg: 22, by: 'trim' }, view: 'side', show: 'forces' },
    labels: ['Tail', 'Wing lift', 'Weight'],
    b: `<p>Flaps 5, 150 kt, just after take-off. The stabiliser setting comes from the <b>load sheet</b>: it depends on centre of gravity, mass and flaps. On this 737 it is given in <b>units</b>, with a green take-off band.</p>
<ul><li>Forward centre of gravity needs <b>more units</b>, aft needs fewer.</li><li>Too much nose up: the aircraft rotates early and may strike the tail.</li><li>Too much nose down: heavy column, late rotation, long take-off run.</li><li>Outside the green band the <b>take-off configuration warning</b> sounds.</li></ul>`,
    acts: [['bal:kt=150,conf=5,cg=12', 'Forward'], ['bal:kt=150,conf=5,cg=22', 'Middle'], ['bal:kt=150,conf=5,cg=30', 'Aft'], ['view:cockpit', 'Scale in the cockpit']],
    x: 'Stabiliser trim outside the take-off range triggers the take-off configuration warning when thrust is set. Setting for the wrong centre of gravity changes rotation force and rotation speed.',
    q: { q: 'The load sheet shows a centre of gravity near the forward limit. Which take-off trim is right?', a: ['More nose up than normal', 'More nose down than normal', 'Always the middle of the green band', 'Zero units'], c: 0, why: 'A forward centre of gravity makes the nose heavy, so the stabiliser needs more nose-up setting.' } },

  { g: 'Inside the system' },
  { t: 'The jackscrew in the tail', s: 'One screw holds the stabiliser',
    set: { run: 'jackup', view: 'jack' },
    labels: ['Jackscrew', 'Ball nut', 'Electric trim motor', 'Pivot', 'Cables'],
    b: `<p>The skin is transparent. The stabiliser pivots at its rear. At the front a <b>ball nut</b> rides on a long <b>jackscrew</b>.</p>
<ul><li>Screw turns, nut moves <b>down</b>: the leading edge goes down, the tail pushes down, the <b>nose goes up</b>.</li><li>Orange is the main electric trim motor, blue the autopilot drive. The drum below takes the cables from the trim wheels.</li><li>A <b>brake</b> stops the airloads from turning the screw backwards.</li></ul>`,
    acts: [['run:jackup,1', 'Trim nose up'], ['run:jackup,-1', 'Trim nose down'], ['view:tail', 'From outside'], ['slow:0.5', 'Slow motion']],
    x: 'Nose-up trim: stabiliser leading edge down. The jackscrew turns the rotation of a motor into a slow, strong linear movement and is self-braking.',
    q: { q: 'Which way does the stabiliser leading edge move for nose-up trim?', a: ['Down', 'Up', 'It does not move, only the trailing edge', 'Down on the left, up on the right'], c: 0, why: 'Leading edge down gives the tail a negative angle of attack and more download. The nose rises.' } },
  { t: 'Wheels, units and switches', s: 'What you see in the cockpit',
    set: { run: 'jackup', view: 'cockpit' },
    labels: ['Trim wheel', 'Trim scale', 'Switches'],
    b: `<p>The big black <b>trim wheels</b> are connected to the jackscrew by cables. They turn with <b>every</b> trim movement, whoever orders it. The white stripes and the noise show it.</p>
<ul><li><b>Trim switch</b> on the control wheel: main electric trim, fast with flaps out, slower with flaps up.</li><li><b>Autopilot</b>: trims by itself, slowly.</li><li><b>Handle in the wheel</b>: manual trim, about 15 turns for one degree.</li><li>Two <b>cutout switches</b> at the rear of the pedestal: main electric and autopilot.</li></ul>`,
    acts: [['run:jackup,1', 'Nose up'], ['run:jackup,-1', 'Nose down'], ['view:jack', 'At the jackscrew'], ['view:cockpit', 'Cockpit']],
    x: 'Main electric trim has priority over the autopilot. The trim rate is higher with flaps extended because more trim change is needed at low speed. Turns per degree and rates in this model are teaching values.',
    q: { q: 'When does the trim wheel of a 737 turn?', a: ['With every stabiliser movement', 'Only when cranked by hand', 'Only with the autopilot engaged', 'Only during a failure'], c: 0, why: 'Cables connect wheel and jackscrew, so the wheel shows every movement. That is the main cue for a runaway.' } },
  { t: 'Mach trim', s: 'Against the nose dropping at high Mach',
    set: { run: 'machoff', view: 'side' },
    labels: ['Stabiliser', 'Elevator'],
    b: `<p>High altitude, Mach trim <b>off</b>. Above about Mach 0.74 shock waves move the centre of pressure backwards. The nose drops, speed rises, and the nose drops even more: <b>Mach tuck</b>.</p>
<ul><li>The <b>Mach trim</b> system moves the controls nose up as Mach number rises. On the 737 it shifts the <b>elevator</b> neutral point, on other types the stabiliser.</li><li>If it fails, a lower maximum Mach number applies.</li></ul>`,
    acts: [['run:machoff', 'Mach trim off'], ['run:mach', 'Mach trim on'], ['view:path', 'Whole path'], ['view:tail', 'Tail']],
    x: 'Mach trim gives artificial speed stability in the transonic range. It counters the rearward movement of the centre of pressure. Failure: reduce Mach number.',
    q: { q: 'What does the Mach trim system compensate?', a: ['Nose-down moment as the centre of pressure moves aft', 'Loss of thrust at altitude', 'Nose-up moment from the flaps', 'Yaw from an engine failure'], c: 0, why: 'In the transonic range the centre of pressure moves aft. Without correction the aircraft becomes speed unstable.' } },
  { t: 'Airbus: autotrim', s: 'The computers trim for you',
    set: { run: 'abnorm', view: 'tail' },
    labels: ['Stabiliser', 'Elevator'],
    b: `<p>Now an <b>A321neo</b> in normal law. The sidestick asks for load factor, not for elevator angle. Watch the elevators move first. Then the stabiliser follows slowly until they are <b>back at neutral</b>.</p>
<ul><li>The pilot does not trim in flight. There is no column force to feel.</li><li>Autotrim stops for example below 0.5 g, in high angle of attack protection, at 50 ft in landing, and in <b>direct law</b>.</li><li>The trim wheel still works mechanically.</li></ul>`,
    acts: [['run:abnorm', 'Pull and push'], ['view:side', 'From the side'], ['slow:0.5', 'Slow motion']],
    x: 'Normal law in flight: neutral stick means 1 g corrected for pitch, with autotrim. Direct law: no autotrim, message USE MAN PITCH TRIM.',
    q: { q: 'An A320 family aircraft is in direct law. How is it trimmed in pitch?', a: ['By hand with the trim wheel', 'By autotrim as usual', 'By the rudder trim', 'It needs no trim'], c: 0, why: 'In direct law stick deflection equals elevator deflection and autotrim is lost.' } },

  { g: 'The runaway' },
  { t: 'Recognise a runaway', s: 'The wheel turns and does not stop',
    set: { scn: 'nd', tech: 'none', view: 'cockpit' },
    labels: ['Trim wheel', 'Trim scale'],
    b: `<p>Three seconds after the start the wheel begins to turn towards nose down, and nobody touches the switch. <b>It does not stop.</b></p>
<ul><li>Cues: turning wheel, its noise, a growing <b>column force</b>, the nose moves away.</li><li>Short movements are normal: the autopilot, the speed trim system and the pilots all trim. Continuous movement that <b>does not fit</b> the flight is not.</li><li>Here nobody reacts. Look at the speed.</li></ul>`,
    acts: [['scn:nd,none', 'Nobody reacts'], ['view:cockpit', 'Cockpit'], ['view:side', 'From the side'], ['view:path', 'Whole path']],
    x: 'Runaway stabiliser: uncommanded movement that goes on without stopping. Time matters: both the out-of-trim angle and the speed grow every second.',
    q: { q: 'What is the first visible sign of a stabiliser runaway on a 737?', a: ['Trim wheel turning continuously without a reason', 'Stall warning', 'Master caution HYD', 'Rudder pedals moving'], c: 0, why: 'The wheel is connected to the stabiliser. It turns before the aircraft has changed its attitude much.' } },
  { t: 'First hold the column', s: 'Then autopilot, thrust, cutout',
    set: { scn: 'nd', view: 'behind' },
    b: `<p>The same failure, flown by the book. The message at the top left follows the steps.</p>
<ul><li><b>Control column: hold firmly.</b> Keep the attitude.</li><li><b>Autopilot</b> and autothrottle: off.</li><li><b>Pitch and speed</b>: control them, also with main electric trim and thrust.</li><li>Runaway continues: <b>stab trim cutout switches, CUTOUT</b>.</li><li>Still running: <b>hold the wheel</b>. Then trim by hand.</li></ul>`,
    acts: [['scn:nd', 'By the book'], ['scn:nd,none', 'Nobody reacts'], ['view:cockpit', 'Cockpit'], ['hand:nd', 'Fly it yourself']],
    x: 'These are memory items. Fly first: attitude and speed before switches. The order of details differs between operators and checklist revisions.',
    q: { q: 'What comes first in a stabiliser runaway?', a: ['Hold the column and control the attitude', 'Read the checklist aloud', 'Extend the flaps', 'Pull the circuit breakers'], c: 0, why: 'Flying the aircraft comes first. The switches follow within seconds.' } },
  { t: 'CUTOUT', s: 'Cut the power to the motor',
    set: { scn: 'nd', view: 'cockpit' },
    labels: ['Trim wheel', 'Switches'],
    b: `<p>Watch the two switches with the red guards at the rear of the pedestal. After CUTOUT the motor has no power and the wheel <b>stops</b>.</p>
<ul><li>The trim switches on the column are <b>dead</b> now, and so is autopilot trim.</li><li>What is left out of trim stays. The pilot turns the <b>wheel by hand</b> until the force is gone.</li><li>Do not put the switches back on. The fault is still there.</li></ul>`,
    acts: [['scn:nd', 'By the book'], ['view:jack', 'At the jackscrew'], ['view:behind', 'From behind'], ['slow:0.5', 'Slow motion']],
    x: 'After CUTOUT only the manual trim wheel moves the stabiliser. The autopilot must stay off, because it can no longer trim.',
    q: { q: 'Both stab trim switches are at CUTOUT. How can the stabiliser be moved?', a: ['Only with the manual trim wheel', 'With the thumb switch', 'With the autopilot', 'Not at all'], c: 0, why: 'The electric drives have no power. The cables from wheel to jackscrew still work.' } },
  { t: 'When the autopilot does it', s: 'The aircraft leaves you out of trim',
    set: { scn: 'apnd', view: 'tail' },
    labels: ['Stabiliser', 'Elevator', 'Trim wheel'],
    b: `<p>The autopilot is on and its trim runs nose down. It holds the altitude with the <b>elevator</b> (green) and hides the problem. You feel nothing.</p>
<ul><li>Autopilot off: the runaway stops, but the aircraft is <b>out of trim</b> and the nose drops at once. Hold the column <b>before</b> you press.</li><li>Wait too long and the autopilot reaches its limit and <b>disconnects by itself</b>.</li></ul>`,
    acts: [['scn:apnd', 'By the book'], ['scn:apnd,late', 'Ten seconds late'], ['scn:apnd,none', 'Nobody reacts'], ['view:cockpit', 'Cockpit']],
    x: 'An autopilot masks out-of-trim forces. Before disconnecting it with a suspected trim fault, hold the controls firmly and expect a pitch change.',
    q: { q: 'Why can disconnecting the autopilot cause a sudden pitch change?', a: ['It was holding elevator against a wrong stabiliser position', 'It switches off the engines', 'It extends the spoilers', 'It moves the stabiliser to neutral'], c: 0, why: 'The autopilot elevator goes to neutral when it disconnects. The out-of-trim moment is then free.' } },
  { t: 'CUTOUT does not help', s: 'Hold the wheel',
    set: { scn: 'stuck', view: 'cockpit' },
    labels: ['Trim wheel', 'Switches', 'Stabiliser', 'Elevator'],
    b: `<p>A rare second fault: a relay is stuck, and the motor keeps running after CUTOUT. The checklist says: <b>grasp and hold the wheel</b>.</p>
<ul><li>A hand on the wheel is stronger than the motor. A clutch in the drive slips.</li><li>Then turn the wheel the other way, against the motor.</li><li>Fold the handle in again after use. A wheel that starts turning can hurt a hand or a knee.</li></ul>`,
    acts: [['scn:stuck', 'By the book'], ['scn:stuck,hold', 'Column only'], ['cmp:stuck', 'Compare'], ['view:tail', 'Tail']],
    x: 'Last memory item of a runaway: if it continues after CUTOUT, hold the stabiliser trim wheel against rotation and trim manually.',
    q: { q: 'The wheel keeps turning after both switches are at CUTOUT. What next?', a: ['Grasp the wheel and hold it', 'Switch CUTOUT back to NORMAL', 'Engage the autopilot', 'Reduce to idle and wait'], c: 0, why: 'The clutch lets the wheel stop the stabiliser even while the motor runs.' } },
  { t: 'Nose-up runaway', s: 'Push, and watch the speed fall',
    set: { scn: 'nu', view: 'side' },
    b: `<p>During the climb the trim runs <b>nose up</b>. The pilot has to push, and the danger is a <b>stall</b>, not overspeed.</p>
<ul><li>Hold the nose down with the column. Keep the speed with <b>thrust</b>, but remember that engines under the wing push the nose up.</li><li>If the push is not enough, a <b>bank</b> lets the nose drop without more force.</li></ul>`,
    acts: [['scn:nu', 'By the book'], ['scn:nu,late', 'Ten seconds late'], ['scn:nu,none', 'Nobody reacts'], ['cmp:nu', 'Compare']],
    x: 'Nose-up out of trim: push, control speed with thrust, use bank to lower the nose if needed. Below-wing engines give a nose-up moment with more thrust.',
    q: { q: 'What is the main threat of a nose-up runaway?', a: ['Loss of speed and stall', 'Overspeed', 'Loss of cabin pressure', 'Engine flameout'], c: 0, why: 'The nose rises, speed is lost and the angle of attack grows towards the stall.' } },
  { t: 'Ten seconds make the difference', s: 'Compare early and late',
    set: { cmp: 'nd', view: 'path' },
    b: `<p>Three aircraft, the same failure at 250 kt. Green reacts after 3 seconds, orange after 10, pink not at all.</p>
<ul><li>In these 7 seconds the stabiliser moves another 1.4°. That more than doubles the <b>force</b> on the column.</li><li>Out-of-trim force grows with the <b>angle</b> and with <b>speed</b>. Both rise together.</li><li>Late does not only mean lower. It means harder to recover.</li></ul>`,
    acts: [['cmp:nd', 'Compare again'], ['view:behind', 'Side by side'], ['scn:nd', 'Only green'], ['scn:nd,late', 'Only orange']],
    x: 'Trim rate × time = angle out of trim. At 0.2° per second, 10 seconds are 2°, about half of the normal range between slow and fast flight.',
    q: { q: 'Electric trim runs at 0.2° per second. How far has the stabiliser moved after 12 s?', a: ['2.4°', '0.6°', '12°', '24°'], c: 0, why: '0.2°/s × 12 s = 2.4°.' } },
  { t: 'Speed is the enemy', s: 'The same mistake at three speeds',
    set: { cmp: 'fast', view: 'path' },
    b: `<p>Three pilots react ten seconds late, at <b>220, 270 and 320 kt</b>. The stabiliser moves by the same angle, the result is not the same.</p>
<ul><li>Air loads grow with the <b>square of the speed</b>. The nose drops faster, and more height is lost.</li><li>The feel system makes the column <b>stiffer</b> as speed rises. Compare the highest forces.</li><li>In a nose-down runaway the speed grows by itself. So reduce <b>thrust</b> early.</li></ul>`,
    acts: [['cmp:fast', 'Compare again'], ['scn:fast', '320 kt by the book'], ['scn:fast,late', '320 kt, late'], ['view:side', 'Side by side']],
    x: 'Aerodynamic loads grow with the square of the speed. In a nose-down out-of-trim state, controlling speed with thrust is part of the memory items.',
    q: { q: 'Why is the thrust reduced in a nose-down runaway?', a: ['To keep the speed and with it the loads low', 'To make the nose rise', 'To save fuel for a diversion', 'To stop the trim motor'], c: 0, why: 'Loads on elevator, column and wheel grow with the square of the speed.' } },
  { t: 'Pulling can stop it', s: 'Column cutout switches',
    set: { scn: 'col', view: 'cockpit' },
    labels: ['Trim wheel', 'Switches'],
    b: `<p>Many 737s have <b>switches at the column</b>. Pull against a nose-down trim, and the electric trim stops. Watch the wheel stop as soon as the pilot pulls.</p>
<ul><li>Ease the column and the trim <b>runs again</b>. So CUTOUT is still needed.</li><li>Not every trim function respects these switches. On the 737 MAX the original MCAS did not stop when the pilots pulled.</li></ul>`,
    acts: [['scn:col', 'With column switches'], ['scn:nd', 'Without'], ['view:behind', 'From behind'], ['view:cockpit', 'Cockpit']],
    x: 'Column-actuated cutout: moving the column against the direction of electric trim interrupts it. It is a help, not a repair.',
    q: { q: 'A column cutout switch has stopped a runaway. Is the failure solved?', a: ['No, the trim can run again when the column is eased', 'Yes, the trim stays off for the rest of the flight', 'Yes, the autopilot can be engaged', 'Yes, but only with flaps up'], c: 0, why: 'The switch opens only while the column is pulled or pushed against the trim. Use CUTOUT.' } },

  { g: 'Living with it, and real accidents' },
  { t: 'The wheel is too heavy', s: 'Relax the column, then crank',
    set: { cmp: 'heavy', view: 'path' },
    labels: ['Stabiliser', 'Elevator'],
    b: `<p>Far out of trim at about 300 kt. When the pilots pull hard, the elevator loads the jackscrew against them. The <b>wheel does not turn</b>.</p>
<ul><li>Green holds level flight and waits until the <b>speed is lower</b>.</li><li>Orange uses the old <b>roller coaster</b>: raise the nose, relax the column, crank while the nose falls, repeat. It needs room below. In this example slowing down is quicker.</li><li>Two pilots on both wheels help.</li></ul>`,
    acts: [['cmp:heavy', 'Compare again'], ['scn:heavy', 'Slow down first'], ['scn:heavy,coaster', 'Roller coaster'], ['view:tail', 'Tail']],
    x: 'Elevator opposite to the stabiliser raises the load on the jackscrew. Reduce speed and column force to make manual trim possible. The 1982 Boeing 737-200 training manual describes the roller coaster technique.',
    q: { q: 'Manual trim nose up is impossible while you pull hard at high speed. What helps?', a: ['Relax the column force for a moment and crank', 'Pull harder and crank', 'Increase speed', 'Switch the hydraulics off'], c: 0, why: 'Less elevator means less load on the jackscrew. The wheel becomes light enough to turn.' } },
  { t: 'Landing with a jammed stabiliser', s: 'Plan the approach around it',
    set: { bal: { kt: 160, conf: 5, by: 'elev', tu: -0.4 }, view: 'tail' },
    labels: ['Stabiliser', 'Elevator'],
    b: `<p>The stabiliser is stuck where it was at 250 kt. Now the aircraft flies 160 kt with flaps, and the <b>elevator</b> must do the rest. The pilot pulls all the time.</p>
<ul><li>A slightly higher speed and <b>less flap</b> leave more elevator for the flare.</li><li>Configure <b>early</b>, change speed slowly, fly a long and stable final.</li><li>Think about the <b>go-around</b> before you start: thrust pushes the nose up.</li></ul>`,
    acts: [['bal:kt=160,conf=5,by=elev,tu=-0.4', 'Jammed at 3.6 units'], ['bal:kt=160,conf=5,by=elev,tu=-2.5', 'Jammed at 1.5 units'], ['bal:kt=190,conf=5,by=elev,tu=-2.5', 'The same, 190 kt'], ['view:side', 'From the side']],
    x: 'Jammed stabiliser: landing with reduced flaps and a higher approach speed, larger landing distance, limited elevator for the flare. Follow the checklist.',
    q: { q: 'The stabiliser is jammed in its cruise position. What do you expect on the approach?', a: ['Constant pull on the column', 'Constant push on the column', 'No force, trim is not needed', 'Only roll forces'], c: 0, why: 'Slow flight needs more nose-up trim than cruise. The elevator has to provide the missing part.' } },
  { t: 'Fighting the autopilot', s: 'Nagoya 1994',
    set: { run: 'apfight', view: 'tail' },
    labels: ['Stabiliser', 'Elevator', 'Trim wheel'],
    b: `<p>On approach the autopilot goes into <b>go-around mode</b> and wants to climb. The pilot pushes against it. The autopilot answers with <b>nose-up trim</b>. Elevator and stabiliser work against each other.</p>
<ul><li>Then the pilot adds thrust. The elevator is at its stop, and the <b>nose rises anyway</b>.</li><li>China Airlines 140, an A300-600, crashed this way at Nagoya: stabiliser at 12.3° nose up, pitch above 50°, stall. 264 people died.</li></ul>`,
    acts: [['run:apfight', 'Play again'], ['view:side', 'From the side'], ['view:cockpit', 'Trim wheel'], ['view:path', 'Whole path']],
    x: 'Never push or pull against an engaged autopilot. If it does not do what you want: disconnect it, check the trim, fly by hand. The model shows the principle with a 737.',
    q: { q: 'The autopilot does something you do not want. What is right?', a: ['Disconnect it, fly by hand and check the trim', 'Push against it until it gives in', 'Switch off the flight director', 'Extend the speed brakes'], c: 0, why: 'Against a steady column force some autopilots trim the stabiliser the other way. When it disconnects, the aircraft is far out of trim.' } },
  { t: 'When autotrim stops', s: 'Perpignan 2008',
    set: { run: 'abslow', view: 'side' },
    labels: ['Stabiliser', 'Elevator'],
    b: `<p>The A321neo slows down with idle thrust. Autotrim moves the stabiliser <b>nose up</b> step by step, and nobody notices. Then the aircraft falls into <b>direct law</b>: autotrim stops, the stabiliser <b>stays there</b>.</p>
<ul><li>Full thrust now lifts the nose, speed is lost, <b>stall</b>.</li><li>XL Airways 888T, an A320 with blocked angle of attack sensors, was lost near Perpignan this way.</li><li>USE MAN PITCH TRIM means: turn the wheel <b>forward</b> with your hand.</li></ul>`,
    acts: [['run:abslow', 'Trim forgotten'], ['run:abfix', 'With manual trim'], ['view:tail', 'Tail'], ['view:path', 'Whole path']],
    x: 'After a change to direct law check the pitch trim. At low speed autotrim may have moved the stabiliser far nose up, and thrust adds to the nose-up moment.',
    q: { q: 'Why did full thrust make things worse in this case?', a: ['Thrust pitched the nose up while the stabiliser was still nose up', 'It reduced the lift', 'It moved the centre of gravity aft', 'It switched off the ailerons'], c: 0, why: 'Engines under the wing push the nose up. With nose-up trim the elevator could not hold it.' } },
  { t: 'When the screw fails', s: 'Alaska 261, 2000',
    set: { run: 'nut', view: 'jack' },
    labels: ['Jackscrew', 'Ball nut', 'Threads failed'],
    b: `<p>The nut is worn, still holds, then its <b>threads shear off</b>. Nothing holds the stabiliser any more. It swings leading edge up, and even full pull is not enough.</p>
<ul><li>Alaska Airlines 261, an MD-83, lost its jackscrew threads because of <b>missing grease</b>. 88 people died.</li><li>So the jackscrew gets regular lubrication, and its <b>play</b> is measured.</li><li>Lesson for pilots: with a jammed or strange trim, do not experiment. <b>Land</b>.</li></ul>`,
    acts: [['run:nut', 'Play again'], ['view:side', 'From the side'], ['view:path', 'Whole path'], ['slow:0.5', 'Slow motion']],
    x: 'The jackscrew is a critical part: one load path must always hold. Lubrication and end-play checks are mandatory maintenance tasks. The model shows the principle with a 737.',
    q: { q: 'What caused the loss of Alaska Airlines 261?', a: ['Worn jackscrew nut threads after insufficient lubrication', 'An autopilot software fault', 'Ice on the wing', 'A wrong take-off trim setting'], c: 0, why: 'The threads of the acme nut wore down and failed. The stabiliser was free.' } },
  { t: 'Your turn', s: 'Hold, disconnect, cut out, crank',
    set: { hand: 'nd', view: 'behind' },
    b: `<p>The controls are yours. After a few seconds the trim runs away. The message at the top left tells you the <b>next step</b>.</p>
<ul><li>Drag the column, or use the arrow keys. It <b>stays</b> where you hold it.</li><li>Press <b>CUTOUT</b>. Then “Turn ▲” or “Turn ▼” cranks the wheel until you press again.</li><li>Ease the column as the force fades. At the end you see how you did.</li></ul>`,
    acts: [['hand:nd', 'Nose down'], ['hand:nu', 'Nose up'], ['hand:stuck', 'CUTOUT fails'], ['tab:fly', 'Surprise and more']],
    x: 'Say it aloud: column hold, autopilot off, autothrottle off, pitch and speed, CUTOUT, hold the wheel, trim by hand.',
    q: { q: 'The runaway is stopped and the aircraft is in trim. What now?', a: ['Leave the switches at CUTOUT and plan the landing', 'Set the switches back and engage the autopilot', 'Continue as before', 'Climb to a higher level'], c: 0, why: 'The cause is still there. Trim by hand, tell ATC, use the checklist and plan an early, long approach.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'trimmung', open: setupLesson, act, isActive: lesActive }); }
const balArg = v => Object.fromEntries(v.split(',').map(p => { const [k, x] = p.split('='); return [k, k === 'by' ? x : +x]; }));
function setupLesson(k) {
  const s = lessonItems[k].set; S.slow = 1; S.show = s.show || ''; PR.on = false;
  if (s.view) S.view = s.view; if (s.bal) balance(s.bal); else if (s.run) runScr(s.run); else if (s.cmp) compare(s.cmp); else if (s.hand) hand(s.hand); else demo(s.scn, s.tech); viewsFor(s.view);
}
// Knöpfe: «scn:störung,technik», «cmp:…», «run:ablauf,richtung», «bal:kt=…,cg=…» , «hand:…» (selbst fliegen), «view:…», «slow:0.5», «tab:…»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), L = LES && LES.current >= 0 ? lessonItems[LES.current].set : {};
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { if (S.mode === 'cmp' && !['path', 'behind', 'side'].includes(v)) demo(CMP[S.cmp].scn, 'ok'); viewsFor(v); return; } if (k === 'slow') { S.slow = S.slow === +v ? 1 : +v; syncUi(); return; }
  S.show = L.show || '';
  if (k === 'bal') { const o = Object.assign({ kt: 250, cg: 22, conf: 0, by: 'trim', tu: 0 }, balArg(v)); if (S.mode === 'bal') { balSet(o); syncUi(); } else { balance(o); viewsFor(''); } return; }
  if (k === 'scn') { const [a, b] = v.split(','); demo(a, b); } else if (k === 'cmp') compare(v); else if (k === 'run') { const [a, b] = v.split(','); runScr(a, +b || 1); } else if (k === 'hand') hand(v); viewsFor(k === 'hand' && ['path', 'cockpit', 'jack'].includes(S.view) ? 'behind' : '');
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), [a, b] = v.split(',');
  if (k === 'view') return S.view === v; if (k === 'slow') return S.slow === +v; if (k === 'run') return S.mode === 'fly' && S.who === 'run' && S.run === a && (!b || +b === S.dir); if (k === 'cmp') return S.mode === 'cmp' && S.cmp === v;
  if (k === 'bal') { const o = Object.assign({ kt: 250, cg: 22, conf: 0, by: 'trim', tu: 0 }, balArg(v)); return S.mode === 'bal' && ['kt', 'cg', 'conf', 'by'].every(q => BAL[q] === o[q]) && (o.by === 'trim' || BAL.tu === o.tu); }
  if (k === 'hand') return S.mode === 'fly' && S.who === 'user' && S.pick === v; if (k === 'scn') return S.mode === 'fly' && S.who === 'demo' && S.scn === a && S.tech === (b || 'ok'); return false;
}
