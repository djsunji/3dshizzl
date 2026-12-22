// Start: Flug abspielen, Beschriftungen, Kameras (auch Umschauen im Cockpit), Kartenvorhang, Werte oben rechts, Ansage, Menü «Fly», Bildschleife.
// In den Ansichten aus dem Cockpit wird die Kabine in einem zweiten Durchgang in echter Grösse gezeichnet.

/* ---------- Ansagen und Zeit ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4500); }
let lastFt = 0;
function acUpdate() { flight(); S.t = clamp(S.t, FL.t[0], flEnd()); Object.assign(S.ac, acAt(S.t)); const a = S.ac, j = Math.min(FL.ft.length - 1, a.i + 1); a.ias = 101; a.vs = (FL.ft[j] - FL.ft[a.i]) / DT * 60; a.pitch = 1.2 + a.vs / 180; }
function once(k, f) { if (S.said[k]) return; S.said[k] = 1; f(); }
const deg = d => Math.abs(Math.round(d)) + '° ' + (d < 0 ? 'left' : 'right');
const EVT = {
  turn: e => ['amber', S.fix === 'half' ? 'Halfway, ' + nm(Math.abs(e.q)) + ' off' : nm(Math.abs(e.q)) + ' off after ' + Math.round(e.s) + ' NM', 'Turn ' + deg(e.d)], back: e => ['green', 'On the line again', 'Turn ' + deg(e.d)], check: e => ['amber', 'Heading indicator ' + Math.round(e.d) + '° wrong', 'Set it to the compass'],
  aim: () => ['blue', 'Aiming off', '2 NM right of Langenthal'], line: () => S.mode === 'lost' ? ['blue', 'Decision', 'East to the A12 motorway'] : ['green', 'Railway below', 'Turn left, follow it'], town: () => ['green', 'Langenthal', 'Aerodrome on the left'],
  decide: () => ['amber', 'Low cloud ahead', 'Divert to Ecuvillens'], unsure: () => ['red', 'Nothing fits any more', 'Unsure of position'], found: () => ['green', 'A12 and Lac de la Gruyère', 'Position known, turn north'], resume: () => ['green', 'Fribourg', 'Set course to Langenthal'],
};
function events() {
  const a = S.ac; for (const e of FL.ev) if (S.t >= e.t && S.t < e.t + 60) once(e.n, () => say(...EVT[e.n](e)));
  if (S.mode === 'man') return; for (const c of CPS) if (S.mode === 'leg' && Math.abs(a.q) < 1.5 && a.s >= c.s && a.s < c.s + 0.8) once(c.n, () => say('blue', c.n, mmss(S.t) + ' min'));
  if (S.t >= flEnd() - 1) once('end', () => say(FL.miss < 1 ? 'green' : 'red', 'After ' + mmss(S.t) + ' min', S.mode === 'divert' ? 'Ecuvillens' : FL.miss < 1 ? 'Langenthal' : nm(FL.miss) + ' off'));
}
function advance(dt) {
  if (S.mode === 'man') { manStep(dt); return; }
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; events(); if (S.hold > 4) { S.hold = 0; startAt(S.from); go(S.view); } return; }
  S.hold = 0; S.t += dt * S.rate; acUpdate(); events();
}

/* ---------- Flugzeug im Bild ---------- */
function placeOwn() { const a = S.ac; OWN.position.set(a.x, Y(a.ft), a.z); OWN.rotation.set(a.bank * DEG, headRot(a.hdg), a.pitch * DEG); }
function scaleOwn() { const px = { chase: 115, side: 80, top: 46, over: 50 }[S.view] || 50; OWN.scale.setScalar(inCab(S.view) ? 1 : clamp(camera.position.distanceTo(OWN.position) * PX.k * px / OWNL, 1, 6000)); }

/* ---------- Beschriftungen im Bild ---------- */
const inCab = v => v === 'pilot' || v === 'left' || v === 'right', out = () => !inCab(S.view), ground = (p, h) => () => V(p.x, hAt(p.x, p.z) + (h || 0.05), p.z), hidePl = () => S.mode === 'man' && !MAN.done && !WH.shown;
label('Lausanne', 'La Blécherette, 2,041 ft', '#7c3aed', ground(DEP), () => !hidePl(), 2); label('Langenthal', 'aerodrome, 1,575 ft', '#7c3aed', ground(DST), () => !hidePl(), 2);
for (const k of ['moudon', 'belfaux', 'schiff', 'laupen', 'a6', 'emme']) label(PL[k].n, () => nm(PL[k].s) + ' · ' + mmss(PL[k].s / PLAN.gs * 3600), '#1d6fe0', ground(PL[k]), () => !hidePl(), 3);
for (const k of ['romont', 'fribourg', 'bern', 'madiswil', 'gruyere', 'murten', 'wohlen', 'burgdorf']) label(PL[k].n, '', '#64748b', ground(PL[k]), () => !hidePl(), 4);
label('Gibloux', 'mast, top 4,348 ft', '#e0364b', () => V(PL.gibloux.x, Y(MAST.gibloux), PL.gibloux.z), () => S.high || S.spot === 'gibloux' && S.view === 'spot', 1); label('Bantiger', 'tower, top 3,704 ft', '#e0364b', () => V(PL.bantiger.x, Y(MAST.bantiger), PL.bantiger.z), () => S.high || S.spot === 'bantiger' && S.view === 'spot', 1);
label('Ecuvillens', 'aerodrome, 2,293 ft', '#16a34a', ground(PL.ecu), () => S.mode === 'divert', 1); label('TMA Bern', 'class D, 3,500 ft to FL100', '#2f7be0', () => { const p = pt(42.5, -4); return V(p.x, Y(10000), p.z); }, () => S.tma, 1); label('Planned position', '', '#1d6fe0', () => { const p = drPos(S.t); return V(p.x, hAt(p.x, p.z) + 0.05, p.z); }, () => S.mode === 'lost' && !inCab(S.view) && S.t < 650, 3);
const lbOwn = label('Cessna 172', '', MAG, () => V(OWN.position.x, OWN.position.y + 0.004 * OWN.scale.x, OWN.position.z), () => out() && S.view !== 'chase' && S.view !== 'spot' && S.pos && (S.play || S.t > 5), 1);
for (const o of LB) if (typeof o.small === 'function') o.small = (setLabel(o, o.txt, o.small()), 1);

// In den Lektionen nur, was zum Thema gehört (labels der Lektion); bei «spot» nur der gezeigte Ort
for (const o of LB) { const f = o.show; o.show = () => { if (!f()) return false; const l = curTab === 'lessons' && LES && LES.current >= 0 ? lessonItems[LES.current] : null; if (!l) return true; if (S.view === 'spot' && S.chart > 0.5) return false; return S.view === 'spot' ? !!PL[S.spot] && o === spotLb() : (l.labels || []).includes(o.txt); }; }
const spotLb = () => LB.find(o => o.txt === (S.spot === 'start' ? 'Lausanne' : S.spot === 'langenthal2' ? 'Langenthal' : S.spot === 'gibloux' ? 'Gibloux' : PL[S.spot].n)); let curTab = 'lessons';

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['top', 'Map', 'Map'], ['chase', 'Behind', 'Behind'], ['pilot', 'Pilot', 'Pilot'], ['left', 'Look left', 'Left'], ['right', 'Look right', 'Right']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches, dirT = t => V(Math.sin((t - CONV) * DEG), 0, -Math.cos((t - CONV) * DEG)), acP = () => V(S.ac.x, Y(S.ac.ft), S.ac.z), follows = v => v === 'chase' || inCab(v);
const SPOT = { gibloux: [1.5, 0.35, 160], bantiger: [1.6, 0.35, 200], start: [3.2, 0.9, 170], langenthal2: [3.4, 0.95, 160], schiff: [7, 0.55, 200], moudon: [6, 0.6, 200], laupen: [6, 0.65, 200], a6: [6, 0.7, 200], emme: [6, 0.65, 200] };   // Abstand, Höhe/Abstand, Blick von
const segNow = () => S.seg || [0, LEG];
function anchor(v) { if (follows(v)) return acP(); if (v === 'spot') { const p = PL[S.spot]; return V(p.x, hAt(p.x, p.z), p.z); } const [a, b] = segNow(), p = pt((a + b) / 2, S.mode === 'lost' ? 2.6 : 0); return V(p.x, 0.6, p.z); }
function frame(c) {                                    // Bildmitte neben die Werte rücken
  const hud = $('#hud'), hw = !phone() && hud && hud.offsetParent ? hud.offsetWidth + 16 : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize(); const sh = rt.multiplyScalar(hw / 2 * D * PX.k * 0.45); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
const camPose = id => id !== 'top' ? camPose0(id) : frame(camPose0(id));
function camPose0(id) {
  const asp = Math.max(0.5, camera.aspect), a = S.ac, t = anchor(id), u = V(0, 1, 0), tan = Math.tan(20 * DEG);
  if (id === 'chase') { const b = 0.05 * Math.max(phone() ? 1.15 : 1, 1.15 / asp), d = dirT(a.trk), n = dirT(a.trk + 90); return { t: t.clone().addScaledVector(d, b * 1.3).addScaledVector(u, -b * 0.16), p: t.clone().addScaledVector(d, -b).addScaledVector(n, b * 0.24).addScaledVector(u, b * 0.4) }; }
  if (inCab(id)) return { p: t.clone(), t: t.clone().addScaledVector(dirT(a.hdg), 0.02) };
  if (id === 'spot') { const ch = S.chart > 0.5, q = ch ? [4.2, 0, 180] : SPOT[S.spot] || [6, 0.6, 200], f = q[0] * Math.max(1, 1.2 / asp), d = dirT(q[2]), m = MAST[S.spot] && !ch ? 0.06 : 0; return { t: t.clone().add(V(0, m, 0)), p: t.clone().addScaledVector(d, f).addScaledVector(u, f * (ch ? 3 : q[1])) }; }
  const [s0, s1] = segNow(), hw = (s1 - s0) / 2 * NM, w = phone() ? 1.12 : 1.18;
  if (id === 'top') { const k = asp * (phone() ? 1 : 1 - 268 / stage.clientWidth * 0.8), D = Math.max(hw * Math.abs(UX) / k, hw * Math.abs(UZ)) * 1.16 + 3; return { t, p: t.clone().add(V(0, D / tan, 0.02)) }; }
  const D = Math.max(hw / (tan * asp) * w, hw * 0.75 / tan) + 5, d = dirT(TT + 97).multiplyScalar(0.72).add(V(0, S.tma || S.mode === 'divert' ? 0.42 : 0.62, 0)).normalize(); return { t, p: t.clone().addScaledVector(d, D) };
}
let tw = null, lastAnchor = null, lastTrk = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function setFov() { const f = inCab(S.view) ? (camera.aspect < 1.3 ? 66 : 60) : 40; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); } PX.k = 2 * Math.tan(camera.fov * DEG / 2) / (stage.clientHeight || 1); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function go(id, instant) {
  const cab0 = inCab(S.view); if (id === 'spot' && !PL[S.spot]) id = 'over'; if (hidePl() && !inCab(id) && id !== 'chase') id = 'pilot'; S.view = id; setFov(); if (inCab(id)) { S.look = id === 'left' ? -84 : id === 'right' ? 72 : 0; S.tilt = id === 'pilot' ? -7.5 : id === 'left' ? -15 : -12; } controls.enabled = !inCab(id); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = anchor(id); lastTrk = S.ac.trk; camera.up.set(0, 1, 0);
  if (instant || inCab(id) || cab0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (!inCab(id)) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1300, p1: c.p, t1: c.t }; changed();
}
// Im Cockpit umschauen: ziehen
{ let dr = null; cv.addEventListener('pointerdown', e => { if (inCab(S.view)) dr = { x: e.clientX, y: e.clientY, l: S.look, t: S.tilt }; }); window.addEventListener('pointermove', e => { if (!dr) return; const k = camera.fov / stage.clientHeight; S.look = clamp(dr.l - (e.clientX - dr.x) * k, -110, 110); S.tilt = clamp(dr.t + (e.clientY - dr.y) * k, -48, 20); }); for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, () => { dr = null; }); }
const FX = new T.Quaternion().setFromEuler(new T.Euler(0, -Math.PI / 2, 0)), _q = new T.Quaternion(), _q2 = new T.Quaternion();
function followCam() {
  const an = anchor(S.view), v = S.view; if (tw) { const c = camPose(v); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastTrk = S.ac.trk; return; }
  if (inCab(v)) { OWN.scale.setScalar(1); placeOwn(); OWN.updateMatrixWorld(true); camera.position.copy(EYE).applyMatrix4(OWN.matrixWorld); camera.quaternion.copy(OWN.quaternion).multiply(FX).multiply(_q.setFromAxisAngle(V(0, 1, 0), -S.look * DEG)).multiply(_q2.setFromAxisAngle(V(1, 0, 0), S.tilt * DEG)); camera.updateMatrixWorld(); lastAnchor = an; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 5) { go(v); return; } camera.position.add(d); controls.target.add(d);
  if (v === 'chase') { const dh = w180(S.ac.trk - lastTrk) * DEG; lastTrk = S.ac.trk; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); }
}

/* ---------- Karte auf dem Boden: Überblenden und Vorhang ---------- */
let chNow = 0, wipeX = 0.5; const wipeEl = $('#wipe');
function chartTo(v) { S.chart = v; changed(); }
{ let on = false; const mv = e => { const r = stage.getBoundingClientRect(); wipeX = clamp((e.clientX - r.left) / r.width, 0.04, 0.96); }; wipeEl.addEventListener('pointerdown', e => { on = true; try { wipeEl.setPointerCapture(e.pointerId); } catch (x) {} mv(e); e.preventDefault(); }); wipeEl.addEventListener('pointermove', e => { if (on) mv(e); }); for (const n of ['pointerup', 'pointercancel']) wipeEl.addEventListener(n, () => { on = false; });
  wipeEl.addEventListener('keydown', e => { const d = { ArrowLeft: -0.04, ArrowRight: 0.04 }[e.key]; if (d) { wipeX = clamp(wipeX + d, 0.04, 0.96); e.preventDefault(); } }); }

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const a = S.ac; if (S.mode === 'man' && MAN.where) return row('Heading', dgTxt(a)) + row('Altitude', f100(a.ft) + ' ft') + row('Above ground', f100(agl()) + ' ft');
  if (S.mode === 'man' && !MAN.done) return row('Time', mmss(S.t)) + row('Heading', dgTxt(a)) + row('By the clock', nm(drS(S.t))) + row('Altitude', f100(a.ft) + ' ft', 0, 1) + row('TAS', kt(TAS), 0, 1);
  if (!S.play && S.t < 5) return row('True track', r3(TT) + '°') + row('Magnetic track', r3(mag(TT)) + '°') + row('Distance', nm(LEG)) + row('Heading', r3(mag(PLAN.hdg)) + '°') + row('Ground speed', kt(PLAN.gs)) + row('Flight time', mmss(legMin(LEG, PLAN.gs) * 60), 0, 1) + row('Wind', r3(FC[0]) + '° / ' + FC[1] + ' kt', 0, 1);   // Planung
  const n = nxt(), g = Math.round(a.err); return row('Time', mmss(S.t)) + row('Flown', nm(Math.max(0, a.s))) + row('Off the line', side(a.q), Math.abs(a.q) > 1 && S.mode !== 'divert' ? 'bad' : 'ok') + row('Heading', dgTxt(a), g ? 'bad' : 'ok') + (g ? row('Compass', cpTxt(a), 'bad') : '') + row('Ground speed', kt(a.gs)) + (S.mode === 'leg' ? row(n.n, 'in ' + mmss(Math.max(0, n.s - a.s) / a.gs * 3600), 0, 1) : '') + row('Altitude', f100(a.ft) + ' ft', 0, 1) + row('Wind', r3(windNow()[0]) + '° / ' + Math.round(windNow()[1]) + ' kt', 0, 1);
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Fly» ---------- */
const FLIGHTS = [['leg', 'Straight leg', 'Lausanne to Langenthal'], ['gyro', 'Heading indicator', 'The gyro drifts'], ['aim', 'Aiming off', 'To the railway'], ['divert', 'Diversion', 'To Ecuvillens'], ['lost', 'Unsure of position', 'Motorway as a line']];
$('#appPick').innerHTML = FLIGHTS.map(([m, n, s], i) => `<button type="button" data-m="${m}"${i === 4 ? ' class="wide"' : ''}>${n}<small>${s}</small></button>`).join('');
$$('#appPick [data-m]').forEach(b => b.addEventListener('click', () => { manOff(); const m = b.dataset.m; Object.assign(S, DEF, { mode: m, chart: S.chart, rate: S.rate, ft: S.ft, lines: m === 'aim' ? 'tal' : m === 'lost' ? 'a12' : '', ring: m === 'lost', cloud: m === 'divert' ? 'low' : 'cu' }); startAt(['s', { divert: 24, aim: 36 }[m] || 0]); go('over'); syncUi(); }));
const pick = (id, k, num) => $$(id + ' button').forEach(b => b.addEventListener('click', () => { re({ [k]: num ? +b.dataset.k : b.dataset.k, cmp: false }); syncUi(); }));
pick('#windSeg', 'wind'); pick('#fixSeg', 'fix'); pick('#checkSeg', 'check', 1);
$$('#visSeg button').forEach(b => b.addEventListener('click', () => { S.vis = +b.dataset.k; syncUi(); })); $$('#rateSeg button').forEach(b => b.addEventListener('click', () => { S.rate = +b.dataset.k; syncUi(); }));
$('#chartSl').addEventListener('input', e => { S.wipe = false; S.chart = +e.target.value / 100; chNow = S.chart; syncUi(); });
let slT = 0; $('#ftSl').addEventListener('input', e => { S.ft = +e.target.value; setOut('#ftOut', fmt(S.ft) + ' ft'); clearTimeout(slT); slT = setTimeout(() => { const t = S.t; flight(); S.t = t; acUpdate(); syncUi(); }, 150); });
const SW = [['#wipeBtn', 'wipe'], ['#fanBtn', 'fan'], ['#cpsBtn', 'cps'], ['#tmaBtn', 'tma'], ['#highBtn', 'high'], ['#cmpBtn', 'cmp'], ['#kneeBtn', 'knee']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (k === 'cmp' && S.cmp) go('top'); if (k === 'wipe' && S.wipe && inCab(S.view)) go('over'); changed(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (WH.shown && MAN.where || MAN.done) return; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { const R = S.mode === 'man' ? RATES : [1, 3, 5, 10, 20, 40]; S.rate = R.find(r => r > S.rate) || 1; syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !/checkbox|range/.test(e.target.type)) return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); }
  if (S.mode === 'man' && !MAN.where && e.target !== wipeEl && e.target.type !== 'range') { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -10, ArrowUp: 10 }[e.key]; if (d && !e.ctrlKey && !e.metaKey && !e.altKey) { dSteer(d); e.preventDefault(); } }
});
function flyTable() {
  const r = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`, e = FL.ev[0]; if (S.mode === 'man') return ''; if (S.mode === 'leg') return (e ? r('Track error · closing angle', Math.round(e.te) + '° · ' + Math.round(e.ca) + '°') + r('First turn', deg(e.d)) : r('Track error at the end', Math.round(Math.abs(oneIn60(FL.q[FL.end], LEG))) + '°')) + r('At Langenthal', missTxt()) + r('Time', mmss(flEnd()));
  return r('Time', mmss(flEnd())) + r('Result', S.mode === 'divert' ? 'Ecuvillens' : FL.miss < 1 ? 'Langenthal found' : missTxt());
}
function syncUi() {
  flight(); const pr = (id, k) => $$(id + ' button').forEach(b => b.setAttribute('aria-pressed', String(k === 'check' ? +S.check : S[k]) === b.dataset.k)), man = S.mode === 'man';
  $$('#appPick [data-m]').forEach(b => b.setAttribute('aria-pressed', S.mode === b.dataset.m)); for (const [i, k] of [['#windSeg', 'wind'], ['#fixSeg', 'fix'], ['#checkSeg', 'check'], ['#visSeg', 'vis'], ['#rateSeg', 'rate']]) pr(i, k); $$('[data-only]').forEach(e => { e.hidden = !e.dataset.only.split(' ').includes(S.mode); });
  $('#ftSl').value = S.ft; setOut('#ftOut', fmt(S.ft) + ' ft'); $('#chartSl').value = S.chart * 100; setOut('#chartOut', S.chart < 0.03 ? 'ground' : S.chart > 0.97 ? 'chart' : Math.round(S.chart * 100) + ' % chart'); for (const [id, k] of SW) $(id).checked = !!S[k];
  $$('#camSeg [data-v]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === S.view); b.hidden = hidePl() && ['over', 'top', 'chase'].includes(b.dataset.v); }); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate);
  setOut('#hudT', man ? (MAN.where ? 'Where are you?' : MAN.done ? 'Your flight' : 'You navigate') : FLIGHTS.find(f => f[0] === S.mode)[1]); if (S.cmp) S.fan = false; drawCmp(); drawLines(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } visibility(); changed();
}
function visibility() {
  const cab = inCab(S.view), sp = S.view === 'spot'; LB.forEach(o => o.d.toggleAttribute('data-ar-keep', sp)); stage.classList.toggle('nah', cab); stage.classList.toggle('hinten', S.view === 'chase'); DONE.visible = NEXT.visible = S.pos && !cab && !S.cmp && !sp && (S.play || S.t > 5); CMPL.visible = S.cmp && !cab; TMAG.visible = S.tma; LINEL.visible = !!S.lines; wipeEl.hidden = !S.wipe; OWN.userData.hide = !S.pos || sp || !S.play && S.t < 5;
  const it = S.cmp ? Object.keys(COLF).map(f => [COLF[f], NAMF[f]]) : [[MAG, 'Flown']]; if (!S.cmp && S.fan && S.view !== 'chase') it.push(['#ff8c1a', '5° and 10° from the start'], ['#4dbfff', '5° and 10° to the destination']); if (S.high) it.push(['#38b6f2', '5 NM on each side']); if (S.ring && S.mode === 'lost') it.push(['#ffb81f', 'Possible places']); if (S.lines) it.push([LCOL[S.lines.split(' ')[0]], S.lines === 'tal' ? 'Railway and river' : 'Motorway']);
  $('#legend').hidden = cab || sp || !S.pos || S.wipe; $('#legend').innerHTML = it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('');
}
function buildInfo() {
  $('#specs').innerHTML = [['Leg', '60 NM, track 051° true, 048° magnetic'], ['Cessna 172, cruise', '110 kt TAS'], ['Forecast wind', '300° / 20 kt'], ['Heading, ground speed', '038° magnetic, 115 kt'], ['Scale 1:500,000', '1 cm = 5 km = 2.7 NM'], ['1 in 60', '1 NM off after 60 NM = 1°'], ['Circle of uncertainty', '10 % of the distance']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); terrU.uDpr.value = Math.max(1, renderer.getPixelRatio() * 0.85); camera.aspect = w / h; camera.updateProjectionMatrix(); terrU.uRes.value.set(cv.width, cv.height); setFov(); KARTE.redraw(); dirty = true; }
window.addEventListener('resize', resize);
let lastPanel = 0; function changed() { dirty = true; lastPanel = 0; }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
OWN.traverse(o => o.layers.enable(1)); { const l = new T.PointLight(0xffffff, 0.5, 0.004, 1); l.position.copy(EYE).add(V(-0.0002, 0.0002, 0.0003)); l.layers.set(1); OWN.add(l); }   // Licht in der Kabine
scene.traverse(o => { if (o.isLight && !o.isPointLight) o.layers.enable(1); }); renderer.autoClear = false;
function render(now, dt) {
  const cab = inCab(S.view); placeOwn();
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; }
  else { followCam(); if (!cab) controls.update(); }
  const low = hAt(camera.position.x, camera.position.z); if (!cab && camera.position.y < low + 0.03) { camera.position.y = low + 0.03; camera.lookAt(controls.target); }
  chNow = Math.abs(S.chart - chNow) < 0.01 || !dt ? S.chart : chNow + (S.chart - chNow) * Math.min(1, dt * 5); const h = Math.max(0, camera.position.y - low), near = cab || S.view === 'chase', vis = S.vis && near;
  terrU.uChart.value = S.wipe ? 0 : cab ? 0 : chNow; terrU.uWipe.value = S.wipe && !cab ? wipeX : -1; wipeEl.style.left = wipeX * 100 + '%'; terrU.uLine.value = S.line && !(cab && !S.fan && S.mode !== 'leg') && S.pos ? (cab ? 0.0 : 1) : 0; terrU.uFan.value = S.fan && !near ? 1 : 0; terrU.uBand.value = S.high ? 1 : 0;
  terrU.uFogD.value = 0.0095 / Math.max(1, h / 4); terrU.uVis.value = vis ? S.vis : 0; terrU.uCurve.value = near ? 1 : 0; terrU.uT.value = now / 1000 % 1000; skyU.uHigh.value = 0.35 + 0.35 * clamp((camera.position.y - 1) / 9, 0, 1); skyU.uHaze.value = vis ? clamp(1.25 - S.vis / 40, 0, 1) : 0;
  const nr = clamp(Math.min(h, cab ? 9 : camera.position.distanceTo(OWN.position) || 9) * 0.06, 0.004, 4); scaleOwn(); placeOwn(); terrLod(); drawPath(); drawDrop(); drawRings(); if (cab) DIALS.draw(); CU.step(); TMAG.visible = S.tma && !cab; LINEL.material.depthTest = near; setLabel(lbOwn, 'Cessna 172', Math.abs(S.ac.q) < 0.15 || S.mode === 'divert' ? f100(S.ac.ft) + ' ft' : side(S.ac.q));
  if (Math.abs(nr - camera.near) > camera.near * 0.1 || camera.far < 1) { camera.near = nr; camera.far = 700; camera.updateProjectionMatrix(); }
  renderer.clear(); OWN.visible = !cab && !OWN.userData.hide; renderer.render(scene, camera);
  if (cab) { const n0 = camera.near; OWN.visible = true; camera.layers.set(1); camera.near = 0.00012; camera.far = 0.05; camera.updateProjectionMatrix(); renderer.clearDepth(); const k0 = keyL.intensity, h0 = hemiL.intensity; keyL.intensity *= 0.5; hemiL.intensity *= 0.7; renderer.render(scene, camera); keyL.intensity = k0; hemiL.intensity = h0; camera.layers.set(0); camera.near = n0; camera.far = 700; camera.updateProjectionMatrix(); }
  updLabels(); updCall(now); KNEE.draw(now); KARTE.step();
}
function tick(now) {
  if (!window.VFRNAV_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else acUpdate(); moveParts(S.play ? dt : 0); render(now, dt);
  if (now - lastUi > 150) { lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } if (!$('[data-panel=fly]').hidden && now - lastPanel > 300) { lastPanel = now; setOut('#flyTbl', flyTable()); } if (LES && LES.current >= 0) lesAfter(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 330; controls.minDistance = 0.02; controls.maxPolarAngle = Math.PI * 0.55; camera.far = 700; camera.updateProjectionMatrix();
S.said = {}; flight(); buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { curTab = n;
  if (n === 'practice') practice(); else if (n === 'navigate') navOpen();
  else { quizOff(); if (S.mode === 'man') manOff(); if (n === 'lessons' && LES.current >= 0) setupLesson(LES.current); else { if (!inCab(S.view)) S.seg = null; startAt(S.from); go(S.view); syncUi(); } } changed();
}, onLayout: resize });
if (LES.current < 0) { Object.assign(S, DEF, { rate: 20 }); startAt(['s', 4]); go('over', true); }
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
