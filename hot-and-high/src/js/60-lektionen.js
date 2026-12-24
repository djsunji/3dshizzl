// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug, Szene, Startpunkt (Marke + Sekunden) und Ansicht ein.
// Inhalt nach EASA-Lernzielen 032 Performance; Quellen im README. Zahlen aus dem Modell stehen als <span data-v="…"> im Text (lesAfter).
const LESSONS = [
  { g: 'Thin air' },
  { t: 'An airport higher than the Eiger', s: 'La Paz, El Alto, 13,325 ft',
    set: { view: 'over', fit: 'wide', rate: 2, path: false }, labels: ['Runway 10/28', 'La Paz', 'Illimani'],
    b: `<p>El Alto, the airport of La Paz, lies at <b>13,325 ft (4,061 m)</b>. It is the highest international airport in the world. The summit of the Eiger is lower. The air pressure here is only <b><span data-v="press"></span></b> of the pressure at sea level.</p>
<ul><li>The runway is <b>4,000 m</b> long. Here an airliner needs much of it.</li><li>The city of La Paz lies in the canyon behind it.</li><li>«High» means little pressure. «Hot» makes the thin air even thinner.</li></ul>`,
    acts: [['view:over', 'Overview'], ['fit:rwy|view:over', 'Runway'], ['from:lift,0|view:chase', 'Behind'], ['from:lift,0|view:pilot', 'Pilot']],
    x: 'Pressure altitude and temperature together set the air density. Low density reduces thrust and raises true airspeed.',
    q: { q: 'What makes an airport «high» for performance?', a: ['Low air pressure at the runway', 'High mountains around it', 'A runway that slopes upward', 'A high transition altitude'], c: 0, why: 'The aircraft feels the pressure and the temperature of the air, not the mountains.' } },
  { t: 'Two aircraft, one runway', s: 'Same mass, same engines',
    set: { cmp: 'sea', view: 'over', rate: 4, ch: 'run' }, labels: ['Lift-off'],
    b: `<p>Two equal aircraft with 66 t start together. The pink one breathes the air of La Paz. The blue one is a thought experiment: same runway, but with the air of <b>sea level</b>. Blue lifts off after <b><span data-v="loG"></span></b>, pink needs <b><span data-v="lo"></span></b>.</p>
<ul><li>More than twice the distance, with the same mass.</li><li>Two reasons: less thrust, and a higher speed is needed.</li></ul>`,
    acts: [['from:go,0|view:over', 'Start again'], ['from:go,0|view:chase', 'Behind'], ['from:lift,-12|view:rwy', 'From the grass'], ['from:lift,-10|view:side', 'Side']],
    x: 'A lower air density increases the take-off distance twice: the thrust falls and the true airspeed for the same lift rises.',
    q: { q: 'Same aircraft, same mass, same flaps. Why is the take-off run longer in La Paz?', a: ['Less thrust and a higher true airspeed at lift-off', 'The runway surface is rougher', 'The aircraft weighs more', 'The wing needs more indicated airspeed'], c: 0, why: 'The indicated airspeed stays the same. Everything else gets worse.' } },
  { t: 'Less air, less thrust', s: 'The engines run at full power',
    set: { cmp: 'sea', thr: true, from: ['go', 6], view: 'chase', rate: 1 }, labels: ['La Paz', 'Sea level'],
    b: `<p>The arrows show the thrust. Both crews have selected full take-off thrust. In La Paz each engine gives only <b><span data-v="thrp"></span></b> of the blue one, because less air mass passes through the fan.</p>
<ul><li>Thrust is air mass per second times the speed it gains.</li><li>On top of that comes heat: above about ISA + 15 °C this engine loses more thrust. In La Paz ISA is <b>−11 °C</b>, so that begins at <b>+4 °C</b>.</li></ul>`,
    acts: [['from:go,6|view:chase', 'Again'], ['oat:-5', '−5 °C'], ['oat:10', '10 °C'], ['oat:20', '20 °C'], ['view:side', 'Side']],
    x: 'Flat rating: take-off thrust stays constant up to the reference temperature. Above it, thrust falls with rising temperature.',
    q: { q: 'An engine is flat rated to ISA + 15 °C. From which temperature does it lose thrust at 10,000 ft pressure altitude?', a: ['+10 °C', '+30 °C', '−5 °C', '+15 °C'], c: 0, why: 'ISA at 10,000 ft is 15 − 20 = −5 °C. Add 15 °C and you get +10 °C.' } },
  { t: 'Same needle, higher speed', s: 'Indicated and true airspeed',
    set: { cmp: 'sea', from: ['lift', -8], view: 'chase', rate: 1, ch: 'spd', inst: 'pfd' }, labels: ['La Paz', 'Sea level'],
    b: `<p>The wing needs the same <b>indicated</b> airspeed everywhere. But thin air presses less on the pitot tube, so the aircraft must really be faster to show it. At <b><span data-v="ias"></span></b> indicated, pink moves over the ground at <b><span data-v="gs"></span></b> and blue at <b><span data-v="gsG"></span></b>.</p>
<ul><li>Rule of thumb: <b>2 % more true airspeed for every 1,000 ft</b>.</li><li>Look out of the window, not at the needle: everything happens faster.</li></ul>`,
    acts: [['from:lift,-8|view:chase', 'Lift-off'], ['from:lift,-8|view:rwy', 'From the grass'], ['from:lift,-8|view:pilot', 'Pilot']],
    x: 'TAS = EAS ÷ √(relative density). At 13,000 ft TAS is about 25 % higher than the indicated airspeed.',
    q: { q: 'Lift-off at 140 kt indicated at a density altitude of 10,000 ft. Ground speed without wind is about', a: ['168 kt', '140 kt', '112 kt', '154 kt'], c: 0, why: '2 % per 1,000 ft makes 20 %. 140 × 1.2 = 168 kt.' } },
  { t: 'Density altitude', s: 'How high does the aircraft feel?',
    set: { cmp: 'cool', oat: 20, from: ['go', 0], view: 'over', rate: 4, ch: 'dens' }, labels: ['Lift-off'],
    b: `<p>The thermometer moves the airport. At <b><span data-v="oat"></span></b> the aircraft performs as if it stood at <b><span data-v="da"></span></b>. This is the <b>density altitude</b>. The blue aircraft starts in air of −5 °C and lifts off earlier.</p>
<ul><li>Rule of thumb: <b>120 ft for every °C</b> above ISA.</li><li>Humid air is a little thinner too, but the effect is small.</li></ul>`,
    acts: [['oat:20|from:go,0', '20 °C'], ['oat:10|from:go,0', '10 °C'], ['oat:0|from:go,0', '0 °C'], ['view:chase', 'Behind']],
    x: 'Density altitude = pressure altitude + about 120 ft × (OAT − ISA temperature).',
    q: { q: 'Pressure altitude 8,000 ft, OAT 24 °C. Density altitude is about', a: ['11,000 ft', '8,000 ft', '5,000 ft', '14,900 ft'], c: 0, why: 'ISA at 8,000 ft is −1 °C. 25 °C warmer × 120 ft = 3,000 ft more.' } },

  { g: 'The run along the ground' },
  { t: 'Uphill or downhill', s: '62 metres between the two ends',
    set: { slope: true, rwy: '10', from: ['go', 0], view: 'level', rate: 4, ch: 'slope' }, labels: ['62 m'],
    b: `<p>The runway of El Alto is not level. The east end is <b>204 ft (62 m)</b> higher than the west end, a slope of <b>1.55 %</b>. Uphill on runway 10 the aircraft lifts off after <b><span data-v="lo10"></span></b>, downhill on runway 28 after <b><span data-v="lo28"></span></b>.</p>
<ul><li>Uphill a part of the thrust only lifts the weight.</li><li>Downhill helps to accelerate, but makes a stop longer.</li></ul>`,
    acts: [['rwy:10|from:go,0|view:level', 'Runway 10, up'], ['rwy:28|from:go,0|view:level', 'Runway 28, down'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'An upward slope increases the take-off distance and shortens the stopping distance. A downward slope does the opposite. Slopes beyond ±2 % need special approval.',
    q: { q: 'Downhill take-off. What happens to the distance needed to stop after a rejected take-off?', a: ['It grows', 'It shrinks', 'It stays the same', 'It depends on the flaps only'], c: 0, why: 'Gravity pulls the aircraft forward while the brakes try to stop it.' } },
  { t: 'Tyres have a speed limit', s: '195 kt over the ground',
    set: { w: 74, wind: -10, cmp: 'calm', from: ['lift', -9], view: 'chase', rate: 1, ch: 'spd' }, labels: ['La Paz', 'No wind'],
    b: `<p>At high speed a tyre is nearly torn apart by its own rotation. Many airliner tyres are rated for <b>195 kt (225 mph) ground speed</b>. Here 74 t and 10 kt of tailwind bring the pink aircraft to <b><span data-v="gs"></span></b> at lift-off.</p>
<ul><li>At sea level this limit is far away.</li><li>Thin air and tailwind add up. The airspeed indicator does not show it.</li><li>More flap lowers the lift-off speed, but costs climb.</li></ul>`,
    acts: [['wind:-10|from:lift,-9|view:chase', '10 kt tailwind'], ['wind:0|from:lift,-9|view:chase', 'Calm'], ['wind:10|from:lift,-9|view:chase', '10 kt headwind'], ['view:rwy', 'From the grass']],
    x: 'The tyre speed limit is a ground speed. It can limit the take-off mass at high altitude, at high temperature and with tailwind.',
    q: { q: 'Which change brings an aircraft closer to its tyre speed limit?', a: ['A tailwind', 'A headwind', 'Colder air', 'More flap'], c: 0, why: 'At the same airspeed, a tailwind raises the ground speed.' } },
  { t: 'Rejected at V1', s: 'More speed for the brakes to eat',
    set: { cs: 'stop', cmp: 'sea', from: ['v1', -8], view: 'over', rate: 2, ch: 'brk' }, labels: ['Stop', 'V1'],
    b: `<p>An engine fails and both crews stop. Same V1 on the airspeed indicator, but in La Paz the wheels turn much faster. Pink stops after <b><span data-v="st"></span></b>, blue after <b><span data-v="stG"></span></b>. Each brake takes <b><span data-v="ebr"></span></b> instead of <b><span data-v="ebrG"></span></b>.</p>
<ul><li>Energy grows with the <b>square</b> of the ground speed.</li><li>Thin air also slows the aircraft less.</li><li>After a stop like this the brakes need a long time to cool.</li></ul>`,
    acts: [['from:v1,-8|view:over', 'Stop again'], ['from:v1,-3|view:chase', 'Behind'], ['from:v1,-3|view:pilot', 'Pilot'], ['w:76|from:v1,-8|view:over', '76 t'], ['w:66|from:v1,-8|view:over', '66 t']],
    x: 'Kinetic energy = ½ · m · V² with the ground speed. VMBE, the maximum brake energy speed, can limit V1 at hot and high airports.',
    q: { q: 'V1 in terms of ground speed is 25 % higher than at sea level. By how much does the kinetic energy rise?', a: ['56 %', '25 %', '12 %', '100 %'], c: 0, why: '1.25² = 1.56.' } },

  { g: 'The climb' },
  { t: 'One engine must be enough', s: 'The second segment',
    set: { cs: 'eo', cmp: 'two', from: ['lift', -3], view: 'side', rate: 2 }, labels: ['One engine', 'Both engines'],
    b: `<p>Getting off the ground is only half of it. If an engine fails at V1, the other one must still climb with <b>2.4 %</b>, gear up, at V2. In La Paz with 66 t the model reaches <b><span data-v="seg"></span></b>. At sea level it would be <b><span data-v="segG"></span></b>.</p>
<ul><li>Drag stays the same at the same indicated airspeed.</li><li>So every lost bit of thrust is taken from the climb.</li></ul>`,
    acts: [['from:lift,-3|view:side', 'Side'], ['from:lift,-3|view:chase', 'Behind'], ['w:60|from:lift,-3', '60 t'], ['w:66|from:lift,-3', '66 t'], ['w:72|from:lift,-3', '72 t'], ['from:lift,2|view:pilot', 'Pilot']],
    x: 'Second segment: gear up, V2, take-off flap, one engine out. Minimum gross gradient: 2.4 % with two engines, 2.7 % with three, 3.0 % with four.',
    q: { q: 'Why does the climb gradient suffer more than the thrust at a high airport?', a: ['Only the thrust left over after drag makes the climb', 'Drag doubles in thin air', 'The flaps do not work', 'V2 is lower'], c: 0, why: 'Gradient = (thrust − drag) ÷ weight. Drag takes its share first.' } },
  { t: 'Which limit decides?', s: 'The lowest bar wins',
    set: { ch: 'lim', w: 72, from: ['go', 0], view: 'over', rate: 4 }, labels: ['Lift-off'],
    b: `<p>Every limit allows a different take-off mass. Runway, climb, tyres, brakes, structure: the <b>lowest</b> one decides. Here it is <b><span data-v="by"></span></b> with <b><span data-v="max"></span></b>. Our 72 t aircraft is <b><span data-v="legal"></span></b>.</p>
<ul><li>The structure would carry 97 t. In La Paz this number means nothing.</li><li>A longer runway does not help against the climb limit.</li></ul>`,
    acts: [['oat:10|wind:0', '10 °C, calm'], ['oat:20|wind:0', '20 °C'], ['oat:-5|wind:0', '−5 °C'], ['oat:10|wind:-10', '10 kt tailwind'], ['w:72', '72 t'], ['w:64', '64 t']],
    x: 'The limit from pressure altitude and temperature is called the climb limit or WAT limit. It does not depend on runway length, slope or wind.',
    q: { q: 'The climb limit decides. Which change raises the allowed mass?', a: ['Lower temperature', 'Longer runway', 'More headwind', 'Downhill slope'], c: 0, why: 'The climb limit depends on pressure altitude, temperature and flap setting.' } },
  { t: 'Turns get wide', s: 'Same bank, other circle',
    set: { turn: 1, cmp: 'sea', from: ['turn', -4], view: 'top', rate: 8, ch: 'turn' }, labels: ['La Paz', 'Sea level'],
    b: `<p>Both aircraft fly a full circle with <b>25° of bank</b> and <b>210 kt indicated</b>. The radius in La Paz is <b><span data-v="rad"></span></b>, at sea level <b><span data-v="radG"></span></b>.</p>
<ul><li>The radius grows with the square of the <b>true</b> airspeed.</li><li>Departures and circling areas at high airports need more room.</li></ul>`,
    acts: [['from:turn,-4|view:top', 'Map'], ['from:turn,-4|view:over', 'Overview'], ['from:turn,10|view:chase', 'Behind'], ['from:turn,10|view:pilot', 'Pilot']],
    x: 'Radius = TAS² ÷ (g · tan bank). For the same IAS and bank, the radius grows as the density falls.',
    q: { q: 'Air density is 61 % of sea level. How does the turn radius change at the same indicated airspeed and bank?', a: ['About 1.6 times larger', 'About 1.3 times larger', 'About 1.6 times smaller', 'No change'], c: 0, why: 'TAS² grows with 1 ÷ density. 1 ÷ 0.61 = 1.64.' } },

  { g: 'Hot, high, or both' },
  { t: 'Eleven airports', s: 'Height above sea level in scale',
    set: { sc: 'ports', view: 'over', day: 'isa', rate: 2, w: 70 }, labels: ['Daocheng', 'La Paz', 'Bogotá', 'Denver', 'Lima'],
    b: `<p>Each column is as high as its airport, and the runway on top has its real length. The bar beside it shows what our A321neo needs with 70 t. Daocheng in China is even higher than La Paz, but it has no international flights.</p>
<ul><li>High airports have long runways for a reason.</li><li>Green: this mass is allowed. Red: too heavy for the runway or the climb.</li><li>Tap a column to start there.</li></ul>`,
    acts: [['day:isa', 'Standard day'], ['day:warm', 'Warm day'], ['lim8:1|view:over', 'Show 8,000 ft'], ['port:LPB|view:close', 'La Paz'], ['port:DCY|view:close', 'Daocheng'], ['port:LIM|view:close', 'Lima']],
    x: 'Two different ways to thin air: altitude lowers the pressure, heat expands the air. Both raise the density altitude.',
    q: { q: 'Which airport is «high» but usually not «hot»?', a: ['La Paz', 'Phoenix', 'Dubai', 'Singapore'], c: 0, why: 'La Paz is cool all year. Compared with ISA the air there can still be warm.' } },
  { t: 'Hot without high', s: 'Phoenix, 20 June 2017',
    set: { sc: 'ports', view: 'close', day: 'warm', port: 'PHX', rate: 2, w: 86 }, labels: ['Phoenix'],
    b: `<p>Phoenix lies at only 1,135 ft. But on 20 June 2017 close to 49 °C were forecast, and airlines cancelled more than <b>40 flights</b> of regional jets. Their data ended at <b>118 °F (48 °C)</b>. Larger Airbus and Boeing jets had data up to about 126 °F.</p>
<ul><li>Density altitude at 46 °C: <b><span data-v="daP"></span></b>.</li><li>Beyond the approved temperature there is no performance data, so no take-off.</li></ul>`,
    acts: [['day:warm|port:PHX', 'Phoenix, 46 °C'], ['day:cold|port:PHX', '31 °C'], ['day:isa|port:PHX', 'Standard day'], ['view:over', 'All airports']],
    x: 'The flight manual limits pressure altitude and temperature for take-off and landing. Performance tables may not be extrapolated beyond them.',
    q: { q: 'The outside temperature is above the highest value in the approved performance data. What follows?', a: ['No take-off until it is cooler', 'Extrapolate the table', 'Take off with 10 % less mass', 'Use full thrust and go'], c: 0, why: 'Without approved data the take-off performance cannot be shown.' } },
  { t: 'Leave when it is cool', s: 'Night and early morning',
    set: { night: true, oat: -5, cmp: 'hot', ch: 'temp', from: ['go', 0], view: 'over', rate: 4 }, labels: ['Lift-off'],
    b: `<p>On a warm afternoon with 20 °C the climb allows <b><span data-v="max20"></span></b>. In the cold night with −5 °C it is <b><span data-v="maxm5"></span></b>. That is <b><span data-v="gain"></span></b> more for passengers, bags or fuel.</p>
<ul><li>Many long flights leave high airports at night for this reason.</li><li>The curve is flat on the left: below the flat-rating temperature the engine gives no extra thrust.</li></ul>`,
    acts: [['oat:-5|night:1', '−5 °C, night'], ['oat:5|night:0', '5 °C, morning'], ['oat:20|night:0', '20 °C, afternoon'], ['view:pilot', 'Pilot'], ['view:over', 'Overview']],
    x: 'Lower temperature means more thrust (above the flat-rating temperature), a lower TAS and a shorter take-off distance.',
    q: { q: 'Why does the allowed mass stop rising in very cold air?', a: ['The engine is flat rated and gives no more thrust', 'The air becomes thinner', 'The tyres freeze', 'The runway becomes shorter'], c: 0, why: 'Below the flat-rating temperature the thrust limit of the engine applies.' } },

  { g: 'What it costs' },
  { t: 'Seats you cannot sell', s: 'Payload pays the bill',
    set: { ch: 'pay', dest: 'LIM', from: ['go', 0], view: 'chase', rate: 1 }, labels: [],
    b: `<p>The limit in La Paz is <b><span data-v="max"></span></b>. The empty aircraft weighs 50 t. After the fuel to <b><span data-v="dest"></span></b> only <b><span data-v="pay"></span></b> are left. Of 200 seats the airline can sell <b><span data-v="pax"></span></b>.</p>
<ul><li>The farther the flight, the more fuel, the fewer passengers.</li><li>At sea level every seat could be filled.</li></ul>`,
    acts: [['dest:VVI', 'Santa Cruz'], ['dest:LIM', 'Lima'], ['dest:GRU', 'São Paulo'], ['dest:MIA', 'Miami'], ['oat:20', '20 °C'], ['oat:-5', '−5 °C']],
    x: 'Allowed payload = lowest take-off mass limit − dry operating mass − take-off fuel, if zero-fuel and landing mass allow it.',
    q: { q: 'Performance-limited take-off mass 66 t, dry operating mass 50 t, take-off fuel 9 t. How much payload is possible?', a: ['7 t', '16 t', '9 t', '57 t'], c: 0, why: '66 − 50 − 9 = 7 t.' } },
  { t: 'Go down first, then fill up', s: 'The stop in Santa Cruz',
    set: { sc: 'cabin', dir: 'out', from: ['go', 0], view: 'over', rate: 4, dest: 'GRU' }, labels: ['La Paz', 'Santa Cruz'],
    b: `<p>Santa Cruz lies only 300 NM away and 12,000 ft lower. Straight from La Paz to São Paulo the model may carry <b><span data-v="paxGru"></span></b> passengers. With a short hop to Santa Cruz it may carry <b><span data-v="paxVvi"></span></b>, and from there it leaves with full tanks and 200 seats.</p>
<ul><li>Take off light from the high airport, refuel at the low one.</li><li>The price: one more landing, more time, more fuel.</li><li>Much of the long-haul traffic of La Paz is routed through Santa Cruz.</li></ul>`,
    acts: [['from:go,0|view:over', 'Fly again'], ['view:close', 'Aircraft'], ['view:over', 'Overview']],
    x: 'If payload and range are limited at a high airport, a technical stop at a lower airport moves the heavy take-off to better conditions.',
    q: { q: 'An airline wants to fly full from a high airport to a far destination. What is the usual answer?', a: ['A fuel stop at a low airport nearby', 'A higher V1', 'Less reserve fuel', 'A steeper climb'], c: 0, why: 'Reserves are required. A stop keeps the first take-off light.' } },

  { g: 'The landing' },
  { t: 'Fast over the threshold', s: 'The usual speed on the needle',
    set: { cs: 'land', rwy: '10', w: 64, cmp: 'sea', from: ['thr', -14], view: 'chase', rate: 1, ch: 'spd' }, labels: ['La Paz', 'Sea level'],
    b: `<p>Both aircraft fly the same indicated approach speed and cross the threshold together. Over the ground pink has <b><span data-v="gs"></span></b>, blue <b><span data-v="gsG"></span></b>. On the same 3° glide path the aircraft must sink faster: <b><span data-v="vs"></span></b> instead of <b><span data-v="vsG"></span></b>.</p>
<ul><li>The ground comes up quicker, so the flare needs more attention.</li><li>In a go-around the engines give less thrust.</li></ul>`,
    acts: [['from:thr,-14|view:chase', 'Approach'], ['from:thr,-14|view:pilot', 'Pilot'], ['from:thr,-6|view:rwy', 'From the grass'], ['from:thr,-14|view:side', 'Side']],
    x: 'Rate of descent on 3° ≈ 5 × ground speed. At high airports TAS and ground speed are higher for the same IAS.',
    q: { q: 'Approach at 130 kt indicated, ground speed 162 kt at a high airport. Which rate of descent fits a 3° glide path?', a: ['About 810 ft/min', 'About 650 ft/min', 'About 490 ft/min', 'About 1,300 ft/min'], c: 0, why: '5 × 162 = 810 ft/min.' } },
  { t: 'The long roll-out', s: 'More speed to lose, less air to help',
    set: { cs: 'land', rwy: '28', w: 64, cmp: 'sea', from: ['td', -8], view: 'over', rate: 2 }, labels: ['Touchdown', 'Stop'],
    b: `<p>Pink touches down at <b><span data-v="gsTd"></span></b> over the ground and stops <b><span data-v="st"></span></b> after the threshold. Blue needs <b><span data-v="stG"></span></b>.</p>
<ul><li>Spoilers and reversers work with air. Thin air makes both weaker.</li><li>The brakes take more energy than usual.</li><li>Runway 28 runs downhill. That adds more metres.</li></ul>`,
    acts: [['rwy:28|from:td,-8|view:over', 'Runway 28, down'], ['rwy:10|from:td,-8|view:over', 'Runway 10, up'], ['view:chase', 'Behind'], ['from:td,-6|view:pilot', 'Pilot']],
    x: 'Landing distance grows with pressure altitude and temperature, because the touchdown ground speed is higher. Landing mass may also be limited by the go-around climb.',
    q: { q: 'Why is the landing distance longer at a high airport?', a: ['Higher ground speed at touchdown', 'Lower ground speed at touchdown', 'The brakes are colder', 'The glide path is flatter'], c: 0, why: 'Touchdown happens at the same indicated airspeed, so at a higher true airspeed.' } },

  { g: 'Cabin and crew' },
  { t: 'Going down, the cabin goes up', s: 'Santa Cruz to La Paz',
    set: { sc: 'cabin', dir: 'in', from: ['go', 30], view: 'over', rate: 4 }, labels: ['Aircraft', 'Cabin', '10,000 ft', 'La Paz'],
    b: `<p>Normally the cabin altitude falls during the descent. On the way to La Paz it is the other way round: the aircraft goes <b>down</b> to 13,325 ft and the cabin climbs <b>up</b> to it. Now: aircraft <b><span data-v="acft"></span></b>, cabin <b><span data-v="cabft"></span></b>.</p>
<ul><li>In cruise the cabin is at about 7,000 ft.</li><li>At touchdown both must meet, or the doors stay shut.</li><li>After a take-off from La Paz the cabin <b>descends</b> while the aircraft climbs.</li></ul>`,
    acts: [['dir:in|from:go,30|view:over', 'Into La Paz'], ['dir:out|from:go,0|view:over', 'Out of La Paz'], ['view:close', 'Aircraft']],
    x: 'The landing elevation is set before the descent. The pressure controller brings the cabin to field elevation with a comfortable rate.',
    q: { q: 'Cruise with a cabin altitude of 7,000 ft, landing at 13,325 ft. What does the cabin altitude do before landing?', a: ['It climbs by about 6,300 ft', 'It falls to sea level', 'It stays at 7,000 ft', 'It climbs to the cruise level'], c: 0, why: 'At touchdown the cabin must have the pressure of the airport.' } },
  { t: 'Warnings and oxygen', s: 'The airport is above the alarm',
    set: { sc: 'cabin', dir: 'in', from: ['go', 44], view: 'close', rate: 1 }, labels: ['Cabin', '10,000 ft', '13,000 ft'],
    b: `<p>A cabin altitude warning normally sounds at about <b>10,000 ft</b>. In La Paz it would sound on every landing. Aircraft approved for such airports have a <b>high-altitude mode</b> that moves the warning and the automatic masks up. Cabin now: <b><span data-v="cabft"></span></b>.</p>
<ul><li>Flight crew oxygen: above 10,000 ft for longer than 30 minutes, above 13,000 ft always.</li><li>Little oxygen slows thinking. A brief for the high airport is done early and low.</li></ul>`,
    acts: [['from:go,44|view:close', 'Last 15 minutes'], ['from:go,44|view:over', 'Overview'], ['dir:out|from:go,0|view:close', 'After take-off']],
    x: 'CAT.OP.MPA.285: flight crew use supplemental oxygen when the cabin altitude is above 10,000 ft for more than 30 minutes and whenever it is above 13,000 ft.',
    q: { q: 'Cabin altitude 11,500 ft for 40 minutes. Does the flight crew need oxygen?', a: ['Yes, after 30 minutes', 'No, only above 13,000 ft', 'No, only above 25,000 ft', 'Yes, but only at night'], c: 0, why: 'Between 10,000 and 13,000 ft the first 30 minutes are allowed without oxygen.' } },
  { t: 'Approved for the altitude', s: 'Engine start and certificate',
    set: { from: ['go', 0], view: 'chase', rate: 1 }, labels: [],
    b: `<p>An airliner may use an airport only up to the altitude in its flight manual. For many types this is <b>8,000 to 10,000 ft</b>. The manufacturer proves more in tests: Airbus flew its A330neo to Toluca and La Paz in March 2024 to raise the limit from 8,000 ft to 12,500 ft and more.</p>
<ul><li>Tests: engine starts with less starter pressure, take-offs, autoland, rejected take-offs.</li><li>In thin air an engine starts slowly and gets hotter. Batteries, APU and packs must work too.</li></ul>`,
    acts: [['from:go,0|view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['sc:ports|lim8:1|view:over', 'Who is above 8,000 ft?'], ['sc:field|view:chase', 'Back to La Paz']],
    x: 'The environmental envelope in the AFM gives the highest pressure altitude and the temperature range for take-off and landing. It is binding.',
    q: { q: 'An airport lies at 9,500 ft. The flight manual allows take-off and landing up to 9,200 ft pressure altitude. When may you land?', a: ['Not at all with this approval', 'With reduced mass', 'On a cold day', 'With an extra pilot'], c: 0, why: 'It is a certified limit. Mass or temperature do not change it.' } },
  { t: 'Before you go', s: 'Seven questions for a high airport',
    set: { view: 'over', fit: 'wide', cmp: 'sea', from: ['go', 0], rate: 4 }, labels: ['Lift-off', 'La Paz'],
    b: `<p>A crew that knows the answers has nothing to fear from La Paz:</p>
<ul><li>Is the aircraft approved for this altitude and temperature?</li><li>Which limit decides, and how much mass does it leave?</li><li>Up or down the slope, and is there any tailwind?</li><li>What is the ground speed at lift-off and at touchdown?</li><li>Will the brakes be cool enough for the next take-off?</li><li>Is the cabin set to the airport, and is oxygen at hand?</li><li>Where do we go if one engine fails?</li></ul>`,
    acts: [['from:go,0|view:over', 'One more take-off'], ['cs:eo|from:lift,-3|view:side', 'One engine fails'], ['cs:land|from:thr,-14|view:pilot', 'Land'], ['cs:go|sc:field|view:over|from:go,0', 'Both engines']],
    x: 'Hot and high means: less thrust, higher TAS, longer distances, poorer climb, wider turns, more brake energy, less payload.',
    q: { q: 'Which value stays the same at a high airport, for the same mass and flaps?', a: ['The indicated airspeed for lift-off', 'The true airspeed for lift-off', 'The take-off distance', 'The thrust'], c: 0, why: 'Lift depends on dynamic pressure, and that is what the airspeed indicator shows.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'hot-and-high', open: setupLesson, act, isActive: lesActive, after: (k, st) => { lesAfter(); if (st === 'Watch' && k >= 0 && lessonItems[k].set.ch && document.body.classList.contains('ar-fk-nov')) { const b = $('[data-fk=vals]'); if (b) b.click(); } } }); }
const LVC = {}, memo = (k, f) => (k in LVC ? LVC[k] : LVC[k] = f());
function lesVal(k) {
  const o = FL.o, m = v => (v === undefined ? '–' : R10(v * 1000) + ' m'), kt = v => Math.round(v) + ' kt', t = v => Math.floor(v) + ' t', L = () => limits(o), g = FG || FL, one = v => v.toFixed(1), lo = r => memo('lo' + r + o.w + o.oat, () => fly(Object.assign({}, o, { rwy: r, cs: 'go' })).uLo);
  switch (k) {
    case 'press': return Math.round(isaP(ELEV) / 1013.25) + ' %'; case 'lo': return m(FL.uLo); case 'loG': return m(g.uLo); case 'lo10': return m(lo('10')); case 'lo28': return m(lo('28')); case 'thrp': return Math.round(100 * thrust(o, MIDFT, 100) / thrustAt(0, 15, 100)) + ' %';
    case 'ias': return kt(spdOf(FL)[0]); case 'gs': return kt(spdOf(FL)[1]); case 'gsG': return kt(spdOf(g)[1]); case 'gsTd': return kt(FL.gsTd || 0); case 'oat': return String(o.oat).replace('-', '−') + ' °C'; case 'da': return R100(densAlt(ELEV, o.oat)) + ' ft'; case 'daP': return R100(densAlt(1135, 46)) + ' ft';
    case 'st': return m(FL.uStop); case 'stG': return m(g.uStop); case 'ebr': return Math.round(FL.E / 8e6) + ' MJ'; case 'ebrG': return Math.round(g.E / 8e6) + ' MJ'; case 'seg': return one(100 * segment2(o)) + ' %'; case 'segG': return one(100 * segment2(Object.assign({}, o, { air: 'sea', oat: 15 }))) + ' %';
    case 'by': return BYN[L().by]; case 'max': return t(L().max); case 'legal': return o.w <= L().max ? 'light enough' : 'too heavy'; case 'rad': return one(turnR(210, rho(FL.o, 15200), 25)) + ' km'; case 'radG': return one(turnR(210, rho(g.o, 15200), 25)) + ' km';
    case 'max20': return one(limits(Object.assign({}, o, { oat: 20 })).max) + ' t'; case 'maxm5': return one(limits(Object.assign({}, o, { oat: -5 })).max) + ' t'; case 'gain': return one(limits(Object.assign({}, o, { oat: -5 })).max - limits(Object.assign({}, o, { oat: 20 })).max) + ' t';
    case 'dest': return DEST.find(d => d[0] === S.dest)[1]; case 'pay': return one(payload(o, S.dest).pay) + ' t'; case 'pax': return String(payload(o, S.dest).pax); case 'paxGru': return String(payload(o, 'GRU').pax); case 'paxVvi': return String(payload(o, 'VVI').pax);
    case 'vs': case 'vsG': if (FL.P.thr === undefined) return ''; return k === 'vs' ? R10(-at(FL, Math.max(0, FL.P.thr - 12)).vs) + ' ft/min' : R10(-at(g, Math.max(0, g.P.thr - 12)).vs) + ' ft/min'; case 'acft': return R100(CNOW().ac) + ' ft'; case 'cabft': return R100(CNOW().cab) + ' ft';
  }
  return '';
}
function lesAfter() { if (!FL || !S.ac || S.quiz || (tab0 !== 'lessons' && LES && LES.current >= 0)) return; $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (v && e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); Object.assign(S, DEF);
  for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  startAt(...(s.from || ['go', 0])); go(s.view || 'over'); syncUi();
}
// Startpunkt: Marke plus Sekunden. Marken stehen in FL.P; in den Szenen ports und cabin zählt nur die Sekunde
function startAt(ph, dt) { S.from = [ph, dt || 0]; callT = 0; S.hold = 0; flight(); const p = S.sc !== 'field' ? 0 : FL.P[ph] === undefined ? (FL.P.lift || FL.P.td || 0) : FL.P[ph]; S.t = clamp(p + (dt || 0), 0, flEnd() - 1); S.evT = S.t; acUpdate(); }
// Knöpfe: «Schlüssel:Wert», mehrere mit | getrennt. view und from haben eigene Regeln
const NUM = { w: 1, oat: 1, wind: 1, turn: 1, rate: 1 }, BOOL = { thr: 1, night: 1, lim8: 1, slope: 1 }, valOf = (k, v) => (NUM[k] ? +v : BOOL[k] ? v === '1' : v), REFLY = [...OK_, 'cmp', 'sc', 'day', 'port', 'dir'];
function act(code) {
  let re = false, vw = null, fr = null;
  for (const c of code.split('|')) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') vw = v; else if (k === 'from') { const [p, d] = v.split(','); fr = [p, +d]; } else { const n = valOf(k, v); if (REFLY.includes(k) && S[k] !== n) re = true; S[k] = n; } }
  if (S.sc === 'field' && fr === null && vw && (code.includes('sc:') || S.from[0] === undefined)) fr = ['go', 0];
  if (fr) { startAt(...fr); if (LES && LES.current >= 0 && tab0 === 'lessons') S.rate = lessonItems[LES.current].set.rate || 1; } else if (re) startAt(...(S.sc === 'field' ? S.from : ['go', 0]));
  if (vw === 'over' && S.sc === 'field' && S.rate < 2) S.rate = 2; if (near() && vw && S.rate > 2) S.rate = 2; if (vw === 'chase' || vw === 'pilot' || vw === 'rwy') S.rate = Math.min(S.rate, 1); go(vw || S.view); S.play = true; syncUi();
}
function lesActive(code) { const L = code.split('|'); return L.every(c => { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'from') { const [p, d] = v.split(','); return L.length === 2 && L.some(q => q.startsWith('view:')) ? S.from[0] === p && S.from[1] === +d : true; } return S[k] === valOf(k, v); }); }
