// Start: Flug abspielen, Beschriftungen, Kameras, Werte oben rechts, Ansagen und Stimme, Menüs,
// hell/dunkel, Grösse, Bildschleife.

/* ---------- Ablauf ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 5000); }
const syn = window.speechSynthesis; function hush() { try { syn && syn.cancel(); } catch (e) {} }
// Zahlen so, wie der Lotse sie spricht: Kurs Ziffer für Ziffer
function speak(b) { if (!S.voice || !syn) return; try { syn.cancel(); const u = new SpeechSynthesisUtterance(b.replace(/(heading|runway) (\d+)/gi, (m, w, d) => w + ' ' + d.split('').join(' ')).replace(/ILS/g, 'I L S').replace(/½/g, ' and a half')); u.lang = 'en-GB'; u.rate = 1.1; syn.speak(u); } catch (e) {} }
function acUpdate() { flight(); if (FL.live) growLive(); S.t = clamp(S.t, 0, flEnd()); S.ac = at(FL, S.t); }
function events() { for (const e of FL.EV) if (e.t > S.evT && e.t <= S.t) { say(e.c, e.s, e.b, 6500); if (e.s === 'Controller') speak(e.v); } S.evT = S.t; }
function advance(dt) {
  S.clk += dt; if (S.t >= flEnd() - 0.01) { if (FL.live) return; S.hold = (S.hold || 0) + dt; if (S.hold > 3) { startAt(...S.from); go(S.view); } return; }
  S.hold = 0; S.t += dt * S.rate; acUpdate(); events();
}

/* ---------- Beschriftungen im Bild ---------- */
const far = () => !inCab(S.view) && !near(S.view) && S.view !== 'scr';
const up = (p, h) => V(p.x, THR_EL + h, p.z), hl = (x, z, ft) => V(x, Y(ft), z);
label('A321neo', '', '#d6246e', () => OWN.position.clone().add(V(0, 0.022 * OWN.scale.x * 0.55, 0)), () => far() && S.view !== 'chase', 1);
label('Heading', '', '#64748b', () => ARR.p || ASRP, () => !!ARR.p && MARK.visible, 1);
label('Track', '', COL.trk, () => ARR.q || ASRP, () => !!ARR.q && MARK.visible && Math.abs(w180(S.ac.trk - S.ac.hdg)) > 2, 1);
const lbI = label('Localizer intercept', '', COL.ok, () => ARR.ang || ASRP, () => !!ARR.ang && MARK.visible, 2);
label('Precision radar', '', COL.az, () => up(PAR, 0.009), () => radarF() && far() && S.view !== 'chase' && S.scope === 'par', 2);
label('Surveillance radar', '', COL.asr, () => up(ASR, 0.021), () => far() && S.view !== 'chase' && S.beam === 'asr', 2);
label('Azimuth antenna', 'swings left and right', COL.az, () => up(PAR, 0.0068), () => S.view === 'par', 1);
label('Elevation antenna', 'nods up and down', COL.el, () => V(PAR.x + 0.0027, THR_EL + 0.0066, PAR.z - 0.0023), () => S.view === 'par', 1);
label('Primary radar', '15 turns per minute', COL.asr, () => up(ASR, 0.0155), () => S.view === 'asr', 1); label('Secondary radar', 'reads the transponder', '#64748b', () => up(ASR, 0.0195), () => S.view === 'asr', 1);
label('Glide path 3°', '', COL.path, () => GPp(7), () => S.path && S.view === 'side' && S.scn !== 'drift' && S.scn !== 'desc', 3);
label('20° wide', '', COL.az, () => V(PAR.x + 16.2, THR_EL + 0.1, 0), () => COVB.visible, 2); label('7° high', '', COL.az, () => V(PAR.x + 16.4, THR_EL + 1.7, PAR.z - 2.9), () => COVB.visible, 2); label('9 NM', '', COL.az, () => V(PAR.x + 9, THR_EL + 0.04, PAR.z + 1.6), () => COVB.visible, 3);
label('Allowed error', '', COL.az, () => V(S.ac.x, Y(pathFt(S.ac.nm)) + errEl(parD(S.ac)) / 1000, S.ac.z), () => BOXM.visible, 2);
label('Radar approach ends', '', COL.warn, () => GPp(S.end), () => S.scn === 'sra' && S.view === 'side', 2);
[[8, -20], [-9.5, -21], [-23, -8], [16, 12]].forEach(([x, z], i) => label(fmt(SECT[i].ft) + ' ft', '', SCOL[i], () => hl(x, z, SECT[i].ft), () => MVAG.visible, 2));
function syncLabels() { const I = FL.s.int; if (I) setLabel(lbI, 'Localizer intercept', Math.round(I.ang) + '°' + (I.ang > 45.5 ? ', too steep' : '')); }

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['chase', 'Behind', 'Behind'], ['pilot', 'Pilot', 'Pilot'], ['side', 'Side', 'Side'], ['top', 'Map', 'Map'], ['scr', 'Screen', 'Screen'], ['par', 'Antenna', 'Antenna'], ['asr', 'Antenna', 'Antenna']];
const viewOk = v => (v === 'par' ? radarF() && S.scope === 'par' : v === 'asr' ? S.scope === 'ppi' : true);
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
function phone() { return matchMedia('(max-width:820px)').matches; }
const apos = () => V(S.ac.x, Y(S.ac.ft), S.ac.z);
// Punkte, die im Bild sein müssen: bei Vektoren der ganze Weg, im Endanflug Flugzeug und Aufsetzpunkt
let ptK = '', ptL = [];
function mustSee(v) {
  const td = V(TDZ, THR_EL, 0), a = apos(); if (S.scn === 'gv') return [V(-6, Y(5000), -17), V(33, Y(5000), -17), V(33, Y(4000), 2), V(-2, THR_EL, 0.5), a];
  if (S.cov) { const w = (s, e) => V(PAR.x + 16.7 * Math.cos(10 * DEG), THR_EL + 16.7 * Math.tan(e * DEG), -s * 16.7 * Math.sin(10 * DEG)); return [td, w(1, 0), w(-1, 0), w(1, 6), w(-1, 6), ...(Math.abs(a.x) < 24 ? [a] : [])]; }
  if (radarF()) return a.x > 2.2 ? [td, a, V(PAR.x, THR_EL, PAR.z)] : [td, a, V(-1.4, THR_EL, 0), V(4, Y(1900), 0)];
  const tight = S.view === 'top' && S.angle && S.from[0] === 'join', k = [FL_KEY, tight, S.scn].join(); if (k !== ptK) { ptK = k; ptL = []; const P = FL.P, t0 = tight ? P.join - 60 : 0, t1 = tight ? (P.est || P.join) + 45 : S.scn === 'vec' || S.scn === 'thru' ? P.dh || flEnd() : flEnd(); for (let t = t0; t <= t1; t += 6) { const q = at(FL, t); ptL.push(V(q.x, Y(q.ft), q.z)); } if (!tight && ilsF()) ptL.push(td); if (S.mva) ptL.push(V(-24, Y(12000), -24), V(20, Y(3500), -20)); }
  if (v === 'side' && ilsF()) { const p = ptL.filter(q => q.x > 0 && q.x < xOf(S.D + 0.5) && q.z > -2.5 && q.x > TDZ); return [td, V(xOf(Math.min(S.D, 12)), Y(S.alt), 0), ...p]; } return ptL;
}
function box(v) {
  if (radarF() && !S.cov) { const a = S.ac, w = Math.max(2.2, Math.abs(a.x - TDZ)); return { x: (TDZ + a.x) / 2 + (a.x < 2 ? 0.4 : 0), z: a.z * 0.4, y: clamp(Y(a.ft - THR_FT) * 0.5, 0.05, 0.5), r: w * 0.56 }; }
  const P = mustSee(v), b = new T.Box3().setFromPoints(P), c = b.getCenter(V(0, 0, 0)), s = b.getSize(V(0, 0, 0)); return { x: c.x, z: c.z, y: Math.max(0, c.y - THR_EL), r: Math.max(s.x, s.z * 1.3) * 0.52 };
}
function anchor(v) { if (v === 'chase' || inCab(v)) return apos(); if (v === 'par') return up(PAR, 0.0038); if (v === 'asr') return up(ASR, 0.0095); const b = box(v); return V(b.x, THR_EL + b.y, b.z); }
const fitCam = new T.PerspectiveCamera();
// Verschiebt und vergrössert den Ausschnitt, bis alles in der freien Fläche neben Anzeigen und Ansichtsleiste liegt
function fit(c, id) {
  const w = stage.clientWidth, h = stage.clientHeight, ph = phone(), P = mustSee(id), ins = S.inst && !S.quiz && S.view !== 'scr' ? $('#inst') : null, ih = ins && !ins.hidden ? ins.offsetTop + ins.offsetHeight : 40, sb = $('#camSeg'), bot = h - (sb.offsetHeight || 50) - (ph ? 62 : 44);
  let top = ih + 40, le = ph ? 34 : 60; const ri = w - (ph ? 46 : 74); if (bot - top < h * 0.3) top = bot - h * 0.3;
  fitCam.fov = camera.fov; fitCam.aspect = w / h; fitCam.near = 0.01; fitCam.far = 500; fitCam.updateProjectionMatrix();
  const d0 = c.p.distanceTo(c.t);
  for (let k = 0; k < 7; k++) {
    fitCam.position.copy(c.p); fitCam.up.set(0, 1, 0); fitCam.lookAt(c.t); fitCam.updateMatrixWorld(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of P) { const v = q.clone().project(fitCam); if (v.z > 1) { x0 = -w; x1 = 2 * w; continue; } const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const s = clamp(Math.max((x1 - x0) / (ri - le), (y1 - y0) / (bot - top)), 0.6, 1.8), d = c.p.clone().sub(c.t); c.p.copy(c.t).addScaledVector(d, Math.max(s, d0 * 0.8 / d.length()));
    const e = fitCam.matrixWorld.elements, z = d.length() * PX.k, dx = ((x0 + x1) / 2 - (le + ri) / 2) * z, dy = ((y0 + y1) / 2 - (top + bot) / 2) * z, o = V(e[0], e[1], e[2]).multiplyScalar(dx).addScaledVector(V(e[4], e[5], e[6]), -dy); c.p.add(o); c.t.add(o);
  }
  return c;
}
function camPose(id) { return id === 'chase' || inCab(id) || near(id) ? camPose0(id) : fit(camPose0(id === 'scr' ? 'over' : id), id === 'scr' ? 'over' : id); }
function camPose0(id) {
  const as = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.15 : 1, 1.25 / as), a = S.ac, t = anchor(id), q = (tx, ty, tz, px, py, pz) => ({ t: t.clone().add(V(tx, ty, tz)), p: t.clone().add(V(tx + (px - tx) * f, ty + (py - ty) * f, tz + (pz - tz) * f)) });
  if (id === 'chase') { const d = dirT(a.hdg), n = dirT(a.hdg + 90), wd = S.acc || S.pics !== 'none', b = (S.acc ? 0.62 : wd ? 0.62 : 0.17) * f, sd = S.pics !== 'none' ? 0.95 : wd ? 0.35 : 0.3, up2 = S.pics !== 'none' ? 0.3 : wd ? 0.16 : 0.05; return { t: t.clone().add(V(d.x * (wd ? -0.12 : 0.3), 0.004, d.z * (wd ? -0.12 : 0.3))), p: t.clone().add(V(-d.x * b + n.x * b * sd, up2 * (wd ? 1.2 : 1) * f, -d.z * b + n.z * b * sd)) }; }
  if (inCab(id)) { const d = dirT(a.hdg), hx = TYPES.a321.len * 0.46, gd = a.ph === 'roll', e = V(a.x + d.x * hx, Y(a.ft) + (gd ? TYPES.a321.gh * 1.2 : 0.004), a.z + d.z * hx), dn = a.ph === 'ga' || gd ? 1 : a.nm < 11 && Math.abs(w180(a.hdg - 270)) < 40 && a.nm > 0 ? clamp(4.4 - Math.abs(a.nm) * 0.1, 2, 5) : 2.5; return { p: e, t: e.clone().add(V(d.x * 2, -2 * Math.tan(dn * DEG), d.z * 2)) }; }
  if (id === 'par') return q(-0.002, 0, 0, 0.0145, 0.0055, 0.0165); if (id === 'asr') return q(0, 0.001, 0, 0.024, 0.008, 0.033);
  const r = box(id).r * f;
  if (id === 'side') return { t, p: V(t.x + r * 0.08, t.y + r * 0.2, t.z - r * 2.05) }; if (id === 'top') return { t, p: t.clone().add(V(0, r * 2.2, 0.02)) };
  if (radarF()) return { t, p: t.clone().add(V(0.42, 0.5, 0.72).normalize().multiplyScalar(r * 2.3)) };
  return { t, p: t.clone().add((S.mva ? V(0.05, 0.8, 0.6) : V(0.3, 0.72, 0.72)).normalize().multiplyScalar(r * 2.2)) };
}
let userCam = false, fitK = '', tw = null, lastAnchor = null, lastTrk = 0, lastR = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const boxR = v => (v === 'over' || v === 'side' || v === 'top' || v === 'scr' ? box(v).r : 1);
const fitKey = () => stage.clientWidth + 'x' + stage.clientHeight + ',' + ($('#inst').hidden ? 0 : $('#inst').offsetHeight);
function go(id, instant) {
  if (!viewOk(id)) id = 'over';
  S.view = id; userCam = false; drawInst(); fitK = fitKey(); controls.enabled = !inCab(id); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => { b.hidden = !viewOk(b.dataset.v); b.setAttribute('aria-pressed', b.dataset.v === id); }); showBtn(id); lastAnchor = anchor(id); lastTrk = S.ac.hdg; lastR = boxR(id); camera.up.set(0, 1, 0); if (LES) LES.refresh();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (!inCab(id)) controls.update(); tw = null; dirty = true; visibility(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 }; visibility(); changed();
}
function followCam() {
  const an = anchor(S.view);
  if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastTrk = S.ac.hdg; lastR = boxR(S.view); return; }
  if (inCab(S.view)) { const c = camPose0(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); camera.rotateZ(-S.ac.bank * DEG); lastAnchor = an; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 1.6) { go(S.view); return; } camera.position.add(d); controls.target.add(d);
  if (S.view === 'chase') { const dh = w180(S.ac.hdg - lastTrk) * DEG; lastTrk = S.ac.hdg; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); }
  const r = boxR(S.view), k = r / (lastR || r); lastR = r; if (Math.abs(k - 1) > 1e-6) camera.position.sub(controls.target).multiplyScalar(k).add(controls.target);   // Ausschnitt wächst mit, der gewählte Zoom bleibt
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const TITLE = () => ({ vec: 'Vectors, ILS runway 27', thru: 'Vectors, ILS runway 27', drift: 'Radar vector', desc: 'Descent on vectors', sra: 'SRA runway 27', par: 'PAR runway 27', gv: 'You are the controller', gt: 'You are the controller' }[S.scn]);
function hudHtml() {
  const a = S.ac, agl = a.ft - THR_FT, rf = radarF(); let h = rf || a.ph === 'gp' || a.ph === 'loc' ? row('To touchdown', Math.max(0, a.nm).toFixed(1) + ' NM') : '';
  h += rf || a.ph === 'final' ? row('Height', fmt(agl < 200 ? agl : Math.round(agl / 10) * 10) + ' ft') : row('Altitude', ftR(S.cold ? a.ind : a.ft)); if (S.cold) h += row('True altitude', ftR(a.ft), a.ft < mvaAt(a.x, a.z).ft - 20 ? 'bad' : 'ok'); if (S.mva) h += row('Minimum here', fmt(mvaAt(a.x, a.z).ft) + ' ft');
  h += row('Heading', p3(a.hdg) + '°'); if (S.arrows) h += row('Track', p3(a.trk) + '°'); if (rf) { h += row('Beside centre', Math.abs(a.r) < 10 ? '0 m' : mTx(a.r) + (a.r > 0 ? ' R' : ' L'), Math.abs(a.r) > 40 + a.nm * 25 ? 'bad' : 'ok'); if (S.scn === 'sra') h += row('Should have', ftR(clamp(a.nm * FTNM, 0, S.alt - THR_FT))); else if (a.ph === 'par') { const d = a.ft - pathFt(a.nm); h += row('Glide path', Math.abs(d) < 10 ? 'on' : ftR(Math.abs(d)) + (d > 0 ? ' high' : ' low'), Math.abs(d) > 20 + a.nm * 12 ? 'bad' : 'ok'); } }
  h += row('Ground speed', Math.round(a.gs) + ' kt', 'ok', 1); return h;
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k !== key) { callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; } const f = $('#inst'), y = f.hidden ? 8 : f.offsetTop + f.offsetHeight + 8; if (callEl._y !== y) { callEl._y = y; callEl.style.top = y + 'px'; } }
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

/* ---------- Menüs ---------- */
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', RATES = [1, 2, 4, 6, 12];
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
const openTool = (o, v) => { const vo = S.voice; Object.assign(S, DEF, o); S.voice = vo; };
const TOOL = { vector: () => { openTool({ beam: 'asr', scope: 'ppi' }); newVecGame(true); go(phone() ? 'scr' : 'over'); syncUi(); }, talkdown: () => { openTool({ beam: 'both', scope: 'par' }); newTalkGame(); go(phone() ? 'scr' : 'over'); syncUi(); } };
const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function syncUi() {
  acUpdate(); $$('#camSeg [data-v]').forEach(b => { b.hidden = !viewOk(b.dataset.v); b.setAttribute('aria-pressed', b.dataset.v === S.view); }); $$('[data-voice]').forEach(e => { e.checked = S.voice; });
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); setOut('#hudT', TITLE()); gameUi(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } visibility(); changed();
}
function visibility() {
  document.body.classList.toggle('scr-any', S.view === 'scr'); document.body.classList.toggle('scr-on', S.view === 'scr' && S.scope === 'par');
  const it = []; if (S.ac && far()) { if (S.path) it.push([COL.path, 'Centre line and 3° path']); if (S.arrows) it.push(['#94a3b8', 'Heading'], [COL.trk, 'Track']); if (S.scn === 'drift' && S.wk) it.push([COL.wind, 'Wind']); if (S.beam === 'both' || S.beam === 'az') it.push([COL.az, 'Azimuth beam']); if (S.beam === 'both' || S.beam === 'el') it.push([COL.el, 'Elevation beam']); if (S.beam === 'asr') it.push([COL.asr, 'Surveillance radar beam']); if (S.pics !== 'none') it.push([S.pics === 'asr' ? COL.asr : COL.az, 'Radar pictures']); }
  const lg = $('#legend'); lg.hidden = !it.length || !!S.quiz; setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''));
}
function buildInfo() {
  $('#specs').innerHTML = [['Largest intercept angle', '45°'], ['Height on 3°', '318 ft per NM'], ['Rate of descent on 3°', 'ground speed × 5'], ['SRA normally ends', '2 NM'], ['SRA lowest MDH', '350, 300, 250 ft'], ['PAR lowest DH', '200 ft'], ['PAR coverage', '20° × 7° · 9 NM'], ['PAR error in azimuth', '0.6 % of distance'], ['PAR error in elevation', '0.4 % of distance'], ['Longest pause on final', '5 s'], ['Landing clearance', 'before 2 NM'], ['Cold air', '4 % per 10 °C']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true;
}
window.addEventListener('resize', resize);
function changed() { dirty = true; }
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
function haze() { const a = S.ac, cl = S.low && (inCab(S.view) || S.view === 'chase'), h = a.ft - THR_FT, k = cl && h > S.ceil - 40 ? (inCab(S.view) ? 5 : 1.6) : S.low && inCab(S.view) ? 0.3 : S.mva || S.scn === 'gv' && !cl && S.view !== 'pilot' ? 0.004 : inCab(S.view) || S.view === 'chase' ? 0.02 : 0.011; scene.fog.density += (k - scene.fog.density) * (window.RVP_STOP ? 1 : 0.12); skyU.uHaze.value = clamp(scene.fog.density / 2, 0, 1) * (cl ? 1 : 0); skyU.uHazeC.value.set(TH.fog); sky.visible = scene.fog.density < 1.2; scene.background = sky.visible ? null : scene.fog.color; }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now) {
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    followCam(); if (tw) { camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; }
  } else { followCam(); if (!inCab(S.view)) controls.update(); }
  const g = hAt(camera.position.x, camera.position.z) + (near(S.view) ? 0.002 : 0.02); if (!inCab(S.view) && camera.position.y < g) camera.position.y = g;
  { const k = fitKey(); if (k !== fitK) { fitK = k; if (!userCam && !inCab(S.view)) { tw = null; go(S.view, true); } } }   // Bühne oder Anzeigen haben eine neue Grösse: Ausschnitt neu einpassen
  scaleAc(); placeAc(0); showSignals(); drawTrail(); CU.step(); TREES.step(camera.position, window.RVP_STOP); waterU.uT.value = now / 1000; haze(); TRAILM.visible = far() && S.view !== 'chase' || S.scn === 'gt' && S.view === 'chase';
  { const fp = near(S.view) ? anchor(S.view) : OWN.position, nr = clamp(Math.min(camera.position.y - hAt(camera.position.x, camera.position.z), inCab(S.view) ? 9 : camera.position.distanceTo(fp)) * 0.05, 0.0009, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  syncLabels(); if (S.view !== 'scr') renderer.render(scene, camera); updLabels(); updCall(now); drawInst();
}
function tick(now) {
  if (!window.RVP_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { advance(dt); placeAc(dt * S.rate); } else acUpdate(); 
  if (S.play) spinFans(dt); render(now);
  if (now - lastUi > 150) { lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } if (LES && LES.current >= 0) lesAfter(); gameUi(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; userCam = true; });
controls.maxDistance = 150; controls.minDistance = 0.008; camera.far = 500; camera.updateProjectionMatrix();
let tab0 = 'lessons';
acUpdate(); buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => {
  if (n !== 'practice') quizOff(); if (n === tab0) return; tab0 = n; hush();
  if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (TOOL[n]) TOOL[n](); else if (LES && LES.current >= 0) setupLesson(LES.current); else { openTool({ beam: 'asr' }); startAt('base', -20); go('over'); syncUi(); }
  changed();
}, onLayout: resize });
if (LES.current < 0 && tab0 === 'lessons') { Object.assign(S, { beam: 'asr' }); startAt('base', -20); go('over', true); }
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
