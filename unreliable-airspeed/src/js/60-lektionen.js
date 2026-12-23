// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» ist ein Knopf-Code (siehe act), dazu die Ansicht.
// Inhalt nach EASA-Lernzielen 022 (Luftdaten) und 070 (Notverfahren); Erste Werte wie bei der A320-Familie; Unfälle nach den Berichten von BEA, DGAC und ATSB.
const LESSONS = [
  { g: 'Where the speed comes from' },
  { t: 'Three speeds, three sources', s: 'Captain, first officer, standby',
    set: 'scn:cruise0', view: 'nose', labels: ['Captain', 'First officer', 'Standby'],
    b: `<p>The A321neo measures its speed <b>three times</b>. Each system has its own pitot probe, its own static ports and its own computer. The lines show the way from the probe to the display.</p>
<ul><li><b>Orange</b>: captain's side, ADR 1 (air data reference).</li><li><b>Blue</b>: first officer, ADR 2.</li><li><b>Violet</b>: standby, ADR 3.</li></ul>
<p>Three sources allow a comparison. With two you would see a difference, but not who is wrong.</p>`,
    acts: [['view:nose', 'Probes and lines'], ['view:seat', "Captain's seat"], ['view:behind', 'From behind']],
    x: 'Unreliable airspeed: the indicated speed is wrong or the sources disagree. Independent systems for captain, first officer and standby make it possible to find the wrong one.',
    q: { q: 'Why does an airliner have three independent air data systems?', a: ['With three, the wrong one can be found by comparison', 'To measure three different kinds of speed', 'One is for the climb, one for cruise, one for descent', 'To keep the probes warm'], c: 0, why: 'Two sources only show that something is wrong. The third one shows which.' } },
  { t: 'Inside a pitot probe', s: 'Total minus static pressure',
    set: 'bench:ok,ok', view: 'probe', labels: ['Drain hole', 'Heater', 'Static port'],
    b: `<p>The big probe beside the nose is cut open. Air stops in the tube and gives the <b>total pressure</b> (red). The static ports in the skin feel only the <b>static pressure</b> (blue).</p>
<ul><li>Speed is worked out from the <b>difference</b>: total minus static, the dynamic pressure.</li><li>The <b>drain hole</b> lets water out.</li><li>The <b>heater</b> keeps ice away.</li></ul>
<p>Fly faster and watch the yellow bar grow.</p>`,
    acts: [['acc:1', 'Faster'], ['acc:-1', 'Slower'], ['vv:1500', 'Climb'], ['vv:0', 'Level']],
    x: 'Indicated airspeed needs both pressures. Altimeter and vertical speed need static pressure only. So a blocked pitot probe disturbs only the speed, a blocked static port disturbs all three.',
    q: { q: 'Which indications are wrong when only the pitot probe is blocked?', a: ['Only the airspeed (and Mach)', 'Airspeed and altitude', 'Altitude and vertical speed', 'All three'], c: 0, why: 'Altitude and vertical speed use static pressure alone.' } },
  { g: 'What goes wrong' },
  { t: 'Ice on the opening', s: 'Drain open: speed runs to zero',
    set: 'bench:drain,ok', view: 'probe', labels: ['Drain hole'],
    b: `<p>Ice closes the front. The air in the tube leaks out through the <b>drain hole</b>, until only static pressure is left.</p>
<ul><li>No difference, no speed: the display falls <b>towards zero</b>.</li><li>The real speed has not changed.</li><li>Below 30 kt the computer shows no number, only a red <b>SPD</b> flag.</li></ul>`,
    acts: [['bench:ok,ok', 'Clear'], ['bench:drain,ok', 'Ice, drain open'], ['view:seat', "Captain's seat"], ['scn:drain', 'In flight']],
    x: 'Pitot blocked, drain open: indicated airspeed drops to zero. Altimeter and VSI stay correct.',
    q: { q: 'The pitot opening ices over, the drain hole stays open. What does the airspeed show?', a: ['It falls towards zero', 'It stays at the last value', 'It rises in a climb', 'It is still correct'], c: 0, why: 'The trapped pressure escapes through the drain hole. Only static pressure is left.' } },
  { t: 'Probe and drain blocked', s: 'The speed acts like an altimeter',
    set: 'bench:all,ok', vv: 2000, view: 'probe', labels: ['Drain hole'],
    b: `<p>Now the total pressure is <b>locked in</b>. The aircraft climbs, the static pressure falls, and the difference grows. The display shows <b>more and more speed</b>, although the real speed is constant.</p>
<ul><li>Climb: it <b>over-reads</b>, here by 20 to 30 kt every 1,000 ft.</li><li>Descent: it <b>under-reads</b>.</li><li>Level flight: it is <b>frozen</b>. Go faster or slower, nothing happens.</li></ul>`,
    acts: [['vv:2000', 'Climb'], ['vv:-2000', 'Descend'], ['vv:0', 'Level'], ['acc:1', 'Faster'], ['acc:-1', 'Slower'], ['bench:ok,ok', 'Clear'], ['bench:all,ok', 'Both blocked']],
    x: 'Pitot and drain blocked: over-reads in a climb, under-reads in a descent, constant in level flight. This is the most dangerous case, because the reading looks alive.',
    q: { q: 'Pitot opening and drain hole are blocked at 5,000 ft. The aircraft climbs at constant real speed. The airspeed indication …', a: ['increases', 'decreases', 'stays the same', 'drops to zero'], c: 0, why: 'Trapped total pressure minus falling static pressure gives a growing difference.' } },
  { t: 'Static ports blocked', s: 'Three instruments wrong',
    set: 'bench:ok,taped', vv: 1500, view: 'probe', labels: ['Static port'],
    b: `<p>Tape covers the static ports. The static pressure in the line is <b>frozen</b>.</p>
<ul><li><b>Altimeter</b> stands still.</li><li><b>Vertical speed</b> shows zero.</li><li><b>Airspeed</b> is wrong the other way round: it <b>under-reads in a climb</b> and <b>over-reads in a descent</b>.</li></ul>
<p>Climb and descend, and compare “Shown” with “Real”.</p>`,
    acts: [['vv:1500', 'Climb'], ['vv:-1500', 'Descend'], ['vv:0', 'Level'], ['view:seat', "Captain's seat"], ['scn:static', 'In flight']],
    x: 'Static blocked: altimeter frozen, VSI zero, ASI under-reads above and over-reads below the height of the blockage. Memory aid: pitot blocked = like an altimeter, static blocked = the opposite.',
    q: { q: 'The static ports are blocked. The aircraft descends at constant real speed. The airspeed indicator …', a: ['over-reads', 'under-reads', 'reads zero', 'reads correctly'], c: 0, why: 'The trapped static pressure is lower than the real one, so the difference is too large.' } },
  { t: 'Ice crystals at high altitude', s: 'Jumping, then normal again',
    set: 'bench:ice,ok', view: 'probe', labels: ['Heater'],
    b: `<p>Near big thunderstorms, high clouds hold many tiny <b>ice crystals</b>. So many can enter the probe that the heater cannot melt them fast enough.</p>
<ul><li>The speed <b>drops and jumps</b>.</li><li>All three probes can be affected at the same time, because they fly through the same cloud.</li><li>It is mostly <b>short</b>: often less than a minute or two. Then the speeds return.</li><li>The weather radar hardly shows crystals. Keep away from the storm cells.</li></ul>`,
    acts: [['bench:ice,ok', 'Crystals'], ['bench:ok,ok', 'Clear'], ['view:seat', "Captain's seat"], ['scn:cruise', 'In flight']],
    x: 'Ice crystal icing: high altitude, near convective cloud, weak radar echoes, usually temporary. Common cause for all probes: three independent systems do not help then.',
    q: { q: 'Why can all three airspeeds fail together in ice crystals?', a: ['All probes fly through the same cloud', 'They share one probe', 'The heater is off in cruise', 'Crystals disturb the display'], c: 0, why: 'A common cause defeats redundancy. The systems are independent, the environment is not.' } },
  { t: 'Forgotten on the ground', s: 'Covers, tape, insects',
    set: 'scn:covers,go', view: 'nose', labels: ['Captain', 'First officer', 'Standby'],
    b: `<p>Red covers on all three probes, and the aircraft is taking off. It has happened, in <b>Brisbane 2018</b>, with an Airbus A330.</p>
<ul><li><b>Covers</b> protect parked aircraft from dust and insects.</li><li><b>Tape</b> over the static ports protects them during cleaning.</li><li><b>Wasps</b> can close a probe with mud in a very short time.</li><li>Also: water in the lines, damaged probes, a dented radome.</li></ul>
<p>The <b>walk-around</b> is the last chance to see it.</p>`,
    acts: [['scn:covers,go', 'Covers on'], ['view:nose', 'At the probes'], ['view:seat', "Captain's seat"], ['slow:0.5', 'Slow motion']],
    x: 'Walk-around: all probes and static ports free, covers and tape removed and counted, no damage around them. Streamers “Remove before flight” must be visible.',
    q: { q: 'What is the last barrier against forgotten pitot covers before engine start?', a: ['The walk-around inspection', 'The probe heater', 'The stall warning', 'The weather radar'], c: 0, why: 'Later only the speed check on the runway can still catch it.' } },
  { g: 'Recognise it' },
  { t: 'Pitch, thrust and speed belong together', s: 'The most important check',
    set: 'pp:3.7,0.23,10000', view: 'side', labels: [],
    b: `<p>The speed is hidden. At 10,000 ft with <b>about 4° nose up</b> and <b>50 % N1</b> this A321neo flies level at about <b>250 kt</b>. At this weight and altitude nothing else is possible.</p>
<ul><li>More thrust at the same pitch: faster, and it climbs.</li><li>If the display says 330 kt at this pitch and thrust, the <b>display</b> is wrong.</li></ul>
<p>Press “Show real speed” and try other settings. The time runs three times faster here, because the speed needs a minute or two to settle.</p>`,
    acts: [['truth:1', 'Show real speed'], ['pp:3.7,0.23,10000', 'Level, 250 kt'], ['pp:10,0.8,8000', '10° and climb thrust'], ['pp:5,0.8,20000', '5° and climb thrust']],
    x: 'For a given mass, altitude and configuration, pitch and thrust fix the speed. A speed that does not fit pitch and thrust is the first sign of unreliable airspeed.',
    q: { q: 'Level flight, normal cruise pitch and thrust, but the speed on your display rises steadily. What is most likely?', a: ['The airspeed indication is wrong', 'A strong tailwind', 'The aircraft is stalling', 'The engines are failing'], c: 0, why: 'Same pitch and thrust in level flight means same airspeed. A steady wind changes the ground speed, not the airspeed.' } },
  { t: 'Warnings that contradict each other', s: 'Overspeed and stall together',
    set: 'scn:climb,chase', view: 'seat', labels: [],
    b: `<p>The captain's probe and drain are blocked. His display climbs with the altitude and nears the <b>overspeed</b> strip. Soon the <b>stall warning</b> sounds as well. Which one is true?</p>
<ul><li>The overspeed warning uses the <b>air data</b>. It can be false.</li><li>The stall warning uses the <b>angle of attack</b> vanes. Take it <b>seriously</b>.</li><li>Other signs: speed trend against pitch, buffet, sudden disconnection of the autopilot.</li></ul>`,
    acts: [['scn:climb,chase', 'Again'], ['view:side', 'From the side'], ['view:seat', "Captain's seat"], ['cmp:climb', 'Compare']],
    x: 'With unreliable speed: overspeed warnings may be false, stall warnings are based on angle of attack and must be respected. Buffet is real as well.',
    q: { q: 'Overspeed and stall warning sound at the same time after a pitot blockage. Which one do you respect first?', a: ['The stall warning: it comes from angle of attack', 'The overspeed warning: it is louder', 'Neither of them', 'Both cancel each other'], c: 0, why: 'Angle of attack does not need pitot pressure. The overspeed warning is calculated from the wrong speed.' } },
  { t: 'Who is wrong?', s: 'Compare three speeds with the table',
    set: 'scn:climb', view: 'behind', labels: [],
    b: `<p>Below the display you see all three speeds. The captain shows more and more, the first officer and standby <b>agree</b>, and their speed fits <b>pitch and thrust</b>.</p>
<ul><li>Say what you see: “I have 290, you have 265, standby 265.”</li><li>Check with the <b>pitch and thrust table</b>.</li><li>Then switch the captain to <b>ADR 3</b>. His display is good again.</li></ul>`,
    acts: [['scn:climb', 'Again'], ['view:seat', "Captain's seat"], ['q:kt', 'Speed chart'], ['tab:practice', 'Practise it']],
    x: 'Find the wrong source: compare all three, then confirm with pitch and thrust. Only after that switch off or change the source.',
    q: { q: 'Captain 310 kt, first officer 262 kt, standby 261 kt. The table says 260 kt. What now?', a: ["Use the first officer's or standby data", 'Use the average of the three', "Follow the captain, he is in command", 'Reduce thrust to idle'], c: 0, why: 'Two agree and the table confirms them. An average would mix in the error.' } },
  { t: 'When the majority is wrong', s: 'The computers vote',
    set: 'scn:two,auto', view: 'side', labels: ['Angle of attack'],
    b: `<p>The computers compare the three speeds and <b>reject the one that differs</b>. Here captain and standby are blocked in the <b>same way</b>. So the good one is thrown out.</p>
<ul><li>The autopilot believes 300 kt and pulls the <b>nose up to slow down</b>. The real speed falls.</li><li>In normal law the angle of attack protection stops it at last. In alternate law nothing would.</li><li>So even two equal speeds need the check against pitch and thrust.</li></ul>`,
    acts: [['scn:two,auto', 'Autopilot stays on'], ['scn:two', 'By the book'], ['cmp:two', 'Compare'], ['view:seat', "Captain's seat"]],
    x: 'Voting finds one wrong source. Two sources with the same error reject the correct one. Never trust agreement alone, confirm with pitch and thrust.',
    q: { q: 'Two of three ADRs give the same wrong speed. What does the voting logic do?', a: ['It rejects the correct one', 'It rejects the two wrong ones', 'It always finds the truth', 'It switches to GPS speed'], c: 0, why: 'The logic only knows which value stands alone, not which one is true.' } },
  { g: 'React' },
  { t: 'On the runway: stop or go', s: 'The speed check catches it',
    set: 'scn:covers', view: 'behind', labels: [],
    b: `<p>Covers on, the speed stays blank. At the first cross-check the pilot monitoring calls it, and the captain <b>stops</b>. More than half the runway is left.</p>
<ul><li>The usual check is at <b>80 or 100 kt</b>. Look earlier: is the speed <b>alive</b>?</li><li>Below 100 kt stopping is easy. Near V1 it becomes risky.</li><li>Above V1 you <b>fly</b>: rotate to the usual pitch, thrust TOGA. Without a speed you judge it by the ground speed on the ND.</li></ul>`,
    acts: [['scn:covers', 'Stop'], ['scn:covers,go', 'Noticed too late'], ['hand:covers', 'You decide'], ['view:seat', "Captain's seat"]],
    x: 'Speed cross-check at 80 or 100 kt (operator): compare both displays and standby. A missing or different speed there is a reason to reject the take-off.',
    q: { q: 'At the 80 kt call the captain’s airspeed still shows nothing. What is correct?', a: ['Reject the take-off', 'Continue and look at it in the air', 'Tap the display', 'Reduce to idle and keep rolling'], c: 0, why: 'At low speed stopping is safe. In the air the problem becomes much bigger.' } },
  { t: 'First actions from memory', s: '15° TOGA · 10° CLB · 5° CLB',
    set: 'scn:covers,go', view: 'side', labels: [],
    b: `<p>If the flight path is not safe, act at once and <b>without looking at the speed</b>:</p>
<ul><li>“Unreliable speed!” <b>Autopilot, flight directors and autothrust off</b>.</li><li>Below thrust reduction altitude: <b>15°</b> and <b>TOGA</b>.</li><li>Above it, below FL100: <b>10°</b> and <b>climb thrust</b>.</li><li>Above FL100: <b>5°</b> and <b>climb thrust</b>.</li><li>Keep the <b>flaps</b> as they are, speed brakes in, gear up.</li></ul>
<p>Climb to a safe altitude, then level off and sort it out.</p>`,
    acts: [['scn:covers,go', 'After take-off'], ['scn:climb', 'In the climb'], ['truth:1', 'Show real speed'], ['slow:3', 'Fast forward'], ['view:path', 'Whole path']],
    x: 'These values belong to the A320 family. Other types have their own, for example the Boeing 737: flaps up 4° and 75 % N1, flaps extended 10° and 80 % N1. The principle is the same: known pitch, known thrust.',
    q: { q: 'Unreliable speed at 6,000 ft in the climb, flaps up. Which first setting fits the A320 family?', a: ['10° nose up, climb thrust', '15° nose up, TOGA', '5° nose down, idle', '20° nose up, climb thrust'], c: 0, why: 'Above thrust reduction altitude and below FL100: 10° and CLB.' } },
  { t: 'If the path is safe, change nothing', s: 'Level cruise',
    set: 'scn:cruise', view: 'side', labels: [],
    b: `<p>FL350, ice crystals, all three speeds jump. The autopilot drops out. The aircraft itself is <b>fine</b>: attitude, thrust and altitude have not changed.</p>
<ul><li>Hold about <b>3°</b> and the <b>cruise thrust</b>. The altimeter is still good.</li><li>Small inputs. In alternate law at high altitude the aircraft reacts quickly.</li><li>Take pitch and thrust from the <b>QRH table</b>, leave the cloud.</li><li>After the crystals the speeds agree again. Watch them for a while before you trust them.</li></ul>`,
    acts: [['scn:cruise', 'Hold it'], ['scn:drain', 'At FL200'], ['view:seat', "Captain's seat"], ['q:kt', 'Speed chart'], ['q:h', 'Height chart']],
    x: 'The memory values are only for an unsafe flight path. In stable cruise: keep pitch and thrust, use the QRH table, no large corrections.',
    q: { q: 'Stable cruise at FL350, all speeds suddenly drop to 80 kt. What is the best first reaction?', a: ['Keep pitch and thrust', 'Nose down at once', 'Full back stick', 'Extend the slats'], c: 0, why: 'A real aircraft cannot lose 180 kt in seconds. The indication has failed, not the flight.' } },
  { t: 'Help from outside the tubes', s: 'GPS, radio altimeter, angle of attack',
    set: 'scn:static', view: 'path', labels: ['Shown by the altimeter'],
    b: `<p>Static ports taped. The dashed line is what the altimeter believes, the solid line is the real flight. The pilot climbs away and uses other sources:</p>
<ul><li><b>GPS altitude</b> and <b>ground speed</b>. Add or subtract the wind, and remember that the true airspeed is higher than the indicated one.</li><li><b>Radio altimeter</b> below 2,500 ft.</li><li><b>Attitude</b> and <b>angle of attack</b>.</li></ul>
<p>Careful with <b>ATC</b>: the controller sees the altitude your transponder sends. It comes from the same blocked ports.</p>`,
    acts: [['scn:static', 'Again'], ['view:seat', "Captain's seat"], ['q:h', 'Height chart'], ['view:side', 'From the side']],
    x: 'Independent of pitot and static: attitude (inertial), N1, GPS ground speed and altitude, radio altimeter, angle of attack. Not independent: transponder altitude (Mode C/S) and the ground speed is not an airspeed.',
    q: { q: 'Static ports are blocked. You ask ATC for your altitude. Why is the answer no help?', a: ['The radar shows the altitude sent by your own transponder', 'ATC cannot see altitude at all', 'Radar altitude is always 1,000 ft wrong', 'Controllers may not say it'], c: 0, why: 'Secondary radar repeats your own wrong pressure altitude. It looks like a confirmation, but is none.' } },
  { t: 'Backup speed', s: 'From angle of attack',
    set: 'scn:drain', view: 'seat', labels: [],
    b: `<p>All three speeds are gone and stay gone. Newer systems help:</p>
<ul><li><b>BUSS</b> (backup speed scale, Airbus): all three ADRs are switched <b>off</b>, and the speed tape turns into a coloured scale from angle of attack. Fly in the <b>green</b>. For use below FL250.</li><li><b>Digital backup speed</b> on newer aircraft: a calculated speed, good to about ±15 kt.</li><li>Without either: pitch and thrust from the table, down to the landing. A long, stable approach and a long runway.</li></ul>`,
    acts: [['scn:drain', 'All speeds gone'], ['view:nose', 'Angle of attack vanes'], ['pp:3.7,0.23,10000', 'Fly by the table']],
    x: 'BUSS: angle of attack gives a safe range instead of a number. It needs all ADRs off, which also removes automation and normal law. Do not use it above FL250.',
    q: { q: 'What does the Airbus backup speed scale (BUSS) use to show a safe range?', a: ['Angle of attack', 'Pitot pressure of ADR 3', 'Weather radar', 'Cabin pressure'], c: 0, why: 'Angle of attack tells directly how far the wing is from the stall, without pitot pressure.' } },
  { g: 'Traps from real accidents' },
  { t: 'Chasing a false speed', s: 'Birgenair 301, 1996',
    set: 'cmp:climb', view: 'path', labels: [],
    b: `<p>Green holds pitch and thrust. Orange believes a speed that grows in the climb. He reduces thrust, pulls the nose up, and <b>stalls while reading 330 kt</b>.</p>
<ul><li>In 1996 a <b>Boeing 757</b> left Puerto Plata with a blocked pitot tube on the captain's side, probably from insects. The captain saw at 80 kt that his speed did not work, and continued.</li><li>The autopilot used his wrong speed and raised the nose. The stall warning was right.</li><li>189 people died.</li></ul>
<p>This is the principle, flown with an A321neo in alternate law, not a reconstruction.</p>`,
    acts: [['cmp:climb', 'Compare again'], ['scn:climb,chase', 'Only the chase'], ['view:side', 'From the side'], ['q:kt', 'Speed chart']],
    x: 'Blocked pitot in the climb: indicated speed rises, the wrong reaction is thrust off and nose up. The end is a stall with an overspeed indication.',
    q: { q: 'Which reaction turns an over-reading airspeed in the climb into a stall?', a: ['Thrust back and nose up', 'Holding 10° and climb thrust', 'Levelling the wings', 'Switching the source'], c: 0, why: 'The real speed was never too high. Less thrust and more pitch take the real speed away.' } },
  { t: 'Pulling at high altitude', s: 'Air France 447, 2009',
    set: 'scn:cruise,pull', view: 'path', labels: [],
    b: `<p>FL350, crystals, speeds gone, autopilot off. This pilot <b>pulls</b>. The aircraft climbs several thousand feet, loses its speed and stalls.</p>
<ul><li>On <b>AF447</b>, an A330, the speeds were wrong for <b>less than a minute</b>. The aircraft climbed to about 38,000 ft and stalled. It fell for about three and a half minutes. 228 people died.</li><li>The stall warning stopped when the measured speed was too low to be accepted, and came back when the nose went down. That was confusing.</li><li>Holding pitch and thrust would have been enough.</li></ul>`,
    acts: [['scn:cruise,pull', 'Stick back'], ['cmp:cruise', 'Compare'], ['view:side', 'From the side'], ['q:a', 'Angle of attack']],
    x: 'The BEA report: the crew did not connect the loss of speed with the procedure, and did not recognise the stall. Remedy: train manual flying at high altitude and unreliable speed.',
    q: { q: 'What made the situation of AF447 dangerous?', a: ['The nose-up inputs after the speeds failed', 'The missing speed alone', 'Too much fuel', 'An engine failure'], c: 0, why: 'The speeds came back after less than a minute. The climb and the stall came from the inputs.' } },
  { t: 'The altimeter that stood still', s: 'Aeroperú 603, 1996',
    set: 'scn:static,believe', view: 'path', labels: ['Shown by the altimeter'],
    b: `<p>Taped static ports. The aircraft descends, the altimeter does not move, the speed even <b>rises</b>. This pilot believes the altimeter.</p>
<ul><li>In 1996 a <b>Boeing 757</b> took off from Lima at night with tape over its static ports. The altimeter showed about 9,700 ft when the aircraft was close to the water. ATC “confirmed” it from the transponder.</li><li>The <b>radio altimeter</b> and the ground proximity warning were right. 70 people died.</li></ul>
<p>A “Terrain” warning is <b>never</b> argued with: pull up.</p>`,
    acts: [['scn:static,believe', 'Trusting it'], ['scn:static', 'By the book'], ['cmp:static', 'Compare'], ['q:h', 'Height chart']],
    x: 'GPWS uses the radio altimeter, which is independent of the static ports. Always react to it, also when the altimeter shows a safe height.',
    q: { q: 'Altimeter 9,000 ft and steady, GPWS calls “Terrain, terrain”. What do you do?', a: ['Pull up at once', 'Ignore it, the altimeter shows 9,000 ft', 'Ask ATC first', 'Reset the altimeter to QNH'], c: 0, why: 'The radio altimeter measures the real distance to the ground. A frozen altimeter is itself a warning sign.' } },
  { t: 'Your turn', s: 'Find it, fly it, sort it out',
    set: 'hand:climb', view: 'behind', labels: [],
    b: `<p>You fly. Real speed is hidden, as in the aircraft.</p>
<ul><li>Watch the three speeds. When they no longer fit, switch <b>AP and A/THR off</b> if they are still on.</li><li>Set <b>pitch</b> with the stick and <b>N1</b> with the lever. Arrow keys work too: down pulls, up pushes.</li><li>After half a minute the picture stops: which source do you trust?</li></ul>
<p>At the end you see your real speed.</p>`,
    acts: [['hand:climb', "Captain's probe"], ['hand:cruise', 'FL350'], ['hand:static', 'Static ports'], ['tab:fly', 'All situations']],
    x: 'In short: recognise, automation off, pitch and thrust, safe altitude, compare, table, land. Aviate first, analyse later.',
    q: { q: 'What is the right order?', a: ['Pitch and thrust, level off, then find the wrong source', 'Find the wrong source, then fly', 'Checklist, then autopilot off', 'Call ATC, then set thrust'], c: 0, why: 'First a safe flight path. The analysis needs time, and pitch and thrust give you that time.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'unreliable-airspeed', open: setupLesson, act, isActive: lesActive }); }
function setupLesson(k) { const l = lessonItems[k]; S.slow = 1; ppWas = false; S.mode = 'x'; PR.on = false; S.q = 'kt'; run(l.set); if (S.mode === 'bench') { S.bench.vv = l.vv || 0; S.bench.acc = 0; syncUi(); } viewsFor(l.view); }
// Codes: «scn:lage,technik», «cmp:lage», «hand:lage», «bench:pitot,static», «vv:ft/min», «acc:kt/s», «pp:pitch,hebel,ft», «view:…», «slow:…», «q:…», «truth:…», «tab:…»
function run(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), [a, b, d] = v.split(',');
  if (k === 'scn') { if (a === 'cruise0') { demo('cruise', 'ok'); S.calm = true; SCNQ(); } else demo(a, b); } else if (k === 'cmp') compare(a); else if (k === 'hand') hand(a); else if (k === 'bench') bench(a, b); else if (k === 'pp') pp(+a, +b, +d);
}
// Ruhiger Reiseflug ohne Störung (erste Lektion)
function SCNQ() { const s = cur(); s.scn = 'free'; s.ap = s.athr = true; PIL[0] = newPilot('auto'); S.calm = true; syncUi(); }
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); return; } if (k === 'slow') { S.slow = S.slow === +v ? 1 : +v; syncUi(); return; } if (k === 'q') { S.q = v; Rahmen.show('fly', true); lastPanel = 0; syncUi(); return; }
  if (k === 'truth') { S.truth = !S.truth; syncUi(); return; } if (k === 'vv' || k === 'acc') { if (S.mode !== 'bench') bench('ok', 'ok'); S.bench[k] = +v; if (!S.play) S.play = true; syncUi(); return; }
  const was = S.mode; run(c); viewsFor(k === 'hand' && (S.view === 'path' || S.view === 'nose') ? 'behind' : was === 'bench' && k !== 'bench' ? 'side' : k === 'cmp' ? 'path' : k === 'pp' && S.view !== 'seat' ? 'side' : '');
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), [a, b, d] = v.split(',');
  if (k === 'view') return S.view === v; if (k === 'slow') return S.slow === +v; if (k === 'truth') return S.truth; if (k === 'q') return false; if (k === 'vv' || k === 'acc') return S.mode === 'bench' && S.bench[k] === +v && (+v !== 0 || k === 'vv');
  if (k === 'bench') return S.mode === 'bench' && S.bench.pit === a && S.bench.st === b; if (k === 'pp') return S.who === 'pp' && Math.abs(S.pp.th - a) < 0.05 && Math.abs(S.pp.n - b) < 0.006 && S.pp.ft === +d; if (k === 'cmp') return S.mode === 'cmp' && S.scn === a;
  if (k === 'hand') return S.mode === 'fly' && S.who === 'user' && S.scn === a; if (k === 'scn') return S.mode === 'fly' && S.who === 'demo' && !S.calm && S.scn === a && S.tech === (b || okOf(a)); return false;
}
