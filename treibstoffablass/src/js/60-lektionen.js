// Lektionen «Schritt für Schritt» (gemeinsamer Rahmen): Watch · Try it · Exam tip · Question.
const LESSONS = [
  { g: 'Why the weight matters' },
  { t: 'Too heavy to land', s: 'Light enough to take off is not light enough to land', set: { scene: 'flight', view: 'chase', at: 'fault' },
    b: `<p>This 777-9 took off with <b>345 t</b>. At 3,600 ft the windshield cracks and the crew wants to return. The maximum landing weight is <b>266.3 t</b>, so the aircraft is almost 79 t too heavy.</p>
<ul><li>A long flight would have burned that fuel on the way. After ten minutes nearly all of it is still on board.</li><li>There are three ways back: jettison fuel, burn it off in a hold, or land overweight.</li></ul>`,
    acts: [['tow:290', '290 t take-off'], ['tow:345', '345 t take-off'], ['tow:351', '351 t take-off'], ['view:over', 'Overview']],
    x: 'On long-haul aircraft the maximum take-off weight is far above the maximum landing weight. An early return is therefore an overweight case.',
    q: { q: 'A 777-9 takes off with 345 t and returns after 10 minutes. The maximum landing weight is 266 t. How much is it over the limit?', a: ['Almost 80 t', 'About 10 t', 'About 150 t', 'Nothing, the take-off burned the difference'], c: 0, why: '345 t minus 266 t is 79 t. Ten minutes of flight burn only a few tonnes of it.' } },
  { t: 'What the gear is built for', s: '10 ft/s light, 6 ft/s heavy', set: { scene: 'land', view: 'gear', lw: 340, sink: 180, lat: 'td' },
    b: `<p>The landing gear is certified for two cases. At the <b>maximum landing weight</b> it must take a sink rate of <b>10 ft/s</b>, which is 600 ft/min. At the <b>maximum take-off weight</b> it is <b>6 ft/s</b>, which is 360 ft/min.</p>
<ul><li>A normal touchdown has 2 to 3 ft/s, about 120 to 180 ft/min.</li><li>So the gear survives an overweight landing, but the margin for a hard one is smaller.</li></ul>`,
    acts: [['sink:180', '180 ft/min'], ['sink:480', '480 ft/min'], ['lw:266', '266 t'], ['lw:340', '340 t'], ['rate:0.25', 'Slow motion']],
    x: 'Design sink rate: 10 ft/s at the maximum landing weight, 6 ft/s at the maximum take-off weight.',
    q: { q: 'Which sink rate must the landing gear withstand at the maximum take-off weight?', a: ['6 ft/s', '10 ft/s', '3 ft/s', '16 ft/s'], c: 0, why: '10 ft/s applies at the design landing weight. At the take-off weight it is 6 ft/s, or 360 ft/min.' } },
  { t: 'Climbing away again', s: 'The rule that decides about the system', set: { scene: 'climb', view: 'cside', cfg: 'app', cw: 340 },
    b: `<p>Jettison systems exist because of the <b>climb</b>, not because of the gear. After a missed approach on one engine a twin must still climb at <b>2.1 %</b>. Compare the solid line with the dashed one (heights drawn 3 times larger):</p>
<ul><li>Approach climb: one engine failed, go-around flaps, gear up: 2.1 % for a twin.</li><li>Landing climb: all engines, landing flaps, gear down: 3.2 %.</li><li>If the aircraft meets both at its maximum take-off weight minus the fuel of a 15-minute flight, CS 25.1001 asks for no jettison system.</li></ul>`,
    acts: [['cw:266', '266 t'], ['cw:340', '340 t'], ['hot:1', 'Hot and high'], ['hot:0', 'Standard day'], ['cfg:land', 'Both engines'], ['cfg:app', 'One engine']],
    x: 'CS 25.1001: a jettison system is required unless the approach climb and the landing climb are met at maximum take-off weight less 15 minutes of fuel.',
    q: { q: 'On what does CS 25.1001 base the need for a fuel jettison system?', a: ['On the climb gradients after a go-around', 'On the strength of the landing gear', 'On the length of the runway', 'On the number of passengers'], c: 0, why: 'If the aircraft can climb away at a high weight, it does not need to get rid of fuel.' } },
  { t: 'Who can jettison', s: 'Long-haul yes, short-haul mostly no', set: { scene: 'flight', view: 'noz', at: 'mid' },
    b: `<p>Fuel streams out of two nozzles at the trailing edge, one on each wing. It breaks up into fine drops at once.</p>
<ul><li>With a system: 747, MD-11, 777. The rule asks for it on the first two. The 777 has it although it would not need it.</li><li>Without a system: 737, 757, 717. These crews can only burn off fuel or land overweight.</li><li>If a system is required, it must bring the aircraft within <b>15 minutes</b> to a weight at which it meets the climb gradients. That is not the maximum landing weight.</li></ul>`,
    acts: [['view:noz', 'At the nozzle'], ['view:side', 'From the side'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Not every airliner can jettison fuel. The 15 minutes in the rule refer to the climb requirements, not to the maximum landing weight.',
    q: { q: 'The crew of a Boeing 737 is too heavy to land after take-off. What can it do?', a: ['Burn off fuel or land overweight', 'Jettison fuel over the sea', 'Jettison fuel from the centre tank only', 'Pump the fuel into the cargo hold'], c: 0, why: 'The 737 has no jettison system.' } },
  { g: 'The jettison system' },
  { t: 'From the tank to the nozzle', s: 'Pumps, pipe, valves', set: { scene: 'sys', view: 'xray', arm: 1, noz: 'b' },
    b: `<p>The aircraft is transparent now, and time runs 30 times faster. Follow the orange arrows:</p>
<ul><li>Pumps in the <b>centre tank</b> and in both <b>main tanks</b> push the fuel into a common pipe behind the rear spar.</li><li>A <b>valve</b> in front of each nozzle opens the way out. The nozzles sit just inboard of the ailerons, far from engines and tail.</li><li>The engines keep their own supply all the time.</li></ul>`,
    acts: [['noz:b', 'Both nozzles open'], ['noz:0', 'Nozzles closed'], ['view:snoz', 'At the nozzle'], ['view:sback', 'From behind']],
    x: 'The discharge must stay clear of the aircraft, must not bring fumes inside, must not cause a fire hazard and must not affect the control of the aircraft.',
    q: { q: 'Where are the jettison nozzles of the 777?', a: ['At the trailing edge, inboard of the ailerons', 'Under the engines', 'At the wing root next to the gear', 'In the tail cone'], c: 0, why: 'Out there the fuel stays clear of the engines, the fuselage and the tail.' } },
  { t: 'Arm, then set the rest', s: 'Fuel to remain', set: { scene: 'sys', view: 'xray', arm: 1, noz: '0' }, 
    b: `<p>The crew has pressed <b>ARM</b>. Nothing flows yet, but the system has already worked out how much fuel may stay on board: the <b>fuel to remain</b> for the maximum landing weight.</p>
<ul><li>Step 1: arm. Step 2: check or change the fuel to remain. Step 3: open the nozzles.</li><li>With a full cabin and little fuel left you may want to keep more. Then turn the value up by hand.</li><li>At the set value the pumps stop by themselves. The crew can also stop at any time.</li></ul>`,
    acts: [['noz:b', 'Open the nozzles'], ['rem:mlw', 'To landing weight'], ['rem:60', 'Keep 60 t'], ['fill:1', 'Refill'], ['tab:sys', 'Jettison panel']],
    x: 'Fuel to remain = maximum landing weight minus zero fuel weight. The flight crew must be able to stop the jettison at any time.',
    q: { q: 'Zero fuel weight 235 t, maximum landing weight 266 t. Which fuel to remain brings you exactly to the landing limit?', a: ['31 t', '266 t', '79 t', '5 t'], c: 0, why: '266 t − 235 t = 31 t. Everything above that has to go.' } },
  { t: 'Fuel that always stays', s: 'You cannot jettison to empty', set: { scene: 'sys', view: 'xray', arm: 1, noz: 'b', rem: 'min', from: 'low' },
    b: `<p>Here the crew has turned the fuel to remain down to the lowest value. The flow still stops, and <b>5.2 t</b> stay in each main tank. Tap «Values» to see it: the white line marks the 5.2 t.</p>
<ul><li>The jettison pumps take their fuel from a point above the tank floor. What lies below cannot be jettisoned.</li><li>The rule for jet aircraft: enough must remain to climb from sea level to <b>10,000 ft</b> and then cruise for <b>45 minutes</b> at the speed for maximum range.</li></ul>`,
    acts: [['fill:1', 'Again'], ['noz:0', 'Close the nozzles'], ['noz:b', 'Open the nozzles'], ['view:sback', 'From behind']],
    x: 'Turbine aircraft: the system must leave fuel for a climb to 10,000 ft and 45 minutes of cruise at maximum range speed.',
    q: { q: 'How much fuel must a jettison system leave in a turbine aircraft?', a: ['Climb to 10,000 ft plus 45 minutes of cruise', 'Exactly 30 minutes of holding', 'Fuel for a flight to the destination', 'Nothing, the crew decides'], c: 0, why: 'CS 25.1001 protects the crew from emptying the tanks by mistake.' } },
  { t: 'How long it takes', s: 'About half an hour', set: { scene: 'flight', view: 'side', at: 'on' },
    b: `<p>Tap «Values» and watch weight, flow and jettison time. About <b>2.6 t per minute</b> leave the aircraft as long as the centre tank has fuel. From the main tanks alone it is slower.</p>
<ul><li>From 345 t down to 266 t the model needs about 27 minutes of jettison.</li><li>Rule of thumb: excess weight divided by the flow. 78 t ÷ 2.6 t/min = 30 minutes. The engines burn some fuel too, so it is slightly shorter.</li><li>Start the checklist early. You have time for the approach briefing.</li></ul>`,
    acts: [['tow:300', 'From 300 t'], ['tow:345', 'From 345 t'], ['ev:mlw', 'End of jettison'], ['view:noz', 'At the nozzle'], ['view:over', 'Overview']],
    x: 'Jettison time = fuel to jettison ÷ flow. Typical wide-body flow: 1 to 2.6 t per minute.',
    q: { q: 'You must jettison 52 t. The flow is 2.6 t/min. How long does it take?', a: ['20 minutes', '5 minutes', '45 minutes', '2 hours'], c: 0, why: '52 ÷ 2.6 = 20 minutes.' } },
  { t: 'Never on one side only', s: 'Imbalance and roll', set: { scene: 'sys', view: 'sback', arm: 1, noz: 'one_l', from: 'low' },
    b: `<p>Suppose somebody empties only the left tank through the left nozzle. The left wing gets lighter, the right one stays heavy.</p>
<ul><li>The aircraft wants to <b>roll to the heavy side</b>. The ailerons must hold against it, down to the landing.</li><li>The real system avoids this: both nozzles share one pipe, and both main tanks feed it.</li><li>Boeing advises against improvised jettison procedures on one side. They bring more risk than an overweight landing.</li></ul>`,
    acts: [['noz:one_l', 'Left tank only'], ['noz:b', 'Both sides'], ['view:xray', 'From above'], ['fill:1', 'Refill']],
    x: 'Fuel imbalance: the aircraft rolls towards the heavier wing. Jettison symmetrically and watch the tank quantities.',
    q: { q: 'Fuel leaves only the left tank. What does the aircraft do?', a: ['It tends to roll to the right', 'It tends to roll to the left', 'It pitches up strongly', 'Nothing at all'], c: 0, why: 'The right wing is heavier and wants to go down.' } },
  { g: 'Where, how high, how cold' },
  { t: 'The right place', s: 'Away from towns, best over water', set: { scene: 'flight', view: 'over', at: 'mid' },
    b: `<p>The controller sends the aircraft to a hold over the lake. The orange part of the path shows where fuel leaves the aircraft.</p>
<ul><li>Choose a route <b>clear of cities and towns, preferably over water</b>.</li><li>Stay away from places where <b>thunderstorms</b> are reported or expected.</li><li>Do not fly circles into your own fuel: a long hold gives the drops time to sink.</li></ul>`,
    acts: [['ev:on', 'Jettison begins'], ['ev:mlw', 'Jettison ends'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Doc 4444: jettison area clear of cities and towns, preferably over water, away from thunderstorms.',
    q: { q: 'Which area suits best for a fuel jettison?', a: ['Over water, away from towns and thunderstorms', 'Close to the aerodrome over the approach area', 'Over the city, because of the short way back', 'Below a thunderstorm, because rain washes the fuel out'], c: 0, why: 'Nobody lives there, and lightning is far away.' } },
  { t: 'Height gives time', s: 'At least 6,000 ft', set: { scene: 'fall', view: 'fside', h: 6000, temp: 10 },
    b: `<p>The aircraft has laid a band of fine drops, about 0.3 mm in size. The band sinks and becomes thinner, because the drops <b>evaporate</b> on the way.</p>
<ul><li>From <b>6,000 ft</b> above the ground most of the fuel turns to vapour before it arrives. That is the usual minimum height.</li><li>From 2,000 ft the drops need only about 12 minutes to the ground, and much more arrives as liquid.</li><li>Going far higher helps less and less. Mainly the first few thousand feet count.</li></ul>`,
    acts: [['h:2000', '2,000 ft'], ['h:6000', '6,000 ft'], ['h:10000', '10,000 ft'], ['rate:60', 'Faster'], ['view:fgnd', 'From the ground']],
    x: 'Recommended minimum for fuel jettison: 6,000 ft above the ground, so that the fuel can evaporate.',
    q: { q: 'Why is a minimum height of about 6,000 ft used for fuel jettison?', a: ['So that most of the fuel evaporates before it reaches the ground', 'So that the pumps have enough pressure', 'So that the fuel freezes', 'So that the engines burn less'], c: 0, why: 'The drops need time in the air. Height gives them that time.' } },
  { t: 'Cold air keeps it liquid', s: 'Temperature counts more than height', set: { scene: 'fall', view: 'fside', h: 5000, temp: -10 },
    b: `<p>Same height for all cases, 5,000 ft, but a winter day with −10 °C at the ground. Look how much of the fuel is still liquid when it arrives.</p>
<ul><li>At 20 °C about 4 to 5 % reach the ground, at 0 °C about a third, at −10 °C more than half.</li><li>Cold kerosene evaporates slowly. On cold days a greater height is worth it.</li><li>The German Environment Agency has therefore proposed 10,000 ft as a new minimum.</li></ul>`,
    acts: [['temp:20', '20 °C'], ['temp:0', '0 °C'], ['temp:-10', '−10 °C'], ['rate:60', 'Faster'], ['view:fgnd', 'From the ground']],
    x: 'The share of jettisoned fuel that reaches the ground depends mostly on the air temperature, then on the height.',
    q: { q: 'Fuel is jettisoned at 5,000 ft. On which day does most of it reach the ground?', a: ['On a cold winter day', 'On a hot summer day', 'The temperature plays no role', 'On a day with 20 °C'], c: 0, why: 'In cold air the drops evaporate slowly: more than half can arrive at −10 °C.' } },
  { t: 'Too low over a town', s: 'Los Angeles, January 2020', set: { scene: 'fall', view: 'fgnd', h: 2000, temp: 15, place: 'town' },
    b: `<p>A 777-200ER had engine surges after take-off from Los Angeles and turned back at once. It jettisoned on the approach, low above schools. <b>At least 56 people</b> had minor irritation of skin and eyes.</p>
<ul><li>The crew had told the controller that they did not need to hold or dump fuel. So nobody could warn or give them an area.</li><li>If time is so short, an overweight landing without jettison is the better choice.</li><li>If there is time, climb and leave the town first.</li></ul>`,
    acts: [['h:2000', '2,000 ft'], ['h:6000', '6,000 ft'], ['place:lake', 'Over the lake'], ['place:town', 'Over the town'], ['view:fside', 'From the side']],
    x: 'Always coordinate a fuel jettison with ATC. In an emergency the commander may deviate, but must inform ATC as soon as possible.',
    q: { q: 'You must land immediately and are above the maximum landing weight at 2,000 ft over a town. What is best?', a: ['Land overweight without jettison', 'Jettison on final approach', 'Jettison over the town and tell nobody', 'Hold at 2,000 ft until light enough'], c: 0, why: 'The aircraft can land overweight. Fuel from this height reaches the people below.' } },
  { g: 'Other aircraft' },
  { t: 'Beside and ahead', s: '10 NM', set: { scene: 'sep', view: 'sover', tr: 'side8' },
    b: `<p>Other traffic must not fly through the fuel. The aircraft below is only <b>8 NM</b> to the side at the same level: too close.</p>
<ul><li>Horizontally it needs at least <b>10 NM</b>.</li><li>This applies to the sides and ahead, the yellow zone, but not behind. There the fuel hangs in the air, the red zone.</li></ul>`,
    acts: [['tr:side8', '8 NM beside'], ['tr:side12', '12.5 NM beside'], ['tr:front', '13 NM ahead'], ['view:sover', 'From above'], ['view:sside', 'From the side']],
    x: 'ICAO Doc 4444: at least 10 NM horizontally from an aircraft that jettisons fuel, but not behind it.',
    q: { q: 'Which horizontal separation applies beside an aircraft that jettisons fuel (Doc 4444)?', a: ['10 NM', '3 NM', '5 NM', '50 NM'], c: 0, why: '10 NM, but not behind it. Behind, vertical separation is needed.' } },
  { t: 'Behind the aircraft', s: '1,000 ft above, 3,000 ft below', set: { scene: 'sep', view: 'sside', tr: 'lv' },
    b: `<p>This aircraft follows <b>20 NM behind</b> at the same level. It is far more than 10 NM away and still wrong. Within <b>50 NM or 15 minutes</b> behind, only height helps:</p>
<ul><li>at least <b>1,000 ft above</b>, or</li><li>at least <b>3,000 ft below</b>, because the fuel sinks.</li></ul>
<p>The US rules differ: 5 miles, 1,000 ft above, 2,000 ft below. The exam asks for the ICAO values.</p>`,
    acts: [['tr:lv', 'Same level'], ['tr:ab1', '1,000 ft above'], ['tr:b2', '2,000 ft below'], ['tr:b3', '3,000 ft below'], ['tr:far', '56 NM behind']],
    x: 'Behind an aircraft that jettisons fuel, within 15 minutes or 50 NM: 1,000 ft if above, 3,000 ft if below.',
    q: { q: 'You follow 30 NM behind an aircraft that jettisons fuel and want to pass below. What is the minimum?', a: ['3,000 ft below', '1,000 ft below', '2,000 ft below', '500 ft below'], c: 0, why: 'Fuel sinks. Below you need 3,000 ft, above only 1,000 ft.' } },
  { t: 'Tell the controller', s: 'Before, during and after', set: { scene: 'flight', view: 'over', at: 'mid' },
    b: `<p>The radar does not tell the controller that fuel is flowing out. So the crew tells the controller before it begins, and both agree on:</p>
<ul><li>the <b>route</b>, clear of towns and thunderstorms,</li><li>the <b>level</b>, not below 6,000 ft,</li><li>the <b>duration</b>.</li></ul>
<p>The controller warns other traffic on the frequency, and also traffic outside controlled airspace. When the jettison ends, the crew reports it.</p>`,
    acts: [['ev:on', 'Jettison begins'], ['ev:mlw', 'Jettison ends'], ['view:pilot', 'Pilot’s view'], ['tr:lv', 'What others avoid']],
    x: 'ATC and the crew coordinate the route, the level and the duration of the fuel jettison. ATC broadcasts a warning to other traffic.',
    q: { q: 'What does ATC coordinate with the crew before a fuel jettison?', a: ['Route, level and duration', 'Only the transponder code', 'The fuel price and the tank', 'The number of passengers and bags'], c: 0, why: 'With these three the controller can keep all others away from the fuel.' } },
  { g: 'Which way back?' },
  { t: 'Three ways compared', s: 'Jettison, burn off, land now', set: { scene: 'flight', view: 'over', plan: 'jett' },
    b: `<p>The windshield is cracked, but both engines run and the cabin holds its pressure. Switch between the three ways and compare time and weight in the menu tab «Return»:</p>
<ul><li><b>Jettison</b>: back after about 50 minutes at the maximum landing weight, 71 t of fuel lost.</li><li><b>Burn off</b>: no fuel is thrown away, but it takes almost 8 hours.</li><li><b>Land now</b>: back in about 12 minutes, 75 t overweight, inspection afterwards.</li></ul>`,
    acts: [['plan:jett', 'Jettison'], ['plan:burn', 'Burn off'], ['plan:now', 'Land now'], ['tab:plan', 'Compare']],
    x: 'The commander decides. Weigh urgency, runway, weather and aircraft condition against the time a jettison takes.',
    q: { q: 'Which way back is fastest?', a: ['An overweight landing', 'Burning off fuel in a hold', 'Fuel jettison to the landing weight', 'All three take the same time'], c: 0, why: 'It needs no hold at all. The price is an inspection.' } },
  { t: 'Fire or sick passenger', s: 'Land now', set: { scene: 'flight', view: 'chase', plan: 'now', at: 'app' },
    b: `<p>Smoke in the cabin, a fire that does not go out, a passenger with a heart attack: here <b>every minute counts more than the weight</b>. This crew lands with 341 t.</p>
<ul><li>An overweight landing is allowed when the commander judges it to be safer.</li><li>A jettison is possible on the way, but it must not delay the landing.</li><li>Boeing sees no reason to forbid jettison during an engine fire: the nozzles are far away from the engines. Waiting is the danger.</li></ul>`,
    acts: [['plan:now', 'Land now'], ['plan:jett', 'With jettison'], ['ev:td', 'Touchdown'], ['view:over', 'Overview'], ['view:pilot', 'Pilot’s view']],
    x: 'Uncontrolled fire or smoke: land at the nearest suitable aerodrome without delay, even overweight.',
    q: { q: 'Shortly after take-off there is a cargo fire that does not go out. The aircraft is 60 t overweight. What do you do?', a: ['Land as soon as possible, overweight', 'Hold and jettison to the landing weight first', 'Continue to the destination to burn fuel', 'Burn off fuel with the gear down'], c: 0, why: 'A fire can destroy the aircraft within minutes. The gear can carry the weight.' } },
  { t: 'Burning off fuel', s: 'Free of dumping, but slow', set: { scene: 'flight', view: 'over', plan: 'burn', at: 'mid' },
    b: `<p>Without a jettison system and without hurry you can burn the fuel. In a clean hold this aircraft uses about <b>10 t per hour</b>.</p>
<ul><li>For 75 t that means more than 7 hours. For a small aircraft with 2 or 3 t too much it is often less than an hour.</li><li>Gear down, flaps or speedbrakes and a low altitude raise the fuel flow.</li><li>A technical fault can get worse during a long hold.</li></ul>`,
    acts: [['tow:290', '290 t take-off'], ['tow:345', '345 t take-off'], ['ev:mlw', 'Light enough'], ['plan:jett', 'Jettison instead'], ['tab:plan', 'Compare']],
    x: 'Burn-off time = excess weight ÷ fuel flow. More drag and a lower altitude raise the fuel flow.',
    q: { q: 'You are 20 t above the landing weight. Holding burns 10 t per hour. How long do you hold?', a: ['2 hours', '30 minutes', '5 hours', '20 minutes'], c: 0, why: '20 ÷ 10 = 2 hours.' } },
  { g: 'Landing overweight' },
  { t: 'Faster and with less flap', s: 'Speed grows with the weight', set: { scene: 'land', view: 'chase', lw: 340, flap: 25 },
    b: `<p>The stall speed grows with the square root of the weight. 340 t instead of 266 t is 28 % more weight and <b>13 % more speed</b>: the reference speed goes from about 155 to 175 kt.</p>
<ul><li>Flaps have a <b>limit speed</b>. With flaps 30 it is 170 kt here, too close to the approach speed.</li><li>So the crew takes flaps 25. That is a bit faster, but it leaves a margin and climbs better in a go-around.</li></ul>`,
    acts: [['lw:266', '266 t'], ['lw:340', '340 t'], ['flap:30', 'Flaps 30'], ['flap:25', 'Flaps 25'], ['tab:land', 'All values']],
    x: 'Speeds grow with the square root of the weight: 20 % more weight means about 10 % more speed.',
    q: { q: 'The landing weight is 20 % above normal. By how much does the reference speed grow?', a: ['By about 10 %', 'By about 20 %', 'By about 40 %', 'Not at all'], c: 0, why: '√1.2 = 1.095, so roughly 10 %.' } },
  { t: 'Stable and by hand', s: 'No autoland', set: { scene: 'land', view: 'pilot', lw: 340, flap: 25 },
    b: `<p>An overweight approach is flown like a normal one, only faster. At 175 kt on a 3° path the sink rate is about <b>900 ft/min</b>.</p>
<ul><li>Use the longest suitable runway and be stable early.</li><li>Autoland is <b>not certified</b> above the maximum landing weight. Boeing recommends disconnecting the autopilot before the flare.</li><li>Keep the bank below 30° in the turns.</li></ul>`,
    acts: [['view:pilot', 'Pilot’s view'], ['view:chase', 'Behind'], ['view:side', 'From the side'], ['lw:266', '266 t'], ['lw:340', '340 t']],
    x: 'Sink rate on a 3° path in ft/min ≈ ground speed in knots × 5. At 175 kt that is about 900 ft/min.',
    q: { q: 'Which statement on autoland above the maximum landing weight is correct for Boeing aircraft?', a: ['It is not certified, a manual landing is recommended', 'It is required because it is softer', 'It is allowed only with flaps 40', 'It is allowed only at night'], c: 0, why: 'Autoland was only certified up to the maximum landing weight.' } },
  { t: 'Touch down softly', s: 'Energy grows with the sink rate squared', set: { scene: 'land', view: 'gear', lw: 340, sink: 480, lat: 'td' },
    b: `<p>Here the pilot flares too little. 480 ft/min would be a firm landing within the limits at 266 t. At 340 t the limit is about <b>390 ft/min</b>, and it is exceeded.</p>
<ul><li>The gear must absorb the energy <b>½ · m · v²</b>. Twice the sink rate means four times the energy.</li><li>With a normal flare the energy stays far below the design value, even at 340 t.</li></ul>`,
    acts: [['sink:120', '120 ft/min'], ['sink:240', '240 ft/min'], ['sink:480', '480 ft/min'], ['lw:266', '266 t'], ['lw:340', '340 t'], ['rate:0.25', 'Slow motion']],
    x: 'Impact energy depends linearly on the mass, but on the square of the sink rate. The flare matters more than the weight.',
    q: { q: 'The sink rate at touchdown doubles. What happens to the energy the gear must absorb?', a: ['It becomes four times larger', 'It doubles', 'It stays the same', 'It becomes eight times larger'], c: 0, why: 'E = ½ m v²: double v gives four times the energy.' } },
  { t: 'Stopping the weight', s: 'More distance, hotter brakes', set: { scene: 'land', view: 'gear', lw: 340, lat: 'roll' },
    b: `<p>More mass and more speed must be stopped. In the model the brakes take up about <b>twice</b> the energy of a normal landing.</p>
<ul><li>That is still well below their limit: they are built for a <b>rejected take-off at maximum weight</b>.</li><li>The landing distance grows from about 2,050 to 2,500 m with autobrake and dry runway.</li><li>Use the full reversers. Hot brakes can melt the fuse plugs of the wheels: ask for the fire service and do not set the parking brake for long.</li></ul>`,
    acts: [['lw:266', '266 t'], ['lw:340', '340 t'], ['brk:max', 'Maximum brakes'], ['brk:ab', 'Autobrake'], ['wet:1', 'Wet runway'], ['rev:0', 'No reverse']],
    x: 'Kinetic energy ½ m v²: weight and speed both raise the brake energy. The rejected take-off at maximum weight is the design case.',
    q: { q: 'Which case are the brakes of an airliner designed for?', a: ['A rejected take-off at the maximum take-off weight', 'A normal landing at the maximum landing weight', 'Taxiing downhill', 'An overweight landing with autobrake low'], c: 0, why: 'There is no greater energy: full weight, high speed, no landing before it. That is why an overweight landing has a reserve.' } },
  { t: 'Log entry and inspection', s: 'Before the next flight', set: { scene: 'land', view: 'side', lw: 340, lat: 'stop' },
    b: `<p>The aircraft stands on the runway, and nothing seems broken. Still it may not take off again just like that.</p>
<ul><li>The commander writes the <b>overweight landing</b> in the technical log: weight, sink rate, how it felt.</li><li>Maintenance does the inspection from the maintenance manual, <b>even after a soft touchdown</b>. The first part takes about 2 to 4 working hours.</li><li>Only if signs of damage appear, the deeper parts follow. Boeing finds damage very rarely.</li></ul>`,
    acts: [['lat:stop', 'After stopping'], ['view:gear', 'At the wheels'], ['view:front', 'From the front'], ['sink:480', 'Hard touchdown'], ['sink:180', 'Soft touchdown']],
    x: 'Every landing above the maximum landing weight goes into the technical log and needs an inspection before the next flight.',
    q: { q: 'You landed 5 t overweight and very softly. What is needed?', a: ['An entry in the technical log and an inspection', 'Nothing, because it was soft', 'Only a call to the dispatcher', 'New tyres in every case'], c: 0, why: 'The limit was exceeded, whatever the sink rate. Maintenance must clear the aircraft.' } },
  { g: 'Everything together' },
  { t: 'The whole flight', s: 'Take-off, jettison, landing', set: { scene: 'flight', view: 'chase', plan: 'jett' },
    b: `<p>Watch one return from start to end. The time bar runs faster in the hold and slower at take-off, touchdown and all changes.</p>
<ul><li>Cracked windshield, call to ATC, climb to 8,000 ft, hold over the lake.</li><li>Arm, check the fuel to remain, open the nozzles, watch the tanks.</li><li>Nozzles closed, report to ATC, normal approach below the maximum landing weight.</li></ul>`,
    acts: [['ev:fault', 'Windshield cracks'], ['ev:on', 'Jettison'], ['ev:app', 'Approach'], ['ev:td', 'Touchdown'], ['view:over', 'Overview'], ['plan:now', 'Land now instead']],
    x: 'Order of thought: How urgent is it? Is the runway long enough? Can I jettison, where and how long? Then brief the approach.',
    q: { q: 'What do you decide first when you return heavy?', a: ['How urgent the landing is', 'Which nozzle to open', 'How much the fuel costs', 'Which hotel is free'], c: 0, why: 'The urgency decides whether there is time for a jettison at all.' } },
];
let LES = null, curLes = -1;
const lessonItems = LESSONS.filter(l => !l.g);
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'treibstoffablass', open: setupLesson, act, isActive }); }
function loadSet(s) { Object.assign(S, STD); for (const n in STD) if (s[n] !== undefined) S[n] = s[n]; S.rate = 0; }
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; loadSet(s); setScene(s.scene, s.view); S.play = true; syncUi(); }
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
const VIEWS = { flight: ['chase', 'side', 'noz', 'pilot', 'over'], sys: ['xray', 'snoz', 'sback'], fall: ['fside', 'fgnd'], sep: ['sover', 'sside', 'sback'], climb: ['cside', 'chase'], land: ['chase', 'side', 'gear', 'front', 'pilot'] };
// Szene, zu der eine Einstellung gehört; sie wird beim Antippen gewechselt, wenn eine andere läuft
const HOME = { plan: 'flight', tow: 'flight', ev: 'flight', arm: 'sys', noz: 'sys', rem: 'sys', fill: 'sys', h: 'fall', temp: 'fall', place: 'fall', tr: 'sep', cfg: 'climb', cw: 'climb', hot: 'climb', lw: 'land', sink: 'land', flap: 'land', brk: 'land', wet: 'land', rev: 'land', lat: 'land' };
const NUM = /^(tow|arm|h|temp|cw|hot|lw|sink|flap|wet|rev)$/;
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'rate') { S.rate = S.rate === +v ? 0 : +v; if (S.scene === 'land' && S.rate && S.rate < 1 && (S.t > LAN.td.t + 6 || S.t < LAN.td.t - 5)) setTime(LAN.td.t - 1.5); if (S.t >= tMax() - 0.05) setTime(startT()); S.play = true; syncUi(); return; }
  if (k === 'view') {
    const l = curLes >= 0 ? lessonItems[curLes].set : null; if (!VIEWS[S.scene].includes(v)) { const sc = l && VIEWS[l.scene].includes(v) ? l.scene : Object.keys(VIEWS).find(q => VIEWS[q].includes(v)); if (l && l.scene === sc) loadSet(l); setScene(sc, v); S.play = true; syncUi(); return; }
    go(v); if (S.t >= tMax() - 0.05 && S.lat !== 'stop') setTime(startT()); if (v === 'noz' && S.scene === 'flight') { const a = RUN.e('on'), b = RUN.e('mlw'); if (a && (S.t < a.t || S.t > b.t)) setTime(a.t + 1); } S.play = true; syncUi(); return; }
  const sc = HOME[k]; if (!sc) return; if (S.scene !== sc) { const l = curLes >= 0 && lessonItems[curLes].set; loadSet(l && l.scene === sc ? l : {}); }
  const go1 = S.scene !== sc;
  if (k === 'ev') { if (go1) setScene(sc, VIEWS[sc][0]); const e = RUN.e(v) || RUN.e({ on: 'hold' }[v]) || RUN.e('app'); setTime(Math.max(0, e.t - 3)); S.play = true; syncUi(); return; }
  if (k !== 'fill') S[k] = NUM.test(k) ? +v : v;
  if (k === 'plan' || k === 'tow') { if (k === 'plan' && S.at === 'app') S.at = v === 'now' ? 'app' : 'on'; }
  if (sc === 'sys') { if (k === 'noz' && v !== '0') { if (!S.arm) S.arm = 1; if (go1 || sysDone() || (v === 'b' && Math.abs(SM.imb) > 0.5) || v === 'one_l') sysReset(); } if (k === 'arm' && !S.arm) S.noz = '0'; if (k === 'arm' && S.arm) S.rem = 'mlw'; if (k === 'fill') sysReset(); if (k === 'rem' && S.rem === '60' && JM.sum(SM.k) < 60.5) sysReset(); }
  if (go1) { const n = S.noz, a = S.arm; setScene(sc, sc === 'land' ? 'chase' : VIEWS[sc][0]); S.noz = n; S.arm = a; } else if (sc === 'flight' || sc === 'land') { if (sc === 'land' && k === 'sink' && S.lat === 'start') S.lat = 'td'; if (k === 'lat' || k !== 'tow') recompute(); recompute(); S.t = startT(); if (S.view === 'noz' && !RUN.e('on')) go('chase'); } else if (sc === 'fall' && k !== 'temp') S.t = 0; if (!go1 && (S.view === 'over' && k === 'plan' || k === 'place' || k === 'h' && S.view === 'fgnd')) go(S.view, true); S.t = clamp(S.t, 0, tMax());
  S.play = true; changed(); syncUi();
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'rate') return S.rate === +v; if (k === 'ev' || k === 'fill' || k === 'tab') return false; return HOME[k] === S.scene && String(S[k]) === v;
}
