// Lektionen: Aufbau, Text, Prüfungstipp, Frage. «set» stellt Ansicht, Systeme, Zeit und Werkzeuge ein.
const GBAS_FIG = `<svg class="fig" viewBox="0 0 340 168" role="img" aria-label="Sketch of GBAS at an airport">
<path d="M0 138H340" stroke="var(--ar-muted)" stroke-width="1.2"/>
<rect x="176" y="134" width="150" height="8" rx="1.5" fill="#4b5563"/><path d="M186 138H316" stroke="#fff" stroke-width="1" stroke-dasharray="8 6"/>
${[196, 226, 256, 286].map(x => `<path d="M${x} 133l-5 -12h10z" fill="#0fa37f"/><path d="M${x} 121v-3" stroke="#0fa37f" stroke-width="2"/>`).join('')}
<text x="241" y="160" text-anchor="middle" class="m">reference receivers at known places</text>
<rect x="96" y="112" width="44" height="26" rx="4" fill="#0e9f9a"/><text x="118" y="129" text-anchor="middle" fill="#fff" style="fill:#fff">GBAS</text>
<path d="M150 138V92" stroke="var(--ar-text)" stroke-width="2.4"/><circle cx="150" cy="90" r="3" fill="var(--ar-text)"/>
${[12, 22, 32].map(r => `<path d="M${150 - r * 0.8} ${90 - r * 0.6}a${r} ${r} 0 0 0 0 ${r * 1.2}" fill="none" stroke="#0fa37f" stroke-width="1.6"/>`).join('')}
<text x="96" y="64" text-anchor="middle">VHF data broadcast</text><text x="96" y="77" text-anchor="middle" class="m">108–118 MHz, about 23 NM</text>
<path d="M22 48L186 134" stroke="var(--ar-muted)" stroke-width="1.2" stroke-dasharray="5 4"/>
<g transform="translate(38 56) rotate(28)"><path d="M-16 0h30l4 2-4 2h-30z" fill="var(--ar-text)"/><path d="M-2 1l-8 10h4l10-10zM-2 3l-8 -10h4l10 10z" fill="var(--ar-text)"/><path d="M-15 1l-4 -6h3l5 6z" fill="#d6246e"/></g>
<text x="20" y="98" class="m">GLS approach</text><text x="20" y="111" class="m">like an ILS</text>
${[[70, 16], [190, 12], [300, 20]].map(([x, y]) => `<g transform="translate(${x} ${y})"><rect x="-4" y="-4" width="8" height="8" fill="#2f6fe4"/><rect x="-15" y="-2" width="9" height="4" fill="#24479c"/><rect x="6" y="-2" width="9" height="4" fill="#24479c"/></g>`).join('')}
<path d="M70 22L44 52M190 18L230 118M300 26L284 118" stroke="#2f6fe4" stroke-width="1" stroke-dasharray="3 3" opacity=".7"/>
</svg>`;
const LESSONS = [
  { g: 'The system' },
  { t: 'Three segments', s: 'Space, control and user segment', set: { view: 'all', cam: { ll: [50, -48], d: 66 }, ctrl: 1, play: 1 },
    b: `<p>A satellite navigation system has three parts:</p><ul><li>The <b>space segment</b>: the satellites. GPS is built for 24 and usually has about 30 in use.</li><li>The <b>control segment</b> on the ground: monitor stations track the satellites, the <b>master control station</b> in Colorado works out their exact orbits and clock errors, and ground antennas upload this navigation data to them. In the picture each orange ground antenna has a line to the satellite it is loading.</li><li>The <b>user segment</b>: every receiver, like the one in the aircraft over Zurich.</li></ul><p>The receiver only listens and sends nothing back. So any number of users can use the system at the same time.</p>`,
    x: 'The control segment monitors the satellites, computes ephemeris and clock corrections and uploads them. The user segment is passive (receive only), so GNSS has no limit on the number of users.',
    q: { q: 'Which segment calculates the orbits and clock corrections and sends them up to the satellites?', a: ['The control segment', 'The space segment', 'The user segment'], c: 0, why: 'Monitor stations measure the satellites, the master control station computes the navigation data, and ground antennas upload it.' } },
  { t: 'The GPS constellation', s: '24 slots, 6 planes, 55°, 20,200 km', set: { view: 'all', play: 1 }, acts: [['view:pole', 'From the pole'], ['view:all', 'Overview']],
    b: `<p>The 24 basic GPS satellites fly in <b>6 orbital planes</b> (A to F), 4 in each. The planes are tilted <b>55°</b> to the equator and spaced <b>60°</b> apart around the Earth.</p><p>The satellites fly at about <b>20,200 km</b> above the Earth and go round it in <b>11 h 58 min</b>, half a sidereal day. Each satellite comes back to the same place in the sky after one sidereal day: the whole picture repeats about <b>4 minutes earlier every day</b>.</p><p>These are medium Earth orbits (MEO): high enough that one satellite sees a large part of the Earth, low enough for a usable signal.</p>`,
    x: 'GPS: 24 satellites in 6 planes, inclination 55°, altitude about 20,200 km, period about 12 hours. The constellation is designed so that at least 4 satellites, normally 6 to 10, are above 5° elevation anywhere on Earth.',
    q: { q: 'How long does a GPS satellite take to go once round the Earth?', a: ['About 12 hours', 'About 24 hours', 'About 90 minutes'], c: 0, why: '11 h 58 min, half a sidereal day. A geostationary satellite needs 24 hours, a low orbit like the ISS about 90 minutes.' } },
  { t: 'Four global systems', s: 'GPS, Galileo, GLONASS, BeiDou', set: { view: 'all', sys: { gal: 1, glo: 1, bds: 1 }, play: 1 }, acts: [['tab:systems', 'Compare the systems']],
    b: `<p>Four systems cover the whole Earth. They work the same way, but their orbits differ:</p><ul><li><b class="sysw"><i style="background:${SYS.gps.c}"></i>GPS</b> (USA): 6 planes, 55°, 20,200 km</li><li><b class="sysw"><i style="background:${SYS.gal.c}"></i>Galileo</b> (EU): 3 planes, 56°, 23,222 km</li><li><b class="sysw"><i style="background:${SYS.glo.c}"></i>GLONASS</b> (Russia): 3 planes, 64.8°, 19,100 km</li><li><b class="sysw"><i style="background:${SYS.bds.c}"></i>BeiDou</b> (China): 3 planes, 55°, 21,528 km, plus satellites in geostationary orbit over Asia</li></ul><p>A multi-constellation receiver uses satellites of several systems: more satellites in view, a better geometry, and still enough when some are hidden. GLONASS has the steepest orbits and covers high latitudes best.</p>`,
    x: 'GLONASS: inclination 64.8°, 3 planes. Galileo: 3 planes, 56°, the highest orbits. GPS, Galileo and BeiDou tell the satellites apart by their codes (CDMA); the classic GLONASS signals give each satellite its own frequency (FDMA).',
    q: { q: 'Which system has the highest orbit inclination?', a: ['GLONASS', 'GPS', 'Galileo'], c: 0, why: 'GLONASS 64.8°, Galileo 56°, GPS 55°.' } },
  { t: 'Signals and the navigation message', s: 'L1, codes, almanac and ephemeris', set: { view: 'eu', sel: 'top' },
    b: `<p>All GPS satellites send on the same frequencies: <b>L1 1575.42 MHz</b>, L2 1227.60 MHz and L5 1176.45 MHz. Each satellite has its own pseudo-random code (the civil C/A code on L1 repeats every millisecond), so the receiver can tell the signals apart.</p><p>On top of the code each satellite sends its <b>navigation message</b> at 50 bits per second:</p><ul><li><b>Ephemeris</b>: the exact orbit of this satellite</li><li><b>Clock correction</b> for its atomic clock</li><li><b>Almanac</b>: rough orbits of all satellites, so the receiver knows which ones to look for</li><li>Health of the satellites and a model of the ionosphere</li></ul><p>The dots show the signals. From a satellite overhead they need about <b>67 ms</b>, from one near the horizon about <b>86 ms</b>.</p>`,
    x: 'Almanac = coarse orbits of all satellites, sent completely every 12.5 minutes; used to find the satellites quickly and to predict RAIM. Ephemeris = precise orbit of one satellite, repeated every 30 seconds and used for the position.',
    q: { q: 'What does the receiver use the almanac for?', a: ['To know which satellites are in view and where to look for them', 'To calculate the exact position of a satellite', 'To correct the delay in the ionosphere'], c: 0, why: 'The almanac gives approximate orbits of all satellites. For the position fix the receiver uses the precise ephemeris of each satellite.' } },
  { g: 'Finding the position' },
  { t: 'Measuring the range', s: 'Travel time × speed of light', set: { view: 'rx', caps: 1 },
    b: `<p>The receiver compares the code it receives with a copy it makes itself and measures how long the signal was on its way. Travel time × speed of light (about 300,000 km/s) = distance to the satellite.</p><p>Each distance puts the aircraft somewhere on a <b>sphere</b> around that satellite. The coloured surfaces are small parts of these spheres, near the aircraft. They all meet at the aircraft.</p><p>The receiver only has a simple quartz clock. If it is 1 µs (a millionth of a second) wrong, every distance is 300 m wrong. That is why a measured distance is called a <b>pseudo-range</b>.</p>`,
    x: 'Pseudo-range = signal travel time × speed of light, including the error of the receiver clock. The satellites carry atomic clocks; the receiver has a quartz clock.',
    q: { q: 'The receiver clock is 1 microsecond wrong. How large is the error in each pseudo-range?', a: ['About 300 m', 'About 3 m', 'About 30 km'], c: 0, why: 'Light travels about 300 m in a microsecond: 300,000 km/s × 0.000001 s.' } },
  { t: 'Four satellites for a fix', s: 'Position in 3D plus the clock error', set: { view: 'rx', caps: 1, clock: 1000 }, acts: [['clock:0', 'No clock error'], ['clock:1000', 'Clock error 1 ms']],
    b: `<p>The receiver has four unknowns: its position in three dimensions and the <b>error of its own clock</b>. Four unknowns need four measurements: <b>4 satellites</b> for a 3D fix.</p><p>Here the receiver clock is 1 ms wrong. All four pseudo-ranges are 300 km too long, and the four spheres no longer meet in one point. With only three satellites the receiver would find a wrong position (red). With the fourth it can work out the one clock error that makes all four spheres meet again. So it knows its position and the exact time.</p><p>If the altitude is known, for example from the barometric altimeter, 3 satellites are enough for a horizontal (2D) fix.</p>`,
    x: 'Latitude, longitude, altitude and time need 4 satellites. A 2D position with known altitude needs 3. Because the receiver solves its clock error, GNSS is also a very accurate time source.',
    q: { q: 'Why does a GPS receiver need a fourth satellite for a 3D position?', a: ['To solve the error of its own clock', 'To correct the delay in the ionosphere', 'To check the integrity of the other three'], c: 0, why: 'Three unknowns for the position plus one for the receiver clock: four equations, four satellites.' } },
  { t: 'Mask angle', s: 'Satellites low on the horizon are not used', set: { view: 'rx', mask: 5 }, acts: [['mask:5', 'Mask 5°'], ['mask:25', 'Mask 25°'], ['tab:sky', 'Open the sky plot']],
    b: `<p>Signals from satellites low on the horizon travel a long way through the atmosphere and are often reflected by the ground or buildings (<b>multipath</b>). The receiver therefore ignores satellites below the <b>mask angle</b>, usually about 5°.</p><p>The amber cone above the aircraft shows the mask angle; grey dashed lines go to satellites that are above the horizon but below the mask. Try a mask of 25°: fewer satellites are left, and the geometry gets worse.</p>`,
    x: 'The mask angle is the lowest elevation at which the receiver uses a satellite, typically 5°. A higher mask angle leaves fewer satellites and a higher DOP.',
    q: { q: 'Why are satellites below the mask angle not used?', a: ['Their signals pass through more atmosphere and suffer from multipath', 'They are too far away to be received', 'They belong to another orbital plane'], c: 0, why: 'Low signals have the longest path through the ionosphere and troposphere and are easily reflected near the ground.' } },
  { g: 'Accuracy and integrity' },
  { t: 'DOP: the geometry', s: 'Spread out is good, bunched is bad', set: { view: 'eu' }, acts: [['geo:good', 'Good geometry'], ['geo:poor', 'Poor geometry'], ['tab:sky', 'Open the sky plot']],
    b: `<p>Every pseudo-range has a small error. How much these errors spoil the position depends on where the satellites are in the sky: the <b>dilution of precision</b> (DOP).</p><ul><li>Satellites <b>spread across the sky</b>: the spheres cut at large angles, low DOP, a good fix.</li><li>Satellites <b>bunched together</b> or all on one side of the sky: the spheres cut at flat angles, high DOP, a poor fix.</li></ul><p>Position error ≈ DOP × range error. <b>PDOP</b> is for the 3D position, <b>HDOP</b> horizontal, <b>VDOP</b> vertical, <b>TDOP</b> time, GDOP all together. VDOP is usually larger than HDOP, because all satellites are above the aircraft and none below.</p>`,
    x: 'Best geometry: one satellite high overhead and others spread all round, low above the horizon. PDOP² = HDOP² + VDOP². The lower the DOP, the better; as a rough guide, PDOP 1 to 2 is excellent, 2 to 5 good, 5 to 10 moderate and above 10 poor.',
    q: { q: 'Which satellite geometry gives the lowest DOP?', a: ['One satellite high, the others spread all round low in the sky', 'All satellites close together high in the sky', 'All satellites low in the same direction'], c: 0, why: 'Widely spread satellites make the range spheres cross at large angles, so small range errors move the fix only a little.' } },
  { t: 'Errors and the ionosphere', s: 'Where the metres come from', set: { view: 'rx', iono: 1 },
    b: `<p>The range errors come from:</p><ul><li>The <b>ionosphere</b>, about 50 to 1000 km up: free electrons slow the signal. This is the largest error for a single-frequency receiver. It is larger by day, at low elevation and in years with high solar activity.</li><li>The <b>troposphere</b>: air and water vapour near the ground.</li><li>Errors of the <b>satellite clock and orbit</b> (ephemeris).</li><li><b>Multipath</b>: signals reflected by the ground, buildings or the aircraft itself.</li><li><b>Receiver noise</b>.</li></ul><p>The thick violet parts of the lines are the paths through the ionosphere: from a low satellite the path is much longer. Receivers with two frequencies (L1 and L5) measure the delay and remove most of it, because it depends on the frequency.</p>`,
    x: 'Largest error of single-frequency GPS: the ionospheric delay. It is reduced by the model in the navigation message, by dual-frequency receivers or by SBAS. Selective Availability, a deliberate error, was switched off in May 2000.',
    q: { q: 'Which error is usually the largest for a single-frequency GPS receiver?', a: ['The ionospheric delay', 'Receiver noise', 'The satellite clock error'], c: 0, why: 'The free electrons of the ionosphere delay the signal by several metres, more by day and at low elevation.' } },
  { t: 'RAIM: checking the satellites', s: '5 to detect, 6 to exclude', set: { view: 'eu' }, acts: [['fault', 'Make a satellite faulty'], ['only5', 'Leave only 5 satellites'], ['baro', 'Baro-aiding on or off'], ['allon', 'All satellites on']],
    b: `<p>A satellite can send wrong data without knowing it. For navigation the receiver must notice this: <b>integrity</b>. RAIM (receiver autonomous integrity monitoring) checks the satellites against each other.</p><ul><li><b>4 satellites</b>: a position, but no check.</li><li><b>5 satellites</b>: RAIM can <b>detect</b> a fault (FD) and warns the crew, but cannot tell which satellite is wrong.</li><li><b>6 satellites</b>: RAIM can also <b>exclude</b> the bad satellite (FDE), and the navigation goes on.</li></ul><p>Baro-aiding, the altitude from the altimeter, counts as one more measurement. Try it: make a satellite faulty, then leave only 5 satellites. The box at the top right shows what RAIM does.</p>`,
    x: 'RAIM is a form of ABAS (aircraft-based augmentation). Fault detection needs at least 5 satellites, detection and exclusion at least 6, one fewer with baro-aiding. Where GNSS is used without SBAS, RAIM availability is predicted before flight, for example with EUROCONTROL\'s AUGUR.',
    q: { q: 'How many satellites does RAIM need to detect and exclude a faulty satellite, without baro-aiding?', a: ['6', '5', '4'], c: 0, why: 'Five satellites are enough to see that one is wrong; a sixth is needed to find out which one and leave it out.' } },
  { g: 'Augmentation' },
  { t: 'SBAS: EGNOS', s: 'Corrections and integrity from geostationary satellites', set: { view: 'eu', sys: { sbas: 1 }, cam: 'sbas' }, acts: [['cam:sbas', 'Satellites and ground'], ['view:rx', 'Close-up of Europe']],
    b: `<p>A <b>satellite-based augmentation system</b> (SBAS) makes GPS better over a whole region. In Europe it is <b>EGNOS</b>:</p><ul><li>About 40 reference stations (<b>RIMS</b>) measure the GPS signals at known places.</li><li><b>Mission control centres</b> compute corrections for the orbits, the clocks and the ionosphere, and integrity information: which satellites must not be used.</li><li>Uplink stations send this to <b>geostationary satellites</b>, which broadcast it on <b>L1</b> like an extra GPS satellite.</li></ul><p>With SBAS the aircraft can fly <b>LPV approaches</b> with vertical guidance, down to a decision height of 200 ft. Other systems of the same kind: WAAS (USA), MSAS (Japan), GAGAN (India), SDCM (Russia).</p><p>The geostationary satellites stand over the equator, seen from Zurich only about 35° above the southern horizon, lower further north. Mountains or a banked wing can hide them.</p>`,
    x: 'SBAS: WAAS, EGNOS, MSAS, GAGAN. Corrections and integrity come from geostationary satellites on the GPS L1 frequency. EGNOS has offered its safety-of-life service for aviation since March 2011 and makes LPV approaches possible.',
    q: { q: 'How do the EGNOS corrections reach the aircraft?', a: ['From geostationary satellites on the L1 frequency', 'From a VHF transmitter at the airport', 'Through the GPS satellites themselves'], c: 0, why: 'The corrections go up to geostationary satellites, which broadcast them on L1. A VHF transmitter at the airport is GBAS.' } },
  { t: 'GBAS: precision approach at the airport', s: 'Local corrections by VHF data broadcast', set: { view: 'rx', gbas: 1, sys: { sbas: 1 }, cam: 'gbas' },
    b: `<p>A <b>ground-based augmentation system</b> (GBAS) serves one airport. Several reference receivers at known places on the airport measure the error of every satellite in view. The ground station sends corrections, integrity data and the approach paths by <b>VHF data broadcast</b> (VDB, 108–118 MHz) to aircraft within about <b>23 NM</b>.</p>${GBAS_FIG}<p>The aircraft flies a <b>GLS approach</b>, guided like on an ILS: mostly CAT I, with newer ground stations also CAT II and III. One GBAS station can serve all runway ends of the airport. Zurich airport has a GBAS ground station, run by skyguide. In the picture the green circle shows the area it serves; EGNOS covers all of Europe.</p>`,
    x: 'GBAS = local, corrections by VHF data broadcast, about 23 NM, precision approaches (GLS). SBAS = wide area, corrections from geostationary satellites, LPV approaches.',
    q: { q: 'How does a GBAS ground station send its corrections to the aircraft?', a: ['By VHF data broadcast', 'Through geostationary satellites', 'By the transponder on 1030 MHz'], c: 0, why: 'GBAS uses a VHF data link (VDB) in the band of VOR and ILS. Geostationary satellites are SBAS.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1;
function buildLessons() {
  let i = 0;
  $('#lessons').innerHTML = LESSONS.map(l => l.g ? `<p class="lgrp">${l.g}</p>` : (() => { const k = i++; return `<div class="lc" data-l="${k}"><button type="button" aria-expanded="false"><span class="n">${k + 1}</span><span><b>${l.t}</b><small>${l.s}</small></span></button><div class="lb">${l.b}${l.acts ? `<div class="acts">${l.acts.map(([v, n]) => `<button type="button" class="btn" data-go="${v}">${n}</button>`).join('')}</div>` : ''}${l.x ? `<div class="ar-exam"><b>Exam tip</b> ${l.x}</div>` : ''}${l.q ? `<div class="quiz"><p class="q">${l.q.q}</p>${l.q.a.map((a, j) => `<button type="button" data-j="${j}">${a}</button>`).join('')}<p class="why"></p></div>` : ''}</div></div>`; })()).join('');
  $$('.lc>button').forEach(b => b.addEventListener('click', () => { const k = +b.parentNode.dataset.l; openLesson(curLes === k ? -1 : k); }));
  $$('.lc [data-go]').forEach(b => b.addEventListener('click', () => act(b.dataset.go)));
  $$('.quiz').forEach(q => { const Q = lessonItems[+q.closest('.lc').dataset.l].q;
    q.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { const j = +b.dataset.j;
      q.querySelectorAll('button').forEach(x => { x.disabled = true; const jj = +x.dataset.j; if (jj === Q.c) x.classList.add('ok'); else if (jj === j) x.classList.add('bad'); });
      q.querySelector('.why').innerHTML = (j === Q.c ? '<b>Right.</b> ' : '<b>Not quite.</b> ') + Q.why; })); });
}
function resetState() {
  S.sys = { gps: true, gal: false, glo: false, bds: false, sbas: false }; S.mask = 5; S.caps = false; S.clock = 0; S.iono = false; S.ctrl = false; S.gbas = false;
  S.off.clear(); S.fault = null; S.baro = false; S.sel = null; S.play = false; G.capSats = [];
}
function openLesson(k) {
  curLes = k;
  $$('.lc').forEach(c => { const on = +c.dataset.l === k; c.classList.toggle('on', on); c.querySelector('button').setAttribute('aria-expanded', on); });
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  resetState(); S.t = 12 * 3600;
  if (s.sys) Object.keys(s.sys).forEach(y => { S.sys[y] = !!s.sys[y]; });
  ['mask', 'clock'].forEach(n => { if (s[n] !== undefined) S[n] = s[n]; });
  ['caps', 'iono', 'ctrl', 'gbas'].forEach(n => { if (s[n]) S[n] = true; });
  if (s.play) S.play = true;
  compute();
  if (s.sel === 'top') { const top = G.used.slice().sort((a, b) => b.el - a.el)[0]; S.sel = top ? top.id : null; }
  syncUi(); go(s.view || 'all', s.cam);
  const card = document.querySelector(`.lc[data-l="${k}"]`);
  // am Handy den Kopf der Karte direkt unter das 3D-Bild holen (die vorige Karte klappt zu, sonst springt der Inhalt weg)
  if (card) requestAnimationFrame(() => card.scrollIntoView({ block: matchMedia('(max-width:820px)').matches ? 'start' : 'nearest', behavior: 'smooth' }));
}
// Knöpfe in den Lektionen und im Reiter Sky
function act(g) {
  if (g.startsWith('tab:')) { Rahmen.show(g.slice(4), true); return; }
  if (g.startsWith('view:')) { go(g.slice(5)); return; }
  if (g.startsWith('cam:')) { go(S.view, g.slice(4)); return; }
  if (g.startsWith('clock:')) S.clock = +g.slice(6);
  else if (g.startsWith('mask:')) S.mask = +g.slice(5);
  else if (g === 'geo:good' || g === 'allon') { S.off.clear(); S.fault = null; }
  else if (g === 'geo:poor') { // nur 4 Satelliten auf einer Seite des Himmels lassen
    S.off.clear(); S.fault = null; compute();
    const keep = new Set((poorSet(G.used) || G.used.slice(0, 4)).map(s => s.id));
    G.used.forEach(s => { if (!keep.has(s.id)) S.off.add(s.id); });
  } else if (g === 'only5') {
    S.off.clear(); compute();
    const keep = new Set(bestSet(G.used.filter(s => s.el > 10).slice(0, 10), 5).map(s => s.id));
    if (S.fault && !keep.has(S.fault) && SAT[S.fault].use) { const drop = [...keep].pop(); keep.delete(drop); keep.add(S.fault); }
    G.used.forEach(s => { if (!keep.has(s.id)) S.off.add(s.id); });
  } else if (g === 'fault') {
    if (S.fault) S.fault = null;
    else { compute(); const pick = (S.sel && SAT[S.sel].use && SAT[S.sel]) || G.used.slice().sort((a, b) => Math.abs(a.el - 40) - Math.abs(b.el - 40))[0]; S.fault = pick ? pick.id : null; if (pick) S.sel = pick.id; }
  } else if (g === 'baro') S.baro = !S.baro;
  compute(); syncUi();
}
