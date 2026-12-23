// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Ausfall, Wind, Sicht, Startpunkt (Marke + Sekunden) und Ansicht ein.
// Inhalt nach EASA-Lernzielen 022 (Autoland) mit 010, 062 und 070 am Rand, Quellen im README.
// Zahlen aus dem Modell stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'From the localizer to the runway' },
  { t: 'What an autoland is', s: 'The whole flight in a few minutes',
    set: { from: ['go', 4], view: 'over', rate: 4 }, labels: ['LOC*', 'G/S*', 'LAND'],
    b: `<p>The autopilots of this A321neo fly the approach, the flare, the touchdown and the roll along the centre line. The colour of the path shows the phase: <b>blue</b> follows the ILS, <b>green</b> is LAND, <b>amber</b> the flare, <b>violet</b> the roll-out.</p>
<ul><li>The ILS shows the way. Close to the ground the <b>radio altimeter</b> takes over the height.</li><li>The autothrust holds the speed and closes the thrust in the flare.</li><li>The crew watches, and is ready to go around or take over at any time.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['from:go,4|rate:4', 'From the start'], ['from:h400,-6|rate:2', 'Last 400 ft'], ['from:flare,-5|view:td|rate:1', 'Touchdown']],
    x: 'An automatic landing system controls the aircraft through approach, flare, touchdown and, with roll-out guidance, down to taxi speed. It needs ILS (or MLS, GLS), radio altimeter, autopilot and autothrust.',
    q: { q: 'Which signal gives the height during the flare of an autoland?', a: ['Radio altimeter', 'Glide path', 'QNH altimeter', 'DME'], c: 0, why: 'The flare needs the exact height above the runway. Only the radio altimeter measures it.' } },
  { t: 'Catching the beams', s: 'LOC* and G/S*',
    set: { from: ['locs', -6], view: 'over', rate: 4 }, labels: ['LOC*', 'G/S*'],
    b: `<p>The approach mode is armed: LOC and G/S stand in blue on the display. The A321neo flies towards the localizer at an angle and turns in by itself. The star in <b>LOC*</b> and <b>G/S*</b> means "capturing".</p>
<ul><li>First the localizer (violet plane), then the glide path from <b>below</b> (blue plane).</li><li>The display shows <b>AP 1+2</b>: with the approach mode armed the crew may engage the second autopilot. In all other modes only one works.</li><li>Lateral distance to the centre line: <b><span data-v="ym"></span></b>.</li></ul>`,
    acts: [['from:locs,-6|view:over', 'LOC*'], ['from:gss,-8|view:side', 'G/S*'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:top', 'Map']],
    x: 'Armed modes are blue, active modes green. The localizer is captured first, the glide path from below, so that no false glide path is caught.',
    q: { q: 'Why does the crew engage both autopilots for an autoland?', a: ['If one fails the other one continues at once', 'Two motors move the controls faster', 'One is for each pilot', 'The ILS needs two receivers on the same side'], c: 0, why: 'Redundancy: normally one autopilot is enough, in the approach mode both work in parallel.' } },
  { t: 'What the aircraft can do today', s: 'CAT 3 DUAL on the display',
    set: { from: ['h1000', -16], view: 'pilot', rate: 1 }, labels: [],
    b: `<p>The aircraft checks its own systems all the time and shows the result at the top of the display: <b><span data-v="cap"></span></b>. This is the <b>landing capability</b>.</p>
<ul><li><b>CAT 3 DUAL</b>: two autopilots, two radio altimeters, two ILS receivers, autothrust and more are working.</li><li><b>CAT 3 SINGLE</b>: one failure would now end the automatic landing. DH 50 ft.</li><li>The display knows only the aircraft. Runway, weather and crew must fit as well.</li></ul>`,
    acts: [['arch:dual|from:h1000,-16', 'CAT 3 DUAL'], ['arch:single|from:h1000,-16', 'CAT 3 SINGLE'], ['view:pilot', 'Pilot'], ['view:sys', 'Systems'], ['view:chase', 'Behind']],
    x: 'The landing capability on the FMA comes from the aircraft. The category that may be flown is the lowest of aircraft, aerodrome, operator and crew.',
    q: { q: 'The display shows CAT 3 DUAL. The runway is equipped for CAT I only. Which minima apply?', a: ['CAT I', 'CAT III', 'CAT II', 'None'], c: 0, why: 'The weakest link decides: here the ground installation.' } },
  { t: 'LAND at 400 ft', s: 'From here everything is locked',
    set: { from: ['h400', -7], view: 'side', rate: 1 }, labels: ['LAND'],
    b: `<p>At about <b>400 ft</b> radio height LOC and G/S become one word: <b>LAND</b>. The path turns green. Height now: <b><span data-v="ra"></span></b>.</p>
<ul><li>LAND says: flare, align and roll-out are prepared.</li><li>Only a go-around or switching off the autopilots ends this mode. Turning a knob no longer does.</li><li>No LAND by 350 ft? <b>Go around.</b></li></ul>`,
    acts: [['from:h400,-7', 'Again'], ['view:side', 'Side'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind'], ['view:sys', 'Systems']],
    x: 'A320 family: LAND at about 400 ft RA, FLARE at about 40 ft, ROLL OUT at touchdown. The crew calls out each one and acts if one is missing.',
    q: { q: 'LAND does not appear by 350 ft in CAT III weather. What do you do?', a: ['Go around', 'Continue to 100 ft', 'Press the approach button again', 'Reduce the speed'], c: 0, why: 'Without LAND there will be no automatic flare.' } },

  { g: 'The last 50 feet' },
  { t: 'Flare at 40 ft', s: 'From 700 to under 200 ft/min',
    set: { from: ['h100', -1], view: 'td', ra: true, rate: 0.5 }, labels: ['FLARE', 'THR IDLE', 'Radio height'],
    b: `<p>The glide path would lead into the runway with <b>720 ft/min</b>. At about <b>40 ft</b> the display shows FLARE and the nose rises. Sink rate now: <b><span data-v="vs"></span></b>.</p>
<ul><li>The lower the aircraft, the slower it sinks. Touchdown here: <b><span data-v="fpm"></span></b>.</li><li>The glide path signal is no longer used. Only the radio height counts.</li><li>The thin lines behind the aircraft stand at 100, 50, 40, 30, 20 and 10 ft. The amber one is 40 ft.</li></ul>`,
    acts: [['from:h100,-1|rate:0.5', 'Half speed'], ['from:h100,-1|rate:1', 'Real time'], ['view:td', 'Touchdown'], ['view:pilot', 'Pilot'], ['view:sys', 'Systems']],
    x: 'The flare law reduces the sink rate in proportion to the radio height. It starts at a height of about 40 to 50 ft, depending on the sink rate.',
    q: { q: 'What does the automatic flare do with the sink rate?', a: ['It reduces it as the radio height gets smaller', 'It keeps it constant', 'It reduces it to zero at 50 ft', 'It follows the glide path to the ground'], c: 0, why: 'Height and sink rate become small together, like a curve that touches the runway gently.' } },
  { t: 'Thrust to idle', s: 'Why the voice says "RETARD"',
    set: { from: ['h50', -2], view: 'pilot', rate: 0.5 }, labels: ['THR IDLE'],
    b: `<p>At about <b>30 ft</b> the autothrust closes the thrust: <b>THR IDLE</b>. At 10 ft the voice calls "RETARD". Now the pilot must pull the levers back by hand, because in an Airbus they do not move by themselves.</p>
<ul><li>Engines now: N1 <b><span data-v="n1"></span></b>.</li><li>With the levers at idle the autothrust disconnects and the ground spoilers may open after touchdown.</li><li>In a <b>manual</b> landing the same call comes already at 20 ft.</li></ul>`,
    acts: [['from:h50,-2|rate:0.5', 'Again, half speed'], ['rate:1', 'Real time'], ['view:pilot', 'Pilot'], ['view:td', 'Touchdown'], ['view:chase', 'Behind']],
    x: 'Autothrust retards in the flare. A320 family callout "RETARD": 10 ft in an autoland, 20 ft in a manual landing.',
    q: { q: 'What must the pilot do at the call "RETARD" during an A320 autoland?', a: ['Move the thrust levers to idle', 'Set TOGA', 'Disconnect the autopilots', 'Extend the spoilers by hand'], c: 0, why: 'The engines already go to idle. The levers have to follow, otherwise the ground spoilers would not open normally.' } },
  { t: 'Align in a crosswind', s: 'Nose into the wind, then straight',
    set: { cw: 18, from: ['h100', -3], view: 'chase', rate: 0.5 }, labels: [],
    b: `<p>The wind blows from the right with 18 kt. On the approach the nose points into the wind, but the aircraft moves straight along the centre line. Crab angle now: <b><span data-v="crab"></span></b>.</p>
<ul><li>At about <b>30 ft</b> the rudder turns the nose to the runway: the <b>align</b> phase.</li><li>One wing goes down a little into the wind so that the aircraft does not drift away.</li><li>Limits of the A320 family for an autoland: crosswind 20 kt, headwind 30 kt, tailwind 10 kt.</li></ul>`,
    acts: [['cw:18|from:h100,-3', '18 kt from the right'], ['cw:-18|from:h100,-3', '18 kt from the left'], ['cw:0|from:h100,-3', 'No crosswind'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:top', 'Map']],
    x: 'Align (decrab): the autopilot removes the drift angle just before touchdown. The autoland wind limits are lower than the limits for a manual landing.',
    q: { q: 'What removes the crab angle during an autoland?', a: ['The align phase with rudder, shortly before touchdown', 'The nose wheel after touchdown', 'The pilot at 200 ft', 'The localizer receiver'], c: 0, why: 'At about 30 ft the nose is turned to the runway direction.' } },
  { t: 'Roll-out', s: 'The landing is not over at touchdown',
    set: { cw: 10, from: ['td', -4], view: 'over', rate: 1 }, labels: ['ROLL OUT'],
    b: `<p>With the wheels on the ground the display shows <b>ROLL OUT</b>. The autopilot stays engaged and steers along the <b>localizer</b> with rudder and nose wheel. Distance from the centre line: <b><span data-v="ym"></span></b>, speed <b><span data-v="spd"></span></b>.</p>
<ul><li>The autobrake slows the aircraft down.</li><li>Reverse thrust and brakes make the nose wander. The crew watches it.</li><li>The autoland ends at taxi speed. Then the pilot switches the autopilots off, before leaving the runway.</li></ul>`,
    acts: [['from:td,-4', 'Again'], ['view:over', 'Overview'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:sys', 'Systems']],
    x: 'Roll-out guidance follows the localizer. It is required for CAT III operations with a DH below 50 ft or without DH.',
    q: { q: 'What keeps the aircraft on the centre line during an automatic roll-out?', a: ['Localizer signal, rudder and nose wheel steering', 'Glide path and spoilers', 'Radio altimeter and brakes', 'GNSS and thrust'], c: 0, why: 'Without the localizer there is no automatic roll-out guidance.' } },
  { t: 'Where the wheels touch', s: '240 landings on one runway',
    set: { box: true, from: ['td', -9], view: 'td', rate: 1 }, labels: ['Touchdown zone'],
    b: `<p>No two autolands are the same. Each pink dot is one calculated touchdown with other gusts and small errors of the instruments. The green area is the target.</p>
<ul><li>Here <b><span data-v="scn"></span></b> landings touch between <b><span data-v="sclo"></span></b> and <b><span data-v="schi"></span></b> behind the threshold, at most <b><span data-v="scy"></span></b> beside the centre line.</li><li>For the certificate a touchdown before 60 m, beyond about 820 m or with a wheel more than 21 m from the centre line may happen only about <b>once in a million</b> landings.</li></ul>`,
    acts: [['hw:8|box:1|from:td,-9', '8 kt headwind'], ['hw:25|box:1|from:td,-9', '25 kt headwind'], ['hw:-9|box:1|from:td,-9', '9 kt tailwind'], ['view:td', 'Touchdown'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'EASA CS-AWO asks for a proof of the touchdown spread: not before 60 m, not beyond the end of the touchdown zone, outer wheels within 21 m of the centre line on a 45 m runway.',
    q: { q: 'Why does a tailwind limit the autoland more than a headwind?', a: ['The touchdown moves further down the runway and the stop takes longer', 'The localizer becomes weaker', 'The radio altimeter reads too low', 'The flare begins too early'], c: 0, why: 'More speed over the ground means more metres in the flare and more energy for the brakes.' } },

  { g: 'When something fails' },
  { t: 'One computer alone', s: 'Why this is never allowed',
    set: { arch: 'mono', f: 'ap1', fh: 300, act: false, cmp: 'dual', from: ['fault', -5], view: 'side', rate: 1 }, labels: ['One alone', 'Two monitored'],
    b: `<p>Imagine a single autopilot that nobody checks. At 300 ft its computer makes a mistake and pushes the nose down. It does not notice the mistake itself. The blue aircraft has two monitored autopilots and the same fault.</p>
<ul><li>Sink rate now: <b><span data-v="vs"></span></b>.</li><li>Even when the pilot reacts quickly, <b><span data-v="lossmono"></span></b> of height is lost.</li><li>So every autopilot for low approaches is <b>monitored</b>: a second channel calculates the same and compares.</li></ul>`,
    acts: [['act:0|from:fault,-5', 'Nobody reacts'], ['act:1|from:fault,-5', 'The pilot reacts'], ['view:side', 'Side'], ['view:sys', 'Systems'], ['view:chase', 'Behind']],
    x: 'Command and monitor channel must agree. If they do not, the autopilot disconnects instead of flying the wrong command.',
    q: { q: 'What is the task of the monitor channel in an autopilot?', a: ['To compare the command and disconnect if it is wrong', 'To fly the aircraft in the flare', 'To record the flight', 'To talk to ATC'], c: 0, why: 'A wrong command close to the ground is more dangerous than no command.' } },
  { t: 'Fail-passive', s: 'It stops, but it does no harm',
    set: { arch: 'single', f: 'ap1', fh: 150, act: true, cmp: 'nob', from: ['fault', -5], view: 'side', rate: 1 }, labels: ['AUTOLAND light', 'Goes around', 'Nobody acts'],
    b: `<p>One monitored autopilot is engaged: CAT 3 SINGLE. At 150 ft it finds a fault and switches itself off. The aircraft stays in trim and keeps its path, but <b>nobody lands it any more</b>.</p>
<ul><li>The pilot has to act at once: go around, or land by hand if the runway is in sight.</li><li>The blue aircraft shows what happens if nobody does anything: touchdown with <b><span data-v="nobfpm"></span></b> and no steering afterwards.</li><li>That is why this system needs a <b>decision height</b>, at least 50 ft.</li></ul>`,
    acts: [['fh:150|from:fault,-5', 'At 150 ft'], ['fh:60|from:fault,-5', 'At 60 ft'], ['view:side', 'Side'], ['view:td', 'Touchdown'], ['view:pilot', 'Pilot'], ['view:sys', 'Systems']],
    x: 'Fail-passive: after a failure no significant out-of-trim condition or deviation of path or attitude, but the landing is not completed automatically.',
    q: { q: 'What happens after a failure in a fail-passive system?', a: ['The aircraft stays in trim, the pilot must take over', 'The landing is completed automatically', 'The aircraft rolls to one side', 'A second system starts the flare'], c: 0, why: 'It fails without harm, but it does stop working.' } },
  { t: 'Fail-operational', s: 'One fails, the landing goes on',
    set: { f: 'ap1', fh: 60, rvr: 75, from: ['fault', -5], view: 'sys', rate: 0.5 }, labels: ['Autopilot 1', 'Autopilot 2'],
    b: `<p>Look into the aircraft: two complete systems, green and blue. At 60 ft autopilot 1 fails and turns red. Autopilot 2 has calculated along all the time and continues without a jolt.</p>
<ul><li>Flare, align and roll-out follow as if nothing had happened.</li><li>After the failure the system is only <b>fail-passive</b>: a second failure would end it.</li><li>Three autopilots that vote do the same, for example on a Boeing 747 or 777.</li></ul>`,
    acts: [['fh:60|from:fault,-5', 'At 60 ft'], ['fh:30|from:fault,-5', 'At 30 ft'], ['view:sys', 'Systems'], ['view:td', 'Touchdown'], ['view:pilot', 'Pilot']],
    x: 'Fail-operational: after a failure below the alert height, approach, flare and landing are completed by the remaining part. The system then behaves as fail-passive.',
    q: { q: 'Which system may land without a decision height?', a: ['Fail-operational', 'Fail-passive', 'A flight director', 'Any single autopilot'], c: 0, why: 'Without DH nobody has to see anything, so one failure must not stop the landing.' } },
  { t: 'Alert height', s: '100 ft divide two worlds',
    set: { f: 'ap1', fh: 150, rvr: 75, ah: true, from: ['fault', -6], view: 'side', rate: 1 }, labels: ['Alert height 100 ft', 'Failure', 'Go-around'],
    b: `<p>RVR is only 75 m. The same autopilot fails, once above and once below the green plane at <b>100 ft</b>.</p>
<ul><li><b>Above</b>: triple click, the display drops to CAT 3 SINGLE. This needs DH 50 ft and more RVR, so the crew goes around.</li><li><b>Below</b>: the display stays frozen and the landing continues.</li><li>With an RVR of 200 m the crew may continue above the alert height too, now with DH 50 ft.</li></ul>`,
    acts: [['fh:150|rvr:75|from:fault,-6', 'At 150 ft'], ['fh:60|rvr:75|from:fault,-6', 'At 60 ft'], ['fh:150|rvr:200|from:fault,-6', '150 ft, RVR 200 m'], ['view:side', 'Side'], ['view:pilot', 'Pilot'], ['view:sys', 'Systems']],
    x: 'Alert height: radio height, based on the aeroplane and its fail-operational system. Failure above: discontinue or use higher minima. Failure below: continue. CS-AWO: at least 100 ft, normally not above 300 ft.',
    q: { q: 'What is the difference between alert height and decision height?', a: ['Alert height is about failures, decision height about visual reference', 'Both mean the same', 'Alert height is for CAT I only', 'Decision height is always lower'], c: 0, why: 'At the alert height the crew asks: does everything work? At the DH: do I see enough?' } },
  { t: 'The red light', s: 'AUTOLAND below 200 ft',
    set: { f: 'aps', fh: 160, mon: true, from: ['fault', -6], view: 'side', rate: 1 }, labels: ['Limits', 'AUTOLAND light'],
    b: `<p>Below <b>200 ft</b> a red light in front of each pilot watches over the landing. The red frame in the air shows its limits: a quarter of a dot beside the localizer, one dot from the glide path. It comes on when:</p>
<ul><li>both autopilots are lost,</li><li>the localizer (down to 15 ft) or the glide path (down to 100 ft) is lost or left,</li><li>the two radio altimeters differ by more than 15 ft,</li><li>the aircraft floats too long in the flare.</li></ul>`,
    acts: [['f:aps|fh:160|from:fault,-6', 'Autopilots lost'], ['f:ra|fh:160|from:fault,-6', 'Radio altimeter'], ['f:bend|fh:180|from:fault,-6', 'Beside the localizer'], ['f:loc|fh:160|from:fault,-6', 'Localizer lost'], ['view:pilot', 'Pilot'], ['view:side', 'Side']],
    x: 'AUTOLAND light on (A320 family, below 200 ft RA with LAND or FLARE): go around, unless there is enough visual reference to land by hand.',
    q: { q: 'At 80 ft in fog the red AUTOLAND light starts to flash. You see nothing outside. What now?', a: ['Go around', 'Continue, the alert height is passed', 'Wait for the call "RETARD"', 'Switch off one autopilot'], c: 0, why: 'Below the alert height only single, harmless failures are hidden from you. This light is not one of them.' } },
  { t: 'A wrong radio height', s: '25 ft can be too much',
    set: { f: 'ra', fh: 180, act: false, cmp: 'norm', ra: true, from: ['h100', -2], view: 'td', rate: 0.5 }, labels: ['Wrong height', 'Normal flare'],
    b: `<p>Radio altimeter 1 reads 25 ft too high. If the autopilot believes it, the flare comes 25 ft too late. The blue aircraft flares at the right height.</p>
<ul><li>Touchdown with <b><span data-v="fpm"></span></b> instead of <b>160 ft/min</b>.</li><li>The second radio altimeter reveals the error: more than 15 ft apart and the AUTOLAND light comes on.</li><li>Amsterdam 2009: a Boeing 737 closed the thrust far too early because one radio altimeter read −8 ft.</li></ul>`,
    acts: [['act:0|from:h100,-2', 'Nobody reacts'], ['act:1|from:fault,-5', 'The crew reacts'], ['view:td', 'Touchdown'], ['view:pilot', 'Pilot'], ['view:sys', 'Systems']],
    x: 'The ground before the threshold also matters: slopes or valleys give a changing radio height. A runway must be approved for autoland.',
    q: { q: 'One radio altimeter reads too high in the flare. What would the autopilot do if nobody compared?', a: ['Flare too late and land hard', 'Flare too early and float', 'Go around by itself', 'Turn off the runway'], c: 0, why: 'It believes that there is still height left.' } },
  { t: 'Losing the signal', s: 'It depends on the height',
    set: { f: 'gs', fh: 60, from: ['fault', -5], view: 'side', rate: 1 }, labels: ['Failure', 'FLARE'],
    b: `<p>The transmitter of the glide path stops. Whether this matters depends only on the height.</p>
<ul><li>At <b>60 ft</b>: no warning. The glide path is no longer needed below 100 ft.</li><li>At <b>150 ft</b>: AUTOLAND light, go around.</li><li>The <b>localizer</b> is needed for longer: down to 15 ft a loss brings the light. Below that the aircraft carries on with its inertial reference.</li></ul>`,
    acts: [['f:gs|fh:60|from:fault,-5', 'Glide path at 60 ft'], ['f:gs|fh:150|from:fault,-5', 'Glide path at 150 ft'], ['f:loc|fh:60|from:fault,-5', 'Localizer at 60 ft'], ['f:loc|fh:10|from:fault,-7', 'Localizer at 10 ft'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'A320 family: glide path loss warns down to 100 ft, localizer loss down to 15 ft radio height.',
    q: { q: 'Which signal must be there longer during an autoland?', a: ['The localizer', 'The glide path', 'Both equally long', 'The outer marker'], c: 0, why: 'The flare follows the radio height, but the runway centre line comes from the localizer.' } },
  { t: 'No flare, no roll-out', s: 'Three words the crew must read',
    set: { f: 'flare', act: false, cmp: 'norm', from: ['h100', -2], view: 'td', rate: 0.5 }, labels: ['No flare', 'Normal flare'],
    b: `<p>LAND, FLARE, ROLL OUT: the pilot monitoring reads each word aloud. Here FLARE does not come, and nobody notices.</p>
<ul><li>Touchdown with <b><span data-v="fpm"></span></b>, far beyond a normal landing.</li><li>FLARE missing at 40 ft: <b>go around</b> at once. The wheels may touch the runway.</li><li>ROLL OUT missing after touchdown: <b>disconnect</b> and steer by hand.</li></ul>`,
    acts: [['f:flare|act:0|from:h100,-2|view:td', 'No FLARE'], ['f:flare|act:1|from:h100,-2|view:td', 'The crew goes around'], ['f:roll|act:0|from:td,-3|view:over', 'No ROLL OUT'], ['f:roll|act:1|from:td,-3|view:over', 'The pilot steers'], ['view:pilot', 'Pilot']],
    x: 'Every missing mode has a planned answer: LAND missing at 350 ft go around, FLARE missing go around, ROLL OUT missing take over by hand.',
    q: { q: 'After touchdown ROLL OUT is not displayed. What do you do?', a: ['Disconnect the autopilot and keep the centre line by hand', 'Go around in every case', 'Wait until 80 kt', 'Set full reverse and wait'], c: 0, why: 'Nobody steers any more. The aircraft turns into the wind.' } },

  { g: 'Weather, runway and rules' },
  { t: 'How much must you see?', s: 'CAT I, II and III',
    set: { rvr: 75, from: ['h200', -3], view: 'pilot', rate: 1 }, labels: [],
    b: `<p>Look outside with an RVR of <b><span data-v="rvr"></span></b>. How many lights do you see, and when?</p>
<ul><li><b>CAT I</b>: DH 200 ft, RVR 550 m.</li><li><b>CAT II</b>: DH below 200 to 100 ft, RVR 300 m.</li><li><b>CAT III</b> with DH 100 to 50 ft: RVR 175 m.</li><li><b>CAT III</b> without DH, fail-operational with roll-out: RVR <b>75 m</b>. The first thing you surely see is the runway under you.</li></ul>`,
    acts: [['rvr:75|from:h200,-3', '75 m'], ['rvr:175|from:h200,-3', '175 m'], ['rvr:300|from:h200,-3', '300 m'], ['rvr:550|from:h200,-3', '550 m'], ['view:pilot', 'Pilot']],
    x: 'CAT III needs an automatic landing (or a certified head-up system). RVR limits come from system and DH: 175 m, 125 m and 75 m. Older books split CAT III into A, B and C.',
    q: { q: 'Which RVR is the lowest for CAT III with a fail-operational system and roll-out?', a: ['75 m', '200 m', '300 m', '550 m'], c: 0, why: 'Less would be too little to roll and to leave the runway safely.' } },
  { t: 'One autopilot, too little sight', s: 'The minima follow the system',
    set: { arch: 'single', rvr: 100, from: ['h1000', -8], view: 'side', rate: 1 }, labels: ['Go-around', 'DH 50 ft'],
    b: `<p>The aircraft can do CAT 3 SINGLE today: DH 50 ft, RVR at least 175 m in this model. The tower reports <b><span data-v="rvr"></span></b>.</p>
<ul><li>Not enough: the approach must not continue below 1,000 ft. This is the <b>approach ban</b>.</li><li>With 200 m it may continue. At 50 ft the pilot must see enough, otherwise go around.</li><li>With CAT 3 DUAL even 100 m would be enough.</li></ul>`,
    acts: [['arch:single|rvr:100|dh:0|from:h1000,-8|view:side', 'SINGLE, 100 m'], ['arch:single|rvr:200|dh:1|from:h200,-4|view:pilot', 'SINGLE, 200 m'], ['arch:dual|rvr:100|dh:0|from:h200,-4|view:pilot', 'DUAL, 100 m'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'Approach ban: below 1,000 ft above the aerodrome the approach continues only if the controlling RVR is at or above the minimum. If it falls below later, the approach may continue to the DH.',
    q: { q: 'CAT 3 SINGLE is displayed, RVR 100 m. The minimum for it is 175 m. You are at 1,500 ft. What now?', a: ['Do not continue below 1,000 ft', 'Continue to 50 ft and look', 'Land with a flight director', 'Continue, RVR is only advice'], c: 0, why: 'The approach ban works at 1,000 ft above the aerodrome.' } },
  { t: 'A bent localizer', s: 'Munich 2011',
    set: { f: 'bend', fh: 50, act: false, rvr: 600, cmp: 'norm', from: ['fault', -8], view: 'over', rate: 1 }, labels: ['Departing aircraft', 'Bent localizer', 'Straight'],
    b: `<p>Another aircraft takes off and flies over the localizer antenna. Its metal bends the beam, and the autopilot follows the bend. Distance from the centre line: <b><span data-v="ym"></span></b>.</p>
<ul><li>Munich 2011: a Boeing 777 made an automatic landing in CAT I weather. A departing aircraft disturbed the localizer. The 777 touched down banked, left the runway and crossed it again.</li><li>TOGA did not work after touchdown, and the autopilot stayed engaged.</li><li>The remedy: <b>disconnect</b> the autopilot and steer.</li></ul>`,
    acts: [['act:0|from:fault,-8', 'Autopilot stays on'], ['act:1|from:fault,-8', 'The crew acts'], ['fh:180|act:1|from:fault,-8', 'Bend at 180 ft'], ['view:over', 'Overview'], ['view:chase', 'Behind'], ['view:top', 'Map']],
    x: 'Aircraft and vehicles near the antennas disturb the ILS. With low visibility procedures in force the critical and sensitive areas are kept free. On a clear day they are not.',
    q: { q: 'You want to practise an autoland in good weather. What is different from CAT III weather?', a: ['The ILS sensitive areas are not protected', 'The glide path is steeper', 'The autopilot has no flare', 'The localizer has less power'], c: 0, why: 'Traffic may bend the beam at any time. Tell ATC and keep your hands and feet ready.' } },
  { t: 'What the aerodrome must do', s: 'Lights, protection, power',
    set: { night: true, rvr: 350, from: ['h200', -7], view: 'pilot', rate: 1 }, labels: ['Localizer antenna', 'Glide path antenna'],
    b: `<p>An autoland needs a partner on the ground. Follow the lights at night: red rows beside the approach line, white bars in the touchdown zone, and a light every 15 m on the centre line.</p>
<ul><li><b>Low visibility procedures</b> (LVP): more distance between aircraft, protected ILS areas, holding points further back.</li><li>Standby power that takes over at once, and RVR measured at three places.</li><li>The centre line turns red and white 900 m before the end, all red for the last 300 m.</li></ul>`,
    acts: [['view:pilot|from:h200,-7', 'Pilot'], ['view:over|from:h200,-7', 'Overview'], ['view:td|from:h100,-3', 'Touchdown'], ['from:td,0|view:pilot', 'Roll-out']],
    x: 'For CAT II and III: approved runway, protected ILS, CAT II/III lighting, RVR reports, LVP in force. The operator needs an approval (SPA.LVO) and the crew the training.',
    q: { q: 'Who tells the crew that the ILS is protected for a CAT III approach?', a: ['ATC or ATIS: low visibility procedures in force', 'The landing capability on the display', 'The colour of the PAPI', 'The radio altimeter'], c: 0, why: 'The aircraft cannot know whether someone stands in front of the antenna.' } },
  { t: 'Who does what', s: 'A calm landing in the fog',
    set: { rvr: 75, from: ['h1000', -3], view: 'pilot', rate: 2 }, labels: [],
    b: `<p>Put it all together. RVR 75 m, CAT 3 DUAL, no DH. Fly along and check each word on the display.</p>
<ul><li><b>1,000 ft</b>: RVR good enough, stable, capability unchanged.</li><li><b>350 ft</b>: LAND. <b>100 ft</b>: alert height, no failure.</li><li><b>40 ft</b>: FLARE. <b>10 ft</b>: levers to idle.</li><li><b>Touchdown</b>: ROLL OUT, spoilers, reversers, braking.</li><li><b>Taxi speed</b>: autopilots off. Only now is the landing over.</li></ul>`,
    acts: [['from:h1000,-3|rate:2', 'From 1,000 ft'], ['from:h100,-3|rate:1', 'From 100 ft'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind'], ['view:sys', 'Systems']],
    x: 'The crew monitors, the machine flies. Both pilots know in advance which failure means go-around, which means take over and which can be ignored.',
    q: { q: 'Which three words does the pilot monitoring expect on an A320 below 400 ft?', a: ['LAND, FLARE, ROLL OUT', 'LOC, G/S, ALT', 'SRS, NAV, CLB', 'OPEN, DES, IDLE'], c: 0, why: 'Each at its height. If one is missing, the crew acts.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
// Im Bild «Systems» gelten eigene Beschriftungen, auch wenn die Lektion sonst andere zeigt
for (const l of lessonItems) if (l.labels.length && l.acts.some(b => b[0].includes('view:sys'))) l.labels = [...new Set(l.labels.concat(['Autopilot 1', 'Autopilot 2', 'Radio altimeters', 'ILS receivers', 'Elevator', 'Rudder']))];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'autoland', open: setupLesson, act, isActive: lesActive, after: () => lesAfter() }); }
const mTxt = m => { const a = Math.abs(m); return a < 0.5 ? 'on the centre line' : (a < 100 ? a.toFixed(a < 10 ? 1 : 0) : fmt(a)) + ' m ' + (m > 0 ? 'right' : 'left'); };
const memo = {}; const once = (k, f) => memo[k] || (memo[k] = f());
function lesVal(k) {
  const a = S.ac, o = FL.o, r = result(FL), s = scatStat(), W_ = v => 'calculating …';
  switch (k) {
    case 'ym': return mTxt(yOf(a)); case 'cap': return CAPS[a.cap].n; case 'ra': return fmt(a.ft - THR_FT) + ' ft'; case 'vs': return fmt(Math.max(0, Math.round(-a.vs / 10) * 10)) + ' ft/min'; case 'spd': return Math.round(a.kt) + ' kt'; case 'n1': return Math.round(a.n1 * 100) + ' %';
    case 'fpm': return r.k === 'ga' ? 'no landing, go-around' : fmt(r.fpm) + ' ft/min'; case 'crab': return Math.abs(w180(a.hdg - 270)).toFixed(1) + '°'; case 'rvr': return o.rvr + ' m';
    case 'lossmono': return once('lm', () => result(fly({ arch: 'mono', f: 'ap1', fh: 300, act: true })).loss) + ' ft'; case 'nobfpm': return fmt(once('nf', () => result(fly({ arch: 'single', f: 'ap1', act: false })).fpm)) + ' ft/min';
    case 'scn': return s ? s.n + '' : W_(); case 'sclo': return s ? fmt(s.lo) + ' m' : W_(); case 'schi': return s ? fmt(s.hi) + ' m' : W_(); case 'scy': return s ? s.y.toFixed(0) + ' m' : W_();
  }
  return '';
}
function lesAfter() { if (!FL || !S.ac) return; $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) {
  if (k < 0) return;
  const s = lessonItems[k].set || {}; quizOff(); trainOff(); Object.assign(S, DEF); const nt = !!s.night;
  for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  setNight(nt); startAt(...(s.from || ['go', 0])); go(s.view || 'over'); syncUi();
}
function setNight(n) { if (S.night === n) return; S.night = n; applyTheme(); }
// Startpunkt: Marke plus Sekunden. Marken stehen in FL.P
function startAt(ph, dt) {
  S.from = [ph, dt || 0]; callT = 0; S.hold = 0; if (S.mode !== 'show') return;
  flight(); const p = FL.P[ph] === undefined ? (FL.P.h100 ?? FL.P.ga ?? 0) : FL.P[ph]; S.t = clamp(p + (dt || 0), 0, flEnd() - 1); S.evT = S.t; acUpdate(); placeAc(-1);
}
// Knöpfe: «Schlüssel:Wert», mehrere mit | getrennt. view und from haben eigene Regeln
const NUM = { fh: 1, hw: 1, cw: 1, rvr: 1, rate: 1 }, BOOL = { act: 1, box: 1, mon: 1, ah: 1, dh: 1, ra: 1, beam: 1 };
const valOf = (k, v) => (NUM[k] ? +v : BOOL[k] ? v === '1' : v);
const REFLY = ['arch', 'f', 'fh', 'act', 'hw', 'cw', 'rvr', 'cmp'];
function act(code) {
  let re = false, vw = null, fr = null;
  for (const c of code.split('|')) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') vw = v; else if (k === 'from') { const [p, d] = v.split(','); fr = [p, +d]; } else { S[k] = valOf(k, v); if (k === 'f' && !code.includes('fh:')) S.fh = null; if (REFLY.includes(k)) re = true; } }
  if (vw && !fr && !re && !code.includes('|')) { go(vw); S.play = true; syncUi(); return; }
  if (fr) startAt(...fr); else if (re) startAt(...S.from); if (vw || fr || re) go(vw || S.view); S.play = true; syncUi();
}
function lesActive(code) { const L = code.split('|'); return L.every(c => { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'from') return L.length > 1 && S.from.join() === v.split(',').map((q, j) => (j ? +q : q)).join(); return S[k] === valOf(k, v); }); }
