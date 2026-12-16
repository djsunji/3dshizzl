// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flugzeug, Autopilot, Instrumente und Ansicht ein.
// Inhalt nach EASA-Lernzielen 062 Radio Navigation (VOR, ADF/NDB, RMI, HSI, DME) und 061 (QDM, QDR, Abfangen).
// Zahlen, die vom Flug abhängen, stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'VOR and the RMI' },
  { t: 'Radials', s: 'Magnetic tracks away from the VOR',
    set: { at: [45, 20], hdg: 45, ft: 6000, mode: 'hdg', obs: 45, inst: ['rmi'], rose: true, rays: true, view: 'top' },
    labels: ['ALP VOR/DME'],
    b: `<p>A VOR sends 360 <b>radials</b>. A radial is the magnetic track <b>away from</b> the station: radial 045 points north-east from <b>ALP VOR/DME</b>.</p>
<ul><li>Our A321neo flies outbound on radial <b><span data-v="rad"></span></b>. The green line joins it to the VOR.</li><li>The radial is also called <b>QDR</b>: magnetic bearing from the station.</li><li>The radial depends only on <b>where</b> the aircraft is, never on where its nose points.</li></ul>`,
    acts: [['place:45,20,45', 'Radial 045'], ['place:150,25,150', 'Radial 150'], ['place:270,15,270', 'Radial 270'], ['place:330,30,330', 'Radial 330']],
    x: 'Radial = QDR = magnetic bearing FROM the station. QDM = magnetic bearing TO the station = radial ± 180°. QTE = true bearing from the station, QUJ = true bearing to it.',
    q: { q: 'An aircraft is due east of a VOR (variation 0). Which radial is it on?', a: ['090', '270', '360', '180'], c: 0, why: 'Radials are counted from the station: east of the VOR is radial 090. The track to the station (QDM) would be 270.' } },
  { t: 'QDM and QDR on the RMI', s: 'Head points to the station, tail shows the radial',
    set: { at: [45, 20], hdg: 120, ft: 6000, mode: 'hdg', obs: 45, inst: ['rmi'], rays: true, view: 'over' },
    labels: ['ALP VOR/DME'],
    b: `<p>The <b>RMI</b> (radio magnetic indicator) has a compass card that turns with the heading. Its needles point to the stations:</p>
<ul><li>The <b>head</b> of the green VOR needle shows the <b>QDM</b>, the magnetic track to fly to the VOR: <b><span data-v="qdm"></span></b>.</li><li>The <b>tail</b> shows the <b>QDR</b>, the radial you are on: <b><span data-v="rad"></span></b>.</li><li>Turn the aircraft: the card turns, but head and tail stay on the same numbers.</li></ul>`,
    acts: [['hdg:0', 'Heading 000'], ['hdg:120', 'Heading 120'], ['hdg:250', 'Heading 250'], ['view:chase', 'Behind']],
    x: 'RMI: the needle head reads QDM, the tail reads QDR (radial). The reading is independent of heading because the card is slaved to the compass. QDM = QDR ± 180°.',
    q: { q: 'The VOR needle of an RMI shows 245 at its head. Which radial is the aircraft on?', a: ['065', '245', '155', '335'], c: 0, why: 'Head = QDM 245. The tail, 245 − 180 = 065, is the radial (QDR).' } },
  { t: 'CDI and OBS', s: 'Two degrees per dot',
    set: { at: [45, 30], hdg: 45, ft: 6000, mode: 'hdg', obs: 45, inst: ['cdi', 'rmi'], rays: false, tf: false, view: 'top' },
    labels: ['Selected course'],
    b: `<p>With the <b>OBS</b> (omni bearing selector) the pilot picks a course. The <b>CDI</b> (course deviation indicator) shows how far the aircraft is from it.</p>
<ul><li>Magenta line: the <b>selected course</b>, here <span data-v="obs"></span>.</li><li>Full scale is <b>10°</b>: five dots, <b>2° per dot</b>.</li><li>The needle shows where the selected course lies. Needle left: the course is to the left.</li></ul>
<p>The aircraft is on radial 045. Set the OBS a few degrees off and count the dots.</p>`,
    acts: [['obs:45', 'OBS 045'], ['obs:49', 'OBS 049'], ['obs:39', 'OBS 039'], ['obs:65', 'OBS 065']],
    x: 'VOR CDI: full scale ±10°, 5 dots of 2° each (2 dots of 5° on many HSIs). 1-in-60: 1° off course at 60 NM is 1 NM, so one dot (2°) at 30 NM is about 1 NM.',
    q: { q: 'The CDI shows 3 dots right with the OBS set to 090 FROM. How far off the 090 radial is the aircraft?', a: ['6°, left of the radial', '6°, right of the radial', '3°, right of the radial', '15°, left of the radial'], c: 0, why: 'Each dot is 2°, so 6°. The course is to the right, so the aircraft is left of the 090 radial (north of it, on about radial 084).' } },
  { t: 'TO or FROM', s: 'Position, not heading',
    set: { at: [45, 25], hdg: 135, ft: 6000, mode: 'hdg', obs: 45, inst: ['cdi'], tf: true, rays: false, view: 'top' },
    labels: ['FROM side', 'TO side'],
    b: `<p>The TO/FROM flag answers one question: if you flew the selected course, would it take you <b>to</b> the station or <b>away from</b> it?</p>
<ul><li>A line through the VOR at right angles to the selected course splits the map in two.</li><li>Blue: <b>FROM side</b>. Amber: <b>TO side</b>. Green: within 10° of the course, the needle is not at full scale.</li><li>The aircraft heading plays <b>no part</b>. Turn the aircraft and watch the flag stay the same.</li></ul>`,
    acts: [['obs:45', 'OBS 045'], ['obs:225', 'OBS 225'], ['hdg:135', 'Heading 135'], ['hdg:315', 'Heading 315']],
    x: 'TO/FROM depends only on the selected course and the aircraft position, never on heading. Abeam the station (90° to the selected course) the flag shows OFF or flickers between TO and FROM.',
    q: { q: 'An aircraft is on radial 180 and the OBS is set to 360. What does the CDI flag show?', a: ['TO', 'FROM', 'OFF', 'It depends on the heading'], c: 0, why: 'Flying 360 from south of the station takes you to it: TO. The heading does not matter.' } },
  { t: 'Reverse sensing', s: 'When the CDI lies',
    set: { at: [45, 35], hdg: 225, ft: 6000, mode: 'hdg', obs: 45, inst: ['cdi', 'hsi'], tf: false, rays: false, view: 'chase' },
    labels: ['Selected course'],
    b: `<p>The aircraft flies <b>to</b> the VOR on heading 225, but the OBS is set to <b>045</b>. The CDI shows FROM, and the needle works <b>backwards</b>: when you steer towards it, you move away from the course.</p>
<ul><li>This is <b>reverse sensing</b>. It happens when the selected course is roughly opposite to the heading.</li><li>Fix: set the OBS to the course you are flying, here <b>225</b>. Then the flag shows TO and the needle points the right way.</li><li>The <b>HSI</b> next to it cannot reverse: its course arrow turns with the heading, so the picture is always right.</li></ul>`,
    acts: [['obs:45', 'OBS 045: reversed'], ['obs:225', 'OBS 225: correct'], ['hdg:215', 'Drift left'], ['hdg:235', 'Drift right']],
    x: 'Reverse sensing on a CDI: flying a heading roughly opposite to the selected course. Always set the OBS to the intended track (inbound QDM or outbound radial). An HSI shows no reverse sensing if the course is set correctly.',
    q: { q: 'Flying inbound to a VOR on the 270 radial, which OBS setting gives correct sensing on a CDI?', a: ['090', '270', '180', '360'], c: 0, why: 'Inbound on radial 270 the track is 090. Set 090: the flag shows TO and the needle senses correctly.' } },
  { t: 'Intercepting a radial', s: 'Pick an angle, turn on early',
    set: { at: [10, 22], hdg: 90, ft: 6000, mode: 'hdg', obs: 60, ia: 45, inst: ['hsi', 'rmi'], tf: false, rays: true, view: 'top', rate: 8 },
    labels: ['Selected course'],
    b: `<p>Task: intercept radial <b>060</b> outbound. The aircraft is on radial <span data-v="rad"></span>, north of it.</p>
<ul><li>Set the course 060. The HSI bar lies right of the course arrow: the radial is to the <b>right</b>.</li><li>Choose an intercept angle, for example <b>45°</b>: fly heading 060 + 45 = <b>105</b>.</li><li>As the bar starts to move towards the centre, turn onto 060. The autopilot does it for you.</li></ul>`,
    acts: [['again', 'Start again'], ['ia:30', '30° intercept'], ['ia:45', '45° intercept'], ['ia:90', '90° intercept'], ['mode:vor', 'Engage VOR course']],
    x: 'Intercept heading = course ± intercept angle (towards the side where the needle is). A small angle (30°) close to the station, larger angles further out. Lead the turn: start it as the needle starts moving.',
    q: { q: 'You are on radial 350 and want to intercept radial 020 outbound with a 30° intercept. Which heading?', a: ['050', '350', '020', '170'], c: 0, why: 'Radial 020 is to the right of you when you face 020. Heading 020 + 30 = 050.' } },
  { t: 'Station passage', s: 'The cone of confusion',
    set: { at: [225, 14], hdg: 45, ft: 25000, mode: 'vor', obs: 45, ia: 30, inst: ['cdi', 'rmi'], cone: true, rays: false, view: 'side', rate: 6 },
    labels: ['Cone of confusion'],
    b: `<p>The aircraft flies over the VOR at FL250. Directly above the station the signal is useless: the <b>cone of confusion</b> (cone of silence).</p>
<ul><li>Inside the cone the CDI shows <b>OFF</b> and the needle swings.</li><li>After passage the flag changes from <b>TO</b> to <b>FROM</b>, and the RMI needle swings round to point behind.</li><li>The higher the aircraft, the wider the cone at its level and the longer the flag stays.</li></ul>`,
    acts: [['again', 'Again'], ['ft:10000', '10,000 ft'], ['ft:25000', 'FL250'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Over a VOR: cone of confusion, the flag shows OFF and TO changes to FROM. Over an NDB the ADF needle swings from 000 to 180 relative. Over a DME the reading is the height in NM (6,076 ft ≈ 1 NM).',
    q: { q: 'What shows that an aircraft has passed over a VOR while tracking inbound?', a: ['The flag changes from TO to FROM', 'The needle goes to full scale left', 'The OFF flag stays in view', 'The DME shows zero'], c: 0, why: 'After the cone of confusion the TO/FROM flag reverses. The DME never shows zero at height: it reads the slant range.' } },

  { g: 'ADF and NDB' },
  { t: 'Relative bearing', s: 'QDM = heading + RB',
    set: { at: { x: 10, z: -15 }, hdg: 330, ft: 4000, mode: 'hdg', inst: ['adf', 'rmi'], rays: true, view: 'over', rate: 4 },
    labels: ['SBK NDB'],
    b: `<p>An <b>NDB</b> just sends a carrier. The <b>ADF</b> in the aircraft finds its direction relative to the nose: the <b>relative bearing</b> (RB).</p>
<ul><li>A classic ADF has a <b>fixed card</b>: 000 is always the nose. The needle shows RB <span data-v="rb"></span>.</li><li><b>QDM = heading + RB</b>: <span data-v="hdg"></span> + <span data-v="rb"></span> = <b><span data-v="qdmN"></span></b> (minus 360 when above 360).</li><li>On the RMI the yellow double needle does this sum for you. Turn the aircraft: the ADF needle moves, the RMI needle stays.</li></ul>`,
    acts: [['hdg:330', 'Heading 330'], ['hdg:240', 'Heading 240'], ['hdg:60', 'Heading 060'], ['view:chase', 'Behind']],
    x: 'QDM = MH + RB; QDR = QDM ± 180°. True bearing from the NDB (QTE) = TH + RB ± 180°, with the variation at the aircraft. A VOR radial uses the variation at the station.',
    q: { q: 'Magnetic heading 300°, relative bearing 090°. What is the QDM to the NDB?', a: ['030', '210', '300', '090'], c: 0, why: '300 + 090 = 390, minus 360 = 030.' } },
  { t: 'Position from two bearings', s: 'VOR and NDB on one RMI',
    set: { at: { x: -10, z: -18 }, hdg: 200, ft: 5000, mode: 'hdg', inst: ['rmi'], rays: true, view: 'top', rate: 4 },
    labels: ['ALP VOR/DME', 'SBK NDB'],
    b: `<p>One bearing puts you on a line. Two bearings from different stations cross at your position, a <b>fix</b>.</p>
<ul><li>Tail of the green needle: radial <b><span data-v="rad"></span></b> from ALP.</li><li>Tail of the yellow needle: QDR <b><span data-v="qdrN"></span></b> from SBK.</li><li>On the map the green and yellow lines cross under the aircraft. Best cut when the lines cross near 90°.</li><li>With DME a single VOR is enough: radial and distance give a <b>rho-theta</b> fix.</li></ul>`,
    acts: [['place:300,12,200', 'Close to ALP'], ['place:250,30,20', 'Between the two'], ['view:top', 'Map']],
    x: 'To plot an NDB bearing on a chart, convert with the variation at the aircraft; a VOR radial is drawn with the variation at the station. A fix from two position lines is most accurate when they cross at 90°.',
    q: { q: 'An aircraft is on the 090 radial of VOR A and on QDR 180 from NDB B. The aircraft is …', a: ['east of A and south of B', 'west of A and north of B', 'east of A and north of B', 'west of A and south of B'], c: 0, why: 'Radial 090 lies east of A; QDR 180 lies south of B.' } },
  { t: 'Homing and tracking', s: 'Why the needle on the nose is not enough',
    set: { at: { x: 30, z: -25 }, hdg: 260, ft: 4000, mode: 'home', obs: 245, ws: 40, wd: 0, inst: ['adf', 'rmi'], rays: true, view: 'top', rate: 12 },
    labels: ['SBK NDB'],
    b: `<p>With 40 kt of wind from the north the autopilot keeps the ADF needle on the nose: <b>homing</b>.</p>
<ul><li>The aircraft always points at the NDB, but the wind pushes it south. The track over the ground is a <b>curve</b> that ends into wind.</li><li><b>Tracking</b> flies a straight line: hold a heading into wind, so the needle sits a few degrees off the nose on the downwind side.</li><li>Compare the two trails on the map.</li></ul>`,
    acts: [['again', 'Start again'], ['mode:home', 'Homing'], ['mode:track', 'Track 245 inbound'], ['wind:0,40', 'Wind 40 kt from north'], ['wind:0,0', 'No wind']],
    x: 'Homing: keep RB 000, the track curves and the aircraft arrives heading into wind. Tracking: apply a wind correction angle; with wind from the left the needle sits to the right of the nose (RB a few degrees above 000) when on track.',
    q: { q: 'Tracking inbound to an NDB with wind from the left, where is the ADF needle when the aircraft is on track?', a: ['Slightly right of the nose', 'Exactly on the nose', 'Slightly left of the nose', 'At the right wingtip'], c: 0, why: 'The aircraft heads a few degrees left into wind, so the station, straight ahead along the track, appears slightly right of the nose.' } },
  { t: 'NDB errors', s: 'Night, coast, storms and no warning flag',
    set: { at: { x: 5, z: 20 }, hdg: 280, ft: 4000, mode: 'hdg', ws: 0, inst: ['adf'], rays: true, night: true, view: 'chase', rate: 4 },
    labels: ['SBK NDB'],
    b: `<p>The NDB uses long waves (190–1,750 kHz). They follow the ground, but they can be bent and reflected:</p>
<ul><li><b>Night effect</b>: sky waves come back from the ionosphere and mix with the ground wave. The needle wanders, worst at dusk and dawn. Watch it now.</li><li><b>Coastal refraction</b>: waves bend crossing a coast at a shallow angle.</li><li><b>Thunderstorms</b>: the needle can point to a Cb.</li><li><b>Mountain effect</b>, <b>quadrantal error</b> from the airframe, and interference from other stations.</li><li>The ADF has <b>no failure flag</b>: always listen to the ident.</li></ul>`,
    acts: [['night:1', 'Night'], ['night:0', 'Day']],
    x: 'NDB errors: night effect (sky wave, dusk and dawn), coastal refraction (least when crossing the coast at 90°), thunderstorm effect (needle to the Cb), mountain effect, quadrantal error, station interference. ADF has no warning flag: monitor the ident.',
    q: { q: 'When is the night effect on an ADF greatest?', a: ['Around dusk and dawn', 'At midday', 'In heavy rain', 'Over the sea in daylight'], c: 0, why: 'Then the ionosphere changes fastest and sky waves of changing strength mix with the ground wave.' } },

  { g: 'HSI and DME' },
  { t: 'The HSI', s: 'Map and needle in one',
    set: { at: [100, 25], hdg: 300, ft: 6000, mode: 'hdg', hdgSel: 300, obs: 270, inst: ['hsi', 'cdi'], tf: false, rays: false, view: 'chase', rate: 6 },
    labels: ['Selected course'],
    b: `<p>The <b>HSI</b> (horizontal situation indicator) puts the CDI on a compass card that turns with the heading.</p>
<ul><li>Magenta <b>course arrow</b>: the selected course, here <span data-v="obs"></span>. The middle part is the <b>deviation bar</b>: two dots, 5° each.</li><li>The bar is the course as seen from above: it lies where the course is. The small triangle shows TO or FROM.</li><li>Cyan mark: the selected heading (bug). Top left: DME distance.</li><li>Fly any heading: the HSI picture stays true. The plain CDI next to it only works when you fly roughly along its course.</li></ul>`,
    acts: [['hdg:300', 'Heading 300'], ['hdg:200', 'Heading 200'], ['hdg:90', 'Heading 090'], ['mode:vor', 'Intercept 270']],
    x: 'HSI: compass card + course arrow + deviation bar + TO/FROM + heading bug (+ DME, glideslope). No reverse sensing when the selected course is set. On many HSIs a VOR dot is 5° (two dots full scale = 10°).',
    q: { q: 'Which instrument cannot show reverse sensing when the course is set correctly?', a: ['HSI', 'CDI', 'ADF with a fixed card', 'RMI'], c: 0, why: 'The HSI course arrow turns with the heading, so the bar is always on the side where the course lies. The RMI and ADF have no deviation needle at all.' } },
  { t: 'DME slant range', s: 'The DME measures through the air',
    set: { at: [90, 6], hdg: 270, ft: 36000, mode: 'hdg', inst: ['hsi'], slant: true, rays: false, view: 'side', rate: 3 },
    labels: ['Slant range', 'Ground distance', 'Height'],
    b: `<p>The <b>DME</b> times pulses from the aircraft to the ground station and back. It measures the straight line through the air: the <b>slant range</b>.</p>
<ul><li>Purple: <b>slant range</b> <span data-v="slant"></span>. Green: <b>ground distance</b> <span data-v="ground"></span>. Orange: <b>height</b> <span data-v="hnm"></span> (6,076 ft = 1 NM).</li><li>Directly over the station at FL360 the DME still reads about <b>6 NM</b>.</li><li>Far away the difference is small. Rule of thumb: negligible when you are more than 1 NM away for each 1,000 ft of height.</li></ul>`,
    acts: [['again', 'Start again'], ['ft:36000', 'FL360'], ['ft:10000', '10,000 ft'], ['place:90,40,270', '40 NM out']],
    x: 'DME reads slant range. Ground distance = √(slant² − height²), height in NM = ft ÷ 6,076. Overhead the DME shows the height (FL360 ≈ 5.9 NM). Error is small when the distance in NM is above the height in thousands of feet.',
    q: { q: 'At FL300 directly above a DME station, the DME reads about …', a: ['5 NM', '0 NM', '3 NM', '30 NM'], c: 0, why: '30,000 ft ÷ 6,076 ft/NM ≈ 4.9 NM.' } },
  { t: 'DME speed and the DME arc', s: 'Needle on the wingtip',
    set: { at: [180, 15], hdg: 90, ft: 6000, mode: 'arc', arcR: 15, inst: ['rmi', 'hsi'], rays: true, slant: false, view: 'top', rate: 10 },
    labels: ['ALP VOR/DME'],
    b: `<p>Many approaches use a <b>DME arc</b>: a circle at a fixed distance from the station.</p>
<ul><li>On the arc the VOR needle of the RMI stays near the <b>wingtip</b> (90° from the nose). The pilot makes small turns to keep it there and the DME at 15.0.</li><li>The DME also shows a <b>ground speed</b>, from the rate of change of distance: <b><span data-v="dmegs"></span></b> now, against <span data-v="gs"></span> real ground speed.</li><li>It is right only when flying straight to or from the station. On the arc it is near zero.</li></ul>`,
    acts: [['mode:arc', 'Fly the arc'], ['mode:hdg', 'Straight on'], ['place:180,15,0', 'Fly to the VOR'], ['wind:270,30', 'Wind 30 kt'], ['wind:0,0', 'No wind']],
    x: 'DME ground speed and time to station are correct only on a track directly to or from the station, and well away from it. On a DME arc the relative bearing of the station is about 090 or 270.',
    q: { q: 'Flying a DME arc clockwise round a VOR, where does the RMI VOR needle point?', a: ['About 90° right of the nose', 'About 90° left of the nose', 'On the nose', 'Behind the aircraft'], c: 0, why: 'Clockwise round the station, the station is on your right: the needle sits near the right wingtip.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'funknavigation', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
function lesAfter() {
  $$('#lessons [data-v]').forEach(e => {
    const k = e.dataset.v, d = NAV.dme, a = S.ac;
    e.textContent = k === 'rad' ? r3(NAV.radial) : k === 'qdm' ? r3(NAV.qdm) : k === 'obs' ? r3(S.obs) : k === 'rb' ? r3(NAV.rb) : k === 'hdg' ? r3(a.hdg) : k === 'qdmN' ? r3(NAV.qdmN) : k === 'qdrN' ? r3(NAV.qdmN + 180)
      : k === 'slant' ? nmS(d.slant) : k === 'ground' ? nmS(d.ground) : k === 'hnm' ? nmS(d.h) : k === 'dmegs' ? Math.round(Math.max(0, Math.abs(NAV.dmeGs))) + ' kt' : k === 'gs' ? Math.round(a.gs) + ' kt' : '';
  });
}
// Einstellung einer Lektion
function setupLesson(k) {
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  quizOff();
  Object.assign(S, { tf: false, cone: false, slant: false, night: false, rays: true, rose: true, ws: 0, wd: 0, rate: 8, play: true });
  for (const n of ['obs', 'ia', 'tf', 'cone', 'slant', 'night', 'rays', 'rose', 'ws', 'wd', 'rate', 'tas']) if (s[n] !== undefined) S[n] = s[n];
  if (s.inst) S.inst = s.inst.slice();
  S.ac.ft = s.ft || 6000;
  placeAc(s.at, s.hdg);
  S.hdg = s.hdgSel !== undefined ? s.hdgSel : s.hdg;
  setMode(s.mode || 'hdg', s.arcR);
  if (s.play === false) S.play = false;
  applyTheme(); go(s.view || 'over'); syncUi();
}
function placeAc(at, hdg) {
  const p = Array.isArray(at) ? placeAt(at[0], at[1]) : at || { x: 20, z: -10 };
  Object.assign(S.ac, { x: p.x, z: p.z, hdg: hdg === undefined ? S.ac.hdg : hdg, bank: 0 });
  NAV.dme = null; NAV.dmeGs = S.tas; navUpdate(0); trailClear();
}
// Knöpfe: «view:…», «obs:n», «hdg:n», «mode:…», «ia:n», «inst:a,b», «place:rad,nm,hdg», «ft:n», «wind:dir,kt», «night|tf|cone|slant:0|1», «tab:…»
function act(c) {
  if (c === 'again') { if (LES && LES.current >= 0) setupLesson(LES.current); return; }
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 'obs') { S.obs = n; }
  else if (k === 'hdg') { S.hdg = n; setMode('hdg'); }
  else if (k === 'mode') setMode(v);
  else if (k === 'ia') { S.ia = n; if (S.mode === 'hdg') S.hdg = interceptHdg(); }
  else if (k === 'inst') S.inst = v.split(',');
  else if (k === 'place') { const [r, d, h] = v.split(',').map(Number); placeAc([r, d], h); S.hdg = h; setMode('hdg'); S.play = true; }
  else if (k === 'ft') { S.ac.ft = n; }
  else if (k === 'wind') { const [d, w] = v.split(',').map(Number); S.wd = d; S.ws = w; }
  else if (['night', 'tf', 'cone', 'slant', 'rays', 'rose', 'trail'].includes(k)) { S[k] = v === '1'; if (k === 'night') applyTheme(); }
  changed(); syncUi();
}
// Steuerkurs zum Abfangen des gewählten Kurses mit dem gewählten Winkel (zur Seite, auf der der Kurs liegt)
function interceptHdg() { const e = xtk(S.ac, S.obs); return w360(S.obs + (e > 0 ? -S.ia : S.ia)); }
function lesActive(c) {
  if (c === 'again') return false;
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'view') return S.view === v;
  if (k === 'obs') return S.obs === n;
  if (k === 'hdg') return S.mode === 'hdg' && S.hdg === n;
  if (k === 'mode') return S.mode === v;
  if (k === 'ia') return S.ia === n;
  if (k === 'ft') return Math.abs(S.ac.ft - n) < 1;
  if (k === 'wind') { const [d, w] = v.split(',').map(Number); return S.ws === w && (w === 0 || S.wd === d); }
  if (['night', 'tf', 'cone', 'slant'].includes(k)) return S[k] === (v === '1');
  return false;
}
