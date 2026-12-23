// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug oder Messpunkt, Startpunkt (Phase + Sekunden), Felder und Ansicht
// ein. Inhalt nach EASA-Lernzielen 062 Radio Navigation, ICAO Annex 10 Band I Kap. 3.1 und Anhang C.
// Zahlen aus dem Modell stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'The signal' },
  { t: 'Two tones, one line', s: 'What the ILS paints into the air',
    set: { scn: 'ils', from: ['go', 0], fld: 'both', view: 'over', rate: 6 },
    labels: ['90 Hz', '150 Hz', 'A321neo'],
    b: `<p>The ILS fills the air in front of the runway with two tones. The colours show which one is stronger: <b>90 Hz</b> in amber, <b>150 Hz</b> in blue. Where both are equal lies the white line that the A321neo follows.</p>
<ul><li>Localizer: 90 Hz on the <b>left</b> of the approach, 150 Hz on the <b>right</b>.</li><li>Glide path: 90 Hz <b>above</b>, 150 Hz <b>below</b>.</li><li>Now the localizer signal says <b><span data-v="locSide"></span></b>.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:side', 'Side'], ['fld:loc', 'Localizer only'], ['fld:gs', 'Glide path only'], ['fld:both', 'Both']],
    x: 'As seen on the approach: 90 Hz left and above, 150 Hz right and below. Equal tones mean on course and on glide path.',
    q: { q: 'On final approach the 150 Hz tone predominates in the glide path receiver. Where are you?', a: ['Below the glide path', 'Above the glide path', 'Left of the localizer', 'On the glide path'], c: 0, why: '150 Hz below, 90 Hz above. The needle commands fly up.' } },
  { t: 'The needle compares', s: 'Difference in depth of modulation',
    set: { scn: 'probe', paz: -1, pel: 3, pnm: 6, fld: 'loc', scope: true, view: 'chase' },
    labels: ['A321neo'],
    b: `<p>The receiver does not measure a direction. It measures how deeply each tone modulates the carrier and takes the difference: the <b>DDM</b>. Here it is <b><span data-v="ddm"></span></b>, and the needle shows <b><span data-v="ldots"></span></b>.</p>
<ul><li>Move the aircraft from left to right and compare the two filtered tones.</li><li>DDM = 0: the needle is centred. DDM = <b>0.155</b>: full scale.</li><li>On the centre line each localizer tone has a depth of <b>20 %</b>, each glide path tone <b>40 %</b>.</li></ul>`,
    acts: [['paz:-3', '3° left'], ['paz:-1', '1° left'], ['paz:0', 'On course'], ['paz:1', '1° right'], ['paz:3', '3° right'], ['view:chase', 'Behind'], ['view:top', 'Map']],
    x: 'DDM: percentage modulation depth of the larger tone minus that of the smaller tone, divided by 100.',
    q: { q: 'One tone has a modulation depth of 27 %, the other of 13 %. What is the DDM?', a: ['0.14', '0.40', '0.20', '0.07'], c: 0, why: '(27 − 13) / 100 = 0.14, almost full scale on the localizer.' } },
  { t: 'Many antennas, one narrow beam', s: 'The localizer array',
    set: { scn: 'probe', paz: 0, pel: 3, pnm: 5, fld: 'none', lob: 'loc', n: 20, view: 'over' },
    labels: ['90 Hz', '150 Hz', 'Localizer'],
    b: `<p>The localizer is a row of antennas <b>behind the far end</b> of the runway. Their waves add up in front and cancel to the sides. Now <b><span data-v="n"></span></b> antennas make an array <b><span data-v="width"></span></b> wide.</p>
<ul><li>Few antennas: wide beam, much energy towards hangars and hills.</li><li>Many antennas: narrow beam, less reflected by the surroundings.</li><li>Tap <b>At the antennas</b> to see how the single waves join into one front.</li></ul>`,
    acts: [['n:2', '2'], ['n:6', '6'], ['n:12', '12'], ['n:20', '20 antennas'], ['view:over', 'Overview'], ['view:locv', 'At the antennas'], ['view:top', 'Map']],
    x: 'The localizer antenna stands on the extended centre line beyond the stop end of the runway, typically about 300 m behind it. The wider the array, the narrower the beam.',
    q: { q: 'What is the advantage of a wide localizer array?', a: ['A narrow beam that lights up fewer obstacles', 'A longer range behind the runway', 'A steeper glide path', 'It needs no monitor'], c: 0, why: 'Less energy goes sideways, so buildings and aircraft reflect less.' } },
  { t: 'CSB and SBO', s: 'How the two halves are made',
    set: { scn: 'probe', paz: 0, pel: 3, pnm: 5, fld: 'none', lob: 'locc', n: 20, view: 'over', wav: 'csb' },
    labels: ['CSB', 'SBO +', 'SBO −'],
    b: `<p>No antenna sends "90 Hz to the left". The whole array sends two signals at once. The <b>CSB</b> (white: carrier with both tones) is strongest on the centre line. The <b>SBO</b> (tones only) has two lobes with opposite phase and is <b>zero</b> on the centre line.</p>
<ul><li>On one side the SBO adds to the 90 Hz tone and weakens the 150 Hz tone. On the other side it is the other way round.</li><li>On the centre line only the CSB is left, so both tones are equal.</li></ul>`,
    acts: [['lob:locc', 'CSB and SBO'], ['lob:loc', 'Sum: the tones'], ['view:locv|wav:csb', 'CSB waves'], ['view:locv|wav:sbo', 'SBO waves'], ['view:over', 'Overview']],
    x: 'CSB: carrier and sidebands. SBO: sidebands only, no carrier. The space around the antennas does the adding: space modulation.',
    q: { q: 'What does the SBO signal of a localizer look like on the centre line?', a: ['It is zero', 'It is at its maximum', 'It contains only 90 Hz', 'It contains only the carrier'], c: 0, why: 'The two halves of the array cancel each other there.' } },
  { t: 'How wide is the course?', s: '105 metres at the threshold',
    set: { scn: 'probe', paz: 2.07, pel: 3, pnm: 0, fld: 'loc', view: 'top' },
    labels: ['Localizer', 'A321neo'],
    b: `<p>The course is set so that full scale lies about <b>105 m</b> (350 ft) beside the centre line <b>at the threshold</b>. The dashed lines mark it. You are <b><span data-v="off"></span></b> beside the centre line and the needle shows <b><span data-v="ldots"></span></b>.</p>
<ul><li>Longer runway: narrower angle. Here the course sector is 2 × 2.07° = <b>4.1°</b>.</li><li>It may never be wider than <b>6°</b>.</li><li>The same angle further out: more metres. One dot at 6 NM is <b><span data-v="dot6"></span></b>, at the threshold only 52 m.</li></ul>`,
    acts: [['pnm:0', 'Threshold'], ['pnm:2', '2 NM'], ['pnm:6', '6 NM'], ['paz:0', 'On course'], ['paz:1.035', 'One dot'], ['paz:2.07', 'Full scale'], ['view:top', 'Map'], ['view:chase', 'Behind']],
    x: 'Displacement sensitivity 0.00145 DDM/m at the ILS reference datum: 0.155 / 0.00145 = 107 m. Course sector at most 6°.',
    q: { q: 'Why is the localizer course sector of a very long runway narrower in degrees?', a: ['Because full scale is fixed in metres at the threshold', 'Because more power is needed', 'Because of the glide path angle', 'Because of the back course'], c: 0, why: 'The antenna is further away, so 105 m cover a smaller angle.' } },
  { t: 'Outside the narrow beam', s: 'The clearance signal',
    set: { scn: 'arc', from: ['go', 0], fld: 'loc', n: 20, view: 'top', rate: 12 },
    labels: ['A321neo', 'Localizer'],
    b: `<p>The A321neo crosses the localizer on an arc. Outside the narrow beam the big array has only weak side lobes. So a second carrier, a few kilohertz away, fills the sides: the <b>clearance signal</b>. It is <b><span data-v="clr"></span></b>.</p>
<ul><li>With clearance: full scale all the way until you reach the course sector.</li><li>Without: flags, and the needle sometimes swings to the <b>wrong side</b> or through the centre. That is a <b>false course</b>.</li><li>The receiver simply follows the stronger of the two carriers.</li></ul>`,
    acts: [['clr:1', 'With clearance'], ['clr:0', 'Without'], ['from:ten,-10', 'Go to 10°'], ['from:sect,-4', 'Go to the sector'], ['view:top', 'Map'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'Two-frequency localizer: carriers 5 to 14 kHz apart, course signal at least 10 dB stronger in the course sector. Both fit into one 50 kHz channel.',
    q: { q: 'What must the needle show between 10° and 35° beside the localizer course?', a: ['Full scale to the correct side', 'The centre', 'A flag', 'The distance to the antenna'], c: 0, why: 'The clearance signal keeps the DDM above 0.155 there.' } },
  { g: 'The glide path' },
  { t: 'The ground is a mirror', s: 'Two antennas become four',
    set: { scn: 'probe', paz: 0, pel: 3, pnm: 4, fld: 'none', view: 'gsv', wav: 'csb' },
    labels: ['Mirror image', 'Glide path', 'Lower antenna', 'Upper antenna'],
    b: `<p>You look at the glide path mast from the side. The ground in front of it reflects the waves, as if a second antenna stood <b>upside down</b> below the surface. Direct and reflected wave add up in some directions and cancel in others.</p>
<ul><li>Lower antenna, <b>CSB</b>: first maximum exactly at 3°.</li><li>Upper antenna, twice as high, <b>SBO</b>: first <b>zero</b> exactly at 3°.</li><li>So on the white line only the CSB is left, and both tones are equal.</li></ul>`,
    acts: [['wav:csb', 'Lower: CSB'], ['wav:sbo', 'Upper: SBO'], ['view:gsv', 'At the mast'], ['view:side|lob:gsc', 'Lobes']],
    x: 'Null-reference glide path: the zero of the upper antenna defines the angle. The ground in front of the mast is part of the antenna, so it must be flat and undisturbed.',
    q: { q: 'Why must the ground in front of the glide path mast be flat?', a: ['It reflects the signal and so helps to form the path', 'So that the mast can be lowered', 'To protect the localizer', 'Only because of the drainage'], c: 0, why: 'Path angle and shape depend on the reflected wave.' } },
  { t: 'Where the 3° come from', s: 'Antenna height sets the angle',
    set: { scn: 'probe', paz: 0, pel: 3, pnm: 1.5, fld: 'gs', lob: 'none', view: 'side' },
    labels: ['Glide path', 'Glide path mast'],
    b: `<p>The upper antenna now hangs <b><span data-v="h2"></span></b> above the ground and gives a glide path of <b><span data-v="gpa"></span></b>.</p>
<ul><li>Antennas <b>higher</b>: path <b>shallower</b>. Antennas <b>lower</b>: path <b>steeper</b>.</li><li>sin θ = wavelength / (2 × height of the upper antenna). At 332.6 MHz the wavelength is 0.90 m.</li><li>The mast stands about 300 m behind the threshold, beside the runway. So the path crosses the threshold at about <b>50 ft</b>.</li></ul>`,
    acts: [['gpa:2.5', '2.5°'], ['gpa:3', '3°'], ['gpa:3.5', '3.5°'], ['gpa:5.5', '5.5°'], ['view:side', 'Side'], ['view:gsv', 'At the mast'], ['view:pilot', 'Pilot']],
    x: 'Standard 3°. Above 3° only where obstacles leave no other choice, and CAT II and III are normally flown on 3°.',
    q: { q: 'A glide path antenna is hung lower on the mast. What happens to the path?', a: ['It becomes steeper', 'It becomes shallower', 'It moves to the left', 'Nothing, only the power counts'], c: 0, why: 'A lower antenna means fewer and wider lobes, so the first zero lies higher.' } },
  { t: 'False glide paths', s: '6°, 9°, 12°, 15°',
    set: { scn: 'level', from: ['go', 40], fld: 'gs', view: 'side', rate: 4 },
    labels: ['Glide path', '9° false', '15° false', 'A321neo'],
    b: `<p>The lobes repeat themselves higher up. The A321neo flies level at 3,000 ft, 1,600 ft above the runway, straight through all of them. It is now at <b><span data-v="el"></span></b> and the needle says <b><span data-v="gneed"></span></b>.</p>
<ul><li><b>3°</b>: the real path. 90 Hz above, 150 Hz below.</li><li><b>6°</b>: the carrier fades, a flag appears.</li><li><b>9°</b>: both tones are equal again, but the sides are <b>swapped</b>.</li><li>Below 3° there is no false path.</li></ul>`,
    acts: [['from:a26,-6', 'Go to 3°'], ['from:a5,0', 'Go to 6°'], ['from:a8,-3', 'Go to 9°'], ['from:go,40', 'Restart'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot']],
    x: 'False glide paths are always above the real one. Descent rate gives them away: at 140 kt 3° needs about 740 ft/min, 9° about 2,200 ft/min.',
    q: { q: 'What happens to the glide path needle when you pass through the 9° zero of a 3° glide path from below?', a: ['It is centred, but the sense is reversed', 'It is centred with the normal sense', 'It shows full scale fly down all the time', 'It shows the localizer'], c: 0, why: 'Slightly above 9° the 150 Hz tone predominates and the needle commands fly up.' } },
  { t: 'Captured at 9°', s: 'Eindhoven, 31 May 2013',
    set: { scn: 'above', from: ['cap', -10], fld: 'gs', view: 'chase', rate: 1 },
    labels: ['A321neo'],
    b: `<p>Too high, glide path mode armed, waiting to catch the path from above. At 9° the autopilot catches the <b>false</b> one. Pitch now <b><span data-v="pitch"></span></b>, speed <b><span data-v="kt"></span></b>, mode <b><span data-v="ph"></span></b>.</p>
<ul><li>A little above 9° the reversed signal says "fly up". The aircraft climbs, the error grows, the nose rises further.</li><li>In 2013 a Boeing 737-800 on approach to Eindhoven pitched up to about 24.5° until the stick shaker came. The crew went around safely.</li><li>The Dutch Safety Board found the same trap at many ILS installations.</li></ul>`,
    acts: [['from:cap,-10', 'Watch again'], ['from:a5,-5', 'Longer run-in'], ['from:shk,-4', 'Stick shaker'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot']],
    x: 'Glide path from above: check height against distance before you arm APP. Unexpected pitch up: autopilot off, nose down, go around.',
    q: { q: 'The autopilot captures a 9° false glide path. What is the danger?', a: ['A strong pitch up with loss of speed', 'A turn away from the runway', 'A sudden gear retraction', 'Nothing, the approach is only steeper'], c: 0, why: 'The reversed signal drives the aircraft away from the path, nose up, towards the stall.' } },
  { t: 'Always from below', s: '320 feet per nautical mile',
    set: { scn: 'ils', from: ['loc', 5], fld: 'both', view: 'side', rate: 4 },
    labels: ['Glide path', '9° false', 'A321neo'],
    b: `<p>The A321neo holds 3,000 ft and lets the glide path come from above. Now <b><span data-v="nm"></span></b> to the threshold: the 3° path is <b><span data-v="want"></span></b> above it, you are at <b><span data-v="agl"></span></b>.</p>
<ul><li>Rule of thumb: height above the threshold = distance × <b>320 ft</b>, about 300 ft plus a little.</li><li>Check it with DME, FMS distance or the outer marker <b>before</b> you trust the needle.</li><li>Too high for the distance? Go around in time, as in the second button.</li></ul>`,
    acts: [['scn:ils|from:loc,5', 'From below'], ['scn:above|disc:1|from:go,0', 'Too high: go around'], ['view:side', 'Side'], ['view:pilot', 'Pilot'], ['view:over', 'Overview']],
    x: '3° path: 318 ft per NM. At 5 NM you should be about 1,600 ft above the threshold, plus the 50 ft crossing height.',
    q: { q: '4 NM before the threshold you are 2,700 ft above it and the glide path needle is centred. What do you think?', a: ['Too high, this may be a false glide path', 'All is well', 'The localizer is wrong', 'I am too low'], c: 0, why: 'A 3° path is at about 1,300 ft there. 2,700 ft means more than 6°.' } },
  { g: 'In the aircraft' },
  { t: 'Inside the receiver', s: 'Two filters, one difference, one sum',
    set: { scn: 'probe', paz: -1.2, pel: 3.4, pnm: 6, fld: 'both', scope: true, view: 'chase' },
    labels: ['A321neo'],
    b: `<p>Top left you look into the receiver: the mix of both tones, then behind each filter. Their <b>difference</b> moves the needle. Their <b>sum</b> and the signal strength decide on the <b>flag</b>. The localizer flag is <b><span data-v="lflag"></span></b>.</p>
<ul><li>The flag comes when the signal is too weak, when a tone is missing or when the sum is too small.</li><li>A centred needle <b>with a flag</b> means nothing.</li><li>The carrier also carries the Morse identifier at <b>1,020 Hz</b>. During maintenance it is removed or replaced by TST.</li></ul>`,
    acts: [['paz:-1.2|pnm:6', 'Left of course'], ['paz:0|pnm:6', 'On course'], ['paz:75|pnm:12', 'Far beside'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot']],
    x: 'No identifier or TST: do not use the ILS, even if the needles look right.',
    q: { q: 'The localizer needle is centred and the LOC flag is in view. What does this mean?', a: ['The indication is invalid', 'You are exactly on course', 'The autopilot is engaged', 'You are on the back course'], c: 0, why: 'Without a valid signal the needle just rests in the centre.' } },
  { t: 'How sensitive are the needles?', s: '2.5° and 0.7°',
    set: { scn: 'probe', paz: 1.035, pel: 3.36, pnm: 5, fld: 'both', view: 'pilot' },
    labels: [],
    b: `<p>You are <b><span data-v="az"></span></b> off the course and at <b><span data-v="el"></span></b>. Localizer: <b><span data-v="ldots"></span></b>. Glide path: <b><span data-v="gneed"></span></b>.</p>
<ul><li>Localizer full scale: about <b>2.5°</b> in the exam, here 2.07°. A VOR needs 10°.</li><li>Glide path full scale: about <b>0.7°</b> above or below.</li><li>Half scale is the usual limit in the exam: about 1.25° and 0.35°. Beyond it go around if you cannot see the runway.</li></ul>`,
    acts: [['paz:0|pel:3', 'On both'], ['paz:1.035|pel:3', 'One dot right'], ['paz:0|pel:3.36', 'One dot high'], ['paz:0|pel:2.64', 'One dot low'], ['pnm:5', '5 NM'], ['pnm:1', '1 NM'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind']],
    x: 'With a five-dot scale one dot is 0.5° on the localizer and 0.14° on the glide path. With a two-dot display as here one dot is half scale.',
    q: { q: 'Compared with a VOR, how sensitive is the localizer needle?', a: ['About four times as sensitive', 'Equally sensitive', 'Half as sensitive', 'Ten times as sensitive'], c: 0, why: '10° against 2.5° for full scale.' } },
  { t: 'Frequencies in pairs', s: 'VHF localizer, UHF glide path',
    set: { scn: 'ils', from: ['gs', 10], fld: 'none', view: 'pilot', rate: 2 },
    labels: [],
    b: `<p>You tune one frequency, here <b>109.50 MHz</b> for the localizer. The receiver adds the paired glide path on <b>332.60 MHz</b> by itself, and the DME channel as well.</p>
<ul><li>Localizer: <b>108.10 to 111.95 MHz</b>, first decimal <b>odd</b>: 109.50 or 109.55, never 109.40.</li><li>Glide path: <b>329 to 335 MHz</b>, UHF.</li><li>Horizontal polarisation for both.</li><li>FM radio stations just below 108 MHz can disturb the localizer. That is why FM-immune receivers are required.</li></ul>`,
    acts: [['view:pilot', 'Pilot'], ['view:locv', 'Localizer'], ['view:gsv', 'Glide path mast'], ['view:over', 'Overview']],
    x: 'VHF localizer, UHF glide path, 40 channels. Marker beacons use 75 MHz.',
    q: { q: 'Which of these is a possible localizer frequency?', a: ['111.35 MHz', '111.40 MHz', '112.35 MHz', '108.00 MHz'], c: 0, why: 'Odd first decimal and below 112 MHz.' } },
  { t: 'The back course', s: 'Same line, other side',
    set: { scn: 'back', from: ['go', 0], fld: 'loc', back: 0.6, view: 'top', rate: 4 },
    labels: ['A321neo', 'Localizer'],
    b: `<p>Some older localizers also radiate to the rear. The A321neo flies along this back course on heading 090. It is <b><span data-v="side"></span></b>, and the needle shows <b><span data-v="ldots"></span></b>.</p>
<ul><li>Simple CDI: the needle is <b>reversed</b>. Fly away from it.</li><li>HSI with the <b>front course</b> 270 set: the needle turns with the card and points the right way again.</li><li>There is <b>no glide path</b> on the back course. Ignore any glide path indication.</li><li>A modern array sends almost nothing to the rear: flag.</li></ul>`,
    acts: [['bc:0', 'Simple CDI'], ['bc:1', 'HSI, 270 set'], ['from:go,0', 'Watch again'], ['back:0.002', 'Modern array'], ['back:0.6', 'Old array'], ['view:top', 'Map'], ['view:chase', 'Behind']],
    x: 'Reverse sensing: inbound on the back course and outbound on the front course, with a CDI that does not turn.',
    q: { q: 'Inbound on the back course with an HSI. Which course do you set to get the normal sense?', a: ['The front course', 'The back course', 'The wind direction', 'The runway heading in use plus 90°'], c: 0, why: 'With the front course set, the deviation bar moves to the correct side.' } },
  { t: 'Coverage', s: '25, 17 and 10 nautical miles',
    set: { scn: 'probe', paz: 0, pel: 3, pnm: 12, fld: 'loc', cov: 'loc', view: 'top' },
    labels: ['25 NM', '17 NM', '10 NM', 'A321neo'],
    b: `<p>Inside the white outline the signal is guaranteed. You see: <b><span data-v="cov"></span></b>.</p>
<ul><li>Localizer: <b>25 NM</b> within ±10°, <b>17 NM</b> between 10° and 35°.</li><li>Glide path: <b>10 NM</b> within ±8°, in height from <b>0.45 θ to 1.75 θ</b>. For 3° that is 1.35° to 5.25°.</li><li>Outside it you may well receive something. It is not checked by anyone.</li></ul>`,
    acts: [['cov:loc|fld:loc|view:top', 'Localizer'], ['cov:gs|fld:gs|view:side', 'Glide path'], ['cov:gs|fld:gs|view:over', 'Glide path in 3D'], ['paz:25|pnm:14|cov:loc|fld:loc|view:top', '25° beside'], ['paz:0|pnm:12|cov:loc|fld:loc|view:top', 'On course']],
    x: 'Where terrain or other aids allow it, the localizer may be reduced to 18 NM within ±10° and 10 NM up to ±35°.',
    q: { q: 'Glide path angle 3.5°. Up to which angle is the glide path signal covered?', a: ['About 6.1°', 'About 5.25°', '3.5°', 'About 8°'], c: 0, why: '1.75 × 3.5° = 6.1°.' } },
  { g: 'Disturbed' },
  { t: 'A jumbo in the beam', s: 'Localizer critical area',
    set: { scn: 'ils', nm: 5, ob: 'b747', at: 'loc', s: 0.65, area: 'loc', sens: false, cat: 'III', fld: 'none', graph: true, from: ['go', 0], view: 'obv', rate: 2 },
    labels: ['747-8', 'Localizer', 'Critical area'],
    b: `<p>A Boeing 747-8 leaves the runway close to the localizer antenna. Its tail and fuselage reflect the signal. The reflected wave takes a detour (red), arrives out of step and <b>bends</b> the course.</p>
<ul><li>The chart shows the error along the approach. Green: allowed for CAT <span data-v="cat"></span>. Largest value: <b><span data-v="bend"></span></b>.</li><li>In the <b>critical area</b> (red) no vehicle or aircraft may stand <b>whenever the ILS is in use</b>.</li><li>The red line in the overview is the indicated course, drawn with ten times the sideways error.</li></ul>`,
    acts: [['ob:b747|s:0.35', 'On the runway'], ['ob:b747|s:0.65', 'Turning off'], ['ob:b747|s:1', 'Clear of the area'], ['ob:none', 'Nobody there'], ['cat:I', 'CAT I limit'], ['cat:III', 'CAT III limit'], ['view:obv', 'Disturber'], ['view:over', 'Overview'], ['view:pilot', 'Pilot']],
    x: 'Critical area: an area of defined dimensions about the localizer and glide path antennas where vehicles and aircraft are excluded during all ILS operations.',
    q: { q: 'When must the ILS critical area be free?', a: ['During all ILS operations', 'Only in CAT III', 'Only at night', 'Only when the RVR is below 550 m'], c: 0, why: 'Critical area: always. Sensitive area: when the operation needs it, above all in CAT II and III.' } },
  { t: 'Size matters', s: 'Cessna, Airbus, jumbo',
    set: { scn: 'ils', nm: 5, ob: 'a321', at: 'loc', s: 0.62, area: 'loc', sens: false, cat: 'III', fld: 'none', graph: true, from: ['go', 0], view: 'obv', rate: 2 },
    labels: ['Cessna 172', 'Airbus A321neo', '747-8', 'Critical area'],
    b: `<p>Same place, other aircraft: the <b><span data-v="ob"></span></b> bends the course by up to <b><span data-v="bend"></span></b>.</p>
<ul><li>The <b>tail fin</b> counts: a large vertical metal surface high above the ground. The 747-8 reaches 19.5 m, the A321neo 11.8 m, the Cessna 2.7 m.</li><li>So the areas are drawn for the largest aircraft that uses the aerodrome.</li><li>The angle counts as well. The same jumbo is almost harmless in one position and a problem a few metres further.</li></ul>`,
    acts: [['ob:c172', 'Cessna 172'], ['ob:a321', 'A321neo'], ['ob:b747', '747-8'], ['s:0.5', 'Still straight'], ['s:0.62', 'Turning'], ['s:0.65', 'A little further'], ['view:obv', 'Disturber'], ['view:over', 'Overview']],
    x: 'Size of the areas: depends on antenna type, runway length, category and the size and orientation of the disturbing object.',
    q: { q: 'What makes an aircraft on the ground a strong source of ILS course bends?', a: ['A high, large tail fin', 'Running engines', 'Its weather radar', 'Its transponder'], c: 0, why: 'It works as a metal mirror for the localizer signal.' } },
  { t: 'Low visibility: more room', s: 'The sensitive area',
    set: { scn: 'ils', nm: 5, ob: 'none', at: 'loc', cat: 'III', area: 'both', fld: 'none', from: ['go', 0], view: 'over', rate: 2 },
    labels: ['Critical area', 'Sensitive area', 'Localizer', 'Glide path mast'],
    b: `<p>Red is the critical area, amber the larger <b>sensitive area</b>, here for <b>CAT <span data-v="cat"></span></b>. In CAT II and III the aircraft flies very low on the signal, down to the runway and along it. So less error is allowed.</p>
<ul><li>In the ICAO examples for a jumbo the localizer area grows from <b>600 m</b> (CAT I) to <b>1,220 m</b> (CAT II) and <b>2,750 m</b> (CAT III), half width 60 to 90 m.</li><li>With <b>low visibility procedures</b> aircraft wait further back, at the CAT II/III holding position (pattern B).</li><li>Landing aircraft report clear only when they have left the sensitive area. That costs capacity.</li></ul>`,
    acts: [['cat:I', 'CAT I'], ['cat:II', 'CAT II'], ['cat:III', 'CAT III'], ['view:over', 'Overview'], ['view:top', 'Map'], ['view:pilot', 'Pilot']],
    x: 'Sensitive area: extends beyond the critical area. Parking or movement of vehicles and aircraft is controlled there to prevent unacceptable interference.',
    q: { q: 'Which statement about the ILS sensitive area is correct?', a: ['It is larger than the critical area and is protected in low visibility operations', 'It is smaller than the critical area', 'It protects the approach lights', 'It exists only for the glide path'], c: 0, why: 'It matters most in CAT II and III.' } },
  { t: 'In front of the mirror', s: 'Glide path critical area',
    set: { scn: 'ils', nm: 5, ob: 'b747', at: 'gs', s: 0.85, area: 'gs', fld: 'none', graph: true, from: ['go', 0], view: 'obv', rate: 2 },
    labels: ['747-8', 'Critical area', 'Glide path mast'],
    b: `<p>The jumbo has rolled past its holding position and stands in front of the glide path mast. Now it is part of the "mirror". Largest error: <b><span data-v="bend"></span></b>.</p>
<ul><li>Close to the threshold the needle swings by more than a dot. Our A321neo goes around.</li><li>The holding position is <b>before</b> this area. That is one reason why some holds lie further from the runway than you would expect.</li><li>Signs near the mast: "ILS critical area".</li></ul>`,
    acts: [['ob:b747|s:0.2', '747-8 at the hold'], ['ob:b747|s:0.6', 'Too far'], ['ob:b747|s:0.85', 'In front of the mast'], ['ob:a321|s:0.85', 'A321neo there'], ['ob:none', 'Nobody there'], ['from:nm2,0', 'Go to 2 NM'], ['view:obv', 'Disturber'], ['view:pilot', 'Pilot'], ['view:side', 'Side']],
    x: 'ICAO example for a jumbo: glide path critical area 915 m long and 60 m to each side of the mast.',
    q: { q: 'You hold short of a runway with ILS approaches in progress and see two holding positions. In CAT III conditions you stop at …', a: ['the one further from the runway', 'the one closer to the runway', 'either of them', 'the edge of the runway'], c: 0, why: 'The CAT II/III holding position keeps you out of the critical and sensitive areas.' } },
  { t: 'Take-off ahead of you', s: 'Munich, 3 November 2011',
    set: { scn: 'ils', nm: 3, ob: 'b747', at: 'dep', mv: true, dep: true, area: 'none', fld: 'none', from: ['dh', -8], view: 'over', rate: 1 },
    labels: ['747-8', 'Localizer', 'A321neo'],
    b: `<p>A departing jumbo has to fly over the localizer antenna. For a few seconds it sits in the middle of the beam. The needle of the landing aircraft moves: now <b><span data-v="ldots"></span></b>.</p>
<ul><li>In 2011 a Boeing 777 made an <b>automatic landing</b> in Munich while a regional jet took off ahead. The localizer was disturbed, the 777 banked left just before touchdown and left the runway.</li><li>The weather was good enough for CAT I, so the sensitive area was <b>not protected</b>. The crew had not told ATC about the autoland.</li><li>In this model the needle swings by about half a dot and comes back within seconds. Close to the ground a few seconds can be enough.</li></ul>`,
    acts: [['from:dh,-8', 'Watch again'], ['view:over', 'Overview'], ['view:obv', 'Disturber'], ['view:pilot', 'Pilot'], ['ob:a321', 'A321neo departs'], ['ob:b747', '747-8 departs']],
    x: 'Autoland for practice: tell ATC, expect that the areas are not protected, and be ready to take over at any moment.',
    q: { q: 'Practice autoland in good weather. What is true?', a: ['The sensitive area may be occupied, so watch the localizer closely', 'ATC always protects the sensitive area', 'The ILS cannot be disturbed in good weather', 'Autoland is forbidden in CAT I conditions'], c: 0, why: 'Protection is guaranteed only with low visibility procedures or when ATC agrees to it.' } },
  { t: 'Snow lifts the mirror', s: 'Why somebody has to clear it',
    set: { scn: 'probe', paz: 0, pel: 3, pnm: 1.5, snow: 0.5, fld: 'gs', view: 'side' },
    labels: ['Glide path', 'Glide path mast'],
    b: `<p>Wet snow in front of the mast raises the reflecting surface. The antennas stand lower above it, so the path becomes <b>steeper</b>. With <b><span data-v="snow"></span></b> of snow it is <b><span data-v="gpa"></span></b>. The A321neo stays on the old 3° line and reads <b><span data-v="gneed"></span></b>.</p>
<ul><li>The monitor accepts −7.5 % to +10 % of the angle: <b>2.78° to 3.30°</b> for 3°. Now: <b><span data-v="gmon"></span></b>.</li><li>So the snow is cleared or compacted, or a NOTAM limits the glide path.</li><li>The model takes the snow surface as a perfect mirror. Dry snow lets part of the wave through and matters less.</li></ul>`,
    acts: [['snow:0', 'No snow'], ['snow:0.25', '25 cm'], ['snow:0.5', '50 cm'], ['snow:1', '1 m'], ['view:side', 'Side'], ['view:gsv', 'At the mast']],
    x: 'Snow changes the glide path, hardly the localizer. "ILS GP U/S" in a NOTAM: only the LOC approach with its higher minima remains.',
    q: { q: 'Deep wet snow lies in front of the glide path antenna. What do you expect?', a: ['A steeper path or a glide path switched off by the monitor', 'A shallower path', 'A localizer course to the left', 'False glide paths below 3°'], c: 0, why: 'The reflecting surface is higher, so the lobes tilt up.' } },
  { t: 'Someone watches the signal', s: 'Monitor and shutdown',
    set: { scn: 'ils', nm: 6, fault: 'loc', shift: 12, cat: 'III', fld: 'loc', from: ['fault', -5], view: 'over', rate: 1 },
    labels: ['Localizer', 'A321neo', 'Monitor'],
    b: `<p>A fault shifts the course by <b>12 m</b> at the threshold. Antennas in front of the array measure the signal all the time. If a limit is exceeded, the transmitter changes over or switches off. For <b>CAT <span data-v="cat"></span></b> it does so after <b><span data-v="tmon"></span></b>.</p>
<ul><li>Allowed shift at the threshold: <b>10.5 m</b> (CAT I), <b>7.5 m</b> (CAT II), <b>6 m</b> (CAT III).</li><li>Longest time with a wrong signal: <b>10 s</b>, <b>5 s</b>, <b>2 s</b> for the localizer.</li><li>Then the needle loses its signal, the <b>flag</b> appears and the crew goes around.</li><li>The monitor cannot see a bend that arises further out.</li></ul>`,
    acts: [['cat:I', 'CAT I'], ['cat:II', 'CAT II'], ['cat:III', 'CAT III'], ['from:fault,-5', 'Watch again'], ['view:over', 'Overview'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind']],
    x: 'Flag or no signal below the minimum for your approach and no visual reference: go around.',
    q: { q: 'What does the ILS monitor do when the localizer course is out of tolerance?', a: ['It switches the localizer off or changes to the standby transmitter', 'It turns the antenna', 'It sends a correction to the autopilot', 'It increases the power'], c: 0, why: 'Better no signal than a wrong one.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'ils', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const PHN = { hdg: 'heading', ils: 'LOC and G/S', vs: 'descending, G/S armed', false: 'G/S on the false path', ga: 'go-around', flare: 'flare', roll: 'landing roll', level: 'level flight', arc: 'arc', back: 'back course', probe: 'held in place', user: 'you fly' };
const dotTxt = (d, neg, pos) => (Math.abs(d) < 0.06 ? 'centred' : (Math.abs(d) >= 1.98 ? 'full scale' : Math.abs(d).toFixed(1) + (Math.abs(Math.abs(d) - 1) < 0.05 ? ' dot' : ' dots')) + ' ' + (d > 0 ? pos : neg));
const locTxt = () => (RX.loc.flag ? 'a flag' : dotTxt(RX.loc.dots * (S.bc ? -1 : 1), 'fly right', 'fly left')), gsTxt = () => (RX.gs.flag ? 'a flag' : dotTxt(RX.gs.dots, 'fly up', 'fly down'));
function lesVal(k) {
  const a = S.ac, az = locAz(a), R = Math.hypot(a.x - LOC.x, a.z - LOC.z) * 1000, el = gsEl(a);
  switch (k) {
    case 'locSide': return RX.loc.flag ? 'nothing usable' : Math.abs(RX.loc.dots) < 0.1 ? 'on course' : RX.loc.ddm > 0 ? 'more 150 Hz, right of course' : 'more 90 Hz, left of course';
    case 'ddm': return Math.abs(RX.loc.ddm).toFixed(3);
    case 'ldots': return locTxt(); case 'gneed': return gsTxt();
    case 'n': return String(S.n); case 'width': return Math.round((S.n - 1) * LOC_D) + ' m';
    case 'off': { const m = Math.round(R * Math.sin(az * DEG) / 5) * 5; return Math.abs(m) < 3 ? '0 m' : fmt(Math.abs(m)) + ' m ' + (m > 0 ? 'right' : 'left'); }
    case 'dot6': return fmt(52.5 * (LOC_THR + 6 * 1852) / LOC_THR) + ' m';
    case 'clr': return S.clr ? 'switched on' : 'switched off';
    case 'h2': return (2 * S.h1).toFixed(1) + ' m'; case 'gpa': return gsAngle(a.E).toFixed(gsAngle(a.E) % 0.5 < 0.005 || gsAngle(a.E) % 0.5 > 0.495 ? 1 : 2) + '°';
    case 'el': return Math.max(0, el).toFixed(1) + '°'; case 'az': return Math.abs(az) < 0.05 ? '0°' : Math.abs(az).toFixed(1) + '°';
    case 'pitch': return Math.round(a.pitch) + '°'; case 'kt': return Math.round(a.kt) + ' kt'; case 'ph': return PHN[a.ph] || a.ph;
    case 'nm': return Math.max(0, a.nm).toFixed(1) + ' NM'; case 'agl': return fmt(Math.round((a.ft - THR_FT) / 10) * 10) + ' ft';
    case 'want': return fmt(Math.round((onPath(Math.max(0, a.nm) * NMK).ft - THR_FT) / 10) * 10) + ' ft';
    case 'lflag': return RX.loc.flag ? 'in view' : 'not in view';
    case 'side': { const d = a.z * 1000; return Math.abs(d) < 30 ? 'on the line' : fmt(Math.abs(d) / 10) + '0 m ' + (d < 0 ? 'left' : 'right') + ' of the line'; }
    case 'cov': return S.cov === 'gs' ? 'the glide path' : 'the localizer';
    case 'bend': bendData(); return a.E.ob ? uaTxt() + ' µA' + (bendMax.over ? ', outside the limit' : ', inside the limit') : 'none';
    case 'ob': return { none: 'empty runway', c172: 'Cessna 172', a321: 'A321neo', b747: '747-8' }[S.ob];
    case 'cat': return S.cat; case 'tmon': return MON[S.cat].tl + ' s';
    case 'snow': return S.snow ? fmt(S.snow * 100) + ' cm' : 'no'; case 'gmon': return monitor('I', a.E).gs ? 'inside the limits' : 'outside, the glide path is switched off';
  }
  return '';
}
const uaTxt = () => { const v = Math.abs(bendMax.v); return v < 10 ? v.toFixed(1) : fmt(v); };
function lesAfter() { if (!RX) return; $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) {
  if (k < 0) return;
  const s = lessonItems[k].set || {}; quizOff(); userOff(); Object.assign(S, DEF);
  for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  if (s.dep) setDep(); startAt(...(s.from || ['go', 0])); go(s.view || 'over'); syncUi();
}
// Start des Störkörpers so legen, dass er kurz vor dem Aufsetzen des Anflugs über dem Localizer ist
function setDep() { S.t0 = 0; const F = fly('ils', { env: env(), nm: S.nm, cat: S.cat }); S.t0 = F.P.dh - 11; }
// Startpunkt: Phase plus Sekunden
function startAt(ph, dt) {
  S.from = [ph, dt || 0]; callT = 0; S.hold = 0; if (S.scn === 'user') return;
  if (!isFlight()) { S.t = 0; acUpdate(); placeAc(-1); return; }
  flight(); const p = FL.P[ph] === undefined ? 0 : FL.P[ph]; S.t = clamp(p + (dt || 0), 0, flEnd() - 1); S.evT = S.t; acUpdate(); placeAc(-1);
}
// Knöpfe: «Schlüssel:Wert», mehrere mit | getrennt. view, from und gpa haben eigene Regeln, alle anderen setzen einen Wert in S.
const NUM = { n: 1, back: 1, snow: 1, s: 1, shift: 1, paz: 1, pel: 1, pnm: 1, h1: 1 }, BOOL = { clr: 1, bc: 1, disc: 1, mv: 1, low: 1, scope: 1, graph: 1, path: 1 };
const RESTART = ['scn', 'ob', 'at', 'cat', 'disc', 'mv', 'clr', 'back', 's'];
const h1For = th => GS.lam / (4 * Math.sin(th * DEG));
function act(code) {
  let re = false, vw = null, fr = null;
  for (const c of code.split('|')) {
    const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
    if (k === 'view') vw = v; else if (k === 'from') { const [p, d] = v.split(','); fr = [p, +d]; }
    else if (k === 'gpa') { S.h1 = h1For(+v); S.pel = +v; } else { S[k] = NUM[k] ? +v : BOOL[k] ? v === '1' : v; if (RESTART.includes(k)) re = true; if (k === 'scn' && v !== 'above') S.disc = false; }
  }
  if (vw && !fr && !re && code.startsWith('view') && !code.includes('|')) { go(vw); return; }
  if (S.at === 'dep' && S.mv && re) setDep();
  if (fr) startAt(...fr); else if (re && isFlight()) startAt(...S.from); else if (!isFlight()) startAt(...S.from);
  if (vw || fr || re || !isFlight()) go(vw || S.view); S.play = true; syncUi();
}
function lesActive(code) {
  return code.split('|').every(c => {
    const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'from') return code.includes('|'); if (k === 'gpa') return Math.abs(S.h1 - h1For(+v)) < 0.005;
    return NUM[k] ? Math.abs(S[k] - +v) < 1e-6 : BOOL[k] ? S[k] === (v === '1') : S[k] === v;
  });
}
