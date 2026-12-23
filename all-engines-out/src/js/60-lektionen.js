// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug, Startpunkt (Marke + Sekunden) und Ansicht ein.
// Inhalt nach EASA-Lernzielen 070 Operational Procedures (Notverfahren), 032/081 Gleitflug und 021 Notsysteme; Quellen im README.
// Zahlen aus dem Modell stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'The first minutes' },
  { t: 'An airliner glides well', s: 'From FL350 to the runway',
    set: { from: ['fo', -8], view: 'over', rate: 16, ch: 'prof', ring: true }, labels: ['Engines out', 'Lajes', 'Terceira'],
    b: `<p>The A321neo is at FL350 over the Atlantic, 65 NM from the island of Terceira. Both engines stop. Nothing falls out of the sky: it has about <b><span data-v="tmin"></span> minutes</b> left and becomes a glider with a ratio of about <b>15 to 1</b>.</p>
<ul><li>Height is now the only fuel. Every foot is spent once.</li><li>The green circle shows what is still within reach.</li><li>This flight ends: <b><span data-v="res"></span></b>.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:chase', 'Behind'], ['view:top', 'Map'], ['view:pilot', 'Pilot'], ['from:h10,0|view:chase', 'From 10,000 ft']],
    x: 'An all-engine failure at cruise level is an energy problem, not a fall. Rough idea for a jet airliner: 15:1 to 18:1 clean, so 2.5 to 3 NM per 1,000 ft in still air.',
    q: { q: 'Glide ratio 15:1. How far does 10,000 ft of height take you in still air?', a: ['About 25 NM', 'About 10 NM', 'About 50 NM', 'About 150 NM'], c: 0, why: '10,000 ft × 15 = 150,000 ft. Divided by 6,076 ft that is about 25 NM.' } },
  { t: 'Fly first: lower the nose', s: 'Speed goes quickly',
    set: { from: ['fo', -3], view: 'chase', rate: 1, ch: '' }, labels: ['Engines out'],
    b: `<p>Without thrust, drag takes about <b>1 kt of speed every second</b> as long as the aircraft holds its level. So the first action is to pitch down and let gravity do the work of the engines. The nose is now at <b><span data-v="pitch"></span></b>.</p>
<ul><li>Fly, navigate, communicate. In that order.</li><li>Sink rate now: <b><span data-v="vs"></span></b>.</li><li>The autopilot may drop out. The captain flies on the left displays, because they stay alive.</li></ul>`,
    acts: [['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:side', 'Side'], ['from:fo,-3|view:chase', 'Failure again']],
    x: 'After an all-engine failure: maintain control and speed first, then turn towards a suitable place, then checklist and MAYDAY.',
    q: { q: 'Both engines fail in level cruise. What must the pilot flying do first?', a: ['Lower the nose to keep the speed', 'Hold the level and restart', 'Extend the flaps', 'Read the ditching checklist'], c: 0, why: 'Holding the level costs speed until the wing stalls.' } },
  { t: 'What goes dark', s: 'Generators gone, essentials stay',
    set: { from: ['fo', -4], view: 'pilot', rate: 1, inst: 'ewd', path: false }, labels: [],
    b: `<p>The engine generators stop with the engines. The first officer's displays go <b>black</b>. The captain's displays and the upper ECAM screen stay on, fed by the batteries first and then by the <b>emergency generator</b>.</p>
<ul><li>The upper screen shows N1 and N2 running down and a red warning.</li><li>Lost: normal lighting, most pumps, one side of nearly everything.</li><li>Kept: one set of flight instruments, one radio, essential flight control computers.</li></ul>`,
    acts: [['inst:ewd', 'Engine display'], ['inst:pfd', 'PFD'], ['from:fo,-4|view:pilot', 'Failure again'], ['view:chase', 'Outside']],
    x: 'Emergency electrical configuration: essential buses only. Batteries alone last about 30 minutes, CS-25 aircraft must keep the essential systems alive after losing all normal generators.',
    q: { q: 'Which displays stay on in the emergency electrical configuration of an A321neo?', a: ['Captain\'s side and upper ECAM', 'First officer\'s side only', 'All of them', 'None'], c: 0, why: 'The essential buses feed the captain\'s side.' } },
  { t: 'The ram air turbine', s: 'A propeller for the blue system',
    set: { from: ['fo', 1], view: 'rat', rate: 1, cut: true, inst: 'hyd', path: false }, labels: ['Ram air turbine'],
    b: `<p>A small propeller drops out of the belly by itself. The airflow turns it, and it pumps the <b>blue</b> hydraulic system. Green and yellow lose their engine pumps and fade to grey. The blue system also drives the emergency generator.</p>
<ul><li>Blue still moves slats, ailerons, elevators, rudder and one pair of spoilers.</li><li>Gone with green and yellow: <b>flaps</b>, normal gear operation, nose wheel steering, normal brakes and reverse.</li><li>Slow flight starves the RAT. Below about 140 kt it cannot carry the generator.</li></ul>`,
    acts: [['from:fo,1|view:rat', 'Drop the RAT again'], ['cut:1', 'See through'], ['cut:0', 'Normal skin'], ['inst:hyd', 'Hydraulic page'], ['view:chase', 'Behind']],
    x: 'RAT: emergency source driven by the airflow. On the A320 family it pressurises the blue system, which drives the emergency generator. On other types the RAT can carry its own generator.',
    q: { q: 'RAT out, no engines. Which control is lost on the A321neo?', a: ['Flaps', 'Rudder', 'Slats', 'Ailerons'], c: 0, why: 'The flap motors use green and yellow pressure only.' } },
  { t: 'Relight by windmilling', s: '280 kt, all engines at once',
    set: { from: ['fo', 40], view: 'chase', rate: 8, inst: 'ewd', ch: 'rl' }, labels: [],
    b: `<p>If there is fuel, the best chance is a relight. The airflow turns the engines, but it takes <b>speed</b>. That is why the first target is 280 kt and not the best glide speed. The dot in the chart has to be inside the blue area.</p>
<ul><li>Thrust levers <b>idle</b>, ignition on.</li><li>Master switches off for about 30 s to ventilate, then on, and wait 30 s.</li><li>All engines together. Repeat until it works. A start can take up to two minutes.</li></ul>`,
    acts: [['spd:std|from:fo,40', '280 kt'], ['spd:gd|from:fo,40', 'Green dot: too slow'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind']],
    x: 'Windmill relight: high airspeed, all engines may be tried at once. The limits come from the relight envelope of the aircraft. Without fuel, forget the relight and fly for distance.',
    q: { q: 'Why does the crew fly faster than best glide at first?', a: ['To turn the engines for a windmill relight', 'To cool the brakes', 'To reach the longest distance', 'To lower the cabin altitude'], c: 0, why: 'The core speed for a windmill start comes from the airflow alone.' } },
  { t: 'Relight with the APU', s: 'Lower, slower, one at a time',
    set: { from: ['fl200', -5], view: 'chase', rate: 8, inst: 'ewd', ch: 'rl' }, labels: ['FL200'],
    b: `<p>Below about <b>FL200</b> the APU can give bleed air. Now the starter turns the engine, and the high speed is no longer needed. The crew slows to <b>green dot</b>, <span data-v="gd"></span> at this mass, and the glide gets longer.</p>
<ul><li>APU bleed on, <b>one engine at a time</b>.</li><li>Thrust levers still at idle. In one A320 flight they stayed forward, and the starts failed for minutes.</li><li>Glide now: <b><span data-v="nmk"></span></b> per 1,000 ft.</li></ul>`,
    acts: [['from:fl200,-5|view:chase', 'Slow down at FL200'], ['view:side', 'Side'], ['view:pilot', 'Pilot'], ['ch:prof', 'Height profile'], ['ch:rl', 'Relight chart']],
    x: 'Starter-assisted relight: APU bleed, one engine at a time, below the APU bleed altitude. The APU needs fuel and battery power as well.',
    q: { q: 'What limits a starter-assisted relight to one engine at a time?', a: ['The bleed air of the APU', 'The ignition', 'The cabin crew', 'The airspeed limit'], c: 0, why: 'One APU cannot turn two engines at once on this type.' } },
  { t: 'The cabin climbs', s: 'No bleed air, slow leak',
    set: { from: ['fo', 20], view: 'chase', rate: 16, ch: 'cab' }, labels: [],
    b: `<p>No engine, no bleed air. The outflow valve closes, but the cabin leaks. Cabin altitude now: <b><span data-v="cab"></span></b>. The two lines in the chart meet when the aircraft has come down to the cabin.</p>
<ul><li>At 280 kt the peak is <b><span data-v="cabm"></span></b>.</li><li>A slower glide stays high for longer. Try green dot: the peak is <b><span data-v="cabg"></span></b>, and the passenger masks fall at 14,000 ft.</li><li>The crew puts on its own masks early.</li></ul>`,
    acts: [['spd:std|from:fo,20', '280 kt'], ['spd:gd|from:fo,20', 'Green dot'], ['view:chase', 'Behind'], ['view:side', 'Side']],
    x: 'Passenger masks deploy automatically before the cabin altitude exceeds 15,000 ft, typically at 14,000 ft. The cabin altitude warning sounds at about 10,000 ft.',
    q: { q: 'Two glides from FL350, one slower. Which one reaches the higher cabin altitude?', a: ['The slower one, it stays high for longer', 'The faster one', 'Both the same', 'Neither, the cabin holds'], c: 0, why: 'The leak works against the clock. More minutes at altitude mean more climb of the cabin.' } },
  { g: 'How far?' },
  { t: 'Green dot', s: 'The best speed for distance',
    set: { from: ['fo', 60], view: 'side', rate: 16, cmp: 'gd', ch: 'pol' }, labels: ['This flight', 'Green dot'],
    b: `<p>Green dot is the clean speed with the best lift to drag ratio. At this mass it is <b><span data-v="gd"></span></b>. The light blue aircraft flies it from the start. The other one flies <b><span data-v="ias"></span></b> and sinks more for each mile.</p>
<ul><li>Faster costs distance, and <b>slower does too</b>. That surprises many pilots.</li><li>Pulling the nose up never stretches a glide.</li><li>Height at the same distance: compare the two aircraft from the side.</li></ul>`,
    acts: [['spd:std|cmp:gd|from:fo,60', '280 kt, then green dot'], ['spd:fast|cmp:gd|from:fo,60', '320 kt'], ['spd:slow|cmp:gd|from:fl200,30', '196 kt: too slow'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'Best glide angle = best lift to drag ratio = minimum drag speed VMD. Minimum sink is slower (minimum power) and gives the longest time, not the longest distance.',
    q: { q: 'A pilot below the glide path pulls back until the speed is 25 kt below best glide. The aircraft then', a: ['lands even shorter', 'lands further away', 'lands at the same point', 'gains height for good'], c: 0, why: 'Below the best speed the induced drag grows, so the glide angle gets steeper.' } },
  { t: 'Heavy or light', s: 'Same distance, other speed',
    set: { w: 55, from: ['fl200', 0], view: 'side', rate: 16, cmp: 'heavy', spd: 'gd', ch: 'pol' }, labels: ['This flight', '88 t'],
    b: `<p>Two aircraft from the same height, <b>55 t</b> and <b>88 t</b>. Both fly their own green dot: <b><span data-v="gdl"></span></b> and <b><span data-v="gdh"></span></b>. They glide down almost the same line, only the heavy one is faster.</p>
<ul><li>From FL200 the light one covers <b><span data-v="dl"></span></b> in <span data-v="tl"></span>.</li><li>The heavy one covers <b><span data-v="dh"></span></b> in <span data-v="th"></span>.</li><li>In the chart the top of the curve moves right, not down.</li></ul>`,
    acts: [['w:55|cmp:heavy|spd:gd|from:fl200,0', '55 t against 88 t'], ['w:88|cmp:light|spd:gd|from:fl200,0', '88 t against 55 t'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'Mass does not change the best glide angle in still air. It changes the speed for it and the sink rate. In a headwind the heavier aircraft even goes further.',
    q: { q: 'Compared with a light aircraft of the same type, the heavy one at its best glide speed has', a: ['the same angle and a higher sink rate', 'a steeper angle and the same sink rate', 'a flatter angle and a lower sink rate', 'the same angle and the same sink rate'], c: 0, why: 'Same ratio of lift to drag, but more speed along the same line means more feet per minute.' } },
  { t: 'Miles for each 1,000 ft', s: '2, then 2.5, then 1.6',
    set: { from: ['fo', 30], view: 'side', rate: 16, ch: 'prof' }, labels: ['FL200', 'Key point', 'Gear down'],
    b: `<p>Three numbers from the Airbus checklist make the plan. The model flies them: now <b><span data-v="nmk"></span></b> for each 1,000 ft.</p>
<ul><li>280 kt clean: <b>2 NM</b> per 1,000 ft.</li><li>Green dot below FL200: <b>2.5 NM</b> per 1,000 ft.</li><li>Slats and gear down: <b>1.6 NM</b> per 1,000 ft. That is the steep part near the runway.</li><li>The dashed line in the chart is the height needed. Stay above it.</li></ul>`,
    acts: [['from:fo,30|view:side', '280 kt'], ['from:fl200,20|view:side', 'Green dot'], ['from:gear,5|view:chase', 'Slats and gear'], ['view:over', 'Overview']],
    x: 'NM per 1,000 ft = ground speed in kt ÷ 60 ÷ sink rate in 1,000 ft/min. Glide ratio ÷ 6 gives nearly the same number.',
    q: { q: 'You are at FL200, 40 NM from a runway at sea level, gliding with 2.5 NM per 1,000 ft. How much height is left overhead?', a: ['About 4,000 ft', 'None', 'About 10,000 ft', 'About 12,000 ft'], c: 0, why: '40 ÷ 2.5 = 16, so 16,000 ft are used and 4,000 ft remain.' } },
  { t: 'Wind moves the circle', s: 'Same circle, other place',
    set: { ws: 100, wd: 258, nm: 85, from: ['fo', 5], view: 'top', rate: 16, ring: true, ch: '' }, labels: ['Within reach', 'Terceira', 'Lajes'],
    b: `<p>The aircraft glides inside a moving mass of air. A wind of 100 kt at cruise level pushes the whole circle downwind by <b><span data-v="drift"></span></b>. This flight ends: <b><span data-v="res"></span></b>.</p>
<ul><li>Upwind the reach shrinks, downwind it grows.</li><li>Turn the wind around with the buttons and watch the runway leave or enter the circle.</li><li>Downwind can be the better choice, even if that airport is further away.</li></ul>`,
    acts: [['ws:100|wd:258|from:fo,5', 'Headwind 100 kt'], ['ws:0|from:fo,5', 'No wind'], ['ws:100|wd:78|from:fo,5', 'Tailwind 100 kt'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'Wind changes the distance over the ground, not through the air. Best ground distance: a little faster than best glide in a headwind, a little slower in a tailwind.',
    q: { q: 'Still air reach 80 NM, glide time 20 minutes, headwind 30 kt all the way down. Ground distance straight into wind?', a: ['70 NM', '50 NM', '80 NM', '90 NM'], c: 0, why: '30 kt × 20 min = 10 NM of drift against you: 80 − 10 = 70 NM.' } },
  { t: 'Choose the place now', s: 'Early, while it is still in reach',
    set: { nm: 95, from: ['fo', 5], view: 'top', rate: 16, ring: true, ch: 'prof' }, labels: ['Within reach', 'Terceira', 'Pico', 'Graciosa'],
    b: `<p>At <b>95 NM</b> the island is just out of reach. No technique changes that later. The decision is made in the first minute, because every minute of straight flight away from the runway costs about 5 NM.</p>
<ul><li>First: which runways lie inside the circle?</li><li>Then: length, wind, weather, terrain, rescue service.</li><li>Nothing inside: plan the ditching near ships or a coast, with time to prepare. This flight ends: <b><span data-v="res"></span></b>.</li></ul>`,
    acts: [['nm:95|from:fo,5', '95 NM'], ['nm:80|from:fo,5', '80 NM'], ['nm:50|from:fo,5', '50 NM'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'Suitable place without engines: surely within reach beats perfect. Prefer the closer runway with height to spare over the longer one at the edge of the circle.',
    q: { q: 'Two runways: A is 2,200 m long, 30 NM away. B is 3,500 m long, 58 NM away. You can glide 60 NM in still air. Better choice?', a: ['A, with height to spare', 'B, because it is longer', 'B, because it saves a turn', 'Neither, ditch'], c: 0, why: 'At the edge of the circle a small headwind or one turn is enough to miss B.' } },
  { g: 'Arriving without power' },
  { t: 'The key point', s: 'Arrive high on purpose',
    set: { from: ['key', -50], view: 'over', rate: 4, cone: true, ch: 'prof' }, labels: ['Key point', '5,000 ft', '10,000 ft'],
    b: `<p>The rings over the island show the height needed at each distance. Whoever is <b>above the funnel</b> reaches the runway. This crew comes to a key point on the final track with <b><span data-v="keyft"></span></b>, clearly too high for a straight approach. That is good.</p>
<ul><li>Too high can be solved. Too low cannot.</li><li>From the key point only simple steps are left: circle, slats, gear, runway.</li><li>Spare height now: <b><span data-v="spare"></span></b>.</li></ul>`,
    acts: [['from:key,-50|view:over', 'To the key point'], ['cone:1', 'Funnel on'], ['cone:0', 'Funnel off'], ['view:top', 'Map'], ['view:chase', 'Behind']],
    x: 'Plan a power-off approach backwards from the touchdown point: final, last turn, key point. Fixed gates with a height make a wrong energy state visible early.',
    q: { q: 'Which arrival at the key point is the better problem?', a: ['2,000 ft too high', '500 ft too low', '1,000 ft too low, but fast', 'Exactly right with a tailwind on final'], c: 0, why: 'Extra height is lost with a circle, slats, gear or S-turns. Missing height is final.' } },
  { t: 'One full circle', s: 'The clean way to lose height',
    set: { from: ['key', -6], view: 'over', rate: 4, ch: 'prof', lose: 'turn' }, labels: ['Key point', 'Circle done'],
    b: `<p>The crew flies one circle and comes back to the same track, lower. This one costs <b><span data-v="turnft"></span></b> and <b><span data-v="turns"></span></b>.</p>
<ul><li>At 25° of bank a circle at 10,000 ft costs about <b><span data-v="t25"></span></b>. At 15° it is <b><span data-v="t15"></span></b>, because the circle is wider.</li><li>Keep the runway in sight and the speed at green dot.</li><li>Never start a circle that you cannot finish above the needed height.</li></ul>`,
    acts: [['from:key,-6|view:over', 'Circle again'], ['view:top', 'Map'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['from:circ,-4|view:over', 'Back on final']],
    x: 'Height lost in a turn = sink rate × time. More bank sinks faster but turns quicker, so the loss per circle gets smaller up to about 45°.',
    q: { q: 'You are 3,000 ft too high at the key point. A full circle costs 5,000 ft. What now?', a: ['No circle: longer path, slats and gear earlier', 'Fly the circle anyway', 'Dive to the runway', 'Raise the slats and climb'], c: 0, why: 'The circle would put you 2,000 ft below the needed height.' } },
  { t: 'Too high after all', s: 'Gear, S-turns, slip',
    set: { nm: 72, from: ['key', -20], view: 'side', rate: 4, ch: 'prof', lose: 'none' }, labels: ['Threshold', 'Key point'],
    b: `<p>This crew <span data-v="lose"></span>. Result: <b><span data-v="res"></span></b>. The buttons show better ways.</p>
<ul><li><b>Gear and slats early</b>: steeper by almost half.</li><li><b>S-turns</b>: a longer way to the same point.</li><li><b>Forward slip</b>: opposite aileron and rudder, sideways through the air. The Boeing 767 at Gimli did it. Fly-by-wire types do not like it, so follow the manual.</li></ul>`,
    acts: [['lose:none|from:key,-20|view:side', 'Does nothing'], ['lose:auto|from:key,-20|view:side', 'Uses the drag'], ['view:over', 'Overview'], ['view:pilot', 'Pilot'], ['from:gear,-4|view:chase', 'Gear comes down']],
    x: 'Extra speed is extra height: at 200 kt, 40 kt too much is worth about 750 ft. Diving at the runway keeps the energy and moves the problem to the touchdown.',
    q: { q: 'A gliding jet is high on final and dives at the threshold. What is the result?', a: ['It arrives fast and floats far down the runway', 'It lands exactly at the threshold', 'It loses the extra energy in the dive', 'It stalls'], c: 0, why: 'Height becomes speed. The energy is still there and has to go somewhere.' } },
  { t: 'Gear by gravity', s: 'One way only',
    set: { from: ['gear', -5], view: 'chase', rate: 1, ch: '' }, labels: ['Gear down'],
    b: `<p>Green pressure is gone, so the crew turns the gravity handle. The doors open, the legs fall and lock by weight and airflow. From here the path is steep: <b><span data-v="nmk"></span></b> per 1,000 ft instead of 2.5 NM.</p>
<ul><li>It takes longer than normal. Start by about 3,000 ft, but only when the runway is <b>certain</b>.</li><li>The gear cannot come up again. The doors stay open.</li><li>No nose wheel steering after landing.</li></ul>`,
    acts: [['from:gear,-5|view:chase', 'Gear again'], ['view:side', 'Side'], ['view:over', 'Overview'], ['view:pilot', 'Pilot']],
    x: 'Alternate extension: locks released by hand, gear falls by gravity. Nose gears that swing forward against the airflow may not lock. That happened at Gimli.',
    q: { q: 'When do you extend the gear by gravity in a glide?', a: ['When the runway is surely within reach', 'Directly after the engine failure', 'Before the first circle, to test it', 'Only after touchdown'], c: 0, why: 'It costs a third of the glide distance and there is no way back.' } },
  { t: 'Steep final, early flare', s: 'Aim into the runway',
    set: { from: ['h1', -14], view: 'pilot', rate: 1, inst: 'pfd' }, labels: [],
    b: `<p>Slats only, no flaps: approach speed <b><span data-v="vapp"></span></b> instead of about 140 kt. The path is about twice as steep as a normal 3° approach, so the PAPI shows four white lights. Sink rate now <b><span data-v="vs"></span></b>.</p>
<ul><li>Aim about 700 m behind the threshold. Better long than short.</li><li>The ground comes fast. The flare starts earlier and takes longer.</li><li>There is no second approach. "Go around" does not exist.</li></ul>`,
    acts: [['from:h1,-14|view:pilot', 'From 1,000 ft'], ['view:chase', 'Behind'], ['view:side', 'Side'], ['view:rwy', 'From the runway'], ['rate:0.5', 'Half speed']],
    x: 'Without flaps the approach speed is much higher. The landing distance grows with the square of the speed.',
    q: { q: 'Why is the aim point moved into the runway?', a: ['A little headwind or sink must not put you short', 'The brakes work better there', 'The PAPI requires it', 'It shortens the ground roll'], c: 0, why: 'Short of the runway is the worst place. A few hundred metres of runway are a cheap reserve.' } },
  { t: 'Stopping without help', s: 'No reverse, no anti-skid',
    set: { from: ['td', -5], view: 'rwy', rate: 1, ch: '' }, labels: ['Touchdown'],
    b: `<p>Touchdown at <b><span data-v="tdkt"></span></b>, <b><span data-v="tdm"></span></b> behind the threshold. There is no reverse, hardly a spoiler and only the pressure stored in the <b>brake accumulator</b>.</p>
<ul><li>Lower the nose, then brake once and steadily. Do not pump: each release costs pressure.</li><li>Without anti-skid the wheels lock easily. Burst tyres are likely.</li><li>Here it stops with <b><span data-v="left"></span></b> of the 3,310 m left. Direction by rudder first, then by brakes.</li></ul>`,
    acts: [['from:td,-5|view:rwy', 'Touchdown again'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:side', 'Side']],
    x: 'Accumulator braking: a limited number of full applications and no anti-skid. Expect hot brakes, tyre bursts and a possible evacuation on the runway.',
    q: { q: 'How do you brake with accumulator pressure only?', a: ['One steady application', 'Many short applications', 'Full pedal before touchdown', 'Not at all, use reverse'], c: 0, why: 'Every release throws stored pressure away.' } },
  { g: 'Low, and no runway' },
  { t: 'Turn back or go ahead?', s: 'Height after take-off',
    set: { k: 'dep', ft: 3000, from: ['fo', -8], view: 'over', rate: 2, ring: true, ch: '' }, labels: ['Lajes', 'Within reach', 'Engines out'],
    b: `<p>Take-off from runway 33, all engines fail at <b><span data-v="ftf"></span></b>. The runway is <b><span data-v="bk"></span></b> behind you. A half circle and the way back need more height than there is. Result: <b><span data-v="res"></span></b>.</p>
<ul><li>Turning back is more than 180°: out, around and back to the centre line.</li><li>The straight climb takes you away from the runway faster than it gives you height.</li><li>In this model the way back works from <b><span data-v="bf"></span></b>, and only without delay.</li></ul>`,
    acts: [['k:dep|ft:3000|delay:0|from:fo,-8', '3,000 ft'], ['k:dep|ft:5000|delay:0|from:fo,-8', '5,000 ft'], ['k:dep|ft:6000|delay:0|from:fo,-8', '6,000 ft'], ['view:over', 'Overview'], ['view:top', 'Map']],
    x: 'Below a safe height: land or ditch ahead within a small angle. Set the turn-back height in the take-off briefing, not after the failure.',
    q: { q: 'All engines fail at 2,000 ft on the climb-out over the sea. Best plan?', a: ['Ahead, into the wind if possible, with wings level', 'Steep turn back to the runway', 'Climb with the remaining speed', 'Circle and restart'], c: 0, why: 'The turn alone would take most of the height, and the bank raises the stall speed.' } },
  { t: '35 seconds', s: 'What thinking time costs',
    set: { k: 'dep', ft: 6000, delay: 35, cmp: 'now', from: ['fo', -4], view: 'over', rate: 4, ring: true, ch: '' }, labels: ['This flight', 'Turns at once', 'Lajes'],
    b: `<p>Two crews lose their engines at 6,000 ft. The light blue one turns at once and lands. This one needs <b>35 seconds</b> to understand and decide. Result: <b><span data-v="res"></span></b>.</p>
<ul><li>35 s at 220 kt are about 2 NM in the wrong direction. The way back makes it 4 NM.</li><li>The investigators of US Airways 1549 used this delay. Turning at once, simulator crews reached a runway in about half of the tries. With 35 s they did not.</li><li>Judge real decisions with real reaction time.</li></ul>`,
    acts: [['k:dep|ft:6000|delay:35|cmp:now|from:fo,-4', '35 s delay'], ['k:dep|ft:6000|delay:15|cmp:now|from:fo,-4', '15 s delay'], ['view:over', 'Overview'], ['view:top', 'Map']],
    x: 'Startle and recognition take time. Certification and training add a delay before the first action for that reason.',
    q: { q: 'Ground speed 240 kt, 30 s flown away from the runway. How much extra distance does the return need?', a: ['About 4 NM', 'About 2 NM', 'About 1 NM', 'About 8 NM'], c: 0, why: '240 kt are 4 NM per minute, so 2 NM out and 2 NM back.' } },
  { t: 'Decide for the water', s: 'Gear up, 11°, slowly down',
    set: { nm: 100, from: ['h1', -25], view: 'chase', rate: 1, ch: '' }, labels: ['Touchdown'],
    b: `<p>No runway in reach: the last 1,000 ft belong to a planned ditching. Gear stays <b>up</b>, slats out, wings level. The nose comes up to about 11° and the sink rate goes towards zero. Now: pitch <b><span data-v="pitch"></span></b>, <b><span data-v="vs"></span></b>.</p>
<ul><li>The <b>DITCHING</b> push button closes the openings below the water line.</li><li>Use the energy while you have it. Flare late and you hit hard, flare high and you stall.</li><li>Touching with one wing first swings the aircraft around.</li></ul>`,
    acts: [['from:h1,-25|view:chase', 'From 1,000 ft'], ['from:td,-9|view:side', 'Last seconds'], ['view:pilot', 'Pilot'], ['view:rwy', 'From the water'], ['rate:0.5', 'Half speed']],
    x: 'Ditching: gear up, flaps as available, lowest safe speed, minimum sink rate, wings level, about 11° pitch on the A320 family. Everything about slides and rafts is in the ditching lessons of the evacuation model.',
    q: { q: 'Why does the gear stay up for a ditching?', a: ['Wheels dig in and pull the nose under', 'It would rust', 'It cannot be extended over water', 'It reduces the glide speed too much'], c: 0, why: 'The drag of the wheels in the water pitches the nose down violently.' } },
  { t: 'Along the swell', s: 'Read the sea',
    set: { nm: 100, swell: true, sea: 'par', from: ['td', -22], view: 'chase', rate: 1, ch: '' }, labels: ['Swell'],
    b: `<p>The yellow lines are the crests of the swell. It comes from the north-west, 160 m from crest to crest. This aircraft lands <b><span data-v="seaw"></span></b>.</p>
<ul><li>In a long swell with light wind: land <b>parallel</b> to the crests, on top or on the back side.</li><li>Strong wind, about 25 to 35 kt: a compromise between swell and wind. Above that: into the wind.</li><li>From above you see the swell best at about 2,000 ft. Look early.</li></ul>`,
    acts: [['sea:par|from:td,-22|view:chase', 'Along the crests'], ['sea:across|from:td,-22|view:chase', 'Across the crests'], ['swell:1', 'Show crests'], ['swell:0', 'Plain sea'], ['view:top', 'Map']],
    x: 'Never ditch into the face of a primary swell. With a strong wind over small swell, land into the wind.',
    q: { q: 'Swell from 310°, wind 310° at 8 kt. Good ditching heading?', a: ['040° or 220°', '310°', '130°', '360°'], c: 0, why: 'Parallel to the crests means 90° to the direction of the swell. The light wind does not matter.' } },
  { t: 'MAYDAY, cabin, brace', s: 'Three messages',
    set: { nm: 100, from: ['h3', 0], view: 'chase', rate: 1, ch: '' }, labels: [],
    b: `<p>The aircraft is under control, now the others need to know. <b>MAYDAY</b> three times, squawk <b>7700</b>, and give the position while there is still height for the radio.</p>
<ul><li>To ATC: both engines failed, intentions, position, people on board, fuel, dangerous goods.</li><li>To the cabin crew: what happened, where, <b>how many minutes</b>, which signal.</li><li>"Brace for impact" at about 500 ft or 30 seconds before.</li></ul>`,
    acts: [['from:h3,0|view:chase', '3,000 ft'], ['from:h1,-8|view:pilot', '1,000 ft'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Distress: grave and immediate danger, MAYDAY, 7700, 121.5 MHz if no unit answers. PAN PAN is only urgency.',
    q: { q: 'What does the cabin crew need most from the first briefing?', a: ['The time left and the type of landing', 'The name of the airport', 'The cause of the failure', 'The wind on the ground'], c: 0, why: 'The time decides what can be prepared: life vests, seats, exits, brace positions.' } },
  { g: 'Three real flights' },
  { t: 'Air Transat 236', s: '2001, a leak over the Atlantic',
    set: { nm: 65, brg: 84, ws: 25, wd: 350, fuel: true, spd: 'gd', from: ['fo', -5], view: 'over', rate: 16, ch: 'prof' }, labels: ['Engines out', 'Lajes', 'Circle done'],
    b: `<p>This is the place where it happened. An Airbus A330 leaked fuel, and the second engine stopped at about FL345, <b>65 NM</b> from Lajes. No fuel, so no relight and no APU. Glide: about 19 minutes.</p>
<ul><li>8 NM from runway 33 it still had about 13,000 ft. The crew flew a full circle and S-turns with slats and gear down.</li><li>Over the threshold at about 200 kt, first touch at 1,030 ft, a bounce, stop after 7,600 ft of the 10,000 ft runway.</li><li>Eight main wheels locked. All 306 people survived.</li></ul>`,
    acts: [['from:fo,-5|view:over', 'From the failure'], ['from:key,-20|view:over', 'The circle'], ['from:h1,-14|view:pilot', 'Final'], ['from:td,-5|view:rwy', 'Landing'], ['view:top', 'Map']],
    x: 'The trigger was a fuel leak that was read as an imbalance. Crossfeed opened towards a leak empties the good tank as well. The model shows an A321neo, not the A330.',
    q: { q: 'Why did opening the crossfeed make things worse on Flight 236?', a: ['It fed good fuel into the leak', 'It stopped the RAT', 'It closed the tanks', 'It heated the fuel'], c: 0, why: 'Exclude a leak before you correct a fuel imbalance.' } },
  { t: 'The Gimli Glider', s: '1983, a Boeing 767 without fuel',
    set: { nm: 72, fuel: true, spd: 'gd', from: ['key', -20], view: 'side', rate: 2, ch: 'prof' }, labels: ['Threshold', 'Gear down'],
    b: `<p>Air Canada 143 ran dry at cruise level because the fuel was calculated with the <b>wrong unit</b>. The crew glided at 220 kt for 17 minutes to an old airfield at Gimli. They lost 5,000 ft in 10 NM, a ratio of 12 to 1.</p>
<ul><li>High on final and without flaps, the captain used a <b>forward slip</b> until just before the threshold.</li><li>The main gear fell and locked, the nose gear did not.</li><li>Two tyres burst, the nose slid on the runway. All 69 people survived.</li></ul>`,
    acts: [['from:key,-20|view:side', 'Too high on final'], ['from:gear,-4|view:chase', 'Gear by gravity'], ['from:td,-5|view:rwy', 'Landing'], ['view:over', 'Overview']],
    x: 'Pounds and kilograms: 1 kg = 2.205 lb. Check the fuel figure against the gauges and against the last flight. The model shows a glide of the A321neo at Lajes, not the original.',
    q: { q: 'You need 22,300 kg of fuel. The fueller gives you 22,300 lb. How much is that?', a: ['About 10,100 kg', 'About 22,300 kg', 'About 49,200 kg', 'About 15,000 kg'], c: 0, why: '22,300 ÷ 2.205 = 10,113 kg, less than half.' } },
  { t: 'US Airways 1549', s: '2009, three and a half minutes',
    set: { k: 'dep', ft: 3000, delay: 0, go: 'sea', from: ['fo', -6], view: 'chase', rate: 1, ch: '' }, labels: ['Engines out', 'Touchdown'],
    b: `<p>Birds took both engines of an A320 at 2,800 ft. The captain took control, <b>started the APU at once</b> and chose the Hudson River. The checklist was written for high altitude, and they did not get to the end of it.</p>
<ul><li>The APU kept normal electrics and all flight control protections alive.</li><li>Flaps 2, 125 kt at the water, 9.5° nose up, 750 ft/min. More sink than planned for.</li><li>All 155 people survived. The gliding time was about 3.5 minutes. Here: <b><span data-v="tmin"></span> minutes</b> from 3,000 ft.</li></ul>`,
    acts: [['from:fo,-6|view:chase', 'From the failure'], ['from:h1,-10|view:pilot', 'Last 1,000 ft'], ['from:td,-9|view:side', 'Touchdown'], ['view:over', 'Overview']],
    x: 'Low altitude: do the vital steps from memory, start the APU, choose early, keep the speed. The model shows an A321neo off Terceira, not New York.',
    q: { q: 'Which early action kept the electrical system of Flight 1549 alive?', a: ['Starting the APU at once', 'Extending the gear', 'Switching off the batteries', 'Dumping fuel'], c: 0, why: 'It was not the first item of the checklist, but it helped the most.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'all-engines-out', open: setupLesson, act, isActive: lesActive, after: (k, st) => { lesAfter(); if (st === 'Watch' && k >= 0 && lessonItems[k].set.ch && document.body.classList.contains('ar-fk-nov')) { const b = $('[data-fk=vals]'); if (b) b.click(); } } }); }
const minTxt = s => (s >= 600 ? String(Math.round(s / 60)) : (s / 60).toFixed(1)), secTxt = s => (s >= 90 ? (s / 60).toFixed(1) + ' minutes' : Math.round(s) + ' seconds');
const resTxt = F => { const r = F.res; return r.k === 'ok' ? 'on the runway, ' + fmt(r.left) + ' m left' : r.k === 'over' ? 'off the end of the runway' : r.k === 'high' ? 'over the runway, much too high' : r.k === 'sea' ? (F.o.k === 'dep' ? 'on the water ahead' : 'on the water, ' + Math.round(r.km / NMK) + ' NM from the runway') : 'on land, short of the runway'; };
const spareFt = (o, r) => r.ft - needFt(o, r.x, r.z, RW_());
const CABG = {}; const cabMax = spd => (CABG[spd] = CABG[spd] || Math.max(...fly({ spd }).S.map(r => r.cab)));
const drift = () => { const o = FL.o, p = FL.S[Math.round(FL.P.fo / DT)], q = reach(o, p.x, p.z, p.ft); return Math.hypot(q.x - p.x, q.z - p.z) / NMK; };
function lesVal(k) {
  const a = S.ac, o = FL.o, P = FL.P, r = FL.res, kt = v => Math.round(v) + ' kt';
  switch (k) {
    case 'tmin': return minTxt((P.td === undefined ? FL.end : P.td) - P.fo); case 'res': return resTxt(FL); case 'pitch': return (a.pitch < -0.5 ? '−' : a.pitch > 0.5 ? '+' : '') + Math.abs(Math.round(a.pitch)) + '°'; case 'vs': return R100(Math.abs(a.vs)) + ' ft/min'; case 'gd': return kt(vgd(o.w, 0));
    case 'nmk': { const n = nmPer1000(a, o.w); return n > 0 && n < 9 ? n.toFixed(1) + ' NM' : 'level'; } case 'cab': return R100(a.cab) + ' ft'; case 'cabm': return R100(cabMax('std')) + ' ft'; case 'cabg': return R100(cabMax('gd')) + ' ft'; case 'ias': return kt(a.kt);
    case 'gdl': return kt(vgd(55, 0)); case 'gdh': return kt(vgd(88, 0)); case 'dl': return Math.round(reachTab(55).d(20000) / NMK) + ' NM'; case 'dh': return Math.round(reachTab(88).d(20000) / NMK) + ' NM'; case 'tl': return minTxt(reachTab(55).t(20000)) + ' minutes'; case 'th': return minTxt(reachTab(88).t(20000)) + ' minutes';
    case 'drift': return Math.round(drift()) + ' NM'; case 'keyft': return P.key === undefined ? 'enough height' : R100(at(FL, P.key).ft) + ' ft'; case 'spare': { if (a.gear > 0.05 || a.ph !== 'glide') return 'used up, as planned'; const v = spareFt(o, a); return (v < 0 ? '−' : '') + R100(Math.abs(v)) + ' ft'; }
    case 'turnft': return P.circ === undefined ? 'some height' : R100(at(FL, P.key).ft - at(FL, P.circ).ft) + ' ft'; case 'turns': return P.circ === undefined ? 'time' : secTxt(P.circ - P.key); case 't25': return R100(turnLoss(70, 10000, 25).ft) + ' ft'; case 't15': return R100(turnLoss(70, 10000, 15).ft) + ' ft';
    case 'vapp': return kt(vapp(o.w)); case 'tdkt': return FL.td ? kt(FL.td.kt) : ''; case 'tdm': return r.td ? fmt(r.td) + ' m' : ''; case 'left': return r.left !== undefined ? fmt(Math.max(0, r.left)) + ' m' : '';
    case 'bf': return 'about ' + backFt({ delay: 0 }) + ' ft'; case 'lose': return S.lose === 'none' ? 'does nothing about the extra height and reaches the runway far too high' : 'flies a longer final with slats and gear out early';
    case 'ftf': return fmt(S.ft) + ' ft'; case 'bk': { const p = at(FL, P.fo); return Math.round(Math.hypot(p.x - R15.x, p.z - R15.z) / NMK) + ' NM'; } case 'seaw': return S.sea === 'par' ? 'along the crests' : 'across the crests, into the swell';
  }
  return '';
}
function lesAfter() { if (!FL || !S.ac) return; $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); flyOff(); Object.assign(S, DEF);
  for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  startAt(...(s.from || ['fo', 0])); go(s.view || 'over'); syncUi();
}
// Startpunkt: Marke plus Sekunden. Marken stehen in FL.P
function startAt(ph, dt) { S.from = [ph, dt || 0]; callT = 0; S.hold = 0; flight(); const p = FL.P[ph] === undefined ? FL.P.fo : FL.P[ph]; S.t = clamp(p + (dt || 0), 0, flEnd() - 1); S.evT = S.t; acUpdate(); }
// Knöpfe: «Schlüssel:Wert», mehrere mit | getrennt. view und from haben eigene Regeln
const NUM = { nm: 1, brg: 1, ft: 1, w: 1, ws: 1, wd: 1, delay: 1, rate: 1 }, BOOL = { ring: 1, cone: 1, cut: 1, swell: 1, fuel: 1 }, valOf = (k, v) => (NUM[k] ? +v : BOOL[k] ? v === '1' : v);
const REFLY = ['k', 'nm', 'brg', 'ft', 'w', 'ws', 'wd', 'spd', 'lose', 'delay', 'go', 'sea', 'fuel', 'cmp'];
function act(code) {
  let re = false, vw = null, fr = null;
  for (const c of code.split('|')) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') vw = v; else if (k === 'from') { const [p, d] = v.split(','); fr = [p, +d]; } else { S[k] = valOf(k, v); if (REFLY.includes(k)) re = true; if (k === 'cut' && S.cut && !near()) vw = 'rat'; } }
  if (fr) { startAt(...fr); if (!vw) vw = S.view; if (code.indexOf('rate') < 0 && LES && LES.current >= 0) S.rate = lessonItems[LES.current].set.rate || 1; if ((fr[0] === 'td' || fr[0] === 'gear' || fr[0] === 'h1') && S.rate > 2) S.rate = 1; } else if (re) startAt(...S.from); if (vw || re) go(vw || S.view); S.play = true; syncUi();
}
function lesActive(code) { const L = code.split('|'); return L.every(c => { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'from') { const [p, d] = v.split(','); return L.length === 2 && L.some(q => q.startsWith('view:')) ? S.from[0] === p && S.from[1] === +d : true; } return S[k] === valOf(k, v); }); }
