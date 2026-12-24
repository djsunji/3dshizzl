// Karte unten im Bild: Bedienung der Abläufe und drei Versuche. run: Liste mit Störungen, look: hinsehen oder nur antworten, gate: meldet sich die Kabine?
// X hält den laufenden Versuch, RES die Ergebnisse dieser Sitzung. Zeiten in s aus clock().
let held = null;                                   // Prüfung: angehaltene Uhr (window.STER.hold / step)
const clock = () => held === null ? performance.now() / 1000 : held;
const RES = { run: {}, look: null, gate: null }, X = { ph: 'idle' };
let seedN = 1 + Math.floor(Math.random() * 9000);
const cardEl = $('#exp'), kbtn = (v, h, c) => `<button type="button" data-x="${v}"${c ? ` class="${c}"` : ''}>${h}</button>`;
const hasCard = () => hasExp() || inPlay(), I = k => R.ITEM[k];
function xReset() { X.ph = 'idle'; X.sub = ''; X.see = null; MOVT.flap = 1; MOVT.sb = 0; MOVT.thr = 0; MOVT.trim = MOVT.eng = MOVT.wxr = MOVT.xpdr = 0; drawMCDU('142'); if (S.mode === 'run' || S.mode === 'look') for (const k in TARGETS) setRing(k, GREY2, 0, R.ALL8.includes(k)); if (S.mode === 'gate') { S.pos = 5; } xDraw(); }
function xStart() {
  X.kind = S.mode; X.ph = 'run'; X.i = 0; X.res = []; X.t0 = clock(); X.see = null; const seed = ++seedN;
  if (S.mode === 'run') { X.p = R.runPlan(seed); X.taps = []; X.back = []; X.cut = 0; X.sub = 'list'; X.q = 0; X.held = ''; X.useMark = S.mark; for (const k in TARGETS) setRing(k, GREY2, 0.03, R.ALL8.includes(k)); }
  if (S.mode === 'look') { X.p = R.lookPlan(seed); lookNext(); }
  if (S.mode === 'gate') { X.sub = 'ask'; S.pos = R.CALLS[0].u * 100; }
  xDraw(); changed(); syncUi();
}
function finish() { X.ph = 'done'; X.fin = performance.now(); X.see = null; xDraw(); syncUi(); changed(); }
/* ---------- Die Liste mit Störungen ---------- */
function runTap(k) {
  if (X.ph !== 'run' || X.kind !== 'run' || X.sub !== 'list' || !R.ALL8.includes(k)) return; X.taps.push(k); X.held = ''; X.fl = { k, t: clock() + 0.5 };
  if (X.cut < 2 && X.taps.length === X.p.cut[X.cut]) { X.cut++; X.nq = 0; X.sub = X.useMark ? 'hold' : 'talk'; } else if (k === X.p.list[7] || X.taps.length >= 14) { runDone(); return; } xDraw(); changed();
}
const nextItem = () => X.p.list.find(k => !X.taps.includes(k));
function runDone() { const s = R.runScore(X.p.list, X.taps, X.back); s.mark = X.useMark; X.stat = s; RES.run[X.useMark ? 'mark' : 'no'] = s; s.miss.forEach(k => setRing(k, RED2, 0.4, true)); finish(); }
/* ---------- Hinsehen ---------- */
function lookNext() { const p = X.p[X.i]; if (!p) { const b = X.res.filter(r => r.bad); X.stat = { found: b.filter(r => r.ok).length, bad: b.length, looks: X.res.filter(r => r.saw).length, wrong: X.res.filter(r => !r.bad && !r.ok).length, t: clock() - X.t0, blind: b.filter(r => !r.ok && !r.saw).length }; RES.look = X.stat; finish(); return; } X.sub = 'ask'; X.saw = false; X.see = null; MOVT.flap = p.k === 'flap' && p.bad ? 0 : 1; for (const q of ['sb', 'trim', 'eng', 'wxr', 'xpdr']) MOVT[q] = p.k === q && p.bad ? 1 : 0; drawMCDU(p.k === 'mcdu' && p.bad ? '124' : '142'); cockpitRest({ alt: p.k === 'alt' && p.bad ? 15000 : 5000, ap: 0 }); for (const k of R.ALL8) setRing(k, k === p.k ? AMB2 : GREY2, k === p.k ? 0.2 : 0, true); }
function lookAns(set) { const p = X.p[X.i]; const ok = set !== p.bad; X.res.push({ k: p.k, bad: p.bad, saw: X.saw, ok }); X.sub = 'fb'; X.ok = ok; X.tw = clock() + (p.bad && !ok ? 0.35 : 0.45); xDraw(); changed(); }
/* ---------- Eingaben ---------- */
function xInput(v) {
  if (inPlay()) { if (v === 'again') planStart(); if (v === 'pause') { if (PL.t >= PL.P.end) planStart(); else PL.run = !PL.run; } PL.key = ''; changed(); return; }
  if (v === 'start' || v === 'again') { xStart(); return; } if (v === 'stop') { xReset(); syncUi(); return; } if (v === 'mark0' || v === 'mark1') { S.mark = v === 'mark1'; xStart(); return; }
  if (X.ph !== 'run') return;
  if (X.kind === 'run') {
    if (v === 'hold') { X.held = nextItem(); X.sub = 'talk'; } else if (v[0] === 'q' && X.sub === 'talk') { X.nq++; X.q++; if (X.nq >= 2) { X.sub = 'list'; X.back.push(X.taps.length); } } else if (v === 'fin' && X.sub === 'list') { runDone(); return; }
  } else if (X.kind === 'look' && X.sub === 'ask') { if (v === 'see') { X.saw = true; X.see = X.p[X.i].k; for (const k of R.ALL8) setRing(k, AMB2, 0, k === X.see); } else if (v === 'set' || v === 'not') { lookAns(v === 'set'); return; } }
  else if (X.kind === 'gate') { const c = R.CALLS[X.i]; if (X.sub === 'ask' && (v === 'now' || v === 'wait')) { X.ok = (v === 'now') === !!c.go; X.res.push({ ok: X.ok, go: c.go }); X.sub = 'fb'; } else if (X.sub === 'fb' && v === 'next') { X.i++; if (X.i >= R.CALLS.length) { X.stat = { ok: X.res.filter(r => r.ok).length, n: X.res.length, held: X.res.filter(r => r.go && !r.ok).length, through: X.res.filter(r => !r.go && !r.ok).length }; RES.gate = X.stat; finish(); return; } X.sub = 'ask'; S.pos = R.CALLS[X.i].u * 100; } }
  xDraw(); changed(); syncUi();
}
function xTick(now) {
  if (S.mode === 'run' && X.ph === 'run') { for (const k of R.ALL8) { const f = X.fl && X.fl.k === k && now < X.fl.t; setRing(k, f ? BLU2 : X.sub === 'list' && X.held === k ? AMB2 : GREY2, f ? 0.5 : X.sub === 'list' && X.held === k ? 0.35 : 0.03, true); } dirty = true; }
  if (S.mode === 'look' && X.ph === 'run' && X.sub === 'fb' && now >= X.tw) { X.i++; lookNext(); xDraw(); changed(); }
}
/* ---------- Karte ---------- */
const chipsOf = P => P.items.length ? `<div class="ch" style="--n:${Math.min(7, P.items.length)}">${P.items.map(i => { const on = PL.t >= i.t; return `<span class="${on ? { ok: 'd', caught: 'd', set: 's' }[i.st] || 'x' : ''}">${i.n.replace('Transponder', 'Trans&shy;ponder')}</span>`; }).join('')}</div>` : '';
function doneHtml() {
  const s = X.stat, foot = (...b) => `<div class="r">${b.join('')}</div>`;
  if (X.kind === 'gate') return `<div class="h"><b>${s.ok} of ${s.n} right</b></div><p>${s.held ? `You held back ${s.held} safety call${s.held > 1 ? 's' : ''}. That is the dangerous mistake: the rule never blocks safety.` : s.through ? `${s.through} call${s.through > 1 ? 's' : ''} could have waited. All safety calls got through.` : 'Safety always goes through, and the rest waits.'}</p>${foot(kbtn('again', 'Again', 'go'))}`;
  if (X.kind === 'look') return `<div class="h"><b>You found ${s.found} of ${s.bad} wrong settings</b><span class="ms">${Math.round(s.t)} s</span></div><p>You looked at ${s.looks} of 10 items. ${s.blind ? 'What you missed you had not looked at. After many correct items, the answer comes by itself.' : s.found === s.bad ? 'Look first, then speak: that is what makes the answer worth something.' : 'You looked and still said it was set. Compare the value, not only the place.'}${s.wrong ? ` ${s.wrong} correct item${s.wrong > 1 ? 's were' : ' was'} reported as wrong.` : ''}</p>${foot(kbtn('again', 'Again', 'go'))}`;
  const m = s.miss.map(k => I(k).n.toLowerCase()).join(', '), o = RES.run, both = o.no && o.mark ? ` Left out so far: ${o.no.miss.length} without holding the place, ${o.mark.miss.length} with.` : '';
  return `<div class="h"><b>${s.ok ? 'Nothing left out' : `Left out: ${m}`}</b></div><p>${s.ok ? (s.mark ? 'The marked place brought you straight back.' : 'You kept the place in your head this time. On a tired evening, that is not a safe method.') : 'It did not feel like a gap, did it? Nothing on the list told you.'}${s.twice ? ` Done twice: ${s.twice}. That costs time, but no safety.` : ''}${both}</p>${foot(kbtn('mark0', 'No help', s.mark ? '' : 'go'), kbtn('mark1', 'Hold the place', s.mark ? 'go' : ''))}`;
}
const listHtml = () => `<div class="li">${X.p.list.map((k, i) => `<span class="${X.held === k ? 'n' : ''}"><i>${i + 1}</i>${TARGETS[k].n}</span>`).join('')}</div>`;
function xHtml() {
  if (inPlay()) { const P = PL.P, q = PL.q; if (!P || !q) return ''; const end = PL.t >= P.end; return `<div class="h sl ${q.c}"><span><small>${q.w}</small><b>${q.s}</b></span>${kbtn('pause', end ? 'Again' : PL.run ? 'Pause' : 'Go on', 'st')}</div>${chipsOf(P)}<input type="range" id="plSl" min="0" max="${P.end.toFixed(1)}" step="0.1" value="${PL.t.toFixed(1)}" aria-label="Time in the sequence">`; }
  if (X.ph === 'idle') { const [t, d, b] = { run: ['Run the list', 'Tap the eight controls in the order of the list. The radio will disturb you twice. Nobody tells you if something is missing, just as in real life.', kbtn('mark0', 'Start', S.mark ? '' : 'go') + kbtn('mark1', 'Start, hold the place', S.mark ? 'go' : '')], look: ['Look, then answer', 'Ten items are read to you. <b>Look</b> flies to the control and costs a moment. You may also answer straight away. Two of the ten are not set as the list wants.', kbtn('start', 'Start', 'go')], gate: ['Does this call go through?', 'You are the cabin crew. Eight things happen during one flight. Call the pilots <b>now</b>, or <b>wait</b>?', kbtn('start', 'Start', 'go')] }[S.mode]; return `<div class="h"><b>${t}</b></div><p>${d}</p><div class="r">${b}</div>`; }
  if (X.ph === 'done') return doneHtml(); const top = (t, m) => `<div class="h"><b>${t}</b><span class="ms">${m || ''}</span>${kbtn('stop', 'End', 'st')}</div>`;
  if (X.kind === 'gate') { const c = R.CALLS[X.i], f = R.prof(c.u, false); return top(f.ph, `${X.i + 1} of 8`) + (X.sub === 'ask' ? `<p class="call">${c.s}</p><div class="k n2">${kbtn('now', 'Call now')}${kbtn('wait', 'Wait')}</div>` : `<p class="call">${X.ok ? 'Right.' : c.go ? 'No, call now.' : 'No, this can wait.'} ${c.why}</p><div class="r">${kbtn('next', X.i < 7 ? 'Next call' : 'Result', 'go')}</div>`); }
  if (X.kind === 'look') { const p = X.p[X.i]; return top(`${I(p.k).n}: ${I(p.k).a}`, `${X.i + 1} of 10`) + `<div class="k n3${X.sub === 'ask' ? '' : ' off'}">${kbtn('see', 'Look')}${kbtn('set', 'It is set')}${kbtn('not', 'Not set')}</div>`; }
  if (X.sub === 'hold') return top('A call comes in', '') + `<p>First mark where you are.</p><div class="k n1">${kbtn('hold', `Hold the list at: ${TARGETS[nextItem()].n}`, 'hot')}</div>`;
  if (X.sub === 'talk') { const c = R.TALK[X.p.talk[X.q % 4]]; return top(c.w, `call ${X.nq + 1} of 2`) + `<p class="call">${c.s}</p><p>${c.q}</p><div class="k n3">${c.a.map((a, i) => kbtn('q' + i, a)).join('')}</div>`; }
  return top('Tap in this order', '') + listHtml() + `<div class="r">${kbtn('fin', 'List complete')}</div>`;
}
function xDraw() { const on = hasCard(); cardEl.hidden = !on; if (!on) return; const h = xHtml(), k = h.replace(/value="[\d.]+" aria/, ''); if (cardEl._h !== k) { const f = document.activeElement && document.activeElement.id === 'plSl'; if (f && cardEl.querySelector('.ch')) { const d = document.createElement('div'); d.innerHTML = h; ['.h', '.ch'].forEach(s => { const a = cardEl.querySelector(s), b = d.querySelector(s); if (a && b) a.replaceWith(b); }); } else cardEl.innerHTML = h; cardEl._h = k; } }
// nach dem Drücken wechselt die Karte, der Klick desselben Tipps zählt nur, was dort begonnen hat
let downX = '';
cardEl.addEventListener('pointerdown', e => { const b = e.target.closest('[data-x]'); downX = b && performance.now() - (X.fin || -1e9) > 400 ? b.dataset.x : ''; });
cardEl.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b || (e.detail !== 0 && downX !== b.dataset.x)) return; xInput(b.dataset.x); });
cardEl.addEventListener('input', e => { if (e.target.id === 'plSl') { PL.run = false; seek(+e.target.value); changed(); } });
cardEl.addEventListener('change', e => { if (e.target.id === 'plSl') e.target.blur(); });
const scr = p => { const v = p.clone().project(camera), r = cv.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height, v.z]; };
function xTap(x, y) { if (X.ph !== 'run' || S.mode !== 'run') return; let b = null, d = Math.min(70, stage.clientWidth * 0.12); for (const k of R.ALL8) { const s = scr(TARGETS[k].p), q = Math.hypot(s[0] - x, s[1] - y); if (q < d) { d = q; b = k; } } if (b) runTap(b); }
