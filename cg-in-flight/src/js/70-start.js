// Start: Kameras, Schilder, Werte, Bedienung, Bildschleife.
const VIEWS = {
  flight: [['side', 'Side', 'Side'], ['tanks', 'Tanks', 'Tanks'], ['cg', 'CG ruler', 'CG'], ['tail', 'Trim tank', 'Tail'], ['top', 'Above', 'Above'], ['out', 'Outside', 'Outside']],
  bal: [['side', 'Side', 'Side'], ['cg', 'CG ruler', 'CG'], ['tail', 'Tail', 'Tail']],
};
const viewsOf = () => S.mode === 'flight' && S.duo ? [['duo', 'Both', 'Both'], ...VIEWS.flight.slice(1, 4)] : VIEWS[S.mode];
let tw = null; controls.addEventListener('start', () => { tw = null; });
function camPose(id) {
  const as = camera.aspect, f = Math.max(phone() ? 1.08 : 1, 1.5 / Math.max(0.5, as));
  if (id === 'tanks') return { t: V(-3, 0, 0), p: V(-47 * f, 52 * f, 45 * f) };
  if (id === 'cg') return { t: V(px(42), -3.6, 0), p: V(px(42) - 6 * f, 1.5 * f, 33 * f) };
  if (id === 'tail') return { t: V(-29, 1.5, 0), p: V(-29 - 30 * f, 21 * f, 27 * f) };
  if (id === 'top') return { t: V(-4, 0, 0), p: V(-4.01 - 8 * f, 112 * f, 0) };
  if (id === 'out') return { t: V(-3, 0, 0), p: V(-52 * f, 20 * f, 78 * f) };
  if (id === 'duo') return { t: V(-6, 0, 34), p: V(-96 * f, 74 * f, 128 * f) };
  return { t: V(-3, 3, 0), p: V(-13 * f, 14 * f, 88 * f) };
}
function go(id, instant) {
  const L = viewsOf(); if (!L.some(v => v[0] === id)) id = L[0][0]; S.view = id; buildViews(); const c = camPose(id); controls.minDistance = 10; controls.maxDistance = 420; controls.maxPolarAngle = Math.PI * 0.92;
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); tw = null; controls.update(); uiDirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 }; uiDirty = true;
}
function buildViews() { const seg = $('#camSeg'), L = viewsOf(), k = L.map(v => v[0]).join(); if (seg._k !== k) { seg._k = k; seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); if (LES) LES.refresh(); })); } $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === S.view; b.setAttribute('aria-pressed', on); if (on && seg.scrollWidth > seg.clientWidth) seg.scrollLeft = b.offsetLeft - (seg.clientWidth - b.offsetWidth) / 2; }); }
function setMode(m, view) { const old = S.mode; S.mode = m; if (m !== 'flight') S.duo = 0; const L = viewsOf(); go(view || (old !== m && L.some(v => v[0] === S.view) ? S.view : L[0][0])); syncUi(); }

/* ---------- Schilder ---------- */
const lp = V(0, 0, 0), wp = (x, y, z) => lp.set(x, y, z).applyMatrix4(AC.matrixWorld), inF = () => S.mode === 'flight', glass = () => S.view !== 'out' && S.view !== 'duo', near = () => S.view === 'cg', rulerOn = () => glass() && S.view !== 'top' && S.view !== 'tail' && S.view !== 'tanks';
const SH = { inn: 'Inner', f23: 'Feed 2/3', mid: 'Mid', f14: 'Feed 1/4', out: 'Outer', trim: 'Trim tank' };
const lbT = Object.fromEntries(CG.IDS.map(id => { const k = TANK[id]; return [id, label(SH[id], '', TCOL[id], () => id === 'trim' ? wp(k.top.x, k.top.y, S.view === 'side' ? 0 : k.top.z) : wp(k.top.x, k.top.y, -k.top.z), () => inF() && glass() && (S.view === 'tanks' || S.view === 'top' || id === 'trim' && !near() || S.view === 'side' && id === 'inn' && (S.les && S.les.view === 'side')), id === 'trim' ? 2 : 4)]; }));
const lbG = label('CG', '', '#e0b400', () => near() ? wp(CGM.position.x, 1.1, 0) : wp(CGM.position.x, S.view === 'side' ? -2 : 1.4, 0), () => glass() && S.view !== 'tail', 1);
const lbA = label('Aft limit', '', '#ef3348', () => wp(px(F.aft) - (near() ? 0 : 5), RY - 0.75, 0.3), () => rulerOn(), 4), lbF = label('Forward limit', '', '#ef3348', () => wp(px(F.fwd) + (near() ? 0 : 6), RY - 0.75, 0.3), () => rulerOn(), 5);
lbA.d.style.transform = lbF.d.style.transform = 'translate(-50%,8px)';
const lbTg = label('Target', '', '#1d6fe0', () => wp(px(F.tg) + (near() ? 0 : -4), RY + 2.6, 0), () => rulerOn() && !S.np && !S.mac, 3), lbN = label('Neutral point', '', '#7c3aed', () => wp(px(CG.A.NP) - (near() ? 0 : 5), RY + 2.6, 0), () => S.mode === 'bal' && !!S.np && rulerOn(), 2);
const lbM = label('MAC', '12.7 m', '#19c5ff', () => lp.copy(MACL.userData.p).applyMatrix4(AC.matrixWorld), () => S.mac && glass(), 2), lb0 = label('0 % MAC', '', '#19c5ff', () => wp(px(0), RY + 2, 0), () => S.mac && near(), 6), lb1 = label('100 % MAC', '', '#19c5ff', () => wp(px(100), RY + 2, 0), () => S.mac && near(), 6);
const pumping = () => !!F.xf && (F.xf < 0 || F.q.trim > 0.05);
const lbX = label('Pumping', '', '#ff5fa8', () => wp(P(50, 0, 0).x, -3, 0), () => inF() && glass() && pumping() && S.view !== 'cg', 2);
const forceOn = () => S.mode === 'bal' && !!S.force && !near();
const lbW = label('Weight', '', '#ffd400', () => wp(CGM.position.x, -balNow().W * KS - 0.4, 0), () => forceOn() && S.view === 'side', 2), lbL = label('Wing lift', '', '#36d0ff', () => wp(px(CG.A.AC), 3.8 + balNow().Lw * KS, 0), () => forceOn() && S.view === 'side', 2), lbS = label('Tail force', '', '#ff3d8b', () => { const f = balNow(); return wp(X0 - CG.A.XT, f.Lt > 0 ? 3 + f.Lt * TS : 1.5 + f.Lt * TS, 0); }, () => forceOn(), 1);
lbW.d.style.transform = 'translate(-50%,6px)';
label('A380', 'with trim tank', '#e0247a', () => wp(-4, 9, 0), () => S.duo && S.view === 'duo', 1); label('A350-900', 'no trim tank', '#8796ab', () => lp.set(-2, 8, 74), () => S.duo && S.view === 'duo', 1);

/* ---------- Werte, Ansage ---------- */
let uiDirty = true, lastPanel = 0; const row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`, kurz = (a, b) => phone() ? b : a;
const kNt = v => fmt(Math.abs(v)) + ' kN ' + (v < -0.5 ? 'down' : 'up'), pen = () => CG.penalty(S.m, S.p, CG.target(S.m));
// Mehrverbrauch mit Vorzeichen, gerundete Null ohne
const penT = () => { const a = f1(Math.abs(pen())); return (+a ? sgn(pen()) : '') + a + ' %'; };
function hudHtml() {
  if (inF()) return row('Mass', t1(F.m), '', 1) + row('CG', pc(F.p), F.st === 'ok' ? 'good' : 'bad') + row(kurz('Limits', 'Limits'), f1(F.fwd) + ' to ' + f1(F.aft), '', 1) + row('Target', pc(F.tg)) + row('Trim tank', t1(F.q.trim)) + row('Flight level', 'FL ' + String(Math.round(F.fl / 5) * 5).padStart(3, '0'), '', 1);
  const f = balNow(); return row('CG', pc(S.p), f.st === 'ok' ? 'good' : 'bad') + row('Tail force', kNt(f.Lt)) + row(kurz('Wing lift', 'Lift'), fmt(f.Lw) + ' kN', '', S.card !== 'num') + row('Extra fuel', penT(), pen() > 1 ? 'bad' : 'ok') + (S.card === 'num' ? row(kurz('Stall speed', 'Stall'), f1(CG.vs(S.m, S.p)) + ' kt') : '');
}
const callEl = $('#call'); function updCall() {
  let c = null; if (inF()) {
    const dead = CFG.fail !== undefined && S.t >= CFG.fail, la = S.t > 0.5 && S.t < 40 && F.q.out < CG.T.out.cap - 0.1;
    if (F.st === 'aft') c = ['red', 'Excess aft CG', 'CG behind the aft limit']; else if (F.st === 'fwd') c = ['red', 'Forward CG', 'CG ahead of the forward limit']; else if (F.xf > 0 && F.q.trim > 0.05) c = ['blue', 'Trim tank', 'Pumping forward']; else if (F.xf < 0) c = ['blue', 'Trim tank', 'Pumping aft']; else if (dead && F.q.trim > 0.1) c = ['amber', 'Fault', 'Trim transfer has failed']; else if (la && (S.view === 'tanks' || S.view === 'top')) c = ['green', 'Outer tanks', 'Filling to relieve the wing'];
  } else if (S.np || S.gust) c = S.p > CG.A.NP ? ['red', 'Unstable', 'The nose does not come back'] : S.p > 46 ? ['amber', 'Barely stable', 'It comes back very slowly'] : null; else { const f = balNow(); c = f.st === 'aft' ? ['red', 'Not allowed', 'CG behind the aft limit'] : f.st === 'fwd' ? ['red', 'Not allowed', 'CG ahead of the forward limit'] : null; }
  const key = c ? c.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}
function drawCards() {
  const c = $('#hudCv'), k = inF() ? 'env' : S.card === 'gust' ? 'gust' : S.card === 'pen' ? 'pen' : S.card === 'env' ? 'env' : ''; c.hidden = !k; if (c.height !== 380) { c.width = 480; c.height = 380; }
  if (inF() && S.card === 'time') drawTime(c); else if (k === 'env') drawEnv(c, true); else if (k === 'gust') drawGust(c, true); else if (k === 'pen') drawPen(c);
  const vis = n => { const e = $(`[data-panel=${n}]`); return !e.hidden && e.offsetWidth; }; if (vis('flight') && inF()) { drawEnv($('#envCv')); drawTime($('#timeCv')); } if (vis('practice') && S.game) drawTime($('#gmCv')); if (vis('balance') && !inF()) { drawPen($('#penCv')); drawGust($('#gustCv')); }
}

/* ---------- Menü ---------- */
const setOut = (id, h) => { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== h) { e._h = h; e.innerHTML = h; } }, tb = L => L.map(r => `<tr${r[3] ? ' class="on"' : ''}><td>${r[0]}</td><td${r[2] ? ' class="warnrow"' : ''}>${r[1]}</td></tr>`).join('');
const pick = (e, L, k) => { e.innerHTML = L.map(([v, a, b]) => `<button type="button" data-p="${k}:${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); };
pick($('#loadSeg'), [['heavy', '13 hours', '192 t of fuel'], ['medium', '10 h 20', '150 t of fuel']], 'load'); pick($('#progSeg'), [['fwd', 'Filled at departure', 'A380: forward in steps'], ['aft', 'Pumped aft in climb', 'as on A330, A340'], ['none', 'Left empty', 'no CG control'], ['hand', 'By hand', 'you pump']], 'prog'); pick($('#failSeg'), [['0', 'Transfer works'], ['1', 'Fails after 1 hour']], 'fail'); $$('[data-xf]').forEach(e => pick(e, [['1', 'Forward', 'tail to wing'], ['0', 'Stop', 'pumps off'], ['-1', 'Aft', 'wing to tail']], 'xf'));
$('#balSeg').innerHTML = '<button type="button" data-p="gust:1">Gust<small>nose up 4°</small></button><button type="button" id="npBtn">Neutral point<small>show or hide</small></button>'; $('#npBtn').addEventListener('click', () => { S.np = S.np ? 0 : 1; syncUi(); });
$$('[data-p]').forEach(b => b.addEventListener('click', () => { if (S.game === 1 && !b.dataset.p.startsWith('xf')) S.game = 0; act(b.dataset.p); }));
$('#pSl').addEventListener('input', e => { S.p = +e.target.value; syncUi(); }); $('#mSl').addEventListener('input', e => { S.m = +e.target.value; syncUi(); });
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; syncUi(); });
$('#tkSel').innerHTML = '<option value="all">Mixed</option>' + Object.keys(TASKS).map(k => `<option value="${k}">${TASKS[k][0]}</option>`).join(''); $('#tkSel').addEventListener('change', e => { tKind = e.target.value; newTask(); }); $('#tkNew').addEventListener('click', newTask);
function startGame() { Object.assign(S, DEF, { les: null, game: 1, stop: 0, slow: false, duo: 0, np: 0, card: 'env', play: true }); setFlight({ load: 'heavy', prog: 'hand', log: [] }); S.t = 0; $('#gmV').hidden = true; setMode('flight', 'cg'); } $('#gameBtn').addEventListener('click', startGame);
function endGame() { S.game = 2; const j = judge(), e = $('#gmV'); e.hidden = false; e.className = 'verdict ' + (j.ok ? 'good' : 'bad'); e.innerHTML = `<b>${j.ok ? 'Well done.' : j.n === 1 ? 'One point to improve.' : j.n + ' points to improve.'}</b> Fuel used: ${Math.abs(j.extra) < 15 ? 'the same as the computer' : fmt(Math.abs(j.extra) / 10) * 10 + ' kg ' + (j.extra > 0 ? 'more' : 'less') + ' than the computer'}.<ul class="chk">${j.list.map(x => `<li class="${x[0] ? '' : 'no'}">${x[1]}</li>`).join('')}</ul>`; syncUi(); if (phone()) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl');
function togglePlay() { if (!S.play && S.t >= CFG.dur) { if (S.game === 2) { startGame(); return; } S.t = 0; } if (!S.play) S.stop = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { if (S.game) { startGame(); return; } S.t = 0; S.stop = 0; S.play = true; syncUi(); });
tSl.addEventListener('input', () => { if (S.game === 1) { tSl.value = S.t; return; } S.play = false; S.stop = 0; S.t = +tSl.value; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && inF() && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
let cmpK = '', cmp = null; const PN = { fwd: 'Filled at departure', aft: 'Pumped aft in climb', none: 'Left empty' };
function live() {
  $$('[data-p]').forEach(b => { if (b.dataset.p.startsWith('xf')) b.setAttribute('aria-pressed', isActive(b.dataset.p)); });
  if (!inF()) return; const v = $('#flV'), cl = F.st === 'ok' ? 'good' : 'bad'; v.className = 'verdict ' + cl; const d = F.p - F.tg; setOut(v, F.st === 'aft' ? `<b>${f1(F.p - F.aft)} % MAC behind the aft limit.</b> ${F.q.trim > 0.2 ? 'Pump trim fuel forward.' : 'The tail is already empty.'}` : F.st === 'fwd' ? `<b>${f1(F.fwd - F.p)} % MAC ahead of the forward limit.</b> Not allowed. Fuel in the tail would help.` : `<b>Inside the limits.</b> ${Math.abs(d) < 0.15 ? 'On the target.' : f1(Math.abs(d)) + ' % MAC ' + (d < 0 ? 'ahead of' : 'behind') + ' the target.'}`);
  if (cmpK !== CFG.load) { cmpK = CFG.load; cmp = ['none', 'aft', 'fwd'].map(g => { const h = CG.run(Object.assign({}, LOADS[CFG.load], { prog: g })); return { g, u: h[h.length - 1].used, bad: h.some(x => x.st !== 'ok') }; }); }
  setOut('#cmpT', tb(cmp.map(c => [PN[c.g], c.bad ? 'not allowed: forward limit' : t1(c.u) + (c.g === 'none' ? '' : cmp[0].bad ? '' : ', ' + fmt((cmp[0].u - c.u) * 100) * 10 + ' kg less'), c.bad, CFG.prog === c.g && CFG.fail === undefined])));
}
function syncUi() {
  F = inF() ? at(S.t) : balNow(); buildViews(); $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.p))); $('#npBtn').setAttribute('aria-pressed', !!S.np); $('#pSl').value = S.p; $('#mSl').value = S.m; $('#lblBtn').checked = S.labels; setOut('#pOut', pc(S.p) + ' MAC'); setOut('#mOut', S.m + ' t');
  const f = balNow(), v = $('#blV'), p = pen(); v.className = 'verdict ' + (f.st === 'ok' ? p > 1 ? '' : 'good' : 'bad'); setOut(v, S.p > CG.A.NP ? '<b>Behind the neutral point.</b> Unstable: a gust would carry the nose further and further.' : f.st === 'aft' ? '<b>Behind the aft limit.</b> Little drag, but too little stability.' : f.st === 'fwd' ? '<b>Ahead of the forward limit.</b> The elevator may not be able to raise the nose.' : p > 1 ? '<b>Allowed, but expensive.</b> The tail pushes down and the wing has to carry it.' : '<b>Good cruise position.</b> Little tail force, little drag, still stable.');
  const hr = f.D * 0.0545, h0 = CG.forces(S.m, CG.target(S.m)).D * 0.0545; setOut('#blT', tb([['Weight', fmt(f.W) + ' kN'], ['Wing lift', fmt(f.Lw) + ' kN'], ['Tail force', kNt(f.Lt)], ['Extra fuel per hour', (Math.abs(hr - h0) < 0.0005 ? '' : sgn(hr - h0)) + fmt(Math.abs(hr - h0) * 1000) + ' kg'], ['Stall speed, approach flaps', f1(CG.vs(S.m, S.p)) + ' kt'], ['Distance to the neutral point', f1(CG.A.NP - S.p).replace('-', '−') + ' % MAC']]));
  $('#gmBox').hidden = !S.game; $('#gmBox').style.display = S.game ? '' : 'none'; setOut('#gameBtn', S.game ? 'Start again' : 'Start the flight'); $$('#gmBox [data-p]').forEach(b => { b.disabled = S.game === 2; });
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#timebar').style.display = inF() ? '' : 'none'; tSl.max = CFG.dur; tSl.disabled = S.game === 1; setOut('#hudT', inF() ? 'A380, ' + (CFG.fail !== undefined ? 'transfer fault' : { fwd: 'tail filled', aft: 'pumping aft', none: 'tail empty', hand: 'by hand' }[CFG.prog]) : 'Balance in cruise'); live(); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['259 t', 'fuel in the A380 with all tanks full'], ['19 t', 'fits into its trim tank'], ['37 m', 'from the inner tanks to the trim tank'], ['12.7 m', 'mean aerodynamic chord in this model'], ['29 to 44 %', 'widest CG range of the A380'], ['FL 255', 'aft transfer of the A330 starts in the climb'], ['1 to 2 %', 'more fuel with the CG at the front'], ['4', 'points to check: ZFM, take-off, landing and the path between']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); sizeVol(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); uiDirty = true; if (!resize.a || Math.abs(resize.a - camera.aspect) > 0.12) { resize.a = camera.aspect; go(S.view, true); } }
window.addEventListener('resize', resize); new MutationObserver(() => { lastPanel = 0; theme(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
function theme() { CLEAR.set(getComputedStyle(stage).backgroundColor); }
// Bildmitte neben die Wertekarte rücken, damit sie das Flugzeug nicht verdeckt
let shK = 0, shV = 0; function shiftView() { const w = stage.clientWidth, h = stage.clientHeight, hd = $('#hud'), on = getComputedStyle(hd).display !== 'none' && hd.offsetWidth > 0, to = on ? (hd.offsetWidth + 16) / 2 * (phone() ? 0.75 : 1) * (S.view === 'side' ? 0.3 : 1) : 0; shK += (to - shK) * (window.CGF_STOP ? 1 : 0.12); if (Math.abs(to - shK) < 0.3) shK = to;
  // In der Seitenansicht liegt der Rumpf auf kleinen Bildflächen hinter der Karte: das Bild nach unten rücken
  const vt = on && S.view === 'side' && !$('#hudCv').hidden ? clamp(hd.offsetTop + hd.offsetHeight + w * 0.05 - h * 0.6, 0, h * 0.13) : 0; shV += (vt - shV) * (window.CGF_STOP ? 1 : 0.12); if (Math.abs(vt - shV) < 0.3) shV = vt;
  if (shK > 0.3 || shV > 0.3) camera.setViewOffset(w, h, shK, -shV, w, h); else camera.clearViewOffset(); }
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  if (S.play && inF()) { S.t += dt * (S.slow && S.stop ? 1.8 : 6.2); const e = S.stop && S.stop > 0 ? S.stop : CFG.dur; if (S.t >= e) { S.t = e; S.play = false; S.stop = 0; S.slow = false; if (S.game === 1) endGame(); else syncUi(); } }
  if (S.gust > 0 && !inF()) { S.gust += dt; if (S.gust > 16 || Math.abs(CG.gust(S.p, S.gust)) >= 24) S.gust = 0; }
  F = inF() ? at(S.t) : balNow();
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  const cd = camera.position.distanceTo(controls.target); camera.near = clamp(cd * 0.03, 0.4, 5); camera.far = 2000; shiftView(); camera.updateProjectionMatrix(); lineMats.forEach(m => { m.uniforms.uPx.value = 2 * Math.tan(camera.fov * DEG / 2) / stage.clientHeight; if (m.uniforms.uT) m.uniforms.uT.value = now / 1000; });
  const g = glass(); setSkin(!g ? 1 : S.view === 'cg' ? 0.13 : 0.18); show350(!!S.duo && S.view === 'duo'); placeBg(dt * (S.play || !inF() ? 1 : 0.25), false); spin(dt);
  AC.rotation.z = !inF() && S.gust > 0 ? CG.gust(S.p, S.gust) * DEG : 0; ACG.updateMatrixWorld(true); RUL.visible = LOT.visible = rulerOn(); CGM.visible = g && S.view !== 'tail'; MACL.visible = !!S.mac && g; placeScale(F, S.mode === 'bal' && S.np); FG.visible = forceOn(); if (FG.visible) { placeForces(balNow(), CG.arm(S.p)); aW.visible = aL.visible = S.view === 'side'; }
  if (inF()) { fillTanks(F.q, F.x); drawLines(F); } else fillTanks(BALQ(S.m), CG.arm(S.p)); flows.visible = inF() && S.view !== 'cg'; trimF.visible = inF() && pumping(); base.visible = true;
  draw(scene, true);
  if (now - lastUi > 160 || uiDirty) { lastUi = now; uiDirty = false; setOut('#hudTab', hudHtml()); setOut('#tOut', clock(S.t)); if (document.activeElement !== tSl || S.play) tSl.value = S.t; setLabel(lbG, 'CG', pc(F.p)); if (inF()) { for (const id of CG.IDS) setLabel(lbT[id], SH[id], t1(F.q[id])); setLabel(lbX, 'Pumping', F.xf > 0 ? 'forward' : 'aft'); } else { const f = balNow(); setLabel(lbW, 'Weight', fmt(f.W) + ' kN'); setLabel(lbL, 'Wing lift', fmt(f.Lw) + ' kN'); setLabel(lbS, 'Tail force', kNt(f.Lt)); lbS.d.style.transform = f.Lt < 0 ? 'translate(-50%,6px)' : ''; } setLabel(lbA, 'Aft limit', pc(F.aft)); setLabel(lbF, 'Forward limit', pc(F.fwd)); setLabel(lbTg, 'Target', pc(F.tg)); }
  updCall(); updLabels(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); if (now - lastPanel > 220) { lastPanel = now; drawCards(); live(); }
}
// Reiter Balance: Tankfüllung passend zur Masse, der Schwerpunkt wird frei gewählt
let bqK = -1, bqV = null; function BALQ(m) { if (bqK !== m) { bqK = m; bqV = CG.load(clamp(m - 340, 5, 220), 6); } return bqV; }
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!window.CGF_STOP && !document.hidden) frame(now, dt); }

/* ---------- Los ---------- */
setDay(1); theme(); setFlight({ load: 'heavy', prog: 'fwd' }); F = at(0); buildLessons(); newTask();
Rahmen.init({ onTab: n => {
  const clean = () => Object.assign(S, { les: null, arm: 0, mac: 0, np: 0, duo: 0, slow: false, stop: 0, force: 1 });
  if (n === 'flight') { const c = S.duo || S.mode !== 'flight' || S.game; if (S.game) { S.game = 0; } if (c || S.les) { clean(); S.card = 'env'; setMode('flight'); } }
  else if (n === 'balance') { S.game = 0; if (S.mode !== 'bal' || S.les) { const np = S.np; clean(); S.np = np; S.card = 'num'; setMode('bal', 'side'); } }
  else if (n === 'practice') { if (S.mode !== 'flight' || S.duo) { clean(); S.card = 'env'; setMode('flight', 'cg'); } }
  syncUi(); }, onLayout: resize });
resize(); go('tanks', true); syncUi(); $('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 8000); requestAnimationFrame(tick);
