// Start: Teil wählen, Kameras, Beschriftungen, Werte, Bedienung, Bildschleife.
let uiDirty = true;
function changed() { uiDirty = true; dirty = true; }
const defView = () => inPlay() ? 'back' : inStudio() ? 'front' : 'flow';
function setMode(m, view) {
  S.mode = m; const st = inStudio(), sky = inSky(); document.body.classList.toggle('play', inPlay()); BENCH.visible = st; BG.sky.visible = sky; BG.card.visible = m === 'card'; BG.data.visible = m === 'data'; CKP.visible = !st; if (sky) SKA.add(ACF); else CKP.add(ACF); for (const k in ONCE) delete ONCE[k];
  if (!st) cockpitRest({ alt: 5000, ap: 0 }); keyL.position.set(...(st ? [-3, 7, 8] : [-4, 12, -8])); noRings(); PAPER.visible = false; GATES.visible = false; CAMT.on = false;
  if (inPlay()) planStart(); else PL.P = null; if (sky) { buildSky(); if (m === 'gate') S.pos = 5; } if (m === 'data') { placeData(); DCOL.res.concat(DCOL.asrs).forEach(q => { q.scale.y = 0.001; }); } xReset(); buildViews(); go(view || defView()); changed();
}
/* ---------- Alles an den Zustand anpassen ---------- */
function place() {
  const v = S.view, m = S.mode, st = inStudio(), out = v === 'out'; { const k = st && !isDark() ? 0.62 : 1; hemiL.intensity = TH.hemi * k; keyL.intensity = TH.key * k; } setSkin(1); cockpitOpen(!out && !st);
  CREW.forEach(g => { g.visible = !st && !out && m !== 'run' && m !== 'look'; }); RINGS.visible = !st && !out; if (st) { setFog(0); return; } const fog = m === 'case' && S.id === 'clt'; setFog(fog ? 2600 : 0); if (RIDGE) RIDGE.visible = !fog; setBrain(0, 0.5, false, 0); setBrain(1, 0.5, false, 0);
  if (!inPlay()) { poseAc(1, 2); placeAt(640, 262, -Math.PI / 2, EYEY, 0); drawPFD({ spd: 0, alt: 1400, pitch: 0, fma: ['', '', ''] }); drawEWD({ n1: [19.6, 19.6], msg: [['SEAT BELTS', DGRN], ['NO SMOKING', DGRN]] }); MW.forEach(q => { q.opacity = 0; }); }
  drawND({}); drawSD({ t: 'WHEEL', s: 'NORMAL' }); dirty = true;
}
/* ---------- Kameras ---------- */
const VIEWS = [['back', 'In the cockpit', 'Cockpit'], ['out', 'From outside', 'Outside']];
function buildViews() { const seg = $('#camSeg'), on = inPlay() && S.mode !== 'list'; seg.hidden = !on; if (seg._k) return; seg._k = 1; seg.innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); })); }
const phone = () => matchMedia('(max-width:820px)').matches, CAMT = { on: false };
function camPose(id) {
  const asp = Math.max(0.45, camera.aspect);
  if (inStudio()) return fitBench(inSky() ? V(0.06, 0.34, 1) : S.mode === 'card' ? V(0.1, 0.12, 1) : V(0.1, 0.5, 1));
  if (id === 'out') { const k = Math.max(1, 1.25 / asp); return S.mode === 'case' && S.id === 'clt' ? { p: V(-46 * k, 13 * k, -40 * k), t: V(3, 0, 6), fov: 44 } : { p: V(-46 * k, 27 * k, -30 * k), t: V(24, 5, 4), fov: 46 }; }
  if (id === 'flow') { const p = V(17.62, 5.2, 0), t = V(18.52, 4.14, 0), c = new T.PerspectiveCamera(40, asp, 0.05, 50); c.position.copy(p); c.lookAt(t); c.updateMatrixWorld(true); for (let f = 40; f < 100; f += 2) { c.fov = f; c.updateProjectionMatrix(); if (R.ALL8.every(k => { const q = TARGETS[k].p.clone().project(c); return Math.abs(q.x) < 0.72 && q.y > -0.88 && q.y < 0.76; })) return { t, p, fov: f }; } return { t, p, fov: 100 }; }
  return S.sty === 'abn' && S.mode === 'list' ? { t: V(18.6, 4.12, 0), p: V(17.6, 5.17, -0.1), fov: asp < 1 ? 82 : 62 } : { t: V(18.62, 4.2, 0.05), p: V(17.56, 5.17, -0.06), fov: asp < 1 ? 84 : 66 };
}
const lookPose = k => { const p = TARGETS[k].p, d = k === 'alt' || k === 'mcdu' ? V(-0.75, 0.62, 0) : V(-0.38, 0.92, 0); return { t: p.clone(), p: p.clone().addScaledVector(d.normalize(), k === 'mcdu' ? 0.46 : 0.4), fov: 50 }; };
// Studio: Kamera so weit weg, dass alle Ecken des Modells ins freie Bild passen
const FITB = {}, BFOV = 22;
function fitBench(d) {
  const kk = inSky() ? 'sky' : S.mode, b = FITB[kk] || (FITB[kk] = { sky: new T.Box3(V(-5.9, -0.1, -1.6), V(5.9, 3.9, 1.6)), card: new T.Box3(V(-5.2, -0.1, -1.5), V(5.2, 3.95, 1.6)), data: new T.Box3(V(-5.2, -0.1, -1.4), V(5.2, 3.75, 1.4)) }[kk]), asp = Math.max(0.45, camera.aspect), ty = Math.tan(BFOV / 2 * R.D) * 0.93, tx = ty * asp; d.normalize();
  const r = V(0, 1, 0).cross(d).normalize(), u = d.clone().cross(r), Q = [0, 1, 2, 3, 4, 5, 6, 7].map(i => V(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)), t = b.getCenter(V()); let W = 5;
  for (let n = 0; n < 12; n++) { W = 0; Q.forEach(p => { const q = p.clone().sub(t); W = Math.max(W, q.dot(d) + Math.max(Math.abs(q.dot(r)) / tx, Math.abs(q.dot(u)) / ty)); }); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; Q.forEach(p => { const q = p.clone().sub(t), z = W - q.dot(d), x = q.dot(r) / z, y = q.dot(u) / z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }); t.addScaledVector(r, (x0 + x1) / 2 * W).addScaledVector(u, (y0 + y1) / 2 * W); }
  return { t, p: t.clone().addScaledVector(d, W), fov: BFOV };
}
let cardH = 0;
const orbits = () => inStudio() || S.view === 'out';
function go(id) {
  if (inPlay() ? !(id === 'back' || id === 'out' && S.mode !== 'list') : true) id = defView(); const st = inStudio(), out = id === 'out'; S.view = id; frame(); const c = camPose(id), orbit = orbits();
  camera.up.set(0, 1, 0); camera.fov = c.fov; camera.near = st ? 0.1 : out ? 1 : 0.04; camera.far = st ? 200 : 32000; controls.enabled = orbit; controls.enablePan = st; const R0 = c.p.distanceTo(c.t); controls.minDistance = R0 * 0.3; controls.maxDistance = R0 * 1.8;
  controls.minAzimuthAngle = st ? -1.3 : -Infinity; controls.maxAzimuthAngle = st ? 1.3 : Infinity; controls.minPolarAngle = 0.2; controls.maxPolarAngle = out ? 1.55 : 1.5; camera.updateProjectionMatrix();
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); $('#hint').hidden = !orbit; place(); if (inPlay() && PL.P) tickPlan(0); dirty = true; camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (orbit) controls.update(); Object.assign(CAMT, { p: c.p.clone(), t: c.t.clone(), fov: c.fov });
}
// die Karte unten verdeckt einen Teil: Bildmitte in den freien Teil darüber schieben
function frame() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; camera.aspect = w / Math.max(80, h - cardH); camera.setViewOffset(w, h - cardH, 0, 0, w, h); camera.updateProjectionMatrix(); dirty = true; }
let cardK = '';
const fitCard = () => { const k = S.mode + X.ph, h = cardEl.offsetHeight ? cardEl.offsetHeight + 16 : 0; stage.style.setProperty('--card', h + 'px'); if (Math.abs(h - cardH) < 2 || (k === cardK && h && h < cardH)) return; cardK = k; cardH = h; const sm = camera.position.clone(), ct = controls.target.clone(), z = S.mode === 'look' && X.see; go(S.view); if (z) { camera.position.copy(sm); controls.target.copy(ct); } };
new ResizeObserver(fitCard).observe(cardEl);
// Versuch look: die Kamera fliegt zum Bedienelement und zurück
function tickCam(dt) {
  if (S.mode !== 'look') return; const c = X.see ? lookPose(X.see) : CAMT, e = 1 - Math.exp(-dt * 7); if (camera.position.distanceTo(c.p) < 1e-3) return; camera.position.lerp(c.p, e); controls.target.lerp(c.t, e); camera.fov += (c.fov - camera.fov) * e; camera.updateProjectionMatrix(); camera.lookAt(controls.target); dirty = true;
}

/* ---------- Beschriftungen ---------- */
const keepL = (...a) => { const o = label(...a); o.d.setAttribute('data-ar-keep', ''); return o; };
const LOFF = { o: V(0, 0, 0), trim: V(-0.13, 0, -0.08), sb: V(0.03, 0, -0.05), flap: V(0.03, 0, 0.06), eng: V(0, 0, 0.12), wxr: V(0, 0, -0.13), xpdr: V(0, 0, 0.12) };
for (const k in TARGETS) TARGETS[k].lab = keepL(TARGETS[k].n, '', '#64748b', () => TARGETS[k].p.clone().add(X.see ? V(0, TARGETS[k].r + 0.004, 0) : V(0, TARGETS[k].r * 0.8, 0).add(LOFF[k] || LOFF.o)), () => R.ALL8.includes(k) && (S.mode === 'run' && X.sub !== 'talk' || S.mode === 'look' && !X.see && X.ph !== 'run') || S.mode === 'look' && X.ph === 'run' && (X.see ? X.see === k : X.p[X.i] && X.p[X.i].k === k) || inPlay() && S.view === 'back' && RING[k].m.visible && PL.q && (PL.q.h[1] === k || PL.q.h[0] === k || PL.q.r[k] === 'miss' || PL.q.r[k] === 'hold'), 2);
R.DEV.forEach(([n, k], i) => keepL(String(k), '', BLU2, () => V(DVX(i), DVH * k + 0.06, -0.2), () => S.mode === 'data' && S.d === 'dev', 1));
R.RESU.forEach(([n, v], i) => keepL(Math.round(v * 100) + ' %', '', BLU2, () => V(RSX(i), DCOL.res[i].scale.y + 0.06, -0.2), () => S.mode === 'data' && S.d === 'res', 1));
R.ASRS.forEach(([n, v], i) => keepL(v + ' %', '', AMB2, () => V(ASX(i), DCOL.asrs[i].scale.y + 0.06, -0.2), () => S.mode === 'data' && S.d === 'asrs', 1));

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad) => `<tr><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
function hudHtml() {
  if (inSky()) { const f = R.prof(S.pos / 100, S.low); return row('Height', f.h < 1 ? 'on the ground' : fmt(Math.round(f.h / 100) * 100) + ' ft') + row('Sterile', f.sterile ? 'yes' : 'no', f.sterile) + row('Critical phase', f.critical ? 'yes' : 'no', f.critical); }
  if (S.mode === 'case' && S.id === 'clt') { const h = R.cltH(PL.t), m = R.cltFloor(PL.t); return row('Height above airport', fmt(Math.round(h / 10) * 10) + ' ft', h < m) + row('Lowest allowed', fmt(m) + ' ft'); }
  if (inPlay() && PL.P && PL.P.T) { const L = PL.P.items.filter(i => i.k !== 'horn' && PL.t >= i.t), b = L.filter(i => i.st !== 'ok').length, a = R.takeoff(PL.P, PL.t); return row(S.mode === 'int' ? 'Items done' : 'Checks passed', L.length - b + ' of ' + PL.P.items.filter(i => i.k !== 'horn').length) + row('Left out', b, b > 0) + row('Flaps', PL.q && PL.q.mv.flap ? '1' : '0', !!(PL.q && PL.q.r.flap === 'miss' && !PL.q.mv.flap)) + (a ? row('Speed', Math.round(a.kt) + ' kt') : ''); }
  return '';
}
const CASEN = { clt: 'Charlotte 1974', dtw: 'Detroit 1987', dfw: 'Dallas 1988', mad: 'Madrid 2008' };
const titleOf = () => inSky() ? R.prof(S.pos / 100, S.low).ph : S.mode === 'case' ? CASEN[S.id] : S.mode === 'int' ? { on: 'Just go on', mark: 'Hold the place', again: 'From the top' }[S.how] : '';
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
/* ---------- Bedienung ---------- */
$$('.ar-panel [data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
$('#posSl').addEventListener('input', e => act('pos:' + e.target.value)); $('#lowBtn').addEventListener('change', e => act('low:' + (e.target.checked ? 1 : 0))); $('#hornBtn').addEventListener('change', e => act('horn:' + (e.target.checked ? 1 : 0))); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
let pd0 = null; cv.addEventListener('pointerdown', e => { pd0 = [e.clientX, e.clientY]; }, true); cv.addEventListener('pointerup', e => { if (pd0 && Math.hypot(e.clientX - pd0[0], e.clientY - pd0[1]) < 14) xTap(e.clientX, e.clientY); pd0 = null; });
function syncUi() {
  $$('.ar-panel [data-act]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.act))); $$('.sub[data-for]').forEach(b => { b.hidden = !b.dataset.for.split(' ').includes(S.mode); });
  $('#posSl').value = S.pos; setOut('#posOut', R.prof(S.pos / 100, S.low).ph); $('#lowBtn').checked = S.low; $('#hornBtn').checked = S.horn; $('#lblBtn').checked = S.labels; const h = hudHtml(); setOut('#hudT', titleOf()); $('#hud').classList.toggle('empty', !h); document.body.classList.toggle('nohud', !h); uiDirty = true; if (LES) { LES.refresh(); liveRes(); }
}
$('#specs').innerHTML = [['Sterile below, except cruise', '10,000 ft'], ['Checklist slips on 60 normal flights', '194'], ['of these noticed', '28'], ['Came back to an interrupted task without help', '48 %'], ['with a pause afterwards', '88 %'], ['Year of the sterile cockpit rule in the USA', '1981']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const a = camera.aspect; frame(); if (Math.abs(a - camera.aspect) > 0.01) go(S.view); changed(); }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); place(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); place(); changed(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function advance(dt) {
  if (inStudio()) { tickBench(dt); return; } if (inPlay()) { tickPlan(dt); if (CREW[0].visible) poseCrew(LOOK); } else { xTick(clock()); tickCam(dt); }
  if (S.mode === 'look' && X.see) { const p = X.p[X.i]; setLabel(TARGETS[X.see].lab, `${TARGETS[X.see].n}: ${p.is}`, ''); X.lk = X.see; } else if (X.lk) { setLabel(TARGETS[X.lk].lab, TARGETS[X.lk].n, ''); X.lk = null; } applyMov(dt);
}
function draw(now) {
  if (orbits()) controls.update(); if (!inStudio() && S.view !== 'out') { for (const k in RING) if (RING[k].m.visible) RING[k].m.quaternion.copy(camera.quaternion); }
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } if (inSky()) setOut('#hudT', titleOf()); }
  renderer.render(scene, camera); updLabels();
}
function tick(now) { requestAnimationFrame(tick); if (held !== null) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; advance(dt); draw(now); }
/* ---------- Start ---------- */
buildLessons(); applyTheme();
const TABM = { sterile: ['sky', 'gate'], list: ['list', 'look', 'card', 'data'], interrupt: ['int', 'run'], cases: ['case'] };
Rahmen.init({ onTab: n => { if (TABM[n] && !TABM[n].includes(S.mode)) setMode(TABM[n][0]); syncUi(); }, onLayout: resize });
setMode('int', 'out'); resize(); syncUi();
$('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
requestAnimationFrame(tick);
// Prüfung von aussen: hold(true) hält die Uhr an, step(s) rechnet weiter, draw() zeichnet ein Bild
window.STER = { S, X, R, RES, PL, act, go, seek, openLesson: k => LES.open(k, 0), lessons: lessonItems, setMode, syncUi, xInput, runTap, scr, TARGETS, camera, controls, scene, renderer, HAND, LB, hold(on) { held = on ? performance.now() / 1000 : null; last = performance.now(); }, step(s, h) { h = h || 0.05; for (let t = 0; t < s - 1e-9; t += h) { held += h; advance(h); } }, draw() { draw(performance.now()); } };
