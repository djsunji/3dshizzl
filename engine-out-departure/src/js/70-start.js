// Start: Flug abspielen, Beschriftungen, Kameras, Werte oben rechts, Ansagen, Menüs «Route» und «Limits», hell/dunkel, Grösse, Bildschleife.

/* ---------- Ablauf ---------- */
let callMsg = null, callT = 0, tab0 = 'lessons';
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 5000); }
function acUpdate() { flight(); if (U) { S.t = U.s.t; S.ac = U.S[U.S.length - 1]; S.gh = null; return; } S.t = clamp(S.t, 0, flEnd()); S.ac = at(FL, S.t); S.gh = FG ? at(FG, Math.min(S.t, FG.end)) : null; }
let EV = [];
function buildEvents() {
  const F = FL, P = F.P, L = [], add = (t, k, s, b) => { if (t !== undefined) L.push({ t, k, s, b }); }, eo = F.rt === 'eo', H = t => R100(at(F, t).ft - ELEV) + ' ft above the airport';
  add(P.fail, 'red', 'Engine 1', F.o.fail < 0.1 ? 'Engine 1 fails at V1' : 'Engine 1 fails'); if (P.fail !== undefined) add(Math.max(P.h35 || 0, P.fail + 5), eo ? 'amber' : 'blue', 'Route', eo ? 'Take the engine-out route' : P.fail > (P.dev || 1e9) ? 'After the deviation point: stay on the SID' : 'Still on the SID');
  if (F.P.fail === undefined || P.fail > P.dev) add(P.dev, 'blue', 'Deviation point', 'Deviation point: from here the SID is open on one engine'); add(P.turn, 'amber', 'Turn back', 'Turn back with ' + F.o.bank + '° of bank'); if (P.fail !== undefined) { add(P.acc, 'blue', 'Level acceleration', 'Level off and accelerate'); add(P.clean, 'green', 'Clean', 'Clean at ' + Math.round(vgd(F.o.w)) + ' kt, climb goes on'); add(P.tl, 'amber', '10 minutes', '10 minutes: thrust back to maximum continuous'); }
  add(P.hit, 'red', 'Terrain', 'The aircraft reaches the slope'); add(P.over, 'green', 'Overhead', 'Overhead, ' + H(P.over || 0)); EV = L.sort((a, b) => a.t - b.t);
}
flHooks.push(buildEvents);
function events() { for (const e of EV) if (e.t > S.evT && e.t <= S.t && !(e.t < S.evT - 3)) say(e.k, e.s, e.b, 4600); S.evT = S.t; }
// Kurz nach dem Ausfall und vor dem Hang läuft die Zeit nicht schneller als doppelt, damit man es sieht
const rateNow = () => { const P = FL.P, d = (k, a, b) => P[k] !== undefined && S.t > P[k] - a && S.t < P[k] + b; return d('fail', 2, 10) || d('hit', 14, 1) ? Math.min(S.rate, 2) : S.rate; };
function advance(dt) {
  if (S.mode === 'fly') { flyRun(dt * S.rate); acUpdate(); return; }
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 4) { startAt(...S.from); go(S.view); } return; }
  S.hold = 0; S.t += dt * rateNow(); acUpdate(); events();
}

/* ---------- Beschriftungen im Bild ---------- */
const far = () => !inCab(S.view) && !S.quiz, wide = () => far() && !near(), mark = k => { const t = FL.P[k]; if (t === undefined) return OWN.position.clone(); const r = at(FL, t); return V(r.x, Y(r.ft) + GH, r.z); };
// «Few» ausserhalb der Lektionen: nur die Schilder, die man zum Verstehen braucht
const OBSP = () => { const o = FL.C.at, d = dirT(o.trk); return V(o.x - d.z * o.ov, Y(o.ob), o.z + d.x * o.ov); };
const few = () => document.body.classList.contains('ar-fk-few'), calm = () => !few() || (LES && LES.current >= 0 && tab0 === 'lessons');
const cmpOn = () => far() && !!S.gh && GHOST && GHOST.visible, upL = (o, k) => o.position.clone().add(V(0, 0.022 * o.scale.x * k, 0));
const lbA = label('This flight', '', COWN, () => upL(OWN, 0.6), () => cmpOn(), 1), lbG = label('Both engines', '', CGO, () => upL(GHOST, 0.6), () => cmpOn(), 1);
const mk = (n, k, c, f) => label(n, '', c, () => mark(k), () => wide() && !U && S.path && FL.P[k] !== undefined && (!f || f()), 2);
mk('Engine fails', 'fail', CBAD); mk('Turn back', 'turn', CEO); mk('Acceleration', 'acc', '#94a3b8', () => FL.P.fail !== undefined && calm()); mk('Clean', 'clean', '#94a3b8', () => FL.P.fail !== undefined && calm()); mk('10 minutes', 'tl', '#94a3b8', calm); mk('Terrain', 'hit', CBAD);
label('Deviation point', '', CDEV, () => V(DEV.x, DEVH, DEV.z), () => DEVL.visible, 1);
const lbO = label('Closest obstacle', '', CBAD, () => OBST.userData.p.clone(), () => OBST.visible, 1);
label('Innsbruck', 'runway 26', '#64748b', () => V(RWY.d.x, Y(1906) + 0.02, RWY.d.z), () => wide() && S.view !== 'side', 2);
{ const w = (n, k, i, u) => { const g = ROUTES[k].leg[i], x = lerp(g.a[0], g.b[0], u), z = lerp(g.a[1], g.b[1], u); label(n, '', k === 'eo' ? CEO : CSID, () => V(x, landY(x, z) + 0.05, z), () => wide() && LINES.visible, 1); }; w('SID', 'sid', 4, 0.8); w('Engine-out route', 'eo', 3, 0.9); }
for (const [n, s, x, z, h] of [['Seefeld saddle', '1,180 m', -12.6, -7.6, 1.26], ['Mieming plateau', '', -25.5, -4.6, 1.0]]) label(n, s, '#64748b', () => V(x, h, z), () => wide(), 2);
for (const [n, s, la, lo, h] of [['Hohe Munde', '2,662 m', 47.3486, 11.0706, 2.66], ['Reither Spitze', '2,374 m', 47.3231, 11.2436, 2.37], ['Hafelekar', '2,334 m', 47.3128, 11.3861, 2.33], ['Patscherkofel', '2,246 m', 47.2089, 11.4608, 2.25], ['Zugspitze', '2,962 m', 47.4211, 10.9853, 2.96]]) { const x = (lo - 11.357028) * 75.56, z = -(la - 47.261632) * 111.2; label(n, s, '#64748b', () => V(x, h + 0.03, z), () => wide() && !few(), 4); }
function syncLabels() { const c = CMPS[S.cmp], o = FL.C && FL.C.at; setLabel(lbG, c ? c[1] : '', ''); setLabel(lbO, 'Closest obstacle', o ? (o.c + o.req < 0 ? R10(-o.c - o.req) + ' ft above the net path' : (o.c < 0 ? 'only ' : '') + R10(o.c + o.req) + ' ft below the net path') : ''); lbO.d.style.setProperty('--c', o && o.c < 0 ? CBAD : COK); }

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['chase', 'Behind', 'Behind'], ['side', 'Side', 'Side'], ['top', 'Map', 'Map'], ['pilot', 'Pilot', 'Pilot'], ['rwy', 'Runway', 'Rwy']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches, fixed = v => inCab(v) || v === 'rwy', still = v => v === 'over' || v === 'top';
const apos = () => { const a = S.ac; return V(a.x, Y(a.ft) + GH, a.z); };
const anchor = v => (still(v) ? V(0, 0, 0) : apos());
// Punkte, die in Übersicht und Karte ins Bild gehören: beide Wege (soweit eingeblendet), der Flug und das Vergleichsflugzeug
function boxPts() {
  const P = [], add = (R, e) => R.forEach((r, i) => { if (i % e === 0 && r.z > -15 && r.x > -31) P.push(V(r.x, Y(Math.min(r.ft, 9000)), r.z)); }); add(FL.S, 40); if (FG) add(FG.S, 40); P.push(V(0, 0.58, 0), V(-12.35, 1.2, -8.3));
  if (S.lines || U) for (const k of ['sid', 'eo']) if (U || S.wideFit || FL.rt === k || (FG && FG.rt === k)) for (const q of ROUTES[k].p) if (typeof q !== 'string' && q[1] > -15 && q[0] < 1) P.push(V(q[0], landY(q[0], q[1]), q[1])); return P;
}
// Kamera so weit weg, dass alle Punkte in die freie Bildfläche passen (links die Anzeige, rechts die Werte)
function fitCam(dir, up, P) {
  const w = stage.clientWidth || 1, h = stage.clientHeight || 1, ph = phone(), as = w / h, tv = Math.tan(20 * DEG), th = tv * as, hud = $('#hud'), hw = hud.offsetParent && !ph && !S.quiz ? hud.offsetWidth + 24 : 24, iw = !ph && instOn() ? 226 : 24, X0 = iw / w * 2 - 1, X1 = 1 - hw / w * 2, Y1 = ph ? 1 - 260 / h : 1 - 80 / h * 2 * 0.6, Y0 = -1 + (ph ? 110 : 150) / h * (ph ? 1 : 1);
  const f = dir.clone().normalize().negate(), r = f.clone().cross(up).normalize(), u = r.clone().cross(f), c = V(0, 0, 0); P.forEach(p => c.add(p)); c.multiplyScalar(1 / P.length); let D = 30; const cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2; let sx = 0, sy = 0;
  const L = P.map(p => { const q = p.clone().sub(c); return [q.dot(r), q.dot(u), q.dot(f)]; });
  for (let i = 0; i < 40; i++) { let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const q of L) { const d = Math.max(0.5, D + q[2]), a = (q[0] - sx) / (d * th), b = (q[1] - sy) / (d * tv); a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); } sx += ((a0 + a1) / 2 - cx) * D * th; sy += ((b0 + b1) / 2 - cy) * D * tv; D *= clamp(Math.max((a1 - a0) / (X1 - X0), (b1 - b0) / (Y1 - Y0)), 0.6, 1.6); }
  const t = c.addScaledVector(r, sx).addScaledVector(u, sy); return { t, p: t.clone().addScaledVector(f, -D * 1.04) };
}
// Anzeige links und Werte rechts verdecken einen Teil: das Bild rückt in die freie Fläche
function frameC(c, id) {
  const h = stage.clientHeight, ph = phone(), hud = $('#hud'), hw = !ph && hud && hud.offsetParent ? hud.offsetWidth + 16 : 0, k = c.p.distanceTo(c.t) * PX.k, dx = ph ? 0 : ((instOn() ? 200 : 0) - hw) * 0.5, dy = S.quiz ? 0 : h * (ph ? (id === 'side' ? 0.21 : 0.10) : 0.05), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)).normalize();
  const uu = rt.clone().cross(fw), sh = rt.multiplyScalar(-dx * k).addScaledVector(uu, dy * k); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
// Freie Sicht: kleinster Abstand der Sichtlinie vom Boden (km)
const sight = (p, t) => { let m = 9; for (let i = 0; i < 24; i++) { const u = i / 24, x = lerp(p.x, t.x, u), z = lerp(p.z, t.z, u); m = Math.min(m, lerp(p.y, t.y, u) - landY(x, z)); } return m; };
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.15 : 1, 1.25 / as), a = S.ac;
  if (id === 'over') return fitCam(V(0.34, 0.80, 0.72), V(0, 1, 0), boxPts());
  if (id === 'top') { const c = fitCam(V(0, 1, 0.0001), V(0, 0, -1), boxPts()); c.p.z += 0.02; return c; }
  const t = apos(), d = dirT(a.trk), n = dirT(a.trk + 90);
  if (id === 'chase' || inCab(id)) { const b = 0.13 * f, low = a.ft - a.fl < 400 ? 0.022 : 0.036; return frameC({ t: t.clone().add(V(d.x * 0.02, 0.001, d.z * 0.02)), p: t.clone().add(V(-d.x * b + n.x * b * 0.42, low * f, -d.z * b + n.z * b * 0.42)) }, id); }
  // Seite: quer zum Weg, 3.6 km voraus gezielt, von der Seite mit der besseren Sicht
  const hw = !phone() && $('#hud').offsetParent ? 260 : 0, wf = Math.max(240, stage.clientWidth - hw - (instOn() && !phone() ? 220 : 0)), lim = 8.5 * f * 2 * Math.tan(20 * DEG) / (stage.clientHeight || 1) * wf * 0.5 * 0.55;
  const q = !U && at(FL, Math.min(FL.end, S.t + 32)), g = q && Math.hypot(q.x - a.x, q.z - a.z) > 0.5 ? { x: (q.x - a.x) * 0.5, z: (q.z - a.z) * 0.5 } : { x: d.x * 1.3, z: d.z * 1.3 }, l = Math.hypot(g.x, g.z), ck = Math.min(1, lim / l); g.x *= ck; g.z *= ck; const tt = t.clone().add(V(g.x, 0, g.z)); let best = null;
  const ob = S.zone && !U && FL.C.at && FL.C.at.c < 0 ? OBSP() : null;   // das entscheidende Hindernis soll hinten im Bild stehen
  for (const s of [1, -1]) for (const el of [0.24, 0.42, 0.65]) { const R_ = 8.5 * f, p = tt.clone().add(V(-g.z / l / ck * s * R_, R_ * el, g.x / l / ck * s * R_)), c = frameC({ t: tt, p }, id), m = Math.min(sight(c.p, t), sight(c.p, tt) + 0.3) - el * 0.9 + (ob && (ob.x - tt.x) * (p.x - tt.x) + (ob.z - tt.z) * (p.z - tt.z) < 0 ? 5 : 0); if (!best || m > best.m) best = { c, m }; } return best.c;
}
// Am Boden: neben der Piste, der Blick folgt dem Flugzeug
function rwyCam() {
  const a = S.ac, u = 1.72, w = 0.085, x = RWY.d.x * u - RWY.d.z * -w, z = RWY.d.z * u + RWY.d.x * -w;
  camera.position.set(x, landY(x, z) + 0.006, z); const t = apos(); camera.up.set(0, 1, 0); camera.lookAt(t.x, t.y + (phone() ? 0.002 : 0), t.z); const D = camera.position.distanceTo(t), fv = clamp(2 * Math.atan(LEN * (camera.aspect < 1 ? 1.4 : 1.1) / Math.max(0.05, D)) / DEG, 5, 40); if (Math.abs(fv - camera.fov) > 0.05) { camera.fov = fv; camera.updateProjectionMatrix(); setPx(); }
}
let tw = null, lastAnchor = null, lastTrk = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  const was = S.view; S.view = id; controls.enabled = !fixed(id); drawInst(); if (!fixed(id)) outCam(); scaleAc(); placeAc(); OWN.updateMatrixWorld(true); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = anchor(id); lastTrk = S.ac.trk; camera.up.set(0, 1, 0); if (LES) LES.refresh();
  if (fixed(id)) { tw = null; visibility(); changed(); return; }
  if (instant || fixed(was) || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; dirty = true; visibility(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 }; visibility(); changed();
}
function followCam() {
  const an = anchor(S.view); if (tw) { if (!still(S.view)) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; } lastAnchor = an; lastTrk = S.ac.trk; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (!still(S.view) && d.length() > 4) { go(S.view, true); return; } camera.position.add(d); controls.target.add(d);
  if (near()) { const dh = w180(S.ac.trk - lastTrk) * DEG; lastTrk = S.ac.trk; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); }
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
const row_ = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
// Abstand des Netto-Flugwegs vom höchsten Gelände in der Zone, am Ort des Flugzeugs
function netNow() { if (U || !FL.C.L.length) return null; const L = FL.C.L, i = Math.round((S.t - L[0].t) / (DT * 4)); return i < 0 || i >= L.length ? null : L[i]; }
function hudHtml() {
  const a = S.ac, aal = a.ft - ELEV; if (a.ph === 'roll') return row_('Speed', Math.round(a.kt) + ' kt') + row_('V1', Math.round(v1(FL.o.w)) + ' kt') + row_('V2', Math.round(v2(FL.o.w)) + ' kt') + row_('Mass', FL.o.w + ' t');
  const g = a.gs > 30 ? a.vs / 60 * FTM / (a.gs * KT) * 100 : 0, n = netNow(), agl = a.ft - a.fl;
  return row_('Above airport', (aal > 3000 ? R100(aal) : R10(Math.max(0, aal))) + ' ft') + row_('Speed', Math.round(a.kt) + ' kt') + row_('Climb', a.vs < 60 ? 'level' : R100(a.vs) + ' ft/min') + row_('Gradient', (g < 0.3 ? '0' : g.toFixed(1)) + ' %', g > 0.3 && g < 2.4 && a.eng < 2 && !a.acc && agl > 100 ? 'bad' : 'ok') + row_('Below the aircraft', R10(Math.max(0, agl)) + ' ft', agl < 300 && a.D > 6 ? 'bad' : 'ok', 1) + (n && n.D > 2.6 ? row_('Net path clears', n.c + n.req < 0 ? 'nothing' : R10(n.c + n.req) + ' ft', n.c < 0 ? 'bad' : 'ok') : '');
}
const hudTitle = () => { const a = S.ac; return a.ph === 'roll' ? 'Take-off run' : a.eng > 1 ? 'Both engines, SID' : a.rt === 'eo' ? 'Engine-out route' : 'One engine, SID'; };
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k !== key) { callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; } }
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

/* ---------- Menüs «Route» und «Limits» ---------- */
const on = (sel, f) => $$(sel).forEach(b => b.addEventListener('click', () => { f(b.dataset); S.play = true; syncUi(); }));
let slT = 0; const slide = (id, f, st) => $(id).addEventListener('input', e => { f(+e.target.value); uiText(); clearTimeout(slT); slT = setTimeout(() => { if (st) startAt(...st()); go(S.view); syncUi(); }, 160); });
const FLP = [...FAILS, 99], fromF = () => (S.fail > 50 ? ['go', 26] : ['fail', -4]);
slide('#flSl', v => { S.fail = FLP[v]; }, fromF); on('#rtSeg [data-r]', d => { S.rt = d.r; startAt(...fromF()); go(S.view); }); on('#bkSeg [data-b]', d => { S.bank = +d.b; startAt('turn', -8); go(S.view); }); on('#acSeg [data-a]', d => { S.acc = +d.a; startAt('acc', -6); go(S.view); });
on('#rtJump [data-j]', d => { startAt(...d.j.split(',').map((v, i) => (i ? +v : v))); go(S.view); }); on('#rtShow [data-w]', d => { const k = d.w; S[k] = !S[k]; if (S[k] && near() && k !== 'taws') go('over'); });
slide('#wSl', v => { S.w = v; }); slide('#tpSl', v => { S.oat = v; }); slide('#wdSl', v => { S.wind = v; }); on('#lmSeg [data-r]', d => { S.rt = d.r; startAt('fail', -4); go('over'); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', RATES = [0.5, 1, 2, 4, 8, 16];
function togglePlay() { if (S.mode === 'fly' && U && U.over) { newFly(); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { const i = RATES.findIndex(r => r > S.rate + 0.01), mx = S.mode === 'fly' ? 4 : 5; S.rate = RATES[i < 0 || i > mx ? 0 : i]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.t = +e.target.value; S.evT = S.t; S.play = false; acUpdate(); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function openRoute() { Object.assign(S, DEF, { wideFit: true, rate: 8, dev: true, zone: true, net: true }); startAt('fail', -4); go('over'); syncUi(); }
function openMass() { Object.assign(S, DEF, { wideFit: true, rate: 8, net: true, zone: true }); startAt('fail', -4); go('over'); syncUi(); }
const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
const failTxt = D => (D > 50 ? 'never' : D < 0.1 ? 'at V1' : 'after ' + (D / NMK).toFixed(1) + ' NM' + (D < DEV.u ? '' : D < DEV.u + 0.3 ? ', deviation point passed' : ''));
function uiText() {
  $('#flSl').value = Math.max(0, FLP.indexOf(S.fail)); setOut('#flOut', failTxt(S.fail)); $('#wSl').value = S.w; setOut('#wOut', S.w + ' t'); $('#tpSl').value = S.oat; setOut('#tOut2', String(S.oat).replace('-', '−') + ' °C'); $('#wdSl').value = S.wind; setOut('#wdOut', S.wind ? Math.abs(S.wind) + ' kt ' + (S.wind > 0 ? 'headwind' : 'tailwind') : 'calm');
}
function syncUi() {
  acUpdate(); const pr = (s, f) => $$(s).forEach(b => b.setAttribute('aria-pressed', !!f(b.dataset))); uiText();
  pr('#camSeg [data-v]', d => d.v === S.view); pr('#rtSeg [data-r]', d => d.r === S.rt); pr('#bkSeg [data-b]', d => +d.b === S.bank); pr('#acSeg [data-a]', d => +d.a === S.acc); pr('#rtShow [data-w]', d => S[d.w]); pr('#lmSeg [data-r]', d => d.r === FL.rt); $$('#rtJump [data-j]').forEach(b => { const k = b.dataset.j.split(',')[0]; b.disabled = FL.P[k] === undefined; }); $$('#bkSeg button, #acSeg button').forEach(b => { b.disabled = FL.rt !== 'eo'; }); flyUi();
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + (S.rate === 0.5 ? '½' : S.rate)); $('#tSl').hidden = $('#tOut').hidden = S.mode === 'fly'; $('#tSl').max = flEnd(); $('#tSl').value = S.t;
  resTables(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } drawInst(); visibility(); changed();
}
// Wie der Flug ausgeht, in Worten
function endTxt(F) { if (F.hit) return 'flies into the slope'; if (F.P.fail === undefined) return 'clear with both engines'; const m = F.C.at; return F.C.ok ? 'clear all the way' : m && m.c + m.req < 0 ? 'net path hits terrain' : 'too close to an obstacle'; }
function resTables() {
  const F = FL, C = F.C, un = F.rt === 'eo' && F.o.fail >= DEV.u && F.o.fail < 50, g = C.ok && !F.hit && !un, a = C.at, L = () => limits(F.o);
  if ($('#rtTbl').offsetParent) setOut('#rtTbl', tr('Result', un && C.ok ? 'clear, but nobody checked it' : endTxt(F), g ? 'y' : 'n') + tr('Route', ROUTES[F.rt].n) + (a ? tr('Closest obstacle after', (a.D / NMK).toFixed(1) + ' NM') + tr('Net path there', a.c + a.req < 0 ? R10(-a.c - a.req) + ' ft below it' : R10(a.c + a.req) + ' ft above it', a.c < 0 ? 'n' : 'y') + tr('Needed there', a.req + ' ft') : '') + (F.P.over ? tr('Overhead the airport at', R100(at(F, F.P.over).ft - ELEV) + ' ft') : ''));
  if ($('#lmTbl').offsetParent) { const l = L(), nm = { field: 'runway', climb: 'climb', sid: 'obstacles', eo: 'obstacles' }, low = (v, ks) => nm[ks.find(k => l[k] === v)], one = (v, ks) => (v <= 50.1 ? 'under 50' : v.toFixed(0)) + ' t (' + low(v, ks) + ')'; setOut('#lmTbl', tr('Allowed if you stay on the SID', one(l.viaSid, ['field', 'climb', 'sid'])) + tr('Allowed with the engine-out route', one(l.viaEo, ['field', 'climb', 'eo'])) + tr('Gain', Math.max(0, Math.round(l.viaEo) - Math.round(l.viaSid)) + ' t', 'y') + tr('Your mass', F.o.w > l.viaEo ? 'too heavy for both' : F.o.w > l.viaSid ? 'engine-out route only' : 'both routes', F.o.w > l.viaEo ? 'n' : 'y')); }
}
function visibility() {
  const it = []; if (S.ac && wide() && S.path && S.view !== 'rwy') { if ((!U && FL.P.fail === undefined || FL.P.fail > 60 || U) && !(FG && S.cmp === 'all')) it.push([CTWO, 'Both engines']); if (U || FL.P.fail !== undefined) { if (U || FL.rt === 'sid' || LINES.visible) it.push([CSID, 'SID']); if (U || FL.rt === 'eo' || LINES.visible) it.push([CEO, 'Engine-out route']); } else it.push([CSID, 'SID'], [CEO, 'Engine-out route']); if (!U && S.zone) it.push([COK, 'Area clear'], [CBAD, 'Not clear']); else if (!U && FL.P.fail !== undefined && !FL.C.ok) it.push([CBAD, 'Net path too low']); if (FG && !U) it.push([CGO, CMPS[S.cmp][1]]); }
  const lg = $('#legend'); lg.hidden = !it.length || !!S.quiz; setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''));
}
function buildInfo() {
  $('#specs').innerHTML = [['Vertical margin', '35 ft'], ['Over 15° of bank', '50 ft'], ['Net path, two engines', 'gross − 0.8 %'], ['Second segment, two engines', '2.4 %'], ['No turn below', '50 ft and half the span'], ['Bank up to 400 ft', '15°'], ['Bank above 400 ft', '25°'], ['Track change up to 15°', '300 m each side'], ['Track change over 15°', '600 m each side'], ['Without the accuracy', '600 m and 900 m'], ['Area grows by', '0.125 × distance'], ['Headwind counts', '50 %'], ['Tailwind counts', '150 %'], ['Take-off alternate, twin', '1 hour on one engine']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx(); if (S.ac && still(S.view) && Math.abs(a0 - camera.aspect) > 0.02) go(S.view, true); dirty = true; }
window.addEventListener('resize', resize);
function changed() { dirty = true; }
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now) {
  const cab = inCab(S.view); scaleAc(); placeAc(); OWN.updateMatrixWorld(true);
  if (S.view === 'rwy') rwyCam(); else if (!cab) {
    if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); if (tw) { camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } }
    else { followCam(); controls.update(); }
    const g = landY(camera.position.x, camera.position.z) + 0.004; if (camera.position.y < g) camera.position.y = g;
  }
  if (cab) cabCams(); liveCockpit(S.ac); drawFields(); drawWays(now); CU.step(); world(); skyU.uHazeC.value.set(TH.fog); skyU.uHigh.value = 0.35 + 0.5 * clamp(camera.position.y / 11, 0, 1); skyU.uHaze.value = 0.35 * (1 - clamp(camera.position.y / 6, 0, 1));
  { const nr = cab ? 0.012 : clamp(Math.min(camera.position.y - landY(camera.position.x, camera.position.z), camera.position.distanceTo(OWN.position)) * 0.05, 0.001, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  syncLabels(); drawScreens(now); renderer.render(scene, camera);
  if (cab) { cabScene.environment = scene.environment; const d = isDark() || S.night; cabScene.userData.h.intensity = d ? 0.35 : 0.85; cabScene.userData.k.intensity = d ? 0.15 : 0.8; renderer.autoClear = false; renderer.clearDepth(); renderer.render(cabScene, cabCam); renderer.autoClear = true; }
  updLabels(); updCall(now);
}
function uiTick() {
  const hh = hudHtml(), ht = hudTitle(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } setOut('#hudT', ht); if (S.mode === 'show') { $('#tSl').value = S.t; const d = S.t - (FL.P.fail === undefined ? 0 : FL.P.fail); setOut('#tOut', (d < 0 ? '−' : '') + Math.floor(Math.abs(d) / 60) + ':' + String(Math.floor(Math.abs(d) % 60)).padStart(2, '0')); } else flyUi();
  if (LES && LES.current >= 0) lesAfter(); visibility(); drawHudChart(); if (tab0 === 'route') { resTables(); drawProfile('#rtC', 340, 200); } if (tab0 === 'mass') { resTables(); drawLimits('#lmC', 340, 190); }
}
function tick(now) {
  if (!window.EOD_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { advance(dt); spin(dt); } else acUpdate(); render(now); if (now - lastUi > 150) { lastUi = now; uiTick(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 160; controls.minDistance = 0.03; camera.far = 1400; camera.updateProjectionMatrix();
acUpdate(); buildLessons(); buildInfo(); applyTheme();

const opening = () => { Object.assign(S, DEF, { wideFit: true, rate: 8, cmp: 'all', dev: true }); startAt('fail', 40); go('over', true); };
Rahmen.init({ onTab: n => {
  if (n !== 'practice') quizOff(); if (n !== 'fly') flyOff(); if (n === tab0) return; tab0 = n;
  if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (n === 'fly') flyOn(); else if (n === 'route') openRoute(); else if (n === 'mass') openMass(); else if (LES && LES.current >= 0) setupLesson(LES.current); else { opening(); syncUi(); }
  changed();
}, onLayout: resize });
if (LES.current < 0 && tab0 === 'lessons') opening();
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
