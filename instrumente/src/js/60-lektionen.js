// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Lage, Zeit und Ansicht ein.
const LESSONS = [
  { g: 'Pitot-static instruments' },
  { t: 'Pitot pressure and static pressure', s: 'Two holes feed three instruments',
    set: { mode: 'pitot', fault: 'none', t: 2, view: 'all' },
    b: `<p>The <b>pitot tube</b> points into the airflow. The air is stopped in it, so it feels the <b>total pressure</b> (also called pitot pressure): the static pressure plus the dynamic pressure of the moving air.</p>
<ul><li>The <b>static port</b> sits flush on the side of the fuselage and feels only the <b>static pressure</b> of the air around the aircraft. There is usually one on each side, to balance errors in sideslip.</li><li><b>Dynamic pressure</b> = total − static = ½ ρ V². The airspeed indicator measures it.</li><li>The <b>altimeter</b> and the <b>vertical speed indicator</b> need static pressure only.</li><li>The <b>drain hole</b> lets water out of the pitot tube. A heater keeps the tube free of ice.</li></ul>`,
    acts: [['view:pitot', 'Show the pitot tube'], ['view:static', 'Show the static port'], ['view:inst', 'Show the instruments']],
    x: 'Total (pitot) pressure = static pressure + dynamic pressure. The ASI uses pitot and static, the altimeter and the VSI use static pressure only.',
    q: { q: 'Which instruments are connected to the pitot tube?', a: ['Only the airspeed indicator', 'The airspeed indicator and the altimeter', 'All three: ASI, altimeter and VSI', 'Only the vertical speed indicator'], c: 0, why: 'Only the ASI needs the total pressure from the pitot tube. Altimeter and VSI work with static pressure alone.' } },
  { t: 'Airspeed indicator', s: 'A capsule that feels the dynamic pressure',
    set: { mode: 'pitot', fault: 'none', t: 54, view: 'inst' },
    b: `<p>Inside the ASI is a thin, corrugated <b>capsule</b>. The pitot pressure goes into the capsule, the static pressure fills the case around it.</p>
<ul><li>The static pressure acts inside and outside: it cancels. What is left pushes the capsule open: the <b>dynamic pressure</b>.</li><li>More speed, more dynamic pressure, the capsule opens wider and turns the needle through a small linkage.</li><li>Watch the orange capsule when the aircraft speeds up from 140 to 170 kt.</li><li>The scale is calibrated for the standard sea-level density: the needle shows <b>IAS</b>, not TAS.</li></ul>`,
    acts: [['t:54', 'Watch the speed-up'], ['view:inst', 'Look at the instruments'], ['view:asi', 'Close-up of the ASI']],
    x: 'ASI: pitot pressure into the capsule, static pressure into the case. The capsule moves with the dynamic pressure (½ ρ V²). Calibrated to ISA sea-level density.',
    q: { q: 'In the airspeed indicator, where does the static pressure go?', a: ['Into the case around the capsule', 'Into the capsule', 'Into the capsule and the case', 'Nowhere: the ASI needs pitot pressure only'], c: 0, why: 'Pitot pressure goes into the capsule, static pressure into the sealed case. The difference, the dynamic pressure, moves the capsule.' } },
  { t: 'Altimeter', s: 'Sealed capsules that grow as you climb',
    set: { mode: 'pitot', fault: 'none', t: 14, view: 'alt' },
    b: `<p>The altimeter is a barometer. Its <b>aneroid capsules</b> are almost empty of air and sealed; a spring keeps them from collapsing. The case is connected to the static port.</p>
<ul><li>Climb: the static pressure falls, the capsules <b>expand</b>, the needles turn clockwise.</li><li>Descend: the pressure rises, the capsules are pressed together.</li><li>The scale follows the standard atmosphere. The subscale (here 1013 hPa) sets the reference pressure.</li><li>Errors: pressure error (wrong setting), temperature error, instrument error, position error of the static port, and lag.</li><li>Flying from high to low pressure or into colder air, the aircraft is <b>lower than indicated</b>: "from high to low, look out below".</li></ul>`,
    acts: [['t:14', 'Watch the climb'], ['t:69', 'Watch the descent'], ['view:alt', 'Close-up of the altimeter']],
    x: 'Altimeter: sealed (evacuated) aneroid capsules in a case at static pressure. In colder than ISA air or flying towards lower pressure the true altitude is lower than indicated.',
    q: { q: 'The aircraft climbs. What happens inside the altimeter?', a: ['The static pressure in the case falls and the aneroid capsules expand', 'The capsules fill with static air and expand', 'Pitot pressure presses the capsules together', 'The case pressure rises and the capsules shrink'], c: 0, why: 'The capsules are sealed. With falling static pressure in the case they expand, and the linkage turns the needles to a higher altitude.' } },
  { t: 'Vertical speed indicator', s: 'A capsule and a calibrated leak',
    set: { mode: 'pitot', fault: 'none', t: 13, view: 'vsi' },
    b: `<p>The VSI compares the static pressure <b>now</b> with the static pressure of a few seconds ago.</p>
<ul><li>Static pressure goes straight into the <b>capsule</b>, and into the <b>case through a metering unit</b>, a calibrated leak.</li><li>In a climb the pressure in the capsule falls at once, the case follows only slowly through the leak: the capsule is squeezed, the needle shows UP.</li><li>In steady climb the difference stays constant: the needle shows the rate.</li><li>The VSI <b>lags</b> a few seconds behind. An IVSI (instantaneous VSI) adds small accelerometer pistons (dashpots) to remove most of the lag.</li></ul>`,
    acts: [['t:13', 'Watch the start of the climb'], ['t:68', 'Watch the start of the descent'], ['view:vsi', 'Close-up of the VSI']],
    x: 'VSI: static pressure directly into the capsule and through a metering unit (calibrated leak) into the case. The pressure difference is proportional to the rate of climb or descent. It lags; the IVSI reduces the lag.',
    q: { q: 'What causes the lag of a VSI?', a: ['The metering unit lets the case pressure follow only slowly', 'The pitot pressure reaches the capsule late', 'The aneroid capsule is sealed', 'The static port is too small'], c: 0, why: 'The calibrated leak delays the case pressure on purpose. That delay creates the pressure difference, but also makes the needle lag when the rate changes.' } },
  { t: 'Pitot tube iced, drain open', s: 'The airspeed falls to zero',
    set: { mode: 'pitot', fault: 'pitotDrain', t: 7, view: 'all' },
    b: `<p>Ice closes the front of the pitot tube, but the <b>drain hole stays open</b>.</p>
<ul><li>The trapped air escapes through the drain hole until the pitot line has only <b>static pressure</b>.</li><li>Pitot and static are now the same: the ASI drops to <b>zero</b>.</li><li>The altimeter and the VSI are not affected: they use the static port.</li><li>Prevention: pitot heat ON before flight into visible moisture.</li></ul>`,
    acts: [['t:7', 'Watch the ice form'], ['view:pitot', 'Close-up of the pitot tube'], ['tab:pitot', 'Compare true and indicated']],
    x: 'Pitot tube blocked, drain hole open: the ASI reads zero (or drops slowly towards zero). Altimeter and VSI still read correctly.',
    q: { q: 'Ice blocks the pitot tube, the drain hole stays open. What does the ASI show?', a: ['It drops to zero', 'It freezes at the last value', 'It over-reads in a climb', 'It reads correctly'], c: 0, why: 'Through the open drain hole the pitot line loses its total pressure until only static pressure is left. No dynamic pressure, no airspeed.' } },
  { t: 'Pitot tube and drain blocked', s: 'The ASI turns into an altimeter',
    set: { mode: 'pitot', fault: 'pitotAll', t: 9, view: 'inst' },
    b: `<p>Now ice closes the pitot tube <b>and</b> the drain hole. The air in the pitot line is trapped.</p>
<ul><li>In level flight the ASI freezes. It does not react when the aircraft speeds up or slows down.</li><li>In a <b>climb</b> the static pressure in the case falls, the trapped capsule pressure stays: the ASI <b>over-reads</b>.</li><li>In a <b>descent</b> it <b>under-reads</b>.</li><li>Danger: in a climb with a rising airspeed the pilot pulls up further and gets close to a stall.</li></ul>`,
    acts: [['t:9', 'Watch from before the ice'], ['t:54', 'Speed-up: the needle stays'], ['t:69', 'Watch the descent'], ['tab:pitot', 'Compare true and indicated']],
    x: 'Pitot tube and drain blocked: the ASI acts like an altimeter. It over-reads in a climb, under-reads in a descent, and does not respond to speed changes.',
    q: { q: 'Pitot tube and drain hole are blocked by ice. The aircraft climbs at constant IAS. What does the ASI show?', a: ['An increasing speed: it over-reads', 'A decreasing speed: it under-reads', 'Zero', 'The correct speed'], c: 0, why: 'The pressure in the capsule is trapped, the static pressure in the case falls with height. The difference grows: the ASI shows more and more speed.' } },
  { t: 'Static port blocked', s: 'Altimeter stuck, VSI at zero, ASI wrong',
    set: { mode: 'pitot', fault: 'static', t: 9, view: 'all' },
    b: `<p>Ice or a forgotten cover closes the <b>static port</b>. The static line keeps the pressure of the moment it was blocked.</p>
<ul><li><b>Altimeter</b>: freezes at the altitude where the port was blocked.</li><li><b>VSI</b>: the pressure does not change any more, it returns to <b>zero</b>.</li><li><b>ASI</b>: the case keeps the old static pressure. In a <b>climb</b> it is too high, the ASI <b>under-reads</b>; in a <b>descent</b> it <b>over-reads</b>.</li><li>Under-reading in a climb can lead to too high a speed, over-reading in a descent to a stall on approach.</li></ul>`,
    acts: [['t:9', 'Watch from before the blockage'], ['t:40', 'In the climb'], ['t:95', 'In the descent'], ['view:static', 'Close-up of the static port']],
    x: 'Static port blocked: altimeter frozen, VSI zero, ASI under-reads in a climb and over-reads in a descent.',
    q: { q: 'The static source is blocked during a descent. What does the ASI do?', a: ['It over-reads', 'It under-reads', 'It reads zero', 'It reads correctly'], c: 0, why: 'The trapped static pressure in the case is lower than the real static pressure lower down. Pitot minus this low pressure gives too much: the ASI over-reads.' } },
  { t: 'Alternate static source', s: 'Air from the cabin: everything reads a little high',
    set: { mode: 'pitot', fault: 'alt', t: 9, view: 'static' },
    b: `<p>With a blocked static port the pilot opens the <b>alternate static source</b>. In an unpressurised aircraft it takes static pressure from inside the cabin.</p>
<ul><li>The air flowing round the fuselage makes the cabin pressure a little <b>lower</b> than outside.</li><li><b>Altimeter</b> reads slightly <b>high</b>, <b>ASI</b> reads slightly <b>high</b>.</li><li>The <b>VSI</b> jumps up for a moment when the valve is opened, then shows the rate correctly again.</li><li>The flight manual gives corrections for the alternate static source.</li></ul>`,
    acts: [['t:9', 'Watch the switch to the cabin'], ['view:inst', 'Look at the instruments'], ['tab:pitot', 'Compare true and indicated']],
    x: 'Alternate static source in an unpressurised cabin: lower pressure, so altimeter and ASI read high and the VSI shows a momentary climb.',
    q: { q: 'The pilot selects the alternate static source inside an unpressurised cabin. What happens?', a: ['Altimeter and ASI read slightly high, the VSI briefly shows a climb', 'Altimeter and ASI read slightly low, the VSI briefly shows a descent', 'Only the VSI changes', 'Nothing changes'], c: 0, why: 'Cabin pressure is a little lower than the outside static pressure. Lower static pressure means a higher altitude, a higher airspeed, and for a moment a climb on the VSI.' } },
  { g: 'Gyroscopic instruments' },
  { t: 'Rigidity in space', s: 'A spinning rotor keeps its direction',
    set: { mode: 'gyro', gy: 'rigid', spin: 1, t: 2, view: 'all' },
    b: `<p>A fast-spinning rotor keeps its spin axis pointing in the same direction in space: <b>rigidity</b> (gyroscopic inertia). The gimbals let the base turn around it.</p>
<ul><li>The stand tilts and turns, the magenta spin axis stays on the grey line.</li><li>Switch the rotor off: now it simply turns with the stand.</li><li>Rigidity grows with the <b>mass</b> of the rotor, with mass far from the centre (<b>radius</b>, a heavy rim) and with the <b>speed</b> of rotation.</li><li>Each gimbal gives one degree of freedom. Attitude and heading indicator have two gimbals, the turn indicator one.</li></ul>`,
    acts: [['spin:1', 'Rotor spinning'], ['spin:0', 'Rotor stopped'], ['view:front', 'View from the front']],
    x: 'Rigidity of a gyro increases with rotor mass, with mass concentrated at the rim (radius) and with rotor speed (rpm).',
    q: { q: 'How can the rigidity of a gyroscope be increased?', a: ['Higher rotor speed and more mass at the rim', 'Lower rotor speed and a lighter rotor', 'A smaller rotor with the mass near the axle', 'More gimbals'], c: 0, why: 'Rigidity depends on the angular momentum: moment of inertia (mass and how far it is from the axle) times speed.' } },
  { t: 'Precession', s: 'Push here, it moves 90° further on',
    set: { mode: 'gyro', gy: 'prec', spin: 1, t: 1, view: 'all' },
    b: `<p>Push the top of the spinning rotor. It does not tilt where you push: the force acts as if it were applied <b>90° later in the direction of rotation</b>. The spin axis turns sideways: <b>precession</b>.</p>
<ul><li>Red: where the force is applied. Green: where it takes effect.</li><li>Stop the rotor and push again: now it simply tilts.</li><li>Rate of precession = applied torque ÷ angular momentum: a faster rotor precesses more slowly.</li><li>Precession is useful in the turn indicator. Unwanted precession from friction in the gimbals is <b>real wander</b>.</li></ul>`,
    acts: [['spin:1', 'Push the spinning rotor'], ['spin:0', 'Push the stopped rotor'], ['view:above', 'View from above']],
    x: 'Precession: a force on the rim of a gyro acts 90° further in the direction of rotation. Precession rate is proportional to the torque and inversely proportional to the rotor speed.',
    q: { q: 'A force is applied to the rim of a spinning gyro. Where does it take effect?', a: ['90° further round in the direction of rotation', 'At the point where it is applied', '90° against the direction of rotation', '180° opposite'], c: 0, why: 'That is the rule of precession: the applied force acts at a point 90° further on in the direction the rotor spins.' } },
  { t: 'Attitude indicator', s: 'An earth gyro with its axis vertical',
    set: { mode: 'gyro', gy: 'ai', t: 1, view: 'all' },
    b: `<p>The attitude indicator (artificial horizon) uses a gyro with its <b>spin axis vertical</b>, an <b>earth gyro</b>. It has two gimbals, for roll and pitch.</p>
<ul><li>The aircraft banks and pitches, the rotor stays upright. The horizon bar is linked to the gyro, the little aircraft symbol to the case.</li><li>An erection system keeps the axis vertical: pendulous vanes in air-driven gyros, torque motors in electric ones.</li><li>Errors: during a long acceleration (take-off) many attitude indicators show a slight false nose-up; turns cause small roll and pitch errors.</li></ul>`,
    acts: [['t:1', 'Watch the turns and the pitch-up'], ['view:behind', 'View from behind'], ['tab:gyro', 'Show the instrument']],
    x: 'Attitude indicator: earth gyro, spin axis vertical, two degrees of freedom (two gimbals), kept vertical by an erection system.',
    q: { q: 'What kind of gyro is used in an attitude indicator?', a: ['An earth gyro with a vertical spin axis', 'A tied gyro with a horizontal spin axis', 'A rate gyro with one gimbal', 'A space gyro with no erection'], c: 0, why: 'The attitude indicator needs a reference to the true vertical: an earth gyro with its spin axis kept vertical.' } },
  { t: 'Heading indicator', s: 'A tied gyro with its axis horizontal',
    set: { mode: 'gyro', gy: 'di', t: 1, view: 'above' },
    b: `<p>The heading indicator (directional gyro, DI) uses a gyro with a <b>horizontal spin axis</b>. It is <b>tied</b> to the local horizontal and has two gimbals.</p>
<ul><li>The aircraft turns round the gyro; the card is linked to the gyro and shows the heading.</li><li>It does not find north by itself: align it with the magnetic compass before flight and <b>every 10 to 15 minutes</b>, in straight and level flight.</li><li>It does not have the compass errors in turns and accelerations, which is why pilots turn with the DI.</li><li>Errors: <b>drift</b> (wander), see the next lesson.</li></ul>`,
    acts: [['t:1', 'Watch the turns'], ['view:behind', 'View from behind'], ['tab:gyro', 'Show the instrument']],
    x: 'Heading indicator: tied gyro, horizontal spin axis, two gimbals. Align with the magnetic compass about every 15 minutes.',
    q: { q: 'Why must the heading indicator be aligned with the magnetic compass regularly?', a: ['Because the gyro drifts and has no north reference of its own', 'Because it shows turning errors', 'Because it has acceleration errors on east and west', 'Because its card is magnetic'], c: 0, why: 'The DI only keeps a direction. Real and apparent drift slowly change it, so it is reset to the compass about every 15 minutes.' } },
  { t: 'Drift with the Earth rotation', s: '15° × sin(latitude) per hour',
    set: { mode: 'gyro', gy: 'earth', lat: 47, t: 0, view: 'all' },
    b: `<p>The gyro keeps its direction <b>in space</b>. The Earth turns below it by 15° per hour. Seen on the ground, the gyro seems to turn: <b>apparent drift</b> (earth rate).</p>
<ul><li>Apparent drift = <b>15° × sin(latitude)</b> per hour: 0 at the equator, 15°/h at the poles, about 11°/h at 47° N.</li><li>In the northern hemisphere the gyro drifts clockwise: the heading indicator <b>reads too low</b> as time goes on. In the south it is the other way round.</li><li>A <b>latitude nut</b> makes the gyro precess the other way to cancel it, set for one latitude.</li><li>Flying east or west adds <b>transport wander</b>. Friction and imbalance give <b>real wander</b>.</li></ul>`,
    acts: [['lat:47', 'At 47° N'], ['lat:90', 'At the North Pole'], ['lat:0', 'At the equator'], ['lat:-47', 'At 47° S']],
    x: 'Apparent drift (earth rate) = 15° × sin(latitude) per hour. In the northern hemisphere an uncorrected DI under-reads with time.',
    q: { q: 'What is the apparent drift of an uncorrected directional gyro at 30° N?', a: ['7.5° per hour', '15° per hour', '13° per hour', '0° per hour'], c: 0, why: '15° × sin 30° = 15° × 0.5 = 7.5° per hour.' } },
  { t: 'Turn indicator', s: 'A rate gyro with one gimbal and springs',
    set: { mode: 'gyro', gy: 'turn', t: 1, view: 'all' },
    b: `<p>The turn indicator uses a <b>rate gyro</b>: the spin axis lies <b>across</b> the aircraft, in <b>one gimbal</b> that can tilt about the longitudinal axis. Springs hold the gimbal.</p>
<ul><li>When the aircraft turns, the yaw makes the rotor precess: the gimbal tilts against the springs. The faster the turn, the larger the tilt.</li><li><b>Rate one</b> = 3° per second = 360° in 2 minutes. Rate two = 6° per second.</li><li>The <b>turn coordinator</b> has its gimbal tilted about 30°, so it also senses roll and reacts earlier.</li><li>The ball below it shows slip and skid.</li></ul>`,
    acts: [['t:1', 'Straight, then rate one'], ['t:14', 'Rate two'], ['t:26', 'Rate one to the left'], ['tab:gyro', 'Show the instrument']],
    x: 'Turn indicator: rate gyro, one gimbal, spin axis horizontal across the aircraft, restrained by springs. Rate one turn = 3°/s (2 minutes for 360°).',
    q: { q: 'How long does a rate one turn through 360° take?', a: ['2 minutes', '1 minute', '3 minutes', '4 minutes'], c: 0, why: 'Rate one is 3° per second: 360° ÷ 3°/s = 120 s = 2 minutes.' } },
  { g: 'Magnetic compass' },
  { t: 'Dip: the field points down', s: 'H steers the compass, Z causes the errors',
    set: { mode: 'compass', cmp: 'accN', hemi: 'N', mlat: 45, t: 0, play: 0, view: 'earth' },
    b: `<p>The Earth's magnetic field points to magnetic north <b>and downwards</b> in the northern hemisphere. The angle below the horizontal is the <b>dip</b> or <b>inclination</b>.</p>
<ul><li>Dip is 0° at the magnetic equator and 90° at the magnetic poles. Around Zurich it is about 63°.</li><li>Only the horizontal part <b>H</b> turns the compass to north. Near the magnetic poles H becomes very small and the compass gets sluggish and useless.</li><li>The vertical part <b>Z</b> would pull the north end of the magnet down. The magnet system hangs <b>like a pendulum</b> below its pivot, so it stays almost level; a small tilt is left.</li><li>In the southern hemisphere the field points up: the south end is pulled down.</li></ul>`,
    acts: [['mlat:0', 'At the magnetic equator'], ['mlat:45', 'Dip about 63°'], ['mlat:75', 'Close to the magnetic pole'], ['view:compass', 'Look at the compass']],
    x: 'Dip (inclination) is 0° at the magnetic equator and 90° at the magnetic poles. The horizontal component H directs the compass; the vertical component Z causes the turning and acceleration errors.',
    q: { q: 'Where is the horizontal component H of the Earth field largest?', a: ['Near the magnetic equator', 'Near the magnetic poles', 'At 45° magnetic latitude', 'It is the same everywhere'], c: 0, why: 'At the magnetic equator the field is horizontal (dip 0°), so all of it is H. Near the poles it points almost straight down and H is very small.' } },
  { t: 'Acceleration errors', s: 'ANDS: accelerate north, decelerate south',
    set: { mode: 'compass', cmp: 'accE', hemi: 'N', mlat: 45, t: 2, view: 'compass' },
    b: `<p>The magnet system hangs below its pivot. When the aircraft speeds up, the low centre of gravity swings back. Now Z can twist the magnet.</p>
<ul><li>Northern hemisphere, on <b>east or west</b>: <b>accelerating</b> shows an apparent turn towards <b>north</b>, <b>decelerating</b> towards <b>south</b>. Memory aid: <b>ANDS</b>.</li><li>On <b>north and south</b> headings there is <b>no</b> acceleration error.</li><li>The error is largest on east and west and grows with the dip.</li><li>Southern hemisphere: the other way round.</li></ul>`,
    acts: [['cmp:accE', 'Speed up on east'], ['cmp:decE', 'Slow down on east'], ['cmp:accW', 'Speed up on west'], ['cmp:accN', 'Speed up on north']],
    x: 'Acceleration error (northern hemisphere): on east/west headings, accelerate = apparent turn north, decelerate = apparent turn south (ANDS). None on north/south headings. Reversed in the southern hemisphere.',
    q: { q: 'Northern hemisphere, heading 270°. The aircraft accelerates. What does the compass show?', a: ['An apparent turn towards north, the reading increases', 'An apparent turn towards south, the reading decreases', 'No change', 'An apparent turn towards north, the reading decreases'], c: 0, why: 'ANDS: accelerating shows a turn towards north. From 270° towards 360° the reading increases, for example to 280°.' } },
  { t: 'Turning errors', s: 'UNOS: undershoot north, overshoot south',
    set: { mode: 'compass', cmp: 'turnN', hemi: 'N', mlat: 45, t: 2, view: 'compass' },
    b: `<p>In a turn the centripetal acceleration swings the magnet system sideways, and Z twists it again.</p>
<ul><li>Northern hemisphere, <b>turning through north</b>: the compass <b>lags</b> behind the turn (at first it can even turn the wrong way). Roll out <b>before</b> the compass shows the heading: <b>undershoot north</b>.</li><li><b>Turning through south</b>: the compass <b>leads</b> the turn. Roll out <b>after</b> the compass shows the heading: <b>overshoot south</b>. Memory aid: <b>UNOS</b>.</li><li>Largest on north and south, nearly none on east and west. Liquid swirl adds to it.</li><li>Southern hemisphere: the other way round. Best practice: turn with the heading indicator.</li></ul>`,
    acts: [['cmp:turnN', 'Turn through north'], ['cmp:turnS', 'Turn through south'], ['hemi:S', 'Southern hemisphere'], ['hemi:N', 'Northern hemisphere']],
    x: 'Turning error (northern hemisphere): turning through north the compass lags (undershoot north), through south it leads (overshoot south) – UNOS. Largest on N/S headings, reversed in the southern hemisphere.',
    q: { q: 'Northern hemisphere: you turn right from 300° to 360° using the compass only. When do you roll out?', a: ['Before the compass shows 360°', 'After the compass shows 360°', 'Exactly when it shows 360°', 'After the compass has stopped swinging for 10 s'], c: 0, why: 'Turning through north the compass lags behind the real heading, so roll out early: undershoot north.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1;
function buildLessons() {
  let i = 0;
  $('#lessons').innerHTML = LESSONS.map(l => l.g ? `<p class="lgrp">${l.g}</p>` : (() => { const k = i++; return `<div class="lc" data-l="${k}"><button type="button" aria-expanded="false"><span class="n">${k + 1}</span><span><b>${l.t}</b><small>${l.s}</small></span></button><div class="lb">${l.b}${l.acts ? `<div class="acts">${l.acts.map(([v, n]) => `<button type="button" class="btn" data-go="${v}">${n}</button>`).join('')}</div>` : ''}${l.x ? `<div class="ar-exam"><b>Exam tip</b> ${l.x}</div>` : ''}${l.q ? `<div class="quiz"><p class="q">${l.q.q}</p>${l.q.a.map((a, j) => `<button type="button" data-j="${j}">${a}</button>`).join('')}<p class="why"></p></div>` : ''}</div></div>`; })()).join('');
  $$('.lc>button').forEach(b => b.addEventListener('click', () => { const k = +b.parentNode.dataset.l; openLesson(curLes === k ? -1 : k); }));
  $$('.lc [data-go]').forEach(b => b.addEventListener('click', () => act(b.dataset.go)));
  // Antworten gemischt anzeigen (die richtige ist im Text immer die erste)
  $$('.quiz').forEach((q, qi) => { const Q = lessonItems[+q.closest('.lc').dataset.l].q, bs = [...q.querySelectorAll('button')], why = q.querySelector('.why'), rot = (qi * 3 + 1) % bs.length;
    bs.slice(rot).concat(bs.slice(0, rot)).forEach(b => q.insertBefore(b, why));
    bs.forEach(b => b.addEventListener('click', () => { const j = +b.dataset.j;
      bs.forEach(x => { x.disabled = true; const jj = +x.dataset.j; if (jj === Q.c) x.classList.add('ok'); else if (jj === j) x.classList.add('bad'); });
      q.querySelector('.why').innerHTML = (j === Q.c ? '<b>Right.</b> ' : '<b>Not quite.</b> ') + Q.why; })); });
}
function openLesson(k) {
  curLes = k;
  $$('.lc').forEach(c => { const on = +c.dataset.l === k; c.classList.toggle('on', on); c.querySelector('button').setAttribute('aria-expanded', on); });
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  for (const n of ['fault', 'gy', 'lat', 'cmp', 'hemi', 'mlat']) if (s[n] !== undefined) S[n] = s[n];
  S.spin = s.spin === undefined ? true : !!s.spin;
  setMode(s.mode, s.t || 0, s.view || 'all');
  S.play = s.play !== 0; syncUi();
  if (s.tab) Rahmen.show(s.tab, false);
  const card = document.querySelector(`.lc[data-l="${k}"]`);
  if (card) requestAnimationFrame(() => card.scrollIntoView({ block: matchMedia('(max-width:820px)').matches ? 'start' : 'nearest', behavior: 'smooth' }));
}
// Knöpfe in den Lektionen
function act(g) {
  const [k, v] = g.split(':');
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 't') { setTime(+v); S.play = true; syncUi(); return; }
  if (k === 'spin') { S.spin = v === '1'; setTime(S.gy === 'prec' ? 1 : S.t); S.play = true; syncUi(); return; }
  if (k === 'lat') { S.lat = +v; setTime(0); S.play = true; syncUi(); return; }
  if (k === 'fault') { S.fault = v; setMode('pitot', 7, S.view); }
  else if (k === 'gy') { S.gy = v; setMode('gyro', 0, 'all'); }
  else if (k === 'cmp') { S.cmp = v; setMode('compass', 2, S.mode === 'compass' ? S.view : 'compass'); }
  else if (k === 'hemi') { S.hemi = v; setMode('compass', 2, S.view); }
  else if (k === 'mlat') { S.mlat = +v; setMode('compass', S.t, S.view); }
  S.play = true; syncUi();
}
