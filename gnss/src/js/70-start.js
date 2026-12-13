// Ansichten, Bedienung, hell/dunkel, Schleife und Start.

/* ---------- Ansichten ---------- */
function camPose(id, cam) {
  const asp = stage.clientWidth / Math.max(1, stage.clientHeight), ph = asp < 1.1, k = ph ? 1.5 : 1;
  if (cam && cam.ll) return [llh(cam.ll[0], cam.ll[1], cam.d * k), new T.Vector3()];
  if (cam === 'sbas') { // Erde und beide EGNOS-Satelliten im Bild, Linien quer zur Blickrichtung
    if (ph) { const t = new T.Vector3(21.8, 1.8, 2.0); return [t.clone().add(llh(25, 45, 1).multiplyScalar(68)), t]; }
    const t = new T.Vector3(23.4, -1.4, -0.4); return [t.clone().add(llh(45, -45, 1).multiplyScalar(56)), t]; }
  if (cam === 'gbas') { const t = APT.clone().addScaledVector(UP, 0.02); return [APT.clone().add(enu(-0.45, -1.7, 1.0).multiplyScalar(ph ? 1.35 : 1)), t]; }
  if (id === 'pole') return [new T.Vector3(0, 98 * k, 0.01), new T.Vector3()];
  if (id === 'eu') { const t = R0.clone().addScaledVector(UP, 7.5); return [t.clone().add(enu(-0.42, -0.8, 0.46).normalize().multiplyScalar(72 * k)), t]; }
  if (id === 'rx') { const t = R0.clone().addScaledVector(UP, 0.5); return [R0.clone().add(enu(-1.3, -5.2, 1.7).multiplyScalar(ph ? 1.4 : 1)), t]; }
  return [llh(24, 12, 100 * (ph ? 1.3 : 1)), new T.Vector3()];
}
let tw = null;
function go(id, cam) {
  S.view = id; S.camId = typeof cam === 'string' ? cam : null; const [p, t] = camPose(id, cam);
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: p, t1: t, s: performance.now(), d: matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 1200 };
  $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  horG.visible = SHOW.horizon && id === 'rx' && S.camId !== 'gbas';
  dirty = true;
}
function keepOut() { if (camera.position.length() < RE + 0.03) camera.position.setLength(RE + 0.03); }
function updNear() { const n = clamp((camera.position.length() - RE) * 0.25, 0.004, 1.5); if (Math.abs(n - camera.near) > camera.near * 0.1) { camera.near = n; camera.updateProjectionMatrix(); } }

/* ---------- Bedienung ---------- */
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function playUi() { const b = $('#playBtn'); b.innerHTML = S.play ? PAUSE_I : PLAY_I; b.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#spdBtn').textContent = (SPEEDS.find(x => x[0] === S.spd) || SPEEDS[1])[1]; }
function syncUi() {
  $('#mask').value = S.mask; $('#maskOut').textContent = S.mask + '°';
  $('#clk').value = S.clock; $('#clkOut').textContent = S.clock >= 1000 ? f1(S.clock / 1000).replace('.0', '') + ' ms' : S.clock + ' µs';
  $('#tday').value = Math.floor((((S.t % 86400) + 86400) % 86400) / 60); $('#tdayOut').textContent = hhmm(S.t);
  $('#capBtn').checked = S.caps; $('#ionoBtn').checked = S.iono; $('#ctrlBtn').checked = S.ctrl; $('#baroBtn').checked = S.baro;
  syncSystems(); playUi();
  iono.visible = S.iono; gbasG.visible = S.gbas;
  STATIONS.forEach(st => { st.m.visible = st.g === 'ctrl' ? S.ctrl : S.sys.sbas; });
  rimsPins.forEach(r => { r.m.visible = S.sys.sbas; });
  orbG.visible = SHOW.orbits; ['gps', 'gal', 'glo', 'bds'].forEach(k => { ORB[k].visible = S.sys[k]; }); geoRing.visible = SHOW.orbits && (S.sys.sbas || S.sys.bds);
  horG.visible = SHOW.horizon && S.view === 'rx' && S.camId !== 'gbas';
  satColors(); buildOrbits(); skyLegend(); buildMask(); updLabelText();
  uiDirty = true; dirty = true;
}
$$('#camSeg button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
$('#playBtn').addEventListener('click', () => { S.play = !S.play; playUi(); });
$('#spdBtn').addEventListener('click', () => { const i = SPEEDS.findIndex(x => x[0] === S.spd); S.spd = SPEEDS[(i + 1) % SPEEDS.length][0]; playUi(); });
$('#tday').addEventListener('input', () => { S.play = false; playUi(); S.t = Math.floor(S.t / 86400) * 86400 + +$('#tday').value * 60; $('#tdayOut').textContent = hhmm(S.t); needCompute = true; });
$('#mask').addEventListener('input', () => { S.mask = +$('#mask').value; $('#maskOut').textContent = S.mask + '°'; buildMask(); needCompute = true; });
$('#clk').addEventListener('input', () => { S.clock = +$('#clk').value; if (!S.caps) { S.caps = true; $('#capBtn').checked = true; } syncUi(); needCompute = true; });
$('#baroBtn').addEventListener('change', () => { S.baro = $('#baroBtn').checked; needCompute = true; });
$('#capBtn').addEventListener('change', () => { S.caps = $('#capBtn').checked; G.capSats = []; needCompute = true; if (S.caps && S.view !== 'rx') go('rx'); });
$('#ionoBtn').addEventListener('change', () => { S.iono = $('#ionoBtn').checked; iono.visible = S.iono; needCompute = true; });
$('#ctrlBtn').addEventListener('change', () => { S.ctrl = $('#ctrlBtn').checked; syncUi(); });
$('#lblBtn').addEventListener('change', () => { SHOW.labels = $('#lblBtn').checked; dirty = true; });
$('#orbBtn').addEventListener('change', () => { SHOW.orbits = $('#orbBtn').checked; syncUi(); });
$('#lineBtn').addEventListener('change', () => { SHOW.lines = $('#lineBtn').checked; needCompute = true; });
$('#sigBtn').addEventListener('change', () => { SHOW.pulses = $('#sigBtn').checked; dirty = true; });
$('#horBtn').addEventListener('change', () => { SHOW.horizon = $('#horBtn').checked; syncUi(); });
$('#faultBtn').addEventListener('click', () => act('fault'));
$('#only5Btn').addEventListener('click', () => act('only5'));
$('#poorBtn').addEventListener('click', () => act('geo:poor'));
$('#allOnBtn').addEventListener('click', () => act('allon'));
$('#sysList').addEventListener('change', e => { const k = e.target.dataset.sys; if (!k) return; S.sys[k] = e.target.checked; G.capSats = []; if (S.sel && !S.sys[SAT[S.sel].sys]) S.sel = null; compute(); syncUi(); });
function select(id) { S.sel = S.sel === id ? null : id; uiDirty = true; dirty = true; updLabelText(); }
$('#sky').addEventListener('click', e => { const g = e.target.closest('.s'); if (g) select(g.dataset.id); });
$('#selDet').addEventListener('click', e => { const b = e.target.closest('[data-sa]'); if (!b || !S.sel) return; const id = S.sel;
  if (b.dataset.sa === 'off') { if (S.off.has(id)) S.off.delete(id); else S.off.add(id); } else S.fault = S.fault === id ? null : id;
  compute(); syncUi(); });
// Satellit im Bild antippen
let down = null;
cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; $('#hint').classList.add('gone'); });
cv.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; down = null;
  const r = cv.getBoundingClientRect(); let best = null, bd = 24;
  for (const s of SATS) { if (!S.sys[s.sys] || behind(s.p)) continue; v3.copy(s.p).project(camera); if (v3.z > 1) continue;
    const d = Math.hypot(r.left + (v3.x + 1) / 2 * r.width - e.clientX, r.top + (1 - v3.y) / 2 * r.height - e.clientY); if (d < bd) { bd = d; best = s; } }
  if (best) select(best.id); else if (S.sel) select(S.sel);
});
addEventListener('keydown', e => { if (e.target.closest('input,select,textarea,button')) return; if (e.key === ' ') { e.preventDefault(); S.play = !S.play; playUi(); } });

/* ---------- Hell und dunkel ---------- */
function applyTheme() {
  const d = isDark(); TH = THEME[d ? 'dark' : 'light'];
  amb.intensity = TH.amb; sunL.intensity = TH.sun; atmU.uC.value.set(TH.atm); atmU.uK.value = TH.atmK;
  horDisc.material.color.set(0x9fb3d6); horDisc.material.opacity = 0.12;
  buildOrbits(); needCompute = true; dirty = true;
}
new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

/* ---------- Schleife ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov / 2 * DEG) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  const small = w < 600; satPx = small ? 24 : 30; planePx = small ? 30 : 38; stPx = small ? 6 : 7; satGlow.material.uniforms.uS.value = (small ? 24 : 32) * Math.min(2, devicePixelRatio || 1); dirty = true;
}
let last = performance.now(), lastUi = 0, nPulse = 0;
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (S.play) { S.t += dt * S.spd; needCompute = true; }
  if (tw) {
    const k = Math.min(1, (now - tw.s) / tw.d), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); const mn = Math.min(tw.p0.length(), tw.p1.length()) * 0.85; if (camera.position.length() < mn) camera.position.setLength(mn);
    controls.target.lerpVectors(tw.t0, tw.t1, e); if (k >= 1) tw = null; dirty = true;
  }
  if (controls.update()) dirty = true;
  if (needCompute) { compute(); needCompute = false; }
  if (dirty || SHOW.pulses && nPulse > 0 && !document.hidden) {
    keepOut(); updNear(); placeSats(); placePlane(); placeStations(); drawCaps();
    const sel = S.sel && SAT[S.sel]; selRing.visible = !!(sel && S.sys[sel.sys]); if (selRing.visible) placeRing(selRing, sel.p, 18);
    const bad = S.fault && SAT[S.fault]; badRing.visible = !!(bad && S.sys[bad.sys] && bad.vis && !bad.excl); if (badRing.visible) placeRing(badRing, bad.p, 22);
    nPulse = updPulses(dt);
    renderer.render(scene, camera); updLabels(); dirty = false;
  }
  if (uiDirty && now - lastUi > 180) {
    hud(); skyPlot(); dopPanel(); selDetail(); updLabelText();
    $('#clock').textContent = hhmm(S.t) + ' UTC'; if (S.play) { $('#tday').value = Math.floor((((S.t % 86400) + 86400) % 86400) / 60); $('#tdayOut').textContent = hhmm(S.t); }
    lastUi = now; uiDirty = false;
  }
  requestAnimationFrame(tick);
}
controls.addEventListener('change', () => { dirty = true; });
controls.addEventListener('start', () => { tw = null; });

/* ---------- Start ---------- */
Rahmen.init({ onLayout: resize, onTab() { dirty = true; uiDirty = true; } });
new ResizeObserver(resize).observe(stage);
buildLessons(); buildSystems(); buildInfo(); applyTheme(); resize();
S.t = 12 * 3600; S.play = true; compute(); syncUi();
{ const [p0, t0] = camPose('all'); camera.position.copy(p0); controls.target.copy(t0); go('all'); }
requestAnimationFrame(tick);
window.GNX = { S, G, SAT, SATS, go, openLesson, act, compute, syncUi, select, Rahmen: window.Rahmen, camPose, llh, enu, APT, R0, UP, T,
  set(o) { Object.assign(S, o); if (o.t !== undefined) S.t = o.t * 3600; compute(); syncUi(); },
  cam(p, t) { tw = null; camera.position.set(...p); controls.target.set(...t); controls.update(); dirty = true; } };
