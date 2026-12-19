// Lektionen «Schritt für Schritt» (gemeinsamer Rahmen): Watch · Try it · Exam tip · Question.
const LESSONS = [
  { g: 'The runway surface' },
  { t: 'A winter day on runway 27', s: 'Dry, wet, water, slush, snow, ice',
    set: { mode: 'wx', t: 0, view: 'over', play: 1 },
    b: `<p>Watch one winter day at the runway. Rain darkens the surface, water collects, rain turns to slush and snow, the snow is ploughed and compacted, freezing rain glazes it with ice, and a thaw puts water on top of the ice.</p>
<ul><li>The card at the top right shows the code of each third.</li><li>Jump to a stage with the buttons, or pick one on the Runway tab.</li></ul>`,
    acts: [['st:1', 'Light rain'], ['st:2', 'Heavy shower'], ['st:3', 'Slush'], ['st:5', 'Ploughed'], ['st:7', 'Freezing rain'], ['view:low', 'Close to the surface']],
    x: 'Runway condition codes (RWYCC) run from 6 (dry) to 0 (less than poor). The code describes the surface for aeroplane braking, for each third of the runway.',
    q: { q: 'What does RWYCC 6 mean?', a: ['Dry runway', 'Good braking on a wet runway', 'Six millimetres of water', 'Six reports in the last hour'], c: 0, why: 'Code 6 is used only for a dry runway. Wet is code 5.' } },
  { t: 'Wet or contaminated?', s: 'Up to 3 mm, more than 25 %',
    set: { mode: 'wx', t: 2 * STAGE_T + 1.5, play: 0, view: 'low' },
    b: `<p>A runway is <b>wet</b> when its surface is covered by moisture or water up to <b>3 mm</b> deep. Damp counts as wet.</p><p>It is <b>contaminated</b> when more than <b>25 %</b> of the surface (in one piece or in patches) is covered by water or slush deeper than 3 mm, snow, frost, compacted snow or ice.</p>
<ul><li>Here a heavy shower leaves water in the middle and last third.</li><li>On the Runway tab change the coverage and watch the verdict switch between wet and contaminated.</li></ul>`,
    acts: [['st:1', 'Light rain'], ['st:2', 'Heavy shower'], ['tab:rwy', 'Runway tab']],
    x: 'Wet: water up to 3 mm. Contaminated: more than 25 % of the runway surface covered by water or slush over 3 mm, snow, frost, compacted snow or ice.',
    q: { q: 'Standing water 5 mm deep covers 20 % of the runway surface; the rest is wet. The runway is …', a: ['wet: not more than 25 % is covered', 'contaminated: the water is deeper than 3 mm', 'dry', 'contaminated: any standing water counts'], c: 0, why: 'Contaminated needs more than 25 % of the surface. The third with the water still gets its own, lower code.' } },
  { t: 'The runway condition code', s: 'The matrix from 6 to 0',
    set: { mode: 'still', pre: 'slush', view: 'low' },
    b: `<p>The airport assesses each third of the runway and gives it a <b>runway condition code</b> (RWYCC) from the matrix of the Global Reporting Format, in use since 2021:</p>
<ul><li><b>6</b> dry</li><li><b>5</b> wet, frost, or slush or snow up to 3 mm</li><li><b>4</b> compacted snow at −15 °C or colder</li><li><b>3</b> slippery wet, snow over 3 mm, compacted snow warmer than −15 °C</li><li><b>2</b> water or slush over 3 mm</li><li><b>1</b> ice</li><li><b>0</b> wet ice, water on compacted snow, snow on ice</li></ul>`,
    acts: [['pre:wet', 'Wet (5)'], ['pre:cold', 'Compacted −20 °C (4)'], ['pre:wetsnow', 'Wet snow 10 mm (3)'], ['pre:slush', 'Slush 6 mm (2)'], ['pre:ice', 'Ice (1)'], ['pre:wetice', 'Wet ice (0)']],
    x: 'The matrix: 6 dry; 5 wet, frost, up to 3 mm; 4 compacted snow at or below −15 °C; 3 slippery wet, snow over 3 mm, compacted snow above −15 °C; 2 water or slush over 3 mm; 1 ice; 0 wet ice, water on compacted snow, snow on ice.',
    q: { q: 'Slush 6 mm deep covers the whole runway. Which RWYCC is reported?', a: ['2', '3', '5', '1'], c: 0, why: 'Standing water or slush deeper than 3 mm: code 2, braking action medium to poor.' } },
  { t: 'Temperature changes the code', s: 'Compacted snow and −15 °C',
    set: { mode: 'still', pre: 'compact', view: 'low' },
    b: `<p>Compacted snow is code <b>3</b> (medium). Only at <b>−15 °C or colder</b> does it become code <b>4</b> (good to medium): very cold snow is less slippery.</p><p>Near 0 °C it gets worse: water on top of ice or compacted snow gives code <b>0</b>.</p>`,
    acts: [['oat:-5', '−5 °C'], ['oat:-20', '−20 °C'], ['pre:ice', 'Ice at −3 °C'], ['pre:wetice', 'Wet ice at 0 °C']],
    x: 'Compacted snow: RWYCC 4 at an outside air temperature of −15 °C or colder, otherwise 3. Wet ice, water on compacted snow and snow on ice: RWYCC 0.',
    q: { q: 'Compacted snow, OAT −10 °C. Which RWYCC?', a: ['3', '4', '2', '5'], c: 0, why: 'Code 4 needs −15 °C or colder. At −10 °C compacted snow is code 3.' } },
  { t: 'The report, third by third', s: 'RCR and SNOWTAM',
    set: { mode: 'still', pre: 'mixed', view: 'thirds' },
    b: `<p>The runway condition report gives, for each third: the code, the coverage (25, 50, 75 or 100 %), the depth in mm (only for water, slush and snow) and the contaminant. The card shows the codes.</p>
<ul><li>The thirds are listed from the threshold with the <b>lower</b> number, here 09: <b>2/5/5 50/100/100 06/NR/NR SLUSH/WET/WET</b>.</li><li>Landing on runway 27 you read it backwards: the slush lies at the far end of your landing roll.</li><li>Under 10 % coverage nothing is reported for that third. NR = not reported.</li><li>The report goes out in the SNOWTAM and the ATIS.</li></ul>`,
    acts: [['pre:mixed', 'Wet, slush at the far end'], ['view:thirds', 'From above'], ['tab:rwy', 'The full report']],
    x: 'RCR per third, starting from the threshold with the lower runway designation number: RWYCC / coverage % / depth mm / contaminant. Coverage in 25, 50, 75, 100 %; under 10 % not reported.',
    q: { q: 'Runway 09/27, report "2/5/5". You land on runway 27. Where is the code 2 third?', a: ['At the far end of your landing roll', 'In the touch-down zone', 'In the middle', 'The worst third is always listed first'], c: 0, why: 'The first value belongs to the third at the 09 threshold, which is the far end when landing on 27.' } },
  { t: 'Braking action from pilots', s: 'GOOD … LESS THAN POOR',
    set: { mode: 'ldg', pre: 'compact', ab: 'med', rev: 'max', view: 'chase' },
    b: `<p>Each code has a braking action: <b>5 good</b>, 4 good to medium, 3 medium, 2 medium to poor, 1 poor, <b>0 less than poor</b>.</p>
<ul><li>After landing, pilots report the braking action they felt ("braking action medium"). ATC passes it on.</li><li>The airport may downgrade a code after such reports and its own observations. Code 1 or 0 may be upgraded, to at most 3, only with friction measurements and other evidence.</li></ul>`,
    acts: [['pre:compact', 'Compacted snow (3)'], ['pre:slush', 'Slush (2)'], ['pre:ice', 'Ice (1)']],
    x: 'Pilot reports: GOOD 5, GOOD TO MEDIUM 4, MEDIUM 3, MEDIUM TO POOR 2, POOR 1, LESS THAN POOR 0. Less than poor stops operations on that runway.',
    q: { q: 'A pilot reports braking action "medium to poor". Which code matches it?', a: ['2', '3', '1', '4'], c: 0, why: 'Medium to poor is code 2, as for water or slush over 3 mm.' } },

  { g: 'Braking' },
  { t: 'How tyres grip', s: 'Friction falls with speed when wet',
    set: { mode: 'ldg', pre: 'wet', ab: 'max', rev: 'none', view: 'chase' },
    b: `<p>The brakes can slow the aircraft only as much as the tyres grip. The card shows the deceleration; blue is the brakes.</p>
<ul><li>Dry: about 4 m/s². Wet: much less, and least at high speed, because the water under the tyre has no time to get away.</li><li>Snow and ice: little grip at any speed.</li><li><b>Antiskid</b> releases a wheel before it locks: a skidding wheel grips less and cannot steer.</li></ul>`,
    acts: [['pre:dry', 'Dry'], ['pre:wet', 'Wet'], ['pre:compact', 'Compacted snow'], ['pre:ice', 'Ice']],
    x: 'Braking friction is lower on a wet runway and lowest at high speed. Antiskid keeps each wheel near the best slip and prevents locked wheels.',
    q: { q: 'Why is braking on a wet runway worst at high speed?', a: ['The water film has less time to escape from under the tyre', 'Reverse thrust is weaker at high speed', 'The spoilers are not yet out', 'Antiskid works only at low speed'], c: 0, why: 'At high speed the tread cannot drain the water fast enough, so less rubber touches the runway.' } },
  { t: 'Autobrake: a deceleration', s: 'LO and MED, dry and slush',
    set: { mode: 'ldg', pre: 'dry', ab: 'med', rev: 'max', view: 'side' },
    b: `<p>The autobrake asks for a <b>deceleration</b> (here LO 1.7 and MED 3.0 m/s²) and brakes as much as needed to get it. The dashed line on the card is the target.</p>
<ul><li>On a dry runway reverse thrust only saves the brakes: deceleration and distance stay almost the same.</li><li>On slush the tyres cannot give the target. The brakes are at their limit, so <b>reverse thrust shortens the landing</b>.</li></ul>`,
    acts: [['rev:max', 'Max reverse'], ['rev:none', 'No reverse'], ['pre:dry', 'Dry'], ['pre:slush', 'Slush 6 mm']],
    x: 'Autobrake controls the deceleration. When the runway cannot give it (contaminated), the deceleration falls short and reverse thrust and drag decide the distance.',
    q: { q: 'Dry runway, autobrake MED. The crew uses max reverse instead of idle. The landing distance …', a: ['stays about the same: the autobrake brakes less', 'gets much shorter', 'gets longer', 'halves'], c: 0, why: 'The autobrake holds the same deceleration; more reverse just means less wheel braking.' } },
  { t: 'Reverse thrust', s: 'Strongest at high speed, idle at 70 kt',
    set: { mode: 'ldg', pre: 'wetsnow', ab: 'max', rev: 'max', view: 'chase' },
    b: `<p>The reversers turn the fan air forward. Their force is largest at high speed, exactly where the wheel brakes are weakest on a slippery runway. Watch the snow blown forward.</p>
<ul><li>Select reverse at touch-down and go back to idle reverse at about 70 kt (snow and debris, engine stall).</li><li>Certified dry and wet landing distances do not count reverse. Data for contaminated runways may include it.</li></ul>`,
    acts: [['rev:none', 'No reverse'], ['rev:idle', 'Idle reverse'], ['rev:max', 'Max reverse'], ['view:wheels', 'At the wheels']],
    x: 'Reverse thrust is most effective at high speed. It is not credited in dry or wet certified landing distances but may be credited for contaminated runways.',
    q: { q: 'Why is reverse thrust so valuable on a contaminated runway?', a: ['The brakes are limited by friction; reverse adds deceleration the tyres cannot give', 'It works best at low speed', 'It increases tyre friction', 'It shortens the air distance'], c: 0, why: 'Reverse does not depend on tyre grip, so it helps most where the grip is low.' } },

  { g: 'Aquaplaning' },
  { t: 'Dynamic aquaplaning', s: 'V = 9 × √p',
    set: { mode: 'ldg', pre: 'water', ab: 'max', rev: 'max', view: 'wheels' },
    b: `<p>Above a certain speed the water cannot escape from under the tyre. A wedge of water lifts the tyre off the runway: braking and steering are almost gone. The red stretch on the runway shows where.</p>
<ul><li>Rotating tyre: <b>V<sub>P</sub> = 9 × √p</b> (kt, tyre pressure p in psi). With 200 psi: 127 kt. In bar: 34 × √p.</li><li>It needs water or slush deeper than about 3 mm.</li><li>Higher tyre pressure: higher aquaplaning speed.</li></ul>`,
    acts: [['psi:120', '120 psi'], ['psi:200', '200 psi'], ['pre:wet', 'Only wet'], ['pre:water', 'Water 6 mm']],
    x: 'Dynamic aquaplaning: VP = 9 √p (p in psi, VP in kt), or 34 √p with p in bar. Needs fluid deeper than the tread can drain, about 3 mm.',
    q: { q: 'Tyre pressure 144 psi. Dynamic aquaplaning speed of a rotating tyre?', a: ['108 kt', '92 kt', '130 kt', '76 kt'], c: 0, why: '9 × √144 = 9 × 12 = 108 kt.' } },
  { t: 'At touch-down: 7.7 × √p', s: 'Wheels that are not yet turning',
    set: { mode: 'ldg', pre: 'water', ab: 'max', rev: 'max', wind: 0, view: 'wheels' },
    b: `<p>At touch-down the wheels are not turning yet. A tyre that does not rotate aquaplanes at a lower speed: about <b>7.7 × √p</b>, with 200 psi 109 kt.</p>
<ul><li>If the ground speed at touch-down is higher, the wheels may not spin up until the aircraft is slower.</li><li>Headwind lowers the ground speed, tailwind raises it.</li><li>Land firmly, without floating: the tyres break through the water.</li></ul>`,
    acts: [['wind:15', '15 kt headwind'], ['wind:0', 'Calm'], ['wind:-10', '10 kt tailwind']],
    x: 'Non-rotating tyre (touch-down): VP ≈ 7.7 √p. Once aquaplaning has started it can continue down to this lower speed.',
    q: { q: 'Tyres 200 psi, 6 mm of water, ground speed at touch-down 120 kt. What can happen?', a: ['The wheels may not spin up: 7.7 × √200 ≈ 109 kt', 'Nothing: 9 × √200 = 127 kt is above 120 kt', 'Only viscous aquaplaning', 'Antiskid locks the wheels'], c: 0, why: 'For a tyre that is not turning yet, the lower value 7.7 √p applies.' } },
  { t: 'Viscous and reverted rubber', s: 'Thin water, smooth rubber, locked wheels',
    set: { mode: 'still', pre: 'wet', view: 'rubber' },
    b: `<p>Two more kinds of aquaplaning, at lower speeds:</p>
<ul><li><b>Viscous</b>: a very thin water film on a smooth surface, for example the rubber deposits in the touch-down zone (the dark stripes).</li><li><b>Reverted rubber</b>: a locked wheel skids, the heat turns water into steam and melts the rubber. Antiskid prevents it.</li><li>Grooves and a porous surface help the water escape.</li></ul>`,
    acts: [['view:rubber', 'Rubber in the touch-down zone'], ['pre:wet', 'Wet'], ['pre:water', 'Water 6 mm']],
    x: 'Dynamic: deep water, high speed. Viscous: thin film on a smooth surface such as rubber deposits, at lower speed. Reverted rubber: locked wheel, steam, melted rubber.',
    q: { q: 'Which aquaplaning happens on a thin water film over rubber deposits?', a: ['Viscous', 'Dynamic', 'Reverted rubber', 'None, the film is too thin'], c: 0, why: 'Viscous aquaplaning needs only a thin film on a smooth surface.' } },

  { g: 'Limits and distances' },
  { t: 'Crosswind limits', s: 'Less grip, less crosswind',
    set: { mode: 'ldg', pre: 'slush', ab: 'max', rev: 'max', xw: 25, view: 'chase' },
    b: `<p>The tyres must hold the aircraft against the crosswind. On a slippery runway they cannot, so the maximum crosswind falls with the code. Typical values for a narrow-body jet: code 6 and 5: 38 kt, 4: 29 kt, 3: 25 kt, 2: 20 kt, 1: 15 kt.</p>
<ul><li>25 kt on slush (code 2): the aircraft slides off downwind.</li><li>Max reverse makes it worse: the aircraft turns into the wind and the reverse thrust pushes it sideways.</li><li>Recovery: reverse to idle and brakes off until the tyres grip again, back to the centreline, then brake again.</li></ul>`,
    acts: [['xw:15', '15 kt'], ['xw:25', '25 kt'], ['fix:1', 'Crew corrects'], ['fix:0', 'No correction']],
    x: 'Maximum crosswind falls with the RWYCC (typical 38/38/29/25/20/15 kt for 6 … 1). Sliding sideways with reverse: idle reverse, release the brakes, regain the centreline, then brake again.',
    q: { q: 'With max reverse on a slippery runway the aircraft starts to slide downwind. First action?', a: ['Reverse to idle and release the brakes', 'More reverse', 'Full brakes', 'Full nose-wheel steering'], c: 0, why: 'Free wheels can take side force again, and the reverse thrust no longer pushes sideways.' } },
  { t: 'Landing distance at arrival', s: '+ 15 % for the reported condition',
    set: { mode: 'ldg', pre: 'compact', ab: 'med', rev: 'max', view: 'side' },
    b: `<p>Before landing the crew works out the distance again for the <b>reported</b> code, the actual mass and wind and the reverse they will use, and adds <b>15 %</b>. The result must fit the LDA.</p>
<ul><li>On the Landing tab: «At time of arrival + 15 %».</li><li>Try the codes: the distance grows fast.</li></ul>`,
    acts: [['pre:wet', 'Wet (5)'], ['pre:compact', 'Compacted snow (3)'], ['pre:slush', 'Slush (2)'], ['pre:ice', 'Ice (1)'], ['tab:ldg', 'Distances']],
    x: 'Landing distance at time of arrival: performance for the reported RWYCC and actual conditions, × 1.15, must not exceed the LDA.',
    q: { q: 'For the reported code the landing distance is 1,900 m. Which LDA is needed at time of arrival?', a: ['At least 2,185 m', 'At least 1,900 m', 'At least 3,167 m', 'At least 2,090 m'], c: 0, why: '1,900 × 1.15 = 2,185 m.' } },
  { t: 'Distances for dispatch', s: '÷ 0.6, × 1.15 and contaminated',
    set: { mode: 'ldg', pre: 'slush', ab: 'max', rev: 'max', view: 'side' },
    b: `<p>Before take-off the planned landing must fit the destination (Part-CAT, jets):</p>
<ul><li><b>Dry</b>: demonstrated distance ÷ 0.6.</li><li><b>Wet</b>: dry requirement × 1.15.</li><li><b>Contaminated</b>: the larger of the wet requirement and 115 % of the landing distance on that contaminant.</li></ul>`,
    acts: [['pre:wet', 'Wet'], ['pre:slush', 'Slush 6 mm'], ['pre:ice', 'Ice'], ['tab:ldg', 'Distances']],
    x: 'Dispatch: dry = LD ÷ 0.6; wet = 1.15 × dry requirement; contaminated = the greater of the wet requirement and 1.15 × the contaminated landing distance.',
    q: { q: 'Dry requirement 1,700 m, landing distance on slush 1,800 m. Required LDA for the slush runway?', a: ['2,070 m', '1,955 m', '1,800 m', '3,000 m'], c: 0, why: 'Wet: 1,700 × 1.15 = 1,955 m. Slush: 1,800 × 1.15 = 2,070 m. The larger one counts.' } },
  { t: 'Take-off in slush', s: 'Slower acceleration, longer stop',
    set: { mode: 'to', pre: 'slush', toc: 'stop', view: 'chase' },
    b: `<p>Slush and water hold the wheels back (<b>displacement drag</b>) and the spray hits the airframe (<b>impingement drag</b>): the aircraft accelerates more slowly, and stopping is harder too.</p>
<ul><li>So the highest V1 that still stops on the runway is lower: see the Take-off tab.</li><li>The take-off distance may end at 15 ft on wet and contaminated runways.</li><li>Typical limit: 12.7 mm (½ in) of water or slush. No reduced (flex) thrust on contaminated runways.</li><li>Above 9 × √p the tyres aquaplane in a rejected take-off.</li></ul>`,
    acts: [['toc:stop', 'Reject at V1'], ['toc:go', 'Continue'], ['pre:dry', 'Dry'], ['pre:slush', 'Slush 6 mm'], ['pre:slush13', 'Slush 13 mm']],
    x: 'Contaminated take-off: displacement and impingement drag lengthen the take-off; the accelerate-stop distance grows, so V1 is reduced. No reduced thrust on contaminated runways; typical maximum 12.7 mm of water or slush.',
    q: { q: 'What does slush do to the take-off?', a: ['Slower acceleration and a longer stop, so a lower V1', 'Shorter take-off: less rolling friction', 'Only the stop gets longer', 'Nothing below 3 mm per third'], c: 0, why: 'Displacement and impingement drag slow the acceleration; poor friction lengthens the stop.' } },
  { t: 'Code 0: no operations', s: 'Wet ice, water on compacted snow',
    set: { mode: 'ldg', pre: 'wetice', ab: 'max', rev: 'max', view: 'over' },
    b: `<p>At code <b>0</b>, braking action less than poor, the runway is closed for take-off and landing until it has been treated: de-icing chemicals, sand, sweeping, ploughing.</p>
<ul><li>Watch this landing: even with full reverse the aircraft cannot stop on the runway.</li><li>Then see the end of the winter day: treated and cleared, wet again (code 5).</li></ul>`,
    acts: [['pre:wetice', 'Wet ice (0)'], ['pre:ice', 'Ice (1)'], ['st:9', 'De-iced and cleared']],
    x: 'RWYCC 0 (braking action less than poor): no take-offs or landings on that runway until it has been treated and assessed again.',
    q: { q: 'Which surface gives RWYCC 0?', a: ['Water on top of compacted snow', 'Compacted snow at −20 °C', 'Slush 6 mm', 'Dry snow 4 mm'], c: 0, why: 'Water on compacted snow is code 0. Compacted snow at −20 °C is 4, slush over 3 mm is 2, snow up to 3 mm is 5.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1, LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'pistenzustand', open: setupLesson, act, isActive }); }
function stdState() { applyPre('dry'); Object.assign(S, { m: 73500, wind: 0, xw: 0, ab: 'med', rev: 'max', psi: P.AC.psi, fix: false, toc: 'stop', tom: 83000 }); }
function setupLesson(k) {
  curLes = k; if (k < 0) return;
  const s = lessonItems[k].set || {};
  stdState();
  if (s.pre) applyPre(s.pre);
  for (const n of ['ab', 'rev', 'xw', 'wind', 'psi', 'toc', 'oat']) if (s[n] !== undefined) S[n] = s[n];
  setMode(s.mode, s.t || 0, s.view || 'over');
  S.play = s.play !== 0; syncUi();
}
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 't') { setTime(+v); S.play = true; syncUi(); return; }
  const md = S.mode;
  if (k === 'st') { setMode('wx', +v * STAGE_T + 0.01, md === 'wx' || md === 'still' ? S.view : 'over'); S.play = true; syncUi(); return; }
  if (k === 'pre') { applyPre(v); setMode(md === 'wx' ? 'still' : md, 0, S.view); }
  else if (k === 'oat') { S.oat = +v; setMode(md === 'wx' ? 'still' : md, 0, S.view); }
  else if (k === 'toc') { S.toc = v; setMode('to', 0, md === 'to' ? S.view : 'chase'); }
  else if (k === 'mode') setMode(v, 0, 'over');
  else {
    if (k === 'ab') S.ab = v; else if (k === 'rev') S.rev = v; else if (k === 'xw') S.xw = +v; else if (k === 'wind') S.wind = +v; else if (k === 'psi') S.psi = +v; else if (k === 'fix') S.fix = v === '1';
    setMode(md === 'to' && (k === 'ab' || k === 'xw' || k === 'fix') ? 'ldg' : md === 'wx' || md === 'still' ? 'ldg' : md, 0, S.view);
  }
  S.play = true; syncUi();
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'pre') return S.pre === v && S.mode !== 'wx' && JSON.stringify(S.th) === JSON.stringify(PRE[v].th) && (S.oat === PRE[v].oat);
  if (k === 'st') return S.mode === 'wx' && S.stage === +v;
  if (k === 'oat') return S.oat === +v;
  if (k === 'view') return S.view === v;
  if (k === 'ab') return S.ab === v; if (k === 'rev') return S.rev === v; if (k === 'toc') return S.toc === v;
  if (k === 'xw') return S.xw === +v; if (k === 'wind') return S.wind === +v; if (k === 'psi') return S.psi === +v; if (k === 'fix') return S.fix === (v === '1');
  return false;
}
