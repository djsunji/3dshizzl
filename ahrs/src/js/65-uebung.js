// Übung: gerechnete Aufgaben aus AH.question und Prüfungsfragen; nach der Antwort zeigt das Bild den Fall.
const PR = { ty: 'all', q: null, a: -1, n: 0, ok: 0, last: '', ord: [], i: 0 };
const QB = [
  ['What does a MEMS gyro in an AHRS measure?', ['The rate of turn about its axis', 'The heading', 'The bank angle', 'The acceleration along its axis'], 'It is a rate gyro. The computer adds up the rate to get an angle.', 'chip:rate,30|chip:push,0'],
  ['On which effect does a vibrating MEMS gyro rely?', ['Coriolis force on a moving mass', 'Rigidity in space', 'Interference of two laser beams', 'Precession of a rotor'], 'A mass that moves in a turning frame is pushed sideways.', 'chip:rate,30|chip:push,0'],
  ['Which sensor gives an AHRS its long-term heading?', ['The magnetometer', 'The yaw gyro', 'The accelerometers', 'The pitot tube'], 'Gyros drift. The magnetic field is the lasting reference.', 'scn:weave,full|xray:1'],
  ['Why does an AHRS normally not find north from the rotation of the Earth?', ['The drift of its gyros is about as large as the Earth rate', 'It has no accelerometers', 'The Earth rate is zero in Europe', 'It is switched off on the ground'], 'The Earth turns 15° per hour. MEMS gyros err by some degrees per hour.', 'north:47'],
  ['What must the crew avoid while the AHRS aligns on the ground?', ['Moving the aircraft', 'Switching on the radio', 'Opening the door', 'Setting the altimeter'], 'The computer takes the gyro output at rest as zero.', 'ali:tow'],
  ['Which failure removes the heading but not the attitude on a G1000?', ['Magnetometer failure', 'GPS failure', 'Air data failure', 'Failure of the inertial sensors'], 'Attitude stays valid with GPS. North is lost.', 'inp:mag'],
  ['What does the pilot see when the AHRS no longer trusts its attitude?', ['A red X over the attitude', 'A frozen horizon', 'A flashing horizon', 'Wings level'], 'Invalid data is removed. Then the standby horizon is the reference.', 'inp:ins'],
  ['Two AHRS disagree in bank by 8°. What does a comparator monitor do?', ['It shows a miscompare message', 'It takes the average', 'It switches off both', 'It selects the right one by itself'], 'With two sources it can only say that they differ. The standby horizon decides.', 'dual:1'],
  ['Which one is a difference between IRS and AHRS?', ['An IRS also calculates position and finds true north by itself', 'Only the AHRS measures attitude', 'Only the AHRS has gyros', 'An IRS needs a magnetometer to align'], 'Laser gyros are good enough to feel the rotation of the Earth.', 'gens:'],
  ['What is an advantage of an AHRS over spinning gyros?', ['No rotor and no bearings that wear out', 'It works without electric power', 'It never needs a reference', 'It has no drift'], 'Solid state sensors are light and reliable. They still drift.', 'gens:'],
];
PR.types = [...AH.QTYPE.slice(0, 5), ['theory', 'Theory']];
function newQ() {
  const ty = PR.ty === 'all' ? Math.random() < 0.35 ? 'theory' : PR.types[1 + Math.floor(Math.random() * 4)][0] : PR.ty; PR.a = -1;
  if (ty === 'theory') { if (PR.i >= PR.ord.length) { PR.ord = QB.map((_, i) => i).sort(() => Math.random() - 0.5); PR.i = 0; } const q = QB[PR.ord[PR.i++]], m = [0, 1, 2, 3].sort(() => Math.random() - 0.5); PR.q = { q: q[0], a: m.map(i => q[1][i]), c: m.indexOf(0), why: q[2], act: q[3] }; }
  else { let q, n = 0; do q = AH.question(Math.random, ty); while (q.q === PR.last && ++n < 9); PR.q = q; } PR.last = PR.q.q; prDraw();
}
function prDraw() {
  $$('#prSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === PR.ty)); const h = $('#prBox'), q = PR.q; if (!q) return; const d = PR.a >= 0;
  h.innerHTML = `<div class="quiz" style="margin-top:12px"><p class="q">${q.q}</p>${q.a.map((t, i) => `<button type="button" data-i="${i}" class="${d ? i === q.c ? 'ok' : i === PR.a ? 'bad' : '' : ''}"${d ? ' disabled' : ''}>${t}</button>`).join('')}<div class="why">${d ? `<b>${PR.a === q.c ? 'Right.' : 'Not quite.'}</b> ${q.why}` : ''}</div></div>${d ? '<div class="runs"><button type="button" class="btn" data-s="1">Show it</button><button type="button" class="btn prim" data-n="1">Next question ›</button></div>' : ''}<p class="note">${PR.n ? `${PR.ok} of ${PR.n} right` : 'New numbers every time. After the answer you can watch the case in 3D.'}</p>`;
  h.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => { PR.a = +b.dataset.i; PR.n++; if (PR.a === q.c) PR.ok++; prDraw(); }));
  h.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', newQ)); h.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => showQ(q.act)));
}
function showQ(c) { Object.assign(S, DEFS()); S.slow = 1; S.frisch = 1; if (/^inp:(gps,|.*mag,|ins)/.test(c)) S.slow = 4; act(c + (/^scn:accel/.test(c) ? '|view:side|up:1' : /^inp/.test(c) ? '|view:behind|xray:1' : /^(dual|scn)/.test(c) ? '|view:behind' : '')); }
$('#prSeg').innerHTML = PR.types.map(([k, n]) => `<button type="button" class="btn" data-k="${k}">${n}</button>`).join(''); $$('#prSeg button').forEach(b => b.addEventListener('click', () => { PR.ty = b.dataset.k; newQ(); }));
