// Start: Szene wählen, Zeit, Kameras, Bedienung, hell/dunkel, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
const tSl = $('#tSl'), hasTime = () => /^(flight|fall|land)$/.test(S.scene);
function setTime(t) { S.t = clamp(t, 0, tMax()); changed(); }
function setScene(sc, view) {
  S.scene = sc; tw = null; if (sc === 'sys') sysReset(); recompute(); S.t = startT(); $('#timebar').hidden = !hasTime(); stage.classList.toggle('ar-has-time', hasTime()); buildViews(); S.view = view; placeAll(0); go(view, true); changed();
}

/* ---------- Kameras ---------- */
const VW = { chase: ['Behind', 'Behind'], side: ['From the side', 'Side'], noz: ['At the nozzle', 'Nozzle'], pilot: ['Pilot’s view', 'Pilot'], over: ['Overview', 'All'], xray: ['From above', 'Above'], snoz: ['At the nozzle', 'Nozzle'], sback: ['From behind', 'Behind'], fside: ['From the side', 'Side'], fgnd: ['From the ground', 'Ground'], sover: ['From above', 'Above'], sside: ['From the side', 'Side'], cside: ['From the side', 'Side'], gear: ['At the wheels', 'Wheels'], front: ['From the front', 'Front'] };
function buildViews() {
  const seg = $('#camSeg'), L = VIEWS[S.scene], k = S.scene; if (seg._k === k) return; seg._k = k;
  seg.innerHTML = L.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === S.view}"><span class="w">${VW[v][0]}</span><span class="s">${VW[v][1]}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('view:' + b.dataset.v); if (LES) LES.refresh(); }));
}
const fixed = () => S.scene === 'fall' || S.scene === 'sep' || S.view === 'over' || S.view === 'cside', CUSTOM = v => v === 'pilot';
const yaw = (v, psi) => { const c = Math.cos(psi), s = Math.sin(psi), x = v.x * c - v.z * s; v.z = v.x * s + v.z * c; v.x = x; return v; };   // Vektor aus Flugzeugrichtung in die Karte
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.15 : 1, 1.35 / asp), P = (t, o, q) => ({ t, p: t.clone().add(o.multiplyScalar(q === undefined ? f : q)) }), c = craft.position.clone(), psi = cur.psi, R = (t, o, q) => P(c.clone().add(yaw(t, psi)), yaw(o, psi), q);
  if (S.scene === 'fall') { const p = FL[S.place]; return id === 'fgnd' ? S.place === 'town' && S.h < 3000 ? P(V(p.x - 100, 330, p.z), V(1000, 110, 1500), 1) : P(V(p.x - 300, S.h * FT * 0.62, p.z), V(1100, 90 - S.h * FT * 0.62, 1500 + S.h * FT * 0.9), 1) : P(V(p.x - 700, 1400, p.z), V(0, 1500, 16500)); }
  if (S.scene === 'sep') { const o = SEPG.position, y = sepY(-1000); return id === 'sover' ? P(V(o.x - 40000, y, o.z), V(6000, 138000, 72000)) : id === 'sside' ? P(V(o.x - 38000, y + 16000 * f, o.z), V(0, 15000, 112000)) : P(V(o.x - 24000, y, o.z), V(-92000, 26000, 14000)); }
  if (id === 'over') return S.plan === 'now' ? P(V(6000, 0, -1500), V(-4500, 24000, 19000)) : P(V(12500, 0, -5500), V(-8000, 39000, 31000)); if (id === 'cside') return P(V(CL.x0 + CL.L * 0.6, CL.h0 + 130, 0), V(-300, 360, 4700));
  if (id === 'xray') return R(V(-4, 4, 0), V(-34, 92, 0)); if (id === 'snoz' || id === 'noz') { const t = acPt(-12, 6, -23); return { t, p: acPt(-12 - 32 * f, 6 + 11 * f, -23 - 4 * f) }; } if (id === 'sback') return R(V(0, 5, 0), V(-92, 24, 0));
  if (S.scene === 'land' || c.y < 30) c.y = Math.max(c.y, 0);
  if (id === 'chase') return R(V(8, 5, 0), V(-128, 26, 34)); if (id === 'front') return R(V(0, 6, 0), V(560, 14, 0)); if (id === 'gear') return R(V(2, 2.6, 0), V(-17, 0.2, 20)); return R(V(0, 6, 0), V(6, 8, 122));
}
let tw = null;
function go(id, instant) {
  const was = fixed(), old = S.view; S.view = id; const jump = instant || CUSTOM(id) || CUSTOM(old) || was !== fixed() || id === 'front' || old === 'front';
  buildViews(); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === id))); { const sg = $('#camSeg'), a = sg.querySelector(`[data-v=${id}]`); if (a) sg.scrollLeft = a.offsetLeft - (sg.clientWidth - a.offsetWidth) / 2; } dirty = true;
  const fv = id === 'pilot' ? 50 : id === 'front' ? 12 : 38; if (camera.fov !== fv) { camera.fov = fv; resize(); }
  const lim = S.scene === 'sep' ? [20000, 190000] : id === 'over' || S.scene === 'fall' ? [300, 60000] : id === 'cside' ? [300, 12000] : id === 'front' ? [150, 1500] : [8, 1200]; controls.minDistance = lim[0]; controls.maxDistance = lim[1]; controls.maxPolarAngle = Math.PI * (S.scene === 'flight' || S.scene === 'sys' ? 0.62 : 0.497); controls.enabled = !CUSTOM(id); placeAll(0); if (CUSTOM(id)) { tw = null; pilotCam(); return; }
  const c = camPose(id); if (id === 'fgnd') controls.maxPolarAngle = Math.PI * 0.62;
  if (jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.up.set(0, 1, 0); camera.position.copy(c.p); controls.target.copy(c.t); controls.enableDamping = false; controls.update(); controls.enableDamping = true; tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 };
}
// Blick aus dem linken Sitz: dreht mit dem Flugzeug, etwas nach unten geneigt
const Q0 = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -Math.PI / 2), Q1 = new T.Quaternion(), EX = V(1, 0, 0);
function pilotCam() { camera.position.copy(acPt(33.4, 7.1, -0.55)); Q1.setFromAxisAngle(EX, -(phone() ? 6.5 : 5) * DEG); camera.quaternion.copy(craft.quaternion).multiply(Q0).multiply(Q1); controls.target.copy(camera.position).add(V(100, -4, 0)); }

/* ---------- Bedienung ---------- */
$$('.pick [data-g], .ar-seg [data-g], .btn[data-g]').forEach(b => b.addEventListener('click', () => { act(b.dataset.g); if (LES) LES.refresh(); }));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
// Regler: Zahl läuft mit, gerechnet wird beim Loslassen
const SLD = [['#towSl', 'tow', '#towOut', v => v + ' t'], ['#htSl', 'h', '#htOut', v => fmt(v) + ' ft'], ['#tpSl', 'temp', '#tpOut', v => neg(v) + ' °C'], ['#lwSl', 'lw', '#lwOut', v => v + ' t'], ['#skSl', 'sink', '#skOut', v => v + ' ft/min'], ['#cwSl', 'cw', '#cwOut', v => v + ' t']];
for (const [i, k, o, f] of SLD) { $(i).addEventListener('input', e => setOut(o, f(+e.target.value))); $(i).addEventListener('change', e => { act(k + ':' + e.target.value); if (LES) LES.refresh(); }); }
const jp = f => () => { f(); if (LES) LES.refresh(); }, nz = (l, r) => act('noz:' + (l && r ? 'b' : l ? 'l' : r ? 'r' : '0'));
$('#jpA').addEventListener('click', jp(() => act('arm:' + (S.arm && S.scene === 'sys' ? 0 : 1)))); $('#jpL').addEventListener('click', jp(() => nz(!/l|b/.test(S.noz), /r|b/.test(S.noz)))); $('#jpR').addEventListener('click', jp(() => nz(/^(l|b|one_l)$/.test(S.noz), !/r|b/.test(S.noz))));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (hasTime() && !S.play && S.t >= tMax() - 0.05) setTime(startT()); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(startT()); S.play = true; syncUi(); });
$('#rateBtn').addEventListener('click', () => { const L = S.scene === 'land' ? [0, 0.5, 0.25, 2] : [0, 1, 10, 60]; S.rate = L[(L.indexOf(S.rate) + 1) % L.length]; syncUi(); if (LES) LES.refresh(); });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === ' ') { togglePlay(); e.preventDefault(); } });
function syncUi() {
  $$('.ar-side .pick [data-g], .ar-side .ar-seg [data-g]').forEach(b => b.setAttribute('aria-pressed', String(isActive(b.dataset.g))));
  $('#lblBtn').checked = S.labels; for (const [i, k, o, f] of SLD) { $(i).value = S[k]; setOut(o, f(S[k])); }
  const sy = S.scene === 'sys', set = (id, on) => { const b = $(id); b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', String(!!on)); setOut(b, on ? id === '#jpA' ? 'ARMED' : 'ON' : 'OFF'); }; set('#jpA', sy && S.arm); set('#jpL', sy && S.arm && /l|b/.test(S.noz)); set('#jpR', sy && S.arm && /r|b/.test(S.noz));
  tSl.max = tMax(); tSl.value = S.t; setOut('#tOut', mmss(S.t)); setOut('#rateBtn', S.rate ? { 0.5: '×½', 0.25: '×¼' }[S.rate] || '×' + S.rate : S.scene === 'land' ? '×1' : 'Auto');
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#hudT', { sys: 'Fuel system', fall: 'Falling fuel', sep: 'Other aircraft', climb: 'Go-around climb' }[S.scene] || 'Boeing 777-9'); changed();
}

/* ---------- Grösse ---------- */
// Das Motiv rückt nach links, solange die Wertekarte rechts oben im Bild liegt
let shX = 0; const hudW = () => { const h = $('#hud'); return S.view !== 'pilot' && h.offsetWidth && h.offsetHeight ? h.offsetWidth * (phone() ? 0.3 : 0.4) : 0; };
function shift(dt) { const to = hudW(), w = stage.clientWidth, h = stage.clientHeight; if (Math.abs(to - shX) < 0.5) return; shX = dt ? shX + (to - shX) * Math.min(1, dt * 5) : to; if (shX < 1) camera.clearViewOffset(); else camera.setViewOffset(w, h, shX, phone() ? -shX * 0.75 : 0, w, h); dirty = true; }
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.clearViewOffset(); camera.updateProjectionMatrix(); shX = 0; shift(0); PX.k = 2 * Math.tan(camera.fov / 2 * DEG) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true; uiDirty = true;
}
let lastAsp = 0;
function fitView() { resize(); const a = camera.aspect; if (cur && Math.abs(a - lastAsp) > 0.05 && !tw && !CUSTOM(S.view)) go(S.view, true); lastAsp = a; }
window.addEventListener('resize', fitView);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
function drawPanels(now) { if (now - lastPanel < 300) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('plan')) planPanel(); if (vis('sys')) sysPanel(); if (vis('fuel')) fuelPanel(); if (vis('land')) landPanel(); }
let last = performance.now(), lastUi = 0; const _b = V(0, 0, 0), _w = V(0, 0, 0);
// Kamera fliegt mit und dreht mit dem Kurs; b: alter Ort des Flugzeugs, dpsi: Änderung des Kurses
// An der Düse geht sie auch mit Querlage und Pitch mit (_m: Lage vorher rückwärts, nachher vorwärts).
const _m = new T.Matrix4();
function follow(p, b, dpsi) { if (/noz/.test(S.view)) { p.applyMatrix4(_m); return; } _w.copy(p).sub(b); yaw(_w, dpsi); p.copy(_w).add(craft.position); }
function step(now, dt) {
  const run = S.play ? dt : 0; shift(dt);
  if (hasTime() && S.play) { S.t = Math.min(tMax(), S.t + dt * rateNow()); if (S.t >= tMax()) { S.play = false; syncUi(); } }
  _b.copy(craft.position); _m.copy(craft.matrixWorld).invert(); const psi0 = cur.psi; if (dirty || S.play) placeAll(run); _m.premultiply(craft.matrixWorld); const dpsi = cur.psi - psi0, moved = Math.abs(dpsi) > 1e-7 || /noz/.test(S.view) || !_b.equals(craft.position);
  acLights(now / 1000, cur.gear || 0); if (S.play || tw) dirty = true;
  const low = S.scene === 'land' || (S.scene === 'flight' && craft.position.y < 60), nearG = low && S.view === 'gear', yb = _b.y; if (nearG) { _b.y = _b.y - nearY(_b.y); }
  if (CUSTOM(S.view)) pilotCam();
  else {
    if (!fixed() && moved) { const L = tw ? [tw.p0, tw.t0, tw.p1, tw.t1] : [camera.position, controls.target], cy = craft.position.y; if (nearG) craft.position.y = cy - nearY(cy); for (const p of L) { const y = p.y; follow(p, _b, dpsi); if (nearG) p.y = y + nearY(cy) - nearY(yb); } craft.position.y = cy; }
    if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; dirty = true; camera.lookAt(controls.target); }
    else { if (controls.update()) dirty = true; if (camera.position.y < 0.7) camera.position.y = 0.7; }
  }
  const dist = camera.position.distanceTo(controls.target), nr = CUSTOM(S.view) ? 0.8 : clamp(Math.min(dist * 0.03, camera.position.y * 0.3), 0.15, S.scene === 'sep' ? 1500 : dist > 3000 ? 120 : 6);
  if (Math.abs(camera.near - nr) / nr > 0.2) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (now - lastUi > 100 || uiDirty) { lastUi = now; uiDirty = false; drawHud(); if (hasTime()) { setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl) tSl.value = S.t; } }
  for (const I of NEARBY) I.visible = camera.position.y < 5200; TUFT.visible = camera.position.y < 26 && camera.fov > 20; terrU.uNT.value += run;
  if (dirty) { dirty = false; renderer.render(scene, camera); labelText(); updLabels(); }
  updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); drawPanels(now);
}
// Nahe Kameras gehen dicht über der Piste nur halb mit: so sieht man das Flugzeug sinken
function nearY(h) { return h < 3 ? h * 0.4 : h - 1.8; }
let hold = false;
function tick(now) { requestAnimationFrame(tick); if (hold) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); resize(); S.at = 'on'; setScene('flight', 'chase');
const TABS = { plan: ['flight'], sys: ['sys'], fuel: ['fall', 'sep'], land: ['land', 'climb'] };
Rahmen.init({ onTab: n => { const d = TABS[n]; if (d && !d.includes(S.scene)) { loadSet({}); setScene(d[0], VIEWS[d[0]][0]); S.play = true; } syncUi(); }, onLayout: fitView });
syncUi(); lastAsp = camera.aspect; setTimeout(() => $('#load').classList.add('done'), 7000); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000); requestAnimationFrame(tick);
window.JETT = { S, JM, SM, go, act, openLesson, setScene, setTime, syncUi, camera, controls, lessonItems, LESSONS, renderer, scene, craft, step, run: () => RUN, lan: () => LAN, cur: () => cur, tMax, hold: v => { hold = v; } };
