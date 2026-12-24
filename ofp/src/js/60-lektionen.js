// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set»: Angabe (item), Zeile (row), Tag (day), Stelle (at: Name des Punkts oder Minuten)
// und Ansicht. Inhalt nach den EASA-Lernzielen 033 (Flugdurchführungsplan, Treibstoffkontrolle), dazu 070.
const kgS = v => fmt(v) + ' kg', RW = n => ROWS[rowI(n)], nm = 'LSZH KEPOL MOBLA SIRVA RODAN KAMAR GULFO BARSO EBRON KASTO LEVC'.split(' '), wpL = ['KEPOL', 'MOBLA', 'SIRVA', 'RODAN', 'KAMAR', 'GULFO', 'BARSO', 'EBRON', 'KASTO'];
const LESSONS = [
  { g: 'First look' },
  { t: 'One flight on paper', s: 'Head, fuel and masses, navigation log', set: { item: '', view: 'over', show: ['fix'], at: 'SIRVA', rate: 2 }, labels: ['Zurich', 'Valencia', 'Alicante', 'E195-E2'],
    b: `<p>The <b>operational flight plan</b> (OFP) describes one flight, calculated for this aircraft, this load and the wind of today. On the left is the plan, on the right the same flight from Zurich to Valencia. The arrow on the paper follows the aircraft.</p>
<ul><li><b>Head</b>: flight, aircraft, times, route.</li><li><b>Fuel and masses</b>: what must be in the tanks, and what the aircraft weighs.</li><li><b>Navigation log</b>: one line for each leg.</li><li><b>Winds and alternate</b>: what you need if something changes.</li></ul>`,
    acts: [['item:title', 'Head'], ['item:f_block', 'Fuel'], ['item:zfw', 'Masses'], ['item:wpt', 'Navigation log'], ['item:altlog', 'Alternate'], ['view:over', 'Whole flight']],
    x: 'The OFP is not the ATC flight plan. The ATC flight plan tells the controllers what you intend. The OFP tells you how the flight should go, and you compare it with what really happens.',
    q: { q: 'Who is the operational flight plan made for?', a: ['For the crew and the operator', 'For air traffic control', 'For the passengers', 'For the airport slot office'], c: 0, why: 'ATC gets the ATC flight plan (FPL). The OFP stays with crew and operator.' } },
  { t: 'Is it the right plan?', s: 'Flight, date, aircraft, number', set: { item: 'reg', at: 0, play: false }, labels: ['Zurich'],
    b: `<p>Before you read any number, check that the sheet belongs to your flight. The heading names flight <b>${FLT.no}</b>, <b>${FLT.date}</b>, aircraft <b>${FLT.reg}</b>.</p>
<ul><li>Another registration can mean another empty mass and another fuel use, even for the same type.</li><li><b>OFP NR 2</b>: a newer calculation replaced number 1. Throw number 1 away.</li><li>The time of calculation tells you how old the wind forecast is.</li></ul>`,
    acts: [['item:title', 'Flight and route'], ['item:date', 'Date'], ['item:reg', 'Aircraft'], ['item:rel', 'Number and time']],
    x: 'A typical trap: aircraft change shortly before departure. The old plan still looks right, only the registration is wrong.',
    q: { q: 'Your aircraft is changed to HB-RDG, also an E195-E2. What about the OFP for HB-RDE?', a: ['Ask for a new calculation', 'Use it, the type is the same', 'Cross out the registration', 'Only the times change'], c: 0, why: 'Empty mass, equipment and fuel use belong to one aircraft. A new plan is calculated for the new registration.' } },
  { t: 'The route line', s: 'Waypoint, airway, waypoint', set: { item: 'route', at: 0, play: false }, labels: nm.concat(['Zurich', 'Valencia']),
    b: `<p>Read it like a chain: from Zurich on the departure route to <b>KEPOL</b>, on airway <b>Z57</b> to <b>MOBLA</b>, then <b>UN85</b> and <b>UM12</b>, at the end the arrival route.</p>
<ul><li>The same route must be in the ATC flight plan, in the clearance and in the FMS.</li><li>An airway goes on until the route line names the next one. SIRVA lies on UN85, but only the navigation log names it.</li></ul>`,
    acts: [['item:route', 'Whole route'], ['row:wpt:RODAN', 'End of UN85'], ['row:mt:RODAN', 'Track to check'], ['row:dist:RODAN', 'Distance to check']],
    x: 'After loading the route into the FMS, compare track and distance of every leg with the OFP. A mistyped waypoint shows up at once.',
    q: { q: 'The FMS shows 169 NM for a leg that has 69 NM on the OFP. What is likely?', a: ['A wrong waypoint in the FMS', 'Strong headwind', 'The OFP uses statute miles', 'Magnetic variation'], c: 0, why: 'Distance over the ground does not depend on the wind. Another point must be in the FMS.' } },
  { t: 'Times', s: 'Block time and flight time', set: { item: 'eta', at: 'KASTO', play: true, rate: 1 }, labels: ['Valencia', 'KASTO'],
    b: `<p>Off blocks at ${clk(FLT.off)}, ${FLT.taxi} minutes of taxi, take-off at <b>${clk(TO)}</b>. Add the flight time of ${hm(F0.tTrip)}: landing at <b>${clk(TO + F0.tTrip)}</b>, on blocks at ${clk(TO + F0.tTrip + FLT.on)}.</p>
<ul><li><b>Flight time</b>: from take-off to landing.</li><li><b>Block time</b>: from off blocks to on blocks, here ${hm(FLT.taxi + F0.tTrip + FLT.on)}.</li><li>All times are UTC.</li></ul>`,
    acts: [['item:std', 'Schedule'], ['item:tot', 'Take-off'], ['item:eta', 'Landing'], ['item:eet', 'Every ten minutes']],
    x: 'EET on the plan counts from take-off. Block time is longer: taxi comes on top at both ends.',
    q: { q: `Take-off is at 10:20 instead of ${clk(TO)}. Flight time ${hm(F0.tTrip)}. When do you land?`, a: [clk(620 + F0.tTrip), clk(TO + F0.tTrip), clk(620 + F0.tTrip + FLT.on), clk(620 + F0.tTrip - 30)], c: 0, why: `10:20 + ${hm(F0.tTrip)} = ${clk(620 + F0.tTrip)}. Everything moves by eight minutes.` } },
  { t: 'Average wind and two distances', s: 'Ground miles and air miles', set: { item: 'nam', at: 'RODAN' }, labels: ['Ground', 'Air'],
    b: `<p>White is the way over the ground: <b>${AVG.gd} NM</b>. Blue is the way through the air: <b>${AVG.nam} NM</b>. On average you have ${AVG.wc} kt of tailwind, so the air carries you the last ${AVG.gd - AVG.nam} NM.</p>
<ul><li>Air distance = ground distance × TAS ÷ GS.</li><li>With headwind the air distance is the longer one.</li><li>Fuel is used per <b>air</b> mile.</li></ul>`,
    acts: [['item:nam', 'Both distances'], ['item:avg', 'Average component'], ['item:avgisa', 'Average temperature']],
    x: 'NAM = NGM × TAS ÷ GS. Check the direction: headwind makes GS smaller, so NAM becomes larger.',
    q: { q: 'Ground distance 600 NM, TAS 450 kt, headwind 50 kt. Air distance?', a: ['675 NM', '533 NM', '540 NM', '650 NM'], c: 0, why: 'GS = 400 kt. 600 × 450 ÷ 400 = 675 NM.' } },
  { g: 'Fuel and masses' },
  { t: 'The fuel block, top to bottom', s: 'What each line is for', set: { item: 'f_tof', at: 0, play: false }, labels: ['Zurich', 'Valencia', 'Alicante'],
    b: `<p>Each line has kilograms and the time they last. In the picture they are layers of a column: <b>trip</b> blue, <b>extra</b> green, <b>contingency</b> yellow, <b>alternate</b> orange, <b>final reserve</b> red.</p>
<ul><li>Trip to final reserve added up: minimum take-off fuel, ${kgS(F0.min)}.</li><li>Plus extra: take-off fuel, ${kgS(F0.tof)}.</li><li>Plus taxi: block fuel, ${kgS(F0.block)}. This is what you order.</li></ul>`,
    acts: [['item:f_trip', 'Trip'], ['item:f_cont', 'Contingency'], ['item:f_alt', 'Alternate'], ['item:f_frf', 'Final reserve'], ['item:f_extra', 'Extra'], ['item:f_block', 'Block fuel']],
    x: 'Always add the column up once yourself. Why each amount is needed is shown in the model Fuel Planning.',
    q: { q: `Take-off fuel ${fmt(F0.tof)} kg, taxi ${F0.taxi} kg. Which amount do you order?`, a: [kgS(F0.block), kgS(F0.tof), kgS(F0.min), kgS(F0.tof - F0.taxi)], c: 0, why: 'Block fuel = take-off fuel + taxi fuel.' } },
  { t: 'Minimum take-off fuel', s: 'The limit at brake release', set: { item: 'f_min', at: 0, play: false }, labels: ['Zurich', 'Valencia', 'Alicante'],
    b: `<p>Long queue for the runway: the engines run, the fuel goes down. The line <b>MIN T/O FUEL</b> tells you how long you can wait: <b>${kgS(F0.min)}</b> must still be there when you release the brakes.</p>
<ul><li>You leave the stand with ${kgS(F0.block)}. So you may use ${fmt(F0.block - F0.min)} kg before take-off: taxi fuel and extra fuel.</li><li>At about 17 kg per minute that lasts ${Math.floor((F0.block - F0.min) / 17)} minutes.</li></ul>`,
    acts: [['item:f_min', 'Minimum'], ['item:f_taxi', 'Taxi'], ['item:f_extra', 'Extra'], ['row:efob:LSZH', 'First line of the log']],
    x: 'Contingency fuel is meant for the time after dispatch, but operators normally want the minimum take-off fuel complete at brake release. Follow the operations manual.',
    q: { q: `At the holding point you have ${fmt(F0.min - 90)} kg. What do you do?`, a: ['Not take off with this plan: refuel or replan', 'Take off, the difference is small', 'Take off and fly faster', 'Use the final reserve'], c: 0, why: `It is 90 kg below the minimum take-off fuel of ${fmt(F0.min)} kg.` } },
  { t: 'Three masses, three limits', s: 'EZFW, ETOW, ELW', set: { item: 'tow', at: 0, play: false }, labels: ['Take-off mass', 'MTOW', 'MZFW', 'Landing mass', 'MLW'],
    b: `<p>Grey is the aircraft with its load, blue the fuel, the plates are the limits.</p>
<ul><li><b>EZFW</b> ${kgS(P0.zfw)}, limit ${kgS(LIM.mzfw)}.</li><li><b>ETOW</b> = EZFW + take-off fuel = ${kgS(P0.tow)}, limit ${kgS(LIM.mtow)}.</li><li><b>ELW</b> = ETOW − trip fuel = ${kgS(P0.lw)}, limit ${kgS(LIM.mlw)}.</li></ul>`,
    acts: [['item:zfw', 'Without fuel'], ['item:tow', 'At take-off'], ['item:lw', 'At landing']],
    x: 'E stands for estimated. The load sheet brings the real masses, and you compare them with the plan.',
    q: { q: 'EZFW 47,000 kg, take-off fuel 6,000 kg, trip fuel 4,200 kg. Landing mass?', a: ['48,800 kg', '53,000 kg', '42,800 kg', '51,200 kg'], c: 0, why: '47,000 + 6,000 − 4,200 = 48,800 kg.' } },
  { t: 'The load is different', s: 'Correct it yourself', set: { item: 'c_zfw', at: 0, play: false }, labels: ['Zurich', 'Valencia'],
    b: `<p>The load sheet arrives: 1,000 kg more than on the plan. The table tells you the price: <b>${COR.up} kg</b> more trip fuel.</p>
<ul><li>For 500 kg take half of it.</li><li>Check the masses again: is the landing mass still below the limit?</li><li>For big changes the plan is calculated again. The operator sets the limit in the operations manual.</li></ul>`,
    acts: [['item:c_zfw', 'Table'], ['item:lw', 'Landing mass'], ['item:f_trip', 'Trip fuel'], ['day:late', 'Fly it: heavier']],
    x: 'Watch the sign: P (plus) means more fuel, M (minus) less.',
    q: { q: `The table says: ZFW +1,000 kg, trip P0${COR.up}. The load is 1,500 kg heavier. How much more trip fuel?`, a: [COR.up * 1.5 + ' kg', COR.up + ' kg', COR.up * 3 + ' kg', '1,500 kg'], c: 0, why: `${COR.up} × 1.5 = ${COR.up * 1.5} kg.` } },
  { t: 'Another level', s: 'What FL340 costs', set: { item: 'c_fl', at: 'SIRVA', play: false }, labels: ['FL380', 'FL360', 'FL340'],
    b: `<p>Clearance: «climb FL340, final level». The lines show the same flight at FL380, FL360 and FL340. The table says: FL340 needs <b>${COR.fl[1].kg} kg</b> more.</p>
<ul><li>You have ${kgS(F0.extra)} extra. The level is acceptable.</li><li>Lower levels have thicker air and more drag at the same Mach number. The other wind at that level is already included.</li></ul>`,
    acts: [['item:c_fl', 'Price'], ['item:lvl', 'Wind at each level'], ['day:low', 'Fly at FL340'], ['day:plan', 'Fly as planned']],
    x: 'Compare the price with your extra and contingency fuel before you accept. If it does not fit, say so at once.',
    q: { q: `FL360 costs ${COR.fl[0].kg} kg more, FL340 costs ${COR.fl[1].kg} kg more. ATC offers FL340 now or FL360 in ten minutes. What helps you to decide?`, a: ['Fuel table, wind at the levels and your extra fuel', 'Only the time of arrival', 'The take-off mass limit', 'The route line'], c: 0, why: 'The plan gives you the price of each level and the winds aloft. Your reserve decides what you can afford.' } },
  { g: 'Navigation log' },
  { t: 'One line, one leg', s: 'How to read a row', set: { item: 'wpt', row: 'RODAN', at: 'SIRVA', rate: 0.5 }, labels: ['SIRVA', 'RODAN'],
    b: `<p>Take the line <b>RODAN</b>. It describes the yellow leg from <b>SIRVA</b> to <b>RODAN</b>.</p>
<ul><li>For the way there: wind, TAS, ground speed, track, distance, leg time.</li><li>At the point: level, temperature, remaining distance, time and fuel.</li></ul>
<p>Tap any number on the paper. The leg lights up in the landscape.</p>`,
    acts: [['row:wind:RODAN', 'Wind'], ['row:tas:RODAN', 'Speeds'], ['row:mt:RODAN', 'Track'], ['row:dist:RODAN', 'Distance'], ['row:eto:RODAN', 'Time'], ['row:efob:RODAN', 'Fuel']],
    x: 'Operators print their logs in different ways, with one, two or three lines per point. First read the heading of the columns, it shows the order.',
    q: { q: 'Distance 69 NM stands in the line RODAN. Between which points is that?', a: ['SIRVA and RODAN', 'RODAN and KAMAR', 'Zurich and RODAN', 'RODAN and Valencia'], c: 0, why: 'On this plan the line describes the way to the point. The distance to go stands below it.' } },
  { t: 'Wind and component', s: 'M hurts, P helps', set: { item: 'comp', at: 'SIRVA', rate: 1 }, labels: wpL,
    b: `<p>Over the Alps the west wind comes from ahead: <b>${WC(RW('MOBLA').wc)}</b> on the way to MOBLA. Over the Rhone it turns to the north-west and pushes: <b>${WC(RW('KAMAR').wc)}</b> on the way to KAMAR.</p>
<ul><li>Thick arrow: the part along the track. Red against you, green with you.</li><li>Grey arrow: crosswind. It moves you sideways and you correct with the heading.</li><li>TAS + component = ground speed.</li></ul>`,
    acts: [['item:wind', 'Whole wind'], ['item:comp', 'Components'], ['row:comp:MOBLA', 'Headwind'], ['row:comp:KAMAR', 'Tailwind']],
    x: 'The direction on the log is where the wind comes from, in degrees true. The wind arrow in the picture shows where it goes.',
    q: { q: 'TAS 446 kt, component M038. Ground speed?', a: ['408 kt', '484 kt', '446 kt', '428 kt'], c: 0, why: 'M is headwind: 446 − 38 = 408 kt.' } },
  { t: 'From speed to minutes', s: 'TAS, ground speed, leg time', set: { item: 'tas', row: 'KAMAR', at: 'RODAN', rate: 0.5 }, labels: ['TAS', 'GS', 'Wind '],
    b: `<p>Blue: the aircraft moves through the air with <b>${RW('KAMAR').tas} kt</b>. Yellow: the wind moves the air. Pink: the result over the ground, <b>${RW('KAMAR').gs} kt</b>.</p>
<ul><li>Leg time = distance ÷ GS × 60.</li><li>${RW('KAMAR').dist} NM ÷ ${RW('KAMAR').gs} kt × 60 = ${(RW('KAMAR').dist / RW('KAMAR').gs * 60).toFixed(1)} minutes.</li><li>The plan rounds each time over a point. So single legs can differ by one minute.</li></ul>`,
    acts: [['row:tas:MOBLA', 'With headwind'], ['row:tas:KAMAR', 'With tailwind'], ['row:eet:KAMAR', 'Leg time'], ['row:comp:KAMAR', 'Component']],
    x: 'In your head: 480 kt is 8 NM per minute, 420 kt is 7 NM per minute.',
    q: { q: 'Leg 96 NM, ground speed 480 kt. Leg time?', a: ['12 min', '10 min', '20 min', '8 min'], c: 0, why: '480 kt = 8 NM per minute. 96 ÷ 8 = 12.' } },
  { t: 'Track: magnetic and true', s: 'MT and TT', set: { item: 'mt', row: 'KAMAR', at: 'RODAN', play: false }, labels: ['True north', 'Magnetic north', 'Track'],
    b: `<p>The pink arrow is the track. From true north it is <b>${p3(RW('KAMAR').tt)}°</b>, from magnetic north <b>${p3(RW('KAMAR').mt)}°</b>. Variation is ${RW('KAMAR').tt - RW('KAMAR').mt}° east here.</p>
<ul><li>The T behind the number means true.</li><li>The track is no heading. With wind from the right you point the nose to the right.</li></ul>`,
    acts: [['row:mt:KAMAR', 'KAMAR'], ['row:mt:SIRVA', 'SIRVA'], ['row:tas:KAMAR', 'Heading and track']],
    x: 'Variation east, magnetic least: true 209° with 3° east gives 206° magnetic. Wind on the log is true, so compare it with the true track.',
    q: { q: 'TT 230T, variation 2° E. Which MT stands on the plan?', a: ['228', '232', '230', '218'], c: 0, why: 'Easterly variation is subtracted: 230 − 2 = 228°.' } },
  { t: 'The minimum altitude', s: 'MORA under the level', set: { item: 'mora', at: 'MOBLA', play: false }, labels: ['SIRVA', 'MOBLA', 'KAMAR', 'GULFO'],
    b: `<p>Below the flight level stands a small number, over the Alps <b>${p3(Math.max(...MORA.map(m => m.ft)) / 100)}</b>: ${fmt(Math.max(...MORA.map(m => m.ft)))} ft. The amber box shows it, 10 NM to each side of the track.</p>
<ul><li>In cruise you are far above it.</li><li>It counts when you must descend: engine failure, loss of cabin pressure.</li><li>Over the sea it is low, over the mountains high. Know where the high part begins and ends.</li></ul>`,
    acts: [['row:mora:SIRVA', 'Over the Alps'], ['row:mora:GULFO', 'Over the sea'], ['item:mora', 'All legs'], ['view:side', 'From the side']],
    x: 'Route MORA: 1,000 ft above terrain and obstacles, 2,000 ft where the ground is higher than 5,000 ft, within 10 NM of the route. A Grid MORA covers a whole square of the chart.',
    q: { q: 'Cabin pressure is lost on a leg with MORA 111. How low may you go at first?', a: ['11,100 ft', '10,000 ft', '1,110 ft', 'FL380'], c: 0, why: 'The terrain does not allow 10,000 ft here. You continue down after the high part.' } },
  { t: 'Temperature', s: 'OAT and ISA', set: { item: 'temp', at: 'RODAN', play: false }, labels: ['MOBLA', 'RODAN', 'BARSO', 'EBRON'],
    b: `<p>Above the outside air temperature, below the difference from ISA. Over <b>RODAN</b> it is <b>${Math.abs(RW('RODAN').oat)} °C</b> below zero, ${Math.abs(RW('RODAN').dev)} °C colder than standard. Spain is warmer than standard.</p>
<ul><li>Standard at FL380 is −56.5 °C.</li><li>Warm air: less thrust, a lower maximum level.</li><li>A large difference between plan and gauge means the forecast is wrong, and probably the wind as well.</li></ul>`,
    acts: [['row:temp:RODAN', 'Cold: RODAN'], ['row:temp:EBRON', 'Warm: EBRON'], ['item:temp', 'Whole route']],
    x: 'ISA falls by about 2 °C per 1,000 ft and stays at −56.5 °C above 36,090 ft.',
    q: { q: 'OAT on the plan at FL380: M52. ISA deviation?', a: ['About +5 °C', 'About −5 °C', '0 °C', 'About +52 °C'], c: 0, why: '−52 − (−56.5) = +4.5 °C: warmer than standard.' } },
  { t: 'Where it may get bumpy', s: 'The shear number', set: { item: 'sr', at: 'SIRVA', rate: 1 }, labels: ['RODAN', 'GULFO'],
    b: `<p>The last number under the wind tells how much the wind changes with height, in knots per 1,000 ft. On the leg to <b>RODAN</b> it is <b>${RW('RODAN').sr}</b>: here you cross the edge of the jet stream.</p>
<ul><li>High number: turbulence in clear air is likely. The weather radar shows nothing.</li><li>The ETO tells you when. The cabin crew plans its service around it.</li></ul>`,
    acts: [['row:sr:RODAN', 'Rough part'], ['row:sr:BARSO', 'Smooth part'], ['row:eto:RODAN', 'When?'], ['item:lvl', 'Other levels']],
    x: 'Not every plan has this column, and the scale differs. The operations manual tells you from which number on the seat belt signs should be on.',
    q: { q: `Shear 6 on the leg SIRVA to RODAN. When do you want the cabin secured (as planned)?`, a: ['Before ' + clk(TO + RW('SIRVA').acc), 'At ' + clk(TO + RW('KAMAR').acc), 'At ' + clk(TO + RW('RODAN').acc), 'Only when it starts'], c: 0, why: `The leg begins over SIRVA at ${clk(TO + RW('SIRVA').acc)}.` } },
  { t: 'TOC, TOD and boundaries', s: 'Lines without a waypoint', set: { item: 'fir', at: 'MOBLA', rate: 1 }, labels: ['TOC', 'TOD', 'Marseille', 'Barcelona'],
    b: `<p>Some lines are no waypoints: <b>TOC</b> top of climb and <b>TOD</b> top of descent. They depend on mass and wind, so they move from day to day.</p>
<ul><li>At the TOC you make the first proper fuel check: the climb is over.</li><li><b>–LFMM</b> and <b>–LECB</b>: a new flight information region begins, first <b>Marseille</b>, then <b>Barcelona</b>.</li></ul>`,
    acts: [['row:wpt:TOC', 'Top of climb'], ['row:wpt:TOD', 'Top of descent'], ['item:fir', 'FIR boundaries'], ['item:level', 'Phases']],
    x: `Rule of thumb for the TOD: height to lose in thousands of feet × 3 = NM. 37 × 3 = 111 NM, plus some miles to slow down. This plan says ${RW('TOD').rem} NM.`,
    q: { q: 'You are 3,000 kg heavier than planned. Where will the TOC be?', a: ['Later than on the plan', 'Earlier than on the plan', 'At the same place', 'Over the first waypoint'], c: 0, why: 'A heavier aircraft climbs more slowly and covers more distance in the climb.' } },
  { t: 'Winds aloft', s: 'Is another level better?', set: { item: 'lvl', at: 'KAMAR', play: false }, labels: ['FL400', 'FL380', 'FL360', 'FL340'],
    b: `<p>For three points the plan lists wind and temperature at four levels. The yellow arrow is your level.</p>
<ul><li>With headwind look for the level with the weaker wind, with tailwind for the stronger one.</li><li>Compare the gain with the fuel table.</li><li>When the actual wind at your level differs, the forecast for the others is probably wrong too.</li></ul>`,
    acts: [['item:lvl', 'Winds aloft'], ['item:c_fl', 'Price of a level'], ['row:comp:KAMAR', 'Component there']],
    x: 'Read the point first, then the level. The values are for one place only, 200 NM further it can be the other way round.',
    q: { q: 'Track 210°. FL380: 330/100, FL340: 330/70. Which level has more tailwind?', a: ['FL380', 'FL340', 'Both the same', 'None, it is headwind'], c: 0, why: 'The angle is 120°, so the wind comes partly from behind. The stronger wind gives more tailwind: 50 kt instead of 35 kt.' } },
  { t: 'The alternate log', s: 'If Valencia closes', set: { item: 'altlog', at: 'KASTO', play: false }, labels: ['Valencia', 'Alicante'],
    b: `<p>Below the main route stands a second, short plan: from the missed approach in <b>Valencia</b> to <b>Alicante</b>. Read it <b>before</b> the approach. In the missed approach there is no time.</p>
<ul><li>Level FL140, ${Math.round(DIV.D)} NM, about ${F0.tAlt} minutes with the missed approach.</li><li>Landing in Alicante with ${kgS(P0.alt[2].fob)}, if nothing of the contingency and extra fuel was used.</li></ul>`,
    acts: [['item:altlog', 'Route'], ['item:f_alt', 'Alternate fuel'], ['item:f_frf', 'Final reserve'], ['item:alternate', 'In the heading']],
    x: 'You need the first track, the level and the fuel. Many crews put the alternate route into the second flight plan of the FMS.',
    q: { q: `Alternate fuel ${F0.alt} kg, final reserve ${F0.frf} kg. With how much must you leave Valencia at the latest?`, a: [kgS(F0.alt + F0.frf), kgS(F0.alt), kgS(F0.frf), kgS(F0.tof)], c: 0, why: `${F0.alt} + ${F0.frf} = ${fmt(F0.alt + F0.frf)} kg. You land with the final reserve untouched.` } },
  { g: 'In flight' },
  { t: 'Take-off: the clock starts', s: 'From EET to ETO', set: { item: 'eto', day: 'late', at: 'LSZH', rate: 1 }, labels: ['Zurich', 'KEPOL', 'MOBLA'],
    b: `<p>Today you take off at <b>${clk(TO + 15)}</b>, 15 minutes late. Write it down and move all times: over <b>KEPOL</b> ${clk(TO + 15 + RW('KEPOL').acc)} instead of ${clk(TO + RW('KEPOL').acc)}.</p>
<ul><li>New time over a point = actual take-off + total time (ACC).</li><li>The blue entries below the ETO are the revised times.</li></ul>`,
    acts: [['day:late', '15 minutes late'], ['day:plan', 'On time'], ['item:eet', 'Total time'], ['item:crew', 'Entries']],
    x: 'Many plans print only EET and ACC. Then you calculate the ETO yourself after take-off.',
    q: { q: 'Take-off 14:37, total time to a point 0:46. ETO?', a: ['15:23', '15:13', '14:83', '15:33'], c: 0, why: '14:37 + 46 min = 15:23.' } },
  { t: 'Over the waypoint', s: 'ATO against ETO', set: { item: 'ato', day: 'wind', at: 'RODAN', rate: 1 }, labels: ['RODAN', 'KAMAR', 'GULFO'],
    b: `<p>Today the headwind is stronger. Over <b>RODAN</b> you are ${Math.abs(check('wind', rowI('RODAN')).dT)} minutes later than planned, over <b>GULFO</b> already ${check('wind', rowI('GULFO')).dT}.</p>
<ul><li>Write the actual time (ATO) over each point.</li><li>A delay that <b>grows</b> means: the wind is different. It will go on growing.</li><li>A delay that stays the same comes from one event, for example a detour.</li><li>If the time you gave to ATC changes by more than two minutes, tell them.</li></ul>`,
    acts: [['day:wind', 'More headwind'], ['day:plan', 'As planned'], ['go:RODAN', 'RODAN'], ['go:BARSO', 'BARSO'], ['item:afob', 'And the fuel?']],
    x: 'The revision of an estimate to ATC is due when it differs by more than 2 minutes, unless ATC set another value or uses ADS-C. Older books say 3 minutes.',
    q: { q: 'Delay over four points: 1, 2, 3, 4 minutes. What is the reason?', a: ['Stronger headwind than forecast', 'Late take-off', 'Wrong clock', 'A single detour'], c: 0, why: 'It grows on every leg, so something acts all the time: the wind.' } },
  { t: 'The fuel check', s: 'EFOB and AFOB', set: { item: 'afob', day: 'wind', at: 'GULFO', rate: 1 }, labels: ['GULFO', 'BARSO', 'Valencia'],
    b: `<p>Over <b>GULFO</b> the plan expects ${kgS(RW('GULFO').fob)}. The gauge shows ${kgS(dayRun('wind').x[rowI('GULFO')].fob)}: <b>${sgn(check('wind', rowI('GULFO')).dF)} kg</b>. The ring at the column shows the actual fuel.</p>
<ul><li>Note the remaining fuel, compare with the plan, then look ahead: how much will be there at landing?</li><li>First estimate: planned landing fuel ${fmt(P0.ld)} ${check('wind', rowI('GULFO')).dF < 0 ? '−' : '+'} ${Math.abs(check('wind', rowI('GULFO')).dF)} = ${fmt(check('wind', rowI('GULFO')).land)} kg.</li><li>Needed: alternate + final reserve = ${kgS(F0.alt + F0.frf)}. It is enough.</li></ul>`,
    acts: [['day:plan', 'As planned'], ['day:wind', 'More headwind'], ['go:SIRVA', 'SIRVA'], ['go:GULFO', 'GULFO'], ['go:EBRON', 'EBRON']],
    x: 'Checks at regular intervals, at most 60 minutes apart. If the fuel at landing would be less than alternate + final reserve, ask for delay information and decide: continue, or divert.',
    q: { q: 'Plan: EFOB 3,400 kg here, 2,000 kg at landing. Gauge: 3,150 kg. First estimate for the landing?', a: ['1,750 kg', '2,250 kg', '1,150 kg', '2,000 kg'], c: 0, why: '250 kg less than planned: 2,000 − 250 = 1,750 kg. If the reason continues, it will be even less.' } },
  { t: 'Wind or leak?', s: 'Fuel used tells the truth', set: { item: 'afob', day: 'leak', at: 'KAMAR', rate: 1 }, labels: ['KAMAR', 'GULFO', 'BARSO'],
    b: `<p>The times are as planned, but the fuel drops: <b>${sgn(check('leak', rowI('KAMAR')).dF)}</b>, <b>${sgn(check('leak', rowI('GULFO')).dF)}</b>, <b>${sgn(check('leak', rowI('BARSO')).dF)}</b> kg.</p>
<ul><li>Add fuel on board and fuel used. The sum must be the take-off fuel, ${kgS(F0.tof)}.</li><li>Over <b>BARSO</b>: ${fmt(dayRun('leak').x[rowI('BARSO')].fob)} + ${fmt(dayRun('leak').x[rowI('BARSO')].used)} = ${fmt(check('leak', rowI('BARSO')).sum)} kg. The rest went overboard.</li><li>With strong headwind the sum is right, the engines simply burned more.</li></ul>`,
    acts: [['day:leak', 'Fuel is missing'], ['day:wind', 'More headwind'], ['go:KAMAR', 'KAMAR'], ['go:BARSO', 'BARSO'], ['go:LEVC', 'Valencia']],
    x: 'Only regular entries show a leak early. How to find it and what to do: see the model Fuel Leak & Imbalance.',
    q: { q: 'Take-off fuel 6,000 kg. Now: on board 3,300 kg, used 2,200 kg. What does it mean?', a: ['500 kg are missing, suspect a leak', 'All is normal', 'Strong headwind', 'The extra fuel was used'], c: 0, why: '3,300 + 2,200 = 5,500 kg. 500 kg did not go through the engines, or a gauge is wrong.' } },
  { t: 'After landing', s: 'The plan becomes a record', set: { item: 'crew', day: 'plan', at: 'LEVC', play: false }, labels: ['Zurich', 'Valencia'],
    b: `<p>Landing and on-block time are entered, the remaining fuel is noted: ${kgS(P0.ld)}. The sheet now shows how the flight really went.</p>
<ul><li>The operator compares plan and reality and improves the next plans.</li><li>It keeps the OFP for <b>three months</b>.</li><li>On a tablet the same entries are made in the app, with time and fuel at each point.</li></ul>`,
    acts: [['item:crew', 'Entries'], ['item:afob', 'Fuel column'], ['item:ato', 'Time column'], ['view:over', 'Whole flight']],
    x: 'What belongs on the OFP is listed in AMC1 CAT.OP.MPA.175(a). Items that are found in other documents may be left out.',
    q: { q: 'Why does the operator keep the completed OFP?', a: ['As a record of times, fuel and decisions', 'For the next crew to fly with it', 'For air traffic control', 'As a load sheet'], c: 0, why: 'It shows planned and actual values of the flight. The next flight gets a new plan.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
// Antworten mischen, damit die richtige nicht immer an derselben Stelle steht (fest je Lektion)
lessonItems.forEach((l, i) => { const q = l.q, k = (i * 7 + 3) % 4, r = q.a[q.c], a = q.a.filter((_, j) => j !== q.c); a.splice(k, 0, r); q.a = a; q.c = k; });
let LES = null; const DEF = { item: '', row: -1, show: [], day: 'plan', rate: 1, play: true, foc: '', capOn: false };
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'ofp', open: setupLesson, act, isActive: lesActive, after: () => changed() }); }
function startAt(m) { S.from = m; const r = RUN(), i = typeof m === 'string' ? rowI(m) : -1; S.t = clamp(i >= 0 ? r.x[i].t + 0.02 : +m || 0, 0, r.end); S.hold = 0; changed(); }
function pickItem(k, row, quiet) { const it = ITEM[k]; if (!it) return; S.item = k; S.row = it.col && row !== undefined ? row : -1; S.show = it.show.slice(); S.foc = k; S.capOn = !quiet; KARTE.aim(); KARTE.caption(); go('foc'); syncUi(); }
function setDay(d) { const u = nowRow(), n = ROWS[u].n, f = S.t - RUN().x[u].t; S.day = d; S.t = clamp(RUN().x[rowI(n)].t + f, 0, tEnd()); changed(); }
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set; quizOff(); Object.assign(S, DEF); S.item = s.item; S.row = s.row ? rowI(s.row) : -1; S.day = s.day || 'plan'; S.rate = s.rate || 1; S.play = s.play !== false; const it = ITEM[S.item]; S.show = (s.show || (it ? it.show : ['fix'])).slice(); S.foc = S.item; if (S.chart !== 'card') KARTE.mode('card');
  startAt(s.at !== undefined ? s.at : 0); KARTE.aim(); KARTE.caption(); go(s.view || (S.foc ? 'foc' : 'over')); syncUi();
}
// Knöpfe: item:Angabe, row:Spalte:Wegpunkt, view:…, day:Tag, go:Wegpunkt
function act(c) {
  const [k, v, w] = c.split(':'); if (k === 'item') { if (v === 'tot') { startAt(0); S.play = true; } if (v === 'eta') { startAt('KASTO'); S.play = true; } pickItem(v, -1, true); } else if (k === 'row') { if (rowI(w) > 0) startAt(ROWS[rowI(w) - 1].n); pickItem(v, rowI(w), true); } else if (k === 'view') go(v);
  else if (k === 'day') { setDay(v); if (S.t > tEnd() - 1) startAt(S.from); S.play = true; if (!ITEM[S.item] || !ITEM[S.item].col) pickItem('afob', -1, true); } else if (k === 'go') { startAt(v); S.play = false; }
  syncUi();
}
function lesActive(c) { const [k, v, w] = c.split(':'); return k === 'item' ? S.item === v && S.row < 0 && S.view === 'foc' : k === 'row' ? S.item === v && S.row === rowI(w) : k === 'view' ? S.view === v : k === 'day' ? S.day === v : k === 'go' ? nowRow() === rowI(v) && !S.play : false; }
