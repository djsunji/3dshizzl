// Start: Kameras, Schubhebel, Beschriftungen, Ansage, Regler, Menü, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }

/* ---------- Kameras ---------- */
const VALL = [['wall', 'On the curve', 'Curve'], ['side', 'From the side', 'Side'], ['behind', 'From behind', 'Behind'], ['path', 'Flight path', 'Path'], ['seat', "Captain's seat", 'Seat']];
const VIEWS = () => VALL.filter(v => v[0] === 'seat' ? acNow() === 'a321' : v[0] === 'path' ? S.mode === 'fly' && !['gust', 'slow', 'hold'].includes(S.scn) : true), phone = isPhone;
function buildViews() {
  const sg = $('#camSeg'), L = VIEWS(), k = L.map(x => x[0]).join(); if (sg._k === k) return; sg._k = k;
  sg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
function viewsFor(v) { buildViews(); const L = VIEWS().map(x => x[0]); v = v || S.view; if (!L.includes(v)) v = v === 'seat' ? 'behind' : 'side'; go(v); }
// Lage der Kamera zum Flugzeug (im Tal: zum Sockel); x zeigt in Flugrichtung
function camPose(id) {
  const G = geo(), L = G.len, a = Math.max(0.4, camera.aspect), th = Math.tan(20 * DEG), pose = (t, dir, w, h) => ({ t, p: t.clone().addScaledVector(dir.normalize(), Math.max(w / 2 / (th * a), h / 2 / th)) });
  if (id === 'seat') { const p = PW(3.05, 4.7, -0.5); return { t: p.clone().add(V(0.6, -0.07, 0.03)), p }; }
  if (id === 'wall') return pose(V(0, G.H * 0.5, 0), V(0.03, 0.42, 1), G.W * 1.2, G.H * 1.95);
  if (id === 'side') return pose(V(-L * 0.22, -L * 0.03, 0), V(0.1, 0.14, 1), L * 3.3, L * 2.1);
  if (id === 'path') return S.scn === 'lift' ? pose(V(-L * 1.5, 0, 0), V(0.25, 0.3, 1), L * 10, L * 8) : pose(V(L * 1.5, -L * 0.6, 0), V(-1.7, 0.5, 1), L * 7, L * 6.5);
  return pose(V(L * 0.3, L * 0.02, 0), V(-1, 0.3, 0.12), L * (G.u < 0.5 ? 3.3 : 2.5), L * 1.9);
}
// Bild verschieben, damit das Wichtige frei von Tafel (rechts oben), Knüppel und Ansichten (unten) steht: Anteile, x nach links, y nach oben
const SHIFT = { wall: [0, 0.03], side: [0.09, 0.01], behind: [0.09, 0.03], path: [0.03, 0.02], seat: [0.1, 0] }, SHIFTP = { wall: [0, 0.02], side: [0.12, 0], behind: [0.15, 0.03], path: [0.12, 0.02], seat: [0.1, 0.02] };
let shX = 0, shY = 0, tw = null, camFix = null, goAc = '';
function shiftView(dt) { const q = (phone() ? SHIFTP : SHIFT)[S.view], hy = inHand() ? (phone() ? 0.1 : 0.07) : 0, e = dt ? 1 - Math.exp(-dt / 0.25) : 1; shX += (q[0] - shX) * e; shY += (q[1] + hy - shY) * e; const w = stage.clientWidth, h = stage.clientHeight; if (w && h) camera.setViewOffset(w, h, shX * w, shY * h, w, h); }
function go(id, instant) {
  const was = S._v, ac = acNow(), L = geo().len; S.view = id; S._v = id; const seat = id === 'seat', wl = id === 'wall', ch = goAc !== ac, same = was === id && !ch && S._sc === (S.mode + S.scn);
  const cut_ = instant || was === undefined || ch || (was !== id && (seat || was === 'seat' || wl || was === 'wall')) || calm.matches; goAc = ac; S._sc = S.mode + S.scn; document.body.classList.toggle('wall', wl);
  camFix = seat; inside(seat); controls.minDistance = seat ? 0.05 : L * 0.9; controls.maxDistance = seat ? 1.4 : L * 40; camera.fov = seat ? 50 : 40; camera.near = seat ? 0.03 : L * 0.02; camera.updateProjectionMatrix(); setPx(); uiDirty = true; if (SIM) syncUi();
  if (same && !instant) return; const c = camPose(id);
  if (cut_) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; shiftView(0); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 };
}

/* ---------- Aufstellen ---------- */
function placeAll(now, dt) {
  const s = SIM, wl = wallOn(), rwy = S.mode === 'fly' && !!SCN[S.scn === 'hold' ? 'slow' : S.scn].rwy && !wl; drawWall(s); ACP.position.set(0, 0, 0); ACP.scale.setScalar(wl ? WSC : 1); if (wl) ACP.position.copy(wallPos);
  WPOS.set(s.x, wl ? Math.max(s.h, s.ac === 'a321' ? 900 : 500) : s.h, 0); RWX = s.A.jet ? -300 : -60; placePlane(s, now, dt); ACP.updateMatrixWorld(true); if (S.view === 'seat') liveCockpit(s, now); drawForces(s, dt); placeWorld(rwy);
}

/* ---------- Beschriftungen ---------- */
const onW = k => () => WALL.visible && !blind() && !!TP.on[k], onT = k => () => !!TIP.on[k], W0 = f => () => WALL.visible && !blind() && f();
label('VMD', '', '#ffffff', () => TP.md, onW('md'), 2); label('VMP', '', '#ffffff', () => TP.mp, onW('mp'), 2); label('Stall', '', KC.back, () => TP.stall, W0(() => true), 4);
label('Back side', '', KC.back, () => TP.back, W0(() => !TP.on.split), 5); label('Front side', '', KC.front, () => TP.front, W0(() => !TP.on.split), 5);
label('Parasite drag', '', KC.par, () => TP.par, onW('split'), 3); label('Induced drag', '', KC.ind, () => TP.ind, onW('split'), 3);
const LTH = label('Thrust set', '', KC.thr, () => TP.thr, W0(() => S.mode === 'fly' || BAL.lv >= 0), 3), LGP = label('Too little', '', KC.drag, () => TP.gap, onW('gap'), 1);
label('Lift', '', KC.lift, () => TIP.lift, onT('lift'), 4); label('Weight', '', KC.wgt, () => TIP.wgt, onT('wgt'), 4); label('Thrust', '', KC.thr, () => TIP.thr, onT('thr'), 1);
label('Parasite drag', '', KC.par, () => TIP.par, onT('par'), 2); label('Induced drag', '', KC.ind, () => TIP.ind, onT('ind'), 1);
label('Glide path', '', KC.gp, () => TIP.gp, onT('gp'), 3); label('Flight path', '', KC.path, () => TIP.path, onT('path'), 3); label('Starting height', '', KC.gp, () => TIP.h0, onT('h0'), 3);
function updTexts(s) { const P = wallMode() === 'P', d = s.lv >= leverLevel(s.c, Math.max(s.kt, vStall(s.c))); setLabel(LTH, P ? 'Power set' : 'Thrust set', ''); setLabel(LGP, d ? 'Left over' : 'Missing', ''); LGP.d.style.setProperty('--c', d ? KC.thr : KC.drag); }

/* ---------- Ansage oben links ---------- */
const callEl = $('#call'), STEPN = ['Now', 'Watch', 'Good', 'Danger'], SCOL = ['blue', 'amber', 'green', 'red'];
function callOf(s) {
  if (blind()) return ['blue', 'Find VMD', (s.A.jet ? 'Thrust ' : 'Throttle ') + (s.lv * 100).toFixed(1) + ' %'];
  if (S.mode === 'bal') {
    const kt = Math.round(s.kt), m = s.kt - refV(s), n = leverLevel(s.c, Math.max(s.kt, vStall(s.c))); if (s.stalled || s.kt < vStall(s.c) + 0.4) return ['red', kt + ' kt', 'At the stall'];
    if (BAL.lv < 0) { if (n > 1.005) return ['red', kt + ' kt', 'Full thrust is not enough']; return m < -1.5 ? ['amber', kt + ' kt', (BS.sw && BS.sw.b < BS.sw.a ? 'Slower: more thrust' : 'Back side')] : m < 1.5 ? ['green', kt + ' kt', wallMode() === 'P' ? 'VMP: least power' : 'VMD: least drag'] : ['blue', kt + ' kt', (BS.sw && BS.sw.b < BS.sw.a ? 'Slower: less thrust' : 'Front side')]; }
    const d = BAL.lv - n; if (Math.abs(d) < 0.012) return m < -1.5 ? ['amber', kt + ' kt', 'Balanced, but not stable'] : ['green', kt + ' kt', 'Balanced and stable']; return d > 0 ? ['green', kt + ' kt', 'Thrust left over' + (BS.free ? ': accelerates' : '')] : ['red', kt + ' kt', 'Thrust missing' + (BS.free ? ': slows down' : '')];
  }
  if (userFly()) { if (S.phase === 'done') return res && res.ok ? ['green', 'Result', 'Well flown'] : ['amber', 'Result', 'See the menu']; if (!U.on) return ['blue', 'Flown for you', 'Get ready']; if (!S.coach) return ['blue', 'You fly', 'Your controls']; const c = coach(s); return [c[0], 'You fly', c[1]]; }
  return PIL.say ? [SCOL[PIL.step], STEPN[PIL.step], PIL.say] : null;
}
let callT = 0;
function updCall(now) { const k = callOf(SIM), key = k ? k.join('|') : ''; if (callEl._k === key || now - callT < (blind() ? 60 : 350) && callEl._k) return; callT = now; callEl._k = key; callEl.className = k ? 'on ' + k[0] : ''; callEl.innerHTML = k ? `<small>${k[1]}</small><b>${k[2]}</b>` : ''; }

/* ---------- Schubhebel und Klappen am Platz ---------- */
const levPad = $('#levPad'); let levDrag = false;
const levFrom = e => { const b = levPad.getBoundingClientRect(); ST.lever = clamp(1 - (e.clientY - b.top - 12) / (b.height - 24), 0, 1); if (ST.lever < 0.04) ST.lever = 0; if (ST.lever > 0.96) ST.lever = 1; uiDirty = true; };
levPad.addEventListener('pointerdown', e => { if (!inHand()) return; levDrag = true; try { levPad.setPointerCapture(e.pointerId); } catch (x) {} levFrom(e); e.preventDefault(); });
levPad.addEventListener('pointermove', e => { if (levDrag) levFrom(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) levPad.addEventListener(n, () => { levDrag = false; });
levPad.addEventListener('keydown', e => { const d = { ArrowUp: 0.05, ArrowDown: -0.05 }[e.key]; if (!d || !inHand()) return; ST.lever = clamp(ST.lever + d, 0, 1); e.preventDefault(); e.stopPropagation(); });
document.addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || !inHand()) return; const k = e.key.toLowerCase(); if (k === 'w' || k === 's') { ST.lever = clamp(ST.lever + (k === 'w' ? 0.04 : -0.04), 0, 1); e.preventDefault(); } });
$('#flapBtn').addEventListener('click', flap);
function padUi(s) { $('#levKnob').style.bottom = `calc(${(s.lever * 100).toFixed(1)}% - ${(s.lever * 24).toFixed(1)}px)`; $('#levKnob').textContent = s.lever > 0.97 ? 'MAX' : s.lever < 0.03 ? 'IDLE' : Math.round(s.lever * 100); levPad.setAttribute('aria-valuenow', Math.round(s.lever * 100)); }

/* ---------- Menü ---------- */
const FLY = [['hold', 'Slow flight', 'Cessna 172, hold 52 kt at 3,000 ft'], ['sink', 'Low on the approach', 'Cessna 172, 55 kt, below the path'], ['mush', 'Behind the curve', 'Cessna 172, full throttle, sinking'], ['decay', 'A321neo approach', 'Hold 140 kt without autothrust']];
$('#flyPick').innerHTML = FLY.map(([k, n, s]) => `<button type="button" data-k="${k}">${n}<small>${s}</small></button>`).join('');
const DEMO = { hold: ['slow', 'ok'], sink: ['sink', 'ok'], mush: ['mush', 'flap'], decay: ['decay', 'ok'] }, flyKey = () => S.scn === 'slow' ? 'hold' : S.scn;
const startFly = k => { if (S.flyTab === 'demo') demo(...DEMO[k]); else hand(k); viewsFor(S.view === 'wall' ? 'behind' : ''); };
$$('#flyPick [data-k]').forEach(b => b.addEventListener('click', () => startFly(b.dataset.k)));
$$('#whoSeg [data-w]').forEach(b => b.addEventListener('click', () => { S.flyTab = b.dataset.w; startFly(FLY.some(f => f[0] === flyKey()) ? flyKey() : 'hold'); }));
$('#coachBtn').addEventListener('change', e => { S.coach = e.target.checked; uiDirty = true; });
$$('.qseg').forEach(g => { g.innerHTML = [['kt', 'Speed'], ['h', 'Height'], ['lv', 'Thrust'], ['th', 'Pitch']].map(([k, n]) => `<button type="button" data-q="${k}">${n}</button>`).join(''); g.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { S.q = b.dataset.q; lastPanel = 0; syncUi(); })); });
$$('#prSeg [data-k]').forEach(b => b.addEventListener('click', () => prKind(b.dataset.k)));
// Regler im Reiter Curve
const RNG = { kt: ['Speed', 1, v => Math.round(v) + ' kt'], lv: ['Thrust set', 0.01, v => Math.round(v * 100) + ' %'], m: ['Mass', 10, v => BAL.ac === 'a321' ? (v / 1000).toFixed(1) + ' t' : fmt(v) + ' kg'], h: ['Altitude', 500, v => fmt(v) + ' ft'], bank: ['Bank', 1, v => Math.round(v) + '°'] };
const ktLim = () => { const c = balCfg(); return [Math.ceil(vStall(c)), Math.round(vEnd(c))]; };
const rngLim = k => { const A = AC[BAL.ac]; return { kt: ktLim(), lv: [0, 1], h: [0, A.jet ? 35000 : 16000], m: [A.m0, A.m1], bank: [0, 60] }[k]; };
const rngH = ks => ks.map(k => `<div class="rng"><label for="r_${k}"><span>${RNG[k][0]}</span><output id="o_${k}"></output></label><input type="range" id="r_${k}" step="${RNG[k][1]}"></div>`).join('');
$('#sliders').innerHTML = rngH(['kt', 'lv']); $('#sliders2').innerHTML = rngH(['m', 'h', 'bank']);
const keepIn = () => { const [a, b] = ktLim(); BAL.kt = clamp(BAL.kt, a, b); };
for (const k in RNG) $('#r_' + k).addEventListener('input', e => { balShow({ [k]: +e.target.value }); keepIn(); syncUi(); });
$$('#cuPick [data-ac]').forEach(b => b.addEventListener('click', () => { if (BAL.ac !== b.dataset.ac) balStd(b.dataset.ac); balShow(); viewsFor(); })); $$('#cfSeg [data-f]').forEach(b => b.addEventListener('click', () => { balShow({ cf: +b.dataset.f }); keepIn(); syncUi(); })); $$('#engSeg [data-e]').forEach(b => b.addEventListener('click', () => balShow({ eng: +b.dataset.e })));
$$('#autoSeg [data-l]').forEach(b => b.addEventListener('click', () => balShow({ lv: b.dataset.l === '1' ? -1 : clamp(leverLevel(balCfg(), BAL.kt), 0, 1) }))); $$('#ySeg [data-y]').forEach(b => b.addEventListener('click', () => { balShow({ y: b.dataset.y }); }));
$('#splitBtn').addEventListener('change', e => { S.show = e.target.checked ? 'split' : ''; uiDirty = true; }); $('#goBtn').addEventListener('click', () => { if (BS.free) { BS.free = false; syncUi(); } else letGo(); }); $('#stdBtn').addEventListener('click', () => { balStd(BAL.ac); balShow(); });
function balUi() {
  for (const k in RNG) { const e = $('#r_' + k), [a, b] = rngLim(k), v = k === 'lv' && BAL.lv < 0 ? clamp(leverLevel(balCfg(), BAL.kt), 0, 1) : BAL[k]; if (+e.min !== a || +e.max !== b || !e.max) { e.min = a; e.max = b; } e.value = v; $('#o_' + k).textContent = RNG[k][2](v); }
  const c = balCfg(), P = (s, i, b) => `<div class="${b ? 'bad' : ''}"><b>${s}</b><span>${i}</span></div>`, n = leverLevel(c, Math.max(BAL.kt, vStall(c))); setOut('#vnum', P(Math.round(vStall(c)) + ' kt', 'Stall speed') + P(Math.round(vmp(c)) + ' kt', 'VMP, least power') + P(Math.round(vmd(c)) + ' kt', 'VMD, least drag') + P((drag(c, BAL.kt).d / 1000).toFixed(c.ac === 'a321' ? 0 : 2) + ' kN', 'Thrust needed') + P(Math.round(power(c, BAL.kt)).toLocaleString('en-US') + ' kW', 'Power needed') + P(n > 1.005 ? 'over 100 %' : Math.round(n * 100) + ' %', c.ac === 'a321' ? 'Thrust setting needed' : 'Throttle needed', n > 1.005));
  const pr = (q, k, v_) => $$(q).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k]) === String(v_))); pr('#cuPick [data-ac]', 'ac', BAL.ac); pr('#cfSeg [data-f]', 'f', BAL.cf); pr('#engSeg [data-e]', 'e', BAL.eng); pr('#ySeg [data-y]', 'y', BAL.y); pr('#autoSeg [data-l]', 'l', BAL.lv < 0 ? 1 : 0); $('#engSeg').style.display = BAL.ac === 'a321' ? '' : 'none'; $('#cfSeg [data-f="1"]').textContent = BAL.ac === 'a321' ? 'Flaps full, gear down' : 'Flaps 30°'; $('#splitBtn').checked = has('split'); $('#goBtn').textContent = BS.free ? 'Stop the speed' : 'Let it fly: what will the speed do?';
}
function resHtml() {
  if (!res) return userFly() ? '<p class="note">' + { hold: 'Slow down to 52 kt, hold it for 12 seconds and keep 3,000 ft within 100 ft.', sink: 'You take over after three seconds: 55 kt, below the glide path. Reach the runway.', mush: 'You take over at full throttle, nose high, sinking. Get out of it.', decay: 'Slow down to 140 kt on the glide path and hold it. The engines answer slowly.' }[S.scn] + '</p>' : '';
  return `<div class="verdict" style="--c:${res.ok ? 'var(--ar-good)' : res.some ? '#b45309' : 'var(--ar-bad)'}"><b>${res.ok ? 'Well done' : res.some ? 'Nearly' : 'Not yet'}</b><ul class="chk">${res.list.map(([k, t]) => `<li class="${k ? 'y' : 'n'}">${t}</li>`).join('')}</ul></div><div class="runs"><button type="button" class="btn prim" data-r="again">Fly again</button><button type="button" class="btn" data-r="demo">Show me how</button></div>`;
}
$('#resBox').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; S.flyTab = b.dataset.r === 'demo' ? 'demo' : 'user'; startFly(flyKey()); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.phase === 'done') { replay(); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', replay); $('#slowBtn').addEventListener('click', () => { S.slow = S.slow === 1 ? 0.5 : 1; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const rateTxt = () => { const r = (S.mode === 'fly' ? SIM.rate : BS.free ? balRate() : 1) * S.slow; return r === 0.5 ? '½×' : +r.toFixed(1) + '×'; };
function syncUi() {
  const press = (sel, k, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k]) === String(v))), fly_ = S.mode === 'fly', hd = inHand(), s = SIM;
  buildViews(); press('#flyPick [data-k]', 'k', fly_ ? flyKey() : ''); press('.qseg [data-q]', 'q', S.q); press('#camSeg [data-v]', 'v', S.view); press('#whoSeg [data-w]', 'w', S.flyTab === 'demo' ? 'demo' : 'user'); $('#coachBtn').checked = S.coach;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#slowBtn').textContent = s ? rateTxt() : '1×'; $('#slowBtn').setAttribute('aria-pressed', S.slow !== 1); $('#restartBtn').hidden = !fly_; $('#restartBtn').style.display = fly_ ? '' : 'none'; $('#tOut').style.display = fly_ ? '' : 'none';
  document.body.classList.toggle('hand', hd); $('#stick').hidden = !hd; $('#lev').hidden = !hd; if (s && hd) { const f = s.fl === undefined ? s.c.cf : s.fl; $('#flapBtn').style.display = s.A.jet || S.scn !== 'mush' ? 'none' : ''; $('#flapBtn').textContent = f > 0.5 ? 'Flaps 30°' : f > 0.1 ? 'Flaps 10°' : 'Flaps up'; }
  setOut('#resBox', resHtml()); balUi(); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['0.76', 'VMP to VMD in theory'], ['1.32', 'Jet maximum range to VMD'], ['× 4', 'Parasite drag at twice the speed'], ['× ¼', 'Induced drag at twice the speed'], ['70 kt', 'VMD of the Cessna 172, clean'], ['226 kt', 'VMD of the A321neo, clean, 75 t'], ['152 kt', 'VMD of the A321neo for landing'], ['1.41', 'Load factor at 45° bank']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse ---------- */
function setPx() { const h = stage.clientHeight || 1; PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx(); if (Math.abs(a0 - camera.aspect) > 0.08 && SIM) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize); new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());

/* ---------- Bildschleife ---------- */
// Im Cockpit rechnet die Kamera im Rahmen des Flugzeugs; nur zum Zeichnen wird sie in die Welt gestellt
function camIn(fn) { if (!camFix) return fn(); const p = camera.position.clone(), q = camera.quaternion.clone(); camera.position.applyMatrix4(ACP.matrixWorld); camera.quaternion.premultiply(ACP.quaternion); camera.updateMatrixWorld(true); const r = fn(); camera.position.copy(p); camera.quaternion.copy(q); camera.updateMatrixWorld(true); return r; }
let last = performance.now(), lastUi = 0, wasFree = false;
function frame(now, dt) {
  advance(dt); placeAll(now, dt); const s = SIM;
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (!camFix && camera.position.y < 1.5 - WPOS.y) camera.position.y = 1.5 - WPOS.y; shiftView(dt); const vis = n => !$(`[data-panel=${n}]`).hidden;
  if (now - lastUi > 80 || uiDirty) { lastUi = now; uiDirty = false; updTexts(s); if (!wallOn()) drawCurvePanel(s); setOut('#sub', subHtml(s)); padUi(s); setOut('#tOut', Math.floor(S.t) + ' s'); setOut('#stickCap', 'Stick: down pulls'); if (S.mode === 'bal' && (BS.free || BS.sw) && vis('curve')) balUi(); }
  if (now - lastPanel > 200) { lastPanel = now; if (vis('fly') && S.mode === 'fly') drawChart($('#flyCv'), s, S.q); if (vis('curve') && S.mode === 'bal') drawBig($('#cuCv'), s); }
  if (!$('#stick').hidden) stickUi(); camIn(() => { renderer.render(scene, camera); updLabels(); }); updCall(now);
}
function tick(now) { if (!window.__stop) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Los ---------- */
applyTheme(); balStep(0); buildLessons();
function onTab(n) {
  if (n !== 'practice') PR.on = false; if (!SIM) return;
  if (n === 'curve') { S.show = has('split') ? 'split' : ''; if (S.mode !== 'bal') balStd(acNow()); BS.sw = null; balShow(); viewsFor(S.view === 'seat' ? '' : 'wall'); }
  else if (n === 'fly' && (S.mode !== 'fly' || (S.flyTab === 'demo' ? S.who !== 'demo' : S.who !== 'user') || !FLY.some(f => f[0] === flyKey()))) { S.show = ''; startFly('hold'); viewsFor('behind'); }
  else if (n === 'practice') { S.show = ''; prKind(PR.kind); }
  syncUi();
}
Rahmen.init({ onTab, onLayout: resize }); resize(); viewsFor('wall'); go('wall', true); syncUi();
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
