// Start: Flug abspielen, Beschriftungen, Kameras, Werte oben rechts, Ansagen, Menüs «Glide» und «Low», hell/dunkel, Grösse, Bildschleife.

/* ---------- Ablauf ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 5000); }
function acUpdate() { flight(); if (U) { S.t = U.t; S.ac = userRow(U); S.gh = null; return; } S.t = clamp(S.t, 0, flEnd()); S.ac = at(FL, S.t); S.gh = FG ? at(FG, Math.min(S.t, FG.end)) : null; }
let EV = [];
function buildEvents() {
  const F = FL, P = F.P, L = [], r = F.res, add = (t, k, s, b) => { if (t !== undefined) L.push({ t, k, s, b }); }, sea = r.k === 'sea';
  add(P.fo, 'red', 'Engines', 'Both engines out'); add(P.rat, 'blue', 'Ram air turbine', 'Blue system and emergency generator'); if (F.o.k === 'crz') add(P.fl200 === undefined ? undefined : P.fl200, 'blue', 'FL200', F.o.spd === 'std' ? 'Slow down to green dot' : 'Half of the height is gone');
  if (F.o.delay && F.o.k === 'dep') add(P.fo + 7, 'amber', 'Crew', F.o.delay + ' s to understand and decide'); if (F.r && P.key !== undefined && F.o.k === 'crz') add(P.key, 'green', 'Key point', R100(at(F, P.key).ft) + ' ft'); if (P.circ !== undefined) add(P.circ, 'green', 'Back on final', R100(at(F, P.circ).ft) + ' ft');
  add(P.slat === undefined ? undefined : P.slat, 'blue', 'Pilot flying', 'Slats'); add(P.gear, 'blue', 'Pilot flying', 'Gear by gravity'); if (sea) { add(P.h1, 'red', 'Cabin', 'Brace for impact'); }
  if (P.td !== undefined) { const c = r.k === 'ok' ? 'green' : sea ? 'amber' : 'red'; add(P.td, c, sea ? 'On the water' : 'Touchdown', sea ? r.kt + ' kt' : r.td !== undefined ? (r.td < 0 ? 'Short of the runway' : fmt(r.td) + ' m, ' + r.kt + ' kt') : 'Beyond the runway'); if (r.k === 'ok') add(P.end - 1, 'green', 'Stopped', fmt(r.left) + ' m of runway left'); if (r.k === 'over') add(P.end - 1, 'red', 'Overrun', fmt(-r.left) + ' m beyond the end'); if (r.k === 'high') add(P.td - 40, 'red', 'Too high', 'The runway is behind'); }
  EV = L.sort((a, b) => a.t - b.t);
}
flHooks.push(buildEvents);
function events() { for (const e of EV) if (e.t > S.evT && e.t <= S.t && !(e.t < S.evT - 1)) say(e.k, e.s, e.b, 4200); S.evT = S.t; }
// Nahe am Aufsetzen läuft die Zeit nicht schneller als doppelt, damit man es sieht
const rateNow = () => { const a = S.ac; if (S.mode === 'fly') return S.rate; const td = FL.P.td; return td !== undefined && S.t > td - 25 && S.t < td + 12 ? Math.min(S.rate, 2) : S.rate; };
function advance(dt) {
  if (S.mode === 'fly') { flyRun(dt * S.rate); acUpdate(); return; }
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 4) { startAt(...S.from); go(S.view); } return; }
  S.hold = 0; S.t += dt * rateNow(); acUpdate(); events();
}

/* ---------- Beschriftungen im Bild ---------- */
const far = () => !inCab(S.view) && !S.quiz, wide = () => far() && !near(), mark = k => { const t = FL.P[k]; if (t === undefined) return OWN.position.clone(); const r = at(FL, t); return V(r.x, Y(r.ft) + GH, r.z); };
const cmpOn = () => far() && !!S.gh && GHOST && GHOST.visible && S.view !== 'rat', upL = (o, k) => o.position.clone().add(V(0, 0.022 * o.scale.x * k, 0));
const lbA = label('This flight', '', COWN, () => upL(OWN, 0.6), () => cmpOn(), 1), lbG = label('Green dot', '', CGO, () => upL(GHOST, 0.6), () => cmpOn(), 1);
const mk = (n, k, c, f) => label(n, '', c, () => mark(k), () => wide() && !U && S.path && FL.P[k] !== undefined && (!f || f()), 2);
mk('Engines out', 'fo', CBAD); mk('FL200', 'fl200', CRL); mk('Key point', 'key', COK, () => FL.r && FL.o.k === 'crz'); mk('Circle done', 'circ', COK); mk('Gear down', 'gear', CGEAR); mk('Touchdown', 'td', '#94a3b8');
label('Ram air turbine', '', CRL, () => ratPos(), () => S.view === 'rat' && !S.quiz, 1);
label('Lajes', 'runway 15/33', '#64748b', () => AIMP(R33).add(V(0, 0.02, 0)), () => wide(), 1); label('Threshold', '', '#64748b', () => V(R33.x, Y(R33.ft) + 0.004, R33.z), () => wide() && camera.position.distanceTo(controls.target) < 40, 3);
for (const [n, x, z, h] of [['Terceira', -14, 4, 1.1], ['Graciosa', -92, -36, 0.4], ['São Jorge', -88, 6, 1.1], ['Pico', -112, 27, 2.4], ['Faial', -141, 18, 1.1]]) label(n, '', '#64748b', () => V(x, h, z), () => wide() && camera.position.distanceTo(V(x, h, z)) < 320, 4);
label('Within reach', '', COK, () => { const q = RNG.userData, u = 2.2; return V(q.x + Math.cos(u) * q.r, 0.05, q.z + Math.sin(u) * q.r); }, () => RNG.visible && far(), 2);
CH_.forEach((h, i) => label(fmt(h) + ' ft', '', '#8fc1ff', () => { const c = CR[i]; return V(c.x + c.r * 0.35, Y(h), c.z + c.r * 0.937); }, () => CONE.visible && !!CR[i], 3));
label('Swell', 'from 310°', CLOSE, () => { const a = S.ac, d = dirT(a.trk + 90); return V(a.x + d.x * 0.14, 0.003, a.z + d.z * 0.14); }, () => far() && S.swell && PATCH.visible, 2);
function syncLabels() { const c = CMPS[S.cmp]; setLabel(lbG, c ? c[1].replace(' all the way', '') : '', ''); }

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['chase', 'Behind', 'Behind'], ['side', 'Side', 'Side'], ['top', 'Map', 'Map'], ['pilot', 'Pilot', 'Pilot'], ['rat', 'RAT', 'RAT'], ['rwy', 'Ground', 'Gnd']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches, fixed = v => inCab(v) || v === 'rwy';
const apos = () => { const a = S.ac; return V(a.x, Y(a.ft) + GH, a.z); }, _rp = V(0, 0, 0);
function ratPos() { E.rat.blades.updateWorldMatrix(true, false); return E.rat.blades.getWorldPosition(_rp.clone()); }
// Bildmitte und halbe Breite (km) für Übersicht, Seite und Karte: Flugzeug und Piste, bei der Karte die ganze Reichweite
function box(v) {
  const a = S.ac, r = RW_(), sea = !U && FL.res.k === 'sea' && S.t > (FL.P.h1 || 1e9), X = [a.x], Z = [a.z]; if (S.gh) { X.push(S.gh.x); Z.push(S.gh.z); } if (!sea) { X.push(r.x + r.d.x * 0.8); Z.push(r.z + r.d.z * 0.8); }
  if (v === 'top' && S.ring && RNG.userData.r && a.ft > 9000 && S.k !== 'dep') { const q = RNG.userData; X.push(q.x - q.r * 0.75, q.x + q.r * 0.75); Z.push(q.z - q.r * 0.75, q.z + q.r * 0.75); }
  const x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z), h = Y(a.ft), m = S.view === 'over' && S.cone ? 24 : sea ? clamp(h * 5, 0.18, 1.2) : !U && FL.r && FL.P.circ !== undefined && S.t > FL.P.key - 40 && S.t < FL.P.circ + 20 ? 9 : 2.2; return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, y: h * 0.45, r: Math.max(m, Math.hypot(x1 - x0, z1 - z0) * 0.7, h * 1.25), d: Math.atan2(z1 - z0, x1 - x0) };
}
function anchor(v) { if (v === 'chase' || inCab(v)) return apos(); if (v === 'rat') return ratPos(); const b = box(v); return V(b.x, b.y, b.z); }
// Anzeige links und Werte rechts verdecken einen Teil: das Bild rückt in die freie Fläche
function frameC(c, id) {
  const h = stage.clientHeight, ph = phone(), hud = $('#hud'), hw = !ph && hud && hud.offsetParent ? hud.offsetWidth + 16 : 0, k = c.p.distanceTo(c.t) * PX.k, dx = ph ? 0 : ((S.inst !== 'none' && !S.quiz && near() ? 200 : 0) - hw) * 0.5, dy = S.quiz ? 0 : h * (ph ? 0.10 : id === 'chase' || id === 'rat' ? 0.05 : 0.07), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize();
  const uu = rt.clone().cross(fw), sh = rt.multiplyScalar(-dx * k).addScaledVector(uu, dy * k); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
const camPose = id => frameC(camPose0(id), id);
function camPose0(id) {
  const as = Math.max(0.5, camera.aspect); let f = Math.max(phone() ? 1.15 : 1, 1.25 / as), a = S.ac, t = anchor(id), d = dirT(a.trk), n = dirT(a.trk + 90);
  if (id === 'chase' || inCab(id)) { const b = 0.13 * f, low = a.ft - a.fl < 400 ? 0.022 : 0.036; return { t: t.clone().add(V(d.x * 0.02, 0.001, d.z * 0.02)), p: t.clone().add(V(-d.x * b + n.x * b * 0.42, low * f, -d.z * b + n.z * b * 0.42)) }; }
  if (id === 'rat') { const o = t.clone().sub(OWN.position), sd = o.dot(V(n.x, 0, n.z)) < 0 ? -1 : 1, k = (S.cut ? 1.9 : 1) * f, u = S.cut ? 0.004 : -0.0012; return { t: t.clone().add(V(-d.x * 0.0015, S.cut ? 0.002 : 0.0008, -d.z * 0.0015)), p: t.clone().add(V((d.x * 0.0075 + n.x * sd * 0.0125) * k, u, (d.z * 0.0075 + n.z * sd * 0.0125) * k)) }; }
  const q = box(id);
  if (id !== 'rat') { const w = stage.clientWidth, hd = $('#hud'); if (!phone() && hd.offsetParent && !S.quiz) f *= Math.min(1.7, w / (w - hd.offsetWidth - 20)); }
  const r = q.r * f;
  if (id === 'side') { const R_ = RW_(); let ex = a.x - R_.x, ez = a.z - R_.z; const l = Math.hypot(ex, ez); if (l < 4) { ex = -R_.d.x; ez = -R_.d.z; } else { ex /= l; ez /= l; } let nx = -ez, nz = ex; if (nz < 0) { nx = -nx; nz = -nz; } return { t, p: V(t.x + nx * r * 2.1, t.y + r * 0.24, t.z + nz * r * 2.1) }; }
  if (id === 'top') return { t, p: t.clone().add(V(0, r * 2.3, 0.02)) };
  return { t, p: t.clone().add(V(0.42, 0.52, 0.86).normalize().multiplyScalar(r * 2.35)) };
}
// Am Boden: neben der Piste (oder über dem Wasser) hinter dem Aufsetzpunkt, der Blick folgt dem Flugzeug
function rwyCam() {
  const a = S.ac, sea = !U && FL.res.k !== 'ok' && FL.res.k !== 'over' && FL.td, r = sea ? { x: FL.td.x, z: FL.td.z, d: dirT(FL.td.h) } : U ? rwNear(U) : FL.r || RW_(), u0 = sea ? 0.22 : (FL.r && FL.td && !U ? FL.td.u : 0.75) + 0.30, u = Math.max(u0, along(r, a.x, a.z) + (sea ? 0.10 : 0.16)), n = { x: -r.d.z, z: r.d.x }, w = sea ? 0.11 : 0.085, x = r.x + r.d.x * u + n.x * w, z = r.z + r.d.z * u + n.z * w;
  camera.position.set(x, Math.max(floorFt(x, z) * FTK, landY(x, z)) + (sea ? 0.012 : 0.009), z); const t = apos(); camera.up.set(0, 1, 0); camera.lookAt(t.x, t.y + (phone() ? 0.002 : 0), t.z); const D = camera.position.distanceTo(t), fv = clamp(2 * Math.atan(LEN * (camera.aspect < 1 ? 1.4 : 0.9) / Math.max(0.05, D)) / DEG, 6, 40); if (Math.abs(fv - camera.fov) > 0.05) { camera.fov = fv; camera.updateProjectionMatrix(); setPx(); }
}
let tw = null, lastAnchor = null, lastTrk = 0, lastR = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const boxR = v => (v === 'over' || v === 'side' || v === 'top' ? box(v).r : 1);
function go(id, instant) {
  const was = S.view; S.view = id; controls.enabled = !fixed(id); drawInst(); if (!fixed(id)) outCam(); scaleAc(); placeAc(); OWN.updateMatrixWorld(true); if (S.ring) drawRange(); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = anchor(id); lastTrk = S.ac.trk; lastR = boxR(id); camera.up.set(0, 1, 0); if (LES) LES.refresh();
  if (fixed(id)) { tw = null; visibility(); changed(); return; }
  if (instant || fixed(was) || id === 'rat' || was === 'rat' || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; dirty = true; visibility(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 }; visibility(); changed();
}
function followCam() {
  const an = anchor(S.view); if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastTrk = S.ac.trk; lastR = boxR(S.view); return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (near() && d.length() > 6) { go(S.view, true); return; } camera.position.add(d); controls.target.add(d);
  if (near()) { const dh = w180(S.ac.trk - lastTrk) * DEG; lastTrk = S.ac.trk; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); }
  const r = boxR(S.view), k = r / (lastR || r); lastR = r; if (Math.abs(k - 1) > 1e-6) camera.position.sub(controls.target).multiplyScalar(k).add(controls.target);   // Ausschnitt wächst mit, der gewählte Zoom bleibt
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const a = S.ac, o = U ? U.o : FL.o, r = RW_(), d = Math.hypot(a.x - r.x, a.z - r.z) / NMK, ft = a.ph === 'pre' || a.ft > 3000 ? R100(a.ft) : R10(Math.max(0, a.ft - a.fl)), gn = a.ft > 3000 ? 'Height' : 'Above ground';
  if (a.ph === 'roll' || a.ph === 'wet') { const q = U ? U.td : FL.res; return row('Speed', Math.round(a.kt) + ' kt') + (U ? row('Touchdown speed', q.kt + ' kt') + (q.on ? row('Touchdown', fmt(q.u * 1000) + ' m') : '') : a.ph === 'wet' ? row('Touched at', q.kt + ' kt') + row('Sink rate', R10(q.vs) + ' ft/min') : row('Touchdown', q.td === undefined ? 'off the runway' : fmt(q.td) + ' m', q.td < 0 ? 'bad' : 'ok') + row('Runway left', q.left === undefined ? 'none' : fmt(Math.max(0, Math.round(RWY_KM * 1000 - along(r, a.x, a.z) * 1000))) + ' m')); }
  const n = nmPer1000(a, o.w), sp = spareFt(o, a), show = !a.on && a.gear < 0.05 && a.ph === 'glide' && (U || FL.o.go !== 'sea');
  return row(gn, ft + ' ft') + row('Speed', Math.round(a.kt) + ' kt') + row('Sink rate', a.vs > -100 ? 'level' : R100(-a.vs) + ' ft/min') + row('Per 1,000 ft', n > 0 && n < 9 ? n.toFixed(1) + ' NM' : '–', 0, 1) + row('To the runway', d.toFixed(d < 10 ? 1 : 0) + ' NM') + (show ? row(sp < 0 ? 'Missing' : 'Spare height', R100(Math.abs(sp)) + ' ft', sp < 0 ? 'bad' : 'ok') : a.gear > 0.05 ? row('Gear', a.gear > 0.98 ? 'down' : 'falling') : '');
}
const hudTitle = () => { const a = S.ac; return a.ph === 'pre' ? 'Normal flight' : a.ph === 'roll' ? 'On the runway' : a.ph === 'wet' ? 'On the water' : a.ph === 'flare' ? 'Flare' : 'Glide without thrust'; };
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k !== key) { callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; } }
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

/* ---------- Menüs «Glide» und «Low» ---------- */
const on = (sel, f) => $$(sel).forEach(b => b.addEventListener('click', () => { f(b.dataset); S.play = true; syncUi(); }));
let slT = 0; const slide = (id, f, st) => $(id).addEventListener('input', e => { f(+e.target.value); uiText(); clearTimeout(slT); slT = setTimeout(() => { startAt(...(st || S.from)); go(S.view); syncUi(); }, 160); });
const HEAD = 258; let glW = 0;
slide('#nmSl', v => { S.nm = v; }, ['fo', 0]); slide('#wSl', v => { S.w = v; }, ['fo', 0]); slide('#wsSl', v => { glW = v; S.ws = Math.abs(v); S.wd = v >= 0 ? HEAD : HEAD - 180; }, ['fo', 0]);
on('#spdSeg [data-s]', d => { S.spd = d.s; startAt('fo', 0); go(S.view); }); on('#loseSeg [data-l]', d => { S.lose = d.l; startAt('key', -20); if (S.view === 'top') S.view = 'over'; go(S.view); });
on('#glJump [data-j]', d => { startAt(...d.j.split(',').map((v, i) => (i ? +v : v))); go(S.view); }); on('#glShow [data-w]', d => { const k = d.w; S[k] = !S[k]; if (k === 'cone' && S.cone && near()) S.view = 'over'; if (k === 'ring' && S.ring && near()) S.view = 'top'; go(S.view); });
slide('#ftSl', v => { S.ft = v; }, ['fo', -4]); on('#delSeg [data-d]', d => { S.delay = +d.d; startAt('fo', -4); go(S.view); }); on('#goSeg [data-g]', d => { S.go = d.g; startAt('fo', -4); go(S.view); }); on('#seaSeg [data-s]', d => { S.sea = d.s; S.swell = true; startAt('td', -20); go('chase'); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', RATES = [0.5, 1, 2, 4, 8, 16];
function togglePlay() { if (S.mode === 'fly' && U && U.over) { newFly(); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { const i = RATES.findIndex(r => r > S.rate + 0.01), mx = S.mode === 'fly' ? 3 : 5; S.rate = RATES[i < 0 || i > mx ? 0 : i]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.t = +e.target.value; S.evT = S.t; S.play = false; acUpdate(); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function openGlide() { glW = 0; Object.assign(S, DEF, { ring: true, rate: 16 }); startAt('fo', 0); go('over'); syncUi(); }
function openLow() { Object.assign(S, DEF, { k: 'dep', ft: 3000, ring: true, rate: 4 }); startAt('fo', -4); go('over'); syncUi(); }
const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function uiText() {
  $('#nmSl').value = S.nm; setOut('#nmOut', S.nm + ' NM'); $('#wSl').value = S.w; setOut('#wOut', S.w + ' t, green dot ' + vgd(S.w, 0) + ' kt'); $('#wsSl').value = glW; setOut('#wsOut', glW ? Math.abs(glW) + ' kt ' + (glW > 0 ? 'headwind' : 'tailwind') : 'calm'); $('#ftSl').value = S.ft; setOut('#ftOut', fmt(S.ft) + ' ft');
}
function syncUi() {
  acUpdate(); const pr = (s, f) => $$(s).forEach(b => b.setAttribute('aria-pressed', !!f(b.dataset))); uiText();
  pr('#camSeg [data-v]', d => d.v === S.view); pr('#spdSeg [data-s]', d => d.s === S.spd); pr('#loseSeg [data-l]', d => d.l === S.lose); pr('#glShow [data-w]', d => S[d.w]); pr('#delSeg [data-d]', d => +d.d === S.delay); pr('#goSeg [data-g]', d => d.g === S.go); pr('#seaSeg [data-s]', d => d.s === S.sea); flyUi();
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + (S.rate === 0.5 ? '½' : S.rate)); $('#tSl').hidden = $('#tOut').hidden = S.mode === 'fly'; $('#tSl').max = flEnd(); $('#tSl').value = S.t;
  resTables(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } drawInst(); visibility(); changed();
}
function resTables() {
  const r = FL.res, P = FL.P, good = r.k === 'ok' ? 'y' : 'n', f0 = at(FL, P.fo);
  if ($('#glTbl').offsetParent) { const sp = spareFt(FL.o, f0); setOut('#glTbl', tr('Ends', resTxt(FL), good) + tr(sp < 0 ? 'Missing at green dot' : 'Spare at green dot', R100(Math.abs(sp)) + ' ft', sp < 0 ? 'n' : 'y') + (P.key !== undefined && FL.r ? tr('At the key point', R100(at(FL, P.key).ft) + ' ft') : '') + tr('Extra height is lost by', { hold: 'circle and longer legs', turn: 'one circle', gear: 'slats and gear early', final: 'a longer final', short: 'nothing left to lose', none: 'nothing', chosen: '–' }[FL.how] || '–') + tr('Time in the air', minTxt((P.td || FL.end) - P.fo) + ' minutes') + (r.left !== undefined ? tr('Runway left at the stop', r.left >= 0 ? fmt(r.left) + ' m' : 'none', good) : '')); }
  if ($('#lowTbl').offsetParent) setOut('#lowTbl', tr('Ends', resTxt(FL), good) + tr('Distance at the failure', (Math.hypot(f0.x - R15.x, f0.z - R15.z) / NMK).toFixed(1) + ' NM') + tr('Time in the air', minTxt((P.td || FL.end) - P.fo) + ' minutes') + tr('Speed at the end', r.kt + ' kt') + tr('Lowest height for a return', backFt(FL.o) + ' ft'));
}
// kleinste Höhe, aus der die Rückkehr mit dieser Verzögerung gelingt (in 500-ft-Schritten)
const BKC = {}; function backFt(o) { const k = o.delay; if (BKC[k]) return BKC[k]; for (let f = 2000; f <= 14000; f += 500) if (fly({ k: 'dep', ft: f, delay: k }).res.k === 'ok') return BKC[k] = fmt(f); return BKC[k] = 'over 14,000'; }
function visibility() {
  const it = []; if (S.ac && wide() && S.path) { if (U) it.push([COK, 'Glide'], [CGEAR, 'Slats and gear']); else { if (FL.o.k === 'crz' && FL.o.spd !== 'gd' && FL.o.spd !== 'slow') it.push([CRL, FL.o.spd === 'fast' ? '320 kt' : '280 kt']); it.push([COK, FL.o.spd === 'slow' ? '196 kt' : 'Green dot']); if (FL.P.circ !== undefined) it.push([CLOSE, 'Circle']); if (FL.P.gear !== undefined) it.push([CGEAR, 'Slats and gear']); if (FG) it.push([CGO, 'Comparison']); } }
  const lg = $('#legend'); lg.hidden = !it.length || !!S.quiz; setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''));
}
function buildInfo() {
  $('#specs').innerHTML = [['280 kt, clean', '2 NM per 1,000 ft'], ['Green dot, clean', '2.5 NM per 1,000 ft'], ['Slats and gear', '1.6 NM per 1,000 ft'], ['Green dot at 70 t', '220 kt'], ['Approach speed here', '175 kt'], ['RAT needs', 'about 140 kt'], ['Windmill relight', 'all engines together'], ['Starter relight', 'one at a time, APU'], ['Masters off', '30 s'], ['Masks drop', '14,000 ft'], ['Ditching pitch', 'about 11°'], ['Transponder', '7700'], ['Accumulator brakes', 'no anti-skid'], ['After gravity gear', 'no way back']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx(); dirty = true; }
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
    const g = landY(camera.position.x, camera.position.z) + (S.view === 'rat' ? 0.0012 : 0.004); if (camera.position.y < g) camera.position.y = g;
  }
  if (cab) cabCams(); liveCockpit(S.ac); drawFields(); drawWays(now); CU.step(); world(now); skyU.uHazeC.value.set(TH.fog); skyU.uHigh.value = 0.35 + 0.5 * clamp(camera.position.y / 11, 0, 1); skyU.uHaze.value = 0.35 * (1 - clamp(camera.position.y / 6, 0, 1));
  { const nr = cab ? 0.012 : clamp(Math.min(camera.position.y - landY(camera.position.x, camera.position.z), camera.position.distanceTo(OWN.position)) * 0.05, S.view === 'rat' ? 0.0004 : 0.001, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  syncLabels(); drawScreens(now); renderer.render(scene, camera);
  if (cab) { cabScene.environment = scene.environment; const d = isDark() || S.night, k = S.ac.on ? 1 : 0.8; cabScene.userData.h.intensity = (d ? 0.35 : 0.85) * k; cabScene.userData.k.intensity = d ? 0.15 : 0.8; renderer.autoClear = false; renderer.clearDepth(); renderer.render(cabScene, cabCam); renderer.autoClear = true; }
  updLabels(); updCall(now);
}
function uiTick() {
  const hh = hudHtml(), ht = hudTitle(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } setOut('#hudT', ht); if (S.mode === 'show') { $('#tSl').value = S.t; const d = S.t - FL.P.fo; setOut('#tOut', (d < 0 ? '−' : '') + Math.floor(Math.abs(d) / 60) + ':' + String(Math.floor(Math.abs(d) % 60)).padStart(2, '0')); } else flyUi();
  if (LES && LES.current >= 0) lesAfter(); visibility(); drawHudChart(); if (tab0 === 'glide') { resTables(); drawProfile('#glC', 340, 200); }
}
function tick(now) {
  if (!window.AEO_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { advance(dt); spin(dt); } else acUpdate(); render(now); if (now - lastUi > 150) { lastUi = now; uiTick(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 520; controls.minDistance = 0.006; camera.far = 1400; camera.updateProjectionMatrix();
acUpdate(); buildLessons(); buildInfo(); applyTheme();
let tab0 = 'lessons';
Rahmen.init({ onTab: n => {
  if (n !== 'practice') quizOff(); if (n !== 'fly') flyOff(); if (n === tab0) return; tab0 = n;
  if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (n === 'fly') flyOn(); else if (n === 'glide') openGlide(); else if (n === 'low') openLow(); else if (LES && LES.current >= 0) setupLesson(LES.current); else { Object.assign(S, DEF); startAt('h10', 0); go('chase'); syncUi(); }
  changed();
}, onLayout: resize });
if (LES.current < 0 && tab0 === 'lessons') { startAt('h10', 0); go('chase', true); }
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
