// Start: Flug abspielen, Ansagen, Kameras, Werte oben rechts, Menü «Fly», selbst fliegen, hell/dunkel, Grösse, Bildschleife.
/* ---------- Ablauf und Ansagen ---------- */
let EV = [], evI = 0, callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
const ACTN = {
  takeoff: { ok: ['Correct', 'Speed first, then climb'], flap: ['Rotor too slow', 'Run with 75 RPM'], early: ['Climb at once', 'Nose up after lift-off'] },
  land: { ok: ['Correct', 'Glide, flare, short roll'], noflare: ['No flare', 'Glide into the ground'], high: ['Flare too high', 'Speed gone at 30 ft'], slow: ['Too slow', 'Steep approach'] },
  push: { ok: ['Gentle push', 'Rotor stays loaded'], hard: ['Hard push, pull', 'Rotor unloaded'], close: ['Hard push, close throttle', 'Stick quiet'] },
};
const ENDM = { ok: R => ['green', 'Safe landing', fpmT(R.vTD) + ', ' + Math.round(R.gTD) + ' kt over the ground'], hard: R => ['amber', 'Hard landing', fpmT(R.vTD) + ' at touchdown'], crash: R => ['red', 'Crash', fpmT(R.vTD) + ' at impact'], flap: () => ['red', 'Blade flap', 'The blades hit the stops'], strike: () => ['red', 'Loss of control', 'The blades hit the aircraft'], early: () => ['amber', 'No climb left', 'Full power, but too slow'] };
flHooks.push(() => {
  const R = FL, L = [], M = R.M, a = R.o.act, k = R.o.kind, add = (t, ...m) => { if (t !== undefined && t !== null) L.push([t, ...m]); };
  if (k === 'takeoff') { add(0.2, 'blue', 'Pre-rotation', 'Stick forward, brakes on'); add(M.rel, a === 'flap' ? 'red' : 'blue', a === 'flap' ? 'Only 75 RPM' : 'Stick back, brakes off', 'Full power'); add(M.balance, 'blue', 'Nose up', 'Balance on the main wheels'); add(M.accel, a === 'early' ? 'red' : 'blue', a === 'early' ? 'Nose up too early' : 'Lift-off', a === 'early' ? 'Climb without speed' : 'Stay low, build up speed'); add(M.climb, 'green', 'Climb', 'At about 55 kt'); if (R.end !== 'ok') add(R.tEnd - 0.05, ...ENDM[R.end](R)); }
  else if (k === 'land') { add(R.tF, 'red', 'Engine failure', 'The rotor keeps turning'); add(M.glide, a === 'slow' ? 'red' : 'blue', a === 'slow' ? 'Nose stays up' : 'Nose down', a === 'slow' ? 'Only 24 kt' : 'Glide at 52 kt'); add(M.flare, a === 'high' ? 'red' : 'blue', a === 'high' ? 'Flare too high' : 'Flare', 'Stick back at ' + ftm(M.hflare || 0, 5)); if (R.end) add(Math.min((R.tTD || R.tEnd) + 0.25, R.tEnd - 0.05), ...ENDM[R.end](R)); }
  else if (k === 'slow') { add(M.back, 'blue', 'Throttle closed', 'Stick slowly back'); add(M.vert, 'amber', 'Vertical descent', 'The rotor keeps turning'); add(M.dive, 'blue', 'Nose down', 'Speed costs height'); add(M.level, 'green', 'Power on', 'Level flight again'); }
  else if (k === 'push') { add(M.push, a === 'ok' ? 'green' : 'red', a === 'ok' ? 'Gentle push' : 'Stick hard forward', a === 'ok' ? 'The rotor stays loaded' : 'The rotor is unloaded'); if (a === 'close') add(M.back, 'green', 'Throttle closed', 'Stick quiet, rotor loads up'); else if (a === 'hard') add(M.back, R.o.zt ? 'red' : 'blue', 'Stick back', ''); if (R.end === 'strike') add(R.tEnd - 0.05, ...ENDM.strike(R)); }
  else if (k === 'rpm' && R.o.f !== 1) add(0.05, 'amber', R.o.f < 1 ? 'Rotor too slow' : 'Rotor too fast', 'Nobody touches anything');
  EV = L.sort((x, y) => x[0] - y[0]); setEv();
});
const setEv = () => { evI = EV.findIndex(e => e[0] >= S.t - 0.01); if (evI < 0) evI = EV.length; };
let gier = 0;
function heliUpdate() { if (S.hand) return; curFlight(); S.t = clamp(S.t, 0, flEnd()); Object.assign(S.h, stateAt(FL, S.t)); if (stet()) S.h.psi += gier; S.h.vz = stet() ? S.h.V * Math.cos(FL.tr && FL.tr.gl || 0) * Math.sin(S.h.psi - gier) : 0; }
function startAt(t) { curFlight(); S.t = clamp(t, 0, flEnd()); S.hold = 0; callT = 0; setEv(); heliUpdate(); luftRes(); }
const t0Of = () => { curFlight(); const f = S.from; if (typeof f === 'number') return f; let p = f[0] === 'F' ? FL.tF : FL.M[f[0]]; if (f[0] === 'flare' && !p) { const i = FL.h.findIndex((h, i) => i * FL.dt > FL.tF && h < 14); p = Math.max(0, i) * FL.dt; } return Math.max(0, (p || 0) + f[1]); };
function advance(dt) {
  if (S.hand) { handStep(dt); return; } const z = S.rudZ || 0; S.rud += (z - S.rud) * Math.min(1, dt * 4); gier += (S.rud * 0.24 - gier) * Math.min(1, dt * 1.6);
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > (stet() ? 0 : 4) && !S.ask) startAt(t0Of()); return; }
  S.hold = 0; S.t = Math.min(flEnd(), S.t + dt * S.rate); heliUpdate(); while (evI < EV.length && EV[evI][0] <= S.t) { const e = EV[evI++]; if (!(S.ask && e[1] === 'blue')) say(e[1], e[2], e[3]); }
  if (S.ask && S.t >= S.ask.t) askNow();
}

/* ---------- Kameras ---------- */
const VIEWS = [['side', 'Side'], ['path', 'Path'], ['chase', 'Behind'], ['rotor', 'Rotor'], ['top', 'Top'], ['head', 'Head'], ['pilot', 'Pilot']];
$('#camSeg').innerHTML = VIEWS.map(([v, w]) => `<button type="button" data-v="${v}">${w}</button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches, dreht = () => S.hand || !!S.bank, inCab = v => v === 'pilot' || (v === 'chase' && dreht());
// Ausschnitt der Seitenansicht: halbe Breite (m) und Höhe der Bildmitte über dem Schwerpunkt
const boxOf = () => S.duo ? { r: 12.6, y: 0.9, x: -5.4 } : { r: (S.air ? 7.4 : S.force ? 5.9 : 5.4) * S.zoom, y: S.force ? 0.75 : 0.45, x: 0 };
const heliC = () => S.view === 'path' && wegZiel() ? wegZiel().c.clone() : V(HP0.x, HP0.y + 0.4, HP0.z);
const FOV = 38, tanF = Math.tan(FOV * DEG / 2);
let camPsi = 0, WZ = null; flHooks.push(() => { WZ = null; });
// Flugweg als Ganzes
function wegZiel() {
  if (WZ) return WZ; if (!FL || stet()) return null; const P = []; if (S.hand) { const h = S.h; P.push(wegPt(h.x, h.h, 0), V(AIM, 0, 0), V(-20, 0, 0)); }
  else { const n = Math.max(1, Math.round(FL.n / 60)), i0 = FL.tF ? Math.max(0, Math.round((FL.tF - 1) / FL.dt)) : 0; for (let i = i0; i < FL.n; i += n) P.push(wegPt(FL.x[i], FL.h[i], 0)); P.push(wegPt(FL.x[FL.n - 1], FL.h[FL.n - 1], 0)); }
  const b = new T.Box3().setFromPoints(P); return (WZ = { P, c: b.getCenter(V(0, 0, 0)) });
}
const _cp = new T.PerspectiveCamera(FOV, 1, 1, 60000);
function pathPose() {
  const w = wegZiel(), u = V(-0.16, 0.13, 1).normalize(), hud = phone() || getComputedStyle($('#hud')).display === 'none' ? 0.05 : 0.3; _cp.aspect = camera.aspect; _cp.updateProjectionMatrix(); let t = w.c.clone(), D = 60; const xr = 0.88 - hud * 0.75, xl = -0.86, yo = 0.7, yu = phone() ? -0.62 : -0.72;
  for (let i = 0; i < 14; i++) { _cp.position.copy(t).addScaledVector(u, D); _cp.lookAt(t); _cp.updateMatrixWorld(true); let a = 9, b = -9, c = 9, d = -9; for (const p of w.P) { _k1.copy(p).project(_cp); a = Math.min(a, _k1.x); b = Math.max(b, _k1.x); c = Math.min(c, _k1.y); d = Math.max(d, _k1.y); } const k = Math.max((b - a) / (xr - xl), (d - c) / (yo - yu)), mx = (a + b) / 2 - (xr + xl) / 2 * k, my = (c + d) / 2 - (yo + yu) / 2 * k, h = Math.tan(FOV * DEG / 2) * D; t.addScaledVector(V(1, 0, 0).applyQuaternion(_cp.quaternion), mx * h * camera.aspect).addScaledVector(V(0, 1, 0).applyQuaternion(_cp.quaternion), my * h); D = Math.max(38, D * lerp(1, k, 0.9)); }
  return { t, p: t.clone().addScaledVector(u, D) };
}
function frame(c) {
  const hud = $('#hud'), hw = !phone() && hud && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth * 0.6 : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k * 0.4, fw = c.t.clone().sub(c.p).normalize(), rt = fw.cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(0, 0, 1); rt.normalize().multiplyScalar(hw / 2 * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), b = boxOf(), ak = clamp(as, 0.62, 1.7), D = b.r / (tanF * ak); if (id === 'path' && wegZiel()) return pathPose(); const t = V(HP0.x, HP0.y + 0.4, HP0.z), c = Math.cos(camPsi), s = Math.sin(camPsi), R = v => V(v.x * c - v.z * s, v.y, v.x * s + v.z * c);
  if (id === 'pilot') { const e = GY.eye; return { p: bodyPt(e), t: bodyPt([e[0] + 20, e[1] - 20 * Math.tan((as < 1 ? 20 : 17) * DEG), 0]), q: true }; }
  if (id === 'chase') { const k = as < 1 ? 1.35 : 1, hd = S.hand, d = S.duo ? 1.7 : 1, z = S.duo ? 6 : 0; return { t: t.clone().add(R(V(5, hd ? -0.5 : 0.3, z ? -z : hd ? 0 : 0.6))), p: t.clone().add(R(V(-11.5 * k * d, (hd ? 3 : 2.4) * k * d, z ? -z : hd ? 0 : 3 * k))) }; }
  if (id === 'rotor') { const q = hubP(V(0, 0, 0)), d = 5.7 * S.zoom / (tanF * ak); return frame({ t: q, p: q.clone().add(R(V(-0.62, 0.92, 0.55).normalize().multiplyScalar(d))) }); }
  if (id === 'head') { const q = GM.root.localToWorld(V(GY.piv[0] + 0.05, GY.piv[1] + 0.12, 0)), d = 0.62 / (tanF * ak); return frame({ t: q, p: q.clone().add(R(V(-0.42, 0.42, 0.95).normalize().multiplyScalar(d))) }); }
  if (id === 'top') { const d = (S.disc ? 5.4 : 6) * S.zoom / (tanF * ak); return frame({ t: t.clone(), p: t.clone().add(V(-d * 0.02, d * 1.02, 0)) }); }
  const m = V(b.x, b.y, 0); return frame({ t: t.clone().add(m), p: t.clone().add(m).add(V(0, D * 0.06, D)) });
}
let tw = null, lastAnchor = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  const v0 = S.view, cab0 = inCab(v0); S.view = id; WZ = null; if (S.duo) { DUO.dx = id === 'side' ? -11 : 0; DUO.dz = id === 'side' ? 0 : -12; if (id !== v0) luftRes(); } const cab = inCab(id); controls.enabled = !cab; heliUpdate(); placeHeli(0); camPsi = dreht() ? S.h.psi : 0; const c = camPose(id), f = id === 'pilot' ? 68 : FOV; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); resizePx(); }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = heliC();
  if (instant || cab || cab0 || camera.position.distanceTo(lastAnchor) > 60 || (v0 === 'path') !== (id === 'path') || (v0 === 'head') !== (id === 'head') || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); if (!cab) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(lastAnchor), t0: controls.target.clone().sub(lastAnchor), s: performance.now(), d: 1000 }; dirty = true;
}
const _up = V(0, 1, 0);
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); if (c.q) camera.up.copy(_up.set(0, 1, 0).applyQuaternion(KIPP.quaternion)); else camera.up.set(0, 1, 0); camera.lookAt(c.t); camera.up.set(0, 1, 0); }
function followCam() { const an = heliC(); if (inCab(S.view)) { setCam(camPose(S.view)); lastAnchor = an; return; } if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; camera.position.add(d); controls.target.add(d); }

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const bar = (n, u, cls, txt, marks) => `<div class="tq ${cls || ''}"><span>${n}</span><i><u style="width:${(clamp(u, 0, 1) * 100).toFixed(1)}%"></u>${(marks || []).map(m => `<s style="left:${(m * 100).toFixed(1)}%"></s>`).join('')}</i><b>${txt}</b></div>`;
function hudHtml() {
  const h = S.h, vs = rund(h.vy * FPM, 20), r = Math.round(h.rpm), N = v => v / 700, st = clamp((h.del - AG.dmin) / (AG.dmax - AG.dmin), 0, 1);
  return '<table>' + row('Height', ftm(Math.max(0, h.h))) + row('Airspeed', Math.round(iasKt(h)) + ' kt') + row('Vertical speed', (vs > 0 ? '+' : '') + fmt(vs) + ' ft/min') + '</table><div class="tqs">' + bar('Engine', h.thr, h.ne < 0.1 ? 'off' : 'co', Math.round(h.thr * 100) + '%') + bar('Rotor', N(r), r > 610 || (!h.gnd && r < 200) ? 'off' : r < 200 || r > 550 ? 'hi' : '', r, [N(200), N(550)]) + bar('Stick', st, 'co', st > 0.6 ? 'back' : st < 0.12 ? 'fwd' : 'mid') + '</div>';
}
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Fly» ---------- */
const SITS = { level: ['Level flight', 'Any speed, turns', { kind: 'level' }], glide: ['Glide', 'Engine idle', { kind: 'glide', kt: 50 }], takeoff: ['Take-off', 'With pre-rotation', { kind: 'takeoff' }], land: ['Engine failure', '300 ft to landing', { kind: 'land' }], slow: ['Slow to zero', 'Vertical descent', { kind: 'slow' }], push: ['Low g', 'Push the stick', { kind: 'push', act: 'hard', force: true }] };
let flyCh = 'rpm';
$('#kindPick').innerHTML = Object.entries(SITS).map(([k, [a, b]]) => `<button type="button" data-k="${k}">${a}<small>${b}</small></button>`).join('');
const re = v => { handOff(); FL_KEY = ''; curFlight(); startAt(t0Of()); S.play = true; go(v || S.view); syncUi(); };
function setKind(k, o) { handOff(); Object.assign(S, { act: 'ok', mass: 450, pa: 0, oat: 15, wind: 0, kt: 60, h0: 500, bank: 0, zt: 0, f: 1, air: false, slice: true, rings: false, disc: false, force: false, trace: true, duo: false, rudZ: 0, zoom: 1, from: 0 }, KDEF[k], { kind: k }, o || {}); WZ = null; ortSync(); }
const setSit = k => { const w = [S.mass, S.pa, S.oat, S.wind], r = S.rate; setKind(SITS[k][2].kind, SITS[k][2]); [S.mass, S.pa, S.oat, S.wind] = w; S.rate = r; };
$$('#kindPick [data-k]').forEach(b => b.addEventListener('click', () => { const v = S.view; setSit(b.dataset.k); re(v === 'path' && stet() ? 'side' : v); }));
$('#actPick').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.act = b.dataset.r; const a = S.act; S.from = S.kind === 'takeoff' ? (a === 'early' ? ['accel', -2] : ['roll', -1]) : S.kind === 'push' ? ['push', -1] : a === 'ok' ? 0 : a === 'slow' ? ['F', -1] : ['glide', 0]; re(); S.from = 0; });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); if (S.hand) { syncUi(); return; } const t = S.t; curFlight(); S.t = Math.min(t, flEnd()); setEv(); heliUpdate(); syncUi(); });
sl('#mSl', v => { S.mass = v; }); sl('#paSl', v => { S.pa = v; }); sl('#oatSl', v => { S.oat = v; }); sl('#wSl', v => { S.wind = v; }); sl('#ktSl', v => { S.kt = v; }); sl('#bkSl', v => { S.bank = v; if (v && S.view === 'side') go('chase'); });
const SW = [['#airBtn', 'air'], ['#sliceBtn', 'slice'], ['#discBtn', 'disc'], ['#forceBtn', 'force'], ['#traceBtn', 'trace'], ['#duoBtn', 'duo']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (k === 'air' && S.air) S.disc = false; if (k === 'disc' && S.disc) S.air = false; discKey = ''; luftRes(); if (k === 'duo') { if (S.duo && !stet()) setKind('level', { duo: true }); re(['side', 'chase'].includes(S.view) ? S.view : 'side'); } syncUi(); });
const CHN = { rpm: 'RPM', power: 'Power', polar: 'Glide', load: 'Load', hv: 'H-V' }, CAP = { power: 'Tap the diagram to fly at this speed (level flight).', polar: 'Tap the diagram to glide at this speed (glide).', hv: 'Tap the diagram: the engine fails at this height and speed.' }; $('#chSeg').innerHTML = Object.entries(CHN).map(([k, n]) => `<button type="button" data-x="${k}">${n}</button>`).join(''); $('#chSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { flyCh = b.dataset.x; syncUi(); } });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.ask && S.ask.on) return; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
const RATES = [0.05, 0.1, 0.25, 0.5, 1, 2]; $('#rateBtn').addEventListener('click', () => { const i = RATES.indexOf(S.rate); S.rate = S.hand ? (S.rate === 1 ? 0.5 : 1) : RATES[(i + 1) % RATES.length]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.play = false; S.t = +e.target.value; S.hold = 0; callT = 0; heliUpdate(); setEv(); luftRes(); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { if (S.hand) mitte(); else togglePlay(); e.preventDefault(); } const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (S.hand && k) { HIN.k[k] = 1; e.preventDefault(); e.stopPropagation(); }
}, true);
document.addEventListener('keyup', e => { const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) HIN.k[k] = 0; }, true); window.addEventListener('blur', () => { HIN.k = {}; });

/* ---------- Selbst fliegen: derselbe Rechenschritt, Knüppel (Lage) und Gas aus Tasten oder Bildschirmknüppeln ---------- */
const KEYS = { w: 'gu', s: 'gd', ArrowUp: 'f', ArrowDown: 'b' };
const HIN = { k: {}, cx: 0, cy: 0, sx: 0, sy: 0, col: 0, y: 0 }; let handE = null, handS = null, handOver = null, hSit = 'takeoff', hWarn = {}, hTF = null, hP0 = 0;
function handOn(si) {
  if (si) hSit = si; const les = document.querySelector('[data-panel=lessons]:not([hidden])'); const w = [S.mass, S.pa, S.oat, S.wind]; S.quiz = null; setKind(hSit === 'takeoff' ? 'takeoff' : 'land', { kt: 55, h0: hSit === 'land' ? 200 : 400 }); if (!les) [S.mass, S.pa, S.oat, S.wind] = w; startAt(0); S.hand = hSit; S.rate = 1; handOver = null; hWarn = {}; callT = 0;
  handE = { at: siteAt(), m: S.mass, wx: -S.wind * KTM, zt: 0, off: false, pre: 0, brk: hSit === 'takeoff' ? 1 : 0 }; handS = Object.assign(NEW(), S.h, { t: 0, tTD: 0, vTD: 0, gTD: 0, idel: S.h.del, ithr: S.h.thr, nose: S.h.nose, tail: 0 }); const tr = trim(siteAt(), S.mass, 55 * KTM / Math.sqrt(siteAt().sig), 'level'); hP0 = tr ? pitTrim(siteAt(), tr, 0) : 0.03; if (hSit === 'takeoff') { handS.om = handS.rpm = 0; handS.thr = 0; }
  OFF = hSit === 'takeoff' ? [START, 0] : [-560, 0]; hTF = hSit === 'fail' ? 2.5 + Math.random() * 5 : null; Object.assign(HIN, { k: {}, cx: 0, cy: 0, sx: 0, sy: 0, y: 0, col: handS.thr });
  const R = { o: { kind: 'hand', m: S.mass }, at: handE.at, T: [], PH: [], M: {}, dt: 1 / 30, n: 0, tF: null, tEnd: 1e9, end: null, Tr: [] }; for (const c of CHAN) if (c !== 'T') R[c] = []; FL = R; FL_KEY = ''; EV = []; MARK.length = 0; tubeGeo([], WEG.geometry); S.play = true; document.body.classList.add('hand-on'); camPsi = 0; go(['pilot', 'side'].includes(S.view) && !phone() ? S.view : 'chase', true); syncUi();
  if (hSit === 'takeoff') say('blue', 'Pre-rotate first', COARSE ? 'Then right stick back, left stick up' : 'Space, then arrow down and W', 6000); else say('blue', 'You have control', hSit === 'land' ? 'Reduce the throttle, glide at 50 kt' : 'The engine will fail soon', 6000);
}
function handOff() { if (!S.hand) return; S.hand = false; handS = null; FL_KEY = ''; WZ = null; document.body.classList.remove('hand-on'); controls.enabled = true; lastAnchor = null; }
// Mittlere Taste: Vorrotator, Motorausfall oder nochmals
function mitte() { if (!S.hand) return; if (handOver) { handOn(); return; } if (hSit === 'takeoff') { if (handS.gnd && handS.vx < 1.5 && handS.rpm < 195) { handE.pre = 520; handE.brk = 1; HIN.col = Math.min(HIN.col, 0.12); say('blue', 'Pre-rotation', 'Up to 200 RPM', 4000); } } else if (!handE.off) { handE.off = true; FL.tF = handS.t; say('red', 'Engine failure', 'Nose down, keep 50 kt', 3500); } syncUi(); }
// Hilfe beim Landen von Hand: Gezogener Knüppel nahe am Boden führt die Sinkgeschwindigkeit weich gegen null, sonst steigt der Autogyro wieder weg
const zug = (s, e, y) => hSit === 'takeoff' || s.gnd || s.h > 14 ? hP0 - y * 0.33 : lerp(hP0, trage(s, e, -clamp(0.5 * s.h + 0.15, 0.3, 5), 0.38), Math.min(1, -y * 1.3));
function handStep(dt) {
  if (handOver && handS.gnd && Math.abs(handS.vx) < 0.1) return; const s = handS, e = handE, K = HIN.k, D = dt * S.rate, kl = v => clamp(v, -1, 1); if (hTF !== null && !e.off && s.t > hTF) mitte();
  HIN.col = clamp(HIN.col + ((K.gu ? 1 : 0) - (K.gd ? 1 : 0)) * 0.6 * D + HIN.cy * 0.9 * D, 0, 1); HIN.y = lerp(HIN.y, kl((K.f ? 1 : 0) - (K.b ? 1 : 0) + HIN.sy), Math.min(1, D * 5)); const n = Math.max(1, Math.round(D * 60)), y = HIN.y;
  if (e.pre && (s.rpm >= 200 || HIN.col > 0.35)) { e.pre = 0; if (s.rpm >= 199) say('green', '200 RPM', 'Stick back, full throttle', 5000); syncUi(); } if (HIN.col > 0.25 && !e.pre) e.brk = 0;
  for (let i = 0; i < n; i++) { let del; if (s.gnd && s.h < 0.12 && s.vy < 0.5 && !(s.pit > 0.05 && s.V > 12)) { del = clamp(0.1 - y * 0.35, -0.02, AG.dmax) - 0.15 * s.q; s.idel = s.del; } else del = lage(s, clamp(y > 0 ? hP0 - y * 0.24 : zug(s, e, y), -0.26, 0.4), D / n); if (e.off || (hSit !== 'takeoff' && s.gnd)) { if (s.gnd && s.tTD && s.t - s.tTD > 1) e.brk = 1; } step(s, { del, thr: HIN.col }, e, D / n); }
  if (e.off) HIN.col = 0; Object.assign(S.h, s, { ph: s.gnd ? 'roll' : e.off ? 'glide' : 'accel' }); S.t = s.t; const R = FL; R.acc = (R.acc || 0) + D; while (R.acc >= R.dt) { R.acc -= R.dt; R.T.push(s.t); R.PH.push(S.h.ph); for (const c of CHAN) (c === 'T' ? R.Tr : R[c]).push(s[c] || 0); if (R.T.length > 9000) for (const a of [R.T, R.PH, R.Tr, ...CHAN.filter(c => c !== 'T').map(c => R[c])]) a.splice(0, 3000); R.n = R.T.length; }
  if (R.n > 3 && (!R.wt || performance.now() - R.wt > 400)) { R.wt = performance.now(); tubeGeo(wegGeo(R, 0, R.n - 1), WEG.geometry); }
  const W = (k, f, m) => { if (f && !hWarn[k]) { hWarn[k] = 1; say(...m); } else if (!f) hWarn[k] = 0; }, kt = iasKt(s), ende = (k, m) => { handOver = k; R.end = k; say(m[0], m[1], m[2], 12000); syncUi(); };
  if (!handOver) {
    if (s.gnd && s.V > 3 && s.B1 > 10 * DEG) ende('flap', ENDM.flap()); else if (!s.gnd && (Math.abs(s.B1) > 11 * DEG || Math.abs(s.pit) > 60 * DEG)) ende('strike', ENDM.strike());
    else if (s.tTD && s.t - s.tTD < 0.1 && s.hoch) { R.vTD = s.vTD * FPM; R.gTD = s.gTD / KTM; const u = R.vTD > 900 ? 'crash' : R.vTD > 420 ? 'hard' : 'ok'; if (hSit !== 'takeoff' || u !== 'ok') ende(u, ENDM[u](R)); s.hoch = 0; } else if (hSit === 'takeoff' && s.h > 200 * FTM) ende('oben', ['green', 'Good take-off', '200 ft with ' + Math.round(kt) + ' kt']);
    if (s.h > 1.2) s.hoch = 1;
  }
  if (!handOver) { W('n', hSit === 'takeoff' && s.gnd && s.pit > 0.16, ['blue', 'Nose is up', 'Ease the stick forward, balance']); W('a', hSit === 'takeoff' && !s.gnd && s.h > 0.6 && s.h < 6 && kt < 45, ['blue', 'Lift-off', 'Stay low, build up speed']); W('b', !s.gnd && kt < 30 && s.h > 3, ['red', 'Too slow', 'Lower the nose']); W('k', hSit === 'takeoff' && !s.gnd && kt > 52 && s.h < 15, ['green', 'Now climb', 'Stick a little back']); W('f', hSit !== 'takeoff' && s.h < 11 && s.h > 5 && s.vy < -2, ['blue', 'Flare', 'Stick back smoothly']); W('g', s.g < 0.35 && !s.gnd, ['red', 'Rotor unloaded', 'Stick quiet, close the throttle']); W('v', kt > 104, ['red', 'Above VNE', 'Reduce speed']); }
  else if (['crash', 'flap', 'strike'].includes(handOver)) { s.vx *= 0.9; s.vy = Math.min(s.vy, 0); s.pit = clamp(s.pit, -0.5, 0.4); s.h = Math.max(0, s.h); if (s.h <= 0.01) s.q = 0; }
}
$('#handBtn').addEventListener('click', () => { if (S.hand) { handOff(); re('side'); } else handOn(); }); $('#handX').addEventListener('click', () => { handOff(); re('side'); }); $('#failBtn').addEventListener('click', mitte);
$('#modeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { hSit = b.dataset.x; if (S.hand) handOn(); else syncUi(); } });
for (const [id, a, b] of [['#stL', 'cx', 'cy'], ['#stR', 'sx', 'sy']]) { const e = $(id), k = e.querySelector('i'); let pid = null; const mv = ev => { const r = e.getBoundingClientRect(), q = r.width / 2; let x = (ev.clientX - r.left - q) / (q * 0.75), y = -(ev.clientY - r.top - q) / (q * 0.75); const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; if (a === 'cx') { x = Math.abs(x) < 0.25 ? 0 : x; y = Math.abs(y) < 0.15 ? 0 : y; } HIN[a] = x; HIN[b] = y; k.style.transform = `translate(${x * q * 0.6}px,${-y * q * 0.6}px)`; }; e.addEventListener('pointerdown', ev => { pid = ev.pointerId; e.setPointerCapture(pid); mv(ev); ev.preventDefault(); }); e.addEventListener('pointermove', ev => { if (ev.pointerId === pid) mv(ev); }); const up = ev => { if (ev.pointerId !== pid) return; pid = null; HIN[a] = HIN[b] = 0; k.style.transform = ''; }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); }

const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function flyTable() {
  const R = FL; if (S.hand) return tr('Result', R.end ? ENDT[R.end] || { flap: 'blade flap', strike: 'loss of control', oben: 'good take-off' }[R.end] : 'in flight', R.end ? (['ok', 'oben'].includes(R.end) ? 'good' : 'bad') : '') + (R.vTD !== undefined ? tr('Vertical speed at touchdown', fpmT(R.vTD), R.vTD > 420 ? 'bad' : 'good') : '');
  if (stet()) { const t = R.tr; if (!t) return tr('Result', 'not possible', 'bad'); return S.kind === 'level' ? tr('Rotor speed', Math.round(t.rpm) + ' RPM') + tr('Power needed', Math.round(t.P / AG.eta / 745.7) + ' hp of ' + Math.round(t.Tm * t.V / AG.eta / 745.7), t.can ? 'good' : 'bad') + tr('Disc tilted back', gradT(t.A, 0)) + tr('Load factor', t.nz.toFixed(2) + ' g') : tr('Rate of descent', fpmT(t.fpm)) + tr('Glide in still air', t.gr.toFixed(1) + ' : 1') + tr('Rotor speed', Math.round(t.rpm) + ' RPM'); }
  if (S.kind === 'land') return tr('Result', ENDT[R.end], R.end === 'ok' ? 'good' : 'bad') + tr('Vertical speed at touchdown', fpmT(R.vTD), R.vTD > 420 ? 'bad' : 'good') + tr('Landing roll', R.end === 'crash' ? '' : Math.round(Math.max(0, R.x[R.n - 1] - stateAt(R, R.tTD).x)) + ' m');
  if (S.kind === 'takeoff') { const a = R.M.accel; return tr('Result', R.end === 'ok' ? 'climb' : { flap: 'blade flap', early: 'no climb left' }[R.end], R.end === 'ok' ? 'good' : 'bad') + (a ? tr('Take-off run', Math.round(stateAt(R, a).x) + ' m') : ''); } return tr('Lowest rotor speed', Math.round(R.rMin) + ' RPM', R.rMin < 280 ? 'bad' : 'good') + tr('Lowest load factor', R.gMin.toFixed(2) + ' g', R.gMin < 0.5 ? 'bad' : 'good');
}
function legendItems() {
  if (['pilot', 'head'].includes(S.view)) return []; if (S.disc && S.view !== 'path') return [[ZC.drive, 'Drives the rotor'], [ZC.driven, 'Driven, slows it'], [ZC.stall, 'Stalled, slows it']].concat(S.h.mu < 0.08 ? [] : [[ZC.rev, 'Reverse flow']]);
  if (S.air && S.view !== 'path') return S.duo ? [[isDark() ? '#4f9bff' : AIRC.down, 'Air pushed down'], [AUF, 'Air from below']] : [[isDark() ? '#4f9bff' : AIRC.down, 'Air going down'], [AUF, 'Air going up through the disc']];
  if (S.view === 'path' && !stet() && !S.hand) return S.kind === 'takeoff' ? [[PHC.roll, 'Roll and balance'], [PHC.accel, 'Build up speed'], [PHC.climb, 'Climb']] : S.kind === 'land' ? [[PHC.glide, 'Glide'], [PHC.flare, 'Flare'], [PHC.down, 'Landing roll']] : []; return [];
}
function syncUi() {
  curFlight(); const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))), k0 = S.kind === 'vert' ? 'glide' : S.kind === 'rpm' ? 'level' : S.kind;
  press('#kindPick [data-k]', 'k', S.hand ? '' : k0); press('#camSeg [data-v]', 'v', S.view); press('#modeSeg [data-x]', 'x', hSit); press('#chSeg [data-x]', 'x', flyCh); const A = !S.hand && ACTN[S.kind] ? S.kind : null, ap = $('#actPick'); $('#actBox').hidden = !A; if (A && ap._k !== A) { ap._k = A; ap.innerHTML = Object.entries(ACTN[A]).map(([r, [a, b]]) => `<button type="button" data-r="${r}">${a}<small>${b}</small></button>`).join(''); } press('#actPick [data-r]', 'r', S.act);
  const set = (id, v, o) => { $('#' + id + 'Sl').value = v; setOut('#' + id + 'Out', o); }; set('m', S.mass, fmt(S.mass) + ' kg'); set('pa', S.pa, fmt(S.pa) + ' ft'); set('oat', S.oat, S.oat + ' °C'); set('w', S.wind, S.wind ? S.wind + ' kt' : 'calm'); set('kt', S.kt, S.kt + ' kt'); set('bk', S.bank, S.bank + '°'); $('#spBox').hidden = S.hand || !['level', 'glide'].includes(S.kind); $('#bkBox').hidden = S.kind !== 'level'; $('#wBox').hidden = !S.hand && !['takeoff', 'land'].includes(S.kind);
  for (const [id, k] of SW) $(id).checked = !!S[k]; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); if (!S.hand) $('#tSl').max = flEnd().toFixed(2);
  $('#handBtn').textContent = S.hand ? 'End the flight' : 'Take the controls'; const fb = $('#failBtn'); fb.textContent = handOver ? 'Try again' : hSit === 'takeoff' ? (handE && handE.pre ? 'Rotor speeds up' : 'Pre-rotate') : handE && handE.off ? 'Engine is off' : 'Fail the engine'; fb.disabled = !handOver && !!(handE && (handE.off || handE.pre)); $('#pads').classList.toggle('over', !!handOver); fb.classList.toggle('red', !handOver && hSit !== 'takeoff' && !(handE && handE.off));
  setOut('#hudT', 'MTOsport · ' + (S.hand ? 'you fly' : { level: S.bank ? S.bank + '° turn' : 'level flight', rpm: 'level flight', glide: 'engine idle', vert: 'engine idle', takeoff: 'take-off', land: 'engine failure', slow: 'slow flight', push: 'low g' }[S.kind])); setOut('#flyTbl', flyTable()); $('#flyCh').dataset.ch = flyCh; const cp = $('#chCap'); cp.textContent = CAP[flyCh] || ''; cp.hidden = !CAP[flyCh];
  const it = legendItems(); $('#legend').hidden = !it.length; $('#legend').innerHTML = it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''); if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Rotor, two blades', '8.40 m'], ['Rotor speed, green band', '200 to 550 RPM'], ['Red line', '610 RPM'], ['Lowest speed in level flight', 'about 28 kt'], ['Best climb', 'about 56 kt'], ['Longest glide', '52 kt, about 4 : 1'], ['VNE', '104 kt (120 mph)'], ['Engine', 'Rotax 914, 115 hp'], ['Maximum mass (UK)', '500 kg']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k / Math.min(2, renderer.getPixelRatio()); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); airMats.forEach(m => m.uniforms.uRes.value.set(stage.clientWidth, stage.clientHeight)); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); if (S.view === 'path' && FL && !tw) { lastAnchor = heliC(); setCam(camPose('path')); } dirty = true; drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let GR = 1, last = performance.now(), lastUi = 0;
function render(now, dt) {
  if (ORT[S.site].visible !== true || BODU.uSite.value !== siteIx()) ortSync();
  placeHeli((dt || 0) * Math.min(1, S.rate)); if (dreht()) { const d = (S.h.psi || 0) - camPsi; if (Math.abs(d) > 1.5) camPsi = S.h.psi; else camPsi += d * Math.min(1, (dt || 0) * 2.5 * Math.max(1, S.rate)); } else camPsi = 0;
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = heliC(); camera.position.lerpVectors(tw.p0.clone().add(a), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(a), c.t, e); camera.lookAt(controls.target); lastAnchor = a; if (u >= 1) tw = null; } else { followCam(); if (!inCab(S.view)) controls.update(); }
  const cp = camera.position, gy = 0.5 + Math.max(0, hAt(cp.x, cp.z)); if (S.view !== 'pilot' && cp.y < gy) { cp.y = gy; camera.lookAt(controls.target); }
  const dH = cp.distanceTo(HP0), gr = S.view === 'path' ? Math.max(1, 90 * PX.k * dH / 8.4) : 1; KIPP.scale.setScalar(gr); GR = gr; if (gr > 1) KIPP.position.y += AG.cg * (gr - 1); HG.updateMatrixWorld(true);   // im Flugweg grösser gezeichnet, sonst nur ein Punkt
  const nr = S.view === 'pilot' ? 0.06 : S.view === 'head' ? 0.12 : clamp(dH * 0.03, 0.2, 8); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(HP0, S.view === 'path' ? 900 : S.h.h > 60 ? 160 : S.duo ? 20 : S.view === 'head' ? 6 : 14); sky.position.copy(cp); zeichenStep(); luftStep((dt || 0) * S.rate); windStep(now / 1000); CU.step(); if (S.play && dt && typeof VERKEHR !== 'undefined') VERKEHR.forEach(f => f(dt));
  renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.GYRO_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else heliUpdate(); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 110) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } const ts = $('#tSl'); if (document.activeElement !== ts || S.play) ts.value = S.t; if (S.hand) { const v = Math.round(HIN.col * 100); if ($('#collV')._v !== v) { $('#collV')._v = v; $('#collV').style.height = v + '%'; } } if (LES && LES.current >= 0) lesAfter(); drawCharts(); }

/* ---------- Los ---------- */
controls.minDistance = 0.8; controls.addEventListener('start', () => { tw = null; });
camera.up.set(0, 1, 0); setKind('level'); curFlight(); buildLessons(); buildInfo(); buildPractice(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz) { quizOff(); re(); } else if (n === 'lessons' && S.hand) { handOff(); re('side'); } dirty = true; }, onLayout: resize });
if (LES.current < 0) { startAt(0); go('side', true); }
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
