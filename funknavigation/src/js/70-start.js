// Start: Beschriftungen, Autopilot, Kameras, Anzeigen (oben rechts, Ansage, Menü), Bedienung, hell/dunkel, Grösse, Bildschleife.

/* ---------- Beschriftungen im Bild ---------- */
const crsPt = (u, side) => { const s = S.mode === 'track' ? STN.ndb : STN.vor, d = dirM(S.obs); return V(s.x + d.x * u - d.z * (side || 0), 0.2, s.z + d.z * u + d.x * (side || 0)); };
const acP = () => V(S.ac.x, Y(S.ac.ft), S.ac.z), acG = () => V(S.ac.x, 0, S.ac.z), vorP = V(STN.vor.x, 0, STN.vor.z);
const lbVor = label('ALP VOR/DME', '115.70', '#16a34a', () => V(STN.vor.x, 0.4, STN.vor.z), () => true, 3);
const lbNdb = label('SBK NDB', '382 kHz', '#e8900c', () => V(STN.ndb.x, 0.4, STN.ndb.z), () => true, 4);
const lbCrs = label('Selected course', '', '#d6246e', () => crsPt(28), () => !S.quiz && (S.mode !== 'home'), 5);
const lbFrom = label('FROM side', '', '#1d6fe0', () => crsPt(30, 22), () => S.tf, 4);
const lbTo = label('TO side', '', '#d48806', () => crsPt(-30, 22), () => S.tf, 4);
const lbCone = label('Cone of confusion', 'no VOR signal', '#e0364b', () => V(STN.vor.x + coneR * 0.7, coneH * 0.85, STN.vor.z), () => S.cone, 2);
const lbSlant = label('Slant range', '', '#7c3aed', () => acP().add(vorP).multiplyScalar(0.5), () => S.slant, 1);
const lbGround = label('Ground distance', '', '#16a34a', () => acG().add(vorP).multiplyScalar(0.5), () => S.slant, 1);
const lbHeight = label('Height', '', '#e8590c', () => acP().add(acG()).multiplyScalar(0.5), () => S.slant, 1);

/* ---------- Autopilot ---------- */
function setMode(m, arcR) {
  S.mode = MODES[m] ? m : 'hdg';
  if (S.mode === 'arc') {
    const d = dmeOf(S.ac); S.arcR = arcR || Math.round(d.ground * 10) / 10;
    S.arcDir = Math.abs(w180(S.ac.hdg - (radialOf(S.ac) + 90))) < 90 ? 1 : -1;
  }
  if (S.mode === 'hdg' && S.hdg === undefined) S.hdg = S.ac.hdg;
  changed();
}
function apOpts() { return { mode: S.mode, hdg: S.hdg, crs: S.obs, ia: S.ia, arcR: S.arcR, arcDir: S.arcDir, tas: S.tas, wd: S.wd, ws: S.ws }; }
let edge = false;
function fly(dt) {
  let t = dt * S.rate;
  while (t > 1e-6) {
    const h = Math.min(0.25, t); t -= h;
    if (groundKm(S.ac, STN.vor) > 72 * NMK) { if (!edge) { edge = true; setMode('hdg'); } S.hdg = Math.round(qdmOf(S.ac, STN.vor)); }
    else if (edge && groundKm(S.ac, STN.vor) < 66 * NMK) edge = false;
    stepFly(S.ac, h, apOpts());
  }
  navUpdate(dt * S.rate);
}

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['chase', 'Behind the A321', 'Behind'], ['top', 'Map', 'Map'], ['side', 'From the side', 'Side']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches;
// Anker: Punkt, dem die Kamera folgt: Mitte von Flugzeug und den Anlagen, die die Instrumente zeigen (oder das Flugzeug)
function focusPts() {
  const a = S.ac, ndb = S.mode === 'home' || S.mode === 'track' || S.inst.includes('adf') || (S.inst.includes('rmi') && S.rays), vor = S.mode !== 'home' && S.mode !== 'track' || S.inst.some(i => i !== 'adf');
  const P = [{ x: a.x, z: a.z }]; if (vor) P.push(STN.vor); if (ndb) P.push(STN.ndb); return P;
}
function focusBox() {
  const P = focusPts(); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const p of P) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
  return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, sep: Math.max(14, Math.hypot(x1 - x0, z1 - z0)) };
}
function anchor(v) {
  if (v === 'chase') return acP();
  const b = focusBox(); return V(b.x, Y(S.ac.ft) * 0.35, b.z);
}
// Ziel im freien Teil des Bildes: rechts der Instrumente (Desktop) und links der Wertekarte, am Handy über den Instrumenten
function frame(c) {
  const ph = phone(), iw = parseFloat(getComputedStyle(stage).getPropertyValue('--iw')) || 0, hud = $('#hud'), hw = hud && hud.offsetParent && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth + 16 : 0;
  const dx = ph ? 0 : ((iw + 28) - hw) / 2, dy = ph ? (S.inst.length ? -(iw + 52) / 2 + 20 : 0) : hw ? hud.offsetHeight * 0.3 : 0;
  if (!dx && !dy) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k, fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw).normalize();
  if (!isFinite(rt.x) || rt.lengthSq() < 0.5) { rt.set(1, 0, 0); up.set(0, 0, -1); }
  const sh = rt.multiplyScalar(-dx * k).add(up.multiplyScalar(dy * k));
  return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
function camPose(id) { return frame(camPose0(id)); }
function camPose0(id) {
  const f = Math.max(phone() ? 1.3 : 1, 1.2 / Math.max(0.5, camera.aspect)), a = S.ac, s = STN.vor;
  const sep = focusBox().sep, t = anchor(id);
  if (id === 'chase') {
    const d = dirM(a.hdg), back = 3.2 * f;
    return { t: t.clone().add(V(d.x * 5, -0.9, d.z * 5)), p: t.clone().add(V(-d.x * back, 0.9, -d.z * back)) };
  }
  if (id === 'top') return { t, p: t.clone().add(V(0, sep * 2.1 * f + 14, 0.02)) };
  if (id === 'side') {
    const dx = a.x - s.x, dz = a.z - s.z, L = Math.hypot(dx, dz) || 1, nx = -dz / L, nz = dx / L, D = Math.max(sep, Y(a.ft) * 1.4) * 1.5 * f + 6;
    const tt = V(t.x, Y(a.ft) * 0.45, t.z);
    return { t: tt, p: tt.clone().add(V(nx * D, Y(a.ft) * 0.25 + 1, nz * D)) };
  }
  return { t, p: t.clone().add(V(-sep * 0.35 * f, sep * 0.75 * f + 6, sep * 1.05 * f + 8)) };
}
let tw = null, lastAnchor = null, lastHdg = 0;
function go(id, instant) {
  S.view = id;
  const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  lastAnchor = anchor(id); lastHdg = S.ac.hdg;
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
  changed();
}
// Kamera folgt dem Anker (Verschieben), «Behind» dreht ausserdem mit dem Steuerkurs; Drehen und Zoomen des Nutzers bleiben
function followCam() {
  const an = anchor(S.view);
  if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastHdg = S.ac.hdg; return; }
  if (!lastAnchor) lastAnchor = an;
  const d = an.clone().sub(lastAnchor); camera.position.add(d); controls.target.add(d); lastAnchor = an;
  if (S.view === 'chase') {
    const dh = w180(S.ac.hdg - lastHdg) * DEG; lastHdg = S.ac.hdg;
    if (dh) { const off = camera.position.clone().sub(an).applyAxisAngle(V(0, 1, 0), -dh); camera.position.copy(an).add(off); const ot = controls.target.clone().sub(an).applyAxisAngle(V(0, 1, 0), -dh); controls.target.copy(an).add(ot); }
  }
}

/* ---------- Werte oben rechts und im Menü ---------- */
const hudTab = $('#hudTab');
function row(n, a, cls, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`; }
function cdiS() { const c = NAV.cdi; if (c.flag) return 'OFF'; const d = Math.abs(c.dev); return (d < 0.3 ? 'centred' : Math.min(5, d / 2).toFixed(1) + ' dots ' + (c.dev > 0 ? 'R' : 'L')) + ' · ' + (c.to ? 'TO' : 'FROM'); }
function hudHtml() {
  const a = S.ac;
  return row('Heading', d3(a.hdg)) + row('Radial (QDR)', d3(NAV.radial)) + row('QDM to ALP', d3(NAV.qdm), 0, 1) +
    row('CDI, OBS ' + r3(S.obs), cdiS(), NAV.cdi.flag ? 'bad' : 'ok') + row('DME slant', nmS(NAV.dme.slant)) + row('Ground distance', nmS(NAV.dme.ground), 0, 1) +
    row('ADF RB · QDM SBK', r3(NAV.rb) + ' · ' + r3(NAV.qdmN), 0, 1) + row('Ground speed', Math.round(a.gs) + ' kt', 0, 1);
}
const callEl = $('#call');
let flagWas = null, flagT = 0;
function updCall(now) {
  let k = null; const c = NAV.cdi;
  if (flagWas !== null && !c.flag && flagWas !== c.to && NAV.dme.ground < 6) flagT = now + 3500;
  if (!c.flag) flagWas = c.to;
  if (S.quiz) k = null;
  else if (c.cone) k = { k: 'red', s: 'Over ALP', b: 'Cone of confusion · flag OFF' };
  else if (now < flagT) k = { k: 'green', s: 'Station passage', b: 'TO → FROM' };
  else if (groundKm(S.ac, STN.ndb) < 1.2 && (S.mode === 'home' || S.mode === 'track')) k = { k: 'amber', s: 'Over SBK', b: 'ADF needle swings to 180' };
  else if (edge) k = { k: 'blue', s: 'Edge of the map', b: 'Turning back to ALP' };
  const key = k ? k.k + k.s + k.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : '';
}
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Fly» ---------- */
$('#instPick').innerHTML = Object.entries(INSTS).map(([k, n]) => `<button type="button" data-k="${k}">${n}<small>${{ rmi: 'Two needles', adf: 'Fixed card', cdi: 'Needle + OBS', hsi: 'Course arrow' }[k]}</small></button>`).join('');
$('#modePick').innerHTML = Object.entries(MODES).map(([k, n]) => `<button type="button" data-k="${k}"${k === 'arc' ? ' class="wide"' : ''}>${n}<small>${{ hdg: 'Fly the heading', vor: 'Intercept and hold', home: 'Needle on the nose', track: 'Course to SBK', arc: 'Hold the DME distance' }[k]}</small></button>`).join('');
$$('#instPick [data-k]').forEach(b => b.addEventListener('click', () => {
  const k = b.dataset.k, on = S.inst.includes(k);
  S.inst = on ? S.inst.filter(x => x !== k) : [...S.inst, k].slice(-3);
  syncUi(); changed();
}));
$$('#modePick [data-k]').forEach(b => b.addEventListener('click', () => { if (b.dataset.k === 'hdg') S.hdg = Math.round(S.ac.hdg); setMode(b.dataset.k); syncUi(); }));
$$('#iaSeg [data-a]').forEach(b => b.addEventListener('click', () => act('ia:' + b.dataset.a)));
$$('#rateSeg [data-r]').forEach(b => b.addEventListener('click', () => { S.rate = +b.dataset.r; syncUi(); }));
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); changed(); syncUi(); });
sl('#hdgSl', v => { S.hdg = v; if (S.mode !== 'hdg') setMode('hdg'); });
sl('#obsSl', v => { S.obs = v; });
sl('#ftSl', v => { S.ac.ft = v; });
sl('#tasSl', v => { S.tas = v; });
sl('#wdSl', v => { S.wd = v; });
sl('#wsSl', v => { S.ws = v; });
sl('#pRadSl', v => { S.pRad = v; });
sl('#pNmSl', v => { S.pNm = v; });
$$('[data-step]').forEach(b => b.addEventListener('click', () => {
  const [k, d] = b.dataset.step.split(':'); if (k === 'obs') S.obs = w360(S.obs + +d); else { S.hdg = w360(S.hdg + +d); setMode('hdg'); }
  changed(); syncUi();
}));
$('#placeBtn').addEventListener('click', () => { placeAc([S.pRad, S.pNm], w360(S.pRad + 180)); S.hdg = w360(S.pRad + 180); setMode('hdg'); S.play = true; go(S.view); syncUi(); });
for (const [id, k] of [['#roseBtn', 'rose'], ['#tfBtn', 'tf'], ['#raysBtn', 'rays'], ['#coneBtn', 'cone'], ['#slantBtn', 'slant'], ['#nightBtn', 'night'], ['#trailBtn', 'trail']])
  $(id).addEventListener('change', e => { S[k] = e.target.checked; if (k === 'night') applyTheme(); changed(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { const R = [1, 4, 8, 16], i = R.indexOf(S.rate); S.rate = R[(i + 1) % R.length]; syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); }
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { if (e.target.type === 'range') return; S.hdg = w360((S.mode === 'hdg' ? S.hdg : S.ac.hdg) + (e.key === 'ArrowLeft' ? -10 : 10)); setMode('hdg'); syncUi(); e.preventDefault(); }
});
function flyTable() {
  const r = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`, a = S.ac;
  return r('Heading · track', d3(a.hdg) + ' · ' + d3(a.trk)) + r('Radial (QDR) · QDM', d3(NAV.radial) + ' · ' + d3(NAV.qdm)) + r('CDI', cdiS()) +
    r('DME slant · ground', nmS(NAV.dme.slant) + ' · ' + nmS(NAV.dme.ground)) + r('DME ground speed', Math.round(Math.max(0, Math.abs(NAV.dmeGs))) + ' kt') + r('ADF relative bearing', d3(NAV.rb)) + r('QDM to SBK', d3(NAV.qdmN));
}
function syncUi() {
  buildInst();
  $$('#instPick [data-k]').forEach(b => b.setAttribute('aria-pressed', S.inst.includes(b.dataset.k)));
  $$('#modePick [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.mode));
  $$('#iaSeg [data-a]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.a === S.ia));
  $$('#rateSeg [data-r]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === S.rate));
  $('#hdgSl').value = S.hdg; setOut('#hdgOut', d3(S.hdg) + (S.mode === 'hdg' ? '' : ' · ' + MODES[S.mode].toLowerCase()));
  $('#obsSl').value = S.obs; setOut('#obsOut', d3(S.obs));
  $('#ftSl').value = S.ac.ft; setOut('#ftOut', S.ac.ft >= 10000 ? 'FL' + Math.round(S.ac.ft / 100) : fmt(S.ac.ft) + ' ft');
  $('#tasSl').value = S.tas; setOut('#tasOut', S.tas + ' kt');
  $('#wdSl').value = S.wd; setOut('#wdOut', d3(S.wd)); $('#wsSl').value = S.ws; setOut('#wsOut', S.ws ? S.ws + ' kt' : 'calm');
  $('#pRadSl').value = S.pRad; setOut('#pRadOut', 'R-' + r3(S.pRad)); $('#pNmSl').value = S.pNm; setOut('#pNmOut', S.pNm + ' NM');
  for (const [id, k] of [['#roseBtn', 'rose'], ['#tfBtn', 'tf'], ['#raysBtn', 'rays'], ['#coneBtn', 'cone'], ['#slantBtn', 'slant'], ['#nightBtn', 'night'], ['#trailBtn', 'trail']]) $(id).checked = !!S[k];
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#rateBtn', '×' + S.rate);
  setOut('#hudT', 'A321neo · ' + MODES[S.mode]);
  if (LES) LES.refresh();
  visibility(); changed();
}
function visibility() {
  rose.visible = S.rose; placeTF(); placeCourse(); CRS.visible = S.mode !== 'home' && !S.quiz;
  coneMesh.visible = coneEdge.visible = S.cone; TRAIL.mesh.visible = S.trail;
  const lg = $('#legend'); lg.hidden = false;
  lg.innerHTML = `<span><i style="--c:#16a34a"></i>To ALP VOR/DME</span><span><i style="--c:#e8900c"></i>To SBK NDB</span><span><i style="--c:#d6246e"></i>Selected course</span>` + (S.slant ? `<span><i style="--c:#7c3aed"></i>Slant range</span>` : '');
}
function buildInfo() {
  const sp = [['VOR', '108–117.975 MHz VHF'], ['Radial', 'magnetic, FROM the station'], ['VOR CDI', '±10°, 2° per dot'], ['QDM', 'QDR ± 180°'], ['ADF', 'QDM = MH + RB'], ['NDB', '190–1,750 kHz LF/MF'],
    ['DME', '962–1,213 MHz UHF'], ['Overhead DME', 'height in NM'], ['1 NM', '6,076 ft'], ['VHF range', '1.23 √h NM (h in ft)']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  sizeInst(); dirty = true;
}
window.addEventListener('resize', resize);
function changed() { dirty = true; lastPanel = 0; }
new MutationObserver(() => { applyTheme(); trailAdd(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, lastPanel = 0;
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  NAV.wander = S.night ? Math.sin(now * 0.0011) * 14 + Math.sin(now * 0.0029 + 1) * 8 + Math.sin(now * 0.007) * 3 : 0;
  if (S.play) { fly(dt); if (S.trail) trailAdd(); } else navUpdate(0);
  spinFans(dt); placeOwn(); scaleOwn(); scaleStations(); liveLines();
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else { followCam(); controls.update(); }
  if (now - lastUi > 150) {
    lastUi = now;
    const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; }
    setLabel(lbCrs, 'Selected course', 'OBS ' + r3(S.obs));
    if (S.slant) { setLabel(lbSlant, 'Slant range', nmS(NAV.dme.slant)); setLabel(lbGround, 'Ground distance', nmS(NAV.dme.ground)); setLabel(lbHeight, 'Height', nmS(NAV.dme.h)); }
    if (!$('[data-panel=fly]').hidden && now - lastPanel > 300) { lastPanel = now; setOut('#flyTbl', flyTable()); setOut('#hdgOut', d3(S.mode === 'hdg' ? S.hdg : S.ac.hdg) + (S.mode === 'hdg' ? '' : ' · ' + MODES[S.mode].toLowerCase())); }
    if (LES && LES.current >= 0) lesAfter();
  }
  drawInst(); animWaves(now); fadeCirrus();
  // Nahebene mit der Höhe der Kamera: genug Tiefengenauigkeit auf Handys (sonst flackern Boden, Rose und Linien)
  { const nr = clamp(Math.min(camera.position.y, camera.position.distanceTo(OWN.position)) * 0.06, 0.02, 3); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  renderer.render(scene, camera); updLabels();
  updCall(now);
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz || QZ.saved) { quizOff(); syncUi(); } changed(); }, onLayout: resize });
if (LES.current < 0) { S.ac.ft = 6000; placeAc([60, 25], 240); S.hdg = 240; S.obs = 240; setMode('hdg'); go('over', true); }
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
