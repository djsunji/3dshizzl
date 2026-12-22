// Die sechs Versuche im Cockpit. X hält den laufenden Versuch, RES die Ergebnisse dieser Sitzung.
// Phasen: idle (Anleitung, Start) → run → ask (Fragen danach) → done (Ergebnis). Zeiten in s aus clock().
let held = null;                                   // Prüfung: angehaltene Uhr (window.HIP.hold / step)
const clock = () => held === null ? performance.now() / 1000 : held;
const RES = { react: {}, runs: [], span: {}, dist: null, radio: null, dual: null, count: null, flick: {} };
const X = { ph: 'idle', kind: '', t0: 0 };
const EXP = ['react', 'span', 'radio', 'dual', 'count', 'flick'];
let seedN = 1 + Math.floor(Math.random() * 9000);
const ms = s => fmt(s * 1000) + ' ms', m0 = s => Math.round(R.dist(s)) + ' m';
const kbtn = (v, h, c) => `<button type="button" data-x="${v}"${c ? ` class="${c}"` : ''}>${h}</button>`;
const condName = o => o.rare ? 'Long watch' : (o.n === 1 ? '1 key' : o.n + ' keys') + (o.stress ? ', time pressure' : '') + (o.moving ? ', keys move' : '');
const reactKey = o => o.rare ? 'rare' : o.n + (o.stress ? 's' : '') + (o.moving ? 'm' : '');

/* ---------- Anleitungen ---------- */
const INFO = {
  react: () => S.rare ? ['Long watch', 'Three cautions in about 45 seconds. Watch the screen and press <b>HYD</b> each time.'] : S.n === 1 ? ['Reaction time, one key', '<b>HYD</b> will appear on the screen. Press the key as soon as you see it, six times.'] : [`Reaction time, ${S.n} keys`, `The screen names a system. Press its key, ten times.${S.moving ? ' <b>The keys change places.</b>' : ''}${S.stress ? ' <b>Beat the bar.</b>' : ''}`],
  span: () => S.dist ? ['Interrupted', 'Remember five digits. A few sums come in between, then type the digits. Three rounds.'] : S.chunk ? ['Digits in groups', 'The digits come in groups of three. Type them back. Each time you are right, one more is added.'] : ['How many digits?', 'Digits appear one by one. Type them back. Each time you are right, one more is added.'],
  radio: () => ['A busy frequency', `You are <b>${R.OWN}</b>. Press the button only when the call is for you.`],
  dual: () => ['Two tasks at once', '1. Keep the wings level. 2. Only cancel the caution light. 3. Both together. 48 seconds.'],
  count: () => ['Count the speed alerts', 'You are on final approach. The speed box on the PFD turns <b>amber</b> now and then. Count exactly how often.'],
  flick: () => ['Find the change', `One thing in the cockpit keeps changing. Tap it. Four rounds${S.blank ? ', with a blank in between' : ', no blank'}.`],
};
function xReset() { X.ph = 'idle'; X.kind = S.mode; X.typed = []; X.item = null; X.stick = 0; X.bank = 0; X.msg = ''; X.held = 0; say(null); $('#blank').hidden = true; $('#ring').hidden = true; idleScreens(); xDraw(); }
function idleScreens() {
  if (inStudio()) return; X.bank = 0; X.mc = X.mw = 0; X.lab = false;
  cockpitRest(); applyItem('', 0); drawPFD({ spd: 142, alt: 1800, pitch: 2, bank: 0 }); placeWorld(2600, 160, 0, 0); placeOther(0);
  if (S.mode === 'react') { drawEWD({ msg: ['READY'] }); drawSD(0); }
  if (S.mode === 'span') drawEWD({ msg: ['READY'] });
  if (S.mode === 'radio') drawND({ tr: TRAF });
  if (S.mode === 'dual') placeWorld(4200, 420, 0, 0);
  if (S.mode === 'flick') placeWorld(3600, 620, 0, 0);
}
const TRAF = [[-190, 300, 'Seagull 88', DWHT], [90, 420, 'Condor 730', DWHT], [120, 200, 'Alpine 241', DWHT], [-90, 470, 'Nordic 5K', DWHT], [-230, 130, 'Bluebird 402', DWHT]];
function xStart() {
  X.kind = S.mode; X.ph = 'run'; X.t0 = clock(); X.seed = ++seedN; X.res = []; X.i = -1; X.msg = ''; X.typed = []; $('#ring').hidden = true;
  if (S.mode === 'react') { X.o = { n: S.rare ? 1 : S.n, stress: !S.rare && S.stress, moving: !S.rare && S.moving && S.n > 1, rare: S.rare }; X.plan = R.reactPlan(X.o, X.seed); reactNext(); }
  if (S.mode === 'span') { X.o = { chunk: S.chunk && !S.dist, dist: S.dist }; X.len = X.o.dist ? 5 : X.o.chunk ? 6 : 4; X.best = 0; X.bad = 0; X.round = 0; spanNext(); }
  if (S.mode === 'radio') { X.plan = R.radioPlan(X.seed); X.hit = 0; X.miss = 0; X.fa = 0; X.near = 0; X.last = -1; X.ans = false; }
  if (S.mode === 'dual') { X.ev = R.dualPlan(X.seed).map(t => ({ t })); X.err = { fly: [], both: [] }; X.rt = { watch: [], both: [] }; X.lost = { watch: 0, both: 0 }; X.bank = 0; X.stick = 0; X.k0 = clock(); }
  if (S.mode === 'count') { X.plan = R.countPlan(X.seed); X.replay = false; }
  if (S.mode === 'flick') { X.L = R.shuffle(ITEMS.map(x => x.k), R.rng(X.seed)).slice(0, 4); X.o = { blank: S.blank }; flickNext(); }
  xDraw(); changed();
}
function finish() { X.ph = 'done'; X.fin = performance.now(); X.mc = X.mw = 0; $('#blank').hidden = true; say(null); syncUi(); xDraw(); if (LES && LES.refresh) LES.refresh(); }

/* ---------- Reaktion ---------- */
function reactNext() {
  X.i++; if (X.i >= X.plan.length) { const s = R.reactStats(X.res), k = reactKey(X.o); RES.react[k] = Object.assign({ o: X.o }, s); if (!X.o.rare && X.o.n > 1 && s.ok) RES.runs.push(s.mean); X.stat = s; drawEWD({ msg: ['TEST COMPLETE'] }); finish(); return; }
  X.sub = 'wait'; X.tw = clock() + X.plan[X.i].wait; X.mc = 0; drawEWD({ msg: [X.o.rare ? 'MONITOR' : 'READY'] });
}
function reactHit(k) {
  const now = clock(), p = X.plan[X.i];
  if (X.sub === 'wait') { if (X.o.rare || X.falseI === X.i + ':' + X.t0) return; X.falseI = X.i + ':' + X.t0; X.msg = 'Too early'; X.tw = now + 1.4; xDraw(); return; }
  const rt = now - X.ts, ok = k === p.k; X.res.push({ rt, ok }); X.msg = ok ? ms(rt) : `Wrong key: ${R.KEYS[p.k]} was asked`; drawSD({ t: R.KEYS[k], s: ok ? 'PAGE' : 'WRONG PAGE', c: ok ? DGRN : DAMB }); reactNext(); xDraw(); changed();
}
function reactTick(now) {
  const p = X.plan[X.i]; if (X.sub === 'wait') { if (now >= X.tw) { X.sub = 'go'; X.ts = now; X.mc = 1; X.msg = ''; drawEWD({ big: { t: R.KEYS[p.k], s: 'FAULT' }, prog: X.o.stress ? 1 : undefined }); xDraw(); } return; }
  const lim = X.o.stress ? R.limit(X.o.n) : 5, u = (now - X.ts) / lim; if (X.o.stress) { X.mw = 1; drawEWD({ big: { t: R.KEYS[p.k], s: 'FAULT', c: DRED }, prog: Math.max(0, Math.round((1 - u) * 30) / 30) }); }
  if (u >= 1) { X.res.push({ rt: lim, ok: false }); X.msg = 'Too late'; reactNext(); xDraw(); }
}

/* ---------- Ziffern ---------- */
function spanNext() { X.seed = ++seedN; X.dg = R.digits(X.len, X.seed); X.ch = R.chunks(X.dg, X.o.chunk ? 3 : 1); X.sub = 'show'; X.ts = clock() + 0.7; X.typed = []; X.q = null; drawEWD({ msg: [X.len + ' DIGITS'] }); xDraw(); }
const HOLD = 12;
function spanTick(now) {
  const t = now - X.ts;
  if (X.sub === 'show') {
    if (t < 0) return; let a = 0, on = null; for (const c of X.ch) { const d = 0.95 * c.length; if (t < a + d) { on = t < a + d - 0.18 ? c.join('') : ''; break; } a += d; }
    if (on === null) { if (X.o.dist) { X.sub = 'hold'; X.ts = now; X.sr = R.rng(X.seed); X.q = R.sum(X.sr); drawEWD({ msg: ['WAIT'] }); } else toType(); xDraw(); } else drawEWD({ big: { t: on || ' ', c: DWHT } }); return;
  }
  if (X.sub === 'hold' && t > HOLD) { toType(); xDraw(); }
  if (X.sub === 'fb' && t > 1.7) { if (X.o.dist) { if (X.round >= 3) { const g = X.res.reduce((a, b) => a + b, 0) / 15; RES.dist = g; X.stat = g; drawEWD({ msg: ['TEST COMPLETE'] }); finish(); } else spanNext(); } else if (X.bad >= 2 || X.len > 12) { RES.span[X.o.chunk ? 'chunk' : 'one'] = X.best; X.stat = X.best; drawEWD({ msg: ['TEST COMPLETE'] }); finish(); } else spanNext(); }
}
function toType() { X.sub = 'type'; showTyped(); }
const showTyped = () => drawEWD({ big: { t: (X.typed.join('') + '−'.repeat(X.len - X.typed.length)), c: DCYN, s: 'TYPE THE DIGITS' } });
function spanKey(v) {
  if (X.sub !== 'type') return; if (v === 'del') X.typed.pop(); else if (X.typed.length < X.len) X.typed.push(+v); showTyped();
  if (X.typed.length === X.len) {
    const right = X.typed.filter((d, i) => d === X.dg[i]).length, ok = right === X.len; X.round++; X.res.push(right); X.sub = 'fb'; X.ts = clock(); X.ok = ok; X.msg = ok ? 'Right' : 'It was ' + X.ch.map(c => c.join('')).join(X.o.chunk ? ' ' : ''); if (!X.o.dist) { if (ok) { X.best = Math.max(X.best, X.len); X.len++; X.bad = 0; } else X.bad++; }
    drawEWD({ big: { t: X.dg.join(''), c: ok ? DGRN : DAMB, s: ok ? 'RIGHT' : 'IT WAS' } });
  } xDraw();
}

/* ---------- Funk ---------- */
const CALLT = 3.1;
function say(txt) { try { if (!window.speechSynthesis) return; if (!txt) { speechSynthesis.cancel(); return; } if (!S.voice) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt.replace(/(\d)/g, '$1 ').replace('.', ' decimal ')); u.lang = 'en-GB'; u.rate = 1.25; speechSynthesis.speak(u); } catch (e) { S.voice = false; } }
function radioTick(now) {
  const i = Math.floor((now - X.t0 - 1) / CALLT), L = X.plan.L; if (i === X.last || i < 0) return;
  if (X.last >= 0 && L[X.last] && L[X.last].own && !X.ans) X.miss++;
  X.last = i; X.ans = false; X.msg = ''; if (i >= L.length) { X.ph = 'ask'; X.sub = 'said'; xDraw(); return; }
  say(L[i].w + ', ' + L[i].say); xDraw();
}
function radioHit() { const c = X.plan.L[X.last]; if (!c || X.ans) return; X.ans = true; if (c.own) { X.hit++; X.msg = 'Yes, that was you'; } else { X.fa++; if (c.near) X.near++; X.msg = `No: that was ${c.w}`; } xDraw(); changed(); }

/* ---------- Fliegen und melden ---------- */
function dualPart(t) { let a = 0; for (const [k, d] of R.DUAL) { if (t < a + d) return [k, t - a, d]; a += d; } return null; }
function dualTick(now, dt) {
  const t = now - X.t0, p = dualPart(t); if (!p) {
    const e = k => R.mean(X.err[k]), r = k => R.mean(X.rt[k]); RES.dual = X.stat = { b1: e('fly'), b2: e('both'), r1: r('watch'), r2: r('both'), m1: X.lost.watch, m2: X.lost.both, n1: X.rt.watch.length + X.lost.watch, n2: X.rt.both.length + X.lost.both }; X.bank = 0; idleScreens(); finish(); return;
  }
  if (p[0] !== X.part) { X.part = p[0]; X.bank = 0; X.stick = 0; xDraw(); }
  const st = clamp((X.stick || 0) + ((X.keyR ? 1 : 0) - (X.keyL ? 1 : 0)), -1, 1);
  if (X.part === 'watch') X.bank *= Math.exp(-dt * 3); else { for (let q = dt; q > 1e-6; q -= 0.02) { X.bank = R.bankStep(X.bank, st, t - q, Math.min(q, 0.02)); } if (p[1] > 1.5) X.err[X.part].push(Math.abs(X.bank)); }
  const ev = X.ev.find(e => !e.done && t >= e.t); X.mc = ev ? 1 : 0; if (ev && !ev.s) ev.s = now; if (ev && now - ev.s > 1.9) { ev.done = 1; X.lost[X.part === 'both' ? 'both' : 'watch']++; X.msg = 'Light missed'; xDraw(); }
  drawPFD({ spd: 210, alt: 4000, pitch: 2, bank: X.bank, fma: ['SPEED', 'ALT', 'HDG'] }); placeWorld(4200 - 60 * t, 420, X.bank, 0);
}
function dualHit() { const t = clock() - X.t0, ev = X.ev.find(e => !e.done && t >= e.t); if (!ev) return; ev.done = 1; const rt = clock() - (ev.s || clock()); X.rt[X.part === 'both' ? 'both' : 'watch'].push(rt); X.msg = ms(rt); X.mc = 0; xDraw(); changed(); }

/* ---------- Zählen ---------- */
function countScene(t) {
  const d = 1600 - 70 * t, on = R.countOn(X.plan, t); placeWorld(d, (d + 300) * Math.tan(3 * DEG), 0.7 * Math.sin(t * 0.9), 0); placeOther(R.intruder(t));
  drawPFD({ spd: on ? 153 : 139 + Math.round(2 * Math.sin(t * 1.3)), alt: 1400 + (d + 300) * 0.052 * 3.28, pitch: 1.5, bank: 0.7 * Math.sin(t * 0.9), amber: on });
}
function countTick(now) { const t = now - X.t0; countScene(Math.min(t, R.COUNT_T)); X.lab = X.replay && t > 6; if (t >= R.COUNT_T) { if (X.replay) finish(); else { X.ph = 'ask'; X.sub = 'n'; const n = X.plan.n, r = R.rng(X.seed), a = n - 1 - Math.floor(r() * 2); X.opts = [a, a + 1, a + 2, a + 3]; xDraw(); } } }

/* ---------- Veränderung finden ---------- */
function flickNext() { X.i++; if (X.i >= X.L.length) { const k = X.o.blank ? 'blank' : 'still', f = X.res.filter(x => !x.gave); RES.flick[k] = X.stat = { mean: R.mean(X.res.map(x => x.t)), found: f.length, n: X.res.length }; applyItem('', 0); finish(); return; } X.item = X.L[X.i]; X.sub = 'look'; X.ts = clock(); X.miss = 0; X.st = ''; X.msg = ''; $('#ring').hidden = true; xDraw(); }
function flickTick(now) {
  const t = now - X.ts, per = 0.62, gap = X.o.blank ? 0.13 : 0, c = per + gap, i = Math.floor(t / c), blank = X.o.blank && t - i * c > per;
  if (X.sub === 'found') { if (now - X.tf > 2) { flickNext(); return; } }
  $('#blank').hidden = !(blank && X.sub === 'look'); const st = i % 2; if (st !== X.st) { X.st = st; applyItem(X.item, st); }
  if (X.sub === 'look' && t > 45) flickFound(true);
}
function flickFound(gave) { const it = ITEMS.find(q => q.k === X.item); X.res.push({ t: clock() - X.ts, gave }); X.sub = 'found'; X.tf = clock(); X.msg = `${gave ? 'Here' : 'Found after ' + f1(clock() - X.ts) + ' s'}: <b>${it.n}</b>, ${it.s}`; $('#blank').hidden = true; ringAt(it); xDraw(); }
function scr(p) { const v = ACF.localToWorld(p.clone()).project(camera); return [(v.x + 1) / 2 * stage.clientWidth, (1 - v.y) / 2 * stage.clientHeight]; }
function ringAt(it) { const [x, y] = scr(it.at()), r = $('#ring'); r.style.left = x + 'px'; r.style.top = y + 'px'; r.hidden = false; }
function flickTap(cx, cy) {
  if (X.kind !== 'flick' || X.ph !== 'run' || X.sub !== 'look') return; const b = stage.getBoundingClientRect(), x = cx - b.left, y = cy - b.top; let best = null, bd = 1e9; for (const it of ITEMS) for (const f of [it.at, it.also]) if (f) { const [a, c] = scr(f()), d = Math.hypot(a - x, c - y); if (d < bd) { bd = d; best = it.k; } }
  if (best === X.item && bd < Math.max(36, stage.clientHeight * 0.085)) flickFound(false); else { X.miss++; X.msg = 'Not there'; xDraw(); }
}

/* ---------- Eingabe, Uhr ---------- */
function xInput(v) {
  if (v === 'start') return xStart(); if (v === 'stop') return xReset();
  if (v === 'again') return xStart();
  if (v === 'replay') { X.ph = 'run'; X.t0 = clock(); X.replay = true; xDraw(); return; }
  if (X.ph === 'run') { if (X.kind === 'react') reactHit(+v); if (X.kind === 'span') { if (v[0] === 's') { X.good = +v.slice(1) === X.q.c; X.q = R.sum(X.sr); xDraw(); } else spanKey(v); } if (X.kind === 'radio') radioHit(); if (X.kind === 'dual') dualHit(); if (X.kind === 'flick') { if (X.sub === 'look') flickFound(true); } }
  else if (X.ph === 'ask') {
    if (X.kind === 'radio') { RES.radio = X.stat = { hit: X.hit, fa: X.fa, miss: X.miss, near: X.near, know: v !== 'no' && +v === X.plan.ask.c }; finish(); }
    if (X.kind === 'count') { if (X.sub === 'n') { X.said = +v; X.sub = 'saw'; xDraw(); } else { RES.count = X.stat = { said: X.said, n: X.plan.n, saw: v === '1' }; X.lab = true; finish(); } }
  }
}
function xTick(now, dt) {
  if (X.ph !== 'run' || X.kind !== S.mode) return; const k = X.kind; if (k === 'react') reactTick(now); if (k === 'span') spanTick(now); if (k === 'radio') radioTick(now); if (k === 'dual') dualTick(now, dt); if (k === 'count') countTick(now); if (k === 'flick') flickTick(now);
}

/* ---------- Karte im Bild ---------- */
const cardEl = $('#exp');
function resultHtml() {
  const s = X.stat;
  if (X.kind === 'react') { const o = X.o, base = RES.react['1'], err = s.err ? `, ${s.err} of ${s.n} wrong or late` : ', no errors'; let t = s.ok ? `<b>${ms(s.mean)}</b> on average${err}. At 140 kt you travel <b>${m0(s.mean)}</b> before your finger moves.` : `All ${s.n} missed.`; const c = o.stress ? RES.react[o.n + (o.moving ? 'm' : '')] : o.moving ? RES.react[o.n + ''] : o.n > 1 || o.rare ? base : null, cn = o.stress ? 'without pressure' : o.moving ? 'with fixed keys' : 'with one key'; if (c && c.ok && s.ok) t += ` Before, ${cn}: ${ms(c.mean)}${o.stress ? `, ${c.err} errors` : ''}.`; return t; }
  if (X.kind === 'span') { if (X.o.dist) return `<b>${pc(s)}</b> of the digits in the right place, after only ${HOLD} seconds of sums. Without the sums, five digits are easy.`; const c = RES.span[X.o.chunk ? 'one' : 'chunk']; return `You held <b>${s || 'fewer than ' + (X.o.chunk ? 6 : 4)} digits</b>${X.o.chunk ? ', in groups of three' : ''}. ${c !== undefined ? `Before, ${X.o.chunk ? 'one by one' : 'in groups'}: ${c}.` : 'Most people manage 5 to 9.'}`; }
  if (X.kind === 'radio') return `Your calls: <b>${s.hit} of 4</b>. False alarms: <b>${s.fa}</b>${s.near ? `, ${s.near} on a similar callsign` : ''}. ${s.know ? 'You even remembered what another crew was told: rare.' : 'What the other crews were told is gone: you filtered it out.'}`;
  if (X.kind === 'dual') { const r = s.r1 && s.r2 ? `light ${ms(s.r1)} → <b>${ms(s.r2)}</b>` : `lights answered ${s.n1 - s.m1} of ${s.n1} → <b>${s.n2 - s.m2} of ${s.n2}</b>`; return `Alone → together: bank error ${f1(s.b1)}° → <b>${f1(s.b2)}°</b>, ${r}${s.m1 + s.m2 ? `, missed ${s.m1} → ${s.m2}` : ''}.`; }
  if (X.kind === 'count') return `${s.n} alerts, you said ${s.said}. ${s.saw ? 'And you <b>saw the A321neo</b> taxi onto your runway. Many people miss it.' : '<b>An A321neo taxied onto your runway</b> while you counted.'}`;
  if (X.kind === 'flick') { const c = RES.flick[X.o.blank ? 'still' : 'blank']; return `Found ${s.found} of ${s.n}, on average <b>${f1(s.mean)} s</b> each. ${c ? `${X.o.blank ? 'Without' : 'With'} the blank: ${f1(c.mean)} s.` : X.o.blank ? 'Now try it without the blank.' : 'Now try it with the blank.'}`; }
  return '';
}
function xHtml() {
  const k = S.mode, inf = INFO[k](), msg = `<span class="ms">${X.msg || ''}</span>`, stop = kbtn('stop', 'Stop', 'st');
  if (X.ph === 'idle' || X.kind !== k) return `<div class="h"><b>${inf[0]}</b></div><p>${inf[1]}</p><div class="r">${kbtn('start', 'Start', 'go')}</div>`;
  if (X.ph === 'done') return `<div class="h"><b>Result</b></div><p>${resultHtml()}</p><div class="r">${k === 'count' ? kbtn('replay', 'Watch it again', 'sec') : ''}${kbtn('again', k === 'count' ? 'New run' : 'Again', 'go')}</div>`;
  if (X.ph === 'ask') {
    if (k === 'radio') return `<p>One more question: what was <b>${X.plan.ask.w}</b> told to do?</p><div class="k n2">${X.plan.ask.a.map((a, i) => kbtn(i, a)).join('')}${kbtn('no', 'I don\'t know')}</div>`;
    return X.sub === 'n' ? `<p>How many times did the speed turn amber?</p><div class="k n4">${X.opts.map(a => kbtn(a, a)).join('')}</div>` : `<p>Did anything unusual happen outside?</p><div class="k n3">${kbtn(0, 'No, nothing')}${kbtn(2, 'A vehicle crossed the runway')}${kbtn(1, 'An aircraft entered the runway')}</div>`;
  }
  const head = (a, b) => `<div class="h"><b>${a}</b>${msg}${stop}</div>${b || ''}`;
  if (k === 'react') { const o = X.o, L = X.sub === 'go' ? X.plan[X.i].order : [...Array(o.n).keys()]; return head(o.rare ? 'Keep watching' : `${X.i + 1} of ${X.plan.length}`, `<div class="k n${Math.min(4, o.n)}">${L.map(i => kbtn(i, R.KEYS[i])).join('')}</div>`); }
  if (k === 'span') {
    if (X.sub === 'hold') return head(`${X.q.q} = ?`, `<div class="k n3">${X.q.a.map((a, i) => kbtn('s' + i, a)).join('')}</div>`);
    return head(X.sub === 'show' ? 'Watch the screen' : X.sub === 'type' ? 'Type the digits' : X.ok ? 'Right' : 'Not quite', `<div class="k n6${X.sub === 'type' ? '' : ' off'}">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(d => kbtn(d, d)).join('')}${kbtn('del', '⌫', 'w2')}</div>`).replace('class="ms"', X.sub === 'fb' && !X.ok ? 'class="ms bad"' : 'class="ms"');
  }
  if (k === 'radio') { const c = X.plan.L[X.last]; return head(`You are ${R.OWN}`, `<p class="call">${c ? `“${c.w}, ${c.say}.”` : 'Listen …'}</p><div class="k n1">${kbtn('us', 'That\'s us')}</div>`); }
  if (k === 'dual') { const p = X.part; return head(p === 'fly' ? '1. Keep the wings level' : p === 'watch' ? '2. Only cancel the light' : '3. Both together', `<div class="du"><div class="pad${p === 'watch' ? ' off' : ''}" id="pad"><span>◂ left</span><span class="r">right ▸</span><i></i></div>${kbtn('mc', 'MASTER CAUT', p === 'fly' ? 'mc off' : 'mc')}</div>`); }
  if (k === 'count') return head(X.replay ? 'Now look at the runway' : 'Count the amber speed boxes', X.replay ? '' : '<p>Keep counting in your head.</p>');
  if (k === 'flick') return X.sub === 'found' ? `<div class="h"><span class="ms l">${X.msg}</span>${stop}</div>` : head(`Round ${X.i + 1} of 4: tap what changes`, `<div class="r">${kbtn('give', 'Show me', 'sec')}</div>`);
  return '';
}
function xDraw() {
  const on = !inStudio(); cardEl.hidden = !on; if (!on) return; const h = xHtml(); if (cardEl._h !== h) { cardEl._h = h; cardEl.innerHTML = h; padInit(); }
}
// Tasten reagieren schon beim Drücken, damit die Zeit stimmt
// Nach dem Drücken wechselt die Karte, der Klick desselben Tipps trifft dann eine neue Taste («Again»): nur zählen, was dort auch begonnen hat
let downX = '';
cardEl.addEventListener('pointerdown', e => { const b = e.target.closest('[data-x]'); downX = b && performance.now() - (X.fin || -1e9) > 500 ? b.dataset.x : ''; if (!b || /^(start|stop|again|replay)$/.test(b.dataset.x)) return; e.preventDefault(); X.pd = performance.now(); xInput(b.dataset.x); });
cardEl.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b || (e.detail !== 0 && downX !== b.dataset.x)) return; if (/^(start|stop|again|replay)$/.test(b.dataset.x)) xInput(b.dataset.x); else if (e.detail === 0) xInput(b.dataset.x); });
function padInit() {
  const p = $('#pad'); if (!p) return; const k = p.querySelector('i'), set = e => { const r = p.getBoundingClientRect(); X.stick = clamp(((e.clientX - r.left) / r.width - 0.5) * 2.3, -1, 1); k.style.left = 50 + X.stick * 40 + '%'; }, off = () => { X.stick = 0; k.style.left = '50%'; };
  p.addEventListener('pointerdown', e => { p.setPointerCapture(e.pointerId); set(e); e.preventDefault(); }); p.addEventListener('pointermove', e => { if (p.hasPointerCapture(e.pointerId)) set(e); }); p.addEventListener('pointerup', off); p.addEventListener('pointercancel', off);
}
document.addEventListener('keydown', e => {
  if (inStudio() || X.ph !== 'run' || e.ctrlKey || e.metaKey || e.altKey) return; const d = /^[0-9]$/.test(e.key) ? +e.key : -1; let ok = true;
  if (X.kind === 'dual' && e.key === 'ArrowLeft') X.keyL = 1; else if (X.kind === 'dual' && e.key === 'ArrowRight') X.keyR = 1; else if (e.repeat) return;
  else if (X.kind === 'dual' && (e.key === ' ' || e.key === 'Enter')) dualHit(); else if (X.kind === 'radio' && (e.key === ' ' || e.key === 'Enter')) radioHit();
  else if (X.kind === 'span' && d >= 0) spanKey(d); else if (X.kind === 'span' && e.key === 'Backspace') spanKey('del');
  else if (X.kind === 'react' && X.o.n === 1 && e.key === ' ') reactHit(0); else if (X.kind === 'react' && d >= 1 && d <= X.o.n) reactHit(X.sub === 'go' ? X.plan[X.i].order[d - 1] : d - 1); else ok = false;
  if (ok) e.preventDefault();
});
document.addEventListener('keyup', e => { if (e.key === 'ArrowLeft') X.keyL = 0; if (e.key === 'ArrowRight') X.keyR = 0; });
