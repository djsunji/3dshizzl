// Start: Teil wählen, Zeit, Kameras, Beschriftungen, Anzeigen (oben rechts und im Menü), Bedienung, Ton, Bildschleife.
scene.add(HEART); HEART.rotation.y = Math.PI / 2; HEART.scale.setScalar(0.62);
const LEADH = (function () { const l = new T.Line(new T.BufferGeometry().setFromPoints([V(), V()]), new T.LineDashedMaterial({ color: lin('#7f8ea3'), dashSize: 0.03, gapSize: 0.02, transparent: true, opacity: 0.8 })); scene.add(l); return l; })();
const HPOS = V(0.18, 0.62, -0.98);

/* ---------- Läufe ---------- */
let gRunC = null, gKey = '', bRunC = null, bKey = '';
function gRun() { const k = [S.g, S.strain, S.suit, S.rec, S.weak, S.g === 'own' ? S.G + '/' + S.rate : ''].join('|'); if (k !== gKey) { gKey = k; gRunC = R.gRun(S.g, { strain: S.strain, suit: S.suit, rec: S.rec, weak: S.weak, G: S.G, rate: S.rate }); } return gRunC; }
function bRun() { const k = S.baro + S.vals.join(','); if (k !== bKey) { bKey = k; bRunC = R.baro(S.baro, S.vals); } return bRunC; }
function runT() { return S.mode === 'g' ? gRun().T : S.mode === 'blood' && S.blood === 'co' ? R.CO_T : S.mode === 'ear' && S.ear === 'baro' ? R.BT.T : 0; }
const speed = () => S.mode === 'g' ? 1 : S.mode === 'blood' ? 240 : 70;
const heartMode = () => S.mode === 'body' || S.mode === 'heart' || S.mode === 'coro';
function setBody(k) { S.body = k; const b = R.BODY[k]; S.hr = b.hr; S.sv = b.sv; S.res = b.r; }
function setBlood(k) {
  const d = { normal: [0, 0, 15], alt: [15000, 0, 15], smoke: [0, 0.05, 15], co: [0, 0, 15], give: [0, 0, 13.3], stag: [0, 0, 15], hist: [0, 0, 15] }[k]; S.blood = k; [S.ft, S.co, S.hb] = d; if (k !== 'co') S.o2 = false;
}
const bloodNow = () => R.blood({ ft: S.ft, co: S.blood === 'co' ? R.coRun(S.t, S.o2) : S.co, hb: S.hb, flow: S.blood === 'stag' ? 0.15 : 1, block: S.blood === 'hist' });
let uiDirty = true, lastPanel = 0, cur = null;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function setTime(t) { S.t = clamp(t, 0, runT()); changed(); }
function setMode(m, t, view) {
  S.mode = m; const hm = heartMode();
  if (hm) { scene.add(PILOT); PILOT.position.set(0, 0, 0); PILOT.rotation.set(0, 0, 0); PILOT.visible = true; HEART.position.copy(HPOS); }
  if (m !== 'g') { scene.fog = null; }
  HEART.visible = hm; LEADH.visible = m === 'body'; if (!hm && m !== 'g') PILOT.visible = false;
  BLOOD.visible = m === 'blood'; EARG.visible = m === 'ear'; GG.visible = m === 'g';
  if (m === 'ear') buildEar();
  keyL.position.set(m === 'ear' ? -3 : 6, m === 'ear' ? 7 : 12, 8);
  buildViews(); setTime(t || 0); place(0); go(view || defView()); tone(); changed();
}
const defView = () => ({ body: 'all', heart: 'heart', coro: 'coro', blood: 'all', ear: S.ear === 'baro' ? 'tube' : S.ear === 'noise' ? 'coch' : 'all', g: S.g === 'turn' ? 'all' : 'pilot' })[S.mode];

/* ---------- Kameras ---------- */
const VIEWS = {
  body: [['all', 'Pilot and heart', 'All'], ['head', 'Brain', 'Brain'], ['lungs', 'Lungs and heart', 'Lungs'], ['legs', 'Legs', 'Legs']],
  heart: [['heart', 'Heart', 'Heart'], ['valves', 'Valves', 'Valves'], ['all', 'With the pilot', 'Pilot']],
  coro: [['coro', 'Heart', 'Heart'], ['coro2', 'Narrow place', 'Close'], ['all', 'With the pilot', 'Pilot']],
  blood: [['all', 'Vessel', 'Vessel'], ['cell', 'Red cells', 'Cells']],
  ear: [['all', 'Whole ear', 'Ear'], ['middle', 'Eardrum and ossicles', 'Middle ear'], ['coch', 'Cochlea', 'Cochlea'], ['tube', 'Eustachian tube', 'Tube']],
  g: [['all', 'From outside', 'Outside'], ['pilot', 'The pilot', 'Pilot'], ['eyes', 'Pilot\'s eyes', 'Eyes']],
};
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const asp = Math.max(0.5, camera.aspect), P = (t, d, k, ref) => ({ t, p: t.clone().addScaledVector(d.normalize(), k * Math.max(1, (ref || 1.25) / asp)) });
  const hw = p => HEART.localToWorld(p);
  HEART.updateMatrixWorld(true);
  if (heartMode()) {
    if (id === 'head') return P(V(0.02, 1.27, 0), V(1, 0.12, 0.75), 1.0, 1.0);
    if (id === 'lungs') return P(V(0.0, 0.99, 0), V(1, 0.15, 0.35), 1.05, 1.0);
    if (id === 'legs') return P(V(0.26, 0.42, 0), V(0.8, 0.3, 1), 1.75, 1.1);
    if (id === 'heart') return P(hw(V(0.03, 0.12, 0)), V(1, 0.08, 0.12), 2.05, 1.1);
    if (id === 'valves') return P(hw(V(0.02, 0.15, 0)), V(1, 0.22, 0.1), 0.98, 1.1);
    if (id === 'coro') return P(hw(V(0.05, 0.1, 0)), V(1, 0.12, -0.16), 1.95, 1.1);
    if (id === 'coro2') { return P(hw(CORO.spot.clone()), V(1, 0.15, -0.1), 0.62, 1.1); }
    return P(V(0.15, 0.7, -0.5), V(1, 0.14, 0.24), 3.3, 1.45);
  }
  if (S.mode === 'blood') return id === 'cell' ? P(V(-0.35, 0.05, 0.1), V(0.12, 0.42, 1), 1.75, 1.2) : P(V(0, -0.02, 0), V(0.16, 0.5, 1), 4.7, 1.5);
  if (S.mode === 'ear') {
    if (id === 'middle') return P(V(0.26, 0.05, 0), V(-0.28, 0.2, 1), 1.75, 1.15);
    if (id === 'coch') return P(V(COCH.x - 0.02, COCH.y + 0.02, 0), V(-0.22, 0.24, 1), 1.75, 1.15);
    if (id === 'tube') return P(V(0.62, -0.38, 0), V(-0.18, 0.16, 1), 3.0, 1.2);
    return P(V(-0.1, -0.05, 0), V(-0.42, 0.2, 1), 5.3, 1.5);
  }
  if (S.g === 'turn') { if (id === 'pilot') return P(V(0.1, 0.1, 0.15), V(1, 0.05, 0.55), 3.0, 1.1); return P(V(-0.2, 0.55, 0.4), V(-1, 0.2, 0.22), 18.5, 1.25); }
  if (id === 'pilot') return P(S.rec ? V(-0.05, 0.05, 0) : V(0.1, -0.08, 0), V(0.3, 0.12, 1), 3.3, 1.15);
  return P(V(0, 1.7, 0), V(0.6, 0.5, 1), 21, 1.3);
}
function eyesCam() {
  if (S.g === 'turn') { ATT.updateMatrixWorld(true); const e = ATT.localToWorld(V(0.1, 0.42, -0.24)), f = ATT.localToWorld(V(3, 0.3, -0.24)); camera.position.copy(e); camera.up.set(0, 1, 0).applyEuler(ATT.rotation); camera.lookAt(f); camera.up.set(0, 1, 0); return; }
  CSEAT.updateWorldMatrix(true, false); const e = CSEAT.localToWorld(V(0.1, 1.3, 0)), f = CSEAT.localToWorld(V(1.1, 1.24, 0)), u = V(0, 1, 0).transformDirection(CSEAT.matrixWorld); camera.position.copy(e); camera.up.copy(u); camera.lookAt(f); camera.up.set(0, 1, 0);
}
let tw = null, lastView = '';
function go(id, instant) {
  const L = VIEWS[S.mode].map(v => v[0]); if (L.indexOf(id) < 0) id = defView();
  const eyes = id === 'eyes', was = lastView; S.view = id; lastView = S.mode + id; if (heartMode()) PILOT.visible = S.mode === 'body' || id === 'all'; place(0);
  camera.fov = eyes ? 62 : 34; const big = S.mode === 'g'; camera.near = eyes ? 0.06 : big && id === 'all' ? 0.3 : 0.03; camera.far = big && S.g === 'turn' ? 60000 : 300; camera.updateProjectionMatrix();
  controls.enabled = !eyes; controls.maxDistance = S.mode === 'g' ? (id === 'all' ? 45 : 9) : S.mode === 'ear' || S.mode === 'blood' ? 14 : 9; controls.minDistance = 0.25;
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); dirty = true;
  if (eyes) { tw = null; eyesCam(); return; }
  const c = camPose(id), jump = instant || was.slice(0, S.mode.length) !== S.mode && !(heartMode() && /^(body|heart|coro)/.test(was)) || S.mode === 'g' || /eyes/.test(was);
  if (jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Beschriftungen ---------- */
const inM = (...m) => () => m.includes(S.mode), at3 = (m, ...v) => () => (Array.isArray(m) ? m.includes(S.mode) : S.mode === m) && v.includes(S.view);
const pl = (x, y, z) => () => PILOT.localToWorld(V(x, y, z)), hl3 = (x, y, z) => () => HEART.localToWorld(V(x, y, z));
label('Brain', '', '#e7a9a4', pl(0.0, 1.42, 0), () => (heartMode() && ['all', 'head'].includes(S.view)) || (S.mode === 'g' && S.view === 'pilot'), 2);
label('Lungs', 'oxygen in, carbon dioxide out', '#e58f9a', pl(0.02, 1.0, 0.13), at3(['body', 'heart', 'coro'], 'all', 'lungs'), 2);
label('Heart', '30 cm below the eye', '#d2262c', pl(0.1, 0.99, -0.03), () => S.mode === 'g' && S.view === 'pilot', 2);
label('Heart', 'enlarged about ten times', '#d2262c', hl3(0.1, 1.1, 0), at3(['body', 'heart', 'coro'], 'all'), 3);
label('Leg veins', '', '#3159b8', pl(0.5, 0.3, 0.14), at3('body', 'legs'), 3);
label('Carotid artery', 'to the brain', '#d2262c', pl(0.005, 1.17, 0.03), at3('body', 'head'), 3);
const hv = (...v) => () => S.mode === 'heart' && v.includes(S.view);
label('Right atrium', '', '#3159b8', hl3(-0.32, 0.34, 0), hv('heart', 'valves'), 2); label('Left atrium', '', '#d2262c', hl3(0.3, 0.37, 0), hv('heart', 'valves'), 2);
label('Right ventricle', 'to the lungs', '#3159b8', hl3(-0.08, -0.2, 0), hv('heart', 'valves'), 1); label('Left ventricle', 'to the body, thickest wall', '#d2262c', hl3(0.32, -0.24, 0), hv('heart', 'valves'), 1);
label('Tricuspid valve', '', '#c9a25a', hl3(-0.21, 0.13, 0.02), hv('valves'), 3); label('Mitral valve', '', '#c9a25a', hl3(0.25, 0.165, 0.02), hv('valves', 'heart'), 3);
label('Aortic valve', '', '#c9a25a', hl3(0.045, 0.19, 0.02), hv('valves', 'heart'), 3); label('Pulmonary valve', '', '#c9a25a', hl3(0.01, 0.2, 0.2), hv('valves'), 4);
label('Aorta', '', '#d2262c', hl3(0.16, 0.92, -0.1), hv('heart'), 4); label('Pulmonary artery', '', '#3159b8', hl3(0.5, 0.63, 0), hv('heart'), 4); label('Vena cava', '', '#3159b8', hl3(-0.31, 0.85, 0), hv('heart'), 5);
const cvv = (...v) => () => S.mode === 'coro' && v.includes(S.view);
label('Coronary artery', '', '#d2262c', hl3(0.2, -0.28, 0.22), cvv('coro'), 2);
const NARL = label('Narrowing', '', '#e0a800', () => HEART.localToWorld(CORO.spot.clone()), () => S.mode === 'coro' && S.nar > 0.1 && S.view !== 'all', 1), DEADL = label('Dead muscle', '', '#5b4a50', hl3(0.33, -0.38, 0.16), () => S.mode === 'coro' && S.view === 'coro' && S.nar >= 0.995, 1);
label('Red cell', 'carries oxygen', '#d81f26', () => CELLS.at || V(), inM('blood'), 1);
label('White cell', 'defence', '#8a7bc8', () => CELLS.W[0].m.position.clone().add(V(0, 0.18, 0)), () => S.mode === 'blood' && S.view === 'all' && Math.abs(CELLS.W[0].m.position.x) < 2.2, 2);
label('Platelet', 'clotting', '#e9c46a', () => (CELLS.PL.map(p => p.m.position).filter(p => Math.abs(p.x) < 1.8 && p.y + p.z > 0.2)[0] || V(9, 9, 9)).clone(), () => S.mode === 'blood' && S.view === 'all', 3);
label('Plasma', 'fluid', '#e0b060', () => V(-1.8, 0.1, 0.3), () => S.mode === 'blood' && S.view === 'all', 4); label('Tissue takes oxygen here', '', '#c4564c', () => V(1.35, -0.55, 0.55), () => S.mode === 'blood' && S.view === 'all', 2);
const ev = (...v) => () => S.mode === 'ear' && v.includes(S.view), ep = (x, y, z) => () => V(x, y, z);
label('Ear plug', '', '#f08a24', ep(-1.35, 0.26, 0.05), () => S.mode === 'ear' && S.view === 'all' && S.ear === 'noise' && S.prot, 1); label('Ear canal', '', '#d99a86', ep(-0.8, 0.2, 0), ev('all'), 3); label('Eardrum', '', '#c98f78', ep(-0.03, -0.17, 0.05), ev('all', 'middle', 'tube'), 1); label('Ossicles', 'hammer, anvil, stirrup', '#c9b27a', ep(0.24, 0.32, 0.04), ev('all', 'middle'), 2);
label('Cochlea', '', '#a67bb5', ep(COCH.x + 0.3, COCH.y + 0.3, 0.05), ev('all'), 2); label('Balance organ', 'semicircular canals', '#a67bb5', ep(0.95, 0.85, 0), ev('all'), 4); label('Auditory nerve', '', '#f2c94c', ep(1.9, 0.2, 0), ev('all'), 4);
label('Eustachian tube', 'to the throat', '#d9736c', ep(1.0, -0.86, 0.05), ev('all', 'tube'), 1); label('Middle ear', 'filled with air', '#16a34a', ep(0.42, -0.2, 0.1), ev('all', 'middle', 'tube'), 3);
label('High tones', '20,000 Hz end', '#8b5cf6', ep(COCH.x - 0.38, COCH.y - 0.02, 0.05), ev('coch'), 1); label('Low tones', '20 Hz end', '#e0364b', ep(COCH.x, COCH.y, 0.3), ev('coch'), 1); label('Basilar membrane', '', '#16a34a', ep(COCH.x + 0.1, COCH.y - 0.34, 0.08), ev('coch'), 2);
const HAIRL = label('Hair cells', '', '#c9b27a', ep(COCH.x + 0.27, COCH.y + 0.2, 0.12), ev('coch'), 2);
const GL = label('Load', '', '#e8590c', () => GARR.getWorldPosition(V()).add(V(0, 0.05, 0)), () => S.mode === 'g' && GARR.visible && S.view === 'pilot', 1);
label('Load factor', 'lift = 2 × weight at 60°', '#1d6fe0', () => LIFTA.position.clone().add(V(0, 1.7 * (cur && cur.G || 1), 0).applyEuler(ATT.rotation)), () => S.mode === 'g' && S.g === 'turn' && S.view === 'all', 1); label('Weight', '', '#334155', () => V(0, -2.1, 0), () => S.mode === 'g' && S.g === 'turn' && S.view === 'all', 1);
label('Centrifuge arm', '8 m', '#2f6fc4', () => ARM.localToWorld(V(0, 0.5, 4)), () => S.mode === 'g' && S.g !== 'turn' && S.view === 'all', 2);

/* ---------- Ton (nur auf Wunsch, leise, unabhängig vom Regler für die Lautstärke) ---------- */
let AC = null, osc = null, gn = null;
function tone() {
  const on = S.snd && S.mode === 'ear' && S.ear === 'hear' && !document.hidden;
  if (!on) { if (gn) gn.gain.setTargetAtTime(0, AC.currentTime, 0.03); return; }
  try { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); osc = AC.createOscillator(); gn = AC.createGain(); gn.gain.value = 0; osc.connect(gn).connect(AC.destination); osc.start(); } AC.resume(); osc.frequency.setTargetAtTime(S.f, AC.currentTime, 0.02); gn.gain.setTargetAtTime(0.035, AC.currentTime, 0.05); } catch (e) { S.snd = false; }
}
document.addEventListener('visibilitychange', tone);

/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const ST = { ok: 'Normal', grey: 'Greyout', tunnel: 'Tunnel vision', black: 'Blackout, still conscious', loc: 'G-LOC: unconscious', conf: 'Awake, but confused', red: 'Redout' };
const Hz = f => fmt(f < 1000 ? Math.round(f / 5) * 5 : Math.round(f / 50) * 50) + ' Hz', dur = h => h >= 24 ? 'more than a day' : h >= 1 ? f1(h).replace('.0', '') + ' h' : h * 60 >= 1 ? Math.round(h * 60) + ' min' : 'under a minute';
const Lin = () => S.L - (S.prot ? 20 : 0);
const press = () => R.press(S.hr, S.sv, S.res);
function hudHtml() {
  if (S.mode === 'coro') { const c = R.coro(S.nar, S.effort); return row('Artery narrowed', pc(S.nar)) + row('Muscle needs', c.need + ' ×') + row('Artery delivers', f1(c.q) + ' ×', c.short > 0.03) + row('State', { ok: 'enough', angina: 'angina', infarct: 'heart attack' }[c.st], c.st !== 'ok'); }
  if (heartMode()) { const p = press(), k = R.bpClass(p.sys, p.dia); return row('Heart rate', Math.round(S.hr) + ' /min') + row('Stroke volume', Math.round(S.sv) + ' ml', 0, 1) + row('Cardiac output', f1(p.co) + ' l/min') + row('Blood pressure', Math.round(p.sys) + '/' + Math.round(p.dia), k !== 'normal' && S.body !== 'run'); }
  if (S.mode === 'blood') { const b = cur; return (S.blood === 'co' ? row('Time', Math.round(S.t / 60) + ' min', 0, 1) : '') + row('Places with oxygen', pc(b.o2), b.o2 < 0.88) + (b.x > 0.005 ? row('Blocked by CO', pc(b.x), b.x > 0.1) : '') + row('Oxygen carried', pc(b.norm), b.norm < 0.88) + row('Left after tissue', pc(Math.min(b.o2, b.ven)), 0) + (b.x > 0.005 ? row('Like a height of', ft(Math.round(R.equivAlt(S.ft, b.x, S.hb) / 500) * 500), 1) : ''); }
  if (S.mode === 'ear') {
    if (S.ear === 'hear') return row('Pitch', Hz(S.f)) + row('Loudness', Math.round(S.L) + ' dB', S.L >= 120) + row('Audible', S.f < 20 || S.f > 20000 || S.L < R.thr(S.f) ? 'no' : S.L > 130 ? 'painful' : 'yes', S.L > 130);
    if (S.ear === 'noise') return row('Noise', Math.round(S.L) + ' dB(A)') + row('At the ear', Math.round(Lin()) + ' dB(A)', Lin() > 87) + row('Allowed per day', dur(R.allowed(Lin())), S.hours > R.allowed(Lin())) + row('Time today', dur(S.hours));
    const p = cur; return row('Cabin altitude', ft(p.alt)) + row('Difference', (p.d > 0.5 ? '+' : p.d < -0.5 ? '−' : '') + Math.abs(Math.round(p.d)) + ' mmHg', p.d < -30) + row('Eardrum', p.d > 5 ? 'pushed out' : p.d < -5 ? 'pushed in' : 'level') + row('Tube', p.lock ? 'locked' : p.open ? 'open' : 'closed', p.lock);
  }
  const p = cur; return row('G load', (p.G < 0 ? '−' : '') + f1(Math.abs(p.G)) + ' G') + row('Pressure at the eye', Math.max(0, Math.round(p.pe)) + ' mmHg', p.pe < 50) + row('Heart rate', Math.round(p.hr) + ' /min', 0, 1) + row('State', ST[p.st].split(':')[0].replace(', still conscious', ''), p.st !== 'ok');
}
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function line(g, n, X, Y, c, w, dash) { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; i ? g.lineTo(X(u), Y(u)) : g.moveTo(X(u), Y(u)); } g.stroke(); g.setLineDash([]); }
function drawBeat(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), p = press(), L = small ? 8 : 48, Rr = 10, top = small ? 8 : 14, mid = small ? H * 0.56 : H * 0.68, bot = H - (small ? 8 : 26), hi = Math.max(160, p.sys + 10), Yp = v => mid - v / hi * (mid - top), X = u => L + u * (W - L - Rr), now = ((S.tb % 1) + 1) % 1;
  g.font = `500 ${small ? 16 : 13}px ${FONT}`; g.fillStyle = muted; g.textAlign = 'right'; g.lineWidth = 1; g.strokeStyle = grid;
  if (!small) { for (let v = 0; v <= hi; v += 40) { g.beginPath(); g.moveTo(L, Yp(v)); g.lineTo(W - Rr, Yp(v)); g.stroke(); g.fillText(v, L - 6, Yp(v) + 4); } g.fillStyle = 'rgba(210,38,44,.08)'; g.fillRect(X(0), top, X(R.SYS) - X(0), bot - top); g.fillStyle = muted; g.textAlign = 'center'; g.fillText('systole', X(R.SYS / 2), H - 8); g.fillText('diastole', X((1 + R.SYS) / 2), H - 8); g.textAlign = 'left'; g.fillText('mmHg', L + 4, top + 10); }
  line(g, 200, X, u => Yp(R.lv(u, p.sys, p.dia)), '#7c3aed', small ? 3 : 2.4); line(g, 200, X, u => Yp(R.aorta(u, p.sys, p.dia)), '#d2262c', small ? 4 : 2.6);
  const e0 = bot - (bot - mid) * 0.3, eh = (bot - mid) * 0.62; line(g, 400, X, u => e0 - (R.ecg(u) + (u > 0.97 ? 0 : 0)) * eh, '#16a34a', small ? 3.4 : 2.4);
  g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(X(now), top); g.lineTo(X(now), bot); g.stroke();
}
function drawSat(cvs) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), L = 50, Rr = 14, top = 14, bot = H - 40, b = cur, X = p => L + p / 110 * (W - L - Rr), Y = v => bot - v * (bot - top), cap = S.hb / 15;
  g.font = `500 13px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.textAlign = 'right'; for (let v = 0; v <= 1; v += 0.25) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(Math.round(v * 100) + ' %', L - 6, Y(v) + 4); }
  g.textAlign = 'center'; for (const a of [0, 8000, 15000, 25000]) { const x = X(R.pO2(a)); g.setLineDash([3, 4]); g.beginPath(); g.moveTo(x, top); g.lineTo(x, bot); g.stroke(); g.setLineDash([]); g.fillText(a ? a / 1000 + 'k ft' : 'sea level', x, bot + 16); } g.fillText('oxygen pressure in the arteries (falls with altitude)', (L + W) / 2, H - 6);
  line(g, 160, u => X(u * 108), u => Y(R.sat(Math.max(1, u * 108))), '#7f8ea3', 2.4, [6, 4]); line(g, 160, u => X(u * 108), u => Y(clamp(R.sat(Math.max(1, u * 108)) * (1 - b.x) * cap, 0, 1)), '#d2262c', 3.4);
  g.fillStyle = '#d2262c'; g.beginPath(); g.arc(X(b.p), Y(clamp(b.o2 * cap, 0, 1)), 8, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
}
function drawAud(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), L = small ? 34 : 56, Rr = 14, top = small ? 10 : 18, bot = H - (small ? 24 : 40), l0 = Math.log2(250), X = f => L + 14 + (Math.log2(f) - l0) / 5 * (W - L - Rr - 28), Y = d => top + (d + 5) / 85 * (bot - top);
  g.font = `500 ${small ? 15 : 13}px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.textAlign = 'right'; for (let d = 0; d <= 80; d += 20) { g.beginPath(); g.moveTo(L, Y(d)); g.lineTo(W - Rr, Y(d)); g.stroke(); g.fillText(d + (small ? '' : ' dB'), L - 6, Y(d) + 4); }
  g.textAlign = 'center'; for (const f of [250, 500, 1000, 2000, 4000, 8000]) g.fillText(f < 1000 ? f : f / 1000 + 'k', X(f), bot + 18); if (!small) g.fillText('Hz, low to high tones', (L + W) / 2, H - 5);
  g.strokeStyle = '#d6362c'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(440), Y(35)); g.lineTo(X(2400), Y(35)); g.moveTo(X(2600), Y(50)); g.lineTo(X(3500), Y(50)); g.stroke();
  g.strokeStyle = '#1d6fe0'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 80; i++) { const f = 250 * Math.pow(2, i / 16); g[i ? 'lineTo' : 'moveTo'](X(f), Y(R.loss(S.hl, f))); } g.stroke(); g.fillStyle = '#1d6fe0'; for (const f of R.FA) { g.beginPath(); g.arc(X(f), Y(R.loss(S.hl, f)), small ? 5 : 5.5, 0, TAU); g.fill(); }
}
function drawBaro(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), r = bRun(), L = small ? 8 : 50, Rr = 10, top = 14, bot = H - (small ? 10 : 30), X = t => L + t / r.T * (W - L - Rr), Y = p => bot - (p - 540) / 240 * (bot - top);
  g.font = `500 13px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.textAlign = 'right'; if (!small) for (let p = 560; p <= 760; p += 50) { g.beginPath(); g.moveTo(L, Y(p)); g.lineTo(W - Rr, Y(p)); g.stroke(); g.fillText(p, L - 6, Y(p) + 4); }
  if (!small) { g.textAlign = 'left'; g.fillText('mmHg', L + 4, top + 4); g.textAlign = 'center'; g.fillText('climb', X(480), H - 8); g.fillText('cruise', X(1230), H - 8); g.fillText('descent', X(2300), H - 8); }
  const n = r.run.length - 1; g.fillStyle = 'rgba(214,54,44,.16)'; g.beginPath(); for (let i = 0; i <= n; i += 4) g[i ? 'lineTo' : 'moveTo'](X(r.run[i].t), Y(r.run[i].pc)); for (let i = n; i >= 0; i -= 4) g.lineTo(X(r.run[i].t), Y(r.run[i].pm)); g.fill();
  line(g, 400, u => X(u * r.T), u => Y(r.run[Math.round(u * n)].pc), '#1d6fe0', small ? 4 : 2.8); line(g, 800, u => X(u * r.T), u => Y(r.run[Math.round(u * n)].pm), '#16a34a', small ? 4 : 2.8);
  g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(X(S.t), top); g.lineTo(X(S.t), bot); g.stroke();
}
function drawG(cvs) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), r = gRun(), L = 40, Rr = 48, top = 14, bot = H - 30, neg = S.g === 'neg', lo = neg ? -4 : 0, hi = neg ? 2 : S.g === 'own' ? 10 : 8, X = t => L + t / r.T * (W - L - Rr), Y = v => bot - (v - lo) / (hi - lo) * (bot - top), Yp = p => bot - clamp(p, 0, neg ? 360 : 160) / (neg ? 360 : 160) * (bot - top);
  const COL = { grey: 'rgba(127,142,163,.22)', tunnel: 'rgba(80,95,120,.34)', black: 'rgba(14,20,32,.55)', loc: 'rgba(214,54,44,.35)', conf: 'rgba(242,165,22,.25)', red: 'rgba(224,54,75,.25)' }; let s0 = 0;
  for (let i = 1; i <= r.run.length; i++) if (i === r.run.length || r.run[i].st !== r.run[s0].st) { const c = COL[r.run[s0].st]; if (c) { g.fillStyle = c; g.fillRect(X(r.run[s0].t), top, X(r.run[Math.min(i, r.run.length - 1)].t) - X(r.run[s0].t), bot - top); } s0 = i; }
  g.font = `500 13px ${FONT}`; g.strokeStyle = grid; g.fillStyle = '#e8590c'; g.lineWidth = 1; g.textAlign = 'right'; for (let v = lo; v <= hi; v += 2) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText((v < 0 ? '−' : '') + Math.abs(v) + ' G', L - 5, Y(v) + 4); }
  g.fillStyle = '#d2262c'; g.textAlign = 'left'; for (let p = 0; p <= (neg ? 320 : 160); p += neg ? 80 : 40) g.fillText(p, W - Rr + 7, Yp(p) + 4); g.fillStyle = muted; g.textAlign = 'center'; for (let t = 0; t <= r.T; t += 10) g.fillText(t + ' s', X(t), H - 9);
  const n = r.run.length - 1; line(g, 500, u => X(u * r.T), u => Yp(r.run[Math.round(u * n)].pe), '#d2262c', 2.4); line(g, 500, u => X(u * r.T), u => Y(r.run[Math.round(u * n)].G), '#e8590c', 3);
  g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(X(S.t), top); g.lineTo(X(S.t), bot); g.stroke();
}
const visR = v => lerp(9, 125, Math.pow(v, 1.5)), blackA = v => 1 - smooth(v, 0.0, 0.13);
// Sicht des Piloten als kleines Bild: Landschaft und Anzeigen, darüber Grau, Tunnel, Schwarz oder Rot
function drawSee(cvs) {
  const g = cvs.getContext('2d'), W = cvs.width, H = cvs.height, p = cur, grey = 1 - smooth(p.vis, 0.3, 0.97); g.setTransform(1, 0, 0, 1, 0, 0); g.save();
  g.filter = grey > 0.02 ? `grayscale(${grey.toFixed(2)})` : 'none';
  if (S.g === 'turn') { const b = bankOf(p.G); g.fillStyle = '#6aa3dc'; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H * 0.42); g.rotate(-b); const s = g.createLinearGradient(0, -H, 0, 0); s.addColorStop(0, '#2f6fc4'); s.addColorStop(1, '#d6e6f4'); g.fillStyle = s; g.fillRect(-W, -W, 2 * W, W); const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#b7c7a0'); q.addColorStop(1, '#5f8547'); g.fillStyle = q; g.fillRect(-W, 0, 2 * W, W); g.restore(); g.fillStyle = '#2a2f37'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * 0.72); g.quadraticCurveTo(W / 2, H * 0.6, W, H * 0.72); g.lineTo(W, H); g.fill(); for (let i = 0; i < 5; i++) { g.fillStyle = '#10141b'; g.beginPath(); g.arc(W * (0.18 + i * 0.16), H * 0.86, H * 0.1, 0, TAU); g.fill(); g.strokeStyle = '#d7dee8'; g.lineWidth = 2; g.stroke(); } g.fillStyle = '#fff'; g.font = `700 26px ${FONT}`; g.textAlign = 'center'; g.fillText(p.G.toFixed(1) + ' G', W / 2, H * 0.89); }
  else { drawScreen(p); g.drawImage(SCR.c, 0, 0, W, H); }
  g.restore(); const rr = visR(p.vis) / 100 * W * 0.6, gr = g.createRadialGradient(W / 2, H / 2, rr * 0.55, W / 2, H / 2, rr * 1.15); gr.addColorStop(0, 'rgba(4,5,8,0)'); gr.addColorStop(1, 'rgba(4,5,8,.98)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const k = blackA(p.vis); if (k > 0) { g.fillStyle = `rgba(2,3,5,${k})`; g.fillRect(0, 0, W, H); } if (p.red > 0.02) { g.fillStyle = `rgba(214,20,30,${p.red * 0.72})`; g.fillRect(0, 0, W, H); }
  g.font = `700 22px ${FONT}`; g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText(p.st === 'loc' ? 'Unconscious' : p.st === 'black' ? 'Blackout: still awake' : '', 16, 30);
}
function overlay() {
  const on = S.mode === 'g' && S.view === 'eyes' && cur, e = $('#vis'); e.classList.toggle('on', !!on); if (!on) return; const p = cur, grey = 1 - smooth(p.vis, 0.3, 0.97), r = visR(p.vis);
  const G0 = $('#visG').style; G0.backdropFilter = G0.webkitBackdropFilter = `grayscale(${grey.toFixed(2)})`; $('#visT').style.background = `radial-gradient(circle at 50% 50%,rgba(3,4,7,${blackA(p.vis).toFixed(2)}) ${(r * 0.45).toFixed(0)}%,rgba(3,4,7,${p.vis > 0.97 ? 0 : 0.985}) ${(r * 1.02).toFixed(0)}%)`; $('#visR').style.background = `rgba(214,20,30,${(p.red * 0.66).toFixed(2)})`;
}
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
function outs() {
  const p = press(), k = R.bpClass(p.sys, p.dia); setHtml($('#bpOut'), `<b>${f1(p.co)} litres a minute</b>, blood pressure <b>${Math.round(p.sys)}/${Math.round(p.dia)}</b><br>` + (S.body === 'run' ? 'Normal while running: judged only at rest.' : { normal: '<span class="good">In the normal range.</span>', high: '<span class="bad">Raised.</span> See a doctor before it gets worse.', unfit: '<span class="bad">Above 160/95: unfit if it stays like this.</span>', low: '<span class="bad">Too low:</span> the brain may run short, risk of fainting.' }[k]));
  const c = R.coro(S.nar, S.effort); setHtml($('#corOut'), c.st === 'infarct' ? '<span class="bad">Blocked: heart attack.</span> The muscle behind it dies.' : c.st === 'angina' ? `<span class="bad">Too little: angina.</span> The muscle gets ${pc(c.q / c.need)} of what it needs.` : `<span class="good">Enough blood.</span> The artery could deliver ${f1(c.max)} times the need at rest.`);
  const kg = +$('#kgSl').value, cm = +$('#cmSl').value, b = R.bmi(kg, cm / 100); setOut('#kgOut', kg + ' kg'); setOut('#cmOut', cm + ' cm'); setHtml($('#bmiOut'), `${kg} ÷ (${(cm / 100).toFixed(2)} × ${(cm / 100).toFixed(2)}) = <b>${b.toFixed(1)}</b><br>` + (b < 18.5 ? '<span class="bad">Underweight</span>' : b < 25 ? '<span class="good">Normal weight</span>' : b < 30 ? '<span class="bad">Overweight</span>' : '<span class="bad">Obese</span>: higher risk of heart disease and diabetes'));
  if (S.mode === 'blood') { const q = cur; setHtml($('#blOut'), S.blood === 'co' ? `<b>${Math.round(S.t / 60)} min:</b> ${pc(q.x)} of the haemoglobin is blocked.<br>${R.coSym(q.x)}.` + (S.t > R.CO_OFF ? '<br>Heater off, ' + (S.o2 ? '100 % oxygen: half of the CO is gone after about 80 minutes.' : 'fresh air: half of the CO is gone only after about 5 hours.') : '') : S.blood === 'stag' ? 'The cells are full, but the blood hardly moves. The tissue empties them and still runs short.' : S.blood === 'hist' ? 'The tissue cannot use the oxygen. The blood leaves almost as full as it came.' : `The blood carries <b>${pc(q.norm)}</b> of the oxygen of a healthy person at sea level.` + (q.x > 0.005 || S.hb < 14.5 ? `<br>That is like a healthy person at about <b>${ft(Math.round(R.equivAlt(S.ft, q.x, S.hb) / 500) * 500)}</b>.` : '')); }
  if (S.mode === 'ear') {
    const aud = S.f >= 20 && S.f <= 20000 && S.L >= R.thr(S.f); setHtml($('#heOut'), !aud ? 'Not audible.' : S.L >= 130 ? '<span class="bad">Painful.</span> The hair cells are damaged at once.' : S.L >= 110 ? '<span class="bad">Uncomfortable.</span> Only minutes without damage.' : S.L >= 85 ? 'Loud. Harmful over a working day.' : S.L >= 50 ? 'As loud as a conversation or traffic.' : 'Quiet.');
    const al = R.allowed(Lin()), lx = R.lex(Lin(), S.hours); setHtml($('#noOut'), `At the ear: <b>${Math.round(Lin())} dB(A)</b>, allowed for <b>${dur(al)}</b> a day.<br>Your day counts as ${Math.round(lx)} dB(A) over 8 hours. ` + (lx > 87.05 ? '<span class="bad">Above the EU limit of 87.</span>' : lx >= 84.95 ? '<span class="bad">Action value: protection must be worn.</span>' : lx >= 79.95 ? 'Above 80: protection must be offered.' : '<span class="good">Harmless.</span>'));
    if (S.ear === 'baro') { const q = cur; setHtml($('#baOut'), `<b>${R.barState(q.d)}</b><br>Cabin ${Math.round(q.pc)} mmHg, middle ear ${Math.round(q.pm)} mmHg. ` + (q.lock ? 'Valsalva no longer works: climb again.' : S.baro === 'cold' ? 'The swollen tube hardly opens.' : '')); $('#valBtn').disabled = false; }
  }
  if (S.mode === 'g') { const q = cur, r = gRun(); setHtml($('#gOut'), `<b>${ST[q.st]}</b><br>` + (S.g === 'turn' ? `Bank ${Math.round(bankOf(q.G) / DEG)}°, load factor ${f1(q.G)}. The body notices the weight, vision stays normal.` : r.loc >= 0 ? `This pilot loses consciousness after ${Math.round(r.loc)} s.` : S.g === 'neg' ? 'Blood is pushed into the head.' : 'This pilot stays conscious.')); }
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null;
  if (S.mode === 'coro') { const q = R.coro(S.nar, S.effort); if (q.st === 'infarct') c = ['red', 'Heart attack', 'Muscle without blood dies']; else if (q.st === 'angina') c = ['amber', 'Angina', 'Chest pain on effort'.replace('on effort', S.effort ? 'on effort' : 'even at rest')]; }
  else if (S.mode === 'body') { if (S.body === 'faint') c = ['amber', 'Low pressure', 'Dizzy, about to faint']; else if (R.bpClass(press().sys, press().dia) === 'unfit' && S.body !== 'run') c = ['red', 'High blood pressure', 'Above the Part-MED limit']; }
  else if (S.mode === 'heart') { const p = ((S.tb % 1) + 1) % 1; c = p < R.SYS + 0.06 ? ['red', 'Systole', 'Ventricles squeeze'] : p > 0.82 ? ['blue', 'Diastole', 'Atria push the rest in'] : ['blue', 'Diastole', 'Ventricles fill']; }
  else if (S.mode === 'blood' && S.blood === 'co') c = cur.x > 0.1 ? ['red', 'Carbon monoxide', R.coSym(cur.x).split(',')[0]] : S.t > 0 ? ['amber', 'Exhaust leak', 'No smell, no warning'] : null;
  else if (S.mode === 'ear' && S.ear === 'baro') { const s = R.barState(cur.d); if (cur.open) c = ['green', 'Tube open', 'Pressure equalised']; else if (cur.d <= -10 || cur.d >= 12) c = [cur.d <= -30 ? 'red' : 'amber', cur.rate > 0 ? 'Climb' : cur.rate < 0 ? 'Descent' : 'Level', s]; }
  else if (S.mode === 'ear' && S.ear === 'noise' && S.hours > R.allowed(Lin()) * 1.001) c = ['red', 'Too much', 'Daily dose exceeded'];
  else if (S.mode === 'g' && cur.st !== 'ok') c = [cur.st === 'grey' || cur.st === 'conf' ? 'amber' : 'red', (cur.G < 0 ? '−' : '') + f1(Math.abs(cur.G)) + ' G', ST[cur.st]];
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
const CM = { none: [0, 0, 0], strain: [1, 0, 0], suit: [0, 1, 0], rec: [0, 0, 1] };
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = (m, t) => { if (S.mode !== m) setMode(m, t); };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { setTime(+v); S.play = true; }
  else if (k === 'slow') { S.slow = +v; S.play = true; } else if (k === 'beat') { S.play = false; S.tb = Math.floor(S.tb) + +v; }
  else if (k === 'body') { setBody(v); to('body'); S.play = true; } else if (k === 'cor') { const [n, e] = v.split(':'); S.nar = +n; S.effort = e === '1'; to('coro'); S.play = true; }
  else if (k === 'heart') { S.play = true; S.slow = v === 'heart' ? 4 : 1; setMode(v); }
  else if (k === 'blood') { const b = { alt18: ['alt', 18000, 0], give8: ['give', 0, 8] }[v]; setBlood(b ? b[0] : v); if (b && b[1]) S.ft = b[1]; if (b && b[2]) S.hb = b[2]; S.t = 0; to('blood', 0); S.play = true; }
  else if (k === 'ft') { S.ft = +v; to('blood', 0); } else if (k === 'smo') { setBlood('smoke'); S.ft = +v; to('blood', 0); } else if (k === 'hb') { setBlood('give'); S.hb = +v; to('blood', 0); }
  else if (k === 'ox') { S.o2 = v === '1'; setTime(R.CO_OFF); S.play = true; }
  else if (k === 'ear') { S.ear = v; S.play = true; setMode('ear', 0); } else if (k === 'tone') { S.ear = 'hear'; S.f = +v; to('ear', 0); tone(); } else if (k === 'snd') { S.snd = v === '1'; tone(); }
  else if (k === 'noi') { const [a, b] = v.split(':'); S.ear = 'noise'; S.L = +a; S.hours = +b; to('ear', 0); } else if (k === 'hl') { S.hl = v; go(v === 'cond' ? 'middle' : 'coch'); } else if (k === 'prot') S.prot = v === '1';
  else if (k === 'bar') { S.baro = v; vclear(); S.ear = 'baro'; to('ear', 0); setTime(R.BT.cr); S.play = true; } else if (k === 'val') { S.baro = 'none'; S.vals = [+v]; setTime(+v - 90); S.play = true; }
  else if (k === 'g') { S.g = v; S.strain = S.suit = S.rec = S.weak = false; S.play = true; setMode('g', 0); }
  else if (k === 'cm') { const m = CM[v]; [S.strain, S.suit, S.rec] = m.map(Boolean); setTime(2); go(S.view); S.play = true; } else if (k === 'wk') { S.weak = v === '1'; setTime(2); S.play = true; }
  changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  switch (k) {
    case 'view': return S.view === v; case 'slow': return S.play && S.slow === +v; case 'beat': return !S.play && Math.abs(((S.tb % 1) + 1) % 1 - +v) < 0.01; case 'body': return S.body === v;
    case 'cor': { const [n, e] = v.split(':'); return Math.abs(S.nar - +n) < 0.005 && S.effort === (e === '1'); }
    case 'blood': return v === 'alt18' ? S.blood === 'alt' && S.ft === 18000 : v === 'give8' ? S.blood === 'give' && S.hb === 8 : v === 'give' ? S.blood === 'give' && S.hb > 13 : S.blood === v; case 'ft': return S.ft === +v; case 'smo': return S.blood === 'smoke' && S.ft === +v; case 'hb': return S.hb === +v; case 'ox': return S.t >= R.CO_OFF && S.o2 === (v === '1');
    case 'tone': return S.f === +v; case 'snd': return S.snd === (v === '1'); case 'noi': return S.L + ':' + S.hours === v; case 'hl': return S.hl === v; case 'prot': return S.prot === (v === '1'); case 'bar': return S.baro === v && !S.vals.length; case 'val': return S.vals[0] === +v;
    case 'cm': { const m = CM[v]; return S.strain === !!m[0] && S.suit === !!m[1] && S.rec === !!m[2]; } case 'wk': return S.weak === (v === '1');
  }
  return false;
}
const pick = (box, d, pre) => $$(box + ' button').forEach(b => b.addEventListener('click', () => act(pre + ':' + b.dataset[d])));
pick('#heSeg', 'h', 'heart'); pick('#boSeg', 'b', 'body'); pick('#blSeg', 'c', 'blood'); pick('#eaSeg', 'e', 'ear'); pick('#hlSeg', 'l', 'hl'); pick('#gSeg', 'g', 'g');
$$('#baSeg button').forEach(b => b.addEventListener('click', () => { S.baro = b.dataset.r; vclear(); setTime(0); S.play = true; syncUi(); }));
const slide = (id, fn) => $(id + 'Sl').addEventListener('input', e => { fn(+e.target.value); changed(); syncUi(); });
const own = () => { S.body = 'own'; if (S.mode !== 'body') setMode('body'); };
slide('#hr', v => { S.hr = v; own(); }); slide('#sv', v => { S.sv = v; own(); }); slide('#rs', v => { S.res = v; own(); }); slide('#nr', v => { S.nar = v / 100; }); slide('#kg', () => {}); slide('#cm', () => {});
const bl = fn => v => { if (S.blood === 'co') { S.co = R.coRun(S.t, S.o2); S.blood = 'own'; } else if (S.blood !== 'stag' && S.blood !== 'hist') S.blood = 'own'; fn(v); };
slide('#ft', bl(v => { S.ft = v; })); slide('#co', bl(v => { S.co = v / 100; })); slide('#hb', bl(v => { S.hb = v; }));
const fOf = u => 20 * Math.pow(1000, u / 100), uOf = f => 100 * Math.log(f / 20) / Math.log(1000);
slide('#fq', v => { S.f = fOf(v); tone(); }); slide('#lv', v => { S.L = v; }); slide('#nl', v => { S.L = v; }); slide('#nh', v => { S.hours = v; }); slide('#gg', v => { S.G = v; setTime(0); S.play = true; }); slide('#gr', v => { S.rate = v; setTime(0); S.play = true; });
const swi = (id, k, fn) => $(id).addEventListener('change', e => { S[k] = e.target.checked; if (fn) fn(); changed(); syncUi(); });
swi('#lblBtn', 'labels'); swi('#effBtn', 'effort'); swi('#oxBtn', 'o2', () => { if (S.t < R.CO_OFF) setTime(R.CO_OFF); S.play = true; }); swi('#sndBtn', 'snd', tone); swi('#protBtn', 'prot');
const again = () => { setTime(0); S.play = true; }; swi('#strBtn', 'strain', again); swi('#suitBtn', 'suit', again); swi('#recBtn', 'rec', () => { again(); go(S.view); }); swi('#weakBtn', 'weak', again);
$('#valBtn').addEventListener('click', () => { S.vals.push(S.t + 2); S.play = true; changed(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && runT() && S.t >= runT() - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === ' ') { togglePlay(); e.preventDefault(); } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && runT()) { S.play = false; setTime(S.t + (e.key === 'ArrowRight' ? 1 : -1) * Math.max(0.5, runT() / 80)); syncUi(); e.preventDefault(); }
});
const fmtT = t => S.mode === 'g' ? mmss(t) : Math.floor(t / 60) + ' min';
function syncUi() {
  const P = (box, d, v) => $$(box + ' button').forEach(b => b.setAttribute('aria-pressed', b.dataset[d] === v));
  P('#heSeg', 'h', S.mode); P('#boSeg', 'b', S.body); P('#blSeg', 'c', S.blood); P('#eaSeg', 'e', S.ear); P('#hlSeg', 'l', S.hl); P('#baSeg', 'r', S.baro); P('#gSeg', 'g', S.g); P('#camSeg', 'v', S.view);
  $('#cirBox').hidden = S.mode === 'coro'; $('#beatBox').hidden = S.mode === 'coro'; $('#corBox').hidden = S.mode !== 'coro'; $('#o2Box').hidden = S.blood !== 'co'; $('#heBox').hidden = S.ear !== 'hear'; $('#noBox').hidden = S.ear !== 'noise'; $('#baBox').hidden = S.ear !== 'baro'; $('#ownBox').hidden = S.g !== 'own';
  const sl = (id, v, o) => { const e = $(id + 'Sl'); if (document.activeElement !== e || +e.value !== v) e.value = v; setOut(id + 'Out', o); };
  sl('#hr', S.hr, Math.round(S.hr) + ' per minute'); sl('#sv', S.sv, Math.round(S.sv) + ' ml'); sl('#rs', S.res, S.res < 12 ? 'wide open' : S.res < 17 ? 'low' : S.res < 21 ? 'normal' : 'high'); sl('#nr', Math.round(S.nar * 100), S.nar >= 0.995 ? 'blocked' : pc(S.nar));
  sl('#ft', S.ft, ft(S.ft)); if (S.blood !== 'co') sl('#co', Math.round(S.co * 100), pc(S.co)); sl('#hb', S.hb, f1(S.hb) + ' g/dl');
  sl('#fq', uOf(S.f), Hz(S.f)); sl('#lv', S.L, Math.round(S.L) + ' dB'); sl('#nl', S.L, Math.round(S.L) + ' dB(A)'); sl('#nh', S.hours, dur(S.hours)); sl('#gg', S.G, f1(S.G) + ' G'); sl('#gr', S.rate, f1(S.rate) + ' G per second');
  for (const [id, k] of [['lbl', 'labels'], ['eff', 'effort'], ['ox', 'o2'], ['snd', 'snd'], ['prot', 'prot'], ['str', 'strain'], ['suit', 'suit'], ['rec', 'rec'], ['weak', 'weak']]) $('#' + id + 'Btn').checked = S[k];
  const T0 = runT(); $('#timebar').hidden = !T0; stage.classList.toggle('ar-has-time', !!T0); tSl.max = T0 || 1; tSl.value = S.t; setOut('#tOut', fmtT(S.t));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', { body: 'Circulation', heart: 'Heart', coro: 'Coronary artery', blood: 'Oxygen in the blood', ear: { hear: 'Hearing', noise: 'Noise', baro: 'Ear pressure' }[S.ear], g: S.g === 'turn' ? 'Turn in the Cessna 172' : 'Centrifuge' }[S.mode]);
  if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Cardiac output at rest', 'about 5 l/min'], ['Normal blood pressure', '120/80 mmHg'], ['Medical limit', '160/95 mmHg'], ['CO and haemoglobin', '> 200 × oxygen'], ['After giving blood', '24 h no flying'], ['Hearing range', '20 Hz to 20 kHz'], ['EU noise limit', '87 dB(A), 8 h'], ['Noise damage starts at', 'about 4,000 Hz'], ['Heart to eye, per G', 'about 23 mmHg'], ['Greyout, relaxed', 'about 3 to 4 G'], ['G-LOC, relaxed', 'from about 5 G'], ['Negative limit', 'about −3 G']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
let flowT = 0, travel = 0, ph = 0, wall = 0, drumOff = 0;
function place(dt) {
  wall += dt; const m = S.mode;
  if (heartMode()) {
    const c = R.coro(S.nar, S.effort), hr = m === 'coro' ? (S.effort ? 130 : 70) : S.hr; if (S.play) { S.tb += dt * hr / 60 / (m === 'heart' ? S.slow : 1); flowT += dt * (0.5 + press().co / 5 * 1.1); }
    const co = m === 'coro'; setHeart(S.tb, co, co ? clamp(c.short * 1.7, 0, 1) * (c.st === 'infarct' ? 0 : 1) : 0, co && c.st === 'infarct' ? 1 : 0); if (co) { CORO.set(S.nar, c.q / c.need); setLabel(NARL, S.nar >= 0.995 ? 'Blocked by a clot' : 'Narrowing', S.nar >= 0.995 ? '' : pc(S.nar) + ' of the diameter'); }
    const p = press(), low = S.body === 'faint' && !co ? 1 : 0; setPilot(S.tb, flowT, { G: 1, Ps: p.map + 8, gx: low, amp: 0.3 + (p.sys - p.dia) / 160, supply: low ? 0.25 : 1 });
    const a = PILOT.localToWorld(HC.clone()), b = HEART.localToWorld(V(-0.4, 0.3, 0.05)); LEADH.geometry.setFromPoints([a, b]); LEADH.computeLineDistances(); cur = null;
  } else if (m === 'blood') {
    cur = bloodNow(); const v = S.blood === 'stag' ? 0.06 : 0.42; if (S.play || !runT()) travel += dt * v; placeBlood(cur, S.hb, travel, wall);
    // Schild an der roten Zelle, die vorn am besten zu sehen ist
    let best = null, bs = -9; const e = new T.Matrix4(), q = V(); for (let i = 0; i < NC * Math.min(1, S.hb / 15) - 1; i += 1) { CELLS.im.getMatrixAt(i, e); q.setFromMatrixPosition(e); const s = q.z + q.y * 0.5 - Math.abs(q.x + 0.5) * 0.6; if (s > bs) { bs = s; best = q.clone(); } } CELLS.at = best;
  } else if (m === 'ear') {
    const ba = S.ear === 'baro'; cur = ba ? R.at(bRun(), S.t) : { d: 0 }; const L = S.ear === 'noise' ? Lin() : S.L, aud = L >= R.thr(S.f) - 2; if (ba) cur.open = cur.t !== undefined && bRun().run[Math.round(S.t / 2)].open;
    const f = S.ear === 'noise' ? 3200 : S.f; ph += dt * lerp(4.5, 13, clamp(uOf(f) / 100, 0, 1));
    const amp = ba ? 0 : clamp((L - 15) / 95, 0, 1.15), off = ba ? clamp(cur.d / 100, -1, 0.5) * 0.095 : 0; drumOff += (off - drumOff) * (dt ? Math.min(1, dt * 9) : 1); const cond = S.ear === 'noise' && S.hl === 'cond' ? 0.18 : 1;
    if (EARO) EARO.set({ plug: S.ear === 'noise' && S.prot, ampOut: clamp((S.L - 15) / 95, 0, 1.15), ph, amp, wave: (ba || !aud ? 0 : 1) * cond, x: R.place(f), kx: lerp(5, 26, clamp(uOf(f) / 100, 0, 1)), off: drumOff, open: ba && cur.open ? 1 : 0, cold: ba && S.baro === 'cold', dens: ba ? cur.pm / cur.pc * (cur.pc / 760) : 1, dc: ba ? cur.pc / 760 : 1, hl: S.ear === 'noise' ? S.hl : 'ok', red: ba ? smooth(-cur.d, 25, 110) : S.ear === 'noise' && S.hl === 'cond' ? 0.5 : 0, jit: wall, dark: isDark() });
    setLabel(HAIRL, S.ear === 'noise' && (S.hl === 'noise' || S.hl === 'age') ? 'Dead hair cells' : 'Hair cells', '');
    const o = V(COCH.x + 0.27, COCH.y + 0.2, 0.12); if (EARO && S.ear === 'noise' && S.hl !== 'ok') { const u = 1 - R.place(S.hl === 'age' ? 9000 : 4000); o.copy(EARO.spir(u)); } HAIRL.get = () => o;
  } else {
    const r = gRun(); cur = R.at(r, S.t); placeG(r, gKey, cur); if (S.play) { S.tb += dt * cur.hr / 60; flowT += dt * 1.6; }
    const a = S.rec ? 70 * DEG : 0; setPilot(S.tb, flowT, { G: cur.G, Ps: cur.ph, up: V(Math.sin(a), Math.cos(a), 0), gx: 1, amp: 0.3, supply: smooth(cur.pe, 5, 60), red: cur.red }); setLabel(GL, 'Load', (cur.G < 0 ? '−' : '') + f1(Math.abs(cur.G)) + ' G, to the ' + (cur.G < 0 ? 'head' : S.rec ? 'back' : 'feet'));
    heartS.scale.setScalar(0.105);
    const pp = ((S.tb % 1) + 1) % 1; HU.uV.value = R.vent(pp); HU.uA.value = 0; HU.uIsch.value = 0; HU.uDead.value = 0;
  }
}
let last = performance.now(), lastUi = 0;
function panels(now) {
  if (now - lastPanel < 200) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden; outs();
  if (vis('heart') && !$('#beatBox').hidden) drawBeat($('#wigCv')); if (vis('blood') && S.mode === 'blood') drawSat($('#satCv')); if (vis('ear') && S.mode === 'ear') { if (S.ear === 'noise') drawAud($('#audCv')); if (S.ear === 'baro') drawBaro($('#barCv')); } if (vis('g') && S.mode === 'g') { drawG($('#gCv')); drawSee($('#seeCv')); }
}
function frame(now, dt) {
  if (S.play && runT() > 0) { S.t = Math.min(runT(), S.t + dt * speed()); if (S.t >= runT()) { S.play = false; syncUi(); } }
  place(dt);
  if (S.mode === 'g' && S.view === 'eyes') eyesCam();
  else if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); }
  else controls.update();
  if (now - lastUi > 150 || uiDirty) {
    lastUi = now; uiDirty = false; const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; }
    const k = S.mode === 'heart' || S.mode === 'body' ? drawBeat : S.mode === 'g' && S.view !== 'eyes' ? drawSee : S.mode === 'ear' && S.ear === 'noise' ? drawAud : S.mode === 'ear' && S.ear === 'baro' ? drawBaro : null; hudCv.hidden = !k; if (k) k(hudCv, true);
    setOut('#tOut', fmtT(S.t)); if (document.activeElement !== tSl) tSl.value = S.t;
  }
  overlay(); renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { S.play = true; if (n === 'heart' && !heartMode()) setMode('body'); else if (n === 'blood' && S.mode !== 'blood') setMode('blood', 0); else if (n === 'ear' && S.mode !== 'ear') setMode('ear', 0); else if (n === 'g' && S.mode !== 'g') setMode('g', 0); syncUi(); }, onLayout: resize });
resize(); if (S.mode === 'body') setMode('body', 0, 'all'); go('all', true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.BODY3D = { S, R, act, go, setMode, setTime, syncUi, camera, controls, LESSONS, scene, renderer, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e4; lastUi = lastPanel = 0; frame(n, dt || 0); } };
