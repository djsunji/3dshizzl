// Lektionen: Aufbau, Text, Prüfungstipp, Frage. «set» stellt Ansicht, Frequenz, Tag/Nacht, Flugzeug und Satelliten ein.
// dNm: Entfernung des Flugzeugs von Shanwick Radio in NM.
const LESSONS = [
  { g: 'Radio waves' },
  { t: 'Frequency, wavelength and bands', s: 'λ = 300 ÷ f', set: { view: 'globe', f: 8.9, day: 1 }, acts: [['tab:info', 'See all the bands']],
    b: `<p>Radio waves travel at the speed of light, about 300,000 km/s. The <b>wavelength</b> in metres is 300 divided by the frequency in MHz: VHF COM on 121.5 MHz has waves about 2.5 m long, HF on 8.9 MHz about 34 m.</p><p>The spectrum is cut into bands, each ten times higher than the one before: LF 30–300 kHz, MF 300 kHz–3 MHz, <b>HF</b> 3–30 MHz, <b>VHF</b> 30–300 MHz, UHF 300 MHz–3 GHz. How a wave travels depends mostly on its band.</p>`,
    x: 'Wavelength (m) = 300 ÷ frequency (MHz). NDB: LF/MF. HF COM: 2.8–22 MHz. VHF COM 118–137 MHz, VOR and localiser 108–118 MHz. Glide path, DME, SSR and GNSS: UHF. Weather radar: SHF.',
    q: { q: 'What is the wavelength of 121.5 MHz?', a: ['About 2.5 m', 'About 25 m', 'About 25 cm'], c: 0, why: '300 ÷ 121.5 = 2.47 m.' } },
  { t: 'Three ways to travel', s: 'Ground wave, sky wave, space wave', set: { view: 'hf', f: 5.6, day: 0, dNm: 120 }, labels: ['Ground wave', 'Shanwick'],
    b: `<div><p>From the HF antenna of Shanwick Radio in Ireland the signal goes three ways:</p><ul><li>The <b>ground wave</b> (green) follows the curve of the Earth. It works for LF, MF and the low end of HF.</li><li>The <b>sky wave</b> (yellow) goes up and is bent back down by the ionosphere. It carries HF across the ocean.</li><li>The <b>space wave</b> or direct wave goes in a straight line. VHF and higher frequencies only work this way: line of sight.</li></ul></div><p>The yellow dashes move with the signal. Heights in the picture are stretched three times.</p>`,
    x: 'Surface (ground) wave: LF, MF, low HF. Sky wave: HF (and LF/MF at night). Space (direct) wave: VHF and above, line of sight.',
    q: { q: 'How does a VHF COM signal reach the aircraft?', a: ['As a space wave, in line of sight', 'As a sky wave from the ionosphere', 'As a ground wave along the surface'], c: 0, why: 'VHF goes straight through the ionosphere and hardly follows the ground, so it needs a line of sight.' } },
  { g: 'The ionosphere' },
  { t: 'The layers D, E and F', s: 'Made by the Sun', set: { view: 'hf', f: 8.9, day: 1, dNm: 900, rays: 0 }, labels: ['D layer', 'E layer', 'F1 layer', 'F2 layer'], acts: [['view:globe', 'The whole Earth'], ['view:hf', 'Back to the cut']],
    b: `<div><p>Ultraviolet light and X-rays from the Sun knock electrons out of the thin air high up. These <b>free electrons</b> bend radio waves. They gather in layers:</p><ul><li><b>D layer</b>, about 50–90 km: only by day. It does not bend waves back, it <b>absorbs</b> them, most of all the low frequencies.</li><li><b>E layer</b>, about 110 km.</li><li><b>F1 layer</b>, about 200 km, only by day.</li><li><b>F2 layer</b>, about 250–400 km: the most electrons. It carries HF the farthest.</li></ul></div><p>The wall stands on the great circle from Ireland to New York, across the North Atlantic.</p>`,
    x: 'D about 50–90 km (day only, absorbs), E about 110 km, F1 about 200 km (day), F2 about 250–400 km. The more free electrons, the higher the frequency a layer can bend back.',
    q: { q: 'Which layer absorbs low frequencies by day and is gone at night?', a: ['The D layer', 'The E layer', 'The F2 layer'], c: 0, why: 'The D layer needs sunlight. It forms in the morning and vanishes soon after sunset.' } },
  { t: 'Day and night', s: 'D goes, F rises', set: { view: 'globe', day: 1 }, acts: [['day:0', 'Night'], ['day:1', 'Day']], labels: ['D layer', 'F2 layer'],
    b: `<div><p>Without sunlight the electrons slowly join the atoms again. At night:</p><ul><li>the <b>D layer</b> disappears within an hour or so after sunset,</li><li>the E layer becomes weak,</li><li><b>F1 and F2 merge</b> into one F layer, which is <b>higher</b> and has fewer electrons.</li></ul></div><p>On the globe the day side has dense shells, the night side thin ones. Switch between day and night and watch the layers in the wall rise and fade.</p><p>Ionisation is also stronger in summer and in years with many <b>sunspots</b> (an 11-year cycle).</p>`,
    x: 'At night: no D layer, weak E, F1 and F2 combine into one F layer at about 250–400 km. Highest ionisation around local noon, in summer and at sunspot maximum.',
    q: { q: 'What happens to the F1 and F2 layers at night?', a: ['They merge into one F layer', 'They both disappear', 'They sink to about 100 km'], c: 0, why: 'With less ionisation the two layers combine into one F layer, which sits higher than the F2 layer by day.' } },
  { g: 'HF: ground wave and sky wave' },
  { t: 'Ground wave', s: 'Farther at low frequency and over the sea', set: { view: 'hf', f: 0.4, day: 1, dNm: 300 }, labels: ['Ground wave'],
    acts: [['f:0.4', '400 kHz (NDB)'], ['f:3', '3 MHz'], ['f:13.3', '13.3 MHz'], ['land:1', 'Over land'], ['land:0', 'Over the sea']],
    b: `<p>The ground wave clings to the surface: the ground slows its lower part, so the wave front tilts and follows the curve of the Earth. On the way the ground takes energy out of it, more the higher the frequency.</p><ul><li>LF and MF, like an NDB on 400 kHz: several hundred NM.</li><li>HF: only about <b>100 NM</b> over the sea.</li></ul><p>Sea water conducts well, so the range over the <b>sea</b> is longer than over land. Dry sand and ice are the worst. More power also helps.</p>`,
    x: 'Surface wave range increases with lower frequency, higher power and better conductivity of the surface: sea best, dry land and ice worst. HF ground wave: about 100 NM over the sea, less over land.',
    q: { q: 'Over which surface does a ground wave travel farthest?', a: ['Sea water', 'Dry sand', 'Ice'], c: 0, why: 'The better the surface conducts, the less energy the wave loses. Sea water conducts best.' } },
  { t: 'Bent back or lost', s: 'Critical angle and critical frequency', set: { view: 'hf', f: 13.3, day: 1, dNm: 900 }, labels: ['F2 layer', 'Skip distance'],
    b: `<p>The ionosphere bends (refracts) a ray away from the dense electrons, back towards the Earth. A <b>flat</b> ray meets the layer at a glancing angle and is easily bent back. A <b>steep</b> ray needs more bending: if the layer cannot give it, the ray goes through into space (grey-blue).</p><p>The steepest ray that still comes back (white) leaves the antenna at the <b>critical angle</b>. The highest frequency that comes back even when sent straight up is the <b>critical frequency</b> (fc), here about 9 MHz by day.</p><p>Red rays are swallowed by the D layer.</p>`,
    x: 'Critical frequency: the highest frequency reflected at vertical incidence. At incidence angle i the layer returns frequencies up to fc ÷ cos i (secant law). Rays steeper than the critical angle escape into space.',
    q: { q: 'A ray leaves the antenna steeper than the critical angle. What happens to it?', a: ['It passes through the ionosphere into space', 'It is reflected and lands closer to the station', 'It turns into a ground wave'], c: 0, why: 'Steeper than the critical angle the layer cannot bend the ray back enough.' } },
  { t: 'Skip distance and dead zone', s: 'Close, but nothing arrives', set: { view: 'hf', f: 13.3, day: 0, dNm: 500 }, labels: ['Skip distance', 'Dead zone', 'Ground wave', 'Aircraft'],
    acts: [['dnm:50', 'Aircraft at 50 NM'], ['dnm:500', 'At 500 NM'], ['dnm:1500', 'At 1,500 NM']],
    b: `<p>The <b>skip distance</b> is the distance from the transmitter to the place where the first sky wave comes down. Nothing from the sky comes down closer.</p><p>The ground wave of HF dies after about 100 NM. Between its end and the skip distance lies the <b>dead zone</b> (skip zone, red): no signal at all, although the station is closer than places that hear it well.</p><p>Move the aircraft: at 50 NM it hears the ground wave, at 500 NM nothing, at 1,500 NM the sky wave.</p>`,
    x: 'Skip distance: from the transmitter to the first returning sky wave. Dead (skip) zone: between the end of the surface wave and the first sky wave. It grows with higher frequency and at night.',
    q: { q: 'Where is the dead zone?', a: ['Between the end of the ground wave and the first sky wave', 'Beyond the reach of the sky wave', 'Directly under the reflecting layer'], c: 0, why: 'Too far for the ground wave, too close for the sky wave.' } },
  { t: 'Choosing the frequency', s: 'MUF and LUF', set: { view: 'hf', f: 8.9, day: 1, dNm: 1000 }, labels: ['Skip distance', 'Aircraft'],
    acts: [['f:5.6', '5.6 MHz'], ['f:8.9', '8.9 MHz'], ['f:13.3', '13.3 MHz'], ['f:17.9', '17.9 MHz'], ['f:25', '25 MHz']],
    b: `<p>A higher frequency is bent less. Only flatter rays come back, so the <b>skip distance grows</b> and fewer rays return. Above the <b>maximum usable frequency</b> (MUF) for a distance nothing comes back there.</p><p>A lower frequency is bent more, but by day the D layer absorbs it. Below the <b>lowest usable frequency</b> (LUF) the signal is too weak.</p><p>The best frequency lies just below the MUF: the optimum working frequency, about 85% of the MUF. The box at the top right shows MUF and LUF for the aircraft.</p>`,
    x: 'Skip distance increases with frequency. MUF depends on the distance and the ionisation; LUF is set by absorption in the D layer. Optimum working frequency (FOT) about 0.85 × MUF.',
    q: { q: 'The frequency is raised but stays below the MUF. What happens to the skip distance?', a: ['It increases', 'It decreases', 'It stays the same'], c: 0, why: 'A higher frequency is bent less, so only flatter rays return, and they come down farther away.' } },
  { t: 'Day frequency, night frequency', s: 'About half at night', set: { view: 'hf', f: 13.3, day: 1, dNm: 600 }, labels: ['Dead zone', 'Aircraft'],
    acts: [['day:0', 'Night'], ['f:5.6', '5.6 MHz'], ['day:1', 'Day'], ['f:13.3', '13.3 MHz']],
    b: `<p>By day the aircraft 600 NM out hears Shanwick on 13.3 MHz. Switch to <b>night</b>: the F layer rises and has fewer electrons, the skip distance jumps past the aircraft, and it sits in the <b>dead zone</b>.</p><p>Now try <b>5.6 MHz</b>: bent more strongly, it comes down closer, and without the D layer it is not absorbed. Contact again.</p><p>Rule of thumb: at night use about <b>half the day frequency</b>. That is why every HF family has frequencies from about 3 to 18 MHz.</p>`,
    x: 'Night: use a lower frequency, about half the day frequency. Less ionisation lowers the MUF and lengthens the skip; without the D layer low frequencies are not absorbed.',
    q: { q: 'HF contact on 13 MHz fades after sunset. What should the crew try?', a: ['A lower frequency', 'A higher frequency', 'The same frequency with more power'], c: 0, why: 'At night the MUF falls and the skip distance grows. A lower frequency comes back closer.' } },
  { t: 'Night effect on the ADF', s: 'NDB sky waves after dark', set: { view: 'hf', cam: 'near', f: 0.4, day: 0, dNm: 150 }, labels: ['Ground wave', 'E layer'], acts: [['day:1', 'Day'], ['day:0', 'Night']],
    b: `<p>An NDB transmits on LF or MF, here 400 kHz. By day the D layer swallows its sky waves: the ADF hears only the steady <b>ground wave</b>.</p><p>At night the D layer is gone and the <b>E layer</b> sends sky waves back, even close to the beacon. The ADF now receives ground wave and sky wave together. They arrive from slightly different directions with different phase and polarisation: the needle wanders and the signal fades. This is <b>night effect</b>.</p><p>It is worst around <b>dusk and dawn</b>, when the layers change, and at longer range from the beacon.</p>`,
    x: 'Night effect: sky wave contamination of LF/MF NDB signals. Greatest at dusk and dawn and at longer ranges. The needle wanders and bearings are unreliable; use NDBs close by and check with other aids.',
    q: { q: 'When is night effect on the ADF most marked?', a: ['Around dusk and dawn', 'Around local noon', 'Only in summer'], c: 0, why: 'At dusk and dawn the D layer forms or vanishes and the sky waves change fastest.' } },
  { t: 'Disturbances from the Sun', s: 'Flares, polar cap absorption, sporadic E', set: { view: 'globe', day: 1 },
    b: `<div><p>The ionosphere is not always calm:</p><ul><li>A <b>solar flare</b> floods the sunlit side with X-rays within minutes. The D layer becomes very dense and swallows HF: a <b>sudden ionospheric disturbance</b> (SID), an HF fade-out for minutes to hours.</li><li>After big solar proton events, <b>polar cap absorption</b> can block HF on polar routes for days.</li><li><b>Sporadic E</b>: patches of very dense E layer, mostly in summer. They can return frequencies that should escape and carry VHF far beyond the horizon.</li></ul></div><p>ICAO space weather advisories warn about HF, GNSS and radiation. On long ocean and polar flights the aircraft also carry SATCOM.</p>`,
    x: 'Sudden ionospheric disturbance: HF fade-out on the sunlit side after a solar flare. Polar cap absorption: HF blackout on polar routes. Sporadic E: unexpected long-range VHF and HF.',
    q: { q: 'A strong solar flare occurs. Where is HF lost first?', a: ['On the sunlit side of the Earth', 'On the night side', 'Only in the polar regions'], c: 0, why: 'The X-rays of the flare reach only the sunlit side and ionise the D layer there.' } },
  { g: 'VHF: line of sight' },
  { t: 'Line of sight', s: '1.23 × √height', set: { view: 'vhf', alt: 35000, hs: 0, dNm: 180 }, labels: ['Line of sight', 'VHF range'],
    acts: [['alt:35000', 'FL350'], ['alt:10000', 'FL100'], ['alt:3000', '3,000 ft']],
    b: `<div><p>VHF goes through the ionosphere and hardly follows the ground: it needs a <b>line of sight</b> between the antennas. The air bends it slightly, so the radio horizon is a bit farther than what the eye sees.</p><p>Range in NM ≈ <b>1.23 × √height in feet</b>:</p><ul><li>FL350: 1.23 × √35,000 ≈ 230 NM</li><li>FL100: 1.23 × √10,000 ≈ 123 NM</li><li>3,000 ft: about 67 NM</li></ul></div><p>The ring shows where the line of sight ends at this flight level. More transmitter power does not move it.</p>`,
    x: 'VHF range (NM) ≈ 1.23 × (√h transmitter + √h receiver), heights in feet. More power does not increase the line-of-sight range.',
    q: { q: 'What is the theoretical VHF range from FL250 to a station at sea level?', a: ['About 195 NM', 'About 123 NM', 'About 250 NM'], c: 0, why: '1.23 × √25,000 = 1.23 × 158 ≈ 195 NM.' } },
  { t: 'Both antennas count', s: 'Station on a hill', set: { view: 'vhf', alt: 10000, hs: 0, dNm: 140 }, labels: ['Line of sight', 'VHF range'],
    acts: [['hs:0', 'Station at sea level'], ['hs:1600', 'Station on a 1,600 ft hill'], ['alt:20000', 'Climb to FL200']],
    b: `<p>Each antenna has its own horizon, and the two add up. The aircraft at FL100 is 140 NM out: 1.23 × √10,000 = 123 NM. Out of range, the line passes under the curve of the Earth (red).</p><p>Put the station on a <b>1,600 ft hill</b>: 1.23 × √1,600 = 49 NM more, 172 NM in total. Contact. Climbing to FL200 works too.</p><p>Mountains between the antennas block VHF. A strong <b>temperature inversion</b> can bend VHF along the ground far beyond the horizon (ducting) and cause interference.</p>`,
    x: 'Add both radio horizons. Terrain causes shadows; super-refraction (ducting) under temperature inversions can give unusually long VHF ranges.',
    q: { q: 'Aircraft at FL100, ground antenna 400 ft. About how far is the VHF range?', a: ['About 148 NM', 'About 123 NM', 'About 172 NM'], c: 0, why: '1.23 × (√10,000 + √400) = 1.23 × (100 + 20) ≈ 148 NM.' } },
  { g: 'Over the ocean: HF, SATCOM and data link' },
  { t: 'Leaving VHF behind', s: 'HF voice and SELCAL', set: { view: 'vhf', alt: 35000, hs: 300, dNm: 320 }, labels: ['VHF range', 'Aircraft'], acts: [['view:vhf', 'VHF from the coast'], ['view:hf', 'HF across the ocean']],
    b: `<p>From the Irish coast VHF reaches about 250 NM at FL350. Farther out over the North Atlantic there is no VHF. For decades all oceanic messages went by <b>HF voice</b> through radio operators of Shanwick Radio and Gander Radio, who passed them on to the controllers.</p><p>HF uses <b>single sideband</b> (upper sideband): less power and bandwidth than normal AM. The noise on HF is tiring, so the crew does not listen all the time: the ground station calls the aircraft with <b>SELCAL</b>, a code of four letters sent as two pairs of tones. A chime sounds in the cockpit.</p>`,
    x: 'HF R/T uses SSB, upper sideband. SELCAL: four letters, two tone pairs; the crew keeps a listening watch by SELCAL and does a SELCAL check on first contact.',
    q: { q: 'What is SELCAL for?', a: ['To call one aircraft so the crew need not listen to HF all the time', 'To select the best HF frequency automatically', 'To encrypt data link messages'], c: 0, why: 'The ground station sends the four-letter code of one aircraft; only that aircraft hears the chime.' } },
  { t: 'SATCOM', s: 'Geostationary and Iridium', set: { view: 'sat', geo: 1, iri: 0, dNm: 600 }, labels: ['Geostationary satellite', 'Iridium', 'Ground earth station'],
    acts: [['iri', 'Iridium on or off'], ['play', 'Let Iridium move'], ['geo', 'Geostationary on or off']],
    b: `<p>Satellites relay voice and data between the aircraft and the ground, in the <b>L-band</b> (about 1.5–1.6 GHz), always in line of sight to the satellite.</p><ul><li>A <b>geostationary</b> satellite stands 35,786 km over the equator and keeps its place in the sky. Its coverage ends at about 80° latitude, where it sinks to the horizon (dashed ring: 5° above the horizon). A message needs about a quarter of a second up and down.</li><li><b>Iridium</b>: 66 satellites in low polar orbits (780 km). They pass messages to each other and cover the whole Earth, the poles too.</li></ul><p>A ground earth station links the satellite network to the air traffic centres.</p>`,
    x: 'Geostationary SATCOM does not cover the polar regions (above about 80° latitude). Low Earth orbit systems such as Iridium cover the whole globe. Aeronautical SATCOM uses the L-band.',
    q: { q: 'Why can a geostationary satellite not serve an aircraft over the North Pole?', a: ['It is below the horizon there', 'It moves too fast to be tracked', 'The ionosphere reflects its signal'], c: 0, why: 'The satellite stands over the equator. From very high latitudes it is at or below the horizon.' } },
  { t: 'CPDLC over the North Atlantic', s: 'Log on, clearances as text, ADS-C', set: { view: 'sat', geo: 1, dNm: 600, alt: 35000 }, labels: ['Shanwick OAC', 'Aircraft'],
    acts: [['cp:logon', 'Log on'], ['cp:climb', 'Request a climb'], ['cp:pos', 'ADS-C report'], ['cp:xfer', 'Cross 30°W']],
    b: `<p><b>CPDLC</b> (controller–pilot data link communications) sends clearances and requests as text: no misheard numbers, no HF noise. Over the ocean it runs as FANS 1/A over SATCOM, near land also over VHF data link.</p><ul><li>The crew <b>logs on</b> with the four-letter code of the centre: <b>EGGX</b> for Shanwick, CZQX for Gander.</li><li><b>ADS-C</b> sends position reports automatically, as agreed in a contract with the centre.</li><li>At the boundary the <b>current data authority</b> hands the connection to the next centre.</li></ul><p>In most of the North Atlantic between FL290 and FL410, CPDLC and ADS-C are required. HF voice stays as the backup. Try the buttons:</p><div class="cpdlc cplog"></div>`,
    x: 'CPDLC logon (AFN) with the ICAO code of the centre. CDA = current data authority, NDA = next data authority. ADS-C reports by contract: periodic, event or on demand. HF voice remains the backup.',
    q: { q: 'What does the crew send to start CPDLC with Shanwick?', a: ['A logon to EGGX', 'A SELCAL call to Shanwick Radio', 'Squawk 2000'], c: 0, why: 'CPDLC starts with a logon to the ATS unit, using its four-letter code; Shanwick is EGGX.' } },
];
let LES = null;
const lessonItems = LESSONS.filter(l => !l.g);
function buildLessons() {
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'funk', open: setupLesson, act, isActive, after: () => cpPanel() });
}
function resetState() { Object.assign(S, { f: 13.3, day: true, land: false, d: S30W, alt: 35000, hs: 300, geo: true, iri: false, play: false, layers: true, rays: true }); }
function setupLesson(k) {
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  resetState();
  if (s.f !== undefined) S.f = s.f;
  if (s.day !== undefined) S.day = !!s.day;
  S.dayK = S.day ? 1 : 0; // beim Öffnen gleich richtig, Umschalten gleitet
  if (s.dNm !== undefined) S.d = s.dNm * NM;
  ['alt', 'hs'].forEach(n => { if (s[n] !== undefined) S[n] = s[n]; });
  if (s.geo !== undefined) S.geo = !!s.geo; if (s.iri !== undefined) S.iri = !!s.iri;
  if (s.rays === 0) S.rays = false;
  if (lessonItems[k].t.startsWith('CPDLC')) { CP.logon = null; CP.log = []; cpPanel(); }
  compute(); syncUi(); go(s.view || 'hf', s.cam);
}
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
function isActive(g) {
  const [k, v] = g.split(':');
  if (k === 'f') return Math.abs(S.f - +v) < 0.05; if (k === 'day') return S.day === !!+v; if (k === 'land') return S.land === !!+v;
  if (k === 'dnm') return Math.abs(S.d / NM - +v) < 2; if (k === 'alt') return S.alt === +v; if (k === 'hs') return S.hs === +v;
  if (k === 'view') return S.view === v; if (g === 'geo') return S.geo; if (g === 'iri') return S.iri; if (g === 'play') return S.play;
  return false;
}
function act(g) {
  const [k, v] = g.split(':');
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 'cp') { cpAct(v); if (v === 'xfer' && S.view === 'sat') go('sat'); return; }
  if (k === 'f') S.f = +v; else if (k === 'day') S.day = !!+v; else if (k === 'land') S.land = !!+v; else if (k === 'dnm') S.d = +v * NM;
  else if (k === 'alt') S.alt = +v; else if (k === 'hs') S.hs = +v;
  else if (g === 'geo') S.geo = !S.geo; else if (g === 'iri') S.iri = !S.iri; else if (g === 'play') { S.play = !S.play; if (S.play) S.iri = true; }
  compute(); syncUi(); if (g === 'geo' && S.view === 'sat') go('sat');
}
