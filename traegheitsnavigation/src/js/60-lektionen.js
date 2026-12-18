// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Ort, Ansicht, Bewegung, Ausrichtung oder Flug ein.
// Inhalt nach EASA-Lernzielen 062 (Inertial navigation) und 022 (Inertial reference system). Lehrwerte gerundet.
// Werte, die vom Bild abhängen, stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'Inside the IRS' },
  { t: 'A navigator in a box', s: 'No signal from outside',
    set: { place: 'unit', view: 'all', cover: true, mot: 'still' },
    labels: ['ADIRU'],
    b: `<p>This is an <b>ADIRU</b>, an air data and inertial reference unit. An A321neo carries <b>three</b> of them in the avionics bay below the cockpit.</p>
<ul><li>The inertial part (IRS) measures every <b>rotation</b> and every <b>acceleration</b> of the aircraft.</li><li>From these alone it computes attitude, true heading, ground speed, track, wind and position.</li><li>It needs no radio, no satellite and no magnetic field. Nothing can jam it, but its errors slowly grow.</li></ul>`,
    acts: [['cover:0', 'Open the case'], ['cover:1', 'Close the case'], ['view:rlg', 'Laser gyro'], ['view:acc', 'Accelerometers']],
    x: 'IRS = self-contained dead reckoning: no external signals, so it cannot be jammed or spoofed, but the position error grows with time (unbounded).',
    q: { q: 'Which statement about an IRS is correct?', a: ['It needs no external signals', 'It needs GNSS to find its position', 'It is aligned with the magnetic field', 'Its position error stays constant'], c: 0, why: 'An IRS works only with its own gyros and accelerometers. Its position error grows with time.' } },
  { t: 'Six sensors', s: 'Three gyros, three accelerometers',
    set: { place: 'unit', view: 'all', axes: true, mot: 'roll', rate: 20 },
    labels: ['Laser gyros', 'Accelerometers'],
    b: `<p>Inside the front block sit <b>three ring laser gyros</b> and <b>three accelerometers</b>, one of each for every axis:</p>
<ul><li><b>Roll</b> (red, along the fuselage), <b>pitch</b> (green, along the wings) and <b>yaw</b> (blue, up and down).</li><li>The gyros measure how fast the aircraft turns about each axis.</li><li>The accelerometers measure how hard it is pushed along each axis.</li><li>The computer cards at the back turn these six numbers into navigation.</li></ul>`,
    acts: [['mot:roll', 'Roll'], ['mot:pitch', 'Pitch'], ['mot:yaw', 'Yaw'], ['mot:still', 'Hold still']],
    x: 'Three gyros + three accelerometers on three mutually perpendicular axes. Gyros: angular rate (attitude, heading). Accelerometers: linear acceleration (velocity, position).',
    q: { q: 'How many accelerometers does an IRS need for navigation in three dimensions?', a: ['Three', 'One', 'Two', 'Six'], c: 0, why: 'One for each of the three perpendicular axes.' } },
  { t: 'The ring laser gyro', s: 'Two beams in a glass triangle',
    set: { place: 'unit', view: 'rlg', mot: 'yaw', rate: 20, dither: true },
    labels: ['Laser beams', 'Detector'],
    b: `<p>A ring laser gyro is a triangle of glass ceramic with a laser path inside. Two beams run round it at the same time, one <b>clockwise</b>, one <b>anticlockwise</b>. Mirrors in the corners turn them.</p>
<ul><li>When the gyro turns, the beam running with the turn has a slightly longer path than the other (<b>Sagnac effect</b>).</li><li>The two beams then have slightly different frequencies. Mixed at the <b>detector</b>, they form fringes that move.</li><li>Each fringe that passes is one count: about <b><span data-v="arcs"></span></b> of rotation. Now: <b><span data-v="hz"></span></b>.</li><li>No moving parts spin. That is why laser gyros are so reliable.</li></ul>`,
    acts: [['rate:2', '2°/s'], ['rate:20', '20°/s'], ['rate:60', '60°/s'], ['mot:still', 'Stop']],
    x: 'RLG: two counter-rotating laser beams, frequency difference proportional to rotation rate (Sagnac). Output = rate; integrated it gives the angle. No spinning mass, no gimbal, very short warm-up.',
    q: { q: 'In a ring laser gyro, rotation is detected by…', a: ['a frequency difference between two counter-rotating beams', 'the precession of a spinning rotor', 'a pendulous mass', 'the magnetic field'], c: 0, why: 'Rotation lengthens one beam path and shortens the other. The beat frequency at the detector is proportional to the rate.' } },
  { t: 'Lock-in and dither', s: 'Why the gyro is shaken',
    set: { place: 'unit', view: 'rlg', mot: 'yaw', rate: 0.02, dither: false },
    labels: ['Dither wheel', 'Detector'],
    b: `<p>At very low rates the two beams <b>lock together</b> on one frequency: the gyro shows <b>no rotation</b> at all. This is <b>lock-in</b>.</p>
<ul><li>The unit now turns at <b><span data-v="rate"></span></b>, but the gyro reads <b><span data-v="meas"></span></b>. The fringes stand still.</li><li>Switch on the <b>dither</b>: a piezo motor in the centre shakes the triangle a few hundred times a second by a few arc-seconds.</li><li>The gyro is then almost never in the lock-in band, and the shaking itself is taken out by the computer.</li></ul>`,
    acts: [['dither:1', 'Dither on'], ['dither:0', 'Dither off'], ['rate:0.02', 'Very slow'], ['rate:2', '2°/s']],
    x: 'Lock-in: at low input rates the two frequencies lock and the output is zero. Cure: mechanical dither (piezo, small fast oscillation). Earth rate (15°/h = 0.004°/s) lies deep inside the lock-in band, so dither is essential.',
    q: { q: 'Why is a ring laser gyro dithered?', a: ['To prevent lock-in at low rotation rates', 'To keep the gas mixed', 'To warm up the laser faster', 'To cancel the Schuler oscillation'], c: 0, why: 'Dither keeps the gyro out of the lock-in band, where the two beams would lock and show no rotation.' } },
  { t: 'Accelerometers', s: 'A mass on a hinge',
    set: { place: 'unit', view: 'acc', mot: 'push', cover: false },
    labels: ['Accelerometers'],
    b: `<p>Each accelerometer holds a small <b>proof mass</b> on a hinge. When the unit is pushed, the mass lags behind. Coils pull it back to the middle; the current needed is the measurement.</p>
<ul><li>The front one (along the fuselage) sees the push: <b><span data-v="ax"></span></b>.</li><li>The vertical one reads <b>1 g</b> even at rest: an accelerometer cannot tell gravity from acceleration.</li><li>The IRS takes gravity away, then <b>integrates</b> once for velocity and again for distance flown.</li></ul>`,
    acts: [['mot:push', 'Push and stop'], ['mot:still', 'Hold still'], ['view:all', 'Whole unit']],
    x: 'Accelerometer: force-rebalance pendulous mass. First integration → velocity, second integration → distance. Gravity must be removed, so the IRS must know the local vertical very precisely.',
    q: { q: 'To get distance, the IRS integrates the accelerometer output…', a: ['twice', 'once', 'three times', 'not at all'], c: 0, why: 'Acceleration integrated once gives velocity, integrated again gives distance.' } },
  { t: 'Strapdown', s: 'The platform lives in the computer',
    set: { place: 'unit', view: 'gim', mot: 'roll', rate: 25, gimbal: true, vplat: true, axes: true },
    labels: ['Gimballed platform', 'Computed platform'],
    b: `<p>Older systems held the sensors on a <b>gimballed platform</b>, kept level and pointing north by motors. You see it behind: the rings turn, the platform stays.</p>
<ul><li>A modern IRS is <b>strapdown</b>: the sensors are fixed to the case and turn with the aircraft.</li><li>The computer works out attitude from the gyros and keeps a <b>computed platform</b> (blue) level and pointing north.</li><li>It corrects for the Earth's turning (15°/h) and for flying over the curved Earth (<b>transport rate</b>, ground speed / Earth radius).</li></ul>`,
    acts: [['mot:roll', 'Roll'], ['mot:yaw', 'Yaw'], ['gim:0', 'Hide the gimbal'], ['gim:1', 'Show the gimbal']],
    x: 'Strapdown: no gimbals, sensors fixed to the airframe, a mathematical (analytic) platform. Corrections: earth rate 15.04°/h and transport rate (GS / R). Fewer moving parts, faster alignment, higher reliability.',
    q: { q: 'In a strapdown IRS, the sensors are…', a: ['fixed to the aircraft structure', 'held level by gimbals', 'turned towards north by a motor', 'stabilised by a spinning rotor'], c: 0, why: 'Strapdown means fixed to the case. The platform is computed, not built.' } },
  { g: 'Alignment at the gate' },
  { t: 'Switching on', s: 'The ADIRS panel',
    set: { place: 'gate', view: 'apron', ir: 'off', at: 0 },
    labels: ['IRS platform'],
    b: `<p>Before the flight, the crew turns the three <b>IR mode selectors</b> on the overhead ADIRS panel from <b>OFF</b> to <b>NAV</b>.</p>
<ul><li>Each IR tests itself, then the <b>ALIGN</b> light comes on and stays on while it aligns.</li><li>The computed platform above the avionics bay starts tilted and turned the wrong way. Alignment fixes both.</li><li>From now on the aircraft must <b>not move</b>. Loading and boarding are fine.</li></ul>`,
    acts: [['ir:nav', 'All three to NAV'], ['ir:off', 'All OFF'], ['view:plat', 'Platform'], ['view:apron', 'Apron']],
    x: 'IR selector OFF/NAV/ATT. NAV starts the alignment (ALIGN light on, steady). The aircraft must remain stationary until alignment is complete.',
    q: { q: 'What does the steady ALIGN light on the ADIRS panel show?', a: ['The IR is aligning', 'The IR has failed', 'The IR is on battery', 'The IR is in ATT mode'], c: 0, why: 'ALIGN steady = alignment in progress. It goes out when the IR is aligned and the position has been entered. Flashing means a problem.' } },
  { t: 'Levelling', s: 'Gravity shows which way is down',
    set: { place: 'gate', view: 'plat', ir: 'nav', at: 15, arate: 10, er: false },
    labels: ['Gravity', 'IRS platform'],
    b: `<p>At rest the only thing the accelerometers feel is <b>gravity</b>. Where it points is the local vertical.</p>
<ul><li>The IRS turns its computed platform until the horizontal accelerometers read zero: the platform is <b>level</b>.</li><li>Tilt now: <b><span data-v="tilt"></span></b> (drawn larger than real).</li><li>This takes well under a minute. Finding north takes much longer.</li></ul>`,
    acts: [['t:0', 'Switched on'], ['t:40', 'Levelled'], ['view:apron', 'Apron'], ['view:plat', 'Platform']],
    x: 'Levelling (coarse then fine) uses the accelerometers sensing gravity. A tilt of the computed vertical would make gravity appear as a horizontal acceleration.',
    q: { q: 'During alignment, the IRS finds the local vertical by…', a: ['sensing gravity with the accelerometers', 'sensing the Earth\'s rotation with the gyros', 'the position entered by the crew', 'the magnetic dip'], c: 0, why: 'At rest, the accelerometers measure only gravity, which defines the vertical.' } },
  { t: 'Gyrocompassing', s: 'The Earth\'s turn points north',
    set: { place: 'gate', view: 'plat', ir: 'nav', at: 180, arate: 30, er: true },
    labels: ['Earth rate', 'True north'],
    b: `<p>The Earth turns <b>15.04° per hour</b> about its axis. The gyros feel this even at the gate. The magenta arrow is parallel to the Earth's axis.</p>
<ul><li>Its <b>horizontal part</b> (amber, <b><span data-v="ern"></span></b>) always points to <b>true north</b>.</li><li>Its <b>vertical part</b> (teal) is <b><span data-v="erup"></span></b>.</li><li>The IRS turns its platform until the north arrow lines up with the horizontal part. North error now: <b><span data-v="az"></span></b>.</li></ul>`,
    acts: [['t:180', 'Start'], ['t:500', 'Later'], ['view:earth', 'Small Earth'], ['view:plat', 'Platform']],
    x: 'Gyrocompassing: the horizontal component of earth rate (15.04° × cos lat per hour) defines true north. IRS heading is therefore TRUE heading; magnetic heading uses a stored variation model.',
    q: { q: 'The IRS finds true north during alignment by sensing…', a: ['the horizontal component of earth rate', 'the vertical component of earth rate', 'the Earth\'s magnetic field', 'gravity'], c: 0, why: 'The horizontal part of the Earth\'s rotation points along the meridian to true north.' } },
  { t: 'Latitude from earth rate', s: 'The angle of the arrow',
    set: { place: 'gate', view: 'earth', ir: 'nav', at: 560, er: true, erAlways: true },
    labels: ['Earth axis', 'Earth rate'],
    b: `<p>The tilt of the earth-rate arrow above the horizon is the <b>latitude</b>. The small Earth shows why: its axis points the same way.</p>
<ul><li>tan latitude = vertical part / horizontal part. Here: <b><span data-v="erup"></span></b> / <b><span data-v="ern"></span></b> → <b><span data-v="lat"></span></b>.</li><li>At the equator the arrow lies flat (all horizontal). At the pole it stands up (all vertical, no north).</li><li><b>Longitude</b> cannot be found this way: the Earth turns the same everywhere along a parallel.</li></ul>`,
    acts: [['apt:sin', 'Singapore 1° N'], ['apt:zrh', 'Zürich 47° N'], ['apt:tos', 'Tromsø 70° N'], ['view:plat', 'Platform']],
    x: 'The IRS computes latitude from the ratio of the vertical to horizontal earth-rate components and compares it with the entered latitude. It cannot determine longitude; this must be entered.',
    q: { q: 'Which position value can the IRS NOT determine by itself during alignment?', a: ['Longitude', 'Latitude', 'True north', 'The local vertical'], c: 0, why: 'Earth rate gives latitude and north, gravity gives the vertical. Longitude must be entered by the crew.' } },
  { t: 'Enter the position', s: 'And do not move',
    set: { place: 'gate', view: 'apron', ir: 'nav', at: 540, pos: null, arate: 30 },
    labels: ['IRS platform'],
    b: `<p>The crew enters the <b>present position</b> (gate coordinates) on the FMS, usually at the start of the alignment.</p>
<ul><li>The IRS compares the entered <b>latitude</b> with its own. If they disagree, <b>ALIGN flashes</b>: check and enter again.</li><li>Without a position, ALIGN also flashes at the end: the IRS knows north but not where it is.</li><li>If the aircraft <b>moves</b> (pushback too early), the alignment is lost and must start again.</li></ul>`,
    acts: [['pos:ok', 'Enter position'], ['pos:bad', 'Wrong latitude'], ['move', 'Move the aircraft'], ['t:540', 'Back to 9 min']],
    x: 'Position entry: latitude is cross-checked against the computed value (excessive difference → flashing ALIGN). Longitude is accepted as entered. Any movement during alignment → realign.',
    q: { q: 'ALIGN flashes after the alignment time. A likely cause is…', a: ['no or a wrong present position entered', 'the IR is in ATT mode', 'GNSS is not available', 'the APU is running'], c: 0, why: 'A flashing ALIGN light means an alignment fault, typically a missing or wrong position entry, or aircraft movement.' } },
  { t: 'Latitude limits', s: 'Slower towards the poles',
    set: { place: 'gate', view: 'earth', ir: 'nav', at: 0, apt: 'tos', er: true, erAlways: true, arate: 60, pos: 'ok' },
    labels: ['Earth rate'],
    b: `<p>The further from the equator, the <b>smaller the horizontal part</b> of earth rate, and the harder it is to find north.</p>
<ul><li>Alignment time here: about <b><span data-v="atime"></span></b>. Boeing quotes 5 to 17 minutes depending on latitude, Airbus about 10 minutes in mid latitudes.</li><li>Beyond about <b>78°</b> the horizontal part is too small: a normal alignment is <b>not possible</b>.</li><li>At the ice camp at 85° N the IR shows a fault.</li></ul>`,
    acts: [['apt:sin', 'Singapore'], ['apt:zrh', 'Zürich'], ['apt:tos', 'Tromsø'], ['apt:pol', '85° N']],
    x: 'Alignment time increases with latitude (horizontal earth rate ∝ cos lat). Typically ~10 min at mid latitudes; no normal alignment above about 78° N/S.',
    q: { q: 'Why does IRS alignment take longer at high latitudes?', a: ['The horizontal component of earth rate is smaller', 'Gravity is weaker', 'It is colder there', 'The magnetic field is steeper'], c: 0, why: 'Horizontal earth rate = 15.04° × cos latitude per hour: it shrinks towards the poles, so finding north takes longer.' } },
  { t: 'ATT mode', s: 'Attitude only',
    set: { place: 'gate', view: 'plat', ir: 'att', at: 0, arate: 10 },
    labels: ['IRS platform'],
    b: `<p><b>ATT</b> is the back-up mode, for example after the NAV alignment was lost in flight.</p>
<ul><li>The IR only <b>levels</b> (about 30 s, in flight with wings level and constant speed).</li><li>It gives <b>attitude</b>. Heading must be <b>entered by hand</b> and checked against the standby compass, because it drifts.</li><li>No position, no ground speed, no wind: NAV cannot be restored in flight.</li></ul>`,
    acts: [['ir:att', 'ATT'], ['ir:nav', 'NAV'], ['t:0', 'Start again']],
    x: 'ATT mode: attitude only (and heading after manual entry). Level alignment ~30 s, can be done in flight. No navigation data. Full NAV alignment only on the ground.',
    q: { q: 'An IR in ATT mode provides…', a: ['attitude, and heading only after manual entry', 'full navigation data', 'position only', 'ground speed and wind'], c: 0, why: 'ATT gives attitude; heading must be set manually and updated. No navigation.' } },
  { g: 'In flight' },
  { t: 'Navigation by integration', s: 'Zürich to New York on IRS',
    set: { place: 'globe', view: 'route', ft: 0, err: 'all', show: [1, 1, 1], mix: true, gnss: false, exag: 40, frate: 600 },
    labels: ['True position', 'MIX IRS'],
    b: `<p>Our A321neo LR flies <b>Zürich – New York</b>, 3,400 NM in about 7.4 hours, here on IRS only. White is the true position, the coloured dots are IRS 1, 2 and 3, the blue ring their average.</p>
<ul><li>Every tiny sensor error is integrated again and again. The computed positions slowly <b>walk away</b> from the truth.</li><li>Now: MIX IRS <b><span data-v="mix"></span></b> off after <b><span data-v="ft"></span></b>. Errors are drawn ×<span data-v="exag"></span>.</li><li>The chart shows the error of each IRS over the whole flight.</li></ul>`,
    acts: [['t:0', 'Take-off'], ['t:3.7', 'Mid-Atlantic'], ['t:7.4', 'Arrival'], ['view:follow', 'Follow']],
    x: 'IRS errors accumulate with time (unbounded): typical modern IRS about 1 NM/h, older units up to 2 NM/h. Accuracy depends on time since alignment, not on distance flown.',
    q: { q: 'The IRS position error mainly depends on…', a: ['the time since alignment', 'the distance flown', 'the altitude', 'the number of turns'], c: 0, why: 'Sensor errors are integrated over time, so the error grows with flight time.' } },
  { t: 'Schuler oscillation', s: 'A pendulum as long as the Earth\'s radius',
    set: { place: 'globe', view: 'side', ft: 0, err: 'bias', show: [0, 0, 0], mix: true, gnss: false, exag: 100, vert: true, frate: 600 },
    labels: ['Earth centre', 'True position'],
    b: `<p>Imagine a pendulum hanging from the aircraft to the <b>centre of the Earth</b>. It would always point straight down, however the aircraft accelerates. Its period is <b><span data-v="sch"></span></b>.</p>
<ul><li>The IRS behaves the same way: it keeps its computed vertical pointing to the Earth's centre (<b>Schuler tuning</b>).</li><li>An accelerometer error or a small tilt then makes the position <b>swing</b> back and forth every 84.4 minutes, but it does <b>not grow</b>.</li><li>The blue line is the vertical through the computed position, the white one through the true position.</li></ul>`,
    acts: [['t:0', 'Take-off'], ['t:0.7', '42 min'], ['t:1.41', '84 min'], ['t:2.11', '127 min']],
    x: 'Schuler period = 2π √(R/g) = 84.4 min. Accelerometer errors and platform tilt give a bounded oscillation of position and ground speed with this period.',
    q: { q: 'The Schuler period of an IRS is about…', a: ['84.4 minutes', '24 hours', '15 minutes', '12 hours'], c: 0, why: 'A pendulum with the length of the Earth\'s radius: 2π √(R/g) = 84.4 minutes.' } },
  { t: 'Gyro drift', s: 'The error that grows',
    set: { place: 'globe', view: 'route', ft: 0, err: 'drift', show: [1, 1, 1], mix: false, gnss: false, exag: 40, vert: false },
    labels: ['True position'],
    b: `<p>A gyro that drifts by only a hundredth of a degree per hour slowly turns the computed vertical and north. The position error then <b>grows</b> with every hour, with the Schuler swing on top.</p>
<ul><li>After <b><span data-v="ft"></span></b>: IRS 1 is <b><span data-v="e1"></span></b> off.</li><li>At the gate in New York the crew can read the <b>drift rate</b>: error / flight time = <b><span data-v="rate1"></span></b>.</li><li>Operators set a limit for this check (for example 2 NM per hour); above it the unit is reported.</li></ul>`,
    acts: [['t:2', '2 h'], ['t:5', '5 h'], ['t:7.4', 'At the gate'], ['view:follow', 'Follow']],
    x: 'Gyro drift is the main cause of the growing (unbounded) position error. Residual or drift rate check after flight: radial error / time in NAV.',
    q: { q: 'After 8 hours the IRS position at the gate is 8 NM off. The drift rate is…', a: ['1 NM/h', '8 NM/h', '64 NM/h', '0.5 NM/h'], c: 0, why: 'Drift rate = 8 NM / 8 h = 1 NM/h.' } },
  { t: 'Three IRS and MIX IRS', s: 'Better together',
    set: { place: 'globe', view: 'follow', ft: 5, err: 'all', show: [1, 1, 1], mix: true, gnss: false, exag: 40 },
    labels: ['MIX IRS'],
    b: `<p>Each IRS has its own small errors, so they drift in <b>different directions</b>. The FMS uses their average, the <b>MIX IRS</b> position.</p>
<ul><li>Now: IRS 1 <b><span data-v="e1"></span></b>, IRS 2 <b><span data-v="e2"></span></b>, IRS 3 <b><span data-v="e3"></span></b>, MIX <b><span data-v="mix"></span></b>.</li><li>If one IRS disagrees too much with the others, the FMS leaves it out and warns the crew.</li><li>Over land the FMS also updates with radio (DME/DME, VOR/DME).</li></ul>`,
    acts: [['t:2', '2 h'], ['t:5', '5 h'], ['t:7.4', 'Arrival'], ['view:route', 'Whole route']],
    x: 'FMS position: weighted mix of the IRS positions, updated by GNSS and radio aids (DME/DME best, then VOR/DME). Three IRS allow a faulty one to be detected and excluded.',
    q: { q: 'Why does the FMS use a mix of three IRS positions?', a: ['The independent errors partly cancel', 'Each IRS covers one axis', 'To align faster', 'To find longitude'], c: 0, why: 'The three units drift independently; their average is usually better, and a bad one can be found.' } },
  { t: 'Hybrid with GNSS', s: 'The best of both',
    set: { place: 'globe', view: 'follow', ft: 3, err: 'all', show: [0, 0, 0], mix: true, gnss: true, irsAlso: true, outage: false, exag: 40 },
    labels: ['GNSS/IRS'],
    b: `<p>Today the IRS is <b>mixed with GNSS</b> (hybrid GPIRS). The green ring stays on the true position.</p>
<ul><li><b>GNSS</b> gives a position that does not drift, but it can be lost or jammed and its velocity is noisy.</li><li>The <b>IRS</b> gives smooth attitude and velocity and keeps working when GNSS is gone.</li><li>The computer also <b>learns</b> the IRS errors from GNSS and keeps correcting them.</li></ul>`,
    acts: [['gnss:1', 'GNSS on'], ['gnss:0', 'GNSS off'], ['t:7.4', 'Arrival'], ['view:route', 'Whole route']],
    x: 'Hybrid GNSS/IRS (e.g. GPIRS, Kalman filter): GNSS bounds the long-term IRS error; IRS provides attitude, smooth velocity, integrity monitoring and coasting during GNSS outages.',
    q: { q: 'In a hybrid GNSS/IRS system, the main benefit of GNSS is…', a: ['it stops the IRS error growing over time', 'it provides attitude', 'it aligns the IRS in flight', 'it replaces the air data'], c: 0, why: 'GNSS position does not drift, so it bounds the long-term IRS error.' } },
  { t: 'GNSS outage', s: 'The IRS coasts',
    set: { place: 'globe', view: 'follow', ft: 2.6, err: 'all', show: [0, 0, 0], mix: true, gnss: true, irsAlso: true, outage: true, exag: 100, frate: 600 },
    labels: ['GNSS/IRS'],
    b: `<p>Over the Atlantic GNSS is lost for two hours (amber band in the chart).</p>
<ul><li>The hybrid position now runs on the IRS alone, but with the errors it has <b>learnt</b>: it drifts far less than the raw IRS.</li><li>Now: hybrid <b><span data-v="hyb"></span></b>, raw MIX IRS <b><span data-v="mix"></span></b>.</li><li>When GNSS returns, the position is pulled back at once.</li></ul>`,
    acts: [['t:2.6', 'Before'], ['t:4.9', 'End of outage'], ['t:5.5', 'GNSS back'], ['out:0', 'No outage']],
    x: 'During GNSS outages a calibrated IRS (coasting) keeps the position within a much smaller error than a free IRS. This is how RNP can be kept for a limited time without GNSS.',
    q: { q: 'GNSS is lost for 30 minutes. A hybrid GNSS/IRS position…', a: ['continues on the calibrated IRS with small error growth', 'is lost immediately', 'freezes at the last position', 'switches to ATT mode'], c: 0, why: 'The IRS coasts with the errors learnt from GNSS, so the position stays good for a while.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'traegheitsnavigation', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
function lesVal(k) {
  const a = apt(), er = earthRate(a.lat), st = AL.st, kk = errK(), f = S.ft;
  switch (k) {
    case 'arcs': return rlgArcsec().toFixed(1) + '″';
    case 'hz': return S.mot === 'still' ? 'no rotation' : Math.round(rlgHz(U.meas)).toLocaleString('en-US') + ' counts per second';
    case 'rate': return S.rate < 0.1 ? S.rate.toFixed(2) + '°/s (' + Math.round(S.rate * 3600) + '°/h)' : S.rate + '°/s';
    case 'meas': return U.meas === 0 && S.mot !== 'still' ? '0 (locked)' : (U.meas < 0.1 ? U.meas.toFixed(2) : U.meas.toFixed(1)) + '°/s';
    case 'ax': return (U.ax / 9.81 * 100).toFixed(0) === '0' ? '0 g' : (U.ax / 9.81).toFixed(2) + ' g';
    case 'tilt': return st ? st.tilt.toFixed(1) + '°' : '–';
    case 'az': return st ? (st.ph === 'gyro' || st.done ? st.az.toFixed(0) + '°' : 'not yet') : '–';
    case 'ern': return er.n.toFixed(1) + '°/h';
    case 'erup': return er.up.toFixed(1) + '°/h';
    case 'lat': return latS(a.lat);
    case 'atime': { const m = alignMin(a.lat); return m === null ? 'not possible' : Math.round(m) + ' minutes'; }
    case 'sch': return schulerMin().toFixed(1) + ' minutes';
    case 'ft': return hm(f) + ' h';
    case 'exag': return String(S.exag);
    case 'mix': return nm(mixErr(f, kk).r);
    case 'hyb': return nm(hybErr(f, kk, S.outage ? OUTAGE : null).r);
    case 'e1': return nm(irsErr(0, f, kk).r); case 'e2': return nm(irsErr(1, f, kk).r); case 'e3': return nm(irsErr(2, f, kk).r);
    case 'rate1': return f > 0.2 ? driftRate(irsErr(0, f, kk).r, f).toFixed(1) + ' NM/h' : '–';
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
const DEF = () => ({ mot: 'still', rate: 20, dither: true, cover: false, gimbal: false, axes: false, vplat: false,
  apt: 'zrh', at: 0, pos: null, moved: 0, er: true, erAlways: false, mini: true, arate: 30,
  ft: 0, err: 'all', show: [true, true, true], mix: true, gnss: false, irsAlso: false, outage: false, exag: 40, vert: false, frate: 600, play: true });
function setupLesson(k) {
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  quizOff();
  Object.assign(S, DEF());
  for (const n in s) if (n !== 'place' && n !== 'view' && n !== 'ir' && n !== 'pos' && n !== 'show') S[n] = s[n];
  if (s.show) S.show = s.show.map(Boolean);
  S.ir = [0, 1, 2].map(() => s.ir || (s.place === 'gate' ? 'nav' : 'off'));
  if (s.pos === 'ok') S.pos = apt().lat; else S.pos = null;
  if (s.place === 'gate' && s.pos === undefined && s.at > 0) S.pos = apt().lat;
  U.t = 0; U.ang = 0;
  setPlace(s.place || 'unit', s.view);
  syncUi();
}
// Knöpfe: «view:…», «mot:…», «rate:n», «dither:0|1», «cover:0|1», «gim:0|1», «ir:off|nav|att», «t:n» (Sekunden am Gate, Stunden im Flug),
// «apt:…», «pos:ok|bad», «move», «gnss:0|1», «out:0|1», «tab:…»
function act(c) {
  if (c === 'move') { if (irMode() !== 'off') { S.moved = 3; S.at = 0; } changed(); syncUi(); return; }
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 'mot') { S.mot = v; U.t = 0; U.ang = 0; }
  else if (k === 'rate') { S.rate = n; if (S.mot === 'still') S.mot = 'yaw'; }
  else if (k === 'dither') S.dither = !!n;
  else if (k === 'cover') S.cover = !!n;
  else if (k === 'gim') S.gimbal = !!n;
  else if (k === 'ir') { S.ir = [v, v, v]; S.at = 0; S.moved = 0; }
  else if (k === 't') { if (S.place === 'gate') { S.at = n; S.moved = 0; } else if (S.place === 'globe') S.ft = n; }
  else if (k === 'apt') { S.apt = v; S.at = 0; S.moved = 0; if (S.pos !== null) S.pos = apt().lat; }
  else if (k === 'pos') { S.pos = v === 'ok' ? apt().lat : apt().lat + 6; }
  else if (k === 'gnss') S.gnss = !!n;
  else if (k === 'out') S.outage = !!n;
  S.play = true; changed(); syncUi();
}
function lesActive(c) {
  if (c === 'move') return S.moved > 0;
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'view') return S.view === v;
  if (k === 'mot') return S.mot === v;
  if (k === 'rate') return S.mot !== 'still' && Math.abs(S.rate - n) < 1e-6;
  if (k === 'dither') return S.dither === !!n;
  if (k === 'cover') return S.cover === !!n;
  if (k === 'gim') return S.gimbal === !!n;
  if (k === 'ir') return S.ir.every(m => m === v);
  if (k === 'apt') return S.apt === v;
  if (k === 'pos') return S.pos !== null && (v === 'ok' ? Math.abs(S.pos - apt().lat) < 1e-6 : Math.abs(S.pos - apt().lat) > 1);
  if (k === 'gnss') return S.gnss === !!n;
  if (k === 'out') return S.outage === !!n;
  return false;
}
