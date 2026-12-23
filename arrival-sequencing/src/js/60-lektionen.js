// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Verkehr, Staffelung, Wind, Methode, Zeit und Ansicht ein. Laufende Werte
// über <span data-v="…">. Quellen: (EU) 2017/373 Part-ATS (Staffelung, Geschwindigkeit, Reihenfolge, EAT), ICAO Doc 4444, Eurocontrol
// «Point Merge» und «AMAN», NATS «Time Based Separation».
const sw = (k, t) => `<b class="c-${k}">${t}</b>`, dv = k => `<b><span data-v="${k}"></span></b>`, CURVE = '<canvas class="scr chart" data-c="queue" role="img" aria-label="Aircraft that want to land and aircraft that have landed, over time"></canvas>';
const WTBL = `<table class="res wk"><tr><th>Ahead ↓ Behind →</th><th>Heavy</th><th>Medium</th><th>Light</th></tr>${[['J', 'Super'], ['H', 'Heavy'], ['M', 'Medium']].map(([k, n]) => `<tr><td>${n}</td>${['H', 'M', 'L'].map(b => `<td>${WAKE[k][b] ? WAKE[k][b] + ' NM' : '–'}</td>`).join('')}</tr>`).join('')}</table>`;
const LESSONS = [
  { g: 'The queue' },
  { t: 'Three streams, one runway', s: 'What the approach controller does',
    set: { dem: 40, view: 'over', from: 1500 }, labels: ['BELIX', 'SOLVA', 'KORUM'],
    b: `<p>Aircraft come from three sides: from the ${sw('E', 'east')}, the ${sw('S', 'south')} and the ${sw('W', 'west')}. All of them want runway 14. Somebody has to make <b>one line</b> out of three.</p><p>The yellow line is the way one aircraft still has to fly. The number on each aircraft is its place in the line.</p>
<ul><li>In the picture now: ${dv('nac')} aircraft.</li><li>The next one lands in ${dv('next')}.</li><li>Tap an aircraft to see its way.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:final', 'Final approach'], ['view:chase', 'Behind'], ['view:scope', 'Controller’s screen'], ['view:aman', 'Arrival manager']],
    x: 'Approach control puts arriving aircraft in sequence. An aircraft can only be cleared for the approach when the required spacing to the one ahead is certain.',
    q: { q: 'Which unit normally builds the landing sequence of a busy airport?', a: ['Approach control', 'Ground control', 'The flight information service', 'The apron office'], c: 0, why: 'Area control delivers the streams, approach control merges them, the tower gives the landing clearance.' } },
  { t: 'How many can land?', s: 'Speed divided by spacing',
    set: { dem: 46, view: 'final', from: 1500, fk: 'final' }, labels: [],
    b: `<p>The green bars show the distance between two aircraft on final. The smallest one allowed here is ${dv('sep')}.</p>
<ul><li>Landings per hour ≈ <b>ground speed ÷ spacing</b>. At 138 kt and 3 NM: 138 ÷ 3 = <b>46</b>.</li><li>With the spacing chosen here the runway takes ${dv('cap')} per hour at best.</li><li>Every mile more costs many landings.</li></ul>`,
    acts: [['sep:2.5', '2.5 NM'], ['sep:3', '3 NM'], ['sep:4', '4 NM'], ['sep:6', '6 NM'], ['view:final', 'Side view'], ['view:scope', 'Screen']],
    x: 'Landing rate = ground speed on final ÷ spacing. Example: 150 kt ÷ 5 NM = 30 per hour, one every 2 minutes.',
    q: { q: 'Ground speed on final 120 kt, spacing 4 NM. How many landings per hour?', a: ['30', '40', '24', '48'], c: 0, why: '120 ÷ 4 = 30 per hour, one every 2 minutes.' } },
  { t: 'The queue grows', s: 'A little too much is a lot',
    set: { dem: 50, prof: 'rush', view: 'over', from: 1300 }, labels: [],
    b: `<p>For 35 minutes ${dv('dem')} aircraft per hour want to land. The runway takes ${dv('cap')}. The rest is left over, and the line in the air gets longer and longer.</p>${CURVE}
<ul><li><b>Orange</b>: aircraft that would have landed if they were alone. <b>Blue</b>: aircraft that did land.</li><li>The shaded area is the delay. Longest delay: ${dv('max')}.</li><li>The rush ends, but the queue goes on. It only shrinks as fast as there are free places.</li></ul>`,
    acts: [['dem:40', '40 per hour'], ['dem:50', '50 per hour'], ['dem:60', '60 per hour'], ['from:900', 'Start of the rush'], ['from:2100', 'End of the rush'], ['view:aman', 'Arrival manager']],
    x: 'If demand is higher than capacity, the delay grows for every new aircraft, not only for the ones too many.',
    q: { q: '48 aircraft per hour want to land, 40 can. How many are waiting after 30 minutes?', a: ['About 4', 'About 8', 'About 2', 'None'], c: 0, why: '8 too many per hour, so 4 after half an hour. The next one waits 4 × 90 s = 6 minutes.' } },
  { t: 'Bunches make delay', s: 'Even when the runway is big enough',
    set: { dem: 44, view: 'aman', from: 900 },
    b: `<p>Now ${dv('dem')} per hour want to land and ${dv('cap')} could. That should work, but there is still delay: ${dv('avg')} on average, ${dv('max')} at most.</p><p>The dots on the left show when each aircraft would land <b>if it were alone</b>. They come in <b>bunches</b>. The runway cannot take two at once, so the lines fan out.</p>
<ul><li>Lower demand: the lines become level.</li><li>Close to capacity one small gap or bunch is enough to start a queue.</li></ul>`,
    acts: [['dem:28', '28 per hour'], ['dem:36', '36 per hour'], ['dem:44', '44 per hour'], ['view:aman', 'Arrival manager'], ['view:over', 'Overview']],
    x: 'Airports do not plan 100 % of the possible landings. They keep a reserve, because aircraft never arrive evenly.',
    q: { q: 'Demand is a little below capacity. Why do some aircraft still have to wait?', a: ['They do not arrive evenly', 'The runway is too short', 'The glide path is too steep', 'They have different callsigns'], c: 0, why: 'A free place on the runway cannot be saved for later. Bunches wait, gaps are lost.' } },
  { g: 'Spacing' },
  { t: '3 miles, or 2.5', s: 'The radar minimum on final',
    set: { dem: 48, view: 'final', from: 1700, sep: 2.5, fk: 'final' }, labels: [],
    b: `<p>With radar the normal minimum is <b>5 NM</b>. Near an airport the authority can approve <b>3 NM</b>. On final, inside <b>10 NM</b>, even <b>2.5 NM</b> is possible.</p>
<ul><li>The average time on the runway is proven to be <b>50 s or less</b>.</li><li>Braking action is good, no snow or slush.</li><li>The radar picture is renewed every <b>5 s</b> or faster.</li><li>The controller sees the runway and its exits.</li><li><b>No wake turbulence minimum</b> applies between the two.</li></ul>`,
    acts: [['sep:2.5', '2.5 NM'], ['sep:3', '3 NM'], ['view:final', 'Side view'], ['view:chase', 'Behind']],
    x: '2.5 NM: same final track, within 10 NM of the threshold, runway occupancy 50 s or less. If a wake minimum applies, the wake minimum counts.',
    q: { q: 'Which condition is NOT needed for 2.5 NM on final?', a: ['Both aircraft are Heavy', 'Runway occupancy 50 s or less', 'Good braking action', 'Radar update of 5 s or faster'], c: 0, why: 'Heavy behind Heavy needs 4 NM because of wake turbulence, so 2.5 NM is out.' } },
  { t: 'Who follows whom?', s: 'Wake turbulence decides',
    set: { dem: 36, mix: 'all', view: 'final', from: 'wake', wake: true, fk: 'heavy' }, labels: [],
    b: `<p>Behind a big aircraft two vortices sink and drift. The coloured ribbons show them. A smaller aircraft must stay far behind.</p>${WTBL}
<ul><li>A dash means: only the radar minimum.</li><li>This one needs ${dv('req')} behind the ${dv('lead')}. It has ${dv('nm')}.</li></ul>`,
    acts: [['mix:m', 'Only Medium'], ['mix:mix', 'With Heavies'], ['mix:all', 'Everything'], ['pick:heavy', 'Next wake pair'], ['view:chase', 'Behind'], ['view:final', 'Side view']],
    x: 'Radar distances: Heavy–Heavy 4, Heavy–Medium 5, Heavy–Light 6, Medium–Light 5 NM. Super–Medium 7, Super–Light 8. Super–Heavy: EU 6 NM, ICAO Doc 4444 5 NM in the latest text. Newer systems with groups A to G use smaller values.',
    q: { q: 'A Light follows a Medium on final. Wake turbulence radar minimum?', a: ['5 NM', '3 NM', '4 NM', '6 NM'], c: 0, why: 'Medium ahead of Light: 5 NM.' } },
  { t: 'It shrinks at the end', s: 'Compression',
    set: { dem: 48, view: 'final', from: 1700, rate: 4, fk: 'final' }, labels: [],
    b: `<p>All aircraft fly <b>160 kt until 4 NM</b>. Then each one slows down to its landing speed. The leader does it first, so the one behind <b>catches up</b>.</p>
<ul><li>Watch the bar of the pair that is about to land. It gets shorter in the last miles.</li><li>The controller knows this and starts with more: 3.5 NM at 10 NM becomes 3 NM at the runway.</li><li>If you slow down early without a word, the one behind you gets too close.</li></ul>`,
    acts: [['from:1700', 'Watch again'], ['rate:1', 'Real time'], ['rate:4', 'Time × 4'], ['view:final', 'Side view'], ['view:scope', 'Screen']],
    x: '20 kt difference for 3 minutes = 1 NM. Keep the assigned speed exactly, and say so if you cannot.',
    q: { q: 'The follower is 30 kt faster than the leader for 2 minutes. How much does the spacing shrink?', a: ['1 NM', '2 NM', '0.5 NM', '3 NM'], c: 0, why: '30 kt = 0.5 NM per minute, so 1 NM in 2 minutes.' } },
  { t: 'Strong headwind', s: 'Fewer landings with the same miles',
    set: { dem: 34, mix: 'mix', wind: 40, view: 'final', from: 2000, fk: 'final' }, labels: [],
    b: `<p>The headwind on final is ${dv('wind')}. The aircraft fly just as fast through the air, but slower over the ground. The miles stay the same, so each gap takes <b>more time</b>.</p>
<ul><li>Possible landings now: ${dv('cap')} per hour.</li><li><b>Time-based separation</b>: the wake gap is kept in seconds instead of miles. Wind breaks up the vortices sooner, so this is safe.</li><li>The system shows the controller the right distance for every pair.</li></ul>`,
    acts: [['wind:0', 'No wind'], ['wind:20', '20 kt'], ['wind:40', '40 kt'], ['tbs:0', 'By distance'], ['tbs:1', 'By time'], ['view:over', 'Overview']],
    x: 'Fixed distance + headwind = lower landing rate. London Heathrow has used time-based separation since 2015: before it, 40 landings per hour fell to about 32 on windy days.',
    q: { q: 'Why does a strong headwind reduce the landing rate?', a: ['Ground speed is lower, so the same distance takes longer', 'The aircraft need a longer runway', 'The glide path becomes steeper', 'Wake turbulence gets stronger'], c: 0, why: '3 NM take 77 s at 140 kt ground speed, but 108 s at 100 kt.' } },
  { g: 'The order' },
  { t: 'First come, first served', s: 'With exceptions',
    set: { dem: 42, ev: 'emg', view: 'aman', from: 'emg-700', fk: 'emg' },
    b: `<p>Normally the order follows the time over the fix. But one aircraft here, marked <b>!</b>, has an engine failure. It lands as if it were alone. The others make room and wait longer.</p>
<ul><li>First: aircraft that may have to land for <b>safety</b> reasons, such as engine failure or low fuel.</li><li>Second: <b>hospital</b> aircraft and flights with sick or badly injured people.</li><li>Third: aircraft in <b>search and rescue</b>.</li></ul>`,
    acts: [['ev:', 'Without emergency'], ['ev:emg', 'With emergency'], ['view:aman', 'Arrival manager'], ['view:over', 'Overview'], ['view:chase', 'Behind it']],
    x: 'Priority: safety first, then hospital and medical flights, then search and rescue, then others set by the authority. Not in the list: airline, size, delay.',
    q: { q: 'Which arriving aircraft has priority over the others?', a: ['One with a seriously ill person on board', 'One with 400 passengers', 'One that is 40 minutes late', 'One from the home airline'], c: 0, why: 'Medical flights rank directly after aircraft with a safety problem.' } },
  { t: 'A better order', s: 'Fewer changes from Heavy to Medium',
    set: { dem: 42, mix: 'hv', view: 'aman', from: 1800 },
    b: `<p>Half of the aircraft are Heavy. Each time a Medium follows a Heavy, it needs 5 NM. In the order they arrive, this happens all the time.</p>
<ul><li>Now: average delay ${dv('avg')}, longest ${dv('max')}.</li><li>The computer may move an aircraft up or down by at most <b>three places</b>. It puts Heavies together and Mediums together.</li><li>The gain grows with the queue. Nobody may be pushed back again and again.</li></ul>`,
    acts: [['order:fcfs', 'First come, first served'], ['order:opt', 'Better order'], ['view:aman', 'Arrival manager'], ['view:final', 'Final approach']],
    x: 'Heavy, Heavy, Medium, Medium needs less time than Heavy, Medium, Heavy, Medium.',
    q: { q: 'Two Heavies (H) and two Mediums (M) want to land. Which order is the fastest?', a: ['M M H H', 'H M H M', 'H M M H', 'M H M H'], c: 0, why: 'M M H H never has a Medium behind a Heavy, so no 5 NM gap.' } },
  { t: 'The arrival manager', s: 'L4 means: lose four minutes',
    set: { dem: 50, view: 'aman', from: 1500 },
    b: `<p>A computer, the <b>arrival manager (AMAN)</b>, plans every landing long before. Time runs from the bottom, <b>now</b>, to the top.</p><p>Left dot: the landing time without other traffic. Right: the planned time. <b>L4</b> = 4 minutes to lose. The number falls while the aircraft loses the time.</p>
<ul><li>The system only advises. The controllers choose how the time is lost.</li><li>Tap a line, then look at the aircraft in the picture.</li></ul>`,
    acts: [['view:aman', 'Arrival manager'], ['view:over', 'Overview'], ['view:scope', 'Controller’s screen'], ['pick:in', 'One that must lose time']],
    x: 'AMAN = arrival manager: sequence, planned times, time to lose (L) or to gain (G). A decision aid, not a clearance.',
    q: { q: 'What does an arrival manager give the controller?', a: ['A planned sequence with time to lose or gain', 'The landing clearance', 'The position of all aircraft', 'The wind at the runway'], c: 0, why: 'It plans order and times. The controller decides on speed, vectors or holding.' } },
  { g: 'Losing time' },
  { t: 'Slow down early', s: 'The cheapest minutes',
    set: { dem: 46, view: 'over', from: 1500, fk: 'in' }, labels: [],
    b: `<p>The first tool is <b>speed</b>. Far out a small reduction is enough. This aircraft flies ${dv('gs')} and still has ${dv('rem')} to lose.</p>
<ul><li>At and above FL250: steps of <b>0.01 Mach</b>. Below: steps of <b>10 kt IAS</b>.</li><li>On intermediate and final approach not more than <b>± 20 kt</b>.</li><li>No speed control inside <b>4 NM</b> from the threshold, and none in a holding pattern.</li></ul><p>Speed alone gives a few minutes at most. Lost by speed here: ${dv('pspd')} of all delay.</p>`,
    acts: [['spd:1', 'Speed used'], ['spd:0', 'Speed not used'], ['view:over', 'Overview'], ['view:chase', 'Behind'], ['view:aman', 'Arrival manager']],
    x: 'Speed control: FL250 and above 0.01 Mach, below 10 kt IAS, approach ± 20 kt, not after 4 NM final, not in a hold.',
    q: { q: 'An aircraft is 3 NM from the threshold. May ATC ask it to reduce to 140 kt?', a: ['No, speed control ends at 4 NM', 'Yes, if it is a Medium', 'Yes, by up to 20 kt', 'Only with radar'], c: 0, why: 'After 4 NM the crew flies its own landing speed.' } },
  { t: 'A longer way', s: 'Radar vectors',
    set: { dem: 50, view: 'top', from: 2400, fk: 'dw' }, labels: [],
    b: `<p>The second tool is the <b>path</b>. The aircraft fly past the airport on the downwind. The controller decides when each one turns to the runway. A later turn makes the way longer, <b>out and back</b>.</p>
<ul><li>One mile later on the downwind = <b>two miles</b> more. At 200 kt that is 36 s.</li><li>The dashed lines show early and late turns. The way still to fly: ${dv('dtg')}.</li><li>With vectors you do not know the length of your path. Ask for the <b>distance from touchdown</b> to plan your descent.</li></ul>`,
    acts: [['dem:34', 'Little traffic'], ['dem:50', 'Much traffic'], ['view:top', 'From above'], ['view:chase', 'Behind'], ['view:scope', 'Controller’s screen']],
    x: 'Path stretching: extra time = 2 × extra distance ÷ ground speed.',
    q: { q: 'The downwind is extended by 5 NM at 200 kt ground speed. How much time does the aircraft lose?', a: ['3 minutes', '1.5 minutes', '5 minutes', '6 minutes'], c: 0, why: '5 NM out and 5 NM back: 10 NM ÷ 200 kt = 3 minutes.' } },
  { t: 'Point merge', s: 'An arc instead of many vectors',
    set: { dem: 50, meth: 'pm', view: 'top', from: 2400, fk: 'dw' }, labels: ['Merge point'],
    b: `<p>The aircraft fly along an <b>arc</b>. Every point of the arc is <b>equally far</b> from the merge point. When the gap is right, the controller says one thing only: direct to the merge point.</p>
<ul><li>The arcs of the three streams lie at different levels.</li><li>One turn and little radio. The crew can follow the route in the FMS.</li><li>Oslo began in 2011, Dublin in 2012. Today many airports use it.</li></ul>`,
    acts: [['meth:pm', 'Point merge'], ['meth:vec', 'Radar vectors'], ['view:top', 'From above'], ['view:over', 'Overview'], ['view:scope', 'Controller’s screen']],
    x: 'Sequencing legs at the same distance from the merge point, then «direct to». The time on the leg is the delay.',
    q: { q: 'Why is the sequencing leg an arc around the merge point?', a: ['The distance to the merge point is always the same', 'The aircraft can climb better', 'It avoids the noise zone', 'It shortens the runway'], c: 0, why: 'So the spacing depends only on when the aircraft turns.' } },
  { t: 'The holding stack', s: 'When speed and path are not enough',
    set: { dem: 44, sep: 4, view: 'hold', from: 'stack', fk: 'stack' }, labels: ['BELIX', 'SOLVA', 'KORUM'],
    b: `<p>Now ${dv('hold')} aircraft are waiting in the holds. They fly the same racetrack above each other, <b>1,000 ft</b> apart.</p>
<ul><li>The <b>lowest</b> leaves first. The others step down one level.</li><li>Standard: <b>right</b> turns, 1 minute outbound up to 14,000 ft, 1.5 minutes above. One round takes about 4 minutes.</li><li>A few aircraft waiting nearby keep the runway busy. An empty stack would leave gaps on final.</li></ul>`,
    acts: [['view:hold', 'Stack'], ['view:over', 'Overview'], ['view:aman', 'Arrival manager'], ['pick:hold', 'Highest aircraft'], ['pick:stack', 'Lowest aircraft']],
    x: 'New aircraft join at the top, the lowest leaves. Vertical separation in the stack: 1,000 ft up to FL290 (FL410 in RVSM airspace).',
    q: { q: 'Four aircraft hold at FL100, 110, 120 and 130. A new one arrives. Which level does it get?', a: ['FL140', 'FL90', 'FL125', 'FL150'], c: 0, why: 'The next free level at the top, 1,000 ft above the highest.' } },
  { t: 'Expected approach time', s: 'The promise of the controller',
    set: { dem: 44, sep: 4, view: 'hold', from: 'stack', fk: 'hold' }, labels: [],
    b: `<p>Whoever waits must know <b>how long</b>. This aircraft leaves the hold in ${dv('exit')} and lands ${dv('late')} later than it would alone.</p>
<ul><li>Delay of <b>10 minutes or more</b>: ATC gives an <b>expected approach time (EAT)</b>, if possible before the descent begins.</li><li>It changes by <b>5 minutes or more</b>: a new time follows.</li><li>Holding of <b>30 minutes or more</b>: the time is sent by the fastest means.</li><li>With the EAT the crew checks the fuel: wait, or divert in time?</li></ul>`,
    acts: [['pick:hold', 'Last in the stack'], ['pick:stack', 'First in the stack'], ['view:hold', 'Stack'], ['view:aman', 'Arrival manager']],
    x: 'EAT from 10 minutes delay, revised at 5 minutes difference. In a radio failure the EAT, if received and acknowledged, tells you when to start the approach.',
    q: { q: 'Your EAT is 14:20. The delay grows and the new time is 14:23. Will ATC send a new EAT?', a: ['Not necessarily, the change is under 5 minutes', 'Yes, every change is sent', 'Yes, from 2 minutes on', 'No, an EAT never changes'], c: 0, why: 'A revision is required at a difference of 5 minutes or more.' } },
  { t: 'Where waiting is cheap', s: 'From the hold back to the gate',
    set: { dem: 50, view: 'over', from: 2400, spd: false, fk: 'dw' }, labels: [],
    b: `<p>Every minute has to be lost <b>somewhere</b>. The place makes the difference.</p><table class="res"><tr><td>Long way at low level</td><td>about 45 kg a minute</td></tr><tr><td>Holding at FL100</td><td>about 38 kg a minute</td></tr><tr><td>Slower in cruise</td><td>a few kg a minute</td></tr><tr><td>At the gate, engines off</td><td>almost nothing</td></tr></table>
<ul><li>All delay in the picture together: ${dv('tot')}. Slower flight: ${dv('spdT')}, longer way: ${dv('strT')}, holding: ${dv('holdT')}.</li><li>If much delay is expected, <b>flow management</b> keeps aircraft on the ground at the departure airport.</li></ul>`,
    acts: [['spd:0', 'Late: way and hold'], ['spd:1', 'Early: speed first'], ['view:over', 'Overview'], ['view:aman', 'Arrival manager']],
    x: 'Order of preference: ground, then cruise speed, then holding high, then low vectors. The fuel values are typical teaching values for an A321neo.',
    q: { q: 'Fog is forecast at the destination for the whole morning. What does flow management do?', a: ['It gives departure slots so aircraft wait on the ground', 'It opens more holds', 'It raises the approach speed', 'It closes the airspace'], c: 0, why: 'Waiting on the ground costs hardly any fuel and keeps the holds free.' } },
  { g: 'When something happens' },
  { t: 'Go-around', s: 'One place lost, one place needed',
    set: { dem: 40, ev: 'ga', view: 'over', from: 'ga-60', fk: 'ga' }, labels: [],
    b: `<p>This aircraft goes around at the runway. Its landing slot is <b>gone</b>. It climbs, turns back to the downwind and needs a <b>second</b> slot. Now: ${dv('phase')}.</p>
<ul><li>The controller opens a gap for it. Everybody after this gap moves back.</li><li>With a full queue one go-around costs the whole line about ${dv('slot')}, for each aircraft behind the gap.</li><li>Still: a go-around is always right if the approach is not stable. Making room is the job of ATC.</li></ul>`,
    acts: [['from:ga-60', 'Watch again'], ['from:ga300', '5 minutes later'], ['from:ga600', '10 minutes later'], ['view:chase', 'Behind'], ['view:aman', 'Arrival manager'], ['view:over', 'Overview']],
    x: 'Causes from the sequence: the one ahead is still on the runway, or the spacing has become too small.',
    q: { q: 'The aircraft ahead is slow to leave the runway. You are at 200 ft without landing clearance. What do you do?', a: ['Go around', 'Land behind it', 'Make an S-turn', 'Hover over the threshold'], c: 0, why: 'No clearance, no landing. ATC will put you back into the sequence.' } },
  { t: 'Ten minutes closed', s: 'And an hour of delay',
    set: { dem: 40, ev: 'close', view: 'over', from: 1650, fk: 'dw' }, labels: ['BELIX', 'SOLVA', 'KORUM'],
    b: `<p>The runway is closed for <b>10 minutes</b> to clear snow. Nobody lands, but new aircraft keep coming. First the paths get long, then the holds fill.</p>${CURVE}
<ul><li>Waiting in the holds now: ${dv('hold')}.</li><li>Longest delay: ${dv('max')}. Even aircraft that arrive long after the opening are late.</li><li>All delay together: ${dv('tot')}.</li></ul>`,
    acts: [['from:1450', 'Before it closes'], ['from:1800', 'Closed'], ['from:2150', 'Open again'], ['from:3000', '15 minutes after'], ['view:aman', 'Arrival manager'], ['view:over', 'Overview']],
    x: 'Recovery time ≈ aircraft waiting ÷ (capacity − demand). If demand is close to capacity it takes very long.',
    q: { q: '8 aircraft are waiting. 44 per hour can land, 36 per hour arrive. How long until the queue is gone?', a: ['1 hour', '15 minutes', '30 minutes', '8 minutes'], c: 0, why: 'Only 44 − 36 = 8 places per hour are free for the queue.' } },
  { t: 'Fog', s: 'Low visibility halves the rate',
    set: { dem: 34, sep: 6, fog: true, view: 'final', from: 2400, fk: 'final' }, labels: [],
    b: `<p>Fog lies on the airport. For automatic landings the ILS signal must be clean, so the runway and its sensitive area have to be <b>empty</b> much earlier. The gaps become about <b>twice as long</b>.</p>
<ul><li>Spacing here ${dv('sep')}: ${dv('cap')} landings per hour instead of 46.</li><li>The same ${dv('dem')} aircraft per hour that were no problem before now fill the holds. Longest delay: ${dv('max')}.</li><li>So fewer aircraft are sent off in the first place: they get slots.</li></ul>`,
    acts: [['sep:3', 'Clear: 3 NM'], ['sep:6', 'Fog: 6 NM'], ['dem:22', '22 per hour'], ['dem:34', '34 per hour'], ['view:over', 'Overview'], ['view:hold', 'Stack']],
    x: 'Low visibility procedures protect the ILS critical and sensitive areas. Bigger spacing, fewer landings, more fuel for holding.',
    q: { q: 'Why is the spacing bigger during low visibility procedures?', a: ['The ILS sensitive area must be free', 'Wake turbulence is stronger in fog', 'The aircraft fly slower', 'Radar does not work in fog'], c: 0, why: 'An aircraft on or near the runway can bend the ILS beam of the next one.' } },
  { t: 'What the crew can do', s: 'You are part of the line',
    set: { dem: 48, view: 'chase', from: 2300, rate: 2, fk: 'dw' }, labels: [],
    b: `<p>You sit in this aircraft. Place in the line: ${dv('pos')}. Still to fly: ${dv('dtg')}, landing in ${dv('land')}.</p>
<ul><li>Fly the assigned speed <b>exactly</b> and turn <b>at once</b> when asked. At 200 kt, 10 seconds late = 0.6 NM.</li><li>Cannot do it? Say so immediately.</li><li>Plan the runway exit and leave quickly. The one behind you is about 75 s away.</li><li>Fuel getting low because of delay? Tell ATC early.</li></ul>`,
    acts: [['view:chase', 'Behind'], ['view:over', 'Overview'], ['view:final', 'Final approach'], ['pick:final', 'One on final']],
    x: '«Minimum fuel»: every change to the clearance may mean landing with less than final reserve fuel. It is information, not priority. «Mayday fuel»: you will land with less than final reserve.',
    q: { q: 'What does «minimum fuel» mean for the sequence?', a: ['No priority, but no more delay is acceptable', 'You land next', 'You must divert', 'ATC declares an emergency'], c: 0, why: 'Only «Mayday, Mayday, Mayday, fuel» is an emergency and gives priority.' } },
  { t: 'Now you', s: 'Build the line yourself',
    set: { dem: 44, view: 'over', from: 1500 }, labels: [],
    b: `<p>In the tab <b>Sequence</b> you are the controller. Eight aircraft come to the downwind. You decide when each one turns.</p>
<ul><li>Turn too early: the gap is too small.</li><li>Turn too late: the runway stands empty.</li><li>The line under each aircraft tells you the gap you would get <b>now</b>.</li><li>Start with radar vectors, then try point merge, then mix in Heavies.</li></ul>`,
    acts: [['tab:sequence', 'Open Sequence'], ['tab:queue', 'Change the traffic'], ['view:over', 'Overview']],
    x: 'Remember the order of thought: spacing needed, time to lose, then the tool: speed, path, hold.',
    q: { q: 'Which list goes from the first tool to the last?', a: ['Speed, longer path, holding', 'Holding, speed, longer path', 'Go-around, holding, speed', 'Longer path, holding, speed'], c: 0, why: 'Speed is cheapest and comes far out, the hold comes when the rest is not enough.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'arrival-sequencing', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const capNow = () => Math.round(capacity({ mix: S.mix, sep: S.sep, wind: S.wind, tbs: S.tbs }));
function lesVal(k) {
  const P = getPlan(), st = P.st, p = focP(), a = p && p.a;
  switch (k) {
    case 'nac': return String(FL.length); case 'next': { const n = P.Q.find(q => q.sta > S.t && !q.ga) || {}; return n.sta ? mmss(n.sta - S.t) + ' min' : 'a while'; } case 'sep': return S.sep + ' NM'; case 'cap': return String(capNow()); case 'dem': return String(S.dem); case 'wind': return S.wind + ' kt';
    case 'avg': return f1(st.avg / 60) + ' min'; case 'max': return minT(st.max); case 'tot': return minT(st.tot); case 'spdT': return minT(st.spd); case 'strT': return minT(st.str); case 'holdT': return minT(st.hold); case 'pspd': return st.tot > 30 ? Math.round(st.spd / st.tot * 100) + ' %' : '0 %';
    case 'hold': return String(SK.reduce((n, s) => n + STK[s].length, 0)); case 'slot': return Math.round(gapS('a321', 'a321', S)) + ' s';
    case 'req': return p && p.q.req ? p.q.req + ' NM' : '–'; case 'lead': return p && p.q.lead ? TYPES[p.q.lead.ty].n : '–'; case 'nm': { const g = p && GP.find(q => q.b.id === p.id); return g ? f1(g.nm) + ' NM' : '–'; }
    case 'gs': return p ? Math.round(p.kt / 10) * 10 + ' kt' : '–'; case 'rem': return p ? mmss(remLose(p)) + ' min' : '–'; case 'dtg': return p ? f1(p.g) + ' NM' : '–'; case 'exit': return p && a.sp && a.sp.hold && S.t < a.tX ? mmss(a.tX - S.t) + ' min' : 'a moment'; case 'late': return p ? minT(p.late) : '–';
    case 'phase': return p ? PHT[p.ph].toLowerCase() : 'landed'; case 'pos': return p ? String(posIn(p)) : '–'; case 'land': return p ? mmss(p.sta - S.t) + ' min' : '–';
  }
  return '';
}
const posIn = p => seqNo(p.sta);
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = String(lesVal(e.dataset.v)); if (e.textContent !== v) e.textContent = v; }); curves(); }
// Nächstes Paar mit Wirbelschleppen-Abstand: Zeitpunkt, zu dem das hintere noch gut 6 NM fliegt
function nextWake(P, t) { const a = P.Q.find(q => q.lead && !q.again && q.req > S.sep && q.sta > t + 200); return a; }
const wakeT = a => a ? a.sta - 160 : 1500;
// Startzeit: Zahl oder «ga-60», «emg-700», «stack» (Zeit mit dem höchsten Stapel), «wake» (Paar mit Wirbelschleppen-Abstand)
function timeOf(f) {
  if (typeof f === 'number' || /^\d+$/.test(f)) return +f; const P = getPlan(), m = /^(ga|emg|stack|wake)(-?\d+)?$/.exec(f); if (!m) return 0; const o = +(m[2] || 0); let b = 1500;
  if (m[1] === 'ga') { const a = P.Q.find(q => q.ga); b = a ? a.sta : 1500; } else if (m[1] === 'emg') { const a = P.Q.find(q => q.prio); b = a ? a.sta : 2200; } else if (m[1] === 'wake') b = wakeT(nextWake(P, 1200)); else { let n = -1; for (let t = 600; t < P.END - 300; t += 20) { const s = stackAt(P, t), q = Math.max(s.E, s.S, s.W) * 10 + s.E + s.S + s.W; if (q > n) { n = q; b = t; } } b += 30; } return Math.max(0, b + o);
}
function startAt(f) { S.from = f; S.t = timeOf(f); getPlan(); fleetStep(); S.foc = 0; refocus(true); }
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); gameOff(); Object.assign(S, DEF); for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n]; callT = 0; startAt(s.from || 0); go(s.view || 'over'); syncUi();
}
const NUM = ['dem', 'sep', 'wind', 'rate'], BOOL = ['tbs', 'spd', 'gapL', 'wake', 'fog', 'play'];
function setFoc(id) { S.foc = id; if (['chase', 'hold'].includes(S.view)) go(S.view); syncUi(); }
// Knöpfe: «view:…», «from:…», «pick:Art», «tab:…», sonst Einstellung:Wert
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); stage.dataset.act = c;
  if (k === 'view') go(v); else if (k === 'tab') { Rahmen.show(v, true); return; } else if (k === 'from') { S.play = true; startAt(v); go(S.view); } else if (k === 'pick') { S.fk = v; const w = v === 'heavy' ? nextWake(getPlan(), S.t) : null; if (w) { S.t = wakeT(w); fleetStep(); } refocus(true); if (w) S.foc = w.id; go(S.view); }
  else { if (NUM.includes(k)) S[k] = +v; else if (BOOL.includes(k)) S[k] = v === '1'; else S[k] = v; if (PKEY.includes(k)) replan(); if (k === 'sep' && lessonItems[LES ? LES.current : -1] && lessonItems[LES.current].set.fog) S.fog = +v >= 6; }
  syncUi();
}
// Neue Einstellung: gleiche Uhrzeit, passendes Flugzeug
function replan() { const P = getPlan(); if (typeof S.from === 'string') { const t = timeOf(S.from); S.t = t; } S.t = Math.min(S.t, P.END - 60); fleetStep(); S.foc = 0; refocus(true); go(S.view); }
function lesActive(c) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'from') return String(S.from) === v; if (k === 'pick') return S.fk === v; if (k === 'tab') return false; if (NUM.includes(k)) return S[k] === +v; if (BOOL.includes(k)) return S[k] === (v === '1'); return S[k] === v; }
