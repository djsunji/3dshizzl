// Start: Teil wählen, Zeit, Kameras, Blickpunkt, Beschriftungen, Werte und kleines Bild, Bedienung, Bildschleife.
let uiDirty = true, held = null, FOUND = null;
S.aim = '';
function changed() { uiDirty = true; dirty = true; }
const TF = 40, runT = () => S.mode === 'night' ? R.TN : S.mode === 'flash' ? TF : S.mode === 'look' && S.look !== 'sun' ? R.TC - 0.6 : 0;
const startT = m => m === 'night' ? 29 : m === 'look' ? ({ post: 24, empty: 50 }[S.look] || 0) : 0;
function setTime(t) { S.t = clamp(t, 0, runT()); if (S.t < 0.5) FOUND = null; changed(); }
function setMode(m, t, view) {
  S.mode = m; EYEG.visible = m === 'eye' || m === 'two'; if (m !== 'two') LEFT.visible = TWO.visible = false; RETG.visible = m === 'ret'; $('#testCv').hidden = m !== 'test'; X.ph = 'idle'; X.cur = null; X.line = false; testCard(); $('#hud').classList.toggle('empty', m === 'test'); document.body.classList.toggle('nohud', m === 'test');
  if (m === 'night' || m === 'flash') setGaze(-4, -3, true); if (m === 'look') { setGaze(0, 0, true); headA = wantHead(); } pit = wantPit();
  buildViews(); setTime(t || 0); go(view || defView(), true); changed();
}
function startMode(m) { if (m === 'look') { Object.assign(S, { look: 'conv', how: 'steps', brg: 20, head: 'mid', focus: 'far', glass: 'none', mark: false }); } if (m === 'night') { S.lamp = 'none'; S.eye = 'both'; S.mark = true; } S.aim = ''; setMode(m, m === 'night' ? 0 : startT(m)); }
const defView = () => ({ eye: 'all', two: 'tall', ret: 'patch' })[S.mode] || 'pilot';

/* ---------- Blickpunkt ---------- */
const trafAng = () => { const o = lookO(), T = R.traffic(Math.min(S.t, R.TC - 0.7), o); return [T.b, 0.1, T]; };
function aimAt(v, now) {
  S.aim = v; if (inPilot() && S.mode !== 'look') S.play = S.mode === 'flash' ? S.play : false;
  const A = { direct: [DIMAZ, -1.6], beside: [DIMAZ + 11, -1.6], far: [DIMAZ + 40, -1.6], sun: [SUNAZ + 8, 8], in: [1, -31] }[v]; if (v === 'traffic') { const t = trafAng(); setGaze(t[0], t[1], now); } else if (A) setGaze(A[0], A[1], now);
}
const SUNAZ = (() => { let a = Math.atan2(SUNL.x, -SUNL.z) / DEG - OWNP.hdg; return ((a + 540) % 360) - 180; })();
const ringEl = $('#gaze'), markEl = $('#mark');
function ringPlace() {
  const on = inPilot(); ringEl.hidden = !on; markEl.hidden = true; if (!on) return; const t = Math.tan(ccam.fov * DEG / 2), ppd = stage.clientHeight / 2 / t * DEG, p = angPx(GZ.a, GZ.e);
  if (p) { ringEl.style.left = p[0].toFixed(1) + 'px'; ringEl.style.top = p[1].toFixed(1) + 'px'; const d = Math.max(22, ppd * 4); ringEl.style.width = ringEl.style.height = d.toFixed(0) + 'px'; } else ringEl.hidden = true;
  let m = null, sz = 34; if (S.mode === 'night' && S.mark) m = angPx(DIMAZ, -1.6); if (S.mode === 'look' && S.look !== 'sun' && trafSeen()) { const T = trafAng(); m = angPx(T[0], T[1]); sz = Math.max(34, T[2].size / 60 * ppd * 1.5); }
  if (m) { markEl.hidden = false; markEl.style.left = m[0].toFixed(1) + 'px'; markEl.style.top = m[1].toFixed(1) + 'px'; markEl.style.width = markEl.style.height = Math.min(sz, 400).toFixed(0) + 'px'; markEl.classList.toggle('sq', S.mode === 'night'); }
}
const trafSeen = () => S.mark || (S.how === 'self' ? !!FOUND : !!(det && S.look === 'conv' && S.t >= det.t && det.t < R.TC));
let gd = null;
cv.addEventListener('pointerdown', e => { if (!inPilot()) return; gd = e.pointerId; try { cv.setPointerCapture(gd); } catch (_) {} userGaze(e, true); });
cv.addEventListener('pointermove', e => { if (gd === e.pointerId) userGaze(e, false); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (gd === e.pointerId) gd = null; });
function userGaze(e, tap) {
  const r = cv.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width * 2 - 1, ny = 1 - (e.clientY - r.top) / r.height * 2, [a, el] = toAng(nx, ny); S.aim = '';
  if (S.mode === 'look' && S.look === 'conv' && S.how !== 'self') { S.how = 'self'; FOUND = null; }
  if (tap && S.mode === 'look' && S.how === 'self' && !FOUND && !S.mark && S.look === 'conv') { const T = trafAng(), ppd = stage.clientHeight / 2 / Math.tan(ccam.fov * DEG / 2) * DEG, p = angPx(T[0], T[1]), d = p ? Math.hypot(p[0] - (e.clientX - r.left), p[1] - (e.clientY - r.top)) : 1e9; if (d < Math.max(20, T[2].size / 60 * ppd) && Math.hypot(GZ.a - T[0], GZ.e - T[1]) < 9 && T[2].size > 3) { FOUND = { t: S.t, left: R.TC - S.t, ok: R.TC - S.t > R.RT }; } }
  setGaze(a, el); syncUi();
}

/* ---------- Kameras im Studio ---------- */
const VIEWS = { eye: [['all', 'Whole eye', 'Eye'], ['front', 'Front part', 'Front'], ['back', 'Retina', 'Retina'], ['top', 'From above', 'Above']], two: [['tall', 'Eyes and chart', 'Both'], ['teyes', 'The eyes', 'Eyes']], ret: [['patch', 'Cells', 'Cells'], ['ptop', 'From above', 'Above'], ['pclose', 'Close up', 'Close']] };
function buildViews() {
  const seg = $('#camSeg'), L = VIEWS[S.mode]; seg.hidden = !L; if (!L || seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const asp = Math.max(0.5, camera.aspect), Q = (t, d, k, ref) => ({ t, p: t.clone().addScaledVector(d.normalize(), k * Math.max(1, (ref || 1.5) / asp)) }), xo = S.mode === 'eye' ? XO[S.obj] : 0;
  if (id === 'front') return Q(V(0.72, -0.12, 0), V(0.42, 0.72, 0.85), 4.2, 1.2); if (id === 'back') return Q(V(-1.0, -0.12, -0.14), V(0.75, 0.75, 0.3), 3.6, 1.2); if (id === 'top') return Q(V(S.glasses ? 0.75 : 0.35, 0, 0), V(0.001, 1, 0.02), 6.4, 1.2);
  if (id === 'patch') return Q(V(0, 1.15, 0), V(0.55, 0.62, 1), 11.5, 1.1); if (id === 'ptop') return Q(V(0, 0, 0), V(0.001, 1, 0.02), 9.5, 1.05); if (id === 'pclose') return Q(V(0, 1.25, 0.9), V(0.4, 0.35, 1), 5.2, 1.1);
  if (id === 'teyes') return Q(V(3, 0, 0), V(0.35, 1, 0.75), 20, 1.2); if (id === 'tall') { const x = Math.min(S.d2, 0.8) * 100; return Q(V(x * 0.5, 0, 0), V(-0.75, 1, 0.75), x * 1.3 + 8, 1.75); }
  return Q(V((xo - 2) / 2 + (S.obj === 'far' ? 0.1 : 0.15), -0.15, 0), S.obj === 'far' ? V(0.12, 0.62, 1) : V(-0.34, 0.52, 1), 3.4 + xo * 1.12, 1.62);
}
let tw = null;
function go(id, instant) {
  if (!inStudio()) { S.view = 'pilot'; tw = null; controls.enabled = false; frame(); return; } const L = VIEWS[S.mode]; if (!L.some(x => x[0] === id)) id = L[0][0];
  const jump = instant || camera.userData.m !== S.mode; camera.userData.m = S.mode; S.view = id; frame(); const c = camPose(id); controls.enabled = true; controls.minDistance = 1.4; controls.maxDistance = S.mode === 'two' ? 220 : 40; $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); dirty = true;
  if (jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
}
function frame() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; camera.aspect = ccam.aspect = w / h; const hud = $('#hud'), hw = hud.offsetParent ? hud.offsetWidth + 16 : 0, dx = phone() ? 0 : Math.min(hw * 0.36, w * 0.13), dy = phone() ? (S.mode === 'eye' && S.view === 'all' ? -h * 0.13 : -14) : S.mode === 'eye' && S.view === 'all' ? -h * (S.obj === 'far' ? 0.09 : 0.17) : 0;
  camera.setViewOffset(w, h, dx, dy, w, h); camera.updateProjectionMatrix(); dirty = true;
}
const labCam = () => inPilot() ? ccam : camera;

/* ---------- Beschriftungen ---------- */
const inE = (...v) => () => S.mode === 'eye' && (!v.length || v.includes(S.view)), eyP = (x, y, z) => () => EYE.localToWorld(V(x, y, z)), bkP = (x, y, z) => () => BACK.localToWorld(V(x, y, z));
label('Cornea', '43 dioptres, fixed', '#3b8fd9', eyP(1.14, 0.02, 0.24), inE('all', 'front', 'top'), 1); label('Iris', '', '#2c5f8e', eyP(0.86, 0.02, 0.5), inE('all', 'front', 'top'), 2); label('Pupil', '', '#2c5f8e', eyP(0.9, 0.02, 0), () => S.mode === 'eye' && S.view === 'front' && S.obj === 'far', 3); label('Lens', 'adjustable', '#a3a24a', eyP(0.62, 0.02, -0.3), inE('all', 'front', 'top'), 1.5);
label('Ciliary muscle', '', '#c9574b', eyP(0.62, 0.02, -0.75), inE('front', 'top'), 3); label('Retina', '', '#e08a52', bkP(-0.75, 0.02, 0.85), inE('all', 'back', 'top'), 2); label('Fovea', 'only cones', '#e0a800', bkP(SC - RR, 0.02, 0), inE('back', 'top'), 1); label('Optic nerve', 'blind spot', '#d2a63c', bkP(-1.45, 0.02, -0.85), inE('all', 'back', 'top'), 2); label('Glasses', '', '#3b8fd9', () => V(XG, 0.05, 0.8), () => S.mode === 'eye' && GLS.visible && S.view !== 'back', 1.2);
label('Cone', 'colour and detail', '#e0364b', () => V(-RH * 0.6, 2.75, RH * 0.8), () => S.mode === 'ret' && PATCH.nC > 0, 1); label('Rod', 'sensitive, no colour', '#8d4dff', () => V(RH * 0.55, 2.75, RH * 0.8), () => S.mode === 'ret' && PATCH.nR > 0, 1); label('Nerve fibres', 'no receptors here', '#d2a63c', () => V(0, 3, 0), () => S.mode === 'ret' && R.inBlind(S.ecc), 0);
const CLAB = label('Convergence', '', '#e0a800', () => V(Math.min(S.d2 * 100, 9), 0.1, 0), () => S.mode === 'two', 1);
const cabP3 = (a, e) => { const A = a * DEG, E = e * DEG; return PEYE.clone().add(headOff).add(V(Math.cos(A) * Math.cos(E), Math.sin(E), Math.sin(A) * Math.cos(E)).multiplyScalar(10)); };
const TLAB = label('Traffic', '', '#d6246e', () => { const T = trafAng(); return cabP3(T[0], T[1] + 1.6 + T[2].size / 120); }, () => S.mode === 'look' && S.look !== 'sun' && trafSeen(), 0); label('Dim light', '', '#d6246e', () => cabP3(DIMAZ, 0), () => S.mode === 'night' && S.mark, 0);

/* ---------- Werte und kleines Bild oben rechts ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv'), HG = hudCv.getContext('2d'), picWrap = $('#picW'), row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const pc = v => Math.round(v * 100) + ' %', NM = m => m > 926 ? f1(m / 1852) + ' NM' : fmt(Math.round(m / 10) * 10) + ' m';
const LUXN = l => l >= 3.5 ? 'sunlit clouds' : l >= 1.5 ? 'day' : l >= -0.7 ? 'dusk' : l >= -2.2 ? 'full moon' : 'dark night';
function hudHtml() {
  if (S.mode === 'eye') { const s = eyeState(), e = Math.abs(S.gz); return row('Pupil', f1(R.pupil(S.logL)) + ' mm') + row('Focusing', f1(s.acc) + ' of ' + f1(s.amp) + ' D') + row('Out of focus', Math.abs(s.def) < 0.15 ? s.cyl ? 'one direction' : 'no' : f1(Math.abs(s.def)) + ' D', Math.abs(s.def) >= 0.3 || s.cyl) + (e ? row('Beside the centre', f1(e) + '°', 0, 1) : row('Age', S.age, 0, 1)); }
  if (S.mode === 'two') return row('Distance', S.d2 < 1 ? Math.round(S.d2 * 100) + ' cm' : f1(S.d2) + ' m') + row('Angle between the eyes', f1(R.converge(S.d2)) + '°') + row('Focusing', f1(1 / S.d2) + ' D', 0, 1);
  if (S.mode === 'ret') return row('Beside the centre', f1(S.ecc) + '°') + row('Cones here', PATCH.nC) + row('Rods here', PATCH.nR) + row('Sharpness by day', R.inBlind(S.ecc) ? 'blind' : pc(R.acuity(S.ecc)), R.inBlind(S.ecc), 1) + row('Light', LUXN(S.retL), 0, 1);
  if (S.mode === 'night' && nt) return row('In the dark for', Math.floor(S.t) + ' min') + row('Night vision by', nt.use.by) + row('Sensitivity lost', Math.round(R.nightLoss(S.ft, S.smoke, S.oxy)) + ' %', R.nightLoss(S.ft, S.smoke, S.oxy) > 15) + row('Light', nt.open.lampOn ? S.lamp + ' lamp on' : 'off', nt.open.lampOn && S.lamp === 'white', 1);
  if (S.mode === 'flash' && nt) return row('Dazzled', nt.on ? 'full' : pc(nt.gl), nt.gl > 0.1 || nt.on) + row('Since the flash', S.t < R.FLASH_T ? '–' : Math.floor(S.t - R.FLASH_T) + ' s');
  if (S.mode === 'look' && S.look === 'sun') return row('Light let through', { none: '100 %', grey: '20 %', dark: '3.5 %', yellow: 'about 45 %' }[S.glass]) + row('Colours', S.glass === 'yellow' ? 'false' : 'true', S.glass === 'yellow');
  if (S.mode === 'look') { const T = trafAng()[2]; const hide = S.how === 'self' && !trafSeen(); return row(S.look === 'cross' ? 'Closest in' : 'Collision in', Math.max(0, Math.round(R.TC - S.t)) + ' s', R.TC - S.t < R.RT) + row('Distance', NM(T.d)) + row('Size', T.size > 90 ? f1(T.size / 60) + '°' : f1(T.size) + '′') + row('Bearing', hide ? '?' : Math.abs(Math.round(T.b)) + '° ' + (T.b < 0 ? 'left' : 'right'), 0, 1); }
  return '';
}
const CAP = () => S.mode === 'eye' ? 'What this eye sees' : S.mode === 'night' ? 'Faintest light you can see' : S.mode === 'look' && S.look !== 'sun' ? 'Size of the other aircraft' : '';
let picK = '';
function hudPic() {
  const eye = S.mode === 'eye', nite = S.mode === 'night' && nt, lk = S.mode === 'look' && S.look !== 'sun', on = eye || nite || lk; picWrap.hidden = !on; $('#hud').classList.toggle('pic', !!on); setOut('#hudCap', CAP()); if (!on) { picK = ''; return; }
  const k = [S.mode, isDark(), S.obj, S.fault, S.glasses, S.age, S.logL, S.gz, S.lamp, S.eye, nite ? S.t.toFixed(1) : lk ? S.t.toFixed(1) + S.look + S.brg : ''].join(); if (k === picK) return; picK = k; const g = HG, W = hudCv.width, H = hudCv.height; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); hudCv.style.filter = '';
  if (eye) {
    const s = eyeState(), e = Math.abs(S.gz), bl = R.inBlind(-S.gz), dim = lerp(0.35, 1, smooth(S.logL, -3, 1)); const sc = { far: '#8fb9e2', panel: '#3c434c', chart: '#5d646d' }[S.obj]; g.fillStyle = sc; g.fillRect(0, 0, W, H);
    const pic = (dy, a) => { g.globalAlpha = a; if (S.obj === 'far') { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#6fa5dc'); q.addColorStop(0.75, '#cfe2f3'); q.addColorStop(0.76, '#7f9a6a'); q.addColorStop(1, '#62804f'); g.fillStyle = q; g.fillRect(0, dy, W, H); if (!bl) { g.save(); g.translate(W / 2, H * 0.42 + dy); const k = outline('front', '#17222f'), q = H * 1.5; if (k) g.drawImage(k, -q / 2, -q / 2, q, q); g.restore(); } } else { const q = H * 0.96, c = PIC[S.obj]; if (!bl) g.drawImage(c, (W - q) / 2, (H - q) / 2 + dy, q, q); } g.globalAlpha = 1; };
    if (s.cyl) { const n = 13; for (let i = 0; i < n; i++) pic((i - 6) * 1.7, 1 / (i + 1)); } else pic(0, 1);
    if (S.fault === 'cat') { g.fillStyle = 'rgba(226,205,150,.52)'; g.fillRect(0, 0, W, H); } if (S.fault === 'glau') { const q = g.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.56); q.addColorStop(0, 'rgba(18,20,24,0)'); q.addColorStop(1, 'rgba(18,20,24,.97)'); g.fillStyle = q; g.fillRect(0, 0, W, H); } g.fillStyle = `rgba(6,8,14,${1 - dim})`; g.fillRect(0, 0, W, H);
    const px = R.blurDeg(s.def, R.pupil(S.logL)) * 5 * (hudCv.clientWidth || 228) / 228 + (e && !bl ? e * 0.22 : 0) + (S.fault === 'cat' ? 1.4 : 0); if (px > 0.25) hudCv.style.filter = `blur(${px.toFixed(1)}px)`; return;
  }
  const cs = getComputedStyle(document.documentElement), ink = cs.getPropertyValue('--ar-text') || '#123', mu = cs.getPropertyValue('--ar-muted') || '#678', gr = cs.getPropertyValue('--ar-border') || '#ccd', L = 14, B = H - 38; g.font = `500 20px ${FONT}`; g.lineJoin = 'round';
  if (nite) {
    const X0 = t => L + t / R.TN * (W - L * 2), Y = v => 26 + (1.9 - v) / 6.2 * (B - 26), ln = (f, c, w, a, b, d) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d || []); g.beginPath(); for (let i = 0; i <= 160; i++) { const t = lerp(a, b, i / 160); g[i ? 'lineTo' : 'moveTo'](X0(t), Y(f(t))); } g.stroke(); g.setLineDash([]); };
    g.strokeStyle = gr; g.lineWidth = 1.5; g.fillStyle = mu; g.textAlign = 'center'; for (const t of [0, 10, 20, 30, 40]) { g.beginPath(); g.moveTo(X0(t), 20); g.lineTo(X0(t), B); g.stroke(); g.fillText(t + (t === 40 ? ' min' : ''), X0(t) + (t ? 0 : 8), H - 12); }
    ln(t => R.adapt(t, 'none').cone, '#e0a800', 3, 0, 30, [6, 6]); ln(t => R.adapt(t, S.lamp).thr, '#d6246e', 5, 0, R.TN); if (S.eye === 'covered') ln(t => R.adapt(t, S.lamp, true).thr, '#1d9bf0', 5, 29, R.TN);
    g.fillStyle = ink; g.beginPath(); g.arc(X0(S.t), Y(nt.use.thr), 9, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); return;
  }
  const o = lookO(), X1 = t => L + t / R.TC * (W - L * 2), mx = 4, Y = v => B - Math.min(v, mx) / mx * (B - 14); g.fillStyle = 'rgba(224,54,75,.16)'; g.fillRect(X1(R.TC - R.RT), 14, X1(R.TC) - X1(R.TC - R.RT), B - 14); g.strokeStyle = gr; g.lineWidth = 1.5; g.fillStyle = mu; g.textAlign = 'center'; for (const s of [60, 40, 20, 12.5]) { const x = X1(R.TC - s); g.beginPath(); g.moveTo(x, 14); g.lineTo(x, B); g.stroke(); if (s !== 20 || true) g.fillText(s === 60 ? '60 s' : s, x + (s === 60 ? 14 : 0) + (s === 20 ? -8 : s === 12.5 ? 10 : 0), H - 12); }
  g.strokeStyle = '#d6246e'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 200; i++) { const t = i / 200 * (R.TC - 0.7); g[i ? 'lineTo' : 'moveTo'](X1(t), Y(R.traffic(t, o).size / 60)); } g.stroke(); const T = trafAng()[2]; g.fillStyle = ink; g.beginPath(); g.arc(X1(S.t), Y(T.size / 60), 9, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
}
function callOut() {
  const e = $('#call'); let c = '', a = '', b = ''; if (S.mode === 'look' && S.look === 'conv') {
    if (S.how === 'self') { if (FOUND) { c = FOUND.ok ? 'green' : 'red'; a = 'Found'; b = `${Math.round(FOUND.left)} s before the collision${FOUND.ok ? '' : ': too late'}`; } else if (!S.mark) { c = S.t > R.TC - R.RT ? 'red' : 'blue'; a = 'Search'; b = S.t > R.TC - R.RT ? 'too late to turn away' : 'tap where you want to look'; } }
    else if (!S.mark && det) { const seen = S.t >= det.t; if (seen && det.t < R.TC) { c = det.ok ? 'green' : 'red'; a = 'Seen'; b = `${Math.round(det.left)} s before the collision${det.ok ? '' : ': too late'}`; } else { c = 'blue'; a = 'Not seen yet'; b = { sweep: 'the eye glides', steps: 'steps of 10°', stare: 'eyes fixed ahead' }[S.how]; } }
    else if (S.mark && S.t > R.TC - R.RT) { c = 'red'; a = 'Under 12.5 s'; b = 'too late to avoid it'; } }
  if (S.mode === 'flash' && nt) { if (nt.on) { c = 'red'; a = S.flash === 'laser' ? 'Laser' : 'Lightning'; b = S.flash === 'laser' ? 'look away' : 'dazzled'; } else if (nt.gl > 0.08) { c = 'amber'; a = 'Blinded'; b = 'wait for the picture to return'; } }
  if (S.mode === 'night' && nt && nt.open.lampOn) { c = S.lamp === 'white' ? 'amber' : 'red'; a = 'Lamp on'; b = S.eye === 'covered' ? 'one eye is closed' : 'for one minute'; }
  const k = c + a + b; if (e._k !== k) { e._k = k; e.className = c ? 'on ' + c : ''; e.innerHTML = c ? `<b>${a}: ${b}</b>` : ''; }
}
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }

/* ---------- Bedienung ---------- */
$$('.ar-panel [data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
[['#ageSl', 'age'], ['#lumSl', 'light'], ['#gzSl', 'gz'], ['#eccSl', 'ecc'], ['#rlSl', 'retL'], ['#ftSl', 'ft'], ['#brSl', 'brg'], ['#d2Sl', 'd2']].forEach(([i, k]) => $(i).addEventListener('input', e => { if (k === 'gz' || k === 'd2') { S[k] = k === 'd2' ? Math.pow(10, +e.target.value) : +e.target.value; changed(); syncUi(); } else act(k + ':' + e.target.value); }));
[['#glBtn', 'glasses'], ['#deBtn', 'dens'], ['#smBtn', 'smoke'], ['#oxBtn', 'oxy'], ['#mkBtn', 'mark'], ['#mk2Btn', 'mark']].forEach(([i, k]) => $(i).addEventListener('change', e => { if (k === 'mark') { S.mark = e.target.checked; changed(); syncUi(); } else act(k + ':' + (e.target.checked ? 1 : 0)); }));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl');
function togglePlay() { S.play = !S.play; if (S.play && S.t >= runT() - 0.05) setTime(0); syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && runT() && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const tTxt = () => S.mode === 'night' ? Math.floor(S.t) + ' min' : mmss(S.t);
const TITLE = { eye: 'Right eye', two: 'Both eyes', ret: '50 × 50 µm of retina', night: 'Night vision', flash: 'Flash blindness', look: 'Lookout', test: '' };
function syncUi() {
  $$('.ar-panel [data-act]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.act))); const m = S.mode;
  $('#eyeBox').hidden = m !== 'eye'; $('#twoBox').hidden = m !== 'two'; $('#retBox').hidden = m !== 'ret'; $('#niteBox').hidden = m !== 'night'; $('#flBox').hidden = m !== 'flash'; $('#lkBox').hidden = !(m === 'look' && S.look === 'conv'); $('#poBox').hidden = !(m === 'look' && S.look === 'post'); $('#emBox').hidden = !(m === 'look' && S.look === 'empty'); $('#suBox').hidden = !(m === 'look' && S.look === 'sun');
  $('#ageSl').value = S.age; setOut('#ageOut', S.age + ' years'); $('#lumSl').value = S.logL; setOut('#lumOut', LUXN(S.logL)); $('#gzSl').value = S.gz; setOut('#gzOut', S.gz ? f1(Math.abs(S.gz)) + '° ' + (S.gz < 0 ? 'left' : 'right') + ' of it' : 'straight at it'); $('#eccSl').value = S.ecc; setOut('#eccOut', f1(S.ecc) + '°'); $('#rlSl').value = S.retL; setOut('#rlOut', LUXN(S.retL)); $('#ftSl').value = S.ft; setOut('#ftOut', fmt(S.ft) + ' ft'); $('#brSl').value = S.brg; setOut('#brOut', S.how === 'self' && !trafSeen() ? 'hidden' : Math.abs(Math.round(S.brg)) + '° ' + (S.brg < 0 ? 'left' : 'right')); $('#d2Sl').value = Math.log10(S.d2); setOut('#d2Out', S.d2 < 1 ? Math.round(S.d2 * 100) + ' cm' : f1(S.d2) + ' m');
  $('#glBtn').checked = S.glasses; $('#deBtn').checked = S.dens; $('#smBtn').checked = S.smoke; $('#oxBtn').checked = S.oxy; $('#mkBtn').checked = $('#mk2Btn').checked = S.mark; $('#lblBtn').checked = S.labels; $('#brSl').disabled = S.how === 'self';
  const T0 = runT() > 0; $('#timebar').hidden = !T0; stage.classList.toggle('ar-has-time', T0); $('#hud').classList.toggle('empty', m === 'test'); document.body.classList.toggle('nohud', m === 'test'); tSl.max = runT() || 1; tSl.value = S.t; setOut('#tOut', tTxt());
  const pb = $('#playBtn'); setHtml(pb, S.play ? PAUSE_I : PLAY_I); pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#hudT', TITLE[m]); const h = $('#hint'); h.hidden = m === 'test'; setOut('#hint', inPilot() ? 'Tap or drag to move your gaze.' : 'Drag to rotate, scroll or pinch to zoom.'); cv.classList.toggle('gz', inPilot()); uiDirty = true; if (LES) LES.refresh();
}
$('#specs').innerHTML = [['Pupil', '2–8 mm'], ['Cones', 'about 5 million'], ['Rods', 'about 90–120 million'], ['Blind spot', '15° to the outside'], ['Cones adapted', '7–10 min'], ['Rods adapted', 'about 30 min'], ['Night blind spot', '5–10° wide'], ['Look and react', '12.5 s']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; renderer.setSize(w, h, false); frame(); if (inStudio() && Math.abs(a - w / h) > 0.01) go(S.view, true); picK = ''; changed(); }
window.addEventListener('resize', resize); new ResizeObserver(resize).observe(stage);
new MutationObserver(() => { applyTheme(); picK = ''; changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); picK = ''; changed(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, simT = 0, idle = 0;
function advance(dt) {
  simT += dt; const r = runT(); if (S.play && r > 0) { S.t += dt; if (S.t >= r) { S.t = r; if (S.mode !== 'flash' && S.mode !== 'look') S.play = false; else { S.play = false; } syncUi(); } if (S.aim === 'traffic') { const t = trafAng(); setGaze(t[0], t[1], true); } dirty = true; }
  if (S.mode === 'eye' || S.mode === 'two') placeEye(); else if (S.mode === 'ret') { placeRet(simT); dirty = true; } else if (inPilot()) placePilot(dt, simT); else { tickTest(dt); dirty = true; }
}
function draw(now) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); dirty = true; } else if (inStudio() && controls.update()) dirty = true;
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); setOut('#tOut', tTxt()); if (document.activeElement !== tSl) tSl.value = S.t; hudPic(); callOut(); if (S.mode === 'two') setLabel(CLAB, 'Convergence', f1(R.converge(S.d2)) + '°'); if (inPilot() && S.mode === 'look') setLabel(TLAB, 'Traffic', NM(trafAng()[2].d)); }
  if (S.mode === 'test') { drawTest(); dirty = false; for (const o of LB) o.d.style.visibility = 'hidden'; ringPlace(); return; }
  if (inPilot()) { renderPilot(); ringPlace(); } else { renderer.render(scene, camera); ringPlace(); } updLabels(); dirty = false;
}
controls.addEventListener('change', () => { dirty = true; });
function tick(now) { requestAnimationFrame(tick); if (held !== null) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; advance(dt); if (dirty || tw || uiDirty || inPilot() || now - idle > 500) { idle = now; draw(now); } }
/* ---------- Start ---------- */
buildLessons(); applyTheme();
const TABM = { eye: ['eye', 'two', 'ret'], night: ['night', 'flash'], lookout: ['look'], tests: ['test'] };
Rahmen.init({ onTab: n => { if (TABM[n] && !TABM[n].includes(S.mode)) { S.play = true; startMode(TABM[n][0]); } syncUi(); }, onLayout: resize });
setMode('eye', 0, 'all'); resize(); syncUi(); go('all', true); placeEye();
$('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
requestAnimationFrame(tick);
// Prüfung von aussen: hold(true) hält die Uhr an, step(s) rechnet weiter, draw() zeichnet ein Bild
window.EYE = { S, X, R, GZ, WU, EYU, act, go, openLesson: k => LES.open(k, 0), setMode, syncUi, setGaze, angPx, camera, ccam, wcam, controls, scene, CAB, PIL, renderer, PATCH, C2, get det() { return det; }, get found() { return FOUND; }, trafAng, hold(on) { held = on ? 1 : null; last = performance.now(); }, step(s, h) { h = h || 0.05; for (let t = 0; t < s - 1e-9; t += h) advance(h); }, draw() { if (tw) tw.s = -1e9; uiDirty = true; draw(performance.now()); } };
