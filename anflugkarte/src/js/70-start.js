// Start: Flug abspielen (Zeitreihe aus 05-rechnen.js), Beschriftungen, Kameras (Blick auf das Kartenzeichen), Werte oben rechts,
// Ansage, Menüs «Chart» und «Fly», Grösse, Bildschleife.

/* ---------- Flugzeug ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 3800); }
function acUpdate() { flight(); S.t = clamp(S.t, 0, flEnd()); Object.assign(S.ac, acAt(S.t)); }
function once(k, f) { if (S.said[k]) return; S.said[k] = 1; f(); }
function events() {
  const a = S.ac, fin = a.ph === 'nebar', dec = decNow(), loc = S.app === 'loc', name = loc ? 'MDA' : 'DA';
  if (a.ph === 'sorux') once('sorux', () => say('blue', 'SORUX', 'DME arc 12 NM, 5,000 ft'));
  if (a.ph === 'lead') once('lead', () => say('blue', 'LR-' + PR.lead, 'Turn to ' + CRS + '°'));
  if (fin && a.s < 12.1 && a.s > 11) once('nebar', () => say('blue', 'NEBAR, D12.0', '4,500 ft, slow down'));
  if (fin && a.s < 8.9 && a.s > 8) once('faf', () => say('green', loc ? 'FAF D8.8' : 'FAP D8.8', loc ? 'Start descent, stopwatch' : 'Glide path, 4,500 ft checked'));
  if (loc && fin && a.s < 5.02 && a.s > 4.5) once('sdf', () => say('green', 'Step-down fix D5.0', 'MDA ' + fmt(dec) + ' ft'));
  if (fin && a.ind < dec + 100 && a.ind > dec + 5) once('app', () => say('amber', '100 above', name + ' ' + fmt(dec) + ' ft'));
  if (fin && a.ind <= dec + 3) once('min', () => S.end === 'land' ? say('green', 'Minimum', S.base ? 'Lights in sight, landing' : 'Runway in sight') : say('amber', 'Minimum', loc ? 'Nothing seen, level to D1.0' : 'Nothing seen'));
  if (a.ph === 'ga') once('ga', () => say('amber', loc ? 'MAPt D1.0' : 'DA ' + fmt(dec) + ' ft', 'Go around'));
  if (a.ph === 'turn') once('turn', () => say('blue', fmt(PR.maTurn) + ' ft', 'Left turn, direct NEBAR'));
  if (a.ph === 'td') once('td', () => say('green', 'RWY 14', 'Touchdown'));
}
function advance(dt) {
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 3) { S.hold = 0; startAt(S.from); go(S.view); } return; }
  S.hold = 0; S.t = Math.min(flEnd(), S.t + dt * S.rate); acUpdate(); events();
}
function placeOwn() {
  const a = S.ac, gr = a.ph === 'td' || a.ph === 'stop'; OWN.visible = !inCab(S.view) && !S.hideAc;
  const pitch = gr ? 0 : clamp(Math.atan2(a.vs / 101.27, Math.max(60, a.gs)) / DEG + (a.ias < 165 ? 4.5 : 3), -2, 11);
  OWN.position.set(a.x, gr ? hAt(a.x, a.z) + 0.0012 : Math.max(Y(a.ft) + 0.001, hAt(a.x, a.z) + 0.0012), a.z); OWN.rotation.set(a.bank * DEG, headRot(a.hdg), pitch * DEG); SHADOW.update(a.hdg);
  const f = a.ph === 'nebar' ? sstep(10.5, 6, a.s) : a.ph === 'td' || a.ph === 'stop' ? 1 : a.ph === 'ga' || a.ph === 'turn' ? 0.45 : 0, g = a.ph === 'nebar' ? sstep(7.2, 6.4, a.s) : a.ph === 'td' || a.ph === 'stop' || a.ph === 'ga' ? 1 : 0; setCfg(g, Math.round(f * 10) / 10);
}
function scaleOwn() { const d = camera.position.distanceTo(OWN.position); OWN.scale.setScalar(clamp(d * PX.k * (S.view === 'chase' ? 150 : 46) / OWNL, 1, 400)); }

/* ---------- Beschriftungen im Bild ---------- */
const inCab = v => v === 'pilot', out = () => !inCab(S.view), has = (...k) => () => k.some(q => S.show.includes(q)) && out();
const P = (p, ft) => () => P3(p, ft);
label('Bern-Belp', fmt(PR.adElev) + ' ft', '#1d6fe0', () => onG(along(-0.4), 0.05), () => out() && !S.show.includes('elev') && !S.show.includes('rdh') && !S.show.includes('lights'), 3);
label('SORUX', 'IAF · R-047 D12', '#1d6fe0', P(FIX.SORUX, PR.iaf), has('fix', 'arc'), 2);
label('NEBAR', 'IF · D12.0', '#1d6fe0', P(FIX.NEBAR, PR.fapAlt), has('fix', 'hold'), 1);
label('FAF D8.8', '4,500 ft', '#1d6fe0', P(FIX.FAP, PR.fapAlt), has('fix'), 2);
label('Step-down fix', 'D5.0 · 3,000 ft', '#1d6fe0', P(FIX.SDF, PR.sdfAlt), () => out() && S.show.includes('fix') && (S.show.includes('steps') || S.show.includes('obst')), 1);
label('MAPt D1.0', 'LOC', RED, P(FIX.MAPT, MIN.C.mda), () => out() && S.show.includes('fix') && (S.item === 'mapt' || S.item === 'gstab'), 2);
label('Localizer', PR.freq + ' ' + PR.id, BLU, () => S.foc === 'title' ? P3(along(3.2, -0.25), 2400) : S.foc === 'course' ? P3(along(4, -0.3), 2600) : P3(along(9.5, -0.8), 4000), has('loc'), 2);
label('Glide path', '3.0°', '#16a34a', () => P3(along(S.foc === 'rdh' ? 0.12 : S.foc === 'title' ? 1.9 : 6.2), gpAlt(S.foc === 'rdh' ? 0.12 : S.foc === 'title' ? 1.9 : 6.2)), has('gp'), 2);
label('Holding pattern', 'MHA 6,000 ft', BLU, () => P3(along(15, 1.4), 6000), has('hold'), 2);
label('12 DME', 'not below 5,000 ft', '#c98500', P(at(12, 10), 5000), has('arc'), 2);
label('Lead radial', 'LR-' + PR.lead, VIO, P(at(12.6, PR.lead + VAR), 5000), has('lead'), 1);
MSA.forEach((m, i) => label(fmt(m.ft) + ' ft', { north: 'north', 'south-east': 'south-east, Alps', 'south-west': 'south-west' }[m.n], ['#16a34a', '#e0364b', '#c98500'][i], P(at(15, m.a + w360(m.b - m.a) / 2 + VAR + 180), m.ft), () => S.show.includes('msa') && out() && (S.msa < 0 || S.msa === i), 1));
label('3,000 ft', 'to D5.0', '#c98500', P(along(6.6, 1.2), 3000), has('steps'), 2); label('2,250 ft', 'MDA, after D5.0', RED, P(along(3, 0.7), 2250), has('steps'), 2);
label('Hill before D5', f10(OB.step.ft) + ' ft', RED, () => V(OB.step.x, Y(OB.step.ft), OB.step.z), has('obst'), 1); label('Obstacle', f10(OB.fin.ft) + ' ft', RED, () => V(OB.fin.x, Y(OB.fin.ft), OB.fin.z), has('obst'), 3);
const lbDA = label('DA', '', RED, () => P3(along(sDA + 0.18, -0.14), MIN.C.da), has('da'), 1); label('MDA', fmt(MIN.C.mda) + ' ft, LOC', '#c98500', P(along(1.6, -0.2), MIN.C.mda), has('mda'), 1);
label('Line of sight', 'RVR ' + MIN.C.r.full + ' m', '#16a34a', () => P3(along(sDA - 0.15), 1840), has('vis'), 1); label('Approach lights', '720 m', '#c98500', () => onG(along(0.38), 0.004), () => S.show.includes('lights') && S.view === 'foc', 3); label('PAPI', '3.0°', RED, () => onG(along(-0.162, -0.026), 0.004), () => S.foc === 'lights' && S.view === 'foc', 3);
label('50 ft', 'RDH', '#c98500', P(along(0), PR.thr + 50), has('rdh'), 1);
label('Circling area', '', '#16a34a', () => onG(along(-0.6, -1.5), 0.05), has('circ'), 1); label('Not allowed', 'southwest', RED, () => onG(along(-0.6, 0.5), 0.07), has('circ'), 1);
label('Turn at 2,300 ft', 'left', '#1d6fe0', () => { const m = MAG4.L.find(p => p.ft >= PR.maTurn) || MAG4.L[0]; return V(m.x, Y(m.ft), m.z); }, has('ma'), 1);
label('4.0 %', '243 ft per NM', '#16a34a', () => { const m = MAG4.L.find(p => p.d > 9); return V(m.x, Y(m.ft), m.z); }, has('ma'), 2); label('2.5 %', 'standard', '#c98500', () => { const m = MAG25.L.find(p => p.d > 13); return V(m.x, Y(m.ft), m.z); }, has('ma25'), 2); label('Too close to the ground', '', RED, () => V(MAG25.worst.x, Y(MAG25.worst.h) + 0.15, MAG25.worst.z), has('ma25'), 1);
label('True north', '', '#64748b', () => { const u = dirT(0); return V(-1.2 + u.x * 2.6, Y(1660) + 0.25, 0.6 + u.z * 2.6); }, has('north'), 1); label('Magnetic north', '3° east', MAG, () => { const u = dirT(VAR); return V(-1.2 + u.x * 2.3 + 0.05, Y(1660) + 0.25, 0.6 + u.z * 2.0); }, has('north'), 1); label('Runway', '140° true · 137° magnetic', '#c98500', () => V(FIN.x * -2.4, Y(1660) + 0.25, FIN.z * -2.4), has('north'), 1);
label('Indicated', '3,000 ft at D5', '#16a34a', P(along(6.4), gpAlt(6.4)), has('cold'), 1); label('True', 'at −25 °C', RED, () => P3(along(7.6), trueFt(gpAlt(7.6), COLD)), has('cold'), 1);
label('Aerodrome elevation', fmt(PR.adElev) + ' ft', '#1d6fe0', P(along(-0.2, -0.17), PR.adElev + 500), has('elev'), 1); label('Threshold elevation', fmt(PR.thr) + ' ft', '#c98500', P(along(0), PR.thr + 500), has('elev'), 1);
label('Highest spot', fmt(SPOTS[0].ft) + ' ft', RED, () => V(SPOTS[0].x, Y(SPOTS[0].ft) + 0.9, SPOTS[0].z), has('spot'), 1);
[2, 4, 6, 8].forEach(d => label(d + ' DME', f10(Math.round(gpAlt(d) / 10) * 10) + ' ft', '#64748b', P(along(d), gpAlt(d)), has('dme'), 2));
const lbOwn = label('E195-E2', '', MAG, () => V(OWN.position.x, OWN.position.y + 0.006 * OWN.scale.x, OWN.position.z), () => OWN.visible && S.view !== 'chase', 2);

/* ---------- Kameras ---------- */
const VIEWS = [['foc', 'Chart item', 'Item'], ['over', 'Overview', 'All'], ['plan', 'Plan view', 'Plan'], ['side', 'Profile view', 'Profile'], ['chase', 'Behind', 'Behind'], ['pilot', 'Cockpit', 'Cockpit']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches;
const follows = v => v === 'chase' || inCab(v), acP = () => V(S.ac.x, Math.max(Y(S.ac.ft), hAt(S.ac.x, S.ac.z) + 0.003), S.ac.z);
const FOC2 = { grad: { p: () => MAG25.L.filter((_, i) => i % 20 === 0 && MAG25.L[i].d < 16).map(q => V(q.x, Y(q.ft), q.z)), d: [0.25, 0.42, 0.9] }, cold: { p: onS([9.2, 0, 4500], [2, 0, 1800], [5, 0, 3300]), d: QUER } };
const VIEWP = {
  over: { p: () => S.route === 'hold' ? [P3(along(-1), 1700), P3(along(16.4, 2.7), 6000), P3(along(16.4), 6000), P3(along(6, -2), 2000)] : [P3(FIX.SORUX, 6000), P3(at(12, 5), 5000), P3(FIX.NEBAR, 5000), P3(along(-2), 1700), P3(at(14, 50), 6000)], d: [0.35, 0.8, 0.8] },
  plan: { p: () => [V(-25, 1, -24), V(19, 1, -24), V(-25, 1, 4), V(19, 1, 4)], d: OBEN }, side: { p: onS([12.6, 0, 5000], [-1.6, 0, 1500]), d: QUER },
};
// freier Teil der Bühne neben dem Kartenfenster: Verschiebung des Bildes, halbe Öffnung (tan) nach Breite und Höhe
const FREE = { ox: 0, oy: 0, tx: 1, ty: 0.36, w: 1, h: 1 };
function free() {
  const w = stage.clientWidth, h = stage.clientHeight, [l0, t0] = KARTE.inset(), l = l0 ? l0 + 26 : 0, hd = $('#hud'), hr = hd && hd.offsetParent && !follows(S.view) && !phone() && w - l < 760 ? hd.getBoundingClientRect().bottom - stage.getBoundingClientRect().top : 0, t = Math.max(t0, hr), b = phone() ? 46 : 60, k = Math.tan(camera.fov * DEG / 2) / (h / 2), r = phone() && hd && hd.offsetParent && !follows(S.view) ? hd.offsetWidth : 0, W = w - l - r, H = Math.max(120, h - t - b * (t ? 1 : 0.5));
  FREE.ox = (l - r) / 2; FREE.oy = t ? (t - b) / 2 : 0; FREE.tx = k * W / 2 * 0.86; FREE.ty = k * H / 2 * (phone() ? 0.8 : 0.8); camera.setViewOffset(w, h, -FREE.ox, -FREE.oy, w, h);
}
// Kamera so weit weg, dass alle Punkte im freien Teil liegen
function fit(pts, d) {
  const u = V(...d).normalize(), up = V(0, 1, 0), rt = up.clone().cross(u); if (rt.lengthSq() < 1e-4) rt.set(1, 0, 0); rt.normalize(); const v = u.clone().cross(rt), q = pts.map(p => [p.dot(rt), p.dot(v), p.dot(u)]), t = [0, 1, 2].map(i => (Math.min(...q.map(a => a[i])) + Math.max(...q.map(a => a[i]))) / 2); let D = 0.1;
  for (let k = 0; k < 12; k++) { D = 0.05; for (const a of q) D = Math.max(D, a[2] - t[2] + Math.max(Math.abs(a[0] - t[0]) / FREE.tx, Math.abs(a[1] - t[1]) / FREE.ty)); const lo = [9, 9], hi = [-9, -9]; for (const a of q) for (let i = 0; i < 2; i++) { const s = (a[i] - t[i]) / (D - (a[2] - t[2])); lo[i] = Math.min(lo[i], s); hi[i] = Math.max(hi[i], s); } for (let i = 0; i < 2; i++) t[i] += (lo[i] + hi[i]) / 2 * D * 0.7; }
  const c = rt.multiplyScalar(t[0]).addScaledVector(v, t[1]).addScaledVector(u, t[2]); return { t: c, p: c.clone().addScaledVector(u, D) };
}
function camPose(id) {
  const a = S.ac, t = acP(), hd = dirT(a.trk), d = V(hd.x, 0, hd.z), n = V(-hd.z, 0, hd.x), u = V(0, 1, 0);
  if (id === 'chase') { const b = 0.13 * Math.max(1, 0.62 / FREE.tx); return { t: t.clone().addScaledVector(d, b * 1.2).addScaledVector(u, -b * 0.16), p: t.clone().addScaledVector(d, -b).addScaledVector(n, -b * 0.24).addScaledVector(u, b * 0.3) }; }
  if (id === 'pilot') { const h = dirT(a.hdg), e = t.clone().addScaledVector(V(h.x, 0, h.z), 0.016); e.y += 0.003; return { p: e, t: e.clone().add(V(h.x * 2, -0.085, h.z * 2)) }; }
  const f = id === 'foc' ? FOC2[S.foc] || (ITEM[S.foc] || {}).foc || VIEWP.over : VIEWP[id]; return fit(f.p(), f.d);
}
let tw = null, lastAnchor = null, lastTrk = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  if (id === 'foc' && !S.foc) id = 'over'; S.view = id; controls.enabled = !inCab(id); free(); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); $('#camSeg [data-v=foc]').hidden = !S.foc; showBtn(id); lastAnchor = acP(); lastTrk = S.ac.trk; camera.up.set(0, 1, 0); visibility();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (!inCab(id)) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1200, p1: c.p, t1: c.t }; changed();
}
const refit = () => go(S.view);
function followCam() {
  if (!follows(S.view)) return; const an = acP();
  if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastTrk = S.ac.trk; return; }
  if (inCab(S.view)) { const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); camera.rotateZ(-S.ac.bank * DEG); lastAnchor = an; return; }
  const d = an.clone().sub(lastAnchor || an); lastAnchor = an; if (d.length() > 3) { go(S.view); return; } camera.position.add(d); controls.target.add(d);
  const dh = w180(S.ac.trk - lastTrk) * DEG; lastTrk = S.ac.trk; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an);
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const PHN = { start: 'Arrival', hold: 'Holding', sorux: 'Initial segment', lead: 'Turn to final', ga: 'Missed approach', turn: 'Missed approach', end: 'Missed approach', td: 'Landing', stop: 'Landing' };
const phName = () => S.ac.ph === 'nebar' ? S.ac.s > PR.fap ? 'Intermediate segment' : 'Final segment' : PHN[S.ac.ph];
function minNow() { const a = S.ac, d = a.s; if (a.ph === 'start') return '6,000 ft'; if (a.ph === 'sorux' || a.ph === 'lead') return '5,000 ft'; if (a.ph === 'hold') return '6,000 ft'; if (a.ph !== 'nebar') return '–'; if (d > PR.fap) return '4,500 ft'; return S.app === 'ils' ? 'DA ' + fmt(MIN.C.da) + ' ft' : d > PR.sdf ? '3,000 ft' : 'MDA ' + fmt(MIN.C.mda) + ' ft'; }
function hudHtml() {
  const a = S.ac, d = dme(a.x, a.z), g = a.ph === 'td' || a.ph === 'stop', tab = a.ph === 'nebar' && a.s <= PR.fap && a.s > 0.6;
  return row('IBX DME', d.toFixed(1) + ' NM') + row('Altitude', f10(a.ind) + ' ft') + row(tab ? '3° path here' : 'Chart minimum', tab ? f10(gpAlt(a.s)) + ' ft' : minNow()) + (tab ? row('Chart minimum', minNow(), 0, 1) : '') + (S.app === 'loc' && S.oat < 0 && !g ? row('True altitude', f10(a.ft) + ' ft', 'bad') : '') + row('Vertical speed', g || Math.abs(a.vs) < 60 ? '0' : (a.vs > 0 ? '+' : '−') + f10(Math.abs(a.vs)) + ' ft/min', 0, 1) + row('IAS · GS', Math.round(a.ias) + ' · ' + kt(a.gs), 0, 1);
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Chart»: alle Zeichen nach Teilen der Karte ---------- */
$('#items').innerHTML = SECT.map(s => `<h3 class="ar-h3">${s}</h3><div class="itl">${ITEMS.filter(i => i.s === s).map(i => `<button type="button" data-i="${i.k}" aria-expanded="false"><b>${i.n}</b><span>${i.x}</span></button>`).join('')}</div>`).join('');
$$('#items [data-i]').forEach(b => b.addEventListener('click', () => pickItem(b.dataset.i)));

/* ---------- Menü «Fly» ---------- */
const seg0 = (id, f) => $$(id + ' button').forEach(b => b.addEventListener('click', () => { f(b.dataset.k); syncUi(); }));
seg0('#appSeg', k => { S.app = k; if (S.wx === 'below') S.end = 'ga'; startAt(S.from); go(S.view); }); seg0('#routeSeg', k => { S.route = k; startAt(k === 'hold' ? 'hold' : 'start'); go(S.view); }); seg0('#techSeg', k => re('tech', k)); seg0('#endSeg', k => { if (k === 'land' && S.wx === 'below') setWx('clear'); re('end', k); });
seg0('#wxSeg', k => { if (k === 'clear') S.end = 'land'; setWx(k); startAt(4); S.play = true; go(S.view === 'over' || S.view === 'foc' ? 'pilot' : S.view); }); seg0('#rateSeg', k => { S.rate = +k; }); seg0('#oatSeg', k => { S.app = +k < 0 ? 'loc' : S.app; re('oat', +k); });
$$('#jump button').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; startAt(isNaN(+k) ? k : +k); S.play = true; go(S.view === 'foc' ? 'chase' : S.view); syncUi(); }));
$('#wsSl').addEventListener('input', e => { const v = +e.target.value; S.wd = v < 0 ? TRK : TRK + 180; S.ws = Math.abs(v); const u = S.t / flEnd(); flight(); S.t = u * flEnd(); acUpdate(); changed(); syncUi(); });
const SWG = [['#swSteps', ['steps', 'obst']], ['#swLoc', ['loc', 'gp']], ['#swMsa', ['msa']], ['#swMa', ['ma']]];
for (const [id, G] of SWG) $(id).addEventListener('change', e => { S.show = S.show.filter(k => !G.includes(k)); if (e.target.checked) S.show.push(...G); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { const R = [1, 2, 4, 8, 15]; S.rate = R.find(r => r > S.rate) || 1; syncUi(); });
$('#tSl').addEventListener('input', e => { S.t = +e.target.value / 1000 * flEnd(); S.said = {}; callT = 0; acUpdate(); if (follows(S.view)) go(S.view, true); changed(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function syncUi() {
  flight(); const pr = (id, v) => $$(id + ' button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v)));
  pr('#appSeg', S.app); pr('#routeSeg', S.route); pr('#techSeg', S.tech); pr('#endSeg', S.end); pr('#wxSeg', S.wx); pr('#rateSeg', S.rate); pr('#oatSeg', S.oat); $('#techBox').hidden = S.app !== 'loc';
  const w = S.wd === TRK ? -S.ws : S.ws; $('#wsSl').value = w; setOut('#wsOut', w ? Math.abs(w) + ' kt ' + (w < 0 ? 'headwind' : 'tailwind') : 'calm'); for (const [id, G] of SWG) $(id).checked = G.every(k => S.show.includes(k));
  setOut('#wxOut', { clear: 'No low cloud.', above: `Cloud base 2,300 ft: above the DA (${fmt(MIN.C.da)} ft) and the MDA (${fmt(MIN.C.mda)} ft).`, below: 'Cloud base 1,850 ft: you see nothing at the minimum.' }[S.wx]);
  $$('#items [data-i]').forEach(b => { const o = b.dataset.i === S.item; b.classList.toggle('on', o); b.setAttribute('aria-expanded', o); });
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); setOut('#hudT', S.app === 'ils' ? 'ILS 14' : 'LOC 14');
  if (LES) LES.refresh(); visibility(); changed();
}
const NOAC = ['msa', 'north', 'elev', 'circ', 'lights', 'comm', 'spot', 'notes', 'cat'];
function visibility() {
  visGroups(); const cab = inCab(S.view); S.hideAc = S.view === 'foc' && (NOAC.includes(S.foc) || S.foc === 'grad' ||  ['da', 'rvr', 'cold', 'dah', 'mda', 'rdh', 'mapt', 'title', 'maicon', 'matext', 'malt', 'freq', 'course', 'locsym', 'sdf', 'gstab'].includes(S.foc) && !near(S.foc));
  const pth = S.show.includes('path') || S.view === 'chase' || S.view === 'side' || S.view === 'over' || S.view === 'plan' || (S.view === 'foc' && !S.hideAc); PATHL.visible = CURT.visible = pth && !cab;
  terrU.uTaws.value = S.high ? 1 : 0; terrU.uAlt.value = Y(S.high || 9000); const q = MIN[S.cat]; setLabel(lbDA, 'DA ' + S.cat, fmt(q.da) + ' ft');
}
// Zeichen mit Blick auf einen Ort: das Flugzeug erscheint nur, wenn es gerade dort fliegt
function near(k) { const a = S.ac, R = { da: [0, 2.6], dah: [0, 2.6], rvr: [0, 1.4], mda: [-2, 5.6], rdh: [-0.4, 0.6], mapt: [-3, 3.2], matext: [-9, 1.4], malt: [-9, 1.4], maicon: [-9, 1.4], title: [-1, 4.5], freq: [0, 13], locsym: [0, 13], sdf: [3, 9], cold: [2.6, 9.5], gstab: [0, 10] }[k]; if (!R) return false; const m = a.ph === 'ga' || a.ph === 'turn' || a.ph === 'end'; return a.ph === 'nebar' ? a.s >= R[0] && a.s <= R[1] : (m && R[0] < -1) || (a.ph === 'td' && R[0] < 0); }
function buildInfo() {
  $('#specs').innerHTML = [['3° glide path', '318 ft per NM'], ['Rate of descent at 3°', 'ground speed × 5'], ['Width of 1 radial', 'distance ÷ 60'], ['MSA', '984 ft within 25 NM'], ['Clearance: initial · intermediate', '984 · 492 ft'], ['Clearance: final (LOC with FAF)', '246 ft'], ['Missed approach, standard', '2.5 %'], ['Cold: per 10 °C below ISA', '4 % of the height']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const ch = resize.w !== w || resize.h !== h; resize.w = w; resize.h = h;
  renderer.setSize(w, h, false); camera.aspect = w / h; free(); camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); LIGHT.material.uniforms.uS.value = h / 130; dirty = true; if (ch && LES) { KARTE.aim(); go(S.view, true); }
}
window.addEventListener('resize', resize);
let lastPanel = 0;
function changed() { dirty = true; lastPanel = 0; }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  placeOwn();
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; }
  else { followCam(); if (!inCab(S.view)) controls.update(); }
  const low = hAt(camera.position.x, camera.position.z), cab = inCab(S.view); if (!cab) { const g = low + 0.004; if (camera.position.y < g) { camera.position.y = g; camera.lookAt(controls.target); } }
  skyU.uHigh.value = 0.35 + 0.35 * clamp((camera.position.y - 1) / 6, 0, 1); haze();
  { const nr = clamp(Math.min(camera.position.y - low, cab ? 9 : camera.position.distanceTo(controls.target)) * 0.06, 0.0008, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  if (S.view === 'foc') { const h = S.hideAc; visibility(); if (h !== S.hideAc) dirty = true; } scaleOwn(); placeOwn(); terrLod(); drawDrop(); if (!OWN.visible) DROP.visible = false; setLabel(lbOwn, 'E195-E2', f10(S.ac.ind) + ' ft'); faceFix();
  CU.step(); TREES.step(camera.position);
  renderer.render(scene, camera); updLabels(); updCall(now); KARTE.draw(dt);
}
function tick(now) {
  if (!window.CHART_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else acUpdate(); render(now, dt);
  if (now - lastUi > 150) { lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } setOut('#phase', phName()); if (document.activeElement !== $('#tSl') || S.play) $('#tSl').value = S.t / flEnd() * 1000; if (LES && LES.current >= 0) lesAfter(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 150; controls.minDistance = 0.03; controls.maxPolarAngle = Math.PI * 0.55; camera.far = 320; camera.updateProjectionMatrix();
S.said = {}; Object.assign(S, DEF, { show: ['path', 'fix'], rate: 8 }); flight(); KARTE.mode('card'); buildLessons(); buildInfo(); applyTheme();
let tab0 = 'lessons';
Rahmen.init({ onTab: n => {
  const was = tab0; tab0 = n; if (n === 'practice') { if (!S.quiz) newQuestion(); changed(); return; }
  if (S.quiz || QZ.saved) { quizOff(); Object.assign(S, DEF, { show: ['path', 'fix'], rate: 8 }); KARTE.aim(); startAt('sorux'); go('over'); }
  if (n === 'chart' && was !== 'chart') { if (!phone()) KARTE.mode('half'); S.capOn = false; KARTE.aim(); go(S.view); } else if (was === 'chart' && S.chart === 'half') { KARTE.mode('card'); KARTE.aim(); go(S.view); }
  if (n === 'fly' && S.view === 'foc') { S.item = ''; S.foc = ''; KARTE.aim(); KARTE.caption(); S.show = ['path', 'fix']; go('over'); } syncUi();
}, onLayout: resize });
if (LES.current < 0) { startAt('sorux'); }
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
