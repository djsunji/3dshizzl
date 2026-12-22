// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug, Startpunkt, Karte, Zeichnung und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 061 (Sichtnavigation: Karte, Kontrollpunkte, Kursfehler, Ausweichen, Ort unsicher).
// Winddreieck und Kartenprojektionen haben eigene Modelle; hier geht es um das Anwenden im Flug. Zahlen: <span data-v="…">, gefüllt in lesAfter.
const v_ = k => `<b><span data-v="${k}"></span></b>`;
const LESSONS = [
  { g: 'Plan on the chart' },
  { t: 'Chart and ground', s: 'The same country twice',
    set: { view: 'over', seg: [0, 60], chart: 0.5, wipe: true, play: false, cps: false }, labels: ['Lausanne', 'Langenthal', 'Bern'],
    b: `<p>Left the real <b>ICAO chart 1:500,000</b> of Switzerland, right the ground as you see it from the air. Drag the white line to compare. The flight goes from <b>Lausanne</b>-La Blécherette to <b>Langenthal</b>: ${v_('leg')}.</p>
<ul><li>1:500,000 means <b>1 cm on the chart is 5 km</b> on the ground, or 2.7 NM.</li><li>The chart shows what helps you: lakes, motorways, railways, towns, obstacles, airspace. Fields and forests look different every season.</li><li>Yellow roads with a dark edge are motorways. Yellow areas are towns.</li></ul>`,
    acts: [['wipe:1', 'Half and half'], ['chart:1', 'Chart'], ['chart:0', 'Ground'], ['view:top', 'Map view'], ['view:over', 'Overview']],
    x: 'Distance = chart length × scale. 1:500,000: cm × 5 = km. 1:250,000: cm × 2.5 = km. Then km ÷ 1.852 = NM.',
    q: { q: 'Two towns are 8 cm apart on a 1:500,000 chart. How far is that?', a: ['40 km, about 22 NM', '80 km, about 43 NM', '40 NM', '16 km, about 9 NM'], c: 0, why: '8 × 5 = 40 km, and 40 ÷ 1.852 = 21.6 NM.' } },
  { t: 'Read the symbols', s: 'Aerodrome, mast and town',
    set: { view: 'spot', spot: 'langenthal2', chart: 1, play: false, line: true, cps: false },
    b: `<p>The purple symbol is the aerodrome <b>Langenthal</b>. Next to it: LSPL, <i>1575</i> and 05. That means elevation <b>1,575 ft</b> and a runway about <b>500 m</b> long. The line in the symbol shows the runway direction.</p>
<ul><li><b>Red number at a mast</b>: height of the top above sea level.</li><li><b>Black italic number</b>: height of the ground, also in feet above sea level.</li><li>Choose a place, then switch between chart and ground.</li></ul>`,
    acts: [['spot:langenthal2', 'Langenthal'], ['spot:gibloux', 'Gibloux mast'], ['spot:bantiger', 'Bantiger tower'], ['spot:start', 'La Blécherette'], ['chart:1', 'Chart'], ['chart:0', 'Ground']],
    x: 'Heights on the chart are above mean sea level. Compare them with your altitude on QNH, not with your height above ground.',
    q: { q: 'A mast on the ICAO chart carries the red number 4348. What is it?', a: ['The top is 4,348 ft above sea level', 'The mast is 4,348 ft high', 'The mast is 4,348 m high', 'You must fly at 4,348 ft here'], c: 0, why: 'It is the elevation of the top. The mast itself, on Gibloux, is only about 390 ft high.' } },
  { t: 'Draw the line', s: 'Track and distance',
    set: { view: 'top', seg: [0, 60], chart: 1, play: false, cps: false }, labels: ['Lausanne', 'Langenthal'],
    b: `<p>One straight line, with a short mark every 10 NM. True track <b>051°</b>, distance ${v_('leg')}. The variation here is about 3° east, so the magnetic track is <b>048°</b>.</p>
<ul><li>Measure the angle at the meridian nearest to the <b>middle</b> of the leg.</li><li>Check with common sense: from Lausanne to Langenthal is north-east, so the answer must be near 045°, never 231°.</li><li>The 10 NM marks let you read distances in flight without a ruler.</li></ul>`,
    acts: [['chart:1', 'Chart'], ['chart:0', 'Ground'], ['view:top', 'Map view'], ['view:over', 'Overview']],
    x: 'Variation east, magnetic least. 051° true, 3° E: 048° magnetic. The most common mistake with the plotter is 180° wrong.',
    q: { q: 'Why measure the track at the middle meridian of the leg?', a: ['Meridians converge, so the middle gives the mean track', 'The variation is zero there', 'The scale is only correct there', 'The wind is measured there'], c: 0, why: 'On the Lambert chart the straight line cuts each meridian at a slightly different angle. The middle one gives the average.' } },
  { t: 'Good checkpoints', s: 'Large, clear and unique',
    set: { view: 'spot', spot: 'schiff', chart: 0, play: false },
    b: `<p>The <b>Lac de Schiffenen</b> is an excellent checkpoint: a long, bent lake with a dam, right under the line. You see it from far away, and there is only one with this shape.</p>
<ul><li>Good: lakes, large rivers with a bend, motorway junctions, towns with a special shape.</li><li>Weak: small villages, farms, power lines. There are too many, or you see them too late.</li><li>Choose one about every <b>5 to 10 minutes</b>, and check it with a second feature nearby.</li></ul>`,
    acts: [['spot:moudon', 'Moudon'], ['spot:schiff', 'Lac de Schiffenen'], ['spot:laupen', 'Laupen'], ['spot:a6', 'A6 motorway'], ['spot:emme', 'A1 and Emme'], ['chart:1', 'Chart'], ['chart:0', 'Ground']],
    x: 'Never fix your position on one feature alone. Two or three that fit together: lake, dam and motorway on the right side.',
    q: { q: 'Which is the best checkpoint?', a: ['A motorway crossing a river next to a town', 'A village with a church', 'A power line', 'A forest edge'], c: 0, why: 'Three features in one place. The combination hardly exists twice.' } },
  { t: 'How high?', s: 'The highest obstacle within 5 NM',
    set: { view: 'over', seg: [4, 50], chart: 0, high: true, play: false, cps: false }, labels: ['Gibloux', 'Bantiger'],
    b: `<p>The blue strip reaches <b>5 NM</b> to both sides of the line. The highest obstacle inside is the mast on <b>Gibloux</b>: 4,348 ft. Plus 1,000 ft gives <b>5,348 ft</b>. The plan is <b>5,500 ft</b>.</p>
<ul><li>5,500 ft also fits the <b>semicircular rule</b>: magnetic track 000° to 179°, odd thousands plus 500 ft.</li><li>In Europe this rule applies in level cruise more than 3,000 ft above ground.</li><li>The legal minimum is much lower: 500 ft, over towns 1,000 ft above the highest obstacle within 600 m.</li></ul>`,
    acts: [['spot:gibloux', 'Gibloux mast'], ['spot:bantiger', 'Bantiger tower'], ['view:over', 'Overview'], ['chart:1', 'Chart'], ['chart:0', 'Ground']],
    x: 'Track 180° to 359° magnetic: even thousands plus 500 ft. Use the magnetic track, not the heading.',
    q: { q: 'Magnetic track 048°, cruise well above 3,000 ft over ground. Which VFR altitude fits?', a: ['5,500 ft', '4,500 ft', '5,000 ft', '6,500 ft'], c: 0, why: 'East half: odd thousands plus 500 ft, so 3,500, 5,500 or 7,500 ft.' } },
  { t: 'Airspace on the way', s: 'Through, under or around Bern',
    set: { view: 'over', seg: [31, 56], tma: true, chart: 0, play: false, from: ['s', 36], rate: 5 }, labels: ['TMA Bern', 'Bern', 'Laupen'],
    b: `<p>Before Münchenbuchsee the line enters the <b>TMA Bern</b>, class D, from <b>3,500 ft</b> up to FL100. The blue block shows it. At 5,500 ft you need a clearance from Bern, before you enter.</p>
<ul><li><b>Through</b>: call early, with position, altitude and intention. Without a clearance you stay outside.</li><li><b>Under</b>: below 3,500 ft. The hills here reach about 2,700 ft, so the room is small.</li><li><b>Around</b>: plan the second route on the ground, not in the air.</li></ul>`,
    acts: [['ft:5500', 'Through, at 5,500 ft'], ['ft:3300', 'Under, at 3,300 ft'], ['chart:1', 'Chart'], ['chart:0', 'Ground'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Class D: VFR needs two-way radio contact and a clearance. HX on the chart means that the hours vary. Ask, even if you think it is closed.',
    q: { q: 'Your line crosses a class D area. What do you need before you enter?', a: ['Radio contact and a clearance', 'Only a flight plan', 'Only a transponder', 'Nothing below FL100'], c: 0, why: 'In class D air traffic control must clear the VFR flight first.' } },
  { t: 'The navigation log', s: 'Heading and time for each part',
    set: { view: 'top', seg: [0, 60], chart: 1, play: false }, labels: ['Moudon', 'Laupen', 'Langenthal'],
    b: `<p>Forecast wind at 5,000 ft: <b>300° / 20 kt</b>. With 110 kt TAS the heading is <b>041° true</b>, <b>038° magnetic</b>, and the ground speed 115 kt.</p>
<div data-log></div>
<ul><li>Write the time for each checkpoint before the flight. In the air you only compare.</li><li>Add fuel, frequencies and the second route. How to work out the wind: see the Wind Triangle model.</li></ul>`,
    acts: [['view:top', 'Map view'], ['view:over', 'Overview'], ['chart:1', 'Chart'], ['chart:0', 'Ground']],
    x: 'Wind from the left: steer to the left. The heading is 10° smaller than the track here, and the ground speed is a little higher than TAS because the wind comes from slightly behind.',
    q: { q: 'Ground speed 115 kt, next checkpoint 11.5 NM away. How long?', a: ['6 minutes', '10 minutes', '4 minutes', '8 minutes'], c: 0, why: '11.5 ÷ 115 × 60 = 6 minutes.' } },
  { g: 'Fly the leg' },
  { t: 'Overhead and go', s: 'Time, heading, first look',
    set: { view: 'chase', from: ['s', 0], rate: 3 }, labels: ['Lausanne'],
    b: `<p>You cross La Blécherette at 5,500 ft and start the clock. Heading 038° magnetic. The first minutes decide a lot, because a wrong heading shows best at the beginning.</p>
<ul><li><b>Time</b>: write it down. Without it every later check is a guess.</li><li><b>Heading</b>: set the heading indicator to the magnetic compass, wings level.</li><li><b>Look</b>: does the line on the chart run over the same places as the nose? Sauvabelin forest, the motorway, then the hills of the Jorat.</li></ul>`,
    acts: [['again', 'Start again'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:left', 'Look left'], ['view:right', 'Look right']],
    x: 'Order at every turning point: turn, time, heading, altitude, radio.',
    q: { q: 'When do you set the heading indicator to the compass?', a: ['In level flight at constant speed', 'In a turn', 'While accelerating', 'During the climb turn'], c: 0, why: 'In turns and with acceleration the compass itself reads wrong.' } },
  { t: 'From chart to ground', s: 'First read, then look',
    set: { view: 'pilot', from: ['s', 26.6], rate: 1 }, labels: ['Lac de Schiffenen'],
    b: `<p>Hold the chart so that the <b>line points forward</b>, as on the kneeboard on the left. The blue triangle is where you should be by your watch. The chart says: lake with a dam ahead. Now look out.</p>
<ul><li>Order: <b>watch, chart, ground</b>. The time tells you which part of the chart to read, and the chart tells you what to look for.</li><li>The other way round is dangerous. If you see a village first, you will find one on the chart that seems to fit.</li><li>Drag in the picture to look around.</li></ul>`,
    acts: [['again', 'Again'], ['view:pilot', 'Pilot'], ['view:left', 'Look left'], ['view:right', 'Look right'], ['view:chase', 'Behind']],
    x: 'Only when you are lost do you read from ground to chart: look for large features first, then search for them on the chart.',
    q: { q: 'In normal navigation, what is the right order?', a: ['Watch, chart, ground', 'Ground, chart, watch', 'Ground, watch, chart', 'Chart only'], c: 0, why: 'Time gives the area on the chart, the chart gives the feature, then you look for it outside.' } },
  { t: 'How far away is it?', s: 'Your height is the ruler',
    set: { view: 'right', from: ['s', 25.3], rate: 1 }, labels: ['Fribourg'],
    b: `<p>Look to the right: <b>Fribourg</b>. You are ${v_('agl')} above the ground. A place that you see <b>45° below</b> the horizon is exactly as far away as you are high: ${v_('h45')}.</p>
<ul><li>About 27° down: two heights away, ${v_('h27')}.</li><li>About 10° down, a fist at arm's length: six heights away, ${v_('h10')}.</li><li>This gives your distance from the line without any instrument.</li></ul>`,
    acts: [['view:right', 'Look right'], ['view:left', 'Look left'], ['view:pilot', 'Ahead'], ['again', 'Again']],
    x: 'Distance = height ÷ tan(angle below the horizon). 6,000 ft is about 1 NM.',
    q: { q: 'You fly 3,000 ft above ground. A lake shore lies 45° below the horizon. How far is it?', a: ['About 0.5 NM', 'About 1 NM', 'About 3 NM', 'About 5 NM'], c: 0, why: 'At 45° the distance equals the height: 3,000 ft is 0.5 NM.' } },
  { t: 'Along and across', s: 'Two kinds of lines',
    set: { view: 'over', seg: [38, 60], from: ['s', 39], lines: 'a6 a1', rate: 10 }, labels: ['A6 motorway', 'A1 and river Emme', 'Laupen'],
    b: `<p>Two motorways are marked. The <b>A6</b> runs across your line: when you cross it, you know <b>how far along</b> you are. A road or valley that runs beside the line shows <b>how far left or right</b> you are.</p>
<ul><li>Line <b>across</b> the track: check the time and the ground speed.</li><li>Line <b>along</b> the track: check the track.</li><li>Where two lines cross, as at the <b>A1</b> and the Emme, you have an exact position.</li></ul>`,
    acts: [['from:s,43.5', 'At the A6'], ['from:s,49', 'At the A1'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'A position line tells you that you are somewhere on it. You need two that cross, at an angle as near to 90° as possible.',
    q: { q: 'A railway crosses your track at 90°. What does crossing it tell you?', a: ['The distance flown, so the ground speed', 'The track error', 'The drift', 'The heading'], c: 0, why: 'It fixes the position along the track. Together with the time this gives the ground speed.' } },
  { t: 'New arrival time', s: 'One check, one new estimate',
    set: { view: 'chase', wind: 'slow', from: ['s', 24.5], rate: 5 }, labels: ['Belfaux', 'Lac de Schiffenen'],
    b: `<p>Today the wind is different. Belfaux was planned after <b>13:36</b>, you are there after <b><span data-v="tbel"></span></b>. Your real ground speed is <b><span data-v="gsbel"></span></b> instead of 115 kt.</p>
<ul><li>The quick way: compare the times. If the first part took 20 % longer, the rest will too.</li><li>New arrival time at Langenthal: ${v_('eta')} instead of 31:08.</li><li>Do it at every checkpoint. Then check the fuel with the new time.</li></ul>`,
    acts: [['wind:slow', 'Wind today'], ['wind:fc', 'As forecast'], ['from:s,24.5', 'Before Belfaux'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot']],
    x: 'New time for the rest = planned time × (time flown ÷ time planned).',
    q: { q: 'Planned 10 min to the checkpoint, real 12 min. The rest was planned with 20 min. New time for it?', a: ['24 min', '22 min', '20 min', '26 min'], c: 0, why: '12 ÷ 10 = 1.2, and 20 × 1.2 = 24 minutes.' } },
  { g: 'Off the line' },
  { t: 'Fan lines', s: 'Read the error without a calculator',
    set: { view: 'top', seg: [0, 31], wind: 'real', fan: true, from: ['s', 12], chart: 1, rate: 10, cps: false }, labels: ['Cessna 172'],
    b: `<p>The wind is stronger than forecast, and you drift to the <b>right</b>. The orange lines leave the start at <b>5° and 10°</b>. The Cessna is now ${v_('q')} from the line: just outside the 5° line.</p>
<ul><li>1:60 without calculating: after 60 NM, 1 NM off is 1°. After 20 NM it is 3°.</li><li>Track error now: ${v_('te')}.</li><li>The blue lines end at the destination. They show the <b>closing angle</b>.</li></ul>`,
    acts: [['from:s,8', 'After 8 NM'], ['from:s,19', 'After 19 NM'], ['chart:1', 'Chart'], ['chart:0', 'Ground'], ['view:top', 'Map view'], ['view:over', 'Overview']],
    x: 'Track error = distance off × 60 ÷ distance flown. Closing angle = distance off × 60 ÷ distance to go.',
    q: { q: 'After 30 NM you are 2 NM left. Track error?', a: ['4° left', '2° left', '6° left', '15° left'], c: 0, why: '2 × 60 ÷ 30 = 4°.' } },
  { t: 'Straight to the destination', s: 'Track error plus closing angle',
    set: { view: 'top', seg: [10, 60], wind: 'real', fix: 'direct', from: ['s', 15], rate: 10, fan: true, cps: false }, labels: ['Cessna 172', 'Langenthal'],
    b: `<p>After 20 NM you are <b>2 NM right</b>. Track error: 2 × 60 ÷ 20 = <b>6°</b>. 40 NM remain. Closing angle: 2 × 60 ÷ 40 = <b>3°</b>. Turn <b>9° left</b>.</p>
<ul><li>The first 6° stop the drift: you would fly parallel to the line. The other 3° bring you to the destination.</li><li>You do not return to the line, so your checkpoints are now a little to the left.</li><li>Result: ${v_('miss')} at Langenthal.</li></ul>`,
    acts: [['fix:none', 'No turn'], ['turn:6', 'Only 6°'], ['fix:direct', '9° left'], ['from:s,18', 'Before the turn'], ['view:top', 'Map view'], ['view:chase', 'Behind']],
    x: 'Turn = track error + closing angle, always towards the line. If you only correct the track error, you fly parallel and miss by the same distance.',
    q: { q: '1.5 NM left after 30 NM, 30 NM to go. Which turn takes you to the destination?', a: ['6° right', '3° right', '6° left', '9° right'], c: 0, why: 'Track error 3° plus closing angle 3° = 6°, to the right.' } },
  { t: 'Back to the line', s: 'Double the error, same time',
    set: { view: 'top', seg: [10, 60], wind: 'real', fix: 'double', from: ['s', 17], rate: 10, cps: true }, labels: ['Cessna 172', 'Lac de Schiffenen'],
    b: `<p>You want to be back on the line, because your checkpoints are there. Turn by <b>twice the track error</b>: 12° left. After the same time as before you are on the line. Then turn <b>6° right</b> to stay on it.</p>
<ul><li>10 minutes to drift away, about 10 minutes to come back.</li><li>Now you also know the real wind correction: 6° more to the left than planned.</li><li>Phase now: ${v_('phase')}, ${v_('q')}.</li></ul>`,
    acts: [['from:s,17', 'First turn'], ['from:ev,back,-40', 'Second turn'], ['view:top', 'Map view'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'After the return, take out only half of the correction. If you go back to the old heading, the same wind pushes you off again.',
    q: { q: 'Track error 5° right. You turn 10° left and reach the line. What now?', a: ['Turn 5° right', 'Turn 10° right', 'Keep the heading', 'Turn 5° left'], c: 0, why: 'Half of the correction stays in, it holds you on the line.' } },
  { t: 'At halfway', s: 'One turn does it',
    set: { view: 'top', seg: [18, 60], wind: 'real', fix: 'half', from: ['s', 26], rate: 10, cps: false }, labels: ['Cessna 172', 'Langenthal'],
    b: `<p>Exactly at halfway the closing angle is as large as the track error. So a turn of <b>twice the error</b> leads straight to the destination: 3 NM right after 30 NM is 6°, turn 12° left.</p>
<ul><li>No calculation, only a fan line and a times two.</li><li>But you wait 15 minutes with a known error. In controlled airspace that is too long.</li><li>Result: ${v_('miss')} at Langenthal.</li></ul>`,
    acts: [['from:s,26', 'Before halfway'], ['cmp:1', 'Compare all four'], ['cmp:0', 'This one only'], ['view:top', 'Map view'], ['view:over', 'Overview']],
    x: 'The same turn, 2 × track error, works in two ways: early in the leg it leads back to the line, at halfway it leads to the destination.',
    q: { q: 'Halfway, 2° track error to the left. Which turn takes you to the destination?', a: ['4° right', '2° right', '4° left', '1° right'], c: 0, why: 'At halfway closing angle = track error, together 4°, towards the line.' } },
  { g: 'When it gets harder' },
  { t: 'Haze', s: 'How far ahead can you see?',
    set: { view: 'pilot', from: ['s', 12], vis: 8, rate: 1, cloud: 'none' }, labels: ['Romont'],
    b: `<p>Visibility now: ${v_('vis')}. At ${v_('gs')} you see a landmark only ${v_('ahead')} before you pass it. On a clear day it was more than 15 minutes.</p>
<ul><li>Choose checkpoints closer together, and closer to the line.</li><li>Prefer long lines such as motorways and rivers. You cannot miss them.</li><li>In controlled airspace and at this height you need at least <b>5 km</b>. Decide to turn back well before that.</li></ul>`,
    acts: [['vis:0', 'Clear day'], ['vis:8', '8 km'], ['vis:5', '5 km'], ['view:pilot', 'Pilot'], ['view:right', 'Look right'], ['view:left', 'Look left']],
    x: 'VMC below 10,000 ft and above 3,000 ft: visibility 5 km, 1,500 m horizontally and 1,000 ft vertically from cloud. Above FL100: 8 km.',
    q: { q: 'Visibility 5 km, ground speed 110 kt. How long before you reach it does a landmark appear?', a: ['About 1.5 minutes', 'About 5 minutes', 'About 10 minutes', 'About 20 seconds'], c: 0, why: '5 km is 2.7 NM. 2.7 ÷ 110 × 60 = 1.5 minutes.' } },
  { t: 'The heading indicator drifts', s: 'Right number, wrong direction',
    set: { view: 'top', mode: 'gyro', seg: [0, 40], from: ['min', 5], rate: 20 }, labels: ['Cessna 172'],
    b: `<p>The wind is as forecast, and the heading indicator shows ${v_('dg')}, exactly as planned. But the compass shows ${v_('cp')}. The gyro has run away by ${v_('gerr')}, and you are ${v_('q')}.</p>
<ul><li>Compare both every <b>10 to 15 minutes</b>, wings level and at constant speed.</li><li>If you are off the line, first check this. Otherwise you correct for a wind that does not exist.</li><li>Here the drift is faster than normal, so you can see it.</li></ul>`,
    acts: [['check:0', 'Nobody checks'], ['check:1', 'Check after 14 min'], ['from:min,12.5', 'After 12 min'], ['view:pilot', 'Pilot'], ['view:top', 'Map view']],
    x: 'Causes: earth rate (15° × sin latitude per hour), change of position over the earth, and friction. In Switzerland earth rate alone gives about 11° per hour.',
    q: { q: 'You hold the planned heading and still drift right more and more. What do you check first?', a: ['Heading indicator against compass', 'The fuel', 'The altimeter setting', 'The transponder code'], c: 0, why: 'It takes five seconds and is a frequent cause.' } },
  { t: 'Aiming off', s: 'Miss it on purpose',
    set: { view: 'top', mode: 'aim', seg: [38, 65], from: ['s', 38], lines: 'tal', rate: 10, cps: false }, labels: ['Langenthal', 'Madiswil'],
    b: `<p>Langenthal has a short runway between fields, hard to see. But a valley with a railway runs across your track, just behind it. So you aim <b>2 NM to the right</b>, at Madiswil. At the railway you know: the aerodrome is on the <b>left</b>. Turn left and follow the line.</p>
<ul><li>If you aim directly at it and see nothing, you do not know which way to turn.</li><li>The offset must be larger than your possible error.</li><li>Cost here: about ${v_('aimcost')} more.</li></ul>`,
    acts: [['from:s,38', 'Aim right'], ['from:ev,line,-60', 'At the railway'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind'], ['view:top', 'Map view']],
    x: 'Aiming off works only with a clear line that leads to the destination: river, railway, motorway or coast.',
    q: { q: 'A river flows across your track through the destination. You aim off to the left. At the river you turn:', a: ['Right', 'Left', 'Back', 'It does not matter'], c: 0, why: 'You are certainly left of the destination, so it lies to the right.' } },
  { t: 'Diversion', s: 'Low cloud over Bern',
    set: { view: 'over', mode: 'divert', seg: [18, 48], from: ['s', 26], cloud: 'low', rate: 5 }, labels: ['Ecuvillens', 'Cessna 172'],
    b: `<p>Low cloud covers the ground ahead. You decide <b>early</b>, over a place you know: the Lac de Schiffenen. New destination: <b>Ecuvillens</b>. Track ${v_('dtrk')} magnetic, distance ${v_('ddist')}, time ${v_('dtime')}.</p>
<ul><li>First turn roughly towards it, then calculate. Your own line helps: it runs 048° or back 228°. Ecuvillens lies a little to the left of the way back.</li><li>Estimate the distance with the 10 NM marks, and the wind with half of the maximum drift.</li><li>Then: time, heading, fuel, radio.</li></ul>`,
    acts: [['from:s,26', 'Before the lake'], ['from:ev,decide,20', 'After the turn'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind'], ['view:over', 'Overview'], ['view:top', 'Map view']],
    x: 'A diversion begins at a certain position. If you start it from a guess, every following number is a guess too.',
    q: { q: 'Diversion 8 NM away, ground speed about 100 kt. How long?', a: ['About 5 minutes', 'About 8 minutes', 'About 12 minutes', 'About 3 minutes'], c: 0, why: '8 ÷ 100 × 60 = 4.8 minutes.' } },
  { t: 'Unsure of position', s: 'The circle of possible places',
    set: { view: 'top', mode: 'lost', seg: [4, 26], from: ['min', 6], ring: true, vis: 9, rate: 5, cloud: 'none', lines: '' }, labels: ['Cessna 172', 'Romont'],
    b: `<p>The chart and the ground do not match any more. <b>Do not circle.</b> Hold a steady heading, note the time, compare heading indicator and compass. Then draw a circle around the planned position: radius <b>10 %</b> of the distance since the last certain fix. Now: ${v_('ringr')}.</p>
<ul><li>The circle covers normal errors only. Here the heading indicator was 14° wrong, so the Cessna is <b>outside</b>.</li><li>Look for something large. Read from the ground to the chart now.</li><li>Climb if you can: you see further, and the radio reaches further.</li></ul>`,
    acts: [['from:min,6', 'Before'], ['from:min,9', 'Now unsure'], ['view:pilot', 'Pilot'], ['view:top', 'Map view'], ['chart:1', 'Chart'], ['chart:0', 'Ground']],
    x: 'Never fly on and hope. The first minutes after the last certain fix are the easiest to repair.',
    q: { q: 'Your last certain fix was 30 NM ago. Radius of the circle of uncertainty (10 %)?', a: ['3 NM', '30 NM', '1 NM', '6 NM'], c: 0, why: '10 % of 30 NM = 3 NM.' } },
  { t: 'Fly to a long line', s: 'The motorway finds you',
    set: { view: 'top', mode: 'lost', seg: [8, 38], from: ['ev', 'line', -10], lines: 'a12', rate: 10, vis: 15, cloud: 'none' }, labels: ['Fribourg', 'Lac de la Gruyère'],
    b: `<p>Which line must you meet, wherever you are in the circle? The <b>A12 motorway</b> lies to the east and runs from south to north for 20 NM. Fly east until you cross it. Next to it is the long <b>Lac de la Gruyère</b>: now you know the place.</p>
<ul><li>Follow the line to a feature that exists only once. Here: north to <b>Fribourg</b>, then back on your track.</li><li>If nothing helps, call the information service or 121.5. They can find you with radar or direction finding.</li><li>Watch the fuel and the airspace. Payerne and Bern are near.</li></ul>`,
    acts: [['from:ev,line,-10', 'Fly east'], ['from:ev,found,-20', 'At the A12'], ['from:ev,resume,-30', 'On track again'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind'], ['view:top', 'Map view']],
    x: 'Plan these lines on the ground. For every leg you should know one long line on the left, one on the right and one behind the destination.',
    q: { q: 'Lost north of the Alps in good weather with fuel for two hours. Best plan?', a: ['Fly at right angles to a long line you know', 'Circle until you recognise a village', 'Descend and read signs', 'Follow the first road you see'], c: 0, why: 'A long line cannot be missed, and following it leads to a unique feature.' } },
  { t: 'The whole flight', s: 'Everything together',
    set: { view: 'pilot', wind: 'real', fix: 'direct', from: ['s', 0], rate: 10, fan: true }, labels: ['Langenthal', 'Lac de Schiffenen', 'Laupen'],
    b: `<p>From La Blécherette to Langenthal with the real wind. Now: ${v_('t')} after the start, next point ${v_('next')}. Compare watch, chart and ground all the way.</p>
<ul><li>At every checkpoint: <b>time, position, heading, fuel, radio</b>.</li><li>After 20 NM comes one correction of 9° left.</li><li>Then try it yourself in the tab <b>Navigate</b>: unknown wind, no position on the chart.</li></ul>`,
    acts: [['from:s,0', 'Start'], ['from:s,18', 'Correction'], ['from:s,36', 'To Bern'], ['from:s,54', 'Arrival'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Fly, navigate, communicate. The aircraft comes first, then the position, then the radio.',
    q: { q: 'Which check belongs to every checkpoint?', a: ['Time, position, heading, fuel', 'Only the position', 'Only the altitude', 'Only the radio'], c: 0, why: 'The time shows the ground speed, the position shows the track error, and both change the fuel.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'sichtnavigation', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const PHN = { leg: 'on the way', corr: 'coming back', line: 'on the line again', aim: 'aiming off', follow: 'along the line', home: 'to the destination', divert: 'diverting', unsure: 'unsure of position', tolines: 'to the motorway' };
const agl = () => Math.max(0, S.ac.ft - gFt(S.ac.x, S.ac.z)), nxt = () => CPS.find(c => c.s > S.ac.s + 0.1) || { n: 'Langenthal', s: LEG };
const tAtS = s => { const i = FL.s.findIndex(v => v >= s); return i < 0 ? flEnd() : FL.t[i]; }, missTxt = () => FL.miss < 0.5 ? 'less than half a mile off' : nm(FL.miss) + ' off';
function lesVal(k) {
  const a = S.ac, h = agl() * FTK / NM;
  switch (k) {
    case 'leg': return Math.round(LEG) + ' NM'; case 'q': return side(a.q); case 'te': return a.s < 1 ? '0°' : Math.round(Math.abs(oneIn60(a.q, a.s))) + '°'; case 'gs': return kt(a.gs); case 't': return mmss(S.t) + ' min';
    case 'agl': return f100(agl()) + ' ft'; case 'h45': return nm(h); case 'h27': return nm(h * 2); case 'h10': return nm(h * 6);
    case 'tbel': return mmss(tAtS(PL.belfaux.s)); case 'gsbel': return kt(PL.belfaux.s / tAtS(PL.belfaux.s) * 3600); case 'eta': return mmss(tAtS(PL.belfaux.s) / PL.belfaux.s * LEG) + ' min';
    case 'miss': return missTxt(); case 'phase': return PHN[a.ph] || ''; case 'next': return nxt().n; case 'vis': return S.vis ? S.vis + ' km' : 'more than 40 km'; case 'ahead': { const m = (S.vis || 60) / NM / a.gs * 60; return m > 8 ? Math.round(m) + ' minutes' : (Math.round(m * 2) / 2) + ' minutes'; }
    case 'dg': return dgTxt(a); case 'cp': return cpTxt(a); case 'gerr': return Math.round(a.err) + '°';
    case 'aimcost': return Math.max(1, Math.round((flEnd() / 60 - legMin(LEG, PLAN.gs)))) + ' minutes';
    case 'dtrk': return r3(mag(brg(PL.schiff, PL.ecu))) + '°'; case 'ddist': return nm(dist(PL.schiff, PL.ecu) / NM); case 'dtime': { const t = brg(PL.schiff, PL.ecu); return (Math.round(legMin(dist(PL.schiff, PL.ecu) / NM, solve(t, TAS, ...FC).gs) * 2) / 2) + ' minutes'; }
    case 'ringr': return nm(lostRing().nm);
  }
  return '';
}
const logHtml = () => { const L = log(); return `<table class="res lg"><tr><th>To</th><th>NM</th><th>Min</th><th>Time</th></tr>${L.L.map((l, i) => `<tr><td>${l.n}</td><td>${f1(l.d)}</td><td>${f1(l.t - (i ? L.L[i - 1].t : 0))}</td><td>${mmss(l.t * 60)}</td></tr>`).join('')}</table>`; };
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); $$('#lessons [data-log]').forEach(e => { if (!e.innerHTML) e.innerHTML = logHtml(); }); }
const DEF = { mode: 'leg', wind: 'fc', fix: 'none', check: false, ft: 5500, cmp: false, chart: 0, wipe: false, line: true, fan: false, ring: false, tma: false, high: false, lines: '', cps: true, spot: '', seg: null, vis: 0, cloud: 'cu', knee: true, pos: true, trail: true, rate: 10, play: true, look: 0, tilt: 0 };
function setupLesson(k) {
  if (k < 0) return;
  const s = lessonItems[k].set || {}; quizOff(); manOff(); Object.assign(S, DEF); for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  startAt(s.from || ['s', 0]); go(s.view || 'over'); syncUi();
}
function startAt(f) { flight(); S.t = clamp(timeOf(f), 0, flEnd() - 1); S.hold = 0; S.from = f; S.said = {}; callT = 0; acUpdate(); }
// Wert geändert: Flug neu rechnen und an derselben Stelle beginnen wie zuletzt
function re(o) { Object.assign(S, o); flight(); const f = S.from[0] === 'ev' && !evOf(FL, S.from[1]) ? ['s', 0] : S.from; startAt(f); S.play = true; go(S.view); }
// Knöpfe: «view:…», «spot:Ort», «chart:0..1», «wipe:1», «from:s,NM» / «from:min,M» / «from:ev,Name,Sekunden», «wind:…», «fix:…», «turn:6», «check:0|1», «vis:km», «cmp:0|1», «ft:…», «again»
function act(c) {
  if (c === 'again') { startAt(S.from); S.play = true; syncUi(); return; }
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'spot') { S.spot = v; go('spot'); } else if (k === 'chart') { S.wipe = false; chartTo(n); if (S.view === 'spot') go('spot'); } else if (k === 'wipe') { S.wipe = true; S.chart = 0.5; }
  else if (k === 'from') { const p = v.split(','); startAt(p[0] === 'ev' ? [p[0], p[1], +p[2]] : [p[0], +p[1]]); S.play = true; go(S.view); }
  else if (k === 'turn') { S.fix = 'six'; re({}); } else if (k === 'check') re({ check: !!n }); else if (k === 'vis') S.vis = n; else if (k === 'cmp') { S.cmp = !!n; if (n) { S.seg = [0, 60]; } go('top'); }
  else re({ [k]: k === 'ft' ? n : v });
  syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'from') return S.from.join() === v; if (k === 'chart') return !S.wipe && S.chart === n; if (k === 'wipe') return S.wipe; if (k === 'turn') return S.fix === 'six'; if (k === 'check') return S.check === !!n; if (k === 'cmp') return S.cmp === !!n; if (k === 'spot') return S.view === 'spot' && S.spot === v;
  if (k === 'ft' || k === 'vis') return S[k] === n; return S[k] === v;
}
