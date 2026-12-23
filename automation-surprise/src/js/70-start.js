// Start: Kameras (Bildausschnitt folgt beiden Flugzeugen), Beschriftungen, Ansage, Menü, Bedienung, Grösse, Bildschleife.
let uiDirty = true;
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function setOut(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }

/* ---------- Kameras ---------- */
const VN = { both: ['Both flights', 'Both'], side: ['From the side', 'Side'], top: ['From above', 'Above'], seat: ["Captain's seat", 'Seat'], pfd: ['PFD with FMA', 'PFD'], fcu: ['FCU', 'FCU'], nd: ['Navigation display', 'ND'], lev: ['Thrust levers', 'Levers'] };
const VIEWL = () => ['both', 'side', 'top', 'seat', 'pfd', 'fcu', 'nd', 'lev'].filter(v => S.mode === 'game' || (v !== 'lev' || ['ga', 'idle', 'ra', 'drop'].includes(S.scn)) && (v !== 'nd' || !['ga', 'idle', 'ra', 'mem', 'drop'].includes(S.scn)));
const isFix = v => ['seat', 'pfd', 'fcu', 'nd', 'lev'].includes(v || S.view);
const phone = () => matchMedia('(max-width:820px)').matches;
function buildViews() {
  const sg = $('#camSeg'), L = VIEWL(), k = L.join(); if (sg._k === k) return; sg._k = k;
  sg.innerHTML = L.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === S.view}"><span class="w">${VN[v][0]}</span><span class="s">${VN[v][1]}</span></button>`).join('');
  sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
function camPose(id) {
  const f = Math.max(phone() ? 1.05 : 1, 1.3 / Math.max(0.5, camera.aspect)), face = (q, d, up) => ({ t: q.p.clone(), p: q.p.clone().addScaledVector(q.n, d * f).add(V(0, up || 0, 0)) });
  if (id === 'seat') return { t: AN.pfdL.p.clone().lerp(AN.fcu.p, 0.55), p: PW(phone() ? 3.75 : 3.6, 4.88, -0.42) };
  if (id === 'pfd') return face(AN.pfdL, 0.31, 0.01); if (id === 'nd') return face(AN.ndL, 0.31, 0.01); if (id === 'fcu') return face(AN.fcu, 0.6, 0.03);
  return { t: AN.lev.p.clone().add(V(-0.05, 0.03, 0)), p: AN.lev.p.clone().add(V(-0.5 * f, 0.5 * f, -0.12)) };
}
// Richtung der Kamera vom Bildmittelpunkt aus (x = Kurs, z = rechts)
const DIR = { both: V(-0.80, 0.34, 0.66).normalize(), side: V(-0.10, 0.12, 1).normalize(), top: V(-0.34, 1, 0).normalize() };
const DOFF = V(-0.16, 0.34, 1).normalize(), dirOf = id => id === 'side' && SC[fl.id].off ? DOFF : DIR[id];
const FR = { t: V(0, 0, 0), d: 110 }, _bx = new T.Box3(), _bs = V(0, 0, 0), _bc = V(0, 0, 0);
// Ausschnitt: beide Flugzeuge, die Stelle der Trennung und (Blick voraus) der Aufschlagpunkt
function calcFr() {
  const s = fl.r, W = fl.W, a = camera.aspect, tan = Math.tan(camera.fov * DEG / 2), P0 = PT(s, W), g = ghostS(); _bx.makeEmpty(); const add = p => _bx.expandByPoint(_w.copy(p).sub(P0)); add(P0);
  const gh = ghostOn(); if (gh) add(PT(g, W));
  if (S.view !== 'both' && (gh || projOn()) || fl.id === 'rwy' || fl.id === 'lvl' && S.view === 'top') { const L = Math.hypot(s.x - fl.x0, s.z - fl.z0) + 1, gp = gh ? _w.copy(PT(g, W)).sub(P0).length() : 400 * KSC / 4, u = Math.min(0.85, (gp * (S.view === 'top' ? 1.6 : 2.2) + 60) / L); add(V(lerp(s.x, fl.x0, u), yOf(lerp(s.h, fl.h0, u), W), lerp(s.z, fl.z0, u))); }
  if (projOn() && trA.visible && HIS.ah) HIS.ah.forEach(p => add(p));
  _bx.getSize(_bs); _bx.getCenter(_bc); const side = S.view === 'side', top = S.view === 'top';
  const wd = side ? _bs.x + _bs.z * 0.3 : top ? _bs.z : _bs.length() * 0.8, hg = side ? _bs.y : top ? _bs.x * 0.95 : _bs.length() * 0.55;
  const base = (side ? 105 : top ? 130 : 92) * Math.max(1, 1.25 / a), d = Math.max(base, wd * (phone() ? 1.5 : 1.75) / (2 * tan * a), hg * (side ? 2.1 : top ? 2.3 : 3.0) / (2 * tan)) + (S.view === 'both' ? _bs.length() * 0.35 : 0);
  return { t: _bc, d };
}
const SH = { both: [0.13, -0.10], side: [0.08, -0.11], top: [0.10, -0.08], seat: [0.1, -0.06], pfd: [0.02, -0.06], nd: [0.02, -0.06], fcu: [0, -0.16], lev: [0.12, -0.2] };
const SHP = { both: [0.03, -0.15], side: [0.13, -0.15], top: [0.02, -0.17], seat: [0.05, -0.12], pfd: [0, -0.05], nd: [0, -0.12], fcu: [0, -0.1], lev: [0.05, -0.12] };
let shX = 0, shY = 0;
function shiftView(dt) { const q = (phone() ? SHP : SH)[S.view] || [0, 0], e = dt ? 1 - Math.exp(-dt / 0.22) : 1; shX += (q[0] - shX) * e; shY += (q[1] - shY) * e; const w = stage.clientWidth, h = stage.clientHeight; if (w && h) camera.setViewOffset(w, h, shX * w, shY * h, w, h); }
let tw = null, camFix = null, dirTw = null;
function go(id, instant) {
  if (!VIEWL().includes(id)) id = VIEWL()[0]; const was = S.view; S.view = id; stage.dataset.v = id; const fx = isFix(id); CKBULK.forEach(o => { o.visible = !fx; }); PSEAT.forEach(o => { o.visible = !fx; });
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); if (LES) LES.refresh(); lastScr = lastSlow = 0; uiDirty = true;
  const cut = instant || camFix !== fx || matchMedia('(prefers-reduced-motion: reduce)').matches; camFix = fx; tw = dirTw = null;
  if (fx) {
    const c = camPose(id); controls.minDistance = 0.08; controls.maxDistance = 1.6; camera.near = 0.025; camera.updateProjectionMatrix();
    if (cut) { camera.position.copy(c.p); controls.target.copy(c.t); shiftView(0); } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 }; return;
  }
  // Aussen: Ausschnitt rechnet calcFr laufend, hier nur die Blickrichtung
  if (cut || was === id) { const q = calcFr(); FR.t.copy(q.t); FR.d = q.d; controls.target.copy(FR.t); camera.position.copy(FR.t).addScaledVector(dirOf(id), FR.d); shiftView(0); S._cut = false; }
  else { controls.target.copy(FR.t); dirTw = { a: camera.position.clone().sub(FR.t).normalize(), b: dirOf(id), l: camera.position.distanceTo(FR.t) / FR.d, s: performance.now(), d: 900 }; }
}
const PSEAT = E.pickables.filter(o => o.userData.pid === 'pilotseat');
function follow(dt) {
  const q = calcFr(), e = S._cut || !dt ? 1 : 1 - Math.exp(-dt / 0.35), d0 = FR.d; _bs.copy(FR.t); if (S._cut) { S._cut = false; }
  FR.t.lerp(q.t, e); FR.d += (q.d - FR.d) * e; const o = camera.position.clone().sub(controls.target).multiplyScalar(FR.d / d0); controls.target.add(FR.t).sub(_bs);
  if (dirTw) { const u = clamp((performance.now() - dirTw.s) / dirTw.d, 0, 1), k = u * u * (3 - 2 * u); o.copy(dirTw.a).lerp(dirTw.b, k); if (o.lengthSq() < 0.02) o.copy(dirTw.b); o.normalize().multiplyScalar(FR.d * lerp(dirTw.l, 1, k)); controls.target.copy(FR.t); if (u >= 1) dirTw = null; }
  camera.position.copy(controls.target).add(o); controls.minDistance = FR.d * 0.22; controls.maxDistance = FR.d * 4; const n = clamp(FR.d * 0.02, 0.8, 60); if (Math.abs(camera.near - n) > n * 0.1) { camera.near = n; camera.updateProjectionMatrix(); }
}

/* ---------- Welt stellen ---------- */
const SHA = (() => { const c = canvasTex(256, 256), g = c.g; g.filter = 'blur(5px)'; g.fillStyle = '#000'; g.beginPath(); g.ellipse(128, 128, 118, 11, 0, 0, TAU); g.fill(); for (const q of [-1, 1]) { g.beginPath(); g.moveTo(150, 128); g.lineTo(106, 128 + q * 100); g.lineTo(96, 128 + q * 100); g.lineTo(112, 128); g.fill(); g.beginPath(); g.moveTo(32, 128); g.lineTo(14, 128 + q * 34); g.lineTo(8, 128 + q * 34); g.lineTo(14, 128); g.fill(); } const m = new T.Mesh(new T.PlaneGeometry(47, 47).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: c.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -16 })); m.renderOrder = -1; scene.add(m); return m; })();
const gRel = V(0, 0, 0);
function placeAll(now) {
  const s = fl.r, W = fl.W, fx = isFix(); placePlane(s, now); setAtt(ACP, s, W.hdg0); WPOS.set(s.x, yOf(s.h, W), s.z); RWX = W.rwx;
  const cd = camera.position.distanceTo(controls.target); KSC = fx ? 1 : clamp(cd / 330, 1, S.view === 'top' ? 60 : 14); ACP.scale.setScalar(KSC);
  const g = ghostS(), on = ghostOn() && !fx; if (on) { gRel.copy(PT(g, W)).sub(WPOS); gRel.z += offZ(); const o = clamp((gRel.length() - 5 * KSC) / (32 * KSC), 0, 1); GHOST.position.copy(gRel); GHOST.scale.setScalar(KSC); setAtt(GHOST, g, W.hdg0); GHU.uO.value = o; GHOST.visible = o > 0.02; S.gv = o; } else { GHOST.visible = false; S.gv = 0; }
  const fog = W.vis; placeWorld(W.rwx < 1e6, fog || Math.max(W.gel ? 42000 : 30000, cd * 3.2), !fog && !W.gel && cd < 12000 && !(S.view === 'top' && s.h < 12000)); if (fog) { skyU.uTop.value.copy(skyU.uHor.value); skyU.uBot.value.copy(skyU.uHor.value); skyU.uSun.value = V(0, -1, 0); } else { skyU.uTop.value.set(TH.top); skyU.uBot.value.set(TH.bot); skyU.uSun.value = SUN; }
  if (fog) { if (!scene.fog) scene.fog = new T.Fog(0, 1, 2); scene.fog.color.copy(skyU.uHor.value).convertSRGBToLinear(); scene.fog.near = 120; scene.fog.far = 1500; } else scene.fog = null;
  if ((!!scene.fog) !== S._fog) { S._fog = !!scene.fog; scene.traverse(o => { const m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach(q => { q.needsUpdate = true; }); }); }
  TRG.position.copy(WPOS).negate(); TRG.visible = !fx; TRG.updateMatrixWorld(true); sizeMarks();
  const h = WPOS.y - 3.62; SHA.visible = !W.gel && h < 260 && !isDark() && !fx && KSC < 1.6; SHA.position.set(-SUN.x / SUN.y * h, 0.12 - WPOS.y, -SUN.z / SUN.y * h); SHA.rotation.y = ACP.rotation.y; SHA.material.opacity = 0.55 * Math.exp(-h / 90);
}
// Kamera bleibt über dem Boden
function overGround() { const x = camera.position.x + WPOS.x, z = camera.position.z + WPOS.z, g = gelKey ? Math.max(0, (GEL[gelKey].hts(x, z) * FT - GEL[gelKey].q.base)) + 60 : 2; if (camera.position.y < g - WPOS.y) camera.position.y = g - WPOS.y; }

/* ---------- Beschriftungen ---------- */
const _w = V(0, 0, 0), inA = (p, dy) => () => _w.copy(p).add(V(0, dy || 0, 0)).applyMatrix4(ACP.matrixWorld), inV = (...v) => () => v.includes(S.view), keep = o => { o.d.setAttribute('data-ar-keep', ''); return o; };
const LRE = keep(label('Reality', '', RCOL, () => _w.set(0, 8 * KSC, 0), () => !isFix(), 0)), LEX = keep(label('What the crew expects', '', GCOL, () => _w.copy(gRel).add(V(0, 8 * KSC, 0)), () => !isFix() && S.gv > 0.5, 1));
const atW = (x, y, z) => _w.set(x, y, z).sub(WPOS);
const LHI = keep(label('Hits the ground', '', '#ff2a3c', () => _w.copy(HITX.position).sub(WPOS), () => !isFix() && HITX.visible, 0));
const ptL = (n, c, p, h, f) => { const o = label(n, '', c, () => atW(p.x, yOf(h, fl.W), p.z), () => !isFix() && f(), 3); return keep(o); };
ptL('ROZO', '#22c55e', ROZO, 9000, () => fl.id === 'wpt' && (S.mode !== 'game' || S.shown)); ptL('Planned route', '#22c55e', { get x() { return fl.r.x + FR.d * 0.45; }, z: 0 }, 33000, () => fl.id === 'hdg' && (S.mode !== 'game' || S.shown));
label('FCU', 'what you ask for', '#ffb020', inA(AN.fcu.p, 0.05), inV('seat'), 1); label('PFD with FMA', 'what it does', '#3ce46c', inA(AN.pfdL.p, 0.07), inV('seat'), 0); label('ND', 'where it goes', '#33d3ff', inA(AN.ndL.p, 0.06), inV('seat'), 2);

const LLV = keep(label('Lever', '', '#ffb020', () => AK.COCKPIT.thr[0].localToWorld(_w.set(0, 0.17, 0)), inV('lev'), 0));

/* ---------- Ansage oben links ---------- */
const callEl = $('#call'), kts = s => Math.round(s.v) + ' kt', fts = s => fmt(Math.round(s.h / 10) * 10) + ' ft';
function callOf(now) {
  if (now - msgT < 3800) return ['blue', msg]; const s = fl.r, D = SC[fl.id], g = gapOf(fl), tf = D.tf || 1;
  if (S.mode === 'game') return !gm.res ? ['blue', 'Plan: ' + D.plan_] : [gm.res === 'hit' || gm.res === 'clean' ? 'green' : 'red', { hit: 'Caught', clean: 'Nothing was wrong', false: 'False alarm', miss: 'Missed' }[gm.res]];
  if (fl.end) return [fl.ok ? 'green' : 'red', fl.end];
  if (fl.id === 'scan') { const p = S.pic, ag = Math.round(Math.max(s.t - p.alt.t, s.t - p.spd.t, s.t - p.hdg.t)); return [ag < 8 ? 'green' : ag < 18 ? 'amber' : 'red', ag < 8 ? 'Your picture is fresh' : 'Oldest look: ' + ag + ' s ago']; }
  if (fl.id === 'lvl') return ['blue', ['', 'By hand', 'By hand with flight director', 'Autopilot, selected', 'Autopilot, managed'][S.auto]];
  if (fl.id === 'rwy') return fl.on ? !fl.dist ? ['amber', 'Head down: ' + Math.round(s.t - fl.ton) + ' s'] : ['green', 'Turning after ' + s.hd + ' s'] : ['blue', '«Change of runway»'];
  if (projOn()) return aheadHit !== null ? ['red', 'Ground in ' + Math.round(aheadHit) + ' s'] : ['green', 'Path ahead is clear'];
  if (!fl.on) return ['blue', 'Plan: ' + D.plan_]; if (fl.fixed) return ['green', D.fix[fl.fixed][0]];
  if (['idle', 'ra'].includes(fl.id)) return [g.v < -12 ? 'red' : 'amber', 'Speed ' + kts(s) + (g.v < -4 ? ', ' + Math.round(-g.v) + ' kt too slow' : '')];
  if (fl.id === 'hdg') return [s.z > 5 * NM ? 'red' : 'amber', f1(Math.abs(s.z) / NM) + ' NM off the route']; if (fl.id === 'wpt') return [g.side > 6000 ? 'red' : 'amber', g.side < 600 ? 'Turning …' : f1(g.side / NM) + ' NM off the planned track'];
  if (fl.id === 'drop') return [s.warn ? 'red' : 'amber', s.warn ? 'Stall warning' : 'Autopilot off. Speed indication false']; if (fl.id === 'ga') return [s.h < 160 && s.vs < 0 ? 'red' : 'amber', Math.round(s.h) + ' ft, ' + (s.vs < -100 ? 'still descending' : 'climbing')];
  if (fl.o.plain) return ['blue', 'V/S keeps the climb']; return [Math.abs(g.h) > 400 ? 'red' : 'amber', Math.abs(g.h) < 60 ? 'New mode' : fmt(Math.round(Math.abs(g.h) / 10) * 10) + ' ft ' + (g.h < 0 ? 'lower' : 'higher') + ' than expected'];
}
function updCall(now) { const k = callOf(now), q = k.join('|'); if (callEl._k === q) return; callEl._k = q; callEl.className = 'on ' + k[0]; callEl.innerHTML = `<b>${esc(k[1])}</b>`; }

/* ---------- Menü ---------- */
const btn = ([c, n]) => `<button type="button" class="btn" data-act="${c}">${n}</button>`;
$('#scnPick').innerHTML = TRAPS.map(k => `<button type="button" data-act="scn:${k}">${SC[k].n}<small>${SC[k].s}</small></button>`).join('');
$('#awPick').innerHTML = [['fpa', 'Mountains ahead'], ['wpt', 'The wrong R'], ['mem', 'After the go-around'], ['hdg', 'Off the route']].map(([k, n]) => `<button type="button" class="btn" data-act="aw:${k}">${n}</button>`).join('');
const LVT = [['Steers', 'You', 'You, the bars show how', 'Autopilot', 'Autopilot'], ['Sets the thrust', 'You', 'Autothrust', 'Autothrust', 'Autothrust'], ['Chooses the path', 'You', 'You, at the FCU', 'You, at the FCU', 'The FMS, from your plan'], ['Your main job', 'Fly and look outside', 'Follow the bars, check the FMA', 'Set, check, watch', 'Check the plan, watch, think ahead']];
$('.ar-side').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.closest('#lessons')) act(b.dataset.act); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.mode === 'game' && gm.res) { act('game:new'); return; } if (!S.play && fl.end) start(S.scn, S.opt); else S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => act('do:again')); $('#slowBtn').addEventListener('click', () => { S.slow = S.slow === 1 ? 0.5 : S.slow === 0.5 ? 2 : 1; syncUi(); });
for (const q of ['#gmHit', '#gmB']) $(q).addEventListener('click', () => { act('game:hit'); lastPanel = 0; }); $('#gmNew').addEventListener('click', () => { act('game:new'); lastPanel = 0; });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  if (!S._ui) return; buildViews(); const D = SC[fl.id], inFly = S.mode === 'fly' && !!Object.keys(D.fix).length;
  setOut('#scnActs', inFly ? Object.keys(D.fix).map(k => btn(['fix:' + k, D.fix[k][0]])).join('') : ''); $('#scnActsH').hidden = !inFly; $('#oldBox').hidden = !(S.mode === 'fly' && fl.id === 'fpa');
  setOut('#lvTab', LVT.map(r => `<tr><th>${r[0]}</th><td>${r[S.auto]}</td></tr>`).join(''));
  $$('.ar-side [data-act]').forEach(b => { if (!b.closest('#lessons') && !/^(look|do|game):/.test(b.dataset.act)) b.setAttribute('aria-pressed', isAct(b.dataset.act)); });
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#slowBtn').textContent = S.slow === 1 ? '1×' : S.slow === 2 ? '2×' : '½×'; $('#slowBtn').setAttribute('aria-pressed', S.slow !== 1);
  document.body.classList.toggle('gm-on', S.mode === 'game' && !!gm && !gm.res);
  if (LES) LES.refresh(); uiDirty = true;
}
let lastPanel = 0;
function panels(now) {
  if (now - lastPanel < 200) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden, s = fl.r, g = gapOf(fl), D = SC[fl.id], ver = (id, c, h) => { $(id).style.setProperty('--c', c); setOut(id, h); };
  if (vis('fly') && S.mode === 'fly') ver('#flyOut', fl.end ? fl.ok ? '#16a34a' : '#e0364b' : fl.on ? '#e8590c' : '#1d6fe0', fl.end ? `<b>${fl.ok ? 'Solved' : 'Not solved'}</b>${fl.end}` : fl.fixed ? `<b>${D.fix[fl.fixed][0]}</b>Watch the aircraft and the FMA.` : fl.on ? `<b>What is wrong?</b>Compare the two rows of the FMA. Then choose a way out.` : `<b>The plan</b>${D.plan_}`);
  if (vis('aw')) { const sc = fl.id === 'scan'; $('#lookBox').hidden = !sc; if (sc) { const p = S.pic, c = (k, n, v) => { const a = s.t - p[k].t; return `<button type="button" data-act="look:${k}" style="--c:${a < 8 ? '#16a34a' : a < 18 ? '#d48806' : '#e0364b'}"><b>${n}</b><span>${v}</span><small>${Math.round(a)} s old</small></button>`; }; setOut('#lookG', c('alt', 'Altitude', fmt(Math.round((p.alt.h + p.alt.vs / 60 * (s.t - p.alt.t)) / 50) * 50) + ' ft') + c('spd', 'Speed', Math.round(p.spd.v) + ' kt') + c('hdg', 'Heading', String(Math.round(p.hdg.psi)).padStart(3, '0') + '°')); }
    ver('#awOut', sc ? '#2f8bff' : ['', '#8796ab', '#2f8bff', aheadHit !== null ? '#e0364b' : '#ffb020'][S.lv], sc ? `<b>Real: ${fts(s)} · ${kts(s)} · ${String(Math.round(s.psi)).padStart(3, '0')}°</b>Blue is the picture in your head. Look again to bring it back to reality.` : S.lv === 1 ? `<b>1 · See</b>${fts(s)}, ${fmt(Math.round(s.vs / 100) * 100)} ft/min, ${kts(s)}. Just numbers so far.` : S.lv === 2 ? `<b>2 · Understand</b>${fl.on ? fl.id === 'wpt' || fl.id === 'hdg' ? f1(g.side / NM) + ' NM away from where we should be.' : fmt(Math.abs(Math.round(g.h / 10) * 10)) + ' ft ' + (g.h < 0 ? 'lower' : 'higher') + ' than planned.' : 'As planned so far.'}` : `<b>3 · Project</b>${aheadHit !== null ? 'If nothing changes, we hit the ground in ' + Math.round(aheadHit) + ' s.' : 'If nothing changes, the next ' + ((D.tf || 1) * 75 > 100 ? Math.round((D.tf || 1) * 75 / 60) + ' minutes' : '75 s') + ' are free of terrain.'}`); }
  if (vis('game')) { ver('#gmOut', !gm || S.mode !== 'game' ? '#1d6fe0' : !gm.res ? '#1d6fe0' : gm.res === 'hit' || gm.res === 'clean' ? '#16a34a' : '#e0364b', !gm || S.mode !== 'game' ? '<b>Ready?</b>Start a round.' : gm.res ? gm.txt : `<b>The plan</b>${D.plan_}`); $('#gmHit').disabled = !gm || !!gm.res || S.mode !== 'game'; setOut('#gmLog', GAME.log.map(l => `<li class="${l[0] === 'hit' || l[0] === 'clean' ? 'ok' : 'no'}"><b>${l[1]}</b><span>${l[2]}</span></li>`).join('') || '<li><span>No rounds yet.</span></li>'); $('#gmNew').textContent = gm && S.mode === 'game' && gm.res ? 'Next round' : S.mode === 'game' ? 'Another round' : 'Start a round'; }
  if (vis('lvl')) $('#rwOut').hidden = fl.id !== 'rwy', fl.id === 'rwy' && ver('#rwOut', fl.dist ? '#16a34a' : '#d48806', fl.end ? `<b>Done</b>${fl.end}` : !fl.on ? '<b>Tower: change of runway</b>Turn right heading 330.' : !fl.dist ? `<b>Head down</b>${Math.round(s.t - fl.ton)} s, still on the old heading.` : `<b>Turning</b>${s.hd} s head down.`);
}
$('#specs').innerHTML = [['5 columns', 'Thrust, vertical, lateral, approach, engaged'], ['10 s', 'White box around a new mode'], ['Green · blue', 'Active · armed'], ['3 questions', 'What is it doing? Why? What next?'], ['3 levels', 'See, understand, project'], ['3,300 ft/min', 'Flown instead of 3.3° in 1992'], ['48 s', 'No go-around mode, Melbourne 2007'], ['about 100 s', 'Thrust at idle, Amsterdam 2009']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Bildschirme im Bild antippen ---------- */
function camIn(fn) { if (!camFix) return fn(); const p = camera.position.clone(), q = camera.quaternion.clone(); camera.position.applyMatrix4(ACP.matrixWorld); camera.quaternion.premultiply(ACP.quaternion); camera.updateMatrixWorld(true); const r = fn(); camera.position.copy(p); camera.quaternion.copy(q); return r; }
const hitAt = e => { if (S.view !== 'seat') return ''; const b = cv.getBoundingClientRect(); return camIn(() => pickAt((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2)); };
let pd = null, hovT = 0; cv.addEventListener('pointerdown', e => { pd = [e.clientX, e.clientY]; });
cv.addEventListener('pointerup', e => { if (!pd || Math.hypot(e.clientX - pd[0], e.clientY - pd[1]) > 7) return; const k = hitAt(e); if (k && VIEWL().includes(k)) go(k); });
cv.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch' || performance.now() - hovT < 90) return; hovT = performance.now(); cv.style.cursor = hitAt(e) ? 'pointer' : ''; });
$('#fmR').addEventListener('click', e => { const c = e.target.closest('i'); if (c) act('col:' + [...c.parentNode.children].indexOf(c)); });

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); if (Math.abs(a0 - camera.aspect) > 0.12 && fl) go(S.view, true); uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  advance(dt); placeAll(now);
  if (!camFix) follow(dt);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (!camFix) { overGround(); camera.lookAt(controls.target); }
  shiftView(dt); ACP.updateMatrixWorld(true); GHOST.updateMatrixWorld(true); if (camFix) drawScreens(now);
  if (now - lastUi > 90 || uiDirty) { lastUi = now; uiDirty = false; updFma(); const t = Math.floor(S.t * (SC[fl.id].tf || 1)); setOut('#tOut', t > 99 ? Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') : t + ' s'); setLabel(LRE, S.mode === 'game' && !S.shown ? 'Your aircraft' : 'Reality', kts(fl.r) + ' · ' + fts(fl.r)); const g = ghostS(); setLabel(LEX, S.pic ? 'The picture in your head' : 'What the crew expects', kts(g) + ' · ' + fts(g)); setLabel(LLV, 'Levers: ' + ({ MCT: 'FLX/MCT, one notch short', TOGA: 'TOGA', CL: 'CL (autothrust range)', IDLE: 'IDLE' })[fl.r.lvr], ''); setLabel(LHI, 'Hits the ground' + (aheadHit !== null ? ' in ' + Math.round(aheadHit) + ' s' : ''), '');
    const pb = $('#playBtn'); if (pb._p !== S.play) { pb._p = S.play; pb.innerHTML = S.play ? PAUSE_I : PLAY_I; } const k = [S.mode, S.scn, fl.on, fl.fixed, !!fl.end].join(); if (S._st !== k) { S._st = k; syncUi(); } }
  panels(now); camIn(() => { renderer.render(scene, camera); updLabels(); }); updCall(now);
}
function tick(now) { if (!window.__stop) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Los ---------- */
S.col = -1; S.proj = false; S.shown = false; applyTheme(); start('fpa', {}); buildLessons();
function onTab(n) {
  if (!S._ui) return; S.col = -1; S.proj = false; S.slow = 1; S.old = false;
  if (n === 'fly' && S.mode !== 'fly') { S.mode = 'fly'; S.bel = true; start(TRAPS.includes(S.scn) ? S.scn : 'fpa', {}); go(SC[S.scn].view); }
  else if (n === 'aw' && S.mode !== 'aw') { S.lv = 3; S.bel = true; act('aw:fpa'); } else if (n === 'lvl' && S.mode !== 'lvl') { S.auto = 3; act('scn:lvl'); go('top'); } else if (n === 'game' && S.mode !== 'game') act('game:new');
  syncUi();
}
S._ui = true; buildViews(); go('side', true); Rahmen.init({ onTab, onLayout: resize }); resize(); go('side', true); syncUi();
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
