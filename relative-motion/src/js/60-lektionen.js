// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Fall, Eingaben und Ansicht ein; laufende Werte über <span data-v="…">.
const LESSONS = [
  { g: 'On one line' },
  { t: 'Head-on: add the speeds', s: 'What closing speed means', set: { k: 'opp', v: { d: 150, a: 450, b: 480 }, view: 'over' },
    b: `<p>You fly north-east at <b>450 kt</b>. A Boeing 777-9 comes towards you at <b>480 kt</b>, 1,000 ft lower and <b>150 NM</b> away. How long until you meet?</p>
<p>Do not follow both aircraft. Look only at the distance between them. It shrinks with <b>450 + 480 = 930 kt</b>. That is the <b>closing speed</b>.</p>
<ul><li>Time = distance ÷ closing speed = 150 ÷ 930 × 60 = <b>9.7 min</b>.</li><li>930 kt is more than 15 NM in every minute.</li><li>Now: <b><span data-v="res"></span></b>.</li></ul>`,
    acts: [['in:d=150,b=480', '150 NM'], ['in:d=75,b=480', '75 NM'], ['in:d=150,b=300', 'Other: 300 kt'], ['view:rel', 'Moving with you'], ['view:over', 'Overview'], ['jump:0', 'Again']],
    x: 'First step of every such question: one closing speed. Head-on you add, in the same direction you subtract.',
    q: { q: 'Two aircraft, 120 NM apart, fly towards each other at 420 kt and 480 kt. When do they meet?', a: ['After 8 min', 'After 15 min', 'After 17 min', 'After 4 min'], c: 0, why: '420 + 480 = 900 kt, that is 15 NM per minute. 120 ÷ 15 = 8 minutes.' } },
  { t: 'Where do you meet?', s: 'Everyone flies their share', set: { k: 'opp', v: { d: 180, a: 300, b: 480 }, view: 'top' },
    b: `<p>Now you fly slower: <b>300 kt</b> against <b>480 kt</b>, with 180 NM between you. You do not meet in the middle. The faster aircraft covers more of the way.</p>
<ul><li>Time first: 180 ÷ 780 × 60 = 13.8 min. Then your part: 300 × 13.8 ÷ 60 = <b>69 NM</b>.</li><li>Shortcut: your share is <b>your speed ÷ closing speed</b>. 300 ÷ 780 × 180 = 69 NM.</li><li>Only with equal speeds is the meeting point in the middle.</li></ul>`,
    acts: [['in:a=300,b=480', '300 against 480'], ['in:a=400,b=400', '400 against 400'], ['in:a=480,b=300', '480 against 300'], ['view:top', 'From above'], ['view:over', 'Overview'], ['jump:0', 'Again']],
    x: 'Read from which end the distance is asked. Both answers are in the list, and together they give the full distance.',
    q: { q: 'A flies at 400 kt, B at 500 kt, towards each other, 180 NM apart. How far from A’s position do they meet?', a: ['80 NM', '100 NM', '90 NM', '72 NM'], c: 0, why: '400 ÷ 900 × 180 = 80 NM. 100 NM is the part of B.' } },
  { t: 'Wind moves the place, not the time', s: 'Both fly in the same air', set: { k: 'opp', v: { d: 150, a: 450, b: 450, w: 80 }, view: 'over' },
    b: `<p>Both aircraft have a TAS of <b>450 kt</b>. A wind of <b>80 kt</b> blows from behind you. Your groundspeed is 530 kt, the other one has only 370 kt.</p>
<ul><li>530 + 370 is still <b>900 kt</b>. The time stays 10 min.</li><li>But the <b>meeting point</b> moves downwind: now <b><span data-v="x"></span></b> from your start instead of 75 NM.</li><li>Think of two people walking towards each other on a moving walkway.</li></ul>`,
    acts: [['in:w=0', 'No wind'], ['in:w=40', '40 kt behind'], ['in:w=80', '80 kt behind'], ['in:w=-80', '80 kt ahead'], ['view:over', 'Overview'], ['view:top', 'From above']],
    x: 'For the time you can use TAS, if both are in the same wind. For the place you need groundspeeds.',
    q: { q: 'Two aircraft fly towards each other. The wind along the track increases by 40 kt. The time until they meet', a: ['stays the same', 'gets shorter', 'gets longer', 'doubles'], c: 0, why: 'One groundspeed rises by 40 kt, the other falls by 40 kt. The sum does not change.' } },
  { t: 'Overtaking: subtract', s: 'Small difference, long way', set: { k: 'same', v: { d: 20, a: 480, b: 420 }, view: 'over' },
    b: `<p>The 777-9 is <b>20 NM ahead</b> on the same track at 420 kt. You fly 480 kt, 2,000 ft higher. The distance shrinks only with <b>480 − 420 = 60 kt</b>, that is 1 NM per minute.</p>
<ul><li>20 NM ÷ 60 kt = <b>20 min</b>. In that time you fly <b>160 NM</b>.</li><li>With 30 kt more than the other it takes twice as long.</li><li>In «Moving with you» the other aircraft slowly comes backwards towards you.</li><li>Now: <b><span data-v="res"></span></b>.</li></ul>`,
    acts: [['in:a=480', '60 kt faster'], ['in:a=450', '30 kt faster'], ['in:a=500', '80 kt faster'], ['in:a=420', 'Same speed'], ['view:rel', 'Moving with you'], ['view:over', 'Overview']],
    x: 'Handy numbers: 60 kt difference = 1 NM per minute, 30 kt = 1 NM in 2 minutes.',
    q: { q: 'You are 15 NM behind an aircraft and 30 kt faster. When do you catch up?', a: ['After 30 min', 'After 15 min', 'After 2 min', 'After 45 min'], c: 0, why: '15 ÷ 30 × 60 = 30 minutes.' } },
  { t: 'It left earlier', s: 'Turn the head start into miles', set: { k: 'same', v: { d: 40, a: 240, b: 120 }, view: 'over' },
    b: `<p>A Cessna 172 left <b>20 minutes</b> before you with 120 kt. You follow with 240 kt. The question gives a time, but you need a distance.</p>
<ul><li>Head start: 120 kt × 20 min = <b>40 NM</b>.</li><li>Closing speed: 240 − 120 = <b>120 kt</b>.</li><li>40 ÷ 120 × 60 = <b>20 min</b> after your departure, <b>80 NM</b> from the airport.</li></ul>`,
    acts: [['in:d=20', '10 min earlier'], ['in:d=40', '20 min earlier'], ['in:d=40,a=200', 'You: 200 kt'], ['in:d=40,a=240', 'You: 240 kt'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'Check from which departure the time is asked: after yours, or after the first one. Here 20 or 40 minutes.',
    q: { q: 'B leaves 15 minutes after A on the same track. A flies 100 kt, B 200 kt. How long does B need to catch up?', a: ['15 min', '30 min', '7.5 min', '5 min'], c: 0, why: 'Head start 100 × 15 ÷ 60 = 25 NM. 25 ÷ (200 − 100) × 60 = 15 minutes.' } },
  { t: 'How many minutes behind?', s: 'A gap that shrinks', set: { k: 'gap', v: { m: 5, a: 480, b: 440, d: 180 }, view: 'over' },
    b: `<p>You cross a point <b>5 minutes</b> behind the 777-9. You fly 480 kt, it flies 440 kt. The next point is <b>180 NM</b> ahead. How far behind are you there?</p>
<ul><li>The other needs 180 ÷ 440 = <b>24.5 min</b>, you need 180 ÷ 480 = <b>22.5 min</b>.</li><li>You win 2 minutes, so <b>3 minutes</b> are left.</li><li>Now: <b><span data-v="res"></span></b>.</li></ul>`,
    acts: [['in:a=440', 'Same speed'], ['in:a=460', '20 kt faster'], ['in:a=480', '40 kt faster'], ['in:a=500', '60 kt faster'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'This is why ATC uses fixed Mach numbers on routes without radar. The minima are in the model «En-route Separation».',
    q: { q: 'You are 8 min behind. To the next point the other aircraft needs 40 min, you need 37 min. The gap there?', a: ['5 min', '11 min', '3 min', '8 min'], c: 0, why: 'You win 40 − 37 = 3 minutes. 8 − 3 = 5 minutes.' } },
  { t: 'Arrive two minutes later', s: 'Where to reduce the speed', set: { k: 'slow', v: { v0: 480, v1: 420, m: 2, x: 112 }, view: 'over' },
    b: `<p>ATC wants you at the point <b>2 minutes later</b>. You can slow down from 480 to 420 kt. Pink is you, the green aircraft keeps the old speed.</p>
<ul><li>One mile takes 7.5 s at 480 kt and 8.57 s at 420 kt. Each slow mile costs <b>1.07 s</b>.</li><li>You need 120 s: 120 ÷ 1.07 = <b>112 NM</b> before the point.</li><li>Reduce later, and you must be much slower. Now: <b><span data-v="res"></span></b>.</li></ul>`,
    acts: [['in:v1=420,x=112', '112 NM, 420 kt'], ['in:v1=420,x=56', '56 NM, 420 kt'], ['in:v1=360,x=48', '48 NM, 360 kt'], ['view:rel', 'Moving with you'], ['view:over', 'Overview'], ['jump:0', 'Again']],
    x: 'Formula: distance = delay ÷ (1/slow speed − 1/fast speed), with the delay in hours.',
    q: { q: 'You slow down from 450 to 400 kt. Each mile then takes 1 second more. How far before the point must you start to lose 90 seconds?', a: ['90 NM', '45 NM', '60 NM', '180 NM'], c: 0, why: '3600 ÷ 400 − 3600 ÷ 450 = 9 − 8 = 1 s per mile. 90 s need 90 miles.' } },
  { t: 'Closing in height', s: 'Climb and descent rates add too', set: { k: 'vert', v: { d: 40, dh: 5000, ra: 1500, rb: 2000 }, view: 'side' },
    b: `<p>You climb with 1,500 ft/min. Traffic <b>5,000 ft above</b> and 40 NM ahead descends with 2,000 ft/min. Together that is <b>3,500 ft/min</b>.</p>
<ul><li>Same level after 5,000 ÷ 3,500 = <b>1.4 min</b>.</li><li>You pass each other after 40 ÷ 860 × 60 = <b>2.8 min</b>. So the levels cross first, 20 NM before you pass.</li><li>With only 20 NM the two times are almost the same. That is dangerous. Now: <b><span data-v="res"></span></b>.</li></ul>`,
    acts: [['in:d=40,ra=1500', '40 NM'], ['in:d=30,ra=1500', '30 NM'], ['in:d=20,ra=1500', '20 NM'], ['in:d=20,ra=0', '20 NM, stop climb'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'Compare two times: when are the levels the same, and when is the horizontal distance zero?',
    q: { q: 'You descend at 1,000 ft/min, traffic 3,000 ft below climbs at 2,000 ft/min. When are you at the same level?', a: ['After 1 min', 'After 3 min', 'After 1.5 min', 'After 30 s'], c: 0, why: '1,000 + 2,000 = 3,000 ft/min. 3,000 ÷ 3,000 = 1 minute.' } },
  { g: 'Crossing tracks' },
  { t: 'Take away your own motion', s: 'The world from your seat', set: { k: 'cross', v: { a: 420, b: 420, ang: 90, s: 0, n: 180 }, view: 'rel' },
    b: `<p>The picture now moves with you. You stand still in the middle, and the land slides backwards. How does the other aircraft move?</p>
<p>Take its speed (<b>blue</b> arrow) and subtract yours: add your speed backwards (<b>pink</b> arrow). The <b>orange</b> arrow is what is left: the <b>relative motion</b>. The orange line is the path the other aircraft flies past you.</p>
<ul><li>Its nose points to the left, but it slides diagonally towards you.</li><li>Change to the overview to see the same flight from the ground.</li></ul>`,
    acts: [['view:rel', 'Moving with you'], ['view:over', 'Overview'], ['in:s=0', 'Arrives with you'], ['in:s=40', '40 s after you'], ['in:s=-40', '40 s before you'], ['jump:0', 'Again']],
    x: 'Relative velocity = velocity of the other minus your own velocity. It works like the wind triangle.',
    q: { q: 'How do you get the motion of another aircraft relative to you?', a: ['Its velocity minus your velocity', 'Its velocity plus your velocity', 'The higher of the two speeds', 'Your heading minus its heading'], c: 0, why: 'You take your own motion away from everything outside. That is the same as adding your velocity backwards.' } },
  { t: 'The angle decides', s: 'Relative speed from 0 to double', set: { k: 'cross', v: { a: 420, b: 420, ang: 60, s: 0, n: 150 }, view: 'rel' },
    b: `<p>Both fly <b>420 kt</b>. Only the angle between the tracks changes. At <b>60°</b> the three arrows are equally long: the relative speed is 420 kt too.</p>
<ul><li>30°: 217 kt. 90°: 594 kt. 120°: 727 kt. 180°: 840 kt, that is head-on.</li><li>So a small angle gives you time, but the other aircraft stays next to you for long.</li><li>Relative speed now: <b><span data-v="vr"></span></b>.</li></ul>`,
    acts: [['in:ang=30', '30°'], ['in:ang=60', '60°'], ['in:ang=90', '90°'], ['in:ang=120', '120°'], ['in:ang=180', '180°'], ['view:over', 'Overview']],
    x: 'At 90° use Pythagoras. With equal speeds: 60° gives 1 times, 90° gives 1.4 times and 120° gives 1.7 times one speed.',
    q: { q: 'Tracks cross at 90°, speeds 300 kt and 400 kt. Relative speed?', a: ['500 kt', '700 kt', '100 kt', '350 kt'], c: 0, why: '√(300² + 400²) = 500 kt.' } },
  { t: 'Constant bearing means collision', s: 'The most important rule here', set: { k: 'cross', v: { a: 420, b: 420, ang: 90, s: 0, n: 180 }, view: 'over' },
    b: `<p>Each white line joins the two aircraft at the same moment. All lines are <b>parallel</b>, and they get shorter. So from your seat the other aircraft is always in the same direction, here <b>45° right</b>.</p>
<ul><li><b>Constant bearing + shrinking distance = collision course.</b></li><li>Let the other arrive 30 s later. Now the lines turn, and it passes behind you.</li><li>Bearing now: <b><span data-v="brg"></span></b>.</li></ul>`,
    acts: [['in:s=0', 'Same time'], ['in:s=30', '30 s after you'], ['in:s=-30', '30 s before you'], ['view:eye', 'Your eyes'], ['view:top', 'From above'], ['view:over', 'Overview']],
    x: 'Constant <b>relative</b> bearing works only while you hold your heading. When you turn, watch the true direction.',
    q: { q: 'Traffic at 2 o’clock keeps its relative bearing, and the range decreases. You fly straight. What does it mean?', a: ['Collision course', 'It will pass behind', 'It will pass in front', 'It flies parallel to you'], c: 0, why: 'The direction does not change, so the relative motion points exactly at you.' } },
  { t: 'In front or behind?', s: 'Read it from the bearing', set: { k: 'cross', v: { a: 420, b: 420, ang: 90, s: 30, n: 180 }, view: 'rel' },
    b: `<p>Now the other aircraft is <b>30 s late</b>. In your moving picture the orange line misses you. The short line to it is the <b>closest point of approach</b>, the CPA: <b><span data-v="cpa"></span></b>.</p>
<ul><li>Bearing moves <b>back</b> to your wing: it passes <b>behind</b> you.</li><li>Bearing moves <b>forward</b> to your nose: it passes <b>in front</b> of you.</li><li>Far away the change is very slow. In the last minute it goes fast.</li></ul>`,
    acts: [['in:s=60', '60 s after you'], ['in:s=30', '30 s after you'], ['in:s=0', 'With you'], ['in:s=-30', '30 s before you'], ['in:s=-60', '60 s before you'], ['view:rel', 'Moving with you'], ['view:over', 'Overview']],
    x: 'The CPA is the point where the relative track is at a right angle to your line of sight. The closing speed is zero there.',
    q: { q: 'Traffic on the right moves forward in your window. Nobody turns. What happens?', a: ['It passes in front of you', 'It passes behind you', 'You collide', 'You overtake it'], c: 0, why: 'It is ahead of the collision course, so it reaches the crossing before you.' } },
  { t: 'Fast and slow', s: 'Where to look for the other one', set: { k: 'cross', v: { a: 240, b: 480, ang: 90, s: 0, n: 180 }, view: 'over' },
    b: `<p>Now you fly <b>240 kt</b> and the other <b>480 kt</b>, still on a collision course. You see it at <b>63°</b>, almost at your wing. It sees you at only <b>27°</b> from its nose.</p>
<ul><li>The <b>slow</b> pilot must look far to the side.</li><li>The <b>fast</b> pilot finds the danger close to the nose.</li><li>If somebody overtakes you on nearly the same track, the danger can come from behind your wing.</li></ul>`,
    acts: [['in:a=240,b=480,ang=90', 'You are slow'], ['in:a=480,b=240,ang=90', 'You are fast'], ['in:a=420,b=420,ang=90', 'Same speed'], ['in:a=240,b=480,ang=30', 'Slow, 30° angle'], ['view:eye', 'Your eyes'], ['view:over', 'Overview']],
    x: 'Law of sines: your speed × sin(your bearing) = other speed × sin(its bearing). Here 240 × sin 63° = 480 × sin 27°.',
    q: { q: 'You are the faster aircraft on a crossing collision course. Where is the other one?', a: ['Closer to your nose than you are to its nose', 'Always at 45°', 'Behind your wing', 'At the same angle as you are for it'], c: 0, why: 'The faster aircraft sees the slower one nearer to the nose.' } },
  { t: 'Through your window', s: 'It does not move, it only grows', set: { k: 'cross', v: { a: 110, b: 110, ang: 90, s: 0, n: 60 }, view: 'eye' },
    b: `<p>This is the real size. Two Cessnas, 110 kt, collision course. The other one is in the circle. For a long time it is only a <b>dot that does not move</b>, and your eye finds moving things first.</p>
<ul><li>Half the distance means double the size. So it grows slowly, and then very fast at the end.</li><li>At 1 NM it covers 0.3°, about a third of the width of your little finger at arm’s length.</li><li>Size now: <b><span data-v="size"></span></b> at <b><span data-v="rng"></span></b>.</li></ul>`,
    acts: [['jump:0', 'From the start'], ['jump:0.55', 'Second half'], ['in:s=0', 'Collision course'], ['in:s=15', '15 s after you'], ['view:eye', 'Your eyes'], ['view:over', 'Overview']],
    x: 'No relative motion in the windscreen is the warning sign. Move your head: a window post can hide a dot that does not move.',
    q: { q: 'Why is traffic on a collision course hard to see?', a: ['It does not move in the window', 'It always comes from behind', 'It is always below the horizon', 'It moves too fast across the window'], c: 0, why: 'The eye notices movement. On a collision course there is none, only slow growth.' } },
  { t: 'Seconds, not miles', s: 'How much time is left', set: { k: 'cross', v: { a: 110, b: 110, ang: 180, s: 0, n: 40 }, view: 'eye' },
    b: `<p>From seeing an aircraft to being out of its way takes about <b>12.5 seconds</b> (FAA). How far away must it be then? That depends on the closing speed.</p>
<ul><li>Two Cessnas head-on, 220 kt: 12.5 s are <b>0.8 NM</b>.</li><li>Crossing at 90°, 156 kt: 0.5 NM.</li><li>Two jets head-on, 900 kt: <b>3.1 NM</b>. You will hardly see it earlier, so jets need ATC and TCAS.</li><li>Range now: <b><span data-v="rng"></span></b>, time to go <b><span data-v="ttg"></span></b>.</li></ul>`,
    acts: [['in:a=110,b=110,ang=180', 'Cessnas head-on'], ['in:a=110,b=110,ang=90', 'Cessnas crossing'], ['in:a=450,b=450,ang=180', 'Jets head-on'], ['view:eye', 'Your eyes'], ['view:rel', 'Moving with you'], ['view:over', 'Overview']],
    x: 'Distance ÷ closing speed is a time. TCAS uses this idea and warns by seconds, not by miles.',
    q: { q: 'Closing speed 360 kt, range 2 NM. How much time is left?', a: ['20 s', '33 s', '10 s', '55 s'], c: 0, why: '360 kt is 0.1 NM per second. 2 ÷ 0.1 = 20 seconds.' } },
  { g: 'Change it' },
  { t: 'Turn early', s: 'The same turn, one minute later', set: { k: 'cross', v: { a: 300, b: 300, ang: 90, s: 0, n: 180, turn: 20, tt: 20 }, view: 'over' },
    b: `<p>Collision course, 3 minutes to go. After 20 s you turn <b>20° right</b>, to pass behind the other aircraft. The closest point is now <b><span data-v="cpa"></span></b>.</p>
<ul><li>Turn after 60 s: 2.3 NM. After 100 s: 1.5 NM. After 140 s: 1,300 m.</li><li>The distance you gain grows with the <b>time that is left</b>.</li><li>So a small turn now is better than a steep turn later.</li></ul>`,
    acts: [['in:turn=20,tt=20', 'After 20 s'], ['in:turn=20,tt=60', 'After 60 s'], ['in:turn=20,tt=100', 'After 100 s'], ['in:turn=20,tt=140', 'After 140 s'], ['in:turn=0,tt=20', 'No turn'], ['view:rel', 'Moving with you'], ['view:over', 'Overview']],
    x: 'Traffic from the right has the right of way. Give way, and do not pass over, under or in front of it unless well clear.',
    q: { q: 'You turn 20° to avoid traffic. When does this give the largest miss distance?', a: ['When you turn as early as possible', 'When you turn as late as possible', 'It is always the same', 'When you also climb'], c: 0, why: 'After the turn you drift away from the old track with every second. Early means more seconds.' } },
  { t: 'Turn or slow down?', s: 'Compare the miss distance', set: { k: 'cross', v: { a: 300, b: 300, ang: 90, s: 0, n: 180, turn: 0, dv: -40, tt: 20 }, view: 'rel' },
    b: `<p>You reduce from 300 to <b>260 kt</b> instead of turning. The other then passes in front, but only <b><span data-v="cpa"></span></b> away.</p>
<ul><li>A 20° turn gives <b>3.1 NM</b>. 40 kt slower gives 1.2 NM.</li><li>Speed needs time to work. On a long way it is fine, for example to keep a queue in order.</li><li>With little time, turn. With very little time, change the level too.</li></ul>`,
    acts: [['in:turn=0,dv=-40', '40 kt slower'], ['in:turn=0,dv=-60', '60 kt slower'], ['in:turn=20,dv=0', '20° right'], ['in:turn=30,dv=0', '30° right'], ['view:rel', 'Moving with you'], ['view:over', 'Overview']],
    x: 'Controllers turn aircraft for crossing traffic and use speed control for aircraft in a line.',
    q: { q: 'Crossing traffic, 3 minutes to go. What gives more distance?', a: ['A 20° turn', '20 kt slower', '40 kt slower', '10 kt faster'], c: 0, why: 'The turn moves you sideways at about 100 kt. The speed change is much smaller.' } },
  { t: 'A storm crosses your track', s: 'Aim at the place where it will be', set: { k: 'cell', v: { a: 300, b: 40, ang: 90, s: 0, turn: 0 }, view: 'over' },
    b: `<p>Your track looks clear. The thunderstorm is <b>10 NM to the right</b> of it. But it moves with <b>40 kt</b>, and you need 15 minutes to get there. Then it stands exactly on your track.</p>
<ul><li>The relative line shows it now: it goes through your aircraft.</li><li>Turn <b>right</b>, behind the storm: it moves away from your path. You miss it by <b>24 NM</b>.</li><li>Left, in front of it: 25 NM, but it follows you, and the anvil and hail are on that side.</li><li>Now: <b><span data-v="res"></span></b>.</li></ul>`,
    acts: [['in:turn=0', 'Straight on'], ['in:turn=20', '20° right, behind'], ['in:turn=-20', '20° left, in front'], ['in:turn=0,b=0', 'If it stood still'], ['view:rel', 'Moving with you'], ['view:over', 'Overview']],
    x: 'Keep at least 20 NM from a severe thunderstorm. Plan with its position at the time you arrive.',
    q: { q: 'A storm is 60 NM ahead and moves across your track at 30 kt. You fly 240 kt. How far does it move until you are there?', a: ['7.5 NM', '15 NM', '30 NM', '2 NM'], c: 0, why: '60 NM at 240 kt take 15 minutes. In 15 minutes the storm moves 30 × 15 ÷ 60 = 7.5 NM.' } },
  { t: 'Intercept: collision on purpose', s: 'Lead the target', set: { k: 'icpt', v: { d: 30, a: 540, b: 420, ang: 90, pure: 0 }, view: 'over' },
    b: `<p>You fly an F/A-18C and must join an airliner that crosses in front of you, <b>30 NM</b> away. Now you <b>want</b> a constant bearing. Point the nose ahead of it: <b>51° of lead</b>.</p>
<ul><li>Across the line of sight, both must be equally fast: 540 × sin 51° = 420. Then the white lines stay parallel.</li><li>What is left of your speed closes the distance: 339 kt. That takes <b>5.3 min</b>.</li><li>Faster fighter, less lead: at 600 kt it is 44°. Now: <b><span data-v="res"></span></b>.</li></ul>`,
    acts: [['in:a=480,pure=0', '480 kt'], ['in:a=540,pure=0', '540 kt'], ['in:a=600,pure=0', '600 kt'], ['view:rel', 'Moving with you'], ['view:top', 'From above'], ['view:over', 'Overview']],
    x: 'It is a wind triangle: the motion of the target takes the place of the wind, the lead angle is the wind correction angle.',
    q: { q: 'You want to meet a moving target. Which bearing change do you need during the flight?', a: ['None, the bearing stays constant', 'It moves slowly to the nose', 'It moves slowly to the wing', '1° per minute'], c: 0, why: 'Constant bearing and decreasing range bring both to the same place.' } },
  { t: 'Do not point at it', s: 'Why a tail chase takes so long', set: { k: 'icpt', v: { d: 30, a: 540, b: 420, ang: 90, pure: 1 }, view: 'over' },
    b: `<p>Now the fighter always points its nose <b>directly at the target</b>. The path bends, and the fighter ends up behind it. Only 540 − 420 = <b>120 kt</b> of closing speed are left.</p>
<ul><li>That takes <b>8.4 min</b> instead of 5.3.</li><li>With 480 kt it is even worse: 16 instead of 7.7 min.</li><li>The white lines turn all the time: no constant bearing.</li></ul>`,
    acts: [['in:a=540,pure=1', 'Point at it'], ['in:a=540,pure=0', 'With lead'], ['in:a=480,pure=1', 'Point at it, 480 kt'], ['in:a=480,pure=0', 'With lead, 480 kt'], ['view:top', 'From above'], ['view:over', 'Overview']],
    x: 'The same happens with crosswind: if you always point at an NDB without wind correction, you fly a curved path.',
    q: { q: 'Your speed is only 10 kt higher than that of a target that flies away from you, 5 NM ahead. Time to reach it?', a: ['30 min', '5 min', '3 min', '50 min'], c: 0, why: 'Tail chase: 5 ÷ 10 × 60 = 30 minutes.' } },
  { g: 'Put it together' },
  { t: 'One table for the exam', s: 'Which speed do I use?', set: { k: 'cross', v: { a: 300, b: 400, ang: 90, s: 0, n: 150 }, view: 'rel' },
    b: `<p>All these questions are one question: <b>how fast does the distance change?</b></p><table class="res"><tr><td>Head-on</td><td>a + b</td></tr><tr><td>Same direction</td><td>a − b</td></tr><tr><td>90° crossing</td><td>√(a² + b²)</td></tr><tr><td>Any angle</td><td>√(a² + b² − 2ab · cos angle)</td></tr><tr><td>Climb and descent</td><td>add the rates</td></tr><tr><td>Time</td><td>distance ÷ closing speed</td></tr></table>
<ul><li>Here: 300 kt and 400 kt at 90°, so 500 kt.</li><li>Relative speed now: <b><span data-v="vr"></span></b>.</li></ul>`,
    acts: [['in:ang=20', '20°'], ['in:ang=90', '90°'], ['in:ang=180', '180°'], ['view:rel', 'Moving with you'], ['view:over', 'Overview'], ['view:eye', 'Your eyes']],
    x: 'If times are given instead of distances, make miles first. Then find one closing speed. Then divide.',
    q: { q: 'Two aircraft leave the same airport at the same time on tracks 90° apart, at 300 kt and 400 kt. How far apart are they after 12 minutes?', a: ['100 NM', '140 NM', '20 NM', '70 NM'], c: 0, why: 'Relative speed 500 kt. 500 × 12 ÷ 60 = 100 NM.' } },
];
const lessonItems = LESSONS.filter(l => !l.g); let LES = null;
/* ---- Bedienung ---- */
for (const l of lessonItems) l.labels = ['You', 'Other', 'Plan', 'Storm', 'Target', 'Meeting', 'Overtaking', 'Next point', 'The point', 'Reduce', 'Same level', 'Closest', 'Start', 'Relative'];
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'relative-motion', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
function lesAfter() { fillLive(); }
function fillLive() {
  const q = NOW, A = { res: () => FL.txt, x: () => nmS(FL.x), vr: () => kt(FL.vr || q.vr), brg: () => brgS(q.brg), cpa: () => FL.dTxt || '', rng: () => rngS(q.d), size: () => degS(viewAng(TYPES[FL.oth].span, Math.max(q.d, 0.01))), ttg: () => q.vc > 1 ? tmS(q.d / q.vc * 3600) : 'passed' };
  $$('#lessons [data-v]').forEach(e => { const f = A[e.dataset.v], v = f ? f() : ''; if (e.textContent !== v) e.textContent = v; });
}
function setupLesson(k) { if (k < 0) return; const s = lessonItems[k].set; load(s.k, s.v, { mode: 'les', view: s.view }); }
// Knöpfe: «in:k=v,k=v», «view:…», «jump:Anteil»; mehrere mit «|»
function act(c) {
  if (c.includes('|')) { c.split('|').forEach(act); return; } const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'jump') { S.t = FL.T * +v; S.done = false; S.play = true; placeAll(1); syncUi(); return; }
  const n = { ...S.v }; for (const p of v.split(',')) { const [a, b] = p.split('='); n[a] = +b; } load(S.k, n, { mode: S.mode, view: S.view, soft: true });
}
function lesActive(c) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'jump') return false; return v.split(',').every(p => { const [a, b] = p.split('='); return S.v[a] === +b; }); }
