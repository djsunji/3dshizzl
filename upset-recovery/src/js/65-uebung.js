// Übung: immer neue Lagen zum Erkennen (Ansage und erster Griff), danach fliegt der Pilot die Lage ab. Dazu Prüfungsfragen.
const PR = { on: false, kind: 'att', st: null, a1: '', a2: '', n: 0, ok: 0, qi: 0, qa: -1, qn: 0, qok: 0, ord: [] };
const ACTS = [['push', 'Push forward'], ['pull', 'Raise the nose'], ['left', 'Roll left'], ['right', 'Roll right'], ['none', 'Keep it, monitor']];
function prNew() { PR.st = randomState(Math.random); PR.a1 = PR.a2 = ''; PR.on = true; S.show = ''; S.ini = PR.st.ini; S.mode = 'fly'; S.who = 'pose'; S.scn = 'free'; S.pose = '_pr'; POSES._pr = PR.st.ini; pose('_pr'); prDraw(); }
function prWhy() {
  const s = PR.st, i = s.ini, p = Math.round(i.gam + i.aoa), b = Math.round(Math.abs(i.bank)), sd = i.bank > 0 ? 'right' : 'left', V_ = Math.round(i.kt), th = degS(cur().th);
  if (s.k === 'high') return `Pitch ${th} is above 25°. Push until the nose comes down.${b > 14 ? ` The ${b}° bank helps to lower the nose, so do not hurry to level the wings.` : ''}`;
  if (s.k === 'stall') return `The stall warning is on. Whatever the attitude, reduce the angle of attack first.`;
  if (s.k === 'none') return `Pitch ${th} and bank ${b}° are inside the limits, and ${V_} kt fits. Nothing to recover, keep monitoring.`;
  return b > 45 ? `Bank ${b}° to the ${sd}. The shortest way to wings level is a roll to the ${sd === 'left' ? 'right' : 'left'}. Raise the nose afterwards.` : `Pitch ${th}, wings nearly level, not stalled. Thrust idle and raise the nose smoothly.`;
}
function prDraw() {
  const host = $('#prBox'); if (!host) return; $$('#prSeg [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === PR.kind));
  if (PR.kind === 'att') {
    if (!PR.st) { host.innerHTML = ''; return; } const s = PR.st, b = (L, val, right, set) => `<div class="runs">${L.map(([k, n], i) => `<button type="button" class="btn${val && k === right ? ' ok' : val === k ? ' bad' : ''}${L.length % 2 && i === L.length - 1 ? ' wide1' : ''}" data-${set}="${k}"${val ? ' disabled' : ''}>${n}</button>`).join('')}</div>`;
    host.innerHTML = `<p class="prq"><b>1. What do you call?</b></p>${b(CALLS, PR.a1, s.k, 'c')}` + (PR.a1 ? `<p class="prq"><b>2. First action on the stick?</b></p>${b(ACTS, PR.a2, s.act, 'f')}` : '') +
      (PR.a2 ? `<div class="verdict" style="--c:${PR.a1 === s.k && PR.a2 === s.act ? 'var(--ar-good)' : 'var(--ar-bad)'}"><b>${PR.a1 === s.k && PR.a2 === s.act ? 'Right' : 'Not quite'}</b>${prWhy()}</div><div class="runs">${s.k === 'none' ? '' : '<button type="button" class="btn" data-w="1">Watch the recovery</button>'}<button type="button" class="btn prim${s.k === 'none' ? ' wide1' : ''}" data-n="1">Next attitude ›</button></div>` : '') +
      `<p class="note">${PR.n ? `${PR.ok} of ${PR.n} right` : 'Read the PFD at the top right. Its red strip shows the speeds with stall warning.'}</p>`;
    host.querySelectorAll('[data-c]').forEach(e => e.addEventListener('click', () => { PR.a1 = e.dataset.c; prDraw(); }));
    host.querySelectorAll('[data-f]').forEach(e => e.addEventListener('click', () => { PR.a2 = e.dataset.f; PR.n++; if (PR.a1 === s.k && PR.a2 === s.act) PR.ok++; prDraw(); }));
    host.querySelectorAll('[data-n]').forEach(e => e.addEventListener('click', prNew)); host.querySelectorAll('[data-w]').forEach(e => e.addEventListener('click', () => { SCN.free.call = ''; SCN.free.ini = Object.assign({}, s.ini); S.ini = SCN.free.ini; demo('free', 'ok'); viewsFor(S.view === 'seat' ? 'behind' : S.view); }));
    return;
  }
  if (!PR.ord.length) PR.ord = QB.map((_, i) => i).sort(() => Math.random() - 0.5); const q = QB[PR.ord[PR.qi % QB.length]]; if (!PR.mix || PR.mixI !== PR.qi) { PR.mixI = PR.qi; PR.mix = [0, 1, 2, 3].sort(() => Math.random() - 0.5); }
  host.innerHTML = `<div class="quiz"><p class="q">${q[0]}</p>${PR.mix.map(i => `<button type="button" data-i="${i}" class="${PR.qa >= 0 ? (i === 0 ? 'ok' : i === PR.qa ? 'bad' : '') : ''}"${PR.qa >= 0 ? ' disabled' : ''}>${q[1][i]}</button>`).join('')}<div class="why">${PR.qa >= 0 ? `<b>${PR.qa === 0 ? 'Right.' : 'Not quite.'}</b> ${q[2]}` : ''}</div></div>${PR.qa >= 0 ? '<div class="runs"><button type="button" class="btn prim wide1" data-n="1">Next question ›</button></div>' : ''}<p class="note">${PR.qn ? `${PR.qok} of ${PR.qn} right` : QB.length + ' questions in random order'}</p>`;
  host.querySelectorAll('[data-i]').forEach(e => e.addEventListener('click', () => { PR.qa = +e.dataset.i; PR.qn++; if (!PR.qa) PR.qok++; const c = q[3]; if (c) { S.show = c === 'run:rud2' ? 'fin' : ''; act(c); } prDraw(); }));
  host.querySelectorAll('[data-n]').forEach(e => e.addEventListener('click', () => { PR.qi++; PR.qa = -1; prDraw(); }));
}
// Fragen: [Frage, Antworten (die erste stimmt), Begründung, Vorführung]
const QB = [
  ['Which values belong to the classic definition of an upset?', ['25° nose up, 10° nose down, 45° bank', '30° nose up, 15° nose down, 67° bank', '15° nose up, 5° nose down, 30° bank', '45° nose up, 25° nose down, 60° bank'], '30°, 15° and 67° are the Airbus normal law limits, not the upset definition.', 'scn:high'],
  ['An aircraft flies at 5° pitch and 10° bank, but 30 kt below its minimum speed. Is this an upset?', ['Yes, the speed does not fit the conditions', 'No, attitude is normal', 'Only above FL250', 'Only in cloud'], 'Attitude inside the limits with an inappropriate airspeed also counts.', 'pose:slow'],
  ['Why is the autothrust disconnected in an upset?', ['It could change thrust in an unwanted way', 'It uses too much fuel', 'It blocks the elevator', 'The stall warning needs it off'], 'In a nose-high upset, for example, it would add thrust to hold the speed and push the nose up.', 'scn:high'],
  ['What is the right order for a nose-low upset with a stall?', ['Stall recovery, roll, pull', 'Roll, pull, stall recovery', 'Pull, roll, stall recovery', 'TOGA, pull, roll'], 'Attached airflow comes first. Then ailerons and elevator work again.', 'scn:lowstall'],
  ['In a nose-high upset the wings are already banked 40°. What is sensible?', ['Keep the bank while the nose comes down', 'Level the wings at once with rudder', 'Roll to 90°', 'Pull to tighten the turn'], 'Existing bank helps to lower the nose. Roll level when the nose is near the horizon.', 'scn:high,bank'],
  ['What makes a stall recovery at FL370 different from one at 10,000 ft?', ['It takes much more height', 'It needs flaps', 'It is done with rudder', 'It needs no pitch change'], 'Little excess thrust and a small speed margin: energy has to come from height.', 'cmp:cruise'],
  ['Which angle of attack margin applies at high Mach number?', ['The stall comes at a smaller angle of attack', 'The stall comes at a larger angle of attack', 'It is the same as at low speed', 'The wing cannot stall'], 'Shock waves separate the airflow earlier, so warning and stall come at a smaller angle.', 'scn:cruise'],
  ['During a pull-out the stall warning sounds again. What do you do?', ['Release back pressure', 'Pull harder', 'Add rudder', 'Extend speed brakes'], 'This is a secondary stall. Reduce the angle of attack and wait for speed.', 'scn:stall,early'],
  ['What is the vertical part of the lift at 75° bank?', ['About 26 %', 'About 75 %', 'About 50 %', '0 %'], 'cos 75° = 0.26. Pulling mostly tightens the turn.', 'scn:low,pull'],
  ['Bank 130° right, nose 10° low. The correct input is', ['roll left, little load', 'roll right, little load', 'pull with full force', 'full left rudder only'], 'The short way is left. Do not pull while the lift points at the ground.', 'scn:inv'],
  ['Why can nose-down trim be useful in a nose-high recovery?', ['The elevator alone may not be enough', 'It increases thrust', 'It extends the slats', 'It raises the stall speed'], 'A stabiliser trimmed nose up can use up all of the elevator authority.', 'scn:hightrim'],
  ['Which control is normally used for roll in an upset recovery?', ['Ailerons and roll spoilers', 'Rudder', 'Differential thrust', 'Stabiliser trim'], 'Rudder is not for roll control. Alternating pedals can overload the fin.', 'run:rud2'],
  ['What does VA not protect against?', ['Alternating full rudder inputs', 'One full elevator input', 'One full aileron input', 'One full rudder input'], 'The design case is a single full deflection in one axis.', 'run:rud2'],
  ['Which limit load factors apply to a large aeroplane with flaps up?', ['+2.5 g and −1 g', '+3.8 g and −1.5 g', '+2 g and 0 g', '+4.4 g and −1.8 g'], '+2 g and 0 g apply with slats or flaps out. 3.8 and 4.4 belong to light aircraft.', 'scn:dive'],
  ['What should the pilot monitoring do during the recovery?', ['Call out speed, attitude and any further divergence', 'Take the second sidestick as well', 'Stay silent', 'Call the cabin crew'], 'The pilot monitoring often sees adverse trends first. Two hands on two sticks add up and confuse.', 'scn:low'],
  ['Energy is low and height is available. Which form can be traded at once?', ['Potential into kinetic energy', 'Kinetic into chemical energy', 'Drag into thrust', 'Chemical into potential energy'], 'Lowering the nose turns height into speed at once.', 'scn:stall'],
];
