// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug oder Ort, Station, Felder und Ansicht ein. Inhalt nach
// EASA-Lernzielen 062 Radio Navigation und ICAO Annex 10 Band I Kap. 3.3. Zahlen aus dem Modell stehen als <span data-v="…"> im Text.
const LESSONS = [
  { g: 'Two signals' },
  { t: 'Flash and beam', s: 'The idea in one picture',
    set: { scn: 'orbit', obrg: 60, fld: 'both', view: 'over', rate: 6 }, labels: ['VOR WAL', 'A321neo', 'North'],
    b: `<p>Think of a lighthouse with two lamps. A <b>blue flash</b> goes out in all directions at the moment the <b>amber beam</b> points to magnetic north. Then the beam turns clockwise. Count the time from the flash until the beam hits you, and you know your direction from the station.</p>
<ul><li>Now the beam needs <b><span data-v="lag"></span></b> of a full turn to reach the A321neo. That is radial <b><span data-v="rad"></span></b>.</li><li>A real VOR turns <b>30 times per second</b>. Here one turn takes 6 seconds.</li><li>The beam is drawn much sharper than it is. You see the real shape in a moment.</li></ul>`,
    acts: [['ph:ref', 'Stop at the flash'], ['ph:var', 'Stop when the beam hits'], ['ph:run', 'Let it turn'], ['view:over', 'Overview'], ['view:top', 'Map']],
    x: 'A radial is a magnetic bearing FROM the station.',
    q: { q: 'The beam reaches you a quarter of a turn after the north flash. Where are you?', a: ['East of the station', 'West of the station', 'North of the station', 'South of the station'], c: 0, why: 'A quarter turn clockwise from magnetic north is radial 090.' } },
  { t: 'Phase is direction', s: 'What the receiver really compares',
    set: { scn: 'orbit', obrg: 80, fld: 'phase', view: 'top', rate: 12 }, labels: ['VOR WAL', 'A321neo', 'North'],
    b: `<p>There is no flash in the real signal. There are two smooth <b>30 Hz tones</b>. The <b>reference</b> is the same everywhere. The <b>variable</b> arrives later the further you are round the station. The delay, measured as an angle, is the <b>phase difference</b>.</p>
<ul><li>Phase difference now: <b><span data-v="phase"></span></b>. Radial: <b><span data-v="rad"></span></b>. Always the same number.</li><li>Each colour is one phase difference. Fly outward along a colour and nothing changes.</li><li>Distance does not matter. A VOR alone gives a line, not a position.</li></ul>`,
    acts: [['fld:phase', 'Phase colours'], ['fld:both', 'Flash and beam'], ['view:top', 'Map'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'Bearing by phase comparison. Phase difference 0° on magnetic north, 180° on radial 180.',
    q: { q: 'Two aircraft are 20 NM and 60 NM from a VOR on the same radial. Their phase differences are …', a: ['equal', 'in the ratio 1 : 3', 'opposite', 'different by 40°'], c: 0, why: 'Phase difference depends on direction only.' } },
  { t: 'The real beam is fat', s: 'A turning limaçon',
    set: { scn: 'probe', pbrg: 60, pnm: 4, pft: 5500, fld: 'none', body: true, view: 'over' }, labels: ['VOR WAL', 'A321neo', '30 % depth'],
    b: `<p>This body shows how strong the station radiates in each direction. It is not a narrow beam but a slightly off-centre shape, a <b>limaçon</b>. It turns clockwise at 30 revolutions per second.</p>
<ul><li>On its strong side you get more, on the other side less. So the strength at your antenna rises and falls 30 times per second: <b>amplitude modulation</b> with a depth of <b>30 %</b>.</li><li>You fly far too slowly to notice. The aircraft stands still, the signal turns.</li><li>Look at the amber curve in the display: its dot is at the top exactly when the strong side points at the A321neo.</li></ul>`,
    acts: [['ph:var', 'Strong side at you'], ['ph:run', 'Let it turn'], ['pbrg:60', 'Radial 060'], ['pbrg:180', 'Radial 180'], ['pbrg:300', 'Radial 300'], ['view:over', 'Overview'], ['view:top', 'Map']],
    x: 'Conventional VOR: the variable signal is 30 Hz AM, made by the rotating pattern.',
    q: { q: 'Why does the receiver see a 30 Hz tone from the rotating pattern?', a: ['The pattern turns 30 times per second', 'The carrier is 30 Hz', 'The aircraft flies through 30 beams', 'The station is switched on and off'], c: 0, why: 'One maximum per revolution, 30 revolutions per second.' } },
  { t: 'Two tones, no mix-up', s: 'AM and FM on one carrier',
    set: { scn: 'probe', pbrg: 60, pnm: 6, pft: 6000, fld: 'both', view: 'over', aux: 'spec' }, labels: ['VOR WAL', 'A321neo'],
    b: `<p>Both tones have 30 Hz. If both were sent the same way, they would melt into one. So the reference travels in a different way: it changes the <b>frequency</b> of a second tone at <b>9,960 Hz</b>, the subcarrier.</p>
<ul><li>Variable: 30 Hz <b>AM</b> of the carrier.</li><li>Reference: 30 Hz <b>FM</b> of the 9,960 Hz subcarrier, up and down by <b>480 Hz</b>.</li><li>9,960 Hz leaves room in between for the <b>ident</b> at 1,020 Hz and for voice, such as ATIS.</li></ul>`,
    acts: [['aux:spec', 'Spectrum'], ['aux:scope', 'Receiver'], ['fld:ref', 'Reference only'], ['fld:var', 'Variable only'], ['fld:both', 'Both']],
    x: 'Conventional VOR: reference = FM, variable = AM. The Doppler VOR swaps them.',
    q: { q: 'What is the 9,960 Hz subcarrier of a conventional VOR used for?', a: ['It carries the 30 Hz reference signal as FM', 'It carries the ident', 'It carries the variable signal as AM', 'It measures the distance'], c: 0, why: 'FM keeps the reference apart from the AM of the rotating pattern.' } },
  { t: 'Inside the receiver', s: 'From one wave to one number',
    set: { scn: 'orbit', obrg: 100, fld: 'both', view: 'over', rate: 12, aux: 'scope' }, labels: ['VOR WAL', 'A321neo'],
    b: `<p>The lower window follows the signal through the receiver. All of it arrives at one antenna on one frequency.</p>
<ul><li><b>Top:</b> the strength goes up and down. A filter takes out 30 Hz: the variable tone.</li><li><b>Middle:</b> the 9,960 Hz tone is packed more or less densely. That gives the second 30 Hz: the reference.</li><li><b>Bottom:</b> both tones on top of each other. Their shift is <b><span data-v="phase"></span></b>, so radial <b><span data-v="rad"></span></b>.</li><li>If a tone is missing or too weak, the <b>flag</b> shows.</li></ul>`,
    acts: [['ph:ref', 'Stop'], ['ph:run', 'Let it run'], ['aux:scope', 'Receiver'], ['aux:spec', 'Spectrum'], ['type:cvor', 'Conventional'], ['type:dvor', 'Doppler']],
    x: 'NAV flag: signal too weak, 30 Hz or 9,960 Hz component missing, station switched off, or receiver failure.',
    q: { q: 'Which failure does NOT make the VOR flag appear?', a: ['A wrong OBS setting', 'Loss of the 9,960 Hz signal', 'Too low a signal level', 'Station switched off by its monitor'], c: 0, why: 'The receiver cannot know which course you wanted. Check the OBS yourself.' } },
  { t: 'Which north?', s: 'Radials are magnetic, at the station',
    set: { scn: 'probe', pbrg: 0, pnm: 5, pft: 6000, fld: 'both', north: true, rad: false, view: 'top' }, labels: ['Magnetic north', 'True north', 'VOR WAL', 'A321neo'],
    b: `<p>The station is turned so that both tones are in phase on <b>magnetic</b> north. At Waldau the variation is 3° east, so radial 360 points 3° to the right of true north.</p>
<ul><li>To plot a radial on a chart use the variation <b>at the station</b>, not at your position.</li><li>Your compass is not involved at all. A wrong heading does not change the radial.</li><li>The magnetic field drifts, but a station is realigned only now and then. Then the published radials can differ from today's magnetic bearings.</li></ul>`,
    acts: [['pbrg:0', 'Radial 360'], ['pbrg:87', 'True 090'], ['phdg:0', 'Heading 360'], ['phdg:130', 'Heading 130'], ['view:top', 'Map']],
    x: 'VOR: variation at the station. NDB: variation at the aircraft, because the compass is part of the bearing.',
    q: { q: 'You measure true bearing 090° from a VOR on the chart. Variation is 3° E at the station and 1° W at your position. Which radial is it?', a: ['087', '093', '091', '089'], c: 0, why: 'Variation east: magnetic is less than true. 090 − 3 = 087.' } },
  { g: 'From phase to needle' },
  { t: 'Turning the OBS', s: 'You shift one tone',
    set: { scn: 'probe', pbrg: 60, pnm: 6, pft: 6000, obs: 40, crs: true, fld: 'none', view: 'top' }, labels: ['Selected course', 'VOR WAL', 'A321neo'],
    b: `<p>With the OBS knob you shift the reference tone inside the receiver. When it lines up with the variable tone, the needle is centred. The purple line is the course you selected: <b><span data-v="obs"></span></b>.</p>
<ul><li>You are on radial <b><span data-v="rad"></span></b>. The needle shows <b><span data-v="need"></span></b>.</li><li>One dot is <b>2°</b>. Five dots, full scale, is <b>10°</b> or more.</li><li>The needle can centre at two settings, 180° apart. TO/FROM tells them apart.</li></ul>`,
    acts: [['obs:40', 'OBS 040'], ['obs:56', 'OBS 056'], ['obs:60', 'OBS 060'], ['obs:64', 'OBS 064'], ['obs:240', 'OBS 240'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'VOR full scale: 10°. ILS localizer full scale: about 2.5°.',
    q: { q: 'OBS 060, FROM, needle two dots to the right. Which radial are you on?', a: ['056', '064', '236', '244'], c: 0, why: 'The course lies to the right, so you are 4° anticlockwise of radial 060.' } },
  { t: 'TO and FROM', s: 'Which half are you in?',
    set: { scn: 'radial', obs: 110, crs: true, fld: 'none', cone: false, view: 'over', rate: 12, t0: 90 }, labels: ['Selected course', 'VOR WAL', 'A321neo'],
    b: `<p>The dashed grey line through the station is at right angles to the selected course. On one side the display says <b>TO</b>, on the other <b>FROM</b>. The A321neo flies course 110 over the station. Now: <b><span data-v="tofr"></span></b>.</p>
<ul><li>TO: flying the selected course would bring you closer to the station.</li><li>FROM: it would take you away.</li><li>This works out from position and OBS only. <b>Heading plays no part.</b></li></ul>`,
    acts: [['scn:radial|t0:90', 'Fly over again'], ['scn:probe|pbrg:290|phdg:110', 'Before the station'], ['scn:probe|pbrg:290|phdg:290', 'Same place, heading west'], ['scn:probe|pbrg:20|phdg:110', 'Abeam'], ['scn:probe|pbrg:110|phdg:110', 'Behind the station'], ['view:top', 'Map']],
    x: 'If you fly the reciprocal of the OBS course, the needle works backwards (reverse sensing).',
    q: { q: 'Radial 290, heading 290, OBS 110. What does the display show?', a: ['TO, needle centred', 'FROM, needle centred', 'TO, full scale', 'Flag'], c: 0, why: 'Course 110 leads to the station from there. Heading is not used.' } },
  { t: 'A degree gets wider', s: 'The 1 in 60 rule',
    set: { scn: 'probe', pbrg: 64, pnm: 2, pft: 6000, obs: 60, crs: true, fld: 'none', view: 'top' }, labels: ['Selected course', 'VOR WAL', 'A321neo'],
    b: `<p>The needle shows an <b>angle</b>, not a distance. The A321neo is 4° off, two dots, at <b><span data-v="nm"></span></b>. That is <b><span data-v="off"></span></b> beside the course.</p>
<ul><li>At 60 NM one degree is about <b>1 NM</b>.</li><li>Close to the station the needle becomes nervous. Do not chase it, hold the heading.</li><li>Far out, a small deflection can hide a large error.</li></ul>`,
    acts: [['pnm:2', '2 NM'], ['pnm:4', '4 NM'], ['pnm:8', '8 NM'], ['view:top', 'Map'], ['view:chase', 'Behind']],
    x: 'Distance off (NM) = degrees × distance / 60.',
    q: { q: 'One and a half dots deflection, 40 NM from the VOR. How far off are you?', a: ['2 NM', '1 NM', '4 NM', '6 NM'], c: 0, why: '1.5 dots = 3°. 3 × 40 / 60 = 2 NM.' } },
  { g: 'The Doppler VOR' },
  { t: 'Two kinds of station', s: 'Look at them up close',
    set: { scn: 'probe', pbrg: 60, pnm: 6, pft: 6000, type: 'cvor', fld: 'both', view: 'stn', waves: false }, labels: ['Rotating field', '48 antennas', 'Central antenna', 'Counterpoise', 'Monitor antenna'],
    b: `<p>This is the <b><span data-v="type"></span></b>. Switch between the two.</p>
<ul><li><b>Conventional:</b> a small hut with a metal disc and one white cone. The antenna inside is electrically small, and its field is turned electronically.</li><li><b>Doppler:</b> a metal grid about <b>30 m</b> across, the counterpoise. On it stand about <b>48</b> antennas in a circle of <b>13.5 m</b> and one in the middle.</li><li>From the cockpit you cannot tell them apart. Both have the same frequencies and the same display.</li></ul>`,
    acts: [['type:cvor', 'Conventional'], ['type:dvor', 'Doppler'], ['waves:1', 'Show waves'], ['waves:0', 'Hide waves'], ['view:stn', 'Station'], ['view:over', 'Overview']],
    x: 'DVOR = Doppler VOR. Charts normally do not show the difference.',
    q: { q: 'How do you recognise a Doppler VOR on the ground?', a: ['A large circle of small antennas on a raised metal grid', 'A turning dish', 'A single tall mast', 'Two antennas beside the runway'], c: 0, why: 'About 48 antennas on a circle of roughly 13.5 m, plus one in the centre.' } },
  { t: 'An antenna that runs in circles', s: 'Without moving anything',
    set: { scn: 'probe', pbrg: 60, pnm: 6, pft: 6000, type: 'dvor', fld: 'none', waves: true, aux: 'dop', view: 'stn' }, labels: ['Upper sideband', 'Lower sideband', 'Central antenna'],
    b: `<p>The antennas in the circle are fed one after the other. For the receiver it looks as if one antenna ran round the circle <b>30 times per second</b>. When it runs towards you the frequency rises (<b>green</b>), when it runs away it falls (<b>amber</b>).</p>
<ul><li>You know this from a passing ambulance: the Doppler effect.</li><li>At the A321neo the 9,960 Hz tone swings by <b>±<span data-v="dev"></span> Hz</b>.</li><li>The opposite antenna sends the other sideband at the same time. That keeps the signal even.</li><li>The waves are drawn with the effect about 80,000 times too strong. You could not see it otherwise.</li></ul>`,
    acts: [['ph:ref', 'Stop'], ['ph:run', 'Let it run'], ['pbrg:60', 'Radial 060'], ['pbrg:150', 'Radial 150'], ['pbrg:240', 'Radial 240'], ['view:stn', 'Station']],
    x: 'DVOR: the variable signal is FM, created by the Doppler effect of the simulated antenna rotation.',
    q: { q: 'What creates the frequency modulation of the variable signal in a DVOR?', a: ['The apparent circular movement of the antenna', 'The movement of the aircraft', 'A tone generator in the hut', 'Reflections from the ground'], c: 0, why: 'Switching from antenna to antenna simulates a moving source.' } },
  { t: 'Why 13.5 metres?', s: 'Speed makes the frequency',
    set: { scn: 'probe', pbrg: 60, pnm: 6, pft: 6000, type: 'dvor', fld: 'none', waves: true, aux: 'dop', view: 'stn' }, labels: ['Upper sideband', 'Central antenna'],
    b: `<p>Every VOR receiver expects a swing of <b>480 Hz</b>. The Doppler shift is speed divided by wavelength. The apparent speed is the length of the circle times 30.</p>
<ul><li>Diameter <b><span data-v="dia"></span></b>: apparent speed <b><span data-v="speed"></span></b>, swing <b>±<span data-v="dev"></span> Hz</b>.</li><li>Only one size fits. At 113.4 MHz the wavelength is 2.64 m and the circle has to be about <b>13.5 m</b>.</li><li>That makes the antenna about five wavelengths wide. This size is also the secret of its accuracy.</li></ul>`,
    acts: [['dia:5', '5 m'], ['dia:9', '9 m'], ['dia:' + RING_D, '13.5 m'], ['dia:20', '20 m'], ['view:stn', 'Station']],
    x: 'You do not need to calculate it. Remember: ±480 Hz, 30 revolutions per second, circle about 13.5 m.',
    q: { q: 'What would happen with a circle half as large, at the same 30 revolutions per second?', a: ['The swing would be only 240 Hz', 'The swing would be 960 Hz', 'The subcarrier would be 4,980 Hz', 'Nothing would change'], c: 0, why: 'Half the circumference, half the speed, half the Doppler shift.' } },
  { t: 'Swapped and reversed', s: 'Why your receiver does not notice',
    set: { scn: 'orbit', obrg: 60, type: 'dvor', fld: 'both', view: 'over', rate: 6 }, labels: ['VOR WAL', 'A321neo'],
    b: `<p>In the DVOR the direction sits in the <b>FM</b> and the reference in the <b>AM</b>. Exactly the other way round. So the station also turns the other way: <b>anticlockwise</b>.</p>
<ul><li>The receiver simply measures AM against FM. Swap the roles <b>and</b> the direction, and the result is the same: radial <b><span data-v="rad"></span></b>.</li><li>Switch between the two. The needle does not move.</li><li>Only the amber pattern turns the other way.</li></ul>
<table class="res"><tr><td></td><td>Reference</td><td>Variable</td></tr><tr><td>Conventional</td><td>FM</td><td>AM</td></tr><tr><td>Doppler</td><td>AM</td><td>FM</td></tr></table>`,
    acts: [['type:cvor', 'Conventional'], ['type:dvor', 'Doppler'], ['aux:scope', 'Look into the receiver'], ['aux:none', 'Close receiver'], ['view:over', 'Overview'], ['view:top', 'Map']],
    x: 'Favourite question: CVOR reference FM, variable AM. DVOR reference AM, variable FM.',
    q: { q: 'Which statement about a Doppler VOR is correct?', a: ['Reference AM, variable FM, rotation anticlockwise', 'Reference FM, variable AM, rotation clockwise', 'Reference AM, variable FM, rotation clockwise', 'Both signals FM'], c: 0, why: 'Both changes together leave the phase difference as it was.' } },
  { g: 'When the signal lies' },
  { t: 'A wind turbine answers', s: 'The echo pulls the needle',
    set: { scn: 'orbit', obrg: 60, onm: 3, oft: 6000, type: 'cvor', obst: 'turbine', fld: 'none', aux: 'err', view: 'over', rate: 6 }, labels: ['Wind turbine', 'VOR WAL', 'A321neo'],
    b: `<p>A wind turbine stands 1.4 km from the station. It throws part of the signal back (<b>red</b>). The echo carries the phase of the <b>turbine's</b> direction, not of yours. The receiver takes a mixture of both.</p>
<ul><li>Largest possible error here: <b><span data-v="emax"></span></b>. The pink line shows the measured bearing, error drawn five times larger.</li><li>In the chart: hardly any error in the direction of the turbine. The most about <b>90°</b> to the side, because there the phase of the echo is 90° away.</li><li>That is why the ground around a station is kept clear.</li></ul>`,
    acts: [['obrg:20', 'Behind the turbine'], ['obrg:110', '90° to the side'], ['obrg:200', 'Opposite side'], ['obst:hangar', 'Hangars instead'], ['obst:turbine', 'Wind turbine'], ['obst:none', 'No obstacle'], ['view:over', 'Overview'], ['view:obv', 'Echo up close']],
    x: 'Site error: reflections from terrain, buildings and other obstacles near the station.',
    q: { q: 'Why does an echo falsify the bearing of a conventional VOR?', a: ['It carries the phase that belongs to another direction', 'It arrives on another frequency', 'It turns the antenna', 'It makes the signal stronger than the receiver allows'], c: 0, why: 'The sum of two tones with different phase has a phase in between.' } },
  { t: 'Same echo, Doppler VOR', s: 'Ten times calmer',
    set: { scn: 'orbit', obrg: 110, onm: 3, oft: 6000, type: 'dvor', obst: 'turbine', fld: 'none', aux: 'err', view: 'over', rate: 6 }, labels: ['Wind turbine', 'VOR WAL', 'A321neo'],
    b: `<p>Same turbine, same place, now a DVOR. The largest possible error here drops to <b><span data-v="emax"></span></b>.</p>
<ul><li>The direction now sits in the frequency, spread over a wide antenna. The echo has a different rhythm and mostly averages out over one turn.</li><li>What remains is largest just beside the line to the turbine, not at 90°.</li><li>So a DVOR is chosen for difficult sites: mountains, cities, wind farms.</li></ul>`,
    acts: [['type:cvor', 'Conventional'], ['type:dvor', 'Doppler'], ['obrg:27', 'Beside the turbine line'], ['obrg:110', '90° to the side'], ['view:over', 'Overview'], ['view:obv', 'Echo up close']],
    x: 'Advantage of the DVOR: reduced site error. Range, cone and line of sight are the same.',
    q: { q: 'A VOR stands in hilly terrain with many reflections. What improves the bearings most?', a: ['Replacing it with a Doppler VOR', 'More transmitter power', 'A lower frequency', 'A faster receiver'], c: 0, why: 'More power makes the echoes stronger too.' } },
  { t: 'Scalloping and bends', s: 'A needle that breathes',
    set: { scn: 'probe', pbrg: 112, pnm: 4, pft: 6000, obs: 112, crs: false, type: 'cvor', obst: 'turbine', fld: 'none', view: 'over' }, labels: ['Wind turbine', 'VOR WAL', 'A321neo'],
    b: `<p>Direct wave and echo travel different distances. Half a wavelength, only <b>1.3 m</b>, decides whether the echo pulls left or right. The error now: <b><span data-v="err"></span></b>.</p>
<ul><li>Along the flight path the needle swings to and fro. Quick, regular swings are called <b>scalloping</b>, slow ones <b>bends</b>.</li><li>Very fast swings are smoothed out by the receiver. An autopilot tries to follow the slow ones.</li><li>Fly the average heading and do not follow every swing.</li></ul>`,
    acts: [['pnm:4', '4 NM'], ['pnm:4.1', '4.1 NM'], ['pnm:4.2', '4.2 NM'], ['pnm:4.3', '4.3 NM'], ['type:cvor', 'Conventional'], ['type:dvor', 'Doppler']],
    x: 'Scalloping = rhythmic deviation of the needle from the average course because of multipath.',
    q: { q: 'The VOR needle swings slowly by 2° to both sides on an airway. What do you do?', a: ['Hold the average heading', 'Follow each swing', 'Change to the other navigation receiver every time', 'Descend'], c: 0, why: 'The average is close to the true radial.' } },
  { t: 'The cone overhead', s: 'Where no one promises a signal',
    set: { scn: 'radial', obs: 110, fld: 'none', cone: true, view: 'side', rate: 6, t0: 100 }, labels: ['Cone', 'VOR WAL', 'A321neo', '40°'],
    b: `<p>ICAO demands a usable signal only up to an elevation of <b>40°</b>. Above that lies the cone of confusion, <b>50°</b> to each side of the vertical. The A321neo sees the station at <b><span data-v="el"></span></b>.</p>
<ul><li>Inside, the needle swings and the flag may appear. TO changes to FROM.</li><li>At 9,000 ft the cone here has a radius of <b><span data-v="cone"></span></b>. The higher you fly, the wider it is: about 7 NM at FL360 above a station at sea level.</li><li>Hold the heading. Station passage counts when FROM is steady.</li></ul>`,
    acts: [['scn:radial|t0:100', 'Fly over again'], ['view:side', 'Side'], ['view:over', 'Overview'], ['view:chase', 'Behind'], ['type:cvor', 'Conventional'], ['type:dvor', 'Doppler']],
    x: 'Radius of the cone = height × tan 50° ≈ height × 1.2.',
    q: { q: 'You cross a VOR at FL300 (station at sea level). About how wide is the radius of the cone of confusion?', a: ['6 NM', '3 NM', '12 NM', '1 NM'], c: 0, why: '30,000 ft is 4.9 NM. Times tan 50° (1.19) gives 5.9 NM.' } },
  { t: 'Behind the mountain', s: 'Line of sight',
    set: { scn: 'low', fld: 'los', losFt: LOW.ft, view: 'over', rate: 6, obs: 250, t0: 0 }, labels: ['VOR WAL', 'Cessna 172'],
    b: `<p>VHF travels in straight lines. The sheet lies at <b><span data-v="losft"></span></b>. In the <b>green</b> area you see the station, in the <b>red</b> area a mountain is in the way.</p>
<ul><li>The Cessna 172 flies along the mountains at 5,500 ft. Station in sight: <b><span data-v="los"></span></b>.</li><li>Even over flat land the earth's curve ends the range. Rule: <b>1.23 × (√h1 + √h2)</b>, heights in feet, result in NM.</li><li>At 5,500 ft above the station that gives <b>91 NM</b>, at FL350 <b>230 NM</b>, if power and the protected range allow it.</li></ul>`,
    acts: [['losFt:3500', 'Sheet at 3,500 ft'], ['losFt:5500', '5,500 ft'], ['losFt:9000', '9,000 ft'], ['scn:low|t0:0', 'Fly again'], ['view:over', 'Overview'], ['view:top', 'Map'], ['view:chase', 'Behind']],
    x: 'Outside the designated operational coverage another station on the same frequency may interfere.',
    q: { q: 'Maximum theoretical range of a VOR at sea level for an aircraft at FL100?', a: ['123 NM', '100 NM', '200 NM', '61 NM'], c: 0, why: '1.23 × √10,000 = 123 NM.' } },
  { t: 'Your own propeller', s: '1,800 RPM is 30 Hz too',
    set: { scn: 'prop', type: 'cvor', rpm: 1810, obs: 60, fld: 'none', view: 'chase', rate: 1 }, labels: [],
    b: `<p>The propeller of the Cessna 172 cuts through the signal and modulates it as well. At <b>1,800 RPM</b> it turns 30 times per second. The receiver cannot tell this from the VOR tone. Now: <b><span data-v="rpm"></span> RPM</b>, swing up to <b>±<span data-v="pamp"></span></b>.</p>
<ul><li>At 1,810 RPM the needle swings slowly. The further away from 1,800, the faster and smaller the swing.</li><li>The swing can reach <b>±6°</b>. Helicopter rotors can do it too.</li><li>Remedy: <b>change the RPM a little</b> before you blame the station.</li></ul>`,
    acts: [['rpm:1810', '1,810 RPM'], ['rpm:1830', '1,830 RPM'], ['rpm:1900', '1,900 RPM'], ['rpm:2400', '2,400 RPM'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Propeller modulation: needle fluctuates up to ±6° at certain RPM settings.',
    q: { q: 'The VOR needle of your piston aircraft swings rhythmically. What is the first simple test?', a: ['Change the engine RPM slightly', 'Switch off the alternator', 'Turn the OBS by 180°', 'Declare an emergency'], c: 0, why: 'If the swing changes, the propeller was the cause.' } },
  { g: 'Trust and check' },
  { t: 'The station watches itself', s: 'Monitor and shutdown',
    set: { scn: 'fault', fault: true, mon: true, obs: 60, fld: 'both', view: 'over', rate: 2 }, labels: ['VOR WAL', 'A321neo'],
    b: `<p>A fault slowly turns all radials. An antenna in the field near the station checks the signal all the time. When the bearing has shifted by <b>1°</b>, the monitor acts. Error now: <b><span data-v="ferr"></span></b>. Station: <b><span data-v="stat"></span></b>.</p>
<ul><li>It switches to the standby transmitter, removes ident and navigation signals, or turns the station off.</li><li>It also acts when the 30 Hz tones become too weak, or when the monitor itself fails.</li><li>Without a monitor you would follow the error and see no flag at all.</li><li>It cannot detect echoes further out.</li></ul>`,
    acts: [['mon:1|scn:fault', 'With monitor'], ['mon:0|scn:fault', 'Without monitor'], ['view:over', 'Overview'], ['view:stn', 'Station']],
    x: 'No ident means: do not use the station, even if the needle looks alive.',
    q: { q: 'You receive a VOR with a steady needle but no ident. What does that mean?', a: ['It may be under maintenance or faulty, do not use it', 'It is a Doppler VOR', 'You are in the cone', 'You are out of range'], c: 0, why: 'Ident is removed when the signal must not be used. Some stations send TEST instead.' } },
  { t: 'Tune and identify', s: 'Frequency and name',
    set: { scn: 'orbit', obrg: 100, fld: 'both', view: 'over', rate: 6, aux: 'spec' }, labels: ['VOR WAL', 'A321neo'],
    b: `<p>Our station works on <b>113.40 MHz</b> and calls itself <b>WAL</b>. Press the button and listen.</p>
<p style="font:700 17px/1.6 ui-monospace,monospace;letter-spacing:.12em">W ·−− &nbsp; A ·− &nbsp; L ·−··</p>
<ul><li>Band: <b>108.00 to 117.95 MHz</b>, 50 kHz steps, horizontal polarisation.</li><li>Between 108 and 112 MHz VOR and ILS share the band. <b>Even</b> first decimal: VOR (110.20). <b>Odd</b>: ILS (110.30).</li><li>The ident is a 1,020 Hz tone, repeated at least every 10 seconds. A co-located DME sends a higher tone.</li></ul>`,
    acts: [['ident:1', 'Hear the ident'], ['aux:spec', 'Spectrum'], ['aux:none', 'Close spectrum'], ['view:over', 'Overview'], ['view:stn', 'Station']],
    x: 'VOR emission: A9W. Always tune, identify, test.',
    q: { q: 'Which frequency belongs to a VOR?', a: ['108.45 MHz', '108.35 MHz', '111.70 MHz', '118.05 MHz'], c: 0, why: 'First decimal 4 is even. 108.35 and 111.70 are ILS frequencies, 118.05 is a voice channel.' } },
  { t: 'Test on the ground', s: 'VOT: always radial 360',
    set: { scn: 'vot', vot: true, obs: 0, fld: 'none', spot: 0, view: 'over' }, labels: ['VOR test signal', 'A321neo'],
    b: `<p>Some aerodromes have a <b>VOT</b>, a test transmitter. It sends both tones <b>in phase in all directions</b>. So it tells every receiver: radial 360, wherever you stand.</p>
<ul><li>Move the aircraft. The display stays the same.</li><li>Correct: needle centred at OBS <b>360 with FROM</b> or <b>180 with TO</b>. On an RMI: 180.</li><li>Allowed on the ground with a VOT: <b>±4°</b> under the US rule (14 CFR 91.171).</li><li>VOTs are common in the USA and rare in Europe.</li></ul>`,
    acts: [['spot:0', 'Taxiway east'], ['spot:1', 'Taxiway west'], ['spot:2', 'At the hold'], ['obs:0', 'OBS 360'], ['obs:180', 'OBS 180'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'Memory aid: Cessna 182, "180 TO".',
    q: { q: 'You test your receiver with a VOT and centre the needle. OBS shows 180. What must the TO/FROM indicator show?', a: ['TO', 'FROM', 'Flag', 'It depends on where you are parked'], c: 0, why: 'The VOT simulates radial 360. Course 180 leads TO the station.' } },
  { t: 'How good is a VOR?', s: 'Adding up the errors',
    set: { scn: 'orbit', obrg: 60, onm: 8, oft: 9500, fld: 'phase', view: 'top', rate: 12 }, labels: ['VOR WAL', 'A321neo'],
    b: `<p>For navigation you assume <b>±5°</b> on 95 % of occasions. At 60 NM this is 5 NM to each side.</p>
<table class="res"><tr><td>Where the error arises</td><td>What helps</td></tr><tr><td>Station</td><td>Monitor, 1° limit</td></tr><tr><td>Site and terrain</td><td>Doppler VOR</td></tr><tr><td>Propeller</td><td>Other RPM</td></tr><tr><td>Receiver, display</td><td>VOT, cross-check</td></tr><tr><td>Pilot</td><td>Average heading</td></tr></table>
<ul><li>Unlike an NDB, a VOR suffers little from night, coast and static.</li><li>Many VORs are being withdrawn as RNAV takes over. A smaller network stays as a backup for GNSS.</li></ul>`,
    acts: [['type:cvor', 'Conventional'], ['type:dvor', 'Doppler'], ['fld:phase', 'Phase colours'], ['fld:both', 'Flash and beam'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'VOR ±5° (95 %). NDB within its day range about ±5° as well, but at night much worse.',
    q: { q: 'With ±5° accuracy, how far off the radial can you be 90 NM from the VOR?', a: ['7.5 NM', '5 NM', '4.5 NM', '15 NM'], c: 0, why: '5 × 90 / 60 = 7.5 NM.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'vor', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const degTxt = v => { const a = Math.abs(v); return a < 0.05 ? '0°' : a.toFixed(1) + '°'; };
function lesVal(k) {
  const a = S.ac, noSig = RX.flag === 'los' || RX.flag === 'off';
  switch (k) {
    case 'rad': case 'phase': return noSig ? 'no signal' : r3(RX.brg) + '°'; case 'lag': { const u = w360(S.type === 'dvor' ? 360 - RX.brg : RX.brg) / 3.6; return Math.round(u) + ' %'; }
    case 'obs': return r3(S.obs) + '°'; case 'need': { const d = RX.c.dots; return Math.abs(d) < 0.1 ? 'centred' : Math.abs(d) > 4.95 ? 'full scale ' + (d > 0 ? 'right' : 'left') : Math.abs(d).toFixed(1).replace('.0', '') + (Math.abs(Math.abs(d) - 1) < 0.05 ? ' dot ' : ' dots ') + (d > 0 ? 'right' : 'left'); }
    case 'tofr': return RX.flag ? 'flag' : RX.c.to > 0 ? 'TO' : RX.c.to < 0 ? 'FROM' : 'neither';
    case 'nm': return (hDist(a) / NMK).toFixed(1).replace('.0', '') + ' NM'; case 'off': return fmt(Math.abs(Math.sin(w180(RX.th - S.obs) * DEG)) * hDist(a) * 100) + '0 m';
    case 'type': return S.type === 'dvor' ? 'Doppler VOR' : 'conventional VOR'; case 'dev': return fmt(devFor(S.dia)); case 'dia': return S.dia.toFixed(1).replace('.0', '') + ' m'; case 'speed': return fmt(Math.PI * S.dia * 30) + ' m/s';
    case 'emax': return RX.eg ? echoMax(S.type, RX.eg).toFixed(S.type === 'dvor' ? 2 : 1) + '°' : 'none'; case 'err': { const e = w180(RX.brg - RX.th); return Math.abs(e) < 0.05 ? 'almost none' : Math.abs(e).toFixed(1) + '° ' + (e > 0 ? 'too large' : 'too small'); }
    case 'el': return Math.round(RX.el) + '°'; case 'cone': return coneNm(a.ft - THR_FT).toFixed(1) + ' NM';
    case 'los': return losOk(a) ? 'yes' : 'no'; case 'losft': return fmt(S.losFt) + ' ft';
    case 'rpm': return fmt(S.rpm); case 'pamp': return propAmp(S.rpm).toFixed(1) + '°';
    case 'ferr': return RX.flag === 'off' ? 'no signal' : degTxt(faultAt(S.t)); case 'stat': return RX.flag === 'off' ? 'switched off, flag' : S.mon ? 'on the air' : 'on the air, nobody checks';
  }
  return '';
}
function lesAfter() { if (!RX) return; $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); measOff(); Object.assign(S, DEF, s); WT = 0; restart(); go(s.view || 'over'); syncUi();
}
// Flug von vorn (t0 = Startzeit)
function restart() { S.t = isFlight() ? S.t0 : 0; S.end = 0; callT = 0; acUpdate(); receive(-1); }
// Knöpfe: «Schlüssel:Wert», mehrere mit | getrennt. view, ph und ident haben eigene Regeln, alle anderen setzen einen Wert in S.
const NUM = { pbrg: 1, pnm: 1, pft: 1, phdg: 1, obs: 1, obrg: 1, onm: 1, oft: 1, dia: 1, rpm: 1, losFt: 1, spot: 1, t0: 1 }, BOOL = { waves: 1, mon: 1, body: 1, cone: 1, north: 1, crs: 1, rad: 1, fault: 1 };
const RESTART = ['scn', 'obrg', 'onm', 't0'];
function act(code) {
  let re = false, vw = null;
  for (const c of code.split('|')) {
    const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
    if (k === 'view') vw = v; else if (k === 'ident') playIdent();
    else if (k === 'ph') { S.hold = v === 'run' ? '' : v; if (S.hold) setPhase(); }
    else { S[k] = NUM[k] ? +v : BOOL[k] ? v === '1' : v; if (RESTART.includes(k)) re = true; }
  }
  if (re) restart(); else { acUpdate(); receive(-1); } if (vw || re) go(vw || S.view); S.play = true; syncUi();
}
// Schwingung an einer Stelle festhalten: beim Bezug (Blitz) oder wenn das umlaufende Signal beim Flugzeug ist
function setPhase() { WT = S.hold === 'ref' ? 0 : w360(S.type === 'dvor' ? -RX.brg : RX.brg) * DEG; }
function lesActive(code) {
  return code.split('|').every(c => { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'ident' || k === 't0') return code.includes('|') && k === 't0'; if (k === 'ph') return (S.hold || 'run') === v; return NUM[k] ? Math.abs(S[k] - +v) < 1e-6 : BOOL[k] ? S[k] === (v === '1') : S[k] === v; });
}
