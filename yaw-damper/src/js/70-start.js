// Start: Kameras, Schilder, Ansage, Schalter und Steuer im Bild, Menü, hell/dunkel, Grösse, Bildschleife.
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
S.lab = null; const phone = isPhone;

/* ---------- Kameras ---------- */
const VIEWS = {
  yd: [['behind', 'From behind', 'Behind'], ['above', 'From above', 'Above'], ['tail', 'Rudders', 'Rudders'], ['gyro', 'Gyro and signal', 'Gyro']],
  mt: [['side', 'From the side', 'Side'], ['wing', 'Wing', 'Wing'], ['tail', 'Tail', 'Tail'], ['path', 'Flight path', 'Path']],
  lvl: [['side', 'From the side', 'Side'], ['wing', 'Wing', 'Wing'], ['tail', 'Tail', 'Tail']],
  cyd: [['behind', 'From behind', 'Behind'], ['above', 'From above', 'Above']], cmt: [['path', 'Flight paths', 'Paths'], ['side', 'From the side', 'Side']],
};
const viewKey = () => S.mode === 'cmp' ? 'c' + CMP[S.cmp].ac : S.mode;
function buildViews() {
  const sg = $('#camSeg'), k = viewKey(); if (sg._k === k) return; sg._k = k;
  sg.innerHTML = VIEWS[k].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
function viewsFor(v) { buildViews(); const L = VIEWS[viewKey()].map(x => x[0]); v = v || S.view; if (!L.includes(v)) v = L[0]; go(v); }
const inPlane = v => v === 'gyro' || v === 'wing' || v === 'tail';
function camPose(id) {
  const f = Math.max(phone() ? 1.06 : 1, 1.25 / Math.max(0.5, camera.aspect)), far = (t, c) => ({ t, p: t.clone().add(c.clone().sub(t).multiplyScalar(f)) }), yd = acOf() === 'yd';
  if (id === 'path') { const d = PATH.dist; return { t: V(0, 0, 0), p: V(-d * 0.16, d * 0.13, d * 0.98) }; }
  if (S.mode === 'cmp') return yd ? id === 'above' ? far(V(-20, 0, 0), V(-60, 330, 0.1)) : far(V(0, 0, 0), V(-268, 50, 0)) : far(V(0, -2, 0), V(-12, 12, 100));
  if (yd) { if (id === 'above') return far(V(-22, 0, 0), V(-40, phone() ? 225 : 178, 0.1)); if (id === 'tail') return far(V(-31, 9.5, 0), V(-66, 17, 24)); if (id === 'gyro') return far(V(-21.5, 10.2, 0), V(-15, 16.5, 44)); return far(V(0, 2, 0), V(-128, 27, 0)); }
  if (id === 'wing') return far(V(-0.2, 1.1, 19), phone() ? V(1.6, 3.2, 41) : V(1.4, 2.9, 38)); if (id === 'tail') return far(V(CG.mt - 27.6, 1.4, 2.4), V(CG.mt - 34, 4.6, 14.5)); return far(V(-1, 0.5, 0), V(-6, 5, 56));
}
// Bild verschieben, damit das Flugzeug zwischen Schaltern (unten links) und Anzeigen (oben rechts) frei steht: Anteile, x nach links, y nach oben
const SHIFT = { behind: [0.05, 0.02], above: [0.08, 0], tail: [0.06, 0.03], gyro: [0.07, 0.02], side: [0.06, 0.0], wing: [0.08, 0.0], path: [0.1, 0.02] }, SHIFTP = { behind: [0.0, -0.18], above: [0.11, -0.08], tail: [0.04, -0.17], gyro: [0.0, -0.21], side: [0.02, -0.18], wing: [0.0, -0.2], path: [0.02, -0.16] }, SHIFTU = { behind: [0.02, -0.03], above: [0.06, 0], tail: [0.04, 0], gyro: [0, -0.05], side: [0.0, 0.0], wing: [0, -0.02], path: [0, 0] }, SHIFTC = { behind: [0.02, -0.05], above: [0.02, -0.03], path: [0.0, -0.1], side: [0, -0.1] };
let shX = 0, shY = 0, tw = null, camFix = false;
function shiftView(dt) { const q = (S.mode === 'cmp' ? SHIFTC : phone() ? (userFly() ? SHIFTU : SHIFTP) : SHIFT)[S.view] || [0, 0], e = dt ? 1 - Math.exp(-dt / 0.25) : 1; shX += (q[0] - shX) * e; shY += (q[1] - shY) * e; const w = stage.clientWidth, h = stage.clientHeight; if (w && h) camera.setViewOffset(w, h, shX * w, shY * h, w, h); }
function go(id, instant) {
  const was = S._v, wk = S._k, k = viewKey(); S.view = id; S._v = id; S._k = k; const path = id === 'path', cut = instant || path || was === undefined || wk !== k || was === 'path' || inPlane(id) !== inPlane(was) || calmMotion.matches; if (acOf() === 'yd') GY.show(id === 'gyro' && S.mode !== 'cmp'); else { plane('mt'); WS.show(id === 'wing'); }
  if (path) PATH.bounds(0); const c = camPose(id); camFix = inPlane(id) && S.mode !== 'cmp'; controls.minDistance = path ? 300 : id === 'wing' ? 7 : 9; controls.maxDistance = path ? 26000 : inPlane(id) ? 170 : 900; camera.near = path ? 8 : 0.8; camera.updateProjectionMatrix(); setPx();
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); PATH.show(path); PATH.dirty(); if (SIMS.length) syncUi();
  if (cut) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; shiftView(0); return; } tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 };
}

/* ---------- Flugzeuge aufstellen ---------- */
const SLOT = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
function placeAll(now, dt) {
  const s = cur(), path = S.view === 'path', yd = s.k === 'yd'; for (const k of ['yd', 'mt']) TW[k].forEach(g => { if (g) g.visible = false; }); const solo = S.mode !== 'cmp';
  if (path) { for (const k of ['yd', 'mt']) if (AP[k]) AP[k].G.visible = false; const k = PATH.bounds(dt); if (!tw) camera.position.multiplyScalar(k); WPOS.copy(PATH.c); PATH.draw(now); }
  else if (solo) { WPOS.set(s.pos[0], s.pos[1], s.pos[2]); placePlane(s, 0, 0, 0); }
  else {
    const mid = SIMS.reduce((a, q) => a + q.pos[1], 0) / SIMS.length, n = SIMS.length; WPOS.set(s.pos[0], mid, 0);
    SIMS.forEach((q, i) => { const k = i - (n - 1) / 2; if (yd) SLOT[i].set(0, 0, k * 84); else SLOT[i].set(-k * 38, 16 * Math.tanh((q.pos[1] - mid) / 300), 0); const g = i ? twin(q.k, i) : null, ps = q.ps - (q.psL || 0); if (!i) placePlane(Object.assign(Object.create(q), { ps }), SLOT[0].x, SLOT[0].y, SLOT[0].z); else { g.visible = true; g.position.copy(SLOT[i]); quatE(g.quaternion, q.ph, ps, q.th); g.updateMatrixWorld(true); } });
  }
  drawTrails(s, solo && yd && (S.view === 'behind' || S.view === 'above'), S.view === 'above' ? 13 : 7); drawWhy(s, solo && yd && S.show === 'why' && (S.view === 'behind' || S.view === 'above')); drawTail(s, solo && !yd && (S.view === 'tail' || S.view === 'side')); if (solo && !yd && S.view === 'wing') WS.pose(s, 0.45); placeWorld(false);
}

/* ---------- Schilder ---------- */
const keep = o => { o.d.setAttribute('data-ar-keep', ''); return o; }, LBK = (key, txt, c, get, show, pr) => label(txt, '', c, get, () => (!S.lab || S.lab.includes(key)) && S.mode !== 'cmp' && show(), pr), inYd = v => S.mode === 'yd' && S.view === v, mtV = v => acOf() === 'mt' && S.view === v;
const tipW = z => AP.yd.G.localToWorld(V(-20, 4.6, z)); LBK('Right wingtip', 'Right wingtip', '#12b76a', () => tipW(33), () => inYd('behind') || inYd('above'), 3); LBK('Left wingtip', 'Left wingtip', '#f04438', () => tipW(-33), () => inYd('behind') || inYd('above'), 3);
const LL1 = LBK('Lift', 'Lift', '#f04438', () => TIP.l, () => aLL.visible, 2), LL2 = LBK('Lift', 'Lift', '#12b76a', () => TIP.r, () => aLR.visible, 2); LBK('Fin', 'Fin turns the nose back', '#f59e0b', () => TIP.f, () => aFin.visible, 1); LBK('Airflow', 'Airflow', '#38bdf8', () => TIP.w, () => aWind.visible, 4);
const gw = (p, dx, dy, dz) => AP.yd.G.localToWorld(V(p.x + dx, p.y + dy, p.z + dz)); LBK('Spinning rotor', 'Spinning rotor', '#d9a13a', () => gw(GY.GP, 0, 1.6, 0), () => inYd('gyro'), 2); LBK('Gimbal', 'Gimbal tilts', '#1d6fe0', () => gw(GY.GP, 2.6, 0.4, 0), () => inYd('gyro'), 3); LBK('Springs', 'Springs', '#8796ab', () => gw(GY.GP, 1.6, -2.4, 2), () => inYd('gyro'), 4); LBK('Computer', 'Computer', '#7dd3fc', () => gw(GY.CP, 0, 1.6, 1.3), () => inYd('gyro'), 2);
const rudAt = i => { const p = AP.yd.B.ANIM.rud[i], h = i ? 4.5 : 1.4; return AP.yd.G.localToWorld(V(CG.yd - (p.A.x + p.ax.x * h) - 2.4, p.A.y + p.ax.y * h, 0)); }, LRU = LBK('Upper rudder', 'Upper rudder', '#ffb020', () => rudAt(1), () => inYd('tail') || inYd('gyro'), 1), LRL = LBK('Lower rudder', 'Lower rudder', '#ffb020', () => rudAt(0), () => inYd('tail') || inYd('gyro'), 1);
LBK('Centre of pressure', 'Centre of pressure', '#1d6fe0', () => TIP.cp, () => mtV('wing'), 1); LBK('Centre of gravity', 'Centre of gravity', '#334155', () => TIP.cg, () => mtV('wing'), 3); LBK('Shock wave', 'Shock wave', '#e0364b', () => TIP.sh, () => mtV('wing') && WS.shock, 2); LBK('Supersonic', 'Supersonic', '#ff7a45', () => TIP.sup, () => mtV('wing') && WS.shock, 4);
const LTA = LBK('Tail', 'Tail', '#e0364b', () => TIP.tl || V(0, 0, 0), () => aTail.visible, 2), LMT = LBK('Mach trim', 'Mach trim', '#a78bfa', () => AP.mt.G.localToWorld(V(CG.mt - 29.4, 0.9, -2)), () => mtV('tail'), 1);
keep(LBK('Start', 'Start', '#ffffff', () => PATH.start.clone().add(V(0, PATH.dist * 0.035, 0)), () => false, 3)); const LS_ = keep(label('Start', '', '#ffffff', () => PATH.start.clone().add(V(0, PATH.dist * 0.035, 0)), () => S.view === 'path', 3));
const LC = [0, 1, 2].map(i => keep(label('', '', '#888', () => S.view === 'path' ? PATH.end[i] : S.view === 'above' ? SLOT[i].clone().add(V(46, 0, 0)) : SLOT[i].clone().add(V(0, acOf() === 'yd' ? 19 : 9, 0)), () => S.mode === 'cmp' && !!SIMS[i], 1)));
function updTexts(s) {
  if (s.k === 'yd') { const d = clamp(-s.f.Lb * (s.b + s.gust) / 0.22, -0.8, 0.8), w = v => Math.abs(d) < 0.08 ? 'Lift' : v > 0 ? 'More lift' : 'Less lift'; setLabel(LL2, w(d)); setLabel(LL1, w(-d)); const r = v => { const a = Math.abs(v / DEG); return prBlind() ? '' : a < 0.15 ? ' 0°' : ' ' + a.toFixed(1) + (v > 0 ? '° left' : '° right'); }; setLabel(LRU, 'Upper rudder' + r(s.dU)); setLabel(LRL, 'Lower rudder' + r(s.dL)); }
  else { setLabel(LTA, s.mt + s.de > 0 ? 'Tail pushes down' : 'Tail pushes up'); setLabel(LMT, 'Mach trim ' + (!s.mach ? 'off' : s.mt < 0.05 ? 'waiting' : s.mt.toFixed(1) + '° nose up')); setLabel(LS_, 'Start ' + fmt(s.hist[0].p[1] / FT) + ' ft', 'heights drawn 3 times larger'); }
  if (S.mode === 'cmp') SIMS.forEach((q, i) => { setLabel(LC[i], CMP[S.cmp].N[i]); LC[i].d.style.setProperty('--c', TC(i)); });
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function callOf(s) {
  if (PR.on && prBlind()) return ['blue', 'Practice', 'What is going on?'];
  if (S.mode === 'cmp') return S.over ? ['blue', 'Done', 'Press play to see it again'] : null; if (S.over === 'dead') return ['red', 'End', S.mode === 'yd' ? 'The aircraft went too far' : 'Far beyond the speed limit']; if (S.over === 'done') return res ? [res.ok ? 'green' : 'amber', 'Result', res.t] : ['blue', 'Done', 'Press play to see it again'];
  if (S.who === 'user') return S.coach ? coach(s) : null;
  if (S.mode === 'yd') {
    const on = s.up || s.lo, big = Math.max(Math.abs(s.r) / DEG * 2, Math.abs(s.p) / DEG); s.amp = Math.max(big, (s.amp || 0) * 0.985); if (Math.abs(s.gust) > 0.004) return ['amber', 'Gust', s.gust > 0 ? 'Wind from the right' : 'Wind from the left'];
    if (s.fault === 'hunt' && on) return s.amp > 1.6 ? ['red', 'Fault', 'The dampers feed the swing'] : ['amber', 'Fault', 'The rudder hunts by itself']; if (s.fault === 'hard' && s.up) return ['red', 'Fault', 'Upper rudder hard over'];
    if (s.bankOn && s.bank) { const d = Math.abs(s.cU + s.cL) / 2 / DEG; return s.ph / DEG < 4 ? null : !s.wash && on ? ['amber', 'Turn', 'The damper fights the turn'] : !on ? ['blue', 'Turn', 'Turn with dampers off'] : ['green', 'Turn', d > 0.35 || s.bank - s.ph / DEG > 4 ? 'Rudder works while the bank changes' : 'Steady turn, rudder in the middle']; }
    if (s.amp < 0.9) return ['green', 'Calm', on ? 'Calm, dampers on' : 'Calm, dampers off']; if (S.who === 'chase') return ['red', 'Pilot', 'Pedals too late: the swing goes on']; if (S.who === 'ail') return ['blue', 'Pilot', 'Small aileron against the roll']; return on ? ['green', 'Yaw damper', 'Rudder against the swing'] : ['amber', 'Dutch roll', 'Dutch roll, dying very slowly'];
  }
  if (S.mode === 'lvl') return Math.abs(s.F) < 4 ? ['green', 'In trim', 'In trim, no force on the column'] : (u => [u ? 'amber' : 'green', 'Force', `${u ? 'Unstable' : 'Stable'}: the pilot ${s.F > 0 ? 'pulls' : 'pushes'} with ${Math.round(Math.abs(s.F))} N`])((s.M - 0.74) * s.F > 0);
  if (s.M > AC7.MMO) return ['red', 'Too fast', 'Beyond MMO, M 0.84']; if (s.x.go) return ['blue', 'Pilot', s.x.end ? 'Slow again, level off' : 'Thrust idle, gentle pull']; if (!s.mach) return s.gam < -1 * DEG && s.M > 0.785 ? ['amber', 'Mach tuck', 'Mach tuck: faster, nose drops more'] : s.t < 5 ? ['amber', 'Mach trim off', 'A small nudge nose down'] : ['amber', 'Mach trim off', 'Trim off: speed creeps up']; return ['green', 'Mach trim', s.gam > 0.3 * DEG ? 'Climbing back' : s.gam < -0.3 * DEG ? 'Speed rises, nose comes up' : 'Mach trim holds the speed'];
}
let callT = 0;
function updCall(now) { const k = callOf(cur()), key = k ? k.join('|') : ''; if (callEl._k === key || now - callT < 420 && now > callT && callEl._k && S.play) return; callT = now; callEl._k = key; callEl.className = k ? 'on ' + k[0] : ''; callEl.innerHTML = k ? `<small>${k[1]}</small><b>${k[2]}</b>` : ''; }

/* ---------- Schalter und Steuer im Bild ---------- */
$('#upB').addEventListener('click', () => setLive({ up: !cur().up })); $('#loB').addEventListener('click', () => setLive({ lo: !cur().lo })); $('#mtB').addEventListener('click', () => setLive({ mach: !cur().mach })); $('#pokeB').addEventListener('click', () => poke());
function pad(el, k, ax) {
  let o = 0; const up = () => { if (HAND.drag === k) HAND.drag = ''; }; el.addEventListener('pointerdown', e => { if (!userFly()) return; HAND.drag = k; o = ax ? e.clientY : e.clientX; try { el.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
  el.addEventListener('pointermove', e => { if (HAND.drag !== k) return; const r = el.getBoundingClientRect(), d = ((ax ? e.clientY : e.clientX) - o) / ((ax ? r.height : r.width) * 0.42); HAND[k] = Math.abs(d) < 0.05 ? 0 : clamp(d, -1, 1); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, up);
}
pad($('#whlPad'), 'whl', 0); pad($('#pedPad'), 'ped', 0); pad($('#colPad'), 'y', 1);
const levPad = $('#levPad'); let levDrag = false; const levFrom = e => { const b = levPad.getBoundingClientRect(); let v = clamp(1 - (e.clientY - b.top - 12) / (b.height - 24), 0, 1); if (v < 0.04) v = 0; if (v > 0.96) v = 1; HAND.lever = v; };
levPad.addEventListener('pointerdown', e => { if (!userFly()) return; levDrag = true; try { levPad.setPointerCapture(e.pointerId); } catch (x) {} levFrom(e); e.preventDefault(); }); levPad.addEventListener('pointermove', e => { if (levDrag) levFrom(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) levPad.addEventListener(n, () => { levDrag = false; });
levPad.addEventListener('keydown', e => { const d = { PageUp: 0.2, PageDown: -0.2, Home: -1, End: 1 }[e.key]; if (!d || !userFly()) return; HAND.lever = clamp((HAND.lever === null ? cur().lever : HAND.lever) + d, 0, 1); e.preventDefault(); });
const FKEY = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD'], typing = e => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.classList && e.target.classList.contains('ar-tab') || e.ctrlKey || e.metaKey || e.altKey;
document.addEventListener('keydown', e => { if (!userFly() || S.over || typing(e) || !FKEY.includes(e.code)) return; HAND.keys[e.code] = true; e.preventDefault(); }); document.addEventListener('keyup', e => { HAND.keys[e.code] = false; }); window.addEventListener('blur', () => { HAND.keys = {}; HAND.drag = ''; });
function deckUi(s) {
  if (s.k === 'yd') { for (const [id, on] of [['#upB', s.up], ['#loB', s.lo]]) $(id).setAttribute('aria-pressed', on); if (userFly()) { $('#yoke').style.transform = `rotate(${(HAND.whl * 60).toFixed(1)}deg)`; $('#pL').style.transform = `translateY(${(HAND.ped * 9).toFixed(1)}px)`; $('#pR').style.transform = `translateY(${(-HAND.ped * 9).toFixed(1)}px)`; } }
  else { $('#mtB').setAttribute('aria-pressed', s.mach); if (userFly()) { $('#col').style.transform = `translateY(${(HAND.y * 26).toFixed(1)}px)`; const l = s.lever; $('#levKnob').style.bottom = `calc(${(l * 100).toFixed(1)}% - ${(l * 24).toFixed(1)}px)`; $('#levKnob').textContent = l > 0.96 ? 'MAX' : l < 0.03 ? 'IDLE' : Math.round(l * 100); levPad.setAttribute('aria-valuenow', Math.round(l * 100)); } }
}

/* ---------- Menü ---------- */
const seg_ = (sel, k, fn) => $$(sel).forEach(b => b.addEventListener('click', () => { fn(b.dataset[k]); }));
const yNow = o => { yawFly(Object.assign({}, YO, { gust: !(YO.bank || YO.fault) }, o)); viewsFor(''); };
seg_('#fcSeg [data-f]', 'f', f => yNow({ fc: f, who: S.who })); seg_('#ywSeg [data-w]', 'w', w => { if (w === 'user') { hand('yd'); viewsFor('behind'); } else { yawFly(Object.assign({}, YO, { who: w, up: w === 'none' ? YO.up : false, lo: w === 'none' ? YO.lo : false, fault: '', bank: null, gust: true })); viewsFor(''); } });
seg_('#flSeg [data-x]', 'x', x => yawFly(Object.assign({}, YO, x === 'turn' ? { fault: '', bank: 25, gust: false, who: 'none', up: true, lo: true } : x ? { fault: x, bank: null, gust: false, who: 'none', up: true, lo: true } : { fault: '', bank: null, gust: true, who: 'none' })));
$('#washB').addEventListener('change', e => setLive({ wash: e.target.checked })); $$('.coachB').forEach(b => b.addEventListener('change', e => { S.coach = e.target.checked; syncUi(); }));
seg_('#mwSeg [data-w]', 'w', w => { if (w === 'user') { hand('mt'); viewsFor('side'); } else if (w === 'lvl') { levelAt({}); viewsFor('side'); } else { S.slow = 2; machFly({ mach: w === 'none' ? MO.mach : false, who: w }); viewsFor(''); } });
$('#mR').addEventListener('input', e => { if (S.mode !== 'lvl') { levelAt({ M: +e.target.value / 100 }); viewsFor(''); } else setLive({ M: +e.target.value / 100 }); });
$('#cmpPick').innerHTML = Object.keys(CMP).map(k => `<button type="button" data-k="${k}">${CMP[k].n}<small>${CMP[k].s}</small></button>`).join(''); seg_('#cmpPick [data-k]', 'k', k => { S.slow = CMP[k].ac === 'mt' ? 2 : 1; compare(k); viewsFor(CMP[k].v); });
const QY = [['ph', 'Bank'], ['b', 'Slip'], ['r', 'Yaw rate'], ['d', 'Rudder'], ['ay', 'Side g']], QM = [['M', 'Mach'], ['h', 'Height'], ['th', 'Pitch'], ['mt', 'Trim'], ['F', 'Force']];
function qsegs() { $$('.qseg').forEach(g => { const L = g.dataset.a === 'yd' ? QY : g.dataset.a === 'mt' ? QM : SIMS.length && cur().k === 'yd' ? QY.filter(q => q[0] !== 'd') : QM.filter(q => q[0] !== 'F'), k = L.map(q => q[0]).join(); if (g._k !== k) { g._k = k; g.innerHTML = L.map(([k, n]) => `<button type="button" data-q="${k}">${n}</button>`).join(''); g.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { S.q = b.dataset.q; syncUi(); })); } }); }
seg_('#prSeg [data-k]', 'k', k => { PR.kind = k; if (k === 'read') { prNew(); viewsFor('behind'); } else { PR.on = false; prDraw(); syncUi(); } });
const DC = {}, dutchOf = o => { const k = [o.fc, o.up, o.lo, o.wash, o.dih].join(); return DC[k] || (DC[k] = dutch(o)); }, secs = v => v > 90 ? 'over 90 s' : v < 0 ? 'never' : v.toFixed(v < 10 ? 1 : 0) + ' s';
function panels() {
  const s = cur(); if (S.mode === 'yd') { const d = dutchOf(YO); setOut('#ydFacts', [['Period', d.zeta < 0.9 ? d.T.toFixed(1) + ' s' : 'none'], ['Damping ratio', d.zeta.toFixed(2)], ['Half as large after', secs(d.half)], ['Speed', FC[YO.fc].s]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')); setOut('#ydNote', YO.fault ? 'With a fault these values do not apply. They describe the healthy system.' : YO.up && YO.lo ? 'Both dampers work.' : YO.up || YO.lo ? 'One damper gives about half of the effect.' : 'Only the natural damping of fin and wing is left.'); }
  $('#mR').value = Math.round(LV.M * 100); setOut('#mO', 'M ' + LV.M.toFixed(2)); setOut('#mtNote', S.mode === 'lvl' ? `Trimmed at M 0.74, now level at M ${LV.M.toFixed(2)}: ${Math.abs(s.F) < 4 ? 'no force' : `the pilot ${s.F > 0 ? 'pulls' : 'pushes'} with ${Math.round(Math.abs(s.F))} N`}. Use the switch in the picture to compare.` : 'Move the slider: the aircraft then holds level flight at this Mach number.');
}
function cmpTable() {
  const C = CMP[S.cmp], row = (n, f, bad) => `<tr><td>${n}</td>${SIMS.map((s, i) => `<td class="${bad && bad(s) ? 'bad' : ''}">${f(s, i)}</td>`).join('')}</tr>`, H = `<tr><td></td>${C.N.map((n, i) => `<th style="--c:${TC(i)}"></th>`).join('')}</tr>`;
  if (C.ac === 'yd') { const mx = s => Math.max(...s.hist.slice(-70).map(h => Math.abs(h.ph) / DEG)); return H + row('Bank swing, last 7 s', s => mx(s).toFixed(1) + '°', s => mx(s) > 5) + (S.cmp === 'pilot' ? '' : row('Damping ratio', s => dutchOf(s.plan).zeta.toFixed(2)) + row('Half as large after', s => secs(dutchOf(s.plan).half))) + row('Last row, sideways', s => Math.max(...s.hist.slice(-70).map(h => Math.abs(h.ay))).toFixed(2) + ' g'); }
  return H + row('Mach', s => s.dead ? 'beyond' : '.' + Math.round(s.M * 1000), s => s.M > AC7.MMO) + row('Height lost', s => s.dead ? 'too much' : fmt(Math.round(lost(s) / 10) * 10) + ' ft', s => s.dead) + row('Highest Mach', s => '.' + Math.round(Math.max(...s.hist.map(h => h.M)) * 1000), s => s.over > 0.002);
}
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.over) { replay(); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', replay); $('#slowBtn').addEventListener('click', () => { S.slow = { 1: 2, 2: 0.5, 0.5: 1 }[S.slow] || 1; syncUi(); }); document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function resHtml(k) { return res && S.mode === k && S.over ? `<div class="verdict" style="--c:${res.ok ? 'var(--ar-good)' : '#b45309'}"><b>${res.t}</b>${res.L.map(t => `<p>${t}</p>`).join('')}</div><div class="runs one"><button type="button" class="btn prim" data-r="1">Fly again</button></div>` : S.who === 'user' && S.mode === k ? `<p class="note">${k === 'yd' ? 'Wheel: drag, or arrow keys left and right. Pedals: drag, or keys A and D.' : 'Column: drag down to pull, or arrow keys. Thrust: drag the lever.'}</p>` : ''; }
$$('.resBox').forEach(b => b.addEventListener('click', e => { if (e.target.closest('[data-r]')) replay(); }));
function syncUi() {
  const press = (sel, k, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k]) === String(v))), s = cur(), usr = userFly(), yd = acOf() === 'yd', solo = S.mode !== 'cmp', bl = prBlind(); buildViews(); stage.classList.toggle('usr', usr); qsegs();
  press('#camSeg [data-v]', 'v', S.view); press('#fcSeg [data-f]', 'f', S.mode === 'yd' ? YO.fc : ''); press('#ywSeg [data-w]', 'w', S.mode === 'yd' ? S.who : ''); press('#flSeg [data-x]', 'x', S.mode === 'yd' ? YO.fault || (YO.bank ? 'turn' : '') : 'x'); press('#mwSeg [data-w]', 'w', S.mode === 'lvl' ? 'lvl' : S.mode === 'mt' ? S.who : ''); press('#cmpPick [data-k]', 'k', S.mode === 'cmp' ? S.cmp : ''); press('.qseg [data-q]', 'q', S.q); $('#washB').checked = YO.wash; $$('.coachB').forEach(b => { b.checked = S.coach; });
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : S.over ? 'Play again' : 'Play'); $('#slowBtn').textContent = { 0.5: '½×', 1: '1×', 2: '2×' }[S.slow] || '1×'; $('#slowBtn').setAttribute('aria-pressed', S.slow !== 1); $('#timebar').style.display = S.mode === 'lvl' ? 'none' : '';
  $('#pfd').hidden = !solo; $('#cmp').hidden = solo; $('#deck').hidden = !solo || bl; $('#sw').hidden = false; $$('.dY').forEach(e => { e.hidden = !yd; }); $$('.dM').forEach(e => { e.hidden = yd; }); $('#pokeB').hidden = S.mode === 'lvl' || !!(yd && YO.bank); $('#pokeB').textContent = yd ? 'Side gust' : 'Nudge nose down'; $('#padY').hidden = !(usr && yd); $('#padM').hidden = !(usr && !yd);
  $$('.resBox').forEach(b => { const h = resHtml(b.dataset.k); if (b._h !== h) { b._h = h; b.innerHTML = h; } }); panels(); if (s) deckUi(s); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['6.6 s', 'Dutch roll period, 747 at 40,000 ft'], ['0.03 / 0.25', 'Damping ratio, dampers off / both on'], ['M 0.715', 'Mach trim starts, 737-200'], ['M 0.84', 'MMO, 737-200 (model)'], ['4° / 2°', 'Damper authority: 747 (model) / 737-200'], ['1959 / 2013', 'Dutch roll accidents: 707 / KC-135']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse ---------- */
function setPx() { const h = stage.clientHeight || 1; PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx(); if (Math.abs(a0 - camera.aspect) > 0.15 && SIMS.length) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize); new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());

/* ---------- Bildschleife ---------- */
// Die Kamera folgt dem geglätteten Kurs (so sieht man das Gieren); bei Rudern, Kreisel und Flügel sitzt sie im Rahmen des Flugzeugs
const YAX = V(0, 1, 0), qC = new T.Quaternion();
function camIn(fn) {
  const G = PG(), a = S.mode === 'yd' && !camFix ? -(cur().psL || 0) : 0; if (!camFix && !a) return fn(); const p = camera.position.clone(), q = camera.quaternion.clone(); if (camFix) { camera.position.applyMatrix4(G.matrixWorld); camera.quaternion.premultiply(G.quaternion); } else { qC.setFromAxisAngle(YAX, a); camera.position.applyQuaternion(qC); camera.quaternion.premultiply(qC); }
  camera.updateMatrixWorld(true); const r = fn(); camera.position.copy(p); camera.quaternion.copy(q); camera.updateMatrixWorld(true); return r;
}
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  advance(dt); placeAll(now, dt); const s = cur(), vdt = S.play ? dt * S.slow : 0; GY.spin(vdt); WS.step(vdt);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (!camFix && camera.position.y < 3 - WPOS.y) camera.position.y = 3 - WPOS.y; shiftView(dt);
  if (now - lastUi > 70 || uiDirty) { lastUi = now; uiDirty = false; updTexts(s); if (S.mode !== 'cmp') { drawPfd(s); setOut('#sub', subHtml(s)); } else setOut('#cmpTab', cmpTable()); deckUi(s); setOut('#tOut', Math.floor(S.t) + ' s'); }
  if (now - lastPanel > 180) { lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('yd') && S.mode === 'yd') drawChart($('#ydCv'), SIMS, S.q); if (vis('mt')) { drawForce($('#frCv')); if (S.mode === 'mt') drawChart($('#mtCv'), SIMS, S.q); } if (vis('cmp') && S.mode === 'cmp') drawChart($('#cmpCv'), SIMS, S.q); }
  camIn(() => { renderer.render(scene, camera); updLabels(); }); updCall(now);
}
function tick(now) { if (!window.__stop) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Los ---------- */
camera.far = 700000; applyTheme(); yawFly({ up: false, lo: false }); buildLessons();
// Am Handy verkleinert die Frage einer Lektion das Bild; in den anderen Reitern soll es wieder gross sein und die Schalter zeigen
let quizWas = false; const quizAway = n => { const c = document.body.classList; if (n !== 'lessons') { if (c.contains('rl-quiz')) { quizWas = true; c.remove('rl-quiz'); resize(); } } else if (quizWas) { quizWas = false; if (c.contains('rl-open')) { c.add('rl-quiz'); resize(); } } };
function onTab(n) {
  quizAway(n); if (!SIMS.length) return; if (n !== 'practice') PR.on = false; S.lab = n === 'lessons' && LES && LES.current >= 0 ? lessonItems[LES.current].labels : null; if (n !== 'lessons') S.show = '';
  if (n === 'yd') { if (S.mode !== 'yd') { S.slow = 1; yawFly({ up: false, lo: false }); } viewsFor(''); } else if (n === 'mt') { if (!['mt', 'lvl'].includes(S.mode)) { S.slow = 2; machFly({ mach: false }); } viewsFor(''); } else if (n === 'cmp') { if (S.mode !== 'cmp') { S.slow = 1; compare('on'); } viewsFor(CMP[S.cmp].v); }
  else if (n === 'practice') { if (PR.kind === 'read') { if (!PR.k || PR.a) prNew(); else { PR.on = true; yawFly(RM[PR.k][1]); prDraw(); } viewsFor('behind'); } else prDraw(); } syncUi();
}
Rahmen.init({ onTab, onLayout: resize }); resize(); viewsFor('behind'); go(S.view, true); syncUi();
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
