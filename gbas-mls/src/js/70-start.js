// Start: Flug oder Messpunkt abspielen, Beschriftungen, Kameras, Werte oben rechts, Ansagen, Menüs «GBAS», «MLS» und «Compare»,
// hell/dunkel, Grösse, Bildschleife.

/* ---------- Ablauf ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 5000); }
function acUpdate() {
  if (!isFlight()) { const p = probePos(), A = APP(), u = (p.x - ltpX(A)) * A.s; S.ac = { ...p, trk: A.crs, bank: 0, pitch: 3, kt: 0, vs: 0, ph: 'probe', u, nm: u / NMK, failed: false }; return; }
  flight(); S.t = clamp(S.t, 0, flEnd()); S.ac = at(FL, S.t);
}
function events() { for (const e of FL.EV) if (e.t > S.evT && e.t <= S.t) say(e.c, e.s, e.b, 6000); S.evT = S.t; }
function advance(dt) {
  S.clk += dt; if (!isFlight()) { acUpdate(); return; }
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 3) { startAt(...S.from); go(S.view); } return; }
  S.hold = 0; S.t += dt * S.rate; acUpdate(); events();
}

/* ---------- Beschriftungen im Bild ---------- */
const near = v => v === 'sta' || v === 'azv' || v === 'elv' || v === 'bzv' || v === 'van', far0 = v => v === 'over' || v === 'side' || v === 'top' || v === 'sky';
const out = () => !inCab(S.view), far = () => out() && !near(S.view) && S.view !== 'obv', gl = () => S.sys === 'gls', ml = () => S.sys === 'mls';
const up = (p, h) => V(p.x, THR_EL + h, p.z);
label('A321neo', '', '#d6246e', () => OWN.position.clone().add(V(0, 0.022 * OWN.scale.x * 0.55, 0)), () => far() && S.view !== 'chase', 1);
label('GBAS station', '', COL.gb, () => up(GHUT, 0.006), () => gl() && far() && S.view !== 'chase' && S.failE !== 'jam', 2);
label('Reference receivers', '', COL.gb, () => up(GREF[1], 0.0045), () => gl() && S.view === 'sta', 2);
label('Station computer', '', '#64748b', () => up(GHUT, 0.0031), () => S.view === 'sta', 4);
label('VDB antenna', '113.35 MHz', COL.gb, () => up(VDB, 0.0115), () => gl() && (S.view === 'sta' || S.vdb && far() && S.failE === 'none'), 3);
SATS.forEach((s, i) => label(s.n, '', '#64748b', () => SATG[i].position.clone().add(V(0, 0.35, 0)), () => S.view === 'sky' && SATG[i].visible, 6));
label('GPS only', 'error ×10', COL.raw, () => TRC.userData.a || AZP, () => TRC.visible && !!TRC.userData.a, 1);
label('With GBAS', 'error ×10', '#22c55e', () => (TRC.userData.b || AZP).clone().add(V(0, -0.03, 0)), () => TRC.visible && S.cor && !!TRC.userData.b, 2);
label('Ionospheric front', '', '#f97316', () => V(9, THR_EL + 5.7, -6), () => IONOM.visible, 2);
label('Jammer', '', COL.bad, () => up(VAN, 0.003), () => S.failE === 'jam' && out(), 1);
const azL = () => (S.sys === 'ils' ? 'Localizer' : 'Azimuth antenna');
const lbA = label('Azimuth antenna', '', COL.az, () => up(MAZ, 0.004), () => !gl() && out() && (S.view === 'azv' || !near(S.view)), 2);
const lbE = label('Elevation antenna', '', COL.el, () => up(MEL, ml() ? 0.0055 : 0.0118), () => !gl() && out() && (S.view === 'elv' || !near(S.view)) && S.view !== 'top', 3);
label('Back azimuth antenna', '', COL.bz, () => up(MBZ, 0.0036), () => ml() && (S.view === 'bzv' || far() && S.scan === 'bz'), 2);
label('DME/P', '', '#38bdf8', () => V(MAZ.x - 0.004, THR_EL + 0.0078, -0.0095), () => ml() && S.view === 'azv', 3);
label('20 NM', '±10°', COL.gb, () => V(THR27.x + N20, THR_EL + 1.4, 0), () => COV.gbas.visible, 2); label('15 NM', 'to ±35°', COL.gb, () => V(THR27.x + N15 * Math.cos(26 * DEG), THR_EL + 1.2, N15 * Math.sin(26 * DEG)), () => COV.gbas.visible, 2); label('23 NM', 'corrections valid', '#64748b', () => V(GCEN.x, THR_EL + 0.9, DMAX), () => DOME.visible, 3);
label('20 NM', '', COL.az, () => V(THR27.x + N20, THR_EL + 1.4, 0), () => COV.mls.visible, 2); label('±40°', '', COL.az, () => V(MAZ.x + 24 * Math.cos(40 * DEG), THR_EL + 1, 24 * Math.sin(40 * DEG)), () => COV.mls.visible, 2); label('10 NM', '±20°', COL.bz, () => V(THR09.x - 10 * NMK, THR_EL + 1, 0), () => COV.back.visible, 2);
label('747-8', '', '#ff4d6d', () => { const o = obNow(); return V(o.x, FLOOR + TYPES.b747.len * 0.3 * obScale(o), o.z); }, () => out() && !near(S.view) && !!obNow(), 1);
function syncLabels() { setLabel(lbA, azL(), ''); setLabel(lbE, S.sys === 'ils' ? 'Glide path mast' : 'Elevation antenna', ''); }

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['chase', 'Behind', 'Behind'], ['pilot', 'Pilot', 'Pilot'], ['side', 'Side', 'Side'], ['top', 'Map', 'Map'], ['sky', 'Satellites', 'Sats'], ['sta', 'Station', 'Station'], ['azv', 'Azimuth', 'Az'], ['elv', 'Elevation', 'El'], ['bzv', 'Back az', 'Back'], ['obv', '747-8', 'Jet'], ['van', 'Jammer', 'Van']];
const viewOk = v => (v === 'sky' || v === 'sta' ? S.sys === 'gls' : v === 'elv' || v === 'bzv' ? S.sys === 'mls' : v === 'azv' ? S.sys !== 'gls' : v === 'obv' ? S.ob !== 'none' : v === 'van' ? S.failE === 'jam' : true);
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
function phone() { return matchMedia('(max-width:820px)').matches; }
const apos = () => V(S.ac.x, Y(S.ac.ft), S.ac.z);
// Bildmitte und halbe Breite (km) für Übersicht, Seite und Karte
function box(v) {
  const a = S.ac, x = a.x, sd = APP().s;
  if (S.dome) return { x: 0, z: 0, y: 0.5, r: v === 'top' ? 46 : 38 };
  if (S.cov === 'gbas') return { x: 19, z: 0, y: v === 'side' ? 1.6 : 0.8, r: v === 'top' ? 24 : 21 };
  if (S.cov === 'mls') return { x: 18, z: 0, y: v === 'side' ? 3 : 1.6, r: v === 'top' ? 28 : 24 };
  if (S.cov === 'both') return { x: 9, z: 0, y: v === 'side' ? 3 : 1.6, r: v === 'top' ? 34 : 30 };
  if (S.cov === 'back') return { x: -8, z: 0, y: 1, r: v === 'top' ? 15 : 13 };
  if (S.scn === 'seg' || S.scn === 'curve') return v === 'side' ? { x: (LOC.x + x) / 2, z: a.z * 0.5, y: 0.4, r: clamp((x - LOC.x) * 0.66, 1.8, 13) } : { x: 7.6, z: -2.6, y: 0.4, r: 9.6 };
  if (S.scn === 'ils') return { x: (LOC.x + x) / 2, z: a.z * 0.5, y: 0.3, r: clamp((x - LOC.x) * 0.6, 2, 13) };
  if (S.scn === 'mis') return { x: (x + 0.8) / 2, z: 0, y: 0.3, r: clamp(Math.abs(x - 0.8) * 0.75, 2.6, 7.5) };
  if (S.all) return S.app === 'D' ? { x: clamp((x + 1.5) / 2, -5, 1), z: 0, y: 0.3, r: clamp(Math.abs(x) * 0.62, 3, 9) } : { x: clamp((x - 1) / 2, -0.5, 6), z: 0, y: 0.3, r: clamp(x * 0.62, 3, 9) };
  if (S.scn === 'probe') { if (v === 'side') return { x: (MEL.x + x) / 2, z: 0, y: Math.max(0.12, Y(a.ft - THR_FT) * 0.55), r: clamp((x - MEL.x) * 0.72, 1.2, 14) }; return { x: (LOC.x + x) / 2, z: a.z * 0.42, y: 0.2, r: clamp((x - LOC.x) * 0.66, 2, 18) }; }
  if (v === 'side') return { x: (GS.x * sd + x) / 2 + 0.1, z: 0, y: clamp(Y(a.ft - THR_FT) * 0.62, 0.05, 0.7), r: clamp(Math.abs(x - GS.x * sd) * 0.72, 1, 14) };
  return { x: (LOC.x * sd + x) / 2, z: a.z * 0.35, y: 0.25, r: clamp(Math.abs(x - LOC.x * sd) * 0.56, 1.8, 12) };
}
function anchor(v) {
  if (v === 'chase' || inCab(v)) return apos(); if (v === 'sky') return V(0.5, THR_EL + 3.6, 0); if (v === 'sta') return V(-0.355, THR_EL + 0.004, 0.255); if (v === 'azv') return AZP.clone(); if (v === 'elv') return ELP.clone(); if (v === 'bzv') return BZP.clone(); if (v === 'van') return up(VAN, 0.001);
  if (v === 'obv') { const o = obNow(); return o ? V(o.x, THR_EL, o.z) : AZP.clone(); } const b = box(v); return V(b.x, THR_EL + b.y, b.z);
}
// Was im Bild sein muss: Flugzeug und Anlage, bei Abdeckungen die Eckpunkte
function mustSee(id) {
  const H = h => THR_EL + h, w = (x0, r, d, h) => V(x0 + r * Math.cos(d * DEG), H(h), -r * Math.sin(d * DEG)), L = [];
  if (S.dome) for (let d = 0; d < 360; d += 30) L.push(w(GCEN.x, DMAX, d, 0.9));
  if (S.cov === 'gbas') { L.push(V(LOC.x, H(0), 0)); for (const s of [-1, 1]) L.push(w(THR27.x, N20, 10 * s, 0.3), w(THR27.x, N20, 10 * s, 3), w(THR27.x, N15, 35 * s, 0.3), w(THR27.x, N15, 35 * s, 3)); }
  if (S.cov === 'mls' || S.cov === 'both') { L.push(w(MAZ.x, N20 + 2.5, 0, 0), w(MAZ.x, N20 + 2.5, 0, 6)); for (const s of [-1, 1]) L.push(w(MAZ.x, N20 + 2.5, 40 * s, 0), w(MAZ.x, N20 + 2.5, 40 * s, 6)); }
  if (S.cov === 'back' || S.cov === 'both') for (const s of [-1, 1]) L.push(w(MBZ.x, 10 * NMK, 180 - 20 * s, 0), w(MBZ.x, 10 * NMK, 180 - 20 * s, 3));
  if (S.cov !== 'none') L.push(V(LOC.x, H(0), 0));
  const a = apos(); if (id === 'sky') { SATG.forEach((g, i) => { if (g.visible || !(S.off & (1 << i))) L.push(g.position.clone()); }); L.push(up(GHUT, 0)); if (S.rays !== 'sta') L.push(a); return L; }
  if (S.cov !== 'none' || S.dome) { if (Math.abs(a.x) < 45) L.push(a); return L; }
  L.push(a); if (S.scn === 'mis') { L.push(up(MBZ, 0)); return L; }
  L.push(V((id === 'side' && !gl() ? MEL.x : LOC.x) * (S.sys === 'gls' ? APP().s : 1), H(0), 0)); if (S.all && S.app !== 'D') L.push(V(-5, H(0.3), 0)); return L;
}
// Höhe der Kamera, aus der kein Berg vor der Station steht
function skyY(p) { let y = 1.5; for (; y < 9; y += 0.5) { let ok = true; for (let u = 0; u < 0.95 && ok; u += 0.03) if (hAt(lerp(p.x, 0, u), lerp(p.z, 0.2, u)) + 0.08 > THR_EL + lerp(y, 0.05, u)) ok = false; if (ok) break; } return THR_EL + y; }
const fitCam = new T.PerspectiveCamera();
// Verschiebt und vergrössert den Ausschnitt, bis alles in der freien Fläche neben Anzeigen und Ansichtsleiste liegt
function fit(c, id) {
  const w = stage.clientWidth, h = stage.clientHeight, ph = phone(), P = mustSee(id), ins = S.inst && !S.quiz ? $('#inst') : null, ih = ins && !ins.hidden ? ins.offsetTop + ins.offsetHeight : 40, sb = $('#camSeg'), bot = h - (sb.offsetHeight || 50) - (ph ? 62 : 44);
  let top = ih + 40, le = ph ? 34 : 60; const ri = w - (ph ? 46 : 74); if (bot - top < h * 0.3) top = bot - h * 0.3;
  fitCam.fov = camera.fov; fitCam.aspect = w / h; fitCam.near = 0.01; fitCam.far = 500; fitCam.updateProjectionMatrix();
  const d0 = c.p.distanceTo(c.t);
  for (let k = 0; k < 7; k++) {
    fitCam.position.copy(c.p); fitCam.up.set(0, 1, 0); fitCam.lookAt(c.t); fitCam.updateMatrixWorld(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of P) { const v = q.clone().project(fitCam); if (v.z > 1) { x0 = -w; x1 = 2 * w; continue; } const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const s = clamp(Math.max((x1 - x0) / (ri - le), (y1 - y0) / (bot - top)), 0.75, 1.6), d = c.p.clone().sub(c.t); if (id !== 'sky') c.p.copy(c.t).addScaledVector(d, Math.max(s, d0 * 0.8 / d.length()));
    if (id === 'sky') { const z = d.length() * PX.k; c.p.copy(c.t).addScaledVector(d, clamp(s, 0.8, 1.6)); c.p.y = skyY(c.p); const dx = ((x0 + x1) / 2 - (le + ri) / 2) * z; c.p.x += dx; c.t.x += dx; c.t.y += ((top + bot) / 2 - (y0 + y1) / 2) * z; continue; }   // flach von unten, damit die Satelliten vor dem Himmel stehen
    const e = fitCam.matrixWorld.elements, z = d.length() * PX.k, dx = ((x0 + x1) / 2 - (le + ri) / 2) * z, dy = ((y0 + y1) / 2 - (top + bot) / 2) * z, o = V(e[0], e[1], e[2]).multiplyScalar(dx).addScaledVector(V(e[4], e[5], e[6]), -dy); c.p.add(o); c.t.add(o);
  }
  return c;
}
function camPose(id) { return id === 'chase' || inCab(id) || near(id) || id === 'obv' ? camPose0(id) : fit(camPose0(id), id); }
function camPose0(id) {
  const as = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.15 : 1, 1.25 / as), a = S.ac, t = anchor(id), q = (tx, ty, tz, px, py, pz) => ({ t: t.clone().add(V(tx, ty, tz)), p: t.clone().add(V(tx + (px - tx) * f, ty + (py - ty) * f, tz + (pz - tz) * f)) });
  if (id === 'chase') { const d = dirT(a.trk), n = dirT(a.trk + 90), tr = S.trace, b = (tr ? 0.32 : 0.17) * f; return { t: t.clone().add(V(d.x * (tr ? 0.05 : 0.3) - (tr ? n.x * 0.045 : 0), tr ? 0.045 : 0.004, d.z * (tr ? 0.05 : 0.3) - (tr ? n.z * 0.045 : 0))), p: t.clone().add(V(-d.x * b + n.x * b * (tr ? 0.5 : 0.3), 0.05 * f, -d.z * b + n.z * b * (tr ? 0.5 : 0.3))) }; }
  if (inCab(id)) { const d = dirT(a.trk), hx = TYPES.a321.len * 0.46, gd = a.ph === 'roll', e = V(a.x + d.x * hx, Y(a.ft) + (gd ? TYPES.a321.gh * 1.2 : 0.004), a.z + d.z * hx), dn = a.ph === 'ga' ? 1 : gd ? 1 : a.nm < 8 && a.ft - THR_FT < 2600 ? clamp(4.6 - Math.abs(a.nm) * 0.1, 2, 5) : 2.5; return { p: e, t: e.clone().add(V(d.x * 2, -2 * Math.tan(dn * DEG), d.z * 2)) }; }
  if (id === 'sky') { const r = 9.2 * f; return { t, p: t.clone().add(V(0.3, 0.1, 0.95).normalize().multiplyScalar(r * 2.35)) }; }
  if (id === 'sta') return q(0.034, 0.002, 0.01, -0.088, 0.006, 0.096); if (id === 'azv') return S.sys === 'ils' ? q(0.045, 0, 0, -0.048, 0.043, 0.052) : S.sys === 'gls' ? q(0.25, 0, 0.02, -0.1, 0.05, 0.06) : q(0, 0.002, -0.0035, 0.012, 0.0055, 0.0165); if (id === 'elv') return q(-0.0005, 0.0012, -0.002, 0.0085, 0.0045, 0.0125); if (id === 'bzv') return q(0, 0.0008, 0, -0.011, 0.0055, 0.0125); if (id === 'van') return q(0, 0, 0, 0.012, 0.006, 0.016);
  if (id === 'obv') { const r = Math.max(0.17, TYPES.b747.len * 2.6) * f; return { t: t.clone().add(V(-0.06, 0.004, 0.02)), p: t.clone().add(V(-0.72, 0.42, 0.72).normalize().multiplyScalar(r * 1.75)) }; }
  const r = box(id).r * f;
  if (id === 'side') return { t, p: V(t.x + r * 0.08, t.y + r * 0.2, t.z - r * 2.05 * APP().s) };
  if (id === 'top') return { t, p: t.clone().add(V(0, r * 2.2, 0.02)) };
  if (S.scn === 'mis') return { t, p: t.clone().add(V(-0.6, 0.42, 0.7).normalize().multiplyScalar(r * 2.3)) };
  return { t, p: t.clone().add(V(0.42 * APP().s, 0.55, 0.72).normalize().multiplyScalar(r * 2.3)) };
}
let userCam = false, fitK = '', tw = null, lastAnchor = null, lastTrk = 0, lastR = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const boxR = v => (v === 'over' || v === 'side' || v === 'top' ? box(v).r : 1);
const fitKey = () => stage.clientWidth + 'x' + stage.clientHeight + ',' + ($('#inst').hidden ? 0 : $('#inst').offsetHeight);
function go(id, instant) {
  if (!viewOk(id) && !(id === 'azv')) id = 'over';
  S.view = id; userCam = false; receive(-1); drawInst(); fitK = fitKey(); controls.enabled = !inCab(id); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => { b.hidden = !viewOk(b.dataset.v); b.setAttribute('aria-pressed', b.dataset.v === id); }); showBtn(id); lastAnchor = anchor(id); lastTrk = S.ac.trk; lastR = boxR(id); camera.up.set(0, 1, 0); if (LES) LES.refresh();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (!inCab(id)) controls.update(); tw = null; dirty = true; visibility(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 }; visibility(); changed();
}
function followCam() {
  const an = anchor(S.view);
  if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastTrk = S.ac.trk; lastR = boxR(S.view); return; }
  if (inCab(S.view)) { const c = camPose0(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); camera.rotateZ(-S.ac.bank * DEG); lastAnchor = an; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 1.6) { go(S.view); return; } camera.position.add(d); controls.target.add(d);
  if (S.view === 'chase') { const dh = w180(S.ac.trk - lastTrk) * DEG; lastTrk = S.ac.trk; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); }
  const r = boxR(S.view), k = r / (lastR || r); lastR = r; if (Math.abs(k - 1) > 1e-6) camera.position.sub(controls.target).multiplyScalar(k).add(controls.target);   // Ausschnitt wächst mit, der gewählte Zoom bleibt
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const TITLE = () => (S.scn === 'probe' ? 'Test point' : S.scn === 'seg' ? 'MLS segmented approach' : S.scn === 'curve' ? 'MLS curved approach' : S.scn === 'mis' ? 'MLS, missed approach' : S.sys === 'gls' ? APP().n : S.sys === 'mls' ? 'MLS approach 27' : 'ILS approach 27');
const PHN = { in: 'level', gp: 'final approach', flare: 'flare', roll: 'landing roll', ga: 'go-around', probe: 'held in place' };
function hudHtml() {
  const a = S.ac, agl = a.ft - THR_FT; let h = a.nm > 0.02 ? row('To threshold', a.nm.toFixed(1) + ' NM') : ''; h += row('Height', fmt(agl < 200 ? agl : Math.round(agl / 10) * 10) + ' ft');
  if (isFlight()) h += row('Phase', PHN[a.ph], a.ph === 'ga' ? 'bad' : 'ok', 1);
  if (gl() && RX.gls) { const G = RX.gls.G; if (!jam()) h += row('Satellites', String(S.cor ? G.used.length : usedSats(envG(), false).length), G.used.length < 5 ? 'bad' : 'ok'); if (S.aux === 'err' && S.view !== 'sky' || S.trace) h += row('Position error', mTxt(S.cor ? G.cor : G.raw), S.cor ? 'ok' : 'bad', 1); }
  if (S.sys === 'ils' && S.ob !== 'none') h += row('Largest bend', bendMax.toFixed(0) + ' µA', 'bad');
  if (S.sys === 'ils' && S.snow) h += row('Glide path', ILSR.gsAngle(ilsEnv()).toFixed(2) + '°', 'bad');
  return h;
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k !== key) { callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; } const f = $('#inst'), y = f.hidden ? 8 : f.offsetTop + f.offsetHeight + 8; if (callEl._y !== y) { callEl._y = y; callEl.style.top = y + 'px'; } }
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

/* ---------- Menüs ---------- */
$('#satPick').innerHTML = SATS.map((s, i) => `<button type="button" data-i="${i}">${s.n}</button>`).join(''); $('#badSel').innerHTML = '<option value="-1">none</option>' + SATS.map((s, i) => `<option value="${i}">${s.n}</option>`).join('');
const on = (sel, f) => $$(sel).forEach(b => b.addEventListener('click', () => { f(b.dataset); S.play = true; syncUi(); }));
on('#appSeg [data-a]', d => act('app:' + d.a)); on('#raySeg [data-r]', d => { S.rays = d.r; }); on('#ionSeg [data-i]', d => { S.iono = d.i; }); on('#auxSeg [data-x]', d => { S.aux = d.x; }); on('#satPick [data-i]', d => { S.off ^= 1 << +d.i; });
$('#badSel').addEventListener('change', e => { S.bad = +e.target.value; syncUi(); });
on('#scanSeg [data-s]', d => { S.scan = d.s; S.aux = 'tof'; if (d.s === 'bz' && S.scn !== 'mis') act('scn:mis|from:ga,-6|view:over'); else if (d.s !== 'bz' && S.scn === 'mis') act('scn:probe|view:over'); });
on('#flSeg [data-f]', d => { S.scan = d.f === 'mis' ? 'bz' : S.scan === 'bz' ? 'both' : S.scan; S.rate = d.f === 'line' ? 2 : 4; act('scn:' + d.f + (d.f === 'mis' ? '|from:ga,-6' : '') + '|view:' + (d.f === 'seg' || d.f === 'curve' ? 'top' : 'over')); });
on('#slowSeg [data-w]', d => { S.slow = +d.w; }); on('#selSeg [data-e]', d => { S.sel = +d.e; if (isFlight()) act('scn:' + S.scn); });
on('#cmpSeg [data-s]', d => { S.scan = 'both'; act('sys:' + d.s + '|view:' + (S.view === 'obv' && S.ob !== 'none' ? 'obv' : near(S.view) ? 'over' : S.view)); });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); if (!isFlight()) startAt('go', 0); acUpdate(); changed(); syncUi(); });
sl('#azSl', v => { S.paz = v; toProbe(); }); sl('#elSl', v => { S.pel = v; toProbe(); }); sl('#nmSl', v => { S.pnm = v; toProbe(); }); sl('#snSl', v => { S.snow = v / 100; }); sl('#obSl', v => { S.s = v / 100; });
function toProbe() { if (S.scn !== 'probe') { S.scn = 'probe'; if (S.scan === 'bz') S.scan = 'both'; startAt('go', 0); go('over'); } }
const SW = [['#corBtn', 'cor'], ['#trcBtn', 'trace'], ['#gcovBtn', 'cov', v => (v ? 'gbas' : 'none')], ['#mcovBtn', 'cov', v => (v ? 'both' : 'none')], ['#dmeBtn', 'dme'], ['#obBtn', 'ob', v => (v ? 'b747' : 'none')], ['#lowBtn', 'low']];
for (const [id, k, f] of SW) $(id).addEventListener('change', e => { S[k] = f ? f(e.target.checked) : e.target.checked; if (id === '#dmeBtn' && !S.dme && (S.scn === 'seg' || S.scn === 'curve')) act('scn:line'); if (k === 'cov') go(near(S.view) || inCab(S.view) || S.view === 'chase' ? 'over' : S.view); if (k === 'ob') go(S.ob === 'none' ? 'over' : 'obv'); if (k === 'trace' && S.trace) go('chase'); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', RATES = [1, 2, 4, 6, 12];
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
const openTool = (o, v) => { Object.assign(S, DEF, o); startAt('go', 0); go(v); syncUi(); };
const TOOL = { gbas: () => openTool({ scn: 'line', sys: 'gls', nm: 7, rays: 'both', aux: 'err', rate: 1 }, 'sky'), mls: () => openTool({ scn: 'probe', sys: 'mls', paz: 8, pel: 3, pnm: 5, scan: 'both', aux: 'tof' }, 'over'), compare: () => openTool({ scn: 'line', sys: 'ils', nm: 5, ob: 'b747', s: 0.65, aux: 'cmp', scan: 'both', vdb: true, rays: 'ac', rate: 2 }, 'obv') };
const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
const offTxt = e => (e ? mTxt(e) + ' off' : 'no position');
function resTables() {
  if (tab0 === 'gbas' && RX.gls) { const q = RX.gls, G = q.G; setOut('#gbTbl', tr('GPS alone', offTxt(G.raw), 'n') + tr('With corrections', offTxt(G.cor), 'y') + tr('Vertical protection level', G.vpl > 90 ? 'none' : G.vpl.toFixed(1) + ' m of ' + q.VAL.toFixed(0) + ' m', G.vpl > q.VAL ? 'n' : 'y') + tr('Guidance', q.flag ? 'flag: ' + q.why : 'valid', q.flag ? 'n' : 'y') + tr('Channel', chan(VDBF, APP().rpds).toLocaleString('en-US'))); }
  if (tab0 === 'mls' && RX.mls) { const q = RX.mls, u = (k, th) => (Math.round(tGap(k, th) / 5) * 5).toLocaleString('en-US') + ' µs'; setOut('#mlTbl', (q.back ? tr('Back azimuth', side(q.bz) + ' · ' + u('bz', -q.bz)) : tr('Azimuth', side(q.az) + ' · ' + u('az', -q.az)) + tr('Elevation', q.el.toFixed(1) + '° · ' + u('el', q.el))) + tr('DME/P', S.dme ? q.dme.toFixed(2) + ' NM' : 'off') + tr('Guidance', q.flag ? 'flag: ' + q.why : 'valid', q.flag ? 'n' : 'y')); }
  if (tab0 === 'compare') { const g = ILSR.gsAngle(ilsEnv()); setOut('#cmpTbl', tr('ILS course error', S.ob === 'none' ? 'none' : bendMax.toFixed(0) + ' µA', S.ob === 'none' ? 'y' : 'n') + tr('ILS glide path', g.toFixed(2) + '°', S.snow ? 'n' : 'y') + tr('MLS and GLS', 'unchanged', 'y')); }
}
function syncUi() {
  flight(); acUpdate(); const pr = (s, f) => $$(s).forEach(b => b.setAttribute('aria-pressed', !!f(b.dataset)));
  pr('#appSeg [data-a]', d => d.a === S.app); pr('#raySeg [data-r]', d => d.r === S.rays); pr('#ionSeg [data-i]', d => d.i === S.iono); pr('#auxSeg [data-x]', d => d.x === S.aux); pr('#satPick [data-i]', d => !(S.off & (1 << +d.i))); pr('#scanSeg [data-s]', d => d.s === S.scan); pr('#flSeg [data-f]', d => d.f === S.scn); pr('#slowSeg [data-w]', d => +d.w === S.slow); pr('#selSeg [data-e]', d => +d.e === S.sel); pr('#cmpSeg [data-s]', d => d.s === S.sys); pr('#camSeg [data-v]', d => d.v === S.view);
  $('#badSel').value = S.bad; $('#azSl').value = S.paz; setOut('#azOut', S.paz ? Math.abs(S.paz).toFixed(0) + '° ' + (S.paz > 0 ? 'right' : 'left') : 'on the centre line'); $('#elSl').value = S.pel; setOut('#elOut', S.pel.toFixed(1) + '°'); $('#nmSl').value = S.pnm; setOut('#nmOut', S.pnm.toFixed(1) + ' NM'); $('#snSl').value = S.snow * 100; setOut('#snOut', S.snow ? fmt(S.snow * 100) + ' cm' : 'none'); $('#obSl').value = S.s * 100; setOut('#obOut', S.s < 0.36 ? 'on the runway' : S.s < 0.7 ? 'turning off' : S.s < 0.95 ? 'on the exit' : 'clear of the runway'); $('#obRow').hidden = S.ob === 'none';
  $$('#camSeg [data-v]').forEach(b => { b.hidden = !viewOk(b.dataset.v); });
  for (const [id, k] of SW) $(id).checked = k === 'cov' ? S.cov !== 'none' : k === 'ob' ? S.ob !== 'none' : !!S[k];
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#rateBtn').hidden = !isFlight(); setOut('#rateBtn', '×' + S.rate); setOut('#hudT', TITLE());
  receive(-1); if (S.sys === 'ils' || S.aux === 'cmp') drawCmp(); resTables(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } visibility(); changed();
}
function visibility() {
  const it = []; if (S.ac && out()) {
    if (gl()) { if (S.rays !== 'none' && (far() || S.view === 'sta')) it.push([COL.raw, 'Satellite signals']); if (S.bad >= 0) it.push([COL.bad, 'Faulty satellite']); if (S.vdb && far()) it.push([COL.gb, 'Corrections by VHF']); if (S.tun && far()) it.push([COL.path, 'Approach path from data']); if (S.trace) it.push([COL.raw, 'GPS only, error ×10'], ['#22c55e', 'With GBAS, error ×10']); }
    if (ml()) { if (S.scan === 'az' || S.scan === 'both') it.push([COL.az, 'Azimuth beam']); if (S.scan === 'el' || S.scan === 'both') it.push([COL.el, 'Elevation beam']); if (S.scan === 'bz') it.push([COL.bz, 'Back azimuth beam']); if (S.ob !== 'none') it.push([COL.bad, 'Reflection']); }
    if (S.sys === 'ils') { if (far()) it.push([COL.c90, '90 Hz stronger'], [COL.c150, '150 Hz stronger']); if (S.ob !== 'none') it.push([COL.bad, 'Reflected wave']); }
  }
  const lg = $('#legend'); lg.hidden = !it.length || !!S.quiz; setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''));
}
function buildInfo() {
  $('#specs').innerHTML = [['GBAS data link', '108 to 118 MHz, VHF'], ['GLS channels', '20,001 to 39,999'], ['GBAS coverage', '20 NM ±10° · 15 NM ±35°'], ['Full scale at threshold', '105 m'], ['Full scale vertical', '0.25 × path angle'], ['CAT I vertical alert limit', '10 m'], ['MLS band', '5,031 to 5,091 MHz, SHF'], ['MLS channels', '200, 300 kHz apart'], ['MLS azimuth', '±40° · 20 NM'], ['MLS elevation', '0.9° to 15°'], ['Scan speed', '20,000° per second'], ['On the centre line', '6,800 µs'], ['Per degree', '100 µs'], ['DME/P', 'about ±30 m']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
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
function haze() { const k = S.cov !== 'none' || S.dome || S.view === 'sky' ? 0.004 : inCab(S.view) || S.view === 'chase' ? 0.02 : 0.013; scene.fog.density += (k - scene.fog.density) * 0.12; skyU.uHazeC.value.set(TH.fog); }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now) {
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    followCam(); if (tw) { camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; }
  } else { followCam(); if (!inCab(S.view)) controls.update(); }
  const g = hAt(camera.position.x, camera.position.z) + (near(S.view) ? 0.002 : 0.02); if (!inCab(S.view) && camera.position.y < g) camera.position.y = g;
  { const k = fitKey(); if (k !== fitK) { fitK = k; if (!userCam && !inCab(S.view)) { tw = null; go(S.view, true); } } }   // Bühne oder Anzeigen haben eine neue Grösse: Ausschnitt neu einpassen
  scaleAc(); placeAc(0); placeAntennas(); showSignals(); drawTrail(); CU.step(); TREES.step(camera.position, window.GM_STOP); waterU.uT.value = now / 1000; haze(); TRAILM.visible = far() && S.scn !== 'probe';
  { const fp = near(S.view) || S.view === 'obv' ? anchor(S.view) : OWN.position, nr = clamp(Math.min(camera.position.y - hAt(camera.position.x, camera.position.z), inCab(S.view) ? 9 : camera.position.distanceTo(fp)) * 0.05, 0.0009, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  syncLabels(); renderer.render(scene, camera); updLabels(); updCall(now); drawInst();
}
function tick(now) {
  if (!window.GM_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { advance(dt); placeAc(dt * S.rate); } else acUpdate(); receive(dt * (S.play ? S.rate : 1));
  if (S.play) spinFans(dt); render(now);
  if (now - lastUi > 150) { lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } if (LES && LES.current >= 0) lesAfter(); resTables(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; userCam = true; });
controls.maxDistance = 150; controls.minDistance = 0.008; camera.far = 500; camera.updateProjectionMatrix();
let tab0 = 'lessons';
flight(); acUpdate(); receive(-1); buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => {
  if (n !== 'practice') quizOff(); if (n === tab0) return; tab0 = n;
  if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (TOOL[n]) TOOL[n](); else if (LES && LES.current >= 0) setupLesson(LES.current); else openTool({ nm: 6, vdb: true, rays: 'ac' }, 'over');
  changed();
}, onLayout: resize });
if (LES.current < 0 && tab0 === 'lessons') { Object.assign(S, { nm: 6, vdb: true, rays: 'ac' }); startAt('go', 0); go('over', true); }
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
