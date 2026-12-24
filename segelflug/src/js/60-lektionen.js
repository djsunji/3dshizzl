// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Bild, Flug und Werte ein. Inhalt nach den EASA-Lernzielen 081 (Gleitflug:
// Polare, geringstes Sinken, bestes Gleiten, Wind, Masse) und dem FAA Glider Flying Handbook (Kap. 5 und 11). Zahlen: <span data-v="…"> in lesAfter.
const v_ = k => `<b><span data-v="${k}"></span></b>`;
const LESSONS = [
  { g: 'The glide polar' },
  { t: 'One minute of gliding', s: 'Many gliders, one start point',
    set: { mode: 'pol', tan: false, v: 49 }, labels: ['49 kt', '37 kt', '65 kt', '94 kt'],
    b: `<p>Eight identical ASK 21 gliders start at the same point. Each flies its own speed for one minute in still air. The line through them is the <b>glide polar</b>: sink rate against airspeed.</p>
<ul><li class="lr">At ${v_('v')} the glider sinks ${v_('sink')}. Glide ratio ${v_('ld')}.</li><li>The fast ones get further in this minute, but they are much lower.</li><li>At first the sink rate hardly changes with speed, then it grows faster and faster: that is parasite drag.</li></ul>`,
    acts: [['v:37', '37 kt'], ['v:49', '49 kt'], ['v:65', '65 kt'], ['v:94', '94 kt'], ['again', 'Fly again']],
    x: 'A polar belongs to one mass, one configuration and still air. The curve has the same shape for every aircraft without thrust, also for an airliner.',
    q: { q: 'What do the axes of a glide polar show?', a: ['Airspeed and rate of sink', 'Airspeed and lift', 'Height and time', 'Angle of attack and drag'], c: 0, why: 'Every point on the curve is one steady glide.' } },
  { t: 'Minimum sink speed', s: 'The longest time in the air',
    set: { mode: 'pol', tan: false, v: 37 }, labels: ['Minimum sink', '49 kt', '57 kt'],
    b: `<p>The pink glider flies the <b>highest point</b> of the curve: about 37 kt. No other speed loses so little height in one minute, only ${v_('sink')}.</p>
<ul><li class="lr">${v_('v')}: sink rate ${v_('sink')}, so 1,000 ft last ${v_('last')}.</li><li>At this speed the drag needs the least <b>power</b>.</li><li>Use it when time counts: circling in rising air, or waiting for a thermal to form.</li><li>It is close to the stall: 35 kt at this mass.</li></ul>`,
    acts: [['v:37', '37 kt'], ['v:49', '49 kt'], ['v:57', '57 kt'], ['again', 'Fly again']],
    x: 'Minimum sink = minimum power required = maximum endurance. It is always slower than the speed for best glide (by about 24 %).',
    q: { q: 'Which speed gives the longest time in the air?', a: ['Minimum sink speed', 'Best glide speed', 'Manoeuvring speed', 'The highest permitted speed'], c: 0, why: 'The lowest sink rate makes the height last longest. The distance is smaller than at best glide speed.' } },
  { t: 'Best glide speed', s: 'The flattest line from the start',
    set: { mode: 'pol', tan: true, v: 0 }, labels: ['Best glide'],
    b: `<p>From the start point, which glider do you see under the flattest angle? The <b style="color:#15a34a">green line</b> just touches the curve there. This <b>tangent</b> finds the best glide speed: 49 kt.</p>
<ul><li class="lr">${v_('v')}: glide ratio ${v_('ld')}, so ${v_('per')} from 1,000 ft.</li><li>Any other speed lies below the green line. It gets less far from the same height.</li><li>Best glide means best <b>lift/drag ratio</b>, so least drag.</li></ul>`,
    acts: [['v:0', 'Best: 49 kt'], ['v:37', '37 kt'], ['v:65', '65 kt'], ['v:84', '84 kt'], ['again', 'Fly again']],
    x: 'Best glide angle = maximum lift/drag ratio = minimum drag. On the polar: the tangent from the origin.',
    q: { q: 'Where does the tangent for best glide in still air start?', a: ['At the origin: zero speed, zero sink', 'At the stall speed', 'At the highest point of the curve', 'At the minimum sink rate'], c: 0, why: 'The slope of a line from the origin is sink rate divided by speed: the glide angle.' } },
  { t: 'Glide ratio in your head', s: 'From knots and feet per minute',
    set: { mode: 'pol', tan: true, v: 60 }, labels: ['Best glide'],
    b: `<p>1 kt is almost exactly 100 ft/min (101.3). So divide both numbers in knots: at 60 kt the glider sinks ${v_('sink')}, that is about 1.9 kt. 60 ÷ 1.9 = <b>31</b>.</p>
<ul><li class="lr">${v_('v')} and ${v_('sink')}: glide ratio ${v_('ld')}.</li><li>Glide ratio 34 means 34 ft forward for each foot down, or <b>5.6 NM for each 1,000 ft</b>.</li><li>To compare: a Cessna 172 has about 9, an airliner with idle engines 17 to 20.</li></ul>`,
    acts: [['v:49', '49 kt'], ['v:60', '60 kt'], ['v:74', '74 kt'], ['v:94', '94 kt'], ['again', 'Fly again']],
    x: 'Distance in NM = height in ft × glide ratio ÷ 6,076.',
    q: { q: 'A glider flies 50 kt and sinks 200 ft/min. Glide ratio, about?', a: ['25', '10', '50', '40'], c: 0, why: '200 ft/min is about 2 kt. 50 ÷ 2 = 25.' } },
  { g: 'When the air moves' },
  { t: 'Headwind', s: 'Fly faster',
    set: { mode: 'pol', hw: 20, v: 0, tan: true }, labels: ['Longest distance'],
    b: `<p>A 20 kt <b>headwind</b> carries the whole group back to the left. The dashed curve shows still air. Now the green line from the start point touches further right: at 56 kt.</p>
<ul><li class="lr">Headwind ${v_('hw')}, speed ${v_('v')}: glide ratio over the ground ${v_('ld')}.</li><li>Through the air nothing has changed. The <b>ground speed</b> has.</li><li>Rule of thumb: add <b>half of the headwind</b> to best glide speed.</li></ul>`,
    acts: [['hw:0', 'Calm'], ['hw:20', '20 kt'], ['hw:30', '30 kt'], ['v:49', 'Fly 49 kt'], ['v:0', 'Fly best speed'], ['again', 'Fly again']],
    x: 'In a headwind the best glide speed over the ground is higher than the speed for the best lift/drag ratio. The rate of descent increases too.',
    q: { q: 'How does a headwind move the start of the tangent on the polar?', a: ['To the right by the wind speed', 'To the left by the wind speed', 'Upwards', 'It does not move'], c: 0, why: 'At an airspeed equal to the headwind the ground speed is zero. In the 3D view the curve moves left instead: same picture.' } },
  { t: 'Tailwind', s: 'Fly a little slower',
    set: { mode: 'pol', hw: -20, v: 0, tan: true }, labels: ['Longest distance'],
    b: `<p>With a 20 kt <b>tailwind</b> the group drifts to the right. The best speed over the ground falls to 45 kt. The longer the glider stays up, the longer the wind helps.</p>
<ul><li class="lr">Tailwind ${v_('hw')}, speed ${v_('v')}: glide ratio over the ground ${v_('ld')}.</li><li>The gain from flying slower is small. Most of the extra distance comes from the wind itself.</li><li>Never slower than <b>minimum sink speed</b>.</li></ul>`,
    acts: [['hw:0', 'Calm'], ['hw:-20', 'Tailwind 20'], ['hw:-40', 'Tailwind 40'], ['v:49', 'Fly 49 kt'], ['v:0', 'Fly best speed'], ['again', 'Fly again']],
    x: 'With a tailwind the speed for best range lies between minimum sink and best glide speed.',
    q: { q: 'In a very strong tailwind the best speed over the ground approaches …', a: ['minimum sink speed', 'the stall speed', 'twice the best glide speed', 'the manoeuvring speed'], c: 0, why: 'The wind does most of the work, so time in the air counts most.' } },
  { t: 'Sinking air', s: 'Get out of it quickly',
    set: { mode: 'pol', air: -200, v: 0, tan: true }, labels: ['Longest distance'],
    b: `<p>All the air here sinks at 200 ft/min. The whole group is pulled down. The green line now touches at <b>63 kt</b>: 14 kt faster than in still air.</p>
<ul><li class="lr">Air ${v_('air')}, speed ${v_('v')}: glide ratio ${v_('ld')}.</li><li>Faster means more drag, but less time in the sinking air.</li><li>Typical mistake: pulling the nose up. The glider then stays longer in the worst place.</li></ul>`,
    acts: [['air:0', 'Still air'], ['air:-200', '−200 ft/min'], ['air:-400', '−400 ft/min'], ['v:49', 'Fly 49 kt'], ['v:0', 'Fly best speed'], ['again', 'Fly again']],
    x: 'Headwind or sinking air: speed up. Tailwind or rising air: slow down.',
    q: { q: 'The variometer shows strong sink on a straight glide. What do you do?', a: ['Increase speed until the sink is over', 'Slow down to minimum sink speed', 'Start a circle', 'Keep best glide speed'], c: 0, why: 'Every second in sinking air costs height. More speed shortens the time.' } },
  { t: 'Rising air', s: 'Slow down and stay in it',
    set: { mode: 'pol', air: 100, v: 0, tan: true }, labels: ['Longest distance'],
    b: `<p>Now the air rises at 100 ft/min. The best speed for distance falls to 40 kt, and the glide becomes very flat. The glider still sinks, but slower than before.</p>
<ul><li class="lr">Air ${v_('air')}, speed ${v_('v')}: vertical speed ${v_('vs')}.</li><li>If the air rises faster than the glider sinks, the glider <b>climbs</b>. Try +200 ft/min.</li><li>The glider itself always sinks through the air. Only the air can lift it.</li></ul>`,
    acts: [['air:0', 'Still air'], ['air:100', '+100 ft/min'], ['air:200', '+200 ft/min'], ['v:49', 'Fly 49 kt'], ['v:0', 'Fly best speed'], ['again', 'Fly again']],
    x: 'Vertical speed of the glider = movement of the air − sink rate of the glider.',
    q: { q: 'The glider sinks 130 ft/min through air that rises at 400 ft/min. What does the variometer show?', a: ['About +270 ft/min', 'About +530 ft/min', 'About −130 ft/min', 'About +400 ft/min'], c: 0, why: '400 − 130 = 270.' } },
  { t: 'One pilot or two', s: 'Mass changes the speed, not the ratio',
    set: { mode: 'pol', two: true, m: 600, v: 0, tan: true }, labels: ['Best glide'],
    b: `<p>Two curves: <b>470 kg</b> with one pilot (purple) and <b>600 kg</b> with two (white). The green line touches both. So the glide ratio is the same, 34, but the heavy glider reaches it at 55 kt instead of 49 kt.</p>
<ul><li class="lr">${v_('mass')}: best glide ${v_('v')}, sink rate ${v_('sink')}, glide ratio ${v_('ld')}.</li><li>All speeds grow with the <b>square root of the mass</b>, the stall speed too.</li><li>That is why competition gliders carry <b>water ballast</b>: at high speed they lose less height.</li><li>In weak thermals the extra mass is a handicap.</li></ul>`,
    acts: [['m:470', '470 kg'], ['m:600', '600 kg'], ['again', 'Fly again']],
    x: 'More mass: same best glide distance in still air, higher speed, higher rate of descent, less time.',
    q: { q: 'The mass increases. What happens to the best glide angle in still air?', a: ['It does not change', 'It gets steeper', 'It gets flatter', 'It depends on the altitude'], c: 0, why: 'The lift/drag ratio depends on the angle of attack, not on the mass.' } },
  { g: 'Climbing in thermals' },
  { t: 'What is a thermal?', s: 'Warm air rises under a cumulus',
    set: { mode: 'th', bank: 40, rate: 4 }, labels: ['Chasseron'],
    b: `<p>The sun heats the ground on the Chasseron. Warm air rises in a <b style="color:#d97706">core</b> and cools. At cloud base its vapour condenses: a cumulus. Around the core the air <b style="color:#2478c8">sinks</b>.</p>
<ul><li class="lr">The air here: ${v_('air')}. The glider: ${v_('vs')}.</li><li>The glider circles to stay in the core. The lower left picture shows a cut through the thermal, with the circle as two dashed lines.</li><li>The lift is strongest in the middle.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:side', 'Side'], ['again', 'From below']],
    x: 'Cumulus with a flat dark base and sharp edges is growing: good lift below. With ragged edges it is decaying.',
    q: { q: 'Where is the lift strongest in a typical thermal?', a: ['Near the centre', 'At the edge', 'Outside the cloud shadow', 'Equal everywhere'], c: 0, why: 'The edge mixes with the surrounding air. Outside, the air sinks.' } },
  { t: 'How steep to circle', s: 'Small circle or low sink rate',
    set: { mode: 'th', bank: 40, cmp: true, rate: 4 }, labels: ['40°', '20°', '60°'],
    b: `<p>Three gliders in the same thermal. <b style="color:#b87400">20°</b> of bank: a wide circle in weak lift. <b style="color:#2478c8">60°</b>: a tight circle in the core, but the glider sinks fast. <b style="color:#c2185b">40°</b> climbs best here.</p>
<ul><li class="lr">Your glider at ${v_('bank')}: circle radius ${v_('rad')}, climb ${v_('net')}.</li><li>20° bank: ${v_('n20')}. 60° bank: ${v_('n60')}.</li><li>In a narrow thermal bank more, in a wide one less.</li></ul>`,
    acts: [['bank:30', '30°'], ['bank:40', '40°'], ['bank:50', '50°'], ['rt:100', 'Narrow thermal'], ['rt:170', 'Normal'], ['rt:300', 'Wide thermal'], ['view:over', 'Overview'], ['view:side', 'Side']],
    x: 'Radius = v² ÷ (g × tan bank). Load factor = 1 ÷ cos bank: 1.15 at 30°, 1.41 at 45°, 2 at 60°.',
    q: { q: 'Why not always circle with 60° of bank?', a: ['The sink rate of the glider grows strongly', 'The circle gets too large', 'The stall speed falls', 'The lift is weaker in the core'], c: 0, why: 'The load factor is 2. The wing has to make twice the lift, with much more induced drag.' } },
  { t: 'Centre the core', s: 'Move the circle to the strong side',
    set: { mode: 'th', bank: 40, off: 90, rate: 2 }, labels: [],
    b: `<p>This circle lies 90 m beside the core. On one side the variometer shows strong climb, on the other sink. The pilot must <b>move the circle</b> towards the strong side.</p>
<ul><li class="lr">Now ${v_('vs')}. Average over one circle: ${v_('mean')}.</li><li>Common method: flatten the bank for a moment when the climb gets better, then roll in again.</li><li>The needle is always a little late. So do not react too early.</li></ul>`,
    acts: [['off:90', '90 m beside'], ['off:45', '45 m beside'], ['off:0', 'Centred'], ['view:over', 'Overview'], ['view:pilot', 'Pilot']],
    x: 'In a thermal everybody circles in the same direction. The first glider sets it.',
    q: { q: 'The variometer shows +600 on the east side of the circle and −100 on the west side. Move the circle …', a: ['to the east', 'to the west', 'to the north', 'not at all'], c: 0, why: 'The core lies on the side with more lift.' } },
  { g: 'Speed to fly' },
  { t: 'Glide or hurry?', s: 'One leg of 2.2 NM',
    set: { mode: 'leg', climb: 400, rate: 20 }, labels: ['Best glide', 'MacCready', 'Too fast'],
    b: `<p>Three gliders fly to the next thermal and climb back to the start height. <b style="color:#b87400">49 kt</b> arrives high but late. <b style="color:#2478c8">97 kt</b> arrives first but very low. <b style="color:#15a34a">In between</b> wins.</p>
<ul><li class="lr">Climb ${v_('climb')}: ${v_('l0')} at 49 kt, ${v_('l1')} at ${v_('vopt')}, ${v_('l2')} at 97 kt.</li><li>Best glide saves height. But on a cross-country flight <b>time</b> counts.</li><li>With strong thermals the lost height comes back quickly, so you can glide faster.</li></ul>`,
    acts: [['climb:200', 'Climb 200'], ['climb:400', 'Climb 400'], ['climb:600', 'Climb 600'], ['again', 'Fly again']],
    x: 'Speed to fly is a balance: time saved in the glide against time lost in the climb.',
    q: { q: 'Which glider is back at the start height first?', a: ['One faster than best glide, but not too fast', 'The one at best glide speed', 'Always the fastest one', 'The one at minimum sink speed'], c: 0, why: 'Too slow loses time in the glide, too fast loses it in the next climb.' } },
  { t: 'The MacCready tangent', s: 'Start the line at the expected climb',
    set: { mode: 'pol', mc: 400, v: 0, tan: true }, labels: ['Speed to fly', 'Climb'],
    b: `<p>The <b style="color:#d97706">orange</b> glider circles and climbs 400 ft in this minute. Draw the tangent from <b>this</b> point. It touches the curve at the best speed between thermals: 73 kt.</p>
<ul><li class="lr">Expected climb ${v_('mc')}: speed to fly ${v_('v')}.</li><li>Climb zero: the line starts at the origin, and you get best glide speed again.</li><li>Named after Paul MacCready, world champion in 1956.</li></ul>`,
    acts: [['mc:0', 'Climb 0'], ['mc:200', '200 ft/min'], ['mc:400', '400 ft/min'], ['mc:600', '600 ft/min'], ['again', 'Fly again']],
    x: 'Tangent from the origin: longest distance. Tangent from the climb rate on the vertical axis: highest average speed.',
    q: { q: 'The expected climb gets stronger. The speed to fly between thermals …', a: ['increases', 'decreases', 'stays at best glide speed', 'falls to minimum sink speed'], c: 0, why: 'The start of the tangent moves up, so it touches further right.' } },
  { t: 'Average speed', s: 'Read it on the zero line',
    set: { mode: 'pol', mc: 400, v: 0, tan: true }, labels: ['Average speed', 'Speed to fly'],
    b: `<p>Follow the green line down from the orange glider. Where it crosses the <b>zero line</b> you read the average cross-country speed: 42 kt. That includes the time in the climb.</p>
<ul><li class="lr">Fly ${v_('v')} with climb ${v_('mc')}: average ${v_('avg')}.</li><li>Any other speed gives a line that crosses further left.</li><li>The gliding part of the time is climb ÷ (climb + sink).</li></ul>`,
    acts: [['v:0', 'Speed to fly'], ['v:49', '49 kt'], ['v:94', '94 kt'], ['mc:200', 'Climb 200'], ['mc:400', 'Climb 400'], ['again', 'Fly again']],
    x: 'Average speed = glide speed × climb ÷ (climb + sink rate). It is far below the speed on the airspeed indicator.',
    q: { q: 'Glide at 70 kt with 300 ft/min sink, climb at 300 ft/min. Average speed, no wind?', a: ['35 kt', '70 kt', '50 kt', '23 kt'], c: 0, why: 'Half of the time gliding, half climbing: 70 ÷ 2 = 35 kt.' } },
  { t: 'The ring on the variometer', s: 'Set it once, then follow the needle',
    set: { mode: 'dol', climb: 400, rate: 10, view: 'side' }, labels: ['Dolphin'],
    b: `<p>Look at the variometer in the picture. The yellow <b>MacCready ring</b> carries speeds. Its arrow points at the climb you expect. In the glide the <b>needle points at the speed to fly</b>.</p>
<ul><li class="lr">Ring set to ${v_('climb')}. Speed now ${v_('ias')}.</li><li>Sinking air pushes the needle down to a higher number: speed up.</li><li>Rising air lifts it to a lower number: slow down.</li><li>Today the flight computer does the same and beeps.</li></ul>`,
    acts: [['climb:200', 'Ring at 200'], ['climb:400', 'Ring at 400'], ['climb:600', 'Ring at 600'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'Ring at zero: longest distance. Ring at the expected climb: shortest time.',
    q: { q: 'The needle points at 80 kt on the ring, you fly 65 kt. What do you do?', a: ['Speed up', 'Slow down', 'Turn the ring to 65', 'Start circling'], c: 0, why: 'Speed up until the needle and your airspeed agree. The needle moves down while you do.' } },
  { t: 'Dolphin flight', s: 'Slow in lift, fast in sink',
    set: { mode: 'dol', climb: 200, rate: 20 }, labels: ['Constant speed', 'Dolphin'],
    b: `<p>Under a line of clouds the air rises (<b style="color:#d97706">orange</b>) and sinks (<b style="color:#2478c8">blue</b>) in turn. The <b style="color:#15a34a">green</b> glider slows down in lift and speeds up in sink. The yellow one keeps its speed.</p>
<ul><li class="lr">After 13 NM: green lost ${v_('d1')}, yellow ${v_('d0')}.</li><li>Green needs ${v_('dt')} more time here. Counting the climb to win back the height, it is still faster: ${v_('e1')} against ${v_('e0')}.</li><li>Under a good cloud street a glider can fly far without a single circle.</li></ul>`,
    acts: [['climb:200', 'Climb 200'], ['climb:400', 'Climb 400'], ['view:over', 'Overview'], ['view:side', 'Side'], ['again', 'Fly again']],
    x: 'Pull up gently in lift and push gently in sink. Hard control movements cost more than they save.',
    q: { q: 'Where does a dolphin pilot spend more time?', a: ['In rising air', 'In sinking air', 'Equal in both', 'Above the clouds'], c: 0, why: 'Slow in lift, fast in sink: more seconds in the air that goes up.' } },
  { t: 'Race over the Jura', s: 'Soliat to Montricher, 28 NM',
    set: { mode: 'race', climb: 400, rate: 40 }, labels: ['Soliat', 'Montricher', 'Best glide', 'MacCready', '97 kt'],
    b: `<p>Three ASK 21 fly from the Soliat to the airfield Montricher. Every thermal on the way gives ${v_('climb')}. <b style="color:#15a34a">Green</b> flies the MacCready speed and wins.</p>
<ul><li class="lr">Climb ${v_('climb')}: MacCready ${v_('r1')}, best glide ${v_('r0')}, 97 kt ${v_('r2')}.</li><li>On a weak day the slow glider comes closer, on a strong day the fast one.</li><li>The last climb is only as high as the glide to Montricher needs.</li></ul>`,
    acts: [['climb:200', 'Weak day: 200'], ['climb:400', 'Normal: 400'], ['climb:600', 'Strong: 600'], ['view:over', 'Overview'], ['view:chase', 'Behind'], ['again', 'Start again']],
    x: 'The strength of the climb matters more than the exact glide speed. So use only strong thermals and leave weak ones.',
    q: { q: 'What brings the most average speed?', a: ['Using only the strongest thermals', 'Flying at the highest permitted speed', 'Circling in every thermal', 'Flying at minimum sink speed'], c: 0, why: 'Climb rate decides how fast you can glide and how long you circle.' } },
  { t: 'Better set too low', s: 'When the next thermal is uncertain',
    set: { mode: 'race', sets: 'risk', climb: 400, rate: 40 }, labels: ['Set to half', 'Set right', 'Set to three times'],
    b: `<p>The thermals give 400 ft/min. One pilot sets half of it, one the right value, one three times as much. The careful one loses only ${v_('k0')} in the whole flight.</p>
<ul><li class="lr">Set to half ${v_('r0')}, right ${v_('r1')}, three times ${v_('r2')}.</li><li>At the half setting the glide ratio is ${v_('g0')}, at the right one ${v_('g1')}, at three times ${v_('g2')}.</li><li>A flatter glide reaches <b>more thermals</b>. Low above the ground or under weak clouds, set the ring lower.</li></ul>`,
    acts: [['climb:200', 'Climb 200'], ['climb:400', 'Climb 400'], ['view:over', 'Overview'], ['again', 'Start again']],
    x: 'The average speed has a flat maximum. A setting that is a little too low costs almost nothing.',
    q: { q: 'You are low and the next cloud looks weak. Ring setting?', a: ['Close to zero', 'The best climb of the day', 'Twice the last climb', 'Leave it as it is'], c: 0, why: 'Now range and time to search matter, not speed.' } },
  { g: 'Final glide' },
  { t: 'What you can reach', s: 'A patch over the ground',
    set: { mode: 'home', km: 15, h0: 3500, reach: true, rate: 10, play: false }, labels: ['Montricher'],
    b: `<p>From this height the glider reaches every place in <b style="color:#15a34a">green</b> with 1,000 ft in hand. <b style="color:#b87400">Orange</b>: it just arrives. Ridges cut pieces off.</p>
<ul><li class="lr">Height above Montricher ${v_('above')}, wind ${v_('wind')}.</li><li>The patch shifts <b>downwind</b>.</li><li>A glider pilot always keeps a landing place in the green part: an airfield or a good field.</li></ul>`,
    acts: [['hw:0', 'Calm'], ['hw:20', 'South-west 20 kt'], ['h0:2500', '2,500 ft above'], ['h0:3500', '3,500 ft above'], ['view:over', 'Overview'], ['view:top', 'Map']],
    x: 'The patch is for a straight glide at the best speed in still or evenly moving air. Real air is never so even.',
    q: { q: 'Wind from the west. Which way does the reachable area shift?', a: ['To the east', 'To the west', 'It gets larger on all sides', 'It does not change'], c: 0, why: 'During the whole glide the air carries the glider to the east.' } },
  { t: 'Height for the way home', s: 'Distance, glide ratio and reserve',
    set: { mode: 'home', km: 25, h0: 0, rate: 40 }, labels: ['Montricher', 'ASK 21'],
    b: `<p>13.5 NM to Montricher. The green dashed line shows the height you need: distance ÷ glide ratio, plus <b>1,000 ft</b> for the traffic pattern. The glider leaves its last thermal exactly on this line.</p>
<ul><li class="lr">Needed above the field: ${v_('need')} at ${v_('v')}. Arrival: ${v_('arr')}.</li><li>13.5 NM = 82,000 ft. ÷ 34 = 2,400 ft. Plus 1,000 ft = 3,400 ft.</li><li>Leave 1,000 ft too low, and you just miss the airfield.</li></ul>`,
    acts: [['h0:0', 'As needed'], ['h0:2400', '1,000 ft too low'], ['h0:4400', '1,000 ft more'], ['view:over', 'Overview'], ['view:pilot', 'Pilot'], ['again', 'Fly again']],
    x: 'Height needed = distance ÷ glide ratio over the ground + reserve.',
    q: { q: '12 NM to go, glide ratio 30 over the ground, reserve 1,000 ft. Height needed above the field, about?', a: ['3,400 ft', '2,400 ft', '4,600 ft', '1,400 ft'], c: 0, why: '72,900 ft ÷ 30 = 2,430 ft, plus 1,000 ft.' } },
  { t: 'Final glide into wind', s: 'The same way needs more height',
    set: { mode: 'home', km: 25, hw: 20, v: 0, rate: 40 }, labels: ['Montricher', 'ASK 21'],
    b: `<p>20 kt from the south-west, straight on the nose. The glide ratio over the ground falls from 34 to 21. The same 13.5 NM now need ${v_('need')} above the field.</p>
<ul><li class="lr">${v_('wind')}, speed ${v_('v')}: needed ${v_('need')}.</li><li>At 49 kt in this headwind you need even more.</li><li>High above the ground the wind is often stronger. Check it again on the way.</li></ul>`,
    acts: [['hw:0', 'Calm'], ['hw:20', 'Headwind 20'], ['hw:-20', 'Tailwind 20'], ['v:0', 'Fly best speed'], ['v:49', 'Fly 49 kt'], ['again', 'Fly again']],
    x: 'Between thermals the wind does not change the MacCready speed: you and the thermal drift together. On the final glide to a fixed point it does.',
    q: { q: 'On which part of the flight must the wind change your speed to fly?', a: ['On the final glide to the airfield', 'In every glide between thermals', 'While circling', 'Never'], c: 0, why: 'The airfield does not drift with the air. A thermal does.' } },
  { t: 'Faster home?', s: 'Climb more and glide faster',
    set: { mode: 'home', km: 25, mc: 400, rate: 40 }, labels: ['Montricher', 'ASK 21'],
    b: `<p>The last thermal still gives 400 ft/min. Then it pays to climb higher and to glide home at the MacCready speed: ${v_('v')} instead of 49 kt.</p>
<ul><li class="lr">Setting ${v_('mc')}: speed ${v_('v')}, height needed ${v_('need')}, glide time ${v_('time')}.</li><li>Higher and faster also gives a <b>reserve</b>: in sinking air you can slow down and stretch the glide.</li><li>At best glide speed there is nothing left to stretch.</li></ul>`,
    acts: [['mc:0', 'Setting 0'], ['mc:200', 'Setting 200'], ['mc:400', 'Setting 400'], ['view:over', 'Overview'], ['view:chase', 'Behind'], ['again', 'Fly again']],
    x: 'You cannot stretch a glide by pulling the nose up. Below best glide speed the path gets steeper.',
    q: { q: 'Why start a final glide faster than best glide speed?', a: ['You can slow down later and gain range', 'The lift/drag ratio is better', 'It needs less height', 'The stall speed is lower'], c: 0, why: 'The extra height is a reserve against sinking air.' } },
  { t: 'From the glider to the airliner', s: 'The same polar, larger numbers',
    set: { mode: 'pol', two: true, m: 600, tan: true }, labels: ['Best glide'],
    b: `<p>Everything here also holds for an airliner with idle engines. Its polar has the same shape, only stretched to higher speeds. In the ATPL exam you meet it as <b>minimum drag speed</b> (V<sub>MD</sub>).</p>
<ul><li>Best glide angle: V<sub>MD</sub>. Lowest sink rate: V<sub>MP</sub>, slower.</li><li>Heavier: same angle, higher speed, higher rate of descent.</li><li>Headwind: a higher speed improves the angle over the ground.</li><li>Flaps, landing gear and spoilers make the angle steeper at every speed.</li></ul>`,
    acts: [['m:470', '470 kg'], ['m:600', '600 kg'], ['hw:0', 'Calm'], ['hw:20', 'Headwind 20'], ['again', 'Fly again']],
    x: 'A favourite question: two aircraft with the same lift/drag ratio, one heavy and one light, glide from the same height in still air. Both get equally far, the heavy one arrives first.',
    q: { q: 'An aircraft glides at V<sub>MD</sub> in still air. The pilot raises the nose and flies slower. The glide angle …', a: ['gets steeper', 'gets flatter', 'stays the same', 'becomes zero'], c: 0, why: 'V<sub>MD</sub> gives the flattest glide. Any other speed, slower or faster, is steeper.' } },
];
let LES = null; const lessonItems = LESSONS.filter(l => !l.g);
// Bild und Werte setzen: alles Ungenannte auf den Anfangswert
function setup(o, view) { const snd = S.snd; if (S.mode === 'man' && o.mode !== 'man') padEl.hidden = true; Object.assign(S, DEF, o); S.snd = snd; if (S.mode === 'man') padEl.hidden = false; const v = view || o.view || 'over'; S.view = v; restart(); go(v); syncUi(); }
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'segelflug', open: k => { if (S.quiz || QZ.saved) { S.quiz = null; QZ.saved = null; } const { view, ...o } = lessonItems[k].set; setup(o, view); }, act: c => { act(c); }, isActive: lesActive, after: lesAfter }); }
const NUMK = ['v', 'hw', 'air', 'm', 'mc', 'climb', 'bank', 'off', 'km', 'h0', 'rate'];
function act(c) {
  if (c === 'again') { restart(); S.play = true; if (follows(S.view)) go(S.view); syncUi(); return; }
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v; if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'rt') { S.Rt = n; S.W0 = n < 120 ? 5 : n > 250 ? 2.2 : 3.5; } else S[k] = NUMK.includes(k) ? n : v;
  S.play = !S.reach; if (k === 'off' || k === 'bank' && !S.cmp) { changed(); syncUi(); return; }          // im Aufwind weiterfliegen
  if (S.mode === 'pol' && S.t >= MINU) { S.t = MINU; S.hold = 0; } else restart(); if (S.mode === 'home' && S.view === 'over') go('over'); syncUi();
}
function lesActive(c) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (c === 'again') return false; if (k === 'view') return S.view === v; if (k === 'rt') return S.Rt === +v; if (k === 'v') return +v === S.v || !!S.v === false && +v === Math.round(Vopt() / KT) && !$(`.rl-acts [data-go="v:0"]`); return NUMK.includes(k) ? S[k] === +v : S[k] === v; }
// Zahlen im Text
const raceT = i => FL[i] ? (FL[i].R.res.k === 'home' ? minT(last(FL[i].R)) + ' min' : 'lands on the way') : '';
const VALS = {
  v: () => kts(Vk()), sink: () => sinkT(sinkOf(Vk(), S.m)), ld: () => { const g = glideRatio(Vk(), S.air * FPM, S.hw * KT, S.m); return g > 300 ? 'no limit, it climbs' : g.toFixed(0); }, per: () => (glideRatio(Vk(), S.air * FPM, S.hw * KT, S.m) * 304.8 / NM).toFixed(1) + ' NM', last: () => (1000 / (sinkOf(Vk(), S.m) / FPM)).toFixed(1) + ' min',
  hw: () => Math.abs(S.hw) + ' kt', air: () => S.mode === 'th' ? ftm(AC.air) : S.air ? ftm(S.air * FPM) : 'still', vs: () => ftm(S.mode === 'pol' ? S.air * FPM - sinkOf(Vk(), S.m) : AC.vs), mass: () => kg(S.m), mc: () => S.mc ? S.mc + ' ft/min' : 'zero', climb: () => S.climb + ' ft/min', vopt: () => kts(speedTo(S.climb * FPM, 0, 0, M1)), avg: () => kts(avgSpeed(Vk(), S.mc * FPM, S.air * FPM, S.m)),
  bank: () => S.bank + '°', rad: () => ftT(circle(S.bank, S.W0, S.Rt, S.m).R, 10), net: () => ftm(meanClimb(thO(S.bank))), n20: () => ftm(meanClimb(thO(20))), n60: () => ftm(meanClimb(thO(60))), mean: () => ftm(meanClimb(thO(S.bank))),
  l0: () => minT(legData()[0].T), l1: () => minT(legData()[1].T), l2: () => minT(legData()[2].T), ias: () => kts(AC.v), d0: () => FL[0] ? ftT(FL[0].R.loss, 10) : '', d1: () => FL[1] ? ftT(FL[1].R.loss, 10) : '', dt: () => FL[1] ? Math.round(last(FL[1].R) - last(FL[0].R)) + ' s' : '', e0: () => FL[0] ? (FL[0].R.eq / KT).toFixed(1) + ' kt' : '', e1: () => FL[1] ? (FL[1].R.eq / KT).toFixed(1) + ' kt' : '',
  r0: () => raceT(0), r1: () => raceT(1), r2: () => raceT(2), k0: () => FL[1] ? minT(last(FL[0].R) - last(FL[1].R)) + ' min' : '', g0: () => glideRatio(speedTo(S.climb * FPM / 2, 0, 0, M1), 0, 0, M1).toFixed(0), g1: () => glideRatio(speedTo(S.climb * FPM, 0, 0, M1), 0, 0, M1).toFixed(0), g2: () => glideRatio(speedTo(S.climb * FPM * 3, 0, 0, M1), 0, 0, M1).toFixed(0),
  above: () => ftT(homeH0() - HOME.h), wind: () => S.hw ? Math.abs(S.hw) + ' kt ' + (S.hw > 0 ? 'headwind' : 'tailwind') : 'no wind', need: () => ftT(homeNeed() - HOME.h), arr: () => { const r = FL[0] && FL[0].R.res; return !r ? '' : r.k === 'out' ? 'lands ' + nmT(r.d * 1000) + ' short' : ftT(r.h) + ' above the field'; }, time: () => FL[0] ? minT(last(FL[0].R)) : '',
};
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const f = VALS[e.dataset.v], t = f ? f() : '?'; if (e.textContent !== t) e.textContent = t; }); }
