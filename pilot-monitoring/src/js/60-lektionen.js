// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Fall und Ansicht ein.
// Aufmerksamkeit und Wachsamkeit allgemein zeigt informationsverarbeitung/, das Lagebild situational-awareness/, Betriebsarten automation-surprise/,
// Checklisten und steriles Cockpit sterile-cockpit/. Hier geht es um die Arbeit des Überwachenden: Blick, Vergleich, Zeitpunkt, Ansprechen.
const LESSONS = [
  { g: 'Looking is not noticing' },
  { t: 'Two jobs, one aircraft', s: 'Pilot flying and pilot monitoring', labels: ['Pilot flying', 'Pilot monitoring'], set: { mode: 'gaze', kind: 'good', view: 'back' },
    b: `<p>Final approach, flown by hand. The captain on the left is the <b>pilot flying</b> (PF), the first officer on the right the <b>pilot monitoring</b> (PM). The beams show where each of them is looking.</p>
<ul><li>The PF flies the aircraft and looks mostly at the path and outside.</li><li>The PM does the radio, checklists and levers, and above all <b>watches the flight path</b>, the systems and the PF.</li><li>The roles belong to the job, not to the rank: the captain is the PM when the first officer flies.</li></ul>`,
    acts: [['view:back', 'Both pilots'], ['view:eyes', 'Eyes of the PM'], ['seek:0', 'From the start']],
    x: 'The pilot monitoring watches the flight path, the aircraft systems and the actions of the pilot flying, and speaks up when something deviates. The old name "pilot not flying" was dropped because it only said what this pilot does not do.',
    q: { q: 'What is the most important task of the pilot monitoring?', a: ['Watching the flight path and speaking up about deviations', 'Talking to the cabin crew', 'Flying the aircraft in cruise', 'Writing the flight documents'], c: 0, why: 'Radio and lists are part of the job. But the flight path always comes first.' } },
  { t: 'Watch a pair of eyes', s: 'How a scan works', labels: ['Speed', 'Flight path'], set: { mode: 'gaze', kind: 'good', view: 'back' },
    b: `<p>The green ring jumps from one instrument to the next. The eyes rest there for about half a second, then jump again. The <b>columns</b> grow with the time spent on each instrument.</p>
<ul><li>Sharp sight exists only inside the ring. What lies next to it is blurred, and <b>a slowly changing number does not call for attention</b>.</li><li>The scan returns to speed and flight path again and again, and visits the others in between.</li><li>Look through the PM's own eyes: one place at a time, everything else waits.</li></ul>`,
    acts: [['view:eyes', 'Eyes of the PM'], ['view:back', 'From behind'], ['seek:12', 'Middle of the approach']],
    x: 'Sharp central vision (fovea) covers only a very small angle. Instruments must be scanned one after the other, with the important ones visited most often.',
    q: { q: 'Why must a pilot actively scan the instruments?', a: ['Only a very small part of the view is seen sharply', 'The displays switch off otherwise', 'The eyes get tired without movement', 'Peripheral vision reads numbers better'], c: 0, why: 'Outside the centre of the gaze, a number cannot be read. It has to be visited.' } },
  { t: 'You are the monitor', s: 'Test: five deviations', set: { mode: 'mon', busy: false },
    b: `<p>Now it is your turn. You are the PM for 75 seconds and can look at <b>one thing at a time</b>. If something is off, press <b>Call it!</b> while you are looking at it. Press <b>Start</b> in the picture.</p>
<ul><li class="lr" data-r="mon"></li><li>Afterwards the columns show where <b>your</b> eyes were. A red column means: something was missed there.</li><li>Speed, path and sink rate drift slowly. The mode changes in one step, and only a thin box marks it.</li></ul>`,
    acts: [['mode:mon', 'Back to the test']],
    x: 'Slow drifts are harder to notice than sudden changes. Autoflight mode changes are easily missed, because nothing in the feel of the aircraft tells you.',
    q: { q: 'Which deviation is most likely to stay unnoticed?', a: ['One that builds up slowly', 'One that comes with a loud warning', 'One that shakes the aircraft', 'One that the other pilot announces'], c: 0, why: 'A slow drift looks almost the same at every glance. Only a comparison with the target shows it.' } },
  { t: 'Looked at it, did not notice', s: 'Same eyes, different result', labels: ['Speed'], set: { mode: 'gaze', kind: 'blank', view: 'back' },
    b: `<p>The eyes make <b>exactly the same jumps</b> as before. But this PM only looks, and asks no question. The thrust is too low, the speed falls, and the red frame stays on for a long time.</p>
<ul><li>Seven times the ring sits on a speed that is too low, and nothing happens. Only when it is almost 20 knots off does it stand out.</li><li>The PM <b>expects</b> 140, so 133 passes as "normal". Seeing needs attention, not only open eyes.</li><li>Compare with the PM who checks against the target: called about a second after the limit.</li></ul>`,
    acts: [['kind:blank', 'Look only'], ['kind:good', 'Look and compare'], ['view:eyes', 'Eyes of the PM']],
    x: 'Looking without seeing (inattentional blindness): the eyes are on the instrument, but the deviation is not perceived. Expectation, routine and workload make it more likely.',
    q: { q: 'A pilot looks at the speed several times and still does not notice that it is too low. What is the most likely reason?', a: ['The value was looked at but not compared with the target', 'The eyes were out of focus', 'The display was too bright', 'The speed changed too quickly'], c: 0, why: 'The pilot expected a normal value and "saw" it. A glance without a question often gives no answer.' } },
  { t: 'Know the number first', s: 'Target, actual, trend', labels: ['Speed'], set: { mode: 'gaze', kind: 'good', view: 'eyes' },
    b: `<p>What does the good PM do differently? Before every look there is a <b>question</b>: what should be there? For the speed: "140". Then come the actual value and the trend.</p>
<ul><li><b>Should</b> be 140. <b>Is</b> 135. <b>Trend</b>: falling. Three short thoughts in half a second.</li><li>So you need the targets in your head before the approach: speed, sink rate, modes, heights. That is what the briefing is for.</li><li>Saying the value out loud, or pointing at it, keeps the look honest.</li></ul>`,
    acts: [['kind:good', 'Look and compare'], ['kind:blank', 'Look only'], ['seek:15', 'Just before the call']],
    x: 'Active monitoring means comparing the actual value with an expected value, and judging the trend. Without a known target, monitoring is only looking.',
    q: { q: 'What turns looking at an instrument into real monitoring?', a: ['Comparing it with the value you expect', 'Looking at it for at least five seconds', 'Looking at it only when a warning sounds', 'Leaving it to the autopilot'], c: 0, why: 'Only the comparison shows a deviation. The length of the look matters much less.' } },
  { t: 'Stuck in one place', s: 'Fixation', labels: ['Flight computer', 'Pilot monitoring'], set: { mode: 'gaze', kind: 'stuck', view: 'back' },
    b: `<p>The PM is typing into the <b>flight computer</b>. "Only a moment", but it takes half a minute. One column shoots up, all the others stop growing.</p>
<ul><li>Nobody checks the speed: the PF looks mostly outside and relies on the PM.</li><li>From the inside, it does not feel long. A task that pulls you in also takes away your <b>sense of time</b>.</li><li>Help: split the job into small steps, and look up after each one.</li></ul>`,
    acts: [['kind:stuck', 'Stuck'], ['kind:good', 'Good scan'], ['view:eyes', 'Eyes of the PM']],
    x: 'Fixation (tunnelling): attention stays on one source of information, while others are neglected. In a review of 200 incident reports, 89 % of the monitoring errors happened while pilots were busy with another task, 30 % while programming the FMS.',
    q: { q: 'How can a pilot best avoid fixation during a longer task?', a: ['Break it into short steps and check the flight path in between', 'Finish it as quickly as possible without looking up', 'Do it below 1,000 ft', 'Ask the pilot flying to help with the typing'], c: 0, why: 'Each step gives you a natural moment to look up. Two heads down would make it worse.' } },
  { g: 'How often is enough?' },
  { t: 'Every how many seconds?', s: 'Sampling rate', labels: ['Speed'], set: { mode: 'gaze', kind: 'rate', every: 20, view: 'back' },
    b: `<p>The slider in the tab <b>Eyes</b> sets the <b>time between two looks</b> at the speed. The speed falls by 0.7 knots per second. This is the unlucky case: the last look came just before the limit.</p>
<ul><li>With 5 seconds between looks, you lose about 10 knots. With 20 seconds, about 20.</li><li>A deviation can grow for as long as <b>nobody looks</b>. Your interval decides how big it gets.</li><li>So the right interval depends on two things: how fast can it change, and how much can you afford?</li></ul>`,
    acts: [['every:5', 'Every 5 s'], ['every:10', 'Every 10 s'], ['every:20', 'Every 20 s'], ['every:28', 'Every 28 s']],
    x: 'Sampling rate: how often a parameter is checked. The faster a parameter can change and the smaller the margin, the higher the sampling rate must be.',
    q: { q: 'What decides how often a value must be checked?', a: ['How fast it can change and how much margin there is', 'The age of the aircraft', 'The number of passengers', 'Which pilot is the captain'], c: 0, why: 'A fast change and a small margin call for frequent looks. In stable cruise, longer intervals are fine.' } },
  { t: 'Green, amber, red', s: 'Areas of vulnerability', set: { mode: 'aov', pos: 48 },
    b: `<p>One whole flight. The colour shows how <b>vulnerable</b> the flight path is: how little time there would be to notice and correct a deviation. The small posts are looks at the flight path.</p>
<ul><li><b>Low</b> (green): parked with brakes set, or straight and level in cruise. Normal scan.</li><li><b>Medium</b> (amber): climb, descent, low level flight. Look more often.</li><li><b>High</b> (red): turning, changing speed or flaps, the last 1,000 ft before levelling off, close to the ground. Both pilots watch the flight path, nothing else.</li></ul>`,
    acts: [['pos:48', 'Cruise'], ['pos:30', 'Climb'], ['pos:37', 'Last 1,000 ft'], ['pos:86', 'Turn, slow down'], ['pos:93', 'Approach']],
    x: 'Areas of vulnerability (Flight Safety Foundation): the higher the vulnerability to a flight path deviation, the higher the sampling rate has to be, and the fewer other tasks are allowed.',
    q: { q: 'In which phase is the vulnerability to flight path deviations highest?', a: ['While turning and changing speed on the approach', 'In straight and level cruise', 'When parked with the brakes set', 'During boarding'], c: 0, why: 'The path is changing and the ground is near: little time to notice and little room to correct.' } },
  { t: 'One thousand to go', s: 'The most forgotten callout', set: { mode: 'data', d: 'mis' },
    b: `<p>Observers sat in the cockpit on 60 normal airline flights and counted everything that was not done as planned. These columns show the <b>391 monitoring slips</b>.</p>
<ul><li><b>211 callouts</b> were late or missing. Most of them, 137, were the call "one thousand to go" before levelling off.</li><li>The call is not a ritual. It pulls <b>both pairs of eyes</b> back to the height at the right moment.</li><li>So a forgotten callout is a signal: my monitoring has just slipped. What else did I miss?</li></ul>`,
    acts: [['d:mis', 'What was missed'], ['pos:18.5', 'Where it belongs'], ['pos:37', 'Below cruise']],
    x: 'A missed or late "1,000 to go" is an early sign of poor monitoring. Callouts link the attention of both pilots to a known point of the flight.',
    q: { q: 'What is the purpose of the callout "one thousand to go"?', a: ['It directs both pilots to the level-off', 'It informs the passengers', 'It asks ATC for permission to level off', 'It switches the autopilot to a new mode'], c: 0, why: 'The last 1,000 ft are an area of high vulnerability. The call brings both pilots back to the height.' } },
  { t: 'Now or later?', s: 'Test: eight jobs', set: { mode: 'place' },
    b: `<p>Eight jobs come up during a flight. For each one you see where the aircraft is and how vulnerable the path is there. Decide: <b>fine now</b>, <b>only the PM, now</b>, or <b>later</b>.</p>
<ul><li class="lr" data-r="place"></li><li>Red: only what is necessary <b>and</b> urgent, and only the PM does it.</li><li>Amber: necessary jobs, done by the PM. Green: other jobs too, but one pilot always keeps watching.</li></ul>`,
    acts: [['mode:place', 'Back to the test'], ['mode:aov', 'Look at the profile']],
    x: 'Workload management: move jobs from high to low vulnerability, for example the approach briefing before the top of descent. In one study, crews who briefed after the top of descent made 1.6 times as many errors.',
    q: { q: 'When should the approach briefing normally be done?', a: ['In cruise, before the top of descent', 'During the last turn before landing', 'After passing 1,000 ft', 'While taxiing in'], c: 0, why: 'In cruise there is time and attention. After that, both go to the flight path.' } },
  { g: 'Four eyes, two jobs' },
  { t: 'With your hands full', s: 'Test: watch and type', set: { mode: 'mon', busy: true },
    b: `<p>The same test once more, but this time there is something to do: the picture asks for a waypoint, and you find it on the <b>FMS</b> page. As many as you can, while the approach goes on.</p>
<ul><li class="lr" data-r="busy"></li><li>Notice how the typing <b>pulls</b>: it gives you quick little successes. Monitoring gives you none, as long as all is well.</li><li>A good trick: one waypoint, then once round all four instruments. Never two in a row.</li></ul>`,
    acts: [['mode:mon', 'Back to the test'], ['busy:0', 'Watch only'], ['busy:1', 'With typing']],
    x: 'Monitoring suffers first when another task is added, because a lapse causes no immediate feedback. The pilot does not notice that the monitoring has become worse.',
    q: { q: 'Why do pilots often not realise that their monitoring has become poor?', a: ['A lapse normally gives no immediate feedback', 'The recorder tells them only after landing', 'Monitoring needs no attention', 'The other pilot must not mention it'], c: 0, why: 'Mostly nothing happens, and so the lapse goes unnoticed. That is what makes it dangerous.' } },
  { t: 'Never both heads down', s: 'Somebody watches, always', labels: ['Pilot flying', 'Pilot monitoring'], set: { mode: 'gaze', kind: 'both', view: 'back' },
    b: `<p>The captain wants to help and looks into the <b>flight computer</b> as well. Two beams, one screen. The speed drops, and nobody in this cockpit could notice it.</p>
<ul><li>Now switch to <b>one down, one up</b>: the PF adds the speed to the scan and corrects within seconds.</li><li>Say it when your eyes leave: <b>"Going head down"</b>. And when they return: <b>"I'm back with you"</b>.</li><li>When you come back, ask: what has changed? Then make one full scan.</li></ul>`,
    acts: [['kind:both', 'Both down'], ['kind:split', 'One down, one up'], ['seek:14', 'Here it starts']],
    x: 'At least one pilot watches the flight path at all times. Announce "head down" and "head up" so that the other pilot knows who is watching.',
    q: { q: 'The pilot monitoring has to reprogramme the FMS. What should this pilot do first?', a: ['Tell the pilot flying that he or she is going head down', 'Ask the pilot flying to look at the screen too', 'Switch off the autopilot', 'Start typing at once to save time'], c: 0, why: 'Then the pilot flying knows: right now I am the only one watching.' } },
  { t: 'Why the second pair of eyes sleeps', s: 'Relying on each other', set: { mode: 'data', d: 'dev' },
    b: `<p>Each cube is one deviation on those 60 flights. <b>Green</b>: somebody noticed and it was corrected. The left block is the monitoring itself.</p>
<ul><li>Of 391 monitoring slips, <b>22</b> were caught. That is 6 in 100. Other procedures: 35 in 100.</li><li>Monitoring is the net under everything else. <b>Under the net there is no second net.</b></li><li>Each pilot tends to think: "the other one has it". So agree who watches what, and check even a colleague you trust.</li></ul>`,
    acts: [['d:dev', 'How many were caught'], ['d:mis', 'What was missed'], ['d:when', 'When it happens']],
    x: 'Monitoring errors are rarely trapped: 5.6 % in the study by Dismukes and Berman (2010), compared with 14.4 % for checklist errors. Overreliance on the other pilot or on the automation weakens monitoring.',
    q: { q: 'Why are failures to monitor especially dangerous?', a: ['They are rarely noticed by anyone', 'They always lead to an accident', 'They switch off the warnings', 'They only happen to beginners'], c: 0, why: 'Most stay without consequences and without being noticed. The safety net has a hole, and nobody knows it.' } },
  { t: 'When it happens', s: 'Two hundred reports', set: { mode: 'data', d: 'when' },
    b: `<p>Researchers read 200 reports in which pilots described their own monitoring errors. Two patterns stand out. The columns show the share of reports, and one report can count in several of them.</p>
<ul><li><b>89 of 100</b>: the pilots were busy with something else at that moment.</li><li><b>75 of 100</b>: in climb, descent or approach, when the height is changing.</li><li>Put the two together and you know the trap: <b>a job on the side while the aircraft changes height</b>.</li></ul>`,
    acts: [['d:when', 'When it happens'], ['mode:aov', 'Flight profile'], ['d:dev', 'How many were caught']],
    x: 'Typical moments for monitoring errors: vertical flight phases combined with other tasks, above all FMS programming, radio calls and paperwork.',
    q: { q: 'In which situation are monitoring errors most frequent?', a: ['During other tasks while climbing or descending', 'In cruise with nothing else to do', 'While parked', 'During a full instrument scan'], c: 0, why: 'The flight path changes, and at the same time attention is divided.' } },
  { g: 'Say it' },
  { t: 'Four steps', s: 'Test: find the right words', set: { mode: 'say' },
    b: `<p>Noticing is only half the job. The captain is getting slow. You are the PM and have to <b>say it so that something happens</b>. Choose the words, four times.</p>
<ul><li class="lr" data-r="say"></li><li>Step 1: <b>fact and number</b>. Step 2: name, fact and <b>what to do</b>. Step 3: <b>"Go around"</b>. Step 4: <b>"I have control"</b>.</li><li>The steps follow each other quickly. Near the ground, you go straight to step 3.</li></ul>`,
    acts: [['mode:say', 'Back to the test']],
    x: 'Call out deviations clearly and with a value. If there is no reaction, repeat and become more direct, up to the go-around call and taking over control.',
    q: { q: 'Which callout is best when the speed is ten knots low on final approach?', a: ['"Speed, ten knots slow"', '"Is everything all right?"', '"We are a bit off, I think"', '"Nice and slow today"'], c: 0, why: 'What is wrong and by how much, in three words. There is nothing to guess.' } },
  { t: 'Heard is not done', s: 'Close the loop', labels: ['Speed'], set: { mode: 'gaze', kind: 'good', view: 'back' },
    b: `<p>Look at the moment after the call. The PM's eyes go back to the <b>speed</b>. Only when the number moves in the right direction is the job done.</p>
<ul><li>The PF answers with an action and a word: <b>"Correcting"</b>.</li><li>No answer and no change? Say it again at once, stronger. Do not wait politely.</li><li>The PF can do it too: "I'm ten slow, correcting" tells the PM that no call is needed.</li></ul>`,
    acts: [['seek:17', 'Just before the call'], ['seek:0', 'From the start'], ['mode:say', 'Four steps']],
    x: 'A callout needs a response: acknowledge and correct. Without a reaction, the pilot monitoring must intervene again. This also serves to detect incapacitation.',
    q: { q: 'The pilot flying does not react to the callout "Speed". What should the pilot monitoring do?', a: ['Repeat it at once and more directly', 'Wait until 500 ft', 'Assume that it was heard', 'Write a report after landing'], c: 0, why: 'No reaction can mean overload, a misunderstanding or incapacitation. In each case, time counts.' } },
  { t: '"Good catch, thanks"', s: 'Why some stay silent', set: { mode: 'say' },
    b: `<p>Go through the scene again and put yourself in the first officer's place. Why would anyone <b>not</b> say it?</p>
<ul><li>"The captain has surely seen it." "I don't want to be a nuisance." "It will be fine in a moment."</li><li>The answer decides about the next time. <b>"Good catch, thanks"</b> costs one second. A sharp look costs you every future warning.</li><li>So agree on it before the flight: "Please call everything you see. I would rather hear it twice."</li></ul>`,
    acts: [['mode:say', 'The scene'], ['mode:gaze', 'Watch a good crew']],
    x: 'A flat enough authority gradient, thanks for callouts and clear limits (for example for a stable approach) make it easier to speak up. The duty to speak up applies to both pilots.',
    q: { q: 'What should the pilot flying do when a callout turns out to be unnecessary?', a: ['Thank the other pilot all the same', 'Ask for fewer callouts', 'Ignore it', 'Discuss it at once on short final'], c: 0, why: 'A crew that welcomes callouts gets the important one in time.' } },
  { g: 'A real flight' },
  { t: 'Twenty-eight seconds', s: 'San Francisco, 6 July 2013', set: { mode: 'sfo' },
    b: `<p>Asiana flight 214, a Boeing 777 on approach in clear weather, with three pilots in the cockpit. Each column is one second, its height is the <b>speed</b>. The blue plate is the target, 137 knots.</p>
<ul><li>The crew believed that the automatic thrust would hold the speed. It was not doing so, and nobody noticed the changed mode.</li><li>At 500 ft the speed fell below the target. The word <b>"speed"</b> came almost 28 seconds later, at 90 ft and 110 knots.</li><li>What the pilots talked about in those seconds was the <b>glide path</b>, shown by the four lights beside the runway. Those lights show height, not speed.</li></ul>`,
    acts: [['seek:0', 'From the start'], ['seek:20', 'Below target'], ['seek:36', 'Four red lights'], ['seek:47.9', '“Speed”']],
    x: 'NTSB on flight 214: the crew monitored the airspeed inadequately. Reasons named: expectancy, increased workload, fatigue and reliance on automation. The go-around came too late.',
    q: { q: 'What did the investigators name as a reason for the poor speed monitoring on Asiana 214?', a: ['Reliance on the automation and expectancy', 'A failed airspeed indicator', 'Dense fog', 'A missing second pilot'], c: 0, why: 'The crew expected the automatic thrust to look after the speed, and so nobody checked it.' } },
  { t: 'What would have helped', s: 'All together', set: { mode: 'sfo' },
    b: `<p>Go through the same 55 seconds once more and stop at each point where the net could have held.</p>
<ul><li><b>1,000 ft</b>: speed 150 and falling, thrust at idle. A look with a question: which mode holds my speed?</li><li><b>500 ft</b>: not stable, so go around. The word is due from either pilot.</li><li><b>Below 137</b>: "Speed, five slow" is due at about 370 ft. Then a go-around still has height to spare.</li></ul>`,
    acts: [['seek:0', '1,000 ft'], ['seek:19.9', '500 ft'], ['seek:26.9', 'Five knots slow'], ['mode:mon', 'Test yourself again']],
    x: 'Good monitoring: know the targets, compare, look more often in vulnerable phases, keep one head up, call deviations with a value, and act on fixed limits.',
    q: { q: 'An approach is not stable at 500 ft in clear weather. What is correct?', a: ['Go around, and either pilot may call it', 'Continue and correct on short final', 'Only the captain may decide on a go-around', 'Wait for the stick shaker'], c: 0, why: 'A fixed limit takes the discussion out of the moment. The call is open to both pilots.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'pilot-monitoring', open: openLesson, act, isActive, after: () => liveRes() }); }
function openLesson(k) { const s = lessonItems[k].set; for (const q in s) if (q !== 'mode' && q !== 'view') S[q] = s[q]; setMode(s.mode, s.view); if (s.mode === 'aov') SKC.u = Math.max(0, S.pos - 3); syncUi(); }
function liveRes() {
  $$('#lessons .lr').forEach(e => {
    const k = e.dataset.r, r = RES[k]; let h = 'Your result appears here after the test.';
    if (r && (k === 'mon' || k === 'busy')) h = `You called <b>${r.hit} of ${r.n}</b>${r.mean !== null ? `, on average ${sec(r.mean)} after the limit` : ''}.${r.seen ? ` <b>${r.seen}</b> you looked at without calling ${r.seen > 1 ? 'them' : 'it'}.` : ''}`;
    if (r && k === 'say') h = r.miss ? `Four steps with <b>${r.miss} detour${r.miss > 1 ? 's' : ''}</b>.` : 'Four steps, <b>no detour</b>.'; if (r && k === 'place') h = `You decided <b>${r.ok} of ${r.n}</b> correctly.`;
    if (e._h !== h) { e._h = h; e.innerHTML = h; }
  });
}
// Knöpfe in den Lektionen und im Menü
const MODEOF = { kind: 'gaze', every: 'gaze', busy: 'mon', pos: 'aov', d: 'data' };
function isActive(c) { const [k, v] = c.split(':'); if (k === 'mode') return S.mode === v; if (k === 'seek') return false; if (k === 'view') return S.view === v && S.mode === 'gaze'; if (MODEOF[k] && MODEOF[k] !== S.mode) return false; if (k === 'pos') return Math.abs(S.pos - +v) < 0.5; if (k === 'every') return S.kind === 'rate' && S.every === +v; if (typeof S[k] === 'boolean') return S[k] === (v === '1'); return String(S[k]) === v; }
function act(c) {
  const [k, v] = c.split(':'); if (k === 'view') { go(v); syncUi(); return; } if (k === 'mode') { setMode(v); syncUi(); return; }
  if (k === 'seek') { if (!inPlay()) return; if (S.mode === 'gaze' && !PL.P) planStart(); seek(+v); PL.run = true; changed(); return; }
  S[k] = typeof S[k] === 'boolean' ? v === '1' : /^-?[\d.]+$/.test(v) ? +v : v; if (k === 'every') S.kind = 'rate'; const m = MODEOF[k];
  if (S.mode !== m) setMode(m); else { if (m === 'gaze') planStart(); if (m === 'mon') { xReset(); go(defView()); } if (m === 'data') placeData(); }
  changed(); syncUi();
}
