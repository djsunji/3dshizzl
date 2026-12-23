// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Regel, Eingaben, Zahl und Ansicht ein; laufende Werte über <span data-v="…">.
const LESSONS = [
  { g: 'How it works' },
  { t: 'Two aircraft, one sum', s: 'Pink flies your number, green the exact one', set: { rule: 'rod', v: { gs: 140, d: 10 }, view: 'side' },
    b: `<p>You are on final to runway 34 in Zurich at <b>140 kt</b>. For the 3° path you calculate in your head: half of 140 is 70, add a zero, <b>700 ft/min</b>.</p>
<p>The <b>pink</b> path flies your 700. The <b>green</b> aircraft flies the exact value, <b><span data-v="exact"></span></b>. The orange area between them is the error, and it grows with every mile.</p>
<ul><li>Result now: <b><span data-v="res"></span></b>.</li><li>Try a number that is really wrong. A rule of thumb is not exact, but it keeps you far away from such mistakes.</li></ul>`,
    acts: [['val:m', '700 (rule)'], ['val:x', 'Exact'], ['val:350', '350 (halved)'], ['val:1400', '1,400 (doubled)'], ['view:side', 'Side'], ['view:end', 'Result']],
    x: 'In the exam the answers are often 5 to 10 % apart. Use the rule to find the wrong answers, then calculate exactly if two are left.',
    q: { q: 'What is a rule of thumb good for in flight?', a: ['A quick answer that is close, and a check for big mistakes', 'An exact value for the flight plan', 'Only for the exam', 'It replaces the instruments'], c: 0, why: 'It is a few per cent off, but it shows at once when a zero is missing or a sign is wrong.' } },
  { t: 'Round first, then calculate', s: 'Miles per minute', set: { rule: 'time', v: { d: 46, gs: 140 }, view: 'over' },
    b: `<p>46 NM at 140 kt is hard. At 150 kt it is easy: <b>2.5 NM per minute</b>, so 46 ÷ 2.5 = 18.4 minutes. Pink is where you think you are. Green is the aircraft. Each post is one minute.</p>
<ul><li>Rounding the speed up made the time too short: <b><span data-v="res"></span></b>.</li><li>So round back at the end: 140 is a little slower than 150, so say <b>20 minutes</b>.</li><li>Speeds to know: 60 kt = 1 NM per minute, 90 = 1.5, 120 = 2, 150 = 2.5, 180 = 3, 240 = 4.</li></ul>`,
    acts: [['in:gs=140', '18.5 min'], ['in:gs=140|val:20', '20 min'], ['in:gs=120', '120 kt'], ['in:gs=150', '150 kt'], ['view:end', 'Result']],
    x: 'The 6 minute rule is exact: in 6 minutes you fly a tenth of the groundspeed. 140 kt gives 14 NM.',
    q: { q: '72 NM at a groundspeed of 240 kt. How long?', a: ['18 min', '24 min', '12 min', '30 min'], c: 0, why: '240 kt is 4 NM per minute. 72 ÷ 4 = 18 minutes.' } },
  { g: 'One in sixty' },
  { t: 'One degree, one mile, sixty miles', s: 'Track error and closing angle', set: { rule: 'te', v: { off: 4, d: 40, go: 40 }, view: 'over' },
    b: `<p>At 60 NM, an angle of <b>1°</b> is about <b>1 NM</b> wide. So: <b>angle = 60 × miles off ÷ miles flown</b>. The Cessna is <b>4 NM off</b> after 40 NM. That is a track error of 60 × 4 ÷ 40 = 6° (orange).</p>
<ul><li>6° left only makes you fly parallel. To reach the destination you also need the <b>closing angle</b> (blue): again 60 × 4 ÷ 40 = 6°.</li><li>Turn both together: <b>12°</b>. Result: <b><span data-v="res"></span></b>.</li></ul>`,
    acts: [['in:go=40|val:6', 'Only 6°'], ['in:go=40', '12°'], ['in:go=40|val:18', '18°'], ['in:go=20', '20 NM to go'], ['in:go=60', '60 NM to go'], ['view:over', 'Overview'], ['view:end', 'Result']],
    x: 'Read the question: «parallel to track» needs the track error, «direct to the destination» needs track error plus closing angle.',
    q: { q: 'You are 3 NM left of track after 30 NM. 60 NM are left. Turn to fly direct to the destination?', a: ['9° right', '6° right', '3° right', '12° right'], c: 0, why: 'Track error 60 × 3 ÷ 30 = 6°, closing angle 60 × 3 ÷ 60 = 3°. Together 9°, to the right.' } },
  { t: 'Where one in sixty breaks', s: 'Large angles', set: { rule: 'te', v: { off: 14, d: 30, go: 40 }, view: 'over' },
    b: `<p>Now you are <b>14 NM off</b> after 30 NM. The rule says <b><span data-v="your"></span></b>, exact is <b><span data-v="exact"></span></b>. The curve at the bottom left shows it: pink leaves green when the angle grows.</p>
<ul><li>Up to about <b>20°</b> for each angle the rule is good.</li><li>Beyond that it gives too much. You cross the track before the destination.</li><li>In real life you would not wait for 14 NM.</li></ul>`,
    acts: [['in:off=2', '2 NM off'], ['in:off=6', '6 NM off'], ['in:off=10', '10 NM off'], ['in:off=14', '14 NM off'], ['val:x', 'Exact'], ['view:end', 'Result']],
    x: '1 in 60 works because a small angle in radians is almost equal to its tangent. 1 rad = 57.3°, rounded to 60.',
    q: { q: 'For which track error is the 1 in 60 rule clearly wrong?', a: ['35°', '3°', '8°', '12°'], c: 0, why: 'It gives 42° there. At small angles the error is less than 1°.' } },
  { t: 'Minutes to the station', s: 'Seconds divided by degrees', set: { rule: 'vor', v: { t: 60, b: 10, gs: 110 }, view: 'over' },
    b: `<p>The station is at your wing tip. You fly straight ahead and count: after <b>60 s</b> the bearing has changed by <b>10°</b>. Then <b>60 ÷ 10 = 6 minutes</b> to the station.</p>
<ul><li>You need no speed and no distance.</li><li>It is one in sixty again, only with time instead of miles.</li><li>Exact: <b><span data-v="exact"></span></b>. <span data-v="res"></span>.</li></ul>`,
    acts: [['in:t=60,b=5', '5° in 60 s'], ['in:t=60,b=10', '10° in 60 s'], ['in:t=120,b=20', '20° in 120 s'], ['in:gs=140', '140 kt'], ['in:gs=80', '80 kt'], ['view:end', 'Result']],
    x: 'Distance = minutes × groundspeed ÷ 60. The usual trap: the time must be in seconds.',
    q: { q: 'The bearing changes by 5° in 45 s, abeam the station. Time to the station?', a: ['9 min', '4.5 min', '15 min', '2.25 min'], c: 0, why: '45 s ÷ 5° = 9 minutes.' } },
  { g: 'Wind' },
  { t: 'The wind on the clock', s: 'Crosswind in one look', set: { rule: 'xw', v: { a: 30, w: 20 }, view: 'over' },
    b: `<p>Read the <b>wind angle as minutes</b> on a clock. 15 minutes are a quarter, 30 half, 45 three quarters, from 60 the full hour. Wind 30° off the runway with 20 kt: half of 20 = <b>10 kt crosswind</b>.</p>
<ul><li>On the dial: white is the wind, pink the crosswind by the rule, green the exact one.</li><li>The A321neo points its nose into the wind for exactly your number. Result: <b><span data-v="res"></span></b>.</li></ul>`,
    acts: [['in:a=15', '15°'], ['in:a=30', '30°'], ['in:a=45', '45°'], ['in:a=60', '60°'], ['in:a=90', '90°'], ['in:a=30|val:0', 'No correction'], ['view:top', 'From above'], ['view:end', 'Result']],
    x: 'Wind from the tower or ATIS is magnetic, like the runway. Wind in a TAF or METAR is true.',
    q: { q: 'Runway 34, wind 295°/24 kt (tower). Crosswind with the clock rule?', a: ['18 kt from the left', '12 kt from the left', '18 kt from the right', '24 kt from the left'], c: 0, why: '340° − 295° = 45° from the left. Three quarters of 24 = 18 kt.' } },
  { t: 'Maximum drift', s: '60 × wind ÷ TAS', set: { rule: 'wca', v: { a: 30, w: 20, v: 120 }, view: 'over' },
    b: `<p>First ask: how much could this wind move me at most? <b>60 × wind ÷ TAS</b>. With 20 kt and 120 kt that is <b>10°</b>. Then the clock: the wind is 30° off, so half of it: <b>5° into the wind</b>.</p>
<ul><li>Calculate the maximum drift once before the flight. It stays the same as long as wind and TAS do.</li><li>Result: <b><span data-v="res"></span></b>. That is less than 1 NM.</li></ul>`,
    acts: [['in:w=20,a=30|val:0', 'No correction'], ['in:w=20,a=30', '30° off, 5°'], ['in:w=20,a=60', 'Wind 60° off'], ['in:w=20,a=90', 'Wind 90° off'], ['in:w=40,a=60', '40 kt, 60° off'], ['view:end', 'Result']],
    x: 'At 120 kt the maximum drift is half of the wind. At 90 kt it is two thirds, at 100 kt 0.6 times.',
    q: { q: 'TAS 100 kt, wind 25 kt, 45° off the track. Wind correction?', a: ['About 11°', 'About 15°', 'About 5°', 'About 25°'], c: 0, why: 'Maximum drift 60 × 25 ÷ 100 = 15°. Three quarters of it = 11°.' } },
  { t: 'Headwind and groundspeed', s: 'The same clock, the other way', set: { rule: 'gs', v: { a: 60, w: 30, v: 120 }, view: 'over' },
    b: `<p>For the headwind take <b>90° minus the angle</b> and put that on the clock. Wind 60° off: 90 − 60 = 30, so half of 30 kt = 15 kt. Groundspeed 120 − 15 = <b>105 kt</b>.</p>
<ul><li>Pink is where your plan is, green the aircraft. <span data-v="res"></span>.</li><li>The aircraft is slower than the plan because the nose points into the wind, so part of the TAS goes sideways.</li></ul>`,
    acts: [['in:w=30,a=0', '0°'], ['in:w=30,a=30', '30°'], ['in:w=30,a=60', '60°'], ['in:w=30,a=90', '90°'], ['in:w=15,a=60', '15 kt wind'], ['view:end', 'Result']],
    x: 'With a wind of exactly 90° there is no headwind, but the groundspeed is still a little lower than the TAS.',
    q: { q: 'The wind is 30° off the nose with 40 kt. Headwind with the clock rule?', a: ['40 kt', '20 kt', '30 kt', '10 kt'], c: 0, why: '90 − 30 = 60 minutes, the full hour: all 40 kt. Exact is 35 kt.' } },
  { g: 'Up and down' },
  { t: 'Five times groundspeed', s: 'Rate of descent on 3°', set: { rule: 'rod', v: { gs: 120, d: 10 }, view: 'side' },
    b: `<p>Halve the groundspeed and add a zero. 120 kt gives <b>600 ft/min</b>. It is the same as <b>groundspeed × 5</b>.</p>
<ul><li>Exact is × 5.3, here <b><span data-v="exact"></span></b>. So the rule leaves you a little high: <b><span data-v="res"></span></b>.</li><li>On a real approach you see this on the glide slope and add 50 ft/min.</li><li>With a tailwind the groundspeed goes up, so the rate goes up too.</li></ul>`,
    acts: [['in:gs=90', '90 kt'], ['in:gs=120', '120 kt'], ['in:gs=140', '140 kt'], ['in:gs=160', '160 kt'], ['in:gs=120|val:650', '120 kt, 650 ft/min'], ['view:end', 'Result']],
    x: '3° = 318 ft per NM. Height on the path = distance × 300, plus the elevation.',
    q: { q: 'Groundspeed 150 kt on a 3° glide path. Rate of descent?', a: ['750 ft/min', '500 ft/min', '1,000 ft/min', '1,500 ft/min'], c: 0, why: 'Half of 150 is 75, add a zero: 750. Exact: 796 ft/min.' } },
  { t: 'Three times the height', s: 'Top of descent', set: { rule: 'tod', v: { fl: 350, el: 1400 }, view: 'side' },
    b: `<p>1,000 ft need about <b>3 NM</b>. From FL350 down to 1,400 ft: 33.6 × 3 = <b>101 NM</b>. Exact for 3° is <b><span data-v="exact"></span></b>.</p>
<ul><li>Subtract the height of the runway first.</li><li>Result: <b><span data-v="res"></span></b>. After 100 miles that is not much, and it is easy to correct on the way.</li><li>For slowing down add 1 NM for each 10 kt.</li></ul>`,
    acts: [['in:fl=150', 'FL150'], ['in:fl=250', 'FL250'], ['in:fl=350', 'FL350'], ['in:fl=350|val:85', 'Late: 85 NM'], ['in:fl=350|val:120', 'Early: 120 NM'], ['view:end', 'Result']],
    x: 'More about wind, weight and idle descents is in the model «Descent & Glide Path Planning».',
    q: { q: 'FL250, runway at 1,000 ft. Top of descent with the 3 × rule, no speed change?', a: ['72 NM', '75 NM', '48 NM', '96 NM'], c: 0, why: '24 × 3 = 72 NM. 75 NM forgets the elevation.' } },
  { t: 'Climb gradient', s: 'Per cent times groundspeed', set: { rule: 'climb', v: { p: 5, gs: 160 }, view: 'side' },
    b: `<p>1 kt is almost 100 ft/min. So <b>gradient in per cent × groundspeed = climb rate</b>. The departure asks for 5 %, you fly 160 kt over the ground: 5 × 160 = <b>800 ft/min</b>.</p>
<ul><li>Result: <b><span data-v="res"></span></b>. This is the most exact rule here.</li><li>Every departure needs at least <b>3.3 %</b>, that is 200 ft per NM.</li><li>Take the groundspeed, not the airspeed. A tailwind needs a higher climb rate.</li></ul>`,
    acts: [['in:gs=160|val:500', 'Only 500 ft/min'], ['in:gs=120', '120 kt'], ['in:gs=160', '160 kt'], ['in:gs=200', '200 kt'], ['view:end', 'Result']],
    x: 'Per cent to ft per NM: × 60. So 5 % = 300 ft per NM (exact 304).',
    q: { q: 'Gradient 4 %, groundspeed 150 kt. Climb rate?', a: ['600 ft/min', '375 ft/min', '750 ft/min', '1,000 ft/min'], c: 0, why: '4 × 150 = 600 ft/min.' } },
  { t: 'Ten per cent to level off', s: 'And why fast climbs need more', set: { rule: 'lvl', v: { vs: 2000, alt: 9000 }, view: 'side' },
    b: `<p>Start to level off at a <b>tenth of the vertical speed</b> before the altitude. At 2,000 ft/min that is <b>200 ft</b> before 9,000 ft. The A321neo levels off gently here, with 0.08 g.</p>
<ul><li>At 2,000 ft/min: it fits.</li><li>At 4,000 ft/min the rule says 400 ft, but you need about 860 ft. <b>You climb through the cleared altitude.</b></li><li>That is why you reduce the rate to 1,500 ft/min or less in the last 1,000 ft. It also avoids TCAS alerts.</li></ul>`,
    acts: [['in:vs=1000', '1,000 ft/min'], ['in:vs=2000', '2,000 ft/min'], ['in:vs=3000', '3,000 ft/min'], ['in:vs=4000', '4,000 ft/min'], ['val:x', 'Exact'], ['view:end', 'Result']],
    x: 'The height to stop a climb grows with the square of the rate, like the braking distance of a car.',
    q: { q: 'You descend at 1,500 ft/min to 4,000 ft. When do you start to level off?', a: ['At 4,150 ft', 'At 4,015 ft', 'At 5,500 ft', 'At 3,850 ft'], c: 0, why: 'A tenth of 1,500 is 150 ft. In a descent you start above the altitude.' } },
  { g: 'Speed' },
  { t: 'Two per cent per thousand feet', s: 'From indicated speed to TAS', set: { rule: 'tas', v: { c: 250, fl: 100 }, view: 'over' },
    b: `<p>Higher up the air is thinner, so the aircraft is faster than the indicator shows. Add <b>2 % for each 1,000 ft</b>. 250 kt at FL100: 20 % of 250 is 50, so <b>300 kt</b>.</p>
<ul><li>Exact: <b><span data-v="exact"></span></b>. <span data-v="res"></span>.</li><li>For jets there is a shorter one: <b>indicated speed + half the flight level</b>. 280 kt at FL300: 280 + 150 = 430 kt, exact 437.</li></ul>`,
    acts: [['in:fl=50,c=120', 'C172, FL050'], ['in:fl=100,c=250', '250 kt, FL100'], ['in:fl=200,c=280', '280 kt, FL200'], ['in:fl=300,c=280', '280 kt, FL300'], ['view:side', 'Side'], ['view:end', 'Result']],
    x: 'The rule is for standard air. In warmer air the TAS is higher, about 1 % for each 5 °C.',
    q: { q: 'Indicated 200 kt at FL150. TAS?', a: ['260 kt', '230 kt', '215 kt', '300 kt'], c: 0, why: '15 × 2 % = 30 %. 30 % of 200 = 60, together 260 kt. Exact 250.' } },
  { t: 'Mach times ten', s: 'Miles per minute in cruise', set: { rule: 'mach', v: { m: 0.8, fl: 350 }, view: 'over' },
    b: `<p>Mach 1 is about 600 kt, that is <b>10 NM per minute</b>. So M .80 is <b>8 NM per minute</b>, or 480 kt. Useful at once: 40 NM behind another aircraft is 5 minutes.</p>
<ul><li>In the cold air at FL350 Mach 1 is only 577 kt. Exact: <b><span data-v="exact"></span></b>.</li><li>Result: <b><span data-v="res"></span></b>.</li></ul>`,
    acts: [['in:m=0.74', 'M .74'], ['in:m=0.78', 'M .78'], ['in:m=0.8', 'M .80'], ['in:m=0.85', 'M .85'], ['val:x', 'Exact'], ['view:end', 'Result']],
    x: 'Exact: speed of sound in kt = 39 × √T, T in kelvin (0 °C = 273 K).',
    q: { q: 'M .78, no wind. How far do you fly in 5 minutes (rule of thumb)?', a: ['39 NM', '78 NM', '30 NM', '47 NM'], c: 0, why: '7.8 NM per minute × 5 = 39 NM.' } },
  { g: 'Turns' },
  { t: 'A tenth plus seven', s: 'Bank for a rate one turn', set: { rule: 'bank', v: { v: 120 }, view: 'over' },
    b: `<p>Rate one is 3° per second, a full circle in <b>2 minutes</b>. Bank = <b>TAS ÷ 10 + 7</b>. At 120 kt: 12 + 7 = <b>19°</b>. Exact is <b><span data-v="exact"></span></b>.</p>
<ul><li>Less than 1° too much bank already shows after a full circle: <b><span data-v="res"></span></b>.</li><li>Fast aircraft need more bank for the same rate. Jets stop at 25° to 30°, so they turn slower than rate one.</li></ul>`,
    acts: [['in:v=100', '100 kt'], ['in:v=120', '120 kt'], ['in:v=180', '180 kt'], ['in:v=250', '250 kt'], ['in:v=120|val:10', '10° bank'], ['val:x', 'Exact'], ['view:top', 'From above']],
    x: 'Another form is 15 % of the TAS. At 120 kt: 18°.',
    q: { q: 'TAS 150 kt, rate one. Bank?', a: ['22°', '15°', '30°', '37°'], c: 0, why: '15 + 7 = 22°.' } },
  { t: 'Start the turn in time', s: 'Radius = TAS ÷ 200', set: { rule: 'rad', v: { v: 160 }, view: 'over' },
    b: `<p>You cross the new track at 90°. When do you turn? One radius before it. For rate one: <b>TAS ÷ 200 = miles</b>. At 160 kt: <b>0.8 NM</b>.</p>
<ul><li>Result: <b><span data-v="res"></span></b>.</li><li>Turn exactly on the track and you fly 0.85 NM past it.</li><li>If you come in at 45°, less than a third of the radius is enough, measured at right angles to the track.</li></ul>`,
    acts: [['in:v=100', '100 kt'], ['in:v=160', '160 kt'], ['in:v=240', '240 kt'], ['in:v=160|val:0.3', 'Late: 0.3 NM'], ['in:v=160|val:1.4', 'Early: 1.4 NM'], ['view:top', 'From above'], ['view:end', 'Result']],
    x: 'For the lead to a DME arc it is the same: at 200 kt groundspeed start about 1 NM before.',
    q: { q: 'TAS 120 kt, rate one. Turn radius?', a: ['0.6 NM', '1.2 NM', '2 NM', '0.3 NM'], c: 0, why: '120 ÷ 200 = 0.6 NM. Exact: 0.64 NM.' } },
  { g: 'Air and altimeter' },
  { t: 'Hot day, high field', s: 'ISA temperature and density altitude', set: { rule: 'da', v: { pa: 6000, t: 23 }, view: 'side' },
    b: `<p>Two steps, here over the Upper Engadin. <b>ISA temperature = 15 − 2 per 1,000 ft</b>: at 6,000 ft it is 3 °C. Today it is 23 °C, that is 20 °C warmer. Then <b>120 ft per degree</b>: 2,400 ft. Density altitude <b>8,400 ft</b>.</p>
<ul><li>The Cessna climbs in the picture to the height where standard air is as thin as this warm air.</li><li>Exact: <b><span data-v="exact"></span></b>.</li><li>Propeller, engine and wing work as if you were up there.</li></ul>`,
    acts: [['in:t=3', '3 °C (ISA)'], ['in:t=13', '13 °C'], ['in:t=23', '23 °C'], ['in:t=30', '30 °C'], ['view:side', 'Side'], ['view:end', 'Result']],
    x: 'First pressure altitude, then density altitude. Do not subtract the ISA temperature of sea level (15 °C).',
    q: { q: 'Pressure altitude 4,000 ft, 27 °C. Density altitude?', a: ['6,400 ft', '5,440 ft', '7,240 ft', '4,240 ft'], c: 0, why: 'ISA 15 − 8 = 7 °C. 20 °C warmer × 120 = 2,400 ft. 4,000 + 2,400 = 6,400 ft.' } },
  { t: 'From high to low', s: '30 ft per hectopascal', set: { rule: 'hpa', v: { q1: 1020, dq: 20, h: 5000 }, view: 'side' },
    b: `<p>You forget to change the altimeter setting. The pressure falls by <b>20 hPa</b> on the way. The altimeter still reads 5,000 ft (white line), but the aircraft sinks with the pressure. <b>20 × 30 = 600 ft</b> lower.</p>
<ul><li>Exact near sea level is 27 to 28 ft per hPa: <b><span data-v="exact"></span></b>.</li><li>Your number is a little too big, so you think you are lower than you are. That is the safe side.</li></ul>`,
    acts: [['in:dq=10', '10 hPa'], ['in:dq=20', '20 hPa'], ['in:dq=40', '40 hPa'], ['in:dq=20|val:540', '20 hPa × 27'], ['view:over', 'Overview'], ['view:end', 'Result']],
    x: 'From high to low, look out below. Exam questions give the value: 27 or 30 ft per hPa. Use theirs.',
    q: { q: 'QNH is 1003, you still have 1013 set and read 4,000 ft. True altitude (30 ft per hPa)?', a: ['3,700 ft', '4,300 ft', '3,900 ft', '4,000 ft'], c: 0, why: '10 hPa × 30 = 300 ft. The pressure is lower than set, so you are lower.' } },
  { t: 'Cold air', s: '4 % for each 10 °C', set: { rule: 'cold', v: { t: -18, H: 2000 }, view: 'side' },
    b: `<p>Cold air is dense, the pressure falls faster with height, and the altimeter reads too much. For each <b>10 °C below ISA</b> you are <b>4 % of the height</b> too low. Zurich has −18 °C, that is 30 °C below ISA: 12 % of 2,000 ft = <b>240 ft</b>.</p>
<ul><li>The altimeter shows the white line. The aircraft is below it.</li><li>The height counts from the station that gives the QNH, not from the sea.</li><li>Exact: <b><span data-v="exact"></span></b>.</li></ul>`,
    acts: [['in:H=2000,t=2', '2 °C'], ['in:H=2000,t=-8', '−8 °C'], ['in:H=2000,t=-18', '−18 °C'], ['in:H=2000,t=-28', '−28 °C'], ['in:t=-18,H=4000', '4,000 ft up'], ['view:end', 'Result']],
    x: 'Correct the minimum altitudes yourself when it is cold. ATC corrects only the altitudes for radar vectors.',
    q: { q: '20 °C below ISA, 3,000 ft above the aerodrome. How much too low are you?', a: ['240 ft', '120 ft', '600 ft', '60 ft'], c: 0, why: '2 × 4 % = 8 %. 8 % of 3,000 ft = 240 ft.' } },
  { t: 'Metres to feet', s: 'Times three plus ten per cent', set: { rule: 'met', v: { m: 1500 }, view: 'side' },
    b: `<p>In a few countries altitudes come in metres. <b>× 3, then add a tenth</b>: 1,500 m is 4,500 + 450 = <b>4,950 ft</b>. Exact: <b><span data-v="exact"></span></b>.</p>
<ul><li>Only × 3 leaves you more than 400 ft too low.</li><li>The same trick works for kg to lb: × 2 plus a tenth. And for kt to km/h: × 2 <b>minus</b> a tenth.</li></ul>`,
    acts: [['in:m=1500|val:4500', 'Only × 3'], ['in:m=900', '900 m'], ['in:m=1500', '1,500 m'], ['in:m=3000', '3,000 m'], ['view:end', 'Result']],
    x: 'Vertical speed: 1 m/s is about 200 ft/min (exact 197).',
    q: { q: '2,100 m in feet?', a: ['6,930 ft', '6,300 ft', '4,620 ft', '7,700 ft'], c: 0, why: '2,100 × 3 = 6,300, plus 630 = 6,930 ft. Exact 6,890.' } },
  { g: 'Put it together' },
  { t: 'How good are the rules?', s: 'All eighteen at a glance', set: { rule: 'tod', v: { fl: 390, el: 1400 }, view: 'side' },
    b: `<p>This list compares each rule with the exact value for one normal case. Almost all are within <b>10 %</b>.</p><table class="res" id="lesTab"></table>`,
    acts: [['view:side', 'Side'], ['view:over', 'Overview'], ['view:end', 'Result']],
    x: 'Know in which direction a rule is wrong. Then you can choose the safe side.',
    q: { q: 'Which pair is right?', a: ['5 × groundspeed is a little low, 2 % per 1,000 ft is a little high', 'Both are a little low', '5 × groundspeed is a little high, 2 % per 1,000 ft is a little low', 'Both are exact'], c: 0, why: 'The factor for 3° is 5.3. At FL100 the TAS is 15 % and not 20 % above the indicated speed.' } },
];
const lessonItems = LESSONS.filter(l => !l.g); let LES = null;
for (const l of lessonItems) l.labels = ['Your', 'Exact', 'Miss', 'Aircraft', 'True', 'Destination', 'Station', 'Next point', '60 NM', 'Runway', 'Needed', 'Cleared', 'Start', 'New track', 'Radius', 'Pressure', 'Altimeter', ...[...Array(17)].map((_, i) => i + ' NM off'), ...[...Array(31)].map((_, i) => i + '° in'), ...[...Array(90)].map((_, i) => i + '°'), ...[...Array(90)].map((_, i) => i + '.')];
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'mental-maths', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
function lesAfter() {
  const r = RULE[S.rule], A = { your: () => S.val === 'x' ? xTxt(r, FL.x) : uTxt(r, curVal()), exact: () => xTxt(r, FL.x), res: () => FL.txt }; $$('#lessons [data-v]').forEach(e => { const v = A[e.dataset.v] ? A[e.dataset.v]() : ''; if (e.textContent !== v) e.textContent = v; });
  const t = $('#lesTab'); if (t && !t._f) { t._f = 1; t.innerHTML = RULES.map(q => { const v = q.id === 'lvl' ? { vs: 2000, alt: 9000 } : defs(q.id), m = q.m(v), x = q.x(v), e = (m / x - 1) * 100; return `<tr><td>${q.top}<br><small>${q.short}</small></td><td>${Math.abs(e) < 0.5 ? 'exact' : (e > 0 ? '+' : '−') + Math.abs(e).toFixed(0) + ' %'}</td></tr>`; }).join(''); }
}
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set; Object.assign(S, { mode: 'les', rule: s.rule, v: { ...defs(s.rule), ...s.v }, val: 'm', hide: false, auto: true, rate: 1 }); restart(); flight(); placeAll(1); go(s.view, false, true); syncUi();
}
// Knöpfe: «val:m|x|Zahl», «in:k=v,k=v», «view:…»; mehrere mit «|»
function act(c) {
  if (c.includes('|')) { c.split('|').forEach(act); return; } const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'val') S.val = v === 'm' || v === 'x' ? v : +v; else if (k === 'in') { for (const p of v.split(',')) { const [a, b] = p.split('='); S.v = { ...S.v, [a]: +b }; } S.val = 'm'; }
  S.auto = true; restart(); flight(); placeAll(1); go(S.view === 'end' ? RULE[S.rule].view : S.view, false, true); syncUi();
}
function lesActive(c) { if (c.includes('|')) { const [a, b] = c.split('|'); return a.slice(3).split(',').every(p => { const [k, v] = p.split('='); return S.v[k] === +v; }) && lesActive(b); } const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'val') return v === 'm' ? S.val === 'm' : v === 'x' ? S.val === 'x' : curVal() === +v && S.val !== 'x'; return v.split(',').every(p => { const [a, b] = p.split('='); return S.v[a] === +b; }) && S.val === 'm'; }
