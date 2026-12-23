// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter und Zustand ein (alles andere fällt auf DEF zurück), tt = Stand der Zeitleiste.
// Inhalt nach den EASA-Lernzielen 033 (Reiseflug, optimale Höhe, Stufen, Wind und Höhe) und 032 (Reiseflugleistung). Zahlen aus 05-rechnen.js, geprüft in pruefen.js.
const LESSONS = [
  { g: 'The best level' },
  { t: 'Same fuel, different levels', s: 'How to read the picture', labels: ['FL'],
    set: { mode: 'level', view: 'all', tt: 50, fl: 360 },
    b: `<p>Identical 787-9s fly on every flight level they can reach. Each has burned <b>the same tonne of fuel</b>. Those further back have covered <b>fewer miles</b>.</p>
<p>The coloured line joins their noses. It leans furthest forward at one level: here the aircraft gets the most miles from its fuel. This is the <b>optimum altitude</b>.</p>
<ul><li>Move your aircraft up and down and watch the distance it loses.</li><li>The gaps are drawn much larger than they are: 1 % less distance is one step of 15 m.</li></ul>`,
    acts: [['fl:360', 'FL 360'], ['fl:320', 'FL 320'], ['fl:380', 'FL 380'], ['view:side', 'From the side']],
    x: 'Optimum altitude: the pressure altitude that gives the greatest <b>specific range</b> (air miles per unit of fuel) at a given mass and speed.',
    q: { q: 'What is the optimum altitude of a jet?', a: ['The altitude with the greatest specific range for the mass and speed', 'The highest altitude the engines can reach', 'The altitude with the lowest true airspeed', 'The altitude with the strongest tailwind'], c: 0, why: 'Optimum means the most air miles per kilogram of fuel. The highest possible altitude is higher, and wind is not part of the definition.' } },
  { t: 'Why not lower?', s: 'Thick air pushes back', labels: ['Parasite', 'Induced', 'Wave'],
    set: { mode: 'level', view: 'forces', tt: 50, fl: 300, card: 'drag' },
    b: `<p>The aircraft flies at Mach 0.85 on every level. Low down the air is dense, so <b>parasite drag</b> (blue) is large.</p>
<p>In level flight thrust equals drag. Less drag needs less thrust and less fuel.</p>
<ul><li>Climb from FL 300 to FL 360: the blue bar shrinks from 83 to 63 kN.</li><li>The orange bar, <b>induced drag</b>, grows a little.</li></ul>`,
    acts: [['fl:300', 'FL 300'], ['fl:340', 'FL 340'], ['fl:360', 'FL 360']],
    x: 'Below the optimum altitude: too much parasite drag, more thrust, more fuel per mile.',
    q: { q: 'A jet cruises well below its optimum altitude at constant Mach number. Why does it burn more per mile?', a: ['Parasite drag is high in the denser air', 'Induced drag is high in the denser air', 'The true airspeed is too low for the wing', 'The fuel is colder and burns worse'], c: 0, why: 'Dense air at the same Mach number means a high dynamic pressure, and parasite drag grows with it.' } },
  { t: 'Why not higher?', s: 'The wing has to work harder', labels: ['Induced', 'Wave'],
    set: { mode: 'level', view: 'forces', tt: 78, fl: 400, card: 'drag' },
    b: `<p>In thin air the wing needs a larger angle of attack to carry the same weight. <b>Induced drag</b> (orange) grows.</p>
<p>The air over the wing also gets faster, shock waves appear and <b>wave drag</b> (red) sets in. It rises steeply.</p>
<ul><li>Climb from FL 360 to FL 400 and watch the red bar.</li><li>The optimum lies where the gain and the loss cancel.</li></ul>`,
    acts: [['fl:360', 'FL 360'], ['fl:380', 'FL 380'], ['fl:400', 'FL 400']],
    x: 'Above the optimum altitude: higher lift coefficient, more induced drag and more compressibility drag. Specific range falls again.',
    q: { q: 'Why does the specific range fall above the optimum altitude?', a: ['Induced drag and wave drag rise with the higher lift coefficient', 'Parasite drag rises in thin air', 'The engines get warmer air', 'The Mach number has to be reduced to stay below VMO'], c: 0, why: 'The wing needs a higher lift coefficient. That means more induced drag and, near the critical Mach number, more wave drag.' } },
  { t: 'What a wrong level costs', s: '1 %, 4 %, 10 %', labels: ['FL', 'OPT'],
    set: { mode: 'level', view: 'side', tt: 50, fl: 340, card: 'pen' },
    b: `<p>Near the optimum the curve is flat. <b>2,000 ft</b> too high or too low costs only about <b>1 %</b>. Further away it gets expensive quickly.</p>
<table class="tbl"><tr><td>2,000 ft above or below</td><td>about 1 %</td></tr><tr><td>4,000 ft below</td><td>about 3 to 4 %</td></tr><tr><td>8,000 ft below</td><td>about 10 %</td></tr></table>
<ul><li>Compare the extra fuel at each level with the graph.</li></ul>`,
    acts: [['fl:360', '700 ft below OPT'], ['fl:340', '2,700 ft below'], ['fl:320', '4,700 ft below'], ['fl:300', '6,700 ft below']],
    x: 'CAP 697 has a table for flying off the optimum. For the MRJT at Mach 0.74: 2,000 ft above or below 1 %, 4,000 ft below 4 %, 8,000 ft below 10 %, 12,000 ft below 15 %. Look the values up, do not learn them by heart.',
    q: { q: 'A jet must fly 4,000 ft below its optimum altitude. Roughly how much more fuel per mile does it use?', a: ['About 4 %', 'About 0.5 %', 'About 15 %', 'About 25 %'], c: 0, why: 'Close to the optimum the penalty is small: 1 % at 2,000 ft. At 4,000 ft below it is already about 4 %.' } },

  { g: 'The optimum moves' },
  { t: 'Lighter means higher', s: 'The optimum climbs during the flight', labels: ['OPT', 'MAX', '787-9'],
    set: { mode: 'level', view: 'side', tt: 0, fl: 340, how: 'hold', play: true, card: 'mass' },
    b: `<p>The timeline runs through the whole flight. Fuel burns, the aircraft gets lighter, and the yellow frame, the <b>optimum altitude</b>, rises.</p>
<p>Your aircraft stays at FL 340. At first that is right. Hours later it is flying far too low.</p>
<ul><li>Rule of thumb: <b>1 % lighter, about 200 ft higher</b>.</li><li>So the optimum rises 2,000 ft for every 9 % of mass burned.</li></ul>`,
    acts: [['t:0', 'Start: 245 t'], ['t:50', 'Middle: 215 t'], ['t:100', 'End: 185 t']],
    x: 'As mass decreases, the optimum altitude <b>increases</b>. At the optimum the ratio of mass to air pressure stays constant.',
    q: { q: 'What happens to the optimum altitude during a long cruise?', a: ['It increases because the mass decreases', 'It decreases because the mass decreases', 'It stays constant at constant Mach number', 'It increases only in a tailwind'], c: 0, why: 'A lighter aircraft needs less lift. It finds its best lift coefficient in thinner air, so higher up.' } },
  { t: 'Faster or slower', s: 'Mach number and optimum', labels: ['OPT'],
    set: { mode: 'level', view: 'side', tt: 50, fl: 360, card: 'pen', M: 0.85 },
    b: `<p>The optimum belongs to one <b>speed</b>. Fly faster and wave drag starts at a lower lift coefficient. The best level is then <b>lower</b>.</p>
<p>A high <b>cost index</b> asks for a higher Mach number, so it also lowers the optimum altitude.</p>
<ul><li>Watch the yellow frame while you change the Mach number.</li></ul>`,
    acts: [['mach:0.83', 'Mach 0.83'], ['mach:0.85', 'Mach 0.85'], ['mach:0.87', 'Mach 0.87']],
    x: 'Higher cruise Mach number (higher cost index): lower optimum altitude.',
    q: { q: 'The cost index is raised and the aircraft cruises at a higher Mach number. What happens to the optimum altitude?', a: ['It gets lower', 'It gets higher', 'It does not change', 'It becomes equal to the maximum altitude'], c: 0, why: 'At a higher Mach number wave drag appears at a lower lift coefficient. The aircraft needs denser air.' } },
  { t: 'Warm air and the ceiling', s: 'MAX falls, OPT hardly moves', labels: ['OPT', 'MAX'],
    set: { mode: 'level', view: 'side', tt: 50, fl: 380, card: 'pen', dT: 0 },
    b: `<p>The red frame is the <b>maximum altitude</b>. You need a margin below it. It is limited by the first of these:</p><ul><li><b>Thrust:</b> the engines still give a climb of 300 ft/min.</li><li><b>Buffet:</b> the wing still has a margin to 1.3 g.</li><li><b>Certificate:</b> for the 787-9 this is FL 431.</li></ul>
<ul><li>Now make the air warmer. The engines lose thrust and MAX comes down past your aircraft. OPT hardly moves.</li></ul>`,
    acts: [['dT:0', 'ISA'], ['dT:10', 'ISA +10 °C'], ['dT:15', 'ISA +15 °C'], ['dT:20', 'ISA +20 °C']],
    x: 'High temperature lowers the thrust-limited maximum altitude. The optimum <b>pressure</b> altitude at constant Mach number stays almost the same.',
    q: { q: 'The air becomes 15 °C warmer than ISA. What changes most?', a: ['The thrust-limited maximum altitude gets lower', 'The optimum altitude rises by about 4,000 ft', 'The certified maximum altitude gets lower', 'The buffet margin disappears'], c: 0, why: 'Warm air reduces the available thrust. The buffet limit and the optimum depend on mass, Mach number and pressure.' } },

  { g: 'Climbing in steps' },
  { t: 'The ridge', s: 'One picture for the whole flight', labels: ['OPT', 'MAX', 'Start', 'End'],
    set: { mode: 'ridge', view: 'side', tt: 0, path: 'fix', play: true, card: 'mass' },
    b: `<p>This landscape shows every mass and every level at once. To the right the aircraft gets lighter, to the back it flies higher. The <b>crest</b> is the optimum.</p>
<p>The crest runs diagonally. If you stay on one level, you walk straight ahead and slide down the side.</p>
<ul><li>Each white contour line is 1 % more fuel per mile.</li><li>The striped area is above the maximum altitude.</li></ul>`,
    acts: [['t:0', 'Start of cruise'], ['t:50', 'Halfway'], ['t:100', 'End'], ['view:above', 'From above']],
    x: 'Constant level: the aircraft drifts further and further below its optimum altitude, and the specific range is less than it could be.',
    q: { q: 'An aircraft starts at its optimum altitude and holds that level for eight hours. Where is it at the end?', a: ['Well below its optimum altitude', 'Well above its optimum altitude', 'Still at its optimum altitude', 'At its maximum altitude'], c: 0, why: 'The aircraft stays, the optimum rises. The gap grows with every tonne of fuel burned.' } },
  { t: 'The ideal: cruise climb', s: 'Always on the crest', labels: ['OPT'],
    set: { mode: 'ridge', view: 'side', tt: 0, path: 'cc', play: true, card: 'mass' },
    b: `<p>The least fuel is used when the aircraft climbs slowly all the time and stays on the crest. This is called a <b>cruise climb</b>.</p>
<p>In busy airspace nobody can do that: the aircraft would drift through the levels of others. <b>Concorde</b> could. It flew far above the other traffic and climbed gently from about FL 500 towards FL 600.</p>
<ul><li>Compare the smooth path with the steps.</li></ul>`,
    acts: [['path:cc', 'Cruise climb'], ['path:step', 'Steps'], ['path:all', 'All three'], ['view:above', 'From above']],
    x: 'Cruise climb: a cruising technique that results in a net increase in altitude as the mass decreases.',
    q: { q: 'What does cruise climb mean?', a: ['The altitude increases steadily as the mass decreases', 'The aircraft climbs at the best rate to its first level', 'The aircraft climbs 4,000 ft every hour', 'The indicated airspeed is increased during cruise'], c: 0, why: 'The aircraft keeps its best ratio of mass to pressure and therefore gains height little by little.' } },
  { t: 'Step climb', s: 'Stairs along the crest', labels: ['OPT', '787-9'],
    set: { mode: 'ridge', view: 'side', tt: 0, path: 'step', play: true, card: 'mass' },
    b: `<p>The practical answer is the <b>step climb</b>: fly level, then climb to the next available level, then fly level again.</p>
<p>The path crosses the crest again and again. Just before a step you are a little below the optimum, just after it a little above.</p>
<ul><li>With 2,000 ft steps the aircraft is never more than about 1,000 ft from the optimum.</li><li>A NASA study found only about <b>0.5 %</b> more fuel than with the ideal cruise climb.</li></ul>`,
    acts: [['path:step', 'Steps'], ['path:fix', 'Constant level'], ['path:all', 'All three'], ['view:along', 'Along the crest']],
    x: 'Step climb: a series of level segments, each at a higher level, to stay close to the rising optimum altitude.',
    q: { q: 'Why do airliners climb in steps and not continuously?', a: ['Aircraft must fly at assigned flight levels, separated from others', 'A continuous climb needs more fuel', 'The engines must rest between climbs', 'The autopilot cannot climb slowly'], c: 0, why: 'A cruise climb would be the most efficient, but ATC separates traffic by flight levels.' } },
  { t: 'When to climb', s: 'Halfway between the levels', labels: ['FL', 'OPT'],
    set: { mode: 'level', view: 'side', tt: 48, fl: 360, card: 'pen' },
    b: `<p>The next level is worth it as soon as it is <b>as good as the present one</b>. That happens when the optimum lies about <b>halfway</b> between the two.</p>
<p>For a 2,000 ft step this means: climb when the optimum is <b>1,000 ft above you</b>. You arrive 1,000 ft above the optimum, and it catches up.</p>
<ul><li>Too early: FL 380 is still worse than FL 360.</li><li>Too late: you have already lost fuel down at FL 360.</li></ul>`,
    acts: [['t:40', 'Too early'], ['t:56', 'Now'], ['t:75', 'Too late'], ['how:step', 'Step at the right time']],
    x: 'Step when the optimum altitude is about midway between the present and the next level. For a 4,000 ft step: when the optimum is 2,000 ft above you.',
    q: { q: 'You cruise at FL 360, the next usable level is FL 380, there is no wind. When is the best time to climb?', a: ['When the optimum altitude is about FL 370', 'When the optimum altitude is about FL 360', 'When the optimum altitude is about FL 390', 'As soon as FL 380 is below the maximum altitude'], c: 0, why: 'At an optimum of FL 370 both levels are 1,000 ft away and equally good. After that FL 380 is better.' } },
  { t: 'Which levels can you use?', s: 'Direction decides', labels: ['FL'],
    set: { mode: 'level', view: 'side', tt: 50, fl: 360, dir: 'w' },
    b: `<p>With RVSM the levels are 1,000 ft apart, but neighbours fly in opposite directions. Your own next level is therefore <b>2,000 ft</b> higher.</p>
<p>Magnetic track 000° to 179°: odd levels. 180° to 359°: even levels. Above FL 410 the spacing is 2,000 ft, so a step is 4,000 ft.</p>
<ul><li>Before RVSM the spacing above FL 290 was 2,000 ft and every step was <b>4,000 ft</b>.</li><li>On one-way routes ATC may offer 1,000 ft steps.</li></ul>`,
    acts: [['dir:w', 'Westbound'], ['dir:e', 'Eastbound'], ['dir:o', 'Westbound before RVSM']],
    x: 'RVSM (FL 290 to FL 410): 1,000 ft vertical separation, 2,000 ft steps in the same direction. Non-RVSM above FL 290: 4,000 ft steps.',
    q: { q: 'An aircraft in RVSM airspace flies west at FL 360. What is the next higher standard level in its direction?', a: ['FL 380', 'FL 370', 'FL 390', 'FL 400'], c: 0, why: 'FL 370 belongs to eastbound traffic. The next level for westbound flights is 2,000 ft higher, FL 380.' } },

  { g: 'Fuel for a whole flight' },
  { t: 'Zürich to São Paulo', s: 'How to read the route', labels: ['787-9', 'Zürich', 'São Paulo', 'OPT', 'MAX'],
    set: { mode: 'route', view: 'side', tt: 0, plan: 'step', play: true, card: 'bars' },
    b: `<p>The wall above the route shows all cruise levels for ten hours. <b>Green</b> is the best level at that point, red wastes fuel. The dashed yellow line is the optimum, the red line the maximum altitude.</p>
<p>The 787-9 starts at FL 340 and climbs to FL 360 and FL 380.</p>
<ul><li>Heights are stretched, the aircraft is drawn much too large.</li><li>Fly along behind the aircraft and watch the steps.</li></ul>`,
    acts: [['t:0', 'Zürich'], ['t:22', 'First step'], ['t:57', 'Second step'], ['view:chase', 'Behind the aircraft']],
    x: 'Trip fuel must include the step climbs that are planned between top of climb and top of descent.',
    q: { q: 'Which statement about trip fuel is correct?', a: ['It includes planned step climbs in the cruise', 'It assumes the first cruise level for the whole flight', 'Step climbs are paid from the final reserve', 'Step climbs count as contingency'], c: 0, why: 'Trip fuel covers the flight from top of climb to top of descent including any planned step climb or descent.' } },
  { t: 'What steps save', s: 'Compare five plans', labels: ['787-9', 'OPT'],
    set: { mode: 'route', view: 'side', tt: 60, plan: 'fix', card: 'bars' },
    b: `<p>Staying at FL 340 all the way costs about <b>1,000 kg</b> more than two steps of 2,000 ft. That is almost 2 % of the cruise fuel.</p>
<p>Starting much too low and staying there is far worse: FL 300 all the way costs about <b>4.7 tonnes</b>.</p>
<ul><li>Even 4,000 ft steps get most of the benefit.</li><li>The cruise climb is the unreachable ideal.</li></ul>`,
    acts: [['plan:low', 'FL 300 all the way'], ['plan:fix', 'FL 340 all the way'], ['plan:four', '4,000 ft steps'], ['plan:step', '2,000 ft steps'], ['plan:cc', 'Cruise climb']],
    x: 'The longer the flight, the more fuel is burned, the more the optimum rises, and the more steps pay off.',
    q: { q: 'On which flight does a step climb save the most?', a: ['A twelve-hour flight', 'A one-hour flight', 'A flight with a long taxi', 'A flight that stays below FL 290'], c: 0, why: 'On long flights a large share of the mass is fuel. The optimum altitude rises by several thousand feet.' } },
  { t: 'The price of a step', s: 'Climbing costs fuel first', labels: ['787-9'],
    set: { mode: 'route', view: 'chase', tt: 18, plan: 'step', play: true, card: 'bars' },
    b: `<p>Lifting 230 tonnes by 2,000 ft takes about <b>80 kg</b> of extra fuel. A good part comes back at the end, because the descent at idle starts higher and gets longer.</p>
<p>So a step needs some time at the new level to pay off. Close to the top of descent it is no longer worth it.</p>
<ul><li>The same is true for short flights: the cruise is too short to profit from the optimum altitude.</li></ul>`,
    acts: [['t:20', 'Before the step'], ['t:22', 'In the climb'], ['t:26', 'On the new level'], ['view:side', 'Whole route']],
    x: 'On short sectors the best level is lower than the optimum altitude. CAP 697 has a separate graph for it: short-distance cruise altitude.',
    q: { q: 'Ten minutes before top of descent the optimum lies 2,000 ft above you. What is sensible?', a: ['Stay, the step would not pay off any more', 'Climb at once to the optimum', 'Climb 4,000 ft', 'Slow down to holding speed'], c: 0, why: 'The climb costs extra fuel now, and only a few minutes remain at the better level.' } },

  { g: 'Wind, traffic and weather' },
  { t: 'Wind can beat the optimum', s: 'Air miles and ground miles', labels: ['FL', 'BEST', 'OPT'],
    set: { mode: 'level', view: 'side', tt: 66, fl: 360, jet: -60, card: 'wind' },
    b: `<p>The optimum altitude counts <b>air miles</b>. The passenger pays for <b>ground miles</b>. A strong headwind higher up can make a lower level better.</p>
<p>The blue frame shows the best level <b>with</b> wind. The yellow frame, OPT, does not move.</p>
<ul><li>Turn the headwind into a tailwind and watch the blue frame.</li></ul>`,
    acts: [['jet:-60', '60 kt headwind aloft'], ['jet:0', 'No wind'], ['jet:60', '60 kt tailwind aloft']],
    x: 'The optimum altitude is given for still air. With wind compare the <b>ground</b> specific range: ground speed ÷ fuel flow.',
    q: { q: 'Which value decides the best level when the wind changes with height?', a: ['Ground miles per kilogram of fuel', 'Air miles per kilogram of fuel', 'The lowest fuel flow', 'The highest true airspeed'], c: 0, why: 'You want to cover ground. Ground speed divided by fuel flow includes the wind.' } },
  { t: 'Wind–altitude trade', s: 'How much wind is a level worth?', labels: ['FL'],
    set: { mode: 'level', view: 'side', tt: 66, fl: 360, jet: -20, card: 'wind' },
    b: `<p>Near the optimum, levels differ by only 1 %. At 490 kt that is just <b>5 kt of wind</b>. A few knots can cancel a step.</p>
<p>The graph shows the limit in green: a level pays off if its wind lies to the right of the dashed line.</p>
<ul><li>At 205 t FL 380 beats FL 360 only if you lose less than about 3 kt of wind.</li><li>From FL 320 the same climb would be worth much more.</li></ul>`,
    acts: [['jet:-20', '20 kt headwind aloft'], ['jet:-5', '5 kt headwind aloft'], ['fl:320', 'You at FL 320'], ['fl:360', 'You at FL 360']],
    x: 'Wind–altitude trade table: the wind difference that makes two levels equal. Enter with mass and level, compare the two factors, the difference is the break-even wind.',
    q: { q: 'FL 380 is 1 % better in still air than FL 360. TAS is 490 kt. Up to how much more headwind is FL 380 still worth it?', a: ['About 5 kt', 'About 25 kt', 'About 50 kt', 'About 1 kt'], c: 0, why: '1 % of the ground speed is about 5 kt. With a larger headwind difference the advantage is gone.' } },
  { t: 'A jet stream on the way', s: 'Step later, on purpose', labels: ['787-9', 'Headwind'],
    set: { mode: 'route', view: 'side', tt: 25, plan: 'step', on: 'wind', play: true, card: 'bars' },
    b: `<p>Today the subtropical jet stream blows against you north of the tropics, strongest near FL 390. The arrows show it.</p>
<p>The green zone dips. The best plan stays at FL 340 until the jet is behind, then climbs twice.</p>
<ul><li>Switch the wind off and compare the first step.</li><li>The FMS can only find this if the forecast winds of <b>several levels</b> are loaded.</li></ul>`,
    acts: [['on:wind', 'With jet stream'], ['on:', 'No wind'], ['plan:four', '4,000 ft steps'], ['plan:step', 'Best steps']],
    x: 'Steps depend on mass, temperature, cost index and wind. The OPT value of many FMS ignores wind, a recommended step point can include it.',
    q: { q: 'There is a strong headwind at the higher level and a weak one at yours. What is often best?', a: ['Delay the step until the headwind aloft gets weaker', 'Climb early to get through the wind', 'Climb above the maximum altitude', 'Descend to the lowest level'], c: 0, why: 'The loss from the wind can be greater than the gain from the better altitude.' } },
  { t: 'ATC says no', s: 'Traffic on your level', labels: ['787-9', 'A350-900', 'FL 380 occupied'],
    set: { mode: 'route', view: 'side', tt: 40, plan: 'step', on: 'tfc', play: true, card: 'bars' },
    b: `<p>A planned step is only a wish. You request it, and ATC clears it if the level is free. Here an <b>A350-900</b> occupies FL 380.</p>
<p>You wait below. Every hour at the lower level costs a little fuel.</p>
<ul><li>Ask <b>early</b>, before you need the level.</li><li>Check the fuel at destination again if a step is refused.</li><li>Sometimes it is better to accept a higher level a little too early than none for hours.</li></ul>`,
    acts: [['on:tfc', 'FL 380 occupied'], ['on:', 'FL 380 free'], ['t:62', 'Waiting'], ['t:70', 'Step at last']],
    x: 'A step climb in the flight plan is <b>not</b> a clearance. No clearance: stay at the level and recalculate the fuel.',
    q: { q: 'You reach the planned step point, but ATC cannot clear the higher level. What do you do?', a: ['Stay at the level and check the fuel for the rest of the flight', 'Climb, the step is in the flight plan', 'Climb at a reduced rate of 300 ft/min', 'Descend 2,000 ft at once'], c: 0, why: 'You need a clearance for every level change. The fuel prediction was made with the step, so it has to be checked.' } },
  { t: 'Warm air in the tropics', s: 'MAX comes down to meet you', labels: ['787-9', 'MAX', 'Thunderstorms'],
    set: { mode: 'route', view: 'side', tt: 45, plan: 'step', on: 'warm', play: true, card: 'cdu' },
    b: `<p>Near the equator the trade winds meet and thunderstorms rise. The air at cruise level can be much warmer than ISA. The red line <b>MAX</b> dips.</p>
<p>The step has to wait until the aircraft is lighter or the air is colder.</p>
<ul><li>Do not climb close to MAX in turbulence: the margin to buffet is small and little thrust is left.</li><li>Fly <b>around</b> thunderstorms. A step climb does not get you over them.</li></ul>`,
    acts: [['on:warm', 'Warm air'], ['on:', 'Standard air'], ['t:58', 'In the warm air'], ['t:68', 'After it']],
    x: 'Before each step check: is the new level below MAX, also with the temperature ahead? Is turbulence expected?',
    q: { q: 'Your next level is 300 ft below MAX and moderate turbulence is forecast. What is the better decision?', a: ['Wait until the aircraft is lighter', 'Climb at once, the level is below MAX', 'Climb and fly faster than planned', 'Climb and switch off the autopilot'], c: 0, why: 'So close to MAX there is little buffet margin and little thrust in reserve. Turbulence can use up both.' } },

  { g: 'In the flight plan and in the cockpit' },
  { t: 'Steps in the flight plan', s: 'Item 15', labels: ['787-9'],
    set: { mode: 'route', view: 'side', tt: 20, plan: 'step', card: 'cdu' },
    b: `<p>Item 15 of the ATS flight plan starts with the first cruise level. Each planned step is written at its <b>point</b>, after a slash, with speed and level:</p>
<p><b>N0490F340 … ABCDE/M085F360 … 05N029W/M085F380</b></p>
<ul><li>N0490: true airspeed 490 kt. M085: Mach 0.85. F360: FL 360.</li><li>A cruise climb is written with C and the two limits: <b>C/48N050W/M082F290F350</b>.</li><li>The FMS shows the next step with the distance to go.</li></ul>`,
    acts: [['t:10', 'Before the first step'], ['t:30', 'FL 360'], ['t:62', 'FL 380']],
    x: 'Change of level in item 15: point / speed and level, for example LN/N0284A045 or MAY/N0305F180.',
    q: { q: 'What does ABCDE/M085F360 mean in item 15?', a: ['From ABCDE on: Mach 0.85 and FL 360', 'ABCDE must be reached at FL 360 or below', 'At ABCDE the aircraft leaves FL 360', 'Cruise climb between ABCDE and FL 360'], c: 0, why: 'The change is planned to start at the point. After the slash come the new speed and the new level.' } },
  { t: 'Now you decide', s: 'Ten hours in 80 seconds', labels: ['787-9', 'OPT', 'MAX'],
    set: { mode: 'fly', view: 'side', tt: 0, sc: 'calm', play: true, card: 'cdu' },
    b: `<p>Fly from Zürich to São Paulo and choose the steps yourself. The FMS page shows OPT and MAX. The colours stay hidden until you land.</p>
<ul><li>Climb when the optimum is halfway to the next level.</li><li>Pause at any time. The Fly tab has two more days: with a jet stream and with traffic.</li></ul>`,
    acts: [['fly:up', '▲ Climb 2,000 ft'], ['fly:down', '▼ Descend 2,000 ft'], ['fly:new', 'Start again']],
    x: 'Checklist for a step: optimum, maximum altitude, wind, temperature, turbulence, time to go, clearance.',
    q: { q: 'Which list contains only good reasons to delay a step climb?', a: ['Headwind aloft, small margin to MAX, no clearance', 'Lower mass, tailwind aloft, long time to go', 'Optimum 2,000 ft above, cold air, smooth air', 'Low cost index, tailwind aloft, free level'], c: 0, why: 'More headwind can cost more than the level gains, a small margin is unsafe, and without a clearance you must not climb.' } },
];
let LES = null;
function openLesson(k) {
  const l = LESSONS.filter(x => x.t)[k], s = l.set; Object.assign(S, JSON.parse(JSON.stringify(DEF))); for (const n of ['fl', 'how', 'dir', 'M', 'dT', 'jet', 'path', 'plan', 'on']) if (s[n] !== undefined) S[n] = s[n]; S.card = s.card || 'pen'; S.play = !!s.play; if (s.mode === 'fly') newFly(s.sc); if (s.mode !== 'fly') S.tt[s.mode] = s.tt || 0; setMode(s.mode, s.view);
}
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); if (LES) LES.refresh(); return; }
  if (k === 't') { S.tt[S.mode] = +v; if (S.mode === 'fly') flySeek(R.L * v / 100); const playAct = +v === 0; S.play = playAct; }
  else if (k === 'fl') { S.fl = +v; S.how = 'hold'; } else if (k === 'mach') S.M = +v; else if (k === 'dT' || k === 'jet') S[k] = +v;
  else if (k === 'dir') { S.dir = v; const L = LV(); S.fl = L.reduce((a, f) => Math.abs(f - S.fl) < Math.abs(a - S.fl) ? f : a, L[0]); }
  else if (k === 'how') { S.how = v; if (v === 'step') { if (S.tt.level > 99) S.tt.level = 0; S.play = true; } }
  else if (k === 'fly') { if (v === 'new') { newFly(S.sc); S.play = true; } else if (v === 'peek') FY.peek = !FY.peek; else flyCmd(v === 'up' ? 1 : -1); }
  else if (k === 'sc') { newFly(v); S.play = true; } else if (k === 'tog') { const L = S.on ? S.on.split(',') : [], j = L.indexOf(v); if (j < 0) L.push(v); else L.splice(j, 1); S.on = ['wind', 'warm', 'tfc'].filter(x => L.includes(x)).join(); }
  else S[k] = v;
  syncUi();
}
function isActive(g) { const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'fl') return S.fl === +v && S.how === 'hold'; if (k === 'mach') return Math.abs(S.M - v) < 0.001; if (k === 'dT' || k === 'jet') return S[k] === +v; if (k === 'tog') return S.on.split(',').includes(v); if (k === 'fly') return v === 'peek' && FY.peek; if (k === 't' || k === 'tab') return false; return String(S[k]) === v; }
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'step-climb', open: openLesson, act, isActive }); }
