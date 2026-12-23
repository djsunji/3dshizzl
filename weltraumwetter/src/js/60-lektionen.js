// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter, Zustand und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 050 (Weltraumwetter-Meldungen) und 062 (Ausbreitung, GNSS-Fehler); Zahlen aus 05-rechnen.js.
const LESSONS = [
  { g: 'The Sun sends three things' },
  { t: 'What is space weather?', s: 'Light, particles and a cloud', labels: ['Sun', 'Earth', 'Plasma'],
    set: { mode: 'storm', view: 'sun', t: 2 },
    b: `<p><b>Space weather</b> is what the Sun does to the space around the Earth. A big eruption reaches us in three waves: <b>light</b>, <b>protons</b> and a <b>plasma cloud</b>.</p>
<p>For aviation four things matter: <b>HF radio</b>, <b>satellite navigation</b>, <b>satellite communication</b> and <b>radiation</b>.</p>
<ul><li>Watch the whole storm. The time at the bottom counts from the moment the flare is seen.</li><li>Distances are not to scale. The real Sun is 150 million km away.</li></ul>`,
    acts: [['at:2', 'Flare'], ['at:18', 'Protons'], ['at:27', 'Plasma cloud'], ['view:globe', 'The Earth']],
    x: 'Space weather affects HF COM, GNSS, SATCOM and radiation at flight levels. These are the four effects in ICAO advisories.',
    q: { q: 'Which list names the four effects of ICAO space weather advisories?', a: ['HF communication, GNSS, SATCOM, radiation', 'Wind, icing, turbulence, volcanic ash', 'VHF, weather radar, ILS, compass', 'Lightning, hail, HF, ozone'], c: 0, why: 'The advisories cover HF COM, GNSS, SATCOM and RADIATION.' } },
  { t: 'First the light', s: 'Solar flare: here in 8 minutes', labels: ['Solar flare', 'X-rays'],
    set: { mode: 'storm', view: 'sun', t: 1 },
    b: `<p>A <b>solar flare</b> is a flash on the Sun. Its <b>X-rays</b> travel at the speed of light and need about <b>8 minutes</b>. When we see the flare, its effect is already here: there is no warning.</p>
<p>Flares have classes: A, B, C, <b>M</b> and <b>X</b>. Each letter is <b>ten times</b> stronger than the one before. X1 is 10 times M1.</p>
<ul><li>This one is an X12.</li><li>The X-rays hit only the side of the Earth that faces the Sun.</li></ul>`,
    acts: [['at:1', 'Watch the flash'], ['view:globe', 'On the Earth'], ['tab:storm', 'Curves in the Storm tab']],
    x: 'Flare: electromagnetic radiation, 8 minutes, dayside only. Classes A, B, C, M, X in steps of ten.',
    q: { q: 'How much stronger is an X2 flare than an M2 flare?', a: ['10 times', '2 times', '100 times', 'They are equal'], c: 0, why: 'Each letter stands for a factor of ten. The number multiplies within the class.' } },
  { t: 'Then the protons', s: 'Minutes to hours, for days', labels: ['Protons', 'Sun'],
    set: { mode: 'storm', view: 'sun', t: 12 },
    b: `<p>Strong eruptions also throw out <b>protons</b>. The fastest arrive after some <b>10 minutes</b>, most of them within <b>hours</b>. They keep coming for days.</p>
<p>They are charged, so the magnetic field steers them to the <b>poles</b>. There they disturb HF radio, and the fastest ones raise the radiation dose.</p>
<ul><li>They do not fly straight. They follow the curved magnetic field of the Sun.</li></ul>`,
    acts: [['at:12', 'Watch them arrive'], ['view:pole', 'Over the pole']],
    x: 'Solar protons: minutes to hours after the flare, effects over the polar caps, for days.',
    q: { q: 'Where do solar protons have their main effect?', a: ['Over the polar regions', 'Along the equator', 'Only on the sunlit side', 'Evenly around the globe'], c: 0, why: 'The magnetic field guides charged particles to high latitudes.' } },
  { t: 'Last the plasma cloud', s: 'CME: one to three days', labels: ['Plasma', 'L1', 'Earth'],
    set: { mode: 'storm', view: 'sun', t: 21 },
    b: `<p>A <b>coronal mass ejection</b> (CME) is a huge cloud of plasma with its own magnetic field. It needs <b>one to three days</b>. This one takes 40 hours: about 1,000 km/s.</p>
<p>A satellite at point <b>L1</b>, 1.5 million km in front of the Earth, measures it first. From there it is only <b>15 to 60 minutes</b> to us.</p>
<ul><li>So the arrival can be forecast some days ahead, but its strength is known only in the last hour.</li><li>A flare can come without a CME, and a CME without a big flare.</li></ul>`,
    acts: [['at:21', 'Watch the cloud'], ['at:33', 'It passes L1'], ['view:field', 'It hits the shield']],
    x: 'Order: flare (8 minutes), protons (minutes to hours), CME (1 to 3 days).',
    q: { q: 'A large CME leaves the Sun towards the Earth. When does it arrive?', a: ['After one to three days', 'After 8 minutes', 'After 10 to 30 minutes', 'After about two weeks'], c: 0, why: 'The cloud moves at some 400 to 2,500 km/s. That gives between less than one and about three days.' } },
  { t: 'The magnetic storm', s: 'Kp index and aurora', labels: ['Magnetopause', 'Magnetic field', 'Solar wind'],
    set: { mode: 'storm', view: 'field', t: 36, layer: 'none' },
    b: `<p>The magnetic field of the Earth keeps the <b>solar wind</b> out. The cloud pushes this shield together and pours energy into it: a <b>geomagnetic storm</b>.</p>
<p>Its strength is the <b>Kp index</b>, from 0 to <b>9</b>, given every three hours. The <b>aurora</b> moves towards the equator as Kp rises.</p>
<ul><li>The shield normally reaches about 10 Earth radii towards the Sun. In a strong storm it is only about 6.</li><li>At Kp 9 the aurora stands near 48° magnetic latitude: over Zürich.</li></ul>`,
    acts: [['at:30', 'Before'], ['at:36', 'The cloud arrives'], ['view:pole', 'The aurora from above'], ['view:night', 'The night side']],
    x: 'Kp: 0 quiet, 5 storm (G1), 9 extreme (G5). High Kp: aurora and trouble at lower latitudes.',
    q: { q: 'What does a Kp index of 8 tell you?', a: ['A severe geomagnetic storm', 'A quiet magnetic field', 'A flare of class X8', 'Eight sunspots on the Sun'], c: 0, why: 'Kp runs from 0 to 9. Storms begin at 5, and 8 is severe (G4).' } },
  { t: 'R, S and G', s: 'The three NOAA scales', labels: ['Sun', 'Plasma'],
    set: { mode: 'storm', view: 'globe', t: 6 },
    b: `<p>Each wave has its own scale from 1 to 5:</p>
<ul><li><b>R</b>, radio blackout: from the X-rays. X1 is R3, X10 is R4.</li><li><b>S</b>, solar radiation storm: from the protons.</li><li><b>G</b>, geomagnetic storm: from the Kp index. Kp 5 is G1, Kp 9 is G5.</li></ul>
<ul><li>Follow the three numbers in the values at the top right while the storm runs.</li></ul>`,
    acts: [['at:6', 'R: flare'], ['at:18', 'S: protons'], ['at:44', 'G: storm']],
    x: 'R = X-rays, S = protons, G = magnetic storm. ICAO advisories use their own two levels instead: MOD and SEV.',
    q: { q: 'A bulletin says "G4 expected". What is coming?', a: ['A severe geomagnetic storm', 'A strong solar flare', 'A radio blackout of four hours', 'Gusts of 40 kt'], c: 0, why: 'G stands for geomagnetic storm. G4 means severe, Kp 8.' } },

  { g: 'HF radio' },
  { t: 'The D layer eats HF', s: 'A quiet day over the Atlantic', labels: ['D layer', 'F layer', 'A350'],
    set: { mode: 'hf', view: 'link', way: 'nat', com: 'hf', f: 8.9, xf: 1e-6, J: 0.02, kp: 2, dep: 0, utc: 13 },
    b: `<p>HF reaches far because the <b>F layer</b>, about 300 km up, sends it back to the ground. On the way it crosses the <b>D layer</b> at 60 to 90 km, twice.</p>
<p>The D layer <b>absorbs</b> HF. It exists only in <b>daylight</b>, and it takes most from <b>low</b> frequencies.</p>
<ul><li>Try the frequencies. By day the higher ones lose least.</li><li>At night 11.3 MHz and more pass through the F layer into space.</li></ul>`,
    acts: [['f:3.4', '3.4 MHz'], ['f:8.9', '8.9 MHz'], ['utc:1', 'Night'], ['utc:13', 'Day']],
    x: 'By day use higher HF frequencies, by night lower ones.',
    q: { q: 'Which layer absorbs HF signals during the day?', a: ['The D layer', 'The F2 layer', 'The ozone layer', 'The tropopause'], c: 0, why: 'The D layer weakens HF by day. The F layer reflects it.' } },
  { t: 'Flare: HF gone in minutes', s: 'Short-wave fadeout', labels: ['D layer', 'Absorbed', 'A350'],
    set: { mode: 'hf', view: 'link', way: 'nat', com: 'hf', f: 8.9, xf: 1.2e-3, J: 0.02, kp: 2, dep: 0, utc: 13 },
    b: `<p>The X-rays of a flare make the <b>D layer</b> much denser. The signal is weakened on the way up and again on the way down, until nothing is left. This is a <b>short-wave fadeout</b>.</p>
<p>It starts within minutes and lasts from some ten minutes to <b>one or two hours</b>.</p>
<ul><li>Compare the classes. An M5 weakens 8.9 MHz, an X12 kills it.</li><li>Look at the globe: only the <b>dayside</b> is hit, worst where the Sun is overhead.</li></ul>`,
    acts: [['xf:1e-6', 'Quiet'], ['xf:5e-5', 'M5'], ['xf:1.2e-3', 'X12'], ['view:globe', 'Dayside'], ['view:nightg', 'Night side']],
    x: 'Short-wave fadeout: sudden, dayside only, minutes to about two hours. Cause: X-rays strengthen the D layer.',
    q: { q: 'HF contact is lost suddenly at noon over the ocean. A strong flare was reported. How long will it probably last?', a: ['Some ten minutes to two hours', 'Two to three days', 'Until the next sunrise', 'About two weeks'], c: 0, why: 'The D layer recovers soon after the X-rays fade.' } },
  { t: 'Go up in frequency', s: 'What still works in a fadeout', labels: ['D layer', 'A350'],
    set: { mode: 'hf', view: 'link', way: 'nat', com: 'hf', f: 17.9, xf: 1.2e-3, J: 0.02, kp: 2, dep: 0, utc: 13 },
    b: `<p>The D layer takes less from <b>high</b> frequencies. In the same flare 8.9 MHz is lost, but <b>17.9 MHz</b> still gets through, weakly.</p>
<p>The upper limit is the <b>maximum usable frequency</b> (MUF). Above it the signal passes through the F layer into space.</p>
<ul><li>By day the MUF on this path is about 22 MHz, so 17.9 MHz is fine.</li><li>The HF tab draws the loss for every frequency.</li></ul>`,
    acts: [['f:5.6', '5.6 MHz'], ['f:8.9', '8.9 MHz'], ['f:13.3', '13.3 MHz'], ['f:17.9', '17.9 MHz'], ['tab:hf', 'Open the HF tab']],
    x: 'Flare on the dayside: try the highest frequency below the MUF.',
    q: { q: 'During a short-wave fadeout, which HF frequency has the best chance?', a: ['The highest one below the MUF', 'The lowest one available', 'Any, the loss is equal', 'One far above the MUF'], c: 0, why: 'Absorption in the D layer falls quickly with rising frequency.' } },
  { t: 'Polar cap absorption', s: 'No HF over the pole, for days', labels: ['A350', 'Iceland Radio', 'Absorbed'],
    set: { mode: 'hf', view: 'pole', way: 'pol', com: 'hf', f: 8.9, xf: 1e-6, J: 1500, kp: 2, dep: 0, utc: 15 },
    b: `<p>Protons from the Sun make a dense D layer over both <b>polar caps</b>. All HF frequencies are swallowed, by day and, less strongly, by night.</p>
<p>This <b>polar cap absorption</b> (PCA) starts within hours of the flare and lasts for <b>days</b>. Changing the frequency does not help.</p>
<ul><li>At S1 the high frequencies still work. At S3 nothing does.</li><li>Over the North Atlantic HF stays usable.</li></ul>`,
    acts: [['J:0.02', 'Quiet'], ['J:10', 'S1'], ['J:1500', 'S3'], ['view:link', 'Side view'], ['way:nat', 'North Atlantic']],
    x: 'Polar cap absorption: protons, high latitudes, day and night, lasting days. ICAO: MOD from 2 dB, SEV from 5 dB.',
    q: { q: 'What is typical of polar cap absorption?', a: ['It can block HF at high latitudes for several days', 'It lasts a few minutes on the dayside', 'It only affects VHF', 'It occurs only at the equator'], c: 0, why: 'Protons arrive for days and are guided to the polar caps.' } },
  { t: 'Under the aurora', s: 'Storm at Kp 9', labels: ['A350', 'Shanwick', 'Absorbed'],
    set: { mode: 'hf', view: 'pole', way: 'nat', com: 'hf', f: 5.6, xf: 1e-6, J: 0.02, kp: 9, dep: 0, utc: 23 },
    b: `<p>Electrons that light up the <b>aurora</b> also strengthen the D layer below it. HF that crosses this belt gets weak and flutters. This is <b>auroral absorption</b>.</p>
<p>At low Kp the belt lies in the far north. In a storm it moves over the <b>North Atlantic</b> tracks.</p>
<ul><li>Compare Kp 3 and Kp 9 on the same path.</li><li>ICAO levels: MOD at Kp 8, SEV at Kp 9.</li></ul>`,
    acts: [['kp:3', 'Kp 3'], ['kp:6', 'Kp 6'], ['kp:9', 'Kp 9'], ['view:link', 'The path']],
    x: 'High Kp: the auroral belt moves towards the equator and disturbs HF on routes that are normally free.',
    q: { q: 'Why can HF fail on North Atlantic tracks at Kp 9, but not at Kp 3?', a: ['The auroral belt has moved south over the tracks', 'The tracks move north in a storm', 'The Sun is lower at Kp 9', 'The aircraft flies faster'], c: 0, why: 'The belt lies near 60° magnetic latitude at Kp 3 and near 48° at Kp 9.' } },
  { t: 'The day after: go down', s: 'The F layer is thin', labels: ['F layer', 'Above', 'A350'],
    set: { mode: 'hf', view: 'link', way: 'nat', com: 'hf', f: 13.3, xf: 1e-6, J: 0.02, kp: 4, dep: 0.55, utc: 13 },
    b: `<p>After a big storm the <b>F layer</b> stays thin for a day or two. The <b>MUF</b> falls, here from 22 to about 10 MHz. High frequencies now pass straight into space.</p>
<p>The remedy is the opposite of a flare: choose a <b>lower</b> frequency.</p>
<ul><li>13.3 MHz escapes, 8.9 MHz comes back.</li><li>ICAO levels: MOD when the MUF is 30 % lower than usual, SEV at 50 %.</li></ul>`,
    acts: [['f:13.3', '13.3 MHz'], ['f:8.9', '8.9 MHz'], ['f:5.6', '5.6 MHz'], ['dep:0', 'Without a storm'], ['dep:0.55', 'After the storm']],
    x: 'Flare: absorption, go higher. After a storm: low MUF, go lower.',
    q: { q: 'One day after a severe magnetic storm the MUF is down by half. What do you do on HF?', a: ['Choose a lower frequency', 'Choose a higher frequency', 'Wait 10 minutes for the flare to end', 'Change to amplitude modulation'], c: 0, why: 'Frequencies above the MUF are not returned to the ground.' } },
  { t: 'When HF is silent', s: 'SATCOM, CPDLC and their limits', labels: ['Geostationary', 'Low orbit', 'A350'],
    set: { mode: 'hf', view: 'sat', way: 'nat', com: 'geo', f: 8.9, xf: 1.2e-3, J: 1500, kp: 2, dep: 0, utc: 13 },
    b: `<p><b>SATCOM</b> uses about 1,500 MHz. The D layer does not stop it, so voice and <b>CPDLC</b> continue by satellite.</p>
<p><b>Geostationary</b> satellites stand over the equator. North of about <b>80°</b> they are at or below the horizon. Satellites in <b>low polar orbits</b> (Iridium) cover the poles too.</p>
<ul><li>Send the aircraft to the pole and compare both systems.</li><li>In a strong storm SATCOM can flicker too, but it rarely fails.</li></ul>`,
    acts: [['way:nat', 'North Atlantic'], ['way:pol', 'Near the pole'], ['com:geo', 'Geostationary'], ['com:leo', 'Low orbit']],
    x: 'Geostationary SATCOM: no coverage above about 80° latitude. HF was the classic polar link, and it is the one that fails first.',
    q: { q: 'Why does a flight at 85° N not reach a geostationary satellite?', a: ['The satellite is below the horizon', 'The aurora reflects all signals', 'The D layer absorbs 1,500 MHz', 'It is too cold for the antenna'], c: 0, why: 'Seen from more than about 81° latitude a satellite above the equator does not rise.' } },

  { g: 'GPS and the ionosphere' },
  { t: 'The signal is late', s: 'Electrons on the way', labels: ['A350', 'Ionosphere'],
    set: { mode: 'gnss', view: 'sky', place: 'ZRH', rx: 'l1', layer: 'tec', ts: 0, sc: 0.1, gutc: 13, gkp: 2 },
    b: `<p>GPS signals pass the <b>ionosphere</b>. Free electrons delay them, and the receiver takes the delay for extra distance. This is the largest natural error of GPS.</p>
<p>The number of electrons on the way is the <b>TEC</b>. One unit delays the L1 signal by <b>16 cm</b>. By day it adds up to several metres, more for <b>low</b> satellites.</p>
<ul><li>Coloured dots show where each signal passes the layer.</li><li>At night the delay is small.</li></ul>`,
    acts: [['gutc:13', 'Day'], ['gutc:2', 'Night'], ['view:tec', 'TEC on the globe'], ['tab:gnss', 'Open the GPS tab']],
    x: 'Ionospheric delay is the largest GNSS signal error. It is greatest in the early afternoon and for satellites near the horizon.',
    q: { q: 'What does the ionosphere do to a GPS signal?', a: ['It delays the code, so the distance seems too long', 'It makes the satellite clock run slow', 'It reflects it back to space', 'It changes the orbit of the satellite'], c: 0, why: 'The code arrives late. The receiver measures too great a distance.' } },
  { t: 'Three ways to correct it', s: 'Model, SBAS, two frequencies', labels: ['A350', 'Ionosphere'],
    set: { mode: 'gnss', view: 'sky', place: 'ZRH', rx: 'l1', layer: 'tec', ts: 1, sc: 0.1, gutc: 13, gkp: 6 },
    b: `<p>Here a storm has pushed the TEC up: the worst delay is about 34 m. How much of it remains depends on the receiver.</p>
<ul><li><b>L1 only</b>: a simple model in the GPS message removes about half.</li><li><b>SBAS</b> (EGNOS, WAAS): ground stations measure the delay and send a correction by satellite.</li><li><b>Two frequencies</b> (L1 and L5): the delay differs between them, so the receiver calculates it away.</li></ul>`,
    w: `<p>Here a storm has pushed the TEC up: the worst delay is about 34 m. How much of it remains depends on the receiver.</p><ul><li><b>L1 only</b>: a simple model in the GPS message removes about half.</li><li><b>SBAS</b> (EGNOS, WAAS): ground stations measure the delay and send a correction by satellite.</li><li><b>Two frequencies</b> (L1 and L5): the delay differs between them, so the receiver calculates it away.</li></ul>`,
    acts: [['rx:l1', 'L1 only'], ['rx:sbas', 'SBAS'], ['rx:dual', 'L1 and L5'], ['ts:0', 'Without a storm'], ['ts:1', 'Storm']],
    x: 'Dual-frequency receivers eliminate almost all of the ionospheric error, because the delay depends on the frequency.',
    q: { q: 'How can a receiver remove most of the ionospheric error by itself?', a: ['By using two frequencies', 'By using a bigger antenna', 'By tracking only low satellites', 'By switching to HF'], c: 0, why: 'The delay depends on the frequency. Comparing two of them gives the delay itself.' } },
  { t: 'Scintillation after sunset', s: 'No storm needed', labels: ['A350', 'Ionosphere'],
    set: { mode: 'gnss', view: 'sky', place: 'GRU', rx: 'l1', layer: 'sci', ts: 0, sc: 1, gutc: 0.5, gkp: 2 },
    b: `<p>Near the <b>magnetic equator</b> the ionosphere becomes bubbly after <b>sunset</b>. Signals that pass the bubbles flicker: <b>scintillation</b>. The receiver can lose satellites.</p>
<p>It happens mostly between sunset and midnight or a little later, about 10° to 20° either side of the magnetic equator. No solar storm is needed.</p>
<ul><li>São Paulo at 21:30 local time: some signals are lost (red), others noisy (amber).</li><li>At noon there is nothing.</li></ul>`,
    acts: [['gutc:0.5', 'Evening'], ['gutc:15', 'Noon'], ['view:tec', 'The belt on the globe'], ['sc:0.3', 'A quiet season']],
    x: 'Scintillation: equatorial region after sunset, and the auroral zone in storms. It can cause loss of lock.',
    q: { q: 'Where and when is GNSS scintillation most common?', a: ['Near the magnetic equator after sunset', 'At middle latitudes at noon', 'Over deserts at sunrise', 'Over the oceans in winter only'], c: 0, why: 'After sunset the equatorial ionosphere becomes unstable and forms bubbles.' } },
  { t: 'Storm in the north', s: 'Satellites drop out', labels: ['A350', 'Ionosphere'],
    set: { mode: 'gnss', view: 'sky', place: 'ANC', rx: 'sbas', layer: 'sci', ts: 0, sc: 0.1, gutc: 9, gkp: 9 },
    b: `<p>In a magnetic storm the signals flicker under the <b>aurora</b> as well. Here an A350 is near Anchorage at Kp 9, at night.</p>
<p>The receiver loses satellites. Those that remain stand badly in the sky, and the position gets uncertain.</p>
<ul><li>Compare Kp 2 and Kp 9 in the values at the top right.</li><li>The same flicker also weakens SATCOM.</li></ul>`,
    acts: [['gkp:2', 'Kp 2'], ['gkp:6', 'Kp 6'], ['gkp:9', 'Kp 9'], ['view:tec', 'On the globe'], ['place:ZRH', 'Zürich']],
    x: 'High latitudes: scintillation goes with the aurora and rises with Kp.',
    q: { q: 'Which GNSS problem do you expect near the aurora during a storm?', a: ['Fluctuating signals and loss of satellites', 'A constant error of exactly 16 cm', 'Better accuracy, because signals are stronger', 'None, GNSS uses UHF'], c: 0, why: 'Irregular electron density makes amplitude and phase fluctuate, and receivers lose lock.' } },
  { t: 'No LPV today', s: 'Integrity goes first', labels: ['A350', 'Ionosphere'],
    set: { mode: 'gnss', view: 'sky', place: 'ZRH', rx: 'sbas', layer: 'tec', ts: 1, sc: 0.1, gutc: 13, gkp: 9 },
    b: `<p>An <b>LPV</b> approach uses SBAS for a glide path. The receiver calculates a <b>protection level</b>: the error that it can still rule out.</p>
<p>In the storm the position is still good to a few metres. But the ionosphere is so uneven that the protection level grows above the <b>alert limit of 50 m</b>. LPV is not available.</p>
<ul><li>The accuracy is fine, the <b>integrity</b> is not.</li><li>Take an ILS, or the LNAV minimum if RAIM allows it.</li></ul>`,
    acts: [['gkp:2', 'Kp 2'], ['gkp:9', 'Kp 9'], ['view:near', 'Close to the aircraft'], ['tab:gnss', 'Protection level']],
    x: 'In storms approaches with vertical guidance by SBAS fail first. Have an ILS or another ground-based approach ready.',
    q: { q: 'During a storm the vertical protection level is 56 m, the alert limit 50 m. What follows?', a: ['The LPV approach must not be flown', 'The approach may be flown with 6 m added to the minimum', 'The position is wrong by 56 m', 'Only the autopilot is affected'], c: 0, why: 'When the protection level exceeds the alert limit, integrity is not assured and the service is not available.' } },

  { g: 'The ICAO advisory' },
  { t: 'Who warns the crews?', s: 'Centres, effects, two levels', labels: [],
    set: { mode: 'adv', view: 'area', adv: 'flare', line: 'eff', quiz: false },
    b: `<p>Since November 2019 ICAO <b>space weather centres</b> watch the Sun around the clock. They take turns in issuing the <b>space weather advisory</b> (SWX ADVISORY). It comes with the briefing, like other weather reports.</p>
<p>There are only two levels: <b>MOD</b> (moderate) and <b>SEV</b> (severe).</p>
<ul><li>Centres: SWPC (USA), PECASUS (Europe), ACFJ (Australia, Canada, France, Japan), CRC (China, Russia).</li><li>No SIGMET and no NOTAM is issued from an advisory.</li></ul>`,
    acts: [['adv:flare', 'HF: flare'], ['adv:polar', 'HF: polar cap'], ['adv:gnss', 'GNSS'], ['adv:rad', 'Radiation']],
    x: 'The advisory is issued by a space weather centre (SWXC). Levels: MOD and SEV.',
    q: { q: 'Which message warns of effects on HF, GNSS or radiation by the Sun?', a: ['Space weather advisory', 'SIGMET', 'AIRMET', 'SNOWTAM'], c: 0, why: 'Space weather has its own advisory, issued by the ICAO space weather centres.' } },
  { t: 'Read the advisory', s: 'Line by line', labels: [],
    set: { mode: 'adv', view: 'area', adv: 'flare', line: 'obs', quiz: false },
    b: `<p>The text further down is an exercise. <b>OBS SWX</b> is what is observed now, <b>FCST SWX</b> what is expected after 6, 12, 18 and 24 hours.</p>
<p>The level stands in front of the area: <b>SEV DAYSIDE</b> is severe on the whole sunlit side. <b>NO SWX EXP</b> means that nothing is expected.</p>
<ul><li>Tap a line in the Advisory tab. The globe shows the area for that time.</li><li>In texts before November 2025 the level stood in the line SWX EFFECT, and DAYSIDE was called DAYLIGHT SIDE.</li></ul>`,
    acts: [['line:obs', 'Observed'], ['line:f6', 'In 6 hours'], ['tab:adv', 'Read the text']],
    x: 'OBS = observed, FCST = forecast for +6, +12, +18 and +24 hours. All times are UTC.',
    q: { q: 'OBS SWX: 12/1410Z SEV DAYSIDE. What does it mean?', a: ['Severe effect on the sunlit side, observed on day 12 at 14:10 UTC', 'Severe weather by day for the next 12 hours', 'Effect from 12:00 to 14:10 UTC', 'Severe effect at FL 120 to FL 141'], c: 0, why: 'First day and time, then the level, then the area.' } },
  { t: 'Bands and polygons', s: 'Where exactly?', labels: [],
    set: { mode: 'adv', view: 'area', adv: 'polar', line: 'obs', quiz: false },
    b: `<p>Areas are given in bands of 30° latitude:</p>
<ul><li><b>HNH</b> 60 to 90° N, <b>MNH</b> 30 to 60° N, <b>EQN</b> 0 to 30° N.</li><li><b>EQS</b> 0 to 30° S, <b>MSH</b> 30 to 60° S, <b>HSH</b> 60 to 90° S.</li></ul>
<ul><li>Longitudes follow, such as W180 - E180 for all around.</li><li>Smaller areas are polygons: corner after corner, and back to the first.</li></ul>`,
    acts: [['adv:polar', 'Two bands'], ['adv:gnss', 'Polygon'], ['line:f6', 'In 6 hours'], ['line:obs', 'Observed']],
    x: 'H, M or EQ for high, middle, equatorial. NH, SH, or N and S for the hemisphere. Each band is 30° wide.',
    q: { q: 'Which band contains Zürich (47° N)?', a: ['MNH', 'HNH', 'EQN', 'MSH'], c: 0, why: 'MNH covers 30° N to 60° N.' } },
  { t: 'Radiation has flight levels', s: '30 and 80 µSv/h', labels: [],
    set: { mode: 'adv', view: 'area', adv: 'rad', line: 'obs', quiz: false },
    b: `<p>Very few flares send protons that are fast enough to raise the dose at flight levels. Then a <b>RADIATION</b> advisory follows. It is the only one that names <b>flight levels</b>.</p>
<p><b>MOD</b> means 30 µSv/h or more, <b>SEV</b> 80 µSv/h or more.</p>
<ul><li>Descending and flying farther from the pole both reduce the dose.</li><li>The page <a href="../strahlung/">Cosmic Radiation</a> flies through such a storm.</li></ul>`,
    acts: [['line:obs', 'Observed'], ['line:f6', 'In 6 hours']],
    x: 'RADIATION: MOD from 30 µSv/h, SEV from 80 µSv/h. Remedy: lower level, lower latitude.',
    q: { q: 'Which advisory gives flight levels?', a: ['RADIATION', 'HF COM', 'GNSS', 'None of them'], c: 0, why: 'The dose depends on altitude. HF and GNSS are affected at all levels.' } },

  { g: 'In the cockpit' },
  { t: 'Before a polar flight', s: 'Plan the route around it', labels: ['A350'],
    set: { mode: 'adv', view: 'area', quiz: true, qk: 0, qa: -1 },
    b: `<p>New York to Seoul leads over the pole. With <b>HF SEV</b> in the band HNH you may lose contact for hours, and geostationary SATCOM does not reach there either.</p>
<p>Operators then plan <b>south of the area</b>. That takes longer and needs more fuel, so the decision belongs in the flight planning, not in the cruise.</p>
<ul><li>Check three things: communication, navigation and radiation.</li><li>Answer the case in the Advisory tab.</li></ul>`,
    acts: [['qk:0', 'The polar route'], ['tab:adv', 'Decide']],
    x: 'Before polar flights check the space weather. Without a reliable link choose another route.',
    q: { q: 'HF COM SEV is reported for HNH. Which flight must be looked at first?', a: ['New York to Seoul over the pole', 'Dubai to Johannesburg', 'Singapore to Sydney', 'Zürich to Palma'], c: 0, why: 'HNH covers 60° N to 90° N. Only the polar flight goes there.' } },
  { t: 'Four days in one minute', s: 'The whole storm once more', labels: ['Sun', 'Earth'],
    set: { mode: 'storm', view: 'globe', layer: 'hf', t: 3 },
    b: `<p>Watch the HF map through the whole event. First the <b>dayside</b> goes out for an hour. Then the <b>polar caps</b> stay dark for days. After 40 hours the <b>auroral belts</b> widen, and at the end the MUF is low.</p>
<p>Three causes, three places, three durations.</p>
<ul><li>Switch the map to GPS and look at hours 40 to 60.</li><li>Then solve the eight cases in the Advisory tab.</li></ul>`,
    acts: [['layer:hf', 'HF map'], ['layer:tec', 'TEC map'], ['layer:sci', 'Scintillation'], ['at:3', 'From the flare'], ['quiz:1', 'Eight cases']],
    x: 'Flare: dayside, up to two hours. Protons: polar caps, days. CME: aurora and GNSS, one to two days, low MUF afterwards.',
    q: { q: 'HF is lost at high latitudes on the night side, twelve hours after a flare. What is the cause?', a: ['Polar cap absorption by protons', 'The short-wave fadeout of the flare', 'The arrival of the X-rays', 'Normal conditions at night'], c: 0, why: 'The fadeout is long over and never affects the night side. Protons act at the poles for days.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'weltraumwetter', open: openLesson, act, isActive, after: lessonAdv }); }
// Lektionen über die Meldung zeigen deren ganzen Text unter dem Schritt
function lessonAdv(k, step) { const l = LESSONS.filter(l => l.t)[k]; if (!l || l.set.mode !== 'adv' || l.set.quiz || !/^(Watch|Try it)$/.test(step)) return; const h = document.createElement('div'); h.className = 'advhost'; document.querySelector('#lessons .rl-body').appendChild(h); setOut(h, advHtml()); }
const NUM = /^(f|xf|J|kp|dep|utc|ts|sc|gutc|gkp|qk|qa)$/, ONE = { f: 'hf', xf: 'hf', J: 'hf', kp: 'hf', dep: 'hf', utc: 'hf', way: 'hf', com: 'hf', place: 'gnss', rx: 'gnss', ts: 'gnss', sc: 'gnss', gutc: 'gnss', gkp: 'gnss', adv: 'adv', line: 'adv', quiz: 'adv', qk: 'adv', qa: 'adv' };
function openLesson(k) {
  const s = LESSONS.filter(l => l.t)[k].set; for (const n in s) if (!/^(mode|view|t)$/.test(n)) S[n] = s[n]; if (s.mode === 'storm' && !s.layer) S.layer = 'hf'; if (s.mode === 'storm' && !s.f) S.f = 8.9;
  S.play = true; setMode(s.mode, s.view, s.t || 0);
}
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'at') { S.t = +v; S.play = true; syncUi(); return; }
  if (ONE[k] && S.mode !== ONE[k]) setMode(ONE[k]);
  S[k] = k === 'quiz' ? v === '1' : NUM.test(k) ? +v : v;
  if (k === 'layer' && S.mode === 'storm' && /sun|field/.test(S.view)) go('globe');
  if (k === 'way') go(S.com !== 'hf' ? 'sat' : S.view === 'sat' ? 'link' : S.view);
  if (k === 'com') go(v === 'hf' ? 'link' : 'sat');
  if (k === 'f' && S.com !== 'hf') { S.com = 'hf'; go('link'); }
  if (k === 'place') go(S.view);
  if (k === 'adv') { S.quiz = false; if (S.line === 'head' || S.line === 'eff' || S.line === 'nr') S.line = 'obs'; go('area'); }
  if (k === 'line') { S.quiz = false; go(S.view); }
  if (k === 'quiz' || k === 'qk') { S.quiz = k === 'qk' || v === '1'; S.qa = -1; go('area'); if (g === 'quiz:1') Rahmen.show('adv', true); }
  syncUi();
}
function isActive(g) { const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); return k === 'view' ? S.view === v : k === 'at' || k === 'tab' ? false : k === 'quiz' ? S.mode === 'adv' && S.quiz === (v === '1') : k === 'qk' ? S.quiz && S.qk === +v : k === 'adv' || k === 'line' ? !S.quiz && S[k] === v : NUM.test(k) ? Math.abs(S[k] - +v) < 1e-9 * Math.max(1, Math.abs(+v)) + 1e-12 : String(S[k]) === v; }
