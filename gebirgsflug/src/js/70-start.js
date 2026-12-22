// Start: Flug abspielen (Zeitreihe aus 05-rechnen.js), Beschriftungen, Kameras, Werte oben rechts, Ansage, Menü «Fly», Grösse, Bildschleife.

/* ---------- Flugzeug ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4000); }
function acUpdate() { flight(); S.t = clamp(S.t, 0, flEnd()); Object.assign(S.ac, acAt(S.t)); }
function once(k, f) { if (S.said[k]) return; S.said[k] = 1; f(); }
function events() {
  const a = S.ac;
  if (hitNow()) { once('hit', () => say('red', FL.rev >= 0 ? 'Not enough room for the turn' : 'The ground climbed faster', 'Terrain', 9000)); return; }
  if (S.mode === 'pass' && a.z > ENTRY_Z && a.z < ENTRY_Z + 0.4 && a.ph === 'valley') once('entry', () => { const need = PASS.ft + (S.ws >= 15 ? 2000 : 1000), ok = a.ft >= need - 30; say(ok ? 'green' : 'amber', 'Valley entrance ' + f10(a.ft) + ' ft', ok ? 'High enough' : 'Below pass +' + (S.ws >= 15 ? '2,000' : '1,000') + ' ft', 4500); });
  if (a.ph === 'pass') once('pass', () => say('green', 'Over the pass', f10(a.ft - PASS.ft) + ' ft above it'));
  if (a.ph === 'rev') once('rev', () => say('amber', S.mode === 'pass' ? (S.cloud === 'shut' ? 'Pass closed by cloud' : 'Less than 500 ft over the pass') : 'Turn-back point', 'Turn back', 5000));
  if (a.ph === 'back') once('back', () => say('green', 'Turn completed', 'Towards lower ground'));
  if (a.w < -350 && a.ph !== 'rev') once('sink', () => say('red', 'Downdraught', airTxt(a.w)));
  if (a.w > 350) once('lift', () => say('green', 'Updraught', airTxt(a.w)));
  if (S.mode === 'ambri' && a.ph === 'climb' && !S.direct && a.ft > 5000) once('loop', () => say('blue', 'Wide valley', 'Climb first, then enter'));
}
function advance(dt) {
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > (FL.hit >= 0 ? 6 : 3)) { S.hold = 0; startAt(...S.from); go(S.view); } return; }
  S.hold = 0; S.t += dt * S.rate; acUpdate(); events();
}
function placeOwn() {
  const a = S.ac, g = a.ph === 'to'; OWN.visible = !inCab(S.view);
  const pitch = g ? 2 : clamp(Math.atan2((a.vs - a.w) / 101.27, Math.max(40, a.tas)) / DEG + 2.5, -6, 13);
  OWN.position.set(a.x, g ? hAt(a.x, a.z) + 0.0013 * OWN.scale.x : Y(a.ft), a.z); OWN.rotation.set(a.bank * DEG, headRot(a.hdg), pitch * DEG); SHADOW.update(a.hdg);
}
function scaleOwn() { const px = S.view === 'chase' ? 120 : S.view === 'top' ? 40 : 52; OWN.scale.setScalar(clamp(camera.position.distanceTo(OWN.position) * PX.k * px / OWNL, 1, 400)); }

/* ---------- Beschriftungen im Bild ---------- */
const ground = (x, z, h) => () => V(x, hAt(x, z) + (h || 0.05), z);
const out = () => !inCab(S.view), inM = (...m) => () => m.includes(S.mode);
label('Gotthard Pass', '6,909 ft', '#1d6fe0', ground(PASS.x, PASS.z), () => S.mode !== 'leve', 1);
label('Andermatt', '4,700 ft', '#64748b', ground(2.1, -8.0), inM('pass', 'dead'), 4);
label('Valley entrance', 'Hospental', '#1d6fe0', ground(0.3, -6.1), inM('pass'), 3);
label('Airolo', '3,700 ft', '#64748b', ground(3.5, 4.1), inM('pass', 'ambri', 'leve'), 4);
label('Ambrì', '3,214 ft', '#64748b', ground(9.5, 5.4), inM('ambri', 'leve', 'pass'), 3);
label('Unteralp', 'dead end', '#e0364b', ground(6.9, -3.6), inM('dead'), 3);
label('+1,000 ft', '7,909 ft', '#16a34a', () => V(PASS.x + 0.83, Y(PASS.ft + 1000), PASS.z + 0.17), () => S.gate, 2);
label('+2,000 ft', '8,909 ft', '#3b9ae8', () => V(PASS.x + 0.83, Y(PASS.ft + 2000), PASS.z + 0.17), () => S.gate, 3);
label('Turn back', '', '#e8890c', () => { const i = Math.max(0, FL.rev); return V(FL.X[i], Y(FL.FT[i]) + 0.05, FL.Z[i]); }, () => FL.rev >= 0 && out(), 2);
const lbRing = label('Turn room', '', '#16a34a', () => RG.c, () => RING.visible, 2);
const lbOwn = label('Cessna 172', '', MAG, () => V(OWN.position.x, OWN.position.y + 0.004 * OWN.scale.x, OWN.position.z), () => out() && S.view !== 'chase', 1);

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['chase', 'Behind', 'Behind'], ['pilot', 'Pilot', 'Pilot'], ['back', 'Along the valley', 'Valley'], ['side', 'Side', 'Side'], ['top', 'Map', 'Map']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches;
const inCab = v => v === 'pilot';
const dirT = t => V(Math.sin(t * DEG), 0, -Math.cos(t * DEG));
const acP = () => V(S.ac.x, Y(S.ac.ft), S.ac.z);
const follows = v => v === 'chase' || v === 'side' || v === 'back' || inCab(v);
// Bildmitte, Grösse (km) und Blickrichtung der Übersicht je Flug
const BOX = { pass: { x: 1.4, y: 1.9, z: -2.2, r: 7.2, d: [0.5, 0.62, 0.72] }, dead: { x: 4.3, y: 1.8, z: -5.9, r: 4.6, d: [-0.25, 0.85, -0.62] }, ambri: { x: 6.6, y: 1.5, z: 3.2, r: 7.6, d: [0.28, 0.66, 0.72] }, leve: { x: 7.3, y: 1.3, z: 4.9, r: 5.6, d: [0.45, 0.6, 0.68] } };
const box = () => S.both && S.mode === 'dead' ? { ...BOX.dead, x: 3.3, z: -3.7, r: 6.1 } : S.view === 'top' && S.mode === 'pass' && S.ring ? { ...BOX.pass, x: -0.1, z: -0.4, r: 3 } : BOX[S.mode];
function anchor(v) { if (follows(v)) return acP(); const b = box(); return V(b.x, b.y, b.z); }
function frame(c) {
  const hud = $('#hud'), hw = !phone() && hud && hud.offsetParent ? hud.offsetWidth + 16 : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize();
  const sh = rt.multiplyScalar(hw / 2 * D * PX.k * 0.3); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
const camPose = id => follows(id) ? camPose0(id) : frame(camPose0(id));
function camPose0(id) {
  const f = Math.max(phone() ? 1.2 : 1, 1.15 / Math.max(0.5, camera.aspect)), a = S.ac, t = anchor(id), d = dirT(a.trk), n = dirT(a.trk + 90), u = V(0, 1, 0);
  if (id === 'chase') { const b = (a.ph === 'to' ? 0.045 : 0.17) * f; return { t: t.clone().addScaledVector(d, b * 1.4).addScaledVector(u, -b * 0.12), p: t.clone().addScaledVector(d, -b).addScaledVector(n, b * 0.22).addScaledVector(u, b * 0.34) }; }
  if (id === 'pilot') { const h = dirT(a.hdg), e = t.clone(); if (a.ph === 'to') e.y = hAt(a.x, a.z) + 0.002; return { p: e, t: e.clone().add(V(h.x * 2, -0.11, h.z * 2)) }; }
  if (id === 'back') return { t: t.clone().addScaledVector(d, 1.4).addScaledVector(u, -0.35), p: t.clone().addScaledVector(d, -1.7 * f).addScaledVector(u, 0.75 * f) };
  if (id === 'side') {
    // von der Seite mit der freieren Sicht; beim Start nah an der Piste
    const L = a.ph === 'to' ? 0.09 : 2.1 * f, s = side0 || 1; return { t: t.clone().addScaledVector(d, L * 0.12), p: t.clone().addScaledVector(n, L * s).addScaledVector(u, a.ph === 'to' ? 0.02 : L * 0.3) };
  }
  const b = box(); if (id === 'top') return { t, p: t.clone().add(V(0, b.r * 2.75 * f, 0.02)) };
  return { t, p: t.clone().add(V(...b.d).normalize().multiplyScalar(b.r * 2.75 * f)) };
}
let side0 = 1;
function pickSide() {   // Kamera quer zum Flug: dort, wo weniger Berg zwischen Kamera und Flugzeug steht
  const a = S.ac, n = dirT(a.trk + 90), hide = s => { let m = -9; for (let q = 0.3; q <= 2.2; q += 0.2) m = Math.max(m, hAt(a.x + n.x * s * q, a.z + n.z * s * q) - (Y(a.ft) + q * 0.3)); return m; }, r = hide(1), l = hide(-1); side0 = Math.abs(r - l) < 0.02 ? (n.z > 0 ? 1 : -1) : r < l ? 1 : -1;
}
let tw = null, lastAnchor = null, lastTrk = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  S.view = id; if (id === 'side') pickSide(); controls.enabled = !inCab(id); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = anchor(id); lastTrk = S.ac.trk; camera.up.set(0, 1, 0);
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (!inCab(id)) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1100, p1: c.p, t1: c.t }; changed();
}
function followCam() {
  const an = anchor(S.view);
  if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastTrk = S.ac.trk; return; }
  if (inCab(S.view)) { const c = camPose0(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); camera.rotateZ(-S.ac.bank * DEG); lastAnchor = an; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 3) { go(S.view); return; } camera.position.add(d); controls.target.add(d);
  if (S.view === 'chase' || S.view === 'back') { const dh = w180(S.ac.trk - lastTrk) * DEG; lastTrk = S.ac.trk; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); }
  if (S.view === 'side' && S.ac.ph !== 'to' && camera.position.distanceTo(an) < 0.3 && FL.PH[S.ac.i - 3] === 'to') go('side');
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const a = S.ac, agl = a.ft - a.g, up = Math.max(0, rocMax(a.ft, S.dT)), g = a.ph === 'to';
  return row('Altitude', f10(a.ft) + ' ft') + row('Above ground', g ? 'on the runway' : f10(agl) + ' ft', !g && agl < 500 ? 'bad' : 'ok') +
    row('Best climb', f10(up) + ' ft/min') + (S.ws || S.mode === 'leve' ? row('Air moves', airTxt(a.w), a.w < -up && !g ? 'bad' : 'ok') : '') + row('VSI', (a.vs > 25 ? '+' : '') + (Math.abs(a.vs) < 25 ? '0' : f10(a.vs)) + ' ft/min', a.vs < -100 && a.w < -100 ? 'bad' : 'ok') +
    row('IAS · TAS', Math.round(a.ias) + ' · ' + kt(a.tas), 0, 1) + row('Ground speed', kt(a.gs), 0, 1) + row('Density altitude', f10(da()) + ' ft', 0, 1);
}
const callEl = $('#call');
function updCall(now) {
  const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key;
  callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : '';
}
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Fly» ---------- */
const FLIGHTS = [['pass', 'Gotthard Pass', 'Göschenen to Ambrì'], ['dead', 'Wrong valley', 'Into the Unteralp'], ['ambri', 'Ambrì take-off', 'Climb, then north'], ['leve', 'Valley wind', 'Ambrì to Airolo']];
$('#appPick').innerHTML = FLIGHTS.map(([m, n, s]) => `<button type="button" data-m="${m}">${n}<small>${s}</small></button>`).join('');
$$('#appPick [data-m]').forEach(b => b.addEventListener('click', () => { S.mode = b.dataset.m; S.direct = S.both = false; if (S.cloud === 'shut') S.cloud = 'cu'; S.alt = S.mode === 'pass' ? 8000 : S.mode === 'dead' ? 6500 : 5500; S.air = S.mode === 'leve' || S.air; S.ring = S.mode === 'dead'; S.gate = S.mode === 'pass' || S.mode === 'ambri'; if (S.mode !== 'leve' && S.night) { S.night = false; S.cloud = 'cu'; S.breeze = ''; } nightSet(); startAt(...FROM0[S.mode]); S.play = true; go('over'); syncUi(); }));
const pick = (id, k, num) => $$(id + ' button').forEach(b => b.addEventListener('click', () => { re(k, num ? +b.dataset.k : b.dataset.k); syncUi(); }));
pick('#sideSeg', 'side'); pick('#angSeg', 'angle', 1); pick('#turnSeg', 'turn'); pick('#iasSeg', 'ias', 1); pick('#bankSeg', 'bank', 1);
$$('#brSeg button').forEach(b => b.addEventListener('click', () => act('breeze:' + b.dataset.k)));
$$('#cloudSeg button').forEach(b => b.addEventListener('click', () => { re('cloud', b.dataset.k); syncUi(); }));
$$('#rateSeg button').forEach(b => b.addEventListener('click', () => { S.rate = +b.dataset.k; syncUi(); }));
const sl = (id, k) => $(id).addEventListener('input', e => { S[k] = +e.target.value; const u = S.t / flEnd(); flight(); S.t = u * flEnd(); trailClear(); acUpdate(); changed(); syncUi(); });
sl('#altSl', 'alt'); sl('#dtSl', 'dT'); sl('#wdSl', 'wd'); sl('#wsSl', 'ws');
const SW = [['#dirBtn', 'direct'], ['#tawsBtn', 'taws'], ['#ringBtn', 'ring'], ['#gateBtn', 'gate'], ['#airBtn', 'air'], ['#trailBtn', 'trail']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (k === 'direct') { startAt('climb', 0); go(S.view); } changed(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { const R = [1, 3, 6, 10]; S.rate = R.find(r => r > S.rate) || 1; syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); }
});
function flyTable() {
  const r = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`, t = tasOf(S.ias, S.ac.ft, S.dT);
  if (S.mode === 'pass') { const e = entryFt(FL), p = passFt(FL); return r('At the valley entrance', f10(e) + ' ft') + r('Advice, light wind · windy', '7,900 · 8,900 ft') + r('Over the pass', p ? f10(p) + ' ft (+' + f10(p - PASS.ft) + ')' : 'turned back'); }
  if (S.mode === 'dead') return r('Turn diameter', (2 * turnR(t, S.bank)).toFixed(2) + ' km') + r('TAS', kt(t)) + r('Stall speed in the turn', kt(vsBank(S.bank))) + r('Result', resTxt());
  if (S.mode === 'ambri') return r('Temperature at Ambrì', Math.round(isaT(RW.ft) + S.dT) + ' °C') + r('Density altitude', f10(densAlt(RW.ft, S.dT)) + ' ft') + r('Ground run', f10(toRoll(densAlt(RW.ft, S.dT))) + ' ft') + r('Extra rounds in the valley', S.direct ? 'none, direct' : FL.loops);
  return r('Wind along the valley', kt(Math.hypot(S.ac.wu, S.ac.wv))) + r('Air at the aircraft', airTxt(S.ac.w));
}
function syncUi() {
  flight(); const pr = (id, k) => $$(id + ' button').forEach(b => b.setAttribute('aria-pressed', String(S[k] || (k === 'breeze' ? 'day' : '')) === b.dataset.k));
  $$('#appPick [data-m]').forEach(b => b.setAttribute('aria-pressed', S.mode === b.dataset.m)); pr('#sideSeg', 'side'); pr('#angSeg', 'angle'); pr('#turnSeg', 'turn'); pr('#iasSeg', 'ias'); pr('#bankSeg', 'bank'); pr('#brSeg', 'breeze'); pr('#cloudSeg', 'cloud'); pr('#rateSeg', 'rate');
  $$('[data-only]').forEach(e => { e.hidden = !e.dataset.only.split(' ').includes(S.mode); });
  $('#altSl').min = S.mode === 'leve' ? 5000 : S.mode === 'dead' ? 6000 : 7000; $('#altSl').value = S.alt; setOut('#altOut', fmt(S.alt) + ' ft'); setOut('#altN', S.mode === 'pass' ? 'Altitude at the valley entrance' : 'Altitude at the start'); $('#dtSl').value = S.dT; setOut('#dtOut', S.dT ? 'ISA ' + (S.dT > 0 ? '+' : '−') + Math.abs(S.dT) + ' °C' : 'ISA');
  $('#wdSl').value = S.wd % 360; setOut('#wdOut', r3(S.wd) + '°'); $('#wsSl').value = S.ws; setOut('#wsOut', S.ws ? S.ws + ' kt' : 'calm');
  for (const [id, k] of SW) $(id).checked = !!S[k];
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); setOut('#hudT', FLIGHTS.find(f => f[0] === S.mode)[1]);
  if (LES) LES.refresh(); visibility(); changed();
}
function visibility() {
  drawAir(); AIR.visible = S.air && (S.mode === 'leve' || S.ws > 0); GATE.visible = S.gate && S.mode !== 'leve' && S.mode !== 'dead'; TRAIL.mesh.visible = S.trail && !inCab(S.view);
  const it = [[MAG, 'Flight path']]; if (S.both) it.push(['#38a3ff', 'Way to the pass']); if (FL.rev >= 0) it.push([AMB, 'Turning back']); if (AIR.visible) it.push(['#33d17a', 'Air rises'], ['#ff3b4a', 'Air sinks']); if (S.taws) it.push(['#e0364b', 'Higher than you'], ['#f2a516', '< 1,000 ft below']);
  $('#legend').hidden = false; $('#legend').innerHTML = it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('');
}
function buildInfo() {
  $('#specs').innerHTML = [['Gotthard Pass', '6,909 ft'], ['Height at the valley entrance', 'pass +1,000 ft, windy +2,000 ft'], ['C172S climb, sea level', '730 ft/min'], ['C172S service ceiling', '14,000 ft'], ['Density altitude', '+120 ft per °C above ISA'], ['TAS above IAS', 'about 2 % per 1,000 ft'], ['Turn at 100 kt TAS, 30°', '0.94 km wide']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true;
}
window.addEventListener('resize', resize);
let lastPanel = 0;
function changed() { dirty = true; lastPanel = 0; }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now) {
  placeOwn();
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null;
  } else { followCam(); if (!inCab(S.view)) controls.update(); }
  const low = hAt(camera.position.x, camera.position.z), cab = inCab(S.view); if (!cab) { const g = low + (S.ac.ph === 'to' ? 0.006 : 0.05); if (camera.position.y < g) { camera.position.y = g; camera.lookAt(controls.target); } }
  terrU.uAlt.value = Y(S.ac.ft); terrU.uTaws.value = S.taws ? 1 : 0; skyU.uHigh.value = 0.35 + 0.35 * clamp((camera.position.y - 1) / 6, 0, 1);
  { const nr = clamp(Math.min(camera.position.y - low, cab ? 9 : camera.position.distanceTo(OWN.position)) * 0.06, 0.0012, 1.2); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  scaleOwn(); placeOwn(); terrLod(); drawRing(); drawDrop(); setLabel(lbRing, RG.free ? 'Turn room' : 'No room', (2 * RG.r).toFixed(1) + ' km wide'); lbRing.d.style.setProperty('--c', RG.free ? '#16a34a' : '#e0364b'); setLabel(lbOwn, 'Cessna 172', f10(S.ac.ft) + ' ft');
  CU.step(); if (!terrU.uNight.value) TREES.step(camera.position); else TREES.im.visible = false; PATHL.visible = PATHG.visible = !cab; RIGHTL.visible = S.both && !cab; TRAIL.mesh.visible = S.trail && !cab; GATE.visible = S.gate && S.mode !== 'leve' && S.mode !== 'dead';
  AIR.material.uniforms.uT.value = now / 1000 % 1000;
  renderer.render(scene, camera); updLabels(); updCall(now); PROF.draw();
}
function tick(now) {
  if (!window.BERG_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { advance(dt); if (S.trail) trailAdd(); } else acUpdate();
  spinFans(dt); render(now);
  if (now - lastUi > 150) {
    lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; }
    if (!$('[data-panel=fly]').hidden && now - lastPanel > 300) { lastPanel = now; setOut('#flyTbl', flyTable()); }
    if (LES && LES.current >= 0) lesAfter();
  }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 60; controls.minDistance = 0.015; controls.maxPolarAngle = Math.PI * 0.55; camera.far = 260; camera.updateProjectionMatrix();
S.said = {}; flight(); buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz || QZ.saved) { quizOff(); startAt(...S.from); go(S.view); syncUi(); } changed(); }, onLayout: resize });
if (LES.current < 0) { Object.assign(S, DEF, { gate: true }); startAt('basin', 30); go('over', true); }
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
