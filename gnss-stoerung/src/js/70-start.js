// Start: Kameras, Beschriftungen, Ansage, Menü, Bedienung, Grösse, Bildschleife.
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function setOut(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }

/* ---------- Kameras ---------- */
const VN = { over: ['Region', 'Region'], map: ['From above', 'Above'], chase: ['Aircraft', 'Aircraft'], sig: ['Signals', 'Signals'], seat: ["Captain's seat", 'Seat'], pfd: ['PFD', 'PFD'], nd: ['ND', 'ND'], ecam: ['ECAM', 'ECAM'], sys: ['Systems', 'Systems'] };
const VIEWL = () => S.mode === 'sys' ? ['sys', 'chase'] : S.mode === 'reach' ? ['over', 'map', 'chase', 'sig'] : S.mode === 'game' ? S.shown ? ['over', 'map', 'nd', 'pfd'] : ['nd', 'pfd', 'seat'] : ['over', 'map', 'chase', 'sig', 'seat', 'pfd', 'nd', 'ecam'];
const isFix = v => ['seat', 'pfd', 'nd', 'ecam'].includes(v || S.view);
function buildViews() {
  const sg = $('#camSeg'), L = VIEWL(), k = L.join(); if (sg._k === k) return; sg._k = k;
  sg.innerHTML = L.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === S.view}"><span class="w">${VN[v][0]}</span><span class="s">${VN[v][1]}</span></button>`).join(''); sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
function camPose(id) {
  const f = Math.max(phone() ? 1.05 : 1, 1.3 / Math.max(0.5, camera.aspect)), face = (q, d, up) => ({ t: q.p.clone(), p: q.p.clone().addScaledVector(q.n, d * f).add(V(0, up || 0, 0)) });
  if (id === 'seat') return { t: AN.pfdL.p.clone().lerp(AN.fcu.p, 0.38), p: PW(phone() ? 3.75 : 3.6, 4.88, -0.42) };
  return face({ pfd: AN.pfdL, nd: AN.ndL, ecam: AN.ewd }[id], 0.31 * (phone() ? 1 : clamp(1.6 - 0.45 * camera.aspect, 1, 1.16)), 0.01);
}
// Richtung der Kamera vom Bildmittelpunkt aus; bei chase, sig und sys relativ zum Kurs (x = voraus, z = rechts)
const DIR = { over: V(-0.42, 0.62, 0.72).normalize(), map: V(0, 1, 0.02).normalize(), chase: V(-0.78, 0.26, 0.62).normalize(), sig: V(-0.62, 0.05, 0.86).normalize(), sys: V(-0.1, 0.42, 1).normalize() };
const dirOf = id => { const d = DIR[id].clone(); if (id === 'over' && S.mode === 'reach') d.set(-0.12, 0.8, 0.56).normalize(); if (id === 'chase' && fl.D.ground) d.set(0.62, 0.3, -0.78).normalize(); if (['chase', 'sig', 'sys'].includes(id)) d.applyAxisAngle(V(0, 1, 0), -(fl.psi - 90) * DEG); return d; };
const FR = { t: V(0, 0, 0), d: 110 }, _bx = new T.Box3(), _bs = V(0, 0, 0), _bc = V(0, 0, 0);
function calcFr() {
  const C = fl, a = camera.aspect, tan = Math.tan(camera.fov * DEG / 2), ph = phone(), v = S.view; _bx.makeEmpty(); const add = (x, y, z) => _bx.expandByPoint(_w.set(x - C.x, y - yH(C.h), z - C.z));
  if (v === 'chase') return { t: _bc.set(0, 0, 0), d: 92 * Math.max(1, 1.2 / a) }; if (v === 'sig') return { t: _bc.set(0, 9, 0), d: 82 * Math.max(1, 1.1 / a) }; if (v === 'sys') { _bc.copy(PW(13, 4, 0)); _bc.applyQuaternion(ACP.quaternion); return { t: _bc, d: 32 * Math.max(1, 1.35 / a) }; }
  const box = (p, r, y) => { add(p.x - r, y || 0, p.z - r); add(p.x + r, y || 0, p.z + r); };
  if (S.mode === 'reach') { const t = TXS[S.rx.tx], R = reachR(); box(t, Math.min(R, 330000) * 0.95); box(C, clamp(R * 0.14, 400, 30000), yH(C.h)); }
  else {
    const q = C.D.app || C.D.ground ? 9000 : C.D.kind === 'drag' && C.gps.st === 'spoof' ? v === 'map' ? 22000 : 15000 : 42000; box(C, q, yH(C.h)); if (C.tx && C.id !== 'norm' && !C.D.app && !C.D.ground && C.id !== 'out' && !(S.mode === 'game' && !S.shown)) { if (C.D.kind !== 'drag') box(C.tx, 15000); }
    if (ghostOn()) box({ x: C.gps.x, z: C.gps.z }, C.D.ground || C.D.app ? 16000 : C.D.kind === 'drag' ? 8000 : 26000); if (C.id === 'out') box({ x: C.x + 60000, z: C.z }, 30000);
  }
  _bx.getSize(_bs); _bx.getCenter(_bc); const wd = v === 'map' ? _bs.x : _bs.x * 0.86 + _bs.z * 0.5, hg = v === 'map' ? _bs.z : _bs.z * 0.55 + _bs.x * 0.3, m = ph ? 1.12 : 1.3;
  if (S.mode === 'reach' && v === 'over') _bc.z -= hg * 0.05;
  return { t: _bc, d: (S.mode === 'reach' && v === 'over' ? 0.86 : 1) * Math.max(wd * m / (2 * tan * a), hg * (ph ? 1.45 : 1.28) / (2 * tan), 9000) };
}
const SH = { over: [0.08, -0.05], map: [0.09, -0.04], chase: [0.13, -0.08], sig: [0.13, -0.02], sys: [0, 0.02], seat: [0.1, -0.06], pfd: [0.12, -0.03], nd: [0.12, -0.03], ecam: [0.12, -0.03] };
const SHP = { over: [0, -0.08], map: [0, -0.08], chase: [0.02, -0.14], sig: [0, -0.08], sys: [0, 0], seat: [0.05, -0.12], pfd: [0, -0.02], nd: [0, -0.02], ecam: [0, -0.02] };
let shX = 0, shY = 0;
function shiftView(dt) { const q = !phone() && camera.aspect < 1.2 && ['pfd', 'nd', 'ecam'].includes(S.view) ? [0.15, -0.075] : (phone() ? SHP : SH)[S.view] || [0, 0], e = dt ? 1 - Math.exp(-dt / 0.22) : 1; shX += (q[0] - shX) * e; shY += (q[1] - shY) * e; const w = stage.clientWidth, h = stage.clientHeight; if (w && h) camera.setViewOffset(w, h, shX * w, shY * h, w, h); }
let tw = null, camFix = null, dirTw = null;
const PSEAT = E.pickables.filter(o => o.userData.pid === 'pilotseat');
function go(id, instant) {
  if (!VIEWL().includes(id)) id = VIEWL()[0]; const was = S.view, near = v => ['chase', 'sig', 'sys'].includes(v); S.view = id; stage.dataset.v = id; const fx = isFix(id); CKBULK.forEach(o => { o.visible = !fx; }); PSEAT.forEach(o => { o.visible = !fx; });
  buildViews(); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); if (LES) LES.refresh(); lastScr = lastSlow = 0; sigK = syK = ''; uiDirty = true; updTrails(true);
  const cut = instant || camFix !== fx || near(was) !== near(id) || matchMedia('(prefers-reduced-motion: reduce)').matches; camFix = fx; tw = dirTw = null;
  if (fx) { const c = camPose(id); controls.minDistance = 0.08; controls.maxDistance = 1.6; camera.near = 0.025; camera.updateProjectionMatrix(); if (cut) { camera.position.copy(c.p); controls.target.copy(c.t); shiftView(0); } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 }; return; }
  if (cut || was === id) { ACP.updateMatrixWorld(true); setAtt(ACP, fl); const q = calcFr(); FR.t.copy(q.t); FR.d = q.d; controls.target.copy(FR.t); camera.position.copy(FR.t).addScaledVector(dirOf(id), FR.d); shiftView(0); S._cut = false; }
  else { controls.target.copy(FR.t); dirTw = { a: camera.position.clone().sub(FR.t).normalize(), b: dirOf(id), l: camera.position.distanceTo(FR.t) / FR.d, s: performance.now(), d: 900 }; }
}
function follow(dt) {
  const q = calcFr(), e = S._cut || !dt ? 1 : 1 - Math.exp(-dt / 0.4), d0 = FR.d; _bs.copy(FR.t); const wasCut = S._cut; S._cut = false;
  FR.t.lerp(q.t, e); FR.d += (q.d - FR.d) * e; const o = camera.position.clone().sub(controls.target).multiplyScalar(FR.d / d0); controls.target.add(FR.t).sub(_bs); if (wasCut) { controls.target.copy(FR.t); o.copy(dirOf(S.view)).multiplyScalar(FR.d); }
  if (dirTw) { const u = clamp((performance.now() - dirTw.s) / dirTw.d, 0, 1), k = u * u * (3 - 2 * u); o.copy(dirTw.a).lerp(dirTw.b, k); if (o.lengthSq() < 0.02) o.copy(dirTw.b); o.normalize().multiplyScalar(FR.d * lerp(dirTw.l, 1, k)); controls.target.copy(FR.t); if (u >= 1) dirTw = null; }
  camera.position.copy(controls.target).add(o); controls.minDistance = FR.d * 0.2; controls.maxDistance = FR.d * 3.2; const n = clamp(FR.d * 0.02, 0.6, 20000); if (Math.abs(camera.near - n) > n * 0.1) { camera.near = n; camera.updateProjectionMatrix(); }
}

/* ---------- Welt stellen ---------- */
const gRel = V(0, 0, 0), // Schatten: Umriss von oben, weich gezeichnet (Bug nach +x, 46 m Kantenlänge)
  DROP = (() => { const c = canvasTex(256, 256), g = c.g, k = 256 / 46; g.translate(128, 128); g.scale(k, k); g.fillStyle = '#000'; g.filter = 'blur(2px)'; const P = q => { g.beginPath(); q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
    P([[21, 0], [19, 1.6], [16, 2], [-14, 2], [-21, 0.4], [-21, -0.4], [-14, -2], [16, -2], [19, -1.6]]); for (const s of [1, -1]) { P([[5, 0], [-3.6, 17.5 * s], [-5, 17.5 * s], [-3, 6 * s], [-3, 0]]); P([[-15.5, 0], [-19.6, 6 * s], [-21, 6 * s], [-19.5, 0]]); P([[6, 4.6 * s], [6, 7 * s], [1, 7 * s], [1, 4.6 * s]]); }
    const m = new T.Mesh(new T.PlaneGeometry(46, 46).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: c.t, transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -16 })); m.renderOrder = -1; return m; })(); scene.add(DROP);
function placeAll(now) {
  if (S.mode === 'reach') placeRx(); const C = fl, fx = isFix(); placePlane(C, now); setAtt(ACP, C); WPOS.set(C.x, yH(C.h) + (C.D.ground || C.h < 60 ? 3.62 - 4 : 0) + (C.D.ground ? 3 : 0), C.z); if (C.D.ground) WPOS.y = 3 + 3.62; else if (C.D.app) WPOS.y = Math.max(3 + 3.62, yH(C.h) + 3.3);
  const cd = camera.position.distanceTo(controls.target), fr = far(); KSC = fr ? Math.max(1, cd / (phone() ? 640 : 820)) : 1; ACP.scale.setScalar(KSC);
  const on = ghostOn() && !fx && !(S.view === 'chase' && !(C.D.kind === 'drag')); if (on) { gRel.copy(gpsPt()).sub(WPOS); const o = clamp((gRel.length() - 6 * KSC) / (30 * KSC), 0, 1); GHOST.position.copy(gRel); GHOST.scale.setScalar(KSC); setAtt(GHOST, C, C.D.kind === 'circ' ? 180 + (C.t - (C.t0s || 0)) * 140 / 9000 / DEG : undefined); GHU.uO.value = o; GHOST.visible = o > 0.03; S.gv = o; }
  else if (S.view === 'sys') { GHOST.position.set(0, 0, 0); GHOST.scale.setScalar(1); setAtt(GHOST, C); GHU.uO.value = 0.34; GHOST.visible = true; S.gv = 0; } else { GHOST.visible = false; S.gv = 0; }
  GHU.uC.value.set(S.view === 'sys' ? '#8fb4e6' : '#f04cc4');
  const rx = S.mode === 'reach', gmx = S.mode === 'game' && !S.shown, tx = rx ? TXS[S.rx.tx] : C.tx, show = tx && !gmx && (rx || C.id !== 'norm' && !C.o.clean); if (show) useTx(rx ? S.rx.tx : C.D.tx, tx, rx ? S.rx.w : tx.w, yH(C.h), fr ? 1 : S.view === 'chase' && !C.D.app ? 0.35 : 0, (rx ? S.rx.kind : C.D.kind) === 'jam' ? COL.bad : COL.gps); else WU.uJ.value = 0;
  placeWorld(fr ? Math.max(140000, cd * 3.4) : C.h > 20000 ? 130000 : 46000, !fr && !rx && S.view !== 'sys', !fr || cd < 90000); placeMarks(now); updSig(now); updSys(now);
  DROP.visible = !fr && WPOS.y < 140 && !fx; DROP.position.set(-SUN.x / SUN.y * WPOS.y, 3.2 - WPOS.y, -SUN.z / SUN.y * WPOS.y); DROP.rotation.y = -(C.psi - 90) * DEG;
}
function overGround() { const y = hgt(camera.position.x + WPOS.x, camera.position.z + WPOS.z) + (far() ? 400 : 2); if (camera.position.y < y - WPOS.y) camera.position.y = y - WPOS.y; }

/* ---------- Beschriftungen ---------- */
const inA = (p, dy) => () => _w.copy(p).add(V(0, dy || 0, 0)).applyMatrix4(ACP.matrixWorld), inV = (...v) => () => v.includes(S.view), keep = o => { o.d.setAttribute('data-ar-keep', ''); return o; }, atW = (x, y, z) => _w.set(x, y, z).sub(WPOS), hid = () => S.mode === 'game' && !S.shown;
const LRE = keep(label('True position', '', COL.real, () => _w.set(0, 7 * KSC, 0), () => (far() || S.view === 'chase') && S.mode !== 'sys', 0)), LGP = keep(label('GPS position', '', COL.gps, () => _w.copy(gRel).add(V(0, 7 * KSC, 0)), () => !isFix() && S.gv > 0.4, 1));
const LTX = keep(label('Transmitter', '', COL.bad, () => _w.copy(TX.g.position).sub(WPOS).add(V(0, 26 * TX.sh.scale.x * (TX.va.visible ? 0 : 1) + 3 * (TX.va.visible ? TX.va.scale.x : 0), 0)), () => far() && TX.g.visible, 2));
DMES.forEach(d => label(d.n, 'VOR/DME', '#39a9d6', () => atW(d.x, d.h + 200, d.z), () => far() && S.mode !== 'reach' && (d.n === 'LCA' || d.n === 'PHA' || fl.pair && fl.pair.includes(d)) && !fl.D.app, 4));
label('Beirut airport', '', COL.gps, () => atW(BEY.x, 100, BEY.z), () => far() && !hid() && fl.gps.st === 'spoof' && fl.D.kind === 'jump', 5); label('Cyprus', '', '#8796ab', () => atW(20000, 1500, 14000), () => far() && S.mode === 'reach' && S.rx.tx === 'ship', 6); label('Larnaca, runway 22', '', '#8796ab', () => atW((T22.x + E22.x) / 2, 40, (T22.z + E22.z) / 2), () => far() && (S.mode === 'reach' && S.rx.tx === 'van' || !!fl.D.app || !!fl.D.ground), 5);
label('Planned route', '', COL.fms, () => { const q = legOf(fl), a = clamp(q.al(fl) + FR.d * 0.24, 0, q.L); return atW(q.a.x + q.ux * a, yH(35000), q.a.z + q.uz * a); }, () => far() && !!fl.D.rte && S.mode !== 'reach', 6);
SYS.forEach(q => { const o = keep(label(q[1], '', COL.ok, () => _w.copy(SYN[q[0]].position).add(V(0, 0.45, 0)).applyMatrix4(ACP.matrixWorld), () => S.view === 'sys' && (S.sel ? S.sel === q[0] : !phone() || ['ant', 'mmr', 'fms', 'ads', 'taws', 'vor'].includes(q[0])), ['ant', 'mmr', 'fms', 'ads', 'taws', 'clk'].indexOf(q[0]) >= 0 ? 0 : 1)); o.sys = q[0]; });
label('PFD', '', '#3ce46c', inA(AN.pfdL.p, 0.07), inV('seat'), 0); label('ND', '', '#33d3ff', inA(AN.ndL.p, 0.06), inV('seat'), 1); label('ECAM', '', '#ffb020', inA(AN.ewd.p, 0.07), inV('seat'), 2);

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function callOf(now) {
  if (now - msgT < 4200) return ['blue', msg]; const C = fl, st = C.gps.st;
  if (S.mode === 'game') return !gm.res ? ['blue', 'Jamming, spoofing or normal?'] : [gm.res === 'yes' ? 'green' : 'red', gm.res === 'yes' ? 'Right' : 'Not right']; if (S.mode === 'sys' || S.view === 'sig' && S.mode !== 'reach') return { ok: ['green', 'Normal signal'], jam: ['red', 'Jamming: signal lost'], spoof: ['violet', 'Spoofing: false signals'] }[S.view === 'sig' ? st : S.sig];
  if (S.mode === 'reach') { const q = rxState(); return !q.see ? ['green', 'No line of sight: GPS works'] : q.st === 'ok' ? ['green', 'Too far or too weak: GPS works'] : q.st === 'jam' ? ['red', 'GPS lost here'] : ['violet', 'GPS can be spoofed here']; }
  if (C.end) return [C.ok ? 'green' : 'red', C.end]; if (C.warn) return ['red', 'TERRAIN AHEAD, PULL UP']; if (C.ga) return ['green', 'Going around: ' + fmt(Math.round(C.h / 50) * 50) + ' ft'];
  if (C.D.ground) return st === 'spoof' ? C.done.gate ? ['green', 'IRS aligns with the true position'] : ['violet', 'GPS says: Beirut airport'] : st === 'jam' ? ['red', 'GPS lost'] : ['blue', 'At the stand in Larnaca'];
  if (C.id === 'drag' && st === 'spoof') { const o = Math.abs(C.offN); return C.fms.src !== 'GPS' ? ['green', o > 0.6 ? 'Returning to the route: ' + f1(o) + ' NM' : 'FMS without GPS'] : [o > 3 ? 'red' : o > 0.6 ? 'amber' : 'blue', o < 0.3 ? 'On the route?' : f1(o) + ' NM off the route, no warning']; }
  if (st === 'jam') return ['red', 'GPS lost' + (C.D.app === 'rnp' ? ': RNP approach not possible' : ', FMS uses ' + (C.fms.src === 'DME' ? 'IRS and DME' : 'IRS only'))]; if (st === 'spoof') return ['violet', C.gpsSel ? 'GPS is false, the FMS rejects it' : 'GPS is false, but not used']; return [C.tOk && C.t - C.tOk < 200 ? 'amber' : 'green', C.tOk ? 'GPS is back. Check it first' : 'GPS works'];
}
function updCall(now) { const k = callOf(now), q = k.join('|'); if (callEl._k === q) return; callEl._k = q; callEl.className = 'on ' + k[0]; callEl.innerHTML = `<b>${esc(k[1])}</b>`; }

/* ---------- Menü ---------- */
$('#scnPick').innerHTML = Object.keys(SC).map(k => `<button type="button" data-act="scn:${k}">${SC[k].n}<small>${SC[k].s}</small></button>`).join('');
$('#sysList').innerHTML = SYS.map(q => `<button type="button" data-act="sys:${q[0]}" data-k="${q[0]}"><b>${q[1]}</b><small></small></button>`).join('');
$('.ar-side').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.closest('#lessons')) act(b.dataset.act); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.mode === 'game' && gm.res) { act('game:new'); return; } if (!live()) return; if (!S.play && fl.end) start(S.scn, S.opt); else S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => act('do:again')); $('#slowBtn').addEventListener('click', () => { S.slow = S.slow === 1 ? 2 : S.slow === 2 ? 0.5 : 1; syncUi(); }); $$('#gmHud button').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
// Regler: Leistung logarithmisch, Abstand logarithmisch
const PWR = () => S.rx.tx === 'van' ? [0.005, 5] : [5, 10000], DSR = () => S.rx.tx === 'van' ? [100, 20000] : [5000, 450000], lg = (v, r) => Math.log(v / r[0]) / Math.log(r[1] / r[0]) * 100, gl = (u, r) => r[0] * Math.pow(r[1] / r[0], u / 100), wTx = w => w < 1 ? Math.round(w * 1000) + ' mW' : w < 1000 ? (w < 10 ? f1(w) : Math.round(w)) + ' W' : f1(w / 1000) + ' kW', kTx = m => m < 10000 ? f1(m / 1000) + ' km' : Math.round(m / 1000) + ' km (' + Math.round(m / NM) + ' NM)';
$('#rPw').addEventListener('input', e => { reach({ w: +gl(+e.target.value, PWR()).toPrecision(2) }); syncUi(); }); $('#rAl').addEventListener('input', e => { reach({ alt: +e.target.value }); syncUi(); }); $('#rDs').addEventListener('input', e => { reach({ d: gl(+e.target.value, DSR()) }); syncUi(); });
function syncUi() {
  if (!S._ui) return; buildViews(); const C = fl, rx = S.rx;
  $$('.ar-side [data-act]').forEach(b => { if (!b.closest('#lessons') && !/^(do|game|crew|skip):/.test(b.dataset.act)) b.setAttribute('aria-pressed', isAct(b.dataset.act)); }); $$('[data-act="crew:pull"]').forEach(b => { if (!b.closest('#lessons')) b.hidden = !!C.D.ground; }); $$('.crew [data-act="crew:ga"]').forEach(b => { b.hidden = !C.D.app; }); $$('.crew [data-act="crew:gate"]').forEach(b => { b.hidden = !C.D.ground; }); $('#latRow').hidden = !!(C.D.app || C.D.ground);
  $('#rPw').value = lg(rx.w, PWR()); $('#rAl').value = rx.alt; $('#rDs').value = lg(rx.d, DSR()); $('#oPw').textContent = wTx(rx.w); $('#oAl').textContent = fmt(rx.alt) + ' ft'; $('#oDs').textContent = kTx(rx.d);
  const jr = jamRange(rx.w), hz = horizon(rx.alt * FT, TXS[rx.tx].h); setOut('#rxOut', `<b>Range: ${kTx(Math.min(jr, hz))}</b>${jr < hz ? 'The power is the limit. The line of sight would reach ' + kTx(hz) + '.' : 'The horizon is the limit. The power would reach ' + kTx(jr) + '.'}`);
  SYS.forEach(q => { const b = $(`#sysList [data-k=${q[0]}]`), s = sysSt(q[0]); b.style.setProperty('--c', SCOL[s]); setOut(b.querySelector('small'), S.sig === 'ok' ? 'normal' : S.sig === 'jam' ? q[7] : q[8]); });
  $('#slowBtn').textContent = S.slow === 1 ? '1×' : S.slow === 2 ? '2×' : '½×'; $('#slowBtn').setAttribute('aria-pressed', S.slow !== 1); $('#timebar').hidden = !live() || S.view === 'sig'; document.body.classList.toggle('gm-on', S.mode === 'game' && !!gm && !gm.res); if (LES) LES.refresh(); uiDirty = true;
}
let lastPanel = 0;
function panels(now) {
  if (now - lastPanel < 200) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden, C = fl, ver = (id, c, h) => { $(id).style.setProperty('--c', c); setOut(id, h); };
  if (vis('fly') && S.mode === 'fly') ver('#flyOut', C.end ? C.ok ? '#16a34a' : '#e0364b' : C.warn ? '#e0364b' : C.gps.st === 'jam' ? '#e8590c' : C.gps.st === 'spoof' ? '#c026a3' : '#1d6fe0', C.end ? `<b>${C.ok ? 'Done' : 'Not good'}</b>${C.end}` : `<b>${C.D.n}</b>${{ ok: C.tL === null ? C.D.tx ? 'Still outside the disturbed area.' : 'All sources agree.' : 'GPS is back. Compare before you trust it.', jam: 'GPS is lost. What still works?', spoof: 'GPS is false. Which source tells the truth?' }[C.gps.st]}`);
  if (vis('game')) { const g = S.mode === 'game' && gm; ver('#gmOut', !g || !gm.res ? '#1d6fe0' : gm.res === 'yes' ? '#16a34a' : '#e0364b', !g ? '<b>Ready?</b>Start a round.' : gm.res ? gm.txt : '<b>Watch the values</b>Something may happen soon, or nothing at all.'); $$('.gmA button').forEach(b => { b.disabled = !g || !!gm.res; }); setOut('#gmLog', GAME.log.map(l => `<li class="${l[0] === 'yes' ? 'ok' : 'no'}"><b>${l[1]}</b><span>${l[2]}</span></li>`).join('') || '<li><span>No rounds yet.</span></li>'); $('#gmNew').textContent = g && gm.res ? 'Next round' : g ? 'Another round' : 'Start a round'; }
}
$('#specs').innerHTML = [['20,200 km', 'Height of the GPS satellites'], ['1575.42 MHz', 'GPS L1, the frequency used here'], ['about 230 NM', 'Line of sight at FL350'], ['up to 2 NM/h', 'Typical limit for IRS drift'], ['4 × power', 'Twice the range'], ['No light', 'No warning says «spoofing»']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Antippen: Bildschirme und Systeme ---------- */
function camIn(fn) { if (!camFix) return fn(); const p = camera.position.clone(), q = camera.quaternion.clone(); camera.position.applyMatrix4(ACP.matrixWorld); camera.quaternion.premultiply(ACP.quaternion); camera.updateMatrixWorld(true); const r = fn(); camera.position.copy(p); camera.quaternion.copy(q); return r; }
const hitAt = e => { const b = cv.getBoundingClientRect(), nx = (e.clientX - b.left) / b.width * 2 - 1, ny = 1 - (e.clientY - b.top) / b.height * 2; if (S.view === 'seat') return camIn(() => pickAt(nx, ny)); if (S.view === 'sys') { ray.setFromCamera({ x: nx, y: ny }, camera); const h = ray.intersectObjects(Object.values(SYN), false)[0]; return h ? 'sys:' + h.object.userData.k : ''; } return ''; };
let pd = null, hovT = 0; cv.addEventListener('pointerdown', e => { pd = [e.clientX, e.clientY]; });
cv.addEventListener('pointerup', e => { if (!pd || Math.hypot(e.clientX - pd[0], e.clientY - pd[1]) > 7) return; const k = hitAt(e); if (k.startsWith('sys:')) act(k); else if (k && VIEWL().includes(k)) go(k); });
cv.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch' || performance.now() - hovT < 90) return; hovT = performance.now(); cv.style.cursor = hitAt(e) ? 'pointer' : ''; });

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); if (Math.abs(a0 - camera.aspect) > 0.12 && fl) go(S.view, true); uiDirty = true;
}
window.addEventListener('resize', resize); new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  advance(dt); placeAll(now); if (!camFix) follow(dt);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (!camFix) { overGround(); camera.lookAt(controls.target); } shiftView(dt); ACP.updateMatrixWorld(true); GHOST.updateMatrixWorld(true); TRG.updateMatrixWorld(true); if (camFix) drawScreens(now);
  if (now - lastUi > 110 || uiDirty) {
    lastUi = now; uiDirty = false; updChk(); const t = Math.floor(fl.t), rx = S.mode === 'reach'; setOut('#tOut', hms(T_START + fl.t).slice(0, 5)); setLabel(LRE, hid() || rx || fl.gps.st === 'ok' ? 'Your aircraft' : 'True position', ''); setLabel(LGP, 'GPS position', fl.D.kind === 'drag' ? '' : fmt(fl.gps.h) + ' ft'); setLabel(LTX, rx ? TXS[S.rx.tx].n : fl.tx ? fl.tx.n : '', '');
    LB.forEach(o => { if (o.sys) { const s = sysSt(o.sys), q = SYS.find(z => z[0] === o.sys); o.d.style.setProperty('--c', SCOL[s]); setLabel(o, q[1], S.sel === o.sys && S.sig !== 'ok' ? q[S.sig === 'jam' ? 7 : 8] : ''); } });
    const pb = $('#playBtn'); if (pb._p !== S.play) { pb._p = S.play; pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); } const k = [S.mode, S.scn, fl.gps.st, fl.warn, !!fl.end, S.shown].join(); if (S._st !== k) { S._st = k; syncUi(); }
  }
  panels(now); camIn(() => { renderer.render(scene, camera); updLabels(); }); updCall(now);
}
function tick(now) { if (!window.__stop) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Los ---------- */
S.sel = ''; S.shown = false; applyTheme(); start('norm', {}); buildLessons();
function onTab(n) {
  if (!S._ui) return; S.slow = 1;
  if (n === 'fly' && (S.mode !== 'fly' || S.opt.at)) { S.mode = 'fly'; S.gh = true; const id = S.scn === 'norm' || S.opt.at ? 'jam' : S.scn; start(id, {}); go(SC[id].view, true); }
  else if (n === 'reach' && S.mode !== 'reach') { reach({}); go('map', true); } else if (n === 'sys' && S.mode !== 'sys') { demo(S.sig === 'ok' ? 'spoof' : S.sig); S.mode = 'sys'; go('sys', true); } else if (n === 'game' && S.mode !== 'game') act('game:new'); syncUi();
}
S._ui = true; buildViews(); go('over', true); Rahmen.init({ onTab, onLayout: resize }); resize(); go('over', true); syncUi();
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
