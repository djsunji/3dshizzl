// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Lage, Zeit, Ansicht und Anzeigen ein.
const LESSONS = [
  { g: 'TCAS: collision avoidance' },
  { t: 'What TCAS does', s: 'A safety net of its own against mid-air collisions',
    set: { sc: 'tcas', intr: 'a320', resp: 'follow', t: 0, view: 'all' },
    b: `<p>TCAS (ACAS II) works like a small secondary radar on board. It asks the transponders of the aircraft around on <b>1030 MHz</b> and listens to their answers on <b>1090 MHz</b>. From the answers it works out the range, how fast it closes, the altitude difference and the vertical speed of the other aircraft.</p>
<ul><li>It works without ATC and without a ground radar.</li><li>A <b>traffic advisory (TA)</b> warns: look out. A <b>resolution advisory (RA)</b> tells the crew to climb, descend or limit the vertical speed.</li><li>TCAS II gives RAs in the <b>vertical</b> only, never a turn. TCAS I gives TAs only.</li><li>ACAS II (TCAS II version 7.1) is required for turbine aeroplanes over 5700 kg or with more than 19 passenger seats.</li></ul>
<p>Here our E195-E2 flies east at 7,000 ft. An A320 comes the other way at the same altitude.</p>`,
    acts: [['t:0', 'Start the encounter'], ['view:above', 'View from above'], ['tab:tcas', 'Open the TCAS display']],
    x: 'TCAS II resolution advisories are vertical only. TCAS I gives traffic advisories only. TCAS interrogates on 1030 MHz, the transponders reply on 1090 MHz.',
    q: { q: 'Which statement about TCAS II is correct?', a: ['It gives resolution advisories in the vertical plane only', 'It gives turn and climb advisories', 'It needs the ground radar to work', 'It only sees aircraft that have TCAS'], c: 0, why: 'TCAS II resolution advisories are vertical only: climb, descend, level off or limits on the vertical speed. It sees any aircraft with a working transponder and does not need a ground radar.' } },
  { t: 'Seconds, not miles', s: 'The protected area grows with the closing speed',
    set: { sc: 'tcas', intr: 'a320', resp: 'follow', t: 4, play: 0, view: 'above' },
    b: `<p>TCAS warns by <b>time</b>, not by distance: tau = range ÷ closing speed, the seconds until the closest point of approach.</p>
<ul><li>At 7,000 ft the TA comes about <b>40 s</b> and the RA about <b>25 s</b> before the closest point.</li><li>The A320 closes at 560 kt: the yellow TA area reaches about 6 NM ahead. The Cessna closes at only 390 kt: the same 40 s are only about 4 NM.</li><li>Behind us the closing speed is small. There a minimum distance (DMOD) protects us from slow aircraft.</li><li>In height the areas reach 850 ft (TA) and 600 ft (RA) above and below us, or the same number of seconds if the other aircraft climbs or descends towards us.</li><li>Higher up the times are longer (sensitivity level, table in Info).</li></ul>`,
    acts: [['intr:a320', 'A320: closing at 560 kt'], ['intr:c172c', 'Cessna: closing at 390 kt'], ['view:above', 'View from above'], ['view:side', 'View from the side']],
    x: 'TCAS uses tau, the time to the closest point of approach. Depending on the altitude tau is 20 to 48 s for a TA and 15 to 35 s for an RA.',
    q: { q: 'Two aircraft approach each other head-on. Both fly faster than before. What happens to the distance at which TCAS gives the TA?', a: ['It gets larger', 'It stays the same', 'It gets smaller', 'It depends only on the altitude difference'], c: 0, why: 'The TA comes a fixed number of seconds (tau) before the closest point. With a higher closing speed the same seconds cover a larger distance.' } },
  { t: 'Reading the traffic display', s: 'Diamonds, circles and squares',
    set: { sc: 'tcas', intr: 'a320', resp: 'follow', t: 7, view: 'own', tab: 'tcas' },
    b: `<p>Our aircraft is in the middle, the ring of dots is at 2 NM. Each symbol shows another aircraft:</p>
<ul><li><b>Hollow diamond</b>: other traffic.</li><li><b>Filled diamond</b>: proximate traffic, within 6 NM and 1,200 ft.</li><li><b>Amber circle</b>: traffic advisory (TA).</li><li><b>Red square</b>: resolution advisory (RA).</li><li>The number is the altitude difference in hundreds of feet: <b>+05</b> is 500 ft above us (written above the symbol), <b>−02</b> is 200 ft below (written below). An arrow means it climbs or descends at 500 ft/min or more.</li><li>Without altitude (Mode A only) there is no number.</li></ul>
<p>This classic display shows TCAS inside the vertical speed indicator. Modern cockpits show the same symbols on the navigation display.</p>`,
    acts: [['t:7', 'Watch from the start'], ['t:9', 'Jump to the TA'], ['t:24', 'Jump to the RA'], ['tab:tcas', 'Open the TCAS display']],
    x: 'Red square = RA, amber circle = TA, filled diamond = proximate traffic (within 6 NM and 1,200 ft), hollow diamond = other traffic. "+05" with an up arrow: 500 ft above us and climbing.',
    q: { q: 'The display shows an amber circle with "−03" and a down arrow. What does it mean?', a: ['A TA: the traffic is 300 ft below us and descending', 'An RA: descend 300 ft', 'Proximate traffic 300 ft above us, climbing', 'A TA: the traffic is 3 NM away'], c: 0, why: 'The amber circle is a TA. The number is the altitude difference in hundreds of feet (minus = below us); the arrow shows at least 500 ft/min up or down.' } },
  { t: 'Traffic advisory: look out', s: '"TRAFFIC, TRAFFIC" about 40 s before',
    set: { sc: 'tcas', intr: 'a320', resp: 'follow', t: 5, view: 'own' },
    b: `<p>With a TA, TCAS says <b>"TRAFFIC, TRAFFIC"</b>: this aircraft could become a threat.</p>
<ul><li>Look out and try to see the traffic.</li><li>Get ready for an RA: hands on the controls, know what to do.</li><li><b>Do not manoeuvre</b> on a TA alone: no climb, no descent, no turn.</li><li>Never turn because of the traffic display: the direction it shows is not accurate enough for that.</li></ul>`,
    acts: [['t:5', 'Watch the TA again'], ['view:own', 'Behind the E195']],
    x: 'Do not manoeuvre on a TA alone. A TA is for looking out and getting ready for an RA. Never turn based on the traffic display.',
    q: { q: 'TCAS says "TRAFFIC, TRAFFIC". What should the crew do?', a: ['Look out for the traffic and get ready for an RA', 'Climb 500 ft at once', 'Turn away from the traffic shown on the display', 'Ask ATC for a new level and wait'], c: 0, why: 'A TA asks for a visual search and preparation for a possible RA. Manoeuvres based on a TA alone are not allowed.' } },
  { t: 'Resolution advisory: climb or descend', s: 'Both TCAS agree who goes which way',
    set: { sc: 'tcas', intr: 'a320', resp: 'follow', t: 21, view: 'side' },
    b: `<p>About 25 s before the closest point our TCAS says <b>"CLIMB, CLIMB"</b>, the A320's TCAS <b>"DESCEND, DESCEND"</b>. Two TCAS talk to each other over Mode S and always choose opposite directions.</p>
<ul><li>Fly the vertical speed into the <b>green arc</b>, keep it out of the red.</li><li>First RA: react within <b>5 s</b>, smoothly with about <b>0.25 g</b>, to <b>1,500 ft/min</b>.</li><li>Stronger RA ("INCREASE CLIMB", 2,500 ft/min) or a reversal ("CLIMB, CLIMB NOW"): within <b>2.5 s</b> with about <b>0.35 g</b>.</li><li>Do just enough: more than asked can cause a new conflict.</li></ul>`,
    acts: [['t:21', 'Watch the RA'], ['resp:follow', 'Our crew follows the RA'], ['resp:ignore', 'Our crew ignores the RA'], ['tab:tcas', 'Show the climb on the instrument']],
    x: 'Respond to the first RA within 5 s with about 0.25 g, to a stronger or reversed RA within 2.5 s with about 0.35 g. A climb or descend RA asks for 1,500 ft/min.',
    q: { q: 'How should the pilot react to a first RA "CLIMB, CLIMB"?', a: ['Within 5 s, with about 0.25 g, to 1,500 ft/min', 'Within 2.5 s, with about 0.35 g, to 2,500 ft/min', 'At once, with full power and the best climb', 'After confirming it with ATC'], c: 0, why: 'For the first RA TCAS expects a reaction within 5 s with 0.25 g to the required rate (1,500 ft/min). The stronger values are for increased or reversed RAs.' } },
  { t: 'Follow the RA, not ATC', s: 'The lesson of Überlingen',
    set: { sc: 'tcas', intr: 'a320', resp: 'atc', t: 21, view: 'side' },
    b: `<p>An RA comes first, even against an instruction from ATC. Follow it at once and never fly the opposite way. Tell ATC "TCAS RA" as soon as you can. The controller then does not change your flight path and is not responsible for the separation until you report "clear of conflict".</p>
<ul><li>Überlingen 2002: one crew followed the controller's instruction to descend instead of its RA to climb. The other crew followed its RA to descend. Both descended, and the aircraft collided.</li><li>Here ATC tells us to descend just after our RA said climb, and our crew follows ATC. The A320 follows its RA and descends too.</li><li>TCAS version 7.1 notices this and <b>reverses</b>: the A320 gets "CLIMB, CLIMB NOW", we get "DESCEND, DESCEND NOW". Version 7.1 is required in Europe since 1 December 2015.</li></ul>`,
    acts: [['resp:atc', 'Our crew follows ATC'], ['resp:follow', 'Our crew follows the RA'], ['resp:ignore', 'Our crew ignores the RA'], ['tab:tcas', 'Compare on the time chart']],
    x: 'If an RA and an ATC instruction disagree, follow the RA and report "TCAS RA" to ATC. TCAS II 7.1 can reverse an RA when the other aircraft goes the wrong way.',
    q: { q: 'ATC tells you to descend. At the same moment TCAS says "CLIMB, CLIMB". What do you do?', a: ['Climb as the RA says and report "TCAS RA" to ATC', 'Descend: ATC has the full picture', 'Stay level until it is clear', 'Ask ATC to confirm the descent first'], c: 0, why: 'The RA has priority over ATC instructions. The other TCAS has already chosen the opposite direction: following ATC can lead both aircraft the same way, as at Überlingen.' } },
  { t: 'What TCAS cannot see', s: 'Mode A, no transponder, close to the ground',
    set: { sc: 'tcas', intr: 'c172a', resp: 'follow', t: 5, view: 'own' },
    b: `<p>TCAS only sees aircraft with a working transponder.</p>
<ul><li><b>Mode A only</b> (no altitude): a TA, but <b>no RA</b> and no altitude on the display. Look out and ask ATC.</li><li><b>Mode C or S</b>: TA and RA. A Cessna has no TCAS, so only we manoeuvre.</li><li><b>No transponder</b>: TCAS sees nothing at all. Many gliders fly without one; FLARM is a different system that TCAS does not read.</li><li>Close to the ground: below about 1,000 ft above the ground there are TAs only; "DESCEND" RAs stop below about 1,100 ft, "INCREASE DESCENT" below about 1,450 ft; below about 500 ft TCAS stays silent.</li></ul>`,
    acts: [['intr:c172a', 'Cessna, Mode A only'], ['intr:c172c', 'Cessna, Mode C'], ['intr:glider', 'Glider, no transponder'], ['intr:a320', 'A320 with TCAS']],
    x: 'Against Mode A only TCAS gives a TA but never an RA. Without a transponder TCAS sees nothing. Below about 1,000 ft above the ground TCAS gives TAs only.',
    q: { q: 'Another aircraft has a transponder in Mode A only. What can TCAS II give?', a: ['A TA, but no RA', 'A TA and an RA', 'Only an RA', 'Nothing at all'], c: 0, why: 'Without altitude information TCAS cannot work out a vertical solution, so it only gives a TA. With Mode C or S it can give an RA.' } },
  { t: 'Clear of conflict, back to the clearance', s: 'Tell ATC, then return',
    set: { sc: 'tcas', intr: 'a320', resp: 'follow', t: 47, view: 'side' },
    b: `<p>After the closest point the range grows again: <b>"CLEAR OF CONFLICT"</b>.</p>
<ul><li>Return promptly to the last ATC clearance, here 7,000 ft.</li><li>Tell ATC, for example "RDY195, clear of conflict, returning to 7,000 ft".</li><li>From then on the controller is responsible for the separation again.</li><li>After the flight the crew reports the RA in a safety report.</li></ul>`,
    acts: [['t:47', 'Watch "clear of conflict"'], ['tab:tcas', 'Show the event list']],
    x: 'After "CLEAR OF CONFLICT" return promptly to the ATC clearance and inform ATC. During the RA the controller is not responsible for the separation of the aircraft involved.',
    q: { q: 'When is the controller responsible for the separation again after an RA?', a: ['When the crew reports clear of conflict, returning to or back at the clearance', 'As soon as the RA starts', 'Only after landing', 'When TCAS shows the TA symbol again'], c: 0, why: 'From the "TCAS RA" report until the crew reports clear of conflict, the controller does not try to change the flight path and is not responsible for the separation from the conflicting aircraft.' } },
  { g: 'Terrain warning: GPWS and EGPWS' },
  { t: 'From GPWS to EGPWS', s: 'Looking down or looking ahead',
    set: { sc: 'mtn', mtn: 'none', t: 58, view: 'side', notes: { m2: 1 } },
    b: `<p>Controlled flight into terrain (<b>CFIT</b>): an aircraft that works perfectly is flown into the ground, mostly in cloud or at night. Here the crew believes the Säntis is already behind them and descends to 6,000 ft.</p>
<ul><li>The first <b>GPWS</b> only used the radio altimeter. It looks straight down and warns when the ground comes up fast (Modes 1 to 5).</li><li>In steep mountains that is too late: here basic GPWS would warn only seconds before the impact (grey mark).</li><li><b>EGPWS</b>, a TAWS, compares the GPS position and the flight path with a terrain database and looks <b>ahead</b>.</li><li>TAWS Class A is required for turbine aeroplanes over 5700 kg or with more than 9 passenger seats.</li></ul>`,
    acts: [['t:58', 'Watch the end'], ['t:26', 'Watch from the start'], ['tab:terrain', 'Open the side view']],
    x: 'Basic GPWS uses the radio altimeter and looks only down. EGPWS (TAWS) adds a forward-looking terrain alert from a terrain database and the aircraft position.',
    q: { q: 'What does EGPWS add to the basic GPWS modes?', a: ['A look-ahead terrain alert from a terrain database and the aircraft position', 'A second radio altimeter', 'Ground mapping with the weather radar', 'An automatic pull-up by the autopilot'], c: 0, why: 'EGPWS compares the predicted flight path with a terrain database (position from GPS or the FMS) and warns of terrain ahead, not only below.' } },
  { t: 'Look ahead: caution and warning', s: 'About 60 s and 30 s before the terrain',
    set: { sc: 'mtn', mtn: 'none', t: 26, view: 'own' },
    b: `<p>EGPWS projects the flight path ahead, with the present descent, and looks for terrain in an area below and around it.</p>
<ul><li>About <b>60 s</b> ahead: <b>"CAUTION TERRAIN"</b> (amber), repeated every 7 s.</li><li>About <b>30 s</b> ahead: <b>"TERRAIN, TERRAIN, PULL UP"</b> (red).</li><li>The yellow and red carpets in front of the aircraft are these areas. As soon as the ridge of the Säntis reaches into them, the alert starts.</li><li>On a caution: correct the flight path at once (stop the descent, climb). On a warning: fly the escape manoeuvre.</li></ul>`,
    acts: [['t:26', 'Watch the caution'], ['t:56', 'Watch the warning'], ['view:side', 'View from the side']],
    x: 'EGPWS look-ahead: CAUTION TERRAIN typically 60 s, TERRAIN TERRAIN PULL UP typically 30 s before the terrain. The caution is repeated every 7 s.',
    q: { q: 'About how long before the terrain does the EGPWS warning "TERRAIN, TERRAIN, PULL UP" typically come?', a: ['About 30 s', 'About 60 s', 'About 10 s', 'About 2 minutes'], c: 0, why: 'Typically the caution comes about 60 s and the warning about 30 s before the terrain conflict.' } },
  { t: 'The terrain display', s: 'Colours relative to our altitude',
    set: { sc: 'mtn', mtn: 'none', t: 22, play: 0, view: 'own', taws: 1, env: 0 },
    b: `<p>The terrain display shows the ground <b>compared with our altitude</b>. The model paints the same colours onto the ground.</p>
<ul><li><b>Red</b> dots: more than 2,000 ft above us.</li><li><b>Yellow</b>, dense: 1,000 to 2,000 ft above. Yellow, sparse: from 500 ft below (250 ft with the gear down) to 1,000 ft above.</li><li><b>Green</b>, dense: 500 to 1,000 ft below. Green, sparse: 1,000 to 2,000 ft below.</li><li><b>Black</b>: more than 2,000 ft below, and near the runway terrain within 400 ft of its elevation.</li><li><b>Solid</b> yellow is the caution area, <b>solid</b> red the warning area.</li></ul>`,
    acts: [['taws', 'Colours on the ground on or off'], ['t:22', 'Before the caution'], ['t:62', 'At the warning'], ['tab:terrain', 'Open the terrain display']],
    x: 'Red: terrain more than 2,000 ft above the aircraft. Solid yellow and solid red are the caution and warning areas. Terrain more than 2,000 ft below is black.',
    q: { q: 'On the EGPWS terrain display an area shows dense red dots. What does it mean?', a: ['Terrain more than 2,000 ft above the aircraft', 'A terrain warning area', 'Terrain 1,000 to 2,000 ft below the aircraft', 'Heavy rain ahead'], c: 0, why: 'Dense red dots mark terrain more than 2,000 ft above the aircraft. A warning area is shown in solid red.' } },
  { t: 'Pull up!', s: 'The escape manoeuvre',
    set: { sc: 'mtn', mtn: 'now', t: 56, view: 'side' },
    b: `<p>On <b>"TERRAIN, TERRAIN, PULL UP"</b> or "PULL UP", act at once, without checking first:</p>
<ul><li>Autopilot off, <b>maximum thrust</b>.</li><li>Wings level, pitch up smoothly and firmly towards the stick shaker or the pitch limit.</li><li>Speed brakes in, do not change gear or flaps.</li><li>Climb until the warning stops and the terrain is clearly below, then tell ATC.</li></ul>
<p>Here the crew pulls up 1.5 s after the warning and clears the ridge by about 700 ft. Twelve seconds later the same manoeuvre ends in the ridge. Only in daylight with the terrain clearly in sight may a warning be treated as a caution.</p>`,
    acts: [['mtn:now', 'Pull up at once'], ['mtn:late', 'Pull up 12 s late'], ['mtn:none', 'No reaction']],
    x: 'Escape manoeuvre: autopilot off, maximum thrust, wings level, pitch up to the stick shaker or pitch limit, speed brakes in, climb until the warning stops; then inform ATC.',
    q: { q: '"TERRAIN, TERRAIN, PULL UP" at night in cloud. What is the right first action?', a: ['At once: autopilot off, maximum thrust, pitch up towards the stick shaker or pitch limit', 'First check the position on the map', 'Turn away from the highest terrain on the display', 'Ask ATC for the minimum safe altitude'], c: 0, why: 'A terrain warning at night or in cloud is answered at once with the escape manoeuvre. Every second spent checking costs height you may not have.' } },
  { t: 'Basic GPWS: going down too fast', s: 'Mode 1 SINK RATE, Mode 3 DON\'T SINK',
    set: { sc: 'gpws', gv: 'sink', t: 12, view: 'side' },
    b: `<p>The basic modes use the radio altimeter. They work near the ground, mainly on approach and after take-off.</p>
<ul><li><b>Mode 1</b>, excessive descent rate: the aircraft descends too fast for its height above the ground. First <b>"SINK RATE, SINK RATE"</b>, then <b>"PULL UP"</b>.</li><li><b>Mode 3</b>, altitude loss after take-off or a go-around: <b>"DON'T SINK, DON'T SINK"</b>.</li></ul>
<p>First a steep, unstable approach to runway 14: the crew corrects only after "PULL UP". Then a take-off from runway 28 with the thrust reduced too early.</p>`,
    acts: [['gv:sink', 'Mode 1: too steep'], ['gv:dontsink', 'Mode 3: sinking after take-off'], ['view:own', 'Behind the E195']],
    x: 'Mode 1 SINK RATE and PULL UP: descent rate too high for the radio height. Mode 3 DON\'T SINK: altitude loss after take-off or a go-around.',
    q: { q: 'Shortly after take-off the aircraft starts to lose height. Which GPWS alert sounds?', a: ['"DON\'T SINK, DON\'T SINK"', '"SINK RATE, SINK RATE"', '"TOO LOW, TERRAIN"', '"GLIDESLOPE"'], c: 0, why: 'Mode 3 warns of altitude loss after take-off or a go-around: DON\'T SINK. SINK RATE belongs to Mode 1, a high descent rate.' } },
  { t: 'Basic GPWS: approach checks', s: 'Mode 2, 4 and 5: terrain, gear, flaps, glideslope',
    set: { sc: 'gpws', gv: 'gear', t: 12, view: 'side' },
    b: `<ul><li><b>Mode 2</b>, excessive terrain closure rate: the ground rises fast under the aircraft: <b>"TERRAIN, TERRAIN"</b>, then "PULL UP".</li><li><b>Mode 4</b>, too low and not ready to land: below 500 ft with the gear up and slower than 190 kt <b>"TOO LOW, GEAR"</b>; below 245 ft without landing flaps and slower than 159 kt <b>"TOO LOW, FLAPS"</b>; when faster <b>"TOO LOW, TERRAIN"</b>.</li><li><b>Mode 5</b>, below the glideslope: below 1,000 ft and 1.3 dots or more low <b>"GLIDESLOPE"</b> at half volume; below 300 ft and 2 dots or more it gets louder.</li><li><b>Mode 6</b> calls out heights and "BANK ANGLE", <b>Mode 7</b> warns of "WINDSHEAR".</li></ul>`,
    acts: [['gv:gear', 'Mode 4: gear up'], ['gv:gs', 'Mode 5: below the glide path'], ['tab:terrain', 'Open the side view']],
    x: 'Mode 4: TOO LOW, GEAR below 500 ft and under 190 kt with the gear up. Mode 5: GLIDESLOPE below 1,000 ft at 1.3 dots or more below the glideslope.',
    q: { q: 'On an ILS approach the aircraft is 1.5 dots below the glideslope at 700 ft above the ground. What happens?', a: ['GPWS Mode 5 says "GLIDESLOPE"', 'GPWS Mode 1 says "SINK RATE"', 'TCAS says "DESCEND"', 'Nothing until 300 ft'], c: 0, why: 'The soft Mode 5 alert starts below 1,000 ft at 1.3 dots or more below the glideslope. The louder alert follows below 300 ft at 2 dots.' } },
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
const DEF = { sc: 'tcas', intr: 'a320', resp: 'follow', mtn: 'now', gv: 'gs', vol: true, taws: false, env: true };
function openLesson(k) {
  curLes = k;
  $$('.lc').forEach(c => { const on = +c.dataset.l === k; c.classList.toggle('on', on); c.querySelector('button').setAttribute('aria-expanded', on); });
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  for (const n of Object.keys(DEF)) S[n] = s[n] !== undefined ? (typeof DEF[n] === 'boolean' ? !!s[n] : s[n]) : DEF[n];
  S.notes = Object.assign({}, s.notes || {});
  recompute(); setTime(s.t || 0); S.play = s.play !== 0; syncUi(); go(s.view || 'all');
  if (s.tab) Rahmen.show(s.tab, false);
  const card = document.querySelector(`.lc[data-l="${k}"]`);
  // am Handy den Kopf der Karte direkt unter das 3D-Bild holen
  if (card && !s.tab) requestAnimationFrame(() => card.scrollIntoView({ block: matchMedia('(max-width:820px)').matches ? 'start' : 'nearest', behavior: 'smooth' }));
}
// Knöpfe in den Lektionen
function act(g) {
  const [k, v] = g.split(':');
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 't') { setTime(+v); S.play = true; syncUi(); return; }
  if (k === 'taws') { S.taws = !S.taws; changed(); syncUi(); return; }
  if (k === 'intr' || k === 'resp') { S[k] = v; if (S.sc !== 'tcas') S.sc = 'tcas'; }
  else if (k === 'mtn') { S.mtn = v; S.sc = 'mtn'; }
  else if (k === 'gv') { S.gv = v; S.sc = 'gpws'; }
  const t = S.t; recompute(); setTime(k === 'gv' ? 8 : k === 'mtn' ? Math.min(t, 56) : Math.min(t, 21)); S.play = true; syncUi(); go(S.view);
}
