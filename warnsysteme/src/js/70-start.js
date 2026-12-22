// Start: Teile und Kameras, Beschriftungen, Ansage, Menü, Bedienung im Cockpit, Grösse, Bildschleife.
let uiDirty = true;
function setOut(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }

/* ---------- Teile und Kameras ---------- */
const VIEWS = {
  fly: [['seat', "Captain's seat", 'Seat'], ['lights', 'Warning lights', 'Lights'], ['ewd', 'E/WD', 'E/WD'], ['pfd', 'PFD', 'PFD'], ['ecp', 'ECAM panel', 'Keys'], ['lev', 'Levers', 'Levers'], ['out', 'Outside', 'Out'], ['vane', 'AoA vane', 'Vane'], ['path', 'Signal path', 'Path']],
  phase: [['board', 'Flight path', 'Path'], ['out', 'Outside', 'Out'], ['seat', "Captain's seat", 'Seat'], ['ewd', 'E/WD', 'E/WD']],
  bench: [['flapper', 'Flapper switch', 'Flapper'], ['shaker', 'Stick shaker', 'Shaker']],
};
const isFix = v => ['seat', 'lights', 'ewd', 'pfd', 'ecp', 'lev', 'vane', 'path'].includes(v || S.view);   // Kamera sitzt im Flugzeug
const phone = () => matchMedia('(max-width:820px)').matches;
function setMode(m, view) {
  if (S.mode === 'phase' && m !== 'phase') { st = null; } const ch = S.mode !== m; S.mode = m; buildViews();
  if (m === 'phase' && ch) { phInjMarks(); phSeek(FLIGHT.start(2)); S.play = true; } if (m === 'fly' && !st) start(S.scn, S.opt); if (m === 'bench') HIST.length = 0;
  const L = VIEWS[m]; go(view && L.some(x => x[0] === view) ? view : L.some(x => x[0] === S.view) ? S.view : L[0][0]);
}
function buildViews() {
  const sg = $('#camSeg'); if (sg._k === S.mode) return; sg._k = S.mode;
  sg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
function camPose(id) {
  const ph = phone(), a = camera.aspect, f = Math.max(ph ? 1.05 : 1, 1.3 / Math.max(0.5, a)), far = (t, c) => ({ t, p: t.clone().add(c.clone().sub(t).multiplyScalar(f)) });
  const face = (q, d, up) => ({ t: q.p.clone(), p: q.p.clone().addScaledVector(q.n, d * f).add(V(0, up || 0, 0)) });
  if (S.mode === 'bench') return id === 'shaker' ? far(V(4.5, -0.35, 0), V(4.8, 0.5, 5.7)) : far(V(-4.85, -0.05, 0), V(-5.4, 0.35, 4.3));
  if (id === 'board') return far(V(0, 1250, 0), V(-900, 3100, 10300));
  if (id === 'seat') { const t = AN.mwL.p.clone().lerp(AN.ewd.p, 0.5).add(V(0, 0, ph ? 0.04 : 0)); return { t, p: PW(ph ? 3.75 : 3.6, 4.88, -0.42) }; }
  if (id === 'lights') return face({ p: AN.mwL.p.clone().add(V(0, 0, 0.05)), n: AN.mwL.n }, 0.3, 0.03);
  if (id === 'ewd') { const c = AN.ewd.p.clone().lerp(AN.sd.p, 0.5); return { t: c, p: c.clone().addScaledVector(AN.ewd.n, 0.56 * f).add(V(0, 0.03, 0)) }; }
  if (id === 'pfd') return face(AN.pfdL, 0.3, 0.012);
  if (id === 'ecp') return { t: AN.ecp.p.clone(), p: AN.ecp.p.clone().add(V(-0.24 * f, 0.42 * f, 0)) };
  if (id === 'lev') return { t: AN.lev.p.clone().add(V(-0.05, 0.03, 0)), p: AN.lev.p.clone().add(V(-0.52 * f, 0.55 * f, -0.12)) };
  if (id === 'vane') { const c = VANE.pos.clone().sub(CG); return { t: c.clone().add(V(-0.12, 0.05, 0)), p: c.clone().add(V(-0.02, 0.1, -1.25 * f)) }; }
  if (id === 'path') return { t: PW(4.6, 3.35, 0), p: PW(3.6, 4.4, -7.4 * f) };
  return S.mode === 'fly' && S.scn === 'to' ? far(V(-2, 2.5, 0), V(-58, 13, -38)) : far(V(0, 1, 0), V(-62, 15, -46));
}
// Bild verschieben: Hauptsache links neben der Tafel
const SH = { seat: [0.13, 0.03], lights: [0.1, -0.02], ewd: [0.13, 0.05], pfd: [0.13, -0.02], ecp: [0, -0.12], lev: [0.1, 0], out: [0.08, 0], vane: [0.1, -0.02], path: [-0.02, 0], board: [0, -0.1], flapper: [0, -0.02], shaker: [0, -0.05] };
const SHP = { seat: [0.1, 0], lights: [0.16, 0], ewd: [0.19, -0.02], pfd: [0.19, -0.04], ecp: [0.17, -0.04], lev: [0.14, -0.03], out: [0.12, -0.05], vane: [0.14, -0.04], path: [0.0, -0.12], board: [0, -0.1], flapper: [0, -0.06], shaker: [0, -0.08] };
let shX = 0, shY = 0;
function shiftView(dt) { const q = (phone() ? SHP : SH)[S.view] || [0, 0], e = dt ? 1 - Math.exp(-dt / 0.22) : 1; shX += (q[0] - shX) * e; shY += (q[1] - shY) * e; const w = stage.clientWidth, h = stage.clientHeight; if (w && h) camera.setViewOffset(w, h, shX * w, shY * h, w, h); }
let tw = null, camFix = null;
const _iv = new T.Matrix4();
function go(id, instant) {
  if (!VIEWS[S.mode].some(x => x[0] === id)) return; S.view = id; const c = camPose(id), fx = isFix(id) && S.mode !== 'bench', bd = id === 'board';
  // Wechsel zwischen Flugzeug- und Weltrahmen: Kamera umrechnen, damit die Fahrt nicht springt
  if (camFix !== null && fx !== camFix) { ACP.updateMatrixWorld(true); const m = fx ? _iv.copy(ACP.matrixWorld).invert() : ACP.matrixWorld; camera.position.applyMatrix4(m); controls.target.applyMatrix4(m); } camFix = fx;
  const cut = instant || bd || S._bd || matchMedia('(prefers-reduced-motion: reduce)').matches || camera.position.distanceTo(c.p) > 400; S._bd = bd;
  controls.minDistance = bd ? 1500 : S.mode === 'bench' ? 1.5 : fx ? (id === 'path' ? 2 : 0.08) : 26; controls.maxDistance = bd ? 16000 : S.mode === 'bench' ? 11 : fx ? (id === 'path' ? 16 : id === 'vane' ? 4 : 1.6) : 500;
  camera.near = bd ? 60 : S.mode === 'bench' ? 0.1 : fx ? (id === 'path' ? 0.3 : 0.025) : 1.2; camera.updateProjectionMatrix();
  setSkin(id === 'path' ? 0.24 : 1); xray(id === 'path'); CKBULK.forEach(o => { o.visible = !fx; }); PSEAT.forEach(o => { o.visible = !fx; });
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); if (LES) LES.refresh(); lastScr = lastSlow = 0; uiDirty = true;
  if (cut) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); shiftView(0); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 };
}

/* ---------- Welt stellen ---------- */
// Schatten des Flugzeugs am Boden (weiche Silhouette), schwächer mit der Höhe
const SHA = (() => { const c = canvasTex(256, 256), g = c.g; g.filter = 'blur(5px)'; g.fillStyle = '#000'; g.beginPath(); g.ellipse(128, 128, 118, 11, 0, 0, TAU); g.fill(); for (const q of [-1, 1]) { g.beginPath(); g.moveTo(150, 128); g.lineTo(106, 128 + q * 100); g.lineTo(96, 128 + q * 100); g.lineTo(112, 128); g.fill(); g.beginPath(); g.moveTo(32, 128); g.lineTo(14, 128 + q * 34); g.lineTo(8, 128 + q * 34); g.lineTo(14, 128); g.fill(); } const m = new T.Mesh(new T.PlaneGeometry(47, 47).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: c.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -16 })); m.renderOrder = -1; scene.add(m); return m; })();
function placeShadow() { const h = WPOS.y - 3.62; SHA.visible = h < 260 && !isDark() && S.view !== 'path'; SHA.position.set(-SUN.x / SUN.y * h, 0.12 - WPOS.y, -SUN.z / SUN.y * h); SHA.material.opacity = 0.55 * Math.exp(-h / 90); }
function placeAll(now, dt) {
  SHA.visible = false;
  const bench = S.mode === 'bench', bd = S.view === 'board'; BEN.visible = bench; ACP.visible = !bench; PB.visible = bd; ground.visible = !bench && S.view !== 'path'; CU.show(!bench && !bd && S.view !== 'path');
  if (bench) { ACP.scale.setScalar(1); APT.visible = false; FLAPB.set(S.al, S.t); SHK.set(S.al, S.t, dt); WPOS.set(0, 60, 0); skyU.uHigh.value = 0.1; return; }
  const s = st; placePlane(s, now); const cf = CF[s.conf]; VANE.set(clamp(s.a, -3, 24), cf.sw, S.view === 'vane');
  if (bd) { const p = phNow(); ACP.scale.setScalar(13); ACP.position.copy(PBP(phT, p.h)).add(V(0, 45, 0)); WPOS.set(4000, 0, 0); placeWorld(false); return; }
  ACP.scale.setScalar(1); ACP.position.set(0, 0, 0); WPOS.set(s.x, s.h * FT + 3.62, 0);
  if (S.mode === 'phase') { RWX = s.x < 12000 ? 0 : FLIGHT.x2; placeWorld(true); } else { RWX = s.rwx || 0; placeWorld(s.rwx !== undefined); } placeShadow();
  if (AVI.visible) { const L = shown(FW), hi = L.some(k => AL[k].l === 3), md = L.some(k => AL[k].l < 3); WAYS.tick(dt, { red: hi, amber: md, out: hi || md, link: 1 }); }
}

/* ---------- Beschriftungen (Anker im Flugzeug: Punkt im Rahmen von ACP) ---------- */
const _w = V(0, 0, 0), inA = (p, dy) => () => _w.copy(p).add(V(0, dy || 0, 0)).applyMatrix4(ACP.matrixWorld), inV = (...v) => () => v.includes(S.view) && S.mode !== 'bench', pA = q => q.clone().sub(CG);
label('Master lights', 'red and amber', '#ff4d55', inA(AN.mwL.p, 0.045), inV('seat'), 1); label('E/WD', 'messages', '#ffb020', inA(AN.ewd.p, 0.06), inV('seat'), 2); label('PFD', '', '#3ce46c', inA(AN.pfdL.p, 0.06), inV('seat'), 4);
label('Flap lever', '', '#ff9f1c', inA(AN.flap.p, 0.12), inV('seat', 'lev'), 1); label('Speed brake lever', '', '#ff9f1c', inA(AN.sbr.p, 0.12), inV('lev'), 2); label('Trim wheel', '', '#ff9f1c', inA(AN.trim.p, 0.08), inV('lev'), 3);
label('Gear lever', '', '#ff9f1c', () => _w.setFromMatrixPosition(AK.mov.gearLever[0].matrixWorld).add(V(0, 0.03, 0)), inV('seat'), 2);
label('MASTER WARN', 'press: sound off', '#ff4d55', inA(fromM(AK.gsfMatrix(-640, 26, 0)).p, 0.002), inV('lights'), 1); label('MASTER CAUT', 'press: light off', '#ffb020', inA(fromM(AK.gsfMatrix(-606, 104, 0)).p, -0.002), inV('lights'), 2);
for (const [k, n] of [['to', 'T.O CONFIG'], ['emer', 'EMER CANC'], ['clr', 'CLR'], ['sts', 'STS'], ['rcl', 'RCL']]) { const q = ECPK[k]; label(n, '', '#7fe3ff', inA(fromM(AK.pedMatrix(q[0], q[1] - 9, 0.006)).p, 0), inV('ecp'), k === 'to' ? 1 : 2); }
label('Fuselage axis', '', '#ffffff', inA(VANE.axP, -0.03), inV('vane'), 3); label('Warning angle', '', '#ff3b47', inA(VANE.limP, 0.0), inV('vane'), 1); label('Airflow', '', '#5aa9ff', inA(pA(VANE.pos).add(V(0.2, -0.25, -0.05)), 0), inV('vane'), 2);
label('FWC 1', 'decides', '#ff4d55', inA(pA(BOX.fwc1.p), 0.2), inV('path'), 1); label('SDAC 1', 'collects amber data', '#ffb020', inA(pA(BOX.sdac1.p), 0.2), inV('path'), 2); label('Master lights', '', '#ff4d55', inA(AN.mwL.p, 0.08), inV('path'), 3); label('E/WD', 'text', '#7fe3ff', inA(AN.ewd.p, 0.02), inV('path'), 5); label('Loudspeaker', '', '#7fe3ff', inA(AN.spk.p, -0.12), inV('path'), 4); label('AoA vane', '', '#ff9f1c', inA(pA(VANE.pos), -0.1), inV('path'), 6);
const inB = v => () => S.mode === 'bench' && S.view === v;
label('Stagnation point', 'air splits here', '#ff3b47', () => _w.copy(FLAPB.P.stag).add(V(-0.42, 0.34, 0)), inB('flapper'), 1); label('Tab', 'lifts the switch', '#ff9f1c', () => _w.copy(FLAPB.P.tab).add(V(-0.05, -0.46, 0)), inB('flapper'), 2); label('Horn', '', '#8c9cab', () => FLAPB.P.horn, inB('flapper'), 3);
label('AoA vane', '', '#ff9f1c', () => SHK.P.vane, inB('shaker'), 2); label('Stick shaker', 'unbalanced motor', '#ff9f1c', () => SHK.P.mot, inB('shaker'), 1); label('Computer', '', '#ff4d55', () => SHK.P.pc, inB('shaker'), 4); label('Stick pusher', '', '#2f5d9a', () => SHK.P.pu, inB('shaker'), 3);
PHS.forEach(q => { const o = label(String(q.ph), '', PCOL(q.ph), () => _w.copy(q.mid).add(V(0, 60, 0)), () => S.mode === 'phase' && S.view === 'board', 1); o.d.classList.add('ph'); o.d.setAttribute('data-ar-keep', ''); });
const LMK = [label('Fault', '', '#ffb020', () => _w.copy(MK0.position).add(V(0, 120, 0)), () => S.mode === 'phase' && S.view === 'board' && !!S.inj, 0), label('Shown', '', '#ff8a00', () => _w.copy(MK1.position).add(V(0, 120, 0)), () => S.mode === 'phase' && S.view === 'board' && MK1.visible && !!S.inj, 0)]; LMK.forEach(o => o.d.setAttribute('data-ar-keep', ''));

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function callOf(now) {
  const tp = (shown(FW)[0] || '') + S.scn + S.mode; if (msg && msgK === null) msgK = tp; if (msg && msgK !== tp) msg = ''; if (msg && now - msgT < 4200) return ['blue', '', msg]; const s = st;
  if (S.mode === 'bench') { const a = S.al, t = 'Angle of attack ' + f1(a) + '°'; if (S.view === 'flapper') return a >= BSW ? ['red', 'Warning', t + ' · switch closed'] : ['green', 'Quiet', t + ' · switch open']; return a >= BPU ? ['red', 'Pusher', t + ' · pusher acts'] : a >= BSH ? ['amber', 'Shaker', t + ' · stick shakes'] : ['green', 'Quiet', t]; }
  if (S.mode === 'phase') { const p = phNow(); if (p.ph !== callEl._ph) { callEl._ph = p.ph; uiDirty = true; } return [INHP(p.ph) ? 'violet' : 'blue', '', 'Phase ' + p.ph + (p.ph === 5 || p.ph === 7 ? '' : ' · ' + PH[p.ph].n) + (p.ph === 6 || p.ph === 5 || p.ph === 7 ? ' · ' + fmt(p.h / 10) * 10 + ' ft'.replace('NaN', '') : '')]; }
  if (s.end) return [s.good ? 'green' : 'red', '', s.end]; const kt = Math.round(s.v) + ' kt', h = fmt(Math.round(s.h / 10) * 10) + ' ft', top = shown(FW)[0];
  if (S.scn === 'to') { if (s.gnd && s.thrC <= 0.8) return s.v > 1 ? ['blue', 'Stopping', kt] : FW.cfg ? ['red', 'Test', 'Not ready for take-off'] : ['blue', 'Runway 27', 'Thrust idle, holding']; return top ? ['red', top === 'stall' ? 'Stall' : 'Config', (AL[top].ttl2 ? AL[top].n : AL[top].n) + ' · ' + kt] : s.opt === 1 ? null : [S.opt.dead ? 'amber' : 'green', S.opt.dead ? 'Silent' : 'Take-off', (S.opt.dead ? 'Flaps up, no warning · ' : '') + kt]; }
  if (S.scn === 'over') return [FW.act.over ? 'red' : s.v > limV(s) ? 'amber' : 'green', FW.act.over ? 'Overspeed' : 'Speed', kt + ' · limit ' + Math.round(limV(s))];
  if (S.scn === 'stall' || S.scn === 'stalln') { const c = CF[s.conf]; return s.a > c.st - 0.2 ? ['red', 'Stall', 'AoA ' + f1(s.a) + '° · the wing is stalled'] : FW.act.stall ? ['red', 'Stall warning', 'AoA ' + f1(s.a) + '° · ' + kt] : s.afl ? ['green', 'Protection', 'AoA held at ' + f1(s.a) + '° · full thrust'] : ['green', s.law === 'normal' ? 'Normal law' : 'Alternate law', 'AoA ' + f1(s.a) + '° · ' + kt]; }
  if (S.scn === 'gear') return s.ga ? ['amber', 'Go-around', h] : [FW.act.gear ? 'red' : 'green', s.gp > 0.98 ? 'Gear down' : s.gear ? 'Gear moving' : 'Gear up', s.gnd ? kt : h + ' above ground'];
  if (S.scn === 'alt') { const k = FW.alt.st; return k === 'dev' || k === 'lost' ? ['amber', 'Deviation', h + ' · selected 6,000 ft'] : k === 'near' ? ['amber', 'Approaching', h + ' · selected 6,000 ft'] : ['green', 'Climb', h + ' · selected 6,000 ft']; }
  if (S.scn === 'cab' && s.cabA) return [s.f.cab ? 'red' : s.low ? 'green' : 'amber', 'Cabin altitude', fmt(Math.round(s.cabA / 100) * 100) + ' ft' + (s.mode === 'gam' ? ' · descending through ' + h : '')];
  if (S.scn === 'prio') { const n = shown(FW).length; return !n ? ['green', '', 'No alert'] : [AL[top].l === 3 ? 'red' : 'amber', n > 1 ? n + ' alerts' : AL[top].l === 3 ? 'Warning' : AL[top].l === 2 ? 'Caution' : 'Advisory', (n > 1 ? 'Heard: ' : '') + AL[top].n]; }
  return top ? [AL[top].l === 3 ? 'red' : 'amber', AL[top].l === 3 ? 'Warning' : AL[top].l === 2 ? 'Caution' : 'Advisory', AL[top].n] : ['green', '', s.fireOut ? 'The fire is out' : 'No alert · ' + kt];
}
function updCall(now) { const k = callOf(now), q = k ? k.join('|') : ''; if (callEl._k === q) return; callEl._k = q; callEl.className = k ? 'on ' + k[0] : ''; callEl.innerHTML = k ? (k[1] ? `<small>${k[1]}</small>` : '') + `<b>${esc(k[2])}</b>` : ''; }

/* ---------- Menü ---------- */
const btn = ([c, n]) => `<button type="button" class="btn" data-act="${c}">${n}</button>`;
$('#scnPick').innerHTML = FLYLIST.map(k => `<button type="button" data-act="scn:${k}">${SCN[k].n}<small>${SCN[k].s}</small></button>`).join('') + '<button type="button" data-act="a:8" class="wide">Stall sensors on the bench<small>Flapper switch, stick shaker and pusher</small></button>';
const LVS = [['conf', 'Flaps', [[0, '0'], [2, '1+F'], [3, '2'], [4, '3'], [5, 'FULL']]], ['sb', 'Speed brake', [[0, 'In'], [1, 'Out']]], ['trim', 'Pitch trim', [[-3, 'Too far down'], [1, 'In range'], [5, 'Too far up']]], ['park', 'Parking brake', [[0, 'Off'], [1, 'On']]]];
$('#levBox').innerHTML = LVS.map(([k, n, o]) => `<h3 class="ar-h3">${n}</h3><div class="ar-seg sm" role="group" aria-label="${n}">${o.map(([v, t]) => `<button type="button" data-act="do:${k}=${v}">${t}</button>`).join('')}</div>`).join('');
const PRL = ['stall', 'wind', 'terr', 'tcas', 'fire', 'gear', 'cab', 'apoff', 'hyd', 'gen', 'bleed', 'dmc'];
$('#prPick').innerHTML = PRL.map(k => `<button type="button" class="l${AL[k].l}" data-act="al:${k}">${AL[k].n}</button>`).join('');
const INJ = ['fire', 'hyd', 'gen', 'bleed', 'dmc']; let injId = 'gen';
$('#injPick').innerHTML = INJ.map(k => `<button type="button" class="l${AL[k].l}" data-i="${k}">${AL[k].n}</button>`).join('');
$('#phGrid').innerHTML = PHS.map(q => `<button type="button" data-p="${q.ph}" class="${INHP(q.ph) ? 'inh' : ''}"><b>${q.ph}</b><span>${PH[q.ph].n}<small>${PH[q.ph].s}</small></span></button>`).join('');
$$('#injPick [data-i]').forEach(b => b.addEventListener('click', () => { injId = b.dataset.i; act('inj:' + injId + '@' + (S.inj ? S.inj.ph : phNow().ph)); })); $$('#phGrid [data-p]').forEach(b => b.addEventListener('click', () => act('inj:' + injId + '@' + b.dataset.p)));
$('.ar-side').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) act(b.dataset.act); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.mode === 'fly' && st.end) start(S.scn, S.opt); else if (!S.play && S.mode === 'phase' && phT >= FLIGHT.T) phSeek(0); S.play = !S.play || S.mode === 'fly' && S.t === 0; syncUi(); }
function restart() { if (S.mode === 'phase') { phSeek(S.inj ? Math.max(0, S.inj.t - 7) : 0); S.play = true; } else if (S.mode === 'bench') { S.alT = 5; S.play = true; } else if (S.opt.dead) act('dead:1'); else { const f = S.scn === 'prio' ? st.f : null; start(S.scn, S.opt); if (f) st.f = f; } syncUi(); }
function setSound(on) { S.sound = on; if (on) { AUD.on(); try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {} } else AUD.stop(); syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', restart); $('#slowBtn').addEventListener('click', () => { S.slow = S.slow === 1 ? 0.5 : 1; syncUi(); }); $('#sndBtn').addEventListener('click', () => setSound(!S.sound));
const tSl = $('#tSl'); tSl.addEventListener('input', () => { if (S.mode === 'phase') { phSeek(+tSl.value); S.play = false; syncUi(); } else { S.alT = S.al = +tSl.value; S.play = true; uiDirty = true; } });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  $$('.ar-side [data-act]').forEach(b => { if (!b.closest('#lessons') && !/^(key|do:next)/.test(b.dataset.act)) b.setAttribute('aria-pressed', isAct(b.dataset.act)); });
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#slowBtn').textContent = S.slow === 1 ? '1×' : '½×'; $('#slowBtn').setAttribute('aria-pressed', S.slow !== 1);
  const sb = $('#sndBtn'); sb.setAttribute('aria-pressed', S.sound); sb.setAttribute('aria-label', S.sound ? 'Sound on' : 'Sound off'); sb.title = S.sound ? 'Sound is on' : 'Sound is off';
  sb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/>' + (S.sound ? '<path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="1.8"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8"/>') + '</svg>';
  $('#timebar').dataset.m = S.mode; tSl.hidden = S.mode === 'fly'; if (S.mode === 'phase') { tSl.min = 0; tSl.max = Math.floor(FLIGHT.T); tSl.step = 1; tSl.setAttribute('aria-label', 'Time of the flight'); } else { tSl.min = 2; tSl.max = 17; tSl.step = 0.1; tSl.setAttribute('aria-label', 'Angle of attack'); }
  if (S.mode === 'fly') { const A = SCN[S.scn].acts; setOut('#scnActs', S.scn === 'to' || S.scn === 'prio' ? '' : A.map(btn).join('')); $('#scnActsH').hidden = S.scn === 'to' || S.scn === 'prio'; }
  if (LES) LES.refresh(); uiDirty = true;
}
let lastPanel = 0;
function panels(now) {
  if (now - lastPanel < 220) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden;
  if (vis('fly')) drawChart($('#chartCv'));
  if (vis('to') && S.scn === 'to') { const bad = [!FLAPOK(st.conf) && 'flaps', st.sb && 'speed brake', !TRIMOK(st.trim) && 'trim', st.park && 'parking brake'].filter(Boolean), v = $('#toOut'), on = shown(FW).filter(k => AL[k].cfg); v.style.setProperty('--c', on.length ? '#e0364b' : bad.length ? '#d48806' : '#16a34a'); setOut(v, on.length ? '<b>Warning</b>' + on.map(k => AL[k].n).join('. ') + '.' : bad.length ? '<b>Not ready, but still silent</b>Wrong: ' + bad.join(', ') + '. Press T.O CONFIG or set the thrust.' : FW.cfgOk ? '<b>T.O CONFIG NORMAL</b>The test found nothing.' : '<b>Everything is set</b>The aircraft is ready for take-off.'); }
  if (vis('prio') && S.scn === 'prio') { const L = shown(FW); setOut('#prOut', L.length ? L.map((k, i) => `<li class="l${AL[k].l}${FW.src === k ? ' now' : ''}"><i>${i + 1}</i><b>${AL[k].n}</b><span>${FW.src === k ? 'Heard now: ' + SND[FW.snd].n : AL[k].l === 1 ? 'No sound' : FW.act[k].sil ? 'Silenced' : AL[k].l === 3 ? 'Waits' : FW.chime.includes(k) ? 'Chime waits' : 'Chime is over'}</span></li>`).join('') : '<li class="none">Nothing is active. Switch on two or more alerts.</li>'); }
  if (vis('phase') && S.mode === 'phase') { const p = phNow().ph; $$('#phGrid [data-p]').forEach(b => { b.classList.toggle('now', +b.dataset.p === p); b.setAttribute('aria-pressed', !!S.inj && S.inj.ph === +b.dataset.p); }); $$('#injPick [data-i]').forEach(b => b.setAttribute('aria-pressed', injId === b.dataset.i)); const w = injShow(), v = $('#phOut'); v.style.setProperty('--c', !S.inj || !w ? '#8c9cab' : w.ph === S.inj.ph ? '#16a34a' : '#d48806'); setOut(v, !S.inj ? '<b>No fault yet</b>Tap a phase: the fault happens there.' : !w ? '<b>Not shown</b>' : w.ph === S.inj.ph ? `<b>Shown at once</b>${AL[S.inj.id].n} in phase ${S.inj.ph} is not inhibited.` : `<b>Held back until phase ${w.ph}</b>${AL[S.inj.id].n} happens in phase ${S.inj.ph}, and the message appears ${Math.round(w.t - S.inj.t)} s later.`); }
}
/* ---------- Diagramme ---------- */
function drawChart(c) {
  const r = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = 210; if (!w) return; if (c.width !== Math.round(w * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); c.style.height = h + 'px'; }
  const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); const x0 = 40, x1 = w - 12, y0 = h - 30, y1 = 14, s = st, live = S.mode === 'fly';
  const ax = (a, b, c0, d) => ({ X: v => x0 + (v - a) / (b - a) * (x1 - x0), Y: v => y0 - (v - c0) / (d - c0) * (y0 - y1) }), txt = (t, x, y, col, al, b) => { g.fillStyle = col || TH.muted; g.font = (b ? '700 ' : '500 ') + '11px ' + FONT; g.textAlign = al || 'center'; g.fillText(t, x, y); }, line = (P_, col, lw, da) => { g.strokeStyle = col; g.lineWidth = lw || 2; g.setLineDash(da || []); g.beginPath(); P_.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.setLineDash([]); }, dot = (x, y, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
  if (S.chart === 'cl') {
    const A = ax(-2, 20, 0, 2.6), cf = CF[live ? s.conf : 0]; for (let v = 0; v <= 2.5; v += 0.5) { line([[x0, A.Y(v)], [x1, A.Y(v)]], TH.grid, 1); txt(v.toFixed(1), x0 - 6, A.Y(v) + 4, 0, 'right'); } for (let v = 0; v <= 20; v += 5) txt(v + '°', A.X(v), y0 + 15);
    g.fillStyle = 'rgba(224,54,75,.12)'; g.fillRect(A.X(cf.sw), y1, A.X(cf.st) - A.X(cf.sw), y0 - y1); line([[A.X(cf.sw), y1], [A.X(cf.sw), y0]], '#e0364b', 2); line([[A.X(cf.st), y1], [A.X(cf.st), y0]], TH.muted, 1.5, [5, 4]);
    const P_ = []; for (let v = -2; v <= 20; v += 0.25) P_.push([A.X(v), A.Y(clOf(cf, v * DEG))]); line(P_, '#1d6fe0', 3); txt('warning ' + f1(cf.sw) + '°', A.X(cf.sw) - 5, y1 + 10, '#e0364b', 'right', 1); txt('stall ' + f1(cf.st) + '°', A.X(cf.st) + 5, y1 + 10, TH.ink, 'left', 1); txt('Angle of attack', (x0 + x1) / 2, h - 2); g.save(); g.translate(10, (y0 + y1) / 2); g.rotate(-Math.PI / 2); txt('Lift coefficient', 0, 0); g.restore(); if (live && !s.gnd) dot(A.X(clamp(s.a, -2, 20)), A.Y(clOf(cf, s.a * DEG)), '#ff8a1d');
  } else {
    const A = ax(200, 400, 0, 40), X = crossover(); for (let v = 0; v <= 40; v += 10) { line([[x0, A.Y(v)], [x1, A.Y(v)]], TH.grid, 1); txt(v ? 'FL' + v * 10 : '0', x0 - 5, A.Y(v) + 4, 0, 'right'); } for (let v = 200; v <= 400; v += 50) txt(v + '', A.X(v), y0 + 15);
    const P_ = []; for (let a = 0; a <= 40000; a += 500) P_.push([A.X(vmoAt(a)), A.Y(a / 1000)]); g.fillStyle = 'rgba(224,54,75,.12)'; g.beginPath(); P_.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.lineTo(x1, y1); g.lineTo(x1, y0); g.fill(); line(P_, '#e0364b', 3); txt('VMO 350 kt', A.X(350) - 6, A.Y(8), '#e0364b', 'right', 1); txt('MMO 0.82', A.X(275) - 12, A.Y(35), '#e0364b', 'right', 1); line([[x0, A.Y(X / 1000)], [x1, A.Y(X / 1000)]], TH.muted, 1.2, [5, 4]); txt('crossover ' + fmt(Math.round(X / 100) * 100) + ' ft', x0 + 4, A.Y(X / 1000) - 5, TH.ink, 'left'); txt('Calibrated airspeed (kt)', (x0 + x1) / 2, h - 2); if (live && !s.gnd) dot(A.X(clamp(s.v, 200, 400)), A.Y(clamp(s.h / 1000, 0, 40)), '#1d6fe0');
  }
}
$('#specs').innerHTML = [['VMO + 4 kt', 'Overspeed warning here'], ['VMO + 6 kt', 'Latest by the rules'], ['5 kt or 5 %', 'Stall warning before the stall'], ['750 ft', 'Gear not down, first check'], ['750 · 250 ft', 'Altitude alert, near · away'], ['1,500 ft', 'End of T.O INHIBIT'], ['800 ft to 80 kt', 'LDG INHIBIT'], ['3 s', 'Hold RCL for cancelled cautions']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Tasten im Bild antippen ---------- */
function camIn(fn) { if (!camFix) return fn(); const p = camera.position.clone(), q = camera.quaternion.clone(); camera.position.applyMatrix4(ACP.matrixWorld); camera.quaternion.premultiply(ACP.quaternion); camera.updateMatrixWorld(true); const r = fn(); camera.position.copy(p); camera.quaternion.copy(q); return r; }
const hitAt = e => { if (S.mode === 'bench' || !camFix || S.view === 'path' || S.view === 'vane') return ''; const b = cv.getBoundingClientRect(); return camIn(() => pickAt((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2)); };
let pd = null, hovT = 0; cv.addEventListener('pointerdown', e => { pd = [e.clientX, e.clientY, performance.now()]; });
cv.addEventListener('pointerup', e => {
  if (!pd || Math.hypot(e.clientX - pd[0], e.clientY - pd[1]) > 7) return; const long = performance.now() - pd[2] > 1200, k = hitAt(e); if (!k) return;
  if (k === 'rcl') { key(long ? 'rclh' : 'rcl'); return; } if (['mw', 'mc', 'to', 'emer', 'clr', 'sts'].includes(k)) { key(k); return; }
  if (S.mode !== 'fly' || S.scn !== 'to') { say_('Levers work in the Take-off tab.'); return; }
  if (k === 'flap') act('do:conf=' + ({ 0: 2, 2: 3, 3: 4, 4: 5, 5: 0 }[st.conf])); else if (k === 'sbr') act('do:sb=' + (st.sb ? 0 : 1)); else if (k === 'park') act('do:park=' + (st.park ? 0 : 1)); else if (k === 'thr') act(st.thrC > 0.8 ? 'do:idle' : 'do:toga');
});
cv.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch' || performance.now() - hovT < 90) return; hovT = performance.now(); cv.style.cursor = hitAt(e) ? 'pointer' : ''; });

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); if (Math.abs(a0 - camera.aspect) > 0.12 && st) go(S.view, true); uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  advance(dt); placeAll(now, dt);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (!camFix && S.mode !== 'bench') { const m = (S.view === 'board' ? 60 : 1.6) - WPOS.y; if (camera.position.y < m) camera.position.y = m; } if (S.mode === 'bench' && camera.position.y < -1.4) camera.position.y = -1.4;
  shiftView(dt); ACP.updateMatrixWorld(true); if (S.mode !== 'bench') drawScreens(now);
  if (now - lastUi > 80 || uiDirty) { lastUi = now; uiDirty = false; updAlert(now); setOut('#tOut', S.mode === 'bench' ? f1(S.al) + '°' : S.mode === 'phase' ? Math.floor(phT / 60) + ':' + String(Math.floor(phT % 60)).padStart(2, '0') : Math.floor(S.t) + ' s'); if (document.activeElement !== tSl || S.play && S.mode === 'phase') { if (S.mode === 'phase') tSl.value = phT; else if (S.mode === 'bench') tSl.value = S.al; }
    const pb = $('#playBtn'); if (pb._p !== S.play) { pb._p = S.play; pb.innerHTML = S.play ? PAUSE_I : PLAY_I; } drawSnd(); if (LES && S._st !== stKey()) { S._st = stKey(); LES.refresh(); $$('.ar-side [data-act]').forEach(b => { if (!b.closest('#lessons') && !/^(key|do:next)/.test(b.dataset.act)) b.setAttribute('aria-pressed', isAct(b.dataset.act)); }); } }
  panels(now); camIn(() => { renderer.render(scene, camera); updLabels(); }); updCall(now); AUD.tick(S.play ? curSnd() : '');
}
const stKey = () => S.mode + S.scn + (st ? [st.thrC > 0.8, st.gear, st.sb, st.conf].join() : '') + (S.mode === 'phase' ? phNow().ph : '');
function tick(now) { if (!window.__stop) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Los ---------- */
start('prio'); buildLessons(); applyTheme();
function onTab(n) {
  if (n === 'to' && (S.mode !== 'fly' || S.scn !== 'to')) { act('to:conf=0'); go('seat'); } else if (n === 'prio' && (S.mode !== 'fly' || S.scn !== 'prio')) { act('al:none'); act('al:stall+wind+terr+tcas'); go('seat'); }
  else if (n === 'phase' && S.mode !== 'phase') { setMode('phase', 'board'); phInject('gen', 4); } else if (n === 'fly' && (S.mode === 'phase' || S.mode === 'fly' && (S.scn === 'to' || S.scn === 'prio'))) { setMode('fly', 'pfd'); act('scn:over'); }
  if (st) syncUi();
}
buildViews(); go('seat', true); Rahmen.init({ onTab, onLayout: resize }); resize(); go('seat', true); st.f.fire = 1; fwcStep(FW, st, 0.001); syncUi();
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
