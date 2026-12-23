// Start: Zeit, Beschriftungen, Kameras (passen sich an den Flug an), Werte oben rechts, Bedienung, Grösse, Bildschleife.
const phone = () => matchMedia('(max-width:820px)').matches;
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
/* ---------- Zeit ---------- */
function advance(dt) {
  if (S.done || S.frz) return; const end = S.stop || FL.T; S.t = Math.min(end, S.t + dt * S.rate * FL.T / dur());
  if (S.t >= end - 1e-6) { S.play = false; if (!S.stop) S.done = true; placeAll(1); syncUi(); }
}
/* ---------- Beschriftungen ---------- */
const above = i => { const g = AC[i]; return g === CB ? V(g.position.x, Y(41000), g.position.z) : g.position.clone().add(V(0, S.view === 'eye' ? 0 : g.scale.x * sizeK(i) * 0.22, 0)); };
const othN = () => FL.oth === 'cb' ? 'Storm' : FL.ghost ? 'Plan' : FL.icpt ? 'Target' : 'Other';
const lbY = label('You', '', COL.own, () => above(0), () => S.view !== 'eye', 1), lbO = label('Other', '', COL.oth, () => above(1), () => S.view !== 'eye' || NOW.d > 0.02, 2);
const lbC = label('Closest', '', COL.ok, () => S.view === 'rel' ? AC[0].position.clone().lerp(relP(FL.cpa.t), 0.6) : pV(at(FL.P, FL.cpa.t)).lerp(pV(at(FL.Q, FL.cpa.t)), 0.5), () => CPAL.visible, 3);
const lbP = label('Meeting point', '', COL.red, () => PIN.position.clone().add(V(0, PIN.scale.x, 0)), () => PIN.visible, 4), lbR = label('Reduce here', '', COL.own, () => MARK.cut, () => !!MARK.cut && S.view !== 'rel' && !S.blind, 5), lbL = label('Same level', '', COL.red, () => MARK.lev[0].clone().lerp(MARK.lev[1], 0.5), () => !!MARK.lev && !S.blind && S.view !== 'eye', 5);
const lbV = label('Relative motion', '', COL.rel, () => AR.position.clone().add(V(0, 1, 0).applyQuaternion(AR.quaternion).multiplyScalar(AR.userData.hd.position.y)), () => AR.visible, 6);
[lbP, lbC, lbR].forEach(o => o.d.classList.add('dn')); lbP.d.classList.remove('dn');
const AZL = [...Array(9)].map((_, i) => { const o = label('', '', '#fff', () => o.p, () => S.view === 'eye' && !!o.p, 9); o.d.classList.add('az'); o.d.setAttribute('data-ar-keep', ''); return o; });
function labelTexts() {
  setLabel(lbY, `You · ${kt(NOW.a.gs)}`, ''); setLabel(lbO, `${othN()} · ${kt(NOW.b.gs)}`, ''); lbO.d.style.setProperty('--c', FL.ghost ? COL.plan : FL.oth === 'cb' ? COL.red : COL.oth); lbO.d.classList.toggle('pt', S.view === 'eye');
  if (FL.dTxt) setLabel(lbC, `Closest: ${FL.dTxt}`, ''); lbC.d.style.setProperty('--c', FL.cpa.d < (FL.sep || 0) ? COL.red : COL.ok); setLabel(lbP, MARK.txt || '', ''); setLabel(lbV, `Relative motion: ${kt(NOW.vr)}`, '');
  if (S.view === 'eye') { const a = AC[0].position, c = Math.round(EYE.az / 10) * 10; AZL.forEach((o, i) => { const d = w180(c + (i - 4) * 10), h = (NOW.a.trk + d) * DEG; o.p = V(a.x + Math.sin(h) * 3, a.y - 0.16, a.z - Math.cos(h) * 3); setLabel(o, d ? Math.abs(d) + '°' : 'Nose', ''); }); }
}
/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['side', 'Side', 'Side'], ['top', 'From above', 'Top'], ['rel', 'Moving with you', 'With you'], ['eye', 'Your eyes', 'Eyes']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
// freier Teil des Bilds: Werte rechts oben, Knöpfe und Anzeige unten, am Handy schmal
function safe() { const w = stage.clientWidth || 800, h = stage.clientHeight || 600; return phone() ? { l: S.view !== 'rel' ? -0.84 : FL.g === 'cross' ? -0.36 : -0.12, r: 0.84, t: 0.45, b: S.view === 'rel' ? -0.6 : -0.52 } : { l: -0.86, r: w > 760 ? 0.44 : 0.84, t: 1 - 2 * Math.min(0.3, 100 / h), b: -1 + 2 * Math.min(0.36, (S.blind ? 100 : FL.g === 'cross' ? 246 : 212) / h) }; }
function fit(pts, dir, minD) {   // Punkte in den freien Teil legen: Blickrichtung fest, Abstand und Ziel in Schritten suchen
  const d = V(...dir).normalize(), rt = V(0, 1, 0).cross(d).normalize(), up = d.clone().cross(rt), tv = Math.tan(20 * DEG), th = tv * camera.aspect, F = safe(), c = V(0, 0, 0), q = V(0, 0, 0); for (const p of pts) c.add(p); c.multiplyScalar(1 / pts.length); let D = 1; for (const p of pts) D = Math.max(D, p.distanceTo(c) * 3);
  const box = () => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { q.copy(p).sub(c); const z = Math.max(D * 0.05, D - q.dot(d)), x = q.dot(rt) / z / th, y = q.dot(up) / z / tv; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, x1, y0, y1]; };
  for (let n = 0; n < 24; n++) { const [x0, x1, y0, y1] = box(), k = Math.max((x1 - x0) / (F.r - F.l), (y1 - y0) / (F.t - F.b)); D = Math.max(minD, D * clamp(k, 0.5, 2)); c.addScaledVector(rt, ((x0 + x1) / 2 - (F.l + F.r) / 2 * Math.min(1, k)) * D * th * 0.8).addScaledVector(up, ((y0 + y1) / 2 - (F.b + F.t) / 2 * Math.min(1, k)) * D * tv * 0.8); }
  const [x0, x1, y0, y1] = box(); c.addScaledVector(rt, ((x0 + x1) / 2 - (F.l + F.r) / 2) * D * th).addScaledVector(up, ((y0 + y1) / 2 - (F.b + F.t) / 2) * D * tv); return { t: c, p: c.clone().addScaledVector(d, D), D };
}
function camPose(id) {
  const F = FL, h = F.g === 'line' ? F.o.trk : F.P[0].trk, f = V(_s(h), 0, -_c(h)), r = V(_c(h), 0, _s(h)), mix = (a, b, c) => f.clone().multiplyScalar(a).addScaledVector(r, b).add(V(0, c, 0)).toArray(), n = 16, L = [];
  if (id === 'rel') { for (let i = 0; i <= n; i++) { const p = relP(F.T * i / n); if (F.hit || i === 0 || p.distanceTo(AC[0].position) < F.span * NMK * 1.02) L.push(p); } L.push(AC[0].position.clone()); const s = F.span * NMK * 0.16; L.push(L[L.length - 1].clone().addScaledVector(f, -s), L[L.length - 1].clone().addScaledVector(r, -s)); if (F.cell) L.push(relP(0).add(V(0, 8, 0))); return fit(L, F.g === 'line' ? mix(-0.62, 0.62, 0.7) : mix(-0.72, 0.02, 1), 1); }
  for (const P of [F.P, F.Q]) for (let i = 0; i <= n; i++) L.push(pV(at(P, F.T * i / n))); if (MARK.pin) L.push(MARK.pin.clone()); if (F.cell) { const e = L[L.length - 1]; L.push(V(e.x, Y(40000), e.z)); }
  if (id === 'top') return fit(L, F.g === 'line' ? mix(0, 0.02, 1) : mix(-0.02, 0, 1), 1.5); if (id === 'side') return fit(L, mix(-0.1, 1, F.k === 'vert' ? 0.16 : 0.2), 1.5);
  return fit(L, F.g === 'line' ? mix(-0.32, 0.86, 0.66) : mix(-0.78, 0.12, 0.8), 1.5);
}
/* Blick aus dem Fenster: Kamera im Flugzeug, Richtung fest zur Nase; rückt erst nach, wenn der andere aus dem Bild wandert. Ziehen dreht den Kopf. */
const EYE = { az: 0, yaw: 0, pitch: 0, drag: null };
function eyeAim(first) { const half = Math.atan(Math.tan(20 * DEG) * camera.aspect) / DEG, b = NOW.brg; if (first) { EYE.az = b + half * (phone() ? 0 : 0.18); EYE.yaw = EYE.pitch = 0; } else if (NOW.vc > 0) { const o = w180(b - EYE.az), m = half * 0.72; if (Math.abs(o) > m) EYE.az = w180(b - Math.sign(o) * m); } }
function eyeCam() { eyeAim(false); const a = AC[0].position, h = (NOW.a.trk + EYE.az + EYE.yaw) * DEG, p = (EYE.pitch - 1.5) * DEG; camera.position.copy(a); controls.target.set(a.x + Math.sin(h) * Math.cos(p), a.y + Math.sin(p), a.z - Math.cos(h) * Math.cos(p)); camera.lookAt(controls.target); }
cv.addEventListener('pointerdown', e => { if (S.view === 'eye') EYE.drag = [e.clientX, e.clientY, EYE.yaw, EYE.pitch]; }); window.addEventListener('pointerup', () => { EYE.drag = null; });
window.addEventListener('pointermove', e => { const d = EYE.drag; if (!d || S.view !== 'eye') return; const k = 40 / Math.max(200, stage.clientHeight); EYE.yaw = d[2] - (e.clientX - d[0]) * k; EYE.pitch = clamp(d[3] + (e.clientY - d[1]) * k, -50, 50); });
let tw = null, lastA = null, held = null;
function go(id, instant) {
  const was = S.view; S.view = id; $$('#camSeg [data-v]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === id); b.hidden = !CASES[S.k].views.includes(b.dataset.v); }); const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2;
  controls.enabled = id !== 'eye'; $('#win').hidden = id !== 'eye'; lastA = AC[0].position.clone(); dirty = true; if (id === 'eye') { eyeAim(true); tw = null; eyeCam(); if (LES) LES.refresh(); return; }
  const c = camPose(id); if (instant || was === 'eye' || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1100, p1: c.p, t1: c.t }; if (LES) LES.refresh();
}
// «Moving with you»: Kamera wandert mit deinem Flugzeug über das Land
function followCam() { if (S.view !== 'rel') return; const a = AC[0].position; if (!lastA) lastA = a.clone(); const d = a.clone().sub(lastA); lastA.copy(a); if (tw) { tw.p1.add(d); tw.t1.add(d); return; } camera.position.add(d); controls.target.add(d); }
/* ---------- Werte ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const F = FL, q = NOW, cl = q.vc > 0.5 ? kt(q.vc) : q.vc < -0.5 ? kt(-q.vc) + ' apart' : '0 kt', h = row('Time', tmS(S.t), 0, 1);
  if (F.k === 'slow') return h + row('Your speed', kt(q.a.gs)) + row('Behind the plan', nmS(Math.max(0, q.b.al - q.a.al))) + row('To go', nmS(Math.max(0, F.fix - q.a.al)));
  if (F.k === 'gap') return h + row('Distance', rngS(q.d)) + row('Behind by', N1(q.d / F.gb * 60) + ' min') + row('Closing speed', cl);
  if (F.k === 'vert') return h + row('Distance', rngS(q.d)) + row('Height difference', F0(Math.round(Math.abs(q.dh) / 10) * 10) + ' ft', Math.abs(q.dh) < 1000 && q.d < 5 ? 'bad' : 'ok') + row('Closing speed', cl);
  if (F.g === 'line') return h + row('Distance', rngS(q.d)) + row('Closing speed', cl) + row('Meet in', S.t < F.tm ? (isFinite(F.tm) ? tmS(F.tm - S.t) : 'never') : 'passed');
  return h + row('Range', rngS(q.d)) + row('Bearing', brgS(q.brg)) + row('Closing speed', cl) + (F.icpt ? row('To go', S.t < F.tm && isFinite(F.tm) ? tmS(F.tm - S.t) : 'never') : row('Closest point', F.hit ? '0 m' : F.dTxt, F.hit || F.cpa.d < (F.sep || 0) ? 'bad' : 'ok'));
}
const callEl = $('#call');
function updCall() { const on = !S.blind && (S.done || S.t >= (FL.g === 'cross' ? FL.cpa.t : FL.tm) && !FL.hit), k = on ? resTxt() + tone() : ''; if (callEl._k === k) return; callEl._k = k; callEl.className = on ? 'on ' + tone() : ''; callEl.innerHTML = on ? `<b>${resTxt()}</b>` : ''; }
/* ---------- Bedienung ---------- */
$('#cloudBtn').addEventListener('change', e => { S.cloud = e.target.checked; dirty = true; });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', AGAIN_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V1.8L7 6l5 4.2V7a5.5 5.5 0 1 1-5.5 5.5h-2A7.5 7.5 0 1 0 12 5z"/></svg>';
const atEnd = () => S.done || S.stop && S.t >= S.stop - 1e-6;
function togglePlay() { if (S.frz) return; if (atEnd()) { restart(); placeAll(1); if (S.view === 'eye' || S.view === 'rel') go(S.view, true); } else S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { S.rate = S.rate === 1 ? 2 : S.rate === 2 ? 0.4 : 1; syncUi(); });
$('#tSl').addEventListener('input', e => { if (S.frz) return; S.t = +e.target.value / 1000 * (S.stop || FL.T); S.play = false; S.done = !S.stop && S.t >= FL.T - 1e-6; placeAll(1); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function syncUi() {
  flight(); labUi(); $('#cloudBtn').checked = S.cloud; const pb = $('#playBtn'); pb.innerHTML = atEnd() ? AGAIN_I : S.play ? PAUSE_I : PLAY_I; pb.disabled = S.frz; $('#tSl').disabled = S.frz; pb.setAttribute('aria-label', atEnd() ? 'Fly again' : S.play ? 'Pause' : 'Play'); pb.title = atEnd() ? 'Fly again (space)' : 'Pause or play (space)'; setOut('#rateBtn', { 0.4: 'Slow', 1: 'Normal', 2: 'Fast' }[S.rate]);
  document.body.classList.toggle('blind', S.blind); setOut('#hudT', FL.icpt ? 'Intercept' : CASES[S.k].n); if (LES) { LES.refresh(); fillLive(); } dirty = true;
}
/* ---------- Grösse und Bildschleife ---------- */
let aspect0 = 0;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); if (aspect0 && Math.abs(aspect0 - camera.aspect) > 0.04) go(S.view, true); aspect0 = camera.aspect; dirty = true; }
window.addEventListener('resize', resize);
let lastT = performance.now(), lastUi = 0; const ringEl = $('#ring'), _r = V(0, 0, 0);
function render(now, dt) {
  placeAll(dt || 0); const eye = S.view === 'eye';
  if (eye) eyeCam(); else if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else { followCam(); controls.update(); }
  const D = eye ? 30 : camera.position.distanceTo(controls.target), gy = hY(clamp(camera.position.x, EXT.x0, EXT.x1), clamp(camera.position.z, EXT.z0, EXT.z1)) + Math.min(0.6, 0.05 + D * 0.02); if (!eye && camera.position.y < gy) { camera.position.y = gy; camera.lookAt(controls.target); }
  const nr = eye ? 0.04 : clamp(Math.min(D * 0.06, (camera.position.y - gy) * 0.2 + 0.05), 0.012, 10); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } camera.updateMatrixWorld();
  scaleAll(); terrLod(); drawLines(); labelTexts(); WOLK.step(); renderer.render(scene, camera); updLabels(); updCall(); SCREEN.draw();
  _r.copy(AC[1].position).project(camera); const on = eye && FL.oth !== 'cb' && _r.z < 1 && Math.abs(_r.x) < 1; ringEl.hidden = !on; if (on) { const px = clamp(sizeK(1) / Math.max(0.02, NOW.d * NMK) / PX.k * 1.5, 34, 900); ringEl.style.cssText = `left:${((_r.x + 1) * 50).toFixed(2)}%;top:${((1 - _r.y) * 50).toFixed(2)}%;width:${px.toFixed(0)}px;height:${px.toFixed(0)}px`; lbO.d.style.marginTop = -Math.max(0, px / 2 - 17).toFixed(0) + 'px'; } else if (lbO.d.style.marginTop) lbO.d.style.marginTop = '';
}
function uiTick() { setOut('#hudTab', hudHtml()); const s = $('#tSl'), v = Math.round(S.t / (S.stop || FL.T) * 1000); if (+s.value !== v) s.value = v; setOut('#tOut', tmS(S.t)); if (S.mode === 'les') fillLive(); }
function tick(now) {
  if (!window.RELMO_STOP) requestAnimationFrame(tick); const dt = clamp((now - lastT) / 1000, 0, 0.1); lastT = now; if (S.play) advance(dt); render(now, dt); if (now - lastUi > 150) { lastUi = now; uiTick(); }
}
/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; }); controls.maxDistance = 900; controls.minDistance = 0.25; controls.maxPolarAngle = Math.PI * 0.495; skyU.uHigh.value = 0.45; terrU.uFog.value.set('#c6d6e6');
flight(); placeAll(1); resize(); buildLessons(); applyTheme();
let tab0 = 'lessons';
Rahmen.init({ onTab: n => { if (n === tab0) return; tab0 = n; if (n === 'practice') newQuestion(); else if (n === 'meet' || n === 'cross') openLab(n); else if (LES.current >= 0) setupLesson(LES.current); else home(); }, onLayout: resize });
function home() { load('cross', { a: 420, b: 420, ang: 90, s: 0 }, { mode: 'les', view: 'over' }); }
if (LES.current < 0) home(); syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { lastT = t; tick(t); });
