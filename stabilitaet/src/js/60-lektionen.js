// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Achse oder Eigenform, Auslegung und Ansicht ein
// (alles andere zurück auf die E195-E2). Inhalt nach EASA-Lernzielen 081.07 (Stability: static and dynamic longitudinal,
// directional and lateral stability, neutral point, static margin, CG limits, stick force per g, phugoid, short period,
// roll, spiral and Dutch roll, yaw damper) und 081.08.03 (Control: effect of CG on controllability).
const LESSONS = [
  { g: 'Static stability' },
  { t: 'Stable, neutral, unstable', s: 'Static and dynamic stability',
    set: { mode: 'static', axis: 'pitch', view: 'side' },
    b: `<p>Stability describes what an aircraft does <b>after a disturbance</b>, for example a gust, with the controls left alone.</p>
<p>Here the E195-E2 is held at its centre of gravity like a model in a wind tunnel and pitched 5° nose up. The green arc is the moment that turns it back.</p>
<ul><li><b>Static stability</b> is the <b>first tendency</b>: a moment back (positive), no moment (neutral), or a moment further away (negative, unstable). Think of a ball in a bowl, on a flat table, on top of a dome.</li><li><b>Dynamic stability</b> is what happens <b>over time</b>: the motion dies out (positive), keeps its size (neutral) or grows (negative).</li><li>Try the centre of gravity on and behind the neutral point.</li></ul>`,
    acts: [['kick', 'Disturb again'], ['cg:46', 'CG at the neutral point'], ['cg:52', 'CG behind it'], ['cg:25', 'Back to 25 % MAC']],
    x: 'Static stability = the initial tendency after a disturbance. Dynamic stability = the motion over time. Positive static stability is needed for positive dynamic stability, but it does not guarantee it.',
    q: { q: 'After a disturbance an aircraft swings back and forth with increasing amplitude. It is …', a: ['statically stable and dynamically unstable', 'statically unstable and dynamically stable', 'statically and dynamically stable', 'statically and dynamically neutral'], c: 0, why: 'It swings back each time, so there is a restoring moment (statically stable), but it overshoots more and more (dynamically unstable).' } },
  { t: 'Centre of gravity ahead of the neutral point', s: 'Longitudinal static stability',
    set: { mode: 'static', axis: 'pitch', view: 'side' },
    b: `<p>When the angle of attack rises, the whole aircraft makes extra lift. This extra lift acts at one point: the <b>neutral point</b> (violet). If the <b>centre of gravity</b> (black and white ball) lies <b>ahead</b> of it, the extra lift acts behind the CG and pitches the nose back down.</p>
<ul><li>The distance between CG and neutral point is the <b>static margin</b>, given in % of the mean aerodynamic chord (MAC). The bar above the fuselage shows it.</li><li>Move the CG aft: the static margin shrinks, the restoring moment gets weaker and the aircraft swings back more slowly.</li><li>CG <b>on</b> the neutral point: neutral. Behind it: unstable.</li></ul>`,
    acts: [['cg:10', 'Forward limit'], ['cg:37', 'Aft limit'], ['cg:46', 'At the neutral point'], ['cg:52', 'Behind it'], ['view:cg', 'Zoom to CG and neutral point']],
    x: 'Longitudinal static stability needs the CG ahead of the neutral point. Static margin = distance from the CG to the neutral point. CG on the neutral point: neutral stability; behind it: unstable.',
    q: { q: 'What is the static margin?', a: ['The distance between the centre of gravity and the neutral point', 'The distance between the centre of pressure and the centre of gravity', 'The distance between the forward and the aft CG limit', 'The distance between the aerodynamic centres of wing and tailplane'], c: 0, why: 'The static margin is measured from the CG to the neutral point, usually in % MAC. The larger it is, the more stable the aircraft.' } },
  { t: 'The pitching moment curve', s: 'C<sub>m</sub> against angle of attack',
    set: { mode: 'static', axis: 'pitch', view: 'side', tab: 'static' },
    b: `<p>The chart in the Static tab shows the pitching moment coefficient C<sub>m</sub> against the angle of attack. Stable means the line <b>slopes down</b>: more angle of attack gives a nose-down moment, less gives nose-up.</p>
<ul><li>The steeper the slope, the stronger the stability. The slope is proportional to the static margin.</li><li>Where the line crosses C<sub>m</sub> = 0 the aircraft is in trim.</li><li>CG on the neutral point: the line is flat. Behind it: the slope is positive.</li></ul>`,
    acts: [['tab:static', 'Show the chart'], ['cg:10', 'Forward CG'], ['cg:37', 'Aft CG'], ['cg:46', 'Neutral point']],
    x: 'Positive longitudinal static stability: dCm/dα is negative. Moving the CG aft makes the slope less negative; with the CG on the neutral point the slope is zero.',
    q: { q: 'For an aircraft with positive static longitudinal stability, the slope of the C<sub>m</sub>–α curve is …', a: ['negative', 'positive', 'zero', 'positive at low and negative at high angles of attack'], c: 0, why: 'An increase of angle of attack must produce a nose-down (negative) pitching moment.' } },
  { t: 'The tailplane makes the neutral point', s: 'Wing, fuselage and tail',
    set: { mode: 'static', axis: 'pitch', view: 'side' },
    b: `<p>Wing and fuselage alone have their neutral point (aerodynamic centre) at about <b>18 % MAC</b> in this model: almost no useful CG range would be stable. The <b>horizontal stabiliser</b> moves the neutral point aft.</p>
<ul><li>A bigger tailplane, or a longer tail arm: neutral point further aft, wider CG range.</li><li>A smaller tailplane: the neutral point moves forward. With the CG at 25 % MAC the aircraft becomes unstable.</li><li>Downwash from the wing reduces the angle of attack change at the tail, and with it the tailplane's effect. The fuselage ahead of the wing is destabilising.</li></ul>`,
    acts: [['tail:150', 'Tailplane 150 %'], ['tail:50', 'Tailplane 50 %'], ['tail:20', 'Tailplane 20 %'], ['tail:100', 'Back to normal']],
    x: 'The horizontal stabiliser is the main contributor to longitudinal static stability: it moves the neutral point aft. Larger tail volume (area × arm) → neutral point further aft. Downwash reduces its contribution.',
    q: { q: 'Which change moves the neutral point aft?', a: ['A larger horizontal stabiliser', 'Moving the centre of gravity aft', 'A longer fuselage ahead of the wing', 'More downwash at the tailplane'], c: 0, why: 'More tail area or a longer arm adds stabilising lift behind the CG. The CG position does not move the neutral point; more fuselage ahead of the wing and more downwash move it forward.' } },
  { t: 'Forward and aft CG limits', s: 'Stability against controllability',
    set: { mode: 'static', axis: 'pitch', view: 'side', cg: 10 },
    b: `<p>Why not put the CG as far forward as possible? Very stable also means <b>hard to control</b>: large stick forces and a lot of elevator to change the attitude.</p>
<ul><li><b>Forward limit</b>: elevator authority (rotation at take-off, the flare at landing with flaps out) and stick forces. A forward CG also needs more tail down-force: more trim drag, a higher stall speed, more fuel.</li><li><b>Aft limit</b>: a minimum static margin and enough <b>stick force per g</b>. An aft CG gives lighter forces, less trim drag and a lower stall speed, but it is easier to over-control.</li><li>The stick force per g falls to zero at the <b>manoeuvre point</b>, a little behind the neutral point.</li></ul>`,
    acts: [['cg:10', 'Forward limit, 10 %'], ['cg:37', 'Aft limit, 37 %'], ['kick', 'Disturb'], ['tab:static', 'Pitching moment chart']],
    x: 'Forward CG: more stable, heavier stick forces, more elevator needed, higher stall speed, more trim drag. Aft CG: less stable, lighter forces, lower stick force per g, less trim drag. Forward limit: elevator authority. Aft limit: stability and stick force per g.',
    q: { q: 'Moving the CG aft, within the limits, …', a: ['decreases the stick force per g', 'increases the stall speed', 'increases the longitudinal static stability', 'increases the trim drag'], c: 0, why: 'With an aft CG the static margin is smaller: less force is needed to pull g. Stall speed and trim drag decrease, because the tail needs less down-force.' } },
  { t: 'Directional stability: the fin', s: 'The weathercock effect',
    set: { mode: 'static', axis: 'yaw', view: 'above' },
    b: `<p>Now the aircraft can only yaw. A gust swings the nose 8° to the right. The air now meets the fin from the side: the fin makes a side force (green) far behind the CG and turns the nose back into the wind, like a <b>weathercock</b>.</p>
<ul><li>The fuselage ahead of the CG works the other way (orange): it is destabilising.</li><li>Make the fin smaller: weaker, slower return. Below about 30 % the fuselage wins: unstable.</li><li>Sweepback adds a little directional stability. A dorsal fin keeps the fin working at large sideslip angles.</li></ul>`,
    acts: [['fin:160', 'Fin 160 %'], ['fin:60', 'Fin 60 %'], ['fin:25', 'Fin 25 %'], ['fin:100', 'Back to normal']],
    x: 'Directional (weathercock) stability: about the normal (yaw) axis, mainly from the fin behind the CG. Fin, sweepback and dorsal fin add to it; the fuselage ahead of the CG reduces it. A forward CG improves it (longer fin arm).',
    q: { q: 'Directional static stability is mainly provided by …', a: ['the vertical fin', 'the dihedral of the wing', 'the horizontal stabiliser', 'the ailerons'], c: 0, why: 'In a sideslip the fin, far behind the CG, makes a side force that yaws the nose back into the relative wind.' } },
  { t: 'Lateral stability: the dihedral effect', s: 'Sideslip rolls the wings level',
    set: { mode: 'static', axis: 'roll', view: 'front' },
    b: `<p>A gust drops the right wing by 15°. The lift now tilts to the right, so the aircraft <b>slips toward the low wing</b>: the relative wind (blue) comes partly from the right.</p>
<p>Because of the dihedral, the low wing meets this sideslip at a larger angle of attack: more lift on the low wing, less on the high wing. The aircraft rolls back toward wings level.</p>
<ul><li>Lateral static stability is the rolling moment away from the sideslip: the <b>dihedral effect</b>. Without sideslip it does nothing.</li><li>Set anhedral and a straight wing: now the aircraft rolls further.</li></ul>`,
    acts: [['dih:10', 'Dihedral 10°'], ['dih:6', 'Dihedral 6° (E2)'], ['dih:-4', 'Anhedral −4°'], ['sweep:0', 'Straight wing']],
    x: 'Lateral static stability = dihedral effect: a sideslip produces a rolling moment away from the sideslip, raising the low wing. It needs a sideslip; there is no restoring moment from the bank angle itself.',
    q: { q: 'An aircraft with positive lateral static stability is banked and slips toward the lower wing. The resulting rolling moment …', a: ['raises the lower wing', 'lowers the lower wing further', 'is zero until the pilot uses the ailerons', 'yaws the nose away from the lower wing'], c: 0, why: 'The dihedral effect turns the sideslip into a rolling moment that lifts the wing on the side the air comes from.' } },
  { t: 'What adds to the dihedral effect', s: 'Dihedral, sweep, wing position, fin',
    set: { mode: 'static', axis: 'roll', view: 'front', tab: 'static' },
    b: `<p>The bar chart in the Static tab adds up the parts of the dihedral effect for the settings you choose. The sketch shows the aircraft from ahead.</p>
<ul><li><b>Dihedral</b>: the classic part.</li><li><b>Sweepback</b>: in a sideslip the wing toward the wind is less swept and makes more lift. A strong effect, and stronger at high C<sub>L</sub> (low speed).</li><li><b>High wing</b>: the crossflow around the fuselage adds to it; a <b>low wing</b> takes some away. So high-wing jets often have anhedral, and low-wing aircraft more dihedral.</li><li>A tall <b>fin</b> above the roll axis adds a little.</li></ul>`,
    acts: [['wing:high', 'High wing'], ['wing:low', 'Low wing (E2)'], ['sweep:35', 'Sweep 35°'], ['sweep:0', 'Straight wing']],
    x: 'Dihedral effect: dihedral (+), sweepback (+, more at high CL), high wing (+), tall fin (+); low wing (−), anhedral (−). Swept high-wing transport aircraft use anhedral to avoid too much of it.',
    q: { q: 'Which combination gives the strongest lateral static stability?', a: ['High wing with sweepback', 'Low wing with no sweep', 'Low wing with anhedral', 'High wing with anhedral and no sweep'], c: 0, why: 'A high wing and sweepback both add to the dihedral effect.' } },

  { g: 'Longitudinal dynamic stability' },
  { t: 'The short period oscillation', s: 'Angle of attack, a few seconds',
    set: { mode: 'modes', run: 'short', view: 'side' },
    b: `<p>Now the aircraft flies free, hands off. A gust pitches the nose up 3°. The aircraft pitches back within a few seconds, overshoots a little, and is settled: the <b>short period oscillation</b>.</p>
<p>Angle of attack and pitch attitude change, the speed hardly changes. The trail is 12 seconds of flight; the chart in the Modes tab shows the values.</p>
<ul><li>Period about 6 s, heavily damped: after one swing it has almost gone.</li><li>At high altitude the air is thin: less aerodynamic damping. Compare FL 100.</li><li>Do not chase it with the stick: the motion is so quick that pilot inputs can make it worse (pilot-induced oscillation). Hold the controls still.</li></ul>`,
    acts: [['kick', 'Disturb again'], ['fc:low', 'FL 100 · 250 kt'], ['fc:cruise', 'FL 350 · M 0.78']],
    x: 'Short period oscillation: angle of attack and pitch attitude, nearly constant speed, period of a few seconds, heavily damped. Pilot inputs can turn it into a PIO: release or freeze the controls.',
    q: { q: 'During the short period oscillation, which quantity stays nearly constant?', a: ['Airspeed', 'Angle of attack', 'Pitch attitude', 'Load factor'], c: 0, why: 'The motion is too quick for the speed to change: only angle of attack, pitch attitude and load factor vary.' } },
  { t: 'Centre of gravity and the short period', s: 'No static stability, no dynamic stability',
    set: { mode: 'modes', run: 'short', view: 'side', cg: 37 },
    b: `<p>With an aft CG the restoring moment is weaker: the short period becomes slower and softer, and the stick forces lighter.</p>
<ul><li>CG on the neutral point: no restoring moment. The angle of attack only creeps back with the help of damping and the speed change.</li><li>CG behind the neutral point: the angle of attack keeps growing. An aircraft that is statically unstable cannot be dynamically stable. The model stops where the pilot would have to take over.</li></ul>`,
    acts: [['cg:25', 'CG 25 %'], ['cg:37', 'Aft limit'], ['cg:46', 'Neutral point'], ['cg:52', 'Behind it']],
    x: 'Without static stability there is no dynamic stability. Aft CG: lower short-period frequency, weaker response, lighter stick forces. CG behind the neutral point: divergence.',
    q: { q: 'The CG is behind the neutral point. After a small pitch-up disturbance, hands off, the aircraft will …', a: ['pitch up further', 'return to the trimmed angle of attack with a damped oscillation', 'oscillate with constant amplitude', 'return without any oscillation'], c: 0, why: 'With the CG behind the neutral point the extra lift acts ahead of the CG: the moment pitches the nose further up (static instability, divergence).' } },
  { t: 'The phugoid', s: 'Speed and height, about two minutes',
    set: { mode: 'modes', run: 'phugoid', view: 'side' },
    b: `<p>The aircraft is 15 kt too slow, hands off. Less lift: it descends and gains speed, then it has too much lift, climbs and slows down again. Speed and height swap back and forth: the <b>phugoid</b> (long period oscillation).</p>
<p>The trail shows 4 minutes of flight, shortened along the path. The height changes, over 1,000 ft from top to bottom, are drawn 1 : 10.</p>
<ul><li>The angle of attack stays almost constant; pitch attitude, speed and height change slowly.</li><li>Period about 2 minutes at FL 350. It grows with the true airspeed (roughly T ≈ 0.45 × TAS in m/s).</li><li>Damping is weak (it comes from the drag), but the motion is so slow that the pilot corrects it easily, and autopilot and autothrust hold it anyway.</li></ul>`,
    acts: [['t:0', 'Slow and high'], ['t:60', 'Fast and low'], ['t:118', 'Slow and high again'], ['fc:low', 'FL 100']],
    x: 'Phugoid: long period (about 1 to 2 minutes), exchange of speed and height at nearly constant angle of attack, lightly damped, easily controlled by the pilot. The period increases with speed.',
    q: { q: 'Which statement about the phugoid is correct?', a: ['Speed and altitude change while the angle of attack remains nearly constant', 'The angle of attack changes quickly at almost constant speed', 'It is a combined rolling and yawing oscillation', 'Its period is a few seconds and it is heavily damped'], c: 0, why: 'The phugoid is the slow exchange of kinetic and potential energy. The angle of attack hardly changes.' } },

  { g: 'Lateral dynamic stability' },
  { t: 'Roll subsidence', s: 'Roll damping and the bank angle',
    set: { mode: 'modes', run: 'roll', view: 'behind' },
    b: `<p>A 3° aileron input for 3 seconds. The roll rate builds up quickly and then stays constant: the down-going wing meets the air at a larger angle of attack and makes more lift, the up-going wing less. This <b>roll damping</b> stops the roll rate from growing.</p>
<p>When the ailerons return to neutral, the roll stops within about a second. The green and red trails are the wingtips.</p>
<ul><li>The roll mode is <b>non-oscillatory</b> and heavily damped. Time constant here about 1 s.</li><li>The bank angle stays: no moment depends on the bank angle itself (neutral). Only the sideslip that follows brings in the dihedral effect, slowly.</li><li>Higher up, thinner air: the roll rate settles more slowly. Compare FL 100.</li></ul>`,
    acts: [['kick', 'Again'], ['fc:low', 'FL 100'], ['fc:cruise', 'FL 350']],
    x: 'Roll mode (roll subsidence): heavily damped and non-oscillatory. Roll damping comes from the larger angle of attack on the down-going wing. The bank angle itself has neutral stability.',
    q: { q: 'Roll damping is caused by …', a: ['the increase of angle of attack on the down-going wing', 'the dihedral effect in a sideslip', 'the fin in a sideslip', 'the yaw damper'], c: 0, why: 'The down-going wing meets the relative wind at a larger angle of attack and makes more lift, which opposes the roll.' } },
  { t: 'The spiral mode', s: 'Fin against dihedral effect',
    set: { mode: 'modes', run: 'spiral', view: 'chase' },
    b: `<p>Hands off at 10° bank. The bank makes the aircraft turn; the fin keeps the nose in the turn while the dihedral effect tries to level the wings. The E195-E2 in this model is almost neutral: after two minutes it still has about 10° of bank and has turned through some 50°.</p>
<ul><li>Big fin and little dihedral effect: the fin wins. Bank and turn tighten, the nose drops, the speed rises: a <b>spiral dive</b> (spiral instability).</li><li>Small fin and strong dihedral effect: the wings come back level (spirally stable).</li><li>The spiral mode is slow, tens of seconds: easy to correct when the pilot can see it, dangerous in cloud without instruments.</li></ul>`,
    acts: [['spiral:div', 'Big fin, no dihedral'], ['spiral:stab', 'Small fin, big dihedral'], ['spiral:e2', 'Back to the E2']],
    x: 'Spiral instability: strong directional stability with weak lateral stability. Slow and non-oscillatory; bank, turn rate and speed increase in a descending spiral. Most aircraft are slightly spirally unstable.',
    q: { q: 'Spiral instability is likely when …', a: ['directional stability is strong and lateral stability is weak', 'lateral stability is strong and directional stability is weak', 'both lateral and directional stability are strong', 'the CG is behind the neutral point'], c: 0, why: 'A strong fin keeps yawing the nose into the turn faster than the weak dihedral effect can level the wings.' } },
  { t: 'The Dutch roll', s: 'Yaw and roll together',
    set: { mode: 'modes', run: 'dutch', view: 'chase' },
    b: `<p>A short rudder doublet, then hands off. The nose swings left and right, and with each yaw the aircraft also rolls: the wingtip trails go up and down. This is the <b>Dutch roll</b>, an oscillation in yaw and roll together.</p>
<p>Each yaw makes a sideslip; the dihedral effect rolls the aircraft away from it, the fin yaws it back past the centre, and so on.</p>
<ul><li>Period here about 5 to 6 s, damping weak at FL 350 without the yaw damper.</li><li>The roll lags behind the yaw. On swept-wing aircraft the roll is large compared with the yaw.</li><li>Strong dihedral effect and a small fin make it worse; a bigger fin and a lower level help.</li></ul>`,
    acts: [['kick', 'Again'], ['dih:10', 'More dihedral'], ['fin:150', 'Bigger fin'], ['fc:low', 'FL 100']],
    x: 'Dutch roll: oscillation in yaw and roll, period of a few seconds. Likely when lateral stability (dihedral effect) is strong compared with directional stability. Worse at high altitude and with sweepback. Damped by the yaw damper.',
    q: { q: 'The tendency to Dutch roll increases when …', a: ['lateral stability is strong compared with directional stability', 'directional stability is strong compared with lateral stability', 'the CG moves forward', 'the aircraft descends to a lower altitude'], c: 0, why: 'Strong dihedral effect turns each yaw into a large roll, while a weak fin damps the yaw only a little.' } },
  { t: 'The yaw damper', s: 'Rudder against the yaw rate',
    set: { mode: 'modes', run: 'dutch', view: 'chase', yd: true },
    b: `<p>The yaw damper senses the yaw rate and moves the rudder against it. The same rudder doublet now dies out after about one swing.</p>
<ul><li>A <b>washout</b> filter lets the yaw damper ignore a steady yaw rate, so it does not fight a turn.</li><li>Switch it off and on and compare the damping ratio ζ in the table of the Modes tab.</li><li>If the yaw damper fails at high altitude, follow the QRH: usually descend and slow down. Damp a Dutch roll with small, careful aileron inputs rather than the rudder.</li></ul>`,
    acts: [['yd:1', 'Yaw damper on'], ['yd:0', 'Yaw damper off'], ['kick', 'Again']],
    x: 'The yaw damper uses the rudder to damp the Dutch roll; the washout keeps it from opposing steady turns. Yaw damper inoperative: observe the limits in the QRH or AFM; damp with ailerons, not rudder.',
    q: { q: 'What is the purpose of the washout in a yaw damper?', a: ['It stops the yaw damper from opposing a steady turn', 'It removes the Dutch roll completely', 'It increases the rudder travel at high speed', 'It keeps the wings level'], c: 0, why: 'The washout filters out a constant yaw rate, as in a turn, so the rudder only reacts to the oscillation.' } },
  { t: 'Spiral or Dutch roll: a compromise', s: 'Fin size and dihedral effect',
    set: { mode: 'modes', run: 'dutch', view: 'chase' },
    b: `<p>The designer cannot have everything. A strong dihedral effect makes the spiral mode stable but the Dutch roll worse. A big fin damps the Dutch roll but makes the spiral mode unstable.</p>
<ul><li>Look at the table in the Modes tab while you change fin and dihedral.</li><li>Airliners choose a slightly unstable spiral mode, which the pilot or the autopilot corrects easily, and a yaw damper for the Dutch roll.</li></ul>`,
    acts: [['spiral:div', 'Big fin, no dihedral'], ['spiral:stab', 'Small fin, big dihedral'], ['spiral:e2', 'Back to the E2'], ['run:spiral', 'Fly the spiral']],
    x: 'More dihedral effect: spiral mode more stable, Dutch roll less damped. Bigger fin: Dutch roll better damped, spiral mode less stable. Compromise: slight spiral instability plus a yaw damper.',
    q: { q: 'A larger fin will …', a: ['improve Dutch roll damping but reduce spiral stability', 'improve spiral stability but reduce Dutch roll damping', 'improve both spiral stability and Dutch roll damping', 'have no effect on the lateral modes'], c: 0, why: 'More directional stability damps the yaw of the Dutch roll, but it also keeps the nose turning in a bank, which feeds the spiral.' } },
  { t: 'Stability at high altitude', s: 'Less aerodynamic damping',
    set: { mode: 'modes', run: 'dutch', view: 'chase', fc: 'cruise' },
    b: `<p>At FL 350 with M 0.78 and at FL 100 with 250 kt the indicated airspeed is similar, so the forces that hold the aircraft are similar. But up high the true airspeed is much higher and the air much thinner: the damping moments, which depend on the rotation compared with the TAS, are weaker.</p>
<ul><li>Compare the table at both levels: Dutch roll and short period are less damped at FL 350, and the roll rate settles more slowly.</li><li>The phugoid period is longer up high, because the TAS is higher.</li></ul>`,
    acts: [['fc:cruise', 'FL 350'], ['fc:low', 'FL 100'], ['run:dutch', 'Dutch roll'], ['run:short', 'Short period']],
    x: 'Higher altitude at the same IAS: less aerodynamic damping. Dutch roll and short period are less damped, the roll response is slower, the phugoid period is longer (higher TAS).',
    q: { q: 'Climbing at constant IAS to a higher altitude, the damping of the Dutch roll …', a: ['decreases', 'increases', 'stays the same', 'first increases, then decreases'], c: 0, why: 'The air is thinner and the TAS higher: the aerodynamic damping moments are smaller compared with the inertia.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() {
  // Lektionen «Schritt für Schritt» im gemeinsamen Rahmen: Liste mit Fortschritt, Schritte, Back/Next
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'stabilitaet', open: setupLesson, act, isActive });
}
const CFG_KEYS = ['cg', 'tail', 'fin', 'dih', 'sweep', 'wing', 'yd', 'fc'];
// stellt das Modell für Lektion k ein (die Anzeige macht Rahmen.lessons)
function setupLesson(k) {
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  for (const n of CFG_KEYS) S[n] = s[n] !== undefined ? s[n] : CFG0[n];
  if (s.axis) S.axis = s.axis;
  if (s.run) S.run = s.run;
  setMode(s.mode, s.view);
  if (s.tab) Rahmen.show(s.tab);
  S.play = true; syncUi();
}
// Lektion von aussen öffnen (Prüfroboter); k < 0 zeigt die Liste
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
window.__stab = { openLesson, S, get SIM() { return SIM; }, get MD() { return MD; }, get STN() { return STN; } };
const PRESET = { div: { fin: 140, dih: 0 }, stab: { fin: 60, dih: 10 }, e2: { fin: CFG0.fin, dih: CFG0.dih } };
// Knöpfe in den Lektionen: «tab:…», «view:…», «t:…», «kick», «axis:…», «run:…», «spiral:…» oder «Wert:…»
function act(g) {
  const i = g.indexOf(':'), k = i < 0 ? g : g.slice(0, i), v = i < 0 ? '' : g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 't') { S.play = false; setTime(+v); syncUi(); return; }
  if (k === 'kick') { setTime(0); S.play = true; syncUi(); return; }
  if (k === 'axis') { S.axis = v; setMode('static'); S.play = true; syncUi(); return; }
  if (k === 'run') { S.run = v; setMode('modes'); S.play = true; syncUi(); return; }
  if (k === 'spiral') { Object.assign(S, PRESET[v]); rebuild(); S.play = true; syncUi(); return; }
  if (k === 'wing' || k === 'fc') S[k] = v; else if (k === 'yd') S.yd = v === '1'; else S[k] = +v;
  rebuild(); S.play = true; syncUi();
}
function isActive(g) {
  const i = g.indexOf(':'), k = i < 0 ? g : g.slice(0, i), v = i < 0 ? '' : g.slice(i + 1);
  if (k === 'kick' || k === 't' || k === 'tab') return false;
  if (k === 'view') return S.view === v;
  if (k === 'axis') return S.mode === 'static' && S.axis === v;
  if (k === 'run') return S.mode === 'modes' && S.run === v;
  if (k === 'spiral') return S.fin === PRESET[v].fin && S.dih === PRESET[v].dih;
  if (k === 'yd') return S.yd === (v === '1');
  if (k === 'wing' || k === 'fc') return S[k] === v;
  return S[k] === +v;
}
