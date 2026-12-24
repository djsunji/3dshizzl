// Lektionen: jede stellt Szene, Blick, Bewegung und Zeit ein. Schritte macht der gemeinsame Rahmen (gemeinsam/rahmen.js).
const LESSONS = [
  { g: 'Three signals in your head' },
  { t: 'Reading in bumpy air', s: 'The inner ear feels it, the eyes do not', labels: ['Eyes', 'Inner ear', 'Expected', 'Mismatch'],
    set: { sit: 'read', view: 'head', t: 10 },
    b: `<p>The aircraft moves up and down. The <b>inner ear</b> (magenta) reports every swing. The <b>eyes</b> (blue) look at a book that moves along, so they report: nothing moves.</p>
<p>The brain compares both with what it <b>expects</b> (yellow). Here nothing fits. The red band is the <b>mismatch</b>, and it is what makes you sick.</p>`,
    acts: [['sit:read', 'Reading'], ['sit:window', 'Looking outside'], ['view:all', 'Whole person'], ['tab:conf', 'All situations']],
    x: 'Motion sickness is caused by a <b>mismatch between the signals of the eyes, the vestibular system and the body, and what the brain expects</b>.',
    q: { q: 'You read a book in a moving cabin. What do your eyes report?', a: ['No motion', 'More motion than the inner ear', 'The same motion as the inner ear', 'Only rotation'], c: 0, why: 'Book and head move together. The picture on the retina stands still.' } },
  { t: 'Look outside', s: 'Two senses agree again', labels: ['Eyes', 'Inner ear', 'Mismatch', 'Window'],
    set: { sit: 'window', view: 'head', t: 10 },
    b: `<p>Now the eyes see the <b>horizon</b> move against the window. Blue and magenta swing together, and the red band shrinks.</p>
<p>A little mismatch is left. A passenger cannot know when the next swing comes, so the expectation runs behind.</p>`,
    acts: [['sit:window', 'Looking outside'], ['sit:read', 'Reading'], ['view:all', 'Whole person']],
    x: 'First advice for a sick passenger: <b>look outside at the horizon and keep the head still</b>.',
    q: { q: 'Why does a view of the horizon help?', a: ['Eyes and inner ear report the same motion', 'The aircraft moves less', 'The inner ear switches off', 'More light reaches the brain'], c: 0, why: 'The motion stays the same. Only the disagreement gets smaller.' } },
  { t: 'Why the pilot stays well', s: 'Your hands tell the brain what comes', labels: ['Expected', 'Mismatch'],
    set: { sit: 'pilot', view: 'head', t: 30 },
    b: `<p>The same bumps, the same head. But this person <b>flies</b>. The brain knows what the hands command and expects the motion at the right moment. The yellow band lies exactly on the magenta one.</p>
<p>Compare the share of people who would vomit after the same time.</p>`,
    acts: [['sit:pilot', 'Flying'], ['sit:window', 'Passenger, looking outside'], ['sit:read', 'Passenger, reading']],
    x: 'The person <b>in control</b> is least affected. A sick student often feels better when <b>flying gently by hand</b>.',
    q: { q: 'The driver of a car is well, the passenger is sick. Why?', a: ['The driver can predict the motion', 'The driver is moved less', 'The driver breathes more air', 'The passenger sits further back'], c: 0, why: 'The expectation of the driver matches the felt motion.' } },
  { t: 'Closing the eyes', s: 'Better than reading, worse than looking', labels: ['Eyes', 'Inner ear', 'Mismatch'],
    set: { sit: 'closed', view: 'head', t: 20 },
    b: `<p>With closed eyes the false message «nothing moves» disappears. The inner ear still reports motion, and no picture explains it.</p>
<p>So the mismatch gets smaller, but it does not vanish. Lying back with the <b>head supported</b> helps in addition, because the head moves less.</p>`,
    acts: [['sit:closed', 'Eyes closed'], ['sit:read', 'Reading'], ['sit:window', 'Looking outside']],
    x: 'No window seat: <b>close the eyes, lean the head back, do not read</b>.',
    q: { q: 'A passenger on the aisle feels sick and cannot see outside. What helps most?', a: ['Close the eyes and rest the head', 'Read to forget it', 'Watch a film on the phone', 'Turn the head often to look around'], c: 0, why: 'Reading and screens add the false message that nothing moves.' } },
  { t: 'The simulator: just the reverse', s: 'The picture moves, the body does not', labels: ['Eyes', 'Inner ear', 'Expected', 'Mismatch'],
    set: { sit: 'sim', view: 'head', t: 20 },
    b: `<p>Now the person sits still. Only the <b>picture</b> on the screen moves. The eyes report flight, the inner ear reports a chair on the floor.</p>
<p>The conflict is reversed, but the feeling is the same: <b>simulator sickness</b>. Virtual reality glasses do it too.</p>`,
    acts: [['sit:sim', 'In front of a screen'], ['mode:sim', 'In the flight simulator'], ['sit:read', 'Reading']],
    x: 'Two types: <b>vestibular signal without visual motion</b> (cabin, ship) and <b>visual motion without vestibular signal</b> (simulator, VR).',
    q: { q: 'Which signal is missing in a simulator without motion?', a: ['The signal of the vestibular organ', 'The signal of the eyes', 'The engine noise', 'The expectation of the pilot'], c: 0, why: 'The eyes see a flight that the inner ear does not feel.' } },
  { t: 'No balance organ, no sickness', s: '28 hours in a storm', labels: ['No balance organ', 'Healthy'],
    set: { mode: 'crowd', study: 'ear' },
    b: `<p>In the 1960s researchers sailed through a storm on the North Atlantic. Winds of 40 knots, waves of about 12 metres. On board were 10 people <b>without a working balance organ</b> and 20 healthy people.</p>
<p>All 20 healthy people became sick, 15 of them vomited. Of the 10 others <b>nobody</b> did, although they were afraid too.</p>`,
    acts: [['study:ear', 'The storm'], ['sit:read', 'Back to the head']],
    x: 'The <b>vestibular organ</b> is necessary for motion sickness. Fear alone does not cause it, but it can make it worse.',
    q: { q: 'What did the storm study show?', a: ['Without a working vestibular organ nobody became sick', 'Fear is the only cause', 'Strong people do not become sick', 'Only people with poor eyes become sick'], c: 0, why: 'Both groups were afraid, but only the group with a working organ fell ill.' } },
  { t: 'Head down in a turn', s: 'The Coriolis effect', labels: ['Inner ear', 'Expected', 'Mismatch'],
    set: { sit: 'nod', view: 'head', t: 10 },
    b: `<p>The aircraft turns steadily, shown by the floor. After a while the inner ear no longer feels the turn. Then the pilot <b>bends the head</b> to pick up a pen.</p>
<p>The canals tilt within the turn. Several of them fire at once, and the pilot feels a <b>tumble</b> that does not exist. One nod can be enough for nausea.</p>`,
    acts: [['sit:nod', 'Nod in the turn'], ['view:all', 'Whole person'], ['sit:window', 'Straight flight']],
    x: '<b>Coriolis effect</b>: head movement during a turn. Strong disorientation and nausea. So: <b>move the head slowly and as little as possible</b>.',
    q: { q: 'How do you avoid the Coriolis effect in a turn?', a: ['Avoid quick head movements', 'Look into the turn quickly', 'Close one eye', 'Breathe faster'], c: 0, why: 'Without a head movement the canals stay in the plane of the turn.' } },
  { g: 'Which motion, which seat' },
  { t: 'Slow is worse than fast', s: 'Five seconds per swing', labels: ['Share who vomit', 'Level line'],
    set: { mode: 'cab', view: 'side', f: 0.2, a: 0.1, t: 60 },
    b: `<p>Tests with hundreds of people in a moving cabin gave a clear result. Slow swings of about <b>0.2 Hz</b>, one in five seconds, make most people sick. Fast shaking is unpleasant, but rarely causes vomiting.</p>
<p>The columns show how many people would vomit after an hour. All three buttons use the <b>same strength</b> in g.</p>`,
    acts: [['f:0.2', '0.2 Hz, slow'], ['f:0.4', '0.4 Hz'], ['f:0.65', '0.65 Hz, faster'], ['tab:cab', 'Curve']],
    x: 'The critical frequency is about <b>0.2 Hz</b> (range about 0.1 to 0.5 Hz). Above 1 Hz vibration tires you, but hardly makes you sick.',
    q: { q: 'Which motion is most likely to make people sick?', a: ['A slow heave with one swing in five seconds', 'A vibration with 20 swings per second', 'A single hard landing', 'A steady climb'], c: 0, why: 'One swing in five seconds is 0.2 Hz.' } },
  { t: 'Strength and time add up', s: 'Move the time bar', labels: ['Share who vomit'],
    set: { mode: 'cab', view: 'rear', f: 0.2, a: 0.12, t: 5 },
    b: `<p>Each disc is one passenger: green is well, yellow has the first signs, red vomits. Everybody has a different limit. Let the <b>time</b> run.</p>
<p>Weak motion for two hours can do the same as strong motion for half an hour.</p>`,
    acts: [['a:0.06', 'Weak motion'], ['a:0.12', 'Moderate'], ['a:0.2', 'Strong'], ['t:10', 'After 10 min'], ['t:60', 'After 1 h']],
    x: 'The risk grows with the <b>strength and the duration</b> of the motion. A short way out of the bumpy air is worth it.',
    q: { q: 'What reduces the number of sick passengers when the bumps cannot be avoided?', a: ['Less time in the bumpy layer', 'More service in the cabin', 'Dimmed windows', 'A higher cabin temperature'], c: 0, why: 'Less exposure means fewer people reach their limit.' } },
  { t: 'The best seat', s: 'Near the wing', labels: ['Centre of gravity', 'Share who vomit'],
    set: { mode: 'cab', view: 'side', f: 0.18, a: 0.12, t: 60 },
    b: `<p>The aircraft does not only heave, it also <b>pitches</b>. It turns around its centre of gravity, which lies near the wing. Nose and tail move up and down on a long lever.</p>
<p>The columns are lowest <b>near the wing</b>. Look at the seat map as well.</p>`,
    acts: [['view:side', 'From the side'], ['view:plan', 'Seat map'], ['view:rear', 'Last rows'], ['view:wing', 'Near the wing']],
    x: 'Sensitive passengers sit <b>over the wing</b>, close to the centre of gravity, best at a window.',
    q: { q: 'Which seat do you give a passenger who gets sick easily?', a: ['A window seat over the wing', 'An aisle seat in the last row', 'A seat next to the aft galley', 'A middle seat at the front'], c: 0, why: 'Least motion, and a view of the horizon.' } },
  { t: 'Where the passengers look', s: 'Windows against phones', labels: ['Share who vomit'],
    set: { mode: 'cab', view: 'plan', f: 0.2, a: 0.12, t: 60, gaze: 'read' },
    b: `<p>You look down into the cabin, the nose is on the left. At first everybody looks at a <b>book or phone</b>. Then the people at the windows look <b>outside</b>.</p>
<p>The motion is the same in all cases. Compare the rows of discs along the windows.</p>`,
    acts: [['gaze:read', 'All look at screens'], ['gaze:closed', 'All close their eyes'], ['gaze:mix', 'Window seats look out']],
    x: 'Simple advice in the cabin: <b>put the phone away, look outside or close the eyes</b>.',
    q: { q: 'Which announcement helps in long light bumps?', a: ['Please look outside or close your eyes', 'Please watch the film', 'Please read the menu', 'Please turn to your neighbour'], c: 0, why: 'All others keep the eyes on something that moves with the cabin.' } },
  { t: 'Who gets sick first?', s: 'Children, and nearly everyone in the end', labels: ['Share who vomit'],
    set: { mode: 'cab', view: 'plan', f: 0.2, a: 0.16, t: 30 },
    b: `<p>People differ a lot. Some are pale after ten minutes, some never.</p>
<ul><li>Children <b>under 2</b> are rarely affected.</li><li>The peak is at about <b>7 to 12 years</b>, then it falls.</li><li>Women are somewhat more sensitive than men, but age matters much more.</li><li>Migraine, lack of sleep, alcohol, heat, smells and <b>anxiety</b> lower the limit.</li></ul>`,
    acts: [['t:10', 'After 10 min'], ['t:30', 'After 30 min'], ['t:120', 'After 2 h']],
    x: 'Motion sickness is a <b>normal reaction</b>, not an illness. Most sensitive: <b>children between about 7 and 12</b>.',
    q: { q: 'Which statement is correct?', a: ['Almost every healthy person can become motion sick', 'Only weak people become motion sick', 'Babies are the most sensitive', 'Adults over 50 are the most sensitive'], c: 0, why: 'It takes only enough motion for enough time.' } },
  { g: 'Symptoms' },
  { t: 'The first signs', s: 'It starts long before vomiting', labels: ['Stomach', 'Comparison'],
    set: { sit: 'read', view: 'body', a: 0.12, t: 8 },
    b: '', w: `<p>Let the time run and watch the skin and the stomach. The stages follow in this order:</p>
<table class="res"><tr><td>First</td><td>yawning, warmth, uneasy stomach</td></tr><tr><td>Then</td><td>pale skin, cold sweat, silence</td></tr><tr><td>Later</td><td>nausea, more saliva, dizziness</td></tr><tr><td>Last</td><td>vomiting, exhaustion</td></tr></table>`,
    acts: [['t:10', 'First signs'], ['t:25', 'Pale'], ['t:45', 'Nausea'], ['t:100', 'Vomiting']],
    x: 'Typical: <b>pallor, cold sweat, nausea, vomiting</b>. A quiet student is a warning. After vomiting many feel better, but only for a while.',
    q: { q: 'Your student becomes silent, yawns and is pale. What do you suspect?', a: ['The start of airsickness', 'Good concentration', 'Decompression sickness', 'Too much oxygen'], c: 0, why: 'Act now. Later it takes much longer to recover.' } },
  { t: 'Sick at the controls', s: 'The performance drops first', labels: ['Student', 'Instructor'],
    set: { mode: 'fly', plan: 'go', view: 'crew', t: 24 },
    b: `<p>This instructor follows the plan and does not react. The student reads the chart in the bumps, then come the steep turns. The colour of the student shows the stage.</p>
<p>A sick pilot is <b>slower, looks at fewer instruments and does not care</b> about small errors any more. The danger starts long before vomiting.</p>`,
    acts: [['plan:go', 'Carry on'], ['plan:good', 'React early'], ['view:eyes', 'Eyes of the student'], ['view:out', 'From outside']],
    x: 'MED.A.020: do not fly when you know of a <b>decrease in medical fitness</b>. In a crew: <b>say it early and hand over control</b>.',
    q: { q: 'You are flying and feel nausea. What do you do?', a: ['Tell the other pilot and hand over control', 'Say nothing, it will pass', 'Fly faster to land earlier', 'Take a tablet and carry on'], c: 0, why: 'The other pilot can only help if they know it.' } },
  { g: 'What helps' },
  { t: 'First aid in the air', s: 'Air, horizon, head still, hands on', labels: ['Student', 'Fresh air'],
    set: { mode: 'fly', plan: 'air', view: 'crew', t: 25 },
    b: `<p>At the first signs the instructor acts:</p>
<ul><li>Stop the manoeuvre and fly <b>level and smoothly</b>.</li><li><b>Fresh, cool air</b> to the face.</li><li><b>Eyes outside</b>, head still against the headrest.</li><li>Let the student <b>fly gently</b>, if they want to.</li><li>If it does not get better: <b>end the lesson</b>.</li></ul>`,
    acts: [['plan:air', 'Fresh air'], ['plan:look', 'Eyes outside'], ['plan:give', 'Student flies'], ['plan:calm', 'Climb to smooth air']],
    x: 'Open the <b>air vents</b>, loosen clothing, look at a <b>point outside</b>, avoid <b>head movements</b>, then land as soon as it makes sense.',
    q: { q: 'Which measure is wrong for a sick student?', a: ['Practise steep turns to get used to it', 'Open the air vents', 'Look at the horizon', 'Keep the head still'], c: 0, why: 'More motion at this moment only makes it worse.' } },
  { t: 'Fly for your passengers', s: 'Smooth, trimmed, coordinated', labels: ['Student', 'Instructor'],
    set: { mode: 'fly', plan: 'calm', view: 'out', t: 25 },
    b: `<p>You can influence the motion. Thermals bump below the clouds, above them the air is often smooth. An early flight in the morning helps too.</p>
<p>Fly <b>in trim, with the ball in the centre</b> and gentle bank. Tell passengers what comes next: «We are turning left now.» Then their brain can expect it.</p>`,
    acts: [['plan:calm', 'Climb to smooth air'], ['plan:go', 'Stay in the thermals'], ['view:out', 'From outside'], ['view:crew', 'In the cockpit']],
    x: 'Avoid turbulence, <b>small bank angles, coordinated flight</b>, announce manoeuvres, keep first flights short.',
    q: { q: 'Why do you announce a turn to nervous passengers?', a: ['Their expectation then matches the motion', 'The turn becomes smaller', 'It is required by law', 'It raises the cabin pressure'], c: 0, why: 'What the brain expects does not make a mismatch.' } },
  { t: 'Tablets: not for pilots', s: 'They work, and they make you tired', labels: ['Stomach', 'Comparison'],
    set: { sit: 'read', view: 'body', t: 20 },
    b: '', w: `<p>Remedies damp the signals in the brain. They damp attention as well.</p>
<table class="res"><tr><td>Tablets against travel sickness</td><td>drowsiness, slower reactions</td></tr><tr><td>Scopolamine patch</td><td>dry mouth, blurred near vision, drowsiness</td></tr><tr><td>Wristbands</td><td>no better than a placebo</td></tr></table>
<p>Passengers take tablets <b>before</b> the flight. They need one to four hours to work, the patch six to eight.</p>`,
    acts: [['view:body', 'Head and stomach'], ['view:head', 'The three signals'], ['sit:pilot', 'Flying']],
    x: 'Remedies with a <b>sedating effect</b> and flying do not go together (MED.A.020). Ask the <b>AME</b> before you take any medicine.',
    q: { q: 'A pilot wants to take a remedy against airsickness before a solo flight. What is right?', a: ['Do not fly with it, ask the AME', 'Take it one hour before take-off', 'Take half of it', 'Take it with coffee'], c: 0, why: 'Drowsiness and blurred near vision are typical side effects.' } },
  { t: 'The brain learns', s: 'The best protection of all', labels: ['Day 1', 'Day 5', 'One week later'],
    set: { mode: 'crowd', study: 'hab' },
    b: `<p>People sat in a heaving cabin for two hours on five days in a row. On <b>day 1</b> 11 of 14 vomited. On <b>day 5</b> it was 1 of 9. Five people had given up.</p>
<p>After a <b>week without motion</b> 4 of 9 vomited again. The brain had learned a new expectation and partly lost it.</p>`,
    acts: [['study:hab', 'The test cabin'], ['ad:1', 'Head of an adapted person'], ['ad:0', 'Head on day 1']],
    x: '<b>Adaptation</b> works better than any drug. It needs <b>regular exposure</b>, and part of it is lost after a break.',
    q: { q: 'A student flies once a month and is sick every time. What helps?', a: ['Shorter flights, but more often', 'Longer flights, but less often', 'A tablet before each flight', 'Changing to the back seat'], c: 0, why: 'The adaptation fades between flights that are far apart.' } },
  { t: 'After the simulator', s: 'Experience makes it worse', labels: ['Instructors', 'Students'],
    set: { mode: 'crowd', study: 'sim' },
    b: `<p>In a US Navy helicopter simulator <b>60 %</b> of the instructors reported symptoms, but only <b>12 %</b> of the students. The orange discs show it for 25 people each.</p>
<p>An experienced brain knows exactly how the aircraft should feel. So it notices every missing motion.</p>`,
    acts: [['study:sim', 'The numbers'], ['mode:sim', 'In the simulator'], ['sit:sim', 'The three signals']],
    x: 'Simulator sickness: <b>more in experienced pilots</b>. Symptoms usually pass within an hour, but may last longer. <b>Do not fly or drive</b> until you feel well.',
    q: { q: 'Why do instructors get simulator sickness more often than beginners?', a: ['Their expectation of the real motion is stronger', 'They are older and see less', 'They sit in a moving seat', 'They fly the simulator faster'], c: 0, why: 'A stronger expectation makes a bigger mismatch.' } },
  { t: 'Airsick and still a pilot', s: '92 students', labels: ['Student', 'Instructor'],
    set: { mode: 'fly', plan: 'good', view: 'crew', t: 20 },
    b: `<p>Of 92 flight students of the US Navy <b>71 %</b> felt airsick at least once and <b>36 %</b> vomited at least once. On the first flight 28 % were affected, on the second 17 %. Strong manoeuvres later brought it back.</p>
<p>For stubborn cases there is training with a rotating chair and relaxation. In Canada <b>17 of 22</b> students returned to flying.</p>`,
    acts: [['plan:good', 'React early'], ['plan:go', 'Carry on'], ['study:hab', 'The brain learns']],
    x: 'Airsickness on the first flights <b>says nothing about the ability</b> of a student. Most adapt within the first lessons.',
    q: { q: 'A student vomits on the second flight. What do you tell them?', a: ['This is common and usually passes with regular flying', 'You are not fit to be a pilot', 'Skip breakfast and lunch from now on', 'Take a tablet before every solo flight'], c: 0, why: 'Reassurance also lowers the anxiety, which makes sickness worse.' } },
  { g: 'Your turn' },
  { t: 'You are the instructor', s: 'Teach much, but keep the student well', labels: ['Student', 'Instructor'],
    set: { mode: 'fly', view: 'crew', t: 0 },
    b: `<p>The lesson has <b>six parts</b>. Before each part you decide how to fly it. Watch the face of your student.</p>
<p>If you only follow the plan, the student vomits. If you go home at once, nobody learns anything.</p>`,
    acts: [['new', 'Start the lesson'], ['tab:fly', 'Open the decisions'], ['plan:good', 'Show a good solution']],
    x: 'React to the <b>first signs</b>, not to vomiting. A short good lesson teaches more than a long bad one.',
    q: { q: 'When does the instructor change the plan?', a: ['At the first signs', 'When the student vomits', 'After the last exercise', 'Only if the student asks for it'], c: 0, why: 'Many students say nothing because they are ashamed.' } },
];
const lessonItems = LESSONS.filter(l => l.t); let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'motion-sickness', open: setupLesson, act, isActive }); }
const PLANS = { go: ['go', 'go', 'go', 'go', 'go', 'go'], good: ['go', 'go', 'look', 'air', 'calm', 'give'], air: ['go', 'go', 'go', 'air', 'calm', 'give'], look: ['go', 'go', 'go', 'look', 'calm', 'give'], give: ['go', 'go', 'go', 'give', 'give', 'give'], calm: ['go', 'go', 'go', 'calm', 'calm', 'calm'] };
const reset = () => Object.assign(S, DEF, { list: [] });
function setupLesson(k) {
  curLes = k; if (k < 0) return; quizOff(); const s = lessonItems[k].set; reset(); for (const n of ['sit', 'f', 'a', 'gaze']) if (s[n] !== undefined) S[n] = s[n]; if (s.study) S.set = s.study; if (s.plan) { S.list = PLANS[s.plan].slice(); S.auto = true; }
  setMode(s.mode || 'head', s.t || 0, s.view, true);
}
const split = c => { const i = c.indexOf(':'); return i < 0 ? [c, ''] : [c.slice(0, i), c.slice(i + 1)]; };
function isActive(c) {
  const [k, v] = split(c); return k === 'view' ? S.view === v : k === 'sit' ? inH() && S.sit === v : k === 'mode' ? S.mode === v : k === 'study' ? inG() && S.set === v : k === 'f' || k === 'a' ? inCb() && S[k] === +v : k === 'gaze' ? inCb() && S.gaze === v : k === 'ad' ? inH() && S.ad === (v === '1') : k === 'plan' ? inF() && S.auto && S.list.join() === PLANS[v].join() : k === 'new' ? inF() && !S.auto : false;
}
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = split(g);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); if (LES) LES.refresh(); return; }
  if (k === 't') { seek(+v, false); return; }
  if (k === 'sit') { S.sit = v; if (!inH()) setMode('head', Math.max(S.t, 10), 'head', true); else { S.play = true; changed(); syncUi(); } return; }
  if (k === 'ad') { S.ad = v === '1'; if (!inH()) { S.sit = 'read'; setMode('head', 60, 'head', true); } changed(); syncUi(); return; }
  if (k === 'mode') { setMode(v, Math.max(S.t, 20), null, true); return; }
  if (k === 'study') { S.set = v; setMode('crowd', 0, null, true); return; }
  if (k === 'f' || k === 'a') { S[k] = +v; changed(); syncUi(); return; }
  if (k === 'gaze') { S.gaze = v; changed(); syncUi(); return; }
  if (k === 'plan') { S.list = PLANS[v].slice(); S.auto = true; const t = v === 'go' || v === 'good' ? 12 : 22; if (inF()) { LSN = MS.lesson(S.list); seek(t, true); } else setMode('fly', t, 'crew', true); return; }
  if (k === 'new') newFly();
}
