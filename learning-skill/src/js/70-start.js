// Start: Teil wählen, Kameras, Beschriftungen, Werte, Bedienung, Bildschleife.
let uiDirty = true;
function changed() { uiDirty = true; dirty = true; }
const defView = () => ({ phase: 'back', slip: 'back', flow: 'flow', type: 'flow', catch: 'back', land: 'side' })[S.mode] || 'front';
function setMode(m, view) {
  S.mode = m; const st = inStudio(), ck = inCock(); BENCH.visible = st; document.body.classList.toggle('slipc', m === 'slip'); for (const k of STUDIO) BG[k].visible = k === m; CKP.visible = !st; WORLD.visible = !st; LAND.visible = m === 'land';
  cockpitOpen(ck); for (const k in ONCE) delete ONCE[k]; if (!st) cockpitRest({ ap: 0 }); keyL.position.set(...(st ? [-3, 7, 8] : [-4, 12, -8])); PH.t = 0;
  if (ck) { ACW.position.set(0, 0, 0); ACW.rotation.set(0, 0, 0); placeWorld(2600, 640, 1.5); HAND.forEach((a, i) => a.forEach((p, k) => p.copy(REST[i][k]))); }
  if (m === 'land') { placeWorld(-EYEX, EYEY, 0); LD.t = 0; } if (m === 'curve') CVB.forEach(b => b.set(0.01)); if (m === 'forget') FGB.forEach(([b]) => b.set(0.01));
  buildViews(); xReset(); if (m === 'slip') slipStart(); go(view || defView()); changed();
}
/* ---------- Alles an den Zustand anpassen ---------- */
function place() {
  const v = S.view, m = S.mode, out = v === 'out' || m === 'land';
  { const k = inStudio() && !isDark() ? 0.62 : 1; hemiL.intensity = TH.hemi * k; keyL.intensity = TH.key * k; } if (m === 'curve') placeCurve(RES.flow && RES.flow.t); if (m === 'plan') placePlan(); if (inStudio()) return;
  setCut(v === 'head'); setSkin(1); cockpitOpen(!out); CREW.forEach((g, i) => { g.visible = !out && m !== 'flow' && m !== 'type' && !(i && v === 'head'); }); setFog(0);
  CREW[0].userData.hd.children[0].visible = v !== 'head'; // Kopfhörer verdeckt sonst das Routinezentrum
  RINGS.visible = !out && m !== 'slip' && v !== 'head'; PATHS.visible = m === 'phase'; RACE.visible = false; if (m === 'catch') for (const k in TARGETS) setRing(k, GREY2, 0, false);
  if (m !== 'slip') { drawPFD({ spd: 250, alt: 6000, pitch: 1.5, fma: ['SPEED', 'ALT', 'NAV'] }); poseAc(m === 'land' ? 1 : 0, m === 'land' ? 5 : 0); }
  drawND({}); drawSD(0); drawEWD({ msg: [['SEAT BELTS', DGRN], ['NO SMOKING', DGRN]] }); if (m === 'land') placeLand(); dirty = true;
}
/* ---------- Kameras ---------- */
const VIEWS = {
  phase: [['back', 'From behind', 'Behind'], ['head', 'Into the head', 'Head'], ['flow', 'Controls', 'Controls']], slip: [['back', 'From behind', 'Behind'], ['out', 'From outside', 'Outside']], land: [['side', 'From the side', 'Side'], ['top', 'From above', 'Above']],
};
function buildViews() {
  const seg = $('#camSeg'), L = VIEWS[S.mode]; seg.hidden = !L; if (!L || seg._k === S.mode) return; seg._k = S.mode; seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
const phone = () => matchMedia('(max-width:820px)').matches;
const HP0 = V(), headP = () => { const h = CREW[0].userData.hd; h.updateWorldMatrix(true, false); return h.localToWorld(V(-0.02, 0.09, 0)); };
function camPose(id) {
  const asp = Math.max(0.45, camera.aspect), at = (t, d, k, ref, fov) => ({ t, p: t.clone().addScaledVector(d.normalize(), k * Math.max(1, (ref || 1.2) / asp)), fov: fov || 34 });
  if (inStudio()) return fitBench({ curve: V(0.1, 0.42, 1), forget: V(0.08, 0.42, 1), plan: V(0.26, 0.5, 1), fade: V(0.1, 0.42, 1), drive: V(0.5, 1.05, 0.95) }[S.mode].normalize());
  if (S.mode === 'land') { const k = Math.max(1, 1.25 / asp); return id === 'top' ? { p: V(470, 760 * k, 40), t: V(470, 0, 0), fov: 40 } : { p: V(470 - 330 * k, 150 * k, 330 * k), t: V(500, -20, 0), fov: 40 }; }
  if (id === 'out') { const k = Math.max(1, 1.2 / asp); return { p: V(-29 * k, 1.5, -36 * k), t: V(-6, 3.2, 0), fov: 44 }; }
  if (id === 'head') return at(headP(), V(0.2, 0.12, -1), 0.8, 1.1, 34);
  if (id === 'flow') { const t = V(18.66, 4.12, 0.06); return { t, p: V(17.72, 5.02, 0.03), fov: asp < 1 ? 70 : 54 }; }
  if (S.mode === 'slip' || S.mode === 'catch') { const l = S.mode === 'slip' && pmOf() === 0; return { t: V(18.62, 4.3, l ? 0.02 : -0.02), p: V(17.45, 5.1, l ? 0.36 : -0.36), fov: asp < 1 ? 76 : 58 }; }
  return { t: V(18.55, 4.3, -0.16), p: V(17.35, 5.06, 0.36), fov: asp < 1 ? 76 : asp > 1.4 ? 50 : 60 };
}
// Studio: Kamera so weit weg, dass alle Ecken des Modells ins freie Bild passen
const FITB = {};
function fitBench(d) {
  const b = FITB[S.mode] || (FITB[S.mode] = (() => { const q = new T.Box3().setFromObject(BG[S.mode]); q.min.y = -0.1; q.max.y = Math.max(q.max.y, 3.55); return q; })()), asp = Math.max(0.45, camera.aspect), ty = Math.tan(17 * R.D) * 0.93, tx = ty * asp;
  const r = V(0, 1, 0).cross(d).normalize(), u = d.clone().cross(r), P = [0, 1, 2, 3, 4, 5, 6, 7].map(i => V(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)), t = b.getCenter(V()); let D = 5;
  for (let n = 0; n < 12; n++) { D = 0; P.forEach(p => { const q = p.clone().sub(t); D = Math.max(D, q.dot(d) + Math.max(Math.abs(q.dot(r)) / tx, Math.abs(q.dot(u)) / ty)); }); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; P.forEach(p => { const q = p.clone().sub(t), z = D - q.dot(d), x = q.dot(r) / z, y = q.dot(u) / z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }); t.addScaledVector(r, (x0 + x1) / 2 * D).addScaledVector(u, (y0 + y1) / 2 * D); }
  return { t, p: t.clone().addScaledVector(d, D), fov: 34 };
}
let cardH = 0;
const orbits = () => inStudio() || S.mode === 'land' || S.view === 'head' || S.view === 'out';
function go(id) {
  const L = VIEWS[S.mode]; if (L ? !L.some(x => x[0] === id) : true) id = defView(); const st = inStudio(), far = S.mode === 'land', out = id === 'out'; S.view = id; frame(); const c = camPose(id), orbit = orbits();
  camera.up.set(0, 1, 0); camera.fov = c.fov; camera.near = st ? 0.1 : far || out ? 1 : 0.04; camera.far = st ? 200 : 32000; controls.enabled = orbit; controls.enablePan = st || far; const R0 = c.p.distanceTo(c.t); controls.minDistance = R0 * 0.3; controls.maxDistance = R0 * 1.8;
  controls.minAzimuthAngle = st ? -1.3 : -Infinity; controls.maxAzimuthAngle = st ? 1.3 : Infinity; controls.minPolarAngle = id === 'top' ? 0 : 0.2; controls.maxPolarAngle = out ? 1.9 : id === 'head' ? 2 : 1.5; camera.updateProjectionMatrix();
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); $('#hint').hidden = !orbit; place(); dirty = true;
  if (id === 'head') HP0.copy(c.t); camera.position.copy(c.p); controls.target.copy(c.t); if (id === 'top') camera.position.z += 1; camera.lookAt(c.t); if (orbit) controls.update();
}
// die Karte unten verdeckt einen Teil: Bildmitte in den freien Teil darüber schieben
function frame() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; camera.aspect = w / Math.max(80, h - cardH); camera.setViewOffset(w, h - cardH, 0, 0, w, h); camera.updateProjectionMatrix(); dirty = true; }
let cardK = '';
const fitCard = () => { const k = S.mode + X.ph, h = cardEl.hidden ? 0 : cardEl.offsetHeight + 16 + (S.mode === 'slip' && phone() ? 52 : 0); if (Math.abs(h - cardH) < 2 || (k === cardK && h && h < cardH)) return; cardK = k; cardH = h; stage.style.setProperty('--card', (cardEl.offsetHeight + 16) + 'px'); go(S.view); };
new ResizeObserver(fitCard).observe(cardEl);

/* ---------- Beschriftungen ---------- */
for (const k in TARGETS) { const o = label(TARGETS[k].n, '', '#64748b', () => TARGETS[k].p.clone().add(V(0, TARGETS[k].r + 0.004, 0)), () => (S.mode === 'flow' || S.mode === 'type' || S.view === 'flow') && inCock() || S.mode === 'phase' && S.view === 'back' && PH.i < 6 && R.FLOW[PH.i] === k || S.mode === 'slip' && S.view === 'back' && (k === 'gear' || k === 'flap') && SL.P && SL.t > SL.P.at + 0.6, k === 'gear' ? 1 : 2); o.d.setAttribute('data-ar-keep', ''); }
for (const [k, n] of [['gear', 'Gear lever'], ['flap', 'Flap lever']]) { const o = label(n, '', '#64748b', () => RC[k].g.position.clone().add(V(0, RC[k].h + RC[k].wv + 0.02, 0)), () => S.mode === 'slip' && RACE.visible, 1); o.d.setAttribute('data-ar-keep', ''); }
const lobeP = k => () => LOBE[0][k].getWorldPosition(V()).add(V(k ? -0.03 : 0.03, k ? -0.035 : 0.05, 0));
label('Conscious control', '', AMB2, lobeP(0), () => S.mode === 'phase' && S.view === 'head', 1).d.setAttribute('data-ar-keep', ''); label('Routine', '', TEAL, lobeP(1), () => S.mode === 'phase' && S.view === 'head', 1).d.setAttribute('data-ar-keep', '');
const keepL = (...a) => { const o = label(...a); o.d.setAttribute('data-ar-keep', ''); return o; };
keepL('Aim point', '', GRN2, () => LANDG.localToWorld(V(R.AIM, 1, -24)), () => S.mode === 'land', 2);
const PLL = Object.keys(PLZ).map(k => [k, keepL('x', '', PLC[k], () => GATE.localToWorld(GDOT[k].position.clone()).add(V(0.02, 0.14, 0)), () => S.mode === 'plan', 1)]);
CVB.forEach((b, i) => { b.lab = keepL('x', '', BLU2, () => V(CVX(i), b.userData.h + 0.1, 0), () => S.mode === 'curve' && b.visible, i ? 3 : 1); });
FGB.forEach(([b, v], i) => { const o = keepL(Math.round(v * 100) + ' %', '', i % 2 ? AMB2 : BLU2, () => V(b.position.x, b.userData.h + 0.08, 0), () => S.mode === 'forget' && !phone(), i % 2 ? 3 : 1); void o; });
R.FADE.forEach(([n, p], i) => keepL(p + ' %', '', RED2, () => V(FDX(i), 3.45, 0), () => S.mode === 'fade', 1));
keepL('Performance', '', '#64748b', () => DBALL.position.clone().add(V(0, 0.2, 0)), () => S.mode === 'drive', 1);

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
function hudHtml() {
  if (S.mode === 'phase') { const s = R.skill(S.reps); return row('Repetitions', fmt(S.reps)) + row('Time for the flow', sec(s.time)) + row('Attention needed', pc(s.att), s.att > 0.7) + row('Errors in 100 steps', s.err < 1 ? 'under 1' : Math.round(s.err), s.err > 10) + row('Blocks', s.chunks, 0, 1); }
  if (S.mode === 'slip') return S.slip === 'majs' && SL.P && SL.t > SL.P.t0 ? row('Height', SL.t < SL.P.flapUp || !SL.P.flapUp ? '280 ft' : 'climbing') + row('Speed', Math.round(SL.spd) + ' kt', SL.spd < 170) + row('Stall warning', SL.shake ? 'ON' : 'off', SL.shake) : row('Attention', pc(S.slip === 'own' ? S.att / 100 : S.slip === 'ok' ? 1 : 0.2), S.slip !== 'ok' && S.slip !== 'own') + row('Fresh habit, flaps', S.slip === 'own' ? S.cyc + ' ×' : S.slip === 'majs' ? '6 ×' : 'none');
  if (S.mode === 'land') { const n = landN(), L = LSET.slice(Math.max(0, n - (S.lk === 'block' || S.lk === 'mix' ? 60 : 10)), n), m = R.missOf(L); return row('Landings', S.test ? '12, test' : n) + row(S.lk === 'block' || S.lk === 'mix' ? 'Average miss' : 'Miss, last 10', Math.round(m) + ' m', m > 90) + row('Touchdown', Math.round(R.mean(L.map(l => l.fpm))) + ' ft/min', 0, 1); }
  return '';
}
const TITLE = { phase: () => R.PHASES[R.skill(S.reps).phase], slip: () => ({ ok: 'As it should be', eztz: 'Amsterdam 2016', majs: 'Gatwick 2011', own: 'Your setting' })[S.slip], land: () => ({ learn: 'With feedback', blind: 'Without feedback', block: S.test ? 'Blocks, a week later' : 'Blocks, training', mix: S.test ? 'Mixed, a week later' : 'Mixed, training' })[S.lk] };
const hasHud = () => !!TITLE[S.mode];
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
/* ---------- Bedienung ---------- */
$$('.ar-panel [data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const REPS = [1, 2, 3, 5, 8, 12, 20, 40, 70, 100, 150, 300, 500, 1000];
[['#lnSl', 'ln'], ['#daySl', 'day'], ['#drvSl', 'drive'], ['#attSl', 'att'], ['#cycSl', 'cyc']].forEach(([i, k]) => $(i).addEventListener('input', e => act(k + ':' + e.target.value)));
$('#repSl').addEventListener('input', e => act('reps:' + REPS[+e.target.value])); $('#hardSl').addEventListener('input', e => act('hard:' + e.target.value / 100));
[['#menBtn', 'mental'], ['#confBtn', 'conf']].forEach(([i, k]) => $(i).addEventListener('change', e => act(k + ':' + (e.target.checked ? 1 : 0)))); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
let pd0 = null; cv.addEventListener('pointerdown', e => { pd0 = [e.clientX, e.clientY]; }, true); cv.addEventListener('pointerup', e => { if (pd0 && Math.hypot(e.clientX - pd0[0], e.clientY - pd0[1]) < 14) xTap(e.clientX, e.clientY); pd0 = null; });
function syncUi() {
  $$('.ar-panel [data-act]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.act))); $$('.sub[data-for]').forEach(b => { b.hidden = !b.dataset.for.split(' ').includes(S.mode); });
  let ri = 0; REPS.forEach((n, i) => { if (n <= S.reps) ri = i; }); $('#repSl').value = ri; setOut('#repOut', fmt(S.reps)); $('#lnSl').value = S.ln; setOut('#lnOut', String(S.ln)); $('#daySl').value = S.day; setOut('#dayOut', 'day ' + S.day); $('#drvSl').value = S.drive; setOut('#drvOut', S.drive + ' %'); $('#hardSl').value = S.hard * 100; setOut('#hardOut', S.hard < 0.34 ? 'easy' : S.hard < 0.67 ? 'medium' : 'hard');
  $('#attSl').value = S.att; setOut('#attOut', S.att + ' %'); $('#cycSl').value = S.cyc; setOut('#cycOut', S.cyc + ' ×'); const q = R.race(S.att / 100, S.cyc); setOut('#raceOut', S.slip === 'own' ? (q.win === 'gear' ? 'The gear lever wins.' : S.conf ? 'The flap lever wins, but the check catches it.' : 'The flap lever wins: action slip.') : 'Move a slider to try your own case.');
  $('#menBtn').checked = S.mental; $('#confBtn').checked = S.conf; $('#lblBtn').checked = S.labels; setOut('#hudT', TITLE[S.mode] ? TITLE[S.mode]() : ''); $('#hud').classList.toggle('empty', !hasHud()); document.body.classList.toggle('nohud', !hasHud()); uiDirty = true; if (LES) { LES.refresh(); liveRes(); }
}
$('#specs').innerHTML = [['Phases of learning a skill', '3'], ['Left after 20 minutes', '58 %'], ['Left after one day', '34 %'], ['Left after a month', '21 %'], ['Speed lost at Gatwick', '10 kt in 12 s'], ['Hours of the commander at Amsterdam', '13,800']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const a = camera.aspect; frame(); if (Math.abs(a - camera.aspect) > 0.01) go(S.view); changed(); }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); place(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); place(); changed(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function advance(dt) {
  if (inStudio()) { tickBench(dt); if (S.mode === 'plan') PLL.forEach(([k, o]) => setLabel(o, `${PLN[k]}: ${Math.round(R.memory(R.PLANS[k], S.day) * 100)} %`, '')); if (S.mode === 'curve') CVB.forEach((b, i) => { if (b.visible) setLabel(b.lab, sec(CVD.L[i]), ''); }); return; }
  if (S.mode === 'land') { tickLand(dt); return; } if (S.mode === 'phase') tickPhase(dt); if (S.mode === 'slip') tickSlip(dt); if (hasExp()) xTick(clock(), dt); applyMov(dt); if (CREW[0].visible) poseCrew(LOOK);
}
function draw(now) {
  if (S.view === 'head' && S.mode === 'phase') { const q = headP(), d = q.clone().sub(HP0); camera.position.add(d); controls.target.add(d); HP0.copy(q); const n = Math.max(0.04, camera.position.distanceTo(q) - 0.24); if (Math.abs(n - camera.near) > 0.005) { camera.near = n; camera.updateProjectionMatrix(); } } // die Kamera bleibt beim Kopf, wenn sich der Pilot vorbeugt; was davor steht, wird abgeschnitten
  if (orbits()) controls.update(); if (inCock() && S.view !== 'out') for (const k in RING) RING[k].m.quaternion.copy(camera.quaternion);
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } }
  renderer.render(scene, camera); updLabels();
}
function tick(now) { requestAnimationFrame(tick); if (held !== null) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; advance(dt); draw(now); }
/* ---------- Start ---------- */
buildLessons(); applyTheme();
const TABM = { practise: ['flow', 'type', 'catch', 'curve', 'land', 'drive'], phases: ['phase'], slips: ['slip'], memory: ['forget', 'plan', 'fade'] };
Rahmen.init({ onTab: n => { if (TABM[n] && !TABM[n].includes(S.mode)) setMode(TABM[n][0]); syncUi(); }, onLayout: resize });
S.reps = 40; setMode('phase', 'back'); resize(); syncUi(); go('back');
$('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
requestAnimationFrame(tick);
// Prüfung von aussen: hold(true) hält die Uhr an, step(s) rechnet weiter, draw() zeichnet ein Bild
window.LSK = { S, X, R, RES, SL, PH, act, go, openLesson: k => LES.open(k, 0), lessons: lessonItems, setMode, syncUi, xInput, flowTap, xStop, scr, TARGETS, camera, controls, scene, renderer, HAND, CREW, LB, hold(on) { held = on ? performance.now() / 1000 : null; last = performance.now(); }, step(s, h) { h = h || 0.05; for (let t = 0; t < s - 1e-9; t += h) { held += h; advance(h); } }, draw() { draw(performance.now()); } };
