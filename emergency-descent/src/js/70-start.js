// Start: Flug abspielen, Ansage, Beschriftungen, Kameras, Werte oben rechts, Menüs «Scenario» und «Train», Grösse, Bildschleife.

/* ---------- Flug abspielen: «auto» zeigt die erste Minute langsam und den Sinkflug schnell ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
const f100M = h => fmt(h);
// Ansagen in der Reihenfolge des Flugs: [Schlüssel, Sekunde, Farbe, klein, Text]
function callList() {
  const R = FL, r = R.r, e = R.ev || {}, K = LEAK[R.o.leak], L = []; if (K.bang) L.push(['bang', TEV, 'red', 'Bang', K.n]); else if (K.fast) L.push(['bang', TEV, 'amber', 'Fault', K.n]);
  if (!r) return L; if (r.warn > 0) L.push(['warn', r.warn, 'red', 'Master warning', 'Cabin altitude 10,000 ft']); if (r.drop > 0) L.push(['drop', r.drop, 'amber', 'Cabin 14,000 ft', 'Passenger masks drop']); if (e.mask) L.push(['mask', e.mask, 'green', 'Crew', 'Oxygen masks on']); if (e.cd) L.push(['cd', e.cd, 'amber', 'No reaction', 'Automatic descent in 15 s']); if (e.desc) L.push(['desc', e.desc, 'green', e.auto ? 'Autopilot' : 'Crew', 'Emergency descent']);
  if (r.out) L.push(['out', r.out, 'red', 'Too late', 'Crew unconscious']); if (e.call) L.push(['call', e.call, 'blue', 'ATC', 'MAYDAY, squawk 7700']); if (R.lowT > 0) L.push(['low', R.lowT, 'red', 'Too low', 'Below the grid MORA']); if (r.b14 > 0 && !r.crash) L.push(['b14', r.b14, 'green', 'Cabin', 'Below 14,000 ft']); if (R.o2T > 0) L.push(['o2', R.o2T, 'red', 'Passengers', 'Oxygen used up']);
  if (r.t10 > 0 && !r.crash) L.push(['t10', r.t10, 'green', 'Level', '10,000 ft']); if (r.crash) L.push(['crash', R.n - 1, 'red', 'Terrain', 'The mountain was higher']); return L;
}
flHooks.push(R => { R.lowT = R.o2T = 0; for (let i = TEV; i < R.n; i++) { if (!R.lowT && R.PH[i] !== 'crz' && R.A.h[i] < R.A.mora[i] - 100) R.lowT = i; if (!R.o2T && R.A.o2[i] <= 0 && R.A.ca[i] > CAB.drop) R.o2T = i; } R.calls = callList(); });
const once = (k, f) => { if (S.said[k]) return; S.said[k] = 1; f(); };
function seen() { if (FL.calls) for (const c of FL.calls) if (c[1] <= S.t) S.said[c[0]] = 1; callT = 0; }
function events() {
  if (S.quiz) return; if (S.mode === 'game' && !GAME.over) { const a = S.ac, K = LEAK[GAME.o.leak]; if (S.t >= TEV && K.bang) once('bang', () => say('red', 'Loud bang', 'Fog in the cabin')); if (a.ca > CAB.warn) once('warn', () => say('red', 'Master warning', 'Cabin altitude 10,000 ft')); if (a.drop) once('drop', () => say('amber', 'Cabin 14,000 ft', 'Passenger masks drop')); if (a.h < a.mora - 100 && GAME.c.desc) once('low', () => say('red', 'Too low', 'Below the grid MORA')); if (a.out) once('out', () => say('red', 'Too late', 'Crew unconscious', 8000)); if (a.o2 <= 0 && a.ca > CAB.drop) once('o2', () => say('red', 'Passengers', 'Oxygen used up')); return; }
  for (const c of FL.calls) if (S.t >= c[1]) once(c[0], () => say(c[2], c[3], c[4], c[0] === 'crash' || c[0] === 'out' ? 7000 : 3600));
}
function autoRate() {
  const t = S.t, R = FL; if (S.mode === 'game') { const L = GAME.log; return GAME.over ? 8 : t < TEV - 1 ? 2 : !L.mask ? (S.ac.ca < CAB.warn ? 3 : 1) : L.desc && L.atc && t > L.desc + 20 ? 10 : 2; }
  const e = R.ev, r = R.r, cab = inCab(S.view), i0 = r.i0; if (t < TEV - 1) return 3; if (!R.o.leak || !LEAK[R.o.leak].fast && t < r.warn - 3) return 14; if (i0 > 0 && t > i0 + (cab ? 20 : 6)) return r.t10 > 700 || r.t10 < 0 ? 24 : 12; if (i0 < 0 && t > TEV + 30) return r.out && Math.abs(t - r.out) < 8 ? 2 : 14; return cab ? 1 : 2.5;
}
const rateNow = () => S.rate === 'auto' ? autoRate() : S.rate;
const showEnd = () => Math.min(flEnd(), shownEnd(FL));
function advance(dt) {
  if (S.mode === 'game') { if (!GAME.run) return; if (GAME.over) { if (S.t < flEnd()) { S.t = Math.min(flEnd(), S.t + dt * rateNow()); acUpdate(); } return; } S.t += dt * rateNow(); gameStep(); acUpdate(); events(); if (GAME.over) { S.t = Math.min(S.t, flEnd()); flHooks.forEach(f => f(FL)); acUpdate(); seen(); if (inCab(S.view)) go('side'); syncUi(); } return; }
  if (S.t >= showEnd() - 0.01) { S.wait = (S.wait || 0) + dt; if (S.wait > 4) startAt(S.from); return; }
  S.wait = 0; S.t = Math.min(showEnd(), S.t + dt * rateNow()); acUpdate(); events();
}
// t: Sekunde des Flugs, ab der gespielt wird
function startAt(t) { flight(); if (S.mode === 'game') return; S.from = t; S.t = clamp(t, 0, Math.max(0, flEnd() - 1)); S.wait = 0; S.said = {}; acUpdate(); seen(); placeAc(-1); }

/* ---------- Beschriftungen im Bild ---------- */
const out3 = () => !inCab(S.view), far = () => out3() && S.view !== 'chase', atI = i => () => { const j = clamp(Math.round(i()), 0, FL.n - 1); return serP(FL, j); }, ready = () => far() && !S.quiz && !!FL.r && (S.mode !== 'game' || GAME.over);
const lbOwn = label('A321neo', '', COL.own, () => V(OWN.position.x, OWN.position.y + 0.009 * OWN.scale.x, OWN.position.z), () => far() && !(S.ac.t >= FL.n - 3 && FL.r && FL.r.crash), 1);
const mark = (n, small, c, i, pr, dn) => { const l = label(n, small, c, atI(i), () => ready() && i() > 0 && i() <= S.t + 1, pr); if (dn) l.d.classList.add('dn'); return l; };
mark('Leak', '', '#0e1b2c', () => TEV, 4); mark('Descent starts', '', COL.ok, () => FL.r.i0, 3, true); mark('Below 14,000 ft', 'cabin', COL.mid, () => FL.r.b14, 3); mark('Oxygen used up', 'passengers', COL.red, () => FL.o2T, 1); mark('Terrain', '', COL.red, () => FL.r.crash ? FL.n - 1 : 0, 1);
const lbLvl = mark('10,000 ft', '', COL.ok, () => FL.r.crash ? 0 : FL.r.t10, 2);
label('Grid MORA', '', COL.floor, () => { const c = gridAt(-44, 6); return V((c.x0 + c.x1) / 2, Y(c.alt) + 1.6, (c.z0 + c.z1) / 2 + 10); }, () => far() && S.grid, 2);
for (const k in APT) label(APT[k].n, '', '#1d6fe0', () => V(APT[k].x, hY(APT[k].x, APT[k].z) + 0.4, APT[k].z), () => far(), 5);
const lbT = TRAF.map((q, i) => label('FL' + q[1], '', COL.traf, () => TRG ? V(TRG[i].position.x, TRG[i].position.y + 0.008 * TRG[i].scale.x, TRG[i].position.z) : V(0, 0, 0), () => S.traf && out3() && !!TRG && TRG[i].visible, 2));
function labelTexts() { const a = S.ac; setLabel(lbOwn, 'A321neo', altS(a.h)); const t = FL.r && FL.r.i0 > 0 ? FL.r.t10 - FL.r.i0 : 0; setLabel(lbLvl, '10,000 ft', t > 0 ? mmss(t) + ' min' : ''); }

/* ---------- Kameras ---------- */
const VIEWS = [['side', 'Side', 'Side'], ['over', 'Overview', 'All'], ['top', 'From above', 'Top'], ['chase', 'Behind', 'Behind'], ['deck', 'Cockpit', 'Cockpit'], ['cabin', 'Cabin', 'Cabin']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches;
const dirT = t => V(Math.sin(t * DEG), 0, -Math.cos(t * DEG)), acP = () => V(S.ac.x, Y(S.ac.h), S.ac.z), FOV = 40;
// Weg im Bild einpassen: alle Punkte in Bildrichtung messen; px: frei zu haltende Ränder [links, rechts, oben, unten]
function fit(P, dir, px) {
  const v = V(...dir).normalize(), r = V(0, 1, 0).cross(v).normalize(), u = v.clone().cross(r), W = stage.clientWidth || 1, H = stage.clientHeight || 1, tv = Math.tan(FOV * DEG / 2), k = 2 * tv / H, c = V(0, 0, 0); P.forEach(p => c.add(p)); c.multiplyScalar(1 / P.length);
  const w = Math.max(60, W - px[0] - px[1]), h = Math.max(50, H - px[2] - px[3]); let D = 0, off = null; P.forEach(p => { D = Math.max(D, p.distanceTo(c) * 3); }); D = Math.max(20, D);
  for (let n = 0; n < 10; n++) { let a = 1e9, b = -1e9, e = 1e9, f = -1e9; for (const p of P) { const q = p.clone().sub(c), z = D - q.dot(v), s = 1 / Math.max(0.2 * D, z) / k, x = q.dot(r) * s, y = q.dot(u) * s; a = Math.min(a, x); b = Math.max(b, x); e = Math.min(e, y); f = Math.max(f, y); } D = Math.max(12, D * Math.max((b - a) / w, (f - e) / h)); off = [(a + b) / 2, (e + f) / 2]; c.addScaledVector(r, off[0] * k * D * 0.8).addScaledVector(u, off[1] * k * D * 0.8); }
  const t = c.addScaledVector(r, (px[1] - px[0]) / 2 * k * D).addScaledVector(u, (px[2] - px[3]) / 2 * k * D); return { t, p: t.clone().addScaledVector(v, D) };
}
function camPose(id) {
  const a = S.ac, u = V(0, 1, 0), ph = phone();
  if (id === 'chase' || inCab(id)) { const d = dirT(a.hdg), r = dirT(a.hdg + 90), t = acP(), b = 8.5; return { t: t.clone().addScaledVector(d, b * 0.8).addScaledVector(u, -b * 0.2), p: t.clone().addScaledVector(d, -b).addScaledVector(r, b * 0.36).addScaledVector(u, b * 0.3) }; }
  const R = FL, live = S.mode === 'game' && !GAME.over, P = [], e = live ? 0 : shownEnd(R);
  if (live) { const s = WHERE[GAME.o.at].s; for (const q of [-28, 0, 26, 52]) { const p = rtAt(s + q); P.push(V(p.x, Y(GAME.o.fl * 100), p.z), V(p.x, hY(p.x, p.z), p.z)); } } else for (let i = 0; i <= e; i += Math.max(4, Math.floor(e / 40))) { P.push(serP(R, i)); if (id !== 'top') P.push(V(R.A.x[i], hY(R.A.x[i], R.A.z[i]), R.A.z[i])); }
  if (S.grid && id !== 'side') for (const [x, z] of [[-62, -70], [-20, 60]]) P.push(V(x, 6, z));
  if (id === 'top') return fit(P, [0, 1, 0.012], ph ? [30, 30, 60, 160] : [90, 300, 70, 200]);
  if (id === 'over') return fit(P, [-0.72, 0.62, 0.55], ph ? [20, 20, 50, 150] : [60, 230, 60, 190]);
  // lange Wege: steiler von oben, sonst liegt der unscharfe Rand des Geländes vorn im Bild
  const px = ph ? [24, 24, 70, 150] : [60, 130, 90, 200], c = fit(P, [-0.97, 0.2, 0.1], px); return c.p.x > EXT.x0 + 15 ? c : fit(P, [-0.93, 0.46, 0.1], px);
}
let tw = null, lastAnchor = null, lastH = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  const was = S.view; S.view = id; $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); LOOK.yaw = LOOK.pitch = 0; controls.enabled = !inCab(id); lastAnchor = acP(); lastH = S.ac.hdg; camera.up.set(0, 1, 0); placeAc(-1); visibility();
  if (inCab(id)) { tw = null; scrT = -1e9; changed(); if (LES) LES.refresh(); return; } setFov(FOV); const c = camPose(id);
  if (instant || inCab(was) || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; dirty = true; }
  else if (!tw || tw.p1.distanceTo(c.p) > 0.5) tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1200, p1: c.p, t1: c.t };
  changed(); if (LES) LES.refresh();
}
function followCam() {
  if (S.view !== 'chase') return; const an = acP(); if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastH = S.ac.hdg; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 14) { go(S.view, true); return; } camera.position.add(d); controls.target.add(d);
  const dh = w180(S.ac.hdg - lastH) * DEG; lastH = S.ac.hdg; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an);
}
function scaleAcs() {
  if (inCab(S.view)) { OWN.scale.setScalar(1); return; } const px = S.view === 'chase' ? 190 : 62, z = o => clamp(camera.position.distanceTo(o.position) * PX.k * px * (phone() ? 0.72 : 1) / LEN, 1, 900); OWN.scale.setScalar(z(OWN));
  if (S.traf) { const G = traffic(); G.forEach((g, i) => { const p = trPos(FL.o, i, S.t); g.position.set(p.x, Y(p.h), p.z); g.rotation.set(0, headRot(p.hdg), 0); g.visible = Math.abs(p.z) < 230; g.scale.setScalar(S.view === 'chase' ? OWN.scale.x * 0.8 : z(g) * 0.62); }); } else if (TRG) TRG.forEach(g => { g.visible = false; });
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const crewTxt = a => a.out ? 'unconscious' : a.mask ? 'mask on' : a.ca > CAB.drop ? Math.max(0, Math.round((1 - a.dose) * tuc(a.ca) / (LEAK[FL.o.leak].fast ? 2 : 1))) + ' s left' : 'no mask';
function hudHtml() {
  const a = S.ac; return row('Altitude', altS(a.h)) + row('Cabin altitude', f100(a.ca) + ' ft', a.ca > CAB.warn + 150 ? 'bad' : 'ok') + row('Rate of descent', Math.abs(a.vs) < 60 ? 'level' : a.vs > 0 ? 'climbing' : f100(-a.vs) + ' ft/min') + row('Speed', a.h > 26100 ? 'M .' + String(Math.round(a.mach * 100)).padStart(2, '0') : Math.round(a.cas) + ' kt', 0, 1)
    + row('Crew', crewTxt(a), a.out || !a.mask && a.ca > CAB.drop ? 'bad' : 'ok') + row('Passenger oxygen', a.drop ? mmss(a.o2) : 'not started', a.drop && a.o2 < 120 ? 'bad' : 'ok') + row('Minimum altitude', f100(a.floor) + ' ft', a.h < a.mora - 100 ? 'bad' : 'ok', 1);
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; }
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }

/* ---------- Menü «Scenario» ---------- */
const SCEN = [
  ['leak', 'What fails', Object.entries(LEAK).map(([k, v]) => [k, v.n, v.kind + (v.bang ? ', with a bang' : '')])], ['at', 'Where', Object.entries(WHERE).map(([k, v]) => [k, v.n, ''])], ['fl', 'Cruise level', [[330, 'FL330', ''], [350, 'FL350', ''], [390, 'FL390', '']]],
  ['react', 'Masks on after the warning', [[5, '5 s', ''], [15, '15 s', ''], [45, '45 s', ''], ['none', 'Never', '']]], ['auto', 'Automatic descent', [[0, 'Not fitted', ''], [1, 'Fitted', 'if nobody reacts']]],
  ['spd', 'Speed', [['max', 'High', 'M .81, then 335 kt'], ['dam', 'Hold', 'as at the failure']]], ['sb', 'Speedbrakes', [[1, 'Out', ''], [0, 'In', '']]], ['gear', 'Landing gear', [[0, 'Up', ''], [1, 'Down', 'speed limited']]], ['alt', 'Level off at', [['mora', 'Minimum altitude', 'then 10,000 ft'], ['100', '10,000 ft', 'whatever is below']]], ['lat', 'Direction', [['on', 'Straight ahead', ''], ['off', 'Turn off the route', '5 NM beside it'], ['back', 'Turn back', '']]], ['oxy', 'Passenger generators', [[12, '12 min', ''], [15, '15 min', ''], [22, '22 min', '']]],
];
$('#scn').innerHTML = SCEN.map(([k, n, L]) => `<div class="slrow"><span>${n}</span></div><div class="pick ${L.length === 3 ? 'three' : L.length === 4 && k !== 'leak' ? 'four' : ''}">${L.map(([v, t, s]) => `<button type="button" data-set="${k}:${v}">${t}${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div>`).join('');
const val = v => v === '' || isNaN(+v) || v === '100' ? v : +v;
$$('[data-set]').forEach(b => b.addEventListener('click', () => act(b.dataset.set)));
function resRows(R) {
  const r = R.r, o = R.o, q = (a, b, bad) => `<tr><td>${a}</td><td${bad ? ' class="badv"' : ''}>${b}</td></tr>`;
  return q('Highest cabin altitude', f100(r.max) + ' ft') + q('Above 25,000 ft', r.a25 > 200 && r.i0 < 0 ? 'until the end' : mmss(r.a25) + ' min', r.a25 > 150) + (r.out ? q('Crew', 'unconscious after ' + Math.round(r.out - TEV) + ' s', true) : '') + q('Cabin back below 14,000 ft', r.b14 > 0 ? mmss(r.b14 - r.drop) + ' min' : r.crash ? 'terrain' : 'never', r.b14 < 0) + q('First level-off', r.lvl > 0 ? f100(R.A.h[r.lvl]) + ' ft' : '–') + (r.lvl > 0 ? q('Descent', `${mmss(r.time)} min, ${Math.round(r.dist)} NM`) + q('Average rate', f100(r.rate) + ' ft/min') : '') + q('Passengers without oxygen', r.noO2 ? mmss(r.noO2) + ' min' : 'no', !!r.noO2) + (r.low > 3 ? q('Below the minimum', mmss(r.low) + ' min', true) : '');
}
function verdict(R) { const r = R.r; return r.crash ? [0, 'Flight into terrain.'] : r.out && !R.ev.auto ? [0, 'The crew is unconscious.'] : r.out ? [1, 'The autopilot brings the aircraft down. The crew can recover.'] : r.noO2 ? [0, 'Passenger oxygen runs out above 14,000 ft.'] : r.t10 < 0 ? [0, '10,000 ft is not reached.'] : R.o.spd === 'max' && LEAK[R.o.leak].bang ? [1, 'Fast descent. After a loud bang the high speed is a risk.'] : [1, 'Safe level reached in time.']; }

/* ---------- Menü «Train» ---------- */
$$('[data-g]').forEach(b => b.addEventListener('click', () => { const [k, v] = b.dataset.g.split(':'); gameCmd(k, v); }));
$('#gNew').addEventListener('click', () => startGame()); $('#gAgain').addEventListener('click', () => startGame({ ...GAME.o }));
function startGame(o) { S.mode = 'game'; S.rate = 'auto'; S.play = true; S.grid = S.traf = false; newGame(o); go(inCab(S.view) ? S.view : 'deck'); syncUi(); }
function gameUi() {
  const G = GAME; if (S.mode !== 'game' || !G.st) return; const r = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`, a = S.ac, c = G.c, L = G.log, live = G.run && !G.over;
  $('#gGo').hidden = G.run; $('#gIntro').hidden = live; $('#gCtl').hidden = !live; $('#gRes').hidden = !G.over; $('#gAgain').hidden = !G.over; $('#gNew').hidden = !G.over;
  $$('[data-g]').forEach(b => { const [k, v] = b.dataset.g.split(':'); const on = k === 'mask' ? !!c.mask : k === 'com' ? !!L.com : k === 'desc' ? !!c.desc : k === 'sb' || k === 'gear' ? !!c[k] : k === 'atc' || k === 'pa' ? !!L[k] : k === 'go' ? false : c[k] === v; b.setAttribute('aria-pressed', on); });
  setOut('#gTask', r('Flight', 'Basel area to the south, FL' + G.o.fl) + r('Position', WHERE[G.o.at].n) + r('Passenger generators', G.o.oxy + ' min') + r('Minimum altitude ahead', f100(a.floor) + ' ft'));
  if (G.res) { $('#gRes').className = 'verd' + (G.res.ok ? '' : ' bad'); setOut('#gRes', `<b>${G.res.h}</b><ul class="chk">${G.res.P.map(([k, t]) => `<li class="${k ? 'y' : 'n'}">${t}</li>`).join('')}</ul>`); }
}

/* ---------- Bedienung ---------- */
$('#cloudBtn').addEventListener('change', e => { S.cloud = e.target.checked; syncUi(); }); for (const [id, k] of [['#gridBtn', 'grid'], ['#trafBtn', 'traf']]) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (S.view !== 'chase' && out3()) go(S.view); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.mode === 'game' && !GAME.run) { gameCmd('go'); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { const L = ['auto', 1, 5, 20]; S.rate = L[(L.indexOf(S.rate) + 1) % L.length]; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function syncUi() {
  flight(); visibility(); gameUi(); $('#cloudBtn').checked = S.cloud; $('#gridBtn').checked = S.grid; $('#trafBtn').checked = S.traf; $$('[data-set]').forEach(b => { const [k, v] = b.dataset.set.split(':'); b.setAttribute('aria-pressed', S[k] === val(v)); });
  if (S.mode !== 'game' && FL.r) { const v = verdict(FL); $('#sVerd').className = 'verd' + (v[0] ? '' : ' bad'); setOut('#sVerd', '<b>' + v[1] + '</b>'); setOut('#sRes', resRows(FL)); }
  const pb = $('#playBtn'), on = S.play && (S.mode !== 'game' || GAME.run); pb.innerHTML = on ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', on ? 'Pause' : 'Play'); setOut('#rateBtn', S.rate === 'auto' ? 'Auto' : '×' + S.rate); if (LES) LES.refresh(); changed();
}
function visibility() {
  const f = out3(); PAST.visible = FUT.visible = f; CURT.visible = f; CURTM.opacity = S.view === 'chase' ? 0.4 : 1; DROP.visible = far(); ROUTE.visible = S.view === 'top' || S.view === 'over'; MORA.visible = S.grid && f; MSIDE.visible = S.view === 'over' || S.view === 'top'; stage.classList.toggle('incab', !f); stage.classList.toggle('deckv', S.view === 'deck');
  const it = [[COL.ok, 'Cabin up to 10,000 ft'], [COL.mid, 'Cabin 10,000 to 14,000 ft'], [COL.red, 'Cabin above 14,000 ft'], [COL.floor, 'Minimum altitude (chart)']]; if (S.traf) it.push([COL.traf, 'Other aircraft']); setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''));
}
function buildInfo() { const R = fly({}), r = R.r; $('#specs').innerHTML = [['Cabin altitude warning', '10,000 ft'], ['Passenger masks drop', '14,000 ft'], ['Useful time at FL390, rapid', 'about 10 s'], ['FL390 to 10,000 ft here', `${mmss(r.time)} min, ${Math.round(r.dist)} NM`], ['Target', '10,000 ft or MORA'], ['Transponder', '7700'], ['Generators', '12 to 22 min']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse ---------- */
let aspect0 = 0;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx(); if (aspect0 && Math.abs(aspect0 - camera.aspect) > 0.04) go(S.view, true); aspect0 = camera.aspect; dirty = true; }
window.addEventListener('resize', resize);
function changed() { dirty = true; }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  placeAc(dt === undefined ? -1 : dt); const cab = inCab(S.view);
  if (cab) { MK.set(S.t, S.ac.drop, now); cabCams(); drawScreens(now); } else if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else { followCam(); controls.update(); }
  const gy = hY(clamp(camera.position.x, EXT.x0, EXT.x1), clamp(camera.position.z, EXT.z0, EXT.z1)) + (cab ? 0.05 : 0.8); if (camera.position.y < gy) { camera.position.y = gy; if (!cab) camera.lookAt(controls.target); }
  const nr = clamp((camera.position.y - gy + 1) * 0.12, 0.25, 12); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); }
  scaleAcs(); terrLod(); if (!cab) { drawDrop(); drawPast(now); const k = (phone() ? 17 : 23) * PX.k; for (const s of MNUM) s.scale.set(k * 1.82, k, 1); } labelTexts(); WOLK.step(); renderer.render(scene, camera);
  if (cab) { cabScene.environment = scene.environment; renderer.autoClear = false; renderer.clearDepth(); renderer.render(cabScene, cabCam); renderer.autoClear = true; } fogEl.style.opacity = cab ? (fogU * 0.75).toFixed(2) : 0; updLabels(); updCall(now); VERL.draw();
}
const fogEl = $('#mist');
function tick(now) {
  if (!window.EMDES_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else acUpdate(); if (S.view === 'chase') spinFans(dt); render(now, dt);
  if (now - lastUi > 150) { lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } if (S.mode === 'game') gameUi(); if (LES && LES.current >= 0) lesAfter(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 560; controls.minDistance = 2.5; controls.maxPolarAngle = Math.PI * 0.495; skyU.uHigh.value = 0.45;
flight(); S.view = 'side'; acUpdate(); resize(); buildLessons(); buildInfo(); applyTheme();
let tab0 = 'lessons';
Rahmen.init({ onTab: n => {
  if (n === tab0) return; const from = tab0; tab0 = n; if (from === 'practice') quizOff();
  if (n === 'practice') newQuestion(); else if (n === 'train') startGame(GAME.st && !GAME.over ? { ...GAME.o } : null); else if (n === 'scen') { Object.assign(S, DEF, { grid: true }); startAt(TEV - 6); go('side'); syncUi(); }
  else if (n === 'lessons' && LES) { if (LES.current >= 0) setupLesson(LES.current); else { Object.assign(S, DEF); startAt(TEV - 6); go('side'); syncUi(); } } changed();
}, onLayout: resize });
if (LES.current < 0) { Object.assign(S, DEF); startAt(TEV - 6); }
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
