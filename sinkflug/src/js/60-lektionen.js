// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug und Ansicht ein. Zahlen im Text kommen aus dem Rechenkern,
// laufende Werte über <span data-v="…">. Faustregeln: 3 × Höhe, 1 NM je 10 kt, 5 × Groundspeed, 10 % je 40 kt Wind.
const WAVG = 0.6;                                                               // mittlerer Wind im Sinkflug ≈ 60 % des Winds in FL350
const TD = o => Math.round(profile({ fl: 350, cas: 300, m: 70, w: 0, ai: 0, ...o }).tod), T0 = TD({}), XO = profile({ fl: 350, cas: 300, m: 70, w: 0, ai: 0 }), dT_ = o => Math.abs(TD(o) - T0);
const FUELX = o => Math.round((report(fly({ ...o })).fuel - report(fly({})).fuel) / 10) * 10;
const FUELT = o => { const x = FUELX(o); return x < 25 ? 'almost none' : 'about ' + x + ' kg'; };
const HP = d => f100(XO.h(d));
const minHit = (() => { const R = fly({ tod: 140, low: 'lvl' }), i = lowAt(R); return i < 0 ? null : { d: Math.round(R.D[i]), h: R.A.h[i], m: RT.std.minAt(R.A.s[i]) }; })();
const LESSONS = [
  { g: 'Where to start down' },
  { t: 'Too early, too late', s: 'One point decides the descent',
    set: { view: 'side', from: 118 }, labels: ['Top of descent', 'A321neo', 'Zurich'],
    b: `<p>An A321neo comes over the Alps to runway 34 in Zurich. At FL350 it is almost 7 miles high, and with idle thrust it glides down like a very heavy glider. The place where it leaves the cruise level is the <b>top of descent</b> (TOD), here <b>${T0} NM</b> before the runway.</p>
<ul><li><b>Too early</b>: you end up low and need thrust for many miles.</li><li><b>Too late</b>: you stay high and too fast. This approach ends in a <b>go-around</b>.</li><li>Green: the ideal path. Pink: your flight. Result: <b><span data-v="res"></span></b>.</li></ul>`,
    acts: [['tod:auto', `TOD at ${T0} NM`], ['tod:140', 'Early: 140 NM'], ['tod:95', 'Late: 95 NM'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'TOD questions always need three things: the height to lose, the distance per 1,000 ft, and the extra miles for speed and wind.',
    q: { q: 'You begin an idle descent 15 NM after the correct TOD and do nothing else. What is the result?', a: ['You arrive too high and too fast', 'You arrive too low', 'You arrive on the path, only later', 'You need more thrust'], c: 0, why: 'The remaining distance is too short to lose the height and the speed.' } },
  { t: 'What 3 degrees means', s: 'About 300 feet per mile',
    set: { mode: 'geo', ang: 3, gs: 420, tri: true, view: 'side', from: 116 }, labels: ['Height to lose', 'Distance', 'Path'],
    b: `<p>A line of <b>3°</b> looks flat, but it loses <b>${Math.round(FTNM3)} ft</b> in every nautical mile. For mental arithmetic: <b>300 ft per NM</b>. That is a gradient of <b>5.2 %</b>.</p>
<ul><li>1 in 60 rule: 1° is about 100 ft per NM. So 2° gives 200, 4° gives 400.</li><li>Now: <b><span data-v="ang"></span></b>, distance <b><span data-v="dist"></span></b> for 32,000 ft.</li><li>The picture draws heights <b>2.2 times</b> too high. Without this you would hardly see the slope.</li></ul>`,
    acts: [['ang:2', '2°'], ['ang:3', '3°'], ['ang:4', '4°'], ['ang:5', '5°'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'Per cent is not degrees: 3° = 5.2 %. ft per NM ÷ 60.8 = gradient in per cent.',
    q: { q: 'How much height does a 3° path lose in 7 NM (rule of thumb)?', a: ['2,100 ft', '700 ft', '3,500 ft', '4,200 ft'], c: 0, why: '7 × 300 ft = 2,100 ft.' } },
  { t: 'The 3 × rule', s: 'Thousands of feet times three',
    set: { mode: 'geo', ang: 3.14, gs: 420, alt: 3000, tri: true, view: 'side', from: 112 }, labels: ['Height to lose', 'Distance'],
    b: `<p>If 1 NM is worth 300 ft, then 1,000 ft need about <b>3 NM</b>. So: <b>height to lose in thousands × 3 = distance in NM</b>. From <b><span data-v="fl"></span></b> down to 3,000 ft: <b><span data-v="calc"></span></b>.</p>
<ul><li>First subtract the altitude at the end of the descent. This is the step most people forget.</li><li>Try other levels and do the sum in your head before you look.</li></ul>`,
    acts: [['fl:250', 'FL250'], ['fl:290', 'FL290'], ['fl:350', 'FL350'], ['fl:390', 'FL390'], ['alt:3000', 'To 3,000 ft'], ['alt:10000', 'To 10,000 ft']],
    x: 'Some questions give another ratio, for example 4 NM per 1,000 ft, or a gradient. Then use theirs, not the 3.',
    q: { q: 'Cruise FL330, you want to be at 3,000 ft. Distance with the 3 × rule?', a: ['90 NM', '99 NM', '30 NM', '110 NM'], c: 0, why: '33,000 − 3,000 = 30,000 ft. 30 × 3 = 90 NM.' } },
  { t: 'Miles for slowing down', s: '1 NM for every 10 knots',
    set: { view: 'mid', from: 60, rate: 10 }, labels: ['Slow to 250 kt', 'Slow for approach'],
    b: `<p>Look at the two flat steps in the green path. At 10,000 ft the aircraft slows from 300 to <b>250 kt</b>, at 4,000 ft from 250 to <b>190 kt</b>. It gives away its height or its speed, but hardly both at once.</p>
<ul><li>Rule of thumb in level flight at idle: <b>1 NM for each 10 kt</b>.</li><li>300 to 250 kt: 5 NM by the rule, ${XO.L2.toFixed(1)} NM in this model.</li><li>Speed now: <b><span data-v="cas"></span></b>, rate of descent <b><span data-v="vs"></span></b>.</li><li>Complete sum: 33,600 ft × 3 = 101 NM, plus 11 NM for 110 kt = <b>112 NM</b>. The model needs ${T0} NM.</li></ul>`,
    acts: [['from:42', 'Before 10,000 ft'], ['from:17', 'Before 4,000 ft'], ['view:mid', 'Last 70 NM'], ['view:chase', 'Behind'], ['view:side', 'Side']],
    x: '250 kt below 10,000 ft is an airspace speed limit (classes D to G, and C for VFR). In classes A and B it does not apply, but many procedures ask for it anyway.',
    q: { q: 'FL310, elevation 1,000 ft. You also reduce from 300 to 200 kt. Distance to the runway?', a: ['100 NM', '90 NM', '93 NM', '120 NM'], c: 0, why: '30 × 3 = 90 NM, plus 100 kt ÷ 10 = 10 NM.' } },
  { t: 'Check on the way', s: 'Distance times 300',
    set: { view: 'side', from: 100, tick: true }, labels: ['80 NM', '60 NM', '40 NM', '20 NM'],
    b: `<p>The same rule works at any moment. Distance to go × 300 + elevation = the altitude for a 3° path. You are <b><span data-v="d"></span></b> out: the rule says <b><span data-v="need3"></span></b>, you have <b><span data-v="h"></span></b>.</p>
<ul><li>The labels show the ideal path of this flight: ${HP(80)} ft at 80 NM, ${HP(60)} ft at 60 NM, ${HP(40)} ft at 40 NM.</li><li>It is a bit lower than the plain rule near the runway, because the miles for slowing down are already in it.</li><li>Do the check every 10,000 ft, and more often lower down.</li></ul>`,
    acts: [['from:80', 'At 80 NM'], ['from:60', 'At 60 NM'], ['from:40', 'At 40 NM'], ['from:22', 'At 20 NM'], ['view:side', 'Side'], ['view:mid', 'Last 70 NM']],
    x: 'DME distance is not the same as track miles. Count the miles along the route that you will really fly.',
    q: { q: '30 NM to go along the track, runway at 1,000 ft. Which altitude fits a 3° path (300 ft per NM)?', a: ['10,000 ft', '9,000 ft', '4,000 ft', '13,000 ft'], c: 0, why: '30 × 300 = 9,000 ft, plus 1,000 ft elevation.' } },
  { t: 'The computer plans backwards', s: 'From the runway up to cruise',
    set: { view: 'over', from: 112 }, labels: ['Top of descent', 'Slow to 250 kt', 'Glide path', 'Zurich'],
    b: `<p>The flight management system starts at the <b>end</b>: stabilised on the glide path, 1,000 ft above the runway. From there it goes back up: glide path, slowing down, 250 kt, slowing down, 300 kt, Mach .78. Where the line reaches FL350 lies the TOD.</p>
<ul><li>It needs your <b>route</b>, <b>wind</b>, <b>weight</b> and <b>speeds</b>. Wrong data give a wrong TOD.</li><li>So the crew checks it with the 3 × rule: ${T0} NM against 112 NM fits.</li><li>If the two differ a lot, look for the mistake before you descend.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:side', 'Side'], ['view:mid', 'Last 70 NM'], ['view:final', 'Final'], ['fl:390', 'From FL390'], ['fl:350', 'From FL350']],
    x: 'The computed path assumes idle thrust. The usual design leaves little margin, so any extra tailwind puts you above the path.',
    q: { q: 'Why does the FMS calculate the descent path from the runway upwards?', a: ['Because height and speed at the end are fixed', 'Because the climb is stored that way', 'To save memory', 'Because the TOD is entered by the crew'], c: 0, why: 'The end is given: on the glide path, at approach speed. The TOD is the result.' } },
  { g: 'How fast to go down' },
  { t: '5 × groundspeed', s: 'Rate of descent on 3 degrees',
    set: { mode: 'geo', ang: 3, gs: 300, view: 'side', from: 108 }, labels: ['A321neo'],
    b: `<p>The variometer shows feet per minute, the path wants feet per mile. The link is the <b>groundspeed</b>. On 3°: <b>rate = 5 × groundspeed</b>. Now <b><span data-v="gs"></span></b> × 5 = <b><span data-v="r5"></span></b>. Exact: <b><span data-v="rx"></span></b>.</p>
<ul><li>Another way: half the groundspeed and add a zero.</li><li>The path in the picture stays the same. Only the time changes.</li><li>In cruise you need over 2,000 ft/min, on final about 700 ft/min.</li></ul>`,
    acts: [['gs:140', '140 kt'], ['gs:200', '200 kt'], ['gs:300', '300 kt'], ['gs:450', '450 kt'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'It must be the groundspeed, not IAS or TAS. If the question gives TAS and wind, find the groundspeed first.',
    q: { q: 'TAS 150 kt, headwind 20 kt, 3° glide path. Rate of descent?', a: ['650 ft/min', '750 ft/min', '850 ft/min', '390 ft/min'], c: 0, why: 'Groundspeed 130 kt × 5 = 650 ft/min.' } },
  { t: 'Other angles', s: 'Gradient, angle and rate',
    set: { mode: 'geo', ang: 3.5, gs: 140, view: 'side', from: 98, tri: true }, labels: ['Path', 'Distance'],
    b: `<p>Not every path has 3°. In general: <b>rate = ft per NM × NM per minute</b>. Now <b><span data-v="ang"></span></b> is <b><span data-v="ftnm"></span></b>, or <b><span data-v="pct"></span></b>. At 140 kt you fly 2.33 NM per minute: <b><span data-v="rx"></span></b>.</p>
<ul><li>Quick way: <b>gradient in % × groundspeed</b> ≈ rate in ft/min.</li><li>5.2 % × 140 kt = 730 ft/min.</li><li>Steeper paths exist, for example 5.5° at London City.</li></ul>`,
    acts: [['ang:2.5', '2.5°'], ['ang:3', '3°'], ['ang:3.5', '3.5°'], ['ang:5.5', '5.5°'], ['gs:140', '140 kt'], ['gs:120', '120 kt']],
    x: 'The approach chart prints the gradient in per cent and a table with rates for different groundspeeds. Interpolate if yours lies between two columns.',
    q: { q: 'Descent gradient 6 %, groundspeed 150 kt. Rate of descent?', a: ['About 900 ft/min', 'About 450 ft/min', 'About 750 ft/min', 'About 1,500 ft/min'], c: 0, why: '6 × 150 = 900 ft/min. Exactly 912 ft/min.' } },
  { t: 'Cross a point at an altitude', s: 'Which rate do you need?',
    set: { mode: 'vs', fl: 270, alt: 10000, at: 45, tod: 85, vs: 2000, gs: 360, wins: 'KEMBO<100', view: 'side', from: 92, plan: true }, labels: ['KEMBO', 'Top of descent'],
    b: `<p>ATC: «Cross KEMBO at or below FL100.» You are at FL270, 40 NM before KEMBO, groundspeed 360 kt. Is 2,000 ft/min enough? At KEMBO you have <b><span data-v="atwin"></span></b>: <b><span data-v="winok"></span></b>.</p>
<ul><li>Time: 40 NM at 6 NM per minute = <b>6.7 min</b>.</li><li>Rate: 17,000 ft ÷ 6.7 min = <b>2,550 ft/min</b>.</li><li>Every mile of waiting makes the rate higher.</li></ul>`,
    acts: [['vs:2000', '2,000 ft/min'], ['vs:2550', '2,550 ft/min'], ['vs:3000', '3,000 ft/min'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Order: 1. height to lose, 2. NM per minute = groundspeed ÷ 60, 3. time, 4. rate = height ÷ time.',
    q: { q: 'FL240 to FL100 within 35 NM, groundspeed 300 kt. Which rate do you need at least?', a: ['2,000 ft/min', '1,400 ft/min', '1,000 ft/min', '2,800 ft/min'], c: 0, why: '35 NM at 5 NM per minute = 7 min. 14,000 ÷ 7 = 2,000 ft/min.' } },
  { t: 'From rate to distance', s: 'When the rate is given',
    set: { mode: 'vs', fl: 270, alt: 10000, at: 40, tod: 'auto', vs: 2000, gs: 300, view: 'side', from: 90, tri: true }, labels: ['Distance', 'Height to lose'],
    b: `<p>Now the other way round: from FL270 to FL100 with a fixed rate. Height ÷ rate = time, time × NM per minute = distance. Now <b><span data-v="vs0"></span></b> at <b><span data-v="gs"></span></b>: <b><span data-v="tmin"></span></b> and <b><span data-v="dist"></span></b>.</p>
<ul><li>Double the rate: half the distance.</li><li>More groundspeed at the same rate: more distance, flatter path.</li><li>17,000 ft × 3 = 51 NM would be the 3 × rule.</li></ul>`,
    acts: [['vs:1000', '1,000 ft/min'], ['vs:2000', '2,000 ft/min'], ['vs:3000', '3,000 ft/min'], ['gs:240', '240 kt'], ['gs:300', '300 kt'], ['gs:420', '420 kt']],
    x: 'If TAS and wind are given for a mean altitude, use the groundspeed there for the whole descent.',
    q: { q: 'FL310 to FL70 at 2,400 ft/min, mean groundspeed 330 kt. Distance?', a: ['55 NM', '72 NM', '33 NM', '45 NM'], c: 0, why: '24,000 ÷ 2,400 = 10 min. 330 ÷ 60 × 10 = 55 NM.' } },
  { g: 'Wind' },
  { t: 'Wind moves the TOD', s: 'The air travels with you',
    set: { w: 50, tw: 50, view: 'side', from: 124 }, labels: ['Top of descent', 'No wind'],
    b: `<p>In the air the descent is always the same. But the air itself moves. With a <b>tailwind</b> you are carried further over the ground, so you start <b>earlier</b>: 50 kt at FL350 give a TOD of <b>${TD({ w: 50 })} NM</b> instead of ${T0}. With a headwind it is <b>${TD({ w: -50 })} NM</b>.</p>
<ul><li>Descent time about 20 min. An average of 30 kt in 20 min = <b>10 NM</b>. In the model it is ${dT_({ w: 50 })} NM, because much of the time is flown low, where the wind is weak.</li><li>Rule of thumb: <b>10 % more distance for 40 kt</b> of average tailwind.</li><li>The white gem marks the TOD without wind.</li></ul>`,
    acts: [['wind:50', '50 kt tail'], ['wind:0', 'Calm'], ['wind:-50', '50 kt head'], ['view:side', 'Side'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'Tailwind: TOD earlier, flatter path over the ground. Headwind: TOD later, steeper path.',
    q: { q: 'Descent takes 18 min. Average tailwind 40 kt. How much further out does the TOD move?', a: ['12 NM', '4 NM', '18 NM', '40 NM'], c: 0, why: '40 NM per hour × 18/60 h = 12 NM.' } },
  { t: 'Wind you did not plan', s: 'When the forecast was wrong',
    set: { w: 0, tw: 50, view: 'side', from: 112 }, labels: ['A321neo', 'Path'],
    b: `<p>The computer planned without wind. In reality 50 kt push from behind. The autopilot stays on the green path as long as it can, and the speed runs up to 20 kt too fast. Then the aircraft slides above the path. Deviation now: <b><span data-v="dev"></span></b>, speed <b><span data-v="cas"></span></b>.</p>
<ul><li>Without action: <b><span data-v="res"></span></b>.</li><li><b>Speedbrakes</b> bring you back.</li><li>An unplanned <b>headwind</b> does the opposite: thrust is needed to stay on the path. No danger, only fuel.</li></ul>`,
    acts: [['tw:50', 'Tailwind'], ['tw:-50', 'Headwind'], ['tw:0', 'As planned'], ['high:none', 'No action'], ['high:sb', 'Speedbrakes'], ['view:mid', 'Last 70 NM']],
    x: 'Enter the forecast descent winds in the FMS before the TOD. The error is then small.',
    q: { q: 'The FMS path was computed without wind, but there is a strong headwind. In managed descent the aircraft…', a: ['needs some thrust to stay on the path', 'needs speedbrakes', 'gets above the path', 'does not notice'], c: 0, why: 'With a headwind the idle path over the ground is steeper than the planned one, so the aircraft would sink below it. Thrust holds it on the path.' } },
  { g: 'The idle descent' },
  { t: 'First Mach, then CAS', s: `Changeover near FL${Math.round(XO.xo / 100)}`,
    set: { view: 'chase', from: 112 }, labels: ['A321neo'],
    b: `<p>The descent begins at constant <b>Mach .78</b>. The air gets denser, so the CAS rises: 264 kt at FL350, 300 kt at about <b>FL${Math.round(XO.xo / 100)}</b>. From there the crew keeps <b>300 kt CAS</b>, and the Mach number falls. Now: <b><span data-v="spd"></span></b>, rate <b><span data-v="vs"></span></b>.</p>
<ul><li>In the Mach part the TAS rises a little, in the CAS part it falls all the time.</li><li>The rate is highest in the Mach part, about 3,000 ft/min, and then lower.</li><li>Below the changeover the falling TAS gives back speed energy: the path gets flatter.</li></ul>`,
    acts: [['from:108', 'Mach part'], ['from:92', 'At the changeover'], ['from:70', 'CAS part'], ['view:chase', 'Behind'], ['view:side', 'Side']],
    x: 'Descent at constant Mach: CAS and TAS increase. Descent at constant CAS: TAS and Mach decrease.',
    q: { q: 'Descent at constant CAS in the ISA. What happens to TAS and Mach number?', a: ['Both decrease', 'Both increase', 'TAS increases, Mach decreases', 'Both stay constant'], c: 0, why: 'Denser air: less TAS for the same CAS. The Mach number falls even more, because the speed of sound rises as well.' } },
  { t: 'Fast is steep', s: 'Descent speed and distance',
    set: { cas: 340, view: 'side', from: 112 }, labels: ['Top of descent', '300 kt'],
    b: `<p>All with idle thrust. At <b>340 kt</b> the drag is much higher: a steep path, TOD at <b>${TD({ cas: 340 })} NM</b>. At <b>260 kt</b> the aircraft glides better: TOD at <b>${TD({ cas: 260 })} NM</b>. The white gem marks the TOD for 300 kt.</p>
<ul><li>Fast: longer in cruise, less time, more fuel.</li><li>Slow: idle for longer, less fuel, more time.</li><li>Airlines balance the two with the <b>cost index</b>. A high index means a fast descent and a late TOD.</li></ul>`,
    acts: [['cas:260', '260 kt'], ['cas:300', '300 kt'], ['cas:340', '340 kt'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'The flattest glide is at the speed for minimum drag (best L/D). Every speed above it makes the idle descent steeper.',
    q: { q: 'ATC asks for a high descent speed. When do you start down, compared with the normal TOD?', a: ['Later', 'Earlier', 'At the same point', 'As soon as possible'], c: 0, why: 'High speed means high drag and a steep idle path, so you need less distance.' } },
  { t: 'Heavy glides further', s: 'Weight and engine anti-ice',
    set: { m: 77, view: 'side', from: 118 }, labels: ['Top of descent', '70 t'],
    b: `<p>It sounds wrong, but at the same speed the heavy aircraft needs <b>more</b> distance: 77 t start at <b>${TD({ m: 77 })} NM</b>, 58 t only at <b>${TD({ m: 58 })} NM</b>. At 300 kt the heavy one is closer to its best glide speed.</p>
<ul><li>«Light aircraft drop, heavy aircraft glide.»</li><li><b>Engine anti-ice</b> needs a higher idle. More thrust, flatter path: with 70 t the TOD moves from ${T0} to <b>${TD({ ai: 1 })} NM</b>.</li><li>Heavy aircraft also take longer to slow down.</li></ul>`,
    acts: [['m:58', '58 t'], ['m:70', '70 t'], ['m:77', '77 t'], ['ai:1', 'Anti-ice on'], ['ai:0', 'Anti-ice off'], ['view:side', 'Side']],
    x: 'The best glide ratio does not depend on the weight. The speed for it does. At one fixed speed above it, more weight means a flatter path.',
    q: { q: 'Same Mach and CAS, idle thrust. Which aircraft needs the shortest distance to descend?', a: ['The lightest one', 'The heaviest one', 'All the same', 'The one with anti-ice on'], c: 0, why: 'The lightest one flies furthest above its best glide speed, so it has the steepest path.' } },
  { g: 'Off the path' },
  { t: 'Too high', s: 'Three ways to lose energy',
    set: { tod: 98, high: 'none', view: 'side', from: 104 }, labels: ['A321neo', 'Path'],
    b: `<p>The clearance came 10 NM late. You are above the path: <b><span data-v="dev"></span></b>. Height and speed are both <b>energy</b>, and it has to go somewhere.</p>
<ul><li><b>Speedbrakes</b>: more drag at the same speed. Works at once, best at high speed.</li><li><b>Speed up</b> to 335 kt: more drag, steeper path. But you must slow down again later, and that costs miles.</li><li><b>More track miles</b>: ask ATC. The gear, below its limit speed, is the strongest brake.</li><li>Result now: <b><span data-v="res"></span></b>.</li></ul>`,
    acts: [['high:none', 'No action'], ['high:sb', 'Speedbrakes'], ['high:fast', 'Only faster'], ['high:both', 'Both'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Act early and high up. At 30 NM a mistake of 3,000 ft is a problem, at 100 NM it is easy.',
    q: { q: 'You are 4,000 ft high at 40 NM and accelerate without speedbrakes. What must you not forget?', a: ['You need extra distance to slow down again', 'The CAS falls by itself', 'The path gets flatter', 'The anti-ice must be on'], c: 0, why: 'The speed is stored energy. It has to be removed before the approach.' } },
  { t: 'Too low', s: 'Sent down early by ATC',
    set: { tod: 140, low: 'vs', view: 'side', from: 145 }, labels: ['A321neo', 'Path'],
    b: `<p>ATC sends you down at 140 NM, more than 30 NM too early. With <b>1,000 ft/min</b> you descend gently until you meet the green path, and then go to idle. Deviation: <b><span data-v="dev"></span></b>.</p>
<ul><li>Extra fuel against the ideal descent: <b>${FUELT({ tod: 140, low: 'vs' })}</b>.</li><li>Going down at idle at once and flying level low down: <b>${FUELT({ tod: 140, low: 'lvl' })}</b>.</li><li>Jet engines are thirsty in dense air. So stay high for as long as you can.</li></ul>`,
    acts: [['low:vs', '1,000 ft/min'], ['low:lvl', 'Idle, then level'], ['tod:140', 'At 140 NM'], ['tod:auto', `At ${T0} NM`], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: '«When ready, descend» lets you choose the TOD. «Descend» means now. Many operators then accept about 1,000 ft/min at first. If ATC needs more, they give a rate.',
    q: { q: 'You must leave FL350 40 NM before your TOD. Which way uses the least fuel?', a: ['A small rate until you reach the calculated path', 'Idle at once, then level at 4,000 ft', 'A fast descent with speedbrakes', 'Idle at once, then level at FL100'], c: 0, why: 'You stay high for longer, where the engines use less fuel per mile.' } },
  { t: 'The mountains below', s: 'Early can also be too low',
    set: { tod: 140, low: 'lvl', min: true, view: 'side', from: 145 }, labels: ['Minimum altitude', 'A321neo'],
    b: `<p>The orange steps are the <b>minimum altitudes</b> over the real Alps. The normal descent stays above them. The early idle descent does not: at <b>${minHit.d} NM</b> it would pass ${f100(minHit.h)} ft, but ${fmt(minHit.m)} ft are needed. Red path: too low.</p>
<ul><li>In this model: 1,000 ft above the highest point within 5 NM, or 2,000 ft if the terrain is above 5,000 ft.</li><li>Compare with 1,000 ft/min from the same place.</li><li>Before you accept an early descent, read the minimum altitude ahead.</li></ul>`,
    acts: [['low:lvl', 'Idle at once'], ['low:vs', '1,000 ft/min'], ['tod:140', 'At 140 NM'], ['tod:auto', `At ${T0} NM`], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'A descent clearance from ATC does not free you from checking the terrain, except under radar vectors, where the controller is responsible for terrain clearance.',
    q: { q: 'Your idle path would cross a segment with MEA 13,700 ft at 12,900 ft. What do you do?', a: ['Descend later or level off above 13,700 ft', 'Continue, idle has priority', 'Use speedbrakes', 'Set 1013 hPa'], c: 0, why: 'The minimum altitude comes before the ideal path.' } },
  { t: 'The short cut', s: `${SAVED} miles disappear`,
    set: { cut: 1, high: 'none', view: 'top', from: 95 }, labels: ['RIVEK', 'WOLHU', 'Zurich'],
    b: `<p>At RIVEK the controller says: «direct to the final approach.» You save <b>${SAVED} NM</b>. Your height stays the same, but it now has to go in fewer miles. ${SAVED} NM × 300 = <b>${fmt(SAVED * 300)} ft too high</b>, in one second.</p>
<ul><li>Deviation: <b><span data-v="dev"></span></b>. Result: <b><span data-v="res"></span></b>.</li><li>Accept only if you can lose the height. You may say no, or ask for more miles.</li><li>The new line crosses other mountains: check its minimum altitudes too.</li><li>Think ahead: if a short cut is likely here, be ready with the speedbrakes.</li></ul>`,
    acts: [['cut:1', 'Take the short cut'], ['cut:0', 'Planned route'], ['high:none', 'No action'], ['high:sb', 'Speedbrakes'], ['view:side', 'Side'], ['view:top', 'From above']],
    x: 'Fewer miles = too high. More miles, for example vectors or a holding = too low. 1 NM is worth 300 ft.',
    q: { q: 'Radar vectors add 10 NM to your route while you are on the path. Where are you now?', a: ['About 3,000 ft low', 'About 3,000 ft high', 'Still on the path', 'About 300 ft low'], c: 0, why: '10 NM × 300 ft. There are more miles left than the height needs.' } },
  { t: 'Altitude windows', s: 'At or above, at or below',
    set: { wins: 'KEMBO<150,LUMIS>80', view: 'mid', from: 66 }, labels: ['KEMBO', 'LUMIS'],
    b: `<p>Arrivals have limits at certain points. The red walls show the forbidden side: <b>KEMBO at or below FL150</b>, <b>LUMIS at or above 8,000 ft</b>. The path has to go under the first wall and over the second one. Now: <b><span data-v="wins"></span></b>.</p>
<ul><li>Late TOD: you hit the wall at KEMBO.</li><li>Early and low: you hit the one at LUMIS.</li><li>On a chart: a line <b>above</b> the number means at or below, a line <b>below</b> it means at or above, both mean exactly.</li></ul>`,
    acts: [['tod:auto', `TOD at ${T0} NM`], ['tod:95', 'Late: 95 NM'], ['early:130', 'Early, idle'], ['view:mid', 'Last 70 NM'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Check each window with distance × 300 before the TOD. The FMS shifts the TOD forward if a window is below the ideal path.',
    q: { q: 'KEMBO is 45 NM before touchdown, limit «at or below FL120». The ideal path crosses it at 13,700 ft. What follows?', a: ['The descent has to begin earlier', 'The descent has to begin later', 'Nothing', 'You need a higher speed below FL100'], c: 0, why: 'To be lower at KEMBO, you must start down further out.' } },
  { g: 'The last miles' },
  { t: 'Meet the glide path from below', s: '4,000 ft, then 3 degrees',
    set: { view: 'final', from: 15, gpv: true, falseGp: true, rate: 5 }, labels: ['Glide path', 'False glide path'],
    b: `<p>At 4,000 ft the aircraft flies level until the glide path comes down to it, <b>${DGP.toFixed(1)} NM</b> before the runway. Check: ${DGP.toFixed(1)} × 318 = 2,560 ft, plus 50 ft over the threshold and 1,388 ft elevation = <b>4,000 ft</b>.</p>
<ul><li>The antenna also produces <b>false glide paths</b> at steeper angles, for example near 6° and 9°. They lie above the real one.</li><li>From below you meet the real one first. From above you may catch a false one.</li><li>So always compare height and distance: <b>3 NM = about 1,000 ft</b> above the runway.</li></ul>`,
    acts: [['from:15', 'From 15 NM'], ['from:9.5', 'At the intercept'], ['view:final', 'Final'], ['view:chase', 'Behind'], ['false:1', 'Show the false path'], ['false:0', 'Hide it']],
    x: 'Height above the threshold ≈ distance in NM × 300 (exactly 318) + 50 ft.',
    q: { q: 'Established on a 3° glide path at 6 NM. The altimeter shows 3,300 ft, elevation 1,400 ft. What do you expect (300 ft per NM)?', a: ['About 3,200 ft: it fits', 'About 1,800 ft: much too high', 'About 5,400 ft: too low', 'It cannot be checked'], c: 0, why: '6 × 300 + 1,400 = 3,200 ft. With 318 ft per NM and the 50 ft it is exactly 3,360 ft.' } },
  { t: 'Stable at 1,000 feet', s: 'The gate decides',
    set: { tod: 98, high: 'none', view: 'final', from: 18, gpv: true, rate: 5 }, labels: ['Gate 1,000 ft', 'A321neo'],
    b: `<p>All the planning ends at one gate: <b>1,000 ft</b> above the runway, about 3 NM out. In cloud you must be stabilised here: on the path, landing configuration, approach speed, rate as planned. Result of this flight: <b><span data-v="res"></span></b>.</p>
<ul><li>At the gate: <b><span data-v="gate"></span></b>.</li><li>In visual conditions many operators use 500 ft.</li><li>Not stable: <b>go around</b>. The mistake was made 100 miles earlier.</li></ul>`,
    acts: [['tod:98', 'Late TOD, 98 NM'], ['tod:auto', `TOD at ${T0} NM`], ['high:none', 'No action'], ['high:sb', 'Speedbrakes in time'], ['from:18', 'Again'], ['view:final', 'Final']],
    x: 'Rate above 1,000 ft/min on final is a classic sign of an unstable approach. At 140 kt on 3° you expect 700 ft/min.',
    q: { q: 'In IMC at 1,000 ft: on the path, but 40 kt too fast and flaps not set. What do you do?', a: ['Go around', 'Continue, the speed will fall', 'Extend the speedbrakes until touchdown', 'Descend below the path'], c: 0, why: 'All conditions have to be met at the gate, not just one.' } },
  { t: 'Plan it completely', s: 'Your sum before every descent',
    set: { fl: 370, w: 40, tw: 40, view: 'side', from: 134 }, labels: ['Top of descent', 'Zurich'],
    b: `<p>FL370, runway elevation 1,400 ft, average tailwind 25 kt. Work it out first, then look at the picture:</p>
<ol><li>Height: 37,000 − 1,400 = 35,600 ft. × 3 = <b>107 NM</b>.</li><li>Speed: from 300 to 190 kt = 110 kt: <b>+ 11 NM</b>.</li><li>Wind: 25 kt of 40 kt = 6 % of 107: <b>+ 7 NM</b>.</li></ol>
<ul><li>Total <b>125 NM</b>. The model says <b>${TD({ fl: 370, w: 40 })} NM</b>. The rule keeps a small margin on the safe side.</li><li>On the way: distance × 300, 5 × groundspeed, stable at 1,000 ft.</li><li>Now fly it yourself in the tab <b>Fly</b>.</li></ul>`,
    acts: [['view:side', 'Side'], ['view:over', 'Overview'], ['view:chase', 'Behind'], ['view:mid', 'Last 70 NM'], ['from:134', 'Again'], ['view:final', 'Final']],
    x: 'Write the parts below each other: height, speed, wind. The usual wrong answers leave out exactly one of them.',
    q: { q: 'FL390, elevation 3,000 ft, reduce by 100 kt, no wind. TOD with 3 NM per 1,000 ft and 1 NM per 10 kt?', a: ['118 NM', '108 NM', '127 NM', '98 NM'], c: 0, why: '36 × 3 = 108 NM, plus 10 NM = 118 NM.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'sinkflug', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const devTxt = v => Math.abs(v) < 60 ? 'on the path' : f50(Math.abs(v)) + ' ft ' + (v > 0 ? 'high' : 'low');
const resTxt = () => { if (S.mode !== 'idle') return '–'; const g = FL.gate; return FL.go ? (g && g.dh > 130 ? 'too high, go-around' : 'too fast, go-around') : 'stable, landing'; };
const spdTxt = a => a.h > crossover(S.mode === 'game' ? GAME.c.cas : S.cas, AC.mach) - 100 ? 'M .' + String(Math.round(casM(a.cas, a.h) * 100)).padStart(2, '0') + ', ' + Math.round(a.cas) + ' kt CAS' : Math.round(a.cas) + ' kt CAS, M .' + String(Math.round(casM(a.cas, a.h) * 100)).padStart(2, '0');
function lesVal(k) {
  const a = S.ac, o = FL.o, tan = Math.tan(S.ang * DEG), geoD = FL.pr.tod - (o.at || 0);
  switch (k) {
    case 'res': return resTxt(); case 'dev': return a.ph === 'crz' && a.d > FL.o.tod ? 'still in cruise' : devTxt(a.dh); case 'd': return Math.max(0, a.d).toFixed(0) + ' NM'; case 'h': return altS(a.h); case 'need3': return f100(Math.max(0, a.d) * 300 + ELEV) + ' ft';
    case 'cas': return Math.round(a.cas) + ' kt'; case 'spd': return spdTxt(a); case 'vs': return f50(Math.abs(a.vs)) + ' ft/min'; case 'gs': return Math.round(S.gs) + ' kt'; case 'ang': return S.ang + '°'; case 'dist': return Math.round(geoD) + ' NM'; case 'fl': return 'FL' + S.fl;
    case 'calc': return `${(S.fl * 100 - S.alt) / 1000} × 3 = ${Math.round((S.fl * 100 - S.alt) / 1000 * 3)} NM`; case 'r5': return fmt(S.gs * 5) + ' ft/min'; case 'rx': return f10(rodOf(S.gs, S.ang)) + ' ft/min'; case 'ftnm': return Math.round(ftNm(S.ang)) + ' ft per NM'; case 'pct': return (tan * 100).toFixed(1) + ' %';
    case 'vs0': return fmt(S.vs) + ' ft/min'; case 'tmin': return +((S.fl * 100 - S.alt) / S.vs).toFixed(1) + ' min';
    case 'atwin': { const w = WINS[0]; return w ? altS(hAtD(w.d)) : '–'; } case 'winok': { const w = WINS[0]; return w ? (winOk(w) ? 'clearance met' : 'too high') : '–'; } case 'wins': return WINS.map(w => w.id + (winOk(w) ? ' ✓' : w.op === '<' ? ' too high' : ' too low')).join(', ');
    case 'gate': { const g = FL.gate; return g ? `${Math.abs(g.dh) < 60 ? 'on the glide path' : f50(Math.abs(g.dh)) + ' ft ' + (g.dh > 0 ? 'high' : 'low')}, ${Math.round(g.cas)} kt` : '–'; }
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = String(lesVal(e.dataset.v)); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); Object.assign(S, DEF); for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  startAt(s.from || 120); go(s.view || 'side'); syncUi();
}
// d: NM bis zur Schwelle, ab denen gespielt wird
function startAt(d) { flight(); if (S.mode === 'game') return; S.from = d; S.t = clamp(tAt(d), 0, Math.max(0, flEnd() - 1)); S.wait = 0; S.said = {}; callT = 0; acUpdate(); }
// Ein Wert geändert: Flug neu rechnen; der Anfang bleibt vor dem TOD, damit die Wirkung zu sehen ist
function re(k, v) { S[k] = v; flight(); const near = S.view === 'final' || S.view === 'mid'; startAt(near || k === 'cut' || S.cut ? S.from : Math.max(FL.pr.tod, todD(FL)) + 5); S.play = true; }
// Knöpfe: «view:…», «from:NM», «tod:auto|NM», «early:NM» (Leerlauf zu früh), «wind:kt» (geplant und echt), «tw|cas|m|ai|fl|ang|gs|vs|alt:…», «high|low:…», «cut:0|1», «false:0|1»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'from') { startAt(n); S.play = true; go(S.view); } else if (k === 'tod') { S.low = S.wins ? 'vs' : S.low; re('tod', v === 'auto' ? 'auto' : n); } else if (k === 'early') { S.low = 'lvl'; re('tod', n); } else if (k === 'wind') { S.w = n; re('tw', n); }
  else if (k === 'false') S.falseGp = n === 1; else if (k === 'high' || k === 'low') re(k, v); else re(k, n);
  if (!['from', 'false'].includes(k) && S.view !== 'final') go(S.view);
  syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v; if (k === 'view' || k === 'high' || k === 'low') return S[k] === v; if (k === 'tod') return String(S.tod) === v; if (k === 'early') return S.tod === n; if (k === 'wind') return S.tw === n; if (k === 'false') return S.falseGp === (n === 1); if (k === 'from') return S.from === n; return S[k] === n;
}
