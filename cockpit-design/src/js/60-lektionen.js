// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Fall und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 040 03 02 04 (Ergonomie als Fehlerquelle, auf den Menschen ausgerichtete Gestaltung, Fehlertoleranz) und
// den Bauvorschriften CS/FAR 25.773 bis 25.781, 25.1321 und 25.1322. Reaktion, Aufmerksamkeit und Täuschung stehen in informationsverarbeitung/,
// die Logik der Warnungen in warnsysteme/, überraschende Automatik in automation-surprise/.
const LESSONS = [
  { g: 'The eye' },
  { t: 'One point for your eyes', s: 'The design eye position', labels: ['Design eye position', 'Line over the nose', 'Hidden from you'],
    set: { mode: 'eye', view: 'side' },
    b: `<p>The white ring is the <b>design eye position</b>: the point the whole cockpit was drawn around. From here the captain sees all instruments and enough of the ground.</p>
<ul><li>Below the <b>red line</b>, the glareshield and the nose hide the ground. In this model you see about 20° down.</li><li>Move the seat down and look from outside: the red strip in front of the wheels grows.</li><li>Too high is no better: the glareshield starts to hide the top of the screens.</li></ul>`,
    acts: [['seat:0', 'Eyes in the ring'], ['seat:-8', '8 cm too low'], ['seat:4', '4 cm too high'], ['view:appr', 'From outside'], ['view:side', 'Cut-open cockpit']],
    x: 'Design eye position: the reference point for the pilot\'s eyes. From it, the pilot must see all essential instruments and displays inside and a sufficient segment outside, without having to move.',
    q: { q: 'What is the design eye position used for?', a: ['To give a good view of the instruments and the outside at the same time', 'To test the pilot\'s eyesight', 'To place the head-up display projector only', 'To set the brightness of the screens'], c: 0, why: 'Windows, glareshield and instruments are laid out from this one point.' } },
  { t: 'Red hides white', s: 'How to find the point',
    set: { mode: 'eye', view: 'balls' },
    b: `<p>On the centre post of the windshield sit <b>three small balls</b>. Move the seat until the <b>red ball exactly covers the white one</b> behind it.</p>
<ul><li>White below red: your eyes are <b>too low</b>. White above red: too high.</li><li>Two points in line define a direction. With the balls for both seats, one device serves both pilots.</li><li>Order of adjustment: <b>seat</b> first, then armrest, then <b>rudder pedals</b>. The pedals must allow full rudder with full braking.</li></ul>`,
    acts: [['seat:0', 'Correct'], ['seat:-3', '3 cm low'], ['seat:-8', '8 cm low'], ['seat:4', '4 cm high'], ['view:side', 'From the side']],
    x: 'The eye reference indicator (often three balls) shows whether the seat is set correctly. Setting the seat is part of the cockpit preparation of every flight, not a matter of comfort.',
    q: { q: 'You see the white ball below the red one. What do you do?', a: ['Raise the seat until red covers white', 'Lower the seat further', 'Move the pedals forward', 'Nothing, one ball is always visible'], c: 0, why: 'All balls are at the same height. From too low, you look up at them, and the one farther away seems to be lower.' } },
  { t: 'A few centimetres too low', s: 'What the window gives away', labels: ['Hidden by the nose', 'What you see', 'Needed: 3 seconds'],
    set: { mode: 'eye', view: 'appr', seat: -8 },
    b: `<p>100 ft above the runway in fog. The <b>red strip</b> is hidden by the nose, the <b>green strip</b> is what this pilot still sees. The <b>white line</b> beside it is what is needed.</p>
<ul><li>In the correct position, about 115 m of ground are hidden. With the eyes 8 cm too low, about 170 m.</li><li>Lost ground does not come back at the far end: there the fog ends the view.</li><li>In good weather nobody notices the wrong seat. In fog it can decide between "continue" and "go-around".</li></ul>`,
    acts: [['seat:0', 'Correct seat'], ['seat:-3', '3 cm low'], ['seat:-8', '8 cm low'], ['view:pilot', 'Through the window'], ['view:appr', 'From outside']],
    x: 'A seat that is too low shortens the visual segment, because more ground disappears behind the nose. It also makes the pilot tend to fly lower or to duck under the glide path in order to see more.',
    q: { q: 'A pilot sits too low on approach in fog. What follows?', a: ['A shorter visual segment', 'A longer visual segment', 'A better view of the instruments and the runway', 'No change, because fog limits the view'], c: 0, why: 'The cockpit cut-off angle gets smaller, so the hidden area ahead grows.' } },
  { t: 'What the window must show', s: 'Three seconds of ground', labels: ['Hidden by the nose', 'What you see', 'Needed: 3 seconds'],
    set: { mode: 'eye', view: 'appr', rvr: 366 },
    b: `<p>Certification sets the target: 100 ft up, on a 2½° glide path, with a visibility of <b>1,200 ft (366 m)</b>, the pilot must see as much ground as the aircraft flies over in <b>3 seconds</b>.</p>
<ul><li>At 140 kt, three seconds are about <b>216 m</b>, the white line. Correct seat: about 250 m, enough.</li><li>Change the visibility. The hidden part stays the same, only the far end moves.</li><li>The visible part runs from the nose cut-off to where the fog swallows the ground. This is the <b>visual segment</b>.</li></ul>`,
    acts: [['rvr:366', '366 m'], ['rvr:300', '300 m'], ['rvr:550', '550 m'], ['view:pilot', 'Through the window'], ['view:appr', 'From outside']],
    x: 'Visual segment = slant visibility on the ground minus the area hidden by the nose. It depends on height, pitch, cut-off angle, seat position and RVR.',
    q: { q: 'What limits the visual segment at the near end?', a: ['The nose and the glareshield', 'The runway lights', 'The RVR', 'The angle of the wipers'], c: 0, why: 'The near end is set by the cockpit cut-off angle, the far end by the visibility.' } },
  { g: 'The body' },
  { t: 'Small and tall pilots', s: 'Designing for a range', labels: ['Seat', 'Target of the hand'],
    set: { mode: 'reach', view: 'side', stat: 158, fit: true, to: 'thr' },
    b: `<p>A cockpit has to fit pilots from about <b>1.58 m to 1.90 m</b>. The tall one sits lower, the small one higher, until the <b>eyes</b> are at the same point.</p>
<ul><li>The seat moves about 16 cm between the two. Arms and legs do not get longer with it: that is why the pedals move too.</li><li>Turn the seat adjustment off and see where the eyes end up.</li><li><b>Anthropometry</b> is the measuring of the human body. Designs take a range from small to large people, not the average. Hardly anyone is average in everything.</li></ul>`,
    acts: [['stat:158', '1.58 m'], ['stat:178', '1.78 m'], ['stat:190', '1.90 m'], ['fit:0', 'Same seat for all'], ['fit:1', 'Seat adjusted']],
    x: 'Anthropometry: human body dimensions. Large transport aircraft: controls must be reachable for pilots from 5 ft 2 in to 6 ft 3 in (1.58 to 1.90 m), seated and with the belts fastened. A common range in ergonomics is the 5th to the 95th percentile.',
    q: { q: 'Why is a cockpit not simply designed for the average pilot?', a: ['It would fit very few people well', 'The average is not known', 'Pilots are always above average', 'The seats could not be built'], c: 0, why: 'Reach must suit the smallest, clearance the largest. Adjustment covers the range between them.' } },
  { t: 'Within reach', s: 'Often used, close by', labels: ['Target of the hand'],
    set: { mode: 'reach', view: 'side', stat: 158, fit: true, to: 'flap' },
    b: `<p>Pick a target and watch how far the captain has to <b>lean</b>. Then change the body height.</p>
<ul><li>Sidestick and thrust levers: without leaving the backrest, or almost.</li><li>The gear lever is far for the captain. It is moved once per flight phase, by the pilot who is <b>not</b> flying.</li><li>A reach that needs leaning pulls the eyes off the design position and can turn the aircraft with the other hand.</li></ul>`,
    acts: [['to:stick', 'Sidestick'], ['to:thr', 'Thrust levers'], ['to:flap', 'Flap lever'], ['to:alt', 'Autopilot panel'], ['to:gear', 'Gear lever'], ['stat:190', '1.90 m tall'], ['stat:158', '1.58 m tall']],
    x: 'Primary and frequently used controls belong in the area that can be reached with the shoulders on the backrest. Less important ones may need a movement of the upper body.',
    q: { q: 'Which control may best be placed at the edge of the reach?', a: ['One that is seldom used and never urgent', 'The sidestick', 'The thrust levers', 'The autopilot disconnect button'], c: 0, why: 'Frequency and urgency decide who gets the best places.' } },
  { g: 'Controls' },
  { t: 'Twins in the dark', s: 'Two identical levers side by side',
    set: { mode: 'sw', shaped: false },
    b: `<p>You have landed and want to raise the <b>flaps</b>. Next to that lever is an identical one for the <b>landing gear</b>. Press <b>Start</b>.</p>
<ul><li class="lr" data-r="twin"></li><li>In the Second World War, pilots of the B-17 and other types retracted the gear after landing, again and again. It was put down to pilot error.</li><li>In 1943 the psychologist <b>Alphonse Chapanis</b> looked at the cockpit instead: two identical switches, side by side, both used after landing. The next lesson shows his cure.</li></ul>`,
    acts: [['shaped:0', 'Identical levers'], ['shaped:1', 'Different shapes']],
    x: 'Many "pilot errors" are design errors: the design invites the mistake. Fitts and Jones (1947) collected 460 errors in the use of controls. The largest group was the confusion of two controls.',
    q: { q: 'Pilots of one type keep selecting gear up instead of flaps up after landing. What is the best remedy?', a: ['Make the two controls feel and look different', 'Remind the pilots to be careful', 'Punish the error', 'Print a longer checklist'], c: 0, why: 'If different, well-trained people make the same slip, the design is the cause.' } },
  { t: 'A wheel and a wing', s: 'Shape coding', labels: ['Landing gear', 'Flaps', 'Throttle', 'Propeller', 'Mixture'],
    set: { mode: 'knobs', view: 'front', knob: 'all' },
    b: `<p>Look at the five knobs. Then switch the <b>light off</b>: which ones can you still tell apart?</p>
<ul><li>The gear lever ends in a small <b>wheel</b>, the flap lever in a small <b>wing</b>. The hand knows what it holds, even without looking. Chapanis attached exactly these two, and the mix-ups almost disappeared.</li><li>In piston aircraft: throttle black and smooth, <b>propeller blue</b> with broad waves, <b>mixture red</b> with teeth.</li><li>The certification rules prescribe these shapes to this day.</li></ul>`,
    acts: [['night:1', 'Light off'], ['night:0', 'Light on'], ['knob:gear', 'Gear'], ['knob:flap', 'Flaps'], ['knob:prop', 'Propeller'], ['knob:mix', 'Mixture'], ['mode:sw', 'Try it in the experiment']],
    x: 'Coding of controls: by shape, size, colour, position, label and force. Shape coding also works in the dark and by touch. Gear = wheel, flaps = aerofoil.',
    q: { q: 'What is the big advantage of shape over colour in coding a lever?', a: ['It also works by touch and in the dark', 'It is cheaper', 'It looks better', 'It needs no space'], c: 0, why: 'Colour needs light and a look. The hand recognises a shape by itself.' } },
  { t: 'Which way?', s: 'Movement and effect',
    set: { mode: 'way' },
    b: `<p>Six controls, six decisions. Press <b>Start</b> and trust your first impulse.</p>
<ul><li class="lr" data-r="way"></li><li>A control should move the way its <b>effect</b> goes: wheels down, lever down. More thrust, levers forward.</li><li>People share firm expectations, called <b>population stereotypes</b>: clockwise is more, forward is faster.</li><li>Under stress you fall back on them. A lever that works against the expectation will be moved the wrong way one day.</li></ul>`,
    acts: [],
    x: 'Motion and effect must agree (control–display compatibility). Large aeroplanes: gear lever down = extend, flap lever rearward = extend, thrust levers forward = more forward thrust, stick or column rearward = nose up.',
    q: { q: 'In which direction does the flap lever move to extend the flaps?', a: ['Rearward', 'Forward', 'Sideways', 'It depends on the manufacturer'], c: 0, why: 'Flaps move aft and down. The direction is prescribed for all large aeroplanes.' } },
  { t: 'Which lever?', s: 'Same order, fewer errors',
    set: { mode: 'lev', map: 'match' },
    b: `<p>Four gauges, four levers. When a needle turns red, tap the matching lever. First in the same order, then <b>mixed</b>.</p>
<ul><li class="lr" data-r="lev"></li><li>With matching order you simply reach. In mixed order you must read and search: you get slower, and mistakes creep in.</li><li>The classic test from 1959 used a kitchen stove: when the knobs lay just like the burners, nobody made a mistake.</li><li>Labels alone do not cure a bad arrangement.</li></ul>`,
    acts: [['map:match', 'Same order'], ['map:cross', 'Mixed order']],
    x: 'Spatial compatibility: controls and their displays should lie in the same arrangement, the left engine\'s lever and gauge on the left. It cuts reaction time and errors, without any training.',
    q: { q: 'The gauge for engine 1 is on the left. Where does its lever belong?', a: ['On the left as well', 'On the right, for symmetry', 'Anywhere, if it is labelled', 'Overhead'], c: 0, why: 'The same order needs no translation in the head.' } },
  { t: 'Guards and gates', s: 'Hard to do by accident', labels: ['Engine masters', 'Flap lever', 'Gear lever', 'Thrust levers', 'Red guards'],
    set: { mode: 'look', look: 'eng' },
    b: `<p>Some switches must <b>never</b> move by accident. Go through them and look for what holds each one back.</p>
<ul><li><b>Engine masters</b>: pull out before moving, with a guard on both sides.</li><li><b>Flap lever</b>: catches in every position, extra gates at 1 and 3 stop you from going too far in one pull.</li><li><b>Gear lever</b>: cannot be moved up while the wheels carry the weight.</li><li><b>Thrust levers</b>: detents you can feel, so the hand knows the setting.</li><li><b>Red guards</b>: lift the cover first. You have to want it.</li></ul>`,
    acts: [['look:eng', 'Engine masters'], ['look:flap', 'Flap lever'], ['look:gear', 'Gear lever'], ['look:thr', 'Thrust levers'], ['look:guard', 'Red guards'], ['mv:1', 'Move it'], ['mv:0', 'Move it back']],
    x: 'Protection against inadvertent operation: guards, gates, detents, pull-to-move, interlocks, two actions instead of one, and enough space between controls.',
    q: { q: 'What is the purpose of a gate on the flap lever?', a: ['To prevent an unintended step past a position', 'To save weight', 'To show the speed', 'To lock the lever in flight'], c: 0, why: 'You have to lift the lever over the gate on purpose.' } },
  { t: 'Another type', s: 'When habit works against you',
    set: { mode: 'lev', map: 'type' },
    b: `<p>Six rounds on one aircraft, then you change to another one with the levers in the <b>opposite order</b>. Press <b>Start</b>.</p>
<ul><li class="lr" data-r="type"></li><li>The hand still knows the old place. An old habit that disturbs a new task is called <b>negative transfer</b>.</li><li>Under stress it comes back even after months.</li><li>So manufacturers keep cockpits alike: an A320, A321 and A330 look nearly the same. It shortens the training and prevents slips.</li></ul>`,
    acts: [['map:type', 'Change of type'], ['map:match', 'Without a change']],
    x: 'Standardisation helps because learned habits stay valid (positive transfer). Differences between types used by the same pilot cause negative transfer, especially under stress. Differences training is needed.',
    q: { q: 'A pilot returns to an old reflex on a new type and grabs the wrong lever. What is this?', a: ['Negative transfer', 'Positive transfer', 'Complacency', 'Loss of licence currency'], c: 0, why: 'A skill from the old type interferes with the new one.' } },
  { g: 'Displays' },
  { t: 'Read the altitude', s: 'Three hands, one trap',
    set: { mode: 'alt', alt: '3p' },
    b: `<p>This altimeter has <b>three hands</b>: long for hundreds, short for thousands, thin with a triangle for ten thousands. Six readings against the clock.</p>
<ul><li class="lr" data-r="alt3"></li><li>The hard ones lie just below a full thousand: the short hand almost points to the next number.</li><li>Errors here are not small. They are <b>1,000 or 10,000 ft</b>.</li><li>Studies and accidents led to a ban: this type is no longer accepted for instrument flight in commercial air transport.</li></ul>`,
    acts: [['alt:3p', 'Three hands'], ['alt:drum', 'Drum and pointer'], ['alt:tape', 'Tape on the PFD']],
    x: 'The three-pointer altimeter is easily misread, typically by 1,000 or 10,000 ft. Better: a drum for the thousands plus one pointer, or a tape with digits.',
    q: { q: 'What is the typical error when reading a three-pointer altimeter?', a: ['A whole 1,000 or 10,000 ft', 'About 20 ft', 'Reading metres instead of feet', 'Reading the speed instead'], c: 0, why: 'The hands are confused with each other or the short hand is rounded to the wrong side.' } },
  { t: 'Pointer or number', s: 'Which one tells you what?',
    set: { mode: 'alt', alt: 'drum' },
    b: `<p>Now read the same altitudes on a <b>drum with one pointer</b>, then on the <b>tape</b>. Compare your times and errors.</p>
<ul><li class="lr" data-r="alt"></li><li><b>Digits</b> are best for the exact value.</li><li>A <b>pointer</b> shows at a glance the direction, the rate and how far there is to go.</li><li>So good displays combine both: digits for the value, a pointer or a moving scale for the trend.</li></ul>`,
    acts: [['alt:3p', 'Three hands'], ['alt:drum', 'Drum and pointer'], ['alt:tape', 'Tape on the PFD']],
    x: 'Digital display: best for exact quantitative values. Analogue display: best for qualitative reading, rate and direction of change, and for comparing.',
    q: { q: 'What does a pointer show better than a number?', a: ['Trend and rate of change', 'The exact value', 'The unit', 'The history of the last hour'], c: 0, why: 'You see movement and distance to a limit without calculating.' } },
  { t: 'Small marks', s: 'Which engine is it?',
    set: { mode: 'chk', chk: 'small' },
    b: `<p>You get less than a second. Which engine has a problem? Start with <b>small marks</b>, then only numbers, then long needles.</p>
<ul><li class="lr" data-r="chk"></li><li>With long needles, a wrong <b>angle</b> jumps out. Numbers have to be read one by one.</li><li><b>Kegworth, 1989</b>: a Boeing 737-400 crew shut down the wrong engine. The new displays had small LED marks outside the scale. The investigation found that they drew less attention to the vibration than the old long pointers.</li></ul>`,
    acts: [['chk:small', 'Small marks'], ['chk:num', 'Numbers only'], ['chk:big', 'Long needles']],
    x: 'For check reading (is everything normal?), long pointers with the same normal direction are best. Exact digits do not help if nobody has the time to read them.',
    q: { q: 'Which display is best for a quick check whether all values are normal?', a: ['Pointers that all point the same way', 'Rows of digits', 'A text message for each value', 'Small dots around the scale'], c: 0, why: 'One needle out of line breaks the pattern and is seen at once.' } },
  { g: 'Layout' },
  { t: 'The basic T', s: 'Same place in every aircraft', labels: ['Attitude', 'Airspeed', 'Altitude', 'Heading', 'Turn', 'Vertical speed'],
    set: { mode: 'tee', view: 'front', tee: 'mix' },
    b: `<p>Once, every manufacturer put the instruments where there was space. Now arrange them and look for the <b>T</b>.</p>
<ul><li>Attitude in the <b>centre at the top</b>, airspeed to its left, altitude to its right, heading below.</li><li>The eyes return to the attitude again and again. The paths are short and the same on every type.</li><li>Look at the modern PFD: the glass is new, but the <b>T is still there</b>.</li></ul>`,
    acts: [['tee:mix', 'Before'], ['tee:six', 'The basic T'], ['tee:pfd', 'On the PFD']],
    x: 'Basic T: attitude top centre, airspeed left, altitude right, heading or direction directly below. Required by the certification rules for the primary flight instruments.',
    q: { q: 'Where is the airspeed in the basic T?', a: ['To the left of the attitude', 'To the right of the attitude', 'Below the attitude', 'Above the attitude'], c: 0, why: 'Speed left, altitude right, heading below. It is the same on the PFD.' } },
  { t: 'In view', s: '15 degrees without effort', labels: ['Part you look for', 'Easy: 15°', 'Eyes only: 35°'],
    set: { mode: 'zone', view: 'pilot', spot: 'pfd' },
    b: `<p>Relaxed eyes look about 15° down. The <b>green ring</b> marks 15° around this line: what lies inside is seen almost without moving the eyes. The <b>amber ring</b> marks 35°.</p>
<ul><li>Master warning lights, PFD and ND: close to the line, where you look anyway.</li><li>Engine display and autopilot panel: a short turn of eyes and head.</li><li>Overhead and pedestal: the head has to turn. In a turn or a climb this can also upset the balance organ.</li></ul>`,
    acts: [['spot:mw', 'Master warning'], ['spot:pfd', 'PFD'], ['spot:nd', 'ND'], ['spot:ewd', 'Engine display'], ['spot:gear', 'Gear lever'], ['spot:fuel', 'Fuel pumps'], ['view:side', 'From the side'], ['view:pilot', 'Through his eyes']],
    x: 'Primary instruments and warnings belong in the primary field of view, within about 15° of the normal line of sight. That line runs about 15° below the horizontal.',
    q: { q: 'Where do master warning lights belong?', a: ['In the primary field of view of each pilot', 'On the overhead panel', 'Behind the thrust levers', 'Only at the affected system'], c: 0, why: 'They have to be noticed without looking for them.' } },
  { t: 'Where things belong', s: 'Four reasons for a place', labels: ['Part you look for'],
    set: { mode: 'zone', view: 'pilot', spot: 'alt' },
    b: `<p>Why is each thing where it is? There are four reasons. The small ring marks the part, and <b>Values</b> shows how far it is from your normal line of sight.</p>
<ul><li><b>Importance</b>: what flying depends on goes right in front. The attitude on the PFD.</li><li><b>Frequency</b>: what you use all the time goes nearby, for both pilots. The autopilot panel.</li><li><b>Function</b>: what belongs together sits together. All fuel pumps in one block.</li><li><b>Sequence</b>: what is used one after the other is lined up, so the hand follows one path through the panel, the <b>flow</b>.</li></ul>
<p>Rarely needed parts, such as circuit breakers, may lie behind the pilot.</p>`,
    acts: [['spot:pfd', 'Importance: PFD'], ['spot:alt', 'Frequency: autopilot panel'], ['spot:fuel', 'Function: fuel pumps'], ['spot:cb', 'Seldom: circuit breakers'], ['mode:dark', 'Overhead panel']],
    x: 'Principles of arrangement: importance, frequency of use, function, sequence of use. Emergency controls must be easy to find and reach even when seldom used.',
    q: { q: 'All fuel pump switches sit together in one block. Which principle is this?', a: ['Functional grouping', 'Frequency of use', 'Shape coding', 'Negative transfer'], c: 0, why: 'Things that belong to the same system are placed together.' } },
  { g: 'Colour and light' },
  { t: 'Red, amber, green', s: 'What a colour promises',
    set: { mode: 'col', view: 'ewd', col: 'red' },
    b: `<p>Look at the messages and the lights above the PFD. The colour tells you <b>how fast</b> you have to act.</p>
<ul><li><b>Red</b>, warning: be aware at once and act <b>at once</b>.</li><li><b>Amber</b>, caution: be aware at once, act <b>soon</b>.</li><li><b>Green</b>: normal, in operation. <b>Cyan</b>: actions to do or selected values, on Airbus.</li><li>Red and amber are <b>reserved</b>. Used for other things, they would soon mean nothing.</li></ul>`,
    acts: [['col:red', 'Warning'], ['col:amber', 'Caution'], ['col:green', 'Normal'], ['view:eye', 'From the seat'], ['view:ewd', 'Engine display']],
    x: 'Warning (red): immediate awareness and immediate action. Caution (amber or yellow): immediate awareness, subsequent action. Advisory: awareness, any colour except red, and preferably not green.',
    q: { q: 'An amber message appears. What does it ask of the crew?', a: ['Awareness at once, action later', 'Action at once', 'No attention at all', 'Only an entry in the logbook'], c: 0, why: 'Amber is a caution. Red would demand immediate action.' } },
  { t: 'Dark and quiet', s: 'No light means all is well',
    set: { mode: 'dark', quiet: false },
    b: `<p>This test uses 34 overhead buttons. In the <b>first version</b>, every running system shows a green light and you look for the one that is <b>out</b>. Then try the version that is <b>dark when normal</b>.</p>
<ul><li class="lr" data-r="dark"></li><li>One light in a dark panel jumps out. One missing light has to be searched for.</li><li>Airbus calls it the <b>dark and quiet cockpit</b>: if everything is right, no light and no sound.</li><li>Its price: a broken lamp also looks normal. Therefore there is a lamp test.</li></ul>`,
    acts: [['quiet:0', 'Lights always on'], ['quiet:1', 'Dark when normal']],
    x: 'Dark cockpit philosophy: systems that work normally show no light. A light always means something. It lowers workload and makes failures conspicuous.',
    q: { q: 'What does a dark overhead panel mean in a dark cockpit concept?', a: ['All systems are set and working normally', 'The electrical supply has failed', 'The lamps have to be replaced', 'The panel is not in use at night'], c: 0, why: 'Lights appear only for faults and for unusual settings.' } },
  { t: 'Never by colour alone', s: 'A second sign for everyone',
    set: { mode: 'col', view: 'ewd', col: 'all', cvd: 'deut' },
    b: `<p>This is roughly how a person with <b>red-green deficiency</b> sees the display. Which line is the warning? Then compare with normal colour vision.</p>
<ul><li>About <b>8 % of men</b> and under 1 % of women see red and green differently.</li><li>Colours also fade for everyone: in bright sun, through sunglasses, or on an old screen. Try the picture without colour.</li><li>So a message always carries a <b>second sign</b>: its place, its wording, a symbol, a flash or a sound. Here the most urgent one is on top.</li></ul>`,
    acts: [['cvd:deut', 'Red-green deficiency'], ['cvd:gray', 'No colour'], ['cvd:none', 'Normal vision'], ['view:eye', 'From the seat'], ['view:ewd', 'Engine display']],
    x: 'Redundant coding: never use colour as the only information. Add position, shape, text, flashing or sound. Few colours, always with the same meaning.',
    q: { q: 'Why must a warning not rely on colour alone?', a: ['Colours can be hard to tell apart, for some people or in bad light', 'Colours cost too much', 'Red makes people nervous', 'Screens cannot show red'], c: 0, why: 'With a second sign, such as text, position or sound, the message still gets through.' } },
  { g: 'People err' },
  { t: 'Design for people who err', s: 'Prevent, notice, survive', labels: ['Gear lever', 'Engine masters', 'Red guards'],
    set: { mode: 'look', look: 'gear' },
    b: `<p>Nobody flies without errors. A good cockpit reckons with that in three steps.</p>
<ul><li><b>Prevent</b> (error resistance): the gear lever will not go up on the ground. The engine masters must be pulled first.</li><li><b>Notice</b> (feedback): the lever has a clear position, the display shows what the system really does, and the other pilot sees it too.</li><li><b>Survive</b> (error tolerance): one slip must not be the end. Slats selected in while too slow? An A321 keeps them out.</li><li>The human stays in charge. Technology fits itself to people, not the other way round: <b>human-centred design</b>.</li></ul>`,
    acts: [['look:gear', 'Prevent: gear lever'], ['look:eng', 'Prevent: engine masters'], ['look:flap', 'Tolerate: flap lever'], ['mode:sw', 'Once more: the twins']],
    x: 'Error resistant: makes an error difficult. Error tolerant: an error is noticed, can be corrected and has no serious result. Human-centred design adapts the machine to human strengths and limits.',
    q: { q: 'An aircraft accepts a wrong selection but limits its effect and shows it clearly. What is this?', a: ['Error tolerance', 'Error resistance', 'Negative transfer', 'Shape coding'], c: 0, why: 'The error happens, but it stays harmless and is noticed.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'cockpit-design', open: openLesson, act, isActive, after: () => liveRes() }); }
const DEF = { seat: 0, rvr: 366, stat: 178, fit: true, to: 'thr', spot: 'pfd', look: 'eng', mv: 0, col: 'red', cvd: 'none', quiet: false, knob: 'all', night: false, shaped: false, map: 'match', alt: '3p', chk: 'small', tee: 'six' };
S.mv = 0;
function openLesson(k) { const s = lessonItems[k].set; Object.assign(S, DEF); for (const n in s) if (n in DEF) S[n] = s[n]; setMode(s.mode, s.view); syncUi(); }
// eigene Ergebnisse im Text («Try it»)
function liveRes() {
  const T1 = r => `<b>${r.rt === null ? 'no hit' : sec(r.rt)}</b>, ${r.err} error${r.err === 1 ? '' : 's'}`, all = (k, L) => L.filter(v => RES[k][v]).map(v => `${VAR[k].n[v]}: ${T1(RES[k][v])}`).join('. ');
  $$('#lessons .lr').forEach(e => {
    const k = e.dataset.r; let h = ''; if (k === 'twin') h = all('sw', ['twin', 'shape']); if (k === 'way' && RES.way.std) h = `You had <b>${RES.way.std.n - RES.way.std.err} of ${RES.way.std.n}</b> right.`; if (k === 'lev') h = all('lev', ['match', 'cross']); if (k === 'type' && RES.lev.type) h = `First type: ${T1(RES.lev.type.a)}. After the change: ${T1(RES.lev.type.b)}`; if (k === 'alt3') h = all('alt', ['3p']); if (k === 'alt') h = all('alt', ['3p', 'drum', 'tape']); if (k === 'chk') h = all('chk', ['small', 'num', 'big']); if (k === 'dark') h = all('dark', ['bright', 'quiet']);
    h = h ? h.replace(/([^.])$/, '$1.') : 'Your result appears here.'; if (e._h !== h) { e._h = h; e.innerHTML = h; }
  });
}
// Knöpfe in den Lektionen und im Menü
const MODEOF = { seat: 'eye', rvr: 'eye', stat: 'reach', fit: 'reach', to: 'reach', spot: 'zone', look: 'look', mv: 'look', col: 'col', cvd: 'col', quiet: 'dark', knob: 'knobs', night: 'knobs', shaped: 'sw', map: 'lev', alt: 'alt', chk: 'chk', tee: 'tee' };
function isActive(c) { const [k, v] = c.split(':'); if (k === 'mode') return S.mode === v; if (k === 'view') return S.view === v; if (MODEOF[k] && MODEOF[k] !== S.mode) return false; if (typeof S[k] === 'boolean') return S[k] === (v === '1'); return String(S[k]) === v; }
function act(c) {
  const [k, v] = c.split(':');
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'mode') { setMode(v); syncUi(); return; }
  const m = MODEOF[k]; if (k === 'knob' && S.knob === v) S.knob = 'all'; else S[k] = typeof S[k] === 'boolean' ? v === '1' : k !== 'alt' && /^-?[\d.]+$/.test(v) ? +v : v;
  if (k === 'look') S.mv = 0;
  if (m && S.mode !== m) setMode(m); else if (hasExp()) xReset(); else if (k === 'look') go('spot');
  if ((k === 'seat' || k === 'rvr') && S.view !== 'side' || k === 'spot' && S.view === 'pilot') go(S.view, true);
  place(); changed(); syncUi();
}
