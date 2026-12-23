// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Fall und Ansicht ein.
// Inhalt nach den EASA-Lernzielen zu Lernen und Fertigkeiten in 040. Grundbegriffe (Konditionierung, Gedächtnisarten, SRK, Maslow)
// zeigt informationsverarbeitung/, Fehlerarten und TEM crm-tem/, Stress stress-entscheidung/.
const LESSONS = [
  { g: 'Learning something new' },
  { t: 'Learn a flow by heart', s: 'You are the student', set: { mode: 'flow' },
    b: `<p>Six controls in a fixed order, eight times. For two tries you see the list, then you are on your own. Press <b>Start</b> in the picture.</p>
<ul><li class="lr" data-r="flow"></li><li>At first you read a word, search the control, tap, read the next word. Later the <b>next place comes by itself</b>.</li><li>Nobody told you how to get faster. Repeating with a clear goal and instant feedback did it.</li></ul>`,
    acts: [['view:flow', 'Back to the panel']],
    x: 'Learning is a lasting change in behaviour through practice or experience. A skill is an organised, coordinated activity, acquired by practice: fast, accurate and with little effort.',
    q: { q: 'What is meant by a skill?', a: ['An organised and coordinated activity learned by practice', 'A reflex you are born with', 'Knowledge about a procedure', 'The ability to work under stress'], c: 0, why: 'Knowing the procedure is not enough. The skill comes from doing it again and again.' } },
  { t: 'Your learning curve', s: 'Big steps first, small steps later', set: { mode: 'curve' },
    b: `<p>Each blue column is the time of one try. If you have done the flow, these are <b>your own</b> times, otherwise an example. The orange line is the curve through them.</p>
<ul><li class="lr" data-r="curve"></li><li>From try 1 to 2 you gain more than from 7 to 8. This pattern is called the <b>power law of practice</b>.</li><li>The curve gets flat but never quite level. Experts still improve, only slowly.</li></ul>`,
    acts: [['mode:flow', 'Do the flow again'], ['mode:curve', 'The curve']],
    x: 'Learning curve: rapid progress at the start, then less and less gain per repetition. A flat part does not mean that learning has stopped.',
    q: { q: 'How does performance normally change with practice?', a: ['Fast gains at first, then smaller and smaller ones', 'The same gain with every repetition', 'No gain at first, then a sudden jump', 'It gets worse after ten repetitions'], c: 0, why: 'Each doubling of the number of tries brings roughly the same relative gain, so single tries bring less and less.' } },
  { t: 'Thinking about every step', s: 'Cognitive phase', labels: ['Conscious control'], set: { mode: 'phase', reps: 1, view: 'back' },
    b: `<p>First try. The orange line is the way of the hand, the balls are <b>pauses for thinking</b>: a big ball is a long pause. In the head, the yellow spot of <b>conscious control</b> burns brightly.</p>
<ul><li>Every step is a decision: what comes next, where is it, is this the right one?</li><li>The hand searches, the eyes follow it, and <b>no attention is left</b> for the radio or the view outside.</li><li>An instructor helps most by explaining, showing and keeping other tasks away.</li></ul>`,
    acts: [['view:back', 'From behind'], ['view:head', 'Into the head'], ['reps:1', 'Try 1'], ['reps:5', 'Try 5']],
    x: 'Cognitive phase: the learner thinks consciously about each action. Slow, many errors, high workload. Verbal instruction and demonstration help.',
    q: { q: 'A student pilot has to think about every single movement in the flare. Which phase is this?', a: ['Cognitive phase', 'Associative phase', 'Autonomous phase', 'Motivation phase'], c: 0, why: 'Conscious thinking about the parts of the task is the mark of the first phase.' } },
  { t: 'Steps grow together', s: 'Associative phase', labels: ['Conscious control', 'Routine'], set: { mode: 'phase', reps: 40, view: 'back' },
    b: `<p>After 40 tries the line is smoother and most balls have gone. What is left are <b>three blocks</b> of two steps each. Between the blocks the student still thinks for a moment.</p>
<ul><li>One step now <b>calls up the next</b>. That is what associative means.</li><li>Errors become rare and the student notices them alone.</li><li>Step up the tries and watch six blocks become three, two and one.</li></ul>`,
    acts: [['reps:12', '12 tries'], ['reps:40', '40 tries'], ['reps:100', '100 tries'], ['view:head', 'Into the head']],
    x: 'Associative phase: the separate parts are linked into one smooth action. Errors decrease, less attention is needed. If practice stops here, the skill stays unreliable.',
    q: { q: 'What happens in the associative phase of learning a skill?', a: ['Single steps are linked into a smooth sequence', 'The rules are read for the first time', 'The skill runs without any attention', 'Old skills are deleted'], c: 0, why: 'The steps are known. Now they join, and one triggers the next.' } },
  { t: 'It runs by itself', s: 'Autonomous phase', labels: ['Conscious control', 'Routine'], set: { mode: 'phase', reps: 1000, view: 'back' },
    b: `<p>A thousand tries. One start, then all six movements run through. In the head, <b>routine</b> glows green and conscious control is nearly dark. The captain already looks outside.</p>
<ul><li>The same flow takes a fraction of the time and hardly any attention. The rest is free for flying, talking, planning.</li><li>Pull the slider <b>Repetitions</b> in the tab Phases from 1 to 1,000.</li><li>The price: what runs by itself also runs <b>unchecked</b>. The last lessons show where that leads.</li></ul>`,
    acts: [['reps:1', 'Try 1'], ['reps:40', '40 tries'], ['reps:1000', '1,000 tries'], ['view:head', 'Into the head']],
    x: 'Autonomous (automatic) phase: the skill runs without conscious control, attention is free for other tasks. The order is cognitive → associative → autonomous (Anderson, Fitts and Posner).',
    q: { q: 'What is the correct order of the phases of learning a skill?', a: ['Cognitive, associative, autonomous', 'Associative, cognitive, autonomous', 'Autonomous, associative, cognitive', 'Cognitive, autonomous, associative'], c: 0, why: 'First think, then connect, then let it run.' } },
  { t: 'A programme in the head', s: 'Motor programmes', labels: ['Conscious control', 'Routine'], set: { mode: 'phase', reps: 1000, view: 'head' },
    b: `<p>Look into the captain's head. For one moment, <b>conscious control</b> gives the order to start. After that the <b>motor programme</b> steers the hand.</p>
<ul><li>A motor programme is a stored set of commands: start it, and the parts follow in the right order and rhythm.</li><li>It needs a decision only for the <b>start</b>. Changing it halfway is hard.</li><li>So the two dangerous moments are the start (is it the right programme?) and the end (did it do what I wanted?).</li></ul>`,
    acts: [['reps:1', 'Beginner'], ['reps:1000', 'Expert'], ['view:head', 'Into the head'], ['view:back', 'From behind']],
    x: 'Motor programme: a set of learned commands that runs without conscious attention. Starting it takes a conscious decision, carrying it out does not.',
    q: { q: 'When does a well-learned motor programme need conscious attention?', a: ['Above all when it is started', 'During every single movement', 'Never', 'Only at night'], c: 0, why: 'Choosing and starting is a decision. The rest runs by itself, which is why the result must be checked.' } },
  { g: 'Practising well' },
  { t: 'The plateau', s: 'When nothing seems to move', set: { mode: 'land', lk: 'learn', ln: 32, view: 'side' },
    b: `<p>Landings of a student in the simulator. Each post stands where the wheels touched, its height shows <b>how hard</b>. Green is on the mark, red is far off.</p>
<ul><li>Go from 12 to 20 landings: a clear step forward. From 20 to 44: hardly any. This is a <b>plateau</b>.</li><li>Then go to 60. The old way had reached its limit, and a new one was forming, such as looking further ahead.</li><li>A plateau is <b>normal</b>. What helps: a break, another exercise, a new aim point. What hurts: giving up or pushing harder.</li></ul>`,
    acts: [['ln:12', '12'], ['ln:20', '20'], ['ln:44', '44'], ['ln:60', '60'], ['view:top', 'From above']],
    x: 'A learning plateau is a period without visible progress. It is a normal part of learning and does not mean that the limit of ability has been reached.',
    q: { q: 'A student has made no visible progress for several lessons. What is the most likely explanation?', a: ['A plateau, which is normal in learning', 'The student has reached the limit of ability', 'The skill has become automatic', 'The student has too much talent'], c: 0, why: 'Progress often stops for a while before the next step. The instructor should explain this and vary the training.' } },
  { t: 'Know what you did', s: 'Feedback', set: { mode: 'land', lk: 'blind', ln: 60, view: 'side' },
    b: `<p>Sixty landings without <b>anyone telling the student</b> where the wheels touched. Then the same number with feedback after each one.</p>
<ul><li>Without feedback, the posts stay spread out and too far down the runway. Practice alone made the <b>error</b> a habit.</li><li>Good feedback is soon, exact and about <b>one thing</b>: "70 metres long, you held it off".</li><li>In the end the student has to feel the error alone. So a good instructor asks first: "How was that one?"</li></ul>`,
    acts: [['lk:blind', 'Without feedback'], ['lk:learn', 'With feedback'], ['view:top', 'From above'], ['view:side', 'From the side']],
    x: 'Learning needs feedback (knowledge of results). Practising an error strengthens the error, and unlearning it later takes longer than learning it right.',
    q: { q: 'What happens when a skill is practised many times without feedback?', a: ['Errors can become a firm habit', 'It always becomes perfect', 'It is forgotten at once', 'It goes back to the cognitive phase'], c: 0, why: 'Repetition strengthens what is done, right or wrong.' } },
  { t: 'One at a time or mixed', s: 'What feels better is not always better', set: { mode: 'land', lk: 'block', test: false, view: 'side' },
    b: `<p>Thirty landings in three winds: from the left (<b>blue</b>), none (<b>white</b>), from the right (<b>orange</b>). This student does ten of each in a row. The other one gets them mixed.</p>
<ul><li>During <b>training</b>, the student with blocks looks better. The mixed one struggles.</li><li>Now press <b>A week later</b> and compare again. The picture has turned round.</li><li>Mixed practice forces you to find the right answer <b>anew each time</b>, and that is what the real flight asks for. The very first tries may still be in blocks.</li></ul>`,
    acts: [['mx:block0', 'Blocks: training'], ['mx:mix0', 'Mixed: training'], ['mx:block1', 'Blocks: a week later'], ['mx:mix1', 'Mixed: a week later']],
    x: 'Performance during training is not the same as learning. Varied practice is harder at first, but the skill lasts longer and transfers better to new situations.',
    q: { q: 'Why can mixed practice be better, although results in training look worse?', a: ['The right action has to be recalled anew each time', 'It takes less time', 'It needs no instructor', 'It avoids all errors'], c: 0, why: 'Recalling and choosing is part of the skill. In blocks, this part is not trained.' } },
  { t: 'Flying the chair', s: 'Mental practice', labels: ['Conscious control', 'Routine'], set: { mode: 'phase', reps: 40, mental: true, view: 'back' },
    b: `<p>The hands stay still. Only the white dot moves: the captain goes through the flow <b>in the mind</b>, step by step, and the head works as if it were real.</p>
<ul><li>Mental practice builds and keeps the same programme. It works best when the movement is <b>already known</b>.</li><li>Do it in real time, in the right order, with every call and every look.</li><li>It adds to real practice, it does not replace it: the hands get no feedback. Ideal before a check flight or for a drill you never need.</li></ul>`,
    acts: [['mental:1', 'In the mind'], ['mental:0', 'With the hands'], ['view:head', 'Into the head']],
    x: 'Mental rehearsal improves performance, above all together with physical practice. It is useful for rarely used drills and before demanding phases of flight.',
    q: { q: 'What is true for mental rehearsal of a procedure?', a: ['It improves performance, best combined with real practice', 'It has no effect', 'It replaces simulator training completely', 'It only helps complete beginners'], c: 0, why: 'Going through a known sequence in the mind strengthens it, but real feedback is still needed.' } },
  { t: 'How much drive is good?', s: 'Motivation and difficulty', set: { mode: 'drive', drive: 50, hard: 0 },
    b: `<p>The height of the surface is <b>performance</b>. To the right the drive grows, to the back the task gets harder. The white line runs along the best points.</p>
<ul><li>Start with an <b>easy</b> task and raise the drive: more helps for a long time.</li><li>Now a <b>hard</b> task: the best point comes much earlier. With very high drive, performance falls off steeply.</li><li>That is why a relaxed learner gets further with new and difficult things. Success, interest and clear small goals give the right drive. Fear gives too much.</li></ul>`,
    acts: [['dv:35/0', 'Easy, little drive'], ['dv:80/0', 'Easy, much drive'], ['dv:36/1', 'Hard, medium drive'], ['dv:85/1', 'Hard, much drive']],
    x: 'Motivation speeds up learning. Too little and too much both reduce performance, and the more difficult the task, the lower the best level (Yerkes-Dodson).',
    q: { q: 'Which level of arousal is best for a difficult task?', a: ['A lower one than for an easy task', 'The highest possible', 'A higher one than for an easy task', 'None at all'], c: 0, why: 'The harder the task, the earlier the performance drops with rising arousal.' } },
  { g: 'Keeping it' },
  { t: 'The forgetting curve', s: 'Most of it goes in the first hours', set: { mode: 'forget' },
    b: `<p>In 1885 Hermann Ebbinghaus learned lists of meaningless syllables and later learned them again. The columns show how much <b>effort he saved</b> the second time. <b>Blue</b> is Ebbinghaus, <b>orange</b> a repeat from 2015.</p>
<ul><li>After 20 minutes 58 % was left, after a day 34 %, after a month 21 %.</li><li>The fall is steep at first, then slow. What survives the first days tends to stay.</li><li>These were lists <b>without meaning</b>. What you understand and use fades much more slowly.</li></ul>`,
    acts: [['view:front', 'Front view'], ['mode:plan', 'What helps against it']],
    x: 'Forgetting is fastest right after learning and then slows down. Meaning, repetition and use keep knowledge available.',
    q: { q: 'When is most of newly learned, meaningless material forgotten?', a: ['In the first hours after learning', 'After about one year', 'Evenly over the months', 'Only when new material is learned'], c: 0, why: 'The curve falls steeply at first and then levels out.' } },
  { t: 'Cram or spread', s: 'The same work, a different result', set: { mode: 'plan', day: 30 },
    b: `<p>Three students and one exam. <b>Red</b> studies once. <b>Orange</b> studies four times on the same day. <b>Green</b> studies four times too, but on day 0, 3, 10 and 24. Each ball is a study session.</p>
<ul><li>Move the <b>day of the exam</b>. If it is tomorrow, cramming wins.</li><li>In all later weeks, green is far ahead, with the same number of sessions.</li><li>Repeat when you have <b>just begun to forget</b>. Testing yourself counts double: finding the answer is the practice.</li></ul>`,
    acts: [['day:1', 'Exam tomorrow'], ['day:14', 'In 2 weeks'], ['day:30', 'In a month'], ['day:60', 'In 2 months']],
    x: 'Spaced practice is better for long-term memory than massed practice. Several short sessions beat one long one.',
    q: { q: 'You have eight hours to learn a subject for an exam in one month. What is best?', a: ['Several short sessions spread over the weeks', 'Eight hours on the first day', 'Eight hours on one Sunday in the middle', 'Reading everything once, slowly'], c: 0, why: 'Each repetition after a gap makes the memory more lasting.' } },
  { t: 'What fades first', s: 'Hands remember, heads forget', set: { mode: 'fade' },
    b: `<p>Sixteen airline pilots flew a Boeing 747 simulator without the usual automation. Each tower stands for one task, each slice for one pilot. <b>Red</b> means: an error.</p>
<ul><li>Flying by hand and tuning a VOR still went well, even with little recent practice.</li><li>What suffered was <b>thinking ahead</b>: which course, where is the missed approach point, which instrument is wrong?</li><li>Another study with 126 airline pilots found: <b>recent</b> hand flying counts more than total hours. Short-haul crews flew the raw-data ILS better than long-haul crews.</li></ul>`,
    acts: [['view:front', 'Front view']],
    x: 'Motor skills last long but get rusty. Knowledge and decision skills fade faster without use. Recurrent training must cover both.',
    q: { q: 'Which skills suffered most when pilots flew without automation in the 2014 study?', a: ['Cognitive tasks such as navigating and spotting failures', 'Tuning and flying to a VOR', 'Holding the controls', 'Reading the checklist'], c: 0, why: 'Hand-eye skills were rusty but mostly intact. Tracking the position and recognising failures suffered.' } },
  { g: 'When routine goes wrong' },
  { t: 'The wrong lever', s: 'Airbus A320, Amsterdam 2016', labels: ['Gear lever', 'Flap lever'], set: { mode: 'slip', slip: 'eztz', view: 'back' },
    b: `<p>After take-off the pilot flying asks for gear up. The commander, on the left, means the gear and moves the <b>flap lever</b>. Watch the two columns: <b>blue</b> is the intention, <b>orange</b> the habit. The higher one starts its programme.</p>
<ul><li>The commander had 13,800 hours, 11,100 of them on this type. Experience does not protect here, it is the <b>condition</b> for this error.</li><li>It is an <b>action slip</b>: the plan is right, the execution is wrong. It strikes in familiar tasks while the head is elsewhere.</li><li>He noticed at once and told the pilot flying, who lowered the nose. Look at it from outside.</li></ul>`,
    acts: [['slip:ok', 'As it should be'], ['slip:eztz', 'The slip'], ['view:out', 'From outside'], ['view:back', 'From behind']],
    x: 'Action slip: the intention is correct, but a wrong, well-learned action is carried out. Typical for experienced people in routine tasks with little attention.',
    q: { q: 'A pilot wants to raise the gear but moves the flap lever. What is this?', a: ['An action slip', 'A mistake in the plan', 'A violation', 'A lack of knowledge'], c: 0, why: 'The plan was right. The error happened in the automatic execution.' } },
  { t: 'A habit made in ten minutes', s: 'Airbus A300, Gatwick 2011', labels: ['Gear lever', 'Flap lever'], set: { mode: 'slip', slip: 'majs', view: 'back' },
    b: `<p>Before departure the slats show a fault. The co-pilot moves the lever between 0 and 15 <b>about six times</b> to clear it. Watch the orange column over the flap lever grow. Then comes the take-off.</p>
<ul><li>"Gear up", and the hand does what it has just practised. At 280 ft the slats start to retract and the speed drops from <b>176 to 166 kt</b>.</li><li>The stall warning sounded twice. The commander lowered the nose and asked for the gear again, and only then was the slip found.</li><li>Something you have just done many times is <b>primed</b>. After an unusual action, tell each other: "Careful with that lever today."</li></ul>`,
    acts: [['slip:majs', 'Play it again'], ['view:out', 'From outside'], ['view:back', 'From behind']],
    x: 'Recent repetition and distraction raise the risk of an action slip. The investigators (AAIB) saw both here: a freshly built motor skill and a mind busy with the slat problem.',
    q: { q: 'What made the slip at Gatwick more likely?', a: ['The same lever had just been moved several times', 'The co-pilot did not know the gear lever', 'The gear lever was broken', 'The order was unclear'], c: 0, why: 'The repeated movement on the ground had built a fresh programme, and the slat problem took up attention.' } },
  { t: 'Another type', s: 'When old learning gets in the way', set: { mode: 'type' },
    b: `<p>Same flow, but <b>flap lever and gear lever have swapped places</b> in the order. You know this. Will your hand know it too?</p>
<ul><li class="lr" data-r="type"></li><li><b>Negative transfer</b>: an old habit disturbs the new task. It is worst when things are <b>nearly the same</b>.</li><li><b>Positive transfer</b>: the four unchanged steps help you.</li><li>Old habits come back under stress, even years after a type rating. This is why the differences are trained separately.</li></ul>`,
    acts: [['mode:flow', 'First flow'], ['mode:type', 'Another type']],
    x: 'Positive transfer: earlier learning helps. Negative transfer (habit interference): earlier learning disturbs, above all with similar cockpits and under stress.',
    q: { q: 'When is negative transfer most likely?', a: ['When a new cockpit is similar, but some controls differ', 'When everything is completely different', 'When both cockpits are identical', 'When the pilot has no experience'], c: 0, why: 'The familiar surroundings trigger the old programme, and at one point it no longer fits.' } },
  { t: 'Stop the slip', s: 'Touch, look, then move', labels: ['Gear lever', 'Flap lever'], set: { mode: 'slip', slip: 'majs', conf: true, view: 'back' },
    b: `<p>The same case, one difference: the hand <b>touches</b> the lever, the eyes <b>look</b> at it, and only then it moves. One second is enough.</p>
<ul><li>The wrong programme still starts. But the short stop brings conscious control back, and the lever has not moved yet.</li><li>In the tab <b>Slips</b> you set attention and fresh habit yourself. Find the point where the flap lever wins.</li><li>Few actions in a cockpit have to be fast. Gear and flaps are not among them.</li></ul>`,
    acts: [['conf:1', 'With the check'], ['conf:0', 'Without'], ['at:20/6', 'Little attention, fresh habit'], ['at:100/6', 'Full attention, fresh habit']],
    x: 'Defences against action slips: a short pause before moving a control, looking at it, saying it aloud, and checking the result.',
    q: { q: 'What protects best against moving the wrong lever in a routine phase?', a: ['Pausing with the hand on the lever and looking at it', 'Moving it as fast as possible', 'More hours on the type', 'Not talking about it'], c: 0, why: 'The pause gives conscious control the chance to compare the plan with the hand.' } },
  { t: 'You are the monitor', s: 'Catch it before it happens', set: { mode: 'catch' },
    b: `<p>Your last task: a call, and the first officer's hand sets off. If it goes to the <b>wrong lever</b>, press <b>Stop!</b> Eight calls, a few of them are slips.</p>
<ul><li class="lr" data-r="catch"></li><li>Whoever only <b>listens</b> misses it: the call is always right. You have to look at the hand and at the result.</li><li>Monitoring is a skill too. It has to be practised, and it fades like all others.</li><li>Say it early and short: "Stop, flaps."</li></ul>`,
    acts: [['mode:catch', 'Start again']],
    x: 'Two pilots only protect each other if the second one actively compares: what was ordered, what does the hand do, what does the aircraft do?',
    q: { q: 'Why did the crew at Gatwick notice the slip late?', a: ['The order and the answer sounded normal', 'The stall warning had failed', 'Nobody had asked for the gear', 'The slats cannot be seen on the displays'], c: 0, why: 'The commander first saw strange speeds, compared the standby instrument and only then saw that the gear was still down.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'learning-skill', open: openLesson, act, isActive, after: () => liveRes() }); }
const DEF = { reps: 1, mental: false, slip: 'ok', conf: false, att: 100, cyc: 0, lk: 'learn', ln: 60, test: false, day: 30, drive: 50, hard: 0.5 };
function openLesson(k) { const s = lessonItems[k].set; Object.assign(S, DEF); for (const n in s) if (n in DEF) S[n] = s[n]; setMode(s.mode, s.view); syncUi(); }
// eigene Ergebnisse im Text («Try it»)
function liveRes() {
  $$('#lessons .lr').forEach(e => {
    const k = e.dataset.r, f = RES.flow, t = RES.type, c = RES.catch; let h = 'Your result appears here after the test.';
    if (k === 'flow' && f) h = `You went from <b>${sec(f.t[0])}</b> to <b>${sec(f.t[f.t.length - 1])}</b>, with ${f.err} wrong tap${f.err === 1 ? '' : 's'}.`;
    if (k === 'curve') { const p = R.powerFit(f ? f.t : R.EXAMPLE); h = f ? `${p.b > 0 ? `Each doubling of the tries made you <b>${Math.round((1 - Math.pow(2, -p.b)) * 100)} %</b> faster.` : 'You were quick from the start, so your curve is flat.'}` : 'This is an example. Do the flow first, then you see your own curve.'; }
    if (k === 'type' && t) h = `Your hand took the old way <b>${t.hab} time${t.hab === 1 ? '' : 's'}</b> in ${t.t.length} tries.`;
    if (k === 'catch' && c) h = `You caught <b>${c.caught} of ${c.bad}</b> slips${c.fa ? ` and stopped ${c.fa} correct movement${c.fa > 1 ? 's' : ''}` : ''}.`;
    if (e._h !== h) { e._h = h; e.innerHTML = h; }
  });
}
// Knöpfe in den Lektionen und im Menü
const MODEOF = { reps: 'phase', mental: 'phase', slip: 'slip', conf: 'slip', att: 'slip', cyc: 'slip', at: 'slip', lk: 'land', ln: 'land', mx: 'land', day: 'plan', drive: 'drive', hard: 'drive', dv: 'drive' };
function isActive(c) {
  const [k, v] = c.split(':'); if (k === 'mode') return S.mode === v; if (k === 'view') return S.view === v; if (MODEOF[k] && MODEOF[k] !== S.mode) return false;
  if (k === 'mx') return v === S.lk + (S.test ? 1 : 0); if (k === 'dv') { const [a, b] = v.split('/'); return S.drive === +a && S.hard === +b; } if (k === 'at') { const [a, b] = v.split('/'); return S.slip === 'own' && !S.conf && S.att === +a && S.cyc === +b; }
  if (typeof S[k] === 'boolean') return S[k] === (v === '1') && !(k === 'conf' && S.slip === 'own'); return String(S[k]) === v;
}
function act(c) {
  const [k, v] = c.split(':'); if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); syncUi(); return; } if (k === 'mode') { setMode(v); syncUi(); return; }
  if (k === 'mx') { S.lk = v.slice(0, -1); S.test = v.endsWith('1'); } else if (k === 'dv') { const [a, b] = v.split('/'); S.drive = +a; S.hard = +b; } else if (k === 'at') { const [a, b] = v.split('/'); S.slip = 'own'; S.conf = false; S.att = +a; S.cyc = +b; } else S[k] = typeof S[k] === 'boolean' ? v === '1' : /^-?[\d.]+$/.test(v) ? +v : v;
  if (k === 'lk' && (v === 'learn' || v === 'blind')) S.test = false; if (k === 'att' || k === 'cyc') S.slip = 'own'; if (k === 'ln' && S.lk !== 'blind') S.lk = 'learn'; if (k === 'conf' && S.slip === 'own' && LES && Rahmen.inLesson) S.slip = 'majs';
  if (MODEOF[k] && S.mode !== MODEOF[k]) setMode(MODEOF[k]); else { if (MODEOF[k] === 'slip') { slipStart(); if (S.view === 'back') go('back'); } if (k === 'reps' || k === 'mental') PH.t = 0; place(); }
  changed(); syncUi();
}
