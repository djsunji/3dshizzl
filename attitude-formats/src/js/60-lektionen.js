// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Bild, Flug und Ansicht ein (Befehle siehe 55-ablauf.js).
// Quellen: Müller, Sadovitch und Manzey 2018; Müller, Roche und Manzey 2019; Müller, Korff und Manzey 2020 (TU Berlin); Landman u. a. 2019 (TU Delft);
// Schlussbericht Crossair 498 (BFU); Schlussbericht VP-BKO, Perm (MAK); SKYbrary «Flight Instrument Presentation of Aircraft Attitude».
const LESSONS = [
  { g: 'Two pictures of one bank' },
  { t: 'One aircraft, two cameras', s: 'What moves, and what stays', set: 'mode:fly|scn:weave|view:split', labels: [],
    b: `<p>Both halves show the <b>same DA42 at the same moment</b>. Only the camera differs.</p>
<ul><li><b>Left:</b> the camera is bolted to the aircraft. The aircraft stays still and the <b>horizon tilts</b>.</li><li><b>Right:</b> the camera stays level with the Earth. The horizon stays still and the <b>aircraft tilts</b>.</li><li>The two instruments below do exactly the same. Neither is wrong.</li></ul>`,
    acts: [['scn:weave', 'Gentle turns'], ['hold:30,0', 'Hold 30° right'], ['hold:-30,0', 'Hold 30° left'], ['hold:0,0', 'Wings level']],
    x: 'Moving horizon = inside-out = western type. Moving aircraft = outside-in = Russian type. Both show the angle between aircraft and horizon.',
    q: { q: 'What is the same on both types of attitude indicator?', a: ['The angle between aircraft symbol and horizon line', 'The part that moves in a turn', 'The direction in which the horizon line tilts', 'The position of the bank scale'], c: 0, why: 'The angle is always the bank angle. The difference is only which of the two parts moves.' } },
  { t: 'The moving horizon', s: 'A window in the panel', set: 'mode:fly|hold:30,0|dials:W|view:inside', labels: [],
    b: `<p>You sit in the DA42, banked <b>30° to the right</b>. Look outside: the panel is straight for you, and the world is tilted. The display is a <b>small window</b> that shows the same picture.</p>
<ul><li>The aircraft symbol is fixed to the glass.</li><li>In a right bank the horizon line drops on the <b>left</b> and rises on the <b>right</b>.</li><li>The low wing is on the side where the line is <b>high</b>.</li></ul>`,
    acts: [['hold:30,0', '30° right'], ['hold:-30,0', '30° left'], ['scn:weave', 'Gentle turns'], ['view:ship', 'Seen from behind']],
    x: 'Western attitude indicators are aircraft-referenced: the symbol is fixed, the horizon moves as it does in the windscreen. This type is used in nearly all airliners today.',
    q: { q: 'On a moving-horizon display the line is higher on the right side. The aircraft is', a: ['banked to the right', 'banked to the left', 'in a climb', 'in a descent'], c: 0, why: 'The horizon seems to turn against the aircraft. Right wing down means the line is high on the right.' } },
  { t: 'The moving aircraft', s: 'Someone watching from behind', set: 'mode:fly|hold:30,0|dials:R|view:earth', labels: [],
    b: `<p>Now you fly behind the DA42 and keep your own wings level. The horizon is flat and the <b>aircraft banks</b>. The Russian type draws exactly this view.</p>
<ul><li>The horizon line stays level on the glass.</li><li>The aircraft symbol rolls <b>in the same direction</b> as the real aircraft.</li><li>The low wing of the symbol is the low wing of the aircraft.</li></ul>`,
    acts: [['hold:30,0', '30° right'], ['hold:-30,0', '30° left'], ['scn:weave', 'Gentle turns'], ['view:inside|dials:R', 'This display in the cockpit']],
    x: 'Russian attitude indicators are Earth-referenced in bank: the horizon stays level, the aircraft symbol rolls. Found for example in the An-2 and the Tu-134.',
    q: { q: 'On a moving-aircraft display the left wing of the symbol points down. The aircraft is', a: ['banked to the left', 'banked to the right', 'level, but the horizon is wrong', 'in a slip to the right'], c: 0, why: 'The symbol moves like the real aircraft seen from behind.' } },
  { t: 'Nose up, nose down', s: 'Here both agree', set: 'mode:fly|scn:nod|view:split', labels: [],
    b: `<p>Only the pitch changes now. Watch the two instruments: they move <b>alike</b>. In the Russian type shown here the background with the pitch scale also slides behind the symbol.</p>
<ul><li>Nose up: more <b>blue</b> behind the symbol.</li><li>Nose down: more <b>brown</b>.</li><li>So the Russian type is mixed: the background moves in pitch, the aircraft moves in bank.</li></ul>`,
    acts: [['scn:nod', 'Only pitch'], ['scn:weave', 'Only bank'], ['scn:both', 'Both together'], ['hold:30,8', 'Right bank, nose up']],
    x: 'The confusion between the two types is a confusion in roll. In pitch, symbol against blue or brown reads the same.',
    q: { q: 'In which axis do the two types differ in what moves?', a: ['In bank', 'In pitch', 'In heading', 'In all three'], c: 0, why: 'On the type shown here the pitch scale moves on both. Only in bank does one move the horizon and the other the aircraft.' } },
  { t: 'The sky pointer', s: 'The arrow that points up', set: 'mode:fly|hold:40,0|dials:W|view:ship', labels: [],
    b: `<p>The yellow triangle on the western display is the <b>sky pointer</b>. It always points to the real sky, away from the Earth. The scale is fixed to the glass.</p>
<ul><li>Right bank: the pointer stands <b>left</b> of the centre.</li><li>To level the wings, roll <b>towards the pointer</b>.</li><li>It still works when the display is almost only blue or only brown.</li></ul>`,
    acts: [['hold:40,0', '40° right'], ['hold:-40,0', '40° left'], ['hold:70,-25', 'Steep dive, right bank'], ['hold:-100,-20', 'Past vertical, left bank']],
    x: 'Sky pointer left of centre: roll left. Sky pointer right of centre: roll right. Always take the shortest way to the pointer.',
    q: { q: 'The sky pointer stands to the right of the centre mark. How do you level the wings?', a: ['Roll right', 'Roll left', 'Pull the nose up', 'Push the nose down'], c: 0, why: 'Roll towards the sky pointer. It stands right when the aircraft is banked left.' } },
  { g: 'Inside the instrument' },
  { t: 'The gyro stays level', s: 'Everything else turns round it', set: 'mode:bench|scn:weave|view:room', labels: ['Gyro', 'True horizon'],
    b: `<p>Both instruments are taken out of the panel. The cases <b>roll with the aircraft</b>. The brass <b>gyro</b> spins about a vertical axis and stays level, like the dashed <b>true horizon</b>.</p>
<ul><li>On the left, look at the ball: it does not turn at all. The <b>case</b> turns round it.</li><li>On the right the ball rolls with the case, so its line stays level for the pilot.</li><li>Look at the yellow symbol on the right: from the room it tilts by <b>twice</b> the bank.</li></ul>`,
    acts: [['view:room', 'From the room'], ['view:front', 'As the pilot sees it'], ['hold:30,0', 'Hold 30° right'], ['scn:weave', 'Gentle turns']],
    x: 'In both types the vertical gyro is the reference. On a moving-horizon display the horizon is level in space, although the pilot sees it move.',
    q: { q: 'A mechanical moving-horizon indicator is in a 30° bank. What really turned in space?', a: ['The case, together with the aircraft', 'The horizon bar', 'The gyro rotor axis', 'Nothing, it only looks so'], c: 0, why: 'The gyro holds the horizon bar level. Aircraft, case and pilot roll round it.' } },
  { t: 'One gear makes the difference', s: 'How the symbol learns to roll', set: 'mode:bench|scn:weave|view:open', labels: ['Gyro', 'Gear on the gyro', 'Ring with symbol', 'Ball on the gyro frame'],
    b: `<p>Look inside from the side. On the left the <b>blue frame</b> of the gyro carries the ball: the simplest way. On the right a <b>gear on the gyro</b> drives a shaft at the top, and the shaft drives the orange <b>ring with the symbol</b>.</p>
<ul><li>The gears <b>reverse</b> the direction.</li><li>The gyro turns left against the case, so the symbol turns right by the same angle.</li><li>Many real instruments do this with electric motors instead of a shaft.</li></ul>`,
    acts: [['view:open', 'Look inside'], ['view:front', 'From the front'], ['one:R|view:open', 'Only the right one'], ['one:|view:open', 'Both'], ['slow:0.5', 'Slow motion']],
    x: 'The moving-horizon type needs no reversing drive: the gyro holds the horizon directly. The moving-aircraft type must reverse the roll signal.',
    q: { q: 'What must a mechanical moving-aircraft indicator do with the roll signal of the gyro?', a: ['Reverse its direction', 'Double it', 'Delay it', 'Correct it for latitude'], c: 0, why: 'The gyro turns against the case. The symbol has to turn with the bank, so the direction is reversed.' } },
  { t: 'On a screen both are easy', s: 'It is a choice, not technology', set: 'mode:fly|scn:weave|dials:R|view:inside', labels: [],
    b: `<p>On a glass cockpit the picture is only drawn. The computer could show either type with one line of program. The DA42 has a western display. Here it also shows the other one.</p>
<ul><li>So the question today is: which one do pilots <b>read best</b>?</li><li>Switch between the two and feel which one tells you the bank faster.</li></ul>`,
    acts: [['dials:R', 'Moving aircraft'], ['dials:W', 'Moving horizon'], ['scn:weave', 'Gentle turns'], ['hold:45,0', 'Hold 45° right']],
    x: 'Electronic displays (EFIS) in western aircraft kept the moving horizon, because it matches the outside view and all pilots are trained on it.',
    q: { q: 'Why do modern western PFDs still use a moving horizon?', a: ['Because of standard and training, and it matches the view outside', 'Because a screen cannot turn a symbol', 'Because gyros need it', 'Because it needs less electric power'], c: 0, why: 'A screen can draw both. The standard is kept, because changing it would confuse trained pilots.' } },
  { g: 'Why pilots mix them up' },
  { t: 'Which part is the aircraft?', s: 'The bar that looks like wings', set: 'mode:fly|hold:35,0|dials:W|mis:1|view:earth', labels: ['As misread'],
    b: `<p>The DA42 is banked <b>35° to the right</b>. A startled pilot sees a tilted white line on the display and takes it for the <b>wings</b>. The pink aircraft shows this belief: <b>35° to the left</b>.</p>
<ul><li>Our eyes take the part that moves for the object, and the still part for the background.</li><li>On the western display the background moves. That has to be <b>learned</b>.</li><li>The error is always the full mirror image.</li></ul>`,
    acts: [['hold:35,0', '35° right'], ['hold:-35,0', '35° left'], ['scn:weave', 'Gentle turns'], ['mis:0', 'Without the error'], ['mis:1', 'Show the error']],
    x: 'Figure-ground reversal: the pilot takes the moving horizon for the aircraft and reads the bank in the opposite direction.',
    q: { q: 'A pilot takes the tilted horizon line for the wings. What bank do they believe in, if the aircraft is banked 40° right?', a: ['40° left', '40° right', '80° right', 'Wings level'], c: 0, why: 'The line tilts against the aircraft, so reading it as the wings gives the mirror image.' } },
  { t: 'The roll reversal error', s: 'First input the wrong way', set: 'mode:fly|scn:rev|dials:W|view:earth', labels: ['Right reaction'],
    b: `<p>A gust banks the aircraft <b>30° right</b>. The pilot reads the display the wrong way round and rolls <b>further right</b>. After three seconds the bank has passed 70° and the nose drops. The green aircraft shows the right reaction.</p>
<ul><li>The wrong input makes the picture worse, and that can make the pilot push harder.</li><li>The sooner you notice it, the smaller the bank.</li><li>Close to the ground there is no time for it.</li></ul>`,
    acts: [['scn:rev', 'Again'], ['slow:0.5', 'Slow motion'], ['slow:1', 'Normal speed'], ['view:split', 'With both displays']],
    x: 'Roll reversal error (RRE): the first control input increases the bank instead of reducing it. It happens with a sudden, unexpected bank.',
    q: { q: 'What is a roll reversal error?', a: ['A first roll input that increases the bank', 'Ailerons that work backwards at high speed', 'A turn in the wrong direction after a clearance', 'A horizon that topples in a roll'], c: 0, why: 'The pilot wants to level the wings but rolls the wrong way first.' } },
  { t: 'Try it yourself', s: 'Ten surprises with each display', set: 'mode:test|one:W|view:front', labels: [],
    b: `<p>The aircraft flies level. Suddenly it banks. <b>Roll it level</b> as fast as you can with the two buttons in the picture or the arrow keys ← and →.</p>
<ul><li>Ten times with the <b>moving horizon</b>, ten times with the <b>moving aircraft</b>.</li><li>Only your <b>first</b> press counts.</li><li>If you fly western displays every day, you may be better with the first one.</li></ul>`,
    acts: [['test:both', 'Start: both displays'], ['test:W', 'Only moving horizon'], ['test:R', 'Only moving aircraft'], ['field:you', 'My result as a picture']],
    x: 'In a surprise the hand reacts before the head has thought. This is why the way a display is drawn matters most in an upset.',
    q: { q: 'When is the type of display most important?', a: ['After a sudden, unexpected bank', 'In a long cruise', 'While taxiing', 'In a planned turn'], c: 0, why: 'With time to think everybody reads both types correctly.' } },
  { t: 'What beginners do', s: 'One hundred recoveries', set: 'field:nov', labels: ['Moving horizon', 'Moving aircraft'],
    b: `<p>Each small aircraft is one recovery in a simulator study in Berlin. All bank suddenly. <b>Green</b> rolls level at once, <b>red</b> first rolls the wrong way.</p>
<ul><li>People without flying experience made <b>13.1 %</b> errors with the moving horizon.</li><li>With the moving aircraft it was <b>4.3 %</b>.</li><li>So without training the Russian type is easier in a sudden bank.</li></ul>`,
    acts: [['field:nov', 'Beginners'], ['field:pil', 'Airline pilots'], ['field:you', 'Your own test']],
    x: 'For untrained people the moving aircraft gives fewer roll reversal errors: the symbol moves in the same direction as the control input and as the aircraft.',
    q: { q: 'Which display gives beginners fewer roll reversal errors?', a: ['The moving aircraft', 'The moving horizon', 'Both the same', 'It depends on the airspeed'], c: 0, why: 'In the Berlin study it was 4.3 % against 13.1 %.' } },
  { t: 'Pilots are not immune', s: 'When the aircraft keeps rolling', set: 'field:pil', labels: ['Moving horizon', 'Moving aircraft'],
    b: `<p>Twelve airline pilots, all trained on the <b>moving horizon</b>, did a similar test. When the aircraft <b>kept rolling</b>, they made <b>20.6 %</b> errors with their own display and <b>6.7 %</b> with the one they did not know.</p>
<ul><li>When the bank jumped and then <b>stood still</b>, the difference went away: 9.0 % and 11.8 %.</li><li>A line that keeps moving catches the eye and looks like the aircraft.</li><li>It is a small group, so do not take the numbers as exact.</li></ul>`,
    acts: [['field:pil', 'Aircraft keeps rolling'], ['field:still', 'Bank stands still'], ['field:nov', 'Beginners']],
    x: 'Training makes the moving horizon safe in normal flight. In a surprise with a continuing roll even trained pilots make reversal errors.',
    q: { q: 'In which situation did trained pilots make most reversal errors with the moving horizon?', a: ['When the aircraft kept rolling', 'When the bank stood still', 'In level flight', 'When tracking a smooth path'], c: 0, why: 'The moving line is easily taken for the aircraft while it is still in motion.' } },
  { t: 'When the body lies', s: 'The leans and the display', set: 'mode:fly|scn:lean|dials:W|view:earth', labels: ['What you feel'],
    b: `<p>The aircraft rolls very slowly to <b>20° left</b>. The inner ear feels nothing. Then it rolls <b>quickly back to 10° left</b>. Only this roll is felt, so the pilot feels a <b>right</b> bank: the pink aircraft.</p>
<ul><li>Now the display appears. It shows left, the body says right.</li><li>In real flights in Delft, <b>58 %</b> of the first inputs were then wrong, against <b>23 %</b> without the false feeling.</li><li>The expectation is stronger than the picture.</li></ul>`,
    acts: [['scn:lean', 'Again'], ['slow:4', 'Four times faster'], ['slow:1', 'Normal speed'], ['field:lean', 'The result as a picture']],
    x: 'Slow rolls stay below the threshold of the semicircular canals. After a false feeling of bank, roll reversal errors become much more frequent.',
    q: { q: 'Why are roll reversal errors more frequent with the leans?', a: ['The pilot expects a bank in the other direction', 'The attitude indicator becomes slower', 'The ailerons work less', 'The horizon line disappears'], c: 0, why: 'You see what you expect. With a false feeling the wrong reading fits better.' } },
  { g: 'Changing the type' },
  { t: 'From Russian to western', s: 'Old habits come back', set: 'field:swap', labels: ['Russian to western', 'Western to Russian'],
    b: `<p>People trained several sessions on one type until both groups made only 5 to 6 % errors. Then they <b>changed over</b>.</p>
<ul><li><b>Russian to western:</b> errors jumped to <b>28.4 %</b>.</li><li><b>Western to Russian:</b> only <b>7.3 %</b>, hardly any change.</li><li>So the difficult direction is from the moving aircraft to the moving horizon.</li></ul>`,
    acts: [['field:swap', 'Changing over'], ['test:W', 'Test yourself: moving horizon'], ['test:R', 'Test yourself: moving aircraft']],
    x: 'Negative transfer: a skill that was right on the old aircraft is wrong on the new one. The old reaction returns under stress. Differences training and upset training on the new display are needed.',
    q: { q: 'A pilot changes from the Tu-134 to a Boeing 737. Which risk needs special training?', a: ['Reading the bank in the opposite direction under stress', 'Reading the airspeed in the wrong unit', 'A horizon that shows pitch in reverse', 'A slower gyro'], c: 0, why: 'This is negative transfer. In normal flight all is well, but in an upset the old habit returns.' } },
  { t: 'Crossair 498', s: 'Zurich, 10 January 2000', set: 'mode:fly|scn:x498|dials:WR|view:earth', labels: [],
    b: `<p>A <b>Saab 340</b> leaves Zurich at night and in cloud. All 10 people on board died. You see the last 40 seconds from the flight data recorder, with both displays. The aircraft had the <b>western</b> one.</p>
<ul><li>The clearance is a <b>left</b> turn. The aircraft rolls slowly to the <b>right</b>.</li><li>The commander had learned to fly on Russian instruments. The autopilot was off.</li><li>The copilot says that they should go left. The ailerons move left and right, and the bank grows to 137°.</li></ul>`,
    acts: [['scn:x498', 'From the start'], ['seek:14', 'From 31° of bank'], ['mis:1', 'If misread'], ['mis:0', 'Without it'], ['view:split', 'Both views']],
    x: 'The report says the commander held on to the idea of a left turn, and under stress went back to an earlier learned way of reading the attitude. It names no single cause. Missing autopilot use, crew cooperation and missing differences training also count.',
    q: { q: 'What did the Crossair 498 report say about reading the instruments?', a: ['Under stress the commander used a pattern learned earlier', 'Both attitude indicators had failed', 'The horizon was mounted the wrong way round', 'The recorder showed no bank'], c: 0, why: 'The instruments worked. The old pattern of reading them was a contributing factor.' } },
  { t: 'Perm 2008', s: 'It happened again', set: 'mode:fly|hold:-30,20|dials:WR|view:split', labels: [],
    b: `<p>A Boeing 737-500 on approach to Perm in Russia, at night and in cloud. Autopilot and autothrottle were off. This picture shows the attitude at the moment when the copilot handed over: <b>30° left</b>, nose <b>20° up</b>.</p>
<ul><li>The captain rolled further <b>left</b>, to 76°, and then over. All 88 people on board died.</li><li>Both pilots had flown the Tu-134 and the An-2, with the moving aircraft.</li><li>Fatigue, alcohol, uneven thrust and poor teamwork also contributed.</li></ul>`,
    acts: [['hold:-30,20', 'At the handover'], ['hold:-76,5', '76° left'], ['mis:1|view:earth', 'If misread'], ['mis:0|view:split', 'Both views']],
    x: 'Perm 2008: spatial disorientation of the crew. The report lists missing skills in recovering with the western type of display among the contributing factors.',
    q: { q: 'What do Crossair 498 and Perm 2008 have in common?', a: ['Loss of control in cloud by pilots trained on the other display', 'A broken attitude indicator', 'Icing of the wings', 'A collision with a mountain in cruise'], c: 0, why: 'Both crews were at night in cloud, flew by hand and had pilots who had learned on Russian displays.' } },
  { g: 'What helps' },
  { t: 'Look, name, then roll', s: 'Half a second against the reflex', set: 'mode:fly|hold:60,-15|dials:W|view:ship', labels: [],
    b: `<p>You look up and see this. Do not let the hand go first. <b>Look</b> at the sky pointer, <b>name</b> it, <b>then roll</b> towards it.</p>
<ul><li>Pointer left: say “right bank, roll left”.</li><li>If the picture gets worse after your input, <b>stop</b> and roll the other way.</li><li>Then fly it yourself: hold a button until the wings are level.</li></ul>`,
    acts: [['hold:60,-15', '60° right, nose down'], ['hold:-60,-15', '60° left, nose down'], ['scn:hand', 'Now you roll'], ['view:split', 'Both displays']],
    x: 'Upset, nose low: autopilot and autothrust off, push if stalled, roll the shortest way to wings level, then pull. Compare with the standby horizon and let the other pilot call out the bank.',
    q: { q: 'You roll and the bank gets larger. What is your first thought?', a: ['Wrong direction: roll the other way', 'Roll harder in the same direction', 'The display has failed', 'Wait until the horizon is level'], c: 0, why: 'A growing bank after your own input is the sign of a roll reversal error.' } },
  { t: 'A display between the two', s: 'Fast part and slow part', set: 'mode:fly|scn:weave|dials:WM|view:earth', labels: [],
    b: `<p>Researchers have tried a <b>mixed</b> display. It splits the movement by its speed. When you roll, the <b>symbol</b> moves at once, like the Russian type. When the bank stays, the <b>horizon</b> slowly takes over, like the western type.</p>
<ul><li>The angle between the two is right at every moment.</li><li>Your hand sees the symbol follow, and your eyes later see the outside view.</li><li>So far it has stayed in research.</li></ul>`,
    acts: [['hold:40,0', 'Roll to 40° right'], ['hold:-40,0', 'Roll to 40° left'], ['scn:hand', 'Roll it yourself'], ['scn:weave', 'Gentle turns']],
    x: 'Frequency-separated display: fast changes by the aircraft symbol, slow changes by the horizon. Studied for decades, but not the standard anywhere.',
    q: { q: 'On a frequency-separated display you hold a 30° bank for a minute. What do you see?', a: ['The same as on a moving-horizon display', 'The same as on a moving-aircraft display', 'A level symbol and a level horizon', 'A flashing horizon'], c: 0, why: 'A steady bank is slow, so the horizon shows it. Only quick changes appear in the symbol.' } },
  { t: 'Which one is better?', s: 'The honest answer', set: 'mode:fly|scn:both|view:split', labels: [],
    b: `<p>Look at both once more. In a sudden bank the <b>moving aircraft</b> is easier to read. The <b>moving horizon</b> matches the view outside, and western pilots have trained on it for their whole career.</p>
<ul><li>For smooth flying, pilots did as well or a little better with the moving horizon they knew.</li><li>The world has one standard now, and changing it would cost more errors than it saves.</li><li>What matters: <b>know which one is in front of you</b>.</li></ul>`,
    acts: [['scn:both', 'Climbing and descending turns'], ['scn:rev', 'The error'], ['tab:practice', 'Practise reading']],
    x: 'Neither type is clearly better for trained pilots. The danger lies in changing from one to the other and in the surprise.',
    q: { q: 'Which statement is right?', a: ['The change between the types is the main risk', 'The moving horizon is wrong in a left turn', 'The moving aircraft needs no gyro', 'Trained pilots cannot make reversal errors'], c: 0, why: 'Both are correct instruments. Habit and surprise make the error.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS.map(l => l.g ? l : Object.assign({}, l, { set: {} })), key: 'attitude-formats', open: setupLesson, act, isActive: lesActive }); }
function setupLesson(k) { Object.assign(S, DEFS()); S.slow = 1; stopTest(); act(lessonItems[k].set); }
