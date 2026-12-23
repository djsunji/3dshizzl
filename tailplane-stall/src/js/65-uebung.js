// Übung: «Welcher Abriss ist es?» (Leitwerkswinkel verdeckt, Zeichen lesen, ersten Griff wählen), dazu Prüfungsfragen.
const PR = { on: false, kind: 'which', st: null, a1: '', a2: '', n: 0, ok: 0, qi: 0, qa: -1, qn: 0, qok: 0, ord: [], last: '' };
const PQ1 = [['tail', 'The tail'], ['wing', 'The wing']], PQ2 = [['pull', 'Pull, flaps back'], ['push', 'Push, then power'], ['fast', 'Push and gain speed'], ['more', 'More flap']];
const PSET = [['flap', {}], ['flap', { kt: 90 }], ['power', {}], ['ap', {}], ['speed', {}], ['wing', {}], ['wing', { f: 20, kt: 78 }], ['wing', { ft: 3000 }], ['wing', { f: 10, kt: 86 }]];
function prNew() { let k; do k = Math.floor(Math.random() * PSET.length); while (PSET[k][0] === PR.last && Math.random() < 0.8); PR.st = PSET[k]; PR.last = PR.st[0]; PR.a1 = PR.a2 = ''; PR.on = true; demo(PR.st[0], 'none', PR.st[1]); prDraw(); }
const prTail = () => SCN[PR.st[0]].kind === 'tail';
// Zeichen, wie der Pilot sie wahrnimmt
function prCues() {
  const s = cur(), L = LOGS[0], t = prTail(), H = s.hist.filter(h => h.t <= L.st), kt = H.length ? H[H.length - 1].kt : s.kt;
  return [['Speed', Math.round(kt) + ' kt, flaps ' + Math.round(s.f) + '°'], ['Just before', { flap: 'Flaps were moving', ap: 'Flaps were moving, autopilot on', power: 'Power was raised', speed: 'Nose lowered, speed rising', wing: 'Power low, speed falling' }[PR.st[0]]], ['Shaking', t ? 'Only in the yoke' : 'The whole airframe'], ['Yoke', t ? 'Tears forward' : 'Stays where it is'], ['Stall warning', t ? 'Silent' : 'Sounding']];
}
function prWhy() { return prTail() ? 'The yoke shook and went forward, the warning stayed silent and the speed was well above the stall. That is the tail: pull, take the flaps back, power as the manual says.' : 'Low speed, a shaking airframe and the stall warning belong to the wing: push to lower the angle of attack, then power. The flaps stay.'; }
function prDraw() {
  const host = $('#prBox'); if (!host) return; $$('#prSeg [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === PR.kind));
  if (PR.kind === 'which') {
    if (!PR.st) { host.innerHTML = ''; return; } const r1 = prTail() ? 'tail' : 'wing', r2 = prTail() ? 'pull' : 'push', right = PR.a1 === r1 && PR.a2 === r2, wait = PR.on && !(LOGS[0] && LOGS[0].st && S.t > LOGS[0].st + 1.4), b = (L, val, r, set) => `<div class="runs">${L.map(([k, n]) => `<button type="button" class="btn${val && k === r ? ' ok' : val === k ? ' bad' : ''}" data-${set}="${k}"${val ? ' disabled' : ''}>${n}</button>`).join('')}</div>`;
    host.innerHTML = wait ? '<p class="prq"><b>Watch the approach.</b></p><p class="note">Speed, flaps, yoke, shaking, warning. The picture stops shortly after the nose drops.</p>' : `<ul class="cues">${prCues().map(([a, c]) => `<li><span>${a}</span><b>${c}</b></li>`).join('')}</ul><p class="prq"><b>1. What has stalled?</b></p>${b(PQ1, PR.a1, r1, 'c')}` + (PR.a1 ? `<p class="prq"><b>2. What do you do first?</b></p>${b(PQ2, PR.a2, r2, 'f')}` : '') +
      (PR.a2 ? `<div class="verdict" style="--c:${right ? 'var(--ar-good)' : 'var(--ar-bad)'}"><b>${right ? 'Right' : 'Not quite'}</b>${prWhy()}</div><div class="runs"><button type="button" class="btn" data-w="1">Show the recovery</button><button type="button" class="btn prim" data-n="1">Next one ›</button></div>` : '');
    host.innerHTML += `<p class="note">${PR.n ? `${PR.ok} of ${PR.n} right` : 'The tail angle is hidden, as in a real cockpit.'}</p>`;
    host.querySelectorAll('[data-c]').forEach(e => e.addEventListener('click', () => { PR.a1 = e.dataset.c; prDraw(); }));
    host.querySelectorAll('[data-f]').forEach(e => e.addEventListener('click', () => { PR.a2 = e.dataset.f; PR.n++; if (PR.a1 === r1 && PR.a2 === r2) PR.ok++; prDraw(); uiDirty = true; }));
    host.querySelectorAll('[data-n]').forEach(e => e.addEventListener('click', () => { prNew(); viewsFor('side'); })); host.querySelectorAll('[data-w]').forEach(e => e.addEventListener('click', () => { demo(PR.st[0], 'ok', PR.st[1]); }));
    return;
  }
  if (!PR.ord.length) PR.ord = QB.map((_, i) => i).sort(() => Math.random() - 0.5); const q = QB[PR.ord[PR.qi % QB.length]]; if (!PR.mix || PR.mixI !== PR.qi) { PR.mixI = PR.qi; PR.mix = [0, 1, 2, 3].sort(() => Math.random() - 0.5); }
  host.innerHTML = `<div class="quiz"><p class="q">${q[0]}</p>${PR.mix.map(i => `<button type="button" data-i="${i}" class="${PR.qa >= 0 ? (i === 0 ? 'ok' : i === PR.qa ? 'bad' : '') : ''}"${PR.qa >= 0 ? ' disabled' : ''}>${q[1][i]}</button>`).join('')}<div class="why">${PR.qa >= 0 ? `<b>${PR.qa === 0 ? 'Right.' : 'Not quite.'}</b> ${q[2]}` : ''}</div></div>${PR.qa >= 0 ? '<div class="runs"><button type="button" class="btn prim wide1" data-n="1">Next question ›</button></div>' : ''}<p class="note">${PR.qn ? `${PR.qok} of ${PR.qn} right` : QB.length + ' questions in random order'}</p>`;
  host.querySelectorAll('[data-i]').forEach(e => e.addEventListener('click', () => { PR.qa = +e.dataset.i; PR.qn++; if (!PR.qa) PR.qok++; if (q[3]) { const [c, v, sh] = q[3]; act(c); if (sh) S.show = sh; viewsFor(v); } prDraw(); }));
  host.querySelectorAll('[data-n]').forEach(e => e.addEventListener('click', () => { PR.qi++; PR.qa = -1; prDraw(); }));
}
// Fragen: [Frage, Antworten (die erste stimmt), Begründung, [Vorführung, Ansicht, Zusatz]]
const QB = [
  ['In which direction does the horizontal tail of a conventional aircraft usually push?', ['Down', 'Up', 'Forward', 'It makes no force'], 'The download balances the nose-down moment of the wing.', ['lab:kt=85,f=20', 'side', 'forces']],
  ['A contaminated tailplane stalls. What does the aircraft do?', ['It pitches down', 'It pitches up', 'It yaws', 'It climbs'], 'The download is lost, so the nose falls.', ['scn:flap,none', 'behind']],
  ['Which angle of attack does the tailplane have with flaps extended?', ['Negative', 'Positive', 'Always zero', 'The same as the wing'], 'The downwash of the wing comes from above.', ['lab:kt=85,f=40', 'tail']],
  ['Which control force cue is typical for a tailplane stall with cable controls?', ['The yoke is pulled forward', 'The yoke is pushed back', 'The yoke locks', 'The ailerons snatch'], 'Suction below the elevator pulls it down.', ['scn:power,late', 'tail']],
  ['Which system warns the crew of a tailplane stall?', ['None on most aircraft', 'The stick shaker', 'The GPWS', 'The Mach trim'], 'The stall warning measures the angle of attack of the wing only.', ['scn:flap,none', 'side']],
  ['What is the recovery from a tailplane stall after flap extension?', ['Pull, flaps back to the previous setting', 'Push, full power', 'Flaps to full, push', 'Rudder against the turn'], 'Pulling restores the download. Less flap removes the cause.', ['scn:flap', 'tail']],
  ['What is the recovery from a wing stall?', ['Reduce the angle of attack, then add power', 'Pull and retract the flaps', 'Pull and reduce power', 'Extend more flap'], 'The wing needs a smaller angle of attack. The flaps stay where they are.', ['scn:wing', 'side']],
  ['With flaps extended and tail ice, which speed is critical for the tailplane?', ['A high speed', 'A low speed', 'Only the stall speed', 'Speed has no influence'], 'Higher speed means a lower nose and air from further above.', ['scn:speed', 'tail']],
  ['Which aircraft state gives the smallest margin against a tailplane stall?', ['Tail ice, full flaps, high speed, forward centre of gravity', 'Tail ice, flaps up, low speed, aft centre of gravity', 'Clean tail, full flaps, low speed', 'Clean tail, flaps up, high speed'], 'Each of these factors moves the tail towards its negative limit or raises its load.', ['lab:kt=95,f=40,ice=boot,cg=15', 'tail']],
  ['Why does the tail collect ice more efficiently than the wing?', ['Smaller leading-edge radius and thinner profile', 'Larger leading-edge radius', 'Higher skin temperature', 'More lift'], 'Thin bodies deflect the droplets less.', ['lab:f=10,ice=boot', 'tuft']],
  ['How does inter-cycle ice compare with ice after a boot failure?', ['It costs less of the critical angle', 'It costs more of the critical angle', 'It has the same effect', 'It has no effect'], 'NASA: about 2° against about 7° in the wind tunnel.', ['cmp:ice', 'path']],
  ['What does a zero-g pushover test check?', ['No control force reversal due to tail ice', 'The strength of the wing', 'The engine feed at zero g', 'The stall speed in the turn'], 'Pushing gives the tail its largest negative angle of attack.', ['run:push', 'tail']],
  ['Why is the flap position the first thing to think of after a sudden pitch-down on approach?', ['Its change is the most common trigger', 'Flaps add most of the drag', 'Flaps shake the airframe', 'It controls the de-icing'], 'Undo the last change: go back to the previous setting.', ['scn:flap', 'path']],
  ['The stall warning sounds and the airframe shakes in icing. Which reaction is right?', ['Wing stall: push', 'Tail stall: pull', 'Wait for the autopilot', 'Flaps up at once'], 'The warning and the airframe buffet belong to the wing.', ['scn:wing', 'side']],
  ['What is the danger of full power in a tailplane stall on some propeller aircraft?', ['It increases the downwash at the tail', 'It melts the ice too fast', 'It raises the stall speed of the wing', 'It stops the de-icing'], 'Power effects are type specific. Follow the flight manual.', ['cmp:swap', 'path']],
  ['Which behaviour shows that the autopilot hides a tail problem?', ['Unusual trim changes', 'A constant heading', 'A stable speed', 'A quiet radio'], 'The autopilot trims against the changing force. Hand flying lets you feel it.', ['scn:ap,none', 'tail']],
];
