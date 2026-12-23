// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Fall, Zeitpunkt, Ansicht und Hilfen im Bild ein.
// Inhalt nach EASA 040 Human Performance (Situational Awareness), Quellen im README. <span data-v="…"> füllt lesAfter aus dem Modell.
const VIEWS = [['side', 'Side', 'Side'], ['chase', 'Behind', 'Behind'], ['above', 'From above', 'Above'], ['cockpit', 'In the cockpit', 'Cockpit']];
const VWB = (...k) => k.map(v => ['view:' + v, VIEWS.find(q => q[0] === v)[1]]);
const LESSONS = [
  { g: 'The picture in your head' },
  { t: 'Two pictures of one flight', s: 'Believed and real',
    set: { c: 'bulb', t: 150, view: 'side', rate: 8 },
    b: `<p>Both pictures show the same aircraft at the same moment. <b>Blue</b> is what the crew believes, <b>orange</b> is what really happens. The flight is Eastern 401, at night near Miami in 1972.</p>
<ul><li>The crew believes: level at <b>2,000 ft</b>.</li><li>In reality the aircraft is at <b><span data-v="ft"></span></b>.</li><li><b>Situational awareness</b> means that these two pictures agree.</li></ul>`,
    acts: [['t:0', 'From the start'], ['t:250', 'Last 40 s'], ...VWB('side', 'cockpit')],
    x: 'Situational awareness: perceiving the elements around you, understanding what they mean, and projecting what happens next.',
    q: { q: 'What does good situational awareness mean?', a: ['The picture in your head matches reality', 'You can recall every checklist', 'You are never surprised by weather', 'You fly without the autopilot'], c: 0, why: 'It is a mental picture. It is only good if it matches what is really there.' } },
  { t: 'The picture gets old', s: 'Every second without a check',
    set: { c: 'bulb', t: 60, view: 'cockpit', rate: 8 },
    b: `<p>The see-through pilots show where they look. Both look at the gear light, and nobody looks at the altimeter. The last real check of the altitude was <b><span data-v="age"></span></b>.</p>
<ul><li>The mental picture does not update itself. It keeps showing the last value you looked at.</li><li>The blue picture closes in as it gets older.</li><li>The true altitude is on the display in front of them the whole time.</li></ul>`,
    acts: [['t:20', '20 s'], ['t:120', '2 min'], ['t:240', '4 min'], ...VWB('cockpit', 'side')],
    x: 'Situational awareness needs attention all the time. A regular scan of the instruments keeps the picture fresh.',
    q: { q: 'Why does a mental picture become wrong although nobody made a mistake in it?', a: ['The situation changes and the picture is not updated', 'The instruments fail', 'Memory adds new values by itself', 'The autopilot changes it'], c: 0, why: 'The picture was right once. Without a new check it stays at the old value.' } },
  { t: 'Measure the gap', s: 'Both pictures in one',
    set: { c: 'taxiway', t: 84, view: 'chase', pane: 'gap', rate: 1 },
    b: `<p>Here the two pictures lie on top of each other. The blue aircraft is where the crew of Air Canada 759 believed to be, in line with runway 28R. The other one is where it really was.</p>
<ul><li>The gap is <b><span data-v="gap"></span></b> to the side.</li><li>In San Francisco the real aircraft flies towards taxiway C with four aircraft waiting for take-off.</li><li>In all four cases of this model, one look at the right instrument would close the gap.</li></ul>`,
    acts: [['pane:gap', 'One picture'], ['pane:both', 'Side by side'], ['pane:gap|view:above', 'From above'], ['pane:gap|c:bulb|t:240|view:side', 'Eastern 401']],
    x: 'Loss of situational awareness: a gap between the perceived and the real situation. The crew does not notice it by itself.',
    q: { q: 'What is a loss of situational awareness?', a: ['A gap between the believed and the real situation', 'A loss of consciousness', 'A failure of the navigation display', 'A disagreement about the flight plan'], c: 0, why: 'The crew is awake and working, but with a wrong picture.' } },
  { t: 'A wrong picture feels right', s: 'No alarm from the inside',
    set: { c: 'runway', t: 57, view: 'chase', rate: 1 },
    b: `<p>Comair 5191 takes off at Lexington in the dark. For the crew this is runway 22. In reality it is runway 26, half as long and without lights.</p>
<ul><li>Heading they expect: <b>227°</b>. Real heading: <b><span data-v="hdg"></span></b>.</li><li>Certainty is no proof. A wrong picture feels exactly like a right one.</li><li>Only a <b>check from outside</b> your head shows the difference: compass, sign, lights.</li></ul>`,
    acts: [['t:0', 'Taxi'], ['t:57', 'Take-off'], ['view:above', 'From above'], ['view:chase', 'Behind']],
    x: 'You cannot feel that your situational awareness is lost. Look for signs that do not fit and compare independent sources.',
    q: { q: 'How can a crew find out that its picture is wrong?', a: ['By comparing it with independent sources', 'By a feeling of uncertainty, always', 'By a warning light', 'By waiting'], c: 0, why: 'A wrong picture feels right. Only information from outside can correct it.' } },

  { g: 'The three levels' },
  { t: 'Level 1: perceive', s: 'What is there?',
    set: { c: 'bulb', t: 192, view: 'cockpit', lv: 1, rate: 4 },
    b: `<p>First you have to <b>take in</b> the information: read, see, hear. In a few seconds a chime sounds because the aircraft is 250 ft too low.</p>
<ul><li>The display shows <b><span data-v="ft"></span></b>, but nobody looks at it.</li><li>The chime rings, but nobody reacts. Heard is not the same as noticed.</li><li>Without level 1 the other levels have nothing to work with.</li></ul>`,
    acts: [['t:192', 'The chime'], ['lv:1|t:281', 'They look'], ['view:cockpit', 'In the cockpit'], ['view:side', 'Side']],
    x: 'Level 1 is perception: status, attributes and changes of the relevant elements. It needs a good scan and enough attention.',
    q: { q: 'An altitude alert sounds and nobody notices it. Which level fails?', a: ['Level 1, perception', 'Level 2, comprehension', 'Level 3, projection', 'Decision making'], c: 0, why: 'The information was available but was not taken in.' } },
  { t: 'Level 2: understand', s: 'What does it mean?',
    set: { c: 'ridge', t: 168, view: 'side', lv: 2, rate: 4 },
    b: `<p>TWA 514 descends to 1,800 ft towards Washington. The captain reads the chart: 3,400 ft to Round Hill. He sees the number, but does not give it the right meaning.</p>
<ul><li>The green line is the minimum altitude on the chart.</li><li>The aircraft is at <b><span data-v="ft"></span></b> and goes on to 1,800 ft.</li><li>To <b>understand</b> means to compare the number with your own plan: 1,800 ft is far too low here.</li></ul>`,
    acts: [['c:ridge|t:168', 'Reading the chart'], ['c:ridge|t:285', 'At the ridge'], ['c:bulb|t:225|lv:2', 'Eastern 401'], ['view:side', 'Side'], ['view:cockpit', 'In the cockpit']],
    x: 'Level 2 is comprehension: putting the information together and seeing what it means for your goals.',
    q: { q: 'A pilot reads a minimum altitude but does not realise that the aircraft is below it. Which level fails?', a: ['Level 2, comprehension', 'Level 1, perception', 'Level 3, projection', 'No level'], c: 0, why: 'The number was read, so level 1 worked. Its meaning for the flight was missed.' } },
  { t: 'Level 3: project', s: 'What happens next?',
    set: { c: 'bulb', t: 246, view: 'side', lv: 3, rate: 2 },
    b: `<p>The dashed line shows the <b>next seconds</b>. In the blue picture the flight goes on level. In reality the line ends at the ground.</p>
<ul><li>Time to the ground: <b><span data-v="ttg"></span></b>.</li><li>Projection means thinking ahead of the aircraft: where am I in one minute?</li><li>It is the highest level, and it needs the other two.</li></ul>`,
    acts: [['c:bulb|t:246', 'Eastern 401'], ['c:ridge|t:262', 'TWA 514'], ['c:runway|t:72|view:above', 'Comair 5191'], ['lv:3', 'Look ahead'], ['lv:2', 'Without']],
    x: 'Level 3 is projection of the future state. Staying "ahead of the aircraft" is level 3.',
    q: { q: 'Which sentence shows level 3?', a: ['"In two minutes we will be too high for the approach."', '"The speed is 210 kt."', '"We are 300 ft below the glide path."', '"I hear a chime."'], c: 0, why: 'It describes a future state. The others describe what is there or what it means now.' } },
  { t: 'Where it breaks', s: '100 errors from accident reports',
    set: { mode: 'blocks' },
    b: `<p>Each block is one error from a review of major airline accidents. The blocks show at which level situational awareness was lost.</p>
<ul><li><b>72 of 100</b> were level 1: the information was not taken in.</li><li><b>22 of 100</b> were level 2: seen, but not understood.</li><li><b>6 of 100</b> were level 3: no look ahead.</li></ul>`,
    acts: [['mode:blocks', '100 errors'], ['mode:case|c:bulb|t:192|view:cockpit|lv:1', 'An example of level 1']],
    x: 'Most losses of situational awareness start at level 1. That is why scanning and monitoring matter so much.',
    q: { q: 'At which level do most situational awareness errors occur?', a: ['Perception', 'Comprehension', 'Projection', 'They are spread evenly'], c: 0, why: 'About three out of four were level 1 errors in this review.' } },

  { g: 'Why it goes wrong' },
  { t: 'Fixation', s: 'Everybody on one problem',
    set: { c: 'bulb', t: 92, view: 'cockpit', rate: 8 },
    b: `<p>A burnt-out light bulb takes the attention of the whole crew. That is <b>fixation</b>, also called tunnel vision.</p>
<ul><li>All eyes are on the bulb. The altimeter has been unchecked for <b><span data-v="age"></span></b>.</li><li>Fixation feels like working well: everybody is busy.</li><li>The cure: <b>one pilot flies</b>, the other one works on the problem.</li></ul>`,
    acts: [['t:30', '1,900 ft'], ['t:194', 'The chime'], ['t:281', 'Too late'], ...VWB('cockpit', 'side')],
    x: 'Fixation: attention stays on one item and the scan stops. Assign who flies and who solves the problem.',
    q: { q: 'What is the best protection against fixation on a failure?', a: ['One pilot only flies and monitors', 'Both pilots work faster', 'Switch off the alarms', 'Hand over to the cabin crew'], c: 0, why: 'Someone must keep the flight path in view all the time.' } },
  { t: 'Expectation', s: 'You see what you expect',
    set: { c: 'taxiway', t: 62, view: 'chase', rate: 1 },
    b: `<p>The crew of Air Canada 759 expects two lit runways side by side. That night the left one is closed and dark. They see two rows of lights and take the right row, as usual.</p>
<ul><li>The right row is taxiway C. The left one is their runway.</li><li>The brain fills the scene with what it knows. This is <b>expectation bias</b>.</li><li>The closure was in the NOTAM and in the ATIS, but nobody used it at this moment.</li></ul>`,
    acts: [['t:40', '700 ft'], ['t:77', '300 ft'], ['view:above', 'From above'], ['view:chase', 'Behind'], ['pane:real', 'Real only'], ['pane:both', 'Both']],
    x: 'Expectation bias: we accept what we expect and overlook what is different. Tune the ILS as a cross-check on a visual approach.',
    q: { q: 'What would have shown the error early?', a: ['Tuning the ILS of the runway', 'A lower approach speed', 'Brighter cockpit lights', 'A longer briefing after landing'], c: 0, why: 'The localizer needle would have pointed to the left. It is an independent source.' } },
  { t: 'Explaining clues away', s: 'Weird, but we go on',
    set: { c: 'runway', t: 66, view: 'chase', rate: 1 },
    b: `<p>On the roll the co-pilot says: weird with no lights. The captain agrees. Both notice that something is odd, and both go on.</p>
<ul><li>A clue that does not fit is a <b>gift</b>. It shows that the picture may be wrong.</li><li><b>Confirmation bias</b> makes us look for reasons why everything is fine.</li><li>At this moment <b><span data-v="left"></span></b> of runway were left.</li></ul>`,
    acts: [['tc:none|t:66', 'As it was'], ['tc:70', 'They stop instead'], ['view:chase', 'Behind'], ['view:above', 'From above']],
    x: 'Confirmation bias: looking for facts that support your picture and playing down the rest. Unease is a reason to stop and check.',
    q: { q: 'A pilot notices something odd and finds a quick harmless reason. What is this?', a: ['Confirmation bias', 'Autokinesis', 'Good workload management', 'Projection'], c: 0, why: 'The clue is bent until it fits the picture, instead of testing the picture.' } },
  { t: 'Distraction', s: 'The sterile cockpit',
    set: { c: 'runway', t: 4, view: 'cockpit', rate: 2 },
    b: `<p>During the taxi the crew talks about private things. Minutes later they pass the sign of runway 26 and stop at the wrong place.</p>
<ul><li>Attention is limited. Talk uses the same channel as listening and reading signs.</li><li><b>Sterile cockpit</b>: in critical phases only talk about the flight. This includes taxi, take-off, climb, approach and landing.</li><li>The holding point at runway 22 was only about 170 m further.</li></ul>`,
    acts: [['t:4', 'Taxi'], ['t:31', 'The sign'], ['view:above', 'From above'], ['view:cockpit', 'In the cockpit']],
    x: 'Sterile flight deck: no activity that is not needed for the safe operation during critical phases of flight.',
    q: { q: 'What is the aim of the sterile flight deck?', a: ['To keep attention on the flight in critical phases', 'To keep the cockpit clean', 'To keep passengers away', 'To save radio time'], c: 0, why: 'Every other topic takes attention from the level 1 work: looking and listening.' } },
  { t: 'Words with two meanings', s: 'Cleared for the approach',
    set: { c: 'ridge', t: 0, view: 'side', lv: 2, rate: 8 },
    b: `<p>The controller clears TWA 514 for the approach, 44 NM out. The crew thinks: we may descend to 1,800 ft now, the radar protects us. The controller thinks: the crew keeps clear of the ground by itself.</p>
<ul><li>One sentence, two pictures, and nobody asks.</li><li>In between lies a ridge almost 1,700 ft high, and the aircraft is in cloud and turbulence.</li><li>If a clearance can be read in two ways, <b>ask</b>.</li></ul>`,
    acts: [['t:0', 'The clearance'], ['t:262', 'At 1,800 ft'], ['tc:290|t:262', 'They ask in time'], ['tc:none|t:262', 'As it was'], ...VWB('side', 'cockpit')],
    x: 'Ambiguity is a warning sign for lost situational awareness. Two sources that disagree must be cleared up, not averaged.',
    q: { q: 'You and the controller may understand a clearance differently. What do you do?', a: ['Ask before acting on it', 'Follow the most likely meaning', 'Descend slowly', 'Wait for a correction'], c: 0, why: 'The other side cannot see your picture. Only a question brings the two together.' } },
  { t: 'Too much, too little, too tired', s: 'Workload and fatigue',
    set: { c: 'taxiway', t: 20, view: 'cockpit', rate: 2 },
    b: `<p>It is almost midnight in San Francisco, and about 3 am in the body of this crew from Toronto. Tired eyes scan less.</p>
<table class="res"><tr><td>High workload</td><td>The scan narrows</td></tr><tr><td>Low workload</td><td>Boredom, late detection</td></tr><tr><td>Fatigue</td><td>Slow, single-minded</td></tr><tr><td>Stress</td><td>Tunnel vision</td></tr></table>
<ul><li>Situational awareness is best at a <b>medium workload</b>.</li><li>Prepare early, so that there is spare capacity for the busy minutes.</li></ul>`,
    acts: [['t:20', 'No ILS tuned'], ['t:77', 'Lights on the runway'], ...VWB('cockpit', 'chase')],
    x: 'Both overload and underload reduce situational awareness. Fatigue and stress narrow attention.',
    q: { q: 'At which workload is situational awareness usually best?', a: ['Medium', 'Very low', 'Very high', 'Workload has no influence'], c: 0, why: 'Too little lowers vigilance, too much narrows attention.' } },

  { g: 'The shared picture' },
  { t: 'Two heads, two pictures', s: 'When nobody speaks',
    set: { mode: 'crew', cm: 'silent', t: 0, rate: 4 },
    b: `<p>Now you look the two pilots in the face. Above each head is what this pilot believes, in the middle is what is true. Six things change during a descent. Each time only one pilot notices.</p>
<ul><li>Amber is <b>out of date</b>.</li><li>Both pilots are right about <b><span data-v="sh"></span></b> of 6 things.</li><li>At the end even this is unclear: <b>who flies?</b></li></ul>`,
    acts: [['cm:silent|t:0', 'Silent crew'], ['cm:talk|t:0', 'Talking crew'], ['cm:silent|t:46', 'Who flies?']],
    x: 'Each pilot has an individual picture. What is only in one head does not help the crew.',
    q: { q: 'The co-pilot alone hears a runway change and says nothing. What is the result?', a: ['The crew has two different pictures', 'The captain will notice it anyway', 'The picture is shared', 'Nothing, it is the task of the co-pilot'], c: 0, why: 'A picture in one head is invisible to the other pilot.' } },
  { t: 'Shared mental model', s: 'Say it aloud',
    set: { mode: 'crew', cm: 'talk', t: 0, rate: 4 },
    b: `<p>The same descent, but now every change is spoken aloud. The sparks carry it from one head to the other.</p>
<ul><li>Both pilots are right about <b><span data-v="sh"></span></b> of 6 things.</li><li>The common picture is called the <b>shared mental model</b>.</li><li>Briefings, callouts, read-backs and cross-checks keep it alive.</li></ul>`,
    acts: [['cm:talk|t:0', 'Talking crew'], ['cm:silent|t:0', 'Silent crew']],
    x: 'Shared mental model: all crew members have the same understanding of situation, plan and tasks. It is built by communication, for example a good briefing.',
    q: { q: 'What is the main purpose of a briefing?', a: ['To build a shared mental model', 'To save time after landing', 'To fill the voice recorder', 'To test the co-pilot'], c: 0, why: 'After it both know the plan and notice sooner when something does not fit.' } },
  { t: 'Somebody has to fly', s: 'Clear roles',
    set: { c: 'bulb', t: 40, view: 'cockpit', lv: 2, rate: 8 },
    b: `<p>On Eastern 401 each one thought that the autopilot or somebody else was watching the altitude. Nobody did.</p>
<ul><li>Say it: <b>"You have control. I check the light."</b></li><li>The pilot flying only flies. The pilot monitoring checks the path and speaks up.</li><li>The autopilot holds a mode. It does not hold situational awareness.</li></ul>`,
    acts: [['tc:none|t:40', 'Nobody flies'], ['tc:40|t:36', 'One pilot watches'], ...VWB('cockpit', 'side')],
    x: 'Clear task sharing between pilot flying and pilot monitoring protects situational awareness, most of all during a failure.',
    q: { q: 'Both pilots want to look at a failure. What comes first?', a: ['Decide who flies the aircraft', 'Read the checklist together', 'Call the company', 'Disconnect the autopilot'], c: 0, why: 'Flying and monitoring must be assigned before anybody works on the problem.' } },

  { g: 'Clues and recovery' },
  { t: 'Warning signs', s: 'Collect the clues',
    set: { c: 'taxiway', t: 74, view: 'chase', rate: 1 },
    b: `<p>Losing the picture leaves traces. The crew says that there are lights on the runway. That is an <b>unresolved discrepancy</b>.</p>
<table class="res"><tr><td>Ambiguity</td><td>Two sources disagree</td></tr><tr><td>Fixation</td><td>All on one thing</td></tr><tr><td>Confusion</td><td>A bad feeling</td></tr><tr><td>Nobody flying</td><td>Nobody monitoring</td></tr><tr><td>Broken rules</td><td>Below minimum, limits</td></tr><tr><td>Missed targets</td><td>Speed, time, fuel do not fit</td></tr></table>
<ul><li>One sign is enough to stop and check. Two signs together are an alarm.</li></ul>`,
    acts: [['t:74', 'Lights on the runway'], ['c:runway|t:66', 'No lights at all'], ['c:bulb|t:278|view:cockpit', 'We did something']],
    x: 'Learn the signs: ambiguity, fixation, confusion, no one flying, no one looking outside, unresolved discrepancies, departure from SOPs, targets not met.',
    q: { q: 'Which one is a sign of lost situational awareness?', a: ['Fuel and time do not match the plan', 'The checklist is complete', 'The approach is stable', 'Both pilots cross-checked the heading'], c: 0, why: 'Failure to meet planned targets means that the picture and reality differ.' } },
  { t: 'Cross-check', s: 'Ask a second source',
    set: { c: 'runway', t: 55, tc: 60, view: 'above', rate: 1 },
    b: `<p>This time the crew compares the compass with the runway number before the roll. The gap closes at once, and the aircraft stops.</p>
<ul><li>Use a source that is <b>independent</b>: compass, sign, chart, ILS, controller.</li><li>The same source twice is no check.</li><li>Result: <b><span data-v="out"></span></b>.</li></ul>`,
    acts: [['tc:60|t:55', 'Check before the roll'], ['tc:76|t:70', 'Check at high speed'], ['tc:none|t:55', 'No check'], ['view:chase', 'Behind'], ['view:above', 'From above']],
    x: 'Verify with independent sources. On the runway: sign, markings, heading and lights must all agree before take-off.',
    q: { q: 'Which is an independent check of the runway?', a: ['The compass heading', 'Asking yourself again', 'The feeling that it is right', 'The take-off clearance'], c: 0, why: 'The clearance is for the runway in the plan. It does not tell you where you are.' } },
  { t: 'Get the picture back', s: 'Safe first, then think',
    set: { c: 'bulb', t: 212, tc: 215, view: 'side', lv: 3, rate: 2 },
    b: `<p>Here somebody looks at the altimeter just in time. First the aircraft climbs back to safety, then the crew thinks about the light bulb again.</p>
<ol><li><b>Fly</b> to a stable, simple and safe state, for example the minimum safe altitude.</li><li><b>Buy time</b>: hold, go around, ask for vectors.</li><li>Go back to the <b>last thing you were sure of</b> and rebuild from there.</li><li>Tell the others and use every source.</li></ol>
<p>Lowest height: <b><span data-v="min"></span></b>.</p>`,
    acts: [['tc:215|t:212', 'Look at 3 min 35 s'], ['tc:270|t:264', 'Look very late'], ['tc:none|t:212', 'Nobody looks'], ...VWB('side', 'cockpit')],
    x: 'Recover: go to the nearest stable, simple and safe situation, follow the SOPs, buy time, communicate, then rebuild the picture.',
    q: { q: 'You realise that you do not know where you are over high ground. What do you do first?', a: ['Climb to a safe altitude', 'Reprogram the FMS', 'Discuss how it happened', 'Descend to see the ground'], c: 0, why: 'Safety first. With height and time you can rebuild the picture.' } },
  { t: 'The last chance', s: 'A go-around is a check',
    set: { c: 'taxiway', t: 80, view: 'side', lv: 3, rate: 1 },
    b: `<p>Air Canada 759 went around in the last seconds. The lowest point was about <b>60 ft</b> above the ground, over a waiting aircraft.</p>
<ul><li>In doubt on the approach, <b>go around</b>. You do not have to know what is wrong.</li><li>Lowest height in this run: <b><span data-v="min"></span></b>.</li><li>In this model a check would have helped until <b><span data-v="last"></span></b>.</li></ul>`,
    acts: [['tc:none|t:80', 'As it was'], ['tc:77|t:72', 'Go around at 300 ft'], ['view:side', 'Side'], ['view:above', 'From above'], ['view:chase', 'Behind']],
    x: 'If the picture is lost on the approach, go around. It buys time, height and a new look at the situation.',
    q: { q: 'At 300 ft you are not sure that the lights ahead are your runway. What is right?', a: ['Go around', 'Continue to 100 ft', 'Ask and continue the descent', 'Switch on the landing lights'], c: 0, why: 'Doubt this close to the ground is a reason to go around at once.' } },

  { g: 'Test yourself' },
  { t: 'Freeze', s: 'What did you see?',
    set: { mode: 'freeze', t: 0, seed: 5, rate: 1 },
    b: `<p>Researchers measure situational awareness by stopping a simulator and asking questions. Here the picture freezes after 22 seconds.</p>
<ul><li>Watch the display, the other aircraft and the clearance.</li><li>Then answer three questions, one for each level, in the tab <b>Freeze</b>.</li><li>Notice how quickly the numbers fade once you cannot see them.</li></ul>`,
    acts: [['mode:freeze|t:0', 'Watch again'], ['open:freeze', 'To the questions']],
    x: 'Situational awareness can be measured by freezing a simulation and asking about perception, comprehension and projection.',
    q: { q: 'What do you need to answer: "Where will the other aircraft be in one minute?"', a: ['Projection', 'Perception only', 'Long-term memory', 'A checklist'], c: 0, why: 'A question about the future state tests level 3.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'situational-awareness', open: setupLesson, act, isActive: lesActive, after: () => lesAfter() }); }
function lesVal(k) {
  const r = S.r, a10 = v => fmt(Math.round(v / 10) * 10) + ' ft', cs = S.mode === 'case', f = cs ? flight() : null;
  switch (k) {
    case 'ft': return a10(r.ft); case 'age': { const a = ageOf(S.c, S.t, S.tc); return a < 1 ? 'just now' : ageTxt(a) + (lesOpen() === 1 ? ' ago' : ''); } case 'gap': return cs ? gapOf(S.c, S.r, S.m) : ''; case 'hdg': return Math.round(r.hdg || 0) + '°'; case 'ttg': return !cs ? '' : f.out.dead ? Math.max(0, Math.round(f.end - S.t)) + ' s' : 'no contact';
    case 'left': return S.c === 'runway' ? fmt(Math.round((r.left || 0) / 10) * 10) + ' m' : ''; case 'sh': return S.mode === 'crew' ? String(Math.round(crewAt(crewF(), S.t).sh * 6)) : ''; case 'out': return cs ? f.out.tx : ''; case 'min': return !cs ? '' : S.c === 'runway' ? 'on the ground' : f.out.dead ? 'the ground' : a10(f.out.min); case 'last': return cs ? secsT(lastCall(S.c)) : '';
  } return '';
}
const secsT = v => (v < 100 ? Math.floor(v) + ' s' : Math.floor(v / 60) + ' min ' + String(Math.floor(v % 60)).padStart(2, '0') + ' s'), lesOpen = () => (LES ? LES.current : -1);
function lesAfter() { if (!S.r) return; $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) { if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); Object.assign(S, DEF, { view: s.view || (s.mode ? 'chase' : 'side'), says: [] }); for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n]; seek(s.t || 0, true); go(S.view, true); syncUi(); }
// Knöpfe: «Schlüssel:Wert», mehrere mit | getrennt
const NUM = { t: 1, lv: 1, rate: 1, seed: 1 }, valOf = (k, v) => (k === 'tc' ? (v === 'none' ? null : +v) : NUM[k] ? +v : v), split = code => code.split('|').map(c => { const i = c.indexOf(':'); return [c.slice(0, i), c.slice(i + 1)]; });
function act(code) {
  let vw = null, t = null; const L = split(code), o = L.find(q => q[0] === 'open'); if (o) { Rahmen.show(o[1], true); return; }
  for (const [k, v] of L) { if (k === 'view') vw = v; else if (k === 't') t = +v; else S[k] = valOf(k, v); } if (S.mode === 'case' && L.some(q => q[0] === 'c') && !L.some(q => q[0] === 'tc')) S.tc = null; if (S.mode !== 'case' && L.some(q => q[0] === 'mode') && S.mode === 'blocks') S.t = 0; acUpdate(); if (t !== null) seek(t, true); if (vw || t !== null) go(vw || S.view); S.play = true; syncUi();
}
function lesActive(code) { return split(code).every(([k, v]) => (k === 'open' ? false : k === 'view' ? S.mode === 'case' && S.view === v : k === 't' ? S.from === +v : S[k] === valOf(k, v))) && !(S.mode !== 'case' && /(^|\|)(c|tc|pane|lv):/.test(code) && !/mode:/.test(code)); }
