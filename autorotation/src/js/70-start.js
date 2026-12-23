// Start: Flug abspielen, Ansagen, Kameras, Werte oben rechts, Menü «Fly», selbst fliegen, hell/dunkel, Grösse, Bildschleife.
/* ---------- Ablauf und Ansagen ---------- */
let EV = [], evI = 0, callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
const ACTN = {
  full: { ok: ['Correct', 'Entry, flare, cushion'], keep: ['Collective stays up', 'No reaction'], noflare: ['No flare', 'Glide into the ground'], high: ['Flare too high', 'At about 125 ft'], late: ['Flare too late', 'Close to the ground'], early: ['Collective too early', 'Instead of the flare'], nopull: ['No cushion', 'Collective stays down'], noseup: ['Not levelled', 'Nose stays up'] },
  hover: { ok: ['Correct', 'Hold, then raise'], dump: ['Collective down', 'At once'], nopull: ['No cushion', 'Hold, then nothing'] },
};
const ENDM = { ok: R => ['green', 'Safe landing', fpmT(R.vTD) + ', ' + Math.round(R.gTD) + ' kt over the ground'], hard: R => ['amber', 'Hard landing', fpmT(R.vTD) + ' at touchdown'], fast: R => ['amber', 'Too fast', Math.round(R.gTD) + ' kt over the ground'], tail: R => ['red', 'Tail strike', 'The tail hits the ground first'], crash: R => ['red', 'Crash', fpmT(R.vTD) + ' at impact'], stall: R => ['red', 'Crash after rotor stall', 'The RPM did not come back'] };
flHooks.push(() => {
  const R = FL, L = [], M = R.M, a = R.o.act, add = (t, ...m) => { if (t !== undefined && t !== null) L.push([t, ...m]); }; if (R.o.kind !== 'hold') {
    add(R.tF, 'red', 'Engine failure', 'Rotor speed falls, nose swings left'); if (a === 'keep') add(M.entry, 'red', 'Collective stays up', 'The rotor loses its RPM'); else add(M.entry, 'blue', 'Collective down', 'And right pedal'); add(M.settle, 'blue', 'Hold the collective', 'Right pedal, let it settle'); if (a === 'dump') add(R.tF + 0.1, 'red', 'Collective down', 'No height for that here');
    if (R.stall) add(R.stall, 'red', 'Rotor stall', 'It cannot be recovered'); else { add(M.glide, 'green', 'Steady glide', Math.round(R.o.kt) + ' kt, rotor in the green'); add(M.flare, a === 'high' ? 'red' : 'blue', a === 'high' ? 'Flare too high' : a === 'late' ? 'Flare too late' : 'Flare', 'Aft cyclic at ' + ftm(M.hflare || 0, 5)); if (M.level !== undefined && M.hlevel > 0.6) add(M.level, a === 'noseup' ? 'red' : 'blue', a === 'noseup' ? 'Nose stays up' : 'Level', a === 'noseup' ? 'The tail is the lowest point' : 'Forward cyclic, skids parallel to the ground'); add(M.cushion === M.level ? M.cushion + 0.5 : M.cushion, a === 'nopull' || a === 'early' ? 'red' : 'blue', a === 'nopull' ? 'Collective stays down' : a === 'early' ? 'Collective too early' : 'Cushion', a === 'nopull' ? 'Nothing brakes the fall' : 'Raise the collective'); }
    if (R.end) add(Math.min(R.tTD + 0.25, R.tEnd - 0.05), ...ENDM[R.end](R)); } EV = L.sort((x, y) => x[0] - y[0]); setEv();
});
const setEv = () => { evI = EV.findIndex(e => e[0] >= S.t - 0.01); if (evI < 0) evI = EV.length; };
function heliUpdate() { if (S.hand) return; curFlight(); S.t = clamp(S.t, 0, flEnd()); Object.assign(S.h, stateAt(FL, S.t)); }
function startAt(t) { curFlight(); S.t = clamp(t, 0, flEnd()); S.hold = 0; callT = 0; setEv(); heliUpdate(); luftRes(); }
const t0Of = () => { curFlight(); const f = S.from; if (typeof f === 'number') return f; const p = f[0] === 'F' ? FL.tF : FL.M[f[0]] || (FL.M.cushion || FL.tF) - 1.5; return Math.max(0, (p || 0) + f[1]); };
function advance(dt) {
  if (S.hand) { handStep(dt); return; }
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > (S.kind === 'hold' ? 0 : 4.5) && !S.ask) startAt(t0Of()); return; }
  S.hold = 0; S.t = Math.min(flEnd(), S.t + dt * S.rate); heliUpdate(); while (evI < EV.length && EV[evI][0] <= S.t) { const e = EV[evI++]; if (!(S.ask && e[1] === 'blue')) say(e[1], e[2], e[3]); }
  if (S.ask && S.t >= S.ask.t) askNow();
}

/* ---------- Kameras ---------- */
const VIEWS = [['side', 'Side', 'Side'], ['path', 'Path', 'Path'], ['chase', 'Behind', 'Behind'], ['rotor', 'Rotor', 'Rotor'], ['top', 'Top', 'Top'], ['pilot', 'Pilot', 'Pilot']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches, dreht = () => S.hand || !!S.turn || !!S.bank, inCab = v => v === 'pilot' || (v === 'chase' && dreht());
// Ausschnitt der Seitenansicht: halbe Breite (m) und Höhe der Bildmitte über dem Schwerpunkt
const boxOf = () => ({ r: (S.air ? 12 : S.disc ? 8 : S.kind === 'hover' && S.h0 < 20 ? 9.5 : 11.3) * S.zoom, y: S.air ? 0 : 0.5 });
const heliC = () => S.view === 'path' && wegZiel() ? wegZiel().c.clone() : V(HP0.x, HP0.y + 0.6, HP0.z);
const FOV = 38, tanF = Math.tan(FOV * DEG / 2);
let camPsi = 0;
// Flugweg als Ganzes: Punkte vom Ausfall bis zum Aufsetzen, dazu die Enden der Vergleichsflüge
let WZ = null; flHooks.push(() => { WZ = null; });
function wegZiel() {
  if (WZ) return WZ; if (!FL || (FL.o.kind === 'hold' && !S.hand)) return null; const P = []; if (S.hand) { const h = S.h; P.push(wegPt(h.x, h.h, h.z, OFF), V(AIM, 0, 0), wegPt(handS ? handS.x0 || 0 : 0, h.h, 0, OFF)); }
  else { const f = (R, i0) => { const n = Math.max(1, Math.round(R.n / 40)); for (let i = i0; i < R.n; i += n) P.push(wegPt(R.x[i], R.h[i], R.z[i], OFF)); P.push(wegPt(R.xT, 0, R.zT, OFF)); }; const i0 = Math.max(0, Math.round((FL.tF - 1) / FL.dt)); f(FL, i0); if (S.cmp) cmpFl().forEach(c => f(c.R, i0)); }
  const b = new T.Box3().setFromPoints(P); return (WZ = { P, c: b.getCenter(V(0, 0, 0)) });
}
const _cp = new T.PerspectiveCamera(FOV, 1, 1, 60000);
function pathPose() {
  const w = wegZiel(), u = S.turn ? V(-0.45, 0.62, 0.9).normalize() : V(-0.16, 0.13, 1).normalize(), hud = phone() || getComputedStyle($('#hud')).display === 'none' ? 0.05 : 0.3; _cp.aspect = camera.aspect; _cp.updateProjectionMatrix(); let t = w.c.clone(), D = 60; const xr = 0.88 - hud * 0.75, xl = -0.86, yo = 0.7, yu = phone() ? -0.62 : -0.72;
  for (let i = 0; i < 14; i++) { _cp.position.copy(t).addScaledVector(u, D); _cp.lookAt(t); _cp.updateMatrixWorld(true); let a = 9, b = -9, c = 9, d = -9; for (const p of w.P) { _k1.copy(p).project(_cp); a = Math.min(a, _k1.x); b = Math.max(b, _k1.x); c = Math.min(c, _k1.y); d = Math.max(d, _k1.y); } const k = Math.max((b - a) / (xr - xl), (d - c) / (yo - yu)), mx = (a + b) / 2 - (xr + xl) / 2 * k, my = (c + d) / 2 - (yo + yu) / 2 * k, h = Math.tan(FOV * DEG / 2) * D; t.addScaledVector(V(1, 0, 0).applyQuaternion(_cp.quaternion), mx * h * camera.aspect).addScaledVector(V(0, 1, 0).applyQuaternion(_cp.quaternion), my * h); D = Math.max(45, D * lerp(1, k, 0.9)); }
  return { t, p: t.clone().addScaledVector(u, D) };
}
function frame(c) {
  const hud = $('#hud'), hw = !phone() && hud && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth * 0.6 : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k * 0.4, fw = c.t.clone().sub(c.p).normalize(), rt = fw.cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(0, 0, 1); rt.normalize().multiplyScalar(hw / 2 * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), b = boxOf(), D = b.r / (tanF * clamp(as, 0.62, 1.7)); if (id === 'path' && wegZiel()) return pathPose(); const t = V(HP0.x, HP0.y + 0.6, HP0.z), yb = V(0, b.y, 0), c = Math.cos(camPsi), s = Math.sin(camPsi), R = v => V(v.x * c - v.z * s, v.y, v.x * s + v.z * c);
  if (id === 'pilot') { const e = HD.eye; return { p: bodyPt(e), t: bodyPt([e[0] + 20, e[1] - 20 * Math.tan((as < 1 ? 17 : 15) * DEG), e[2] - (as < 1 ? 6.5 : 4.5)]), q: true }; }
  if (id === 'chase') { const k = as < 1 ? 1.35 : 1, hd = S.hand; return { t: t.clone().add(R(V(9, hd ? -2.2 : -0.4, hd ? 0 : 1.5))), p: t.clone().add(R(V(-23 * k, (hd ? 7 : 5.5) * k, hd ? 0 : 6 * k))) }; }
  if (id === 'rotor') { const q = hubP(V(0, 0, 0)), d = 7.4 * S.zoom / (tanF * clamp(as, 0.62, 1.7)); return frame({ t: q, p: q.clone().add(R(V(-0.62, 0.92, 0.55).normalize().multiplyScalar(d))) }); }
  if (id === 'top') { const d = (S.disc ? 7.4 : 11) * S.zoom / (tanF * clamp(as, 0.62, 1.7)); return frame({ t: t.clone(), p: t.clone().add(V(-d * 0.02, d * 1.02, 0)) }); }
  return frame({ t: t.clone().add(yb), p: t.clone().add(yb).add(V(0, D * 0.07, D)) });
}
let tw = null, lastAnchor = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  const v0 = S.view, cab0 = inCab(v0); S.view = id; WZ = null; const cab = inCab(id); controls.enabled = !cab; heliUpdate(); placeHeli(0); camPsi = dreht() ? S.h.psi : 0; const c = camPose(id), f = id === 'pilot' ? 68 : FOV; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); resizePx(); }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = heliC();
  if (instant || cab || cab0 || (v0 === 'path') !== (id === 'path') || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); if (!cab) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(lastAnchor), t0: controls.target.clone().sub(lastAnchor), s: performance.now(), d: 1000 }; dirty = true;
}
const _up = V(0, 1, 0);
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); if (c.q) camera.up.copy(_up.set(0, 1, 0).applyQuaternion(KIPP.quaternion)); else camera.up.set(0, 1, 0); camera.lookAt(c.t); camera.up.set(0, 1, 0); }
function followCam() { const an = heliC(); if (inCab(S.view)) { setCam(camPose(S.view)); lastAnchor = an; return; } if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; camera.position.add(d); controls.target.add(d); }

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const bar = (n, u, cls, txt, marks) => `<div class="tq ${cls || ''}"><span>${n}</span><i><u style="width:${(clamp(u, 0, 1) * 100).toFixed(1)}%"></u>${(marks || []).map(m => `<s style="left:${(m * 100).toFixed(1)}%"></s>`).join('')}</i><b>${txt}</b></div>`;
function hudHtml() {
  const h = S.h, vs = rund(h.vy * FPM, 20), nr = Math.round(h.nr), off = h.ne < 60, bad = nr < LIM.lo || nr > LIM.hi, N = v => v / 120; let t = row('Height', ftm(Math.max(0, h.h))) + row('Airspeed', Math.round(iasKt(h)) + ' kt') + row('Vertical speed', (vs > 0 ? '+' : '') + fmt(vs) + ' ft/min');
  return '<table>' + t + '</table><div class="tqs">' + bar('Engine', N(h.ne), off ? 'off' : '', Math.round(h.ne) + '%') + bar('Rotor', N(nr), h.h < 0.05 ? '' : nr < LIM.stall(S.pa) ? 'off' : bad ? 'hi' : '', nr + '%', [N(LIM.lo), N(LIM.hi)]) + bar('Coll', h.coll, 'co', Math.round(h.coll * 100) + '%') + '</div>';
}
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Fly» ---------- */
const SITS = { cruise: ['Cruise', '700 ft, 90 kt', { kind: 'full' }], high: ['High hover', '700 ft, 0 kt', { kind: 'hover', h0: 700, kt0: 0, trace: true }], low: ['Low hover', '5 ft', { kind: 'hover', h0: 5, kt0: 0 }], glide: ['Steady glide', 'No landing, to look at', { kind: 'hold', kt: 70 }] };
let sit = 'cruise', flyCh = 'nr';
$('#kindPick').innerHTML = Object.entries(SITS).map(([k, [a, b]]) => `<button type="button" data-k="${k}">${a}<small>${b}</small></button>`).join('');
const re = v => { handOff(); FL_KEY = ''; curFlight(); startAt(t0Of()); S.play = true; go(v || S.view); syncUi(); };
function setKind(k, o) { handOff(); Object.assign(S, { act: 'ok', mass: 1088, pa: 0, oat: 15, wind: 0, wdir: 0, kt0: 90, h0: 700, tF: 3, delay: 1, kt: 70, nr: 100, turn: 0, bank: 0, pw: false, plan: undefined, air: false, slice: true, rings: true, disc: false, force: false, trace: true, cmp: null, zoom: 1, from: 0 }, KDEF[k], { kind: k }, o || {}); WZ = null; sit = k === 'hold' ? 'glide' : k === 'full' ? 'cruise' : S.h0 > 20 ? 'high' : 'low'; ortSync(); }
const setSit = k => { const w = [S.mass, S.pa, S.oat, S.wind, S.wdir], r = S.rate; setKind(SITS[k][2].kind, SITS[k][2]); [S.mass, S.pa, S.oat, S.wind, S.wdir] = w; S.rate = r; };
$$('#kindPick [data-k]').forEach(b => b.addEventListener('click', () => { const v = S.view; setSit(b.dataset.k); re(v === 'path' && b.dataset.k !== 'cruise' ? 'side' : v); }));
$('#actPick').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.act = b.dataset.r; const a = S.act; S.from = a === 'ok' ? 0 : a === 'keep' || S.kind === 'hover' ? ['F', -1.5] : a === 'nopull' || a === 'noseup' ? ['level', -2] : ['flare', -3]; re(); S.from = 0; });
const sl = (id, f, o) => $(id).addEventListener('input', e => { f(+e.target.value); S.cmp = null; if (S.hand) { handO.m = S.mass; handO.at = siteAt(); syncUi(); return; } const t = S.t; curFlight(); S.t = Math.min(t, flEnd()); setEv(); heliUpdate(); syncUi(); });
sl('#mSl', v => { S.mass = v; }); sl('#paSl', v => { S.pa = v; }); sl('#oatSl', v => { S.oat = v; }); sl('#wSl', v => { S.wind = v; }); sl('#wdSl', v => { S.wdir = v; }); sl('#ktSl', v => { S.kt = v; }); sl('#nrSl', v => { S.nr = v; }); sl('#dlSl', v => { S.delay = v; });
const SW = [['#airBtn', 'air'], ['#sliceBtn', 'slice'], ['#discBtn', 'disc'], ['#forceBtn', 'force'], ['#traceBtn', 'trace']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (k === 'air' && S.air) S.disc = false; if (k === 'disc' && S.disc) S.air = false; discKey = ''; luftRes(); syncUi(); });
const CHN = { nr: 'RPM', energy: 'Energy', land: 'Flare', polar: 'Speed', hv: 'H-V' }; $('#chSeg').innerHTML = Object.entries(CHN).map(([k, n]) => `<button type="button" data-x="${k}">${n}</button>`).join(''); $('#chSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { flyCh = b.dataset.x; if (flyCh === 'land' && !S.hand && S.kind !== 'full') { setSit('cruise'); re('side'); } syncUi(); } });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.ask && S.ask.on) return; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
const RATES = [0.25, 0.5, 1, 2, 4]; $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % (S.hand ? 3 : RATES.length)]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.play = false; S.t = +e.target.value; S.hold = 0; callT = 0; heliUpdate(); setEv(); luftRes(); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { if (S.hand) failNow(); else togglePlay(); e.preventDefault(); } const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (S.hand && k) { HIN.k[k] = 1; e.preventDefault(); e.stopPropagation(); }
}, true);
document.addEventListener('keyup', e => { const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) HIN.k[k] = 0; }, true); window.addEventListener('blur', () => { HIN.k = {}; });

/* ---------- Selbst fliegen: derselbe Rechenschritt, Hebel aus Tasten oder Bildschirmknüppeln ---------- */
const KEYS = { w: 'cu', s: 'cd', a: 'pl', d: 'pr', ArrowUp: 'f', ArrowDown: 'b', ArrowLeft: 'l', ArrowRight: 'r' };
const HIN = { k: {}, cx: 0, cy: 0, ped: 0, col: 0.5, sx: 0, sy: 0 }; let handO = null, handS = null, handOver = null, handM = null, handP = null, tFail = null, hMode = 'coll', hSit = 'cruise', surprise = false, zeitlupe = true;
// Hilfen beim Selberfliegen: Zeitlupe unter 24 m (abschaltbar) und ein um 40 % trägerer Rotor. mode 'coll': nur der Blatthebel, Stick und Pedale führt der Rechner; 'full': alles. Vor dem Ausfall hält bei 'coll' der Rechner Höhe und Fahrt
function handOn(mode, si) {
  if (mode) hMode = mode; if (si) hSit = si; const w = [S.wind, S.wdir, S.mass, S.pa, S.oat], fr = S.quiz || document.querySelector('[data-panel=lessons]:not([hidden])'); S.quiz = null; setSit(hSit); if (!fr) [S.wind, S.wdir, S.mass, S.pa, S.oat] = w; startAt(0); S.hand = hMode; S.rate = 1; handOver = null; const wd = windV(V(0, 0, 0)); handO = { at: siteAt(), m: S.mass, wx: wd.x, wz: wd.z, off: false, J: HK.J * 1.4 }; handS = Object.assign(NEW(), S.h, { t: 0, n: S.h.g, T: S.h.g * S.mass * G, ic: 0, in: 0, uf: 0, rs: 0, gnd: false, tail: false, tTD: 0, vTD: 0, gTD: 0, pTD: 0, zTD: 0, P: S.h.P, Pe: S.h.P });
  tFail = surprise ? (hSit === 'cruise' ? 3 + Math.random() * 9 : 2 + Math.random() * 6) : null; const vor = hSit === 'cruise' ? ((tFail === null ? 8 : tFail) - 3) * S.h.vx : 0; OFF = [OFF[0] - vor, OFF[1]]; handS.x0 = 0; handM = {}; handP = Object.assign({}, PLAN, { kt: hSit === 'cruise' ? 70 : 60, nr: 100, vL: 30, hL: 8, hC: 6 });
  Object.assign(HIN, { k: {}, cx: 0, cy: 0, sx: 0, sy: 0, x: 0, y: 0, col: handS.coll }); const R = { o: { kind: 'hand', mass: S.mass, kt: 70 }, at: handO.at, T: [], PH: [], M: {}, dt: 1 / 30, n: 0, tF: null, tEnd: 1e9, end: null, hF: null }; for (const c of CHAN) R[c] = []; FL = R; FL_KEY = ''; EV = []; MARK.length = CEND.length = 0; callT = 0; S.play = true; document.body.classList.add('hand-on'); document.body.classList.toggle('hand-coll', hMode === 'coll'); camPsi = handS.psi; handTr(true); go(S.view === 'pilot' || (S.view === 'side' && !phone()) ? S.view : 'chase', true); syncUi();
  say('blue', hMode === 'coll' ? 'The collective is yours' : 'You have control', COARSE ? (hMode === 'coll' ? 'Left stick up and down' : 'Left: collective, pedals · right: cyclic') : hMode === 'coll' ? 'W raises it, S lowers it' : 'W S collective · A D pedals · arrows cyclic', 6000);
}
function handOff() { if (!S.hand) return; S.hand = false; handS = null; FL_KEY = ''; WZ = null; document.body.classList.remove('hand-on', 'hand-coll'); controls.enabled = true; lastAnchor = null; }
function failNow() { if (!S.hand) return; if (handOver) { handOn(); return; } if (handO.off) return; handO.off = true; FL.tF = handS.t; FL.hF = handS.h; FL.xF = handS.x; FL.zF = handS.z; handM = { ph: handS.h > 6 ? 'entry' : 'settle', entry: handS.t, c0: handS.coll }; say('red', 'Engine failure', handS.h > 6 ? 'Collective down' : 'Hold, then cushion', 3000); syncUi(); }
let trT = 0; function handTr(neu) { if (!neu && performance.now() - trT < 400) return; trT = performance.now(); tubeGeo(FL.n > 2 ? wegGeo(FL, OFF, 0, FL.n - 1) : [], WEG.geometry); }
function halten(s, e) {   // Rechner hält Höhe und Fahrt (Motor läuft)
  const V0 = S.kt0 * KTM / Math.sqrt(e.at.sig), h0 = S.h0 * FTM, hv = V0 < 3; return { pit: hv ? clamp(0.06 * s.vx + 0.02 * s.x, -0.2, 0.2) : pitU(s, e, V0), rol: hv ? clamp(-s.Ttr / (e.m * G) - 0.06 * s.vz - 0.02 * s.z, -0.2, 0.2) : rolW(s, e, 0), r: -clamp(s.psi, -0.5, 0.5), coll: collVs(s, e, clamp(0.6 * (h0 - s.h), -2, 2)) };
}
function handStep(dt) {
  if (handOver && handS.gnd && Math.hypot(handS.vx, handS.vz) < 0.1) return; const s = handS, K = HIN.k, lang = zeitlupe && handO.off && s.h < 24 && !handOver, D = dt * S.rate * (lang ? 0.4 : 1), w = windV(_w1), kl = v => clamp(v, -1, 1), voll = S.hand === 'full'; handO.wx = w.x; handO.wz = w.z; if (tFail !== null && !handO.off && s.t >= tFail) failNow();
  if (!voll && !handO.off) HIN.col = s.coll; else HIN.col = clamp(HIN.col + ((K.cu ? 1 : 0) - (K.cd ? 1 : 0)) * 0.55 * D + HIN.cy * 0.8 * D, 0, 1);
  HIN.x = lerp(HIN.x || 0, kl((K.r ? 1 : 0) - (K.l ? 1 : 0) + HIN.sx), Math.min(1, D * 6)); HIN.y = lerp(HIN.y || 0, kl((K.f ? 1 : 0) - (K.b ? 1 : 0) + HIN.sy), Math.min(1, D * 6)); const pd = kl((K.pr ? 1 : 0) - (K.pl ? 1 : 0) + HIN.cx), n = Math.max(1, Math.round(D * 120)), low = !handO.off || handM.ph === 'settle';
  for (let i = 0; i < n; i++) {
    let c; if (voll) { const p0 = (hSit === 'cruise' || handO.off) && s.h > 9 ? -0.055 : -0.005; c = { coll: HIN.col, pit: p0 - HIN.y * (HIN.y > 0 ? 0.3 : 0.45), rol: -0.02 + HIN.x * 0.6, r: pd * 0.75 + (s.u > 12 ? G * Math.tan(s.rol) / Math.max(12, s.u) : 0) }; if (s.gnd) { c.pit = 0; c.rol = 0; } }
    else if (!handO.off) c = halten(s, handO); else { c = low ? { pit: clamp(0.012 * (s.u - 4), 0.01, 0.09), rol: clamp(-s.Ttr / (handO.m * G) - 0.06 * s.vz, -0.1, 0.1), r: 0 } : pilot(s, handO, handP, handM, D / n); c.coll = HIN.col; }
    if (handO.off && !s.gnd && s.h < 20 && (!voll || zeitlupe)) c.pit = Math.min(c.pit, Math.asin(clamp((Math.max(0, s.h + s.vy * 1.1) + HK.ty - 0.15) / HK.tx, 0.02, 0.6)));   // Bodenhilfe: Das Heck bleibt frei
    step(s, c, handO, D / n);
  }
  Object.assign(S.h, s, { g: s.n, P: s.Pe, Pm: s.Pm, ph: handO.off ? 'glide' : 'fly' }); const R = FL; R.acc = (R.acc || 0) + D; while (R.acc >= R.dt) { R.acc -= R.dt; R.T.push(s.t); R.PH.push(handO.off ? 'glide' : 'fly'); for (const c of CHAN) R[c].push(c === 'g' ? s.n : c === 'P' ? s.Pe : s[c] || 0); R.n = R.T.length; if (R.n > 9000) for (const a of [R.T, R.PH, ...CHAN.map(c => R[c])]) a.splice(0, 3000); R.n = R.T.length; } handTr();
  S.t = s.t; const W = (k, f, m) => { if (f && !HIN['w' + k]) { say(...m); HIN['w' + k] = 1; } else if (!f) HIN['w' + k] = 0; };
  if (handO.off && s.h > 1 && !handOver) { const sl = LIM.stall(S.pa); W('s', s.rs > 0.05, ['red', 'Rotor stall', 'The RPM cannot come back']); if (!s.rs) { W('n', s.nr < 92 && s.nr > sl && s.h > 12, ['red', 'Low rotor RPM', 'Lower the collective']); W('o', s.nr > LIM.hi + 1, ['amber', 'Rotor RPM too high', 'Raise the collective a little']); if (voll) W('f', s.h < 21 && s.h > 12 && s.u > 18, ['blue', 'Flare now', 'Aft cyclic']); else W('f', s.h < 21 && s.h > 12 && s.u > 18, ['blue', 'Flare', 'Get ready for the collective']); W('l', s.h < 4 && s.u < 18, ['blue', 'Cushion', 'Raise the collective step by step']); } }
  const schluss = (e, R2) => { handOver = e; R.end = e; Object.assign(R, R2); R.dA = Math.hypot(s.x + OFF[0] - AIM, s.z + OFF[1]); const m = ENDM[e](R); say(m[0], m[1], m[2] + (hSit !== 'low' ? ' · ' + fmt(R.dA) + ' m from the aiming point' : ''), 12000); syncUi(); };
  if (!handOver) { if (Math.abs(s.rol) > 85 * DEG || Math.abs(s.pit) > 70 * DEG) { schluss('crash', { vTD: Math.max(0, -s.vy) * FPM, gTD: 0 }); } else if (s.tTD && (handO.off || s.vTD * FPM > 480 || s.tail)) schluss(s.rs > 0.3 ? 'stall' : sicher(s), { vTD: s.vTD * FPM, gTD: s.gTD / KTM, tTD: s.t, tail: s.tail }); else if (s.gnd && !handO.off) { s.tTD = 0; s.tail = false; } }
  if (handOver && ['crash', 'stall'].includes(handOver)) { s.vx *= 0.9; s.vz *= 0.9; s.h = Math.max(0, s.h); }
}
$('#handBtn').addEventListener('click', () => { if (S.hand) { handOff(); re('side'); } else handOn(); }); $('#handX').addEventListener('click', () => { handOff(); re('side'); }); $('#failBtn').addEventListener('click', failNow);
$('#modeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { hMode = b.dataset.x; if (S.hand) handOn(); else syncUi(); } }); $('#hSitSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { hSit = b.dataset.x; if (S.hand) handOn(); else syncUi(); } }); $('#supBtn').addEventListener('change', e => { surprise = e.target.checked; if (S.hand) handOn(); }); $('#slowBtn').addEventListener('change', e => { zeitlupe = e.target.checked; });
for (const [id, a, b] of [['#stL', 'cx', 'cy'], ['#stR', 'sx', 'sy']]) { const e = $(id), k = e.querySelector('i'); let pid = null; const mv = ev => { const r = e.getBoundingClientRect(), q = r.width / 2; let x = (ev.clientX - r.left - q) / (q * 0.75), y = -(ev.clientY - r.top - q) / (q * 0.75); const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; if (a === 'cx') { x = Math.abs(x) < 0.25 ? 0 : x; y = Math.abs(y) < 0.15 ? 0 : y; } HIN[a] = x; HIN[b] = y; k.style.transform = `translate(${x * q * 0.6}px,${-y * q * 0.6}px)`; }; e.addEventListener('pointerdown', ev => { pid = ev.pointerId; e.setPointerCapture(pid); mv(ev); ev.preventDefault(); }); e.addEventListener('pointermove', ev => { if (ev.pointerId === pid) mv(ev); }); const up = ev => { if (ev.pointerId !== pid) return; pid = null; HIN[a] = HIN[b] = 0; k.style.transform = ''; }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); }

const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function flyTable() {
  const R = FL; if (R.o.pw) return tr('Power needed', Math.round(R.tr.P) + ' hp of ' + Math.round(pMax(siteAt(), 102))); if (R.o.kind === 'hold') { const n = nrFx(1); return tr('Rate of descent', fpmT(R.tr.fpm)) + tr('Glide in still air', R.tr.gr.toFixed(1) + ' : 1') + tr('Collective for this RPM', Math.round(R.tr.coll * 100) + '%', R.tr.coll < 0 ? 'bad' : '') + tr('RPM with collective fully down', Math.round(n) + '%', n > 108 || n < 97 ? 'bad' : 'good'); }
  if (!R.end) return tr('Result', S.hand ? 'in flight' : ''); const g = R.end === 'ok' ? 'good' : 'bad'; let h = tr('Result', ENDT[R.end], g) + tr('Vertical speed at touchdown', fpmT(R.vTD), R.vTD > 480 ? 'bad' : 'good') + tr('Speed over the ground', Math.round(R.gTD) + ' kt', R.gTD > 35 ? 'bad' : 'good'); if (S.hand) h += hSit !== 'low' ? tr('Distance to the aiming point', fmt(R.dA) + ' m', R.dA < 60 ? 'good' : '') : ''; else h += tr('Lowest rotor speed in flight', isFinite(R.nrMin) ? Math.round(R.nrMin) + '%' : '', R.nrMin < LIM.stall(S.pa) ? 'bad' : 'good') + (S.kind === 'full' ? tr('Distance from the failure', fmt(rund(R.dist, 10)) + ' m') : ''); return h;
}
function legendItems() {
  if (S.view === 'pilot') return []; if (S.disc && S.view !== 'path') return [[ZC.drive, 'Drives the rotor'], [ZC.driven, 'Driven, slows it'], [ZC.stall, 'Stalled, slows it']].concat(S.kind === 'hold' && S.kt < 30 ? [] : [[ZC.rev, 'Reverse flow']]);
  if (S.air && S.view !== 'path') return [[isDark() ? '#4f9bff' : AIRC.down, 'Air pushed down'], [AUF, 'Air from below']]; if (S.view === 'path' && !S.cmp && S.kind !== 'hold' && !S.hand) return [[PHC.entry, 'Entry'], [PHC.glide, 'Glide'], [PHC.flare, 'Flare'], [PHC.cushion, 'Cushion']]; return [];
}
function syncUi() {
  curFlight(); const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v)));
  press('#kindPick [data-k]', 'k', S.hand ? '' : sit); press('#camSeg [data-v]', 'v', S.view); press('#modeSeg [data-x]', 'x', hMode); press('#hSitSeg [data-x]', 'x', hSit); press('#chSeg [data-x]', 'x', flyCh); $('#supBtn').checked = surprise; $('#slowBtn').checked = zeitlupe; const A = S.hand ? null : S.kind === 'full' ? 'full' : S.kind === 'hover' ? (S.h0 <= 20 ? 'hover' : 'full') : null, ap = $('#actPick'); $('#actBox').hidden = !A; if (A && ap._k !== A) { ap._k = A; ap.innerHTML = Object.entries(ACTN[A]).map(([r, [a, b]]) => `<button type="button" data-r="${r}">${a}<small>${b}</small></button>`).join(''); } press('#actPick [data-r]', 'r', S.act);
  $('#mSl').value = S.mass; setOut('#mOut', fmt(S.mass) + ' kg'); $('#paSl').value = S.pa; setOut('#paOut', fmt(S.pa) + ' ft'); $('#oatSl').value = S.oat; setOut('#oatOut', S.oat + ' °C'); $('#wSl').value = S.wind; setOut('#wOut', S.wind ? S.wind + ' kt' : 'calm'); $('#wdSl').value = S.wdir; setOut('#wdOut', { 0: 'ahead', 90: 'the right', 180: 'behind', 270: 'the left' }[S.wdir] || String(S.wdir).padStart(3, '0') + '° from the nose'); $('#ktSl').value = S.kt; setOut('#ktOut', S.kt + ' kt'); $('#nrSl').value = S.nr; setOut('#nrOut', S.nr + '%'); $('#dlSl').value = S.delay; setOut('#dlOut', S.delay + ' s'); $('#dlBox').hidden = S.kind === 'hold' || !!S.hand || S.h0 <= 20; $('#glBox').hidden = !!S.hand || (S.kind === 'hover' && S.h0 <= 20);
  for (const [id, k] of SW) $(id).checked = !!S[k]; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); if (!S.hand) $('#tSl').max = flEnd().toFixed(2);
  $('#handBtn').textContent = S.hand ? 'End the flight' : 'Take the controls'; const fb = $('#failBtn'); fb.textContent = handOver ? 'Try again' : handO && handO.off ? 'Engine is off' : surprise ? 'Fail it now' : 'Fail the engine'; fb.disabled = !handOver && !!(handO && handO.off); $('#pads').classList.toggle('over', !!handOver); fb.classList.toggle('red', !handOver && !(handO && handO.off)); setOut('#hudT', 'R44 · ' + (S.hand ? 'you fly' : S.kind === 'hold' ? (S.pw ? 'engine on' : 'autorotation') : 'engine failure')); setOut('#flyTbl', flyTable()); $('#flyCh').dataset.ch = flyCh; $('#hvCap').hidden = flyCh !== 'hv';
  const it = legendItems(); $('#legend').hidden = !it.length; $('#legend').innerHTML = it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''); if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Glide speed R44, normal', 'about 70 kt'], ['Slowest descent', '55 kt, 90% RPM: 1,350 ft/min'], ['Longest glide', '90 kt, 90% RPM: 4.7 : 1'], ['Rotor speed without power', '90 to 108%'], ['Rotor stall limit', '80% + 1% per 1,000 ft'], ['Flare, then level', 'about 40 ft, about 8 ft'], ['Highest speed in autorotation', '100 KIAS'], ['R44 II maximum mass', '1,134 kg']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k / Math.min(2, renderer.getPixelRatio()); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); airMats.forEach(m => m.uniforms.uRes.value.set(stage.clientWidth, stage.clientHeight)); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); if (S.view === 'path' && FL && !tw) { lastAnchor = heliC(); setCam(camPose('path')); } dirty = true; drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let GR = 1, last = performance.now(), lastUi = 0;
function render(now, dt) {
  if (ORT[S.site].visible !== true || BODU.uSite.value !== siteIx()) ortSync();
  placeHeli(dt || 0); if (dreht()) { let d = S.h.psi - camPsi; if (!S.hand && Math.abs(d) > 1.5) camPsi = S.h.psi; else camPsi += d * Math.min(1, (dt || 0) * 2.5 * Math.max(1, S.rate)); } else camPsi = 0;
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = heliC(); camera.position.lerpVectors(tw.p0.clone().add(a), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(a), c.t, e); camera.lookAt(controls.target); lastAnchor = a; if (u >= 1) tw = null; } else { followCam(); if (!inCab(S.view)) controls.update(); }
  const cp = camera.position, gy = groundY() + 0.6 + Math.max(0, hAt(cp.x, cp.z)); if (S.view !== 'pilot' && cp.y < gy) { cp.y = gy; camera.lookAt(controls.target); }
  const dH = cp.distanceTo(HP0), gr = S.view === 'path' ? Math.max(1, 110 * PX.k * dH / 11) : 1; KIPP.scale.setScalar(gr); GR = gr; if (gr > 1) KIPP.position.y += HK.cg * (gr - 1); HG.updateMatrixWorld(true);   // im Flugweg grösser gezeichnet, sonst nur ein Punkt
  const nr = S.view === 'pilot' ? 0.08 : clamp(dH * 0.03, 0.2, 8); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(HP0, S.view === 'path' ? 900 : S.h.h > 60 ? 260 : 40); sky.position.copy(cp); zeichenStep(); luftStep((dt || 0) * (S.t >= flEnd() - 0.01 && !lebt() ? 0 : S.rate)); windStep(now / 1000); CU.step(); if (S.play && dt) VERKEHR.forEach(f => f(dt));
  renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.AUTO_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else heliUpdate(); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 110) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } const ts = $('#tSl'); if (document.activeElement !== ts || S.play) ts.value = S.t; if (S.hand) { const v = Math.round(HIN.col * 100); if ($('#collV')._v !== v) { $('#collV')._v = v; $('#collV').style.height = v + '%'; } } if (LES && LES.current >= 0) lesAfter(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
camera.up.set(0, 1, 0); setKind('full'); curFlight(); buildLessons(); buildInfo(); buildPractice(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz) { quizOff(); re(); } else if (n === 'lessons' && S.hand) { handOff(); re('side'); } dirty = true; }, onLayout: resize });
if (LES.current < 0) { startAt(0); go('side', true); }
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
