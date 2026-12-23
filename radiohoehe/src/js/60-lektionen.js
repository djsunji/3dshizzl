// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug oder Standort, Startpunkt (Marke + Sekunden) und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 022 (radio altimeter), dazu 010/070 (CAT II/III) und GPWS/TCAS, soweit sie die Radiohöhe benutzen.
// Zahlen aus dem Modell stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'The signal' },
  { t: 'Height, not altitude', s: 'One flight, two instruments',
    set: { scn: 'lvl', from: ['go', 0], aux: 'prof', view: 'side', rate: 4 },
    labels: ['A321neo', 'Radio height', 'Wooded ridge'],
    b: `<p>The A321neo flies <b>level</b>. The altimeter stays at <b><span data-v="alt"></span></b>. The radio altimeter shows <b><span data-v="ra"></span></b>, because it measures the way down to the ground <b>directly below</b>.</p>
<ul><li>Over the wooded ridge the radio height drops, over the valley it grows. The aircraft did nothing.</li><li>It needs no ground station and no pressure setting. The ground itself sends back the signal.</li></ul>`,
    acts: [['from:go,0', 'Start again'], ['from:ridge,0', 'Over the ridge'], ['from:valley,2', 'Over the valley'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Radio height (RA): height above the surface below. Barometric altitude (QNH): height above mean sea level.',
    q: { q: 'You fly level over rising ground. What do the two instruments show?', a: ['Radio height decreases, altitude stays the same', 'Both decrease', 'Radio height stays the same, altitude decreases', 'Both stay the same'], c: 0, why: 'Only the radio altimeter knows that the ground is coming closer.' } },
  { t: 'Two microseconds', s: 'Down and back at the speed of light',
    set: { scn: 'probe', h: 1000, view: 'side' },
    labels: ['Radio height', 'A321neo'],
    b: `<p>From <b><span data-v="h"></span></b> the wave needs only <b><span data-v="tau"></span></b> down to the ground and back.</p>
<ul><li>Radio waves cover about 300 m in one microsecond.</li><li>A pulse would have to be extremely short to measure the last few feet. So the radio altimeter sends <b>without a pause</b> and measures the time in a different way.</li><li>In the picture the wave is slowed down enormously.</li></ul>`,
    acts: [['h:2500', '2,500 ft'], ['h:1000', '1,000 ft'], ['h:200', '200 ft'], ['h:50', '50 ft'], ['view:side', 'Side'], ['view:ant', 'Antennas']],
    x: 'Height = speed of light × time / 2.',
    q: { q: 'A radio wave needs 2 microseconds down and back. How high is the aircraft?', a: ['About 1,000 ft (300 m)', 'About 2,000 ft (600 m)', 'About 500 ft (150 m)', 'About 6,600 ft (2,000 m)'], c: 0, why: '2 µs × 300 m = 600 m for both ways, so 300 m of height.' } },
  { t: 'The frequency tells the time', s: 'FMCW: colour of the wave',
    set: { scn: 'probe', h: 1500, aux: 'sweep', view: 'side' },
    labels: ['Transmit', 'Receive', 'Radio height'],
    b: `<p>The transmitter changes its frequency all the time, up and down. The colours show it: <b>amber</b> is low, <b>blue</b> is high. When the echo comes back it still has the <b>old</b> colour, while the antenna already sends a new one.</p>
<ul><li>The red line in the diagram is the difference: now <b><span data-v="beat"></span></b>.</li><li><b>More height, longer way, bigger difference.</b></li><li>Choose 50 ft: both colours are almost the same.</li></ul>`,
    acts: [['h:2400', '2,400 ft'], ['h:1500', '1,500 ft'], ['h:500', '500 ft'], ['h:50', '50 ft'], ['view:side', 'Side'], ['view:ant', 'Antennas']],
    x: 'FMCW: frequency modulated, continuous wave. The frequency difference between transmitted and received signal is proportional to the height.',
    q: { q: 'What is proportional to the height in an FMCW radio altimeter?', a: ['The frequency difference between the sent wave and the echo', 'The strength of the echo', 'The transmitter power', 'The number of pulses'], c: 0, why: 'The longer the wave travels, the further the transmitter frequency has moved on.' } },
  { t: 'Around 4,300 MHz', s: 'Its own band in the SHF range',
    set: { scn: 'probe', h: 300, aux: 'sweep', view: 'ant' },
    labels: ['Transmit', 'Receive'],
    b: `<p>Radio altimeters work between <b>4,200 and 4,400 MHz</b>. That is the <b>SHF</b> band, with a wavelength of about 7 cm. Here the frequency swings between 4,250 and 4,350 MHz.</p>
<ul><li>The antennas are small flat plates under the fuselage, about as big as a hand.</li><li>The power is low, typically well below 1 watt up to about 1 watt. The way is short.</li><li>At 7 cm rain and cloud hardly matter.</li></ul>`,
    acts: [['view:ant', 'Antennas'], ['view:side', 'Side'], ['h:300', '300 ft'], ['h:2000', '2,000 ft']],
    x: 'Radio altimeter: SHF, 4,200 to 4,400 MHz. Learn it together with weather radar (about 9.4 GHz) and DME (about 1 GHz).',
    q: { q: 'Which frequency band does the radio altimeter use?', a: ['SHF', 'VHF', 'UHF', 'HF'], c: 0, why: 'SHF is 3 to 30 GHz. 4.3 GHz lies in it.' } },
  { t: 'Two antennas, a wide beam', s: 'Bank and pitch',
    set: { scn: 'probe', h: 600, bank: 25, view: 'side', place: 'field' },
    labels: ['Radio height', 'A321neo'],
    b: `<p>One antenna sends, the other one listens. The beam is <b>wide</b>, because the aircraft banks and pitches. Now the bank is <b><span data-v="bank"></span></b> and the reading <b><span data-v="ra"></span></b> at <b><span data-v="h"></span></b>.</p>
<ul><li>The receiver takes the <b>first echo</b>, so the nearest point of the ground counts.</li><li>As long as the point below is inside the beam, the height is right.</li><li>In a very steep bank the beam looks sideways: the reading gets too large.</li></ul>`,
    acts: [['bank:0', 'Level'], ['bank:25', '25°'], ['bank:40', '40°'], ['bank:60', '60°'], ['view:side', 'Side'], ['view:front', 'Front']],
    x: 'Beam width about 35° to 60°. In normal bank and pitch the reading stays correct.',
    q: { q: 'Why does a normal 25° bank not change the radio height?', a: ['The beam is wide and the nearest echo counts', 'The antennas are kept level by a gyro', 'The computer uses the altimeter instead', 'The system is off in a bank'], c: 0, why: 'The point directly below is still inside the beam and gives the first echo.' } },
  { g: 'On the aircraft' },
  { t: 'Where is zero?', s: 'Main wheels on the ground',
    set: { scn: 'app', from: ['td', -7], view: 'chase', rate: 1 },
    labels: ['A321neo'],
    b: `<p>At touchdown the antennas are still about <b>2 m</b> above the runway, and cables delay the signal too. Both are subtracted. So the reading is <b>0 ft when the main wheels touch</b> in the landing attitude. Now: <b><span data-v="ra"></span></b>.</p>
<ul><li>Then the nose comes down and the struts compress. The reading goes a few feet away from zero.</li><li>On many aircraft a small <b>negative</b> number on the ground is normal.</li></ul>`,
    acts: [['from:td,-7', 'Watch again'], ['from:td,-1', 'Touchdown'], ['from:td,5', 'Nose down'], ['view:chase', 'Behind'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'The reading is corrected for antenna height, cable length and landing attitude: zero at main wheel touchdown.',
    q: { q: 'What does the radio altimeter read when the main wheels touch down?', a: ['0 ft', 'The height of the antennas', 'About 50 ft', 'The aerodrome elevation'], c: 0, why: 'The installation is calibrated for exactly this moment.' } },
  { t: 'Alive at 2,500 ft', s: 'What the crew sees',
    set: { scn: 'app', from: ['c2500', -12], view: 'pilot', rate: 2 },
    labels: ['Runway 27'],
    b: `<p>Above <b>2,500 ft</b> the display is blank. Then the digits appear and the voice calls the height. Now: <b><span data-v="ra"></span></b>.</p>
<ul><li>The scale of the round instrument is stretched below 500 ft, where every foot counts.</li><li>The digits change in steps: every 10 ft at first, every 5 ft below 50 ft, every foot below 10 ft.</li><li>A <b>flag</b> or no digits means: no valid measurement.</li></ul>`,
    acts: [['from:c2500,-12', 'Before 2,500 ft'], ['from:c1000,-4', '1,000 ft'], ['from:c50,-8', 'Last 100 ft'], ['view:pilot', 'Pilot'], ['view:side', 'Side']],
    x: 'Display range up to 2,500 ft. In normal cruise the radio altimeter shows nothing, and that is not a failure.',
    q: { q: 'In cruise at FL350 the radio altimeter display is blank. What does that mean?', a: ['Normal, it is above its display range', 'Both transmitters have failed', 'The QNH is wrong', 'The aircraft is over water'], c: 0, why: 'The display starts at about 2,500 ft above the ground.' } },
  { t: 'Fifty, forty, thirty', s: 'The rhythm of the callouts',
    set: { scn: 'app', from: ['c50', -5], view: 'pilot', rate: 1 },
    labels: ['Runway 27'],
    b: `<p>The voice reads the radio height aloud. The numbers matter less than the <b>rhythm</b>: quick calls mean a high descent rate. Now: <b><span data-v="ra"></span></b> with <b><span data-v="vs"></span></b>.</p>
<ul><li>At 740 ft/min there are about 0.8 seconds between two calls.</li><li>When the flare works the calls come more slowly.</li><li>Try it yourself in the tab <b>Flare</b>.</li></ul>`,
    acts: [['from:c50,-5', 'Watch again'], ['from:h200,0', 'From 200 ft'], ['voice', 'Voice on or off'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind'], ['view:side', 'Side']],
    x: 'Automatic callouts come from the radio altimeter, not from the barometric altimeter.',
    q: { q: 'The callouts FIFTY, FORTY, THIRTY come unusually fast. What does that tell you?', a: ['The descent rate is high', 'The runway is short', 'The QNH is wrong', 'The wind is from behind'], c: 0, why: 'The same ten feet are passed in less time.' } },
  { g: 'Terrain below the approach' },
  { t: 'The valley before the runway', s: '3° down, but the number goes up',
    set: { scn: 'app', from: ['valley', -14], aux: 'prof', view: 'side', rate: 1 },
    labels: ['Valley', 'Radio height', 'Runway 27'],
    b: `<p>The aircraft descends steadily on 3°. It is <b><span data-v="agl"></span></b> above the runway, and the radio height is <b><span data-v="ra"></span></b>.</p>
<ul><li>Over the edge of the valley the radio height jumps <b>up</b>.</li><li>On the other side it falls much faster than the aircraft descends.</li><li>Amber line: radio height. White line: height above the runway.</li></ul>`,
    acts: [['from:valley,-14', 'Watch again'], ['from:h200,0', '200 ft above runway'], ['from:h100,0', '100 ft above runway'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Radio height above the approach area says something about the terrain, not about the height above the runway.',
    q: { q: 'You are 200 ft above the threshold elevation. The ground below lies 110 ft lower than the runway. What does the radio altimeter show?', a: ['310 ft', '90 ft', '200 ft', '110 ft'], c: 0, why: '200 + 110 = 310 ft.' } },
  { t: 'DA or DH?', s: 'CAT I barometric, CAT II radio',
    set: { scn: 'app', from: ['h200', -5], dh: 100, aux: 'prof', area: true, view: 'side', rate: 1 },
    labels: ['Runway 27', 'Radio height', 'Operating area'],
    b: `<p>At <b>200 ft</b> above the runway a CAT I approach ends at the <b>decision altitude</b> on the barometric altimeter. The radio altimeter would be wrong here: it shows <b><span data-v="ra"></span></b>.</p>
<ul><li>For CAT II the aircraft goes down to a <b>decision height</b> of 100 ft, set on the radio altimeter (amber mark).</li><li>That works, because the last 300 m before the threshold are level.</li><li>At DH + 100 the voice says "hundred above", at DH "minimum".</li></ul>`,
    acts: [['from:h200,0', 'CAT I: 200 ft'], ['from:min,0', 'CAT II: DH 100'], ['from:h200,-5', 'Run through'], ['view:side', 'Side'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind']],
    x: 'CAT I: DA, barometric. CAT II and CAT III with DH: radio height. CAT II DH: below 200 ft, not below 100 ft.',
    q: { q: 'Which instrument tells you that you have reached the minimum of a CAT II approach?', a: ['The radio altimeter', 'The altimeter on QNH', 'The altimeter on standard', 'The DME'], c: 0, why: 'Below 200 ft a pressure error of some feet would matter too much.' } },
  { t: 'Level ground for autoland', s: 'The operating area',
    set: { scn: 'app', from: ['raoa', -4], area: true, aux: 'prof', view: 'side', rate: 1 },
    labels: ['Operating area', 'Valley', 'Runway 27'],
    b: `<p>The green field is the <b>radio altimeter operating area</b>. It starts at the threshold and reaches at least <b>300 m</b> out, <b>60 m</b> to each side.</p>
<ul><li>Here slope changes must be gentle, at most <b>2 % per 30 m</b>.</li><li>The valley may begin only behind it.</li><li>Special <b>precision approach terrain charts</b> show the ground profile of the last 900 m for CAT II and III runways.</li></ul>`,
    acts: [['from:raoa,-4', 'Watch again'], ['from:raoa,0', 'Over its edge'], ['view:side', 'Side'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'Annex 14: at least 300 m before the threshold of a precision approach runway, 60 m each side of the centre line.',
    q: { q: 'What is the radio altimeter operating area for?', a: ['To give autoland a steady height just before the threshold', 'To park aircraft during low visibility', 'To protect the localizer from reflections', 'To test radio altimeters'], c: 0, why: 'Uneven ground there would disturb the flare.' } },
  { t: 'Woods, snow and water', s: 'Where does the echo come from?',
    set: { scn: 'probe', place: 'wood', h: 300, view: 'side' },
    labels: ['Tree tops', 'Snow', 'Radio height'],
    b: `<p>The wave comes back from the first surface that reflects enough. The wheels are <b><span data-v="h"></span></b> above the <b><span data-v="surf"></span></b>, and the reading is <b><span data-v="ra"></span></b>.</p>
<ul><li><b>Dense forest</b>: the tree tops send the echo. The height above the ground is larger than shown.</li><li><b>Deep dry snow</b>: part of the wave goes through and comes back from the ice or ground below. The aircraft is <b>lower</b> above the surface than shown.</li><li><b>Water</b> reflects very well.</li></ul>`,
    acts: [['place:wood|h:300|snow:0', 'Forest'], ['place:field|h:300|snow:0', 'Field'], ['place:field|h:50|snow:6', 'Deep snow'], ['place:glen|h:300|snow:0', 'River'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Snow and ice: the radio height may be too large over dry snow, because the signal penetrates it. That matters most over glaciers.',
    q: { q: 'Over a glacier with deep dry snow the radio altimeter shows 60 ft. How high are you above the snow surface?', a: ['Possibly less than 60 ft', 'Always exactly 60 ft', 'Certainly more than 60 ft', 'The reading is above sea level'], c: 0, why: 'The echo may come from below the surface of the snow.' } },
  { g: 'Who listens' },
  { t: 'The flare of the autopilot', s: 'Radio height takes over',
    set: { scn: 'app', from: ['flare', -5], view: 'chase', rate: 1 },
    labels: ['A321neo'],
    b: `<p>Near the ground the ILS glide path is no longer good enough. From about <b>50 ft</b> the autoland system steers by radio height. Now: <b><span data-v="ra"></span></b>, <b><span data-v="vs"></span></b>.</p>
<ul><li>The lower the aircraft, the smaller the descent rate.</li><li>The autothrust goes to idle shortly before touchdown, also by radio height.</li><li>That is why autoland needs <b>two</b> healthy radio altimeters for the lowest minima. They check each other.</li></ul>`,
    acts: [['from:flare,-5', 'Watch again'], ['from:flare,0', 'Start of flare'], ['from:td,-1', 'Touchdown'], ['view:chase', 'Behind'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'Autoland: localizer for the direction, glide path down to about 50 ft, then radio height for the flare.',
    q: { q: 'Which signal controls the flare of an automatic landing?', a: ['Radio height', 'The glide path only', 'Barometric altitude', 'DME'], c: 0, why: 'The glide path signal is not usable down to the ground.' } },
  { t: 'TCAS, GPWS and the rest', s: 'Many systems, one height',
    set: { scn: 'app', from: ['c2500', -8], aux: 'users', view: 'side', rate: 6 },
    labels: ['Radio height', 'A321neo'],
    b: `<p>The table shows who uses the radio height. A line lights up as soon as the aircraft is below the height. Now: <b><span data-v="ra"></span></b>.</p>
<ul><li><b>TCAS</b> gives no "increase descent" below about 1,450 ft, no "descend" below about 1,100 ft and no RA at all below about 1,000 ft. Climbing out, the limits lie a little higher.</li><li><b>GPWS</b> compares radio height with descent rate, gear, flaps and glide path.</li><li>Autoland, callouts, wind shear warning and the flight mode logic use it too.</li></ul>`,
    acts: [['from:c2500,-8', 'From 2,500 ft'], ['from:c1000,-8', 'From 1,100 ft'], ['from:c500,-3', '500 ft'], ['from:c50,-3', '50 ft'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Learn the list: GPWS/TAWS, TCAS, autoland and autothrottle, automatic callouts, decision height.',
    q: { q: 'Why does TCAS need the radio height?', a: ['So that it does not command a descent close to the ground', 'To find the altitude of the intruder', 'To choose the frequency', 'To measure the distance to the intruder'], c: 0, why: 'Near the ground a "descend" could be more dangerous than the other aircraft.' } },
  { t: 'It looks down, not ahead', s: 'Towards the mountain',
    set: { scn: 'terr', from: ['warn', -14], view: 'side', rate: 1 },
    labels: ['A321neo', 'Radio height'],
    b: `<p>Level at <b><span data-v="alt"></span></b> towards the mountains. The display is blank for a long time. Then the slope comes into range and the number falls quickly. Now: <b><span data-v="ra"></span></b>.</p>
<ul><li>The basic GPWS warns only when the ground below is <b>already rising</b>. Little time is left.</li><li>A <b>cliff</b> gives no warning at all in advance.</li><li>That is why modern systems (TAWS, EGPWS) also look <b>ahead</b>, with position and a terrain database.</li></ul>`,
    acts: [['from:warn,-14', 'Watch again'], ['from:look,-3', 'It comes alive'], ['from:warn,-2', 'The warning'], ['from:pull,0', 'Pull up'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:over', 'Overview'], ['view:pilot', 'Pilot']],
    x: 'GPWS mode 2, excessive terrain closure rate, works with radio height. The look-ahead function works with position and database.',
    q: { q: 'Why can a basic GPWS without look-ahead function warn too late?', a: ['The radio altimeter sees only the ground below', 'It works only over water', 'It needs the ILS', 'It is switched off in level flight'], c: 0, why: 'Steeply rising ground ahead is invisible to it.' } },
  { g: 'When it is wrong' },
  { t: 'Minus eight feet', s: 'Amsterdam, 25 February 2009',
    set: { scn: 'app', from: ['fault', -4], fault: 'ra1', view: 'chase', rate: 6 },
    labels: ['A321neo'],
    b: `<p>At 1,950 ft the left radio altimeter of a <b>Boeing 737-800</b> jumped to <b>−8 ft</b>. The autothrottle believed the aircraft was about to land and went to <b>RETARD</b>: idle. Speed now <b><span data-v="kt"></span></b>, pitch <b><span data-v="pitch"></span></b>.</p>
<ul><li>The autopilot held the glide path and raised the nose more and more.</li><li>The crew noticed the speed only at the stick shaker, at about 460 ft. The aircraft hit a field before the runway. Nine people died.</li><li>The picture shows an A321neo in its place, and here the recovery works. The logic is that of the 737.</li></ul>`,
    acts: [['caught:0|from:fault,-4', 'Watch again'], ['caught:0|from:slow,0', 'Too slow'], ['caught:0|from:shk,-6', 'Stick shaker'], ['caught:1|from:slow,-4', 'Noticed in time'], ['view:chase', 'Behind'], ['view:side', 'Side']],
    x: 'Read every change on the FMA aloud. RETARD at 2,000 ft makes no sense. Then: autothrottle off, thrust by hand, go around if not stable.',
    q: { q: 'At 1,900 ft on the approach the FMA suddenly shows RETARD. What is right?', a: ['Take over thrust manually and check the speed', 'Wait for the flare', 'Reset the QNH', 'Extend more flaps'], c: 0, why: 'The autothrottle works with a wrong radio height. Without action the speed will drop.' } },
  { t: 'Wrong echoes', s: 'Leakage and double bounce',
    set: { scn: 'probe', h: 80, err: 'double', view: 'side' },
    labels: ['Double bounce', 'Leakage', 'Radio height'],
    b: `<p>The aircraft is <b><span data-v="h"></span></b> above the ground, the reading is <b><span data-v="ra"></span></b>.</p>
<ul><li><b>Leakage</b>: part of the signal goes straight from the sending to the receiving antenna, for example with water or dirt around the plates. The reading is much too low.</li><li><b>Double bounce</b>: low above a good reflector the wave goes down, up to the fuselage, down and up again. The reading is about twice the height.</li><li>Good receivers search for the first echo and reject such signals.</li></ul>`,
    acts: [['err:none', 'Normal'], ['err:leak', 'Leakage'], ['err:double', 'Double bounce'], ['view:side', 'Side'], ['view:ant', 'Antennas']],
    x: 'Error sources: leakage between the antennas, multiple reflections, uneven ground, very large bank or pitch.',
    q: { q: 'What is the effect of signal leaking directly from the transmitting to the receiving antenna?', a: ['The indicated height may be much too low', 'The indicated height may be doubled', 'The altimeter shows flight levels', 'The frequency band changes'], c: 0, why: 'The direct way is very short, so the system sees almost no height.' } },
  { t: '5G next door', s: 'Neighbours in the band',
    set: { scn: 'app', from: ['mast', -7], g5: true, view: 'side', rate: 2 },
    labels: ['5G mast', 'A321neo', 'Radio height'],
    b: `<p>Mobile networks send strong signals just below the band of the radio altimeter. An older receiver can hear them. Here RA 1 has a weak filter and shows <b><span data-v="ra1"></span></b>. RA 2 has a good one: <b><span data-v="ra"></span></b>.</p>
<ul><li>In Europe 5G ends at <b>3.8 GHz</b>, in the USA it already reaches almost <b>4 GHz</b>.</li><li>In 2026 the FAA required <b>interference-tolerant</b> radio altimeters: large airliners by the end of <b>2030</b>, other aircraft by October <b>2034</b>.</li><li>Until then NOTAMs or airworthiness directives may forbid autoland with a certain type at certain airports.</li></ul>`,
    acts: [['from:mast,-7', 'Watch again'], ['from:g5,-5', 'Where it begins'], ['from:mast,8', 'Past the mast'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Radio altimeter 4.2 to 4.4 GHz, 5G in the C band below it. Effects: jumping or missing radio height, and all systems that depend on it.',
    q: { q: 'Which approach suffers most from an unreliable radio height?', a: ['CAT III with autoland', 'A visual approach', 'A CAT I approach flown by hand', 'A VOR approach'], c: 0, why: 'Decision height, flare and thrust reduction all depend on radio height.' } },
  { t: 'Two radio altimeters disagree', s: 'Which one is right?',
    set: { scn: 'app', from: ['fault', 3], fault: 'ra1', caught: true, view: 'pilot', rate: 1 },
    labels: ['Runway 27'],
    b: `<p>RA 1 shows <b><span data-v="ra1"></span></b>, RA 2 shows <b><span data-v="ra"></span></b>. With only two units the computer knows that something is wrong, but not <b>which one</b>.</p>
<ul><li>Compare with the <b>altimeter</b>: you are <b><span data-v="agl"></span></b> above the runway.</li><li>A <b>detected</b> failure shows a flag, and the systems switch to the other unit.</li><li>A <b>wrong but plausible</b> value is more dangerous. No flag appears.</li><li>Afterwards the lowest minima are no longer allowed. Check the manual for what is lost.</li></ul>`,
    acts: [['from:fault,-4', 'Before the failure'], ['from:fault,3', 'After it'], ['from:ga,-4', 'Go-around'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind'], ['view:side', 'Side']],
    x: 'CAT III operations need redundant radio altimeters. With one unit lost the aircraft is downgraded.',
    q: { q: 'What makes an undetected radio altimeter failure so dangerous?', a: ['No flag appears and other systems use the wrong value', 'The engines stop at once', 'The transponder stops', 'The cabin altitude rises'], c: 0, why: 'Autothrottle, GPWS and callouts all trust the number.' } },
];
let LES = null;
const lessonItems = LESSONS.filter(l => l.t);
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'radiohoehe', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const raTxt = v => (v === null ? 'nothing' : fmt(rounded(v)) + ' ft');
function lesVal(k) {
  const a = S.ac;
  switch (k) {
    case 'alt': return fmt(Math.round(a.ft / 10) * 10) + ' ft'; case 'ra': return raTxt(S.fault || S.g5 ? a.ra2 : a.ra1); case 'ra1': return raTxt(a.ra1);
    case 'h': return fmt(S.h) + ' ft'; case 'tau': return tau(S.h).toFixed(S.h < 300 ? 2 : 1) + ' microseconds'; case 'beat': return a.ra === null ? 'none' : beat(a.ra).toFixed(1) + ' kHz';
    case 'bank': return S.bank + '°'; case 'agl': return fmt(Math.round((a.ft - THR_FT) / 10) * 10) + ' ft'; case 'vs': return fmt(Math.round(Math.abs(a.vs) / 20) * 20) + ' ft/min ' + (a.vs > 30 ? 'up' : 'down');
    case 'kt': return Math.round(a.kt) + ' kt'; case 'pitch': return Math.round(a.pitch) + '°'; case 'surf': return S.snow ? 'snow surface' : S.place === 'glen' ? 'river' : 'ground';
  }
  return '';
}
function lesAfter() { if (!S.ac) return; $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); userOff(); Object.assign(S, DEF);
  for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  startAt(...S.from); go(s.view || 'side'); syncUi();
}
// Startpunkt: Marke plus Sekunden
function startAt(ph, dt) {
  S.from = [ph, dt || 0]; callT = 0; S.hold = 0; if (S.scn === 'user') return;
  if (!isFlight()) { S.t = 0; acUpdate(); placeAc(-1); return; }
  flight(); const p = FL.P[ph] === undefined ? 0 : FL.P[ph]; S.t = clamp(p + (dt || 0), 0, flEnd() - 1); S.evT = S.t; acUpdate(); placeAc(-1);
}
// Knöpfe: «Schlüssel:Wert», mehrere mit | getrennt. view und from haben eigene Regeln, alle anderen setzen einen Wert in S.
const NUM = { h: 1, bank: 1, pitch: 1, dh: 1, snow: 1, rate: 1 }, BOOL = { caught: 1, g5: 1, area: 1, beam: 1, low: 1 };
function act(code) {
  if (code === 'voice') { setVoice(!S.voice); syncUi(); return; }
  let vw = null, fr = null, re = false;
  for (const c of code.split('|')) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') vw = v; else if (k === 'from') { const [p, d] = v.split(','); fr = [p, +d]; } else { S[k] = NUM[k] ? +v : BOOL[k] ? v === '1' : v; re = true; } }
  if (fr) startAt(...fr); else if (re) { if (isFlight()) { const t = S.t; flight(); S.t = Math.min(t, flEnd() - 1); S.evT = S.t; } acUpdate(); placeAc(-1); }
  if (vw || fr || re) go(vw || S.view); if (!vw || fr) S.play = true; syncUi();
}
function lesActive(code) {
  if (code === 'voice') return S.voice;
  return code.split('|').every(c => { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'from') return code.includes('|') && S.from.join() === v; return NUM[k] ? S[k] === +v : BOOL[k] ? S[k] === (v === '1') : S[k] === v; });
}
