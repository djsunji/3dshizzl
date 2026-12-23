// Start: Kameras (passen den Ausschnitt an die freie Fläche an), Werte oben rechts, Uhr, Bildschleife.
const VIEWS = [['over', 'Overview', 'All'], ['near', 'Camp', 'Camp'], ['in', 'Inside', 'In'], ['air', 'From the air', 'Air'], ['under', 'Under water', 'Under']];
$('#camSeg').innerHTML = VIEWS.map(([q, w, s]) => `<button type="button" data-v="${q}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { if (S.view === b.dataset.v || b.dataset.v === 'near') S.foc = b.dataset.v === 'near' && !['swim', 'shel', 'still', 'koch', 'walk'].includes(S.foc) ? (isP('sea') ? 'raft' : 'camp') : S.foc; go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches;
const kreisP = (x, z, r, y) => [0, 1, 2, 3, 4, 5, 6, 7].map(i => V(x + Math.cos(i * PI / 4) * r, y || 0, z + Math.sin(i * PI / 4) * r));
const PLANEP = [V(6.4, 0.8, 0), V(-8, 0.6, 0), V(-7.6, 3.3, 0), V(-0.4, 0.8, 8.1), V(-0.4, 0.8, -8.1)];
const heim = () => (isP('desert') ? [...kreisP(-4.45, 4.35, 3.1, 0), ...kreisP(-4.45, 4.35, 2.6, 2.1)] : isP('arctic') ? [...kreisP(DOM[0][0], DOM[0][1], 2.3, 0), ...kreisP(DOM[1][0], DOM[1][1], 2.3, 2)] : isP('sea') ? kreisP(INS.p.x, INS.p.z, 1.6, 0).concat(kreisP(INS.p.x, INS.p.z, 1.2, 1.5)) : [...kreisP(PLA.x, PLA.z, 2.8, 0), ...kreisP(PLA.x, PLA.z, 2.6, 2.9)]);
function mustSee(id) {
  const f = S.foc, k = S.place;
  if (id === 'air') return isP('sea') ? kreisP(0, 0, 60) : isP('jungle') ? kreisP(0, 6, 62) : kreisP(-4, 0, 48);
  if (k === 'sea') { const boot = heim(), fl = S.sink < 0.5; if (id === 'under') return S.raft ? [V(INS.p.x - 9.6, -2.6, INS.p.z), V(INS.p.x + 1.6, 0.5, INS.p.z)] : kreisP(INS.p.x, INS.p.z, S.swim === 'one' ? 1.5 : 2.6, 0.1); if (f === 'swim') return S.swim === 'one' ? kreisP(INS.p.x, INS.p.z, 1.3, 0.2) : kreisP(INS.p.x, INS.p.z, S.swim === 'huddle' ? 1.9 : 2.7, 0.3); if (id === 'near') return boot; if (f === 'raftsig') return [...boot, V(INS.p.x + (S.fires ? 20 : 12), S.fires ? 27 : 9, INS.p.z - 12), V(INS.p.x - 4, 0, INS.p.z + 2)]; if (f === 'anchor') return [...boot, V(INS.p.x - 9, 0, INS.p.z)]; return fl ? [...boot, ...PLANEP] : [...boot, ...kreisP(INS.p.x, INS.p.z, 3.4)]; }
  if (id === 'near') { if (f === 'walk') { const p = MAN.map(m => m.p); return p.flatMap(q => [V(q.x, hAt(q.x, q.z), q.z), V(q.x, hAt(q.x, q.z) + 1.9, q.z)]); } if (f === 'still') return kreisP(5.2, 11.5, 0.95, 0.1); if (f === 'koch') return isP('arctic') ? kreisP(3.6, 8.8, 1.7, 0).concat(kreisP(3.6, 8.8, 1.2, 1.6)) : kreisP(0.8, 9.6, 1.7, 0).concat(kreisP(0.8, 9.6, 1, 1.6)); if (S.shel === 'built' || f === 'shel') return S.shel === 'built' ? heim() : isP('jungle') ? [...kreisP(-2, 6.4, 5, 0), ...kreisP(-2, 6.4, 4, 2)] : PLANEP.slice(0, 4); return [...PLANEP.slice(0, 4), V(1, 0, 9)]; }
  if (f === 'walk' && S.walk) return [...PLANEP, ...MAN.map(m => m.p)];
  const P = [...PLANEP]; if (S.shel === 'built') P.push(...heim()); if (S.fires || S.smoke) FEU[k].forEach(([x, z]) => P.push(V(x, 2, z))); if (S.smoke) P.push(V(FEU[k][0][0] + 5, 17, FEU[k][0][1])); if (S.panel) P.push(V(PAN[k][0] + 2, 0, PAN[k][1] + 2.6)); if (S.act === 'work' && !isP('jungle')) P.push(V(4, 0, 11)); return P;
}
const DIR = { over: () => isP('sea') ? (S.foc === 'raftsig' ? V(-0.35, 0.2, 0.9) : V(-0.55, 0.42, 0.75)) : isP('jungle') ? V(0.12, 0.46, 0.88) : S.foc === 'walk' ? V(-0.25, 0.24, 0.9) : V(-0.42, 0.25, 0.86), near: () => S.foc === 'still' ? V(0.42, 0.62, 0.85) : S.foc === 'swim' ? V(-0.45, 0.42, 0.8) : isP('sea') ? V(-0.35, 0.4, 0.85) : S.foc === 'walk' ? (isP('jungle') ? V(0.95, 0.75, 0.32) : V(-0.62, 0.22, 0.75)) : S.foc === 'koch' ? V(0.3, 0.4, 0.85) : isP('jungle') ? V(0.28, 0.26, 0.92) : V(-0.35, 0.3, 0.9), air: () => (isP('jungle') ? V(-0.3, 1.5, 0.62) : V(-0.35, 1.1, 0.75)), under: () => V(0.1, -0.12, 1) };
// Fester Blick ins Lager
function innen() {
  if (isP('sea')) { const y = 0.3; return { p: V(INS.p.x - 0.9, y + 2.5, INS.p.z + 3.4), t: V(INS.p.x, y + 0.25, INS.p.z - 0.05) }; } if (S.shel === 'cabin') return { p: V(-2.2, 3.8, 12.2), t: V(0.1, 1, 0) };
  if (isP('desert')) return { p: V(-5.6, 1.55, 10.4), t: V(-4.3, 0.85, 4) }; if (isP('jungle')) return { p: V(PLA.x + 0.9, 2.3, PLA.z + 7.8), t: V(PLA.x, 1.35, PLA.z) }; const [x, z] = DOM[0], y = hAt(x, z); return { p: V(x + 0.4, y + 2.7, z + 6.5), t: V(x + 0.85, y + 0.8, z) };
}
const fitCam = new T.PerspectiveCamera(), FOV = 38;
const folgt = id => isP('sea') && id === 'in' && false;
// Verschiebt und vergrössert den Ausschnitt, bis alles in der freien Fläche neben Karten und Ansichtsleiste liegt
function camPose(id) {
  const w = Math.max(200, stage.clientWidth), h = Math.max(160, stage.clientHeight), ph = phone(), up = V(0, 1, 0); if (id === 'in' && (S.shel !== 'none' || isP('sea'))) { const c = innen(), k = clamp(1.25 / (w / h), 1, 1.75); c.p.sub(c.t).multiplyScalar(k).add(c.t); return Object.assign(c, { up }); }
  const P = mustSee(id === 'in' ? 'near' : id), hud = $('#hud'), hs = hud && getComputedStyle(hud).display !== 'none'; let le = ph ? 16 : 48, ri = w - (ph ? 16 : 48), to = ph ? 34 : 60, bo = h - (ph ? 58 : 84); if (hs && !ph && w > 720) ri -= hud.offsetWidth * 0.75;
  const c = V(0, 0, 0); P.forEach(p => c.add(p)); c.multiplyScalar(1 / P.length); const dir = DIR[id === 'in' ? 'near' : id]().normalize(); let D = 4; P.forEach(p => { D = Math.max(D, p.distanceTo(c)); }); D *= 3; const pose = { t: c.clone(), p: c.clone().addScaledVector(dir, D), up }; fitCam.fov = FOV; fitCam.aspect = w / h; fitCam.near = 0.1; fitCam.far = 60000; fitCam.updateProjectionMatrix();
  for (let k = 0; k < 9; k++) {
    fitCam.position.copy(pose.p); fitCam.up.copy(up); fitCam.lookAt(pose.t); fitCam.updateMatrixWorld(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, weg = false; for (const q of P) { const r = q.clone().project(fitCam); if (r.z > 1) { weg = true; continue; } const x = (r.x + 1) / 2 * w, y = (1 - r.y) / 2 * h; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const d = pose.p.distanceTo(pose.t), s = weg ? 1.7 : clamp(Math.max((x1 - x0) / (ri - le), (y1 - y0) / (bo - to)), 0.4, 1.8), z = d * 2 * Math.tan(FOV * DEG / 2) / h, e = fitCam.matrixWorld.elements, off = weg ? V(0, 0, 0) : V(e[0], e[1], e[2]).multiplyScalar(((x0 + x1) / 2 - (le + ri) / 2) * z).addScaledVector(V(e[4], e[5], e[6]), -((y0 + y1) / 2 - (to + bo) / 2) * z); pose.t.add(off); pose.p.copy(pose.t).addScaledVector(dir, Math.max(2.4, d * s));
  }
  return pose;
}
let tw = null, moved = false;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function setCam(c) { camera.up.copy(c.up); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); }
let letztOrt = '';
function go(id, instant) {
  if (id === 'under' && !isP('sea')) id = 'over'; if (id === 'in' && !isP('sea') && S.shel === 'none') id = 'near'; S.view = id; moved = false; ortSync(); const c = camPose(id); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); const neu = letztOrt !== S.place; letztOrt = S.place;
  if (instant || neu || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); tw = null; dirty = true; return; } tw = { p0: camera.position.clone(), t0: controls.target.clone(), c, s: performance.now(), d: 1100 }; dirty = true;
}
function ortSync() { for (const k in ORT) ORT[k].visible = k === S.place; const u = $('#camSeg [data-v=under]'), n = $('#camSeg [data-v=near]'), i = $('#camSeg [data-v=in]'); u.hidden = !isP('sea'); i.disabled = isP('sea') ? !S.raft : S.shel === 'none'; const t = isP('sea') ? (S.raft ? 'Raft' : 'People') : 'Camp'; if (n.dataset.t !== t) { n.dataset.t = t; n.innerHTML = `<span class="w">${t}</span><span class="s">${t}</span>`; } }

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const p = PLACES[S.place], R = [row('Local time', clock(S.hour))]; if (S.plan) R.unshift(row('Day', Math.floor((p.land + PL.t) / 24) + 1));
  if (isP('desert')) R.push(row('Air, shade', degC(airT(p, S.hour))), row('Sand', degC(sandT(p, S.hour)), sandT(p, S.hour) > 55 ? 'bad' : 'ok'), row('Closed cabin', degC(cabinT(p, S.hour)), cabinT(p, S.hour) > 50 ? 'bad' : 'ok')); else if (isP('arctic')) { const w = S.wind; R.push(row('Air', degC(S.tair)), row('Wind', w + ' km/h'), row('Feels like', degC(windChill(S.tair, w)), windChill(S.tair, w) < -28 ? 'bad' : 'ok')); if (S.shel === 'built') R.push(row('In the shelter', degC(arcticIn('built', S.tair)))); }
  else if (isP('sea')) { R.push(row('Water', degC(S.water)), row('Wind', '25 km/h')); if (S.swim !== 'none') R.push(row('In the water', S.wtMin + ' min', S.wtMin > 30 ? 'bad' : 'ok')); } else R.push(row('Air', degC(airT(p, S.hour))), row('Humidity', '95%'));
  if (S.plan) R.push(row('Strength', Math.round(PL.run.F[Math.min(240, Math.floor(PL.t))]) + '%', PL.run.F[Math.min(240, Math.floor(PL.t))] < 40 ? 'bad' : 'ok')); return '<table>' + R.join('') + '</table>';
}
const hudB = $('#hudB'); function setOut(id, q) { const e = $(id); if (e && e._h !== q) { e._h = q; e.innerHTML = q; } }
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
// Abspielen: im Plan läuft der Plan, sonst die Uhr des Tages
function togglePlay() { if (S.plan && !PL.done) S.play = !S.play; else if (S.plan) { runPlan(); return; } else { S.rate = S.rate && S.play ? 0 : 1.1; S.play = true; } syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#tSl').addEventListener('input', e => { const x = +e.target.value; if (S.plan) { PL.t = Math.min(PL.end, x * PL.end / 24); PL.done = PL.t >= PL.end - 0.01; S.play = false; planBild(); } else { S.hour = Math.min(23.98, x); S.rate = 0; } licht(); leuteSync(S.t, 0, true); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
const laeuft = () => (S.plan ? S.play && !PL.done : S.rate > 0 && S.play);
function syncUi() { ortSync(); const pb = $('#playBtn'), l = laeuft(); pb.innerHTML = l ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', l ? 'Pause' : 'Run the clock'); if (tabNow === 'survive') planUi(); if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0; }
function buildInfo() { $('#specs').innerHTML = [['Order', 'protection, location, water, food'], ['Water in the kit', '2 l per 50 persons'], ['Polar: sleeping bags', '1/3 of the persons'], ['Rafts, one engine out: continue', '120 min / 400 NM'], ['Rafts, others', '30 min / 100 NM'], ['Life jackets', '> 50 NM'], ['Raft ration after 24 h', '½ l per day'], ['Boil water', '1 min, > 2,000 m 3 min'], ['Snow wall', '≥ 30 cm'], ['Cold shock', 'first 3 to 5 min']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); SCHNEE.u.uK.value = 1 / PX.k * renderer.getPixelRatio(); }
let rz = 0;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); dirty = true; drawCharts(true); clearTimeout(rz); rz = setTimeout(() => { if (!moved) go(S.view, true); }, 60); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  const t = S.t; seaT.t = seaU.uT.value = t; BU.uT.value = t; DJ.wind.value = t; const wi = clamp(S.wind / 60, 0, 1); BU.uWind.value += (wi - BU.uWind.value) * (dt ? 0.05 : 1); SCHNEE.m.visible = isP('arctic') && S.wind > 4; SCHNEE.u.uV.value = 4; SCHNEE.u.uA.value = clamp(S.wind / 45, 0, 1) * 0.75;
  if (S.sinkTo !== undefined) { const d = S.sinkTo - S.sink; if (Math.abs(d) < 0.004 || !dt) { S.sink = S.sinkTo; S.sinkTo = undefined; } else S.sink += clamp(d, -1, 1) * Math.min(1, dt * 1.1); }
  if (S.walk) S.wk = (S.wk || 0) + dt * 0.35 * (S.plan ? 3 : 1); if (S.wk > 40) S.wk = 0;
  DJ.uC.value.copy(camera.position); DJ.uZ.value.copy(controls.target); DJ.uK.value = isP('jungle') && S.view !== 'air' ? Math.tan(FOV * DEG / 2) * Math.max(1, camera.aspect) * 1.05 : 0;
  licht(); flugzeug(t); FLG.updateMatrixWorld(true); lagerSync(t); leuteSync(t, dt || 0, !dt || S.plan); feuerSync(t); seaU.uFogD.value = scene.fog.density;
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.c.p, e); controls.target.lerpVectors(tw.t0, tw.c.t, e); camera.lookAt(controls.target); if (u >= 1) { setCam(tw.c); tw = null; moved = false; } } else { if (S.view === 'near' && S.foc === 'walk' && !moved && dt) setCam(camPose('near')); controls.maxPolarAngle = isP('sea') ? PI * 0.75 : PI * 0.496; controls.update(); }
  const cp = camera.position; if (!isP('sea')) { const gy = hAt(cp.x, cp.z) + 0.5; if (cp.y < gy) { cp.y = gy; camera.lookAt(controls.target); } } else if (S.view === 'under' && cp.y > -0.6 && !moved && !tw) { cp.y = -0.6; camera.lookAt(controls.target); }
  const D = cp.distanceTo(controls.target), nr = clamp(D * 0.03, 0.08, 12); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(V(controls.target.x, 0, controls.target.z), clamp(D * 0.75, 9, 110)); sky.position.copy(cp); SCHNEE.u.uC.value.copy(D < 40 ? controls.target : cp).setY(0); if (isP('sea')) { seaU.mesh.position.set(cp.x, 0, cp.z); } unterWasser();
  renderer.render(scene, camera); updLabels();
}
function tick(now) { if (!window.SURVIVAL_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; const l = S.play || !S.plan; if (l) { S.t += dt; if (S.plan) planStep(dt); else if (S.rate && S.play) S.hour = (S.hour + dt * S.rate) % 24; } render(now, l ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 110) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } const ts = $('#tSl'); if (document.activeElement !== ts || laeuft()) ts.value = S.plan ? PL.t / PL.end * 24 : S.hour; setOut('#hudT', PLACES[S.place].n); if (LES && LES.current >= 0) lesAfter(); if (tabNow === 'survive') planTexte(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { moved = true; tw = null; });
let tabNow = 'lessons'; buildLessons(); buildInfo(); buildPractice(); buildPlan(); applyTheme();
Rahmen.init({ onTab: n => {
  const alt = tabNow; tabNow = n; if (n === 'practice') { if (!S.quiz) newQuestion(); } else { const q = !!S.quiz; if (q) quizOff();
    if (n === 'survive' && (q || alt !== n)) planShow(true); else if (n === 'lessons' && alt !== n) { S.plan = false; if (LES.current >= 0) { S.shown0 = lessonItems[LES.current].labels || []; setTo(curSet); } else { S.shown0 = []; setTo({ hour: 9, shel: 'built', elt: true }); } } } dirty = true; }, onLayout: resize });
if (LES.current < 0) { S.shown0 = []; setTo({ hour: 9, shel: 'built', elt: true }); }
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
