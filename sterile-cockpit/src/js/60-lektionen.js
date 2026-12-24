// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Fall und Ansicht ein.
// Lagebewusstsein zeigt situational-awareness/, Fehlerarten und TEM crm-tem/, Gewohnheit und Ausrutscher learning-skill/.
const LESSONS = [
  { g: 'The quiet cockpit' },
  { t: 'Talked into the ground', s: 'Charlotte, 1974', labels: [], set: { mode: 'case', id: 'clt', view: 'back' },
    b: `<p>An airliner descends through patches of ground fog. The pilots talk about politics and used cars, then look for a tower.</p>
<ul><li>Watch the two values at the top: <b>your height</b> and the <b>lowest height allowed</b>.</li><li>A tone warns of the ground. It sounds on every approach, so nobody reacts any more.</li><li>The captain should <b>call out</b> the altitudes. He does not.</li><li>At the last fix they are 450 ft too low. Nothing was broken on this aircraft.</li></ul>`,
    acts: [['view:back', 'In the cockpit'], ['view:out', 'From outside'], ['seek:9', 'The tone'], ['seek:25', 'The last fix']],
    x: 'Eastern Air Lines 212 is the accident behind the sterile cockpit rule. The FAA introduced the rule in 1981 after a series of such cases.',
    q: { q: 'What did the investigators name as the cause at Charlotte in 1974?', a: ['Lack of altitude awareness due to poor cockpit discipline', 'A wrong altimeter setting from the controller', 'A failure of both engines in fog', 'Ice on the wings'], c: 0, why: 'The crew did not follow the procedures, and the talk took their attention away from the altitude.' } },
  { t: 'What sterile means', s: 'No disturbance, except for safety', labels: ['10,000 ft'], set: { mode: 'sky', pos: 5, low: false },
    b: `<p>One flight from left to right. <b>Red</b> is sterile: the pilots are not disturbed. <b>Green</b> is free. The blue plane is 10,000 ft.</p>
<ul><li>EASA calls it the <b>sterile flight crew compartment</b>: a time when the crew is not disturbed or distracted, except for matters critical to the safe operation of the aircraft or the safety of the occupants.</li><li>It applies to the cabin crew, to the company radio, and to the <b>pilots themselves</b>.</li></ul>`,
    acts: [['pos:5', 'Taxi'], ['pos:20', 'Climb'], ['pos:52', 'Cruise'], ['pos:80', 'Descent']],
    x: 'Sterile flight crew compartment: any period when flight crew members are not disturbed or distracted, except for matters critical to the safe operation of the aircraft or the safety of the occupants.',
    q: { q: 'What may interrupt the pilots while the flight crew compartment is sterile?', a: ['Matters critical to the safety of the aircraft or the people on board', 'Nothing at all', 'Only calls from the company', 'Any question from the senior cabin crew member'], c: 0, why: 'The definition itself contains the exception for safety.' } },
  { t: 'From where to where?', s: 'Taxi, below 10,000 ft, but not cruise', labels: ['10,000 ft'], set: { mode: 'sky', pos: 5, low: false },
    b: `<p>Move along the flight. Sterile are the <b>critical phases</b>, all <b>taxiing</b>, and everything <b>below 10,000 ft</b> except cruise.</p>
<ul><li>Switch to the <b>short flight at 8,000 ft</b>: its cruise is green, although it is below 10,000 ft.</li><li>For aeroplanes, EASA counts the take-off run, the take-off flight path, final approach, missed approach and landing with its roll as critical phases. <b>Taxi is not one of them</b>, but it is sterile all the same.</li></ul>`,
    acts: [['pos:7', 'Taxi'], ['pos:12', 'Take-off run'], ['pos:90', 'Final approach'], ['low:0', 'Cruise 35,000 ft'], ['low:1', 'Cruise 8,000 ft']],
    x: 'Sterile: critical phases of flight, taxiing, and below 10,000 ft except cruise. For helicopters, taxiing and hovering are critical phases too.',
    q: { q: 'A short flight cruises at 8,000 ft. Is the cockpit sterile during cruise?', a: ['No, cruise is the exception below 10,000 ft', 'Yes, always below 10,000 ft', 'Yes, but only at night', 'Only if the commander is the pilot flying'], c: 0, why: 'The limit of 10,000 ft does not apply to cruise flight. The operator or the commander may still ask for more.' } },
  { t: 'Now or later?', s: 'You are the cabin crew', labels: ['10,000 ft'], set: { mode: 'gate' },
    b: `<p>Eight things happen in the cabin during one flight. For each, decide: call the pilots <b>now</b>, or <b>wait</b>. Press <b>Start</b> in the picture.</p>
<ul><li class="lr" data-r="gate"></li><li>The question is never "are we sterile?" alone. It is: "Is this about <b>safety</b>?"</li><li>If you are not sure, call. A short, clear report costs seconds.</li></ul>`,
    acts: [['mode:gate', 'Start again'], ['mode:sky', 'Look at the flight']],
    x: 'Safety matters go to the flight crew at any time: smoke, fire, unusual noise, ice or snow on the wing, a medical emergency.',
    q: { q: 'During the climb at 6,000 ft a cabin crew member smells smoke. What is correct?', a: ['Tell the pilots immediately', 'Wait until 10,000 ft', 'Wait until the pilots call', 'Write it in the cabin log'], c: 0, why: 'Smoke is critical for safety. The sterile period does not hold it back.' } },
  { t: 'When nobody dares to call', s: 'The other side of the rule', labels: [], set: { mode: 'sky', pos: 8.5, low: false },
    b: `<p>A quiet cockpit must not become a <b>closed</b> cockpit. In two accidents of 1989, the cabin knew something the pilots did not.</p>
<ul><li><b>Dryden:</b> a flight attendant saw snow on the wings while taxiing. She said nothing. She thought the pilots knew, and felt that such reports were not welcome.</li><li><b>Kegworth:</b> cabin crew saw flames at one engine. The pilots had shut down the other.</li><li>In a NASA survey, only <b>half</b> of the flight attendants would have called at once about an exit door problem.</li></ul>`,
    acts: [['pos:8.5', 'Snow on the wing'], ['pos:20', 'Flames in the climb'], ['mode:gate', 'Try the eight calls']],
    x: 'Cabin crew must know the exception as well as the rule. The commander says in the briefing: "If it is about safety, call us at any time."',
    q: { q: 'What is a known risk of the sterile cockpit concept?', a: ['Cabin crew hold back safety information', 'The pilots fall asleep during taxi', 'Air traffic control may not call', 'Checklists become longer'], c: 0, why: 'If the exception is not trained, silence wins. The briefing has to invite safety calls.' } },
  { g: 'A list that works' },
  { t: 'Two nets', s: 'First the flow, then the list', labels: [], set: { mode: 'list', sty: 'flow', view: 'back' },
    b: `<p>The first officer sets everything from memory in one sweep, the <b>flow</b>. The rings turn blue. Then the list is read, and both look at each item <b>a second time</b>. The rings turn green.</p>
<ul><li>The list is not there to tell a pilot what to do. It is there to <b>find what the flow has missed</b>.</li><li>This way needs both parts. If the list only repeats what you believe, one net is gone.</li></ul>`,
    acts: [['seek:2', 'The flow'], ['seek:12.5', 'The list']],
    x: 'Normal checklists are usually done as "do and verify": set by flow, then verify with challenge and response. The checklist is a backup.',
    q: { q: 'What is the main purpose of a normal checklist after a flow?', a: ['To verify that the important items have been set', 'To teach the crew the flow', 'To replace the flow', 'To fill the time during taxi'], c: 0, why: 'The flow does the work. The list is the second, independent check.' } },
  { t: 'Read one, do one', s: 'The do-list', labels: [], set: { mode: 'list', sty: 'do', view: 'back' },
    b: `<p>Here there is no flow. One line is <b>read</b>, then <b>done</b>, then the next. The rings only turn blue: every item is touched once and never checked again.</p>
<ul><li>Good for tasks that are rare or long, because nobody has to remember the steps.</li><li>Weak against disturbance: if you lose the line, the step is <b>gone</b>, and no second look finds it.</li></ul>`,
    acts: [['sty:do', 'Read and do'], ['sty:flow', 'Flow, then list'], ['seek:14', 'Halfway']],
    x: 'Read and do (do-list): one step at a time, typical for abnormal procedures. No redundancy: a line that is skipped stays skipped.',
    q: { q: 'What is the weak point of a pure read-and-do list?', a: ['There is no second check if a line is skipped', 'It can only be used by one pilot', 'It has to be learned by heart', 'It may only be used on the ground'], c: 0, why: 'Each item is handled once. In the flow-and-verify method, it is handled twice.' } },
  { t: 'When something burns', s: 'Memory items, then the book', labels: ['Thrust levers', 'Engine master'], set: { mode: 'list', sty: 'abn', view: 'back' },
    b: `<p>A fire warning. Fly the aircraft first. Then a few <b>memory items</b>, because there is no time to look for a page. Only after that comes the written list.</p>
<ul><li>Watch the hand: it rests on the lever, <b>both look</b>, one says "confirmed", and only then does it move. In 1989 at Kegworth, the good engine was shut down.</li><li>Then the list is read from the top, and the memory items are verified.</li><li>Normal checklists wait until the abnormal ones are finished.</li></ul>`,
    acts: [['seek:6', 'Thrust lever'], ['seek:11.6', 'Engine master'], ['seek:17.2', 'The written list']],
    x: 'Abnormal and emergency: fly the aircraft, memory items, then read and do. Controls that cannot be undone are confirmed by both pilots before they are moved.',
    q: { q: 'Why do both pilots confirm the engine master switch before it is moved?', a: ['The wrong switch would stop the good engine', 'The switch is too heavy for one pilot', 'The recorder needs a voice', 'The controller has to agree'], c: 0, why: 'Some actions cannot be taken back in time. A second pair of eyes costs one second.' } },
  { t: 'Say it when you have seen it', s: 'You answer the list', labels: [], set: { mode: 'look' },
    b: `<p>Ten items are read to you. <b>Look</b> takes you to the control. You may also answer straight away: "It is set". Two of the ten are wrong. Press <b>Start</b>.</p>
<ul><li class="lr" data-r="look"></li><li>After a row of correct items, the answer is ready <b>before</b> the eye has moved. You see what you expect.</li><li>Touch or point at the control. And say the <b>value</b>, "Flaps one", never just "set" or "checked".</li></ul>`,
    acts: [['mode:look', 'Start again']],
    x: 'Challenge and response: one pilot reads, the other looks and answers with the actual value. An answer without looking is worth nothing.',
    q: { q: 'Which answer to "Flaps?" is best?', a: ['"One", after looking at the lever and the indication', '"Checked", without looking', '"Set as required"', '"As always"'], c: 0, why: 'The actual value can only be said by someone who has looked, and the other pilot can compare it.' } },
  { t: 'Sixty flights', s: 'What observers saw', labels: [], set: { mode: 'data', d: 'dev' },
    b: `<p>NASA observers sat in the cockpit on 60 normal airline flights. Each disc is <b>one slip with a checklist</b>, 194 in all. That is about three per flight.</p>
<ul><li>At the top: the second look was left out, so two nets became one. Then: answered <b>without looking</b>.</li><li>Only <b>28 of 194</b> were noticed and corrected. The green discs show it for the first and the last column: 1 of 48, and 10 of 13.</li><li>A list that never starts is easily missed by one pilot, but often noticed by two.</li></ul>`,
    acts: [['d:dev', 'The 194 slips'], ['d:asrs', '63 reports about disturbance']],
    x: 'Good crews make checklist errors on ordinary days. Few are noticed, because the error itself gives no signal.',
    q: { q: 'What did observations on normal airline flights show about checklist errors?', a: ['They happen on ordinary flights, and most are not noticed', 'They only happen in emergencies', 'They only happen to new pilots', 'Nearly all are corrected at once'], c: 0, why: 'Only about one in seven was caught. The next defence then has to work.' } },
  { t: 'Good list, bad list', s: 'How a checklist is built', labels: [], set: { mode: 'card', card: 'bad' },
    b: `<p>Three lists for the same moment. On the first, search for the <b>flaps</b>. They are number 14 of 18, small and grey, and the answer to everything is "check/set".</p>
<ul><li>A good list is <b>short</b>, and the items that can kill you come <b>first</b>, before the first disturbance.</li><li>The answer is a <b>value</b>. A line says when the list is <b>complete</b>.</li><li>The electronic list knows its place: what is open stays blue, and sensors tick some items off themselves. It cannot see everything.</li></ul>`,
    acts: [['card:bad', 'Too long'], ['card:good', 'Short and clear'], ['card:ecl', 'Electronic']],
    x: 'Checklist design: short, most critical items first, clear type, actual values as answers, a completion call at the end. An electronic list keeps the place after an interruption.',
    q: { q: 'Where should the most critical items stand on a normal checklist?', a: ['As early as possible', 'At the very end', 'In alphabetical order', 'On the back'], c: 0, why: 'The chance of being disturbed grows with every item. What comes first is most likely to be done.' } },
  { g: 'Then somebody calls' },
  { t: 'Where were we?', s: 'A radio call at the wrong moment', labels: ['Flap lever'], set: { mode: 'int', at: 0, how: 'on', horn: false, view: 'out' },
    b: `<p>Each <b>gate</b> over the taxiway is one item of the list. The first officer just says "Flaps …" when the tower calls. Afterwards they go on, one item <b>too far</b>.</p>
<ul><li>"Flaps" was <b>said</b>, so it feels done. The memory of saying it is as strong as the memory of doing it.</li><li>The flap gate turns red, all others green. The call at the end, "checklist complete", sounds perfect.</li><li>Try other items as the point of the disturbance.</li></ul>`,
    acts: [['view:out', 'From outside'], ['view:back', 'In the cockpit'], ['seek:4', 'The call'], ['at:0', 'At the flaps'], ['at:1', 'At the trim'], ['at:5', 'At the last item']],
    x: 'An interruption is most dangerous when an item has been called but not yet done. On return, the crew tends to go on with the next one.',
    q: { q: 'Why is an item easily left out after an interruption?', a: ['It was started, so it feels finished', 'The list becomes longer', 'The radio deletes the item', 'The other pilot has already done it'], c: 0, why: 'We remember that we were at this item, but not whether it was completed.' } },
  { t: 'Run the list yourself', s: 'You are the test person', labels: [], set: { mode: 'run', mark: false },
    b: `<p>Eight controls, in the order of the list. The radio disturbs you twice. The list has <b>no ticks</b>, like a paper card. Press <b>Start</b> and tap the controls in the picture.</p>
<ul><li class="lr" data-r="run0"></li><li>Notice the moment after a call: how do you find your place again? By memory, by feeling, or by a guess?</li></ul>`,
    acts: [['mark:0', 'Without help'], ['mark:1', 'Hold the place']],
    x: 'Remembering to go on with something later is called prospective memory. It is weak, because nothing reminds you at the right moment.',
    q: { q: 'What does prospective memory mean?', a: ['Remembering to do something later', 'Remembering your childhood', 'Remembering a list of numbers', 'Remembering how to ride a bicycle'], c: 0, why: 'Coming back to an interrupted checklist is a typical task for it, and it often fails.' } },
  { t: 'Finger on the line', s: 'Hold the place, or start again', labels: ['Flap lever'], set: { mode: 'int', at: 0, how: 'mark', horn: false, view: 'back' },
    b: `<p>The same call at the same item. This time the finger <b>stays</b> on the flap lever, and the first officer says: "Hold the list." After the call, they start <b>with this item</b>.</p>
<ul><li>The other safe way: <b>from the top</b>. For a short list, this costs a few seconds.</li><li>Or let the call wait: "Stand by." Tower can wait for ten seconds, too.</li><li>If you do not know where you were, there is only one answer: start again.</li></ul>`,
    acts: [['how:on', 'Just go on'], ['how:mark', 'Hold the place'], ['how:again', 'From the top'], ['view:out', 'From outside']],
    x: 'After an interruption: go back at least to the interrupted item. If in doubt, repeat the whole checklist.',
    q: { q: 'A checklist was interrupted, and nobody is sure at which item. What is correct?', a: ['Start the checklist again from the beginning', 'Go on with the item that feels right', 'Skip to the last item', 'Leave out the list this time'], c: 0, why: 'Doing an item twice does no harm. Leaving one out can.' } },
  { t: 'One breath helps', s: 'What an experiment found', labels: [], set: { mode: 'data', d: 'res' },
    b: `<p>NASA researchers interrupted people in the middle of a task. The columns show how many <b>came back</b> to it on their own.</p>
<ul><li>Without help, about <b>half</b> did (48 %).</li><li>A short pause <b>before</b> turning to the new task: 65 %. Use it to tell yourself where you will go on.</li><li>A pause <b>after</b> it, before the next thing starts: 88 %. So ask after every call: "<b>What were we doing?</b>"</li></ul>`,
    acts: [['d:res', 'The experiment'], ['mark:1', 'Try it: hold the place']],
    x: 'Against forgetting after an interruption: pause, make a clear mark or say the place aloud, and when it is over ask what was open.',
    q: { q: 'What helped people most to return to an interrupted task?', a: ['A pause or a message when the interruption was over', 'Working faster', 'A second interruption', 'Closing their eyes'], c: 0, why: 'With it, about nine in ten came back. Without help, it was about half.' } },
  { t: 'With a mark', s: 'The same test, now with help', labels: [], set: { mode: 'run', mark: true },
    b: `<p>The test again. When a call comes in, you first press <b>Hold the list at …</b>. After the call, the line and the control are marked.</p>
<ul><li class="lr" data-r="run1"></li><li>The mark can be a finger, a pen on the line, or a sentence said aloud. It only has to be <b>outside your head</b>.</li><li>Unusual marks work best, because they look wrong until you have dealt with them.</li></ul>`,
    acts: [['mark:0', 'Without help'], ['mark:1', 'Hold the place']],
    x: 'External memory aids (finger, pen, spoken hold, electronic list) relieve working memory and make the open item visible.',
    q: { q: 'Which is the most reliable way to keep your place in a paper list?', a: ['A visible or spoken mark at the open item', 'Trying hard to remember', 'Reading faster', 'Asking the cabin crew'], c: 0, why: 'What is marked outside the head survives the interruption.' } },
  { t: 'The last net', s: 'Take-off configuration warning', labels: [], set: { mode: 'int', at: 0, how: 'on', horn: true, view: 'back' },
    b: `<p>The flaps were forgotten again. This time the <b>take-off warning</b> works: as the thrust levers go forward, it sounds. The crew stops, and nothing has happened.</p>
<ul><li>It checks only a <b>few</b> things, such as flaps, slats, trim and speed brake. It does not know your cleared altitude.</li><li>Switch the warning off and run it again. This is what happened in all three flights that follow.</li><li>So it is a <b>backup</b>, never the reason to skip the list. Many types have a test button for it.</li></ul>`,
    acts: [['horn:1', 'Warning works'], ['horn:0', 'Warning silent'], ['seek:30', 'Before take-off'], ['view:out', 'From outside']],
    x: 'The take-off configuration warning triggers when take-off thrust is set and the aircraft is not configured. It is the last defence and can fail without being noticed.',
    q: { q: 'When does a take-off configuration warning normally sound?', a: ['When take-off thrust is set with a wrong configuration', 'At every start of the engines', 'When the checklist is not read', 'Only after lift-off'], c: 0, why: 'It looks at the levers and the thrust, not at the crew. Whether the list was read, it cannot know.' } },
  { g: 'Three real flights' },
  { t: 'The list nobody called for', s: 'Detroit, 1987', labels: [], set: { mode: 'case', id: 'dtw', view: 'back' },
    b: `<p>An MD-82, late in the evening. New runway, new weather, a missed frequency, a missed turn. In all this, <b>no one asks for the taxi checklist</b>. Its first item was the flaps.</p>
<ul><li>The first officer usually set the flaps just after the start of taxi. At this moment he was busy with the <b>new weather</b>.</li><li>Later it <b>felt</b> done, because it was always done by then.</li><li>The warning had no electrical power. Why, was never found out.</li></ul>`,
    acts: [['seek:9', 'The new weather'], ['seek:23', 'No list'], ['view:out', 'The gates'], ['view:back', 'In the cockpit']],
    x: 'Northwest 255: the crew did not use the taxi checklist, so flaps and slats were not extended. The take-off warning had no power.',
    q: { q: 'What was the trap for the crew at Detroit?', a: ['The usual moment for the flaps passed during another task', 'The checklist was wrong', 'The flap lever was blocked', 'The runway was closed'], c: 0, why: 'Habits hang on a cue. When the moment passes, nothing else reminds you, except the list, and nobody called for it.' } },
  { t: 'Fifteen, fifteen, green light', s: 'Dallas, 1988', labels: [], set: { mode: 'case', id: 'dfw', view: 'back' },
    b: `<p>A Boeing 727 waits almost half an hour. A flight attendant is in the cockpit, and they talk about everything but the flight. Then the queue moves, and the list goes <b>fast</b>.</p>
<ul><li>"Flaps?" "Fifteen, fifteen, green light." The words are <b>perfect</b>. The flaps are up.</li><li>The same answer had been right thousands of times. It came from <b>memory</b>, not from the instrument.</li><li>The investigators spoke of a lack of <b>cockpit discipline</b>. The warning horn had a bad switch.</li></ul>`,
    acts: [['seek:3', 'The talk'], ['seek:14', '“Flaps?”'], ['view:out', 'The gates'], ['mode:look', 'Test yourself']],
    x: 'Delta 1141: non-essential conversation during taxi, a correct answer without a look, and a take-off warning with a hidden fault.',
    q: { q: 'What does "Fifteen, fifteen, green light" at Dallas show?', a: ['A correct answer can be given without looking', 'The flap indicator had failed', 'The list had the wrong value', 'The flight engineer moved the flaps'], c: 0, why: 'The response was automatic. No sound of the lever was found on the voice recorder.' } },
  { t: 'Three chances', s: 'Madrid, 2008', labels: [], set: { mode: 'case', id: 'mad', view: 'out' },
    b: `<p>An MD-82 taxies out for the second time, after a repair. Three lists could have found the flaps, and one warning. Watch the <b>gates</b> turn red, one after another.</p>
<ul><li><b>After start:</b> just before the flaps, the captain asks for the taxi clearance. The list breaks off.</li><li><b>Taxi:</b> the item is not checked. <b>Final items:</b> the values are said, but not seen.</li><li><b>Warning:</b> silent. The reason could not be proved.</li></ul>`,
    acts: [['seek:3', 'After start'], ['seek:9', 'Taxi'], ['seek:20', 'Final items'], ['view:back', 'In the cockpit']],
    x: 'Spanair 5022: three checks and the take-off warning failed one after another. Several defences only help if each one is really used.',
    q: { q: 'What broke the first checklist at Madrid?', a: ['The captain asked for the taxi clearance to be requested', 'A fire warning', 'A passenger in the cockpit', 'The end of the runway'], c: 0, why: 'A small, normal request between two pilots, exactly before the flap item.' } },
  { t: 'Your own rules', s: 'Put it all together', labels: ['Flap lever'], set: { mode: 'int', at: 0, how: 'again', horn: true, view: 'out' },
    b: `<p>The same taxi, the same call, but now all gates turn green. Use the buttons to take one habit away and see what remains.</p>
<ul><li><b>Before:</b> choose a quiet moment for the list. Not on a runway crossing, not while the radio is busy.</li><li><b>During:</b> look, point, say the value.</li><li><b>Disturbed:</b> "Hold at …". Then back to that item, or from the top.</li><li><b>Always:</b> a third look at the killers before the runway: flaps, trim, speed brake.</li></ul>`,
    acts: [['how:again', 'From the top'], ['how:mark', 'Hold the place'], ['how:on', 'Just go on'], ['horn:0', 'Warning silent'], ['mode:run', 'Test yourself again']],
    x: 'If a checklist cannot be done without interruption, delay it or delay the interruption. "Stand by" is a complete answer.',
    q: { q: 'Tower calls in the middle of an item, and it is not urgent. What is good practice?', a: ['Finish the item or mark it, then answer', 'Stop the list and forget it', 'Let the other pilot finish the list alone', 'Read the rest of the list faster'], c: 0, why: 'You control the order of the tasks. A few seconds of delay on the radio are normally no problem.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'sterile-cockpit', open: openLesson, act, isActive, after: () => liveRes() }); }
function openLesson(k) { const s = lessonItems[k].set; for (const q in s) if (q !== 'mode' && q !== 'view') S[q] = s[q]; setMode(s.mode, s.view); if (s.mode === 'sky') SKC.u = Math.max(0, S.pos / 100 - 0.03); syncUi(); }
function liveRes() {
  $$('#lessons .lr').forEach(e => {
    const k = e.dataset.r, g = RES.gate, l = RES.look, r = RES.run; let h = 'Your result appears here after the test.';
    if (k === 'gate' && g) h = `You decided <b>${g.ok} of ${g.n}</b> correctly${g.held ? `, but held back <b>${g.held}</b> safety call${g.held > 1 ? 's' : ''}` : ''}.`;
    if (k === 'look' && l) h = `You found <b>${l.found} of ${l.bad}</b> wrong settings and looked at ${l.looks} of 10 items.`;
    const w = (s, t) => `${t}: <b>${s.miss.length ? s.miss.length + ' left out' : 'nothing left out'}</b>${s.twice ? `, ${s.twice} done twice` : ''}.`;
    if (k === 'run0' && r.no) h = w(r.no, 'Without help'); if (k === 'run1' && r.mark) h = (r.no ? w(r.no, 'Without help') + ' ' : '') + w(r.mark, 'With the mark');
    if (e._h !== h) { e._h = h; e.innerHTML = h; }
  });
}
// Knöpfe in den Lektionen und im Menü
const MODEOF = { at: 'int', how: 'int', horn: 'int', id: 'case', sty: 'list', mark: 'run', pos: 'sky', low: 'sky', card: 'card', d: 'data' };
function isActive(c) { const [k, v] = c.split(':'); if (k === 'mode') return S.mode === v; if (k === 'seek') return false; if (k === 'view') return S.view === v && inPlay(); if (MODEOF[k] && MODEOF[k] !== S.mode) return false; if (k === 'pos') return Math.abs(S.pos - +v) < 0.5; if (typeof S[k] === 'boolean') return S[k] === (v === '1'); return String(S[k]) === v; }
function act(c) {
  const [k, v] = c.split(':'); if (k === 'view') { go(v); syncUi(); return; } if (k === 'mode') { setMode(v); syncUi(); return; }
  if (k === 'seek') { if (!inPlay()) return; if (!PL.P) planStart(); PL.run = true; seek(+v); changed(); return; }
  S[k] = typeof S[k] === 'boolean' ? v === '1' : /^-?[\d.]+$/.test(v) ? +v : v; const m = MODEOF[k];
  if (S.mode !== m) setMode(m); else { if (inPlay()) { planStart(); place(); } if (m === 'run') xReset(); if (m === 'sky') buildSky(); if (m === 'data') { placeData(); DCOL.res.concat(DCOL.asrs).forEach(q => { q.scale.y = 0.001; }); } }
  changed(); syncUi();
}
