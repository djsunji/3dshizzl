// Start: Kameras, Beschriftungen, Radspuren, Menü, Zeit, Grösse, Bildschleife.

/* ---------- Radspuren und Hot-Spot-Kreise ---------- */
const TRK = (() => {
  const m = onGround(tubes(3.5), 8); scene.add(m); let s0 = -1;
  return { reset() { s0 = -1; m.visible = false; }, step() {
    m.visible = !!S.track && S.mode === 'taxi'; if (!m.visible) return; if (s0 < 0) s0 = S.s; if (Math.abs(S.s - (this.last || 0)) < 0.8) return; this.last = S.s;
    const N1 = [], L = [], R = []; for (let s = s0; s <= S.s; s += 2) { const p = X.poseAt(PATH, s); N1.push(V(p.nx, 0.12, p.nz)); L.push(V(p.x + p.dz * 3.8, 0.12, p.z - p.dx * 3.8)); R.push(V(p.x - p.dz * 3.8, 0.12, p.z + p.dx * 3.8)); }
    if (N1.length > 1) tubeGeo([{ p: N1, c: '#ff3d8b' }, { p: L, c: '#2f8bff' }, { p: R, c: '#2f8bff' }], m.geometry); } };
})();
// grüne Linie am Boden: der freigegebene Weg bis zur Freigabegrenze
const ROUTEL = onGround(tubes(6), 7); ROUTEL.visible = false; scene.add(ROUTEL); let rtK = '';
function stepRoute() { const on = !!S.route && S.mode === 'taxi' && S.view !== 'cockpit'; ROUTEL.visible = on; if (!on) return; const e = wayEnd(), k = Math.round(S.s / 3) + '/' + Math.round(e); if (k === rtK) return; rtK = k; const P = []; for (let s = S.s; s <= e; s += 4) { const p = X.poseAt(PATH, s); P.push(V(p.nx, 0.4, p.nz)); } if (P.length > 1) tubeGeo([{ p: P, c: '#19d765' }], ROUTEL.geometry); }
const HOTL = onGround(tubes(4), 8); HOTL.visible = false; scene.add(HOTL);
tubeGeo(X.HOT.map(h => ({ p: [...Array(64)].map((_, i) => V(h.x + Math.cos(i / 64 * TAU) * h.r, 0.4, h.z + Math.sin(i / 64 * TAU) * h.r)), c: '#ff7a1a', closed: true })), HOTL.geometry);

/* ---------- Beschriftungen ---------- */
function tag(txt, small, c, get, show, pr) { const o = label('tag', get, show, pr); setLabel(o, txt + (small ? `<br><small>${small}</small>` : ''), c); return o; }
const acAt = (x, y, z) => { const c = Math.cos(craft.rotation.y), s = Math.sin(craft.rotation.y); return V(craft.position.x + x * c + z * s, craft.position.y + y, craft.position.z - x * s + z * c); };
const noQ = () => !S.quiz;
tag(CALL, 'A321neo', C.own, () => acAt(4, 9, 0), () => noQ() && S.view !== 'cockpit' && S.view !== 'man' && S.view !== 'line' && S.view !== 'sign' && S.mode !== 'push', 3);
tag('Beacon', 'before engine start', C.red, () => acAt(2, 6.6, 0), () => S.mode === 'push', 1);
tag('Navigation lights', 'red left · green right', C.green, () => acAt(-3.2, 4.6, -17.6), () => S.mode === 'push', 2);
const trW = () => trP ? V(trP.x, (trP.y || 0) + 9, trP.z) : V(0, -50, 0);
const tLand = tag('Landing A321', '', '#7c3aed', trW, () => noQ() && S.traffic === 'land', 2);
tag('Dash 8', '', '#7c3aed', trW, () => noQ() && (S.traffic === 'dash33' || S.traffic === 'give'), 2);
tag('Vehicle', 'without a clearance', C.amber, () => trP ? V(trP.x, 4, trP.z) : V(), () => S.traffic === 'car', 2);
tag('Hold line', '', C.red, () => { const h = nextHold(); return h ? V(h.h.x, 3, h.h.z) : V(0, -50, 0); }, () => S.mode === 'taxi' && S.free && S.view !== 'line' && !!nextHold() && nextHold().s - S.s < 250, 2);
tag('Clearance limit', '', C.red, () => { const h = nextHold(); return h ? V(h.h.x, 3, h.h.z) : V(0, -50, 0); }, () => S.mode === 'taxi' && !S.free && noQ() && S.view !== 'line' && S.view !== 'back' && S.view !== 'sign' && !!nextHold(), 3);
X.HOT.forEach(h => tag(h.id, h.t, '#e8730c', () => V(h.x + (h.id === 'HS 1' ? 0 : 0), 3, h.z + h.r), () => S.hot && noQ(), 1));
tag('Nose gear', '', '#ff3d8b', () => V(cur.nx, 0.5, cur.nz), () => S.track, 1); tag('Main gear', '', '#2f8bff', () => acAt(0, 0.5, -3.8), () => S.track, 1);
const HV = () => X.H[S.holdV || 'H1'], hp = (a, b, y) => { const h = HV(); return V(h.x - h.ux * a - h.uz * b, y || 0.2, h.z - h.uz * a + h.ux * b); };
const lineV = () => noQ() && (S.view === 'line' || S.view === 'back') && S.mode === 'taxi';
tag('Solid lines', 'your side: hold', C.amber, () => hp(2.1, -9.5), () => lineV() && HV().pat === 'A' && S.tod !== 'night', 1);
tag('Dashed lines', 'runway side', C.amber, () => hp(-0.2, 8), () => lineV() && HV().pat === 'A' && S.tod !== 'night', 1);
tag('Stop bar', '', C.red, () => hp(3.3, 0), () => lineV() && BARS[HV().id] && BARS[HV().id].lit && S.tod === 'night', 1);
tag('Runway guard lights', '', C.amber, () => hp(3.7, -15, 1.8), () => lineV() && HV().pat === 'A' && S.tod === 'night', 1);
tag('CAT II/III holding position', 'pattern B', C.red, () => hp(1, -4), () => lineV() && HV().pat === 'B', 1);
const sgF = (id, u) => { const m = SMESH[id]; const r = V(m.n.z, 0, -m.n.x); return m.p.clone().add(r.multiplyScalar(u * m.w)).add(V(0, 0.75, 0)); };
tag('Location', 'you are here', '#111214', () => sgF(S.focus, { N1: -0.13, Ae1: -0.02, Ae0: 0.27 }[S.focus] || 0), () => S.view === 'sign' && noQ() && /^(N1|Ae1|Ae0)$/.test(S.focus), 1);
tag('Direction', 'the way to go', '#ffd21f', () => sgF(S.focus, { N1: 0.36, Ae1: 0.33, Ae0: -0.25 }[S.focus] || 0), () => S.view === 'sign' && noQ() && /^(N1|Ae1|Ae0)$/.test(S.focus), 1);
tag('Mandatory', 'clearance needed', C.red, () => sgF(S.focus, 0.1), () => S.view === 'sign' && noQ() && /^(X[we]|A1|NE|B)/.test(S.focus || ''), 1);
tag('Tail', 'must be past the line', C.own, () => acAt(-22, 8, 0), () => S.tail && S.view !== 'sign', 1);
tag('Protected area', '90 m each side of the centreline', C.red, () => V(1060, 1, -75), () => PROT.visible && S.mode === 'sev', 2);

/* ---------- Kameras ---------- */
const V_T = [['chase', 'Behind', 'Behind'], ['cockpit', 'Cockpit', 'Cockpit'], ['above', 'From above', 'Above'], ['line', 'Holding position', 'Line']];
const VIEWS = { taxi: V_T, push: [['front', 'Ahead', 'Ahead'], ...V_T.slice(0, 2)], stand: [['man', 'Marshaller', 'Marsh.'], ['cockpit', 'Cockpit', 'Cockpit'], ['chase', 'Behind', 'Behind']], gun: [['cockpit', 'Cockpit', 'Cockpit'], ['chase', 'Behind', 'Behind'], ['tower', 'Tower', 'Tower']], sev: [['sevside', 'From the side', 'Side'], ['above', 'From above', 'Above'], ['cockpit', 'Cockpit', 'Cockpit']] };
let viewsK = '';
function buildViews() { if (viewsK === S.mode) return; viewsK = S.mode; const seg0 = $('#camSeg'); seg0.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg0.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (b.dataset.v === 'line') { const h = nextHold(); if (h && S.free) S.holdV = h.h.id; } go(b.dataset.v); })); }
const phone = () => matchMedia('(max-width:820px)').matches;
const FOLLOW = { chase: 1, above: 1 };
function camPose(id) {
  const f = Math.max(phone() ? 1.3 : 1, 1.2 / Math.max(0.5, camera.aspect)), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k || f)) });
  if (id === 'cockpit') return { cockpit: true, t: V(), p: V() };
  if (id === 'above') return S.mode === 'sev' ? far(V(900, 0, -50), V(780, 210, -260)) : far(acAt(14, 0, 0), acAt(-45, 105, 8));
  if (id === 'line' || id === 'back') { const s = id === 'back' ? -1 : 1; return far(hp(s > 0 ? 4 : 2, 0, 0.5), hp(s > 0 ? 11 : -26, s > 0 ? -27 : 13, s > 0 ? 13 : 8)); }
  if (id === 'sign') { const m = SMESH[S.focus] || SMESH.N1, d = Math.max(7, m.w * 1.9), r = V(m.n.z, 0, -m.n.x), t = m.p.clone().add(V(0, 0.3, 0)); return far(t, t.clone().add(m.n.clone().multiplyScalar(d)).add(r.multiplyScalar(d * 0.18)).add(V(0, 1.6, 0))); }
  if (id === 'hs1') return far(V(900, 0, -140), V(985, 165, -385)); if (id === 'hs2') return far(V(350, 0, -185), V(505, 120, -330));
  if (id === 'front') return far(acAt(14, 3, 0), acAt(66, 13, -34)); if (id === 'route') return far(V(888, 0, -240), V(905, 830, -1010)); if (id === 'give') return far(V(845, 0, -232), V(890, 200, -425));
  if (id === 'cross') return far(V(418, 3, -178), V(520, 36, -300)); if (id === 'lineup') return far(V(6, 4, -62), V(-112, 25, -186));
  if (id === 'sevside') return far(V(880, 3, -45), V(990, 30, -165)); if (id === 'car') return far(V(1200, 0, 0), V(1150, 24, -95));
  if (id === 'man') { const p = MAN.g.position; return far(p.clone().add(V(0, 1.35, 0)), p.clone().add(V(1.4, 1.75, 5.2)), Math.min(f, 1.5)); }
  if (id === 'tower') return far(GUN.p.clone().add(V(0, -8, 0)), GUN.p.clone().add(V(70, 12, 60)));
  if (S.mode === 'gun' && !S.air) return far(acAt(24, 8, 0), acAt(-62, 15, -20));
  return far(acAt(8, 4, 0), acAt(-60, 17, -20));
}
let tw = null, dragging = false, chaseK = 1; const lastC = V();
function go(id, instant) {
  chaseK = 1; S.view = id; const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === id)));
  instOn(); COCK.visible = !!c.cockpit; body.visible = !c.cockpit; blob.visible = true; lastC.copy(craft.position); const fv = c.cockpit ? 58 : 38; if (camera.fov !== fv) { camera.fov = fv; resize(); }
  if (c.cockpit) { tw = null; look.x = look.y = 0; cockpitCam(); dirty = true; if (LES) LES.refresh(); return; }
  const far0 = camera.position.distanceTo(c.p) > 700;
  if (instant || far0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
  dirty = true; if (LES) LES.refresh();
}
// Blick aus dem Cockpit: ziehen dreht den Kopf; bei Lichtsignalen schaut man zum Turm, am Standplatz zum Einwinker
const look = { x: 0, y: 0, on: false };
cv.addEventListener('pointerdown', e => { if (S.view === 'cockpit') { look.on = true; look.px = e.clientX; look.py = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch (q) {} } });
cv.addEventListener('pointermove', e => { if (!look.on) return; look.x = clamp(look.x - (e.clientX - look.px) * 0.0035, -1.5, 1.5); look.y = clamp(look.y + (e.clientY - look.py) * 0.003, -0.5, 0.4); look.px = e.clientX; look.py = e.clientY; dirty = true; });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { look.on = false; });
function cockpitCam() {
  craft.updateMatrixWorld(true); const p = craft.localToWorld(EYE.clone()); let a = 0, b = -0.03;
  const aim = S.mode === 'gun' ? GUN.p : S.mode === 'stand' ? MAN.g.position.clone().setY(1.2) : null;
  if (aim) { const l = craft.worldToLocal(aim.clone()).sub(EYE); a = Math.atan2(-l.z, l.x); b = Math.atan2(l.y, Math.hypot(l.x, l.z)); if (S.mode === 'stand') { a *= 0.6; b *= 0.8; } else { a *= 0.75; b -= 0.02; } }
  a += look.x; b += look.y; const d = V(Math.cos(b) * Math.cos(a), Math.sin(b), -Math.cos(b) * Math.sin(a)); const t = craft.localToWorld(EYE.clone().add(d.multiplyScalar(60)));
  camera.position.copy(p); controls.target.copy(t); camera.lookAt(t);
}

/* ---------- Bedienung ---------- */
function setTod(v) { S.tod = v; S.todOwn = v; if (S.mode === 'taxi') { setPath(NODES); } applyTheme(); wayDirty = true; changed(); syncUi(); }
$$('[data-tod]').forEach(b => b.addEventListener('click', () => setTod(b.dataset.tod)));
$$('[data-kt]').forEach(b => b.addEventListener('click', () => { S.vt = +b.dataset.kt * KT; if (+b.dataset.kt === 0) S.stop = null; else if (S.stop === 'line') S.stop = null; S.play = true; syncUi(); }));
$('#stopLine').addEventListener('click', () => { S.stop = 'line'; if (S.vt < 1) S.vt = 10 * KT; S.play = true; syncUi(); });
$$('#turnSeg [data-turn]').forEach(b => b.addEventListener('click', () => choose(b.dataset.turn)));
$('#greenBtn').addEventListener('change', e => { S.greens = e.target.checked; wayDirty = true; changed(); });
$('#hotBtn').addEventListener('change', e => { S.hot = e.target.checked; changed(); });
$('#newGame').addEventListener('click', () => { gameReset(); go('chase'); });
$('#sigPick').innerHTML = X.LIGHTS.map(l => `<button type="button" data-k="${l.id}"><i class="dot ${l.c}${l.f ? ' fl' : ''}"></i>${l.n}</button>`).join('');
$$('#sigPick [data-k]').forEach(b => b.addEventListener('click', () => { if (S.mode !== 'gun') applySet({ mode: 'gun', sig: b.dataset.k, air: S.air, view: 'cockpit' }); if (b.dataset.k === 'py' && !S.air) S.air = true; act('sig:' + b.dataset.k); }));
$$('#airSeg [data-a]').forEach(b => b.addEventListener('click', () => { applySet({ mode: 'gun', sig: S.sig === 'py' && b.dataset.a === '0' ? 'rs' : S.sig, air: b.dataset.a === '1', view: S.view === 'chase' ? 'chase' : 'cockpit' }); }));
$('#ackBtn').addEventListener('click', () => { if (S.mode !== 'gun') applySet({ mode: 'gun', sig: S.sig, air: S.air, view: 'chase' }); act('ack'); });
$('#marPick').innerHTML = X.MARSH.map(m => `<button type="button" data-k="${m.id}">${m.n}</button>`).join('');
$$('#marPick [data-k]').forEach(b => b.addEventListener('click', () => { if (S.mode !== 'stand') applySet({ mode: 'stand', marsh: b.dataset.k, view: 'man' }); act('marsh:' + b.dataset.k); }));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { S.rate = S.rate === 1 ? 2 : S.rate === 2 ? 4 : 1; syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !/range|checkbox/.test(e.target.type) || e.ctrlKey || e.metaKey) return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); return; }
  if (S.mode !== 'taxi' || !S.free || (e.target.getAttribute && e.target.getAttribute('role') === 'tab')) return; const st = [0, 5, 10, 20, 30];
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { const i = st.reduce((a, v, k) => Math.abs(v - S.vt / KT) < Math.abs(st[a] - S.vt / KT) ? k : a, 0), n = clamp(i + (e.key === 'ArrowUp' ? 1 : -1), 0, 4); S.vt = st[n] * KT; S.stop = null; S.play = true; syncUi(); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { choose('left'); e.preventDefault(); } if (e.key === 'ArrowRight') { choose('right'); e.preventDefault(); }
});
let jKey = '';
function turnPanel() {
  const j = junction(), near = j && j.s - S.s < 260 && !S.to && G.ph !== 'takeoff' && Math.abs(cur.nz) > 30; const key = near ? Object.keys(j.c).join() + j.cur + j.i : '';
  if (key === jKey) return; jKey = key; $('#turnBox').hidden = !near;
  if (near) $$('#turnSeg [data-turn]').forEach(b => { b.disabled = !j.c[b.dataset.turn]; b.setAttribute('aria-pressed', String(j.cur === b.dataset.turn)); });
}
// Karte: am Handy nicht über Nahaufnahmen von Linie und Schild
function instOn() { $('#inst').hidden = S.mode === 'gun' || S.mode === 'stand' || !!S.quiz || (phone() && /^(line|back|sign)$/.test(S.view)); }
function syncUi() {
  const pr = (s, f) => $$(s).forEach(b => b.setAttribute('aria-pressed', String(f(b))));
  pr('[data-tod]', b => b.dataset.tod === S.tod); pr('[data-kt]', b => Math.abs(+b.dataset.kt - S.vt / KT) < 0.5 && S.stop !== 'line'); $('#stopLine').setAttribute('aria-pressed', String(S.stop === 'line'));
  pr('#sigPick [data-k]', b => S.mode === 'gun' && b.dataset.k === S.sig); pr('#airSeg [data-a]', b => (b.dataset.a === '1') === S.air); pr('#marPick [data-k]', b => S.mode === 'stand' && b.dataset.k === S.marsh);
  $$('#sigPick [data-k=py]').forEach(b => { b.disabled = false; });
  $('#greenBtn').checked = S.greens; $('#hotBtn').checked = !!S.hot; $('#playBtn').innerHTML = S.play ? PAUSE_I : PLAY_I; $('#playBtn').setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate);
  const m = X.MARSH.find(q => q.id === S.marsh), l = X.LIGHTS.find(q => q.id === S.sig);
  setOut('#marTxt', S.mode === 'stand' ? `<b>${m.n}</b> ${m.d}` : 'Pick a signal.'); setOut('#sigTxt', `<b>On the ground:</b> ${l.gnd || 'not used'}<br><b>In flight:</b> ${l.air}`);
  setOut('#ackTxt', `Acknowledge ${S.air ? 'in flight' : 'on the ground'}: ${X.ACK[(S.air ? 'a' : 'g') + (S.tod === 'night' ? 'n' : 'd')].toLowerCase()}.`);
  setOut('#hudT', S.mode === 'gun' ? 'Light signal' : S.mode === 'stand' ? 'Stand 21' : S.mode === 'sev' ? 'Runway incursion' : CALL);
  document.body.classList.toggle('quiz-on', !!S.quiz && !QZ.answered); instOn();
  HOTL.visible = !!S.hot; jKey = '?'; gamePanel(); turnPanel(); if (LES) LES.refresh(); changed();
}
function changed() { dirty = true; }
function buildInfo() {
  const sp = [['Hold line, CAT I, code 4', '90 m from the centreline'], ['Pattern A', '2 solid (holding side) + 2 dashed'], ['Pattern B', 'ladder, further from the runway'], ['Stop bar', 'red: never cross when lit'], ['Runway guard lights', 'yellow, flashing in pairs'], ['Taxiway lights', 'green centreline, blue edge'], ['Mandatory sign', 'white on red'], ['Location sign', 'yellow on black'], ['Direction sign', 'black on yellow'], ['Taxiway letters not used', 'I, O, X']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov / 2 * DEG) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); MAP.size(); dirty = true;
}
window.addEventListener('resize', resize);
const themeCh = () => { if (S.todOwn === false && !(curSet && curSet.tod)) S.tod = isDark() ? 'night' : 'day'; applyTheme(); syncUi(); };
new MutationObserver(themeCh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeCh);
themeHooks.push(cloudsOn);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function frame(dt, now) {
  const sub = Math.max(1, Math.ceil(dt * S.rate / 0.05));
  for (let i = 0; i < sub; i++) { const d = dt * S.rate / sub; if (S.waitLand && landPassed()) S.waitLand = false; const vt = S.vt, wait = S.waitLand && nextNode() && S.clr.has('H1') && S.s > HLD.find(o => o.h.id === 'H1').s - 4; if (wait) S.vt = 0; stepWorld(S.play ? d : 0); if (wait && !S.inc) S.vt = vt; gameStep(); }
  if (S.play) for (const f of FANS) { f.a += Math.min(0.16, dt * 8); if (S.view !== 'cockpit') f.set(f.a); }
  acLights(now / 1000); stepRgl(now / 1000); TRK.step(); stepRoute();
  const delta = craft.position.clone().sub(lastC); lastC.copy(craft.position);
  if (S.view === 'cockpit') cockpitCam();
  else if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; if (FOLLOW[S.view]) { tw.p1.add(delta); tw.t1.add(delta); }
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null;
  } else {
    if (FOLLOW[S.view] && delta.lengthSq() > 0) { camera.position.add(delta); controls.target.add(delta); }
    if (S.view === 'chase' && !dragging && S.mode === 'taxi' && S.v > 0.3) { const c = camPose('chase'), k = 1 - Math.exp(-dt * 0.7); camera.position.lerp(c.p, k * chaseK); controls.target.lerp(c.t, k * chaseK); }
    controls.update();
  }
  controls.enabled = S.view !== 'cockpit';
  if (camera.position.y < 0.6) camera.position.y = 0.6;
  const dist = camera.position.distanceTo(controls.target), nr = S.view === 'cockpit' ? 0.3 : clamp(Math.min(dist * 0.02, camera.position.y * 0.3), 0.15, 40);
  if (Math.abs(camera.near - nr) / nr > 0.2) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (now - lastUi > 150) { lastUi = now; const h = hudHtml(); if ($('#hudTab')._h !== h) { $('#hudTab')._h = h; $('#hudTab').innerHTML = h; } updCall(); gamePanel(); turnPanel(); if (!$('#inst').hidden) MAP.draw(); }
  renderer.render(scene, camera); updLabels();
}
controls.addEventListener('start', () => { tw = null; dragging = true; chaseK = 0; }); controls.addEventListener('end', () => { dragging = false; });
let RUNLOOP = true;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (RUNLOOP) frame(dt, now); }

/* ---------- Los ---------- */
buildSigns(); buildLessons(); buildInfo();
const START = { mode: 'taxi', at: ['I1', 330], view: 'chase', v: 15, clr: [], greens: true };
const TABS = { taxi: () => { gameReset(); go('chase'); }, signals: () => { applySet({ mode: 'stand', marsh: 'ahead', view: 'man' }); } };
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz) quizOff(); if (n === 'taxi' && !(S.mode === 'taxi' && S.free)) TABS.taxi(); if (n === 'signals' && S.mode !== 'stand' && S.mode !== 'gun') TABS.signals(); if (n === 'lessons' && (S.free || (LES.current >= 0 && curSet !== LESSONS.filter(l => !l.g)[LES.current].set))) applySet(LES.current >= 0 ? LESSONS.filter(l => !l.g)[LES.current].set : START); syncUi(); }, onLayout: resize });
resize(); if (LES.current < 0) applySet(START); go(S.view, true); syncUi();
setTimeout(() => $('#hint').classList.add('gone'), 7000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
