// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Ort, Tageszeit, Felder und Ansicht ein. Inhalt nach den
// EASA-Lernzielen 062 Radio Navigation (NDB/ADF). Zahlen aus dem Modell stehen als <span data-v="…"> im Text.
const LESSONS = [
  { g: 'A wave without a direction' },
  { t: 'One mast, no secret', s: 'The station does not know where you are',
    set: { scn: 'orbit', obrg: 60, pat: false, view: 'over', rate: 6 }, labels: ['NDB WLD', 'A321neo'],
    b: `<p>An NDB is a simple radio transmitter. Its waves spread out like rings on a pond, <b>the same in every direction</b>. There is no beam and no hidden code. The direction has to be found <b>in the aircraft</b>.</p>
<ul><li>The blue rings are one wavelength apart, drawn to scale: <b>857 m</b> at 350 kHz.</li><li>The white line is the way of the wave. The pink line is where the ADF needle points.</li><li>Station bearing from the nose: <b><span data-v="rb"></span></b>.</li></ul>`,
    acts: [['waves:1|pat:0', 'Waves'], ['waves:0|pat:1', 'Radiated strength'], ['view:over', 'Overview'], ['view:top', 'Map'], ['view:chase', 'Behind']],
    x: 'NDB = non-directional beacon, on the ground. ADF = automatic direction finder, in the aircraft.',
    q: { q: 'Which part of the NDB/ADF system measures the direction?', a: ['The ADF antenna in the aircraft', 'The NDB antenna', 'A monitor on the ground', 'The compass'], c: 0, why: 'The beacon radiates the same signal in all directions.' } },
  { t: 'Look at the station', s: 'Long waves, short mast',
    set: { scn: 'probe', pbrg: 60, pnm: 4, view: 'stn' }, labels: ['Antenna wires', 'Transmitter', 'Mast', 'NDB WLD', 'A321neo'],
    b: `<p>Two masts of <b>24 m</b> carry a few wires. A cable from the hut feeds them in the middle. Compared with a wavelength of 857 m this antenna is tiny, so it wastes most of its power as heat.</p>
<ul><li>Fine lines on the grass: wires buried in the ground. They are the second half of the antenna.</li><li>The electric field stands <b>vertically</b>: vertical polarisation.</li><li>Power: about <b>25 W</b> for a locator near a runway, up to some <b>kilowatts</b> for long distances over the sea.</li></ul>`,
    acts: [['view:stn', 'Station'], ['view:over', 'Overview'], ['waves:0|pat:1|view:over', 'Radiated strength']],
    x: 'ICAO band: 190 to 1,750 kHz (LF and MF). A locator is a small NDB for the approach, range 10 to 25 NM.',
    q: { q: 'What is the wavelength of an NDB on 300 kHz?', a: ['1,000 m', '100 m', '1 m', '10 km'], c: 0, why: '300,000 km/s divided by 300 kHz is 1 km.' } },
  { t: 'What you hear', s: 'Ident, A1A, A2A and BFO',
    set: { scn: 'orbit', obrg: 100, view: 'over', aux: 'key', rate: 6 }, labels: ['NDB WLD', 'A321neo', 'Antenna wires', 'Transmitter', 'Mast'],
    b: `<p>The station sends its name in Morse. Press the button and listen. This one is <b>WLD</b>.</p>
<p style="font:700 17px/1.6 ui-monospace,monospace;letter-spacing:.12em">W ·−− &nbsp; L ·−·· &nbsp; D −··</p>
<ul><li><b>A2A:</b> the carrier stays on, the ident is a tone on top. You hear it directly.</li><li><b>A1A:</b> the carrier itself is switched. It has no tone, so the receiver adds one: the <b>BFO</b>. The needle may wander in the gaps.</li><li>The ident is your <b>only</b> proof that the station works.</li></ul>`,
    acts: [['ident:1', 'Hear the ident'], ['em:a2a', 'A2A'], ['em:a1a', 'A1A'], ['view:over', 'Overview'], ['view:stn', 'Station']],
    x: 'N0N A1A: BFO on for tuning, ident and monitoring. N0N A2A: BFO helps with tuning, off for the ident.',
    q: { q: 'You tune an NDB with emission N0N A1A and hear nothing. What do you do first?', a: ['Switch on the BFO', 'Switch off the sense antenna', 'Climb', 'Turn the aircraft by 90°'], c: 0, why: 'A bare carrier has no tone. The beat frequency oscillator makes it audible.' } },
  { g: 'Finding the direction' },
  { t: 'A loop on the grass', s: 'Two sides, one difference',
    set: { scn: 'probe', lt: 0, view: 'loop' }, labels: ['Loop antenna', 'Wave from the NDB', 'Voltage', 'Difference'],
    b: `<p>This wire frame is a <b>loop antenna</b>. The green wave comes from the NDB. It pushes a voltage into both vertical sides (<b>amber</b>). The loop only delivers the <b>difference</b> between them (<b>white</b>).</p>
<ul><li><b>Pointing at the station:</b> the wave reaches one side a little earlier. The voltages differ, the signal is largest.</li><li><b>Turned by 90°:</b> both sides are hit at the same moment. The difference is zero. This is the <b>null</b>.</li><li>Signal now: <b><span data-v="lsig"></span></b>.</li></ul>`,
    acts: [['lt:0', 'Point at it'], ['lt:30', '30°'], ['lt:60', '60°'], ['lt:90', '90°: null'], ['lt:180', '180°'], ['view:loop', 'Loop']],
    x: 'Loop plane towards the station: maximum. Loop plane at right angles: null.',
    q: { q: 'Why is the signal of a loop zero when it stands across the wave?', a: ['Both vertical sides get the same voltage and cancel', 'The wave cannot pass the frame', 'The station is too far away', 'The horizontal sides block it'], c: 0, why: 'Same voltage in both sides, so no current flows round the loop.' } },
  { t: 'Why the null is better', s: 'Sharp beats loud',
    set: { scn: 'probe', lt: 90, pat: true, view: 'loop' }, labels: ['Loop antenna'],
    b: `<p>The figure of eight shows how strongly the loop receives from each side. Turn it a little and watch the number.</p>
<ul><li>Near the <b>maximum</b>, 10° change the signal from 100 to <b>98 %</b>. You would not notice.</li><li>Near the <b>null</b>, the same 10° change it from 0 to <b>17 %</b>. That is easy to see and hear.</li><li>So the ADF always looks for the null.</li></ul>`,
    acts: [['lt:0', 'Maximum'], ['lt:10', '10° beside'], ['lt:90', 'Null'], ['lt:100', '10° beside'], ['lt:270', 'The other null'], ['view:loop', 'Loop']],
    x: 'Polar diagram of a loop: figure of eight with two sharp nulls.',
    q: { q: 'How many nulls does a loop antenna have in one full turn?', a: ['Two', 'One', 'Four', 'None'], c: 0, why: 'They lie 180° apart. That is the next problem.' } },
  { t: 'Front or back?', s: 'The sense antenna decides',
    set: { scn: 'probe', lt: 180, pat: true, sense: true, view: 'loop' }, labels: ['Loop antenna', 'Sense antenna'],
    b: `<p>With two nulls the station could be ahead or behind. A single vertical wire, the <b>sense antenna</b>, receives the same from all sides (dashed green circle). Add it to the loop.</p>
<ul><li>In one half of the eight both signals add up, in the other half they cancel.</li><li>The result is a heart shape, a <b>cardioid</b>. It has only <b>one null</b>.</li><li>Its null is less sharp than that of the loop. The cardioid tells the side, the loop gives the exact angle.</li></ul>`,
    acts: [['sense:0', 'Loop only'], ['sense:1', 'Loop + sense'], ['lt:0', '0°'], ['lt:90', '90°'], ['lt:180', '180°'], ['lt:270', '270°']],
    x: 'Loop + sense = cardioid with one null. The sense antenna resolves the 180° ambiguity.',
    q: { q: 'Which polar diagram belongs to the sense antenna alone?', a: ['A circle', 'A figure of eight', 'A cardioid', 'A narrow beam'], c: 0, why: 'A vertical wire receives equally well from all horizontal directions.' } },
  { t: 'The loop in the aircraft', s: 'Nothing has to turn any more',
    set: { scn: 'orbit', obrg: 210, onm: 4, view: 'ac', rate: 2, waves: false }, labels: ['ADF antenna', 'Nose = 0°', 'Wave from the NDB', 'Needle', 'NDB WLD', 'A321neo'],
    b: `<p>On the A321neo it all sits in one flat cover on top of the fuselage: <b>two crossed loops</b>, one along and one across, and the sense antenna. A computer compares the two loop signals and finds the null without moving parts.</p>
<ul><li>The result is the <b>relative bearing</b>, counted clockwise from the nose: <b><span data-v="rb"></span></b>.</li><li>Magnetic heading <b><span data-v="hdg"></span></b> plus relative bearing gives the magnetic bearing to the station: <b><span data-v="qdm"></span></b>.</li><li>A wrong compass therefore makes a wrong bearing.</li></ul>`,
    acts: [['view:ac', 'Close up'], ['view:chase', 'Behind'], ['view:over', 'Overview'], ['view:top', 'Map']],
    x: 'Heading + relative bearing = bearing to the station. An RMI does this sum for you.',
    q: { q: 'Magnetic heading 250°, relative bearing 150°. Magnetic bearing to the NDB?', a: ['040°', '100°', '220°', '400°'], c: 0, why: '250 + 150 = 400, minus 360 = 040°.' } },
  { g: 'Range and night' },
  { t: 'Along the ground', s: 'Sea carries further than land',
    set: { scn: 'reg', P: 400, rbrg: 100, rnm: 32, view: 'over' }, labels: ['NDB PIN', 'A321neo', 'Bay of Biscay', 'Pyrenees'],
    b: `<p>Now you see the real coast of south-west France, 330 km in each direction. By day the wave creeps along the ground as a <b>surface wave</b> and follows the curve of the Earth. The bright edge is the range with <b><span data-v="pw"></span></b>.</p>
<ul><li>Salt water conducts well: <b>3 × √P</b> = <b><span data-v="rs"></span></b> over the sea.</li><li>Land absorbs more: <b>2 × √P</b> = <b><span data-v="rl"></span></b>.</li><li>Double range needs <b>four times</b> the power. Compare 100 W with 400 W.</li></ul>`,
    acts: [['P:25', '25 W'], ['P:100', '100 W'], ['P:400', '400 W'], ['P:1600', '1,600 W'], ['view:over', 'Overview'], ['view:top', 'Map']],
    x: 'Range in NM ≈ 3√P over sea, 2√P over land, P in watts. Low frequency and wet ground also help.',
    q: { q: 'An NDB reaches 30 NM with 100 W. Which power does it need for 60 NM?', a: ['400 W', '200 W', '1,000 W', '800 W'], c: 0, why: 'Twice the range, four times the power.' } },
  { t: 'The day keeps order', s: 'The D layer swallows the sky wave',
    set: { scn: 'reg', P: 1600, rbrg: 100, rnm: 60, sky: true, cov: false, view: 'side', aux: 'dist' }, labels: ['D layer, 75 km', 'E layer, 100 km', 'NDB PIN', 'A321neo'],
    b: `<p>Seen from the side, heights to scale. The mast also radiates upwards. In daylight the sun keeps the <b>D layer</b> alive at about 75 km. For these long waves it is like thick fog: they go in and hardly anything comes out.</p>
<ul><li>Only the blue surface wave reaches the A321neo. The null is sharp.</li><li>Needle error now: <b><span data-v="err"></span></b>.</li><li>In the diagram the sky wave by day lies far below the surface wave.</li></ul>`,
    acts: [['tod:day', 'Day'], ['tod:night', 'Night'], ['view:side', 'Side'], ['view:over', 'Overview'], ['rnm:20', '20 NM'], ['rnm:60', '60 NM']],
    x: 'Promulgated NDB ranges are valid by day only.',
    q: { q: 'Why does an NDB have hardly any sky wave by day?', a: ['The D layer absorbs it', 'The E layer lets it through', 'The transmitter is switched to low power', 'The sun heats the antenna'], c: 0, why: 'The D layer exists only while the sun shines on it.' } },
  { t: 'Night effect', s: 'A second wave from above',
    set: { scn: 'reg', P: 1600, rbrg: 100, rnm: 65, sky: true, cov: false, tod: 'night', view: 'side', aux: 'dist' }, labels: ['E layer, 100 km', 'Sky wave', 'Surface wave', 'NDB PIN', 'A321neo'],
    b: `<p>After sunset the D layer disappears. Now the <b>E layer</b> at about 100 km sends the wave back down. The ADF receives two waves at once.</p>
<ul><li>The sky wave has been twisted on its way. It also acts on the <b>horizontal</b> parts of the loop. So the null is no longer zero, and it moves.</li><li>The layer moves too, so the needle <b>hunts</b> and the ident <b>fades</b>. Error now: <b><span data-v="err"></span></b>.</li><li>Close to the station the surface wave wins. Try 20 NM.</li></ul>`,
    acts: [['rnm:20', '20 NM'], ['rnm:40', '40 NM'], ['rnm:65', '65 NM'], ['tod:day', 'Day'], ['tod:night', 'Night'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'Night effect becomes important beyond about 70 NM over land and 100 NM over sea.',
    q: { q: 'What does the pilot notice of night effect?', a: ['The needle wanders and the ident fades', 'The needle is off by a steady 5°', 'The needle stops', 'The ident changes'], c: 0, why: 'Surface and sky wave go in and out of step.' } },
  { t: 'Dusk and dawn', s: 'The worst hour',
    set: { scn: 'reg', P: 1600, rbrg: 100, rnm: 60, sky: true, cov: false, tod: 'dusk', view: 'side', aux: 'dist' }, labels: ['E layer, 100 km', 'Sky wave', 'NDB PIN', 'A321neo'],
    b: `<p>Around sunset and sunrise the layers form, vanish and change their height. The sky wave changes its strength and phase quickly. Compare how calm the needle is by day, at dusk and at night.</p>
<ul><li>Error now: <b><span data-v="err"></span></b>. Null: <b><span data-v="blur"></span></b>.</li><li>What helps: <b>the nearest</b> strong enough NDB, the ident in your ear, and a comparison with other aids.</li><li>Do not average a needle that swings by 30°. The bearing is useless.</li></ul>`,
    acts: [['tod:day', 'Day'], ['tod:dusk', 'Dusk'], ['tod:night', 'Night'], ['rnm:30', '30 NM'], ['rnm:60', '60 NM'], ['view:side', 'Side']],
    x: 'Night effect is greatest around dawn and dusk.',
    q: { q: 'You need a bearing at dusk. Which NDB do you choose?', a: ['A weak one 25 NM away', 'A strong one 120 NM away', 'The one with the lowest frequency', 'Any, the ADF corrects it'], c: 0, why: 'Near the station the surface wave dominates.' } },
  { t: 'Two on one frequency', s: 'The 3 : 1 rule',
    set: { scn: 'reg', P: 400, rbrg: 128, rnm: 38, oth: true, view: 'over' }, labels: ['NDB PIN', 'NDB OCC, same frequency', 'A321neo'],
    b: `<p>There are more NDBs than free frequencies. The red station uses the same one, 150 miles away. Inside the blue edge PIN must be at least <b>three times</b> as strong. This keeps the error within ±5° by day.</p>
<ul><li>By day inside the range: error <b><span data-v="err"></span></b>.</li><li>Between the two, outside the blue area, the needle no longer knows where to point.</li><li>At night the sky wave of the red station comes from far away and breaks the rule.</li></ul>`,
    acts: [['rnm:38', 'Inside the range'], ['rnm:72', 'Between the two'], ['rnm:105', 'Closer to the red one'], ['tod:day', 'Day'], ['tod:night', 'Night'], ['view:over', 'Overview'], ['view:top', 'Map']],
    x: 'Protection ratio 3 : 1 gives ±5° by day inside the promulgated range. Not guaranteed at night.',
    q: { q: 'Why is the range on the chart no longer guaranteed at night?', a: ['Sky waves from distant stations interfere', 'The transmitters are switched to half power', 'The ground becomes wet', 'The compass is less accurate'], c: 0, why: 'Then the wanted signal may no longer be three times stronger.' } },
  { g: 'When the wave takes a detour' },
  { t: 'Bent at the coast', s: 'Coastal refraction',
    set: { scn: 'reg', P: 3600, rbrg: 345, rnm: 80, rft: 3000, cst: true, cov: false, view: 'top', aux: 'cst' }, labels: ['NDB PIN', 'A321neo', 'You think you are here', 'Coast'],
    b: `<p>Over water the surface wave runs slightly <b>faster</b> than over land. At the coast it bends, like light in water: away from the right angle, <b>towards the coastline</b>.</p>
<ul><li>Angle to the coast here: <b><span data-v="cang"></span></b>. Error: <b><span data-v="err"></span></b>.</li><li>The dashed pink line is the position line you would draw. You believe to be <b><span data-v="cshift"></span></b> closer to the coast than you are.</li><li>Dangerous: over the sea you think the land is near.</li></ul>`,
    acts: [['rbrg:348|rnm:75', 'Very flat angle'], ['rbrg:345|rnm:80', 'Flat angle'], ['rbrg:320|rnm:80', 'About 45°'], ['rbrg:277|rnm:80', 'Right angle'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'From sea, inland NDB: the plotted position is nearer to the coast than the true one.',
    q: { q: 'In which direction does the wave bend when it leaves the land?', a: ['Towards the coastline, away from the normal', 'Away from the coastline, towards the normal', 'Upwards', 'It depends on the time of day'], c: 0, why: 'Faster over water means bending away from the normal.' } },
  { t: 'Three ways out', s: 'Beach, right angle, height',
    set: { scn: 'reg', P: 3600, rbrg: 345, rnm: 80, rft: 3000, cst: true, cov: false, site: 'pin', view: 'top', aux: 'cst' }, labels: ['NDB PIN', 'A321neo', 'You think you are here', 'Coast'],
    b: `<p>The aircraft stays where it is. Move the NDB and change the height. Error now: <b><span data-v="err"></span></b>.</p>
<ul><li><b>Station on the beach:</b> the bend happens right at the start and does no harm.</li><li><b>Cross at 90°:</b> no bend at all. Below about <b>30°</b> to the coast it gets bad.</li><li><b>Climb:</b> higher up the effect becomes weaker.</li></ul>`,
    acts: [['site:cst', 'NDB on the beach'], ['site:pin', 'NDB 30 km inland'], ['rbrg:277|site:pin', 'Cross at 90°'], ['rbrg:345|site:pin', 'Flat angle'], ['rft:3000', '3,000 ft'], ['rft:25000', '25,000 ft']],
    x: 'Least error: NDB on or near the coast, wave crossing at 90°, high altitude, higher frequency.',
    q: { q: 'You fly along the coast over the sea. Which NDB is best for a bearing?', a: ['One on the coast directly abeam', 'One far inland ahead of you', 'One on the coast far ahead', 'One inland behind you'], c: 0, why: 'Near the coast and at a right angle to it.' } },
  { t: 'Echo from the mountain', s: 'Mountain effect',
    set: { scn: 'echo', echo: true, waves: false, view: 'over', rate: 2 }, labels: ['NDB WLD', 'A321neo', 'Reflection'],
    b: `<p>A mountainside throws part of the wave back (<b>red</b>). The antenna gets two waves from two directions and finds a null somewhere in between. Error now: <b><span data-v="err"></span></b>.</p>
<ul><li>As you fly, the two waves go in and out of step. Half a wavelength is only <b>430 m</b> of detour. So the needle swings slowly to and fro.</li><li>It is worst low down in valleys and close to the slope.</li><li>Take the average, climb, or pass the area first.</li></ul>`,
    acts: [['scn:echo|t0:0', 'Fly past again'], ['echo:1', 'With reflection'], ['echo:0', 'Without'], ['view:over', 'Overview'], ['view:top', 'Map'], ['view:chase', 'Behind']],
    x: 'Mountain effect: reflections cause fluctuating bearings. Less at height and close to the station.',
    q: { q: 'The needle swings slowly while you pass a ridge, and is calm afterwards. Most likely reason?', a: ['Reflections from the terrain', 'A failing station', 'Quadrantal error', 'BFO switched off'], c: 0, why: 'The error disappears with the reflecting slope.' } },
  { t: 'The thunderstorm wins', s: 'The needle points at the lightning',
    set: { scn: 'storm', storm: true, waves: false, view: 'over', rate: 1, t0: 2 }, labels: ['NDB WLD', 'A321neo', 'Thunderstorm'],
    b: `<p>Every flash of lightning is a powerful transmitter, above all at the low frequencies that NDBs use. For a moment the storm is louder than WLD. The needle <b>jumps towards the storm</b> and swings back.</p>
<ul><li>The violet line lights up with each stroke. Error now: <b><span data-v="err"></span></b>.</li><li>In the headset you hear crackling over the ident.</li><li>Do not use a needle that jumps. Take a VOR or GNSS.</li></ul>`,
    acts: [['storm:1|scn:storm|t0:2', 'Fly past again'], ['ident:1', 'Listen'], ['storm:0', 'Without the storm'], ['view:over', 'Overview'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Static from a Cb gives the largest errors of all ADF influences.',
    q: { q: 'What can cause the largest error of an ADF?', a: ['A nearby thunderstorm', 'Rain', 'A strong headwind', 'A cold front without Cb'], c: 0, why: 'The needle may even point at the Cb instead of the station.' } },
  { g: 'Errors on board' },
  { t: 'The fuselage joins in', s: 'Quadrantal error',
    set: { scn: 'probe', pbrg: 90, pnm: 4, phdg: 225, qe: QE0, waves: false, view: 'ac', aux: 'qe' }, labels: ['Wave from the NDB', 'Needle', 'Nose = 0°'],
    b: `<p>The long metal fuselage picks up the wave as well and sends it out again. This pulls the needle <b>towards the nose or the tail</b>. Relative bearing: true <b><span data-v="trb"></span></b>, needle <b><span data-v="rb"></span></b>.</p>
<ul><li>Station exactly ahead, abeam or behind: no error.</li><li>Greatest at <b>45°, 135°, 225° and 315°</b> from the nose, in the middle of each quadrant.</li><li>Here up to <b>12°</b> without correction. The installation is adjusted once, and only a degree or two remains.</li></ul>`,
    acts: [['phdg:270', 'Ahead'], ['phdg:225', '45° right'], ['phdg:180', 'Abeam'], ['phdg:135', '135°'], ['qe:' + QE0, 'Uncorrected'], ['qe:' + QE1, 'Corrected'], ['view:ac', 'Close up']],
    x: 'Quadrantal error is greatest at relative bearings 045, 135, 225 and 315.',
    q: { q: 'Heading 189°. For which bearing to the NDB is the quadrantal error greatest?', a: ['234°', '189°', '279°', '099°'], c: 0, why: '189 + 45 = 234.' } },
  { t: 'Not in the turn', s: 'Bank error, also called dip',
    set: { scn: 'probe', pbrg: 90, pnm: 4, phdg: 225, pbank: 30, waves: false, view: 'ac', aux: 'bank' }, labels: ['Wave from the NDB', 'Needle', 'Nose = 0°', 'NDB WLD', 'A321neo'],
    b: `<p>In a turn the antenna tilts with the wings. The loop across the fuselage then sees less of the wave's field, the other one does not. The balance shifts and with it the needle. Bank <b><span data-v="bank"></span></b>, error <b><span data-v="err"></span></b>.</p>
<ul><li>At 30° bank up to about <b>4°</b>, at 45° already <b>10°</b>.</li><li>Here you see only the geometry. In real installations the needle often also dips towards the lower wing.</li><li>Read the ADF with <b>wings level</b>.</li></ul>`,
    acts: [['pbank:0', 'Wings level'], ['pbank:15', '15°'], ['pbank:30', '30°'], ['pbank:45', '45°'], ['view:ac', 'Close up'], ['scn:turn|bk:25|view:over', 'Fly a turn'], ['scn:probe|view:ac', 'Hold still']],
    x: 'Bank (dip) error exists only while the wings are not level.',
    q: { q: 'You turn onto the inbound track of an NDB approach. When is the ADF reliable again?', a: ['When the wings are level', 'At once', 'Only over the station', 'After resetting the BFO'], c: 0, why: 'The error disappears with the bank.' } },
  { t: 'Straight over the mast', s: 'The silent cone',
    set: { scn: 'over', cone: true, waves: false, view: 'side', rate: 6, t0: 45 }, labels: ['Cone', 'NDB WLD', 'A321neo'],
    b: `<p>A vertical antenna radiates to the sides, and almost nothing straight up. So there is a quiet cone above it. For procedures it is taken as <b>40°</b> to each side of the vertical. You are at <b><span data-v="el"></span></b> elevation.</p>
<ul><li>Inside, the needle becomes nervous, then it <b>swings from the nose to the tail</b>.</li><li>Radius of the cone at 10,000 ft above the station: <b>1.4 NM</b>. The lower you fly, the more exact is the passage.</li><li>Do not chase the needle. Hold the heading until it settles.</li></ul>`,
    acts: [['scn:over|t0:45', 'Fly over again'], ['pat:1', 'Radiated strength'], ['pat:0', 'Hide it'], ['view:side', 'Side'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'NDB overhead cone 40° half angle, VOR 50° (PANS-OPS).',
    q: { q: 'How do you recognise the passage over an NDB?', a: ['The needle swings from the nose to the tail', 'A flag shows FROM', 'The ident changes', 'The needle stops at 090'], c: 0, why: 'An ADF has no TO/FROM. The needle itself turns round.' } },
  { g: 'Trust and check' },
  { t: 'The needle that lies', s: 'No signal, no flag',
    set: { scn: 'out', waves: true, view: 'over', rate: 2, t0: 8 }, labels: ['NDB WLD', 'A321neo'],
    b: `<p>Watch the needle. After a few seconds the station fails. Status: <b><span data-v="stat"></span></b>. The ADF raises <b>no warning flag</b>. On this display the needle simply stays where it was, and it still looks fine.</p>
<ul><li>You keep flying, the needle stays. Error now: <b><span data-v="err2"></span></b>.</li><li>Only the ident has gone. That is why you leave it <b>audible</b> during an NDB approach.</li><li>On the ground a monitor switches off when the power falls to <b>half</b>, the ident is missing, or the monitor itself fails.</li></ul>`,
    acts: [['scn:out|t0:8', 'Fly again'], ['ident:1', 'Hear the ident'], ['view:over', 'Overview'], ['view:top', 'Map'], ['view:chase', 'Behind']],
    x: 'Continuous ident monitoring is the only failure warning for an NDB.',
    q: { q: 'During an NDB approach the ident stops, but the needle is steady. What does it mean?', a: ['The station is not usable, go around if not visual', 'The needle is steady, so all is well', 'Switch off the sense antenna', 'You are over the station'], c: 0, why: 'A parked needle looks steady too.' } },
  { t: 'How good is it?', s: 'Adding up',
    set: { scn: 'orbit', obrg: 130, onm: 5, view: 'top', rate: 12 }, labels: ['NDB WLD', 'A321neo', 'Needle', 'Nose = 0°'],
    b: `<p>By day, inside the published range, an ADF bearing is good to <b>±5°</b>. At 30 NM that is 2.5 NM to each side. Everything you have seen comes on top.</p>
<table class="res"><tr><td>Error</td><td>What helps</td></tr><tr><td>Night, dusk, dawn</td><td>Nearest station</td></tr><tr><td>Other station</td><td>Stay inside the range</td></tr><tr><td>Coast</td><td>Beacon on the coast, 90°</td></tr><tr><td>Mountains</td><td>Climb</td></tr><tr><td>Thunderstorm</td><td>Other aid</td></tr><tr><td>Airframe</td><td>Correction</td></tr><tr><td>Bank</td><td>Wings level</td></tr><tr><td>Failure</td><td>Listen to the ident</td></tr></table>
<ul><li>Variation: use the one at the <b>aircraft</b>, because your compass is part of the bearing.</li><li>Many NDBs are being switched off. GNSS and VOR do the job better.</li></ul>`,
    acts: [['view:top', 'Map'], ['view:over', 'Overview'], ['view:ac', 'Close up']],
    x: 'ADF accuracy ±5° by day inside the promulgated range. NDB: variation at the aircraft. VOR: variation at the station.',
    q: { q: 'You plot a bearing from an NDB. Which variation do you use to turn magnetic into true?', a: ['The one at the aircraft', 'The one at the NDB', 'The average of both', 'None'], c: 0, why: 'The magnetic reference is your own compass.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'ndb', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const errOf = () => w180(ND.a - RX.trb), errTxt = v => { const a = Math.abs(v); return a < 0.5 ? 'below 1°' : Math.round(a) + '° ' + (v > 0 ? 'right' : 'left'); }, errFine = v => { const a = Math.abs(v); return a < 0.05 ? '0°' : a.toFixed(1) + '°'; };
const nmTxt = v => (v < 9.95 ? v.toFixed(1) : fmt(v)) + ' NM';
function lesVal(k) {
  const a = S.ac;
  switch (k) {
    case 'rb': return r3(ND.a) + '°'; case 'trb': return r3(RX.trb) + '°'; case 'hdg': return r3(magB(a.trk)) + '°'; case 'qdm': return r3(magB(a.trk) + ND.a) + '°';
    case 'lsig': return Math.round(Math.abs(loopV(S.lt)) * 100) + ' %'; case 'pw': return fmt(S.P) + ' W'; case 'rs': return nmTxt(rngSea(S.P)); case 'rl': return nmTxt(rngLand(S.P));
    case 'err': return S.cst || S.scn === 'probe' ? errFine(errOf()) : errTxt(errOf()); case 'err2': return errTxt(errOf()); case 'blur': return nullTxt(RX.blur)[0]; case 'bank': return Math.round(Math.abs(a.bank)) + '°'; case 'el': return Math.round(RX.el) + '°';
    case 'cang': return RX.co ? Math.round(RX.co.ang) + '°' : 'none'; case 'cshift': { if (!RX.co) return '0 NM'; return nmTxt(Math.max(0, coastLine(a) - coastLine(plotPos())) / NMK); }
    case 'stat': return RX.off ? 'off the air' : 'on the air';
  }
  return '';
}
function lesAfter() { if (!RX) return; $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); findOff(); Object.assign(S, DEF, s); restart(); go(s.view || 'over'); syncUi();
}
// Flug von vorn (t0 = Startzeit)
function restart() { S.t = isFlight() ? S.t0 : 0; S.end = 0; callT = 0; evK = ''; acUpdate(); receive(-1); }
// Knöpfe: «Schlüssel:Wert», mehrere mit | getrennt. view und ident haben eigene Regeln, alle anderen setzen einen Wert in S.
const NUM = { pbrg: 1, pnm: 1, pft: 1, phdg: 1, pbank: 1, bk: 1, obrg: 1, onm: 1, oft: 1, t0: 1, rbrg: 1, rnm: 1, rft: 1, rhdg: 1, P: 1, lt: 1, qe: 1 }, BOOL = { waves: 1, pat: 1, cone: 1, storm: 1, echo: 1, oth: 1, cov: 1, sky: 1, cst: 1, sense: 1 };
const RESTART = ['scn', 'obrg', 'onm', 't0'];
function act(code) {
  let re = false, vw = null, mv = false; if (code !== 'ident:1') S.play = true;
  for (const c of code.split('|')) {
    const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
    if (k === 'view') vw = v; else if (k === 'ident') playIdent();
    else { S[k] = NUM[k] ? +v : BOOL[k] ? v === '1' : v; if (RESTART.includes(k)) re = true; if (['rbrg', 'rnm', 'site', 'pbrg', 'pnm'].includes(k)) mv = true; }
  }
  if (re) restart(); else { acUpdate(); receive(-1); } if (vw || re || mv) go(vw || S.view); syncUi();
}
function lesActive(code) {
  return code.split('|').every(c => { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'ident') return false; if (k === 't0') return true; return NUM[k] ? Math.abs(S[k] - +v) < 1e-6 : BOOL[k] ? S[k] === (v === '1') : S[k] === v; });
}
