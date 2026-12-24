// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Fall und Ansicht ein.
// Bogengänge und Otolithen im Einzelnen zeigt orientierung/, das Lernen im Simulator learning-skill/.
const LESSONS = [
  { g: 'The machine' },
  { t: 'Inside the box', s: 'What stands in the hall', labels: ['Mirror', 'Screen', 'Projectors', 'Instructor'], set: { mode: 'machine', view: 'cut', up: true },
    b: `<p>A full flight simulator (FFS) is a copy of <b>one aircraft type</b>, here the Airbus A321neo. The white cabin is cut open: real cockpit parts, a picture around the windows, the instructor behind the pilots, and six legs below.</p>
<ul><li>The cockpit is <b>complete and full size</b>. Every switch works and feels like the real one.</li><li>The instructor sets weather, failures and position, and can <b>freeze</b> the flight at any time.</li><li>The computers stand next to the machine. They calculate how the aircraft reacts to every movement of the controls.</li></ul>`,
    acts: [['view:cut', 'Cut open'], ['view:closed', 'Closed'], ['view:desk', 'Instructor'], ['view:pilot', 'From the seat']],
    x: 'FFS: full size replica of a specific type, with a visual system outside the cockpit and a motion system. A flight training device (FTD) also copies the cockpit but needs neither motion nor a visual system.',
    q: { q: 'What does a full flight simulator always have that a flight training device need not have?', a: ['A motion system and an outside picture', 'Real instruments', 'An instructor', 'A full-size cockpit'], c: 0, why: 'Both copy the cockpit of one type. Motion and the visual system make it an FFS.' } },
  { t: 'Six legs, six axes', s: 'How the platform moves', set: { mode: 'axes', axis: 'all', view: 'legs' },
    b: `<p>Six legs, each with an electric motor (older ones use oil pressure). Each leg can only do one thing: get longer or shorter. Together they move the cabin in <b>all six directions</b>.</p>
<ul><li>Three <b>shifts</b>: surge (forward), sway (sideways), heave (up).</li><li>Three <b>rotations</b>: roll, pitch, yaw.</li><li>Pick one axis and count the legs that move. Even for a simple movement, <b>all six</b> work at the same time.</li></ul>`,
    acts: [['axis:surge', 'Surge'], ['axis:heave', 'Heave'], ['axis:sway', 'Sway'], ['axis:roll', 'Roll'], ['axis:pitch', 'Pitch'], ['axis:yaw', 'Yaw']],
    x: 'Six degrees of freedom: surge, sway, heave, roll, pitch, yaw. The six-legged platform is called a hexapod or Stewart platform.',
    q: { q: 'Which are the three shifts of a six-axis motion system?', a: ['Surge, sway, heave', 'Roll, pitch, yaw', 'Surge, roll, yaw', 'Heave, pitch, bank'], c: 0, why: 'Surge is along the nose, sway sideways, heave up and down. The other three are rotations.' } },
  { t: 'Short legs', s: 'The big problem', set: { mode: 'axes', axis: 'surge', view: 'legs' },
    b: `<p>Watch the coloured rings on the legs: green is fine, orange is nearly at the end, red is <b>the stop</b>. In a typical simulator a leg can change its length by <b>1.52 m</b> (60 inches). Then it is over.</p>
<ul><li>Forward, that gives about <b>1.3 m</b>. An airliner on take-off needs 2 km.</li><li>At 0.27 g the cabin would have used up its 1.3 m after <b>one second</b>.</li><li>So a simulator cannot copy the movement. It has to copy the <b>feeling</b>.</li></ul>`,
    acts: [['axis:surge', 'Forward and back'], ['axis:pitch', 'Pitch'], ['tab:machine', 'Move it yourself']],
    x: 'The motion system does not reproduce the real accelerations. It gives motion cues: short, correct first signals within a few metres of travel.',
    q: { q: 'Why can a simulator not simply accelerate like the aircraft?', a: ['Its legs would reach their stops after about one second', 'The motors are too weak', 'The cabin is too light', 'The picture would be too slow'], c: 0, why: 'About 1.3 m of travel at 0.27 g lasts one second.' } },
  { t: 'Before you board', s: 'Bridge down, bridge up', labels: ['Bridge', 'Legs'], set: { mode: 'machine', view: 'bridge', up: false },
    b: `<p>With the motion off, the platform rests at the bottom and a <b>bridge</b> leads into the cabin. Press "Motion on": first the bridge goes up, then the cabin rises to the middle of its travel.</p>
<ul><li>In the middle every leg has the same room to grow and to shrink. The computer <b>always wants to return there</b>.</li><li>Several tonnes move above your head. Never stand inside the yellow line.</li><li>Inside: belts on, and know where the <b>emergency stop</b> is. Fire and evacuation are briefed for the building too.</li></ul>`,
    acts: [['up:1', 'Motion on'], ['up:0', 'Motion off']],
    x: 'A simulator session starts with a safety briefing: exits, emergency stop, belts, what to do in case of fire or a stuck platform.',
    q: { q: 'Why does the platform wait in the middle of its travel?', a: ['So it can start in any direction', 'To save electricity', 'So that the door fits the bridge', 'Because the legs are locked there'], c: 0, why: 'Nobody knows which way the next cue goes. From the middle there is room on all sides.' } },
  { g: 'Fooling the body' },
  { t: 'What you feel at take-off', s: 'The blue arrow', set: { mode: 'trick', fl: 'takeoff', view: 'side', mot: false },
    b: `<p>Look at the small aircraft first; the simulator stands still for now. The <b>blue arrow</b> shows where "down" is for the body. Standing still it points to the floor. With take-off thrust it swings <b>back</b>, towards the seat back.</p>
<ul><li>Your balance organ (the otoliths) only measures <b>one total force</b>: weight plus acceleration.</li><li>It cannot tell the two parts apart. This is a weakness, and the simulator makes use of it.</li><li>Press "Motion on" and look at the pink arrow in the cabin.</li></ul>`,
    acts: [['mot:0', 'Motion off'], ['mot:1', 'Motion on'], ['view:cab', 'Closer']],
    x: 'The otoliths sense the resultant of gravity and acceleration. They cannot distinguish a tilt from a linear acceleration. The same fact causes the somatogravic illusion.',
    q: { q: 'What can the otoliths not tell apart?', a: ['Tilting back and accelerating forward', 'Up and down', 'Left and right', 'Noise and vibration'], c: 0, why: 'Both turn the felt "down" towards your back.' } },
  { t: 'First the jump', s: 'The onset cue', set: { mode: 'trick', fl: 'takeoff', view: 'cab', t: 1.4, slow: 0.35 },
    b: `<p>Slow motion. At second 2 the thrust comes, and the whole cabin <b>jumps forward</b>. The pilot feels the kick at the right moment. This is the <b>onset cue</b>.</p>
<ul><li>The body reacts most strongly to a <b>change</b>. The first moment matters more than the strength.</li><li>The jump gives less than the real push, and it lasts only about a second. That is enough to say: "Now it starts."</li><li>It must come together with the picture. A late cue does more harm than none.</li></ul>`,
    acts: [['t:1.8', 'The jump'], ['slow:0.35', 'Slow'], ['slow:1', 'Normal speed']],
    x: 'Onset cue: the simulator reproduces the beginning of an acceleration, then fades it out before the legs reach their stops.',
    q: { q: 'What is an onset cue?', a: ['The short first part of an acceleration', 'The alarm before a stall', 'The call of the instructor', 'A steady tilt'], c: 0, why: 'Only the start is copied. After that other tricks take over.' } },
  { t: 'Then gravity helps', s: 'Tilt instead of push', set: { mode: 'trick', fl: 'takeoff', view: 'side', t: 3.4 },
    b: `<p>The cabin tilts back, while the runway in the picture stays <b>level</b>. Now part of your own weight presses you into the seat back. Compare the two arrows: same direction, seen from the seat.</p>
<ul><li>This is <b>tilt coordination</b>. 15° of tilt gives about <b>0.26 g</b> of push.</li><li>It lasts as long as you want, without using any travel. The platform just stands there, tilted.</li><li>The cabin has no window to the hall. Only this way does the trick work.</li></ul>`,
    acts: [['t:2', 'From the thrust'], ['t:9', 'Steady push'], ['view:cab', 'Closer'], ['view:side', 'Both']],
    x: 'Sustained acceleration is simulated by tilting the cabin: a component of gravity replaces the acceleration (g · sin of the tilt angle).',
    q: { q: 'How does a simulator create the lasting push of a take-off?', a: ['It tilts the cabin nose up', 'It keeps moving forward', 'It blows air at the pilot', 'It lowers the cabin'], c: 0, why: 'Tilted back, gravity presses you into the seat back for as long as needed.' } },
  { t: 'So slowly that you miss it', s: 'The threshold', set: { mode: 'thresh', rate: 3, view: 'cab' },
    b: `<p>The cabin tilts to 12° and back. If it turns too fast, the semicircular canals report it, the pilot turns <b>pink</b> and the trick is lost. Below about <b>3° per second</b> hardly anyone notices.</p>
<ul><li>In experiments people noticed the turning at <b>2 to 4° per second</b>. Simulators are normally limited to 3.</li><li>The price: 12° of tilt takes <b>4 seconds</b>. The jump has to fill this gap.</li></ul>`,
    acts: [['rate:1.5', '1.5°/s'], ['rate:3', '3°/s'], ['rate:6', '6°/s'], ['rate:12', '12°/s']],
    x: 'Rotation below the threshold of the semicircular canals is not sensed. In the simulator this helps. In real flight it is dangerous: a slow roll goes unnoticed (the leans).',
    q: { q: 'Why does the simulator tilt at only about 3° per second?', a: ['So that the semicircular canals do not notice it', 'Because the legs cannot move faster', 'To save the bearings', 'So that the picture can follow'], c: 0, why: 'The legs could turn the cabin more than six times as fast.' } },
  { t: 'Sneaking home', s: 'Washout', set: { mode: 'trick', fl: 'turn', view: 'side', t: 1.5 },
    b: `<p>A turn with 25° of bank. The cabin rolls with you at first, then goes <b>quietly back to level</b>, while the horizon in the picture stays tilted. This secret return is called <b>washout</b>.</p>
<ul><li>It is even correct: in a coordinated turn the real aircraft also feels level, only slightly heavier.</li><li>Every cue is followed by a washout. Otherwise the legs would have no room left for the next one.</li><li>Look from the seat: from there you cannot tell that the cabin is level.</li></ul>`,
    acts: [['t:2', 'Rolling in'], ['t:10', 'Steady turn'], ['view:pilot', 'From the seat'], ['view:side', 'From outside']],
    x: 'Washout: the slow return of the motion platform to its middle position, below the threshold of perception.',
    q: { q: 'What does washout mean in a simulator?', a: ['The unnoticed return of the platform to the middle', 'Rain on the windscreen', 'Resetting the instruments', 'A failure of the picture'], c: 0, why: 'It makes room for the next movement.' } },
  { t: 'Rejected take-off', s: 'From push to brakes', set: { mode: 'trick', fl: 'rto', view: 'side', t: 9.5 },
    b: `<p>"Stop!" The cabin has to change from tilted back to tilted <b>nose down</b>, and quickly. It is hard work: a jump back with nearly the full travel, then the tilt.</p>
<ul><li>With the tilt speed held at 3° per second, the full braking feeling needs many seconds. The simulator always brakes a bit <b>too softly</b>.</li><li>When the real aircraft stops, the push ends <b>at once</b>. The cabin first has to turn back to level.</li><li>For training this is good enough: call, thrust levers, brakes and spoilers are what counts.</li></ul>`,
    acts: [['t:10.8', 'Stop!'], ['t:19.5', 'Standstill'], ['view:cab', 'Closer']],
    x: 'Manoeuvres too dangerous for the real aircraft, such as a rejected take-off near V1 or an engine failure at V1, are the main strength of simulator training.',
    q: { q: 'Which way does the cabin tilt during braking?', a: ['Nose down', 'Nose up', 'To the left', 'Not at all'], c: 0, why: 'You hang in the straps. Nose down, gravity pulls you forward in the same way.' } },
  { t: 'Touchdown', s: 'Short and hard is easy', set: { mode: 'trick', fl: 'landing', view: 'side', t: 5 },
    b: `<p>Now a movement that suits the legs: the bump at touchdown is short. Here cue and reality are close.</p>
<ul><li>Bumps, runway joints, turbulence, stall buffet: <b>short and quick</b> works well.</li><li>Long pushes and turns work only as a trick.</li><li>The bump must fit the sink rate. A hard landing has to <b>feel</b> hard, otherwise it teaches the wrong thing.</li></ul>`,
    acts: [['t:7.4', 'Touchdown'], ['slow:0.35', 'Slow'], ['slow:1', 'Normal speed'], ['view:cab', 'Closer']],
    x: 'EASA standard: motion cues must represent the aircraft, for example the touchdown must follow the simulated rate of descent.',
    q: { q: 'Which movement can a simulator reproduce best?', a: ['A short bump at touchdown', 'A long acceleration', 'A steep turn with 2 g', 'A spin'], c: 0, why: 'Short movements need little travel.' } },
  { t: 'You are the motion engineer', s: 'Find the best setting', set: { mode: 'tune', ks: 0, kt: 0.5, tr: 8 },
    b: `<p>Your take-off, your setting. Move the three sliders in the picture and press <b>From the start</b>. Can you get more than <b>90 points</b>?</p>
<ul><li class="lr" data-r="tune"></li><li>More jump and more tilt feel stronger, but they <b>share the same legs</b>.</li><li>A faster tilt closes the gap, but the pilot notices it above 3° per second.</li><li>A real motion engineer does the same, together with test pilots.</li></ul>`,
    acts: [['pre:0/0.5/8', 'Start again'], ['pre:0.9/1/12', 'Everything at maximum'], ['view:cab', 'Closer'], ['view:side', 'Both']],
    x: 'Motion cueing is a compromise between the strength of the cue, the travel of the legs and the threshold of perception.',
    q: { q: 'What happens if the cues are set too strong?', a: ['The legs hit their stops and give a false jolt', 'The picture gets brighter', 'The pilot gets used to it', 'Nothing, the computer has no limits'], c: 0, why: 'A false cue is worse than a weak one.' } },
  { g: 'Fooling the eye' },
  { t: 'A mirror, not a screen', s: 'Why the picture looks far away', labels: ['Mirror', 'Screen', 'Projectors'], set: { mode: 'picture', coll: true, view: 'rays' },
    b: `<p>Follow the light: yellow from the projector to a <b>curved screen</b> above the cockpit, then down to a huge <b>curved mirror</b>, and from there to the eyes. The pilots never see the screen itself.</p>
<ul><li>The mirror sends out <b>parallel light</b>. The eye takes this as very far away and focuses on infinity, as in real flight.</li><li>This is called a <b>collimated</b> picture.</li><li>Look up and out from the seat, and the runway is really "out there", not on a wall 3 m away.</li></ul>`,
    acts: [['view:rays', 'The light'], ['view:pilot', 'From the seat']],
    x: 'Collimated: light rays are parallel, the picture appears at infinity. The eyes do not have to refocus between outside and a near screen as they would with a painted wall.',
    q: { q: 'What does a collimated picture do?', a: ['It appears infinitely far away', 'It is brighter than a normal one', 'It can only be seen by one pilot', 'It shows only the night'], c: 0, why: 'Parallel rays mean: far away.' } },
  { t: 'Same runway for both', s: 'Two seats, one direction', set: { mode: 'picture', coll: false, view: 'rays' },
    b: `<p>Now an <b>ordinary screen</b> in the place of the mirror. The captain sees the runway straight ahead. The first officer looks at the same spot, but for them it lies <b>20° to the left</b>.</p>
<ul><li>Sit in the right seat and switch between screen and mirror. The runway jumps to where it belongs.</li><li>With the mirror both blue and green rays run <b>side by side</b>: same direction, so both can land.</li><li>A real runway is so far away that both seats see it in the same direction.</li></ul>`,
    acts: [['coll:0', 'Ordinary screen'], ['coll:1', 'Mirror'], ['seat:0', 'Left seat'], ['seat:1', 'Right seat'], ['view:rays', 'The light']],
    x: 'In a cross-cockpit collimated display both pilots see the correct picture at the same time. Without it, only one seat has the right view.',
    q: { q: 'What is wrong with an ordinary screen 3 m in front of two pilots?', a: ['Only one of them sees the runway in the right direction', 'It cannot show colours', 'It is too heavy', 'It cannot show the night'], c: 0, why: 'From the other seat the same spot is seen at a different angle.' } },
  { t: 'When the picture is late', s: 'You fly with a delay', set: { mode: 'delay', view: 'pilot' },
    b: `<p>Keep the wings level, three times. Each time the picture comes a little <b>later</b>. Press <b>Start</b> in the picture.</p>
<ul><li class="lr" data-r="delay"></li><li>You react to what you <b>see</b>, but the aircraft is already somewhere else. So you correct too much, then too much the other way.</li><li>In the real rules the longest delay is <b>150 ms</b> for Levels C and D, and 300 ms for A and B.</li></ul>`,
    acts: [['mode:delay', 'Start again']],
    x: 'Transport delay: time from the control input to the reaction of picture, instruments and motion. Too much of it leads to over-control (pilot-induced oscillation) and sickness.',
    q: { q: 'What does a long delay between control input and picture cause?', a: ['Over-correcting and swinging', 'Better concentration', 'A heavier control force', 'A smaller runway'], c: 0, why: 'You correct an error that is already gone.' } },
  { g: 'Where the trick ends' },
  { t: 'Eyes against ears', s: 'Picture and motion must agree', set: { mode: 'trick', fl: 'takeoff', view: 'cab', t: 2 },
    b: `<p>The same tilt, twice. With the picture, the brain says: "We are <b>accelerating</b>." Switch the picture off, and the same feeling becomes: "I am <b>leaning back</b>."</p>
<ul><li>The eyes decide. For most people sight is the <b>strongest</b> sense of position.</li><li>Now the other way: picture on, motion off. The eyes report a take-off, the body reports nothing. This <b>conflict</b> can make you ill.</li><li>In real cloud the picture is gone too. Then the same feeling fools you into pushing the nose down.</li></ul>`,
    acts: [['pm:11', 'Picture and motion'], ['pm:01', 'Motion only'], ['pm:10', 'Picture only'], ['view:pilot', 'From the seat']],
    x: 'Vision dominates over the vestibular system. Without outside view, a forward acceleration is felt as a climb (somatogravic illusion). Remedy: trust the instruments.',
    q: { q: 'Without a picture, how does the pilot feel the tilted cabin?', a: ['As leaning back or climbing', 'As braking', 'As a turn', 'As a descent'], c: 0, why: 'Without the eyes, the brain chooses the simplest explanation: we are tilted.' } },
  { t: 'Simulator sickness', s: 'And the drive home', set: { mode: 'trick', fl: 'turn', view: 'pilot', t: 1, mot: false },
    b: `<p>The picture turns, the body feels nothing. Some people get a headache, tired eyes, sweat, nausea. This is <b>simulator sickness</b>, and it happens with and without a motion system.</p>
<ul><li><b>Experienced pilots suffer more often</b> than beginners. Their brain knows exactly how the aircraft should feel, and notices every difference.</li><li>For most people it is over within an hour. Among affected military pilots, 61 % had symptoms for <b>15 minutes to 6 hours</b>. After a night's sleep it was gone.</li><li>What helps: short sessions, breaks, looking at the instruments, closing the eyes when the picture is repositioned.</li><li>If you feel ill, do not fly or drive afterwards until you are well.</li></ul>`,
    acts: [['pm:10', 'Picture only'], ['pm:11', 'Picture and motion'], ['view:side', 'From outside']],
    x: 'Main cause: conflict between vision and the vestibular system (sensory conflict). It is not a sign of a lack of ability. Symptoms can appear or last after the session.',
    q: { q: 'Who suffers more often from simulator sickness?', a: ['Pilots with a lot of experience on the real aircraft', 'Beginners without flying hours', 'Only people who get seasick', 'Only pilots with glasses'], c: 0, why: 'They have a stronger expectation of the real motion. In one navy study 60 % of the instructors reported symptoms, but only 12 % of the students.' } },
  { t: 'What it cannot do', s: 'No lasting g', set: { mode: 'trick', fl: 'steep', view: 'side', t: 1 },
    b: `<p>A steep turn with 45° of bank. In the aircraft you weigh <b>1.41 times</b> as much, for as long as you turn. In the simulator you feel a short push, then <b>1 g</b> again.</p>
<ul><li>Tilting only changes the <b>direction</b> of gravity, never its strength. More than 1 g needs a centrifuge.</li><li>So the pull on the stick feels unusual in a real steep turn, and in a real <b>recovery from an upset</b> even more. Your instructor tells you so and shows the g on a display.</li><li>Zero g, spins and full aerobatics have the same limit.</li></ul>`,
    acts: [['t:8', 'Steady turn'], ['view:pilot', 'From the seat'], ['view:side', 'Both']],
    x: 'A hexapod simulator cannot produce sustained load factors. In upset recovery training (UPRT) the missing g is a known limit. A wrong picture in the head is called negative training.',
    q: { q: 'Which feeling can a simulator on six legs not produce?', a: ['A lasting load factor of 1.4 g', 'The bump at touchdown', 'The push at take-off', 'Light turbulence'], c: 0, why: 'The tilted cabin can only use the 1 g that is there.' } },
  { g: 'Rules and training' },
  { t: 'Levels A to D', s: 'Not every simulator is equal', set: { mode: 'level', lvl: 'D', view: 'cut' },
    b: `<p>The same turbulence in four devices. Watch the legs, the size of the picture and the values. <b>Level D</b> is the highest.</p>
<ul><li><b>A</b>: simple motion. Picture 45° × 30° for each pilot, delay up to 300 ms.</li><li><b>B</b>: at least three axes (pitch, roll, heave), otherwise as A.</li><li><b>C</b>: all six axes, picture <b>180° × 40°</b>, delay up to 150 ms.</li><li><b>D</b>: like C, and vibration and sound are measured against the real aircraft.</li></ul>`,
    acts: [['lvl:A', 'A'], ['lvl:B', 'B'], ['lvl:C', 'C'], ['lvl:D', 'D'], ['view:cut', 'From outside'], ['view:pilot', 'From the seat']],
    x: 'FFS Levels A, B, C, D, with D the highest. C and D need six degrees of freedom and a 180° by 40° picture for both pilots.',
    q: { q: 'Which simulators need motion in all six axes?', a: ['Levels C and D', 'Level D only', 'Levels A to D', 'Levels A and B'], c: 0, why: 'For Level B three axes are enough: pitch, roll and heave.' } },
  { t: 'Zero flight time', s: 'First landing with passengers', set: { mode: 'level', lvl: 'D', view: 'pilot' },
    b: `<p>With enough experience, a pilot can learn a new airliner <b>only in the simulator</b>. The first real landing on the type is then a normal line flight, with a training captain in the other seat. This is <b>zero flight time training</b> (ZFTT).</p>
<ul><li>On a <b>Level C</b> device you need 1,500 hours or 250 sectors on multi-pilot jets or turboprops.</li><li>On a <b>Level D</b> device 500 hours or 100 sectors are enough.</li><li>Without this experience you fly real take-offs and landings in an empty aircraft first (base training).</li></ul>`,
    acts: [['lvl:C', 'Level C'], ['lvl:D', 'Level D'], ['view:cut', 'From outside']],
    x: 'ZFTT is possible only on a simulator approved for it (Level C or D) and only for pilots with enough experience on multi-pilot aeroplanes.',
    q: { q: 'What does zero flight time training mean?', a: ['The type rating training is done completely in the simulator', 'The pilot has no flying hours at all', 'Training without an instructor', 'A flight without passengers'], c: 0, why: 'Experience is still required. Only the training on the new type takes place without the real aircraft.' } },
  { t: 'From 2028: a signature', s: 'New European rules', set: { mode: 'level', lvl: 'C', view: 'cut' },
    b: `<p>The letters are being replaced. Since 2026 there is a new European rule: each device gets a <b>capability signature</b> (FCS). It lists <b>14 features</b>, for example cockpit, sound, motion and picture, and says for each how good it is.</p>
<ul><li>Four grades: <b>S</b> specific (like this one type), <b>R</b> representative, <b>G</b> generic, <b>N</b> none.</li><li>The question is no longer "Which letter?" but "<b>Is it good enough for this task?</b>" For a checklist exercise motion does not matter, for an engine failure at V1 it does.</li><li>The new rules apply from <b>30 April 2028</b>. Older devices get an assigned signature. Until then, Levels A to D count.</li></ul>`,
    acts: [['lvl:C', 'Level C'], ['lvl:D', 'Level D']],
    x: 'For the exam, know Levels A to D and the terms FFS, FTD, FNPT and BITD. The capability signature is new and applies from 2028.',
    q: { q: 'What does the new capability signature describe?', a: ['How good each single feature of the device is', 'Who built the simulator', 'How many hours it has run', 'The name of the instructor'], c: 0, why: 'One list with 14 grades instead of a single letter.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'flight-simulator', open: openLesson, act, isActive, after: () => liveRes() }); }
const DEF = { up: true, axis: 'all', fl: 'takeoff', slow: 1, pic: true, mot: true, rate: 3, coll: true, seat: 0, lvl: 'D', run: true };
function openLesson(k) { const s = lessonItems[k].set; Object.assign(S, DEF); S.own.fill(0); for (const n in s) if (n !== 'mode' && n !== 'view' && n !== 't') S[n] = s[n]; setMode(s.mode, s.view, s.t || 0); if (s.mode === 'machine' && !s.up) { M0.q = R.DOWN.slice(); setBridge(bridgeDown()); apply(0); } syncUi(); }
// eigene Ergebnisse im Text («Try it»)
function liveRes() {
  $$('#lessons .lr').forEach(e => {
    let h = 'Your result appears here after the test.'; if (e.dataset.r === 'tune') h = RES.tune ? `Your best so far: <b>${RES.tune} points</b>.` : 'Your best result appears here.'; const d = RES.delay; if (e.dataset.r === 'delay' && d) h = `Your average error: <b>${d[0].toFixed(1)}°</b> with 100 ms, <b>${d[1].toFixed(1)}°</b> with 300 ms, <b>${d[2].toFixed(1)}°</b> with 600 ms.`;
    if (e._h !== h) { e._h = h; e.innerHTML = h; }
  });
}
// Knöpfe in den Lektionen und im Menü
const MODEOF = { up: 'machine', axis: 'axes', fl: 'trick', pm: 'trick', mot: 'trick', rate: 'thresh', coll: 'picture', lvl: 'level', pre: 'tune' };
function isActive(c) {
  const [k, v] = c.split(':'); if (k === 'mode') return S.mode === v; if (k === 'view') return S.view === v; if (k === 't') return false; if (k === 'seat') return S.mode === 'picture' && S.view === 'pilot' && S.seat === +v; if (MODEOF[k] && MODEOF[k] !== S.mode) return false;
  if (k === 'pm') return v === (S.pic ? '1' : '0') + (S.mot ? '1' : '0'); if (k === 'pre') return v === [S.ks, S.kt, S.tr].join('/'); if (typeof S[k] === 'boolean') return S[k] === (v === '1'); return String(S[k]) === v;
}
function act(c) {
  const [k, v] = c.split(':'); if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); syncUi(); return; } if (k === 'mode') { setMode(v); syncUi(); return; }
  if (k === 't') { if (!clocked()) setMode('trick'); S.t = +v; S.run = true; place(); syncUi(); return; }
  if (k === 'seat') { S.seat = +v; if (S.mode !== 'picture') setMode('picture'); go('pilot'); syncUi(); return; }
  if (k === 'pm') { S.pic = v[0] === '1'; S.mot = v[1] === '1'; } else if (k === 'pre') { const a = v.split('/').map(Number); S.ks = a[0]; S.kt = a[1]; S.tr = a[2]; S.t = 0; S.run = true; } else S[k] = typeof S[k] === 'boolean' ? v === '1' : /^-?[\d.]+$/.test(v) ? +v : v;
  if (k === 'fl') { S.t = 0; S.run = true; } if (k === 'rate') THR.t = 0; if (k === 'axis') AX.t = 0; if (k === 'pm' && S.t > Tend() - 3) S.t = 0;
  if (MODEOF[k] && S.mode !== MODEOF[k]) setMode(MODEOF[k]); else place(); if (k === 'pre') { xDraw(); tuneText(); } changed(); syncUi();
}
