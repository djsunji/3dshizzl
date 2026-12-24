// Start: Kameras, Schilder, Werte, Bedienung, Zeitleiste, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0; const tSl = $('#tSl');
renderer.toneMappingExposure = 0.95;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function restart() { S.tm = S.gust === 'pull' ? 0 : -0.5; S.play = true; runs(); changed(); }
{ const r = 46, c = keyL.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: r * 6 + 60 }); c.updateProjectionMatrix(); }

/* ---------- Kameras: [Name, kurz, Bild]. Bild: { d: Richtung zur Kamera, P: Punkte, die ganz im Bild sein sollen } ---------- */
const bNow = () => R.B * (1 + S.ext), XTIP = () => X0 - 43.5 - (bNow() - R.B) * 0.6;
const craftP = (o) => { const b = bNow(), P = [V(X0, 0, 0), V(X0 - LEN, 1, 0), V(X0 - LEN + 1, 12.5, 0)]; for (const s of [1, -1]) P.push(V(XTIP(), o.hi, s * b), V(XTIP(), o.lo, s * b), V(XTIP() + 6, o.hi + 2.5, s * b * 0.6)); return P; };
const VIEWS = {
  all: ['Whole aircraft', 'All', () => ({ d: [0.75, 0.42, -0.85], P: craftP({ hi: 6, lo: -9 }) })],
  rear: ['From behind', 'Rear', () => ({ d: [-1, 0.13, 0.001], P: craftP({ hi: 7, lo: -7 }) })],
  side: ['From the side', 'Side', () => ({ d: [0.12, 0.13, -1], P: [V(X0 + 48, -21, 0), V(X0 + 30, 6, 0), V(X0 - LEN, 11, 0), V(X0 - LEN - 6, -21, 0)] })],
  top: ['From above', 'Top', () => ({ d: [-0.04, 1, 0.0001], P: [V(X0 + 3, 0, 0), V(X0 - LEN - 1, 0, 0), V(XTIP(), 0, bNow()), V(XTIP(), 0, -bNow())] })],
  front: ['From the front', 'Front', () => ({ d: [1, 0.16, 0.001], P: craftP({ hi: 7, lo: -6 }) })],
  wing: ['Left wing', 'Wing', () => ({ d: [-1, 0.62, -0.42], P: [V(X0 - 24, 0, -3), V(X0 - 37, -1, -3), V(XTIP() - 1.5, 6, -bNow()), V(XTIP(), -2.5, -bNow()), V(X0 - 38, 6.5, -16)] })],
  tail: ['Tail', 'Tail', () => ({ d: [-0.75, 0.42, -0.85], P: [V(X0 - 56, 10, 0), V(X0 - 67, 9, 0), V(X0 - 66, 0, 9.4), V(X0 - 66, 0, -9.4), V(X0 - 55, -2, 0)] })],
  far: ['Side, wide', 'Wide', () => ({ d: [0.14, 0.2, -1], P: [V(X0 + Math.max(60, S.look + 14), -8, 0), V(X0 + Math.max(60, S.look + 14), 10, 0), V(X0 - LEN - 4, 12, 0), V(X0 - LEN - 4, -21, 0)] })],
};
const viewIds = () => ['all', 'rear', 'side', 'top', 'front', 'wing', ...(S.view === 'tail' ? ['tail'] : []), ...(S.sen === 'lidar' || S.view === 'far' ? ['far'] : [])];
// Kamera so weit weg und so verschoben, dass alle Punkte im freien Teil des Bildes liegen (oben Ansage und Werte, unten Ansichten)
// Verdeckt die Wertekarte etwas, wird daneben oder darunter Platz gesucht: der Ausschnitt mit dem grössten Bild gewinnt
const hudBox = () => { const e = $('#hud'), b = e.getBoundingClientRect(), s = stage.getBoundingClientRect(), c = getComputedStyle(e); return b.width < 5 || c.visibility === 'hidden' || +c.opacity < 0.1 ? null : { l: b.left - s.left - 12, b: b.bottom - s.top + 10 }; };
function fitCam(d, P) {
  const W = stage.clientWidth || 800, H = stage.clientHeight || 600, ph = phone(), top = ph ? 50 : 72, bot = ph ? 68 : 90, m = W * 0.035, hb = hudBox(), full = fitRect(d, P, m, W - m, top, H - bot); if (!hb) return full;
  const Q = P.concat(P.flatMap((p, i) => P.slice(i + 1).flatMap(q => [0.25, 0.5, 0.75].map(u => p.clone().lerp(q, u))))), n = V(...d).normalize(), r = V(0, 1, 0).cross(n).normalize(), u = n.clone().cross(r), t = Math.tan(camera.fov * DEG / 2);
  const hid = c => Q.some(p => { const q = p.clone().sub(c.p), z = -q.dot(n), X = (q.dot(r) / (z * t * W / H) + 1) / 2 * W, Y = (1 - q.dot(u) / (z * t)) / 2 * H; return X > hb.l && Y < hb.b; }); if (!hid(full)) return full;
  const L = [fitRect(d, P, m, hb.l, top, H - bot), fitRect(d, P, m, W - m, hb.b, H - bot)]; for (const k of [0.33, 0.6]) { const c = fitRect(d, P, m, lerp(hb.l, W - m, k), lerp(top, hb.b, 1 - k), H - bot); if (!hid(c)) L.push(c); }
  return L.sort((x, y) => x.D - y.D)[0];
}
function fitRect(d, P, px0, px1, py0, py1) {
  const W = stage.clientWidth || 800, H = stage.clientHeight || 600, t = Math.tan(camera.fov * DEG / 2), a = W / H, x0 = 2 * px0 / W - 1, x1 = 2 * px1 / W - 1, y1 = 1 - 2 * py0 / H, y0 = 1 - 2 * py1 / H;
  const n = V(...d).normalize(), r = V(0, 1, 0).cross(n).normalize(), u = n.clone().cross(r), T0 = P.reduce((s, p) => s.add(p), V(0, 0, 0)).multiplyScalar(1 / P.length); let D = 3 * Math.max(...P.map(p => p.distanceTo(T0)));
  for (let i = 0; i < 24; i++) { let a0 = 9, a1 = -9, b0 = 9, b1 = -9; for (const p of P) { const q = p.clone().sub(T0), z = Math.max(D * 0.05, D - q.dot(n)), X = q.dot(r) / (z * t * a), Y = q.dot(u) / (z * t); a0 = Math.min(a0, X); a1 = Math.max(a1, X); b0 = Math.min(b0, Y); b1 = Math.max(b1, Y); } const k = Math.max((a1 - a0) / (x1 - x0), (b1 - b0) / (y1 - y0)); T0.addScaledVector(r, ((a0 + a1) - (x0 + x1)) / 2 * D * t * a).addScaledVector(u, ((b0 + b1) - (y0 + y1)) / 2 * D * t); D *= clamp(k, 0.6, 1.7); }
  return { t: T0, p: T0.clone().addScaledVector(n, D), D };
}
const phone = () => matchMedia('(max-width:820px)').matches;
function buildViews() { const seg = $('#camSeg'), k = viewIds().join(); if (seg._k === k) return; seg._k = k; seg.innerHTML = viewIds().map(v => `<button type="button" data-v="${v}"><span class="w">${VIEWS[v][0]}</span><span class="s">${VIEWS[v][1]}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); if (LES) LES.refresh(); })); }
let tw = null;
function go(id, instant) {
  if (!VIEWS[id]) id = 'all'; S.view = id; buildViews(); const v = VIEWS[id][2](), c = fitCam(v.d, v.P);
  $$('#camSeg [data-v]').forEach(e => { const on = e.dataset.v === id, sg = $('#camSeg'); e.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = e.offsetLeft - (sg.clientWidth - e.offsetWidth) / 2; });
  controls.minDistance = 9; controls.maxDistance = 520; controls.maxPolarAngle = Math.PI; camera.near = 0.8; camera.far = 6000; camera.updateProjectionMatrix(); changed();
  go.free = false; if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 };
}

/* ---------- Schilder ---------- */
const W2 = v => AC.localToWorld(v), one = () => S.gust === 'one' || S.gust === 'rough', nearW = () => one() && S.air && Math.abs(NOW.w) > 1.5;
const sideL = () => S.view === 'wing' || S.view === 'all' || S.view === 'side' ? -1 : 1;
label('Up-gust', '', CC.up, () => V(gustX(), YB + Math.abs(wAtX(gustX(), S.tm)) * KW + 1, S.view === 'top' ? -27 : 0), () => one() && S.air && gustW() > 2, 3); label('Down-gust', '', CC.down, () => V(gustX(), YB - 2, 0), () => one() && S.air && gustW() < -2, 3);
label('Calm air', '', '#7d8a9a', () => V(X0 - LEN * 0.5, YB + 1, 0), () => one() && S.air && Math.abs(NOW.w) < 0.6 && S.view === 'side', 6);
label('Lift', '', CC.lift, () => { const q = LA[S.view === 'side' ? 4 : 13].q; return W2(q.position.clone().add(V(0, 5.6, 0))); }, () => S.lift, 5);
const lbM = label('Root bending', '', '#16a34a', () => { const b = BA[S.view === 'rear' ? 1 : 0]; return b.localToWorld(b.top.clone()); }, () => BA[0].visible && S.view !== 'top', 1);
const lbT = label('Tip bends up', '', '#e08a00', () => W2(wpt(sideL(), R.N - 6, 0.4).add(V(0, 2.6, 0))), () => !S.on && Math.abs(NOW.e) > 0.12, 4);
label('Ailerons up', '', CC.ail, () => W2(wpt(sideL(), 20, 1)), () => S.on && NOW.a > 1.2, 1); label('Ailerons down', '', CC.ail, () => W2(wpt(sideL(), 20, 1)), () => S.on && NOW.a < -1.2, 1);
label('Spoilers up', '', CC.spo, () => W2(wpt(sideL(), 12, 0.7)), () => S.on && NOW.s > 1.2, 2);
label('Elevator', '', CC.ele, () => W2(V(X0 - 65, 1.6, sideL() * 6)), () => S.on && S.ele && Math.abs(NOW.el) > 0.35, 1);
label('Wing without the system', '', CC.ghost, () => W2(wpt(S.view === 'wing' ? -1 : -sideL(), S.view === 'wing' ? R.N - 5 : R.N - 2, S.view === 'wing' ? -0.4 : 0.3, U1).add(V(0, 0.6, 0))), () => GHOST.visible && Math.abs(NOW.eo - NOW.e) > 0.1, 3);
label('Nose sensors', '', '#e0a800', () => W2(V(X0 - R.XPROBE, 0.2, -2.6)), () => SENS.visible && S.sen === 'nose', 0.5); label('Accelerometer', '', '#e0a800', () => W2(V(0, -0.6, 0)), () => SENS.visible && S.sen === 'acc', 0.5); label('Computer', '', '#1d6fe0', () => W2(V(X0 - 9, -1.2, 0)), () => SENS.visible && S.view !== 'front', 2);
label('Laser measures here', '', '#1fae5b', () => W2(V(X0 + S.look, 4.5, 0)), () => BEAM.visible, 1); label('Longer wing', '', '#1d6fe0', () => W2(wpt(-1, R.N - 2, 0.5)), () => S.ext > 0.02, 0.5);
function gustX() { if (S.gust === 'rough') { let b = 0, m = 0; for (let x = X0 - 70; x < X0 + 40; x += 6) { const w = Math.abs(wAtX(x, S.tm)); if (w > m) { m = w; b = x; } } return b; } const c = X0 + S.H * R.FT - RUN.V * S.tm; return clamp(c, S.view === 'side' ? X0 - 60 : X0 - 90, X0 + (S.view === 'far' ? S.look : 44)); }
const gustW = () => wAtX(gustX(), S.tm);
function relabel() { setLabel(lbM, 'Root bending', lesVal('mnow')); setLabel(lbT, NOW.e > 0 ? 'Tip bends up' : 'Tip bends down', cm(NOW.e)); }

/* ---------- Werte oben rechts und Ansage ---------- */
const hudTab = $('#hudTab');
function hudHtml() {
  const a = RUN, o = REF, two = S.on, th = `<tr><th></th>${two ? '<th>System</th><th>Without</th>' : '<th>Now</th><th>Peak</th>'}</tr>`, rw = (n, x, y, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="ok${bad ? ' bad' : ''}">${x}</td><td>${y}</td></tr>`;
  const T0 = S.gust === 'pull' ? 'Pull-up at ' + kn(S.kt) : S.gust === 'rough' ? 'Rough air at ' + kn(S.kt) : (S.k < 0 ? 'Down-gust' : 'Up-gust') + ', ' + kn(S.kt), tip = r => cm(sgn() * r.de);
  if (two) return [T0 + ', peak', th + rw('Root bending', pct(Mpk(a)), pct(Mpk(o))) + rw('Load factor', gg(npk(a)), gg(npk(o))) + rw('Tip moves', tip(a), tip(o), false, true)];
  return [T0, th + rw('Root bending', pct(NOW.M), pct(Mpk(a)), NOW.M > 1.5) + rw('Load factor', gg(NOW.n), gg(npk(a))) + rw('Tip moves', cm(NOW.e), tip(a), false, true)];
}
const callEl = $('#call');
function updCall() {
  let c; if (S.task) { const t = taskState(0); c = t.ok ? ['green', 'Solved', ''] : ['blue', TASKS[S.task].t, t.txt]; }
  else if (S.gust === 'pull') c = NOW.n < 1.05 ? ['green', 'Level flight', ''] : NOW.a > 1 ? ['blue', 'Lift moves inboard', 'Ailerons ' + f0(NOW.a) + '° up'] : ['amber', 'Pull-up', gg(NOW.n)];
  else if (S.on && Math.abs(NOW.a) + NOW.s > 1) c = ['blue', 'System at work', [Math.abs(NOW.a) > 0.6 ? 'Ailerons ' + f0(Math.abs(NOW.a)) + '° ' + (NOW.a > 0 ? 'up' : 'down') : '', NOW.s > 0.6 ? 'spoilers ' + f0(NOW.s) + '°' : ''].filter(Boolean).join(', ').replace(/^s/, 'S')];
  else if (!S.on && Math.abs(NOW.M - 1) > 0.35) c = ['red', NOW.M > 1 ? 'High wing load' : 'The wing is unloaded', 'Root bending ' + pct(NOW.M)]; else if (Math.abs(NOW.w) > 1) c = ['amber', NOW.w > 0 ? 'Up-gust' : 'Down-gust', f0(Math.abs(NOW.w)) + ' m/s at the aircraft']; else c = S.tm > 0.8 && S.gust === 'one' ? ['green', 'The gust has passed', ''] : ['green', S.gust === 'one' ? 'Calm air' : 'Rough air', S.gust === 'one' ? 'A gust is coming' : ''];
  const k = c.join(); if (callEl._k === k) return; callEl._k = k; callEl.className = 'on ' + c[0]; callEl.innerHTML = `<b>${c[1]}</b>${c[2] ? `<span>${c[2]}</span>` : ''}`;
}

/* ---------- Bedienung ---------- */
const setOut = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const SL = $$('input[type=range][data-k]'); let slT = 0, slN = 0;
for (const e of SL) { e.addEventListener('input', () => { setNum(e.dataset.k, +e.value); clearTimeout(slN); const f = () => { slT = performance.now(); runs(); changed(); syncUi(); }; if (performance.now() - slT > 140) f(); else slN = setTimeout(f, 140); }); e.addEventListener('change', () => { runs(); if (S.view === 'far' && !go.free) go('far'); syncUi(); }); }
$$('input[data-t]').forEach(e => e.addEventListener('change', () => { S[e.dataset.t] = e.checked; runs(); changed(); syncUi(); }));
const OUT = { kt: kn, t: v => f0(v) + ' t', H: v => f0(v) + ' ft (' + f0(v * R.FT) + ' m)', k: v => S.gust === 'rough' ? (v < 0.45 ? 'light' : v < 0.8 ? 'moderate' : 'severe') : v === 0 ? 'none' : f0(Math.abs(v) * 100) + PCT + (v < 0 ? ', down' : ', up'), look: v => f0(v) + ' m', act: v => f0(v) + '°/s', ext: v => v ? '+' + f1(v * 100) + PCT : 'as built', n: v => f1(v) + ' g' }, BOX = { one: () => S.gust === 'one', rough: () => S.gust === 'rough', pull: () => S.gust === 'pull', air: () => S.gust !== 'pull', lidar: () => S.sen === 'lidar', sen: () => S.gust !== 'pull' };
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5l13 7.5-13 7.5z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', RATES = [0.1, 0.25, 0.5, 1];
function syncTime() { tSl.min = X0T(); tSl.max = SHOW[S.gust]; if (!tSl.matches(':active')) tSl.value = S.tm; setOut('#tOut', f1(Math.max(S.tm, X0T())) + ' s'); setOut('#rateBtn', { 0.1: '1/10', 0.25: '1/4', 0.5: '1/2', 1: '×1' }[S.rate]); const b = $('#playBtn'); if (b._p !== S.play) { b._p = S.play; b.innerHTML = S.play ? PAUSE_I : PLAY_I; b.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); } }
$('#playBtn').addEventListener('click', () => { S.play = !S.play; if (S.play && S.tm >= SHOW[S.gust] - 0.01) S.tm = X0T(); changed(); }); $('#restartBtn').addEventListener('click', () => restart()); $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; changed(); syncUi(); }); tSl.addEventListener('input', () => { S.play = false; S.tm = +tSl.value; changed(); });
document.addEventListener('keydown', e => { if (e.code === 'Space' && !/^(INPUT|BUTTON|SELECT|TEXTAREA|A)$/.test(document.activeElement.tagName)) { e.preventDefault(); $('#playBtn').click(); } });
function syncUi() {
  buildViews(); $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', lesActive(b.dataset.act))); $$('[data-box]').forEach(e => { e.hidden = !BOX[e.dataset.box](); }); $$('[data-task]').forEach(e => { e.hidden = !(S.task && TASKS[S.task].box.includes(e.dataset.task)); });
  for (const e of SL) { const k = e.dataset.k; if (k === 'k') { e.min = S.gust === 'rough' ? 0.1 : -1; } if (!e.matches(':active')) e.value = S[k]; } $$('[data-o]').forEach(e => { const v = OUT[e.dataset.o](S[e.dataset.o]); if (e.textContent !== v) e.textContent = v; }); $$('input[data-t]').forEach(e => { e.checked = !!S[e.dataset.t]; });
  if (LES) { LES.refresh(); lesAfter(); } uiDirty = true; lastPanel = 0;
}
const tab = (id, L) => { const h = L.map(([p, q]) => `<tr><td>${p}</td><td>${q}</td></tr>`).join(''), t = $(id); if (t._h !== h) { t._h = h; t.innerHTML = h; } };
function tables() {
  tab('#fTab', [['Load factor, peak', gg(npk(RUN))], ['Root bending, peak', pct(Mpk(RUN))], ['Taken away by the system', S.on ? lesVal('saved') : 'system off'], ...(S.gust === 'rough' ? [['Fatigue damage left', S.on ? lesVal('dmg') : '100' + PCT]] : [])]);
  tab('#sTab', [['Highest root bending, of the limit', lesVal('lim')], ['Drag in cruise', lesVal('drag')], ['Wing span', f1(2 * bNow()) + ' m']]);
}
function taskUi() { const t = S.task ? taskState(0) : null; $('#tCard').hidden = !t; if (!t) return; const q = TASKS[S.task]; setOut('#tTitle', q.t); setOut('#tDesc', q.d); const e = $('#tState'), x = (t.ok ? '✓ ' : '') + t.txt; if (e.textContent !== x) e.textContent = x; e.classList.toggle('ok', t.ok); $('#tNext').hidden = !t.ok; $$('#taskList button').forEach(b => { b.classList.toggle('done', !!TS.done[b.dataset.act.slice(5)]); }); }
$('#tNext').addEventListener('click', () => { const k = Object.keys(TASKS); startTask(k[(k.indexOf(S.task) + 1) % k.length]); });
function buildTasks() { $('#taskList').innerHTML = Object.entries(TASKS).map(([k, t]) => `<button type="button" data-act="task:${k}">${t.t}<small>${t.s}</small></button>`).join(''); $$('#taskList button').forEach(b => b.addEventListener('click', () => act(b.dataset.act))); }
function buildInfo() { $('#specs').innerHTML = [['Design gust length, calm air to peak', '30 to 350 ft'], ['Limit load factor, large aircraft', '2.5 g'], ['Ultimate load', '1.5 × limit load'], ['Extra g in a gust grows with', 'V'], ['Span gained on the L-1011-500', '5.8 %']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse, hell und dunkel ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const a0 = camera.aspect; camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a0 - camera.aspect) > 0.02) go(S.view, true); dirty = true; uiDirty = true; }
window.addEventListener('resize', resize);
const themeCh = () => { applyTheme(); shadows(); changed(); };
new MutationObserver(themeCh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeCh);

/* ---------- Bildschleife ---------- */
controls.addEventListener('start', () => { go.free = true; tw = null; });
// Karte geht auf oder zu oder wird höher: Ausschnitt neu wählen, solange niemand selbst gedreht hat
let hudK = ''; function refit() { const b = hudBox(), k = b ? Math.round(b.b / 24) + ',' + Math.round(b.l / 24) : ''; if (k === hudK) return; hudK = k; if (!go.free) go(S.view); }
function drawPanels(now) { if (now - lastPanel < 250) return; lastPanel = now; const vis = id => { const e = $(id); return e && e.offsetParent !== null; }, d = (id, f) => { if (vis(id)) f(chartBase($(id))); }; d('#mCv', drawM); d('#nCv', drawN); d('#cCv', drawC); d('#sCv', drawS); d('#dCv', drawD); }
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  if (S.play) { S.tm += dt * S.rate; if (S.tm >= SHOW[S.gust]) S.tm = X0T(); } const r = keyL.shadow.camera.right; placeAc(); placeAir(S.play ? dt : 0); CLOUDS.step(S.play ? dt : 0, 0, 181 * S.rate); keyL.position.copy(SUN).multiplyScalar(r * 3 + 20); keyL.target.position.set(0, 0, 0); hemiL.intensity = TH.hemi; keyL.intensity = TH.key * 1.1; shadows();
  if (S.task) { const o = TS.ok; taskState(dt); if (o !== TS.ok) uiDirty = true; }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  syncTime(); if (now - lastUi > 120 || uiDirty) { lastUi = now; uiDirty = false; relabel(); taskUi(); tables(); const [ti, h] = hudHtml(), tc = $('#trace'); setOut('#hudT', ti); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } updCall(); tc.hidden = phone(); if (!tc.hidden) drawM(small(tc)); refit(); lesAfter(); }
  renderer.render(scene, camera); updLabels(); drawPanels(now);
}
function tick(now) { if (window.GLA.stop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildTasks(); buildInfo(); applyTheme(); runs();
const free = () => { if (S.task) { Object.assign(S, DEF()); restart(); go('all'); } };
Rahmen.init({ onTab: n => { if (n === 'fly' || n === 'sys') free(); if (n === 'sys' && !S.sig) { S.sig = true; } if (n === 'task' && !S.task) startTask('speed'); changed(); syncUi(); }, onLayout: resize });
resize(); syncUi(); go('all', true);
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
