// Ansichten, Bedienung, hell/dunkel, Schleife und Start.

/* ---------- Ansichten ---------- */
const SM = (S0 + S1) / 2 - 150; // Mitte des Schnitts
const sideOf = (() => { // von welcher Seite der Wand sieht man den Sender links?
  const c = dirAt(SM), t = dirAt(SM + 10).sub(c).normalize(), r = new T.Vector3().crossVectors(PN.clone().negate(), c);
  return r.dot(t) > 0 ? PN.clone() : PN.clone().negate();
})();
function camPose(id, cam) {
  const w = stage.clientWidth || 800, h = stage.clientHeight || 600, asp = w / h, ph = asp < 1.1;
  const hfov = 2 * Math.atan(Math.tan(18 * DEG) * asp);
  const fit = (half, vhalf) => Math.max(half / Math.tan(hfov / 2), vhalf / Math.tan(18 * DEG));
  if (id === 'hf' && cam === 'near') { // nahe beim Sender: Bodenwelle und Raumwelle des NDB
    const t = at(520, 70), up = t.clone().normalize(), d = fit(0.78, 0.36);
    return [t.clone().addScaledVector(sideOf, d * 0.96).addScaledVector(up, d * 0.26), t];
  }
  if (id === 'hf') { // Wand von der Seite, leicht von oben; der Sender links
    const t = at(SM + 80, ph ? 40 : 110), up = t.clone().normalize(), d = fit(2.55, 1.15) * (ph ? 1.05 : 1.02);
    return [t.clone().addScaledVector(sideOf, d * 0.96).addScaledVector(up, d * 0.28), t];
  }
  if (id === 'vhf') { // von der Seite, fast waagrecht: die Wölbung der Erde zwischen Station und Flugzeug
    const e = Math.max(G.vhfNm * NM, S.d) + 120, sm = (e - 60) / 2, t = atV(sm, S.alt * FT * 0.35), up = t.clone().normalize(), d = fit(e / 2000 + 0.06, 0.32) * (ph ? 1.1 : 1.05);
    return [t.clone().addScaledVector(sideOf, d * 0.985).addScaledVector(up, d * 0.17), t];
  }
  if (id === 'sat' && !S.geo) return [llh(42, -40, 1).multiplyScalar(ph ? 36 : 28), new T.Vector3()]; // nur Iridium: die Erde gross
  if (id === 'sat') { // Erde links, geostationärer Satellit rechts unten, Flugzeug oben
    const t = geoSat.position.clone().multiplyScalar(0.3).add(new T.Vector3(0, 3, 0)), dir = llh(40, -58, 1);
    return [t.clone().addScaledVector(dir, ph ? 100 : 72), t];
  }
  return [llh(38, -38, 1).multiplyScalar(ph ? 34 : 27), llh(40, -30, 1).multiplyScalar(0.6)];
}
let tw = null, userCam = false;
const upFor = (id, t) => id === 'hf' || id === 'vhf' ? t.clone().normalize() : new T.Vector3(0, 1, 0);
function go(id, cam) {
  S.view = id; S.cam = cam || null; userCam = false; const [p, t] = camPose(id, S.cam);
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: p, t1: t, u0: camera.up.clone(), u1: upFor(id, t), s: performance.now(), d: matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 1300 };
  $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  needCompute = true; dirty = true;
}
function keepOut() { if (camera.position.length() < RE + 0.03) camera.position.setLength(RE + 0.03); }
function updNear() { const n = clamp((camera.position.length() - RE) * 0.25, 0.004, 1.5); if (Math.abs(n - camera.near) > camera.near * 0.1) { camera.near = n; camera.updateProjectionMatrix(); } }

/* ---------- Bedienung ---------- */
function syncUi() {
  $$('#daySeg button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.day === '1') === S.day));
  $$('#landSeg button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.land === '1') === S.land));
  $('#freq').value = f2slider(S.f); $('#fOut').textContent = fTxt(S.f) + ' · ' + bandOf(S.f);
  $$('#fQuick button').forEach(b => b.setAttribute('aria-pressed', Math.abs(+b.dataset.f - S.f) < 0.05));
  ['#dist', '#dist2'].forEach(s => { $(s).value = Math.round(S.d); }); ['#distOut', '#dist2Out'].forEach(s => { $(s).textContent = nm(S.d) + ' NM · ' + posTxt(); });
  $('#alt').value = S.alt; $('#altOut').textContent = S.alt ? 'FL' + String(Math.round(S.alt / 100)).padStart(3, '0') + ' · ' + fmt(S.alt) + ' ft' : 'ground';
  $('#hs').value = S.hs; $('#hsOut').textContent = fmt(S.hs) + ' ft';
  $('#layBtn').checked = S.layers; $('#rayBtn').checked = S.rays; $('#geoBtn').checked = S.geo; $('#iriBtn').checked = S.iri;
  $('#iriPlay').textContent = S.play ? 'Stop the satellites' : 'Let the satellites move'; $('#iriPlay').setAttribute('aria-pressed', S.play);
  uiDirty = true; dirty = true;
}
$$('#camSeg button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
$$('#daySeg button').forEach(b => b.addEventListener('click', () => { S.day = b.dataset.day === '1'; syncUi(); }));
$$('#landSeg button').forEach(b => b.addEventListener('click', () => { S.land = b.dataset.land === '1'; needCompute = true; syncUi(); }));
$('#freq').addEventListener('input', () => { S.f = slider2f(+$('#freq').value); needCompute = true; syncUi(); });
$$('#fQuick button').forEach(b => b.addEventListener('click', () => { S.f = +b.dataset.f; needCompute = true; syncUi(); }));
['#dist', '#dist2'].forEach(s => $(s).addEventListener('input', () => { S.d = +$(s).value; needCompute = true; syncUi(); }));
$('#alt').addEventListener('input', () => { S.alt = +$('#alt').value; needCompute = true; syncUi(); });
$('#hs').addEventListener('input', () => { S.hs = +$('#hs').value; needCompute = true; syncUi(); });
$('#layBtn').addEventListener('change', () => { S.layers = $('#layBtn').checked; needCompute = true; });
$('#rayBtn').addEventListener('change', () => { S.rays = $('#rayBtn').checked; needCompute = true; });
$('#geoBtn').addEventListener('change', () => { S.geo = $('#geoBtn').checked; needCompute = true; if (S.view === 'sat') go('sat'); });
$('#iriBtn').addEventListener('change', () => { S.iri = $('#iriBtn').checked; if (!S.iri) S.play = false; needCompute = true; syncUi(); });
$('#iriPlay').addEventListener('click', () => { S.play = !S.play; if (S.play) S.iri = true; needCompute = true; syncUi(); });
$$('[data-cp]').forEach(b => b.addEventListener('click', () => cpAct(b.dataset.cp)));
cv.addEventListener('pointerdown', () => { $('#hint').classList.add('gone'); });
addEventListener('keydown', e => {
  if (e.target.closest('input,select,textarea,button')) return;
  if (e.key === 'n' || e.key === 'N') { S.day = !S.day; syncUi(); }
  const v = { 1: 'globe', 2: 'hf', 3: 'vhf', 4: 'sat' }[e.key]; if (v) go(v);
});

/* ---------- Hell und dunkel ---------- */
function applyTheme() { const d = isDark(); TH = THEME[d ? 'dark' : 'light']; amb.intensity = TH.amb; sunL.intensity = TH.sun; atmU.uC.value.set(TH.atm); atmU.uK.value = TH.atmK; needCompute = true; dirty = true; }
new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

/* ---------- Schleife ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov / 2 * DEG) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  const small = w < 600; planePx = small ? 30 : 38; stPx = small ? 6 : 7; satPx = small ? 22 : 26; dirty = true;
}
let last = performance.now(), lastUi = 0, lastLink = 0;
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  // Tag und Nacht gleiten (Schichten steigen, D verschwindet)
  const tk = S.day ? 1 : 0;
  if (S.dayK !== tk) { S.dayK = Math.abs(tk - S.dayK) < 0.01 ? tk : S.dayK + (tk - S.dayK) * Math.min(1, dt * 2.6); needCompute = true; }
  if (S.play && S.iri && S.view === 'sat') { S.t += dt * 90; dirty = true; if (now - lastLink > 200) { needCompute = true; lastLink = now; } }
  if (tw) {
    const k = Math.min(1, (now - tw.s) / tw.d), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); const mn = Math.min(tw.p0.length(), tw.p1.length()) * 0.85; if (camera.position.length() < mn) camera.position.setLength(mn);
    controls.target.lerpVectors(tw.t0, tw.t1, e); camera.up.lerpVectors(tw.u0, tw.u1, e).normalize();
    if (k >= 1) { tw = null; makeControls(); } dirty = true;
  }
  if (controls.update()) dirty = true;
  if (needCompute) { acAt(ACP); compute(); needCompute = false; }
  const anim = !document.hidden && (S.rays && (S.view === 'hf' || S.view === 'globe') || S.view === 'vhf' || S.view === 'sat');
  if (dirty || anim) {
    FLOW.value = now / 1000 * 0.9; curtainU.uT.value = now / 1000;
    const hfOn = S.view === 'hf' || S.view === 'globe';
    curtain.visible = curtainEdge.visible = hfOn && S.view !== 'vhf';
    SHELLS.forEach(m => { m.visible = S.view === 'globe' && S.layers; m.material.uniforms.uK.value = 1; });
    const lk = G.pulse ? Math.max(0, 1 - (now - G.pulse) / 2500) : 0; linkMesh.material.uniforms.uW.value = 2.6 + 3 * lk;
    pins.pik.visible = pins.ges.visible = S.view === 'sat'; pins.gan.visible = S.view !== 'vhf';
    keepOut(); updNear(); placeStations(); placePlane(); placeSats();
    renderer.render(scene, camera); updLabels(); dirty = false;
  }
  if (uiDirty && now - lastUi > 150) { hud(); hfPanel(); vhfPanel(); updLabelText(); lastUi = now; uiDirty = false; }
  requestAnimationFrame(tick);
}


/* ---------- Start ---------- */
Rahmen.init({ onLayout() { resize(); if (!userCam) { acAt(ACP); compute(); go(S.view, S.cam); } }, onTab() { dirty = true; uiDirty = true; } });
new ResizeObserver(resize).observe(stage);
$('#dist').max = $('#dist2').max = 4000;
buildInfo(); buildLessons(); applyTheme(); resize();
acAt(ACP); compute(); syncUi(); cpPanel();
{ const [p0, t0] = camPose('hf'); camera.position.copy(p0); controls.target.copy(t0); camera.up.copy(upFor('hf', t0)); makeControls(); go('hf'); }
requestAnimationFrame(tick);
window.FUNK = { S, G, CP, camera, camPose,  go, openLesson, act, compute, syncUi, at, dirAt, T, PLACES, S30W, PATH_KM, Rahmen: window.Rahmen,
  set(o) { Object.assign(S, o); if (o.day !== undefined) S.dayK = o.day ? 1 : 0; compute(); syncUi(); },
  cam(p, t) { tw = null; camera.position.set(...p); controls.target.set(...t); controls.update(); dirty = true; } };
Object.defineProperty(window.FUNK, 'controls', { get: () => controls });
