// Lektionen «Schritt für Schritt» (gemeinsamer Rahmen): Watch · Try it · Exam tip · Question.
const LESSONS = [
  { g: 'The decision' },
  { t: 'What V1 means', s: 'The first action, not the first thought', set: { view: 'over', cmp: 'go' }, labels: ['V1', 'Full braking', 'Left', 'Continue'],
    b: `<p>An A321neo of 79 t takes off with 1,650 m of runway ahead. One second before <b>V<sub>1</sub></b> an engine fails. The pink aircraft stops, the blue one continues.</p><p>Both work, and that is what V<sub>1</sub> is for. It is the <b>highest speed at which the first action to stop may begin</b>. At V<sub>1</sub> the decision is already made.</p>
<ul><li>Follow the coloured strip beside the runway: accelerate, react, brake, runway left.</li><li>Watch from the runway end.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:side', 'From the side'], ['view:end', 'Runway end'], ['cmp:off', 'Without the blue one']],
    x: 'V<sub>1</sub> is the maximum speed at which the pilot must take the first action (brakes, thrust, spoilers) to stop within the accelerate-stop distance. It is also the minimum speed at which the take-off can be continued after an engine failure.',
    q: { q: 'V<sub>1</sub> is the speed …', a: ['by which the first action to stop must have been taken', 'at which the pilot starts to think about stopping', 'at which the engine fails', 'at which the aircraft is rotated'], c: 0, why: 'Recognising and deciding take time. That time lies before V<sub>1</sub>, in this example the last second before it.' } },
  { t: 'Below 100 knots', s: 'Stop for everything', set: { view: 'over', o: { ev: 'door', vE: 55 }, cmp: 'off' }, labels: ['Left', 'Full braking', 'First action'],
    b: `<p>An amber door caution at 55 kt. The crew stops from about 60 kt and has over 1,200 m of runway left.</p><p>In the <b>low speed</b> part a stop costs little: a few megajoules in the brakes and some lost time. So below 100 kt the crew rejects for <b>any</b> fault. More than three quarters of all rejected take-offs happen below 80 kt.</p>
<ul><li>Compare the kinetic energy with a stop from V<sub>1</sub>.</li></ul>`,
    acts: [['ev:door|vE:55', 'Door caution, 55 kt'], ['ev:eng|vE:98', 'Engine failure, 98 kt'], ['ev:eng|vE:v1', 'Engine failure at V1'], ['view:energy', 'Energy']],
    x: 'Airlines split the take-off roll at 80 kt or 100 kt. The pilot monitoring calls that speed. Below it: reject for any warning, caution or unusual noise.',
    q: { q: 'At 55 kt an amber caution comes on. What is the usual decision?', a: ['Reject the take-off', 'Continue, it is only amber', 'Continue and look it up at 1,500 ft', 'Reduce the thrust and continue'], c: 0, why: 'At low speed a stop is easy and safe, so there is no reason to take a fault into the air.' } },
  { t: '100 knots to V1', s: 'Stop only for a few things', set: { view: 'side', o: { ev: 'fire', vE: 112 }, cmp: 'off' }, labels: ['Reject'],
    b: `<p>Now the engine burns at 112 kt. The energy grows with the <b>square</b> of the speed, and the runway left shrinks by about 60 m every second. Only serious things justify a stop. Everything else waits until the aircraft is in the air.</p>
<p>The short list: <b>fire</b> or severe damage, sudden <b>loss of thrust</b>, a clear sign that the aircraft <b>will not fly</b>, or a <b>red</b> warning.</p>
<ul><li>Look at the fire from the side, then at the warning in the cockpit.</li></ul>`,
    acts: [['ev:fire|vE:112', 'Engine fire, 112 kt'], ['ev:eng|vE:112', 'Engine failure, 112 kt'], ['view:cockpit', 'Cockpit'], ['view:over', 'Overview']],
    x: 'High speed regime: be go-minded. Only about 2 % of all rejected take-offs start above 120 kt, but most of the overruns come from there.',
    q: { q: 'At 115 kt, 13 kt below V<sub>1</sub>, which event calls for a rejected take-off?', a: ['Engine fire warning', 'A side window opens', 'Loss of one navigation display', 'A cabin door caution'], c: 0, why: 'A fire is on the short list. The others do not stop the aircraft from flying safely.' } },
  { t: 'Two seconds late', s: 'What a delay costs', set: { view: 'over', o: { react: 3 }, cmp: 'ref' }, labels: ['Past the end', 'React', 'Action at V1', 'Off the end'],
    b: `<p>The engine fails at the same point, but the hand waits for <b>three</b> seconds instead of one. The aircraft keeps rolling on one engine at over 65 m per second.</p><p>The first action comes only 3 kt above V<sub>1</sub>. The aircraft still crosses the runway end at about 25 kt. The blue one acted at V<sub>1</sub> and stopped with about 150 m left.</p>
<ul><li>Go through the reaction times and look at the yellow part of the strip.</li></ul>`,
    acts: [['react:1', '1 second'], ['react:2', '2 seconds'], ['react:3', '3 seconds'], ['react:4', '4 seconds'], ['view:end', 'Runway end']],
    x: 'The certified accelerate-stop distance contains only a distance equal to 2 seconds at V<sub>1</sub>. Runway margin on the day is luck, not planning.',
    q: { q: 'Why does a small excess above V<sub>1</sub> matter so much on a limiting runway?', a: ['Both the speed and the point where braking starts are too far along', 'The brakes do not work above V<sub>1</sub>', 'The spoilers are locked above V<sub>1</sub>', 'The anti-skid switches off'], c: 0, why: 'Every second costs about 65 m of runway and adds energy that the brakes must absorb.' } },
  { t: 'After V1: go', s: 'The stop is no longer covered', set: { view: 'over', o: { vE: 132, dec: 'go' }, cmp: 'go' }, labels: ['35 ft', 'Stop', 'Continue', 'One engine'],
    b: `<p>The engine fails at 132 kt, 4 kt after V<sub>1</sub>. The pink aircraft continues on one engine, rotates at V<sub>R</sub> and reaches 35 ft before the end of the clearway.</p><p>The blue one stops anyway, and rolls <b>off the end</b>.</p>
<ul><li>Swap the roles.</li><li>Then let the engine fail at 100 kt and continue: now that is the wrong choice.</li></ul>`,
    acts: [['dec:go|vE:132', 'Fails at 132 kt, go'], ['dec:stop|vE:132', 'Fails at 132 kt, stop'], ['dec:go|vE:100', 'Fails at 100 kt, go'], ['view:side', 'From the side']],
    x: 'More than half of the overruns after a rejected take-off began above V<sub>1</sub>. At V<sub>1</sub> the captain takes the hand off the thrust levers.',
    q: { q: 'An engine fails just after V<sub>1</sub> on a field-length limited runway. The correct action is to …', a: ['continue the take-off', 'reject, using maximum braking', 'reject, using full reverse', 'wait for V<sub>R</sub> and then decide'], c: 0, why: 'After V<sub>1</sub> only the continued take-off is covered by the distances.' } },
  { t: 'When it cannot fly', s: 'Ypsilanti 2017', set: { view: 'side', o: { ev: 'jam', rev: 2 }, cmp: 'go' }, labels: ['Reject', 'Continue'],
    b: `<p>There is one exception. The pilot pulls at V<sub>R</sub> and the nose <b>does not lift</b>: the elevator is jammed. The only choice left is the speed at which the aircraft leaves the runway.</p><p>In March 2017 an MD-83 in Ypsilanti, Michigan, had this fault. The captain rejected far above V<sub>1</sub>. The aircraft ran through the safety area behind the runway, and all 116 people survived.</p>
<ul><li>Compare the speed at the runway end with and without the stop.</li></ul>`,
    acts: [['cmp:go', 'Blue one continues'], ['view:end', 'Runway end'], ['view:over', 'Overview'], ['end:emas', 'With EMAS'], ['end:resa', 'RESA only']],
    x: 'Above V<sub>1</sub> a rejected take-off is considered only if the aircraft is unable to fly, or if it is doubtful that it can fly safely.',
    q: { q: 'Which situation can justify a stop after V<sub>1</sub>?', a: ['The aircraft does not respond when the pilot pulls to rotate', 'Engine fire warning', 'Engine failure', 'A tyre burst'], c: 0, why: 'An aircraft with a fire or a failed engine can still fly. One that cannot be rotated cannot.' } },

  { g: 'Making the stop' },
  { t: 'The first three seconds', s: 'Levers, spoilers, brakes', set: { view: 'cockpit', at: 'event', back: 3, rate: 0.5, cmp: 'off' },
    b: `<p>The captain keeps a hand on the thrust levers until V<sub>1</sub>. On “STOP” several things happen almost together:</p>
<ul><li><b>Levers to idle</b>, then to reverse.</li><li>The armed <b>ground spoilers</b> come up.</li><li>They trigger <b>autobrake MAX</b>.</li><li>The first officer checks the spoilers, the reverse and the deceleration and calls them.</li></ul><p>Here the time runs at half speed.</p>`,
    acts: [['at:act', 'The moment of the stop'], ['ck:ewd', 'Engine screen'], ['ck:sd', 'Wheel page'], ['view:cockpit', 'Whole cockpit'], ['view:chase', 'From behind']],
    x: 'The captain usually has the authority to reject, whoever flies the take-off. The first action for a jet is thrust to idle with maximum braking.',
    q: { q: 'What are the first actions in a rejected take-off?', a: ['Thrust levers idle, maximum braking, spoilers', 'Flaps up, then brakes', 'Call the tower, then brake', 'Engine shut down, then brakes'], c: 0, why: 'Stopping comes first. Talking and checklists wait until the aircraft stands.' } },
  { t: 'Ground spoilers', s: 'Weight on the wheels', set: { view: 'wing', o: { spl: false, brk: 'auto' }, cmp: 'ref', at: 'act', back: 2 }, labels: ['Reject', 'Action at V1'],
    b: `<p>A brake can only use the weight that rests on the wheel. At 128 kt the wing still carries part of the aircraft. The <b>spoilers</b> destroy that lift.</p><p>Without them the wheels carry less, and the autobrake is not triggered either. The pink aircraft crosses the end at about 25 kt. The blue one has its spoilers and stops with about 150 m left.</p>
<ul><li>Switch the spoilers on and off and look at the wing.</li><li>Without spoilers, press the pedals at once: it stops with about 65 m left.</li></ul>`,
    acts: [['spl:0|brk:auto', 'No spoilers'], ['spl:0|brk:man', 'No spoilers, pedals'], ['spl:1|brk:auto', 'With spoilers'], ['view:wing', 'Look at the wing'], ['view:end', 'Runway end']],
    x: 'Spoilers dump the lift, so more weight is on the wheels and the brakes work better. That is worth more than the extra drag. On many types they also trigger the autobrake.',
    q: { q: 'The main effect of the ground spoilers in a rejected take-off is …', a: ['more load on the wheels, so better braking', 'more aerodynamic drag, which does most of the stopping', 'less load on the tyres', 'cooling air for the brakes'], c: 0, why: 'The drag helps a little at high speed. The larger part comes from the brakes, and they need the weight.' } },
  { t: 'Brake hard and stay on it', s: 'Autobrake MAX or full pedals', set: { view: 'over', o: { brk: 'half' }, cmp: 'ref' }, labels: ['Past the end', 'Full braking', 'Off the end', 'Action at V1'],
    b: `<p>Most pilots have never used <b>maximum braking</b>. It feels far too hard, so they press too gently or let go too early.</p><p>With half pressure this aircraft leaves the runway at about 70 kt. With the pedals released after 5 seconds it leaves at nearly 60 kt.</p>
<ul><li>Try all four and compare the red part of the strip.</li></ul>`,
    acts: [['brk:auto', 'Autobrake MAX'], ['brk:half', 'Half pressure'], ['brk:late', '3.5 s late'], ['brk:fade', 'Released early']],
    x: 'Autobrake MAX (or RTO) is armed for every take-off. It brakes at full pressure at once. The crew must not disconnect it before the stop is certain.',
    q: { q: 'What is the most common weakness in the braking during a rejected take-off?', a: ['Maximum braking comes late or is released too early', 'The brakes are applied too hard', 'The parking brake is used', 'The anti-skid is overloaded'], c: 0, why: 'Full pedals are needed until the aircraft stands or the stop is certain.' } },
  { t: 'Autobrake below 72 knots', s: 'When nothing happens by itself', set: { view: 'wing', o: { ev: 'door', vE: 55 }, cmp: 'off', at: 'act', back: 2 }, labels: ['Reject'],
    b: `<p>The stop begins at about 60 kt. On the A320 family the ground spoilers come up by themselves only <b>above 72 kt</b>, and without spoilers there is no autobrake.</p><p>So the pilot must press the <b>pedals</b>. Here the crew needs two seconds to notice it.</p>
<ul><li>Look at the wing: the spoilers stay in at the low speed.</li><li>Compare with a stop from 100 kt.</li></ul>`,
    acts: [['ev:door|vE:55|brk:auto', 'Stop at 60 kt'], ['ev:door|vE:55|brk:man', 'Pedals at once'], ['ev:eng|vE:97|brk:auto', 'Stop at 100 kt'], ['view:side', 'From the side']],
    x: 'Automatic systems have conditions. The pilot monitoring calls out if spoilers, reverse or deceleration are missing, and the pilot brakes by foot.',
    q: { q: 'The autobrake is armed for take-off, but the aircraft does not slow down after the levers are closed at 60 kt. What do you do?', a: ['Brake with the pedals', 'Arm the autobrake again', 'Set take-off thrust', 'Wait for the spoilers'], c: 0, why: 'Below the threshold the autobrake does not start. The pedals always work.' } },
  { t: 'Reverse thrust', s: 'A bonus on a dry runway', set: { view: 'energy', o: { ev: 'tyre', vE: 105, rev: 2 }, cmp: 'off', at: 'act', back: 2 }, labels: ['Kinetic', 'Brakes', 'Reverse', 'Drag'],
    b: `<p>The columns show where the energy goes. On a dry runway nearly all of it ends up in the <b>brakes</b>. The reversers take about a tenth.</p><p>The certified distance for a <b>dry</b> runway therefore contains <b>no</b> reverse thrust. If you use it, you have a small reserve. On a <b>wet</b> runway reverse may be counted.</p>
<ul><li>Compare no reverse with two engines.</li></ul>`,
    acts: [['rev:0', 'No reverse'], ['rev:2', 'Two engines'], ['view:wing', 'Look at the engine'], ['view:energy', 'Energy columns']],
    x: 'CS 25.109: no credit for reverse thrust in the dry accelerate-stop distance. For the wet distance it may be included. Reverse works best at high speed.',
    q: { q: 'The accelerate-stop distance for a dry runway is calculated …', a: ['without reverse thrust', 'with reverse thrust on all engines', 'with reverse thrust on one engine', 'without brakes'], c: 0, why: 'On a dry runway the reversers count as an extra margin.' } },
  { t: 'Wet runway, dry V1', s: 'The wrong number on the card', set: { view: 'over', c: { sfc: 'wet' }, o: { dryV1: true, rev: 1 }, cmp: 'ref' }, labels: ['Past the end', 'V1', 'Off the end', 'Action at V1'],
    b: `<p>The runway is wet, but the crew uses the V<sub>1</sub> for a <b>dry</b> runway: 128 kt. The tyres grip less and the aircraft leaves the end at about 70 kt.</p><p>The blue one uses the <b>wet V<sub>1</sub></b> of 116 kt, 12 kt less, and stops on the runway.</p>
<ul><li>Switch between the two V<sub>1</sub>.</li><li>Take away the reverser: on this wet runway it is part of the calculation.</li></ul>`,
    acts: [['dryV1:1', 'Dry V1, 128 kt'], ['dryV1:0', 'Wet V1, 116 kt'], ['rev:0', 'No reverse'], ['rev:1', 'One reverser'], ['sfc:dry', 'Dry runway']],
    x: 'A lower V<sub>1</sub> gives a shorter stop and a longer take-off after an engine failure. That is why the screen height on a wet runway may be reduced to 15 ft.',
    q: { q: 'Compared with a dry runway, V<sub>1</sub> on a wet runway is …', a: ['lower', 'higher', 'the same', 'equal to V<sub>R</sub>'], c: 0, why: 'The brakes work less well, so the stop must start from a lower speed.' } },
  { t: 'Without anti-skid', s: 'A locked wheel brakes badly', set: { view: 'chase', o: { skid: false, brk: 'man' }, cmp: 'ref', at: 'act', back: 2 }, labels: ['Reject', 'Action at V1'],
    b: `<p>Under full braking a wheel locks quickly. A sliding tyre grips less, cannot be steered and wears through in seconds. The <b>anti-skid</b> releases the brake for a moment each time a wheel starts to slide.</p><p>Without it this aircraft leaves the runway at over 50 kt. The dark tyre marks show the sliding wheels.</p>
<ul><li>Switch the anti-skid on and off.</li></ul>`,
    acts: [['skid:0', 'Anti-skid off'], ['skid:1', 'Anti-skid on'], ['view:over', 'Overview'], ['view:side', 'From the side']],
    x: 'With the anti-skid inoperative the accelerate-stop distance grows a lot. The take-off mass and V<sub>1</sub> must be reduced according to the flight manual or the MEL.',
    q: { q: 'With the anti-skid inoperative, V<sub>1</sub> and the field-limited mass are …', a: ['lower', 'higher', 'unchanged', 'only changed on a wet runway'], c: 0, why: 'The stop needs more distance, on a dry runway too.' } },

  { g: 'What goes wrong' },
  { t: 'Tyre burst near V1', s: 'Go, do not stop', set: { view: 'side', o: { ev: 'tyre', vE: 118, dec: 'go' }, cmp: 'off', at: 'event', back: 3 }, labels: ['Continue'],
    b: `<p>A bang and strong vibration at 118 kt. It feels terrible, but the engines are fine and the aircraft <b>flies</b>.</p><p>A stop now would need full braking with fewer good tyres, and pieces of rubber can damage brake lines and engines. In the last <b>20 kt before V<sub>1</sub></b> the crew continues and lands later with a lighter aircraft.</p>
<ul><li>Continue, then stop, and compare the runway left.</li></ul>`,
    acts: [['dec:go|vE:118', 'Continue'], ['dec:stop|vE:118|rev:2', 'Stop'], ['dec:stop|vE:70|rev:2', 'Burst at 70 kt, stop'], ['view:wing', 'Look at the wheels']],
    x: 'Learjet 60, Columbia 2008: tyres failed near V<sub>1</sub>, the crew rejected above V<sub>1</sub>, and the damage also disabled the reversers. The aircraft overran and four people died.',
    q: { q: 'A tyre fails 10 kt below V<sub>1</sub>. All engine values are normal. The best decision is usually to …', a: ['continue the take-off', 'reject with maximum braking', 'reject with reverse thrust only', 'reduce thrust and keep rolling'], c: 0, why: 'With a burst tyre the braking is worse than calculated. The aircraft can fly and will land with less mass on a long runway.' } },
  { t: 'Red at the start', s: 'Configuration warning', set: { view: 'cockpit', o: { ev: 'config', vE: 8 }, cmp: 'off', at: 'event', back: 2 },
    b: `<p>The thrust goes up and at once a <b>red</b> warning comes: the flaps are not in a take-off position. The aircraft has hardly moved.</p><p>Close the levers and stop. The brakes stay almost cold.</p>
<ul><li>Read the message on the engine screen.</li><li>The same check can be made while taxiing with the T.O CONFIG button.</li></ul>`,
    acts: [['ck:ewd', 'Message'], ['view:cockpit', 'Whole cockpit'], ['at:event', 'Again'], ['view:side', 'From outside']],
    x: 'The take-off configuration warning looks at flaps, slats, trim, spoilers and parking brake when take-off thrust is set. Never set the flaps quickly and go on.',
    q: { q: 'Take-off thrust is set and the configuration warning sounds. You …', a: ['reject the take-off', 'set the flaps and continue', 'silence it and continue', 'reduce the thrust to climb power'], c: 0, why: 'It is at very low speed and it is red. There is no reason to go.' } },
  { t: 'Warnings held back', s: 'T.O INHIBIT', set: { view: 'cockpit', ck: 'ewd', o: { ev: 'none', dec: 'go' }, cmp: 'off', at: 'kt100', back: 6 },
    b: `<p>Above 80 kt the engine screen shows <b>T.O INHIBIT</b>. From here to 1,500 ft the computer keeps less important messages to itself, so nobody is tempted to stop for them.</p><p>Engine fire, engine failure and a few others still come through.</p>
<ul><li>Watch the magenta words appear at 80 kt.</li><li>Then let the engine burn at 112 kt.</li></ul>`,
    acts: [['ev:none|dec:go|at:kt100', 'Normal take-off'], ['ev:fire|vE:112|dec:stop|at:event', 'Engine fire, 112 kt'], ['ck:ewd', 'Engine screen'], ['view:cockpit', 'Whole cockpit']],
    x: 'If a warning does appear in the high speed part, it is one that the designers consider important. Airbus holds back messages from 80 kt to 1,500 ft or for 2 minutes after lift-off.',
    q: { q: 'Why are many warnings inhibited during the take-off roll?', a: ['To avoid unnecessary rejected take-offs at high speed', 'To save electrical power', 'Because the sensors do not work on the ground', 'To protect the engines'], c: 0, why: 'A minor fault can be handled in the air. A stop at high speed is the larger risk.' } },
  { t: 'Engine fire on the runway', s: 'Chicago 2016', set: { view: 'side', o: { ev: 'fire', vE: 122, react: 1 }, cmp: 'off', at: 'event', back: 3 }, labels: ['Reject', 'Stopped'],
    b: `<p>In Chicago a disc in the right engine of a Boeing 767 broke apart close to V<sub>1</sub> (134 kt). Fuel burned under the wing. The captain rejected at once, and everybody got out.</p><p>The stop is only the first part. Then: <b>parking brake, tell the tower and the cabin, engine off, fire handle, evacuate if needed</b> on the side without fire.</p>
<ul><li>Follow the stop to the end.</li><li>Keep the nose straight. Turn off only if it is safe.</li></ul>`,
    acts: [['view:side', 'From the side'], ['view:chase', 'From behind'], ['view:cockpit', 'Cockpit'], ['at:stopped', 'After the stop']],
    x: 'Engines must be shut down before the evacuation starts. In Chicago one passenger was badly hurt because the other engine was still running.',
    q: { q: 'The aircraft has stopped after an engine fire. What comes before the evacuation order?', a: ['Parking brake on and engines shut down', 'Flaps up', 'Taxi off the runway', 'Wait for the brakes to cool'], c: 0, why: 'Slides near a running engine are deadly, and the aircraft must not move.' } },

  { g: 'Energy' },
  { t: 'Half m v squared', s: 'Why the last 30 knots hurt', set: { view: 'energy', cmp: 'off', at: 'act', back: 2 }, labels: ['Kinetic', 'Brakes', 'Reverse', 'Drag'],
    b: `<p>At V<sub>1</sub> this aircraft carries about 180 MJ of <b>kinetic energy</b>. In less than 20 seconds most of it becomes heat in the brakes, about 42 MJ in each of the four.</p><p>From 100 kt it is 113 MJ, from 60 kt only 43 MJ. Double the speed means <b>four times</b> the energy.</p>
<ul><li>Watch the blue column melt into the red one.</li></ul>`,
    acts: [['vE:v1', 'Stop at V1'], ['vE:97', 'Stop at 100 kt'], ['vE:57', 'Stop at 60 kt'], ['m:60000|pos:A', '60 t'], ['m:79000|pos:C', '79 t']],
    x: 'Brake energy depends on mass and on the <b>true ground speed</b> squared: a tailwind, a hot day or a high aerodrome raise it at the same indicated V<sub>1</sub>.',
    q: { q: 'A take-off is rejected at 140 kt instead of 100 kt ground speed. The kinetic energy is about …', a: ['twice as high', '1.4 times as high', 'four times as high', 'the same'], c: 0, why: '(140 / 100)² = 1.96.' } },
  { t: 'VMBE', s: 'The brakes set a limit too', set: { mode: 'heat', view: 'wheel', c: { pos: 'A', m: 89000, wind: -10, oat: 35 }, hm: 0 }, labels: ['Carbon', 'Wheel', 'Tyre'],
    b: `<p>89 t, 35 °C and 10 kt tailwind on the long runway. There is enough distance, but each brake must take about 67 MJ. The discs glow at over 1,300 °C.</p><p><b>V<sub>MBE</sub></b> is the maximum speed from which the brakes can absorb the energy of a stop. V<sub>1</sub> must not be higher.</p>
<ul><li>Compare with the light aircraft and with calm wind.</li></ul>`,
    acts: [['m:89000|wind:-10|oat:35|hm:0', '89 t, hot, tailwind'], ['m:89000|wind:0|oat:15|hm:0', '89 t, calm, 15 °C'], ['m:60000|wind:0|oat:15|hm:0', '60 t'], ['view:side', 'From the side']],
    x: 'V<sub>1</sub> ≤ V<sub>MBE</sub>. The limit bites with a high mass, tailwind, high temperature, high aerodrome and downhill slope, when the runway is long and V<sub>1</sub> high.',
    q: { q: 'Which change raises the energy the brakes must absorb in a stop from the same indicated V<sub>1</sub>?', a: ['A tailwind instead of calm wind', 'A headwind instead of calm wind', 'A lower temperature', 'A lower mass'], c: 0, why: 'With a tailwind the ground speed is higher at the same indicated speed.' } },
  { t: 'The heat comes later', s: 'Fuse plugs', set: { mode: 'heat', view: 'wheel', c: { pos: 'A', m: 89000 }, hm: 0 }, labels: ['Carbon', 'Fuse', 'Wheel', 'Tyre'],
    b: `<p>The aircraft stands, but the heat moves on: from the carbon discs into the <b>wheel</b> and the <b>tyre</b>. The pressure rises and the metal gets weaker.</p><p>Before the wheel can burst, small plugs in the rim melt at <b>177 °C</b> and let the air out. Here that happens after about 8 minutes, long after the stop.</p>
<ul><li>Jump through the hour and watch the plug and the tyre.</li></ul>`,
    acts: [['hm:0', 'Just stopped'], ['hm:6', '6 min'], ['hm:12', '12 min'], ['hm:45', '45 min'], ['view:side', 'From the side']],
    x: 'Fuse plugs release the tyre pressure before the wheel or tyre bursts from the heat. Approach hot wheels only from the front or the rear, never from the side.',
    q: { q: 'What do the fuse plugs in a wheel do?', a: ['They release the tyre pressure when the wheel gets too hot', 'They switch off the brakes when these are too hot', 'They measure the brake temperature', 'They protect the hydraulic lines'], c: 0, why: 'The core melts at a set temperature and the tyre deflates in a controlled way.' } },
  { t: 'Can we try again?', s: 'The next take-off', set: { mode: 'heat', view: 'cockpit', ck: 'sd', c: { pos: 'C' }, hm: 0 }, labels: ['Carbon', 'Wheel'],
    b: `<p>The cockpit indication is <b>late</b>. It peaks about 6 minutes after the stop, here at over 650 °C. A new take-off needs <b>less than 300 °C</b>, in this case after almost half an hour.</p><p>Why? With hot brakes a second stop would start at 300 °C or more, and a leak of hydraulic fluid could catch fire in the wheel well.</p>
<ul><li>Follow the wheel page through the hour.</li><li>Brake fans cool faster, but they also cool the sensor.</li></ul>`,
    acts: [['hm:1', '1 min'], ['hm:6', '6 min'], ['hm:30', '30 min'], ['fan:1', 'Fans on'], ['fan:0', 'Fans off'], ['view:wheel', 'The wheel']],
    x: 'After a rejected take-off, look up the brake cooling time for the energy that was used. A high energy stop also needs a maintenance inspection.',
    q: { q: 'Two minutes after a high speed rejected take-off the brake indication is still low. This means …', a: ['nothing yet, the peak comes several minutes later', 'the brakes were hardly used', 'a new take-off is possible at once', 'the sensor has failed'], c: 0, why: 'The heat needs time to reach the sensor.' } },

  { g: 'The end of the runway' },
  { t: 'RESA and EMAS', s: 'When it was not enough', set: { view: 'end', o: { react: 4, end: 'emas' }, cmp: 'off', at: 'act', back: 4 }, labels: ['RESA', 'EMAS', 'Off the end'],
    b: `<p>This stop came 3 seconds too late. Behind the runway there is a <b>runway end safety area</b>: a cleared, level area for aircraft that overrun.</p><p>Where there is no room, an airport can build an <b>EMAS</b>, a bed of light blocks that break under the wheels and slow the aircraft down. Here it leaves the runway at about 55 kt and stops after about 85 m instead of 130 m.</p>
<ul><li>Compare soft ground and EMAS.</li></ul>`,
    acts: [['end:emas', 'With EMAS'], ['end:resa', 'RESA only'], ['view:side', 'From the side'], ['view:over', 'Overview']],
    x: 'ICAO Annex 14, code number 3 and 4: the RESA starts at the end of the runway strip (60 m) and is at least 90 m long, recommended 240 m. It is not part of the ASDA.',
    q: { q: 'Which statement about the RESA is correct?', a: ['It must not be used in the performance calculation', 'It is part of the ASDA', 'It replaces the stopway', 'It is only for landing short of the runway'], c: 0, why: 'It is a safety area for overruns and undershoots. Only a declared stopway counts for the ASDA.' } },
  { t: 'Your decision', s: 'The drill in real time', set: { mode: 'decide', view: 'cockpit' },
    b: `<p>Now you are the captain. The take-off runs in <b>real time</b>. Press <b>STOP</b> or <b>GO</b> on the picture, or the keys S and G.</p>
<ul><li>Below 100 kt: stop for any fault.</li><li>Up to V<sub>1</sub>: fire, engine failure, red warnings.</li><li>Tyre burst in the last 20 kt: go.</li><li>After V<sub>1</sub>: go, unless it cannot fly.</li></ul><p>The tab <b>Decide</b> keeps your score.</p>`,
    acts: [['case:1', 'Start a take-off'], ['view:cockpit', 'Cockpit'], ['view:chase', 'From behind'], ['view:side', 'From the side']],
    x: 'Before every take-off the crew briefs what they will stop for. A decision that is made in advance takes less than a second.',
    q: { q: 'About half of the rejected take-off overruns studied by the FAA …', a: ['could have continued and landed safely', 'were caused by fire', 'happened below 80 kt', 'happened on runways that were too short for the calculation'], c: 0, why: 'In about 52 % of the cases a continued take-off would have been possible. The stop itself was the larger risk.' } },
];
let LES = null, curLes = -1; const lessonItems = LESSONS.filter(l => !l.g);
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'rejected-takeoff', open: setupLesson, act, isActive }); }
function evTime(v, back) { const e = RJ.evOf(RUN.a, v); return e ? Math.max(0, e.t - (back === undefined ? 4 : back)) : 0; }
let atNow = null;                                                       // Ort, von dem aus nach einer Wahl neu gestartet wird
function setupLesson(k) {
  curLes = k; if (k < 0) { if (S.mode === 'decide') { setMode('run'); go('over'); syncUi(); } return; } const s = lessonItems[k].set || {}; TR.on = false; TR.R = null; S.fan = false; S.rate = s.rate || 1; atNow = [s.at || 'v0', s.back];
  if (s.mode === 'decide') { S.mode = 'decide'; go('cockpit'); newCase(); return; }
  S.mode = s.mode || 'run'; S.c = Object.assign(RJ.defaults(), s.c || {}); S.o = Object.assign(RJ.opt(), s.o || {}); S.cmp = s.cmp || 'off'; S.ck = s.ck || null; decUi(); recompute(); S.hm = s.hm || 0; if (S.mode === 'heat') S.play = true; else replay();
  go(s.view || 'over', false, !!s.ck); syncUi();
}
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
// Nach einer Wahl läuft der Start kurz vor der Störung neu
function replay(ev, back) { if (S.mode === 'decide') return; if (S.mode === 'heat') { S.play = true; return; } const a = ev ? [ev, back] : atNow || ['v0']; setTime(a[0] === 'v0' || !RJ.evOf(RUN.a, a[0]) ? evTime(RJ.evOf(RUN.a, 'event') ? 'event' : 'kt100', 5) : evTime(a[0], a[1])); S.play = true; }
function act(g) {
  let need = false, view = null; const parts = g.split('|'), done = () => { if (LES) LES.refresh && LES.refresh(); };
  for (const q of parts) {
    const i = q.indexOf(':'), k = q.slice(0, i), v = q.slice(i + 1);
    if (k === 'tab') { Rahmen.show(v, true); return; }
    if (k === 'case') { go('cockpit'); newCase(); startCase(); return; }
    if (k === 'view') { if (S.mode === 'heat' && /end|over|energy|chase|wing/.test(v)) { S.mode = 'run'; recompute(); view = v; need = true; continue; } go(v); if (S.mode === 'run' && S.t >= RUN.T - 0.1 && v !== 'wheel') replay(); if (S.mode === 'run' && !/wheel/.test(v)) S.play = true; else if (S.mode === 'heat' && S.hm < RJ.HT_T) S.play = true; syncUi(); return; }
    if (k === 'ck') { S.ck = v; go('cockpit', true, true); S.play = S.mode !== 'decide' || TR.on; if (S.mode === 'run' && S.t >= RUN.T - 0.1) replay(); syncUi(); return; }
    if (k === 'hm') { if (S.mode !== 'heat') S.mode = 'heat'; if (need) recompute(); need = false; S.hm = +v; S.play = parts.length > 1 || +v === 0; if (!/wheel|side|cockpit/.test(S.view)) go('wheel'); if (S.view === 'wheel') WX.def = RUN.H.melt !== null && S.hm > RUN.H.melt ? 2.62 : 0.93; recompute(); syncUi(); return; }
    if (k === 'at') { atNow = [v, v === 'kt100' ? 6 : v === 'stopped' ? 1 : 3]; need = true; continue; }
    if (k === 'std') { S.c = RJ.defaults(); S.o = RJ.opt(); S.cmp = 'ref'; atNow = null; need = true; continue; }
    if (k === 'cmp') { S.cmp = v; need = true; continue; }
    if (k === 'fan') { S.fan = v === '1'; need = true; continue; }
    if (CK.test(k)) S.c[k] = STR.test(k) ? v : +v; else if (OK.test(k)) { S.o[k] = k === 'vE' ? (v === 'v1' ? null : +v) : STR.test(k) ? v : BOO.test(k) ? v === '1' : +v; if (k === 'ev' && parts.length === 1) S.o.vE = v === 'config' ? 8 : S.o.vE === 8 ? null : S.o.vE; }
    need = true;
  }
  if (!need) return; if (S.mode === 'decide') setMode('run'); recompute(); if (view) go(view); if (S.view === 'wheel' && S.mode === 'run') go('over'); if (S.mode === 'heat') { S.play = S.play || S.hm < 1; } else replay(); syncUi();
}
function isActive(g) {
  return g.split('|').every(q => { const i = q.indexOf(':'), k = q.slice(0, i), v = q.slice(i + 1);
    if (k === 'view') return S.view === v && !S.ck; if (k === 'ck') return S.view === 'cockpit' && S.ck === v; if (k === 'cmp') return S.cmp === v; if (k === 'fan') return S.fan === (v === '1'); if (k === 'hm') return S.mode === 'heat' && g.includes('|') ? true : Math.abs(S.hm - v) < 0.05; if (/^(at|case|tab|std)$/.test(k)) return g.includes('|');
    if (k === 'vE') return v === 'v1' ? S.o.vE === null : S.o.vE === +v; if (CK.test(k) || OK.test(k)) return STR.test(k) ? val(k) === v : BOO.test(k) ? S.o[k] === (v === '1') : +val(k) === +v; return false; });
}
