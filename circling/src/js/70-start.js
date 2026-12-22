// Start: Flug abspielen (Zeitreihe aus 05-rechnen.js), Sicht zur Piste prüfen, Beschriftungen, Kameras, Werte oben rechts,
// Ansage, Menü «Fly», hell/dunkel, Grösse, Bildschleife.

/* ---------- Flugzeug ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4000); }
const VISUAL = ['break', 'dw', 'time', 'base', 'final'];
function acUpdate() {
  const R = flight(); S.t = clamp(S.t, 0, flEnd()); const a = Object.assign(S.ac, at(R, S.t));
  a.rd = rwyDist(a.x, a.z); a.sight = a.rd <= (S.mode === 'circ' ? S.vis : 99) && !(S.low && a.ft > THR_FT + S.ceil);
}
const SAY = {
  break: ['blue', 'Runway in sight', 'Break: 45° right, 30 s'], time: ['blue', 'Abeam threshold 09', 'Start timing'], base: ['blue', 'Turn to final', 'Runway in sight, descend'],
  land: ['green', 'Landing', 'Runway'], ga: ['amber', 'Go around', 'Climbing turn towards the runway'], ma: ['amber', 'Missed approach', 'To NORMA, climb'], v1: ['green', 'Cleared visual approach', 'Runway 27'], vfinal: ['blue', 'Final 27', 'Check: stable by 500 ft'],
};
function events() {
  const a = S.ac; if (S.said === a.ph) return; const first = S.said === ''; S.said = a.ph; if (first && a.since > 6) return;
  let m = SAY[a.ph]; if (!m) return; m = m.slice();
  if (a.ph === 'land') m[2] = 'Runway ' + FL.rwy; if (a.ph === 'time') m[2] = 'Start timing: ' + Math.round(FL.tAb) + ' s';
  if (a.ph === 'ga') { if (S.ga && typeof S.ga === 'object') return; if (S.mode === 'vis') m = ['amber', 'Not stable at 500 ft', 'Go around']; else if (FL.auto) m = ['red', 'Overshoot into the prohibited sector', 'Go around']; else m[1] = 'Runway not in sight'; }
  say(m[0], m[1], m[2], 4500);
}
function advance(dt) {
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 4) { S.hold = 0; startAt(...S.from); go(S.view); } return; }
  S.hold = 0; S.t += dt * S.rate; acUpdate();
  if (S.mode === 'circ' && !S.ga && !FL.isGa && VISUAL.includes(S.ac.ph) && !S.ac.sight) gaNow('Runway lost from sight');
  events();
}
function placeOwn() {
  const a = S.ac, c = S.mode === 'vfr', gy = c ? 0.0014 : 0.0052;
  OWN_A.visible = !c; OWN_C.visible = c; OWN.visible = S.view !== 'pilot' && S.view !== 'look';
  const pitch = a.ph === 'land' ? 1.5 : a.ph === 'to' ? 1 : clamp(Math.atan2(a.vs * FTK / 60, Math.max(40, a.gs) * KT / 1000 * 1) / DEG * 1 + (c ? 1.5 : 3), -6, 15);
  OWN.position.set(a.x, Y(a.ft) + (a.ph === 'land' || a.ph === 'to' ? gy * OWN.scale.x : 0.002), a.z);
  OWN.rotation.set(a.bank * DEG, headRot(a.hdg), pitch * DEG); SHADOW.update(a.hdg);
  if (!c) poseOwn(a.gear, a.conf);
  const tr = S.traffic && S.mode === 'vis' ? traffic(S.t) : null; TRF.visible = !!tr; if (tr) { TRF.position.set(tr.x, Y(tr.ft) + 0.005, tr.z); TRF.rotation.set(0, headRot(270), 0.02); }
}
function scaleOwn() {
  const c = S.mode === 'vfr', px = S.view === 'chase' ? 150 : S.view === 'top' ? 42 : 64;
  OWN.scale.setScalar(clamp(camera.position.distanceTo(OWN.position) * PX.k * px * (c ? 0.8 : 1) / ownLen(), 1, c ? 1500 : 400));
  if (TRF.visible) TRF.scale.setScalar(clamp(camera.position.distanceTo(TRF.position) * PX.k * (S.view === 'pilot' || S.view === 'look' ? 1 : 52) / PLANE_L.a, 1, 400));
}

/* ---------- Beschriftungen im Bild ---------- */
const mid = (ph, u) => () => { const i = FL.PH.indexOf(ph); if (i < 0) return V(0, -50, 0); let j = FL.PH.lastIndexOf(ph); const q = Math.round(lerp(i, j, u === undefined ? 0.5 : u)); return V(FL.X[q], Y(FL.FT[q]) + 0.02, FL.Z[q]); };
const inFl = (m, ph) => () => S.legs && S.mode === m && FL.PH.includes(ph) && S.view !== 'pilot' && S.view !== 'look';
label('RWY 09', '', '#0e1b2c', () => V(THR09.x, Y(THR_FT) + 0.02, 0), () => true, 2); label('RWY 27', '', '#0e1b2c', () => V(THR27.x, Y(THR_FT) + 0.02, 0), () => true, 2);
for (const [n, ph, u] of [['Upwind', 'up'], ['Crosswind', 'cw'], ['Downwind', 'down'], ['Base', 'cbase'], ['Final', 'cfinal', 0.6]]) label(n, '', MAG, mid(ph, u), inFl('vfr', ph), 3);
for (const [n, s, ph, u] of [['Break 45°', '30 s', 'break', 0.6], ['Downwind', 'level at MDA', 'dw', 0.5], ['Abeam', 'start timing', 'time', 0], ['Turn to final', 'descend', 'base', 0.55]]) label(n, s, MAG, mid(ph, u), inFl('circ', ph), 3);
label('Go-around', 'climbing turn', AMB, mid('ga', 0.35), () => S.legs && FL.PH.includes('ga') && S.view !== 'pilot' && S.view !== 'look', 2);
label('NORMA', '5,000 ft', AMB, () => V(NORMA.x, Y(S.mode === 'vis' ? 4000 : NORMA.ft), NORMA.z), () => FL.PH.includes('ma'), 3);
label('Right base', '', MAG, mid('vbase', 0.5), inFl('vis', 'vbase'), 3); label('Final 27', '', MAG, mid('vfinal', 0.6), inFl('vis', 'vfinal'), 3);
label('ILS route', Math.round(ILSR.nm) + ' NM', '#64748b', () => V(24, Y(5000), -6), () => S.ils && S.mode === 'vis', 3);
label('Traffic', 'A321 on the ILS', '#0b2350', () => TRF.position, () => TRF.visible, 1);
CATK.forEach((k, i) => label('Cat ' + k, CAT_R[k].toFixed(2) + ' NM', CATS[k].c, () => { const a = (146 - i * 5) * DEG, R = CAT_R[k] * NMK, x = THR09.x + Math.cos(a) * R, z = -Math.sin(a) * R; return V(x, hAt(x, z) + 0.03, z); }, () => S.mode === 'circ' && !S.vpt && (S.rings === 'all' || (S.rings === 'one' && S.cat === k)), 2));
label('Prohibited sector', 'no circling', '#e0364b', () => { const z = CAT_R[S.cat] * NMK * 0.42; return V(0.4, hAt(0.4, z) + 0.05, z); }, () => S.mode === 'circ' && S.excl && S.rings !== 'none' && !S.vpt, 2);
for (const o of OBST) label(o.n, fmt(o.ft) + ' ft', '#e0364b', () => OBJ[o.id].mk.position, () => S.obst && S.mode === 'circ', 4);
const lbMda = label('MDA', '', '#7c3aed', () => { const R = CAT_R[S.cat] * NMK; return S.view === 'side' ? V(ctrlObst().x + 0.3, Y(curMda()), ctrlObst().z) : V(THR27.x + R * 0.7, Y(curMda()), -R * 0.66); }, () => PLANE.visible, 2);
const lbMoc = label('MOC', '', '#0e1b2c', () => { const o = ctrlObst(); return V(o.x - (S.view === 'side' ? 0.1 : 0), Y(o.ft + CATS[S.cat].moc * (S.view === 'side' ? 0.45 : 1)), o.z); }, () => MOCL.visible, 1);
const lbVis = label('Visibility', '', '#38bdf8', () => { const a = S.ac, d = dirT(S.view === 'top' ? 45 : 60); return V(a.x + d.x * S.vis, Y(a.ft), a.z + d.z * S.vis); }, () => VISL.visible && S.view !== 'pilot' && S.view !== 'look', 2);

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['chase', 'Behind', 'Behind'], ['pilot', 'Pilot', 'Pilot'], ['look', 'To the runway', 'Rwy'], ['side', 'Side', 'Side'], ['top', 'Map', 'Map']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches;
const inCab = v => v === 'pilot' || v === 'look';
const acP = () => V(S.ac.x, Y(S.ac.ft), S.ac.z);
// Bildmitte und Grösse (km) je Flug
function box() {
  if (S.mode === 'vfr') return { x: -0.6, z: -0.7, r: 3.0 };
  if (S.mode === 'vis') return FL.isGa ? { x: 4, z: -7, r: 11 } : S.ils ? { x: 12.5, z: -11, r: 15 } : { x: 6, z: -8, r: 11 };
  if (FL.PH.includes('ma')) return { x: 0.5, z: -6.5, r: 12 };
  const R = S.vpt || S.rings === 'none' ? 6 : CAT_R[S.rings === 'all' ? 'D' : S.cat] * NMK + 1.3; return { x: 0, z: S.excl ? -0.12 * R : 0, r: Math.max(6, R) };
}
function anchor(v) { if (v === 'chase' || inCab(v)) return acP(); const b = box(); if (v === 'side' && S.mode === 'circ') { const o = ctrlObst(); return V(o.x, Y(o.ft + CATS[S.cat].moc * 0.4), o.z); } return v === 'side' ? V(b.x, Y(2000), b.z) : V(b.x, Y(1700), b.z); }
function frame(c) {
  const ph = phone(), hud = $('#hud'), hw = hud && hud.offsetParent && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth + 16 : 0, dx = ph ? 0 : -hw / 2;
  if (!dx) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k * 0.35, fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize();
  const sh = rt.multiplyScalar(-dx * k); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
function camPose(id) { return id === 'chase' || inCab(id) ? camPose0(id) : frame(camPose0(id)); }
function camPose0(id) {
  const f = Math.max(phone() ? 1.25 : 1, 1.2 / Math.max(0.5, camera.aspect)), a = S.ac, t = anchor(id), small = S.mode === 'vfr' ? 0.35 : 1;
  if (id === 'chase') { const d = dirT(a.trk), n = dirT(a.trk + 90), b = 0.19 * f * small; return { t: t.clone().add(V(d.x * 0.3 * small, -0.02 * small, d.z * 0.3 * small)), p: t.clone().add(V(-d.x * b + n.x * b * 0.3, 0.055 * f * small, -d.z * b + n.z * b * 0.3)) }; }
  if (id === 'pilot') { const d = dirT(a.hdg), e = V(a.x + d.x * 0.02, Y(a.ft) + 0.004, a.z + d.z * 0.02); return { p: e, t: e.clone().add(V(d.x * 2, -2 * Math.tan(4 * DEG), d.z * 2)) }; }
  // Blick des Kapitäns zur Piste, auf die Landeschwelle; beim Ausrollen geradeaus
  if (id === 'look') { if (a.ph === 'land' || a.ph === 'to') return camPose0('pilot'); const d = dirT(a.hdg), e = V(a.x + d.x * 0.02, Y(a.ft) + 0.004, a.z + d.z * 0.02), q = landThr(), u = clamp(a.x, THR09.x, THR27.x), k = 0.5; return { p: e, t: V(lerp(u, q.x, k), Y(THR_FT), 0) }; }
  if (id === 'side') { if (S.mode === 'circ') return { t, p: t.clone().add(V(0.35, 0.075, -0.8).multiplyScalar(f)) }; const r = box().r; return { t, p: V(t.x - r * 0.3, Y(3000) + r * 0.1, S.mode === 'vfr' ? -r * 2.4 * f : r * 1.2) }; }
  const r = box().r;
  if (id === 'top') return { t, p: t.clone().add(V(0, r * 2.9 * f, 0.02)) };
  return { t, p: t.clone().add(V(0.12, 0.72, 0.68).normalize().multiplyScalar(r * 2.95 * f)) };
}
let tw = null, lastAnchor = null, lastTrk = 0;
// auf dem Telefon ist die Leiste seitlich schiebbar: der aktive Knopf soll sichtbar sein
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  S.view = id; showProt(); controls.enabled = !inCab(id); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = anchor(id); lastTrk = S.ac.trk; camera.up.set(0, 1, 0);
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (!inCab(id)) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 }; changed();
}
function roll() { if (S.view === 'pilot') camera.rotateZ(-S.ac.bank * DEG); }
function followCam() {
  const an = anchor(S.view);
  if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastTrk = S.ac.trk; return; }
  if (inCab(S.view)) { const c = camPose0(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); roll(); lastAnchor = an; return; }
  if (!lastAnchor) lastAnchor = an;
  const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 3) { go(S.view); return; } camera.position.add(d); controls.target.add(d);
  if (S.view === 'chase') { const dh = w180(S.ac.trk - lastTrk) * DEG; lastTrk = S.ac.trk; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); }
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const a = S.ac, aal = Math.max(0, a.ft - THR_FT), h = row('Phase', PHN[a.ph]) + row('Altitude', fmt(a.ft) + ' ft') + row('Above aerodrome', fmt(aal) + ' ft', 0, 1) + row('IAS · GS', Math.round(a.ias) + ' · ' + kt(a.gs), 0, 1);
  if (S.mode === 'vfr') return h + row('Heading', r3(a.hdg) + '°', 0, 1);
  if (S.mode === 'vis') { const p = pathDev(); return h + (p ? row('To threshold', p.nm.toFixed(1) + ' NM') + row('3° path', p.ft < -60 && a.ph === 'v1' ? 'level, not reached' : Math.abs(p.ft) < 60 ? 'on path' : fmt(Math.abs(p.ft)) + ' ft ' + (p.ft > 0 ? 'high' : 'low'), p.ft > 250 ? 'bad' : 'ok') : ''); }
  const m = marginTxt(), vis = VISUAL.includes(a.ph) || a.ph === 'app';
  return h + row('MDA' + (S.vpt ? ' · VPT' : ' · Cat ' + S.cat), fmt(curMda()) + ' ft') + (vis ? row('Runway', a.rd.toFixed(1) + ' km · ' + (a.sight ? 'in sight' : 'not in sight'), a.sight ? 'ok' : 'bad') : '') +
    (a.ph !== 'app' && a.ph !== 'ma' && a.ph !== 'land' && !S.vpt ? row('Area Cat ' + S.cat, m, / inside/.test(m) ? 'ok' : 'bad') : '') + (a.ph === 'time' ? row('Clock', Math.round(a.since) + ' of ' + Math.round(FL.tAb) + ' s') : '');
}
const callEl = $('#call');
function updCall(now) {
  let k = callMsg && now < callT ? callMsg : null; const key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key;
  callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : '';
}
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Fly» ---------- */
const FLIGHTS = [['circ', 'Circling', 'ILS 27, landing on 09'], ['vis', 'Visual approach', 'From the north to 27'], ['vfr', 'Traffic circuit', 'Cessna 172, runway 09']];
const FROM0 = { circ: ['app', 60], vis: ['v1', 0], vfr: ['to', 0] };
$('#appPick').innerHTML = FLIGHTS.map(([m, n, s]) => `<button type="button" data-m="${m}">${n}<small>${s}</small></button>`).join('');
$$('#appPick [data-m]').forEach(b => b.addEventListener('click', () => { S.mode = b.dataset.m; S.ga = null; S.vpt = false; [S.wd, S.ws] = S.mode === 'vis' ? [270, 8] : S.mode === 'vfr' ? [90, 8] : [90, 15]; startAt(...FROM0[S.mode]); S.play = true; go(S.view); syncUi(); }));
$$('#catSeg [data-c]').forEach(b => b.addEventListener('click', () => { S.cat = b.dataset.c; if (S.rings === 'none') S.rings = 'one'; go(S.view); syncUi(); }));
$$('#gaSeg [data-g]').forEach(b => b.addEventListener('click', () => { const v = b.dataset.g; S.ga = v === '0' ? null : v; startAt(...(v === '0' ? ['break', -4] : v === 'dw' ? ['dw', 0] : ['time', 0])); S.play = true; go(S.view); syncUi(); }));
$$('#rateSeg [data-r]').forEach(b => b.addEventListener('click', () => { S.rate = +b.dataset.r; syncUi(); }));
const ST0 = { circ: ['app', 'break', 'dw', 'base'], vis: ['v1', 'vbase', 'vfinal'], vfr: ['to', 'down', 'cbase'] }, STN = { app: 'ILS', break: 'Break', dw: 'Downwind', base: 'Turn', v1: 'North', vbase: 'Base', vfinal: 'Final', to: 'Take-off', down: 'Downwind', cbase: 'Base' };
$('#startSeg').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; if (S.ga && typeof S.ga === 'object') S.ga = null; startAt(b.dataset.s, b.dataset.s === 'break' ? -6 : 0); S.play = true; go(S.view); syncUi(); });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); if (S.ga && typeof S.ga === 'object') S.ga = null; const ph = S.ac.ph, u = S.ac.since; flight(); if (FL.PH.includes(ph)) S.t = Math.min(flEnd(), phaseT(ph) + u); acUpdate(); changed(); syncUi(); });
sl('#wdSl', v => { S.wd = v; }); sl('#wsSl', v => { S.ws = v; }); sl('#visSl', v => { S.vis = v; }); sl('#ceilSl', v => { S.ceil = v; });
const SW = [['#corrBtn', 'corr'], ['#fastBtn', 'fast'], ['#hotBtn', 'hot'], ['#lowBtn', 'low'], ['#exclBtn', 'excl'], ['#vptBtn', 'vpt'], ['#wallBtn', 'wall'], ['#mocBtn', 'moc'], ['#obstBtn', 'obst'], ['#sightBtn', 'sight'], ['#visBtn', 'visRing'], ['#ilsBtn', 'ils'], ['#trfBtn', 'traffic'], ['#trailBtn', 'trail'], ['#cloudBtn', 'clouds']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (['corr', 'fast', 'vpt'].includes(k)) { if (S.ga && typeof S.ga === 'object') S.ga = null; startAt('break', -4); go(S.view); } if (k === 'hot') { startAt('vbase', 0); go(S.view); } changed(); syncUi(); });
$('#ringBtn').addEventListener('change', e => { S.rings = e.target.checked ? 'all' : 'one'; go(S.view); syncUi(); });
$('#gaBtn').addEventListener('click', () => gaNow());
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { const R = [1, 3, 6], i = R.indexOf(S.rate); S.rate = R[(i + 1) % R.length]; syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } else if (e.key === 'g' || e.key === 'G') gaNow();
});
function flyTable() {
  const r = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`, a = S.ac;
  if (S.mode === 'vfr') return r('Circuit height', '1,000 ft above aerodrome') + r('Turn radius now', a.bank && Math.abs(a.bank) > 5 ? nm1(turnR(a.gs, Math.abs(a.bank))) : 'straight');
  if (S.mode === 'vis') return r('Track miles, visual', Math.round(flyVisualNm) + ' NM') + r('Track miles, ILS route', Math.round(ILSR.nm) + ' NM');
  const o = topObst(S.cat);
  return r('Highest obstacle', o.n + ' ' + fmt(o.ft) + ' ft') + r('MOC · OCA', CATS[S.cat].moc + ' ft · ' + fmt(oca(S.cat, S.excl)) + ' ft') + r('EASA table', CATS[S.cat].mdh + ' ft · ' + fmt(CATS[S.cat].visE) + ' m') + r('MDA (MDH)', fmt(curMda()) + ' ft (' + fmt(curMda() - THR_FT) + ')') + r('Time past abeam', Math.round(FL.tAb) + ' s');
}
function syncUi() {
  flight(); const circ = S.mode === 'circ', vis = S.mode === 'vis';
  $$('#appPick [data-m]').forEach(b => b.setAttribute('aria-pressed', S.mode === b.dataset.m)); $$('#catSeg [data-c]').forEach(b => b.setAttribute('aria-pressed', S.cat === b.dataset.c));
  $$('#gaSeg [data-g]').forEach(b => b.setAttribute('aria-pressed', (S.ga === null ? '0' : S.ga) === b.dataset.g)); $$('#rateSeg [data-r]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === S.rate));
  setOut('#startSeg', ST0[S.mode].map(p => `<button type="button" data-s="${p}">${STN[p]}</button>`).join(''));
  $$('[data-only]').forEach(e => { e.hidden = !e.dataset.only.split(' ').includes(S.mode); });
  $('#wdSl').value = S.wd; setOut('#wdOut', r3(S.wd) + '°'); $('#wsSl').value = S.ws; setOut('#wsOut', S.ws ? S.ws + ' kt' : 'calm'); $('#visSl').value = S.vis; setOut('#visOut', S.vis + ' km'); $('#ceilSl').value = S.ceil; setOut('#ceilOut', fmt(S.ceil) + ' ft');
  for (const [id, k] of SW) $(id).checked = !!S[k]; $('#ringBtn').checked = S.rings === 'all'; $('#ceilSl').disabled = !S.low;
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate);
  setOut('#hudT', FLIGHTS.find(f => f[0] === S.mode)[1] + (circ ? ' 27 → 09' : vis ? ' 27' : ' 09'));
  if (LES) LES.refresh(); visibility(); changed();
}
function visibility() {
  showProt(); ILSL.visible = S.ils && S.mode === 'vis'; TRAIL.mesh.visible = S.trail; faceObst();
  lbMda.d.style.setProperty('--c', CATS[S.cat].c); setLabel(lbMda, 'MDA', fmt(curMda()) + ' ft · Cat ' + S.cat); setLabel(lbMoc, 'MOC', CATS[S.cat].moc + ' ft'); setLabel(lbVis, 'Visibility', S.vis + ' km');
  const it = [[MAG, 'Flight path']]; if (FL.isGa) it.push([AMB, 'Go-around']); if (ILSL.visible) it.push(['#64748b', 'ILS route']);
  if (S.mode === 'circ' && !S.vpt && S.rings !== 'none') { it.push([CATS[S.cat].c, 'Area Cat ' + S.cat]); if (S.excl) it.push(['#e0364b', 'Prohibited']); } if (S.vpt && S.mode === 'circ') it.push(['#0ea5e9', 'Prescribed track']); if (S.sight) it.push(['#22c55e', 'Runway in sight']);
  const lg = $('#legend'); lg.hidden = false; lg.innerHTML = it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('');
}
function buildInfo() {
  $('#specs').innerHTML = [['Max circling IAS (A · B · C · D)', '100 · 135 · 180 · 205 kt'], ['Radius at 1,000 ft', '1.68 · 2.66 · 4.20 · 5.28 NM'], ['MOC', '295 · 295 · 394 · 394 ft'], ['EASA MDH', '400 · 500 · 600 · 700 ft'], ['EASA visibility', '1.5 · 1.6 · 2.4 · 3.6 km'], ['Past abeam', '3 s per 100 ft'], ['Visual approach, CAT', 'RVR ≥ 800 m']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true;
}
window.addEventListener('resize', resize);
let lastPanel = 0;
function changed() { dirty = true; lastPanel = 0; }
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
// Dunst: im Cockpit und hinter dem Flugzeug so dicht, dass am Ende der Sichtweite 5 % Kontrast bleiben; von aussen klar.
const hazeC = new T.Color();
function haze() {
  const near = inCab(S.view) || S.view === 'chase', k = near && !tw && S.mode === 'circ' && S.vis < 10 ? 1.73 / S.vis : near ? 0.02 : 0.013;
  scene.fog.density += (k - scene.fog.density) * 0.12; const u = clamp((scene.fog.density - 0.03) / 0.3, 0, 1); hazeC.set(TH.fog); skyU.uHaze.value = u; skyU.uHazeC.value.copy(hazeC);
}

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now) {
  placeOwn();
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null;
  } else { followCam(); if (!inCab(S.view)) controls.update(); }
  const g = hAt(camera.position.x, camera.position.z) + 0.03; if (!inCab(S.view) && camera.position.y < g) camera.position.y = g;
  scaleOwn(); placeOwn(); drawSight(); faceObst(); CU.step(); TREES.step(camera.position, window.CIRC_STOP); waterU.uT.value = now / 1000; haze(); PATHL.visible = PATHG.visible = !inCab(S.view); ILSL.visible = S.ils && S.mode === 'vis' && !inCab(S.view); RWYL.forEach(m => { m.visible = !inCab(S.view) && camera.position.length() > 6; });
  { const nr = clamp(Math.min(camera.position.y - hAt(camera.position.x, camera.position.z), inCab(S.view) ? 9 : camera.position.distanceTo(OWN.position)) * 0.05, 0.002, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) {
  if (!window.CIRC_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { advance(dt); if (S.trail) trailAdd(); if (OBJ.rotor) OBJ.rotor.rotation.z += dt * 1.6; } else acUpdate();
  spinFans(dt); render(now);
  if (now - lastUi > 150) {
    lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; }
    if (!$('[data-panel=fly]').hidden && now - lastPanel > 300) { lastPanel = now; setOut('#flyTbl', flyTable()); $('#gaBtn').disabled = S.mode !== 'circ' || ['ga', 'ma', 'land'].includes(S.ac.ph); }
    if (LES && LES.current >= 0) lesAfter();
  }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 75; controls.minDistance = 0.02; camera.far = 400; camera.updateProjectionMatrix();
flight(); buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz || QZ.saved) { quizOff(); startAt(...S.from); go(S.view); syncUi(); } changed(); }, onLayout: resize });
if (LES.current < 0) { startAt('app', 60); go('over', true); }
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
