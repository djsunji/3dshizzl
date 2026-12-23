// Die sechs Versuche: Hebel ertasten, Richtung, Hebel und Zeiger, Höhe ablesen, Triebwerke prüfen, Störung im Überkopfpaneel.
// X hält den laufenden Versuch, RES die Ergebnisse dieser Sitzung (nach Versuch und Ausführung). Phasen: idle → run → done. Zeiten in s aus clock().
let held = null;                                   // Prüfung: angehaltene Uhr (window.CKD.hold / step)
const clock = () => held === null ? performance.now() / 1000 : held;
const EXP = ['sw', 'way', 'lev', 'alt', 'chk', 'dark'], hasExp = () => EXP.includes(S.mode);
const RES = { sw: {}, way: {}, lev: {}, alt: {}, chk: {}, dark: {} };
const X = { ph: 'idle', kind: '', res: [], i: -1 };
let seedN = 1 + Math.floor(Math.random() * 9000);
const sec = s => (Math.round(s * 100) / 100).toFixed(2) + ' s';
const cardEl = $('#exp');
const kbtn = (v, h, c) => `<button type="button" data-x="${v}"${c ? ` class="${c}"` : ''}>${h}</button>`;
// Ausführungen je Versuch: Schlüssel, Name und welche danach zum Vergleich angeboten wird
const VAR = {
  sw: { cur: () => S.shaped ? 'shape' : 'twin', n: { twin: 'Identical levers', shape: 'Wheel and wing' }, next: { twin: ['shaped:1', 'Now with shapes'], shape: ['shaped:0', 'Identical levers'] } },
  way: { cur: () => 'std', n: { std: 'Direction' }, next: {} },
  lev: { cur: () => S.map, n: { match: 'Same order', cross: 'Mixed order', type: 'Change of type' }, next: { match: ['map:cross', 'Now mixed'], cross: ['map:match', 'Same order'], type: [] } },
  alt: { cur: () => S.alt, n: R.ALTT, next: { '3p': ['alt:drum', 'Next: drum'], drum: ['alt:tape', 'Next: tape'], tape: ['alt:3p', 'Three hands'] } },
  chk: { cur: () => S.chk, n: R.CHKT, next: { small: ['chk:num', 'Next: numbers'], num: ['chk:big', 'Next: long needles'], big: ['chk:small', 'Small marks'] } },
  dark: { cur: () => S.quiet ? 'quiet' : 'bright', n: { bright: 'Lights always on', quiet: 'Dark when normal' }, next: { bright: ['quiet:1', 'Now dark'], quiet: ['quiet:0', 'Lights on'] } },
};
const INFO = {
  sw: () => ['Flaps or gear?', `You have just landed. The names of the two levers flash up briefly, then the captain calls. <b>Tap the right lever, quickly.</b> Eight landings, and the levers change places.${S.shaped ? ' This time you can see and feel what each one is.' : ''}`],
  way: () => ['Which way?', 'Six controls. Decide which way each one has to move. The lever then shows you.'],
  lev: () => S.map === 'type' ? ['Another type', 'When a needle turns red, <b>tap its lever</b>. After six rounds you change to an aircraft with the levers in the <b>opposite order</b>.'] : ['Which lever?', `When a needle turns red, <b>tap its lever</b> at once. Eight rounds. The levers are in ${S.map === 'match' ? 'the same order as the gauges' : '<b>mixed order</b>, read the numbers'}.`],
  alt: () => [`Read the altitude: ${S.alt === 'tape' ? 'tape on the PFD' : R.ALTT[S.alt].toLowerCase()}`, 'Which altitude does it show? Six readings, as fast and as safely as you can.'],
  chk: () => [`One glance: ${R.CHKT[S.chk].toLowerCase()}`, 'The engine display appears for under a second. <b>Which engine has a problem?</b> Sometimes it is neither. Eight glances.'],
  dark: () => [S.quiet ? 'Dark when normal' : 'Lights always on', `Look up at the overhead panel. ${S.quiet ? 'One button shows an amber <b>FAULT</b>' : 'Every system that runs shows a green light. <b>One light is out</b>'}. Find it and tap it, five times.`],
};
function xReset() { X.ph = 'idle'; X.kind = S.mode; X.i = -1; X.res = []; X.msg = ''; X.flash = false; idleScene(); xDraw(); }
// Ruhebild des Versuchs, bevor er läuft
function idleScene() {
  if (S.mode === 'sw') { setSw(true, S.shaped); SW.L.forEach(L => { L.to = 0.35; }); }
  if (S.mode === 'lev') { setLev(R.ORD[S.map === 'type' ? 'match' : S.map]); LV.vt = [0.5, 0.48, 0.52, 0.5]; LV.lev.forEach(L => { L.to = 0.35; }); }
  if (S.mode === 'alt') drawAlt(S.alt, 4260);
  if (S.mode === 'chk') drawChk(S.chk, [[0.62, 0.58, 0.55, 0.18], [0.62, 0.58, 0.55, 0.18]]);
  if (S.mode === 'dark') setLamps(-1, S.quiet);
  if (S.mode === 'way') { for (const k in MOVT) MOVT[k] = 0; }
}
function xStart() {
  X.kind = S.mode; X.v = VAR[S.mode].cur(); X.ph = 'run'; X.i = -1; X.res = []; X.msg = ''; X.seed = ++seedN;
  if (S.mode === 'sw') X.plan = R.swPlan(X.seed, 8);
  if (S.mode === 'way') X.plan = R.shuffle(R.WAYS, R.rng(X.seed));
  if (S.mode === 'lev') X.plan = R.levPlan(X.seed, S.map);
  if (S.mode === 'alt') X.plan = R.altPlan(X.seed, 6);
  if (S.mode === 'chk') X.plan = R.chkPlan(X.seed, 8);
  if (S.mode === 'dark') X.plan = R.darkPlan(X.seed, 5, LAMPS.length);
  xNext(); changed(); syncUi();
}
const stat = L => { const ok = L.filter(r => r.ok); return { n: L.length, err: L.length - ok.length, rt: ok.length ? R.mean(ok.map(r => r.rt)) : null }; };
function xNext() {
  X.i++; X.msg = ''; X.bad = false; const now = clock();
  if (X.i >= X.plan.length) {
    const s = stat(X.res); if (X.kind === 'lev' && X.v === 'type') { s.a = stat(X.res.slice(0, 6)); s.b = stat(X.res.slice(6)); } RES[X.kind][X.v] = s; X.stat = s; X.ph = 'done'; X.fin = performance.now(); X.flash = false;
    idleScene(); if (X.kind === 'way') for (const k in MOVT) MOVT[k] = 0; xDraw(); syncUi(); return;
  }
  const p = X.plan[X.i]; X.ts = now; X.sub = 'go';
  if (X.kind === 'sw') { X.sub = 'show'; X.flash = true; setSw(p.flapLeft, S.shaped); SW.L.forEach(L => { L.to = 0.35; }); X.tw = now + 0.7; }
  if (X.kind === 'lev') { X.sub = 'wait'; setLev(R.ORD[p.ord]); LV.vt = [0.5, 0.48, 0.52, 0.5]; LV.lev.forEach(L => { L.to = 0.35; }); X.tw = now + p.wait; if (X.v === 'type' && X.i === 6) { X.tw = now + 4.5; X.msg = 'Other aircraft: levers in the opposite order'; } }
  if (X.kind === 'alt') { drawAlt(X.v, p.alt); }
  if (X.kind === 'chk') { X.sub = 'wait'; drawChk(X.v, null); X.tw = now + 0.9; }
  if (X.kind === 'dark') { setLamps(p, S.quiet); }
  if (X.kind === 'way') { for (const k in MOVT) MOVT[k] = 0; go('spot', true); }
  xDraw(); changed();
}
// Antwort werten, Rückmeldung zeigen, dann weiter
function answer(ok, msg, wait) { X.res.push({ ok, rt: clock() - X.ts }); X.sub = 'fb'; X.tw = clock() + (wait || (ok ? 0.7 : 1.7)); X.msg = msg; X.bad = !ok; xDraw(); changed(); }
function xTick(now) {
  if (X.ph !== 'run' || X.sub === 'go' || X.sub === 'why' || now < X.tw) return; const p = X.plan[X.i];
  if (X.sub === 'fb') { xNext(); return; }
  if (X.kind === 'sw') { if (X.sub === 'show') { X.sub = 'gap'; X.flash = false; X.tw = now + 1.1; } else { X.sub = 'go'; X.ts = now; } xDraw(); return; }
  if (X.kind === 'lev') { X.sub = 'go'; X.ts = now; X.msg = ''; LV.vt[p.k] = 0.93; LV.v[p.k] = 0.9; xDraw(); return; }
  if (X.kind === 'chk') { if (X.sub === 'wait') { drawChk(X.v, p.v); X.sub = 'see'; X.tw = now + 0.75; } else { drawChk(X.v, null); X.sub = 'go'; X.ts = now; } xDraw(); }
}
const sideName = i => i ? 'right' : 'left';
function xInput(v) {
  if (v === 'start' || v === 'again') { xStart(); return; } if (v === 'stop') { xReset(); syncUi(); return; }
  if (v === 'next') { const n = VAR[S.mode].next[VAR[S.mode].cur()]; if (n && n[0]) act(n[0]); return; }
  if (X.ph !== 'run') return; const p = X.plan[X.i];
  if (v === 'go' && X.sub === 'why') { xNext(); return; }
  if (X.sub !== 'go') return;
  if (X.kind === 'sw') { const L = SW.L[+v], ok = L.is === p.want, w = p.want === 'flap' ? 'flaps' : 'gear'; L.to = L.is === 'gear' ? 0.62 : -0.15; answer(ok, ok ? `Right, ${sec(clock() - X.ts)}` : `Wrong lever. That was the ${L.is === 'gear' ? '<b>landing gear</b>' : 'flaps'}, not the ${w}.`); }
  if (X.kind === 'lev') { const i = +v, n = LV.ord[i], ok = n === p.k; LV.lev[i].to = -0.25; if (ok) LV.vt[p.k] = 0.45; answer(ok, ok ? `Right, ${sec(clock() - X.ts)}` : `Lever ${n + 1} moved, gauge ${p.k + 1} was red.`); }
  if (X.kind === 'alt') { const a = p.a[+v], ok = a === p.alt; answer(ok, ok ? `Right, ${sec(clock() - X.ts)}` : `It was ${fmt(p.alt)} ft. You were off by ${fmt(Math.abs(a - p.alt))} ft.`, ok ? 0 : 2.6); }
  if (X.kind === 'chk') { const ok = +v === p.e; drawChk(X.v, p.v); answer(ok, ok ? 'Right' : p.e < 0 ? 'Both were normal.' : `It was engine ${p.e + 1}: ${CROW[p.row][0]}.`, ok ? 0.8 : 2); }
  if (X.kind === 'dark') { const ok = +v === p, rt = clock() - X.ts; if (!ok && LAMPS[+v]) { X.msg = `Not ${LAMPS[+v].n}`; X.bad = true; X.slip = (X.slip || 0) + 1; xDraw(); return; } answer(true, `${LAMPS[p].n}, ${sec(rt)}`, 1); setLamps(-1, S.quiet); }
  if (X.kind === 'way') { const ok = +v === p.c; MOVT[p.k] = WAYM[p.k]; X.res.push({ ok, rt: clock() - X.ts }); X.sub = 'why'; X.msg = (ok ? 'Right. ' : 'No. ') + p.why; X.bad = !ok; xDraw(); changed(); }
}
const WAYM = { gear: -1, flap: -1, thr: 1, stick: -1, sb: -1, alt: 1 };                          // Bewegung im Modell: + nach vorn, oben oder rechts herum

/* ---------- Karte ---------- */
const stopB = kbtn('stop', 'Stop', 'st');
const head = (t, body) => `<div class="h"><b>${t}</b><span class="ms${X.bad ? ' bad' : ''}">${X.msg || `${Math.min(X.i + 1, X.plan.length)} of ${X.plan.length}`}</span>${stopB}</div>${body || ''}`;
const line = (n, r, me) => `<tr${me ? ' class="me"' : ''}><td>${n}</td><td>${r.rt === null ? '–' : sec(r.rt)}</td><td>${r.err} of ${r.n}</td></tr>`;
function doneHtml() {
  const s = X.stat, V1 = VAR[X.kind], n = V1.next[X.v]; let b;
  if (X.kind === 'way') b = `<p>${s.n - s.err} of ${s.n} right. ${s.err ? 'Look at the ones that surprised you again.' : 'You needed no rule book: the controls follow what you expect.'}</p>`;
  else if (X.kind === 'lev' && X.v === 'type') b = `<table>${line('First type', s.a)}${line('After the change', s.b, 1)}</table>`;
  else b = `<table>${Object.keys(V1.n).filter(k => RES[X.kind][k] && k !== 'type').map(k => line(V1.n[k], RES[X.kind][k], k === X.v)).join('')}</table>`;
  return `<div class="h"><b>Your result</b><span class="ms">${X.kind === 'way' ? '' : 'time · errors'}</span></div>${b}<div class="r">${kbtn('again', 'Again')}${n && n.length ? kbtn('next', n[1], 'go') : ''}</div>`;
}
function xHtml() {
  const k = S.mode; if (X.ph === 'idle') { const [t, d] = INFO[k](); return `<div class="h"><b>${t}</b></div><p>${d}</p><div class="r">${kbtn('start', 'Start', 'go')}</div>`; }
  if (X.ph === 'done') return doneHtml(); const p = X.plan[X.i];
  if (k === 'sw') return head(X.sub === 'show' ? 'Look at the levers' : X.sub === 'gap' ? 'Rolling out …' : `“${p.want === 'flap' ? 'Flaps up!' : 'Gear up!'}”`, `<div class="k n2${X.sub === 'go' ? '' : ' off'}">${kbtn(0, 'Left lever')}${kbtn(1, 'Right lever')}</div>`);
  if (k === 'lev') return head('Tap the lever', '');
  if (k === 'alt') return head('Which altitude?', `<div class="k n4${X.sub === 'go' ? '' : ' off'}">${p.a.map((a, i) => kbtn(i, fmt(a), X.sub === 'fb' && a === p.alt ? 'ok' : '')).join('')}</div>`);
  if (k === 'chk') return head(X.sub === 'go' ? 'Which engine?' : X.sub === 'fb' ? 'Look again' : 'Watch', `<div class="k n3${X.sub === 'go' ? '' : ' off'}">${kbtn(0, 'Engine 1')}${kbtn(-1, 'Both normal')}${kbtn(1, 'Engine 2')}</div>`);
  if (k === 'dark') return head(S.quiet ? 'Tap the amber light' : 'Tap the button without light', '');
  if (k === 'way') return X.sub === 'why' ? `<div class="h"><span class="ms l${X.bad ? ' bad' : ''}">${X.msg}</span>${kbtn('go', X.i + 1 < X.plan.length ? 'Next' : 'Result', 'go')}</div>` : head(p.q, `<div class="k n2">${p.a.map((a, i) => kbtn(i, a)).join('')}</div>`);
  return '';
}
function xDraw() { const on = hasExp(); cardEl.hidden = !on; if (!on) return; const h = xHtml(); if (cardEl._h !== h) { cardEl._h = h; cardEl.innerHTML = h; } }
// Tasten reagieren schon beim Drücken, damit die Zeit stimmt; nach dem Drücken wechselt die Karte, der Klick desselben Tipps zählt nur, was dort begonnen hat
let downX = ''; const SLOW = /^(start|stop|again|next|go)$/;
cardEl.addEventListener('pointerdown', e => { const b = e.target.closest('[data-x]'); downX = b && performance.now() - (X.fin || -1e9) > 400 ? b.dataset.x : ''; if (!b || SLOW.test(b.dataset.x)) return; e.preventDefault(); xInput(b.dataset.x); });
cardEl.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b || (e.detail !== 0 && downX !== b.dataset.x)) return; if (SLOW.test(b.dataset.x) || e.detail === 0) xInput(b.dataset.x); });
// Tippen im Bild: der nächste Hebel oder die nächste Lampe
const scr = p => { const v = p.clone().project(camera), r = cv.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height, v.z]; };
const near = (L, x, y, max) => { let b = -1, d = max; L.forEach((p, i) => { const s = scr(p), q = Math.hypot(s[0] - x, s[1] - y); if (q < d) { d = q; b = i; } }); return b; };
const wpos = (o, z) => { o.updateWorldMatrix(true, false); return o.localToWorld(V(0, 0, z)); };
function xTap(x, y) {
  if (X.ph !== 'run' || X.sub !== 'go') return; let i = -1, m = Math.min(140, stage.clientWidth * 0.17);
  if (S.mode === 'sw') i = near(SW.L.map(L => wpos(L.q, 0.8)), x, y, 170); if (S.mode === 'lev') i = near(LV.lev.map(L => wpos(L.q, 0.7)), x, y, m); if (S.mode === 'dark') i = near(LAMPS.map(L => L.p), x, y, 34);
  if (i >= 0) xInput(String(i));
}
document.addEventListener('keydown', e => {
  if (!hasExp() || X.ph !== 'run' || X.sub !== 'go' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const d = /^[1-4]$/.test(e.key) ? +e.key - 1 : -1, a = e.key === 'ArrowLeft' ? 0 : e.key === 'ArrowRight' ? 1 : -1; let v = null;
  if ((S.mode === 'lev' || S.mode === 'alt') && d >= 0) v = d; if ((S.mode === 'sw' || S.mode === 'way') && a >= 0) v = a; if (S.mode === 'chk') v = a === 0 ? 0 : a === 1 ? 1 : e.key === 'ArrowDown' ? -1 : null;
  if (v !== null) { xInput(String(v)); e.preventDefault(); }
});
