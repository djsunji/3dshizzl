// Start: Zeit, Beschriftungen, Kameras, Werte oben rechts, Ansagen, Menüs «Take-off», «Airports» und «Payload», hell/dunkel, Grösse, Bildschleife.

/* ---------- Ablauf ---------- */
let callMsg = null, callT = 0, tab0 = 'lessons';
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 5000); }
// Bei der Landung kreuzen beide Flugzeuge die Schwelle im selben Moment
const gT = () => (FL.o.cs === 'land' ? FG.P.thr - FL.P.thr : 0);
function acUpdate() { flight(); S.t = clamp(S.t, 0, flEnd()); S.ac = at(FL, Math.min(S.t, FL.end)); S.gh = FG ? at(FG, clamp(S.t + gT(), 0, FG.end)) : null; }
let EV = [];
function buildEvents() {
  const F = FL, P = F.P, L = [], add = (t, k, s, b) => { if (t !== undefined) L.push({ t, k, s, b }); }, cs = F.o.cs, d = u => R10(u * 1000) + ' m', o = oN();
  if (cs === 'eo') add(P.fail, 'red', 'V1', 'Engine 1 fails, the crew continues'); if (cs === 'stop') { add(P.v1, 'red', 'V1', 'Engine 1 fails, the crew stops'); add(P.stop, 'amber', o, o + ': stopped after ' + d(F.uStop)); }
  if (cs === 'go' || cs === 'eo') add(P.lift, 'green', o, o + ': lift-off after ' + d(F.uLo)); add(P.turn, 'blue', 'Turn', '25° of bank'); add(P.hit, 'red', 'Take-off', P.lift === undefined ? 'The runway ends' : 'Too low: the aircraft reaches the ground');
  if (cs === 'land') { add(P.td, 'green', o, 'Touchdown at ' + Math.round(F.gsTd) + ' kt over the ground'); add(P.stop, 'amber', o, o + ': stopped after ' + d(F.uStop)); }
  if (FG) { if (FG.uLo) add(FG.P.lift, 'blue', gN(), gN() + ': lift-off after ' + d(FG.uLo)); if (FG.uStop) add(FG.P.stop - (cs === 'land' ? FG.P.thr - P.thr : 0), 'blue', gN(), gN() + ': stopped after ' + d(FG.uStop)); } EV = L.sort((a, b) => a.t - b.t);
}
flHooks.push(buildEvents);
const CEV = { in: [[36, 'blue', 'Descent', 'Aircraft down, cabin up'], [45.8, 'amber', 'Cabin', 'Cabin above 10,000 ft'], [55.8, 'red', 'Cabin', 'Above 13,000 ft: crew on oxygen'], [58.5, 'green', 'La Paz', 'Cabin and airport have the same pressure']], out: [[2, 'blue', 'Climb', 'Aircraft up, cabin down'], [9.3, 'green', 'Cabin', 'Cabin below 10,000 ft'], [60, 'green', 'Santa Cruz', 'Refuel and take off again at 1,224 ft']] };
function events() { if (S.sc === 'cabin') { for (const e of CEV[S.dir]) if (e[0] > S.evT && e[0] <= S.t) say(e[1], e[2], e[3], 5200); } else if (S.sc === 'field') for (const e of EV) if (e.t > S.evT && e.t <= S.t) say(e.k, e.s, e.b, 4600); S.evT = S.t; }
function advance(dt) {
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 4) { startAt(...S.from); go(S.view); } return; }
  S.hold = 0; S.t += dt * S.rate; acUpdate(); events();
}

/* ---------- Beschriftungen im Bild ---------- */
const fld = () => S.sc === 'field' && !S.quiz, far = () => fld() && !inCab(S.view), wide = () => far() && !near(), upL = (o, k) => o.position.clone().add(V(0, 0.022 * o.scale.x * k, 0));
const cmpOn = () => far() && !!S.gh && GHOST && GHOST.visible;
const lbA = label('La Paz', '', COWN, () => upL(OWN, 0.6), () => cmpOn(), 0), lbG = label('Sea level', '', CGO, () => upL(GHOST, 0.6), () => cmpOn(), 0);
label('Runway 10/28', '4,000 m, 13,325 ft', '#64748b', () => V(RWY.d.x * 2, Y(MIDFT) + 0.03, RWY.d.z * 2), () => wide() && S.fit === 'wide' && S.view !== 'side', 2);
label('62 m', 'east end higher', CAMB, () => SLP.userData.top, () => SLP.visible, 1);
for (const [n, s, la, lo, h] of [['La Paz', 'the city, 3,600 m', -16.4957, -68.1336, 3.65], ['Huayna Potosí', '6,088 m', -16.2623, -68.1536, 6.09], ['Illimani', '6,438 m', -16.6530, -67.7845, 6.44], ['Lake Titicaca', '3,812 m', -16.33, -68.72, 3.82]]) { const x = (lo + 68.2109724) * 106.76, z = -(la + 16.5127272) * 110.665; label(n, s, '#64748b', () => V(x, h + 0.05, z), () => wide() && S.view !== 'side' && S.fit === 'wide', 3); }
const lbON = () => (S.cmp === 'two' ? 'One engine' : S.air === 'sea' ? 'Sea level' : S.cmp === 'cool' || S.cmp === 'hot' ? 'At ' + String(S.oat).replace('-', '−') + ' °C' : S.cmp === 'calm' && S.wind ? 'La Paz, ' + Math.abs(S.wind) + ' kt ' + (S.wind < 0 ? 'tailwind' : 'headwind') : 'La Paz'), lbGN = () => ({ sea: 'Sea level', two: 'Both engines', calm: 'No wind' }[S.cmp] || (CMPS[S.cmp] ? CMPS[S.cmp][1] : ''));
function syncLabels() { if (S.sc !== 'field') return; setLabel(lbA, lbON(), ''); setLabel(lbG, lbGN(), ''); SLP.visible = wide() && S.slope; }

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['chase', 'Behind', 'Behind'], ['side', 'Side', 'Side'], ['top', 'Map', 'Map'], ['rwy', 'Grass', 'Grass'], ['pilot', 'Pilot', 'Pilot'], ['close', 'Close', 'Close']];
const VOF = { field: ['over', 'chase', 'side', 'top', 'rwy', 'pilot'], ports: ['over', 'close'], cabin: ['over', 'close'] };
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches, fixed = v => S.sc === 'field' && (inCab(v) || v === 'rwy'), still = v => v === 'over' || v === 'top' || v === 'level';
const apos = () => { if (S.sc === 'ports') return PAC.position.clone(); if (S.sc === 'cabin') return V(CX(S.t), 0, 0); const a = S.ac; return V(a.x, Y(a.ft) + GH, a.z); };
const anchor = v => (still(v) || S.sc === 'ports' ? V(0, 0, 0) : apos());
const RV = (u, y) => V(RWY.d.x * u, Y(rwyFt(u)) + (y || 0), RWY.d.z * u);
// Punkte, die in Übersicht und Karte ins Bild gehören
function boxPts(id) {
  if (S.sc === 'ports') return PCOL.flatMap(c => [V(c.x - 0.8, 0, PZ0), V(c.x + 0.8, 0, PZ0 + c.L), V(c.x, c.h + 1.2, PZ0), V(c.x, c.h, PZ0 + c.L)]);
  if (S.sc === 'cabin') return [V(CX(-2), 0, 0), V(CX(64), 0, 0), V(CX(-2), CY(31000), 0), V(CX(64), CY(33500), 0)];
  const P = [RV(0), RV(4), RV(2, 0.12)]; if (id === 'level') return P; if (S.fit === 'wide') { P.push(V(9, 3.7, -1.5), V(9, 3.7, 3)); return P; }
  const add = F => { const t1 = S.turn ? 1e9 : (F.P.lift || 0) + 34; F.S.forEach((r, i) => { if (i % 24 === 0 && r.t < t1 && (r.ph === 'air' || S.turn)) P.push(V(r.x, Y(r.ft), r.z)); }); }; if (FL.o.cs !== 'land') { add(FL); if (FG) add(FG); } return P;
}
// Kamera so weit weg, dass alle Punkte in die freie Bildfläche passen (rechts die Werte)
// Handy: das Wertefeld liegt oben, das Bild rückt darunter. Pixel, um die die Bildmitte nach unten rückt
const hudEnd = () => { const e = $('#hud'); return e.offsetParent && !S.quiz ? e.offsetTop + e.offsetHeight : 0; }, phDown = () => clamp((hudEnd() + 10 + stage.clientHeight - 50) / 2 - stage.clientHeight / 2, stage.clientHeight * 0.06, stage.clientHeight * 0.27);
function fitCam(dir, up, P, m0) {
  const w = stage.clientWidth || 1, h = stage.clientHeight || 1, ph = phone(), as = w / h, tv = Math.tan(20 * DEG), th = tv * as, hud = $('#hud'), hw = hud.offsetParent && !ph && !S.quiz ? hud.offsetWidth + 24 : 24, X0 = 24 / w * 2 - 1, X1 = 1 - hw / w * 2, Y1 = 1 - (ph ? Math.max(100, Math.min(h * 0.62, hudEnd() + 26) * 2) : 130) / h, Y0 = -1 + (ph ? 110 : 150) / h;
  const f = dir.clone().normalize().negate(), r = f.clone().cross(up).normalize(), u = r.clone().cross(f), c = V(0, 0, 0); P.forEach(p => c.add(p)); c.multiplyScalar(1 / P.length); let D = 30; const cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2; let sx = 0, sy = 0;
  const L = P.map(p => { const q = p.clone().sub(c); return [q.dot(r), q.dot(u), q.dot(f)]; });
  for (let i = 0; i < 40; i++) { let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const q of L) { const d = Math.max(0.5, D + q[2]), a = (q[0] - sx) / (d * th), b = (q[1] - sy) / (d * tv); a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); } sx += ((a0 + a1) / 2 - cx) * D * th; sy += ((b0 + b1) / 2 - cy) * D * tv; D *= clamp(Math.max((a1 - a0) / (X1 - X0), (b1 - b0) / (Y1 - Y0)), 0.6, 1.6); }
  D = Math.max(D, m0 || 1.5); const t = c.addScaledVector(r, sx).addScaledVector(u, sy); return { t, p: t.clone().addScaledVector(f, -D * 1.04) };
}
// Die Werte rechts verdecken einen Teil: das Bild rückt in die freie Fläche
function frameC(c) {
  const h = stage.clientHeight, ph = phone(), hud = $('#hud'), hw = !ph && hud && hud.offsetParent ? hud.offsetWidth + 16 : 0, k = c.p.distanceTo(c.t) * PX.k, dx = ph ? 0 : ((instOn() ? 200 : 0) - hw) * 0.5, dy = S.quiz ? 0 : (ph ? phDown() : h * 0.05), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)).normalize();
  const uu = rt.clone().cross(fw), sh = rt.multiplyScalar(-dx * k).addScaledVector(uu, dy * k); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.15 : 1, 1.25 / as), a = S.ac, up = V(0, 1, 0);
  if (S.sc === 'ports') { drawPorts(); if (id === 'over') return fitCam(V(0.42, 0.36, 1), up, boxPts()); const c = portOf(), t = V(c.x, c.h + 0.3, PZ0 + c.L * 0.5); return frameC({ t, p: t.clone().add(V(4.2 * f, 3.1 * f, 6.2 * f)) }); }
  if (S.sc === 'cabin') { drawCabin(); if (id === 'over') return fitCam(V(-0.16, 0.10, 1), up, boxPts()); const q = CNOW(), y = (CY(q.ac) + CY(q.cab)) / 2, h = Math.max(2.2, (CY(q.ac) - CY(q.cab)) * 0.8 + 1.4), t = V(CX(S.t) + 0.8, y, 0); return frameC({ t, p: t.clone().add(V(-0.22, 0.12, 1).normalize().multiplyScalar(h * 3.1 * f)) }); }
  if (id === 'over') return S.fit === 'wide' ? fitCam(V(-0.75, 0.30, -0.50), up, boxPts()) : fitCam(V(S.rwy === '28' ? 0.10 : -0.10, 0.36, 0.95), up, boxPts());
  if (id === 'level') return fitCam(V(0.03, 0.09, 1), up, boxPts('level')); if (id === 'top') { const c = fitCam(V(0, 1, 0.0001), V(0, 0, -1), boxPts()); c.p.z += 0.02; return c; }
  const t = apos(), d = dirT(a.trk), n = dirT(a.trk + 90), sd = S.rwy === '28' ? -1 : 1;     // von der Südseite, weg vom Vergleichsflugzeug
  if (id === 'chase' || inCab(id)) { const b = (S.thr ? 0.085 : 0.13) * f, sx = S.thr ? 1.5 : 0.36, low = a.ft - a.fl < 400 ? 0.026 : 0.036; return frameC({ t: t.clone().add(V(d.x * 0.03 - n.x * 0.014 * sd, 0.002, d.z * 0.03 - n.z * 0.014 * sd)), p: t.clone().add(V(-d.x * b + n.x * b * sx * sd, low * f, -d.z * b + n.z * b * sx * sd)) }); }
  const G = S.gh, gx = G ? clamp(Math.hypot(G.x - a.x, G.z - a.z), 0, 3) : 0, R_ = Math.max(0.42, gx * 2.4) * f, tt = t.clone().add(V(d.x * Math.max(0.05, gx * 0.45), 0, d.z * Math.max(0.05, gx * 0.45))); return frameC({ t: tt, p: tt.clone().add(V(n.x * sd * R_ - d.x * R_ * 0.35, R_ * 0.2, n.z * sd * R_ - d.z * R_ * 0.35)) });
}
// Am Boden: neben der Piste, der Blick folgt dem Flugzeug
function rwyCam() {
  const a = S.ac, u = uX(FL.o.cs === 'land' ? FL.uTd + 0.1 : Math.min(3.8, (FL.uLo || at(FL, FL.P.v1).u) - 0.05)), w = 0.095, x = RWY.d.x * u - RWY.d.z * w, z = RWY.d.z * u + RWY.d.x * w;
  camera.position.set(x, landY(x, z) + 0.007, z); const t = apos(); camera.up.set(0, 1, 0); camera.lookAt(t.x, t.y, t.z); const D = camera.position.distanceTo(t), fv = clamp(2 * Math.atan((LEN + (S.gh ? 0.03 : 0)) * (camera.aspect < 1 ? 1.4 : 1.1) / Math.max(0.05, D)) / DEG, 5, 48); if (Math.abs(fv - camera.fov) > 0.05) { camera.fov = fv; camera.updateProjectionMatrix(); setPx(); }
  if (phone()) camera.rotateX(Math.atan(phDown() * PX.k));
}
let tw = null, lastAnchor = null, lastTrk = 0, scWas = '';
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  if (!VOF[S.sc].includes(id) && !(id === 'level' && S.sc === 'field')) id = S.sc === 'field' ? 'chase' : 'over'; const was = S.view, cut = scWas !== S.sc; scWas = S.sc; S.view = id; controls.enabled = !fixed(id); controls.maxPolarAngle = S.sc === 'field' ? Math.PI * 0.53 : Math.PI * 0.49; drawInst(); if (!fixed(id)) outCam(); scaleAc(); placeAc(); OWN.updateMatrixWorld(true); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => { b.hidden = !VOF[S.sc].includes(b.dataset.v); b.setAttribute('aria-pressed', b.dataset.v === id); }); showBtn(id); lastAnchor = anchor(id); lastTrk = S.ac.trk; camera.up.set(0, 1, 0); if (LES) LES.refresh();
  if (fixed(id)) { tw = null; visibility(); changed(); return; }
  if (instant || cut || (was !== id && fixed(was)) || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; dirty = true; visibility(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 }; visibility(); changed();
}
function followCam() {
  const an = anchor(S.view); if (tw) { if (!still(S.view)) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; } lastAnchor = an; lastTrk = S.ac.trk; return; }
  if (S.view === 'close' && S.sc === 'cabin') an.y = (CY(CNOW().ac) + CY(CNOW().cab)) / 2; if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (!still(S.view) && d.length() > 4) { go(S.view, true); return; } camera.position.add(d); controls.target.add(d);
  if (near() && S.sc === 'field') { const dh = w180(S.ac.trk - lastTrk) * DEG; lastTrk = S.ac.trk; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); }
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
const cell = (n, a, b, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td>${b === undefined ? '' : `<td>${b}</td>`}</tr>`;
function hudHtml() {
  if (S.sc === 'ports') { const c = portOf(), o = portCase(c.p, S.day, S.w); return cell('Airport', F0(c.p.ft) + ' ft') + cell('Temperature', String(Math.round(o.oat)).replace('-', '−') + ' °C') + cell('Density altitude', R100(densAlt(c.p.ft, o.oat)) + ' ft') + cell('Runway', F0(c.p.len) + ' m') + cell('Needed with ' + S.w + ' t', c.r && c.r.need < 9000 ? R10(c.r.need) + ' m' : 'too long', undefined, c.r && c.r.need > c.p.len ? 'bad' : 'ok') + cell('Allowed', Math.floor(c.lim.max) + ' t', undefined, c.ok ? 'ok' : 'bad'); }
  if (S.sc === 'cabin') { const q = CNOW(); return cell('Aircraft', R100(q.ac) + ' ft') + cell('Cabin', R100(q.cab) + ' ft', undefined, q.cab > 10000 ? 'bad' : 'ok') + cell('Difference', Math.max(0, q.dp).toFixed(1) + ' psi') + cell('Cabin rate', (Math.abs(q.cbr) < 25 ? '0' : (q.cbr > 0 ? '+' : '−') + R10(Math.abs(q.cbr))) + ' ft/min'); }
  const a = S.ac, g = S.gh, two = (n, f, cls) => cell(n, f(a, FL), g ? f(g, FG) : undefined, cls), gnd = a.ph !== 'air' && a.ph !== 'app' && a.ph !== 'flare', th = g ? `<tr><th></th><th style="color:${COWN}">${lbON().replace('One', '1').replace(/,.*/, '').replace('At ', '')}</th><th style="color:${CGO}">${lbGN().replace('Both', '2').replace('At ', '')}</th></tr>` : '', kt = v => Math.round(v) + ' kt';
  const dist = (r, F) => (F.o.cs === 'land' ? (r.u < 0 ? '–' : R10(r.u * 1000) + ' m') : r.ph === 'air' ? R10(F.uLo * 1000) + ' m' : R10(r.u * 1000) + ' m'), hgt = (r, F) => R10(Math.max(0, r.ft - (F.o.cs === 'land' ? (r.u > 0 ? r.fl : rwyFt(S.rwy === '10' ? 0 : 4)) : r.ph === 'air' ? rwyFt(uX(F.uLo)) : r.ft))) + ' ft';
  return th + two('Indicated', r => kt(r.kt)) + two('Ground speed', r => kt(r.gs), a.gs > TYRE && gnd ? 'bad' : 'ok') + two(FL.o.cs === 'land' ? 'After threshold' : a.ph === 'air' ? 'Lift-off after' : 'Distance', dist) + (gnd && FL.o.cs !== 'land' ? '' : two('Height', hgt)) + (gnd ? '' : two('Climb, ft/min', r => (Math.abs(r.vs) < 40 ? '0' : (r.vs < 0 ? '−' : '') + R10(Math.abs(r.vs)))));
}
const hudTitle = () => (S.sc === 'ports' ? portOf().p.n : S.sc === 'cabin' ? (S.dir === 'in' ? 'Santa Cruz to La Paz' : 'La Paz to Santa Cruz') : `${S.w} t, ${String(S.oat).replace('-', '−')} °C, runway ${S.rwy}`);
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k !== key) { callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; } }
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

/* ---------- Menüs ---------- */
const on = (sel, f) => $$(sel).forEach(b => b.addEventListener('click', () => { f(b.dataset); S.play = true; syncUi(); }));
let slT = 0; const slide = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); uiText(); clearTimeout(slT); slT = setTimeout(() => { startAt(...S.from); go(S.view); syncUi(); }, 160); });
const again = () => { startAt(...(S.cs === 'land' ? ['thr', -10] : ['go', 0])); go(S.view); };
slide('#wSl', v => { S.w = v; }); slide('#tpSl', v => { S.oat = v; }); slide('#wdSl', v => { S.wind = v; }); on('#rwSeg [data-r]', d => { S.rwy = d.r; again(); }); on('#csSeg [data-c]', d => { S.cs = d.c; again(); }); on('#cmSeg [data-m]', d => { S.cmp = d.m; again(); }); on('#niSeg [data-n]', d => { S.night = d.n === '1'; });
on('#dySeg [data-d]', d => { S.day = d.d; S.t = 0; }); slide('#pwSl', v => { S.w = v; }); slide('#ptSl', v => { S.oat = v; });
$('#ptPick').innerHTML = PORTS.map(p => `<button type="button" data-p="${p.id}">${p.n}<small>${F0(p.ft)} ft</small></button>`).join(''); on('#ptPick [data-p]', d => { S.port = d.p; S.t = 0; go('close'); });
$('#dsPick').innerHTML = DEST.map(d => `<button type="button" data-q="${d[0]}">${d[1]}<small>${F0(Math.round(payload(BASE, d[0]).nm / 10) * 10)} NM</small></button>`).join(''); on('#dsPick [data-q]', d => { S.dest = d.q; });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', RATES = [0.5, 1, 2, 4, 8];
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { const i = RATES.findIndex(r => r > S.rate + 0.01); S.rate = RATES[i < 0 ? 0 : i]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.t = +e.target.value; S.evT = S.t; S.play = false; acUpdate(); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
const openTab = { to: () => { Object.assign(S, DEF, { cmp: 'sea', rate: 4 }); startAt('go', 0); go('over'); }, ports: () => { Object.assign(S, DEF, { sc: 'ports', w: 70 }); startAt('go', 0); go('over'); }, pay: () => { Object.assign(S, DEF, { rate: 1 }); startAt('go', 0); go('chase'); } };
const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`, degC = v => String(Math.round(v)).replace('-', '−') + ' °C';
function uiText() { for (const [i, o, v, x] of [['#wSl', '#wOut', S.w, S.w + ' t'], ['#pwSl', '#pwOut', S.w, S.w + ' t'], ['#tpSl', '#tOut2', S.oat, degC(S.oat)], ['#ptSl', '#ptOut', S.oat, degC(S.oat)], ['#wdSl', '#wdOut', S.wind, S.wind ? Math.abs(S.wind) + ' kt ' + (S.wind > 0 ? 'headwind' : 'tailwind') : 'calm']]) { $(i).value = v; setOut(o, x); } }
let nightWas = false;
function syncUi() {
  if (S.night !== nightWas) { nightWas = S.night; applyTheme(); }
  acUpdate(); const pr = (s, f) => $$(s).forEach(b => b.setAttribute('aria-pressed', !!f(b.dataset))); uiText();
  pr('#camSeg [data-v]', d => d.v === S.view); pr('#rwSeg [data-r]', d => d.r === S.rwy); pr('#csSeg [data-c]', d => d.c === S.cs); pr('#cmSeg [data-m]', d => d.m === S.cmp); pr('#niSeg [data-n]', d => (d.n === '1') === S.night); pr('#dySeg [data-d]', d => d.d === S.day); pr('#ptPick [data-p]', d => d.p === S.port); pr('#dsPick [data-q]', d => d.q === S.dest);
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + (S.rate === 0.5 ? '½' : S.rate)); $('#tSl').max = flEnd(); $('#tSl').value = S.t;
  if (S.sc === 'ports') drawPorts(); if (S.sc === 'cabin') drawCabin(); resTables(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } drawInst(); visibility(); changed();
}
function resTables() {
  const o = FL.o; if ($('#toTbl').offsetParent) { const r = strecken(o), l = limits(o), d = v => (v > 9000 ? 'never' : R10(v) + ' m'); setOut('#toTbl', tr('Allowed mass', Math.floor(l.max) + ' t', o.w <= l.max ? 'y' : 'n') + tr('Decided by', BYN[l.by]) + tr('Density altitude', R100(densAlt(ELEV, o.oat)) + ' ft') + tr('Engine fails, go: 35 ft after', d(r.eo), r.eo <= 4000 ? '' : 'n') + tr('Engine fails, stop after', d(r.stop), r.stop <= 4000 ? '' : 'n') + tr('Climb on one engine', r.seg2.toFixed(1) + ' %', r.seg2 >= 2.4 ? 'y' : 'n')); }
  if ($('#ptTbl').offsetParent && portOf().lim) { const c = portOf(); setOut('#ptTbl', tr('Allowed mass', Math.floor(c.lim.max) + ' t', c.ok ? 'y' : 'n') + tr('Decided by', BYN[c.lim.by]) + tr('True airspeed for 140 kt indicated', Math.round(tasOf(140, rhoAt(c.p.ft, portOat(c.p, S.day)))) + ' kt')); }
  if ($('#pyTbl').offsetParent) { const p = payload(o, S.dest), v = payload(o, 'VVI'), n = DEST.find(x => x[0] === S.dest)[1]; setOut('#pyTbl', tr('Allowed take-off mass', p.max.toFixed(1) + ' t') + tr('Empty, with crew', OEW + ' t') + tr('Fuel to ' + n, p.fuel.toFixed(1) + ' t') + tr('Left for payload', p.pay.toFixed(1) + ' t', p.full ? 'y' : 'n') + tr('Passengers, direct', p.pax + ' of ' + SEATS, p.full ? 'y' : 'n') + (S.dest === 'VVI' ? '' : tr('Passengers, via Santa Cruz', v.pax + ' of ' + SEATS))); }
}
function visibility() {
  const it = []; if (S.sc === 'ports' && !S.quiz) it.push([COK, S.w + ' t allowed'], [CBAD, S.w + ' t too heavy']); else if (wide() && FG && S.path) it.push([COWN, lbON()], [CGO, lbGN()]);
  const lg = $('#legend'); lg.hidden = !it.length || !!S.quiz; setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''));
}
function buildInfo() { $('#specs').innerHTML = [['El Alto, La Paz', '13,325 ft'], ['Runway 10/28', '4,000 m'], ['Slope', '1.55 %'], ['ISA temperature there', '−11 °C'], ['Pressure there', '60 %'], ['TAS rule', '+2 % per 1,000 ft'], ['Density altitude rule', '120 ft per °C'], ['Second segment, two engines', '2.4 %'], ['Typical tyre limit', '195 kt'], ['Headwind counts', '50 %'], ['Tailwind counts', '150 %'], ['Cabin warning, normally', '10,000 ft'], ['Crew oxygen after 30 min', '10,000 ft'], ['Crew oxygen always', '13,000 ft']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx(); if (S.ac && still(S.view) && Math.abs(a0 - camera.aspect) > 0.02) go(S.view, true); dirty = true; }
window.addEventListener('resize', resize);
function changed() { dirty = true; }
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, hudLast = 0;
function render(now) {
  const cab = S.sc === 'field' && inCab(S.view), f = S.sc === 'field'; if (S.sc === 'ports') drawPorts(); if (S.sc === 'cabin') drawCabin(); scaleAc(); placeAc(); OWN.updateMatrixWorld(true);
  if (f && S.view === 'rwy') rwyCam(); else if (!cab) {
    if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); if (tw) { camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } }
    else { followCam(); controls.update(); }
    const g = f ? landY(camera.position.x, camera.position.z) + 0.004 : 0.1; if (camera.position.y < g) camera.position.y = g;
  }
  const hh = Math.max(0, camera.position.y - 4); if (cab) cabCams(); if (f) { liveCockpit(S.ac); drawWays(); CU.step(); world(); } else MK.forEach(m => { m.on = false; }); skyU.uHazeC.value.set(TH.fog); skyU.uHigh.value = f ? 0.5 + 0.4 * clamp(hh / 11, 0, 1) : 0.2; skyU.uHaze.value = f ? 0.25 * (1 - clamp(hh / 6, 0, 1)) : 0.3;
  { const nr = !f ? 0.1 : cab ? 0.012 : clamp(Math.min(camera.position.y - landY(camera.position.x, camera.position.z), camera.position.distanceTo(OWN.position)) * 0.05, 0.001, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  syncLabels(); drawScreens(now); const sc = f ? scene : S.sc === 'ports' ? PSC : CSC; if (!f) sc.environment = scene.environment; renderer.render(sc, camera);
  if (cab) { cabScene.environment = scene.environment; const d = isDark() || S.night; cabScene.userData.h.intensity = d ? 0.35 : 0.85; cabScene.userData.k.intensity = d ? 0.15 : 0.8; renderer.autoClear = false; renderer.clearDepth(); renderer.render(cabScene, cabCam); renderer.autoClear = true; }
  updLabels(); updCall(now);
}
function uiTick() {
  const hh = hudHtml(), ht = hudTitle(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; $('#hud').classList.toggle('two', S.sc === 'field' && !!S.gh); } setOut('#hudT', ht); $('#tSl').value = S.t; setOut('#tOut', S.sc === 'cabin' ? Math.floor(S.t) + ' min' : Math.floor(S.t / 60) + ':' + String(Math.floor(S.t % 60)).padStart(2, '0'));
  if (LES && LES.current >= 0) lesAfter(); visibility(); drawHudChart(); if (tab0 === 'to') { resTables(); drawLimits('#lmC', 340, 200); } if (tab0 === 'ports') { resTables(); drawLimits('#plC', 340, 200); } if (tab0 === 'pay') { resTables(); drawPay('#pyC', 340, 190); drawTemp('#pwC', 340, 170); }
}
function tick(now) {
  if (!window.HOTHIGH_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { advance(dt); spin(dt); } else acUpdate(); if (phone() && !tw && Math.abs(hudEnd() - hudLast) > 12) { hudLast = hudEnd(); if (!fixed(S.view)) go(S.view); } render(now); if (now - lastUi > 150) { lastUi = now; uiTick(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 160; controls.minDistance = 0.03; camera.far = 1400; camera.updateProjectionMatrix();
acUpdate(); buildLessons(); buildInfo(); applyTheme();
const opening = () => { Object.assign(S, DEF, { fit: 'wide', cmp: 'sea', rate: 2 }); startAt('go', 0); go('over', true); };
Rahmen.init({ onTab: n => {
  if (n !== 'practice') quizOff(); if (n === tab0) return; tab0 = n;
  if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (openTab[n]) { openTab[n](); syncUi(); } else if (LES && LES.current >= 0) setupLesson(LES.current); else { opening(); syncUi(); }
  changed();
}, onLayout: resize });
if (LES.current < 0 && tab0 === 'lessons') opening();
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
