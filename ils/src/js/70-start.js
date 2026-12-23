// Start: Flug oder Messpunkt abspielen, Beschriftungen, Kameras, Werte oben rechts, Ansagen, Menüs «Signal» und «Critical area»,
// hell/dunkel, Grösse, Bildschleife.

/* ---------- Ablauf ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 5000); }
function acUpdate() {
  if (S.scn === 'user') { S.ac = userAc(); return; }
  if (!isFlight()) { const p = probePos(), E = env(); if (S.ob !== 'none') E.ob = Object.assign({ id: S.ob }, obPos(S.at, S.s)); S.ac = { ...p, trk: 270, bank: 0, pitch: 3, kt: 0, vs: 0, ph: 'probe', nm: (p.x - THR27.x) / NMK, E }; return; }
  flight(); S.t = clamp(S.t, 0, flEnd()); S.ac = at(FL, S.t);
}
function events() { for (const e of FL.EV) if (e.t > S.evT && e.t <= S.t) say(e.c, e.s, e.b, 6000); S.evT = S.t; }
function advance(dt) {
  if (S.scn === 'user') { userStep(dt * S.rate); acUpdate(); return; } if (!isFlight()) { acUpdate(); return; }
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 3) { startAt(...S.from); go(S.view); } return; }
  S.hold = 0; S.t += dt * S.rate; acUpdate(); events();
}

/* ---------- Beschriftungen im Bild ---------- */
const near = v => v === 'locv' || v === 'gsv', out = () => !inCab(S.view), far = () => out() && !near(S.view) && S.view !== 'obv';
const GP = (r, el, z) => V(GS.x + r, THR_EL + r * Math.tan(el * DEG), z || 0), LP = (r, az) => V(LOC.x + r * Math.cos(az * DEG), THR_EL + 0.02 + r * LTILT, -r * Math.sin(az * DEG));
const ink = 'var(--ink)', fldL = () => (S.fld === 'loc' || S.fld === 'both') && S.ac.E.locOn, fldG = () => S.fld === 'gs' || S.fld === 'both', lobR = () => (S.lob === 'loc' ? 5 : 4), az0 = () => (S.lob !== 'none' ? 6 : S.view === 'chase' ? 3 : 14), rL = () => (S.lob !== 'none' ? 4.6 : clamp(S.ac.x - LOC.x, 5, 14) * 0.62);
label('A321neo', '', '#d6246e', () => OWN.position.clone().add(V(0, 0.022 * OWN.scale.x * 0.55, 0)), () => far() && S.view !== 'chase', 1);
label('Localizer', '109.50 MHz', C150, () => V(LOC.x, THR_EL + 0.006, 0), () => out() && S.view !== 'gsv', 3);
label('Glide path mast', '332.60 MHz', C90, () => V(GS.x, THR_EL + 0.0118, GS.z), () => out() && S.view !== 'locv', 3);
label('90 Hz', 'left', C90, () => LP(rL(), -az0()), () => far() && (fldL() && S.view !== 'side' || S.lob === 'loc'), 2);
label('150 Hz', 'right', C150, () => LP(rL(), az0()), () => far() && (fldL() && S.view !== 'side' || S.lob === 'loc'), 2);
label('90 Hz', 'above', C90, () => GP(clamp((S.ac.x - GS.x) * 0.7, 1.6, 7), 4.6), () => far() && fldG() && S.view === 'side' && S.cov !== 'gs', 2);
label('150 Hz', 'below', C150, () => GP(clamp((S.ac.x - GS.x) * 0.7, 1.6, 7), 1.4), () => far() && fldG() && S.view === 'side' && S.cov !== 'gs', 2);
label('CSB', 'carrier and tones', '#64748b', () => LP(4.6, 0).add(V(0, 0.45, 0)), () => far() && S.lob === 'locc', 2);
label('SBO +', '', '#16a34a', () => LP(3.4, 6), () => far() && S.lob === 'locc', 2);
label('SBO −', 'opposite phase', '#a855f7', () => LP(3.4, -6), () => far() && S.lob === 'locc', 2);
const lb3 = label('Glide path', '3°', '#64748b', () => (S.view === 'gsv' ? V(GS.x + 0.042, THR_EL + 0.0023, GS.z) : GP(clamp((S.ac.x - GS.x) * 0.45, 1.2, 4.5), gsAngle(S.ac.E))), () => (far() && (fldG() || S.lob[0] === 'g') && S.view === 'side') || (S.view === 'gsv' && S.wav !== 'none'), 2);
label('9° false', 'sides swapped', '#ff3b5c', () => GP(S.view === 'side' ? clamp((S.ac.x - GS.x) * 0.8, 1.6, 4.4) : 4, 9), () => far() && FALSM.visible && S.view === 'side', 2);
label('15° false', '', '#ff3b5c', () => GP(2.4, 15), () => far() && FALSM.visible && S.view === 'side', 3);
const lbO = label('747-8', '', '#ff4d6d', () => { const o = obNow(); return V(o.x, FLOOR + o.y + TYPES[o.id].len * 0.3 * obScale(o), o.z); }, () => out() && !near(S.view) && !!obNow(), 1);
label('Critical area', 'always free', '#e0263c', () => { const i = S.area === 'loc' ? 2 : 3, m = ZN[i]; return V(m.position.x + m.scale.x * 0.3, FLOOR, m.position.z + m.scale.z * 0.4); }, () => (S.view === 'obv' || far()) && (ZN[2].visible || ZN[3].visible), 2);
label('Sensitive area', '', '#b45309', () => V(ZN[0].position.x + ZN[0].scale.x * 0.2, FLOOR, ZN[0].position.z + ZN[0].scale.z * 0.45), () => (S.view === 'obv' || far()) && ZN[0].visible, 2);
label('25 NM', '±10°', '#64748b', () => LP(46.3, 0), () => far() && S.cov === 'loc', 2); label('17 NM', 'to 35°', '#64748b', () => LP(31.5, 26), () => far() && S.cov === 'loc', 2);
label('10 NM', '1.35° to 5.25°', '#64748b', () => GP(S.view === 'side' ? 15 : 13, 5.3, GS.z), () => far() && S.cov === 'gs', 2);
label('Upper antenna', 'SBO', '#16a34a', () => V(GS.x, THR_EL + 0.0020 * S.h1 + 0.0004, GS.z), () => S.view === 'gsv', 2); label('Lower antenna', 'CSB', '#0284c7', () => V(GS.x + 0.003, THR_EL + 0.001 * S.h1, GS.z), () => S.view === 'gsv', 3);
label('Mirror image', 'below ground', '#ff8a4a', () => V(GS.x + 0.002, THR_EL + 0.001 * (2 * S.snow - S.h1), GS.z), () => gsImg.visible, 2);
label('Monitor', '', '#16a34a', () => V(LOC.x + 0.075, THR_EL + 0.003, 0), () => S.view === 'locv' || S.view === 'obv', 3);
const OBN = { c172: 'Cessna 172', a321: 'Airbus A321neo', b747: '747-8' };
function syncLabels() { const o = obNow(); if (o) setLabel(lbO, OBN[o.id], ''); const g = gsAngle(S.ac.E), t = (Math.abs(g - 3) < 0.005 ? '3' : g.toFixed(1)) + '°'; if (lb3._t !== t) { lb3._t = t; setLabel(lb3, 'Glide path', t); } }

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['chase', 'Behind', 'Behind'], ['pilot', 'Pilot', 'Pilot'], ['side', 'Side', 'Side'], ['top', 'Map', 'Map'], ['locv', 'Localizer', 'LOC'], ['gsv', 'Mast', 'Mast'], ['obv', 'Disturber', 'Jet']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches;
const apos = () => V(S.ac.x, Y(S.ac.ft), S.ac.z);
// Bildmitte und halbe Breite (km) für Übersicht, Seite und Karte
function box(v) {
  const a = S.ac, x = a.x;
  if (S.cov === 'loc' && v !== 'side') return { x: LOC.x + 22.5, z: 0, y: 0.6, r: v === 'top' ? 25.5 : 22 }; if (S.cov === 'gs') return { x: GS.x + 8.5, z: 0, y: 0.7, r: v === 'side' ? 10.5 : 11 };
  if (S.lob[0] === 'l') return { x: 1.5, z: 0, y: 0.35, r: S.n < 6 ? 5 : 3.5 }; if (S.lob[0] === 'g') return { x: GS.x + 1.6, z: 0, y: 0.35, r: 2.3 };
  if (S.scn === 'back') return { x: (Math.min(x, LOC.x) + LOC.x) / 2, z: 0, y: 0.3, r: clamp((LOC.x - x) * 0.72, 1.6, 6.5) };
  if (S.scn === 'arc') return v === 'top' ? { x: LOC.x + 6.3, z: 0, y: 0.4, r: 10.6 } : { x: LOC.x + 7, z: a.z * 0.3, y: 0.5, r: 8 };
  if (S.scn === 'probe') { if (v === 'side') return { x: (GS.x + x) / 2, z: 0, y: Math.max(0.12, Y(a.ft - THR_FT) * 0.7), r: clamp((x - GS.x) * 0.72, 1.2, 9) }; if (S.pnm < 1) return { x: 0.1, z: 0, y: 0, r: 1.9 }; return { x: (LOC.x + x) / 2, z: a.z * 0.4, y: 0.2, r: clamp((x - LOC.x) * 0.66, 2, 13) }; }
  if (v === 'side') return { x: (GS.x + x) / 2 + 0.1, z: 0, y: clamp(Y(a.ft - THR_FT) * 0.62, 0.05, 0.7), r: clamp((x - GS.x) * 0.72, S.scn === 'above' ? 1.4 : 1, 14) };
  if (S.area === 'both' && S.ob === 'none') return { x: 0.05, z: 0, y: 0, r: 1.9 };
  if (S.at === 'dep' && S.ob !== 'none') return { x: -0.3, z: 0, y: 0.05, r: clamp((x + 1.6) * 0.62, 1.9, 5) };
  return { x: (LOC.x + Math.min(x, 20)) / 2, z: a.z * 0.35, y: 0.25, r: clamp((x - LOC.x) * 0.56, 1.8, 12) };
}
function anchor(v) {
  if (v === 'chase' || inCab(v)) return apos(); if (v === 'locv') return V(LOC.x, THR_EL, 0); if (v === 'gsv') return V(GS.x, THR_EL, GS.z);
  if (v === 'obv') { const o = obNow(); return o ? V(o.x, THR_EL + o.y, o.z) : V(S.at === 'gs' ? GS.x : LOC.x, THR_EL, 0); } const b = box(v); return V(b.x, THR_EL + b.y, b.z);
}
// Anzeigen links und Karte rechts verdecken einen Teil: das Bild rückt in die freie Fläche (nach unten, bei zwei Anzeigen auch nach rechts)
function frameC(c, id) {
  const w = stage.clientWidth, h = stage.clientHeight, ph = phone(), hud = $('#hud'), hw = !ph && hud && hud.offsetParent ? hud.offsetWidth + 16 : 0, inst = S.inst && !S.quiz && !near(id), two = inst && auxOn(), k = c.p.distanceTo(c.t) * PX.k;
  const dx = clamp((two ? (ph ? 60 : 250) : 0) - hw, -260, 260) * 0.34, dy = !inst ? 0 : h * (two ? 0.12 : id === 'side' ? 0.1 : 0.06), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize();
  const up = rt.clone().cross(fw), sh = rt.multiplyScalar(-dx * k).addScaledVector(up, dy * k); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
function camPose(id) { return id === 'chase' || inCab(id) || near(id) ? camPose0(id) : frameC(camPose0(id), id); }
function camPose0(id) {
  const as = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.15 : 1, 1.25 / as), a = S.ac, t = anchor(id);
  if (id === 'chase') { const d = dirT(a.trk), n = dirT(a.trk + 90), b = 0.17 * f; return { t: t.clone().add(V(d.x * 0.3, 0.004, d.z * 0.3)), p: t.clone().add(V(-d.x * b + n.x * b * 0.3, 0.05 * f, -d.z * b + n.z * b * 0.3)) }; }
  if (inCab(id)) { const d = dirT(a.trk), hx = TYPES.a321.len * 0.46, gl = a.ph === 'roll' ? TYPES.a321.gh * 1.2 : 0.004, e = V(a.x + d.x * hx, Y(a.ft) + gl, a.z + d.z * hx), dn = S.scn === 'back' ? 8 : a.ph === 'roll' ? 1 : a.nm < 8 && a.ft - THR_FT < 2600 ? clamp(4.6 - Math.abs(a.nm) * 0.1, 2, 5) : 2.5; return { p: e, t: e.clone().add(V(d.x * 2, -2 * Math.tan(dn * DEG), d.z * 2)) }; }
  if (id === 'locv') return { t: V(LOC.x + 0.045, THR_EL + 0.001, 0), p: V(LOC.x - 0.048 * f, THR_EL + 0.043 * f, 0.052 * f) };
  if (id === 'gsv') { const w = 0.032 * f; return { t: V(GS.x + 0.019, THR_EL + 0.004, GS.z), p: V(GS.x + 0.019 + w * 0.1, THR_EL + 0.004 + w * 0.1, GS.z + w * 1.75) }; }
  if (id === 'obv') { const o = obNow(), L = o ? TYPES[o.id].len : 0.076, r = Math.max(0.17, L * 2.6) * f; if (S.at === 'gs') return { t: t.clone().add(V(-0.03, 0.006, 0.0)), p: t.clone().add(V(0.8, 0.42, 0.62).normalize().multiplyScalar(r * 1.55)) }; if (S.at === 'dep') return { t: t.clone().add(V(0.05, 0, 0)), p: t.clone().add(V(-0.75, 0.32, 0.6).normalize().multiplyScalar(r * 1.35)) }; return { t: t.clone().add(V(-0.06, 0.004, 0.02)), p: t.clone().add(V(-0.72, 0.42, 0.72).normalize().multiplyScalar(r * 1.75)) }; }
  const r = box(id).r * f;
  if (id === 'side') return { t, p: V(t.x + r * 0.08, t.y + r * 0.2, t.z - r * 2.05) };
  if (id === 'top') return { t, p: t.clone().add(V(0, r * 2.2, 0.02)) };
  if (S.scn === 'back') return { t, p: t.clone().add(V(-0.7, 0.42, 0.6).normalize().multiplyScalar(r * 2.3)) };
  return { t, p: t.clone().add(V(0.42, 0.55, 0.72).normalize().multiplyScalar(r * 2.3)) };
}
let tw = null, lastAnchor = null, lastTrk = 0, lastR = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const boxR = v => (v === 'over' || v === 'side' || v === 'top' ? box(v).r : 1);
function go(id, instant) {
  if (id === 'obv' && S.ob === 'none' && S.at !== 'loc' && S.at !== 'gs') id = 'over';
  S.view = id; showZones(); controls.enabled = !inCab(id); const c = camPose(id);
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
const hudTab = $('#hudTab');
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const TITLE = { ils: 'ILS approach 27', above: 'Glide path from above', level: 'Level through the lobes', arc: 'Arc around the localizer', back: 'Localizer back course', probe: 'Test point', user: 'You fly' };
function hudHtml() {
  const a = S.ac, az = locAz(a), el = gsEl(a), agl = a.ft - THR_FT, o = a.E.ob; let h = '';
  if (S.scn !== 'back' && a.nm > 0.02) h += row('To threshold', a.nm.toFixed(1) + ' NM'); else if (S.scn === 'back') h += row('To localizer', fmt((LOC.x - a.x) * 10 / NMK) / 10 + ' NM');
  h += row('Height', fmt(agl < 200 ? agl : Math.round(agl / 10) * 10) + ' ft');
  if (Math.abs(az) < 90) h += row('Beside course', Math.abs(az) < 0.03 ? '0.0°' : Math.abs(az).toFixed(Math.abs(az) < 10 ? 2 : 0) + '° ' + (az > 0 ? 'right' : 'left'));
  if (S.scn !== 'back' && a.x > GS.x) h += row('Seen from mast', el.toFixed(1) + '°', el > 5.5 ? 'bad' : 'ok');
  if (S.scn === 'above') h += row('Speed', Math.round(a.kt) + ' kt', a.kt < SHAKER + 4 ? 'bad' : 'ok') + row('Pitch', Math.round(a.pitch) + '°', a.pitch > 12 ? 'bad' : 'ok') + row('Mode', PHN[a.ph], a.ph === 'false' ? 'bad' : 'ok', 1);
  else if (S.scn === 'ils' && !o) h += row('Autopilot', PHN[a.ph], 0, 1);
  if (S.graph && o) { bendData(); h += row('Largest bend', uaTxt() + ' µA', bendMax.over ? 'bad' : 'ok') + row('In critical area', inArea(S.at === 'gs' ? 'gs' : 'loc', 'I', o) && !o.y ? 'yes' : 'no', inArea(S.at === 'gs' ? 'gs' : 'loc', 'I', o) && !o.y ? 'bad' : 'ok'); }
  if (S.fault) h += row('Course shift', a.E.shift ? S.shift + ' m' : 'none', a.E.shift ? 'bad' : 'ok') + row('Localizer', a.E.locOn ? 'on' : 'switched off', a.E.locOn ? 'ok' : 'bad');
  return h;
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k !== key) { callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; } const f = $('#inst'), y = f.hidden ? 8 : f.offsetTop + f.offsetHeight + 8; if (callEl._y !== y) { callEl._y = y; callEl.style.top = y + 'px'; } }
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

/* ---------- Menüs «Signal» und «Critical area» ---------- */
const on = (sel, f) => $$(sel).forEach(b => b.addEventListener('click', () => { f(b.dataset); S.play = true; syncUi(); }));
const stay = f => { const t = S.t; f(); if (isFlight()) { flight(); S.t = Math.min(t, flEnd() - 1); S.evT = S.t; } acUpdate(); placeAc(-1); changed(); syncUi(); };
on('#nSeg [data-n]', d => { S.n = +d.n; }); on('#fldSeg [data-f]', d => { S.fld = d.f; }); on('#lobSeg [data-l]', d => { S.lob = d.l; if (d.l !== 'none') S.fld = 'none'; go(near(S.view) || S.view === 'pilot' ? 'over' : S.view); });
on('#wavSeg [data-w]', d => { S.wav = d.w; }); on('#gpaSeg [data-g]', d => { S.h1 = h1For(+d.g); });
on('#obSeg [data-o]', d => { act('ob:' + d.o); }); on('#atSeg [data-a]', d => act('at:' + d.a + '|mv:' + (d.a === 'dep' ? 1 : 0) + '|s:' + (d.a === 'gs' ? 0.85 : 0.65) + (S.area === 'none' ? '' : '|area:' + (d.a === 'gs' ? 'gs' : 'loc')) + (d.a === 'dep' ? '|from:dh,-8|view:over' : '|from:go,0|view:obv'))); on('#catSeg [data-c]', d => act('cat:' + d.c));
$('#startSeg').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; act('from:' + b.dataset.s); });
const sl = (id, f) => $(id).addEventListener('input', e => stay(() => f(+e.target.value)));
sl('#azSl', v => { S.paz = v; }); sl('#elSl', v => { S.pel = v; }); sl('#nmSl', v => { S.pnm = v; }); sl('#snSl', v => { S.snow = v / 100; }); sl('#obSl', v => { S.s = v / 100; });
const SW = [['#clrBtn', 'clr'], ['#backBtn', 'back', v => (v ? 0.6 : 0.002)], ['#scBtn', 'scope'], ['#areaBtn', 'area', v => (v ? (S.at === 'gs' ? 'gs' : 'loc') : 'none')], ['#lowBtn', 'low'], ['#gsAreaBtn', 'area', v => (v ? 'both' : 'loc')]];
for (const [id, k, f] of SW) if ($(id)) $(id).addEventListener('change', e => stay(() => { S[k] = f ? f(e.target.checked) : e.target.checked; }));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', RATES = [1, 2, 4, 6, 12];
function togglePlay() { if (US.on && US.over) { userStart(); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % (US.on ? 2 : RATES.length)] || 1; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
// Startwerte der beiden Werkzeuge
function openSignal() { Object.assign(S, DEF, { scn: 'probe', paz: 1, pel: 3, pnm: 6, fld: 'both' }); startAt('go', 0); go('over'); syncUi(); }
function openArea() { Object.assign(S, DEF, { scn: 'ils', nm: 5, ob: 'b747', at: 'loc', s: 0.65, area: 'loc', fld: 'none', graph: true, rate: 2 }); startAt('go', 0); go('obv'); syncUi(); }
function syncUi() {
  flight(); acUpdate(); const pr = (s, f) => $$(s).forEach(b => b.setAttribute('aria-pressed', !!f(b.dataset)));
  pr('#nSeg [data-n]', d => +d.n === S.n); pr('#fldSeg [data-f]', d => d.f === S.fld); pr('#lobSeg [data-l]', d => d.l === S.lob); pr('#wavSeg [data-w]', d => d.w === S.wav); pr('#gpaSeg [data-g]', d => Math.abs(h1For(+d.g) - S.h1) < 0.005); pr('#obSeg [data-o]', d => d.o === S.ob); pr('#atSeg [data-a]', d => d.a === S.at); pr('#catSeg [data-c]', d => d.c === S.cat); pr('#camSeg [data-v]', d => d.v === S.view);
  $('#azSl').value = S.paz; setOut('#azOut', S.paz ? Math.abs(S.paz).toFixed(1) + '° ' + (S.paz > 0 ? 'right' : 'left') : 'on the centre line'); $('#elSl').value = S.pel; setOut('#elOut', S.pel.toFixed(2) + '° seen from the mast'); $('#nmSl').value = S.pnm; setOut('#nmOut', S.pnm.toFixed(1) + ' NM'); $('#snSl').value = S.snow * 100; setOut('#snOut', S.snow ? fmt(S.snow * 100) + ' cm' : 'none'); $('#obSl').value = S.s * 100;
  setOut('#obOut', S.at === 'gs' ? (S.s < 0.3 ? 'at the holding position' : S.s < 0.95 ? 'in front of the mast' : 'on the runway') : S.s < 0.36 ? 'on the runway' : S.s < 0.7 ? 'turning off' : S.s < 0.95 ? 'on the exit' : 'clear of the runway'); $('#obRow').hidden = S.at === 'dep' || S.ob === 'none';
  for (const [id, k] of SW) if ($(id)) $(id).checked = k === 'back' ? S.back > 0.1 : k === 'area' ? (id === '#gsAreaBtn' ? S.area === 'both' : S.area !== 'none') : !!S[k];
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#timebar').hidden = !(isFlight() || US.on); setOut('#rateBtn', '×' + S.rate); setOut('#hudT', TITLE[S.scn]);
  receive(-1); resTables(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } visibility(); changed();
}
const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function resTables() {
  if (!RX) return; if (S.scn === 'probe') { const m = monitor('I', S.ac.E); setOut('#sigTbl', tr('Localizer', RX.loc.flag ? 'flag' : (RX.loc.ddm > 0.0005 ? '150 Hz stronger' : RX.loc.ddm < -0.0005 ? '90 Hz stronger' : 'tones equal') + ' · DDM ' + Math.abs(RX.loc.ddm).toFixed(3)) + tr('Glide path', RX.gs.flag ? 'flag' : (RX.gs.ddm > 0.0005 ? '90 Hz stronger' : RX.gs.ddm < -0.0005 ? '150 Hz stronger' : 'tones equal') + ' · DDM ' + Math.abs(RX.gs.ddm).toFixed(3)) + tr('Glide path angle', gsAngle(S.ac.E).toFixed(2) + '°') + tr('Monitor', S.h1 !== GH1 ? 'new nominal angle' : m.gs ? 'glide path within limits' : 'glide path switched off', m.gs || S.h1 !== GH1 ? 'y' : 'n')); }
  if (S.graph) { if (!S.mv) bendK = ''; bendData(); const o = obPos(S.at, S.s), at = S.at === 'gs' ? 'gs' : 'loc', I = S.ob !== 'none' && S.at !== 'dep' && inArea(at, 'I', o), II = S.ob !== 'none' && S.at !== 'dep' && inArea(at, S.cat, o);
    setOut('#areaTbl', tr('Largest error', S.ob === 'none' ? 'none' : uaTxt() + ' µA · ' + (Math.abs(bendMax.v) / 75).toFixed(1) + ' dots', bendMax.over ? 'n' : 'y') + tr('CAT ' + S.cat + ' limit', bendMax.over ? 'exceeded' : 'kept', bendMax.over ? 'n' : 'y') + (S.at === 'dep' ? '' : tr('In the critical area', I ? 'yes' : 'no', I ? 'n' : 'y') + (S.cat === 'I' ? '' : tr('In the CAT ' + S.cat + ' sensitive area', II ? 'yes' : 'no', II ? 'n' : 'y')))); }
}
function visibility() {
  showZones(); const jet = $('#camSeg [data-v="obv"]'); jet.hidden = S.ob === 'none'; const it = []; if (S.ac && out()) {
    if (near(S.view)) { if (S.wav === 'csb') it.push(['#59bfff', 'CSB waves']); if (S.wav === 'sbo') it.push(['#22c55e', 'SBO +'], ['#a855f7', 'SBO −']); }
    else { if (S.fld !== 'none' || S.lob === 'loc' || S.lob === 'gs') it.push([C90, '90 Hz stronger'], [C150, '150 Hz stronger']); if (S.lob === 'locc' || S.lob === 'gsc') it.push(['#cbd5e1', 'CSB'], ['#22c55e', 'SBO +'], ['#a855f7', 'SBO −']); }
    if (S.ob !== 'none' && !near(S.view)) it.push(['#ff4d6d', S.view === 'obv' ? 'Reflected wave' : 'Reflected wave, course ×10']); else if (S.fault && !near(S.view)) it.push(['#ff4d6d', 'Course, error ×10']);
  }
  const lg = $('#legend'); lg.hidden = !it.length || !!S.quiz; setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''));
}
function buildInfo() {
  $('#specs').innerHTML = [['Localizer', '108.10 to 111.95 MHz'], ['Glide path', '329 to 335 MHz'], ['Tones', '90 and 150 Hz'], ['Depth on course', 'LOC 20 %, GP 40 %'], ['Full scale LOC', '2.5° · 0.155 DDM'], ['Full scale GP', '0.7° · 0.175 DDM'], ['LOC coverage', '25 NM ±10° · 17 NM ±35°'], ['GP coverage', '10 NM ±8°'], ['GP in height', '0.45 θ to 1.75 θ'], ['Course sector', '≤ 6°'], ['False glide path', '9° (3 × θ)'], ['3° path', '≈ 320 ft per NM'], ['Monitor LOC', '10 s · 5 s · 2 s']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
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
function haze() { const k = S.cov !== 'none' ? 0.004 : inCab(S.view) || S.view === 'chase' ? 0.02 : 0.013; scene.fog.density += (k - scene.fog.density) * 0.12; skyU.uHazeC.value.set(TH.fog); }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now) {
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    followCam(); if (tw) { camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; }
  } else { followCam(); if (!inCab(S.view)) controls.update(); }
  const g = hAt(camera.position.x, camera.position.z) + (near(S.view) ? 0.002 : 0.02); if (!inCab(S.view) && camera.position.y < g) camera.position.y = g;
  scaleAc(); placeAc(0); placeAntennas(); showFields(now); drawTrail(); drawLines(); CU.step(); TREES.step(camera.position, window.ILS_STOP); waterU.uT.value = now / 1000; haze(); TRAILM.visible = far() && S.scn !== 'probe';
  { const fp = near(S.view) ? anchor(S.view) : S.view === 'obv' ? anchor('obv') : OWN.position, nr = clamp(Math.min(camera.position.y - hAt(camera.position.x, camera.position.z), inCab(S.view) ? 9 : camera.position.distanceTo(fp)) * 0.05, 0.0012, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  syncLabels(); renderer.render(scene, camera); updLabels(); updCall(now); drawInst(now);
}
function tick(now) {
  if (!window.ILS_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { advance(dt); placeAc(dt * S.rate); } else acUpdate(); receive(dt * (S.play ? S.rate : 1));
  if (S.play) spinFans(dt); render(now);
  if (now - lastUi > 150) { lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } if (LES && LES.current >= 0) lesAfter(); else if (tab0 === 'area' && S.mv) resTables(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 90; controls.minDistance = 0.012; camera.far = 400; camera.updateProjectionMatrix();
flight(); acUpdate(); receive(-1); buildLessons(); buildInfo(); applyTheme(); bakePat();
let tab0 = 'lessons';
Rahmen.init({ onTab: n => {
  if (n !== 'practice') quizOff(); if (n !== 'fly') userOff(); if (n === tab0) return; const was = tab0; tab0 = n;
  if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (n === 'fly') userStart(); else if (n === 'signal') openSignal(); else if (n === 'area') openArea(); else if (LES && LES.current >= 0) setupLesson(LES.current); else { Object.assign(S, DEF); startAt('go', 0); go('over'); syncUi(); }
  changed();
}, onLayout: resize });
if (LES.current < 0 && tab0 === 'lessons') { startAt('go', 0); go('over', true); }
syncUi(); flyShow(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
