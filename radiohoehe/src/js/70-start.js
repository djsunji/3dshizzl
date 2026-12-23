// Start: Flug oder Standort abspielen, Beschriftungen, Kameras, Werte oben rechts, Ansagen, Menüs «Signal» und «Approach», hell/dunkel,
// Grösse, Bildschleife. Aufbau wie in ils/src/js/70-start.js.

/* ---------- Ablauf ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 5000); }
function acUpdate() {
  if (S.scn === 'user') { S.ac = userAc(); return; }
  if (!isFlight()) { if (S.place === 'wood') S.h = Math.max(S.h, 200);   // über dem Wald nie zwischen die Bäume
    const x = THR27.x + PLACE[S.place], p = { x, z: 0, ft: groundFt(x) + S.snow * 3.281 + S.h, trk: 270, bank: S.bank, pitch: S.pitch }, r = reading(p, S.err); S.ac = { ...p, kt: 0, vs: 0, ph: 'probe', ra1: r, ra2: r, ra: r, e: echo(p), d: PLACE[S.place], nm: PLACE[S.place] / NMK }; return; }
  flight(); S.t = clamp(S.t, 0, flEnd()); const a = at(FL, S.t); a.e = echo(a); a.ra = a.ra2; if (a.ra === null) a.e = a.e && a.e.ft < 3200 ? a.e : null; S.ac = a;
}
const groundFt = x => W.ground(x, 0) / FTK;
function events() { for (const e of FL.EV) if (e.t > S.evT && e.t <= S.t) { say(e.c, e.s, e.b, e.s === 'Callout' ? 2200 : 5000); speak(e.say); } S.evT = S.t; }
function advance(dt) {
  if (S.scn === 'user') { userStep(dt * S.rate); acUpdate(); return; } if (!isFlight()) { acUpdate(); return; }
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 3) { startAt(...S.from); go(S.view); } return; }
  S.hold = 0; S.t += dt * S.rate; acUpdate(); events();
}

/* ---------- Beschriftungen im Bild ---------- */
const out = () => !inCab(S.view), mid = () => antW(0).lerp(antW(1), 0.5), app = () => S.scn === 'app' || S.scn === 'user' || S.scn === 'lvl';
label('A321neo', '', '#d6246e', () => OWN.position.clone().add(V(0, 0.45 * AC.len * OWN.scale.x * 0.55, 0)), () => out() && S.view !== 'chase' && S.view !== 'ant', 2);
const lbR = label('Radio height', '', '#64748b', () => { return EP.clone().lerp(mid(), 0.45); }, () => out() && S.view !== 'ant' && !!S.ac.e && DOWN.visible, 1);
label('Transmit', 'antenna 1', FC[0], () => antW(0), () => S.view === 'ant' || (S.view === 'side' && S.aux === 'sweep'), 1);
label('Receive', 'antenna 1', FC[2], () => antW(1), () => S.view === 'ant', 1);
label('Radio altimeter 2', 'spare pair', '#9aa6b4', () => antW(2).lerp(antW(3), 0.5), () => S.view === 'ant', 3);
label('Runway 27', '', '#0e1b2c', () => V(THR27.x - 0.05, FLOOR + 0.002, 0), () => app() && S.ac.d < 7 && S.ac.d > -0.2, 3);
label('Valley', 'about 120 ft deep', '#3b82f6', () => V(THR27.x + 0.68, hAt(THR27.x + 0.68, 0) + 0.002, 0), () => out() && app() && S.ac.d < 5, 2);
label('Wooded ridge', 'about 200 ft high', '#2f6b34', () => V(THR27.x + 4.6, hAt(THR27.x + 4.6, 0) + 0.03, 0), () => out() && app() && S.ac.d > 2.6, 2);
label('Operating area', '300 m × 120 m', '#16a34a', () => V(THR27.x + 0.2, THR_EL + 0.002, RAOA.half), () => out() && S.area, 1);
label('5G mast', '3.4 to 4.0 GHz', '#ff3b4e', () => mastTop(), () => out() && S.g5, 1);
label('Tree tops', 'first echo', '#2f6b34', () => { return EP.clone().add(V(0.03, 0, 0)); }, () => out() && S.scn === 'probe' && S.place === 'wood' && !!S.ac.e, 1);
label('Snow', '', '#7aa7d9', () => V(S.ac.x + 0.012, groundY(S.ac.x, 0) + S.snow / 1000, 0), () => out() && S.scn === 'probe' && S.snow > 0, 1);
label('Leakage', 'direct way', '#ff3b4e', () => mid().add(V(0, -0.001 * OWN.scale.x, 0)), () => out() && S.scn === 'probe' && S.err === 'leak', 1);
label('Double bounce', 'twice down and up', '#ff3b4e', () => mid().lerp(EP, 0.5).add(V(-0.012 * OWN.scale.x, 0, 0)), () => out() && S.scn === 'probe' && S.err === 'double', 1);
function syncLabels() { const a = S.ac, r = S.scn === 'probe' && S.err !== 'none' ? 'shown ' + raTxt(a.ra1) : a.ra === null ? 'out of range' : raTxt(a.ra); setLabel(lbR, 'Radio height', r); }

/* ---------- Kameras ---------- */
const VIEWS = [['side', 'Side'], ['chase', 'Behind'], ['pilot', 'Pilot'], ['front', 'Front'], ['ant', 'Antennas'], ['over', 'Overview']];
$('#camSeg').innerHTML = VIEWS.map(([v, w]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${{ over: 'All', ant: 'Ant.' }[v] || w}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches;
const agl = () => Math.max(0, Y(S.ac.ft) - groundY(S.ac.x, S.ac.z));
const VIEWR = { near: v => v === 'chase' || v === 'ant' || inCab(v) };
// Bildmitte und halbe Bildgrösse (km)
function box(v) {
  const a = S.ac, h = agl(), gy = groundY(a.x, a.z);
  if (v === 'side' || v === 'front') { const r = h * 0.77 + 0.03; return { x: a.x - (a.d < 1.6 && a.d > 0 && S.scn !== 'probe' ? r * 0.25 : 0), z: a.z, y: gy + 0.007 + h * 0.52, r }; }
  if (S.scn === 'terr') return { x: a.x - 1.2, z: a.z, y: Y(a.ft) - 0.25, r: 2.6 };
  if (S.scn === 'probe') return { x: a.x, z: 0, y: gy + h * 0.5, r: Math.max(0.5, h * 1.5) };
  const x0 = THR27.x - 0.3, x1 = Math.max(a.x, x0 + 1); return { x: lerp(x0, x1, 0.62), z: 0, y: THR_EL + 0.05, r: clamp((x1 - x0) * 0.68, 0.6, 8) };
}
function anchor(v) { if (VIEWR.near(v)) return V(S.ac.x, Math.max(Y(S.ac.ft), groundY(S.ac.x, S.ac.z)), S.ac.z); const b = box(v); return V(b.x, b.y, b.z); }
// Anzeigen links und Karte rechts verdecken einen Teil: das Bild rückt in die freie Fläche
function frameC(c, id) {
  const h = stage.clientHeight, ph = phone(), inst = S.inst && !S.quiz, k = c.p.distanceTo(c.t) * PX.k;
  const dx = inst ? (ph ? 56 : id === 'side' ? 110 : 60) : 0, dy = !inst ? 0 : h * (id === 'side' || id === 'front' ? (ph ? 0.17 : 0.02) : 0.06), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
  const sh = rt.multiplyScalar(-dx * k).addScaledVector(up, dy * k); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
function camPose(id) { return VIEWR.near(id) ? camPose0(id) : frameC(camPose0(id), id); }
function camPose0(id) {
  const as = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.15 : 1, 1.2 / as), a = S.ac, t = anchor(id);
  if (id === 'chase') { const b = 0.115 * f; return { t: t.clone().add(V(-0.03, 0.0, 0)), p: t.clone().add(V(b, 0.026 * f, -b * 0.42)) }; }
  if (inCab(id)) { const hx = AC.len * 0.46, gl = 0.0042, e = V(a.x - hx, t.y + gl, a.z), dn = a.ph === 'roll' ? 1 : S.scn === 'terr' ? 1 : a.d < 15 && a.d > 0 ? 3.2 : 2; return { p: e, t: e.clone().add(V(-2, -2 * Math.tan(dn * DEG), 0)) }; }
  if (id === 'ant') { const m = mid(), q = 0.0078 * f; return { t: m.clone().add(V(-0.0006, 0.0006, 0)), p: m.clone().add(V(q * 0.75, -q * 0.5, -q * 0.95)) }; }
  const r = box(id).r * f * (phone() && (id === 'side' || id === 'front') ? 1.32 : 1);
  if (id === 'side') return { t, p: V(t.x + r * 0.22, t.y + r * 0.3, t.z - r * 2.7) };
  if (id === 'front') return { t, p: V(t.x - r * 2.7, t.y + r * 0.3, t.z - r * 0.25) };
  return { t, p: t.clone().add(S.scn === 'terr' ? V(0.75, 0.5, -0.75).normalize().multiplyScalar(r * 2.1) : V(0.55, 0.42, -0.72).normalize().multiplyScalar(r * 2.3)) };
}
let tw = null, lastAnchor = null, lastR = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const boxR = v => (VIEWR.near(v) ? 1 : box(v).r);
function go(id, instant) {
  S.view = id; controls.enabled = !inCab(id); scaleAc(); placeAc(0); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = anchor(id); lastR = boxR(id); camera.up.set(0, 1, 0); if (LES) LES.refresh();
  controls.minDistance = id === 'ant' ? 0.004 : 0.012;
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (!inCab(id)) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 }; changed();
}
function followCam() {
  const an = anchor(S.view);
  if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastR = boxR(S.view); return; }
  if (inCab(S.view)) { const c = camPose0(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); camera.rotateZ(-S.ac.bank * DEG); lastAnchor = an; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor), r = boxR(S.view), k = r / (lastR || r); lastAnchor = an; lastR = r; if (d.length() > Math.max(0.6, r * 1.5)) { go(S.view); return; }
  // Ausschnitt wächst mit der Höhe, der gewählte Blick und Zoom bleiben: alles um den alten Bezugspunkt skalieren, dann mitnehmen
  const o = an.clone().sub(d); for (const q of [camera.position, controls.target]) q.sub(o).multiplyScalar(k).add(an);
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const TITLE = { app: 'Approach runway 27', lvl: 'Level at 2,460 ft', terr: 'Towards the mountains', probe: 'Held in place', user: 'You flare' };
function hudHtml() {
  const a = S.ac; let h = '';
  if (S.scn === 'probe') { h += row('Above the ' + (S.snow ? 'snow' : 'ground'), fmt(S.h) + ' ft') + row('Radio height', raTxt(a.ra1), Math.abs((a.ra1 === null ? 1e4 : a.ra1) - S.h) > 12 ? 'bad' : 'ok') + row('Way down and back', a.ra === null ? 'no echo' : tau(Math.max(0, a.ra)).toFixed(2) + ' µs') + row('Difference', a.ra === null ? 'no echo' : beat(Math.max(0, a.ra)).toFixed(1) + ' kHz'); if (S.bank) h += row('Bank', S.bank + '°'); return h; }
  if (S.scn !== 'terr' && a.nm > 0.02) h += row('To threshold', a.nm.toFixed(1) + ' NM');
  h += row('Descent', a.vs > 40 ? 'climbing' : fmt(Math.round(Math.abs(a.vs) / 20) * 20) + ' ft/min') + row('Speed', Math.round(a.kt) + ' kt', S.fault && a.kt < 136 ? 'bad' : 'ok');
  if (S.fault) h += row('Pitch', Math.round(a.pitch) + '°', a.pitch > 5 && a.ph === 'app' ? 'bad' : 'ok') + row('Autothrottle', a.ret ? 'RETARD' : a.ph === 'ga' ? 'off' : 'SPEED', a.ret ? 'bad' : 'ok');
  return h;
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k !== key) { callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; } const f = $('#inst'), y = f.hidden ? 8 : f.offsetTop + f.offsetHeight + 8; if (callEl._y !== y) { callEl._y = y; callEl.style.top = y + 'px'; } }
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

/* ---------- Menüs «Signal» und «Approach» ---------- */
const on = (sel, f) => $$(sel).forEach(b => b.addEventListener('click', () => f(b.dataset)));
on('#placeSeg [data-p]', d => act('place:' + d.p + (d.p === 'field' ? '' : '|snow:0'))); on('#errSeg [data-e]', d => act('err:' + d.e)); on('#hSeg [data-h]', d => act('h:' + d.h));
on('#dhSeg [data-d]', d => act('dh:' + d.d)); on('#auxSeg [data-x]', d => act('aux:' + d.x)); on('#fromSeg [data-s]', d => { act('from:' + d.s); });
on('#trSeg [data-t]', d => { Object.assign(S, { fault: d.t === 'ra1' || d.t === 'ra1c' ? 'ra1' : null, caught: d.t === 'ra1c', g5: d.t === 'g5' }); const f = { ra1: ['fault', -4], ra1c: ['fault', -4], g5: ['g5', -4], ok: ['c1000', -4] }[d.t]; S.rate = d.t[0] === 'r' ? 4 : 2; startAt(...f); go(S.view === 'ant' || S.view === 'over' ? 'side' : S.view); S.play = true; syncUi(); });
// Höhe auf einer gestauchten Skala: unten fein, oben grob
const hOf = v => { const h = 10 * Math.pow(260, v / 100); return h < 100 ? Math.round(h) : h < 500 ? Math.round(h / 5) * 5 : Math.round(h / 50) * 50; }, vOf = h => Math.log(h / 10) / Math.log(260) * 100;
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); acUpdate(); placeAc(-1); changed(); syncUi(); });
sl('#hSl', v => { S.h = hOf(v); }); sl('#bSl', v => { S.bank = v; }); sl('#pSl', v => { S.pitch = v; }); sl('#sSl', v => { S.snow = v; if (v) S.place = 'field'; });
$('#areaBtn').addEventListener('change', e => { S.area = e.target.checked; syncUi(); }); $('#swBtn').addEventListener('change', e => { S.aux = e.target.checked ? 'sweep' : 'none'; syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', RATES = [1, 2, 4, 6, 12];
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length] || 1; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { if (US.on) flarePull(); else togglePlay(); e.preventDefault(); } });
function openSignal() { Object.assign(S, DEF, { scn: 'probe', h: 800, aux: 'sweep' }); startAt('go', 0); go('side'); syncUi(); }
function openApproach() { Object.assign(S, DEF, { scn: 'app', dh: 100, aux: 'prof', rate: 2 }); startAt('c1000', -4); go('side'); syncUi(); }
function syncUi() {
  flight(); acUpdate(); const pr = (s, f) => $$(s).forEach(b => b.setAttribute('aria-pressed', !!f(b.dataset)));
  pr('#placeSeg [data-p]', d => d.p === S.place); pr('#errSeg [data-e]', d => d.e === S.err); pr('#hSeg [data-h]', d => +d.h === S.h); pr('#dhSeg [data-d]', d => +d.d === S.dh); pr('#auxSeg [data-x]', d => d.x === S.aux); pr('#fromSeg [data-s]', d => d.s === S.from.join()); pr('#camSeg [data-v]', d => d.v === S.view);
  pr('#trSeg [data-t]', d => d.t === (S.g5 ? 'g5' : S.fault ? (S.caught ? 'ra1c' : 'ra1') : 'ok'));
  $('#hSl').value = vOf(S.h); setOut('#hOut', fmt(S.h) + ' ft'); $('#bSl').value = S.bank; setOut('#bOut', S.bank + '°'); $('#pSl').value = S.pitch; setOut('#pOut', (S.pitch < 0 ? '−' : '') + Math.abs(S.pitch) + '°'); $('#sSl').value = S.snow; setOut('#sOut', S.snow ? S.snow + ' m' : 'none');
  $('#areaBtn').checked = S.area; $('#swBtn').checked = S.aux === 'sweep'; $('#flVoice').checked = S.voice; AREA.visible = AREAF.visible = S.area;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#timebar').hidden = !isFlight(); setOut('#rateBtn', '×' + S.rate); setOut('#hudT', TITLE[S.scn]);
  if (S.scn === 'probe') setOut('#sigTbl', tr('Radio height', raTxt(S.ac.ra1)) + tr('Height above the ' + (S.snow ? 'snow' : 'ground'), fmt(S.h) + ' ft') + tr('Way down and back', S.ac.ra === null ? 'no echo' : tau(Math.max(0, S.ac.ra)).toFixed(2) + ' µs') + tr('Frequency difference', S.ac.ra === null ? 'no echo' : beat(Math.max(0, S.ac.ra)).toFixed(1) + ' kHz'));
  if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); }
  const lg = $('#legend'); lg.hidden = !S.beam || inCab(S.view) || !!S.quiz || S.scn === 'user'; setOut('#legend', [[FC[0], 'low frequency'], [FC[1], 'middle'], [FC[2], 'high frequency']].map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('')); changed();
}
const tr = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
function buildInfo() {
  $('#specs').innerHTML = [['Frequency band', '4,200 to 4,400 MHz (SHF)'], ['Method', 'FMCW'], ['Wavelength', 'about 7 cm'], ['Display', 'up to 2,500 ft'], ['Zero', 'main wheels at touchdown'], ['Accuracy', '1.5 ft or 2 % (ARINC 707)'], ['Beam width', '35° to 60°'], ['Way for 1,000 ft', '2 µs'], ['CAT II DH', '100 to below 200 ft, radio height'], ['Operating area', '300 m × 120 m'], ['TCAS: no "descend"', 'below about 1,100 ft'], ['TCAS: no RA', 'below about 1,000 ft'], ['Autoland flare', 'from about 50 ft']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true; if (S.ac) go(S.view, true);
}
window.addEventListener('resize', resize);
function changed() { dirty = true; }
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
function haze() { const k = inCab(S.view) || S.view === 'chase' ? 0.02 : 0.013; scene.fog.density += (k - scene.fog.density) * 0.12; skyU.uHazeC.value.set(TH.fog); }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  scaleAc(); placeAc(0);
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null;
  } else { followCam(); if (!inCab(S.view)) controls.update(); }
  const g = groundY(camera.position.x, camera.position.z), lift = S.view === 'over' ? 0.02 : S.view === 'ant' ? 0.0008 : 0.003; if (!inCab(S.view) && camera.position.y < g + lift) { camera.position.y = g + lift; camera.lookAt(controls.target); }
  scaleAc(); placeAc(0); drawBeam(dt || 0); drawTrail(); CU.step(); TREES.step(camera.position, window.RA_STOP); waterU.uT.value = now / 1000; haze(); TRAILM.visible = out() && S.path && S.scn !== 'probe' && S.view !== 'ant';
  { const nr = clamp(Math.min(camera.position.y - g, inCab(S.view) ? 9 : camera.position.distanceTo(OWN.position)) * 0.05, 0.0004, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  syncLabels(); renderer.render(scene, camera); updLabels(); updCall(now); drawInst(now);
}
function tick(now) {
  if (!window.RA_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { advance(dt); placeAc(dt * S.rate); spinFans(dt); } else acUpdate();
  render(now, S.play ? dt : 0);
  if (now - lastUi > 150) { lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } if (LES && LES.current >= 0) lesAfter(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 60; controls.minDistance = 0.012; camera.far = 400; camera.updateProjectionMatrix();
flight(); acUpdate(); buildLessons(); buildInfo(); applyTheme();
let tab0 = 'lessons';
Rahmen.init({ onTab: n => {
  if (n !== 'practice') quizOff(); if (n !== 'flare') userOff(); if (n === tab0) return; tab0 = n;
  if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (n === 'flare') userReady(); else if (n === 'signal') openSignal(); else if (n === 'approach') openApproach(); else if (LES && LES.current >= 0) setupLesson(LES.current); else home();
  changed();
}, onLayout: resize });
function home() { Object.assign(S, DEF); startAt('c1000', -10); go('side', true); syncUi(); }
if (LES.current < 0 && tab0 === 'lessons') home();
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
