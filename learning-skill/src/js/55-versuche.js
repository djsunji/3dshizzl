// Drei Versuche: den Ablauf lernen (flow), derselbe Ablauf in einem anderen Typ (type), den falschen Griff stoppen (catch).
// X hält den laufenden Versuch, RES die Ergebnisse dieser Sitzung. Phasen: idle → run → done. Zeiten in s aus clock().
let held = null;                                   // Prüfung: angehaltene Uhr (window.LSK.hold / step)
const clock = () => held === null ? performance.now() / 1000 : held;
const EXP = ['flow', 'type', 'catch'], hasExp = () => EXP.includes(S.mode), hasCard = () => hasExp() || S.mode === 'slip';
const RES = { flow: null, type: null, catch: null }, X = { ph: 'idle', kind: '', res: [], i: -1, k: 0 };
let seedN = 1 + Math.floor(Math.random() * 9000);
const sec = s => (Math.round(s * 10) / 10).toFixed(1) + ' s', cardEl = $('#exp'), kbtn = (v, h, c) => `<button type="button" data-x="${v}"${c ? ` class="${c}"` : ''}>${h}</button>`;
const NFLOW = 8, NTYPE = 5, seqOf = () => S.mode === 'type' ? R.FLOW2 : R.FLOW;
const CALL = { gear: '“Gear up!”', flap: '“Flaps one!”', sb: '“Speed brake!”' };
function idleRings() { for (const k in TARGETS) setRing(k, GREY2, 0, S.mode === 'flow' || S.mode === 'type'); }
function xReset() { X.ph = 'idle'; X.kind = S.mode; X.i = -1; X.res = []; X.msg = ''; X.bad = false; X.hand = null; for (const k in MOVT) MOVT[k] = { flap: 0.52, gear: -1 }[k] || 0; idleRings(); xDraw(); }
function xStart() { X.kind = S.mode; X.ph = 'run'; X.i = -1; X.res = []; X.msg = ''; X.bad = false; X.seed = ++seedN; X.n = S.mode === 'flow' ? NFLOW : S.mode === 'type' ? NTYPE : 8; if (S.mode === 'catch') X.plan = R.catchPlan(X.seed); xNext(); changed(); syncUi(); }
function xNext() {
  X.i++; X.k = 0; X.msg = ''; X.bad = false; X.err = 0; X.hab = 0; X.ts = clock();
  if (X.i >= X.n) {
    X.ph = 'done'; X.fin = performance.now(); if (X.kind === 'catch') { const b = X.res.filter(r => r.bad); X.stat = { caught: b.filter(r => r.hit).length, bad: b.length, fa: X.res.filter(r => !r.bad && r.hit).length, rt: b.filter(r => r.hit).map(r => r.rt) }; } else X.stat = { t: X.res.map(r => r.t), err: X.res.reduce((a, r) => a + r.err, 0), hab: X.res.reduce((a, r) => a + r.hab, 0) };
    RES[X.kind] = X.stat; idleRings(); xDraw(); syncUi(); return;
  }
  if (X.kind === 'catch') { X.sub = 'call'; X.tw = clock() + 1.3; X.hand = null; for (const k in MOVT) MOVT[k] = { flap: 0.52, gear: -1 }[k] || 0; } else { X.sub = 'go'; X.help = X.i < (X.kind === 'flow' ? 2 : 1) ? 1e9 : 0; idleRings(); }
  xDraw(); changed();
}
function flash(k, c) { X.fl = { k, c, t: clock() + 0.45 }; }
// ein Griff im Ablauf
function flowTap(k) {
  if (X.ph !== 'run' || X.sub !== 'go') return; const L = seqOf(), want = L[X.k], old = X.kind === 'type' ? R.FLOW[X.k] : null;
  if (k === want) { X.k++; flash(k, GRN2); X.msg = ''; X.bad = false; if (X.k === 6) { const t = clock() - X.ts; X.res.push({ t, err: X.err, hab: X.hab }); X.sub = 'fb'; X.tw = clock() + 1.5; X.msg = sec(t); } }
  else { X.err++; const h = old === k && old !== want; if (h) X.hab++; flash(k, RED2); X.bad = true; X.msg = h ? 'Old habit!' : 'Not that one'; X.help = Math.max(X.help, clock() + 1.8); }
  xDraw(); changed();
}
function xStop() { if (X.ph !== 'run' || X.kind !== 'catch' || X.sub !== 'move') return; const p = X.plan[X.i], rt = clock() - X.ts; X.res.push({ bad: p.bad, hit: true, rt }); X.sub = 'fb'; X.stopAt = HAND[1][0].clone(); X.tw = clock() + (p.bad ? 1.5 : 2.2); X.msg = p.bad ? `Caught in ${sec(rt)}` : 'It was the right lever'; X.bad = !p.bad; setRing(p.to, p.bad ? RED2 : GRN2, 0.3, true); xDraw(); changed(); }
function xTick(now, dt) {
  if (X.fl && now > X.fl.t) X.fl = null;
  if (S.mode === 'catch') {
    let to = REST[1][0]; const p = X.ph === 'run' ? X.plan[X.i] : null; LOOK[0] = AHEAD[0]; LOOK[1] = AHEAD[1];
    if (p && X.sub === 'call' && now >= X.tw) { X.sub = 'move'; X.ts = now; xDraw(); }
    if (p && X.sub === 'move') { const u = (now - X.ts) / p.dur; to = gpath(REST[1][0], gripP(p.to), clamp(u, 0, 1), X.i, 0, _g); if (u >= 1) { X.res.push({ bad: p.bad, hit: false, rt: null }); X.sub = 'fb'; X.tw = now + (p.bad ? 2.4 : 1.1); X.msg = p.bad ? `Missed: that was the ${TARGETS[p.to].n.toLowerCase()}` : 'Correct lever'; X.bad = p.bad; MOVT[p.to] = { gear: 1, flap: 1.04, sb: 0.6 }[p.to]; setRing(p.to, p.bad ? RED2 : GRN2, 0.3, true); xDraw(); } }
    else if (p && X.sub === 'fb') { to = X.stopAt || gripP(p.to); if (now >= X.tw) { X.stopAt = null; for (const k in TARGETS) setRing(k, GREY2, 0, false); xNext(); } }
    catchHand(to, dt, X.sub === 'fb' || X.sub === 'move' ? 22 : 7); setBrain(0, 0.5, false, 0); setBrain(1, 0.5, false, 0); dirty = true; return;
  }
  if (S.mode === 'slip' || X.ph !== 'run') return;
  if (X.sub === 'fb' && now >= X.tw) { xNext(); return; }
  const L = seqOf(), help = now < X.help; if (X.wasHelp !== help) { X.wasHelp = help; xDraw(); } for (const k in TARGETS) { const j = L.indexOf(k), f = X.fl && X.fl.k === k ? X.fl.c : null, nxt = help && X.sub === 'go' && j === X.k; setRing(k, f || (j < X.k ? GRN2 : nxt ? AMB2 : GREY2), f ? 0.5 : j < X.k ? 0.12 : nxt ? 0.3 + 0.15 * Math.sin(now * 7) : 0.04, true); } dirty = true;
}
function xInput(v) {
  if (S.mode === 'slip') { if (v === 'again') { slipStart(); xDraw(); } if (v === 'pause') { if (SL.t >= SL.P.end) slipStart(); else SL.run = !SL.run; SL.key = ''; } return; }
  if (v === 'start' || v === 'again') { xStart(); return; } if (v === 'stop') { xReset(); syncUi(); return; } if (v === 'curve') { act('mode:curve'); return; } if (v === 'STOP') { xStop(); return; }
  if (TARGETS[v]) flowTap(v);
}
/* ---------- Karte ---------- */
const chips = () => { const L = seqOf(), help = clock() < X.help; return `<div class="ch">${L.map((k, i) => `<span class="${i < X.k ? 'd' : i === X.k ? 'n' : ''}">${help || i < X.k ? TARGETS[k].n : '?'}</span>`).join('')}</div>`; };
function doneHtml() {
  const s = X.stat, btn = (a, b) => `<div class="r">${kbtn('again', 'Again')}${a ? kbtn(a, b, 'go') : ''}</div>`;
  if (X.kind === 'catch') return `<div class="h"><b>You caught ${s.caught} of ${s.bad} slips</b></div><p>${s.fa ? `You also stopped ${s.fa} correct movement${s.fa > 1 ? 's' : ''}. ` : ''}${s.caught === s.bad ? 'You looked at the hand, not only at the call. That is monitoring.' : 'The call sounded right, so the eyes did not check the hand. This is how slips get past two people.'}</p>${btn()}`;
  if (X.kind === 'type') return `<div class="h"><b>Old habit: ${s.hab} time${s.hab === 1 ? '' : 's'}</b><span class="ms">${s.err} wrong in all</span></div><p>${s.hab ? 'You knew the new order, and still the hand went to the old place.' : 'No slip. You were on your guard: that costs attention, and in daily flying it does not last.'}</p>${btn()}`;
  return `<div class="h"><b>${sec(s.t[0])} → ${sec(s.t[s.t.length - 1])}</b><span class="ms">${s.err} wrong</span></div><p>From your first to your last try. The early tries usually bring the most.</p>${btn('curve', 'Show my curve')}`;
}
function xHtml() {
  if (S.mode === 'slip') { const c = SL.c || ['', '', '']; return `<div class="h sl ${c[2]}"><span><small>${c[0]}</small><b>${c[1]}</b></span>${kbtn('pause', SL.P && SL.t >= SL.P.end ? 'Again' : SL.run ? 'Pause' : 'Go on', 'st')}</div>`; }
  if (X.ph === 'idle') { const [t, d] = { flow: ['Learn a flow by heart', `Tap six controls in a fixed order, <b>${NFLOW} times</b>. For two tries you see the list, after that you need your memory. The order is invented, so everybody starts from zero.`], type: ['Another type', `Same flow, but this aircraft wants <b>flap lever and gear lever swapped</b>: Radio, <b>Flap</b>, Speed brake, Autopilot, MCDU, <b>Gear</b>. ${NTYPE} tries, as fast as you can.${RES.flow ? '' : ' Learn the first flow before this one, otherwise there is no habit yet.'}`], catch: ['You are the monitor', 'You hear a call, then the first officer reaches out. If the hand goes to the <b>wrong lever</b>, press <b>Stop!</b> before it arrives. Eight calls.'] }[S.mode]; return `<div class="h"><b>${t}</b></div><p>${d}</p><div class="r">${kbtn('start', 'Start', 'go')}</div>`; }
  if (X.ph === 'done') return doneHtml(); const top = t => `<div class="h"><b>${t}</b><span class="ms${X.bad ? ' bad' : ''}">${X.msg || `${Math.min(X.i + 1, X.n)} of ${X.n}`}</span>${kbtn('stop', 'End', 'st')}</div>`;
  if (S.mode === 'catch') return top(CALL[X.plan[X.i].want]) + `<div class="k n1${X.sub === 'move' ? '' : ' off'}">${kbtn('STOP', 'Stop!', 'big')}</div>`;
  return top(X.sub === 'fb' ? 'Done' : `Try ${X.i + 1}: ${clock() < X.help ? 'follow the list' : 'by heart'}`) + chips();
}
function xDraw() { const on = hasCard(); cardEl.hidden = !on; if (!on) return; const h = xHtml(); if (cardEl._h !== h) { cardEl._h = h; cardEl.innerHTML = h; } }
// «Stop!» reagiert schon beim Drücken; nach dem Drücken wechselt die Karte, der Klick desselben Tipps zählt nur, was dort begonnen hat
let downX = '';
cardEl.addEventListener('pointerdown', e => { const b = e.target.closest('[data-x]'); downX = b && performance.now() - (X.fin || -1e9) > 400 ? b.dataset.x : ''; if (b && b.dataset.x === 'STOP') { e.preventDefault(); xStop(); } });
cardEl.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b || b.dataset.x === 'STOP' && e.detail !== 0 || (e.detail !== 0 && downX !== b.dataset.x)) return; xInput(b.dataset.x); });
const scr = p => { const v = p.clone().project(camera), r = cv.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height, v.z]; };
function xTap(x, y) { if (X.ph !== 'run' || (S.mode !== 'flow' && S.mode !== 'type')) return; let b = null, d = Math.min(90, stage.clientWidth * 0.14); for (const k in TARGETS) { const s = scr(TARGETS[k].p), q = Math.hypot(s[0] - x, s[1] - y); if (q < d) { d = q; b = k; } } if (b) flowTap(b); }
document.addEventListener('keydown', e => { if (S.mode === 'catch' && X.ph === 'run' && e.code === 'Space' && !e.repeat) { e.preventDefault(); xStop(); } });
