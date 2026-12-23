// Start: Ablauf, Beschriftungen, Kameras, Werte oben rechts, Ansagen, Menüs «Signal» und «Errors», hell/dunkel, Grösse, Bildschleife.

/* ---------- Ablauf ---------- */
let callMsg = null, callT = 0, evK = '';
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 5000); }
function acUpdate() { S.t = isFlight() ? Math.max(0, S.t) : S.t; S.ac = place(S.scn, S, isFlight() ? S.t : 0); }
function events() {
  const k = S.scn + (RX.flag || (S.scn === 'radial' ? RX.c.to : '')); if (k === evK) return; const first = !evK || evK.slice(0, S.scn.length) !== S.scn; evK = k; if (first || S.quiz || S.meas) return;
  if (S.scn === 'radial') { if (RX.flag === 'cone') say('red', 'Cone of confusion', 'Flag: hold the heading'); else if (RX.c.to < 0) say('green', 'Station passage', 'FROM is steady'); }
  if (S.scn === 'fault' && RX.flag === 'off') say('red', 'Monitor', 'Station switched off');
  if (S.scn === 'low') { if (RX.flag === 'los') say('red', 'Line of sight', 'Mountain in the way'); else say('green', 'Line of sight', 'Signal is back'); }
}
function advance(dt) {
  const T1 = ENDT[S.scn]; if (S.t >= T1 && isFlight()) { S.end = (S.end || 0) + dt; if (S.end > 3) { evK = ''; restart(); go(S.view); } return; }
  S.t += dt * (isFlight() ? S.rate : 1); acUpdate();
}

/* ---------- Beschriftungen im Bild ---------- */
const nah = () => S.view === 'stn', out = () => !inCab(S.view), far = () => out() && !nah() && S.view !== 'obv', hid = () => acHidden();
const SP = (x, y, z) => V(STN.x + x / 1000, G0Y + y / 1000, STN.z + z / 1000), WP3 = (t, r) => { const d = dirT(t); return V(STN.x + d.x * r, VY + 0.004 + r * FTILT, STN.z + d.z * r); };
const lbA = label('A321neo', '', '#d6246e', () => OWN.position.clone().add(V(0, 0.2 * TYPES[S.ac.ty].len * OWN.scale.x, 0)), () => far() && S.view !== 'chase' && !hid(), 1);
const lbS = label('VOR WAL', '113.40 MHz', CREF, () => SP(0, 12, 0), () => out() && !nah() && !(S.scn === 'vot'), 2);
label('VOR test signal', 'same phase everywhere', CREF, () => SP(0, 12, 0), () => far() && S.scn === 'vot', 2);
label('Wind turbine', '', CBAD, () => V(WTG.position.x, WTG.position.y + 0.19, WTG.position.z), () => out() && !nah() && S.obst === 'turbine', 2);
label('Hangars', '', CBAD, () => V(OBST.hangar.x, FLOOR + 0.02, OBST.hangar.z), () => out() && !nah() && S.obst === 'hangar', 2);
label('North', 'radial 360', '#64748b', () => FP3(0, 11), () => far() && S.rad && !S.north && !S.vot && S.view !== 'side', 3);
for (const r of [90, 180, 270]) label(r3(r), '', '#64748b', () => FP3(r, 11), () => far() && S.rad && !S.vot && !S.crs && S.view !== 'side', 4);
label('Magnetic north', 'radial 360', '#64748b', () => FP3(0, 10), () => far() && S.north, 1); label('True north', '', CBAD, () => FP3(-VAR, 7), () => far() && S.north, 2);
const lbC = label('Selected course', '', '#d946ef', () => FP3(S.obs, S.view === 'side' ? 7 : 9), () => far() && S.crs && !S.quiz && !(S.meas && !S.meas.done), 2);
label('30 % depth', 'strong side', CVAR, () => { const w = WT / DEG + VAR, d = dirT(w), q = BODYR * 0.86; return V(STN.x + d.x * q, VY + 1.2, STN.z + d.z * q); }, () => far() && S.body && S.type === 'cvor', 2);
label('Cone', '50° to each side', CBAD, () => V(STN.x, VY + CONEH * 0.96, STN.z), () => far() && S.cone, 2); label('40°', '', CBAD, () => { const r = S.view === 'side' ? 3.1 : 2.4; return V(STN.x - r, VY + r * Math.tan(CONE * DEG), STN.z); }, () => far() && S.cone, 3);
const cvS = () => nah() && S.type === 'cvor', dvS = () => nah() && S.type === 'dvor';
label('Rotating field', 'antenna under the cover', CVAR, () => SP(0, 9, 0), () => cvS(), 1); label('Counterpoise', 'metal disc', '#64748b', () => SP(5, 3.4, 3), () => cvS(), 3); label('Counterpoise', '30 m metal grid', '#64748b', () => SP(-11, DH + 0.2, 8), () => dvS() && !S.waves, 3);
label('48 antennas', 'circle of 13.5 m', '#64748b', () => SP(-S.dia / 2 * 0.7, DH + 1.8, -S.dia / 2 * 0.7), () => dvS() && !gU.visible, 2);
label('Upper sideband', 'variable', CGRN, () => { const p = gU.position; return SP(p.x, DH + 2.2, p.z); }, () => dvS() && gU.visible, 1); label('Lower sideband', 'opposite', '#a855f7', () => { const p = gL.position; return SP(p.x, DH + 2.2, p.z); }, () => dvS() && gL.visible, 3);
label('Central antenna', 'reference', CREF, () => SP(0, DH + 2.2, 0), () => dvS(), 2); label('Monitor antenna', '', '#16a34a', () => SP(58, 5.4, 55), () => nah(), 3);
function syncLabels() { const n = TYPES[S.ac.ty].n; if (lbA._t !== n) { lbA._t = n; setLabel(lbA, n, ''); } const c = r3(S.obs) + '°'; if (lbC._t !== c) { lbC._t = c; setLabel(lbC, S.meas ? 'Your bearing' : 'Selected course', c); } const s = S.type; if (lbS._t !== s) { lbS._t = s; setLabel(lbS, 'VOR WAL', s === 'dvor' ? 'Doppler VOR' : '113.40 MHz'); } }

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['chase', 'Behind', 'Behind'], ['pilot', 'Pilot', 'Pilot'], ['side', 'Side', 'Side'], ['top', 'Map', 'Map'], ['stn', 'Station', 'Station'], ['obv', 'Echo', 'Echo']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches, apos = () => V(S.ac.x, Y(S.ac.ft), S.ac.z);
// Punkte, die in Übersicht, Seite und Karte zu sehen sein müssen: Station und Flugzeug (oder der ganze Kreis)
function box(v) {
  const a = S.ac, R = hDist(a);
  if (S.scn === 'vot') return { x: (STN.x + a.x) / 2 - 0.1, z: -0.2, y: 0, r: Math.max(0.75, Math.abs(a.x - STN.x) * 0.72) };
  if (S.scn === 'orbit' || S.meas) { const r = S.meas ? 14.5 : S.onm * NMK; return { x: STN.x, z: STN.z, y: v === 'side' ? 1 : 0.6, r: r * (v === 'top' ? 1.18 : 1.05) }; }
  if (S.scn === 'low') return { x: (STN.x + a.x) / 2, z: (STN.z + a.z) / 2 + 0.6, y: 0.8, r: Math.max(8, R * 0.62) };
  if (S.scn === 'radial') return S.cone ? { x: STN.x, z: STN.z, y: 1.55, r: v === 'side' ? 5.4 : 6 } : { x: STN.x, z: STN.z, y: 0.8, r: 9 };
  if (S.body) return { x: STN.x + (a.x - STN.x) * 0.3, z: STN.z + (a.z - STN.z) * 0.3, y: 0.9, r: 7.2 };
  if (S.north) { const x1 = Math.max(a.x, STN.x + 0.5); return { x: (STN.x + x1) / 2, z: STN.z - 4.6, y: 0.4, r: Math.max(6.6, (x1 - STN.x) * 0.68) }; }
  const r = clamp(R * 0.72, 3.2, 12); return { x: (STN.x + a.x) / 2, z: (STN.z + a.z) / 2, y: v === 'side' ? 0.9 : 0.5, r };
}
const obP = () => { const o = OBST[S.obst] || OBST.turbine; return V((o.x + STN.x) / 2, THR_EL + 0.05, (o.z + STN.z) / 2); };
function anchor(v) { if (v === 'chase' || inCab(v)) return apos(); if (v === 'stn') return V(STN.x, G0Y + 0.004, STN.z); if (v === 'obv') return obP(); const b = box(v); return V(b.x, THR_EL + b.y, b.z); }
// Anzeigen links und Karte rechts verdecken einen Teil: das Bild rückt in die freie Fläche (nach unten, bei zwei Anzeigen auch nach rechts)
function frameC(c, id) {
  const h = stage.clientHeight, ph = phone(), hud = $('#hud'), hw = !ph && hud && hud.offsetParent ? hud.offsetWidth + 16 : 0, inst = S.inst && !S.quiz && !S.meas, two = inst && auxOn(), k = c.p.distanceTo(c.t) * PX.k;
  const dx = clamp((two ? (ph ? 40 : 300) : 0) - hw, -260, 260) * 0.34, dy = !inst ? 0 : h * (two ? (ph ? 0.15 : 0.08) : ph ? 0.09 : 0.06), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize();
  const up = rt.clone().cross(fw), sh = rt.multiplyScalar(-dx * k).addScaledVector(up, dy * k); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
function camPose(id) { return id === 'chase' || inCab(id) ? camPose0(id) : frameC(camPose0(id), id); }
function camPose0(id) {
  const as = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.15 : 1, 1.25 / as), a = S.ac, t = anchor(id);
  if (id === 'chase') { const L = TYPES[a.ty].len, d = dirT(a.trk), n = dirT(a.trk + 90), b = L * 3.8 * f, g = a.gnd ? 0.004 : 0; return { t: t.clone().add(V(d.x * L * 6, g + L * 0.1, d.z * L * 6)), p: t.clone().add(V(-d.x * b + n.x * b * 0.3, g + L * 1.15 * f, -d.z * b + n.z * b * 0.3)) }; }
  if (inCab(id)) { const d = dirT(a.trk), hx = TYPES[a.ty].len * (a.ty === 'a321' ? 0.46 : 0.1), e = V(a.x + d.x * hx, Y(a.ft) + (a.gnd ? 0.0055 : 0.002), a.z + d.z * hx); return { p: e, t: e.clone().add(V(d.x * 2, -2 * Math.tan((a.gnd ? 1 : 4) * DEG), d.z * 2)) }; }
  if (id === 'stn') { const w = (S.waves ? 0.088 : S.type === 'dvor' ? 0.034 : 0.02) * f, q = V(-0.25, S.waves ? 0.75 : 0.42, 1).normalize(); return { t: V(STN.x, G0Y + (S.type === 'dvor' ? 0.003 : 0.0035), STN.z), p: V(STN.x, G0Y + 0.004, STN.z).add(q.multiplyScalar(w * 1.55)) }; }
  if (id === 'obv') { const o = OBST[S.obst] || OBST.turbine, L = Math.hypot(o.x - STN.x, o.z - STN.z); return { t, p: t.clone().add(V(0.85, 0.42, 0.75).normalize().multiplyScalar(L * 1.75 * f)) }; }
  const two = S.inst && !S.quiz && !S.meas && auxOn(), r = box(id).r * f * (two ? 1.32 : phone() ? 1.12 : 1);
  if (id === 'side') return { t, p: V(t.x - r * 0.1, t.y + r * 0.26, t.z + r * 2.2) };
  if (id === 'top') return { t, p: t.clone().add(V(0, r * 2.75, 0.02)) };
  if (S.scn === 'low') return { t, p: t.clone().add(V(0.75, 0.9, 0.3).normalize().multiplyScalar(r * 2.6)) };
  return { t, p: t.clone().add(V(0.12, S.scn === 'vot' ? 0.5 : 0.62, 0.85).normalize().multiplyScalar(r * 2.5)) };
}
let tw = null, lastAnchor = null, lastTrk = 0, lastR = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const boxR = v => (v === 'over' || v === 'side' || v === 'top' ? box(v).r : 1);
function go(id, instant) {
  if (id === 'obv' && S.obst === 'none') id = 'over'; S.view = id; controls.enabled = !inCab(id); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = anchor(id); lastTrk = S.ac.trk; lastR = boxR(id); camera.up.set(0, 1, 0); if (LES) LES.refresh();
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
const hudTab = $('#hudTab'), row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const TITLE = { orbit: 'Circle around the VOR', radial: 'Over the station', low: 'Along the mountains', prop: 'Radial 060 outbound', fault: 'Radial 060 outbound', probe: 'Held in place', vot: 'Receiver test' };
function hudHtml() {
  const a = S.ac, e = w180(RX.brg - RX.th), sig = !RX.flag || RX.flag === 'cone'; let h = '';
  if (S.vot) return row('Transmitted', 'radial 360') + row('Received', r3(RX.brg) + '°') + row('Display', RX.c.to > 0 ? 'TO' : 'FROM');
  h += row('True radial', r3(RX.th) + '°') + row('Measured', sig ? r3(RX.brg) + '°' : 'none', sig && Math.abs(e) < 1 ? 'ok' : 'bad');
  if (S.obst !== 'none' || S.rpm || S.fault || Math.abs(e) > 0.5) h += row('Error', sig ? (Math.abs(e) < 0.05 ? '0.0' : (e > 0 ? '+' : '−') + Math.abs(e).toFixed(1)) + '°' : 'flag', sig && Math.abs(e) < 1 ? 'ok' : 'bad');
  h += row('Distance', (hDist(a) / NMK).toFixed(1) + ' NM') + row('Altitude', fmt(a.ft) + ' ft'); if (S.cone || RX.el > 25) h += row('Elevation', Math.round(RX.el) + '°', RX.el > CONE ? 'bad' : 'ok'); if (S.rpm) h += row('Propeller', fmt(S.rpm) + ' RPM'); return h;
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k !== key) { callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; } const f = $('#inst'), y = f.hidden ? 8 : f.offsetTop + f.offsetHeight + 8; if (callEl._y !== y) { callEl._y = y; callEl.style.top = y + 'px'; } }
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

/* ---------- Menüs «Signal» und «Errors» ---------- */
const on = (sel, k) => $$(sel).forEach(b => b.addEventListener('click', () => act(k + ':' + b.dataset.x)));
on('#typeSeg button', 'type'); on('#typeSeg2 button', 'type'); on('#fldSeg button', 'fld'); on('#auxSeg button', 'aux'); on('#obsSeg button', 'obst');
$$('#caseSeg button').forEach(b => b.addEventListener('click', () => openCase(b.dataset.x)));
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); acUpdate(); placeAc(); receive(-1); syncUi(); });
sl('#brSl', v => { S.pbrg = v; }); sl('#nmSl', v => { S.pnm = v; }); sl('#ftSl', v => { S.pft = v; }); sl('#hdSl', v => { S.phdg = v; }); sl('#obSl', v => { S.obs = v; }); sl('#rpSl', v => { S.rpm = v; }); sl('#loSl', v => { S.losFt = v; });
for (const [id, k] of [['#bodyBtn', 'body'], ['#coneBtn', 'cone'], ['#crsBtn', 'crs'], ['#wavBtn', 'waves'], ['#monBtn', 'mon']]) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (k === 'waves' && S.waves) go('stn'); else if (S.view === 'stn' && k !== 'waves' && k !== 'mon') go('over'); if (k === 'mon') { evK = ''; restart(); } syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', RATES = [1, 2, 6, 12];
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length] || 1; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function openSignal() { Object.assign(S, DEF, { scn: 'probe', fld: 'both', crs: true }); restart(); go('over'); syncUi(); }
const CASES = { echo: { scn: 'orbit', obrg: 100, onm: 3, oft: 6000, obst: 'turbine', aux: 'err', fld: 'none' }, cone: { scn: 'radial', t0: 100, cone: true, obs: 110, fld: 'none', view: 'side' }, los: { scn: 'low', fld: 'los', obs: 250 }, prop: { scn: 'prop', rpm: 1810, obs: 60, fld: 'none', rate: 1, view: 'chase' }, fault: { scn: 'fault', fault: true, obs: 60, rate: 2 } };
let curCase = 'echo';
function openCase(k) { curCase = k; const c = CASES[k], ty = S.type; Object.assign(S, DEF, { type: ty }, c); evK = ''; restart(); go(c.view || 'over'); syncUi(); }
const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function tables() {
  if (S.scn === 'probe') { const d = S.type === 'dvor'; setOut('#sigTbl', tr('Phase of the AM tone', Math.round(RX.am) + '°') + tr('Phase of the FM tone', Math.round(RX.fm) + '°') + tr('AM minus FM = radial', RX.flag ? 'unusable' : r3(RX.brg) + '°', RX.flag ? 'n' : 'y') + tr('Reference is', d ? 'the AM tone' : 'the FM tone') + tr('Elevation', RX.el.toFixed(0) + '°' + (RX.el > CONE ? ', inside the cone' : ''), RX.el > CONE ? 'n' : '')); }
  const e = Math.abs(w180(RX.brg - RX.th)), L = { echo: () => tr('Largest error here', RX.eg ? echoMax(S.type, RX.eg).toFixed(2) + '°' : 'none') + tr('Other type', RX.eg ? echoMax(S.type === 'dvor' ? 'cvor' : 'dvor', RX.eg).toFixed(2) + '°' : 'none'), cone: () => tr('Elevation', Math.round(RX.el) + '°', RX.el > CONE ? 'n' : 'y') + tr('Radius of the cone', coneNm(S.ac.ft - THR_FT).toFixed(1) + ' NM') + tr('Display', RX.flag ? 'flag' : RX.c.to > 0 ? 'TO' : 'FROM'), los: () => tr('Station in sight', losOk(S.ac) ? 'yes' : 'no', losOk(S.ac) ? 'y' : 'n') + tr('Lowest usable altitude here', fmt(Math.ceil(losLow(S.ac) / FTK / 100) * 100) + ' ft'), prop: () => tr('Largest swing', '±' + propAmp(S.rpm).toFixed(1) + '°') + tr('Swings per second', Math.abs(S.rpm / 60 - RPS).toFixed(2)), fault: () => tr('Error', RX.flag ? 'no signal' : e.toFixed(1) + '°', e > 1 ? 'n' : 'y') + tr('Station', RX.flag ? 'switched off' : 'on the air') }[curCase]; if (tab0 === 'errors') setOut('#errTbl', L());
}
let uiK = '';
function syncUi() {
  acUpdate(); const pr = (s, v) => $$(s).forEach(b => b.setAttribute('aria-pressed', b.dataset.x === v));
  pr('#typeSeg button', S.type); pr('#typeSeg2 button', S.type); pr('#fldSeg button', S.fld); pr('#auxSeg button', S.aux); pr('#obsSeg button', S.obst); pr('#caseSeg button', curCase); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const rg = (id, o, v, t) => { $(id).value = v; setOut(o, t); }; rg('#brSl', '#brOut', S.pbrg, r3(S.pbrg) + '°'); rg('#nmSl', '#nmOut', S.pnm, S.pnm.toFixed(1) + ' NM'); rg('#ftSl', '#ftOut', S.pft, fmt(S.pft) + ' ft'); rg('#hdSl', '#hdOut', S.phdg, r3(S.phdg) + '°'); rg('#obSl', '#obOut', S.obs, r3(S.obs) + '°'); rg('#rpSl', '#rpOut', S.rpm, fmt(S.rpm) + ' RPM'); rg('#loSl', '#loOut', S.losFt, fmt(S.losFt) + ' ft');
  for (const [id, k] of [['#bodyBtn', 'body'], ['#coneBtn', 'cone'], ['#crsBtn', 'crs'], ['#wavBtn', 'waves'], ['#monBtn', 'mon']]) $(id).checked = !!S[k]; for (const c of Object.keys(CASES)) $$(`[data-case~="${c}"]`).forEach(e => { e.hidden = !e.dataset.case.split(' ').includes(curCase); });
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#rateBtn').hidden = !isFlight(); setOut('#rateBtn', '×' + S.rate); setOut('#hudT', TITLE[S.scn]);
  receive(-1); if (S.hold) setPhase(); tables(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } visibility(); changed();
}
function visibility() {
  $('#camSeg [data-v="obv"]').hidden = S.obst === 'none'; const it = [], hide = !!S.quiz || !!S.meas; if (S.ac && out() && !hide) {
    if (nah()) { if (S.waves && S.type === 'dvor') it.push([CGRN, 'Source approaching: higher'], [CVAR, 'Source receding: lower']); else if (S.waves) it.push([CVAR, 'Strong side, turning']); }
    else { if (S.fld === 'both' || S.fld === 'ref') it.push([CREF, 'Reference: everywhere at once']); if (S.fld === 'both' || S.fld === 'var') it.push([CVAR, 'Variable: turns ' + (S.type === 'dvor' ? 'anticlockwise' : 'clockwise')]); if (S.fld === 'phase') it.push(['linear-gradient(90deg,#ff5a5a,#5aff7a,#5a8cff,#ff5a5a)', 'Colour = phase difference']); if (S.fld === 'los') it.push([CGRN, 'Station in sight'], [CBAD, 'Hidden by terrain']); if (S.obst !== 'none') it.push([CBAD, 'Echo']); if (S.obst !== 'none' || S.rpm || S.fault) it.push(['#ff5fa2', 'Measured bearing, error ×5']); }
  }
  const lg = $('#legend'); lg.hidden = !it.length; setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''));
}
function buildInfo() {
  $('#specs').innerHTML = [['Band', '108.00 to 117.95 MHz'], ['Rotation', '30 per second'], ['Subcarrier', '9,960 Hz ± 480 Hz'], ['Depth of modulation', '30 %'], ['Conventional', 'reference FM, variable AM'], ['Doppler', 'reference AM, variable FM'], ['Doppler circle', '≈ 13.5 m, 48 antennas'], ['Full scale', '10° · 2° per dot'], ['Coverage in height', 'to 40° elevation'], ['Cone radius', '≈ height × 1.2'], ['Monitor limit', '1°'], ['Accuracy', '±5° (95 %)'], ['Range (NM)', '1.23 × (√h1 + √h2)'], ['Ident', '3 letters, 1,020 Hz']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true;
}
let rsT = 0; window.addEventListener('resize', () => { resize(); clearTimeout(rsT); rsT = setTimeout(() => go(S.view, true), 150); });
function changed() { dirty = true; }
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
function haze() { const k = inCab(S.view) || S.view === 'chase' ? 0.02 : S.view === 'top' ? 0.004 : 0.009; scene.fog.density += (k - scene.fog.density) * 0.12; skyU.uHazeC.value.set(TH.fog); }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now) {
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    followCam(); if (tw) { camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; }
  } else { followCam(); if (!inCab(S.view)) controls.update(); }
  const g = hAt(camera.position.x, camera.position.z) + (nah() || S.ac.gnd ? 0.0025 : 0.02); if (!inCab(S.view) && camera.position.y < g) camera.position.y = g;
  scaleAc(); placeAc(); showFields(); drawTrail(); drawLines(); CU.step(); TREES.step(camera.position, window.VOR_STOP); waterU.uT.value = now / 1000; haze();
  { const fp = nah() ? anchor('stn') : S.view === 'obv' ? anchor('obv') : OWN.position, nr = clamp(Math.min(camera.position.y - hAt(camera.position.x, camera.position.z), inCab(S.view) ? 9 : camera.position.distanceTo(fp)) * 0.05, 0.0005, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  syncLabels(); renderer.render(scene, camera); updLabels(); updCall(now); drawInst();
}
function tick(now) {
  if (!window.VOR_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { advance(dt); if (!S.hold) WT += dt * TAU / 6 * S.spin; spinFans(dt); } else acUpdate(); receive(dt); if (S.hold === 'var' && isFlight()) setPhase(); events(); placeStation(S.play ? dt : 0); render(now);
  if (now - lastUi > 150) { lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } if (LES && LES.current >= 0) lesAfter(); if (tab0 === 'errors' || tab0 === 'signal') tables(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 90; controls.minDistance = 0.008; camera.far = 400; camera.updateProjectionMatrix();
let tab0 = 'lessons';
acUpdate(); receive(-1); placeStation(0); buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => {
  if (n !== 'practice') quizOff(); if (n !== 'measure') measOff(); if (n === tab0) return; tab0 = n;
  if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (n === 'measure') measStart(); else if (n === 'signal') openSignal(); else if (n === 'errors') openCase('echo'); else if (LES && LES.current >= 0) setupLesson(LES.current); else { Object.assign(S, DEF); restart(); go('over'); syncUi(); }
  changed();
}, onLayout: resize });
if (LES.current < 0 && tab0 === 'lessons') { restart(); go('over', true); }
syncUi(); showScore(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
