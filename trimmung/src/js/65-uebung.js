// Übung: zufällige Trimmlagen ablesen (was macht der Pilot, wohin muss die Flosse), dazu Prüfungsfragen.
const PR = { on: false, kind: 'trim', st: null, a1: '', a2: '', n: 0, ok: 0, qi: 0, qa: -1, qn: 0, qok: 0, ord: [] };
const PQ1 = [['pull', 'Pulls'], ['push', 'Pushes'], ['none', 'Holds no force']], PQ2 = [['up', 'Nose-up trim'], ['down', 'Nose-down trim'], ['none', 'Leave it']];
function prState() {
  for (let i = 0; i < 60; i++) {
    const kt = 180 + 10 * Math.floor(Math.random() * 14), cg = 14 + Math.floor(Math.random() * 15), need = solve(AC.b732, { kt, h: 3048, cg: cg / 100 }).tu, k = Math.floor(Math.random() * 5), d = k === 0 ? 0 : (k % 2 ? 1 : -1) * (1 + Math.random() * 1.4), tu = Math.round((need + d) * 10) / 10, r = solve(AC.b732, { kt, h: 3048, cg: cg / 100, tu });
    if (tu < -3.8 || Math.abs(r.F) > 330) continue; if (k && Math.abs(r.F) < 40) continue; return { bal: { kt, cg, conf: 0, by: k ? 'elev' : 'trim', tu }, F: r.F, k: k ? (r.F > 0 ? 'pull' : 'push') : 'none', act: k ? (r.F > 0 ? 'up' : 'down') : 'none', tu, need };
  }
  return { bal: { kt: 250, cg: 22, conf: 0, by: 'trim', tu: 0 }, F: 0, k: 'none', act: 'none' };
}
function prNew() { PR.st = prState(); PR.a1 = PR.a2 = ''; PR.on = true; S.show = 'none'; balance(PR.st.bal); prDraw(); }
function prWhy() { const s = PR.st; return s.k === 'none' ? 'The elevator is in line with the stabiliser, so the column force is zero. The aircraft is in trim.' : s.k === 'pull' ? `The elevator trailing edge is up: the pilot pulls with ${Math.round(s.F)} N. Nose-up trim takes this force away.` : `The elevator trailing edge is down: the pilot pushes with ${Math.round(-s.F)} N. Nose-down trim takes this force away.`; }
const prBlind = () => PR.on && PR.kind === 'trim' && !PR.a2;
function prDraw() {
  const host = $('#prBox'); if (!host) return; $$('#prSeg [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === PR.kind));
  if (PR.kind === 'trim') {
    if (!PR.st) { host.innerHTML = ''; return; } const s = PR.st, right = PR.a1 === s.k && PR.a2 === s.act, b = (L, val, r, set) => `<div class="runs">${L.map(([k, n], i) => `<button type="button" class="btn${val && k === r ? ' ok' : val === k ? ' bad' : ''}${i === 2 ? ' wide1' : ''}" data-${set}="${k}"${val ? ' disabled' : ''}>${n}</button>`).join('')}</div>`;
    host.innerHTML = `<p class="prq"><b>1. Look at the elevator (green). What does the pilot do?</b></p>${b(PQ1, PR.a1, s.k, 'c')}` + (PR.a1 ? `<p class="prq"><b>2. Which trim takes the force away?</b></p>${b(PQ2, PR.a2, s.act, 'f')}` : '') +
      (PR.a2 ? `<div class="verdict" style="--c:${right ? 'var(--ar-good)' : 'var(--ar-bad)'}"><b>${right ? 'Right' : 'Not quite'}</b>${prWhy()}</div><div class="runs">${s.k === 'none' ? '' : '<button type="button" class="btn" data-w="1">Trim it</button>'}<button type="button" class="btn prim${s.k === 'none' ? ' wide1' : ''}" data-n="1">Next one ›</button></div>` : '') +
      `<p class="note">${PR.n ? `${PR.ok} of ${PR.n} right` : 'The column force is hidden until you answer.'}</p>`;
    host.querySelectorAll('[data-c]').forEach(e => e.addEventListener('click', () => { PR.a1 = e.dataset.c; prDraw(); }));
    host.querySelectorAll('[data-f]').forEach(e => e.addEventListener('click', () => { PR.a2 = e.dataset.f; PR.n++; if (PR.a1 === s.k && PR.a2 === s.act) PR.ok++; prDraw(); uiDirty = true; }));
    host.querySelectorAll('[data-n]').forEach(e => e.addEventListener('click', prNew)); host.querySelectorAll('[data-w]').forEach(e => e.addEventListener('click', () => { balSet({ by: 'trim' }); syncUi(); }));
    return;
  }
  if (!PR.ord.length) PR.ord = QB.map((_, i) => i).sort(() => Math.random() - 0.5); const q = QB[PR.ord[PR.qi % QB.length]]; if (!PR.mix || PR.mixI !== PR.qi) { PR.mixI = PR.qi; PR.mix = [0, 1, 2, 3].sort(() => Math.random() - 0.5); }
  host.innerHTML = `<div class="quiz"><p class="q">${q[0]}</p>${PR.mix.map(i => `<button type="button" data-i="${i}" class="${PR.qa >= 0 ? (i === 0 ? 'ok' : i === PR.qa ? 'bad' : '') : ''}"${PR.qa >= 0 ? ' disabled' : ''}>${q[1][i]}</button>`).join('')}<div class="why">${PR.qa >= 0 ? `<b>${PR.qa === 0 ? 'Right.' : 'Not quite.'}</b> ${q[2]}` : ''}</div></div>${PR.qa >= 0 ? '<div class="runs"><button type="button" class="btn prim wide1" data-n="1">Next question ›</button></div>' : ''}<p class="note">${PR.qn ? `${PR.qok} of ${PR.qn} right` : QB.length + ' questions in random order'}</p>`;
  host.querySelectorAll('[data-i]').forEach(e => e.addEventListener('click', () => { PR.qa = +e.dataset.i; PR.qn++; if (!PR.qa) PR.qok++; if (q[3]) { const [c, v, sh] = q[3]; act(c); if (sh) S.show = sh; viewsFor(v); } prDraw(); }));
  host.querySelectorAll('[data-n]').forEach(e => e.addEventListener('click', () => { PR.qi++; PR.qa = -1; prDraw(); }));
}
// Fragen: [Frage, Antworten (die erste stimmt), Begründung, [Vorführung, Ansicht, Zusatz]]
const QB = [
  ['The aircraft slows from 280 kt to 200 kt in level flight. Which trim change is needed?', ['Nose up', 'Nose down', 'None', 'First nose down, then neutral'], 'Slow flight needs a larger angle of attack and therefore more nose-up stabiliser.', ['bal:kt=200,by=trim', 'tail']],
  ['A stabiliser runaway nose down starts. Which force does the pilot feel?', ['A growing pull', 'A growing push', 'A force to the side', 'None, the column is hydraulic'], 'To hold the nose up the pilot must pull, and more with every second.', ['scn:nd', 'tail']],
  ['What do the two stab trim cutout switches do?', ['Remove electric power from the trim drives', 'Lock the elevator', 'Disconnect the trim wheel cables', 'Move the stabiliser to neutral'], 'The motor stops. The stabiliser stays where it is and can be moved by hand.', ['scn:nd', 'cockpit']],
  ['What reduces the load on the jackscrew so that the wheel can be turned?', ['Less column force and lower speed', 'More column force', 'Higher speed', 'Flap retraction'], 'Elevator against stabiliser at high dynamic pressure loads the screw most.', ['cmp:heavy', 'path']],
  ['Which centre of gravity needs the most nose-up stabiliser?', ['The most forward', 'The most aft', 'The one at 25 % MAC', 'All need the same'], 'A forward centre of gravity makes the aircraft nose heavy.', ['bal:cg=12', 'side', 'forces']],
  ['Where is the elevator after correct trimming with a trimmable stabiliser?', ['In line with the stabiliser', 'At half of its travel', 'Fully up', 'Free to flutter'], 'The stabiliser provides the whole balancing force. Full elevator travel stays available.', ['bal:kt=200,by=trim', 'tail']],
  ['A pilot holds altitude against a wrong trim. Which force may be held for a long time under CS-25?', ['About 45 N', 'About 330 N', 'About 220 N', 'About 600 N'], '334 N with two hands and 222 N with one hand are short-term values. For long-term application 44.5 N applies.', ['bal:kt=160,conf=5,by=elev,tu=-0.4', 'cockpit']],
  ['Why is the electric trim rate lower with flaps up?', ['At high speed small stabiliser changes have a large effect', 'The battery is weaker', 'The screw is shorter', 'The flaps block the stabiliser'], 'Dynamic pressure is high, so a fast trim would be too sensitive.', ['run:jackup,1', 'jack']],
  ['What happens above the critical Mach number without Mach trim?', ['The nose tends to drop as speed rises', 'The nose tends to rise as speed rises', 'The aircraft yaws', 'Nothing in pitch'], 'The centre of pressure moves aft. This is Mach tuck.', ['run:machoff', 'side']],
  ['The autopilot disconnects by itself and the nose drops sharply. Which cause is likely?', ['The stabiliser was out of trim', 'The flight plan was wrong', 'The fuel was cold', 'The yaw damper failed'], 'The autopilot elevator had balanced a wrong stabiliser position until its limit.', ['scn:apnd,none', 'tail']],
  ['An airliner has engines below the wing. How does more thrust change the pitch trim?', ['It pitches the nose up', 'It pitches the nose down', 'It rolls the aircraft', 'It has no effect'], 'The thrust line passes below the centre of gravity.', ['run:abslow', 'side']],
  ['Direct law on an A320: which message asks for action on the trim?', ['USE MAN PITCH TRIM', 'STAB OUT OF TRIM CUTOUT', 'MACH TRIM FAIL', 'SPEED TRIM'], 'Autotrim is lost in direct law. The pilots use the trim wheel.', ['run:abfix', 'tail']],
  ['The take-off trim is set too far nose down. What do you expect at rotation?', ['A heavy column and late lift-off', 'Early rotation by itself', 'A tail strike', 'No difference'], 'The elevator has to work against the stabiliser.', ['bal:kt=150,conf=5,cg=22,by=elev,tu=-1', 'tail']],
  ['Which sentence about the trim wheel of a 737 is right?', ['A hand can stop it while the motor runs', 'It turns only with the autopilot', 'It is disconnected at CUTOUT', 'It moves the elevator'], 'A clutch in the drive slips. That is the last step of the runaway procedure.', ['scn:stuck', 'cockpit']],
  ['Forward centre of gravity in cruise leads to', ['more tail download and higher fuel flow', 'less tail download and lower fuel flow', 'more tail download and lower stall speed', 'an unstable aircraft'], 'The wing must carry weight plus tail download, so induced drag rises.', ['bal:cg=12', 'side', 'forces']],
  ['What is a sensible flight path for the approach after a runaway?', ['Long, early configured, reduced flaps if the checklist says so', 'Short and steep', 'With autopilot and autoland', 'With maximum speed until 500 ft'], 'Manual trimming takes time. Few and slow changes keep the forces small.', ['bal:kt=160,conf=5,by=elev,tu=-0.4', 'behind']],
];
