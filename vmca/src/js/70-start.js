// Start: Kameras, Pedale und Schubhebel, Beschriftungen, Ansage, Regler, Menü, Schlussblatt, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0, camReset = true, PSIC = 0;
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }

/* ---------- Kameras ---------- */
const VALL = [['top', 'From above', 'Above'], ['behind', 'From behind', 'Behind'], ['ahead', 'From ahead', 'Ahead'], ['tail', 'Rudder', 'Rudder'], ['seat', "Captain's seat", 'Seat']];
const VIEWS = () => VALL.filter(v => v[0] !== 'seat' || acNow() === 'a321'), phone = isPhone;
function buildViews() {
  const sg = $('#camSeg'), k = acNow(); if (sg._k === k) return; sg._k = k;
  sg.innerHTML = VIEWS().map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
function viewsFor(v) { buildViews(); const L = VIEWS().map(x => x[0]); v = v || S.view; if (!L.includes(v)) v = 'behind'; go(v); }
// Lage der Kamera zum Flugzeug in Längen der A321neo; x zeigt in Flugrichtung. Im Cockpit sitzt sie im Flugzeug.
function camPose(id) {
  const u = geo().u, f = Math.max(phone() ? 1.1 : 1, 1.22 / Math.max(0.5, camera.aspect)), far = (t, c) => { t.multiplyScalar(u); c.multiplyScalar(u); return { t, p: t.clone().add(c.clone().sub(t).multiplyScalar(f)) }; };
  if (id === 'seat') { const p = PW(3.05, 4.7, -0.5); return { t: p.clone().add(V(0.6, -0.07, 0.03)), p }; }
  if (id === 'top') return far(V(6, 0, 0), V(-24, u > 0.5 ? 104 : 94, 0)); if (id === 'ahead') return far(V(0, 1, 0), V(62, 17, 34)); if (id === 'tail') return far(V(-14, 3, 0), V(-64, 21, -25)); return far(V(2, 2, 0), V(-66, 24, 0));
}
// Bild verschieben, damit das Flugzeug zwischen den Pedalen (unten) und dem PFD (oben rechts) frei steht: Anteile, x nach links, y nach oben
const SHIFT = { top: [0.09, 0.02], behind: [0.09, 0.03], ahead: [0.09, 0.03], tail: [0.08, 0.02], seat: [0.1, 0] }, SHIFTP = { top: [0.17, 0.09], behind: [0.17, 0.08], ahead: [0.17, 0.08], tail: [0.17, 0.08], seat: [0.1, 0.02] };
let shX = 0, shY = 0, tw = null, camFix = null;
function shiftView(dt) { const q = (phone() ? SHIFTP : SHIFT)[S.view] || [0, 0], hy = inHand() ? (phone() ? 0.09 : 0.05) : 0, e = dt ? 1 - Math.exp(-dt / 0.25) : 1; shX += (q[0] - shX) * e; shY += (q[1] + hy - shY) * e; const w = stage.clientWidth, h = stage.clientHeight; if (w && h) camera.setViewOffset(w, h, shX * w, shY * h, w, h); }
const rotY = (v, a) => v.applyAxisAngle(YUP, a); let goAc = '';
function go(id, instant) {
  const was = S._v, ac = acNow(), u = geo().u; S.view = id; S._v = id; const seat = id === 'seat', cut_ = instant || was === undefined || goAc !== ac || (was !== id && (seat || was === 'seat')) || matchMedia('(prefers-reduced-motion: reduce)').matches; goAc = ac;
  const c = camPose(id); if (!seat) { rotY(c.p, -PSIC); rotY(c.t, -PSIC); }
  camFix = seat; inside(seat); controls.minDistance = seat ? 0.05 : 24 * u; controls.maxDistance = seat ? 1.4 : 420 * u; camera.fov = seat ? 50 : 40; camera.near = seat ? 0.03 : 1.2 * u; camera.updateProjectionMatrix(); setPx(); uiDirty = true; if (SIM) syncUi();
  if (cut_) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; shiftView(0); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 };
}
function turnCam(d) { if (Math.abs(d) < 1e-7) return; rotY(camera.position, -d); rotY(controls.target, -d); if (tw) [tw.p0, tw.t0, tw.p1, tw.t1].forEach(v => rotY(v, -d)); }

/* ---------- Aufstellen ---------- */
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), trackOf = s => Math.hypot(s.v[0], s.v[2]) > 8 ? Math.atan2(s.v[2], s.v[0]) : (s.trk || 0);
function placeAll(now, dt) {
  const s = SIM, rwy = S.mode === 'fly' && !!SCN[S.scn].rwy; s.trk = S.mode === 'bal' || s.ground ? 0 : trackOf(s);
  if (camReset) { if (!camFix) turnCam(-PSIC); PSIC = 0; camReset = false; }
  // Die Kamera folgt der Bahn träge: so bleibt sichtbar, wie die Nase wegläuft
  const d = wrap(s.trk - PSIC) * (1 - Math.exp(-dt * S.slow / 1.1)); PSIC += d; if (!camFix) turnCam(d);
  WPOS.set(s.pos[0], s.pos[1], s.pos[2]); RWX = -350; placePlane(s, now, dt); ACP.updateMatrixWorld(true); if (S.view === 'seat') liveCockpit(s, now); drawForces(s, dt); placeWorld(rwy);
}

/* ---------- Beschriftungen ---------- */
const on = k => () => !!(TIP.on && TIP.on[k]), keep = o => { o.d.setAttribute('data-ar-keep', ''); return o; };
label('Thrust', '', KC.thr, () => TIP.thr, on('thr'), 3); label('Drag', '', KC.drag, () => TIP.drag, on('drag'), 3);
label('Rudder force', '', KC.rud, () => TIP.rud, on('rud'), 3); label('Part of the weight', '', KC.wgt, () => TIP.wgt, on('wgt'), 2);
label('Engines yaw', '', KC.eng, () => TIP.eng, on('eng'), 1); label('Fin yaws back', '', KC.rud, () => TIP.fin, on('fin'), 1); label('Rudder arm', '', KC.rud, () => TIP.arm, on('arm'), 2);
const LSL = label('Sideslip', '', KC.path, () => TIP.slip, on('slip'), 1); label('Flight path', '', KC.path, () => TIP.slip, () => false, 4);
keep(label('Old heading', '', '#ffd43b', () => TIP.old, on('old'), 1)); label('30 ft limit', '', '#ffd43b', () => TIP.lim, on('lim'), 2);
function updTexts(s) { const b = Math.abs(s.b) / DEG; setLabel(LSL, 'Sideslip', b < 0.8 ? 'almost none' : Math.round(b) + '°, air from the ' + (s.b > 0 ? 'right' : 'left')); }

/* ---------- Ansage oben links ---------- */
const callEl = $('#call'), STEPN = ['Normal', 'Failure', 'Rudder', 'Bank', 'Stable', 'Danger', 'Recover', 'Climb'], SCOL = ['green', 'amber', 'blue', 'blue', 'green', 'red', 'amber', 'green'];
function callOf(s) {
  if (S.mode === 'bal') { const m = BAL.kt - s.vmc; if (s.stalled) return ['red', 'Stall', 'Too slow for this mass']; return m < -0.4 ? ['red', 'Below VMCA', 'Full rudder is not enough'] : s.use > 0.97 ? ['amber', 'At VMCA', 'Rudder at the stop'] : m < 8 ? ['amber', 'Close', Math.round(m) + ' kt above VMCA'] : ['green', 'Control', Math.round(m) + ' kt above VMCA']; }
  if (s.hit) return ['red', 'End', 'Into the ground'];
  if (userFly()) { if (S.phase === 'done') return res && res.ok ? ['green', 'Result', 'Well flown'] : ['amber', 'Result', 'See the menu']; if (!U.on) return ['blue', 'Flown for you', S.scn === 'slow' ? 'Get ready' : S.scn === 'ga' ? 'Go-around in a moment' : s.ground && S.scn === 'gnd' ? 'Take-off roll' : 'Failure will come']; if (!S.coach) return ['blue', 'You fly', 'Your controls']; const c = coach(s); return [c[0], 'You fly', c[1]]; }
  return PIL.say ? [SCOL[PIL.step] || 'blue', STEPN[PIL.step], PIL.say] : null;
}
let callT = 0;
function updCall(now) { const k = callOf(SIM), key = k ? k.join('|') : ''; if (callEl._k === key || now - callT < 450 && callEl._k) return; callT = now; callEl._k = key; callEl.className = k ? 'on ' + k[0] : ''; callEl.innerHTML = k ? `<small>${k[1]}</small><b>${k[2]}</b>` : ''; }

/* ---------- Pedale, Schubhebel, Knöpfe am Platz ---------- */
const levPad = $('#levPad'), pedPad = $('#pedPad'); let levDrag = false, pedDrag = false; ST.pv = 0;
const levFrom = e => { const b = levPad.getBoundingClientRect(); ST.lever = clamp(1 - (e.clientY - b.top - 12) / (b.height - 24), 0, 1); if (ST.lever < 0.04) ST.lever = 0; if (ST.lever > 0.96) ST.lever = 1; uiDirty = true; };
const pedFrom = e => { const b = pedPad.getBoundingClientRect(); ST.pv = clamp((e.clientX - b.left - b.width / 2) / (b.width / 2 - (phone() ? 41 : 56)), -1, 1); if (Math.abs(ST.pv) < 0.05) ST.pv = 0; uiDirty = true; };
levPad.addEventListener('pointerdown', e => { if (!inHand()) return; levDrag = true; try { levPad.setPointerCapture(e.pointerId); } catch (x) {} levFrom(e); e.preventDefault(); });
pedPad.addEventListener('pointerdown', e => { if (!inHand()) return; pedDrag = true; try { pedPad.setPointerCapture(e.pointerId); } catch (x) {} pedFrom(e); e.preventDefault(); });
levPad.addEventListener('pointermove', e => { if (levDrag) levFrom(e); }); pedPad.addEventListener('pointermove', e => { if (pedDrag) pedFrom(e); });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) { levPad.addEventListener(n, () => { levDrag = false; }); pedPad.addEventListener(n, () => { pedDrag = false; }); }
levPad.addEventListener('keydown', e => { const d = { ArrowUp: 0.1, ArrowDown: -0.1 }[e.key]; if (!d || !inHand()) return; ST.lever = clamp(ST.lever + d, 0, 1); e.preventDefault(); e.stopPropagation(); });
pedPad.addEventListener('keydown', e => { const d = { ArrowRight: 0.08, ArrowLeft: -0.08 }[e.key]; if (!d || !inHand()) return; ST.pv = clamp(ST.pv + d, -1, 1); e.preventDefault(); e.stopPropagation(); });
const typing = e => e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
document.addEventListener('keydown', e => { if (typing(e) || !inHand()) return; const k = e.key.toLowerCase(); if (k === 'a' || k === 'd') { ST.pk = k === 'a' ? -1 : 1; e.preventDefault(); } else if (k === 'w' || k === 's') { ST.lever = clamp(ST.lever + (k === 'w' ? 0.06 : -0.06), 0, 1); e.preventDefault(); } });
document.addEventListener('keyup', e => { const k = e.key.toLowerCase(); if (k === 'a' || k === 'd') ST.pk = 0; }); window.addEventListener('blur', () => { ST.pk = 0; });
$('#gearBtn').addEventListener('click', gearUp); $('#fL').addEventListener('click', () => feather(0)); $('#fR').addEventListener('click', () => feather(1));
$('#ask').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) answer(+b.dataset.c); });
function padUi(s) {
  const v = s.dr / s.A.drMax, full = Math.abs(v) > 0.985; const kv = clamp(inHand() ? ST.pv : v, -1, 1); $('#pedKnob').style.left = `calc(50% + ${(kv * 50).toFixed(1)}% - ${(kv * (phone() ? 41 : 56)).toFixed(1)}px)`;
  for (const [id, a] of [['#pedL', -v], ['#pedR', v]]) { const e = $(id); e.classList.toggle('on', a > 0.05); e.classList.toggle('full', a > 0.05 && full); } pedPad.setAttribute('aria-valuenow', Math.round(v * 100));
  $('#levKnob').style.bottom = `calc(${(s.lever * 100).toFixed(1)}% - ${(s.lever * 24).toFixed(1)}px)`; $('#levKnob').textContent = s.lever > 0.97 ? 'MAX' : s.lever < 0.03 ? 'IDLE' : Math.round(s.lever * 100); levPad.setAttribute('aria-valuenow', Math.round(s.lever * 100));
}

/* ---------- Menü ---------- */
const FLY = [['tod', 'DA42 after lift-off', 'Hold the blue line, feather'], ['to', 'A321neo after lift-off', 'Hold V₂, climb'], ['gnd', 'On the runway', 'Go or stop? Rudder only'], ['ga', 'Go-around', 'A321neo on one engine'], ['cut', 'Failure in cruise climb', 'DA42 at a safe speed'], ['slow', 'Down to VMCA', 'DA42, find it and recover']];
$('#flyPick').innerHTML = FLY.map(([k, n, s]) => `<button type="button" data-k="${k}">${n}<small>${s}</small></button>`).join('');
const startFly = k => { if (S.flyTab === 'demo') demo(k, 'ok', Math.random() < 0.5 ? 0 : 1); else hand(k); viewsFor(); };
$$('#flyPick [data-k]').forEach(b => b.addEventListener('click', () => startFly(b.dataset.k)));
$$('#whoSeg [data-w]').forEach(b => b.addEventListener('click', () => { S.flyTab = b.dataset.w; startFly(FLY.some(f => f[0] === S.scn) ? S.scn : 'tod'); }));
$('#coachBtn').addEventListener('change', e => { S.coach = e.target.checked; uiDirty = true; });
$$('.qseg').forEach(g => { g.innerHTML = [['kt', 'Speed'], ['psi', 'Heading'], ['ph', 'Bank'], ['ped', 'Rudder'], ['h', 'Height']].map(([k, n]) => `<button type="button" data-q="${k}">${n}</button>`).join(''); g.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { S.q = b.dataset.q; lastPanel = 0; syncUi(); })); });
$$('#prSeg [data-k]').forEach(b => b.addEventListener('click', () => { PR.kind = b.dataset.k; if (PR.kind === 'fact') { if (PR.f && !PR.a) prShow(PR.f.a); else prNew(); } prDraw(); }));
// Regler im Reiter VMCA
const RNG = { kt: ['Speed', 1, v => Math.round(v) + ' kt'], bank: ['Bank', 0.5, v => Math.abs(v) < 0.05 ? 'wings level' : neg(+Math.abs(v).toFixed(1)) + '° to the ' + (v > 0 ? 'live' : 'dead') + ' engine'], lv: ['Thrust of the live engine', 0.05, v => Math.round(v * 100) + ' %'], cg: ['Centre of gravity', 0.1, v => v > 0.75 ? 'aft' : v < -0.75 ? 'forward' : Math.abs(v) < 0.25 ? 'middle' : v > 0 ? 'rather aft' : 'rather forward'], h: ['Altitude', 500, v => fmt(v) + ' ft'], m: ['Mass', 10, v => BAL.ac === 'a321' ? (v / 1000).toFixed(1) + ' t' : fmt(v) + ' kg'] };
const rngLim = k => { const A = AC[BAL.ac]; return { kt: A.jet ? [90, 170] : [58, 120], bank: [-5, 8], lv: [0.2, 1], cg: [-1, 1], h: [0, 20000], m: [A.m0, A.m1] }[k]; };
$('#sliders').innerHTML = Object.keys(RNG).map(k => `<div class="rng"><label for="r_${k}"><span>${RNG[k][0]}</span><output id="o_${k}"></output></label><input type="range" id="r_${k}" step="${RNG[k][1]}"></div>`).join('');
for (const k in RNG) $('#r_' + k).addEventListener('input', e => { balShow({ [k]: +e.target.value }); });
$$('#vmPick [data-ac]').forEach(b => b.addEventListener('click', () => { if (BAL.ac !== b.dataset.ac) balShow({ ac: b.dataset.ac }); viewsFor(); })); $$('#sideSeg [data-s]').forEach(b => b.addEventListener('click', () => balShow({ side: +b.dataset.s }))); $$('#feaSeg [data-f]').forEach(b => b.addEventListener('click', () => balShow({ feath: +b.dataset.f })));
$('#stdBtn').addEventListener('click', () => { const x = BAL.x; balStd(BAL.ac); balShow({ x, kt: PUB[BAL.ac] }); });
$('#xSeg').innerHTML = [['bank', 'Bank'], ['h', 'Altitude'], ['lv', 'Thrust'], ['cg', 'CG'], ['m', 'Mass']].map(([k, n]) => `<button type="button" data-x="${k}">${n}</button>`).join(''); $$('#xSeg [data-x]').forEach(b => b.addEventListener('click', () => { BAL.x = b.dataset.x; lastPanel = 0; syncUi(); }));
function balUi() {
  for (const k in RNG) { const e = $('#r_' + k), [a, b] = rngLim(k); if (+e.min !== a || +e.max !== b || !e.max) { e.min = a; e.max = b; } if (document.activeElement !== e || +e.value !== BAL[k]) e.value = BAL[k]; $('#o_' + k).textContent = RNG[k][2](BAL[k]); }
  const c = balCfg(), v = vmc(c), vs = vStall(AC[BAL.ac], 'to', BAL.m, 1 / Math.cos(BAL.bank * DEG)), e = balance(c, BAL.kt), P = (s, i, v_) => `<div class="${v_ ? 'bad' : ''}"><b>${s}</b><span>${i}</span></div>`;
  setOut('#vnum', P(Math.round(v) + ' kt', 'VMCA now', BAL.kt < v - 0.5) + P(Math.round(vs) + ' kt', 'Stall speed', BAL.kt < vs) + P(Math.round(Math.min(1, e.use) * 100) + ' %', 'Rudder used', e.use > 0.985));
  const pr = (q, k, v_) => $$(q).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k]) === String(v_))); pr('#vmPick [data-ac]', 'ac', BAL.ac); pr('#sideSeg [data-s]', 's', BAL.side); pr('#feaSeg [data-f]', 'f', BAL.feath); pr('#xSeg [data-x]', 'x', BAL.x); $('#feaSeg').hidden = BAL.ac !== 'da42'; $('#feaSeg').style.display = BAL.ac === 'da42' ? '' : 'none';
}
function resHtml() {
  if (!res) return userFly() ? '<p class="note">' + (S.scn === 'gnd' ? 'The take-off roll runs. After the failure keep it straight with the pedals. If the speed is too low to go on, pull the thrust off.' : S.scn === 'slow' ? 'Slow down gently with full power until the rudder reaches the stop. Then recover.' : 'You take over right after the failure. Left or right is left to chance.') + '</p>' : '';
  return `<div class="verdict" style="--c:${res.ok ? 'var(--ar-good)' : res.some ? '#b45309' : 'var(--ar-bad)'}"><b>${res.ok ? 'Well done' : res.some ? 'Under control, with something to improve' : 'Not under control'}</b><ul class="chk">${res.list.map(([k, t]) => `<li class="${k ? 'y' : 'n'}">${t}</li>`).join('')}</ul></div><div class="runs"><button type="button" class="btn prim" data-r="again">Fly again</button><button type="button" class="btn" data-r="demo">Show me how</button></div>`;
}
$('#resBox').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; S.flyTab = b.dataset.r === 'demo' ? 'demo' : 'user'; startFly(S.scn); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.phase === 'done') { replay(); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', replay); $('#slowBtn').addEventListener('click', () => { S.slow = S.slow === 1 ? 0.5 : 1; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const press = (sel, k, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k]) === String(v))), fly_ = S.mode === 'fly', hd = inHand(), gnd = hd && S.scn === 'gnd';
  buildViews(); press('#flyPick [data-k]', 'k', fly_ ? S.scn : ''); press('.qseg [data-q]', 'q', S.q); press('#camSeg [data-v]', 'v', S.view); press('#whoSeg [data-w]', 'w', S.flyTab === 'demo' ? 'demo' : 'user'); $('#coachBtn').checked = S.coach;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#slowBtn').textContent = S.slow === 1 ? '1×' : '½×'; $('#slowBtn').setAttribute('aria-pressed', S.slow !== 1); $('#restartBtn').hidden = !fly_; $('#restartBtn').style.display = fly_ ? '' : 'none'; $('#tOut').style.display = fly_ ? '' : 'none';
  document.body.classList.toggle('hand', hd && !gnd); document.body.classList.toggle('gnd', gnd); $('#stick').hidden = !hd || gnd; $('#lev').hidden = !hd; const da = acNow() === 'da42', s = SIM; $('#fL').style.display = $('#fR').style.display = da ? '' : 'none';
  if (s && fly_) { $('#gearBtn').textContent = s.gearTo ? 'Gear up' : 'Gear down'; $('#gearBtn').style.display = S.scn === 'cut' || S.scn === 'slow' ? 'none' : ''; [['#fL', 0], ['#fR', 1]].forEach(([q, i]) => { $(q).setAttribute('aria-pressed', s.featherTo[i] > 0); $(q).textContent = s.featherTo[i] ? 'Feathered' : 'Feather ' + 'LR'[i]; }); }
  const ask = hd && !gnd && S.scn !== 'slow' && S.guess === '' && U.t > 1.2; $('#ask').hidden = !ask; if (ask) setOut('#ask', '<p>Which engine is dead?</p><div><button type="button" data-c="0">Left</button><button type="button" data-c="1">Right</button></div>');
  setOut('#resBox', resHtml()); balUi(); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['76 / 112 kt', 'VMCA of the DA42 / A321neo in this model'], ['5°', 'Bank allowed for VMCA'], ['20°', 'Heading change allowed'], ['667 N', 'Rudder force allowed (150 lb)'], ['30 ft', 'Deviation allowed for VMCG'], ['1.05', 'VR to VMCA, at least'], ['1.10', 'V₂ to VMCA, at least'], ['85 kt', 'VYSE of the DA42, blue line']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse ---------- */
function setPx() { const h = stage.clientHeight || 1; PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx(); if (Math.abs(a0 - camera.aspect) > 0.15 && SIM) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize); new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());

/* ---------- Bildschleife ---------- */
// Im Cockpit rechnet die Kamera im Rahmen des Flugzeugs; nur zum Zeichnen wird sie in die Welt gestellt
function camIn(fn) { if (!camFix) return fn(); const p = camera.position.clone(), q = camera.quaternion.clone(); camera.position.applyMatrix4(ACP.matrixWorld); camera.quaternion.premultiply(ACP.quaternion); camera.updateMatrixWorld(true); const r = fn(); camera.position.copy(p); camera.quaternion.copy(q); camera.updateMatrixWorld(true); return r; }
let last = performance.now(), lastUi = 0, askOn = false;
function frame(now, dt) {
  advance(dt); placeAll(now, dt); const s = SIM;
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (!camFix && camera.position.y < 1.5 - WPOS.y) camera.position.y = 1.5 - WPOS.y; shiftView(dt);
  if (now - lastUi > 80 || uiDirty) { lastUi = now; uiDirty = false; updTexts(s); drawPfd(s); setOut('#sub', subHtml(s, now)); padUi(s); setOut('#tOut', Math.floor(S.t) + ' s'); setOut('#stickCap', 'Drag the stick'); setOut('#pedCap', inHand() ? 'Drag, or A and D' : 'Rudder pedals'); const a = inHand() && S.guess === '' && U.t > 1.2; if (a !== askOn) { askOn = a; syncUi(); } }
  if (now - lastPanel > 200) { lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('fly') && S.mode === 'fly') drawChart($('#flyCv'), s, S.q); if (vis('vmca')) drawVmc($('#vmCv')); }
  if (!$('#stick').hidden) stickUi(); camIn(() => { renderer.render(scene, camera); updLabels(); }); updCall(now);
}
function tick(now) { if (!window.__stop) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Los ---------- */
applyTheme(); demo('cut', 'ok', 0); buildLessons();
function onTab(n) {
  if (n !== 'practice') PR.on = false; if (!SIM) return;
  if (n === 'vmca') { S.show = 'mom slip wgt'; if (S.mode !== 'bal') balStd(BAL.ac); balShow(); viewsFor(S.view === 'seat' ? 'top' : ''); }
  else if (n === 'fly' && (S.mode !== 'fly' || (S.flyTab === 'demo' ? S.who !== 'demo' : S.who !== 'user') || !FLY.some(f => f[0] === S.scn))) { S.show = 'mom'; startFly('tod'); viewsFor('behind'); }
  else if (n === 'practice') { S.show = 'mom slip wgt'; if (PR.kind === 'fact') { if (!PR.f) prNew(); else { PR.on = true; prShow(PR.a ? PR.f.b : PR.f.a); viewsFor('top'); prDraw(); } } else prDraw(); }
  syncUi();
}
Rahmen.init({ onTab, onLayout: resize }); resize(); viewsFor('behind'); go('behind', true); syncUi();
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
