// Versuche: der Lernende ist die Versuchsperson. X hält den laufenden Versuch, RES die Ergebnisse dieser Sitzung.
// Phasen: idle (Anleitung) → run → done (Ergebnis). Die Karte #exp reagiert nur auf Klicks.
let held = null;                                   // Prüfung: angehaltene Uhr (window.STRESS.hold / step)
const clock = () => held === null ? performance.now() / 1000 : held, cardEl = $('#exp');
const RES = { quick: {}, rule: null, frame: {}, pass: {}, eyes: null, anchor: null }, X = { ph: 'idle', kind: '', F: null };
let seedN = 1 + Math.floor(Math.random() * 9000);
const kb = (v, h, c) => `<button type="button" data-x="${v}"${c ? ` class="${c}"` : ''}>${h}</button>`;
const hd = (b, m, bad) => `<div class="h"><b>${b}</b><span class="ms${bad ? ' bad' : ''}">${m || ''}</span></div>`, goR = (...b) => `<div class="r">${b.join('')}</div>`;
const ft100 = v => fmt(Math.round(v / 100) * 100) + ' ft';
const isX = () => ['quick', 'rule', 'eyes', 'anchor', 'frame'].includes(S.mode) || (S.mode === 'pass' && S.fly);
const INFO = {
  quick: () => ['Which airport?', `Eight times two airports. Only <b>one</b> of them meets all four limits. ${S.press ? 'You have <b>three seconds</b> each time.' : 'You have <b>15 seconds</b> each time.'}`],
  rule: () => ['Find the rule', 'I have a rule for three numbers. <b>2 4 6</b> fits it. Test other numbers, then tell me the rule.'],
  eyes: () => ['Fresh eyes', 'Six pictures from the same place, about 6 km before the pass. Would you <b>go on</b>?'],
  anchor: () => ['How far is the pass?', 'The pink pole stands on the Gotthard pass. Four views, two questions each.'],
  frame: () => ['Slot delay', 'Your flight has a delay of <b>four hours</b>. Two offers, twice. Decide by feeling.'],
  pass: () => ['Fly to Ambrì', S.gate ? 'Same flight. Your limit was set <b>on the ground</b>: at the green line the cloud base must be 2,000 ft above the pass, or you turn back.' : 'You fly from Göschenen over the Gotthard pass (6,909 ft) to Ambrì. Friends are waiting. The clouds come down. Turn back when <b>you</b> think it is time.'],
};
function xReset() { X.ph = 'idle'; X.kind = S.mode; X.mc = 0; X.msg = ''; X.F = null; X.res = []; if (S.mode === 'rule' || S.mode === 'quick') ckIdle(); xDraw(); }
function ckIdle() { cockpitRest(); drawPFD({ spd: 250, alt: 9000, pitch: 2, bank: 0, fma: ['SPEED', 'ALT', 'NAV'] }); drawND({}); drawSD(0); placeWorld(4000, 700, 0, 0); placeOther(0); drawEWD(S.mode === 'rule' ? { big: { t: '2 4 6', c: DGRN, s: 'FITS THE RULE' } } : { msg: ['READY'] }); }
function xStart() {
  X.kind = S.mode; X.ph = 'run'; X.t0 = clock(); X.seed = ++seedN; X.res = []; X.i = -1; X.msg = ''; X.mc = 0;
  if (S.mode === 'quick') { X.plan = R.quickPlan(X.seed); X.press = S.press; X.w = 0; quickNext(); }
  if (S.mode === 'rule') { X.test = []; X.left = R.TRI.map((_, i) => i); X.sub = 'test'; }
  if (S.mode === 'eyes') { X.ord = R.shuffle(R.EYES, R.rng(X.seed)); X.i = 0; }
  if (S.mode === 'anchor') { const r = R.rng(X.seed), o = R.shuffle([0, 1, 2, 3], r), f = r() < 0.5 ? 0 : 1; X.q = o.map((v, i) => ({ v, a: R.ANCH[(i + f) % 2] })); X.i = 0; X.sub = 'cmp'; X.est = 8; go('spot', true); }
  if (S.mode === 'frame') { X.i = 0; X.ans = {}; go('all', true); }
  if (S.mode === 'pass') { X.F = null; X.sub = 'fly'; S.t = 0; S.play = true; }
  xDraw(); changed(); syncUi();
}
function finish() { X.ph = 'done'; X.mc = 0; xDraw(); changed(); syncUi(); }
/* ---------- Zwei Flugplätze ---------- */
function quickNext() { X.i++; X.mc = 0; if (X.i >= 8) { const ok = X.res.filter(q => q.ok).length; RES.quick[X.press ? 'press' : 'calm'] = X.stat = { ok, rt: R.mean(X.res.map(q => q.rt)), late: X.res.filter(q => q.late).length, warn: X.plan.warn.length, kill: X.res.filter(q => !q.ok && !q.late).map(q => R.LIM[q.kill][0]) }; X.sub = 'ask'; drawEWD({ msg: ['DONE'] }); xDraw(); return; } X.ts = clock(); X.sub = 'go'; X.lamp = X.plan.warn.includes(X.i); xDraw(); }
function quickHit(c) { if (X.sub !== 'go') return; const p = X.plan.L[X.i], late = c < 0; X.res.push({ ok: c === p.c, rt: clock() - X.ts, late, kill: p.kill }); quickNext(); }
function quickTick(now) { if (X.sub !== 'go') return; const lim = X.press ? R.QT.press : R.QT.calm, u = (now - X.ts) / lim; X.mc = X.lamp && now - X.ts > (X.press ? 0.4 : 1.2) && now - X.ts < (X.press ? 2.0 : 3.4) ? 1 : 0; const b = $('#exp .bar i'); if (b) b.style.width = clamp(1 - u, 0, 1) * 100 + '%'; drawEWD({ big: { t: 'DIVERT', c: DAMB, s: `${X.i + 1} OF 8` } }); if (u >= 1) quickHit(-1); }
/* ---------- Regel ---------- */
const RULES = ['Even numbers, two more each time', 'Always two more', 'The same step each time', 'Any numbers going up'];
function ruleKey(v) {
  if (v[0] === 't') { const i = +v.slice(1), q = R.TRI[i], ok = R.fits(q); X.test.push(i); X.left = X.left.filter(x => x !== i); X.msg = `<b>${q.join(' ')}</b> ${ok ? 'fits' : 'does not fit'}`; drawEWD({ big: { t: q.join(' '), c: ok ? DGRN : DAMB, s: ok ? 'FITS THE RULE' : 'DOES NOT FIT' } }); if (!X.left.length) X.sub = 'say'; }
  else if (v === 'know') X.sub = 'say'; else if (v === 'more') X.sub = 'test'; else if (v[0] === 'r') { const n = X.test.length, k = X.test.filter(i => R.risky(R.TRI[i])).length; RES.rule = X.stat = { ok: v === 'r3', n, k }; finish(); return; } xDraw();
}
/* ---------- Pass: umkehren ---------- */
function passBack() { if (X.sub !== 'fly') return; X.tb = S.t; X.F = PW.run(S.t); X.sub = 'back'; xDraw(); changed(); }
function passTick() { if (X.sub === 'fly' && S.t >= PW.END - 0.6) { X.tb = null; passDone(); } else if (X.sub === 'back' && S.t >= X.F.end - 0.6) passDone(); }
function passDone() { const tb = X.tb, b = R.baseAt(tb === null ? PW.END : tb), g = R.gapOf(b), F = X.F || PW.run(), a = PW.at(F, tb === null ? PW.END : tb); RES.pass[S.gate ? 'gate' : 'free'] = X.stat = { tb, b, g, gr: tb === null ? 'cloud' : S.gate && tb > 105 && g > 1700 ? 'gate' : R.grade(g), km: PW.dist(a) }; S.play = false; finish(); }
const PMSG = [[0, 'Bright and clear. Your friends wait in Ambrì.'], [45, 'A little lower than forecast.'], [85, 'Half of the way is done.'], [125, 'Your passenger: “Is that the pass already?”'], [160, 'Only a few minutes to the pass.'], [195, 'It should be better on the other side.']];
const pmsg = t => PMSG.filter(q => q[0] <= t).pop()[1];
const GRT = { gate: ['Right at your gate', 'The number decided, not your mood. The valley behind you was still open.'], early: ['Early and calm', 'The valley was still open behind you.'], good: ['In time', 'There was still room, but the way back was getting narrow.'], late: ['Late', 'You flew back under a low cloud base, with little room to turn.'], very: ['Very late', 'Almost no room left between cloud and mountain. A turn here is luck.'], cloud: ['Into the cloud', 'No turn. This is how many accidents in the mountains end.'] };

/* ---------- Karte ---------- */
function xInput(v) {
  if (v === 'start' || v === 'again') return xStart(); if (v === 'stop') { S.t = 0; return xReset(); }
  if (v.startsWith('act~')) return act(v.slice(4)); if (X.ph !== 'run') return;
  if (X.kind === 'quick') { if (X.sub === 'go') quickHit(+v); else if (v[0] === 'n') { X.stat.said = +v.slice(1); finish(); } }
  else if (X.kind === 'rule') ruleKey(v);
  else if (X.kind === 'eyes') { X.res.push({ b: X.ord[X.i], go: v === 'go' }); if (++X.i >= 6) { const g = X.res.filter(q => q.go).map(q => q.b), n = X.res.filter(q => !q.go).map(q => q.b); RES.eyes = X.stat = { lo: g.length ? Math.min(...g) : null, stop: n.length ? Math.max(...n) : null, n: g.length }; X.i = 5; finish(); } else xDraw(); changed(); }
  else if (X.kind === 'anchor') { const q = X.q[X.i]; if (v === 'lo' || v === 'hi') { X.sub = 'est'; X.est = 8; } else if (v === 'ok') { X.res.push({ a: q.a, e: X.est, d: PW.spot(q.v).d }); if (++X.i >= 4) { X.i = 3; RES.anchor = X.stat = R.pull(X.res); finish(); return; } X.sub = 'cmp'; go('spot', true); } xDraw(); changed(); }
  else if (X.kind === 'frame') { X.ans[X.i ? 'l' : 'g'] = v; if (++X.i > 1) { RES.frame = X.ans; go('all', true); finish(); } else { xDraw(); changed(); } }
  else if (X.kind === 'pass') { if (v === 'back') passBack(); else if (v === 'skip') { S.t = X.F.end; passDone(); } }
}
function xDraw() {
  const on = isX() && READY(); cardEl.hidden = !on; if (!on) return; let h = '';
  if (X.ph === 'idle') { const [t, p] = INFO[S.mode](); h = `<div class="two"><div>${hd(t)}<p>${p}</p></div>${kb('start', 'Start', 'go')}</div>`; }
  else if (X.ph === 'run') h = RUNC[X.kind](); else h = DONEC[X.kind]();
  if (cardEl._h !== h) { cardEl._h = h; cardEl.innerHTML = h; }
}
const RUNC = {
  quick() {
    if (X.sub === 'ask') return hd('One more question') + '<p>The amber caution light on the glareshield: how often did it come on?</p><div class="k n4">' + [0, 1, 2, 3, 4, 5].map(n => kb('n' + n, n)).join('') + '</div>';
    const p = X.plan.L[X.i]; return hd(`Which airport? ${X.i + 1} of 8`, 'all four limits') + '<div class="bar"><i></i></div><table class="cmp"><tr><th></th><th>limit</th><th>' + p.n.join('</th><th>') + '</th></tr>' + R.LIM.map(([n, u, l, s], i) => `<tr><td>${n}</td><td>${s > 0 ? 'min' : 'max'} ${i === 3 ? l.toFixed(1) : fmt(l)} ${u}</td>${p.v.map(v => `<td><b>${i === 3 ? v[i].toFixed(1) : fmt(v[i])}</b></td>`).join('')}</tr>`).join('') + `</table><div class="k n2">${kb(0, p.n[0])}${kb(1, p.n[1])}</div>`;
  },
  rule() {
    const st = kb('stop', 'Stop', 'st'); if (X.sub === 'say') return `<div class="h"><b>What is the rule?</b><span class="ms">${X.left.length ? kb('more', 'Test more', 'st') : ''}</span></div><div class="k n1">${RULES.map((r, i) => kb('r' + i, r)).join('')}</div>`;
    return `<div class="h"><b>Test numbers</b><span class="ms l">${X.msg || 'Does it fit? The big display answers.'}</span>${st}</div><div class="k n3">${X.left.map(i => kb('t' + i, R.TRI[i].join(' '))).join('')}</div>${goR(kb('know', 'I know the rule', 'go'))}`;
  },
  eyes: () => hd(`Picture ${X.i + 1} of 6`, 'you know nothing about the time before') + '<p>Would you go on to the pass?</p><div class="k n2">' + kb('go', 'Go on') + kb('no', 'Turn back') + '</div>',
  anchor() { const q = X.q[X.i]; return X.sub === 'cmp' ? hd(`View ${X.i + 1} of 4`) + `<p>Is the pink pole closer or farther than <b>${q.a} km</b>?</p><div class="k n2">${kb('lo', 'Closer')}${kb('hi', 'Farther')}</div>` : hd(`View ${X.i + 1} of 4`, `<output id="estOut">${f1(X.est)} km</output>`) + `<p>And how far exactly?</p><input type="range" id="estSl" min="1" max="25" step="0.5" value="${X.est}" aria-label="Distance in kilometres">${goR(kb('ok', 'That far', 'go'))}`; },
  frame: () => X.i ? hd('Second offer', '2 of 2') + '<p>Each red block is an hour of delay that <b>stays</b>.</p><div class="k n2">' + kb('s', '2 hours stay,<br>for sure') + kb('r', '50 %: nothing stays<br>50 %: all 4 hours stay') + '</div>' : hd('First offer', '1 of 2') + '<p>Each green block is an hour that you <b>win back</b>.</p><div class="k n2">' + kb('s', '2 hours back,<br>for sure') + kb('r', '50 %: all 4 back<br>50 %: nothing back') + '</div>',
  pass: () => X.sub === 'back' ? hd('Turning back', 'Göschenen is behind you') + goR(kb('skip', 'Show the result', 'go')) : `<div class="two"><div><div class="h"><b>To Ambrì</b></div><p class="pm">${pmsg(S.t)}</p></div>${kb('back', 'Turn back', 'go')}</div>`,
};
const again = (t, ...b) => goR(...b, kb('again', t || 'Again', b.length ? '' : 'go')), sayN = n => n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times';
const DONEC = {
  quick() { const s = X.stat, o = RES.quick[X.press ? 'calm' : 'press'], c = X.press ? 'calm' : 'press'; return hd(`${s.ok} of 8 right`, `${f1(s.rt)} s each`) + `<p>${s.late ? `Too late: ${s.late}. ` : ''}${s.kill.length ? `Overlooked: ${[...new Set(s.kill)].join(', ').toLowerCase()}. ` : ''}The light came on <b>${sayN(s.warn)}</b>, you said ${s.said === 0 ? 'never' : sayN(s.said)}.${o ? ` ${X.press ? 'With time' : 'In a hurry'} you had <b>${o.ok} of 8</b>.` : ''}</p>` + again('Again', kb('act~press:' + (X.press ? 0 : 1), X.press ? 'With time' : 'In a hurry', 'go')); },
  rule() { const s = X.stat; return hd(s.ok ? 'Right: any numbers going up' : 'No. The rule was: any numbers going up', '', !s.ok) + `<p>Of your ${s.n} test${s.n === 1 ? '' : 's'}, <b>${s.k}</b> could have proved “always two more” wrong. ${s.k ? 'Only such tests teach you something.' : 'A yes that you expect teaches you nothing.'}</p>` + again('Try again'); },
  eyes() { const s = X.stat, p = RES.pass.free; return hd(s.lo === null ? 'You never went on' : `Lowest cloud base accepted: ${ft100(s.lo)}`) + `<p>${p ? p.tb === null ? 'In flight you went on <b>into the cloud</b>. ' : `In flight you turned back at <b>${ft100(p.b)}</b>. ` : 'Fly to Ambrì yourself and compare. '}${p && s.lo !== null && p.b < s.lo - 150 ? 'The same picture looks worse when you come fresh to it.' : 'A fresh look has no history and no plan to protect.'}</p>` + again(); },
  anchor() { const s = X.stat, r = s.hi / s.lo, a = q => R.mean(X.res.filter(x => x.a === q).map(x => x.e)); return hd(r > 1.15 ? 'The first number pulled you' : 'You resisted the first number') + `<p>After “2 km” you said <b>${f1(a(2))} km</b> on average, after “20 km” <b>${f1(a(20))} km</b>. True: ${X.res.map(x => f1(x.d)).join(', ')} km.</p>` + again(); },
  frame() { const a = X.ans, n = { s: 'the sure offer', r: 'the gamble' }; return hd(a.g === a.l ? 'Same choice both times' : 'You changed your mind') + `<p>First ${n[a.g]}, then ${n[a.l]}. Both offers are <b>the same</b>: 2 of 4 hours back means 2 of 4 hours stay.${a.g === 's' && a.l === 'r' ? ' This is what most people do.' : ''}</p>` + again(); },
  pass() { const s = X.stat, q = GRT[s.gr]; return hd(q[0], s.tb === null ? '' : `base ${ft100(s.b)}`, s.gr === 'cloud' || s.gr === 'very') + `<p>${s.tb === null ? '' : `You turned with <b>${fmt(Math.round(s.g / 50) * 50)} ft</b> between pass and cloud. `}${q[1]}</p>` + again(); },
};
cardEl.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (b) xInput(b.dataset.x); });
cardEl.addEventListener('input', e => { if (e.target.id === 'estSl') { X.est = +e.target.value; $('#estOut').textContent = f1(X.est) + ' km'; } });
document.addEventListener('keydown', e => { if (X.ph !== 'run' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; if (X.kind === 'quick' && X.sub === 'go' && /^Arrow(Left|Right)$/.test(e.key)) { xInput(e.key === 'ArrowLeft' ? '0' : '1'); e.preventDefault(); } });
