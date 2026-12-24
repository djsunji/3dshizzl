// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug oder Ort, Antenne, Felder und Ansicht ein. Inhalt nach
// 062 Radio Navigation (Ground DF). Zahlen aus dem Modell stehen als <span data-v="…"> im Text.
const W30 = { wd: 0, wk: 30 };
const LESSONS = [
  { g: 'Your voice is the beacon' },
  { t: 'Press and talk', s: 'The ground finds you',
    set: { scn: 'probe', pbrg: 87, pnm: 6, view: 'over' }, labels: ['Waldau VDF', 'Cessna 172'],
    b: `<p>The pilot of the Cessna 172 presses the transmit button and speaks. The <b>blue</b> radio wave spreads out. A special antenna on the ground feels where it comes from. That is <b>VDF</b>, VHF direction finding.</p>
<ul><li>The tower reads: QDM <b><span data-v="qdm"></span></b>. That is the magnetic direction <b>to</b> the station.</li><li>Release the button and the wave stops. No transmission, no bearing.</li><li>The aircraft needs nothing but its normal <b>VHF radio</b>, 118 to 137 MHz.</li></ul>`,
    acts: [['tx:0', 'Release the button'], ['tx:1', 'Transmit'], ['view:over', 'Overview'], ['view:top', 'Map'], ['view:chase', 'Behind'], ['view:stn', 'Antenna']],
    x: 'VOR and ADF: measured in the aircraft. VDF: measured on the ground.',
    q: { q: 'Which equipment must the aircraft carry to use VDF?', a: ['A VHF communication radio', 'An ADF', 'A transponder', 'A VOR receiver'], c: 0, why: 'Your own transmission is the signal that is measured.' } },
  { t: 'One line, four names', s: 'QDM, QDR, QTE, QUJ',
    set: { scn: 'probe', pbrg: 57, pnm: 6, arc: true, waves: false, q: 'qdm', view: 'top' }, labels: ['Waldau VDF', 'Cessna 172', 'Magnetic north', 'True north', 'Angle'],
    b: `<p>The line between station and aircraft is always the same. The four codes only differ in where you stand and which north you use. The <b>yellow</b> arc shows the angle for <b><span data-v="qn"></span></b>: <b><span data-v="qv"></span></b>.</p>
<table class="res"><tr><td></td><td>To the station</td><td>From the station</td></tr><tr><td>Magnetic</td><td><b>QDM</b></td><td><b>QDR</b></td></tr><tr><td>True</td><td><b>QUJ</b></td><td><b>QTE</b></td></tr></table>
<ul><li><b>QDM</b> is what you steer, with no wind. <b>QTE</b> is what you draw on the chart.</li><li>QDR is the same as a VOR radial.</li><li>Variation at Waldau is 3° east, so magnetic is 3° less than true.</li></ul>`,
    acts: [['q:qdm', 'QDM'], ['q:qdr', 'QDR'], ['q:qte', 'QTE'], ['q:quj', 'QUJ'], ['pbrg:57', 'North-east'], ['pbrg:147', 'South-east'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'Remember QDM = "Direction Magnetic" to the station. QTE = "True Exit" from it.',
    q: { q: 'The tower gives QDM 240. Variation is 5° W at the station. What is the QTE?', a: ['055', '065', '060', '235'], c: 0, why: 'QDR = 240 − 180 = 060. Variation west: true is less. 060 − 5 = 055.' } },
  { t: 'What you say', s: 'Ask, answer, read back',
    set: { scn: 'probe', pbrg: 57, pnm: 6, phdg: 230, view: 'chase' }, labels: [],
    b: `<p>Ask for the bearing you want. The reply holds two things: the <b>bearing</b> and its <b>class</b>. Read both back.</p>
<table class="res"><tr><td>Pilot</td><td>Waldau Tower, G-ABCD, request QDM</td></tr><tr><td>Tower</td><td>G-ABCD, QDM <span data-v="qdm3"></span>, class <span data-v="cw"></span></td></tr><tr><td>Pilot</td><td>QDM <span data-v="qdm3"></span>, class <span data-v="cw"></span>, G-ABCD</td></tr></table>
<ul><li>Long enough matters more than loud: the station needs a moment of steady signal.</li><li>With an old set the tower may ask you to transmit for the bearing.</li></ul>`,
    acts: [['hear:1', 'Hear the call'], ['pbrg:57', 'Position 1'], ['pbrg:27', 'Position 2'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Bearings and position classes belong to the messages you read back.',
    q: { q: 'What does "QDM 180, class B" tell you?', a: ['Steer 180 magnetic in still air, accurate to ±5°', 'You are south of the station, accurate to ±2°', 'Your track is 180 true', 'You are 5 NM away'], c: 0, why: 'QDM leads to the station, class B means ±5°.' } },
  { g: 'Inside the antenna' },
  { t: 'An antenna that seems to run', s: 'The Doppler direction finder',
    set: { scn: 'probe', pbrg: 42, pnm: 6, pft: 8000, ant: 'ring', aux: 'ring', view: 'stn' }, labels: ['Sampled antenna', '16 dipoles', 'Reference antenna'],
    b: `<p>Look closely. On the mast sit 16 small antennas in a circle. The receiver listens to them <b>one after another</b>. It seems as if one antenna ran round the circle.</p>
<ul><li>When it runs <b>towards</b> the wave, the frequency rises (<b>green</b>). When it runs <b>away</b>, it falls (<b>amber</b>).</li><li>Where green turns to amber, the antenna faces the aircraft. That is the pink line: QTE <b><span data-v="qte"></span></b>.</li><li>It is the Doppler VOR turned around: there the station transmits, here it listens.</li></ul>`,
    acts: [['hold:1', 'Stop'], ['hold:0', 'Let it run'], ['pbrg:42', 'From 045 true'], ['pbrg:132', 'From 135'], ['pbrg:267', 'From 270'], ['view:stn', 'Antenna'], ['view:over', 'Overview']],
    x: 'Doppler DF: the bearing comes from the phase of a frequency change, not from signal strength.',
    q: { q: 'Which part of a Doppler direction finder really moves?', a: ['Nothing, the antennas are switched electronically', 'The mast turns', 'One dipole runs on a rail', 'The central antenna spins'], c: 0, why: 'Switching from dipole to dipole simulates the movement.' } },
  { t: 'Two pairs and a helper', s: 'The Adcock antenna',
    set: { scn: 'probe', pbrg: 27, pnm: 6, ant: 'adc', aux: 'adc', sense: false, view: 'stn' }, labels: ['Pair north–south', 'Pair east–west', 'Sense antenna'],
    b: `<p>The older way needs only two <b>pairs</b> of upright antennas. The wave reaches one antenna of a pair a little earlier than the other. The difference shows how much the wave comes from north or south, and from east or west.</p>
<ul><li>Together they draw a line on the screen. But a line has <b>two ends</b>: <b><span data-v="amb"></span></b>.</li><li>Add the antenna in the middle and only one end stays.</li><li>The whole antenna is small, so an echo disturbs it easily. You will see that soon.</li></ul>`,
    acts: [['sense:0', 'Without helper'], ['sense:1', 'With sense antenna'], ['pbrg:27', 'From 030 true'], ['pbrg:87', 'From 090'], ['pbrg:207', 'From 210'], ['view:stn', 'Antenna']],
    x: 'Adcock: vertical dipoles in pairs plus one omnidirectional antenna against the 180° ambiguity.',
    q: { q: 'Why does an Adcock direction finder need a sense antenna?', a: ['The pairs alone cannot tell a bearing from its reciprocal', 'To reply to the pilot', 'To measure range', 'To work at night'], c: 0, why: 'The difference signal has the same size for a wave from the opposite side, only its sign relative to the sense antenna differs.' } },
  { g: 'How good is a bearing?' },
  { t: 'Class A to D', s: 'How far you can trust it',
    set: { scn: 'probe', pbrg: 87, pnm: 9, cls: 'B', waves: false, view: 'top' }, labels: ['Waldau VDF', 'Cessna 172'],
    b: `<p>The pink fan shows where you could be with this class. At <b><span data-v="nm"></span></b> class <b><span data-v="cl"></span></b> means up to <b><span data-v="off"></span></b> to each side.</p>
<table class="res"><tr><td>Class A</td><td>±2°</td></tr><tr><td>Class B</td><td>±5°</td></tr><tr><td>Class C</td><td>±10°</td></tr><tr><td>Class D</td><td>worse than class C</td></tr></table>
<ul><li>For homing you should get class B or better.</li></ul>`,
    acts: [['cls:A', 'Class A'], ['cls:B', 'Class B'], ['cls:C', 'Class C'], ['pnm:4', '4 NM'], ['pnm:9', '9 NM'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'A 2°, B 5°, C 10°. Distance off = degrees × distance / 60.',
    q: { q: 'Bearing of class C, 30 NM from the station. How far off the line can you be?', a: ['5 NM', '2.5 NM', '1 NM', '10 NM'], c: 0, why: '10° × 30 / 60 = 5 NM.' } },
  { t: 'An echo joins in', s: 'Site error',
    set: { scn: 'probe', pbrg: 50, pnm: 4, pft: 9500, phdg: 227, ant: 'adc', obst: 'turbine', aux: 'err', waves: false, view: 'over' }, labels: ['Wind turbine', 'Waldau VDF', 'Cessna 172'],
    b: `<p>A wind turbine throws part of the wave back (<b>red</b>). The antenna now feels two directions at once and mixes them. The pink line is the measured bearing. Error now: <b><span data-v="err"></span></b>. Largest possible here: <b><span data-v="emax"></span></b>.</p>
<ul><li>Switch to the <b>Doppler</b> antenna. Its wide circle feels the wave at many places, and the echo mostly averages out.</li><li>The chart compares both types all round the station.</li><li>Hills, hangars and masts do the same. That is why some sectors are not approved.</li></ul>`,
    acts: [['ant:adc', 'Adcock'], ['ant:ring', 'Doppler'], ['obst:turbine', 'Wind turbine'], ['obst:hangar', 'Hangars'], ['obst:none', 'No obstacle'], ['view:over', 'Overview'], ['view:stn', 'Waves at the antenna']],
    x: 'Reflections (multipath) are the main source of VDF error. A wide antenna suffers less.',
    q: { q: 'What makes a Doppler direction finder less sensitive to echoes?', a: ['Its wide antenna circle', 'Its higher transmitter power', 'Its lower frequency', 'Its height above sea level'], c: 0, why: 'The echo has a different phase at every antenna of the circle and averages out.' } },
  { t: 'Not in a steep turn', s: 'The antenna leans with you',
    set: { scn: 'probe', pbrg: 87, pnm: 5, pbank: 60, ant: 'ring', obst: 'turbine', waves: false, view: 'chase' }, labels: [],
    b: `<p>Your antenna stands upright on the aircraft, and so do the antennas on the ground. In a turn with <b><span data-v="bank"></span></b> of bank yours leans over. The upright part of the wave shrinks to <b><span data-v="sig"></span></b>.</p>
<ul><li>The echo does not shrink with it. So it gains weight, and the bearing gets worse. Class now: <b><span data-v="cl"></span></b>.</li><li>Roll out, hold wings level, then ask.</li></ul>`,
    acts: [['pbank:0', 'Wings level'], ['pbank:30', '30° bank'], ['pbank:60', '60° bank'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'VDF signals are vertically polarised. Avoid asking for bearings in steep turns.',
    q: { q: 'When should you ask for a QDM?', a: ['In straight and level flight', 'In a steep turn to show more antenna', 'Only when climbing', 'Only below 1,000 ft'], c: 0, why: 'Then the antenna is upright and the bearing steady.' } },
  { t: 'Two voices at once', s: 'The antenna hears both',
    set: { scn: 'probe', pbrg: 87, pnm: 6, oth: true, ob: 150, on: 8, oft: 8000, ant: 'ring', view: 'over' }, labels: ['Cessna 172', 'A321neo', 'Waldau VDF'],
    b: `<p>An A321neo (<b>amber</b>) talks on the same frequency at the same moment. The antenna receives the sum of both waves. Shown now: QDM <b><span data-v="qdm"></span></b>. Correct for the Cessna: <b><span data-v="tqdm"></span></b>.</p>
<ul><li>With a clearly stronger signal, the station follows that one, and the weaker one makes the number nervous.</li><li>If both are about equal, the bearing jumps.</li><li>On a busy frequency always listen first, and keep your callsign in the message.</li></ul>`,
    acts: [['oth:1|on:8', 'A321neo at 8 NM'], ['oth:1|on:6.2', 'At 6 NM, equal'], ['oth:1|on:3', 'At 3 NM'], ['oth:0', 'Only the Cessna'], ['ant:ring', 'Doppler'], ['ant:adc', 'Adcock']],
    x: 'Synchronous transmissions: two aircraft on the frequency at once falsify the bearing.',
    q: { q: 'You ask for a QDM and hear a squeal: another aircraft spoke at the same time. What do you do?', a: ['Ask again', 'Use the bearing anyway', 'Halve the bearing', 'Turn to the reciprocal'], c: 0, why: 'The bearing may belong to a mixture of both signals.' } },
  { t: 'Behind the mountain', s: 'Line of sight',
    set: { scn: 'low', fld: 'los', losFt: 5500, waves: false, view: 'over', rate: 6 }, labels: ['Waldau VDF', 'Cessna 172'],
    b: `<p>VHF travels in straight lines. The sheet lies at <b><span data-v="losft"></span></b>. In the <b>green</b> area the station hears you, in the <b>red</b> area a mountain is in the way. Heard now: <b><span data-v="los"></span></b>.</p>
<ul><li>No bearing at low level? <b>Climb</b>, if weather and airspace allow.</li><li>Over flat land the earth's curve sets the limit: <b>1.23 × (√h1 + √h2)</b>, heights in feet, result in NM.</li><li>At 2,000 ft that is only <b>55 NM</b>, at 10,000 ft <b>123 NM</b>, with the antenna at sea level.</li></ul>`,
    acts: [['losFt:3500', 'Sheet at 3,500 ft'], ['losFt:5500', '5,500 ft'], ['losFt:9000', '9,000 ft'], ['scn:low|t0:0', 'Fly again'], ['view:over', 'Overview'], ['view:top', 'Map']],
    x: 'VDF has no night effect and no coastal refraction. Its limits are line of sight, power and echoes.',
    q: { q: 'At 1,600 ft, antenna at sea level: theoretical VDF range?', a: ['49 NM', '40 NM', '98 NM', '16 NM'], c: 0, why: '1.23 × √1,600 = 1.23 × 40 = 49 NM.' } },
  { t: 'No bearing', s: 'You have arrived',
    set: { scn: 'over', hb: 87, hn: 4, hft: 6500, cone: true, waves: true, view: 'side', rate: 6 }, labels: ['Waldau VDF', 'Cessna 172', 'No bearing'],
    b: `<p>Straight above the antenna the wave comes from the top. A direction to the side no longer exists. The controller says <b>"no bearing"</b>, and that is good news: you are <b>overhead</b>.</p>
<ul><li>Elevation now: <b><span data-v="el"></span></b>. Near the cone the number starts to swing. Hold your heading.</li><li>Behind the station the QDM has jumped by <b>180°</b>.</li></ul>`,
    acts: [['scn:over|t0:0', 'Fly over again'], ['view:side', 'Side'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: '"No bearing" while homing = overhead. The QDM then changes to its reciprocal.',
    q: { q: 'While homing you hear QDM 265, 262, "no bearing", 084. Where are you now?', a: ['Just past the station', 'Still far before the station', 'Out of range', 'Abeam, 10 NM away'], c: 0, why: 'The reversal by about 180° means station passage.' } },
  { g: 'The way home' },
  { t: 'Steer the QDM', s: 'Homing in still air',
    set: { scn: 'home', hb: 87, hn: 10, wk: 0, rep: true, plan: false, view: 'top' }, labels: ['Waldau VDF', 'Cessna 172'],
    b: `<p>This is homing in its simplest form. Ask for a QDM, turn onto it, fly. Without wind the path is a straight line, and the number stays the same: <b><span data-v="last"></span></b>.</p>
<ul><li>The Cessna asks every 20 seconds. The white strokes show where its nose points.</li><li>Still <b><span data-v="nm"></span></b> to go. But the tower cannot tell you that: one station gives a direction only.</li></ul>`,
    acts: [['scn:home|t0:0', 'Fly again'], ['hb:87', 'From the east'], ['hb:37', 'From the north-east'], ['view:top', 'Map'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'Homing = keep the nose on the station by steering the current QDM.',
    q: { q: 'Homing with calm wind. How does the QDM change?', a: ['It stays the same until overhead', 'It grows steadily', 'It shrinks steadily', 'It swings by 90°'], c: 0, why: 'Heading and track are the same, straight to the station.' } },
  { t: 'The dog curve', s: 'Homing in a crosswind',
    set: { scn: 'home', hb: 87, hn: 10, ...W30, rep: true, plan: true, aux: 'hist', view: 'top' }, labels: ['Waldau VDF', 'Cessna 172', 'Wind'],
    b: `<p>Now <b><span data-v="wind"></span></b> blow from the north, from the right. You still steer every new QDM. The nose always points home, but the wind pushes you off the <b>green</b> line.</p>
<ul><li>The path becomes a curve, like that of a dog running to its owner across a river.</li><li>The QDM grows from 267 to more than 300. You arrive <b>into the wind</b>.</li><li>The path is <b><span data-v="len"></span></b> long instead of <b><span data-v="dir"></span></b>. The real danger is not the detour. You leave the line you planned, perhaps towards high ground.</li></ul>`,
    acts: [['wk:0', 'Calm'], ['wk:15', '15 kt'], ['wk:30', '30 kt'], ['wk:45', '45 kt'], ['wd:0', 'Wind from north'], ['wd:180', 'From south'], ['view:top', 'Map'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'Homing without drift correction gives a curved track that ends into the wind.',
    q: { q: 'You home from the east with a wind from the south and always steer the QDM. Where does the curve lie?', a: ['North of the direct line', 'South of the direct line', 'On the direct line', 'It leads away from the station'], c: 0, why: 'The wind pushes you downwind, here to the north.' } },
  { t: 'Read the change', s: 'Larger or smaller?',
    set: { scn: 'hold', hb: 87, hn: 10, wd: 0, wk: 20, rep: true, plan: true, aux: 'hist', view: 'top' }, labels: ['Waldau VDF', 'Cessna 172', 'Wind'],
    b: `<p>The pilot holds heading 267 and changes nothing. One number alone says little. The <b>change</b> says everything. First call <b><span data-v="first"></span></b>, last call <b><span data-v="last"></span></b>.</p>
<ul><li>QDM gets <b>larger</b>: you are <b>left</b> of the line. Turn <b>right</b>, to the larger numbers.</li><li>QDM gets <b>smaller</b>: you are <b>right</b> of the line. Turn <b>left</b>, to the smaller numbers.</li><li>In short: <b>follow the number, and go beyond it.</b></li></ul>`,
    acts: [['wd:0', 'Wind from north'], ['wd:180', 'Wind from south'], ['wk:10', '10 kt'], ['wk:20', '20 kt'], ['wk:30', '30 kt'], ['view:top', 'Map'], ['view:chase', 'Behind']],
    x: 'QDM increasing: turn right. QDM decreasing: turn left.',
    q: { q: 'Inbound on QDM 180. The next reports are 178, 175, 173. What do you do?', a: ['Turn left to less than 173', 'Turn right to more than 187', 'Hold 180', 'Turn to 353'], c: 0, why: 'Decreasing: you are right of the line. Go left, beyond the reported number.' } },
  { t: 'Back to the line', s: 'Find the drift by trying',
    set: { scn: 'brk', hb: 87, hn: 10, wd: 0, wk: 25, rep: true, plan: true, aux: 'hist', view: 'top' }, labels: ['Waldau VDF', 'Cessna 172', 'Wind'],
    b: `<p>This pilot wants to stay on QDM 267 and does not know the wind. Each call shows whether the correction was enough. Heading now <b><span data-v="hdg"></span></b>, last QDM <b><span data-v="last"></span></b>.</p>
<ol><li>Drifting off? Turn past the reported number until the line comes back.</li><li>Back on the line, take out only <b>part</b> of the correction.</li><li>Repeat with smaller steps until the number stands still.</li></ol>
<ul><li>That is called <b>bracketing</b>. What is left over is your drift correction.</li><li>Close to the station the numbers get nervous. Do not chase them.</li></ul>`,
    acts: [['scn:brk|t0:0', 'Fly again'], ['wk:15', '15 kt'], ['wk:25', '25 kt'], ['wk:35', '35 kt'], ['wd:0', 'Wind from north'], ['wd:180', 'Wind from south'], ['view:top', 'Map']],
    x: 'QDM constant = you are on a straight track to the station, whatever your heading.',
    q: { q: 'You hold heading 280 and the QDM stays at 267 on every call. What is true?', a: ['You are on the line, with 13° drift correction to the right', 'You are flying past the station', 'Your compass is 13° wrong', 'You are left of the line and getting further away'], c: 0, why: 'A constant QDM means your track leads to the station.' } },
  { t: 'Nose or track?', s: 'Homing against tracking',
    set: { scn: 'track', hb: 87, hn: 10, ...W30, rep: true, plan: true, aux: 'hist', view: 'top' }, labels: ['Waldau VDF', 'Cessna 172', 'Wind'],
    b: `<p>With the right correction the Cessna flies along the green line. The nose points <b><span data-v="corr"></span></b> to the side, into the wind. The path over the ground leads home.</p>
<ul><li><b>Homing:</b> the nose points at the station, the path bends.</li><li><b>Tracking:</b> the path points at the station, the nose does not.</li><li>Rule for the angle: crosswind × 60 / true airspeed. Here 30 × 60 / 100 = 18°. The exact value is a bit smaller.</li></ul>`,
    acts: [['scn:track|t0:0', 'Tracking'], ['scn:home|t0:0', 'Homing'], ['scn:hold|t0:0', 'No correction'], ['view:top', 'Map'], ['view:over', 'Overview'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot']],
    x: 'QDM is not a heading that corrects wind. You add the drift yourself.',
    q: { q: 'QDM 090, wind from the south, 10° drift. Which heading keeps you on the line?', a: ['100', '080', '090', '110'], c: 0, why: 'Wind from the right: correct to the right. 090 + 10 = 100.' } },
  { t: 'Join a wanted QDM', s: 'Interception',
    set: { scn: 'icpt', hb: 72, hn: 10, wd: 0, wk: 10, rep: true, plan: true, aux: 'hist', view: 'top' }, labels: ['Waldau VDF', 'Cessna 172', 'Wind', 'Wanted line'],
    b: `<p>You have QDM <b><span data-v="first"></span></b>. For the approach you want QDM <b>267</b>, the green line. How do you get there?</p>
<ol><li>Start at the wanted number: <b>267</b>.</li><li>Go to the present number and <b>beyond</b> it, here 45° in total: heading <b>222</b>.</li><li>Fly it until the QDM is a few degrees before 267. Now: <b><span data-v="last"></span></b>.</li><li>Then turn onto the line and correct the drift.</li></ol>`,
    acts: [['scn:icpt|t0:0', 'Fly again'], ['wk:0', 'Calm'], ['wk:10', '10 kt'], ['wk:20', '20 kt'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'From the wanted QDM through the present QDM and beyond: that is the side to steer to.',
    q: { q: 'Present QDM 040, wanted QDM 020. Which heading intercepts with 45°?', a: ['065', '335', '020', '245'], c: 0, why: 'From 020 through 040 and on to 020 + 45 = 065.' } },
  { g: 'Down through the cloud' },
  { t: 'The VDF approach', s: 'You do the thinking',
    set: { scn: 'vdf', hb: 17, hn: 4, hft: 3900, wd: 340, wk: 12, rate: 6, low: true, view: 'over' }, labels: ['Waldau VDF', 'Cessna 172', 'Wind'],
    b: `<p>A complete approach with nothing but a radio and a compass. The controller only passes <b>QDMs</b>. The pilot turns them into headings. Now: <b><span data-v="phase"></span></b>, <b><span data-v="ft"></span></b>.</p>
<ol><li>Home to the overhead: "no bearing".</li><li>Outbound, about <b>20°</b> beside the final line. Start the stopwatch, descend.</li><li>When the time is up, turn inbound.</li><li>Correct with each QDM and descend to minimum altitude.</li><li>See the runway and land, or go around.</li></ol>`,
    acts: [['scn:vdf|t0:0', 'From the start'], ['scn:vdf|t0:135', 'Overhead'], ['scn:vdf|t0:335', 'Inbound turn'], ['scn:vdf|t0:395', 'Final'], ['view:over', 'Overview'], ['view:top', 'Map'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot']],
    x: 'VDF approach: non-precision, pilot-interpreted. No distance, no glide path.',
    q: { q: 'In a VDF approach, what does the controller pass to you?', a: ['A series of QDMs', 'Headings to steer', 'Distance and glide path', 'Deviations from the glide path'], c: 0, why: 'Turning QDMs into headings is the pilot’s job.' } },
  { t: 'The QGH', s: 'The controller does the thinking',
    set: { scn: 'qgh', hb: 17, hn: 4, hft: 3900, wd: 340, wk: 12, rate: 6, low: true, view: 'over' }, labels: ['Waldau VDF', 'Cessna 172', 'Wind'],
    b: `<p>Same path, same equipment, other roles. In a <b>QGH</b> the controller reads the direction finder, watches the clock and gives you <b>headings</b> and altitudes. Now: <b><span data-v="phase"></span></b>, <b><span data-v="ft"></span></b>.</p>
<table class="res"><tr><td></td><td>VDF</td><td>QGH</td></tr><tr><td>Controller passes</td><td>QDM</td><td>headings, altitudes</td></tr><tr><td>Who corrects the drift</td><td>pilot</td><td>controller</td></tr></table>
<ul><li>The controller has no radar picture here, only the bearing. You are asked to transmit again and again.</li><li>QGH was mainly a military procedure and is rare today.</li></ul>`,
    acts: [['scn:qgh|t0:0', 'From the start'], ['scn:qgh|t0:135', 'Overhead'], ['scn:qgh|t0:335', 'Inbound turn'], ['scn:qgh|t0:395', 'Final'], ['view:over', 'Overview'], ['view:top', 'Map'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'VDF approach = pilot interprets. QGH = controller interprets.',
    q: { q: 'What is the difference between QGH and a VDF approach?', a: ['In a QGH the controller gives headings to steer', 'A QGH needs a radar', 'A QGH needs an ADF in the aircraft', 'In a QGH the pilot works out the drift'], c: 0, why: 'Both use the same direction finder on the ground.' } },
  { g: 'Lost? Call.' },
  { t: 'Two lines make a place', s: 'Fix from several stations',
    set: { scn: 'probe', pbrg: 60, pnm: 11, pft: 5500, fix: 3, waves: false, view: 'top' }, labels: ['Waldau VDF', 'Nordholz VDF', 'Ostried VDF', 'Cessna 172'],
    b: `<p>One station gives a line. A <b>second</b> one crosses it, and that is a position. A <b>third</b> one shows how good it is: the lines rarely meet in one point. Between them lies the yellow <b>triangle</b>.</p>
<ul><li>Error of the position now: <b><span data-v="fixe"></span></b>.</li><li>The best crossing angle is 90°. Lines that are almost parallel give a poor position.</li><li>Class of position: A within <b>5 NM</b>, B within <b>20 NM</b>, C within <b>50 NM</b>.</li><li>Direction finders linked in this way can locate an aircraft that calls on the emergency frequency.</li></ul>`,
    acts: [['fix:1', '1 station'], ['fix:2', '2 stations'], ['fix:3', '3 stations'], ['pbrg:60', 'Position 1'], ['pbrg:100', 'Position 2'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'QTF: position worked out from bearings of several stations.',
    q: { q: 'What do you need at least for a position from VDF?', a: ['Two stations', 'One station', 'Four stations', 'One station and your heading'], c: 0, why: 'Two lines of position cross in one point.' } },
  { t: 'When you are lost', s: 'A radio is enough',
    set: { scn: 'home', hb: 80, hn: 11, hft: 5500, wd: 300, wk: 15, low: true, ceil: 1800, rep: true, plan: false, view: 'chase', rate: 6 }, labels: [],
    b: `<p>Clouds below, no idea where you are. Now VDF is worth a lot: no setting, no needle, only talking.</p>
<ol><li>Stay calm, fly level, stay in visual conditions.</li><li>Climb if you can. That helps the line of sight.</li><li>Call a station with VDF, or <b>121.5 MHz</b>: "request QDM".</li><li>Steer the QDM, ask again and again, watch the change.</li></ol>
<ul><li>A station may <b>refuse</b> a bearing when conditions are poor or you are outside its calibrated sector. It has to say why.</li><li>VDF is not meant for normal en-route navigation. It is a help when other aids are missing.</li></ul>`,
    acts: [['hear:1', 'Hear the call'], ['scn:home|t0:0', 'Fly again'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'Which aerodromes have VDF, and in which sectors, is published in the AIP.',
    q: { q: 'A VDF station refuses your request for a bearing. What must it do?', a: ['Give the reason', 'Send you to another country', 'Switch to 7700', 'Nothing'], c: 0, why: 'For example poor conditions or a position outside the calibrated sector.' } },
  { t: 'Who measures what?', s: 'VDF next to its relatives',
    set: { scn: 'probe', pbrg: 87, pnm: 6, view: 'over' }, labels: ['Waldau VDF', 'Cessna 172'],
    b: `<p>VOR and ADF work in the aircraft. VDF works on the <b>ground</b>. That one difference explains nearly all the others.</p>
<table class="res"><tr><td></td><td>VDF</td><td>VOR</td><td>ADF</td></tr><tr><td>Measured</td><td>on the ground</td><td>in the aircraft</td><td>in the aircraft</td></tr><tr><td>Aircraft needs</td><td>radio</td><td>receiver</td><td>receiver</td></tr><tr><td>Heading matters</td><td>no</td><td>no</td><td>yes</td></tr><tr><td>Many at a time</td><td>one by one</td><td>yes</td><td>yes</td></tr><tr><td>Night effect</td><td>no</td><td>no</td><td>yes</td></tr></table>
<ul><li>Ready? Open <b>Fly home</b> and bring the Cessna back with nothing but QDMs.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:stn', 'Antenna'], ['view:top', 'Map']],
    x: 'One question tells them apart: where is the bearing measured?',
    q: { q: 'You fly heading 030 and then turn to 120 at the same place. What happens to the QDM?', a: ['Nothing', 'It grows by 90°', 'It falls by 90°', 'It reverses'], c: 0, why: 'QDM depends on position only, not on heading.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'vdf-homing', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const PHN = ['homing to the overhead', 'outbound, clock running', 'turning inbound', 'inbound on the final line', 'runway in sight', 'landing'], heldTxt = () => (HELD ? HELD.no ? 'no bearing' : r3(HELD.q) : '');
function lesVal(k) {
  const a = S.ac, F = flNow(), no = RX.flag === 'los' ? 'no signal' : RX.flag === 'cone' ? 'no bearing' : RX.flag === 'idle' ? 'silence' : '', e = CLS[S.cls || RX.cls];
  switch (k) {
    case 'qdm': return no || r3(RX.c.qdm); case 'qdm3': return r3(RX.c.qdm); case 'tqdm': return r3(RX.tc.qdm); case 'qte': return no || r3(RX.c.qte);
    case 'qn': return UP[S.q]; case 'qv': return no || r3(RX.c[S.q]); case 'cl': return S.cls || RX.cls; case 'cw': return S.cls || RX.cls;
    case 'amb': return S.sense ? r3(RX.c.qte) + ' only' : r3(RX.c.qte) + ' or ' + r3(RX.c.qte + 180);
    case 'nm': return (hDist(a) / NMK).toFixed(1).replace('.0', '') + ' NM'; case 'off': return (Math.tan(e * DEG) * hDist(a) / NMK).toFixed(1) + ' NM';
    case 'err': return RX.flag ? 'no bearing' : Math.abs(RX.err) < 0.05 ? 'none' : Math.abs(RX.err).toFixed(1) + '°'; case 'emax': return RX.eg ? echoMax(S.ant, RX.eg, RX.th, RX.sig).toFixed(1) + '°' : 'none';
    case 'bank': return S.pbank + '°'; case 'sig': return Math.round(RX.sig * 100) + ' %'; case 'losft': return fmt(S.losFt) + ' ft'; case 'los': return losOk(a) ? 'yes' : 'no'; case 'el': return Math.round(RX.el) + '°';
    case 'last': return heldTxt(); case 'first': return F ? r3(F.R[0].q - VAR) : ''; case 'hdg': return r3(a.h - VAR); case 'wind': return S.wk + ' kt';
    case 'len': return F ? F.len.toFixed(1) + ' NM' : ''; case 'dir': return S.hn + ' NM'; case 'corr': return Math.round(Math.abs(w180(a.h - RX.tc.quj))) % 180 + '°';
    case 'phase': return PHN[a.ph || 0]; case 'ft': return fmt(Math.round(a.ft / 10) * 10) + ' ft'; case 'fixe': { const f = S.fix > 1 ? fixOf(a, S.fix) : null; return f && f.err !== null ? f.err.toFixed(1) + ' NM' : 'no position, only a line'; }
  }
  return '';
}
function lesAfter() { if (!RX) return; $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) { if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); gameOff(); hush(); Object.assign(S, DEF, s); WT = 0; restart(); go(s.view || 'over'); syncUi(); }
// Flug von vorn (t0 = Startzeit)
function restart() { S.t = isFlight() ? S.t0 : 0; S.end = 0; callT = 0; evT = S.t - 0.01; HELD = null; trK = ''; acUpdate(); receive(); }
// Knöpfe: «Schlüssel:Wert», mehrere mit | getrennt. view und hear haben eigene Regeln, alle anderen setzen einen Wert in S.
const NUM = { pbrg: 1, pnm: 1, pft: 1, phdg: 1, pbank: 1, hb: 1, hn: 1, hft: 1, wd: 1, wk: 1, losFt: 1, t0: 1, fix: 1, ob: 1, on: 1 }, BOOL = { tx: 1, waves: 1, arc: 1, cone: 1, north: 1, rad: 1, sense: 1, oth: 1, hold: 1, low: 1 };
const RESTART = ['scn', 'hb', 'hn', 'wd', 'wk', 't0'];
function act(code) {
  let re = false, vw = null; if (S.game) return;
  for (const c of code.split('|')) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') vw = v; else if (k === 'hear') hear(); else { S[k] = NUM[k] ? +v : BOOL[k] ? v === '1' : v; if (RESTART.includes(k)) { re = true; if (k !== 't0' && !code.includes('t0:')) S.t0 = 0; } if (k === 'scn' && S.view === 'stn') vw = vw || 'over'; } }
  if (re) restart(); else { acUpdate(); receive(); } if (vw || re) go(vw || S.view); else if (/pbrg|pnm|fix|on:/.test(code)) go(S.view); S.play = true; syncUi();
}
function lesActive(code) { return code.split('|').every(c => { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'hear') return false; if (k === 't0' && code.includes('scn:')) return S.t0 === +v; return NUM[k] ? Math.abs(S[k] - +v) < 1e-6 : BOOL[k] ? S[k] === (v === '1') : S[k] === v; }); }
