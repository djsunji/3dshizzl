// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug, Startpunkt (Phase + Sekunden), Wetter und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 081 (Gleitflug: bestes Gleiten, Wind, Masse) und 070 (Notverfahren, Notlandung, Wasserung) und dem
// Handbuch der Cessna 172S. Zahlen aus dem Flug: <span data-v="…">, gefüllt in lesAfter.
const W0 = { wd: 200, ws: 10 };
const LESSONS = [
  { g: 'The glide' },
  { t: 'Best glide speed', s: 'Three speeds from the same height',
    set: { mode: 'glide', ias: 68, ws: 0, wd: 32, cmp: true, view: 'over', rate: 10 }, labels: ['55 kt', '68 kt', '90 kt', 'Yverdon'],
    b: `<p>No engine, 3,650 ft above the ground, no wind. Three Cessna 172S glide straight ahead, each at its own speed. <b style="color:#15a34a">68 kt</b> goes furthest: <b><span data-v="d68"></span></b>. It just reaches Yverdon aerodrome.</p>
<ul><li class="lr">Selected: <b><span data-v="vsel"></span></b>, glide distance <b><span data-v="dist"></span></b>.</li><li>68 KIAS is <b>best glide</b> at maximum mass: the best <b>lift/drag ratio</b>, about 9 : 1.</li><li>Rule of thumb: <b>1.5 NM for each 1,000 ft</b>.</li><li>Slower (55 kt): more induced drag, <b><span data-v="d55"></span></b>. Faster (90 kt): more parasite drag, <b><span data-v="d90"></span></b>.</li></ul>`,
    acts: [['ias:55', '55 kt'], ['ias:68', '68 kt'], ['ias:90', '90 kt'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'Best glide speed = maximum lift/drag ratio = minimum drag. Minimum sink speed is lower: longest time in the air, but not the longest distance.',
    q: { q: 'Glide ratio 9 : 1, 2,000 ft above the ground, no wind. How far can you glide, about?', a: ['3 NM', '1.5 NM', '6 NM', '9 NM'], c: 0, why: '2,000 ft × 9 = 18,000 ft, that is 3 NM.' } },
  { t: 'Headwind and tailwind', s: 'Same height, different distance',
    set: { mode: 'glide', ias: 68, wd: 32, ws: 20, cmp: true, view: 'over', rate: 10 }, labels: ['55 kt', '68 kt', '90 kt', 'Yverdon'],
    b: `<p>Wind now: <b><span data-v="wind"></span></b>. At 68 kt the glide covers <b><span data-v="d68"></span></b> over the ground. Yverdon is <b><span data-v="home"></span></b> away.</p>
<ul><li class="lr">Wind <b><span data-v="wind"></span></b>, speed <b><span data-v="vsel"></span></b>: glide distance <b><span data-v="dist"></span></b>.</li><li>The sink rate in the air does not change. The <b>ground speed</b> does.</li><li>In a <b>headwind</b> fly a little faster, about half the headwind on top. Try 76 kt.</li><li>With a <b>tailwind</b> a slightly lower speed gives more distance.</li></ul>`,
    acts: [['wind:32,0', 'Calm'], ['wind:32,20', 'Headwind 20'], ['wind:212,20', 'Tailwind 20'], ['ias:68', '68 kt'], ['ias:76', '76 kt'], ['view:over', 'Overview']],
    x: 'Best glide angle in the air does not depend on wind. The best angle over the ground does: faster into wind, slower with the wind.',
    q: { q: 'You glide into a strong headwind. Which speed gives the longest distance over the ground?', a: ['A little above best glide speed', 'Best glide speed exactly', 'Minimum sink speed', 'Just above the stall'], c: 0, why: 'You leave the headwind sooner. The small loss in lift/drag ratio is less than the gain.' } },
  { t: 'Heavy or light', s: 'Mass changes the speed, not the distance',
    set: { mode: 'glide', ias: 0, m: 2550, ws: 0, wd: 32, view: 'chase', rate: 4 }, labels: ['Yverdon'],
    b: `<p>Mass <b><span data-v="mass"></span></b>: best glide is <b><span data-v="vbg"></span></b> and the aircraft sinks <b><span data-v="sink"></span></b>. It gets <b><span data-v="dist"></span></b> far.</p>
<ul><li class="lr"><b><span data-v="mass"></span></b>: best glide <b><span data-v="vbg"></span></b>, sink rate <b><span data-v="sink"></span></b>, distance <b><span data-v="dist"></span></b>.</li><li>The best lift/drag ratio belongs to one <b>angle of attack</b>, whatever the mass.</li><li>A lighter aircraft meets this angle at a lower speed. It glides just as far, only slower.</li><li>The handbook speed is for maximum mass.</li></ul>`,
    acts: [['m:2550', '2,550 lb'], ['m:2000', '2,000 lb'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Classic question: mass has no effect on the still-air glide distance. It changes the speed (with the square root of the mass) and the time.',
    q: { q: 'The same aircraft glides at a lower mass, at the best speed for that mass. What is true in still air?', a: ['Same distance, longer time', 'Longer distance, same time', 'Shorter distance, longer time', 'Same distance, same time'], c: 0, why: 'Same lift/drag ratio, so the same distance. The speed is lower, so it takes longer.' } },
  { t: 'What you can reach', s: 'A patch on the map, not a circle',
    set: { mode: 'pfl', from: ['fail', 4], view: 'top', reach: true, wd: 200, ws: 15, fields: true, rate: 2 }, labels: ['Long meadow', 'Sloping pasture', 'Cessna 172'],
    b: `<p>The engine has just stopped, <b><span data-v="agl"></span></b> above the ground. <b style="color:#15a34a">Green</b>: you arrive with 1,000 ft or more, enough for a pattern. <b style="color:#b87400">Orange</b>: you just get there. Dark: out of reach.</p>
<ul><li>Wind <b><span data-v="wind"></span></b> pushes the patch downwind.</li><li>Rising ground cuts pieces off: the plateau in the east is 250 ft higher.</li><li>Look for the field <b>in the green part</b>, and close. The far edge leaves no reserve.</li></ul>`,
    acts: [['wind:200,0', 'Calm'], ['wind:200,15', '200° / 15 kt'], ['wind:20,15', '020° / 15 kt'], ['wind:200,30', '200° / 30 kt'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'The patch in the model is for a straight glide. Every turn makes it smaller. In practice choose a field within about half of it.',
    q: { q: 'Which way does the area you can reach shift?', a: ['Downwind', 'Upwind', 'Towards the higher ground', 'It does not shift'], c: 0, why: 'The air carries you along during the whole descent.' } },
  { t: 'Turns cost height', s: 'One full circle at different bank angles',
    set: { mode: 'pfl', ft: 5000, from: ['orbit', 0], view: 'over', bank: 30, rate: 4 }, labels: ['Cessna 172', 'High key'],
    b: `<p>Too high for the field, so the pilot flies a full circle to lose height. At <b><span data-v="bank"></span></b> of bank one circle costs about <b><span data-v="orbit"></span></b>.</p>
<ul><li class="lr"><b><span data-v="bank"></span></b> of bank: one circle costs <b><span data-v="orbit"></span></b>.</li><li>Bank needs more lift, so more induced drag: the sink rate goes up.</li><li>But a steep turn is short. At 15° a circle costs <b><span data-v="o15"></span></b>, at 45° <b><span data-v="o45"></span></b>.</li><li>Bank also raises the stall speed: in 45° it is 19 % higher.</li></ul>`,
    acts: [['bank:15', '15°'], ['bank:30', '30°'], ['bank:45', '45°'], ['again', 'Circle again'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'Stay over the field while you lose height, so you can see it and reach it at any moment. 30° is a good compromise.',
    q: { q: 'Why does the rate of descent increase in a gliding turn?', a: ['The load factor raises induced drag', 'Parasite drag falls', 'The mass increases', 'The wind changes'], c: 0, why: 'Lift must be larger than weight, so the induced drag is larger too.' } },
  { g: 'The engine stops' },
  { t: 'Fly first', s: 'Extra speed is extra height',
    set: { mode: 'pfl', from: ['fail', -7], view: 'chase', rate: 1 }, labels: ['Cessna 172'],
    b: `<p>Cruise at 100 kt, then silence. The pilot holds the nose up and lets the speed fall to <b>68 kt</b>. Now: <b><span data-v="ias"></span></b>, height above ground <b><span data-v="agl"></span></b>.</p>
<ul><li><b>Aviate</b>: glide attitude, 68 KIAS, trim.</li><li>The extra speed is energy: the aircraft holds its height for about <b>12 seconds</b>. That is worth 200 ft, or 0.3 NM.</li><li>The propeller keeps turning in the airflow. That is normal and does not mean the engine runs.</li><li>Then turn towards the field area.</li></ul>`,
    acts: [['again', 'Fail again'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:side', 'Side']],
    x: 'Order for every emergency: aviate, navigate, communicate.',
    q: { q: 'The engine fails in cruise. What comes first?', a: ['Best glide attitude and trim', 'Transponder 7700', 'Engine restart', 'Passenger briefing'], c: 0, why: 'First keep the aircraft flying, then choose the field, then find the cause and call.' } },
  { t: 'Try a restart', s: 'Fuel, mixture, ignition',
    set: { mode: 'pfl', from: ['fail', 16], view: 'pilot', rate: 1 }, labels: [],
    b: `<p>You are established at 68 kt and turning to the field. There is time for the restart items. In the C172S:</p>
<ol><li>Fuel shutoff valve <b>ON</b> (push in)</li><li>Fuel selector <b>BOTH</b></li><li>Auxiliary fuel pump <b>ON</b></li><li>Mixture <b>RICH</b></li><li>Magnetos <b>BOTH</b>, or START if the propeller has stopped</li></ol>
<p>The C172S has fuel injection. In an older 172 with a carburettor the first item is <b>carburettor heat ON</b>, because ice is a common cause.</p>`,
    acts: [['view:pilot', 'Pilot'], ['view:chase', 'Behind'], ['from:fail,16', 'From here again']],
    x: 'Most engine failures in small aircraft come from fuel: empty tank, wrong tank, water. So the hand goes to the fuel first.',
    q: { q: 'Which list belongs to a restart in the C172S?', a: ['Shutoff ON, selector BOTH, pump ON, mixture RICH, magnetos BOTH', 'Shutoff OFF, pump OFF, mixture IDLE CUTOFF, magnetos OFF', 'Master OFF, doors open, flaps FULL', 'Selector OFF, mixture LEAN, magnetos LEFT'], c: 0, why: 'The second list secures the engine for landing: it comes later, when the restart has failed.' } },
  { t: 'Call for help', s: 'MAYDAY, 7700 and the passengers',
    set: { mode: 'pfl', from: ['high', 0], view: 'over', rate: 2 }, labels: ['Long meadow', 'Cessna 172'],
    b: `<p>Still <b><span data-v="agl"></span></b> above the ground. High up the radio reaches further, so call early. But never let the call disturb the flying.</p>
<ul><li>Frequency in use, else <b>121.5 MHz</b>. Transponder <b>7700</b>.</li><li>«MAYDAY MAYDAY MAYDAY, HB-RDY, Cessna 172, engine failure, forced landing 3 miles south-east of Orbe, 3,000 ft, 2 persons on board.»</li><li>Passengers: seat belts tight, seats upright, loose items away, how to open the doors, where to meet afterwards.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind']],
    x: 'MAYDAY = distress: serious and imminent danger, immediate help needed. PAN PAN = urgency, no immediate help needed.',
    q: { q: 'An engine failure with a forced landing ahead. Which call?', a: ['MAYDAY', 'PAN PAN', 'SECURITE', 'No call below 5,000 ft'], c: 0, why: 'Grave and imminent danger: that is distress.' } },
  { g: 'Choose the field' },
  { t: 'Where is the wind from?', s: 'It decides the landing direction',
    set: { mode: 'pfl', wd: 200, ws: 10, from: ['low', -14], view: 'over', rate: 3 }, labels: ['Smoke', 'Long meadow', 'Cessna 172'],
    b: `<p>The smoke drifts away from the wind. Wind here: <b><span data-v="wind"></span></b>. So the pilot lands towards <b><span data-v="ldir"></span></b>, with <b><span data-v="hw"></span></b>.</p>
<ul><li class="lr">Wind <b><span data-v="wind"></span></b>: landing towards <b><span data-v="ldir"></span></b>, <b><span data-v="hw"></span></b>.</li><li>Other signs: ripples on a lake, moving crops, cloud shadows, flags, your own <b>drift</b> in the turns.</li><li>Remember the wind from take-off and the last METAR.</li><li>Turn the wind round and the whole pattern turns with it.</li></ul>`,
    acts: [['wind:200,10', '200° / 10 kt'], ['wind:20,10', '020° / 10 kt'], ['view:over', 'Overview'], ['view:smoke', 'Smoke'], ['view:top', 'Map']],
    x: 'Smoke blows <b>from</b> where the wind comes. Land towards the source of the wind, so towards the foot of the smoke.',
    q: { q: 'Smoke on the ground drifts to the north. Which landing direction is best?', a: ['Towards the south', 'Towards the north', 'Towards the east', 'Any direction'], c: 0, why: 'The wind comes from the south. Landing south gives a headwind.' } },
  { t: 'Size: how long is enough?', s: '1,750 ft of meadow or a 900 ft strip',
    set: { mode: 'pfl', field: 'meadow', from: ['final', 0], view: 'over', fields: true, rate: 2 }, labels: ['Long meadow', 'Short strip', 'Cessna 172'],
    b: `<p>Field: <b><span data-v="field"></span></b>, <b><span data-v="len"></span></b> long. Result: <b><span data-v="res"></span></b>.</p>
<ul><li class="lr"><b><span data-v="field"></span></b>, <b><span data-v="len"></span></b>: <b><span data-v="res"></span></b>.</li><li>C172S handbook, sea level, no wind, hard dry runway: <b>575 ft</b> ground roll, <b>1,335 ft</b> from 50 ft height.</li><li>On dry grass the ground roll gets about 45 % longer.</li><li>Shape counts too: a field near to a square lets you land into wind from any side.</li></ul>`,
    acts: [['field:meadow', 'Long meadow'], ['field:strip', 'Short strip'], ['field:wide', 'Stubble field'], ['view:over', 'Overview'], ['view:field', 'From the field']],
    x: 'Checklist for a field, the seven S: size, shape, slope, surface, surroundings, stock, sun.',
    q: { q: 'Which field gives you the most freedom for the approach?', a: ['Large and nearly square', 'Long and very narrow', 'Small but near a road', 'Triangular'], c: 0, why: 'You can land into wind whatever its direction, and errors to the side do not matter.' } },
  { t: 'Surface', s: 'Grass, stubble, plough or maize',
    set: { mode: 'pfl', field: 'meadow', surf: 'grass', from: ['flare', -5], view: 'side', rate: 1 }, labels: [],
    b: `<p>The same landing on <b><span data-v="surf"></span></b>. Ground roll: <b><span data-v="roll"></span></b>. Result: <b><span data-v="res"></span></b>.</p>
<ul><li class="lr">On <b><span data-v="surf"></span></b>: ground roll <b><span data-v="roll"></span></b>, <b><span data-v="res"></span></b>.</li><li><b>Best</b>: short grass or stubble. Firm and even.</li><li><b>Ploughed</b>: the nose wheel digs in. If you must, land <b>along</b> the furrows, as slowly as possible, with the nose held up.</li><li><b>Tall crop</b>: it grabs the gear and can turn the aircraft over. Treat its top as the ground.</li></ul>`,
    acts: [['surf:grass', 'Grass'], ['surf:stubble', 'Stubble'], ['surf:plough', 'Ploughed'], ['surf:crop', 'Tall maize'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Colours from the air: even light green or straw yellow is good. Dark green in summer is often tall crop. Brown with lines is ploughed.',
    q: { q: 'Only a ploughed field is in reach. How do you land?', a: ['Along the furrows, slow, nose wheel held off', 'Across the furrows', 'Fast, to keep control', 'Without flaps'], c: 0, why: 'Along the furrows there are no ridges to hit, and low speed means little energy.' } },
  { t: 'Slope', s: 'Uphill is short, downhill is endless',
    set: { mode: 'pfl', field: 'slope', dir: 'main', ft: 4200, ws: 0, from: ['flare', -6], view: 'field', rate: 1 }, labels: ['Sloping pasture'],
    b: `<p>A pasture on the plateau with <b><span data-v="slope"></span></b> of slope. Landing <b><span data-v="updn"></span></b>, no wind. Ground roll <b><span data-v="roll"></span></b>. Result: <b><span data-v="res"></span></b>.</p>
<ul><li class="lr">Landing <b><span data-v="updn"></span></b>: ground roll <b><span data-v="roll"></span></b>, <b><span data-v="res"></span></b>.</li><li><b>Uphill</b>: the roll is short. Carry a little more speed, because the flare has to follow the rising ground.</li><li><b>Downhill</b>: the ground falls away, the aircraft floats, and the brakes work against gravity.</li><li>From high up slopes look flat. Streams, terraces and shadows give them away.</li></ul>`,
    acts: [['dir:main', 'Uphill'], ['dir:rev', 'Downhill'], ['view:field', 'From the field'], ['view:side', 'Side']],
    x: 'Uphill beats a light tailwind. In a strong wind on a gentle slope take the headwind.',
    q: { q: 'Light wind, clear slope. Which direction?', a: ['Uphill', 'Downhill', 'Across the slope', 'It makes no difference'], c: 0, why: 'Gravity helps to stop. Downhill you may never stop inside the field.' } },
  { t: 'Surroundings', s: 'Wires, trees and cattle',
    set: { mode: 'pfl', field: 'strip', err: 'low', fix: 'glide', from: ['final', 4], view: 'side', line: true, rate: 1 }, labels: ['Power line', 'Short strip'],
    b: `<p>The short strip looks inviting. But a <b style="color:#e0364b">power line</b> crosses just before it. Result of this approach: <b><span data-v="res"></span></b>. The model paints the wires red. In reality you hardly see them.</p>
<ul><li class="lr">This approach: <b><span data-v="res"></span></b>.</li><li>Look for <b>pylons and poles</b>, not for wires. Every farm has a line.</li><li>An obstacle costs length: about <b>6 to 9 times</b> its height, depending on the flaps.</li><li>Cattle, fences, ditches and hedges show up late. Have a second field in mind until about 1,000 ft.</li></ul>`,
    acts: [['wire:hit', 'Low approach'], ['wire:over', 'Over the wires'], ['view:side', 'Side'], ['view:pilot', 'Pilot'], ['cows', 'Cattle on the pasture']],
    x: 'Cannot avoid the wires? Cross them near a pylon, where the height is easy to judge. Never dive under them.',
    q: { q: 'You see two pylons left and right of the approach, but no wires. What do you assume?', a: ['There are wires between them', 'The line is out of use', 'The wires are underground', 'The wires are above 500 ft'], c: 0, why: 'Wires are almost invisible against the ground. Plan as if they were there.' } },
  { g: 'Plan the pattern' },
  { t: 'High key and low key', s: 'Two checkpoints like in the circuit',
    set: { mode: 'pfl', from: ['fail', 0], view: 'over', keys: true, rate: 5 }, labels: ['High key', 'Low key', 'Aiming point', 'Cessna 172'],
    b: `<p>The pilot does not aim at the field from far away. They fly to two points beside it, as in a normal circuit.</p>
<ul><li><b style="color:#2b86c9">High key</b>: near the upwind end, here <b><span data-v="hi"></span></b> above the field.</li><li><b style="color:#15a34a">Low key</b>: abeam the aiming point, about 1,000 ft, here <b><span data-v="lo"></span></b>.</li><li>From the low key judge the angle to the field all the time: too steep, go wider; too flat, turn in.</li></ul>`,
    acts: [['ft:3200', 'Fail at 3,200 ft'], ['ft:4000', '4,000 ft'], ['ft:5000', '5,000 ft'], ['view:over', 'Overview'], ['view:top', 'Map'], ['view:pilot', 'Pilot']],
    x: 'Schools use different heights and names (1,500 and 1,000 ft area, constant angle). The idea is always the same: known height at a known place.',
    q: { q: 'What do you do if you pass the low key point much too low?', a: ['Turn towards the field at once', 'Fly the downwind longer', 'Extend full flap', 'Fly another circle'], c: 0, why: 'Shorten the way. Everything else costs height you do not have.' } },
  { t: 'Aim one third in', s: 'Where to point the approach',
    set: { mode: 'pfl', aim: 1 / 3, from: ['final', 6], view: 'side', keys: true, rate: 2 }, labels: ['Aiming point', 'Long meadow'],
    b: `<p>The first aiming point is <b><span data-v="aim"></span></b>. Result: <b><span data-v="res"></span></b>, <b><span data-v="left"></span></b> left at the end.</p>
<ul><li class="lr">Aiming at <b><span data-v="aim"></span></b>: <b><span data-v="res"></span></b>.</li><li><b>One third in</b>: a reserve if you sink more than expected.</li><li><b>At the fence</b>: the smallest error ends in the hedge.</li><li><b>Too far in</b>: you roll into the far end. That is still better than hitting the near fence in flight.</li><li>When the field is safe, use flap to bring the touchdown nearer.</li></ul>`,
    acts: [['aim:0', 'At the fence'], ['aim:0.3333', 'One third'], ['aim:0.62', 'Two thirds'], ['view:field', 'From the field'], ['view:side', 'Side']],
    x: 'Hitting the far fence at 15 kt is a bent aircraft. Hitting the near fence at 60 kt is a disaster.',
    q: { q: 'Why not aim at the near edge of the field?', a: ['There is no reserve against undershooting', 'The ground is softer there', 'The wind is weaker there', 'You would need more flap'], c: 0, why: 'Without an engine you cannot repair an undershoot.' } },
  { t: 'The point that stands still', s: 'Read the approach through the windscreen',
    set: { mode: 'pfl', from: ['final', 34], view: 'pilot', keys: true, rate: 1 }, labels: ['Aiming point'],
    b: `<p>Look from the cockpit at constant speed. The <b>aiming point</b> on the ground that does not move in the windscreen is where you are going.</p>
<ul><li class="lr">This approach: <b><span data-v="res"></span></b>.</li><li>Moves <b>up</b>: you are too low, you will undershoot.</li><li>Moves <b>down</b>: you are too high, you will overshoot.</li><li>It works only with <b>constant speed and attitude</b>. Change flaps, wait, then judge again.</li></ul>`,
    acts: [['again', 'Final again'], ['hi:ok', 'On the path'], ['hi:high', 'Too high'], ['hi:low', 'Too low'], ['view:pilot', 'Pilot']],
    x: 'The same trick works in every visual approach, with or without an engine.',
    q: { q: 'At constant speed the aiming point slowly moves up the windscreen. You will …', a: ['undershoot', 'overshoot', 'touch down exactly there', 'climb'], c: 0, why: 'The point is running away in front of you: you come down before it.' } },
  { t: 'Too high', s: 'Flaps and sideslip',
    set: { mode: 'pfl', err: 'high', fix: 'flap', from: ['final', 0], view: 'side', rate: 1 }, labels: ['Aiming point', 'Cessna 172'],
    b: `<p>Turned in too early: too high on final. Now with <b><span data-v="fix"></span></b>. Touchdown <b><span data-v="tdt"></span></b> into the field. Result: <b><span data-v="res"></span></b>.</p>
<ul><li class="lr">With <b><span data-v="fix"></span></b>: <b><span data-v="res"></span></b>.</li><li><b>Flaps</b>: glide ratio from 9 down to about 5.</li><li><b>Sideslip</b>: bank into the wind, opposite rudder. Much drag, no extra speed.</li><li><b>S-turns</b> on final or a wider base add distance.</li><li>Do not dive: speed becomes float.</li></ul>`,
    acts: [['fix:none', 'Flaps early'], ['fix:flap', 'Flaps in steps'], ['fix:slip', 'Flaps and slip'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Cessna handbook: avoid slips with more than 20° of flap, because the nose may start to nod. It is not dangerous in itself, but let go of the slip if it does.',
    q: { q: 'You are too high on final without an engine. What is wrong?', a: ['Dive towards the field', 'Extend more flap', 'Sideslip', 'Make S-turns'], c: 0, why: 'In the dive height turns into speed. In the flare the aircraft floats across the field.' } },
  { t: 'Too low', s: 'Never stretch the glide',
    set: { mode: 'pfl', err: 'low', fix: 'stretch', from: ['base', 0], view: 'side', rate: 3 }, labels: ['Aiming point', 'Long meadow', 'Cessna 172'],
    b: `<p>Turned in too late: too low. Now: <b><span data-v="fix"></span></b>. Speed <b><span data-v="ias"></span></b>. Result: <b><span data-v="res"></span></b>.</p>
<ul><li class="lr">With <b><span data-v="fix"></span></b>: <b><span data-v="res"></span></b>.</li><li><b>Stretching</b>: raise the nose, 50 kt. It looks better for a few seconds. Then induced drag wins, the path gets steeper, and you are close to the stall (48 kt).</li><li><b>68 kt, no flap</b>: the furthest you can get.</li><li><b>Turn in earlier</b>, before it is too late: the only real cure.</li></ul>`,
    acts: [['fix:stretch', 'Stretch, 50 kt'], ['fix:glide', 'Hold 68 kt'], ['fix:cut', 'Turn in earlier'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'Below the speed for minimum drag each knot less means more drag. In a strong headwind you even need more than 68 kt.',
    q: { q: 'You will not reach the field at best glide speed. What helps least?', a: ['Pulling the nose up', 'Keeping the flaps up', 'Turning straight to the field', 'Choosing a nearer field'], c: 0, why: 'It shortens the glide and risks a stall close to the ground.' } },
  { g: 'The landing' },
  { t: 'Secure the aircraft', s: 'Before the ground: fuel off, doors open',
    set: { mode: 'pfl', from: ['base', 0], view: 'chase', doors: true, rate: 1 }, labels: [],
    b: `<p>The restart has failed and the field is certain. Now prepare for the landing. Flaps: <b><span data-v="flap"></span></b>, speed <b><span data-v="ias"></span></b>.</p>
<ol><li>Speed <b>70</b> KIAS flaps up, <b>65</b> KIAS with flaps</li><li>Mixture <b>IDLE CUTOFF</b>, fuel shutoff <b>OFF</b> (pull out), magnetos <b>OFF</b></li><li>Flaps as required, <b>full</b> recommended</li><li>Master <b>OFF</b> when the landing is assured</li><li>Doors <b>unlatched</b> before touchdown</li></ol>`,
    acts: [['again', 'Again'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:field', 'From the field']],
    x: 'Master off comes <b>after</b> the flaps: in the Cessna they need electricity. Fuel and ignition off prevents fire.',
    q: { q: 'Why is the master switch turned off only when the landing is assured?', a: ['The flaps and the radio need electricity', 'The magnetos need it', 'The propeller would stop', 'The fuel would leak'], c: 0, why: 'The C172 flaps are electric. The magnetos work without the battery.' } },
  { t: 'Touch down slowly', s: 'Energy grows with speed squared',
    set: { mode: 'pfl', dir: 'main', wd: 200, ws: 10, from: ['flare', -4], view: 'field', rate: 1 }, labels: [],
    b: `<p>Landing with <b><span data-v="hw"></span></b>: ground speed at touchdown <b><span data-v="tdgs"></span></b>, ground roll <b><span data-v="roll"></span></b>. Result: <b><span data-v="res"></span></b>.</p>
<ul><li class="lr"><b><span data-v="hw"></span></b>: touchdown at <b><span data-v="tdgs"></span></b> ground speed, ground roll <b><span data-v="roll"></span></b>, <b><span data-v="res"></span></b>.</li><li>Energy = ½ m v². From 45 to 60 kt it rises by <b>78 %</b>.</li><li>Land into wind, full flap, main wheels first, nose wheel up as long as possible.</li><li>Then brake hard. If something is in the way, steer the cabin between: the wings may go.</li></ul>`,
    acts: [['land:head', 'Into the wind'], ['land:tail', 'With the wind'], ['view:field', 'From the field'], ['view:chase', 'Behind']],
    x: 'Fly the aircraft until everything has stopped. A controlled touchdown at low speed is survivable almost anywhere. A stall from 100 ft is not.',
    q: { q: 'Touchdown at 60 kt instead of 45 kt ground speed. The energy is …', a: ['78 % higher', '33 % higher', '15 % higher', '4 times higher'], c: 0, why: '(60 ÷ 45)² = 1.78.' } },
  { g: 'No height, no time' },
  { t: 'After take-off: land ahead', s: 'Engine failure at 500 ft',
    set: { mode: 'efato', choice: 'ahead', agl: 500, wd: 225, ws: 8, from: ['fail', -8], view: 'over', rate: 1 }, labels: ['Yverdon', 'Field ahead', 'Cessna 172'],
    b: `<p>Take-off on runway 22 at Yverdon. At <b>500 ft</b> the engine stops. The nose must go <b>down at once</b>: in the climb the speed falls within seconds.</p>
<ul><li><b>70 KIAS</b> flaps up, 65 KIAS with flaps.</li><li>Land ahead, within about 30° left and right.</li><li>Mixture, fuel, magnetos, master off, doors open, if there is time.</li><li>Result: <b><span data-v="res"></span></b>, <span data-v="air"></span> after the failure.</li></ul>`,
    acts: [['again', 'Again'], ['view:over', 'Overview'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot']],
    x: 'Say it before every take-off: «Engine failure below 1,000 ft: I land ahead, in that field.» Then there is nothing left to decide.',
    q: { q: 'Engine failure 400 ft after take-off. What is the first action?', a: ['Lower the nose', 'Turn back', 'Restart the engine', 'Raise the flaps'], c: 0, why: 'In the climb attitude the speed decays very quickly towards the stall.' } },
  { t: 'The impossible turn', s: 'Back to the runway?',
    set: { mode: 'efato', choice: 'back', agl: 500, wd: 225, ws: 8, from: ['fail', -4], view: 'over', rate: 2 }, labels: ['Yverdon', 'Cessna 172'],
    b: `<p>Failure at <b><span data-v="fagl"></span></b>, 45° of bank back to the runway. The turn alone costs <b><span data-v="tloss"></span></b>. Result: <b><span data-v="res"></span></b>.</p>
<ul><li class="lr">Failure at <b><span data-v="fagl"></span></b>, wind <b><span data-v="wind"></span></b>: <b><span data-v="res"></span></b>.</li><li>It is more than 180°: you must also turn <b>back to the centre line</b>.</li><li>In 45° the stall speed rises to about 57 kt.</li><li>A strong headwind at take-off brings you back over the runway, but then you land with it as a <b>tailwind</b>: 20 kt means about 75 kt over the ground.</li></ul>`,
    acts: [['agl:500', '500 ft'], ['agl:700', '700 ft'], ['agl:1000', '1,000 ft'], ['wind:225,8', '8 kt'], ['wind:225,20', '20 kt'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'The model pilot reacts after 4 seconds and flies perfectly. Real pilots under stress lose more. That is why «land ahead» is the rule.',
    q: { q: 'What makes the turn back to the runway so dangerous?', a: ['Steep turn at low speed close to the ground', 'The runway is closed', 'The engine could start again', 'The headwind gets stronger'], c: 0, why: 'High bank raises the stall speed while the pilot is tempted to pull. Stall and spin follow.' } },
  { t: 'Water', s: 'Ditching at the lake shore',
    set: { mode: 'lake', wd: 225, ws: 6, from: ['fail', -6], view: 'over', rate: 2 }, labels: ['Lake Neuchâtel', 'Yverdon', 'Cessna 172'],
    b: `<p>Take-off in the other direction. The engine stops over the <b>town</b>. There is no field ahead, only roofs and the lake. The pilot chooses the water, <b>close to the beach</b>.</p>
<ul><li>Flaps 20° to full, approach 65 KIAS, touch down slowly in a level attitude.</li><li><b>Doors unlatched</b> before touchdown. Life vests: inflate only <b>outside</b>.</li><li>Light wind and big swell: land <b>along</b> the swell. Strong wind: into the wind.</li><li>A fixed gear digs in: expect a hard stop.</li></ul>`,
    acts: [['again', 'Again'], ['view:over', 'Overview'], ['view:chase', 'Behind'], ['view:side', 'Side']],
    x: 'Cold water is the second danger. Land near the shore or near a boat, and get out at once.',
    q: { q: 'When do you inflate the life vest?', a: ['Outside the aircraft', 'Before touchdown', 'As soon as the engine stops', 'Only when you swim'], c: 0, why: 'An inflated vest pins you to the ceiling of a flooded cabin.' } },
  { g: 'Everything together' },
  { t: 'After the landing', s: 'Out, away, and call',
    set: { mode: 'pfl', from: ['roll', 4], view: 'field', doors: true, rate: 1 }, labels: ['Smoke'],
    b: `<p>Stopped. Now leave the aircraft and move <b>upwind</b>, at least 100 m away.</p>
<ul><li>Fuel, magnetos and master off, if it is not done yet.</li><li>Call the emergency services and the ATC unit. On your phone in Switzerland: <b>1414</b> (Rega) or 112.</li><li>ELT on by hand if you need rescue. Not needed? Tell ATC, so that nobody searches.</li><li>Stay with the aircraft: it is much easier to find than a person.</li></ul>
<p>What happens then is in the model <b>Search &amp; Rescue</b>.</p>`,
    acts: [['view:field', 'From the field'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'An accident or serious incident must be reported to the safety investigation authority without delay. Do not move the wreck, except to save people.',
    q: { q: 'You have landed safely in a field and all are well. What next?', a: ['Tell ATC, so that no search starts', 'Take off again', 'Walk home', 'Switch the ELT on and leave'], c: 0, why: 'After your MAYDAY a rescue operation is running. Cancel it as soon as you can.' } },
  { t: 'The whole flight', s: 'From cruise to standstill',
    set: { mode: 'pfl', ft: 5000, from: ['cruise', 4], view: 'chase', keys: true, rate: 2 }, labels: ['High key', 'Low key', 'Aiming point'],
    b: `<p>Follow one flight from cruise to the end. Now: <b><span data-v="phase"></span></b>, <b><span data-v="agl"></span></b> above ground.</p>
<ol><li><b>Fly</b>: 68 kt, trim</li><li><b>Field</b>: wind, seven S</li><li><b>Fault</b>: restart items</li><li><b>Call</b>: MAYDAY, 7700, passengers</li><li><b>Finish</b>: secure, flaps, doors, slow touchdown</li></ol>
<p>Ready? In the tab <b>Fly</b> you can take the controls yourself.</p>`,
    acts: [['from:fail,-4', 'Failure'], ['from:high,0', 'High key'], ['from:low,0', 'Low key'], ['from:final,0', 'Final'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:over', 'Overview']],
    x: 'Practise it: every few flights with an instructor, and in your head on every flight. «Where would I land now?»',
    q: { q: 'Which order is right?', a: ['Fly, choose the field, look for the cause, call', 'Call, look for the cause, fly, choose the field', 'Look for the cause, call, fly, choose the field', 'Choose the field, call, look for the cause, fly'], c: 0, why: 'Aviate, navigate, then the cause and the radio.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'notlandung', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const PHN = { cruise: 'cruise', react: 'speed to best glide', glide: 'gliding', high: 'to the high key', orbit: 'circle to lose height', down: 'downwind', low: 'to the low key', base: 'base', final: 'final', flare: 'flare', roll: 'on the ground', takeoff: 'take-off', climb: 'climb', ahead: 'landing ahead', turnback: 'turning back', water: 'to the lake', fly: 'you have control' };
const ft0 = km => f10(km / FTK) + ' ft';
function resTxt() {
  const r = FL.res; if (!r) return '…'; if (S.mode === 'efato' && S.choice === 'back') return r.k === 'ok' ? 'reaches the runway' : r.k === 'trees' ? 'ends in the trees' : 'short of the runway';
  if (S.mode === 'efato' && r.k === 'long') return 'lands in the next field';
  return { ok: 'stops in the field', over: r.out > 4 && r.end === 'stop' ? 'leaves the field at ' + kt(r.out) : 'rolls into the trees', short: r.end === 'hedge' ? 'hits the hedge before the field' : 'lands short of the field', long: 'lands beyond the field', trees: 'hits the trees', wires: 'hits the wires', nose: 'digs in, may nose over', water: 'in the water near the shore', hard: 'hard impact' }[r.k];
}
const cmpD = v => { const c = CMP.find(q => q.v === v); return c ? nm(c.d) : ''; };
function lesVal(k) {
  const a = S.ac, E = FL.E || {}, r = FL.res || {};
  switch (k) {
    case 'phase': return PHN[a.ph] || '';
    case 'agl': return f50(Math.max(0, a.ft - a.g)) + ' ft';
    case 'ias': return kt(a.ias);
    case 'd55': return cmpD(55); case 'd68': return cmpD(68); case 'd90': return cmpD(90);
    case 'vsel': return kt(S.ias || vBest(S.m)); case 'home': return nm(FL.home || 0); case 'dist': return nm(FL.dist || 0);
    case 'wind': return S.ws ? r3(S.wd) + '° / ' + S.ws + ' kt' : 'calm';
    case 'mass': return fmt(S.m) + ' lb'; case 'vbg': return kt(vBest(S.m)); case 'sink': return f10(sinkOf(vBest(S.m), a.ft, { m: S.m })) + ' ft/min';
    case 'bank': return S.bank + '°'; case 'orbit': return f10(orbitLoss(68, 3500, S.bank)) + ' ft'; case 'o15': return f10(orbitLoss(68, 3500, 15)) + ' ft'; case 'o45': return f10(orbitLoss(68, 3500, 45)) + ' ft';
    case 'ldir': return E.A ? { 0: 'the north', 90: 'the east', 180: 'the south', 270: 'the west' }[Math.round(E.A.dir / 90) % 4 * 90] : '';
    case 'hw': return !E.F ? '' : E.hw > 1 ? Math.round(E.hw) + ' kt headwind' : E.hw < -1 ? Math.round(-E.hw) + ' kt tailwind' : 'no wind';
    case 'field': return FIELDS[S.field].n; case 'len': return f50(FIELDS[S.field].len / FTK) + ' ft';
    case 'res': return resTxt(); case 'surf': return SURF[S.surf || FIELDS[S.field].surf].n; case 'roll': return r.td ? ft0(r.roll) : '–';
    case 'slope': return Math.round(FIELDS.slope.up) + ' %'; case 'updn': return S.dir === 'rev' ? 'downhill' : 'uphill';
    case 'hi': return f50(KP.hiFt) + ' ft'; case 'lo': return f50(KP.loFt) + ' ft';
    case 'aim': return S.aim < 0.1 ? 'the near edge of the field' : S.aim < 0.5 ? 'one third into the field' : 'two thirds into the field';
    case 'left': return r.left > 0.004 && r.td && r.inF ? ft0(r.left) : 'nothing';
    case 'fix': return S.err === 'high' ? { none: 'full flap at once', flap: 'flaps in steps', slip: 'full flap and a sideslip' }[S.fix] : { stretch: 'nose up, 50 kt', glide: '68 kt, flaps up', cut: 'base turned earlier' }[S.fix] || '';
    case 'tdt': return r.td && r.tdT !== null ? ft0(Math.max(0, r.tdT)) : '–'; case 'tdgs': return r.td ? kt(r.td.gs) : '–';
    case 'flap': return Math.round(a.flap / 5) * 5 + '°';
    case 'air': return r.td ? Math.round(r.td.t - FL.t[FL.fail]) + ' seconds' : '';
    case 'fagl': return fmt(S.agl) + ' ft'; case 'tloss': { const i = FL.fail, j = FL.hdg.findIndex((h, n) => n > i + 30 && Math.abs(w180(h - RWY.hdg)) < 26); return j > 0 ? f10(FL.ft[i] - FL.ft[j]) + ' ft' : '–'; }
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
const DEF = { mode: 'pfl', field: 'meadow', dir: 'auto', ft: 4000, wd: 200, ws: 10, ias: 0, m: MTOW, bank: 30, aim: 1 / 3, err: '', fix: 'slip', agl: 500, choice: 'ahead', surf: '', wires: true, reach: false, keys: false, cmp: false, trail: true, smoke: true, fields: false, line: false, doors: false, rate: 4, play: true };
const FROM0 = { pfl: ['fail', -6], glide: ['glide', 0], efato: ['fail', -8], lake: ['fail', -6], man: ['fly', 0] };
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); manOff(); Object.assign(S, DEF); for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  startAt(...(s.from || FROM0[S.mode])); go(s.view || 'over'); syncUi();
}
// Startpunkt: Phase plus Sekunden
function startAt(ph, dt) { flight(); S.t = clamp(phaseT(ph) + (dt || 0), 0, flEnd() - 1); S.hold = 0; S.from = [ph, dt || 0]; S.said = {}; callT = 0; trailClear(); acUpdate(); }
// Ein Wert geändert: Flug neu rechnen und an derselben Stelle beginnen wie zuletzt
function re(o) { Object.assign(S, o); if (S.mode === 'man') { manStart(); return; } flight(); let p = S.from; if (!FL.ph.includes(p[0]) && p[0] !== 'fail') p = p[0] === 'orbit' && FL.ph.includes('high') ? ['high', 0] : p[0] === 'base' ? ['final', 0] : FROM0[S.mode]; const f = S.from; startAt(...p); S.from = f; S.play = true; go(S.view); }
function act(c) {
  if (c === 'again') { startAt(...S.from); S.play = true; go(S.view); syncUi(); return; }
  if (c === 'cows') { go('cows'); syncUi(); return; }
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'from') { const [p, d] = v.split(','); startAt(p, +d); S.play = true; go(S.view); }
  else if (k === 'wind') { const [wd, ws] = v.split(',').map(Number); re({ wd, ws }); }
  else if (k === 'surf') re({ surf: v }); else if (k === 'wire') re(v === 'hit' ? { err: 'low', fix: 'glide' } : { err: '', fix: 'slip', aim: 0.1 });
  else if (k === 'hi') re(v === 'ok' ? { err: '' } : v === 'high' ? { err: 'high', fix: 'flap' } : { err: 'low', fix: 'glide' });
  else if (k === 'land') re({ dir: v === 'head' ? 'main' : 'rev' }); else if (k === 'aim') re({ aim: n > 0.3 && n < 0.35 ? 1 / 3 : n });
  else re({ [k]: isNaN(n) ? v : n });
  syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (c === 'cows') return S.view === 'cows'; if (k === 'wind') { const [d, s] = v.split(',').map(Number); return S.ws === s && (!s || S.wd === d); }
  if (k === 'from') return S.from.join() === v; if (k === 'wire') return (S.err === 'low') === (v === 'hit'); if (k === 'hi') return (S.err || 'ok') === v; if (k === 'land') return (S.dir === 'rev') === (v === 'tail'); if (k === 'aim') return Math.abs(S.aim - n) < 0.01;
  return isNaN(n) ? S[k] === v : S[k] === n;
}
