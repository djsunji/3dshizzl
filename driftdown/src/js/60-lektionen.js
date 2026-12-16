// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Tag, Ausfall, Weg und Ansicht ein.
// Inhalt nach EASA-Lernzielen 032 (Performance Class A: en-route, one engine inoperative, net flight path, drift-down,
// obstacle clearance) und 032/081 (Widerstand, Leistung, Vx, Vy, Reichweite und Flugdauer, Einfluss von Wind, Masse und Höhe).
// Zahlen, die von den Reglern abhängen, stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'Engine failure en route' },
  { t: 'Reading the model', s: 'An A321neo over the Alps',
    set: { mode: 'dd', sit: 'normal', sF: 60, route: 'cont', view: 'all', t: 0 },
    labels: ['Zürich', 'Turin', 'Engine failure'],
    b: `<p>Our A321neo flies at FL350 from <b>Zürich</b> over the Alps towards <b>Turin</b>. After 32 NM <b>engine 1 fails</b>.</p>
<ul><li>White line: the cruise with both engines. Coloured line: the <b>gross flight path</b> after the failure, the path the aircraft really flies.</li><li>Dashed magenta: the <b>net flight path</b>, a deliberately worse path used for planning.</li><li>Yellow band: <b>2,000 ft above the highest terrain within 5 NM</b> of the track. The net path must stay above it.</li></ul>
<p>Heights are drawn three times as high, so slopes look steeper than they are.</p>`,
    acts: [['at:fail', 'Engine failure'], ['at:end', 'Arrival'], ['view:side', 'From the side'], ['view:follow', 'Follow the A321']],
    x: 'Gross = what the aircraft actually achieves (average aircraft, average pilot). Net = gross reduced by a fixed margin; obstacle clearance is always shown with the net flight path.',
    q: { q: 'Which flight path is used to show terrain clearance after an engine failure en route?', a: ['The net flight path', 'The gross flight path', 'The flight path at the best rate of climb', 'The planned cruise level'], c: 0, why: 'The rules require the net flight path (gross path minus a safety margin) to clear the terrain; the aircraft itself flies the gross path, which is higher.' } },
  { t: 'Driftdown: what the crew does', s: 'MCT, green dot, slowly down',
    set: { mode: 'dd', sit: 'normal', sF: 60, route: 'cont', view: 'follow', t: 'fail', play: true },
    labels: ['Engine failure', 'Gross flight path'],
    b: `<p>With one engine the thrust is far below the drag at FL350. The aircraft cannot hold its level and must come down. The crew keeps the descent as flat as possible:</p>
<ul><li>Maximum continuous thrust (<b>MCT</b>) on the live engine.</li><li>Speed <b>green dot</b>, here <b><span data-v="gd"></span></b>: the speed of minimum drag (VMD), so the difference between thrust and drag is smallest.</li><li>The aircraft <b>drifts down</b>. As the air gets denser, the engine gives more thrust, the descent gets flatter, and at the <b>one-engine ceiling</b> it levels off: <b><span data-v="ceilG"></span></b> today.</li></ul>`,
    acts: [['at:fail', 'At the failure'], ['view:follow', 'Follow'], ['view:side', 'From the side']],
    x: 'Driftdown: MCT on the remaining engine(s), speed for minimum drag (green dot), descend to the one-engine-inoperative ceiling. The flattest gradient comes from the largest excess thrust, i.e. the smallest drag: VMD.',
    q: { q: 'Why does the crew fly green dot during a driftdown?', a: ['At minimum drag the descent gradient is smallest, so the aircraft loses the least height per distance', 'Green dot gives the highest true airspeed', 'At green dot the fuel flow is maximum', 'Green dot is the speed for best rate of descent'], c: 0, why: 'Gradient = (thrust − drag) ÷ weight. Thrust is fixed at MCT, so the gradient is least negative where drag is least: VMD, shown as green dot on Airbus.' } },
  { t: 'Green dot or faster?', s: 'Obstacle strategy and standard strategy',
    set: { mode: 'dd', sit: 'heavy', sF: 50, route: 'cont', strat: 'gd', view: 'side', t: 'end', play: false },
    labels: ['Lowest clearance', 'Net flight path'],
    b: `<p>Airlines use two ways down. Where terrain is far below, the <b>standard strategy</b> descends faster (here 300 kt), reaches the ceiling sooner and saves time. Over high ground the <b>obstacle strategy</b> with green dot keeps the aircraft as high as possible for as long as possible.</p>
<p>This is a heavy, hot day with icing. Switch between the two speeds and watch the lowest clearance: <b><span data-v="clr"></span></b>.</p>`,
    acts: [['strat:gd', 'Green dot'], ['strat:std', '300 kt'], ['tab:drift', 'Open Driftdown']],
    x: 'Obstacle strategy (green dot): flattest gradient, highest net path over terrain. Standard strategy: faster descent to the long-range speed, used when terrain is no problem.',
    q: { q: 'Over high terrain after an engine failure, which speed gives the most terrain clearance?', a: ['The speed for minimum drag (green dot)', 'VMO/MMO', 'The long-range cruise speed', 'The speed for minimum power'], c: 0, why: 'Minimum drag means the largest thrust surplus for the jet, so the flattest descent and the highest flight path over the ground.' } },
  { t: 'Gross and net flight path', s: 'Minus 1.1 % for a twin',
    set: { mode: 'dd', sit: 'normal', sF: 60, route: 'cont', view: 'side', t: 'end', play: false },
    labels: ['Gross flight path', 'Net flight path'],
    b: `<p>The <b>net flight path</b> is the gross path with its gradient reduced by a fixed amount:</p>
<ul><li><b>1.1 %</b> for two-engine aeroplanes, <b>1.4 %</b> for three, <b>1.6 %</b> for four engines (en route, one engine inoperative).</li><li>Descending, the net path is steeper than the gross path; level at the ceiling, the net path is still descending.</li><li>So the <b>net ceiling</b> (<span data-v="ceilN"></span>) is lower than the gross ceiling (<span data-v="ceilG"></span>).</li></ul>
<p>The margin covers a worse-than-average aircraft and pilot, and turbulence.</p>`,
    acts: [['view:side', 'From the side'], ['tab:drift', 'Profile in the menu']],
    x: 'En route OEI: net = gross − 1.1 % (2 engines), − 1.4 % (3), − 1.6 % (4). With two engines inoperative (3 and 4 engines): − 0.3 % (3) and − 0.5 % (4).',
    q: { q: 'A twin-jet has a gross gradient of −1.5 % in the driftdown. What is the net gradient?', a: ['−2.6 %', '−0.4 %', '−1.5 %', '−3.0 %'], c: 0, why: 'Net = gross − 1.1 %: −1.5 − 1.1 = −2.6 %.' } },
  { t: '2,000 ft within 5 NM', s: 'The rule for the net flight path',
    set: { mode: 'dd', sit: 'normal', sF: 60, route: 'cont', view: 'all', t: 'end', play: false },
    labels: ['Lowest clearance', 'Net flight path'],
    b: `<p>EASA CAT.POL.A.215 sets the terrain clearance after an engine failure en route:</p>
<ul><li>While descending, the net flight path must clear all terrain and obstacles within <b>5 NM (9.3 km)</b> either side of the track by <b>2,000 ft</b> vertically.</li><li>Where the aircraft can fly level, the net path must have a <b>positive gradient at 1,000 ft</b> above the terrain.</li><li>The corridor widens to <b>10 NM</b> if the navigation accuracy does not meet the 95 % containment.</li><li>At the aerodrome where the aircraft lands, the net path must still have a positive gradient <b>1,500 ft</b> above it.</li></ul>
<p>The yellow band is the 2,000 ft limit over the highest terrain in the corridor.</p>`,
    acts: [['at:low', 'Lowest point'], ['view:side', 'From the side'], ['view:top', 'Map']],
    x: 'Net flight path: 2,000 ft vertical clearance while descending, positive gradient at 1,000 ft above terrain when level, within 5 NM (10 NM without the navigation accuracy) of the track; positive at 1,500 ft above the landing aerodrome.',
    q: { q: 'During a driftdown the net flight path must clear terrain within 5 NM of track by at least …', a: ['2,000 ft', '1,000 ft', '1,500 ft', '500 ft'], c: 0, why: '2,000 ft while descending. 1,000 ft (with a positive gradient) applies where the aircraft can fly level; 1,500 ft is the height above the landing aerodrome.' } },
  { t: 'The one-engine ceiling', s: 'Mass, temperature and icing',
    set: { mode: 'dd', sit: 'normal', sF: 60, route: 'cont', view: 'side', t: 'end', play: false },
    labels: ['Net level-off'],
    b: `<p>The ceiling is where MCT on one engine just equals the drag at green dot. It moves down when:</p>
<ul><li>the aircraft is <b>heavier</b>: more lift needed, more drag;</li><li>the air is <b>hotter</b>: thinner air and the engine loses thrust above its flat rating;</li><li><b>engine anti-ice</b> is on: bleed air costs thrust.</li></ul>
<p>Today the net ceiling is <b><span data-v="ceilN"></span></b>. Try the other days.</p>`,
    acts: [['sit:light', 'Light, cold'], ['sit:normal', 'Normal day'], ['sit:heavy', 'Heavy and hot']],
    x: 'The OEI ceiling falls with higher mass, higher temperature (or ISA deviation) and with anti-ice or other bleed on. Fuel jettison or burn-off raises it.',
    q: { q: 'Which change raises the one-engine-inoperative ceiling?', a: ['Lower mass', 'Higher temperature', 'Engine anti-ice on', 'Flying faster than green dot'], c: 0, why: 'Less weight needs less lift and so less drag; the remaining thrust then balances drag at a greater height.' } },

  { g: 'Escape routes' },
  { t: 'When it gets tight', s: 'Heavy, hot and in icing',
    set: { mode: 'dd', sit: 'heavy', sF: 20, route: 'cont', view: 'side', t: 'end', play: false },
    labels: ['Too low', 'Net flight path'],
    b: `<p>Same airway, a bad day: 97 t, ISA +20 °C, anti-ice on, FL310. The net ceiling is only <b><span data-v="ceilN"></span></b>, well below the high Alps.</p>
<ul><li>If the engine fails only 11 NM after Zürich and the crew continues, the net path has to cross about 100 NM of high mountains. It comes <b>too low</b> (red).</li><li>The gross path may still be clear, but the plan must work with the net path.</li><li>Move the failure further south and watch when continuing becomes possible.</li></ul>`,
    acts: [['sF:20', '11 NM'], ['sF:45', '24 NM'], ['sF:90', '49 NM'], ['tab:routes', 'Open Routes']],
    x: 'If the net path cannot clear the terrain, the operator must plan differently: lower mass, a lower-terrain route, or escape routes with procedures for each segment.',
    q: { q: 'An engine fails early over a long mountain range and the net ceiling is below the terrain + 2,000 ft. What is the planned answer?', a: ['A pre-planned escape route or turn back, as the operator\'s procedure says for that segment', 'Continue at VMO to cross the mountains quickly', 'Fly at the gross ceiling and ignore the net path', 'Climb with both engines at MCT'], c: 0, why: 'The operator must show that for every point of the route there is a way down that clears the terrain with the net path: escape routes and decision points do this.' } },
  { t: 'Continue or turn back?', s: 'The decision point',
    set: { mode: 'dd', sit: 'heavy', sF: 30, route: 'back', view: 'all', t: 'end', play: false, tab: 'routes' },
    labels: ['Decision point', 'Engine failure'],
    b: `<p>The Routes tab shows, for every place the engine could fail, which way keeps the net path 2,000 ft above the terrain.</p>
<ul><li>Early in the flight: <b>turn back</b>. The aircraft flies back over the terrain it has just crossed and lands in Zürich.</li><li>After the <b>decision point</b> (here <span data-v="dp"></span>), continuing works: the high Alps ahead are short enough.</li><li>The decision point goes into the flight plan, so the crew knows at once what to do.</li></ul>`,
    acts: [['route:back', 'Turn back'], ['route:cont', 'Continue'], ['sF:30', '16 NM'], ['sF:60', '32 NM']],
    x: 'Decision point: the point on the route before which the aircraft turns back (or takes escape route A) and after which it continues (or takes escape route B) after an engine failure or depressurisation.',
    q: { q: 'What is a decision point on a route over high terrain?', a: ['The point that decides which escape route or direction to take after a failure', 'The point of no return for fuel', 'The point where the aircraft starts its descent', 'The highest point of the route'], c: 0, why: 'Before it one way works, after it another. Fuel-based points are the PNR and the critical point (equal time point), which are different ideas.' } },
  { t: 'An escape route', s: 'Down the valley',
    set: { mode: 'dd', sit: 'heavy', sF: 20, route: 'esc', view: 'top', t: 'end', play: false },
    labels: ['ESKAP', 'Gross flight path'],
    b: `<p>Escape routes lead away from the airway over lower ground. Here the escape route leaves the airway at <b>ESKAP</b> and follows a long valley to the Po plain.</p>
<ul><li>The terrain within 5 NM of the valley is lower than on the airway, so a low net ceiling is enough.</li><li>Escape routes are published in the airline route manual, with a point where each one starts and the minimum levels along it.</li><li>Over the Alps they are needed above all after a <b>depressurisation</b>, when the aircraft must get down to FL100 within the oxygen time.</li></ul>`,
    acts: [['route:esc', 'Escape route'], ['route:cont', 'Straight on'], ['view:top', 'Map'], ['view:follow', 'Follow']],
    x: 'Escape routes are pre-planned tracks to lower terrain or an en-route alternate, used after an engine failure (driftdown) or a depressurisation (oxygen). The operator must ensure the net path clears 2,000 ft along them.',
    q: { q: 'Why can an escape route be flown when continuing on the airway is not possible?', a: ['The terrain within the corridor along it is lower', 'It is shorter, so less fuel is needed', 'It has a tailwind', 'The 2,000 ft margin does not apply on escape routes'], c: 0, why: 'The same net path rules apply; the route works because the highest terrain within 5 NM is lower.' } },
  { t: 'Wind changes the plan', s: 'Headwind steepens the path over the ground',
    set: { mode: 'dd', sit: 'north', sF: 240, route: 'back', view: 'side', t: 'end', play: false },
    labels: ['Too low', 'Net flight path'],
    b: `<p>The gradient in the air does not change with wind, but the path <b>over the ground</b> does:</p>
<ul><li>With a <b>headwind</b> the aircraft covers less ground while it loses the same height: the path is steeper over the terrain.</li><li>With a <b>tailwind</b> it is flatter.</li><li>Here 80 kt blow from the north. Continuing south is easier, so the decision point moves north; but <b>turning back</b> late now means a long way into the headwind and the net path comes too low.</li></ul>`,
    acts: [['sit:heavy', 'Calm'], ['sit:north', '80 kt from the north'], ['route:back', 'Turn back'], ['route:cont', 'Continue']],
    x: 'Gradient over the ground = gradient in the air × TAS ÷ GS. Headwind: steeper over the ground, less terrain clearance. Tailwind: flatter.',
    q: { q: 'In a driftdown against a strong headwind, compared with still air the net flight path over the ground is …', a: ['steeper, so terrain clearance is smaller', 'flatter, so terrain clearance is greater', 'the same, because wind does not change the gradient', 'level'], c: 0, why: 'The aircraft loses the same height per minute but covers less ground, so it is lower over each point of the terrain.' } },

  { g: 'Cruise performance' },
  { t: 'The drag curve', s: 'Parasite and induced drag',
    set: { mode: 'cruise', curve: 'drag', cpick: 'vmd', view: 'forces', prop: false },
    labels: ['Induced drag', 'Parasite drag'],
    b: `<p>Total drag is the sum of two parts that behave in opposite ways:</p>
<ul><li><b>Parasite drag</b> (friction, form, interference) grows with the square of the speed.</li><li><b>Induced drag</b> comes from producing lift. At low speed the wing needs a high angle of attack, so it is large; it falls with the square of the speed.</li><li>Where both are equal, total drag is smallest: <b>VMD</b>. Near Mach 0.75 <b>wave drag</b> starts to add.</li></ul>
<p>Pick a slow and a fast speed and compare the arrows.</p>`,
    acts: [['spd:vmd', 'VMD'], ['cv:180', 'Slow: 180 kt'], ['cv:300', 'Fast: 300 kt'], ['view:chart', 'The curve']],
    x: 'Parasite drag ∝ V², induced drag ∝ 1/V². At VMD they are equal, L/D is maximum and the angle of attack is that for (L/D)max. Below VMD lies the region of reversed command (speed unstable).',
    q: { q: 'At the speed for minimum drag …', a: ['induced drag equals parasite drag', 'induced drag is zero', 'parasite drag is maximum', 'lift equals drag'], c: 0, why: 'The two parts cross at VMD; total drag is twice either part there, and the lift-to-drag ratio is greatest.' } },
  { t: 'Vx and Vy', s: 'Best angle and best rate of climb',
    set: { mode: 'cruise', curve: 'power', cpick: 'vy', cfl: 25000, view: 'chart', prop: false },
    labels: ['Thrust'],
    b: `<p>Climb gradient depends on the <b>excess thrust</b> (thrust − drag), the rate of climb on the <b>excess power</b> ((thrust − drag) × speed).</p>
<ul><li><b>Jet</b>: thrust is about constant with speed, so <b>Vx = VMD</b>. Vy is higher, because multiplying by speed favours faster speeds.</li><li><b>Propeller</b>: power is about constant, so thrust falls with speed. <b>Vy ≈ VMP</b> (minimum power) and <b>Vx is below VMD</b>.</li></ul>
<p>Switch on the propeller comparison and see the marks move.</p>`,
    acts: [['prop:0', 'Jet'], ['prop:1', 'Propeller'], ['curve:drag', 'Drag curve'], ['curve:power', 'Power curve']],
    x: 'Jet: Vx = VMD, Vy > VMD. Propeller: Vx < VMD, Vy ≈ VMP. Always Vx < Vy. With altitude Vx and Vy (IAS) converge and meet at the absolute ceiling.',
    q: { q: 'For a jet aeroplane, the speed for the best climb gradient (Vx) is …', a: ['VMD', 'VMP', 'higher than Vy', '1.32 VMD'], c: 0, why: 'Thrust of a jet is roughly independent of speed; the excess thrust is largest where drag is least, at VMD.' } },
  { t: 'Range and endurance', s: 'MRC, LRC and VMD',
    set: { mode: 'cruise', curve: 'sr', cpick: 'mrc', cfl: 35000, cwind: 0, view: 'chart', prop: false },
    labels: ['Thrust'],
    b: `<p><b>Endurance</b> (longest time in the air) needs the least fuel per hour. <b>Range</b> (longest distance) needs the least fuel per mile.</p>
<ul><li>Jet: fuel flow follows thrust, so <b>maximum endurance at VMD</b>. Maximum range lies where drag ÷ speed is least, the tangent from the origin to the drag curve: about <b>1.32 VMD</b>, here limited by wave drag.</li><li>Airlines fly <b>LRC</b>, a little faster than MRC for 99 % of the best range: a few per cent faster for 1 % more fuel.</li><li>Propeller: maximum range at VMD, maximum endurance at VMP.</li></ul>`,
    acts: [['spd:vmd', 'VMD'], ['spd:mrc', 'MRC'], ['spd:lrc', 'LRC'], ['curve:drag', 'Tangent on the drag curve']],
    x: 'Jet: max endurance VMD, max range ≈ 1.32 VMD (√CL/CD max). Propeller: max endurance VMP, max range VMD (CL/CD max). LRC = 99 % of the maximum specific range, at a higher speed.',
    q: { q: 'A jet aeroplane has to hold for as long as possible. Which speed?', a: ['VMD', '1.32 VMD', 'VMP', 'LRC'], c: 0, why: 'Fuel flow of a jet is proportional to thrust, so least fuel per hour where thrust (= drag) is least: VMD.' } },
  { t: 'Wind, mass and altitude', s: 'How the best speeds move',
    set: { mode: 'cruise', curve: 'drag', cpick: 'mrc', cfl: 35000, cwind: 0, view: 'chart', prop: false },
    labels: ['Thrust'],
    b: `<p>On the drag curve the tangent for best range starts at the origin. Wind moves that origin:</p>
<ul><li><b>Headwind</b>: the origin moves right, the tangent touches at a <b>higher speed</b>: fly faster into wind.</li><li><b>Tailwind</b>: fly a little slower.</li><li><b>Heavier</b>: all speeds (VMD, MRC) increase with the square root of the mass ratio.</li><li><b>Higher</b>: the same IAS means a higher TAS; a jet gets more distance per fuel up to its optimum level.</li></ul>`,
    acts: [['cwind:-100', '100 kt headwind'], ['cwind:0', 'Calm'], ['cwind:100', '100 kt tailwind'], ['set:cm=95', '95 t'], ['set:cm=65', '65 t']],
    x: 'Max range speed: increase it in a headwind, reduce it slightly in a tailwind. Speeds for VMD, MRC vary with √(mass). Specific range improves with altitude for a jet up to the optimum altitude.',
    q: { q: 'Flying for maximum range into a strong headwind, the pilot should …', a: ['fly faster than the still-air MRC', 'fly slower than the still-air MRC', 'fly at VMD', 'keep the still-air MRC'], c: 0, why: 'The tangent from the shifted origin (by the headwind speed) touches the drag curve at a higher speed. Less time in the headwind outweighs the higher drag.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1, LES = null;
function buildLessons() {
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'driftdown', open: setupLesson, act, isActive: lesActive, after: lesAfter });
}
// Zahlen im Text
function lesAfter() {
  $$('#lessons [data-v]').forEach(e => {
    if (!DD) return; const k = e.dataset.v;
    e.textContent = k === 'gd' ? ktS(vmdE(S.m, true)) + ' IAS' : k === 'ceilG' ? ftS(DD.ceilG) : k === 'ceilN' ? ftS(DD.ceilN) : k === 'clr' ? (DD.minClr < 1e8 ? ftS(DD.minClr) : 'not limiting') : k === 'dp' ? (DP != null ? nmS(DP) + ' from Zürich' : 'none today') : '';
  });
}
function applySit(k) { const s = SITS[k]; if (!s) return; for (const n of ['m', 'fl', 'dT', 'ai', 'wind']) S[n] = s[n]; S.sit = k; }
function setupLesson(k) {
  curLes = k; if (k < 0) return;
  const s = lessonItems[k].set || {};
  if (s.sit) applySit(s.sit);
  for (const n of ['sF', 'route', 'strat', 'cm', 'cfl', 'cwind', 'cdT', 'curve', 'cpick', 'prop']) if (s[n] !== undefined) S[n] = s[n];
  if (s.mode === 'dd' && !s.strat) S.strat = 'gd';
  if (s.mode === 'cruise') { if (s.cm === undefined) S.cm = 80; if (s.cfl === undefined) S.cfl = 35000; if (s.cwind === undefined) S.cwind = 0; }
  setMode(s.mode || 'dd', s.view);
  if (S.mode === 'dd') { setTime(typeof s.t === 'string' ? tAt(s.t) - (s.t === 'fail' ? 1.5 : 0) : s.t || 0); S.play = s.play !== false && S.t < RUN - 0.05; }
  if (s.tab) Rahmen.show(s.tab);
  syncUi();
}
// Knöpfe: «tab:…», «view:…», «at:fail|level|low|end», «sit:…», «route:…», «strat:…», «sF:km», «spd:…», «cv:kt», «curve:…»,
// «prop:0|1», «cwind:kt», «set:a=1,b=2»
const NUMK = ['m', 'fl', 'dT', 'wind', 'sF', 'cm', 'cfl', 'cwind', 'cdT'];
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 'at') { if (S.mode !== 'dd') setMode('dd'); setTime(v === 'fail' ? tAt('fail') - 1.5 : tAt(v)); S.play = v === 'fail'; syncUi(); return; }
  if (k === 'sit') { applySit(v); if (S.mode !== 'dd') setMode('dd'); else refresh(); setTime(0); S.play = true; syncUi(); return; }
  if (k === 'route' || k === 'strat') { S[k] = v; if (S.mode !== 'dd') setMode('dd'); else refresh(); setTime(tAt('fail') - 1.5); S.play = true; syncUi(); return; }
  if (k === 'sF') { S.sF = +v; if (S.mode !== 'dd') setMode('dd'); else refresh(); setTime(tAt('fail') - 1.5); S.play = true; syncUi(); return; }
  if (k === 'spd') { S.cpick = v; if (S.mode !== 'cruise') setMode('cruise'); else refresh(); syncUi(); return; }
  if (k === 'cv') { S.cpick = null; S.cv = +v * KT; if (S.mode !== 'cruise') setMode('cruise'); else refresh(); syncUi(); return; }
  if (k === 'curve') { S.curve = v; if (S.mode !== 'cruise') setMode('cruise'); else refresh(); syncUi(); return; }
  if (k === 'prop') { S.prop = v === '1'; if (S.mode !== 'cruise') setMode('cruise'); else refresh(); syncUi(); return; }
  const pairs = k === 'set' ? v.split(',').map(p => p.split('=')) : [[k, v]];
  for (const [a, b] of pairs) S[a] = NUMK.includes(a) ? +b : b;
  const cr = pairs.some(([a]) => a[0] === 'c');
  if (cr) { if (S.mode !== 'cruise') setMode('cruise'); else refresh(); }
  else { S.sit = null; if (S.mode !== 'dd') setMode('dd'); else refresh(); setTime(0); S.play = true; }
  syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view') return S.view === v;
  if (k === 'at' || k === 'tab') return false;
  if (k === 'sit') return S.sit === v;
  if (k === 'route' || k === 'strat' || k === 'curve') return S[k] === v;
  if (k === 'spd') return S.cpick === v;
  if (k === 'cv') return !S.cpick && Math.abs(S.cv / KT - +v) < 0.6;
  if (k === 'prop') return S.prop === (v === '1');
  const pairs = k === 'set' ? v.split(',').map(p => p.split('=')) : [[k, v]];
  return pairs.every(([a, b]) => NUMK.includes(a) ? Math.abs(S[a] - +b) < 1e-6 : S[a] === b);
}
