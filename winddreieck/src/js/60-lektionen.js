// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flugzeug, Wind, Steuerung, Anzeigen und Ansicht ein.
// Inhalt nach EASA-Lernzielen 061 General Navigation (Winddreieck, Koppelnavigation, 1-in-60, Navigationsrechner CRP-5).
// Zahlen, die vom Flug abhängen, stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'The wind triangle' },
  { t: 'Air and ground', s: 'The air mass moves, and you with it',
    set: { at: [2, 0], hdg: 60, mode: 'hdg', wd: 330, ws: 25, air: true, tri: 'fix', view: 'over' },
    labels: ['Air position'],
    b: `<p>The Cessna 172 flies heading <b>060</b> at a true airspeed of <b>110 kt</b>, from <b>Brunnau</b> towards <b>Seedorf</b>. The wind is <b>330/25</b>: the whole air mass moves towards 150 at 25 kt.</p>
<ul><li>Blue grid: the <b>air mass</b>. It drifts with the wind, and the aircraft flies inside it.</li><li>Blue ghost: the <b>air position</b>, where the aircraft would be with no wind.</li><li>Green: the real path over the ground. It leaves the magenta line to the right.</li></ul>`,
    acts: [['again', 'Start again'], ['wind:330,25', 'Wind 330/25'], ['wind:0,0', 'No wind'], ['wind:150,25', 'Wind 150/25'], ['view:chase', 'Behind']],
    x: 'Heading and TAS describe the motion through the air. The wind moves the air mass over the ground. Air position + wind effect (wind × time) = ground position. With no wind, heading = track and TAS = GS.',
    q: { q: 'An aircraft flies heading 090 with a wind from the north. Where is it after one hour, compared with its air position?', a: ['South of it', 'North of it', 'Exactly on it', 'East of it'], c: 0, why: 'A north wind blows the air mass south. After one hour the aircraft is the wind speed in NM south of its air position.' } },
  { t: 'Three vectors', s: 'HDG/TAS + W/V = TR/GS',
    set: { at: [12, 3], hdg: 60, mode: 'hdg', wd: 330, ws: 25, tri: 'six', view: 'top' },
    labels: ['HDG/TAS', 'W/V', 'TR/GS'],
    b: `<p>Draw where the aircraft goes in 6 minutes and you get a triangle of three vectors:</p>
<ul><li><b>HDG/TAS</b> (blue, one arrowhead): heading <b><span data-v="hdg"></span></b> and <b>110 kt</b> through the air.</li><li><b>W/V</b> (orange, three arrowheads): the wind velocity, <b>330/25</b>, drawn the way the wind blows.</li><li><b>TR/GS</b> (green, two arrowheads): track <b><span data-v="trk"></span></b> and ground speed <b><span data-v="gs"></span></b> over the ground.</li></ul>
<p>The wind vector always runs from the tip of HDG/TAS to the tip of TR/GS.</p>`,
    acts: [['tri:six', 'Per 6 minutes'], ['tri:fix', 'Since the fix'], ['hdg:30', 'Heading 030'], ['hdg:60', 'Heading 060'], ['hdg:100', 'Heading 100']],
    x: 'Arrow convention: HDG/TAS one arrowhead, TR/GS two, W/V three. Given any four of the six values (two directions, two speeds and the wind), the triangle gives the other two.',
    q: { q: 'In the wind triangle, which vector carries two arrowheads?', a: ['Track and ground speed', 'Heading and TAS', 'Wind velocity', 'Planned course'], c: 0, why: 'TR/GS has two arrowheads, HDG/TAS one and W/V three.' } },
  { t: 'Drift', s: 'Wind from the left, drift to the right',
    set: { at: [8, 0], hdg: 60, mode: 'hdg', wd: 330, ws: 25, tri: 'six', view: 'over' },
    labels: ['HDG/TAS', 'TR/GS'],
    b: `<p><b>Drift</b> is the angle between heading and track. Here the drift is <b><span data-v="drift"></span></b>.</p>
<ul><li>Wind from the <b>left</b>: the aircraft drifts <b>right</b> (starboard). Track = heading + drift.</li><li>Wind from the <b>right</b>: drift <b>left</b> (port). Track = heading − drift.</li><li>Wind straight from ahead or behind: no drift, only the ground speed changes.</li></ul>`,
    acts: [['wind:330,25', 'From the left'], ['wind:150,25', 'From the right'], ['wind:60,25', 'Head-on'], ['wind:240,25', 'From behind'], ['view:chase', 'Behind']],
    x: 'Drift is measured from heading to track: wind from the left gives right (starboard) drift. A common trap: the drift is not the wind correction angle of the same wind; the two are only nearly equal.',
    q: { q: 'Heading 270, drift 8° left. What is the track?', a: ['262', '278', '270', '090'], c: 0, why: 'Left drift: track = heading − drift = 270 − 8 = 262.' } },
  { t: 'Correcting for drift', s: 'Head into the wind',
    set: { at: [4, 0], hdg: 60, mode: 'hdg', wd: 330, ws: 25, tri: 'six', view: 'over' },
    labels: ['HDG/TAS', 'TR/GS'],
    b: `<p>To stay on the magenta line (track 060) the pilot points the nose <b>into the wind</b>: the <b>wind correction angle</b> (WCA).</p>
<ul><li>Press <b>Correct for wind</b>. The heading becomes <b><span data-v="need"></span></b>, a WCA of <b><span data-v="wca"></span></b>.</li><li>The aircraft now flies slightly crabwise, but its track is 060.</li><li>With the correction the ground speed is <b><span data-v="needgs"></span></b>: a bit less than TAS, because part of the airspeed is used to fight the crosswind.</li></ul>`,
    acts: [['mode:hdg', 'Heading 060'], ['mode:trk', 'Correct for wind'], ['wind:150,25', 'Wind from the right'], ['wind:330,25', 'Wind from the left'], ['view:chase', 'Behind']],
    x: 'Heading = required track ± WCA, always towards the side the wind comes from. Wind from the right: heading greater than track; wind from the left: heading smaller.',
    q: { q: 'Required track 180, wind from the west. Which heading?', a: ['More than 180, into the wind', 'Less than 180', 'Exactly 180', '180, with more power'], c: 0, why: 'Flying south, a west wind comes from the right. Head into it: heading greater than 180, for example 190.' } },
  { g: 'Quick mental methods' },
  { t: 'Headwind and tailwind', s: 'What the ground speed does',
    set: { at: [10, 0], hdg: 60, mode: 'trk', wd: 60, ws: 25, tri: 'six', view: 'over' },
    labels: ['TR/GS'],
    b: `<p>The part of the wind along the track changes the ground speed. Here the <b><span data-v="hwlab"></span></b> component is <b><span data-v="head"></span></b> and the ground speed <b><span data-v="gs"></span></b>.</p>
<ul><li>Headwind component = wind × cos (angle between wind and track).</li><li>GS ≈ TAS − headwind, or TAS + tailwind.</li><li>A crosswind costs a little ground speed too, because the aircraft points into it.</li></ul>`,
    acts: [['wind:60,25', 'Headwind 25'], ['wind:240,25', 'Tailwind 25'], ['wind:90,25', '30° off'], ['wind:150,25', 'Crosswind'], ['view:side', 'Side']],
    x: 'Headwind component = W × cos α, crosswind component = W × sin α (α = angle between wind direction and track or runway). cos 30° ≈ 0.9, cos 45° ≈ 0.7, cos 60° = 0.5.',
    q: { q: 'TAS 120 kt, track 090, wind 090/20 kt. What is the ground speed?', a: ['100 kt', '140 kt', '120 kt', '110 kt'], c: 0, why: 'The wind comes straight from ahead: GS = 120 − 20 = 100 kt, no drift.' } },
  { t: 'Clock code and maximum drift', s: 'Crosswind in your head',
    set: { at: [10, 0], hdg: 60, mode: 'trk', wd: 90, ws: 24, tri: 'six', view: 'top' },
    labels: ['W/V'],
    b: `<p>The <b>clock code</b>: the angle between wind and track in degrees, read as minutes on a clock, gives the share of the wind that is crosswind.</p>
<ul><li>15° = ¼, 30° = ½, 45° = ¾, 60° or more = all of it.</li><li><b>Maximum drift</b> = wind × 60 / TAS = 24 × 60 / 110 ≈ <b><span data-v="maxd"></span></b>.</li><li>Drift ≈ maximum drift × clock fraction. Now: <b><span data-v="clock"></span></b>, exact <b><span data-v="wca"></span></b>.</li></ul>`,
    acts: [['wind:75,24', '15° off'], ['wind:90,24', '30° off'], ['wind:105,24', '45° off'], ['wind:150,24', '90° off']],
    x: 'Clock code: 15° = ¼, 30° = ½, 45° = ¾, 60°+ = full crosswind. Maximum drift = W × 60 / TAS (at 120 kt: half the wind speed, at 60 kt: equal to the wind speed).',
    q: { q: 'TAS 120 kt, wind 30 kt at 30° to the track. About how much drift?', a: ['8°', '15°', '4°', '30°'], c: 0, why: 'Maximum drift 30 × 60 / 120 = 15°. At 30° the clock code gives ½: about 7.5°, so 8°.' } },
  { t: 'Finding the wind', s: 'From heading and track',
    set: { at: [14, 2], hdg: 60, mode: 'hdg', wd: 10, ws: 20, tri: 'six', crp: true, crpMode: 'wind', crpStep: 3, view: 'top' },
    labels: ['W/V'],
    b: `<p>In flight you know heading and TAS, and the GPS shows track and ground speed. The triangle then gives the <b>wind</b>.</p>
<ul><li>Heading <b>060</b>, TAS <b>110 kt</b>. Track <b><span data-v="trk"></span></b>, GS <b><span data-v="gs"></span></b>.</li><li>Drift right means wind from the left; GS below TAS means a headwind part.</li><li>Wind = TR/GS − HDG/TAS: <b><span data-v="wind"></span></b>. The CRP-5 does it in four steps.</li></ul>`,
    acts: [['crp:0', '1 Heading, TAS'], ['crp:1', '2 Mark the dot'], ['crp:2', '3 Turn the ring'], ['crp:3', '4 Read the wind'], ['wind:200,20', 'Other wind']],
    x: 'Wind finding: W/V = TR/GS − HDG/TAS. On the CRP-5: heading under the index, TAS under the centre, mark the dot at the drift and GS; then rotate until the dot is straight below the centre and read the direction at the index and the speed down the centre line.',
    q: { q: 'Heading 360, TAS 100 kt. Track 010, GS 100 kt. Where does the wind come from?', a: ['About 275°', 'About 095°', 'About 185°', 'About 005°'], c: 0, why: 'Drift 10° right: wind from the left (west). GS equals TAS, so no head- or tailwind: the wind blows almost exactly across, from about 275°.' } },
  { g: 'Dead reckoning and 1-in-60' },
  { t: 'DR position', s: 'Where you think you are',
    set: { at: [5, 0], mode: 'trk', wd: 330, ws: 25, fwd: 330, fws: 10, tri: 'off', dr: true, view: 'top', rate: 30 },
    labels: ['DR position', 'Fix'],
    b: `<p><b>Dead reckoning</b> (DR): from the last <b>fix</b>, heading, TAS, time and the <b>forecast</b> wind give the <b>DR position</b>.</p>
<ul><li>The pilot uses the forecast wind <b>330/10</b> and flies the heading for track 060.</li><li>The real wind is <b>330/25</b>. The aircraft drifts right of the DR position, which stays on the line.</li><li>Distance from DR to the real position = wind error × time: now <b><span data-v="drerr"></span></b>.</li></ul>`,
    acts: [['again', 'Start again'], ['fix', 'Fix here'], ['fwd:330,25', 'Forecast right'], ['fwd:330,10', 'Forecast too weak']],
    x: 'DR position = last fix + HDG/TAS × time + forecast W/V × time. A wrong forecast wind moves the real position away from the DR position by (wind error × time), downwind of the error.',
    q: { q: '30 minutes after a fix, the real wind has been 10 kt stronger than forecast, blowing from your left. Where are you compared with your DR position?', a: ['5 NM right of it', '5 NM left of it', '10 NM right of it', 'On it'], c: 0, why: 'The extra 10 kt for half an hour move you 5 NM downwind of the DR position: wind from the left, so to the right.' } },
  { t: '1-in-60: track error', s: '1 NM off in 60 NM is 1°',
    set: { at: [0.5, 0], mode: 'trk', wd: 330, ws: 25, fwd: 330, fws: 10, tri: 'off', fan: true, stopAt: 20, view: 'top', rate: 30 },
    labels: ['Track error', 'Brunnau'],
    b: `<p>The forecast wind was too weak. At the 20 NM mark the pilot pinpoints the aircraft <b><span data-v="off"></span></b> off the line. How big is the error?</p>
<ul><li><b>1-in-60 rule</b>: 1 NM off after 60 NM is 1°.</li><li>Track error = off ÷ distance flown × 60 = <span data-v="offn"></span> ÷ <span data-v="along"></span> × 60 ≈ <b><span data-v="te"></span></b>.</li><li>The grey fan lines from Brunnau mark 5° and 10°: a quick check on the map.</li></ul>`,
    acts: [['again', 'Fly again'], ['stop:10', 'Stop at 10 NM'], ['stop:20', 'Stop at 20 NM'], ['stop:30', 'Stop at 30 NM']],
    x: '1-in-60: track error (°) = distance off (NM) ÷ distance flown (NM) × 60. It works because sin 1° ≈ 1/60; good up to about 20°.',
    q: { q: 'You are 4 NM off track after 30 NM. What is the track error?', a: ['8°', '4°', '12°', '2°'], c: 0, why: '4 ÷ 30 × 60 = 8°.' } },
  { t: 'Closing angle', s: 'Turn to reach the destination',
    set: { at: [0.5, 0], mode: 'trk', wd: 330, ws: 25, fwd: 330, fws: 10, tri: 'off', fan: true, stopAt: 20, view: 'top', rate: 30 },
    labels: ['Closing angle', 'Seedorf'],
    b: `<p>From the 20 NM mark, Seedorf is <b><span data-v="togo"></span></b> away. To fly straight there:</p>
<ul><li><b>Closing angle</b> = off ÷ distance to go × 60 ≈ <b><span data-v="ca"></span></b>.</li><li>Alter heading by <b>track error + closing angle</b> ≈ <b><span data-v="alt"></span></b> towards the line.</li><li>Or regain the planned track: alter by <b>2 × track error</b>, and when back on the line turn back by one track error.</li></ul>`,
    acts: [['again', 'Fly again'], ['turn', 'TE + CA to Seedorf'], ['regain', '2 × TE back to track']],
    x: 'Heading alteration to reach the destination = TE + CA. To regain track: double the track error, then on track alter back by TE. Halfway, CA = TE, so the alteration is 2 × TE.',
    q: { q: 'After 20 NM you are 2 NM left of track with 40 NM to go. Which heading alteration takes you to the destination?', a: ['9° right', '9° left', '6° right', '3° right'], c: 0, why: 'TE = 2 ÷ 20 × 60 = 6°, CA = 2 ÷ 40 × 60 = 3°. You are left of track, so turn right by 9°.' } },
  { t: 'Ground speed and ETA', s: 'Time between two checkpoints',
    set: { at: [1, 0], mode: 'trk', wd: 30, ws: 25, tri: 'off', view: 'over', rate: 30 },
    labels: ['Seedorf'],
    b: `<p>The magenta line has a mark every <b>10 NM</b>. Time from one mark to the next gives the ground speed.</p>
<ul><li>Now: GS <b><span data-v="gs"></span></b>, so 10 NM take <b><span data-v="t10"></span></b> (min:s).</li><li>Distance to go <b><span data-v="togo"></span></b>: time to go <b><span data-v="ete"></span></b>.</li><li>Change the wind and watch the time per mark change.</li></ul>`,
    acts: [['wind:30,25', 'Headwind'], ['wind:210,25', 'Tailwind'], ['wind:0,0', 'No wind'], ['view:chase', 'Behind']],
    x: 'GS = distance ÷ time (10 NM in 5 min = 120 kt). Revised ETA = time now + distance to go ÷ GS. In the exam, convert minutes carefully: 6 min = 0.1 h.',
    q: { q: 'Two checkpoints 15 NM apart are passed 6 minutes apart. How long for the remaining 45 NM?', a: ['18 min', '15 min', '24 min', '12 min'], c: 0, why: '15 NM in 6 min = 150 kt. 45 NM at 150 kt = 0.3 h = 18 min.' } },
  { g: 'CRP-5 and directions' },
  { t: 'CRP-5: heading and GS', s: 'The wind side, wind down',
    set: { at: [6, 0], mode: 'trk', wd: 330, ws: 25, tri: 'six', crp: true, crpMode: 'hdg', crpStep: 0, view: 'over', play: false },
    labels: ['HDG/TAS', 'W/V'],
    b: `<p>The <b>CRP-5</b> solves the triangle on its wind side. Here for track 060, TAS 110 kt, wind 330/25:</p>
<ol><li>Wind direction <b>330</b> under the index, pencil dot <b>25 kt</b> straight below the centre.</li><li>Track <b>060</b> under the index.</li><li>Slide the grid until <b>TAS 110</b> is under the centre.</li><li>Read the drift on the line through the dot: about <b><span data-v="wca0"></span></b>.</li><li>Turn the ring by that amount into the wind: heading <b><span data-v="need"></span></b>. Check the drift again, read <b>GS <span data-v="gs"></span></b> under the dot.</li></ol>`,
    acts: [['crp:0', '1 Wind'], ['crp:1', '2 Track'], ['crp:2', '3 TAS'], ['crp:3', '4 Drift'], ['crp:4', '5 HDG, GS']],
    x: 'Wind-down method: wind direction under the index, mark the wind speed down from the centre; track under the index; TAS under the centre; read drift; set heading = track ± drift (into the wind) and re-check until the drift read equals the offset; then read GS at the dot.',
    q: { q: 'With track 090 under the index, the dot lies on the 8° left drift line. What next?', a: ['Set heading 098 under the index and check again', 'Set heading 082 under the index', 'Read the GS: finished', 'Move the dot 8° to the right'], c: 0, why: 'Drift left means the wind comes from the right: head into it, 090 + 8 = 098. Then check that the drift still reads about 8°.' } },
  { t: 'CRP-5: finding the wind', s: 'Dot below the centre',
    set: { at: [14, 2], hdg: 60, mode: 'hdg', wd: 10, ws: 20, tri: 'six', crp: true, crpMode: 'wind', crpStep: 0, view: 'over', play: false },
    labels: ['W/V'],
    b: `<p>The other way round: heading <b>060</b>, TAS <b>110</b>, and the GPS shows track <b><span data-v="trk"></span></b>, GS <b><span data-v="gs"></span></b>.</p>
<ol><li>Heading under the index, TAS under the centre.</li><li>Mark the dot on the drift line of the track (<b><span data-v="drift"></span></b>) and the GS arc.</li><li>Turn the ring until the dot lies straight below the centre.</li><li>Read the wind direction at the index and its speed down the centre line: <b><span data-v="wind"></span></b>.</li></ol>`,
    acts: [['crp:0', '1 HDG, TAS'], ['crp:1', '2 Dot'], ['crp:2', '3 Turn'], ['crp:3', '4 Wind'], ['wind:200,30', 'Other wind']],
    x: 'Finding the W/V on the CRP-5: heading under the index, TAS under the centre, mark track (drift) and GS, rotate until the dot is below the centre: index = wind direction, distance = wind speed.',
    q: { q: 'Why is the ring turned until the dot lies straight below the centre?', a: ['Then the index shows the direction the wind comes from', 'Then the GS can be read', 'To set the TAS', 'To read the drift'], c: 0, why: 'With wind down, a dot below the centre means a wind from the direction under the index, and its distance from the centre is the speed.' } },
  { t: 'True or magnetic?', s: 'East is least, west is best',
    set: { at: [10, 0], mode: 'trk', wd: 330, ws: 25, tri: 'six', view: 'chase' },
    labels: ['HDG/TAS'],
    b: `<p>The triangle works in <b>true</b> directions: the track comes from the chart, the wind from the forecast. The compass shows <b>magnetic</b>.</p>
<ul><li>Wind in METAR, TAF and wind charts: <b>true</b>. Wind from ATIS and the tower: <b>magnetic</b>, to match the runway.</li><li>True heading <b><span data-v="hdg"></span></b>, variation <b>2° E</b>: magnetic heading <b><span data-v="mh"></span></b>.</li><li>Variation east: subtract. Variation west: add.</li></ul>`,
    acts: [['wind:330,25', 'Wind 330/25'], ['wind:150,25', 'Wind 150/25'], ['view:chase', 'Behind'], ['view:top', 'Map']],
    x: '"East is least, west is best": magnetic = true − easterly variation (+ westerly). METAR/TAF winds are true, ATIS and tower winds magnetic. Solve the triangle in true, then convert the heading.',
    q: { q: 'True heading 062, variation 3° E. What is the magnetic heading?', a: ['059', '065', '062', '242'], c: 0, why: 'East is least: 062 − 3 = 059.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'winddreieck', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
function lesVal(k) {
  const a = S.ac, l = NAV.leg, nd = NAV.need, sv = SIXV, fw = findWind(a.hdg, S.tas, a.trk, a.gs);
  const lr = (v, R, L) => Math.abs(v) < 0.5 ? '0°' : Math.abs(v).toFixed(0) + '° ' + (v > 0 ? R : L);
  switch (k) {
    case 'hdg': return r3(a.hdg); case 'trk': return r3(a.trk); case 'gs': return kt(a.gs); case 'mh': return r3(magOf(a.hdg));
    case 'drift': return lr(a.drift, 'right', 'left');
    case 'need': return nd && nd.ok ? r3(nd.hdg) : '–'; case 'wca': return nd && nd.ok ? lr(nd.wca, 'right', 'left') : '–';
    case 'needgs': return nd && nd.ok ? kt(nd.gs) : '–';
    case 'wca0': return nd && nd.ok ? Math.abs(nd.wca).toFixed(0) + '°' : '–';
    case 'head': return kt(Math.abs(NAV.head)); case 'hwlab': return NAV.head >= 0 ? 'headwind' : 'tailwind';
    case 'maxd': return maxDrift(S.ws, S.tas).toFixed(0) + '°';
    case 'clock': { const an = w180(S.wd - ROUTE.trk), f = clockFrac(an); return (maxDrift(S.ws, S.tas) * f).toFixed(0) + '° (' + Math.min(60, Math.abs(an) > 90 ? 180 - Math.abs(an) : Math.abs(an)).toFixed(0) + ' min = ' + ({ 0.25: '¼', 0.5: '½', 0.75: '¾', 1: 'all' }[f] || f.toFixed(2)) + ')'; }
    case 'wind': return r3(Math.round(fw.wd)) + '/' + Math.round(fw.ws) + ' kt';
    case 'drerr': return AIR.fix ? nmS(groundKm(AIR.dr, a) / NMK) : '–';
    case 'off': return sv.p ? nmS(sv.off) + (sv.off > 0 ? ' right' : ' left') : '…';
    case 'offn': return sv.p ? Math.abs(sv.off).toFixed(1) : 'off';
    case 'along': return sv.p ? sv.along.toFixed(0) : String(S.stopAt || 20);
    case 'te': return sv.p ? sv.te.toFixed(1) + '°' : '…';
    case 'ca': return sv.p ? sv.ca.toFixed(1) + '°' : '…';
    case 'alt': return sv.p ? (sv.te + sv.ca).toFixed(0) + '° ' + (sv.off > 0 ? 'left' : 'right') : '…';
    case 'togo': return nmS(sv.p && S.stopped ? sv.togo : Math.max(0, l.togo));
    case 't10': return a.gs > 1 ? mmss(10 / a.gs) : '–';
    case 'ete': return a.gs > 1 ? mmss(Math.max(0, l.dist) / a.gs) : '–';
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
// Einstellung einer Lektion
function setupLesson(k) {
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  quizOff();
  Object.assign(S, { air: false, apos: true, streaks: true, fan: false, crp: false, dr: false, sixty: false, stopAt: 0, stopped: false, regain: null, tri: 'fix', crpMode: 'hdg', crpStep: 4, rate: 30, play: true, tas: 110, trk: ROUTE.trk });
  for (const n of ['air', 'apos', 'streaks', 'fan', 'crp', 'dr', 'tri', 'crpMode', 'crpStep', 'rate', 'tas', 'wd', 'ws', 'stopAt']) if (s[n] !== undefined) S[n] = s[n];
  S.fwd = s.fwd !== undefined ? s.fwd : S.wd; S.fws = s.fws !== undefined ? s.fws : S.ws;
  S.ac.ft = s.ft || 3500;
  S.mode = s.mode || 'hdg';
  const hdg = s.hdg !== undefined ? s.hdg : S.mode === 'trk' ? forTrack(ROUTE.trk, S.tas, S.fwd, S.fws).hdg : ROUTE.trk;
  placeAc(s.at || [2, 0], hdg); S.hdg = Math.round(hdg);
  if (s.play === false) S.play = false;
  go(s.view || 'over'); syncUi();
}
function placeAc(at, hdg) {
  const p = onLeg(at[0], at[1]);
  Object.assign(S.ac, { x: p.x, z: p.z, hdg: hdg === undefined ? S.ac.hdg : hdg, bank: 0 });
  const r = fromHeading(S.ac.hdg, S.tas, S.wd, S.ws); Object.assign(S.ac, { trk: r.trk, gs: r.gs, drift: r.drift });
  S.stopped = false; S.sixty = false; SIXV.p = null; S.regain = null;
  setFix(); navUpdate(); trailClear();
}
// Knöpfe: «view:…», «hdg:n», «mode:hdg|trk», «wind:dir,kt» (Vorhersage gleich), «fwd:dir,kt», «tri:…», «crp:n», «stop:nm», «fix», «turn», «regain», «again», «tab:…»
function act(c) {
  if (c === 'again') { if (LES && LES.current >= 0) setupLesson(LES.current); return; }
  if (c === 'fix') { setFix(); trailClear(); S.play = true; changed(); syncUi(); return; }
  if (c === 'turn' || c === 'regain') { sixtyTurn(c); return; }
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 'hdg') { S.hdg = n; S.mode = 'hdg'; }
  else if (k === 'mode') { S.mode = v; if (v === 'hdg') S.hdg = ROUTE.trk; }
  else if (k === 'wind') { const [d, w] = v.split(',').map(Number); S.wd = S.fwd = d; S.ws = S.fws = w; setFix(); }
  else if (k === 'fwd') { const [d, w] = v.split(',').map(Number); S.fwd = d; S.fws = w; setFix(); }
  else if (k === 'tri') { S.tri = v; if (v === 'fix') setFix(); }
  else if (k === 'crp') { S.crp = true; S.crpStep = n; }
  else if (k === 'stop') { S.stopAt = n; const l = lessonItems[LES.current]; placeAc([0.5, 0], forTrack(ROUTE.trk, S.tas, S.fwd, S.fws).hdg); S.mode = 'trk'; S.play = true; if (l) S.fan = true; }
  S.play = S.play || k === 'wind' || k === 'hdg' || k === 'mode';
  changed(); syncUi();
}
// 1-in-60: nach dem Anhalten Steuerkurs ändern, zum Ziel (TE + CA) oder zurück auf die Linie (2 × TE, dann TE zurück)
function sixtyTurn(how) {
  if (!SIXV.p) return;
  const sg = SIXV.off > 0 ? -1 : 1, base = S.ac.hdg;
  S.mode = 'hdg';
  if (how === 'turn') { S.hdg = Math.round(w360(base + sg * (SIXV.te + SIXV.ca))); S.regain = null; }
  else { S.hdg = Math.round(w360(base + sg * 2 * SIXV.te)); S.regain = { hdg: Math.round(w360(base + sg * SIXV.te)), side: Math.sign(SIXV.off) }; }
  S.play = true; S.stopAt = 0; S.lastAlt = how; changed(); syncUi();
}
function lesActive(c) {
  if (c === 'again' || c === 'fix') return false;
  if (c === 'turn' || c === 'regain') return S.lastAlt === c && !S.stopped && S.stopAt === 0 && !!SIXV.p;
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'view') return S.view === v;
  if (k === 'hdg') return S.mode === 'hdg' && S.hdg === n;
  if (k === 'mode') return S.mode === v;
  if (k === 'wind') { const [d, w] = v.split(',').map(Number); return S.ws === w && (w === 0 || S.wd === d) && S.fws === S.ws && S.fwd === S.wd; }
  if (k === 'fwd') { const [d, w] = v.split(',').map(Number); return S.fws === w && S.fwd === d; }
  if (k === 'tri') return S.tri === v;
  if (k === 'crp') return S.crp && S.crpStep === n;
  if (k === 'stop') return S.stopAt === n || (SIXV.p && Math.abs(SIXV.along - n) < 0.6 && S.stopped);
  return false;
}
