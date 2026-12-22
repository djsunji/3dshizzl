// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Fall und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 040.03.01 (Human information processing): Aufmerksamkeit und Wachsamkeit, Wahrnehmung,
// Gedächtnis, Wahl der Antwort und Lernen. Fehlerarten, TEM, Zusammenarbeit und Stress stehen in crm-tem/, Müdigkeit in muedigkeit/,
// Täuschungen beim Fliegen in orientierung/. Watch verrät bei den Versuchen nie, worauf es ankommt.
const LESSONS = [
  { g: 'From signal to action' },
  { t: 'The way through the head', s: 'Sense, notice, understand, decide, act', labels: ['Attention', 'Working memory', 'Decision', 'Perception'],
    set: { mode: 'mind', view: 'all', rate: 1.2 },
    b: `<p>Signals reach the eye (<b>blue</b>), the ear (<b>amber</b>) and the skin (<b>green</b>). Follow one of them through the glass head until it comes out as an action.</p>
<p>The stations: <b>sensory memory</b>, <b>attention</b>, <b>perception</b>, <b>working memory</b>, <b>decision</b>, <b>response</b>. Long-term memory at the back helps at every step.</p>
<ul><li>The senses deliver far more than you can use. <b>Attention</b> is the spotlight that picks out a few signals.</li><li>The gate of the <b>decision</b> lets only <b>one</b> through at a time. That is why people do things one after the other when they get difficult.</li><li>Raise the number of signals and watch how many are never noticed.</li></ul>`,
    acts: [['rate:0.4', 'Quiet cruise'], ['rate:1.2', 'Normal'], ['rate:3', 'Busy approach'], ['view:dec', 'Decision gate']],
    x: 'Order: sensation → sensory memory → attention → perception → working memory and decision → response, with feedback. The decision channel has a limited capacity: practically one decision at a time.',
    q: { q: 'What limits the human most when several difficult decisions come at once?', a: ['Decisions are made one after the other', 'The eye sees only one thing', 'Long-term memory is full', 'The muscles react too slowly'], c: 0, why: 'The senses work in parallel, but conscious decisions pass through a single channel.' } },
  { t: 'Sensory memory', s: 'Half a second for the eye, a few for the ear', labels: ['Visual store', 'Auditory store', 'Touch'],
    set: { mode: 'mind', view: 'senses', rate: 3 },
    b: `<p>Before you notice anything, the raw signal waits for a moment in a <b>sensory memory</b>. Each sense has its own. Watch how quickly the points fade in the three glasses.</p>
<ul><li><b>Visual</b> (iconic) store: about <b>0.5 to 1 second</b>.</li><li><b>Auditory</b> (echoic) store: some <b>2 to 8 seconds</b>. That is why you can still "hear" a radio call that you did not listen to at first.</li><li>What attention does not fetch in time is gone, without you ever knowing.</li></ul>`,
    acts: [['focus:v', 'Attend to the eye'], ['focus:a', 'Attend to the ear'], ['focus:all', 'Attend to everything'], ['rate:0.4', 'Fewer signals'], ['rate:3', 'Many signals']],
    x: 'Sensory memory: large capacity, very short. Iconic (visual) about 0.5–1 s, echoic (auditory) about 2–8 s. It gives the brain time to decide what deserves attention.',
    q: { q: 'Someone speaks to you while you read. You ask "Pardon?" and then know what was said. Which memory made this possible?', a: ['Echoic memory', 'Iconic memory', 'Episodic memory', 'Procedural memory'], c: 0, why: 'The sound stays in the auditory store for a few seconds, long enough to fetch it afterwards.' } },
  { g: 'Perception' },
  { t: 'You see what you expect', s: 'Bottom-up and top-down',
    set: { mode: 'perc', perc: 'b13', ctx: 'let' },
    b: `<p>Read the row out loud. Then switch to the column and read again, from top to bottom.</p>
<ul><li>The <b>pink sign in the middle never changes</b>. Between A and C it is a B, between 12 and 14 it is a 13.</li><li><b>Bottom-up</b>: the lines reach the eye. <b>Top-down</b>: knowledge, context and expectation decide what they mean.</li><li>In flight: you expect "cleared to land" and hear it, although the tower said something else. A readback is there for this.</li></ul>`,
    acts: [['ctx:let', 'With letters'], ['ctx:num', 'With numbers'], ['ctx:both', 'Both']],
    x: 'Perception = giving meaning to a sensation. Bottom-up: driven by the data. Top-down: driven by experience, expectation, motivation and context. Perception is therefore subjective.',
    q: { q: 'A crew expects a clearance and "hears" it in an unclear call. What is at work?', a: ['Top-down processing', 'Bottom-up processing', 'Echoic decay', 'Hypovigilance'], c: 0, why: 'Expectation fills the gap: the meaning comes from knowledge, not from the signal.' } },
  { t: 'One picture, two meanings', s: 'The brain picks one model',
    set: { mode: 'perc', perc: 'cube', face: 0 },
    b: `<p>Look at the cube for 20 seconds without moving it. Which side is in front? For most people it <b>flips</b> after a while.</p>
<ul><li>The picture on the retina stays the same. Only your <b>mental model</b> changes.</li><li>You cannot see both versions at once. The brain settles for one and defends it.</li><li>Now <b>drag the cube</b>: one more piece of information and the doubt is gone. In the cockpit: look for a second, independent source.</li></ul>`,
    acts: [['face:1', 'Blue side in front'], ['face:2', 'Orange side behind'], ['face:0', 'Only lines'], ['view:pfront', 'Back to the start']],
    x: 'A mental model is an internal picture of the situation. If it is wrong, it is very convincing: people look for evidence that fits and ignore the rest. Cross-check with independent sources.',
    q: { q: 'What is the best protection against a wrong mental model?', a: ['Checking with an independent source', 'Looking longer at the same display', 'Trusting the first impression', 'Deciding faster'], c: 0, why: 'The same source gives the same answer. Only different information can show that the model is wrong.' } },
  { t: 'Order and illusions', s: 'How shapes are grouped',
    set: { mode: 'perc', perc: 'dials', dials: 'mixed' },
    b: `<p>One of these 16 gauges is <b>wrong</b>: its needle does not point to the middle of the scale. Find it. Then turn all scales the same way and look again.</p>
<ul><li>With all needles parallel, the odd one jumps out. The brain <b>groups</b> what is similar, close together or in line. Good cockpits use this.</li><li>Grouping also deceives. In the second picture, which <b>pink line</b> is longer? Then lay the rule on it.</li><li>Knowing about an illusion does not make it go away. Measure, or trust the instrument.</li></ul>`,
    acts: [['dials:mixed', 'Scales mixed'], ['dials:same', 'Scales aligned'], ['lines:0', 'Which line is longer?'], ['lines:1', 'Lay the rule on it']],
    x: 'Gestalt principles: proximity, similarity, continuity, closure, figure and ground. Müller-Lyer illusion: equal lines look different because of the arrowheads.',
    q: { q: 'Why are engine gauges often mounted so that all needles are parallel in normal operation?', a: ['A deviation stands out at once', 'The needles move faster', 'The values are easier to read exactly', 'It saves space'], c: 0, why: 'The eye groups equal directions. One needle out of line breaks the pattern.' } },
  { g: 'Attention' },
  { t: 'Picking one voice', s: 'Selective attention',
    set: { mode: 'radio' },
    b: `<p>You are <b>Alpine 214</b>. Many crews are on the frequency. Answer only your own calls. Press <b>Start</b> in the picture.</p>
<p>If you like, let the calls be read out loud.</p>
<ul><li class="lr" data-r="radio"></li><li>Your callsign gets through even when you are busy. This is the <b>cocktail party effect</b>.</li><li>The rest is filtered out and hardly reaches memory: the last question shows it.</li><li><b>Similar callsigns</b> slip through the filter. That is why ATC changes them or warns you.</li></ul>`,
    acts: [['voice:1', 'Read the calls out loud'], ['voice:0', 'Text only']],
    x: 'Selective attention: concentrating on one source and suppressing others. Cocktail party effect: a personally important signal, such as your callsign, breaks through.',
    q: { q: 'You talk to your colleague and still react when your callsign is called. What is this called?', a: ['Cocktail party effect', 'Divided attention', 'Environmental capture', 'Echoic decay'], c: 0, why: 'Important signals pass the filter although your attention is somewhere else.' } },
  { t: 'Two things at once', s: 'Divided attention',
    set: { mode: 'dual' },
    b: `<p>First you fly alone, then you only watch the light, then you do <b>both</b>. Drag the bar, or use the arrow keys. Cancel the light with its button or the space bar.</p>
<ul><li class="lr" data-r="dual"></li><li>Usually both tasks get worse, or one of them does. You are <b>switching quickly</b>, not really doing both.</li><li>It works better when one task is automatic, or when they use different channels, such as looking and listening.</li><li>This is why one pilot flies and the other talks and sets.</li></ul>`,
    acts: [['view:eye', 'Captain\'s eyes'], ['view:ck', 'Cockpit']],
    x: 'Divided attention: time-sharing between tasks. Total capacity is limited. Priorities: aviate, navigate, communicate.',
    q: { q: 'When is it easiest to do two tasks at the same time?', a: ['When one of them is automatic', 'When both need conscious decisions', 'When both are visual', 'When both are new'], c: 0, why: 'A well-trained skill needs hardly any attention, so the rest stays free for the second task.' } },
  { t: 'Count the speed alerts', s: 'A task for full concentration',
    set: { mode: 'count' },
    b: `<p>Final approach, 22 seconds. The speed box on the PFD turns <b>amber</b> now and then, sometimes only briefly. Count exactly. Do this once <b>before</b> you read on.</p>
<ul><li class="lr" data-r="count"></li><li>Whoever counts well often misses what happens on the runway. This is <b>inattentional blindness</b>: the eyes point there, but attention does not.</li><li>In a NASA simulator, some experienced airline pilots with a head-up display did not see an aircraft on their runway.</li><li>The cure is a fixed <b>scan</b>: instruments, outside, instruments. And two pilots with different tasks.</li></ul>`,
    acts: [],
    x: 'Focused attention makes you blind for the unexpected, even in the middle of the field of view. Looking is not the same as seeing.',
    q: { q: 'A pilot looks straight at the runway but does not notice an aircraft on it. Why?', a: ['Attention was on another task', 'The aircraft was in the blind spot of the eye', 'The visual store was full', 'Night vision had not adapted'], c: 0, why: 'Without attention, a signal in the visual store fades without ever being perceived.' } },
  { t: 'Find the change', s: 'Change blindness',
    set: { mode: 'flick', blank: 1 },
    b: `<p>Something in this cockpit keeps switching between two states. In between, the picture goes blank for a moment, like a blink. <b>Tap</b> what changes.</p>
<ul><li class="lr" data-r="flick"></li><li>Normally <b>movement</b> pulls the eye to a change. The blank hides the movement, so you have to compare from memory, piece by piece.</li><li>The same happens when you look away, blink or read a chart: afterwards the mode has changed and nobody notices.</li><li>So call out every change: <b>"Speed, LOC star"</b>.</li></ul>`,
    acts: [['blank:1', 'With the blank'], ['blank:0', 'Without the blank']],
    x: 'Changes that happen during a glance away are easily missed. Defence: systematic scan, call-outs of mode changes, and comparing with the expected state.',
    q: { q: 'Why should the crew call out every mode change on the FMA?', a: ['Changes are easily missed when nobody looked at that moment', 'The FMA is too small to read', 'ATC needs the information', 'The recorder cannot store modes'], c: 0, why: 'Without the movement as a cue, a change stays unnoticed. The call-out forces both pilots to look.' } },
  { t: 'The long watch', s: 'Vigilance and hypovigilance',
    set: { mode: 'react', rare: 1 },
    b: `<p><b>Vigilance</b> is staying ready for rare signals over a long time. Here come only three in about 45 seconds. Stay on the screen and press as fast as you can.</p>
<ul><li class="lr" data-r="rare"></li><li>Imagine this for five hours. After about <b>20 to 30 minutes</b> of monitoring, people detect clearly less.</li><li><b>Hypovigilance</b>: between awake and asleep. Signs: heavy eyelids, staring, slow answers, missed calls, head nodding.</li><li>What helps: talk, stand up, change tasks, light, eat, controlled rest after the company procedure.</li></ul>`,
    acts: [['rare:1', 'Long watch'], ['rare:0', 'Quick series for comparison']],
    x: 'Attention = concentrating on something now. Vigilance = staying alert over time. Monotony, tiredness, comfortable warmth and low workload reduce it.',
    q: { q: 'What is hypovigilance?', a: ['A state of reduced alertness close to sleep', 'Too much attention on one display', 'An illness of the inner ear', 'Fear of making an error'], c: 0, why: 'Alertness drops in monotonous phases, often without the person noticing.' } },
  { g: 'Memory' },
  { t: 'Seven, plus or minus two', s: 'The size of working memory',
    set: { mode: 'span' },
    b: `<p>Digits appear on the engine display, one at a time. Type them back. How far do you get?</p>
<ul><li class="lr" data-r="one"></li><li><b>Working memory</b> (short-term memory) holds about <b>7 ± 2</b> items, for roughly <b>10 to 20 seconds</b> without repeating.</li><li>One more item pushes an old one out. Look at the seven cups in the glass head.</li><li>A clearance with heading, level, speed, frequency and squawk is already at the limit: <b>write it down</b>.</li></ul>`,
    acts: [['go:span', 'Digits one by one'], ['go:wm', 'Seven cups in the head']],
    x: 'Working memory: 7 ± 2 separate items, about 10–20 s. Lost by displacement (new items) and decay (time). Kept alive by rehearsal.',
    q: { q: 'How many separate items can working memory hold on average?', a: ['7 ± 2', '3 ± 1', '12 ± 2', 'There is no limit'], c: 0, why: 'About five to nine separate items. Grouping them into chunks lets you hold more information.' } },
  { t: 'Chunking', s: 'Three digits, one item',
    set: { mode: 'span', chunk: 1 },
    b: `<p>The same test, but the digits come in <b>groups of three</b>. Read each group as one number.</p>
<ul><li class="lr" data-r="chunk"></li><li>A <b>chunk</b> counts as one item. "118 435" is two items, "1 1 8 4 3 5" is six.</li><li>Known things make strong chunks: 1013 is standard pressure, 7600 is radio failure. These come out of <b>long-term memory</b>.</li><li>Other helpers: repeat it silently, link it to something, use a <b>mnemonic</b> such as "Aviate, navigate, communicate".</li></ul>`,
    acts: [['chunk:1', 'In groups'], ['chunk:0', 'One by one']],
    x: 'Ways to increase working memory: chunking, rehearsal, association, mnemonics. The number of chunks stays 7 ± 2, but each chunk carries more.',
    q: { q: 'What does chunking do?', a: ['It combines single items into larger units', 'It extends the time in the echoic store', 'It deletes old items', 'It moves skills into working memory'], c: 0, why: 'Each group takes only one place, so more information fits.' } },
  { t: 'Interrupted', s: 'What a question from the cabin does',
    set: { mode: 'span', dist: 1 },
    b: `<p>Five digits, no problem. But before you may type them, you have to solve a few sums for 12 seconds. Three rounds.</p>
<ul><li class="lr" data-r="dist"></li><li>The sums stop you from <b>repeating</b> the digits, and they take up places themselves.</li><li>In a classic experiment, people remembered only <b>about one in ten</b> three-letter groups after 18 seconds of counting backwards. See the curve in the tab Memory.</li><li>An interrupted checklist: start again, or go back several items. Never trust "I think we were here".</li></ul>`,
    acts: [['dist:1', 'With sums'], ['dist:0', 'Without sums'], ['tab:memory', 'The curve']],
    x: 'Interruptions wipe working memory because rehearsal stops. After an interruption of a checklist, restart it or go back to a point that is certain.',
    q: { q: 'A checklist is interrupted by a call from the cabin. What is the safest way to go on?', a: ['Start again or go back to a certain point', 'Go on where you believe you stopped', 'Skip to the last item', 'Leave it to the other pilot'], c: 0, why: 'The place in the list was held in working memory, and exactly that was overwritten.' } },
  { t: 'Long-term memory', s: 'Facts, events, skills', labels: ['Semantic', 'Episodic', 'Procedural'],
    set: { mode: 'mind', view: 'ltm', rate: 0.8, rehearse: 1 },
    b: `<p>At the back of the head: three shelves with practically <b>unlimited</b> space, for years or for life.</p>
<p><b>Semantic</b> memory holds facts and meaning. <b>Episodic</b> memory holds events. <b>Procedural</b> memory holds skills.</p>
<ul><li>Semantic: VA is the design manoeuvring speed. Episodic: your first solo. Procedural: how to flare.</li><li>Things get in by <b>repeating</b> and by <b>understanding</b>. Getting them out is the hard part: rarely used drills are in there but cannot be found quickly. That is what recurrent training is for.</li><li>Episodic memory is <b>rebuilt</b> every time and coloured by expectation. Two witnesses, two stories.</li><li><b>Amnesia</b>, for example after a blow to the head, mostly takes the events. Skills usually stay.</li></ul>`,
    acts: [['amn:0', 'Healthy'], ['amn:1', 'Amnesia'], ['view:all', 'Whole head'], ['view:ltm', 'The shelves']],
    x: 'Long-term memory: semantic (facts, rules), episodic (events, changes over time) and procedural (skills, motor programmes). Skills are kept in long-term memory. Problem: retrieval, not space.',
    q: { q: 'Which memory holds the memory of your first solo flight?', a: ['Episodic memory', 'Semantic memory', 'Procedural memory', 'Echoic memory'], c: 0, why: 'It is a personal event. How to land the aircraft is stored in procedural memory.' } },
  { g: 'Decision and reaction' },
  { t: 'Reaction time', s: 'One signal, one key',
    set: { mode: 'react', n: 1 },
    b: `<p>One signal, one answer: the fastest a human can be. Press <b>HYD</b> as soon as it appears. Six times.</p>
<ul><li class="lr" data-r="r1"></li><li>Simple reactions take about <b>0.2 seconds</b>, a little less for sound. Your value also contains the delay of the screen.</li><li>At 140 kt you cover <b>72 metres every second</b>. A rejected take-off needs far longer than this test: recognise, decide, act.</li><li>Expecting the signal is what makes you fast. Unprepared, it takes several times as long.</li></ul>`,
    acts: [['n:1', '1 key'], ['tab:reaction', 'All results']],
    x: 'Response time = time to perceive + decide + act. A fast answer is not always a correct one. Preparation and expectation shorten it, and so does practice.',
    q: { q: 'What shortens the reaction time most in a real emergency?', a: ['Being mentally prepared for it', 'A brighter cockpit', 'Being under very high stress', 'More warning lights'], c: 0, why: 'If the decision is made beforehand, as in a take-off briefing, only recognising and acting are left.' } },
  { t: 'More choices, more time', s: 'Choice reaction',
    set: { mode: 'react', n: 4 },
    b: `<p>Now the screen can name one of four systems, later one of eight. Do both and compare with one key.</p>
<ul><li class="lr" data-r="r4"></li><li class="lr" data-r="r8"></li><li>Every <b>doubling</b> of the choices adds roughly the same amount, about <b>0.15 seconds</b>. This is <b>Hick's law</b>.</li><li>So a good procedure leaves few choices at the critical moment. After V1 there is only one: go.</li></ul>`,
    acts: [['n:1', '1 key'], ['n:2', '2 keys'], ['n:4', '4 keys'], ['n:8', '8 keys'], ['tab:reaction', 'Your curve']],
    x: 'Choice reaction time grows with the number of possible signals and answers. Fixed decisions before the flight take choices away from the critical phase.',
    q: { q: 'What happens to the reaction time when the number of possible answers rises?', a: ['It gets longer', 'It stays the same', 'It gets shorter', 'It becomes zero with practice'], c: 0, why: 'More alternatives mean more information to process before the answer.' } },
  { t: 'Fast or right', s: 'Under time pressure',
    set: { mode: 'react', n: 4, stress: 1 },
    b: `<p>The same four keys, but a bar runs out and the light flashes red. Answer before it is empty.</p>
<ul><li class="lr" data-r="r4s"></li><li>Under pressure, people trade <b>accuracy for speed</b>. Answers come faster, and more of them are wrong.</li><li>Pilots have shut down the wrong engine this way. Few emergencies need an answer within a second. Fly the aircraft, look, let the other pilot confirm, then act.</li><li>For the few that do, there are <b>memory items</b>, trained until they run by themselves.</li></ul>`,
    acts: [['stress:1', 'Time pressure'], ['stress:0', 'No pressure'], ['n:8', '8 keys'], ['n:4', '4 keys']],
    x: 'Speed–accuracy trade-off: hurrying increases the error rate. High arousal also favours the best-trained answer, even if it does not fit.',
    q: { q: 'An engine warning comes up in cruise. Why should you not act within the first second?', a: ['Quick answers under pressure are more often wrong', 'The warning needs time to warm up', 'Reaction time is shorter later', 'Memory items are forbidden'], c: 0, why: 'There is time to identify and confirm. Shutting down the wrong engine is far worse than a few seconds of delay.' } },
  { g: 'Learning and behaviour' },
  { t: 'Why keys stay in place', s: 'Motor programmes',
    set: { mode: 'react', n: 4, moving: 1 },
    b: `<p>Now the four keys <b>change places</b> every time. Compare with fixed keys.</p>
<ul><li class="lr" data-r="r4m"></li><li>With fixed keys the hand soon finds its own way: a <b>motor programme</b> (mental schema) builds up in long-term memory.</li><li>It runs without attention. That makes you fast, and it frees the head.</li><li>The other side: it also runs in the wrong place. After a change of aircraft type, the hand goes to where the switch <b>used to be</b>.</li></ul>`,
    acts: [['moving:1', 'Keys move'], ['moving:0', 'Keys fixed']],
    x: 'Motor programmes are learned patterns that run without conscious control. Advantage: fast, little attention. Risk: triggered at the wrong moment (action slip), or carried over to another type (negative transfer).',
    q: { q: 'What is a motor programme?', a: ['A learned pattern of movement that runs without conscious control', 'A checklist for starting the engine', 'A reflex you are born with', 'A mode of the autopilot'], c: 0, why: 'It is built up by practice and stored in long-term memory.' } },
  { t: 'Three phases of learning', s: 'Cognitive, associative, automatic', labels: ['Attention', 'Working memory'],
    set: { mode: 'srk', srk: 'know', reps: 1, view: 'all' },
    b: `<p>The same task on the first try, after 50 tries and after 1,000. Watch how the path through the head gets shorter.</p>
<ul><li><b>Cognitive</b> phase: you think about every step. Slow, many errors, no attention left over.</li><li><b>Associative</b> phase: single steps join together. Errors get fewer.</li><li><b>Automatic</b> phase: it runs by itself, and you can talk at the same time.</li><li>Practice helps most at the start, then the curve flattens. <b>Mental training</b>, going through it in your head, really counts too. Without practice, skills fade.</li></ul>`,
    acts: [['reps:1', 'First try'], ['reps:50', 'After 50'], ['reps:1000', 'After 1,000'], ['tab:mind', 'Practice curve']],
    x: 'Phases of skill acquisition (Anderson): cognitive → associative → automatic (autonomous). Plateaus are normal. Planning ahead and mental rehearsal improve performance.',
    q: { q: 'In which phase can a pilot fly and talk at the same time without trouble?', a: ['Automatic phase', 'Cognitive phase', 'Associative phase', 'In none of them'], c: 0, why: 'The skill no longer needs working memory, so attention is free.' } },
  { t: 'Skill, rule, knowledge', s: 'Three levels of behaviour', labels: ['Attention', 'Working memory', 'Long-term memory', 'Decision'],
    set: { mode: 'srk', srk: 'skill', view: 'all' },
    b: `<p>Jens Rasmussen described three levels at which people act. Switch between them and watch the path, the time and the tank of attention above the head.</p>
<ul><li><b>Skill-based</b>: hand flying, the flare. Fast, hardly any attention. Risk: slips and lapses through habit and distraction.</li><li><b>Rule-based</b>: if this, then that. SOPs and checklists. Risk: the wrong rule for the situation.</li><li><b>Knowledge-based</b>: something new without a rule. You have to think. Slow, and it empties the tank. Risk: wrong model, missing knowledge.</li><li>Good training moves work <b>down</b> the levels, so the top one stays free.</li></ul>`,
    acts: [['srk:skill', 'Skill'], ['srk:rule', 'Rule'], ['srk:know', 'Knowledge']],
    x: 'Rasmussen (SRK): skill-based = automatic, rule-based = stored rules and procedures, knowledge-based = problem solving in new situations. Errors at skill level are slips and lapses; at the other two, mistakes.',
    q: { q: 'A crew works through a QRH checklist for a hydraulic failure. Which level is this?', a: ['Rule-based', 'Skill-based', 'Knowledge-based', 'Reflex'], c: 0, why: 'The situation is recognised and a stored procedure is followed.' } },
  { t: 'Four ways to learn', s: 'Conditioning, insight, imitation', labels: ['Long-term memory', 'Response', 'Decision'],
    set: { mode: 'mind', view: 'all', rate: 0.8, rehearse: 1 },
    b: `<p>Everything on the shelves at the back came in through one of four doors: <b>classical conditioning</b>, <b>operant conditioning</b>, <b>insight</b> or <b>imitation</b>.</p>
<ul><li><b>Classical</b>: two signals are linked. The stall horn alone makes the heart beat faster.</li><li><b>Operant</b>: consequences shape behaviour. Praise for a go-around makes the next one easier. A short cut without trouble is a reward too, and dangerous.</li><li><b>Insight</b>: you understand why. It lasts longest and works in new situations.</li><li><b>Imitation</b>: students copy the instructor, bad habits included.</li><li>Learning works best with a goal, quick feedback, breaks and good sleep.</li></ul>`,
    acts: [['rehearse:1', 'Repeat it'], ['rehearse:0', 'Do not repeat'], ['view:wm', 'Working memory'], ['view:all', 'Whole head']],
    x: 'Classical conditioning (Pavlov): signal and reaction. Operant conditioning (Skinner): reward and punishment. Insight: understanding. Imitation (modelling): copying a model.',
    q: { q: 'A student pilot copies the way the instructor holds the controls. What kind of learning is this?', a: ['Imitation', 'Classical conditioning', 'Operant conditioning', 'Insight'], c: 0, why: 'Learning from a model, without reward or explanation. That is why instructors must set a good example.' } },
  { t: 'What drives you', s: 'Motivation and Maslow\'s pyramid', labels: ['Physiological', 'Safety', 'Love', 'Esteem', 'Self-actualisation'],
    set: { mode: 'need', need: 0 },
    b: `<p><b>Motivation</b> is the inner force that starts and steers behaviour. Abraham Maslow sorted needs into a pyramid: a level gets important only when the ones below are mostly met.</p>
<ul><li>A pilot who is hungry, cold or needs the toilet does not think about elegant flying.</li><li>Fear for the job (<b>safety</b>) can push a crew to fly although they are tired.</li><li>Wanting to please the captain (<b>belonging</b>, <b>esteem</b>) keeps people from speaking up.</li><li><b>Too much</b> motivation harms as well: the wish to succeed at any price narrows the view. The harder the task, the sooner.</li></ul>`,
    acts: [['need:0', 'Physiological'], ['need:1', 'Safety'], ['need:2', 'Belonging'], ['need:3', 'Esteem'], ['need:4', 'Self-actualisation']],
    x: 'Maslow, from the bottom: physiological → safety → love and belonging → esteem → self-actualisation. Difficult tasks are done best with medium motivation. Over-motivation leads to risk-taking.',
    q: { q: 'Which need is at the bottom of Maslow\'s pyramid?', a: ['Physiological needs', 'Safety', 'Esteem', 'Self-actualisation'], c: 0, why: 'Food, water, sleep and oxygen come first.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'informationsverarbeitung', open: openLesson, act, isActive, after: () => liveRes() }); }
const DEF = { rate: 1.2, focus: 'all', rehearse: false, amn: false, srk: 'skill', reps: 1000, perc: 'b13', ctx: 'both', face: 0, rule: false, dials: 'same', need: 0, n: 4, stress: false, moving: false, rare: false, chunk: false, dist: false, blank: true };
function openLesson(k) {
  const s = lessonItems[k].set; Object.assign(S, DEF); for (const n in s) if (n in DEF) S[n] = typeof DEF[n] === 'boolean' ? !!s[n] : s[n];
  S.play = true; setMode(s.mode, s.mode === 'mind' ? 14 : 0, s.view); syncUi();
}
// eigene Ergebnisse im Text («Try it»)
function liveRes() {
  $$('#lessons .lr').forEach(e => {
    const k = e.dataset.r, r = RES.react[{ r1: '1', r4: '4', r8: '8', r4s: '4s', r4m: '4m', rare: 'rare' }[k]]; let h = 'Your result appears here after the test.';
    if (r) h = r.ok ? `Your ${condName(r.o).toLowerCase()}: <b>${ms(r.mean)}</b>, ${r.err} error${r.err === 1 ? '' : 's'}.` : `Your ${condName(r.o).toLowerCase()}: all missed.`; else if (k === 'r8') h = 'And your result with eight keys here.';
    if (k === 'one' && RES.span.one !== undefined) h = `You held <b>${RES.span.one || 'fewer than 4'}</b> digits.`; if (k === 'chunk' && RES.span.chunk !== undefined) h = `In groups you held <b>${RES.span.chunk || 'fewer than 6'}</b> digits${RES.span.one !== undefined ? `, one by one ${RES.span.one || 'fewer than 4'}` : ''}.`; if (k === 'dist' && RES.dist !== null) h = `After the sums, <b>${pc(RES.dist)}</b> of the digits were right.`;
    if (k === 'radio' && RES.radio) h = `Your calls answered: <b>${RES.radio.hit} of 4</b>, false alarms: <b>${RES.radio.fa}</b>.`; if (k === 'dual' && RES.dual) h = `Your bank error: <b>${f1(RES.dual.b1)}°</b> alone, <b>${f1(RES.dual.b2)}°</b> with the second task.`;
    if (k === 'count' && RES.count) h = `${RES.count.n} alerts, you counted <b>${RES.count.said}</b>. ${RES.count.saw ? 'You saw the aircraft on the runway.' : 'The aircraft on the runway went unnoticed.'}`; if (k === 'flick' && (RES.flick.blank || RES.flick.still)) h = ['blank', 'still'].filter(q => RES.flick[q]).map(q => `${q === 'blank' ? 'With' : 'Without'} the blank: <b>${f1(RES.flick[q].mean)} s</b>`).join('. ') + '.';
    if (e._h !== h) { e._h = h; e.innerHTML = h; }
  });
}
function isActive(c) {
  const [k, v] = c.split(':'); if (k === 'view') return S.view === v; if (k === 'lines') return S.perc === 'lines' && S.rule === (v === '1'); if (k === 'dials') return S.perc === 'dials' && S.dials === v; if (k === 'go') return v === 'wm' ? S.mode === 'mind' : S.mode === 'span' && !S.chunk && !S.dist;
  if (S.rare && (k === 'n' || (/^(stress|moving)$/.test(k) && v === '1'))) return false;
  if (typeof S[k] === 'boolean') return S[k] === (v === '1'); return String(S[k]) === v;
}
// Knöpfe in den Lektionen und im Menü
const MODEOF = { rate: 'mind', focus: 'mind', rehearse: 'mind', amn: 'mind', srk: 'srk', reps: 'srk', perc: 'perc', ctx: 'perc', face: 'perc', dials: 'perc', lines: 'perc', need: 'need', n: 'react', stress: 'react', moving: 'react', rare: 'react', chunk: 'span', dist: 'span', blank: 'flick', voice: 'radio' };
function act(c) {
  const [k, v] = c.split(':');
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'mode') { S.play = true; setMode(v); syncUi(); return; }
  if (k === 'go') { S.play = true; if (v !== 'wm') { S.chunk = S.dist = false; setMode('span'); } else { S.rate = 1.2; setMode('mind', 14, 'wm'); } syncUi(); return; }
  if (k === 'lines') { S.perc = 'lines'; S.rule = v === '1'; } else if (typeof S[k] === 'boolean') S[k] = v === '1'; else S[k] = /^-?[\d.]+$/.test(v) ? +v : v;
  if (k === 'ctx') S.perc = 'b13'; if (k === 'face') S.perc = 'cube'; if (k === 'dials') S.perc = 'dials'; if (k === 'n') S.rare = false; if (k === 'rare' && !S.rare) S.n = 1; if (k === 'chunk') S.dist = false; if (k === 'dist' && S.dist) S.chunk = false;
  if (k === 'srk') S.reps = { skill: 1000, rule: 50, know: 1 }[v]; if (k === 'reps') S.srk = ['know', 'rule', 'skill'][R.phase(S.reps)];
  const m = MODEOF[k]; if (m && S.mode !== m) { S.play = true; setMode(m); } else if (S.mode === 'srk') { S.t = 0; S.play = true; } else if (S.mode === 'perc' && ['perc', 'lines', 'dials', 'ctx', 'face'].includes(k)) { if (S.pv !== S.perc) go('pfront'); }
  if (!inStudio() && k !== 'voice') xReset(); changed(); syncUi();
}
