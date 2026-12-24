// Start: Teil wählen, Kameras, Beschriftungen, Werte, Bedienung, Bildschleife.
let uiDirty = true;
function changed() { uiDirty = true; dirty = true; }
const defView = () => S.mode === 'gaze' || S.mode === 'say' ? 'back' : inStudio() ? 'front' : S.mode === 'mon' && X.ph === 'done' ? 'back' : 'scan';
function setMode(m, view) {
  S.mode = m; const st = inStudio(), sky = inSky(); document.body.classList.toggle('play', inPlay()); BENCH.visible = st; BG.sky.visible = sky; BG.sfo.visible = m === 'sfo'; BG.data.visible = m === 'data'; CKP.visible = !st; if (sky) SKA.add(ACF); else CKP.add(ACF); for (const k in ONCE) delete ONCE[k];
  if (!st) cockpitRest({ alt: 5000, ap: 0 }); keyL.position.set(...(st ? [-3, 7, 8] : [-4, 12, -8])); speak(1, -1); X.sd = undefined; X.vk = undefined; HAND.forEach((a, i) => a.forEach((p, k) => p.copy(REST[i][k])));
  PL.P = null; PL.c = null; if (inPlay()) planStart(); if (m === 'data') placeData(); if (m === 'sfo') SFB.forEach(q => { q.scale.y = 0.001; }); if (m === 'place') S.pos = R.TASKS[0].u; xReset(); buildViews(); go(view || defView()); changed();
}
/* ---------- Alles an den Zustand anpassen ---------- */
function place() {
  const v = S.view, m = S.mode, st = inStudio(); { const k = st && !isDark() ? 0.62 : 1; hemiL.intensity = TH.hemi * k; keyL.intensity = TH.key * k; } setSkin(1); cockpitOpen(!st); const back = v === 'back';
  CREW.forEach(g => { g.visible = !st && back; }); setBrain(0, 0.5, false, 0); setBrain(1, 0.5, false, 0); setFog(0); if (st) return; FRM.forEach(f => { f.visible = false; });
  if (m !== 'gaze') { showGaze(0, null, 0, false); showGaze(1, null, 0, false); showDwell(m === 'mon' && X.ph === 'done' ? X.dw : null, R.WT, X.hot); } if (m === 'mon' && X.ph !== 'run') { placeApp(0, { fma: ['SPEED', 'G/S', 'LOC'] }); applyMov(0, true); }
  drawND({}); drawSD({ t: 'WHEEL', s: 'NORMAL' }); drawEWD({ n1: [48.6, 48.6], msg: [['LDG GEAR DN', DGRN], ['FLAPS FULL', DGRN], ['SEAT BELTS', DGRN]] }); dirty = true;
}
/* ---------- Kameras ---------- */
const VIEWS = [['back', 'Both pilots', 'Both'], ['eyes', 'Eyes of the pilot monitoring', 'PM eyes']];
function buildViews() { const seg = $('#camSeg'), on = S.mode === 'gaze'; seg.hidden = !on; if (seg._k) return; seg._k = 1; seg.innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); })); }
const phone = () => matchMedia('(max-width:820px)').matches, CAMT = { on: false };
// Blick auf einen Bereich: Bildschirm so nah, dass der Bereich das Bild füllt
function zonePose(k) {
  const asp = Math.max(0.45, camera.aspect), th = Math.tan(17.5 * DEG); if (k === 'fms') { const a = MCDA[1], L = 0.13 * Math.max(1, 1.15 / asp); return { t: a.p.clone(), p: a.p.clone().addScaledVector(a.n, L / th * 0.6), fov: 35 }; }
  const z = k ? ZONE[k] : [0, 0, 800, 800], a = duP(PFDR, z[0], z[1]), w = a.distanceTo(duP(PFDR, z[2], z[1])), h = a.distanceTo(duP(PFDR, z[0], z[3])), t = duP(PFDR, ...mid(z)), L = Math.max(h, w / asp) * (k ? 0.62 : 0.56); return { t, p: t.clone().addScaledVector(ANK.pfdR.n, L / th), fov: 35 };
}
function camPose(id) {
  const asp = Math.max(0.45, camera.aspect);
  if (inStudio()) return fitBench(inSky() ? V(0.06, 0.34, 1) : S.mode === 'sfo' ? V(0.05, 0.42, 1) : V(0.1, 0.5, 1));
  if (id === 'scan') return zonePose(X.ph === 'run' ? X.see : null); if (id === 'eyes') { const wide = asp < 1; return { p: V(18.26, 4.7, 0.56), t: V(18.95, wide ? 4.42 : 4.44, 0.36), fov: wide ? 92 : 76 }; }
  return { t: V(18.8, 4.36, 0.16), p: V(17.36, 4.82, 0.02), fov: asp < 1 ? 68 : 50 };
}
// Studio: Kamera so weit weg, dass alle Ecken des Modells ins freie Bild passen
const FITB = {}, BFOV = 22;
function fitBench(d) {
  const kk = inSky() ? 'sky' : S.mode, b = FITB[kk] || (FITB[kk] = { sky: new T.Box3(V(-5.9, -0.1, -1.6), V(5.9, 4.4, 1.6)), sfo: new T.Box3(V(-5.4, -0.1, -0.8), V(5.4, 3.5, 1.4)), data: new T.Box3(V(-4.6, -0.1, -1), V(4.6, 3.4, 1.7)) }[kk]), asp = Math.max(0.45, camera.aspect), ty = Math.tan(BFOV / 2 * R.D) * 0.93, tx = ty * asp; d.normalize();
  const r = V(0, 1, 0).cross(d).normalize(), u = d.clone().cross(r), Q = [0, 1, 2, 3, 4, 5, 6, 7].map(i => V(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)), t = b.getCenter(V()); let W = 5;
  for (let n = 0; n < 12; n++) { W = 0; Q.forEach(p => { const q = p.clone().sub(t); W = Math.max(W, q.dot(d) + Math.max(Math.abs(q.dot(r)) / tx, Math.abs(q.dot(u)) / ty)); }); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; Q.forEach(p => { const q = p.clone().sub(t), z = W - q.dot(d), x = q.dot(r) / z, y = q.dot(u) / z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }); t.addScaledVector(r, (x0 + x1) / 2 * W).addScaledVector(u, (y0 + y1) / 2 * W); }
  return { t, p: t.clone().addScaledVector(d, W), fov: BFOV };
}
let cardH = 0;
const orbits = () => inStudio();
function go(id) {
  if (!(S.mode === 'gaze' && (id === 'back' || id === 'eyes'))) id = defView(); const st = inStudio(); S.view = id; frame(); const c = camPose(id), orbit = orbits();
  camera.up.set(0, 1, 0); camera.fov = c.fov; camera.near = st ? 0.1 : 0.04; camera.far = st ? 200 : 32000; controls.enabled = orbit; controls.enablePan = st; const R0 = c.p.distanceTo(c.t); controls.minDistance = R0 * 0.3; controls.maxDistance = R0 * 1.8;
  controls.minAzimuthAngle = st ? -1.3 : -Infinity; controls.maxAzimuthAngle = st ? 1.3 : Infinity; controls.minPolarAngle = 0.2; controls.maxPolarAngle = 1.5; camera.updateProjectionMatrix();
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); $('#hint').hidden = !orbit; place(); if (S.mode === 'gaze' && PL.P) tickGaze(0); dirty = true; camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (orbit) controls.update();
}
// die Karte unten verdeckt einen Teil: Bildmitte in den freien Teil darüber schieben
function frame() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; camera.aspect = w / Math.max(80, h - cardH); camera.setViewOffset(w, h - cardH, 0, 0, w, h); camera.updateProjectionMatrix(); dirty = true; }
let cardK = '';
const fitCard = () => { const k = S.mode + X.ph, h = cardEl.offsetHeight ? cardEl.offsetHeight + 16 : 0; stage.style.setProperty('--card', h + 'px'); if (Math.abs(h - cardH) < 2 || (k === cardK && h && h < cardH)) return; cardK = k; cardH = h; go(S.view); };
new ResizeObserver(fitCard).observe(cardEl);
// Versuch mon: die Kamera springt wie das Auge zum gewählten Bereich
function tickCam(dt) {
  if (S.mode !== 'mon' || X.ph !== 'run') return; const c = zonePose(X.see), e = 1 - Math.exp(-dt * 16); if (camera.position.distanceTo(c.p) < 1e-4) return; camera.position.lerp(c.p, e); controls.target.lerp(c.t, e); camera.lookAt(controls.target); dirty = true;
}

/* ---------- Beschriftungen ---------- */
const keepL = (...a) => { const o = label(...a); o.d.setAttribute('data-ar-keep', ''); return o; };
keepL('Pilot flying', '', PFC, () => eyeOf(0).add(V(0.02, -0.36, 0.1)), () => (S.mode === 'gaze' || S.mode === 'say') && S.view === 'back', 2); keepL('Pilot monitoring', '', TEAL, () => eyeOf(1).add(V(0.02, -0.36, -0.1)), () => (S.mode === 'gaze' || S.mode === 'say') && S.view === 'back', 2);
// ein Schild wandert mit dem Blick des Überwachenden, eines steht am zu tiefen Tempo
const GZL = keepL('Speed', '', TEAL, () => BEAM[1].p.clone().add(V(0, 0.03, 0)), () => S.mode === 'gaze', 1), TKL = Object.keys(R.AOI);
for (const k of TKL) keepL(R.AOI[k], '', TEAL, () => DWL[k].position.clone().addScaledVector(DWL[k].userData.a[1], (DWL[k].userData.h || 0) + 0.01), () => S.mode === 'mon' && X.ph === 'done' && DWL[k].visible, 1);
R.DEV.forEach(([n, k, c], i) => keepL(`${k}, caught ${c}`, '', AMB2, () => V(DVX(i), dvH(k) + 0.05, -0.3), () => S.mode === 'data' && S.d === 'dev', 1));
R.MIS.forEach(([n, v], i) => keepL(String(v), '', AMB2, () => V(DVX(i), DCOL.mis[i].scale.y + 0.06, -0.2), () => S.mode === 'data' && S.d === 'mis', 1));
R.WHEN.forEach(([n, v], i) => keepL(v + ' %', '', BLU2, () => V(DVX(i), DCOL.when[i].scale.y + 0.06, -0.2), () => S.mode === 'data' && S.d === 'when', 1));
R.SAID.forEach(([t, w]) => keepL(w, '', BLU2, () => V(SFX(t), SFH(R.sfo(t).kt) + 0.06, 0.25), () => S.mode === 'sfo' && PL.t >= t - 0.05 && (!phone() || PL.t < t + 7), 1)); keepL('Target 137 kt', '', '#7fb2ff', () => V(phone() ? -1.5 : -0.9, SFH(R.SFT) + 0.02, -0.6), () => S.mode === 'sfo', 3);

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad) => `<tr><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
function hudHtml() {
  if (inSky()) { const f = R.prof(S.pos); return row('Height', f.h < 1 ? 'on the ground' : fmt(Math.round(f.h / 100) * 100) + ' ft') + row('Vulnerability', R.LEVEL[f.lv].toLowerCase(), f.lv === 2) + row(phone() ? 'Look' : 'Look at the path', ['normal', 'more often', 'all the time'][f.lv], f.lv === 2); }
  if (S.mode === 'gaze' && PL.P) { const P = PL.P, v = R.speed(PL.t, P.tn), off = PL.t > P.over ? (P.tn === null || PL.t < P.tn ? PL.t : P.tn) - P.over : 0, s = P.F[1].filter(f => f.k === 'spd' && f.t >= P.over && f.t + f.d < Math.min(PL.t, P.tn === null ? 1e9 : P.tn - 1e-6)).length; return row(phone() ? 'Speed (140)' : 'Speed, target 140', Math.round(v) + ' kt', R.VT - v >= R.LIMIT) + row(phone() ? 'Too slow for' : 'Too slow, nobody says so', sec(off), off > 3) + row(phone() ? 'Seen, not noticed' : 'Looks without noticing', s, s > 0); }
  if (S.mode === 'say') { const v = X.vk === undefined ? 140 : X.vk; return row(phone() ? 'Speed (140)' : 'Speed, target 140', Math.round(v) + ' kt', v < 135); }
  if (S.mode === 'sfo') { const q = R.sfo(PL.t), o = Math.max(0, Math.min(PL.t, 47.9) - R.SFL); return row('Height', fmt(q.h) + ' ft', q.h < 500) + row('Speed', Math.round(q.kt) + ' kt', q.kt < 137) + row('Too slow, no call', sec(o), o > 0); }
  return '';
}
const titleOf = () => inSky() ? R.prof(S.pos).n : S.mode === 'gaze' ? R.KINDS[S.kind] : S.mode === 'sfo' ? 'Flight 214' : S.mode === 'say' ? 'Say it' : '';
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
/* ---------- Bedienung ---------- */
$$('.ar-panel [data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
$('#posSl').addEventListener('input', e => act('pos:' + e.target.value)); $('#evSl').addEventListener('input', e => act('every:' + e.target.value)); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
function syncUi() {
  $$('.ar-panel [data-act]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.act))); $$('.sub[data-for]').forEach(b => { b.hidden = !b.dataset.for.split(' ').includes(S.mode); });
  $('#posSl').value = S.pos; setOut('#posOut', R.prof(S.pos).n); $('#evSl').value = S.every; setOut('#evOut', S.every + ' s'); setOut('#evLoss', `Up to ${Math.round(R.run('rate', S.every).low)} kt too slow`); $('#lblBtn').checked = S.labels; const h = hudHtml(); setOut('#hudT', titleOf()); $('#hud').classList.toggle('empty', !h); document.body.classList.toggle('nohud', !h); uiDirty = true; if (LES) { LES.refresh(); liveRes(); }
}
$('#specs').innerHTML = [['Monitoring slips on 60 normal flights', '391'], ['of these noticed', '22'], ['Reports: busy with another task', '89 %'], ['Reports: while typing into the FMS', '30 %'], ['Flight 214: below target until “speed”', '27.7 s'], ['High vulnerability before levelling off', '1,000 ft']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const a = camera.aspect; frame(); if (Math.abs(a - camera.aspect) > 0.01) go(S.view); changed(); }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); place(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); place(); changed(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function advance(dt) {
  if (inStudio()) { tickBench(dt); return; }
  if (S.mode === 'gaze') { tickGaze(dt); const k = BEAM[1].k; setLabel(GZL, k === 'spd' ? `Speed ${Math.round(R.speed(PL.t, PL.P.tn))}` : R.AOI[k], ''); } if (S.mode === 'say') tickSay(dt); if (S.mode === 'mon') { tickMon(); if (X.ph === 'done') { LOOK[0] = AHEAD[0]; LOOK[1] = AT[1].path[0]; poseCrew(LOOK); } tickCam(dt); } applyMov(dt);
}
function draw(now) {
  if (orbits()) controls.update();
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } if (inSky()) setOut('#hudT', titleOf()); }
  renderer.render(scene, camera); updLabels();
}
function tick(now) { requestAnimationFrame(tick); if (held !== null) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; advance(dt); draw(now); }
/* ---------- Start ---------- */
buildLessons(); applyTheme();
const TABM = { eyes: ['gaze'], test: ['mon', 'say', 'place'], flight: ['aov'], facts: ['sfo', 'data'] };
Rahmen.init({ onTab: n => { if (TABM[n] && !TABM[n].includes(S.mode)) setMode(TABM[n][0]); syncUi(); }, onLayout: resize });
setMode('gaze', 'back'); resize(); syncUi();
$('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
requestAnimationFrame(tick);
// Prüfung von aussen: hold(true) hält die Uhr an, step(s) rechnet weiter, draw() zeichnet ein Bild
window.PMON = { S, X, R, RES, PL, act, go, seek, openLesson: k => LES.open(k, 0), lessons: lessonItems, setMode, syncUi, xInput, monState, monT, camera, controls, scene, renderer, LB, AT, hold(on) { held = on ? performance.now() / 1000 : null; last = performance.now(); }, step(s, h) { h = h || 0.05; for (let t = 0; t < s - 1e-9; t += h) { held += h; advance(h); } }, draw() { draw(performance.now()); } };
