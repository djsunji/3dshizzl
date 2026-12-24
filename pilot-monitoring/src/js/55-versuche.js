// Karte unten im Bild: Bedienung der Abläufe und drei Versuche. mon: selbst überwachen, say: richtig ansprechen, place: jetzt oder später?
// X hält den laufenden Versuch, RES die Ergebnisse dieser Sitzung. Zeiten in s aus clock().
let held = null;                                   // Prüfung: angehaltene Uhr (window.PMON.hold / step)
const clock = () => held === null ? performance.now() / 1000 : held;
const RES = { mon: null, busy: null, say: null, place: null }, X = { ph: 'idle' };
let seedN = 1 + Math.floor(Math.random() * 9000);
const cardEl = $('#exp'), kbtn = (v, h, c) => `<button type="button" data-x="${v}"${c ? ` class="${c}"` : ''}>${h}</button>`, hasCard = () => hasExp() || inPlay(), sec = v => (Math.round(v * 10) / 10).toFixed(1) + ' s';
const pick3 = (L, seed) => R.shuffle(L.map((a, i) => i), R.rng(seed));
function xReset() { X.ph = 'idle'; X.sub = ''; X.see = null; X.lk = null; xDraw(); }
function xStart() {
  X.kind = S.mode; X.ph = 'run'; X.i = 0; X.res = []; const seed = X.seed = ++seedN;
  if (S.mode === 'mon') { X.P = R.monPlan(seed); X.t0 = clock(); X.looks = []; X.calls = []; X.fix = {}; X.see = null; X.busy = S.busy; X.fn = 0; X.fok = 0; X.fbad = 0; X.fb = ''; monSee('spd'); }
  if (S.mode === 'say') { X.sub = 'ask'; X.order = pick3(R.SAY[0].a, seed); X.miss = 0; X.lost = 0; X.vk = 140; X.spk = null; }
  if (S.mode === 'place') { X.sub = 'ask'; S.pos = R.TASKS[0].u; }
  go(defView()); xDraw(); changed(); syncUi();
}
function finish() { X.ph = 'done'; X.fin = performance.now(); go(defView()); xDraw(); syncUi(); changed(); }
/* ---------- Selbst überwachen: ein Blick zeigt genau eine Anzeige ---------- */
const monT = () => clock() - X.t0;
function monSee(k) { const t = monT(); if (X.lk) X.lk.t1 = t; X.lk = { k, t0: t, t1: t }; X.looks.push(X.lk); X.see = k; if (k === 'fms') drawMCDU(R.fmsTask(X.fn, X.seed).a); }
const monEv = k => { const t = monT(); return X.P.find(e => e.k === k && t >= e.t && t < e.t + R.HOLD && !(X.fix[e.t] !== undefined)); };
function monCall() { const k = X.see, t = monT(); if (k === 'fms') return; const e = monEv(k), good = e && (k === 'fma' || t - e.t >= 2); if (e && !good) { X.fb = 'Still inside the limits'; X.bad = false; } else { X.calls.push({ k, t }); if (good) { X.fix[e.t] = t; X.fb = `${R.WATCH[k].call} Corrected`; X.bad = false; } else { X.fb = 'Nothing wrong there'; X.bad = true; } } X.fbT = clock() + 1.8; xDraw(); changed(); }
function monState(t) {
  const o = { spd: 140, gs: 0, vs: -700, fma: ['SPEED', 'G/S', 'LOC'] }; X.P.forEach((e, i) => { const f = X.fix[e.t], z = e.t + R.HOLD, end = f !== undefined ? f : z; let g = R.grow(e, Math.min(t, end)); if (t > end) g = e.k === 'fma' ? 0 : Math.max(0, g - (t - end) / 1.6); if (!g) return; if (e.k === 'spd') o.spd = 140 + e.s * 5 * g; if (e.k === 'path') o.gs = e.s * 0.5 * g; if (e.k === 'sink') o.vs = -700 - 300 * g; if (e.k === 'fma') { o.fma = e.s > 0 ? ['SPEED', 'V/S -7', 'LOC'] : ['SPEED', 'G/S', 'HDG']; if (t < e.t + 10) o.box = e.s > 0 ? 1 : 2; } }); return o;
}
function tickMon() {
  if (S.mode !== 'mon') return; if (X.ph !== 'run') { return; } const t = monT(); X.lk.t1 = t; const o = monState(t); o.spd = Math.round(o.spd * 4) / 4; o.gs = Math.round(o.gs * 50) / 50; o.vs = Math.round(o.vs / 10) * 10; o.only = X.see; placeApp(Math.min(60, t * 0.6), o); if (X.fb && clock() > X.fbT) { X.fb = ''; xDraw(); }
  const s = Math.max(0, Math.ceil(R.WT - t)); if (s !== X.left) { X.left = s; const e = $('#monL'); if (e) e.textContent = s + ' s'; } if (t >= R.WT) { X.stat = R.monScore(X.P, X.looks, X.calls); X.stat.busy = X.busy; X.stat.f = [X.fok, X.fbad]; X.dw = {}; for (const k in R.AOI) X.dw[k] = 0; const m = { spd: 'spd', path: 'path', sink: 'alt', fma: 'fma', fms: 'mcdu' }; X.looks.forEach(l => { X.dw[m[l.k]] += l.t1 - l.t0; }); X.hot = {}; X.stat.ev.forEach(e => { if (e.hit === null) X.hot[m[e.k]] = 1; }); RES[X.busy ? 'busy' : 'mon'] = X.stat; X.see = null; finish(); }
  dirty = true;
}
/* ---------- Eingaben ---------- */
function xInput(v) {
  if (inPlay()) { if (v === 'pause') { if (PL.t >= endOf()) planStart(); else PL.run = !PL.run; } PL.key = ''; changed(); return; }
  if (v === 'start' || v === 'again') { xStart(); return; } if (v === 'b0' || v === 'b1') { S.busy = v === 'b1'; xStart(); return; } if (v === 'stop') { xReset(); go(defView()); syncUi(); return; }
  if (X.ph !== 'run') return;
  if (X.kind === 'mon') { if (v === 'CALL') { monCall(); return; } if (v[0] === 'f' && v[1] === '#') { const q = R.fmsTask(X.fn, X.seed); if (q.a[+v[2]] === q.ask) X.fok++; else X.fbad++; X.fn++; drawMCDU(R.fmsTask(X.fn, X.seed).a); } else if (R.WATCH[v] || v === 'fms') monSee(v); }
  else if (X.kind === 'say') {
    const q = R.SAY[X.i]; if (X.sub === 'ask' && v[0] === 'a') { X.ch = +v[1]; const a = q.a[X.ch]; X.ok = !!a[1]; if (!X.ok) X.miss++; X.sub = 'fb'; X.spk = X.ok || /“/.test(a[0]) ? clock() : null; if (!X.ok) X.lost += 2; }
    else if (X.sub === 'fb' && v === 'next') { if (!X.ok) { X.sub = 'ask'; X.order = pick3(q.a, X.seed + X.miss * 5 + X.i); } else { X.i++; if (X.i >= R.SAY.length) { X.stat = { miss: X.miss, lost: X.lost }; RES.say = X.stat; finish(); return; } X.sub = 'ask'; X.order = pick3(R.SAY[X.i].a, X.seed + X.i * 3); } }
  } else if (X.kind === 'place') { const q = R.TASKS[X.i]; if (X.sub === 'ask' && ['now', 'pm', 'wait'].includes(v)) { X.ok = v === R.right(q); X.res.push({ ok: X.ok, v, w: R.right(q) }); X.sub = 'fb'; } else if (X.sub === 'fb' && v === 'next') { X.i++; if (X.i >= R.TASKS.length) { X.stat = { ok: X.res.filter(r => r.ok).length, n: X.res.length, early: X.res.filter(r => !r.ok && r.w === 'wait').length }; RES.place = X.stat; finish(); return; } X.sub = 'ask'; S.pos = R.TASKS[X.i].u; } }
  xDraw(); changed(); syncUi();
}
// Sprechen: Tempo fällt von Stufe zu Stufe, nach dem Übernehmen steigt es
function tickSay(dt) {
  if (S.mode !== 'say') return; const st = X.ph === 'run' ? R.SAY[Math.min(3, X.i)] : null, fin = X.ph === 'done' || X.ph === 'run' && X.i === 3 && X.sub === 'fb' && X.ok, to = fin ? 145 : st ? st.kt - (X.sub === 'fb' && X.ok ? 0 : 0) - Math.min(3, X.lost * 0.5) : 140; X.vk = X.vk === undefined ? to : X.vk + (to - X.vk) * Math.min(1, dt * 1.4);
  X.st = (X.st || 0) + dt; const h = fin ? 420 : st ? st.h : 1000, d = Math.max(700, (h * 0.3048 - 15) / Math.tan(3 * DEG)); X.sd = X.sd === undefined ? d : X.sd + (d - X.sd) * Math.min(1, dt * 1.2); placeWorld(X.sd, altAt(X.sd), fin ? 12 : 2.5); poseAc(1, fin ? 3 : 4); if (++gzN % 3 === 0 || dt > 0.2) drawMon({ spd: Math.round(X.vk * 5) / 5, alt: Math.round(altAt(X.sd) / 0.3048 / 10) * 10 + 1386, vs: fin ? 1450 : -700, gs: 0, pitch: fin ? 12 : 2.5, fma: fin ? ['MAN TOGA', 'SRS', 'GA TRK'] : ['', 'G/S', 'LOC'] });
  MOVT.thr = fin ? 1 : X.i === 2 ? 0.42 : 0.3; LOOK[0] = fin ? HEADP : AHEAD[0]; LOOK[1] = X.spk && clock() - X.spk < 2 && X.i > 0 ? HEADP : AT[1].spd[0]; if (fin) ease(HAND[1][1], V(18.45, 4.15, 1.04), dt); else ease(HAND[1][1], V(18.5, 4.0, 0.86), dt); ease(HAND[1][0], fin ? V(18.55, 4.05, 0.04) : V(18.5, 4.0, 0.3), dt, 5); ease(HAND[0][0], REST[0][0], dt); ease(HAND[0][1], fin ? V(18.45, 3.98, -0.45) : V(18.53, 4.02, -0.05), dt, 5);
  poseCrew(LOOK); FRM[1].visible = FRM[0].visible = !!st && !fin; speak(1, X.spk ? clock() - X.spk : -1); dirty = true;
}
const HEADP = V(18.2, 4.7, -0.5);
/* ---------- Karte ---------- */
function doneHtml() {
  const s = X.stat, foot = (...b) => `<div class="r">${b.join('')}</div>`;
  if (X.kind === 'place') return `<div class="h"><b>${s.ok} of ${s.n} right</b></div><p>${s.early ? `${s.early} job${s.early > 1 ? 's' : ''} should have waited. The question is always: how much time is there to notice a mistake on the flight path right now?` : s.ok === s.n ? 'You put the work where the flight path leaves room for it.' : 'The quiet phases stayed quiet. Look again at who should do the necessary work.'}</p>${foot(kbtn('again', 'Again', 'go'))}`;
  if (X.kind === 'say') return `<div class="h"><b>${s.miss ? `Four steps, ${s.miss} detour${s.miss > 1 ? 's' : ''}` : 'Four steps, no detour'}</b></div><p>${s.miss ? 'Each detour cost seconds, and the aircraft went on getting slower.' : 'Fact and number, then what to do, then go-around, then take over.'} Most captains react to the first clear sentence. But you need all four steps ready.</p>${foot(kbtn('again', 'Again', 'go'))}`;
  const a = RES.mon, b = RES.busy, cmp = a && b && a.mean !== null && b.mean !== null ? ` Average delay so far: ${sec(a.mean)} with free hands, ${sec(b.mean)} with typing.` : '', blind = s.ev.filter(e => e.blind)[0];
  const txt1 = s.hit === s.n ? `All called, on average ${sec(s.mean)} after the limit.` : blind ? `<b>${R.WATCH[blind.k].n}: you looked at it ${blind.looks} time${blind.looks > 1 ? 's' : ''} while it was wrong</b>, and did not call it.` : s.never ? `What you missed, you never looked at in time.` : '';
  return `<div class="h"><b>You called ${s.hit} of ${s.n} deviations</b></div><p>${txt1}${s.fa ? ` ${s.fa} call${s.fa > 1 ? 's' : ''} without a reason.` : ''}${s.busy ? ` Typing: ${s.f[0]} right${s.f[1] ? `, ${s.f[1]} wrong` : ''}.` : ''}${cmp} The columns show where your eyes were${s.hit < s.n ? ', red: something was missed there' : ''}.</p>${foot(kbtn('b0', 'Watch only', S.busy ? '' : 'go'), kbtn('b1', 'With typing', S.busy ? 'go' : ''))}`;
}
function xHtml() {
  if (inPlay()) { const c = PL.c; if (!c) return ''; const end = PL.t >= endOf(); return `<div class="h sl ${c[2]}"><span><small>${c[0]}</small><b>${c[1]}</b></span>${kbtn('pause', end ? 'Again' : PL.run ? 'Pause' : 'Go on', 'st')}</div><input type="range" id="plSl" min="0" max="${endOf()}" step="0.1" value="${PL.t.toFixed(1)}" aria-label="Time in the sequence">`; }
  if (X.ph === 'idle') { const [t, d, b] = { mon: [S.busy ? 'Watch and type' : 'You are the monitor', `You can look at <b>one thing at a time</b>. Tap where you want to look. If it is off, press <b>Call it!</b> while you look at it. Remember: <b>speed 140</b>, <b>path</b> centred, <b>sink rate 700</b>, <b>modes</b> SPEED, G/S, LOC.${S.busy ? ' On the side: find the waypoint in the FMS.' : ''}`, kbtn('b0', 'Start', S.busy ? '' : 'go') + kbtn('b1', 'Start with typing', S.busy ? 'go' : '')], say: ['Say it', 'You are the pilot monitoring, on the right. The captain is getting slow and does not notice. Pick your words, four times.', kbtn('start', 'Start', 'go')], place: ['Now or later?', 'Eight jobs come up during one flight. Look where the aircraft is, then decide.', kbtn('start', 'Start', 'go')] }[S.mode]; return `<div class="h"><b>${t}</b></div><p>${d}</p><div class="r">${b}</div>`; }
  if (X.ph === 'done') return doneHtml(); const top = (t, m, id) => `<div class="h"><b>${t}</b><span class="ms"${id ? ` id="${id}"` : ''}>${m || ''}</span>${kbtn('stop', 'End', 'st')}</div>`;
  if (X.kind === 'place') { const q = R.TASKS[X.i]; return top(R.prof(q.u).n, `${X.i + 1} of 8`) + (X.sub === 'ask' ? `<p class="call">${q.s}</p><div class="k n3">${kbtn('now', 'Fine now')}${kbtn('pm', 'Only the PM, now')}${kbtn('wait', 'Later')}</div>` : `<p class="call">${X.ok ? 'Right.' : { now: 'No, this is fine now.', pm: 'No, the pilot monitoring does it now.', wait: 'No, later.' }[R.right(q)]} ${q.why}</p><div class="r">${kbtn('next', X.i < 7 ? 'Next job' : 'Result', 'go')}</div>`); }
  if (X.kind === 'say') { const q = R.SAY[X.i]; return top(`Step ${X.i + 1} of 4`, `${q.h} ft`) + (X.sub === 'ask' ? `<p class="call">${q.st}</p><div class="k n1">${X.order.map(i => kbtn('a' + i, q.a[i][0])).join('')}</div>` : `<p class="call">${q.a[X.ch][0]}</p><p>${X.ok ? q.ok : q.a[X.ch][2]}</p><div class="r">${kbtn('next', X.ok ? (X.i < 3 ? 'Go on' : 'Result') : 'Try again', 'go')}</div>`); }
  const fms = X.see === 'fms', q = X.busy ? R.fmsTask(X.fn, X.seed) : null; return `<div class="h"><b class="${X.fb && X.bad ? 'badt' : ''}">${X.fb || (q ? `Find ${q.ask}` : 'Looking at: ' + R.WATCH[X.see].n)}</b><span class="ms" id="monL">${X.left === undefined ? R.WT : X.left} s</span>${kbtn('stop', 'End', 'st')}</div><div class="k ${X.busy ? 'n5' : 'n4'}">${R.WK.map(k => kbtn(k, R.WATCH[k].n, X.see === k ? 'on' : '')).join('')}${X.busy ? kbtn('fms', 'FMS', fms ? 'on' : '') : ''}</div>${fms ? `<div class="k n3">${q.a.map((a, i) => kbtn('f#' + i, String(i + 1), 'big2')).join('')}</div>` : `<div class="k n1">${kbtn('CALL', 'Call it!', 'big')}</div>`}`;
}
function xDraw() { const on = hasCard(); cardEl.hidden = !on; if (!on) return; const h = xHtml(), k = h.replace(/value="[\d.]+" aria/, ''); if (cardEl._h !== k) { const a = cardEl.querySelector('.h'); if (a && document.activeElement && document.activeElement.id === 'plSl') { const d = document.createElement('div'); d.innerHTML = h; a.replaceWith(d.querySelector('.h')); } else cardEl.innerHTML = h; cardEl._h = k; } }
// nach dem Drücken wechselt die Karte, der Klick desselben Tipps zählt nur, was dort begonnen hat
let downX = '';
cardEl.addEventListener('pointerdown', e => { const b = e.target.closest('[data-x]'); downX = b && performance.now() - (X.fin || -1e9) > 500 ? b.dataset.x : ''; });
cardEl.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b || (e.detail !== 0 && downX !== b.dataset.x)) return; xInput(b.dataset.x); });
cardEl.addEventListener('input', e => { if (e.target.id === 'plSl') { PL.run = false; seek(+e.target.value); changed(); } });
cardEl.addEventListener('change', e => { if (e.target.id === 'plSl') e.target.blur(); });
document.addEventListener('keydown', e => { if (S.mode !== 'mon' || X.ph !== 'run' || e.repeat || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const i = '12345'.indexOf(e.key); if (e.key.length === 1 && i >= 0 && (i < 4 || X.busy)) { xInput([...R.WK, 'fms'][i]); } else if (e.code === 'Space') { e.preventDefault(); xInput('CALL'); } });
