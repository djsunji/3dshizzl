// Lektionen «Schritt für Schritt» (gemeinsamer Rahmen): Watch · Try it · Exam tip · Question.
const LESSONS = [
  { g: 'Noise on the ground' },
  { t: 'The noise carpet', s: 'Peak level in dB(A) along the track',
    set: { mode: 'dep', proc: '1', view: 'over' },
    b: `<p>An A321neo takes off on runway 27. As it flies, the colours on the ground show the loudest moment at every place: the <b>peak level</b> in dB(A). Three villages have a measuring station: Birchwil, Hofmatt and Moosegg.</p>
<ul><li>Double the distance and the level drops by about 6 dB, plus a little for the air itself.</li><li>10 dB more sounds about twice as loud.</li><li>Stand in the village and switch the sound on.</li></ul>`,
    acts: [['view:vill', 'Stand in the village'], ['snd:1', 'Sound on'], ['view:over', 'Overview'], ['view:top', 'From above']],
    x: 'Noise falls with distance: about 6 dB for each doubling. A change of 3 dB is just noticeable, 10 dB sounds about twice as loud.',
    q: { q: 'An aircraft passes at twice the height with the same thrust. The peak level on the ground is about …', a: ['6 dB lower', '3 dB lower', 'half in dB', '20 dB lower'], c: 0, why: 'Twice the distance spreads the sound over four times the area: minus 6 dB.' } },
  { t: 'Engine and airframe', s: 'Two sources of noise',
    set: { mode: 'dep', proc: '1', view: 'chase', mic: 'birch' }, labels: ['NADP 1', 'Climb thrust'],
    b: `<p>On departure the <b>engines</b> dominate: reducing the thrust makes the biggest difference. On approach the thrust is low, so the <b>airframe</b> matters as much: slats, flaps and above all the landing gear.</p>
<ul><li>Follow the aircraft past 800 ft and watch the thrust on the card.</li><li>Then follow the approach and wait for the gear.</li></ul>`,
    acts: [['ev:cut', 'Thrust reduction'], ['ev:gear', 'Approach: gear down'], ['view:chase', 'Behind'], ['view:side', 'From the side']],
    x: 'Departure noise is mostly engine noise. On approach the airframe (gear, flaps, slats) is about as loud as the engines or louder.',
    q: { q: 'Which action raises the airframe noise most on approach?', a: ['Extending the landing gear', 'Switching on the landing lights', 'Reducing the speed', 'Selecting idle thrust'], c: 0, why: 'The gear stands bluntly in the airflow. That is one reason to extend it late, but in time to be stable.' } },
  { t: 'Three reference points', s: 'Noise certification, Annex 16',
    set: { mode: 'dep', proc: '1', view: 'cert', cert: 1, map: 'a', t: 90, play: 0 }, labels: ['Flyover', 'Lateral', 'Approach'],
    b: `<p>ICAO <b>Annex 16</b>, Volume I certifies aeroplane noise at three points:</p>
<ul><li><b>Flyover</b>: under the climb path, 6.5 km from brake release.</li><li><b>Lateral</b>: 450 m beside the centre line, where the noise after lift-off is greatest.</li><li><b>Approach</b>: 2,000 m before the threshold, under the 3° glide path (120 m high).</li></ul>`,
    acts: [['view:cert', 'All three points'], ['mic:birch', 'Birchwil lies at the flyover point']],
    x: 'Annex 16 Volume I: aircraft noise (Volume II: engine emissions). Flyover 6.5 km from the start of roll, lateral 450 m, approach 2,000 m before the threshold. Unit: EPNdB.',
    q: { q: 'Which ICAO Annex deals with aircraft noise?', a: ['Annex 16', 'Annex 6', 'Annex 14', 'Annex 8'], c: 0, why: 'Annex 16 Environmental Protection, Volume I: Aircraft Noise. Annex 8 is airworthiness.' } },
  { g: 'Departure' },
  { t: 'The common frame', s: '800 ft, V2 + 10, 3,000 ft',
    set: { mode: 'dep', proc: 'own', cut: 1000, acc: 2000, view: 'side' }, tab: 'dep',
    b: `<p>Both noise abatement departure procedures share the same limits:</p>
<ul><li>Initial climb at <b>V<sub>2</sub> + 10 kt</b> or more.</li><li>No thrust reduction below <b>800 ft</b> above the aerodrome.</li><li>The procedure ends at <b>3,000 ft</b>; then accelerate to en-route climb speed.</li><li>An operator uses no more than <b>two</b> departure procedures per aeroplane type: one for noise close in, one for noise further out.</li></ul>`,
    acts: [['cut:600', 'Thrust back at 600 ft'], ['cut:800', 'Thrust back at 800 ft'], ['tab:dep', 'Set your own heights']],
    x: 'NADP: initial climb not less than V2 + 10 kt, no power reduction below 800 ft (240 m) above aerodrome elevation, end at 3,000 ft (900 m). At most two procedures per aeroplane type.',
    q: { q: 'What is the lowest height above the aerodrome for the thrust reduction in a noise abatement departure?', a: ['800 ft', '400 ft', '1,500 ft', '3,000 ft'], c: 0, why: 'Not below 800 ft (240 m), for NADP 1 and for NADP 2.' } },
  { t: 'NADP 1', s: 'Height first, speed later',
    set: { mode: 'dep', proc: '1', view: 'side' }, labels: ['Climb thrust', 'Accelerate', 'Flaps and slats up', 'NADP 1'],
    b: `<p><b>NADP 1</b> protects people <b>close</b> to the airport. At 800 ft or above reduce the thrust, but keep V<sub>2</sub> + 10 to 20 kt with take-off flaps. The aircraft gains as much height as possible over the first kilometres.</p><p>Only at <b>3,000 ft</b> accelerate and retract flaps and slats on schedule.</p>`,
    acts: [['ev:cut', '800 ft'], ['ev:acc', '3,000 ft'], ['ev:clean', 'Clean'], ['view:vill', 'Stand in Birchwil']],
    x: 'NADP 1: thrust reduction at or above 800 ft, V2 + 10 to 20 kt with take-off flaps and slats up to 3,000 ft, then accelerate and clean up. Relief close to the aerodrome.',
    q: { q: 'In NADP 1, when are flaps and slats retracted?', a: ['From 3,000 ft, while accelerating', 'At 800 ft', 'With the thrust reduction', 'At 1,500 ft'], c: 0, why: 'NADP 1 trades speed for height: the flaps stay in take-off setting up to 3,000 ft.' } },
  { t: 'NADP 2', s: 'Speed first, height later',
    set: { mode: 'dep', proc: '2', view: 'side' }, labels: ['Lower the nose', 'Climb thrust', 'Flaps and slats up', 'NADP 2'],
    b: `<p><b>NADP 2</b> protects people <b>further away</b>. At 800 ft or above lower the nose, accelerate towards the zero-flap speed V<sub>ZF</sub> and retract flaps and slats on schedule. Reduce the thrust with the <b>first flap or slat retraction</b> or when V<sub>ZF</sub> is reached.</p><p>Clean, the aircraft climbs better. It keeps V<sub>ZF</sub> + 10 to 20 kt to 3,000 ft.</p>`,
    acts: [['ev:acc', 'Accelerate'], ['ev:cut', 'First flap retraction'], ['ev:clean', 'Clean'], ['mic:moos', 'Stand in Moosegg']],
    x: 'NADP 2: at or above 800 ft reduce pitch, accelerate to VZF and retract flaps and slats; reduce thrust with the first retraction or at VZF; VZF + 10 to 20 kt to 3,000 ft. Relief further from the aerodrome.',
    q: { q: 'What happens first at 800 ft in NADP 2?', a: ['Pitch is reduced and the aircraft accelerates', 'The climb continues at V2 + 15 with take-off flaps', 'The aircraft levels off', 'The gear is retracted'], c: 0, why: 'NADP 2 accelerates and cleans up early, with a positive rate of climb all the time.' } },
  { t: 'Both at once', s: 'Who is higher, and where?',
    set: { mode: 'dep', proc: 'both', map: 'diff', view: 'side' }, labels: ['NADP 1', 'NADP 2', 'Birchwil', 'Moosegg'],
    b: `<p>Two A321neo take off together. After 800 ft <b>NADP 1</b> climbs steeply and soon flies higher. <b>NADP 2</b> stays lower at first, but it is faster and clean, and beyond about 17 km it is the higher one.</p>
<ul><li>Pink ground: quieter with NADP 1. Blue ground: quieter with NADP 2.</li><li>The gain is a few dB, not silence.</li></ul>`,
    acts: [['map:diff', 'Difference'], ['map:a', 'Carpet NADP 1'], ['map:b', 'Carpet NADP 2'], ['view:top', 'From above']],
    x: 'NADP 1 is higher and quieter close in; NADP 2 is lower at first, then faster, cleaner and higher, so quieter further out. NADP 2 usually burns less fuel.',
    q: { q: 'Compared with NADP 2, an aircraft flying NADP 1 is …', a: ['higher and slower close to the airport', 'lower and faster close to the airport', 'higher and faster at every distance', 'louder close to the airport'], c: 0, why: 'NADP 1 holds V2 + 10 to 20 kt and puts the thrust into height.' } },
  { t: 'Which village needs help?', s: 'Choose the procedure',
    set: { mode: 'dep', proc: 'both', map: 'diff', view: 'over', t: 285, play: 0 }, labels: ['Birchwil', 'Moosegg'],
    b: `<p>The airport or the State names the noise-sensitive area. If it lies close to the runway end, as Birchwil does, NADP 1 helps. If it lies far out, as Moosegg does, NADP 2 helps.</p>
<ul><li>Compare the two bars in each village.</li><li>Birchwil gains about 2 dB with NADP 1, Moosegg about 2 dB with NADP 2.</li></ul>`,
    acts: [['proc:1', 'NADP 1'], ['proc:2', 'NADP 2'], ['proc:both', 'Both'], ['tab:dep', 'Levels in numbers']],
    x: 'Sensitive area close to the aerodrome: NADP 1. Sensitive area further away: NADP 2.',
    q: { q: 'The noise-sensitive area starts 20 km after take-off. Which procedure fits?', a: ['NADP 2', 'NADP 1', 'Neither: thrust stays at take-off power', 'Both give the same result'], c: 0, why: 'Far out the clean and faster aircraft of NADP 2 is higher and gone sooner.' } },
  { t: 'Thrust and take-off', s: 'Full or reduced thrust',
    set: { mode: 'dep', proc: '1', thr: 'flex', view: 'over', t: 285, play: 0 }, labels: ['Birchwil', 'Hofmatt'],
    b: `<p>Most take-offs use <b>reduced thrust</b> to save the engines. It is quieter beside the runway, but the aircraft is lower over the first village. With <b>full thrust</b> it is the other way round.</p>
<ul><li>Switch between the two and compare Hofmatt beside the runway with Birchwil under the track.</li></ul>`,
    acts: [['thr:flex', 'Reduced thrust'], ['thr:toga', 'Full thrust']],
    x: 'Full take-off thrust gives more noise beside the runway and more height, so less noise, further along the track.',
    q: { q: 'Taking off with full instead of reduced thrust makes the village under the departure track, 6.5 km out, …', a: ['quieter, because the aircraft is higher when it passes', 'louder, because the engines are louder all the way', 'the same', 'quieter, because the aircraft flies slower'], c: 0, why: 'After the thrust reduction both climb with the same climb thrust, but the full-thrust aircraft is already higher.' } },
  { t: 'Routes around villages', s: 'Noise preferential routes and turns',
    set: { mode: 'dep', proc: '2', route: 'npr', view: 'top', mic: 'moos' }, labels: ['Moosegg', 'NADP 2'],
    b: `<p>The best way to spare a village is not to fly over it. A <b>noise preferential route</b> turns away before Moosegg. That saves far more than any climb profile.</p>
<ul><li>No turn below <b>500 ft</b> above the aerodrome.</li><li>Bank after take-off limited to <b>15°</b>, unless speed allows more.</li><li>No turn at the same moment as a thrust reduction.</li></ul>`,
    acts: [['route:str', 'Straight ahead'], ['route:npr', 'Preferential route'], ['view:top', 'From above'], ['view:chase', 'Behind']],
    x: 'Noise abatement turns after take-off: not below 500 ft (150 m), bank not more than 15° without extra speed margin, and not together with a power reduction.',
    q: { q: 'Turns for noise abatement after take-off should not start below …', a: ['500 ft', '200 ft', '1,000 ft', '3,000 ft'], c: 0, why: '500 ft (150 m) above terrain and obstacles under the flight path.' } },
  { t: 'Safety comes first', s: 'When not to fly it',
    set: { mode: 'dep', proc: '1', view: 'chase' }, labels: ['NADP 1'],
    b: `<p>Noise abatement never outranks safety. Do not fly the procedure with an <b>engine failure</b> or another loss of performance, or when <b>windshear</b> is reported or suspected. Obstacle clearance has priority too. The commander decides.</p><p>A quieter runway is also no reason to accept bad conditions. Noise shall not decide the runway if:</p>
<ul><li>crosswind with gusts exceeds <b>15 kt</b>, or tailwind with gusts exceeds <b>5 kt</b>;</li><li>the runway is not clear and dry: snow, slush, ice, water, oil or rubber;</li><li>the ceiling is below <b>500 ft</b> or the visibility below <b>1,900 m</b>;</li><li>windshear or thunderstorms affect the approach or departure.</li></ul>`,
    acts: [['view:chase', 'Behind'], ['tab:info', 'All limits']],
    x: 'Noise is not a deciding factor for the runway with crosswind over 15 kt or tailwind over 5 kt (gusts included), a runway not clear and dry, ceiling below 500 ft, visibility below 1,900 m, windshear or thunderstorms.',
    q: { q: 'Noise abatement shall not decide the runway in use when the tailwind component, gusts included, exceeds …', a: ['5 kt', '10 kt', '15 kt', '2 kt'], c: 0, why: 'Tailwind 5 kt, crosswind 15 kt, both with gusts.' } },
  { g: 'Arrival' },
  { t: 'Continuous descent', s: 'CDO against the stepped approach',
    set: { mode: 'arr', prof: 'both', map: 'diff', view: 'side', mic: 'hoch' }, labels: ['CDO', 'Stepped', 'Hochfeld'],
    b: `<p>Both aircraft land on runway 27. In a <b>continuous descent operation</b> (CDO) the aircraft stays high and comes down at idle or near idle, without levelling off. The other one steps down to 4,000 ft early and flies level for more than 5 NM.</p>
<ul><li>Pink ground: quieter with the continuous descent.</li><li>The gain lies far out, not on the last miles: there both fly the same glide path.</li></ul>`,
    acts: [['map:diff', 'Difference'], ['map:a', 'Carpet CDO'], ['map:b', 'Carpet stepped'], ['view:over', 'Overview']],
    x: 'CDO: descent with minimum thrust and low drag, ideally from the top of descent to the final approach. Higher for longer: less noise (about 1 to 5 dB), less fuel, fewer emissions.',
    q: { q: 'Where does a continuous descent reduce the noise compared with a stepped approach?', a: ['Further out, before the final approach', 'On the last 3 NM', 'Only beside the runway', 'Nowhere: it only saves fuel'], c: 0, why: 'On final both follow the same 3° path. Further out the CDO is higher and needs less thrust.' } },
  { t: 'Why level flight is loud', s: 'Low and with thrust',
    set: { mode: 'arr', prof: 'step', view: 'side', mic: 'hoch', t: 96 }, labels: ['Level at 4,000 ft', 'Glide path from below', 'Stepped'],
    b: `<p>In the descent gravity pulls the aircraft along and the engines run near idle. To fly <b>level</b>, thrust must balance the whole drag. The engines spool up while the aircraft is already low.</p>
<ul><li>Watch the thrust on the card when it levels off.</li><li>Stand in Hochfeld, 16 NM before the threshold, and compare.</li></ul>`,
    acts: [['ev:level', 'Level-off'], ['prof:cdo', 'Continuous descent'], ['prof:step', 'Stepped'], ['view:vill', 'Stand in Hochfeld']],
    x: 'A level segment costs thrust, fuel and noise. ATC helps with early distance-to-go information, so the crew can plan the descent.',
    q: { q: 'What helps the crew most to fly a continuous descent?', a: ['The distance to go from ATC', 'An early descent to the platform altitude', 'Gear down at the top of descent', 'A high speed on final'], c: 0, why: 'With track miles to touchdown the crew can judge the right moment to start down at idle.' } },
  { t: 'Low power, low drag', s: 'Gear and flaps as late as safe',
    set: { mode: 'arr', prof: 'cdo', cfg: 'late', view: 'chase', mic: 'riet' }, labels: ['Gear down', 'Landing flaps', 'CDO'],
    b: `<p>With <b>low power, low drag</b> the aircraft stays clean as long as is safe. Early gear and landing flaps are loud themselves, and their drag needs more thrust.</p>
<ul><li>Here the gear comes at about 2,000 ft and the landing flaps are set by 5 NM.</li><li>Extend everything early and look at Rietdorf, 9.5 NM out.</li><li>The approach must still be stable in time.</li></ul>`,
    acts: [['cfg:late', 'Late'], ['cfg:early', 'Early'], ['ev:gear', 'Gear down'], ['view:over', 'Overview']],
    x: 'No noise procedure may ask for a configuration other than the final landing configuration after the outer marker or 5 NM from the threshold, whichever is earlier.',
    q: { q: 'From which point at the latest must a noise abatement approach allow the final landing configuration?', a: ['Outer marker or 5 NM from the threshold, whichever is earlier', '1 NM from the threshold', '500 ft above the threshold', '10 NM from the threshold'], c: 0, why: 'After that point the crew must be free to be fully configured and stable.' } },
  { t: 'On the runway and at night', s: 'Reverse, displaced threshold, preferential runway',
    set: { mode: 'arr', prof: 'cdo', view: 'side', mic: 'erl', t: 440 }, labels: ['Erlenau', 'CDO'],
    b: `<p>Airports have more tools against noise: preferential runways, night curfews, noise charges and measuring stations. A <b>displaced threshold</b> lifts the approach path over the houses before the runway.</p>
<ul><li>Airports often ask for <b>idle reverse</b> at night. But a noise procedure must not forbid reverse thrust: if you need it to stop, use it.</li><li>The approach is not flown steeper than 3° for noise unless the operation is approved for it.</li></ul>`,
    acts: [['ev:thr', 'Threshold'], ['view:vill', 'Stand in Erlenau'], ['tab:info', 'All limits']],
    x: 'Noise abatement procedures shall not prohibit the use of reverse thrust on landing. "Idle reverse only" is a request that never outranks safety.',
    q: { q: 'The airport asks for idle reverse at night. The runway is wet and short for you. You …', a: ['use the reverse thrust you need', 'use idle reverse only', 'must divert', 'land without any reverse'], c: 0, why: 'Safety has priority. Noise abatement procedures shall not prohibit reverse thrust during landing.' } },
];
let LES = null, curLes = -1;
const lessonItems = LESSONS.filter(l => !l.g);
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'laerm', open: setupLesson, act, isActive }); }
function setupLesson(k) {
  curLes = k; if (k < 0) return;
  const s = lessonItems[k].set || {}; Object.assign(S, STD); if (S.sound) soundOn(false);
  for (const n of ['proc', 'cut', 'acc', 'thr', 'route', 'prof', 'cfg', 'map']) if (s[n] !== undefined) S[n] = s[n];
  S.cert = !!s.cert; setMode(s.mode, s.t || 0, s.view || 'over', s.mic);
  S.play = s.play !== 0; syncUi();
}
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
// Knöpfe in den Lektionen und im Menü. Nach einer Wahl läuft der Flug weiter; steht er am Anfang, beginnt er von vorn.
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 't') { setTime(+v); S.play = true; syncUi(); return; }
  if (k === 'view') { if (v === 'vill' && S.t > (peakT(RUNS[mainK()], S.mic) + 15)) { setTime(Math.max(0, peakT(RUNS[mainK()], S.mic) - 60)); S.play = true; } go(v); syncUi(); return; }
  if (k === 'snd') { soundOn(!S.sound); if (S.sound) { const p = peakT(RUNS[mainK()], S.mic); if (S.t > p) setTime(Math.max(0, p - 60)); S.play = true; } syncUi(); if (LES) LES.refresh(); return; }
  if (k === 'mic') { const m = NA.VIL[v].m; if (m !== S.mode) setMode(m, 0, 'vill', v); else S.mic = v; const p = peakT(RUNS[mainK()], v); setTime(Math.max(0, p - 60)); S.play = true; go('vill'); syncUi(); return; }
  if (k === 'ev') { const dep = /^(cut|acc|clean|end|lof)$/.test(v); if (dep !== (S.mode === 'dep')) { S.prof = 'cdo'; setMode(dep ? 'dep' : 'arr', 0, 'chase'); }
    if (v === 'level' && S.prof === 'cdo') { S.prof = 'step'; recompute(); }
    const e = NA.evOf(RUNS[mainK()].R, v); if (e) { setTime(Math.max(0, e.t - (S.view === 'chase' ? 8 : 4))); if (S.view === 'vill' || S.view === 'cert') go('chase'); S.play = true; } syncUi(); return; }
  if (k === 'map') { S.map = v; if (S.t < RUNS.T * 0.35) S.play = true; changed(); syncUi(); return; }
  const nu = /^(cut|acc|m)$/.test(k); S[k] = nu ? +v : v;
  if (k === 'cut' || k === 'acc') S.proc = 'own';
  if ((k === 'proc' || k === 'prof') && v === 'both') S.map = 'diff';
  const f = S.t / RUNS.T; if (/^(prof|cfg)$/.test(k) && S.mode !== 'arr') setMode('arr', 0, S.view); else if (!/^(prof|cfg)$/.test(k) && S.mode !== 'dep') setMode('dep', 0, S.view); else recompute();
  if (f < 0.35 || (f > 0.98 && S.view !== 'over' && S.view !== 'top')) { const g0 = k === 'cfg' && NA.evOf(RUNS[mainK()].R, 'gear'); setTime(g0 ? g0.t - 20 : 0); S.play = true; }
  if (S.view === 'cert') go('over');
  buildViews(); syncUi();
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'view') return S.view === v; if (k === 'mic') return S.mic === v && S.view === 'vill'; if (k === 'snd') return S.sound;
  if (k === 'cut' || k === 'acc') return S.proc === 'own' && S[k] === +v;
  if (k === 'proc' || k === 'thr' || k === 'route') return S.mode === 'dep' && S[k] === v;
  if (k === 'prof' || k === 'cfg') return S.mode === 'arr' && S[k] === v;
  return k === 'map' && S.map === v;
}
