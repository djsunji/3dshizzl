// Übung: gezeichnete Horizonte lesen (AF.question) und Prüfungsfragen; nach der Antwort zeigt das Bild den Fall.
const PR = { ty: 'all', q: null, a: -1, n: 0, ok: 0, last: '', ord: [], i: 0, types: AF.QTYPE };
const QB = [
  ['What does «inside-out» mean for an attitude indicator?', ['The horizon moves, as seen from the cockpit', 'The aircraft symbol moves, as seen from behind', 'The scale is printed on the outer ring', 'The gyro sits outside the case'], 'Inside-out is the view from inside the aircraft to the world outside.', 'mode:fly|scn:weave|dials:W|view:inside'],
  ['A Russian-type attitude indicator shows a right bank by', ['rolling the aircraft symbol to the right', 'rolling the horizon to the left', 'moving a pointer on the left side only', 'rolling the horizon to the right'], 'The horizon stays level on the glass and the symbol banks.', 'mode:fly|hold:30,0|dials:R|view:earth'],
  ['What is negative transfer?', ['An old skill gives a wrong reaction on new equipment', 'A handover of control without a call', 'Fuel that flows to the wrong tank', 'A loss of skill after a long break'], 'The old habit is right in the old aircraft and wrong in the new one.', 'field:swap'],
  ['Which change-over gave far more reversal errors in the Berlin study?', ['From moving aircraft to moving horizon', 'From moving horizon to moving aircraft', 'Both the same', 'Neither'], '28.4 % against 7.3 % in the first session after the change.', 'field:swap'],
  ['The sky pointer is left of the centre. The aircraft is', ['banked to the right', 'banked to the left', 'in a left slip', 'inverted'], 'The pointer stays up in space while the aircraft rolls right under it.', 'mode:fly|hold:40,0|dials:W|view:ship'],
  ['What is the typical trigger of a roll reversal error?', ['A sudden bank the pilot does not expect', 'A planned standard turn', 'A long climb', 'A crosswind landing'], 'With time to think the display is read correctly.', 'mode:fly|scn:rev|dials:W|view:earth'],
  ['In a mechanical moving-horizon indicator the horizon bar in a turn', ['stays level in space', 'rolls with the aircraft', 'rolls by twice the bank angle', 'is driven by the magnetic compass'], 'The gyro holds it. The case and the aircraft roll round it.', 'mode:bench|scn:weave|view:room'],
  ['A very slow roll is dangerous in cloud, because', ['the inner ear does not feel it', 'the attitude indicator does not show it', 'the gyro topples', 'the ailerons lose effect'], 'It stays below the threshold of the semicircular canals.', 'mode:fly|scn:lean|dials:W|view:earth'],
  ['In which axis do the common western and Russian displays read alike?', ['Pitch', 'Bank', 'Heading', 'None'], 'Blue behind the symbol is nose up on both.', 'mode:fly|scn:nod|view:split'],
  ['Which measure helps most when pilots change to the other type?', ['Differences training with upsets on the new display', 'Reading the manual once', 'More hours in cruise with the autopilot', 'A larger display'], 'The new reaction must become a habit before the surprise comes.', 'mode:test|one:W|view:front'],
];
function newQ() {
  const ty = PR.ty === 'all' ? Math.random() < 0.3 ? 'theory' : ['read', 'level', 'level', 'type'][Math.floor(Math.random() * 4)] : PR.ty; PR.a = -1;
  if (ty === 'theory') { if (PR.i >= PR.ord.length) { PR.ord = QB.map((_, i) => i).sort(() => Math.random() - 0.5); PR.i = 0; } const q = QB[PR.ord[PR.i++]], m = [0, 1, 2, 3].sort(() => Math.random() - 0.5); PR.q = { q: q[0].replace(/«|»/g, '"'), a: m.map(i => q[1][i]), c: m.indexOf(0), why: q[2], act: q[3] }; }
  else PR.q = AF.question(Math.random, ty); prDraw();
}
function prDraw() {
  $$('#prSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === PR.ty)); const h = $('#prBox'), q = PR.q; if (!q) return; const d = PR.a >= 0;
  h.innerHTML = `<div class="quiz" style="margin-top:12px">${q.dial ? '<canvas class="qd" aria-label="Attitude indicator to read"></canvas>' : ''}<p class="q">${q.q}</p>${q.a.map((t, i) => `<button type="button" data-i="${i}" class="${d ? i === q.c ? 'ok' : i === PR.a ? 'bad' : '' : ''}"${d ? ' disabled' : ''}>${t}</button>`).join('')}<div class="why">${d ? `<b>${PR.a === q.c ? 'Right.' : 'Not quite.'}</b> ${q.why}` : ''}</div></div>${d ? '<div class="runs"><button type="button" class="btn" data-s="1">Show it</button><button type="button" class="btn prim" data-n="1">Next question ›</button></div>' : ''}<p class="note">${PR.n ? `${PR.ok} of ${PR.n} right` : 'New pictures every time. After the answer you can see the aircraft in 3D.'}</p>`;
  if (q.dial) dial(pasted(h.querySelector('.qd'), 190, 190), 95, 95, 78, q.dial.f, q.dial.ph, q.dial.th, 0, 1);
  h.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => { PR.a = +b.dataset.i; PR.n++; if (PR.a === q.c) PR.ok++; prDraw(); }));
  h.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', newQ)); h.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => { Object.assign(S, DEFS()); S.slow = 1; act(/mode:|field:/.test(q.act) ? q.act : 'mode:fly|' + q.act); }));
}
$('#prSeg').innerHTML = PR.types.map(([k, n]) => `<button type="button" class="btn" data-k="${k}">${n}</button>`).join(''); $$('#prSeg button').forEach(b => b.addEventListener('click', () => { PR.ty = b.dataset.k; newQ(); }));
