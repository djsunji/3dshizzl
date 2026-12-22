// Start: Flug abspielen, Ansagen, Kameras, Werte oben rechts, Menü «Fly», selbst fliegen, hell/dunkel, Grösse, Bildschleife.
/* ---------- Ablauf und Ansagen ---------- */
let EV = [], evI = 0, callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
const REACT = {
  vrs: { none: ['Hold the controls', 'Nothing changes'], pull: ['Raise the collective', 'More power'], fwd: ['Forward cyclic', 'Fly out ahead'], vui: ['Vuichard recovery', 'Sideways, with power'], auto: ['Autorotation', 'Collective down'] },
  lte: { none: ['Pedal stays', 'No reaction'], small: ['A little left pedal', 'Not enough'], full: ['Full left pedal', 'And hold it'] },
  rbs: { none: ['Hold the controls', 'No reaction'], fwd: ['Forward cyclic', 'Push the nose down'], low: ['Lower the collective', 'Less blade angle'] },
  lowg: { none: ['Wait', 'No reaction'], left: ['Left cyclic', 'Against the roll'], aft: ['Aft cyclic', 'Load the rotor first'] },
  rpm: { pull: ['Raise the collective', 'Stop the sink'], low: ['Lower the collective', 'And roll on throttle'] },
  roll: { left: ['Left cyclic', 'Against the roll'], low: ['Lower the collective', 'Take the thrust away'] },
};
const RSIDE = t => mir() ? t.replace(/left/g, 'right').replace(/Left/g, 'Right') : t;
const ONTX = { vrs: ['Vortex ring', 'The sink rate grows by itself'], lte: ['Unanticipated yaw', 'The nose swings on its own'], rbs: ['Blade stall', 'Vibration, nose up, roll to the left'], lowg: ['Low-g', 'The rotor carries almost nothing'], rpm: ['Low rotor RPM', 'Horn: below 97%'], roll: ['The skid is caught', 'The helicopter pivots'] };
const ENDTX = {
  vrs: { ok: R => ['green', 'Out of the vortex ring', 'Height lost: ' + ftm(R.loss)], low: ['red', 'Too low', 'The height is used up'], cut: R => ['red', 'Still in the vortex ring', 'Sinking at ' + fmt(-R.vsMax * FPM) + ' ft/min'], none: R => ['red', 'Still in the vortex ring', 'Height lost: ' + ftm(R.loss)] },
  lte: { ok: ['green', 'Rotation stopped', 'Fly away with forward speed'], none: R => R.tOn === null ? ['green', 'Turn under control', 'The wind is too weak to take over'] : R.o.react === 'small' ? ['red', 'Swung all the way round', 'A little pedal is not enough'] : ['red', 'Still spinning', fmt(R.rMax / DEG) + '° per second'] },
  rbs: { ok: ['green', 'Blades fly again', 'Collective down, then speed'], upset: ['red', 'Pitched up and rolled left', 'Control is lost'], cut: ['red', 'Still stalled', 'The stall gets deeper'], none: ['red', 'Still stalled', 'The stall gets deeper'] },
  lowg: { ok: ['green', 'Rotor loaded again', 'Then roll level'], bump: ['red', 'Mast bumping', 'The hub strikes the mast'], upset: ['red', 'Rolled over to the right', 'Control is lost'], none: ['red', 'No recovery', ''] },
  rpm: { ok: ['green', 'Rotor RPM recovered', 'Now fly away'], stall: ['red', 'Rotor stall', 'It cannot be recovered'], low: ['red', 'Too low', 'The height is used up'], none: ['red', 'RPM still low', ''] },
  roll: { ok: ['green', 'Back on both skids', 'Collective down in time'], rolled: ['red', 'Rolled over', 'The blades hit the ground'], none: ['red', 'Still tilted', ''] },
};
function endMsg(R) { if (R.o.kind === 'hold') return null; const L = ENDTX[R.o.kind]; let e = L[R.end] || L.none; if (typeof e === 'function') e = e(R); return e; }
flHooks.push(() => { const R = FL, L = []; if (R.o.kind !== 'hold') { if (R.tOn !== null) L.push([R.tOn, 'red', ...ONTX[R.o.kind]]); if (R.tRe !== null) { const r = REACT[R.o.kind][R.o.react]; if (r) L.push([R.tRe, 'blue', RSIDE(r[0]), RSIDE(r[1])]); } const e = endMsg(R); if (e) L.push([R.end === 'ok' && R.tOut !== null ? R.tOut + 0.4 : R.tEnd - 0.05, ...e]); } EV = L.sort((a, b) => a[0] - b[0]); setEv(); });
const setEv = () => { evI = EV.findIndex(e => e[0] >= S.t - 0.01); if (evI < 0) evI = EV.length; };
function heliUpdate() { if (S.hand) return; curFlight(); S.t = clamp(S.t, 0, flEnd()); Object.assign(S.h, stateAt(FL, S.t)); spiegel(S.h); }
function startAt(t) { curFlight(); S.t = clamp(t, 0, flEnd()); S.hold = 0; callT = 0; setEv(); heliUpdate(); luftRes(); }
const t0Of = () => { curFlight(); const f = S.from; if (typeof f === 'number') return f; const p = FL['t' + f[0]]; return Math.max(0, (p === null || p === undefined ? 0 : p) + f[1]); };
function advance(dt) {
  if (S.hand) { handStep(dt); return; }
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 4 && !S.ask) startAt(t0Of()); return; }
  S.hold = 0; S.t = Math.min(flEnd(), S.t + dt * S.rate); heliUpdate(); while (evI < EV.length && EV[evI][0] <= S.t) { const e = EV[evI++]; if (!(S.ask && e[1] === 'blue')) say(e[1], e[2], e[3]); }
  if (S.ask && S.t >= S.ask.t) askNow();
}

/* ---------- Kameras ---------- */
const VIEWS = [['side', 'Side', 'Side'], ['over', 'Overview', 'All'], ['chase', 'Behind', 'Behind'], ['top', 'Top', 'Top'], ['pilot', 'Pilot', 'Pilot'], ['hub', 'Rotor hub', 'Hub']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches, inCab = v => v === 'pilot' || v === 'hub' || (S.hand && v === 'chase');
// Ausschnitt: halbe Breite (m) und Höhe der Bildmitte über dem Schwerpunkt
const BOX = { vrs: [12, 0.9], hold: [12, 0.6], lte: [16, 0], rbs: [8.5, 0.5], lowg: [9, 0.4], rpm: [10.5, -0.4], roll: [6.6, 0.9] };
const boxOf = () => { const b = BOX[S.hand ? 'vrs' : S.sect ? 'lte' : S.kind]; return { r: b[0] * S.zoom, y: b[1] }; };
const heliC = () => { const d = S.tail && !S.sect && !S.hand && S.view !== 'pilot' && S.view !== 'hub' ? 3.4 : 0; return V(HP0.x - Math.cos(S.h.psi) * d, HP0.y + 0.6, HP0.z - Math.sin(S.h.psi) * d); };
const FOV = 38, tanF = Math.tan(FOV * DEG / 2);
let camPsi = 0;
function frame(c) {
  const hud = $('#hud'), hw = !phone() && hud && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth * (S.sect ? 0.95 : 0.6) : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k * 0.4, fw = c.t.clone().sub(c.p).normalize(), rt = fw.cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize().multiplyScalar(hw / 2 * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
function camPose(id) {
  const b = boxOf(), t = heliC(), as = Math.max(0.5, camera.aspect), D = b.r / (tanF * clamp(as, 0.62, 1.7)), yb = V(0, b.y, 0);
  if (id === 'pilot') { const e = HDAT[S.heli].eye, dn = S.kind === 'vrs' ? 16 : 8; return { p: bodyPt(e), t: bodyPt([e[0] + 20, e[1] - 20 * Math.tan(dn * DEG), e[2]]), q: true }; }
  if (id === 'hub') { const k = as < 1 ? 1.3 : 1; return { t: bodyPt([0.3, 2.95, -0.28]), p: bodyPt([1.75 * k, 3.35, 2.1 * k]), q: true }; }
  if (id === 'chase') { if (S.kind === 'roll' && !S.hand) return frame({ t: t.clone().add(V(0, 0.4, 0)), p: t.clone().add(V(-D, 1.2, 0)) }); const c = Math.cos(camPsi), s = Math.sin(camPsi), k = as < 1 ? 1.35 : 1, r = S.kind === 'rbs' && !S.hand ? 21 : 23, P = V(-r * k, (S.disc ? 9 : 5.5) * k, S.hand ? 0 : (S.disc ? 3 : 6) * k), Q = V(S.disc ? 5 : 9, S.disc ? -0.2 : -0.4, S.hand ? 0 : 1.5); const R = v => V(v.x * c - v.z * s, v.y, v.x * s + v.z * c); return { t: t.clone().add(R(Q)), p: t.clone().add(R(P)) }; }
  if (id === 'top') { const q = V(S.sect ? D * 0.07 : D * 0.02, 0, 0); return frame({ t: t.clone().add(q), p: t.clone().add(q).add(V(-D * 0.02, D * 1.02, 0)) }); }
  if (id === 'over') return frame({ t: t.clone().add(yb), p: t.clone().add(yb).add(V(-0.5, S.kind === 'roll' ? 0.3 : 0.42, S.kind === 'roll' ? -0.75 : 0.74).normalize().multiplyScalar(D * 1.02)) });
  return frame({ t: t.clone().add(yb), p: t.clone().add(yb).add(V(0, S.kind === 'roll' ? 1 : D * 0.07, D)) });
}
let tw = null, lastAnchor = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  const cab0 = inCab(S.view); S.view = id; const cab = inCab(id); controls.enabled = !cab; heliUpdate(); placeHeli(0); const c = camPose(id), f = id === 'pilot' ? 68 : FOV; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); resizePx(); }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = heliC();
  if (instant || cab || cab0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); if (!cab) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(lastAnchor), t0: controls.target.clone().sub(lastAnchor), s: performance.now(), d: 1000 }; dirty = true;
}
const _up = V(0, 1, 0);
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); if (c.q) camera.up.copy(_up.set(0, 1, 0).applyQuaternion(HELIS[S.heli].kipp.quaternion)); else camera.up.set(0, 1, 0); camera.lookAt(c.t); camera.up.set(0, 1, 0); }
function followCam() {
  const an = heliC(); if (inCab(S.view)) { setCam(camPose(S.view)); lastAnchor = an; return; } if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; camera.position.add(d); controls.target.add(d);
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const bar = (n, u, cls, txt, mid) => `<div class="tq ${cls || ''}"><span>${n}</span><i>${mid ? `<u style="left:${(50 + Math.min(0, u) * 50).toFixed(1)}%;width:${(Math.abs(u) * 50).toFixed(1)}%"></u><s style="left:50%"></s>` : `<u style="width:${(clamp(u, 0, 1) * 100).toFixed(1)}%"></u>`}</i><b>${txt}</b></div>`;
function hudHtml() {
  const h = S.h, k = S.hand ? 'hand' : S.kind, vs = Math.round(h.vy * FPM / 20) * 20, p = clamp(h.P / Math.max(1, h.Pm), 0, 1.2); let t = '';
  t += row('Height', ftm(Math.max(0, h.h))); t += row('Airspeed', Math.round(iasKt(h)) + ' kt', k === 'rbs' && h.sf > 0.1 ? 'bad' : 'ok'); if (k !== 'roll') t += row('Vertical speed', (vs > 0 ? '+' : '') + fmt(vs) + ' ft/min', h.I > 0.15 ? 'bad' : 'ok');
  if (k === 'lte' || (k === 'hand' && !phone())) t += row('Yaw rate', fmt(Math.abs(h.r / DEG)) + '°/s ' + (Math.abs(h.r) < 0.03 ? '' : h.r > 0 ? 'right' : 'left'), Math.abs(h.r) > 0.8 ? 'bad' : 'ok'); if (['lowg', 'rbs'].includes(k) || (k === 'hand' && !phone())) t += row('Load factor', h.g.toFixed(1) + ' g', h.g < 0.5 ? 'bad' : 'ok'); if (['lowg', 'rbs', 'roll'].includes(k)) t += row('Bank', Math.abs(h.rol / DEG).toFixed(0) + '° ' + (Math.abs(h.rol) < 0.017 ? '' : h.rol > 0 ? 'right' : 'left'), Math.abs(h.rol) > (k === 'roll' ? 0.14 : 0.35) ? 'bad' : 'ok');
  t += row('Rotor speed', Math.round(h.nr) + '%', h.nr < 97 ? 'bad' : 'ok', !['rpm', 'hand'].includes(k));
  let b = bar('Coll', h.coll, '', Math.round(h.coll * 100) + '%') + bar('Power', p, p > 0.985 ? 'off' : p > 0.86 ? 'hi' : '', Math.round(p * 100) + '%'); if (k === 'lte' || (k === 'hand' && !phone())) b += bar('Pedal', clamp(-h.ped, -1, 1), '', h.ped > 0.02 ? 'L ' + Math.round(h.ped * 100) : h.ped < -0.02 ? 'R ' + Math.round(-h.ped * 100) : '0', true);
  return '<table>' + t + '</table><div class="tqs">' + b + '</div>';
}
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Fly» ---------- */
const KN = { vrs: ['Vortex ring', 'Steep descent'], lte: ['Unanticipated yaw', 'Hover in wind'], rbs: ['Blade stall', 'Too fast'], lowg: ['Low-g', 'Push-over'], rpm: ['Low rotor RPM', 'Too much collective'], roll: ['Dynamic rollover', 'Skid caught'] };
const DEFR = { vrs: 'fwd', lte: 'full', rbs: 'low', lowg: 'aft', rpm: 'low', roll: 'low' };
$('#kindPick').innerHTML = Object.entries(KN).map(([k, [a, b]]) => `<button type="button" data-k="${k}">${a}<small>${b}</small></button>`).join('');
const re = v => { handOff(); FL_KEY = ''; curFlight(); startAt(t0Of()); S.play = true; go(v || S.view); syncUi(); };
function setKind(k, o) { handOff(); Object.assign(S, { vs: -900, kt: 0, kt1: 125, wind: 0, wdir: 0, h0: undefined, ang: 8, heli: 'r44', zoom: 1, from: 0, sect: k === 'lte', tail: false, disc: k === 'rbs' ? 'aoa' : null, force: ['lowg', 'roll'].includes(k), air: true, slice: true, rings: true, kind: k, react: 'none' }, KDEF[k], o || {}); if (k !== 'hold' && !KIND[k].react.includes(S.react)) S.react = KIND[k].react[0]; ortSync(); }
$$('#kindPick [data-k]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; setKind(k, { react: DEFR[k] }); re(S.view); }));
$('#reactPick').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.react = b.dataset.r; const p = S.kind; S.from = ['On', -2]; re(); S.from = 0; });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); if (S.hand) { if (id === '#wSl' || id === '#wdSl') syncUi(); else { handO.m = S.mass; handO.at = siteAt(); syncUi(); } return; } const t = S.t; curFlight(); S.t = Math.min(t, flEnd()); setEv(); heliUpdate(); syncUi(); });
sl('#mSl', v => { S.mass = v; }); sl('#paSl', v => { S.pa = v; }); sl('#oatSl', v => { S.oat = v; }); sl('#wSl', v => { S.wind = v; }); sl('#wdSl', v => { S.wdir = v; }); sl('#vsSl', v => { S.vs = -v; });
const SW = [['#airBtn', 'air'], ['#sliceBtn', 'slice'], ['#ringBtn', 'rings'], ['#tailBtn', 'tail'], ['#sectBtn', 'sect'], ['#forceBtn', 'force']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (k === 'air' || k === 'tail') luftRes(); syncUi(); });
$('#discSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.disc = b.dataset.x === 'off' ? null : b.dataset.x; discKey = ''; luftRes(); syncUi(); } });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.ask && S.ask.on) return; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
const RATES = [0.25, 0.5, 1, 2]; $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.play = false; S.t = +e.target.value; S.hold = 0; callT = 0; heliUpdate(); setEv(); luftRes(); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (S.hand && k) { HIN.k[k] = 1; e.preventDefault(); e.stopPropagation(); }
}, true);
document.addEventListener('keyup', e => { const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) HIN.k[k] = 0; }, true); window.addEventListener('blur', () => { HIN.k = {}; });

/* ---------- Selbst fliegen: derselbe Rechenschritt, Hebel aus Tasten oder Bildschirmknüppeln ---------- */
const KEYS = { w: 'cu', s: 'cd', a: 'pl', d: 'pr', ArrowUp: 'f', ArrowDown: 'b', ArrowLeft: 'l', ArrowRight: 'r' };
const HIN = { k: {}, cx: 0, cy: 0, ped: 0, col: 0.5, sx: 0, sy: 0 }; let handO = null, handS = null, handOver = null;
function handOn(cruise) {
  if (S.hand) handOff(); S.quiz = null; S.heli = 'r44'; if (S.kind === 'roll' || S.kind === 'hold' || cruise !== undefined || (FL && S.t >= FL.tEnd - 0.3)) { const w = [S.wind, S.wdir]; setKind(cruise ? 'rbs' : 'vrs', { site: cruise ? 'field' : 'pad', disc: null, react: 'none', mass: 1088, pa: 1000, oat: 15, kt1: 95 }); S.wind = w[0]; S.wdir = w[1]; startAt(0); }
  heliUpdate(); S.hand = true; S.disc = null; S.air = true; handOver = null; const w = windV(V(0, 0, 0)); handO = { at: siteAt(), m: S.mass, wx: w.x, wz: w.z }; handS = Object.assign(NEW(), S.h, { t: 0, n: S.h.g, T: S.h.g * S.mass * G, bump: false, ic: 0, sfT: 0, gnd: false });
  Object.assign(HIN, { k: {}, cx: 0, cy: 0, ped: 0, sx: 0, sy: 0, col: handS.coll }); HIN.p0 = handS.pit; HIN.r0 = handS.rol; const R = { o: { kind: 'hand', mass: S.mass }, at: handO.at, T: [], PH: [], dt: 1 / 30, n: 0, tOn: null, tRe: null, tOut: null, tEnd: 1e9, end: null }; for (const c of CHAN) R[c] = []; FL = R; FL_KEY = ''; EV = []; callT = 0; S.play = true; document.body.classList.add('hand-on'); camPsi = handS.psi; go('chase', true); S.air = true; luftRes(); syncUi(); say('blue', 'You have control', COARSE ? 'Left stick: collective, pedals · right stick: cyclic' : 'W S collective · A D pedals · arrows cyclic', 6000);
}
function handOff() { if (!S.hand) return; S.hand = false; handS = null; FL_KEY = ''; document.body.classList.remove('hand-on'); controls.enabled = true; S.kt1 = KDEF.rbs.kt1; const v = S.view; if (v === 'chase') lastAnchor = null; }
function handStep(dt) {
  if (handOver) { S.hold = (S.hold || 0) + dt; return; } const s = handS, K = HIN.k, D = dt * S.rate, w = windV(_w1); handO.wx = w.x; handO.wz = w.z; handO.m = S.mass; handO.at = siteAt();
  HIN.col = clamp(HIN.col + ((K.cu ? 1 : 0) - (K.cd ? 1 : 0)) * 0.32 * D + HIN.cy * 0.5 * D, 0, 1); const tx = (K.r ? 1 : 0) - (K.l ? 1 : 0) + HIN.sx, ty = (K.f ? 1 : 0) - (K.b ? 1 : 0) + HIN.sy; HIN.x = lerp(HIN.x || 0, clamp(tx, -1, 1), Math.min(1, D * 6)); HIN.y = lerp(HIN.y || 0, clamp(ty, -1, 1), Math.min(1, D * 6)); const pd = clamp((K.pr ? 1 : 0) - (K.pl ? 1 : 0) + HIN.cx, -1, 1);
  const n = Math.max(1, Math.round(D * 120)); for (let i = 0; i < n; i++) step(s, { coll: HIN.col, pit: -0.035 - HIN.y * 0.33, rol: -0.045 + HIN.x * 0.4, r: pd * 0.75 }, handO, D / n);
  Object.assign(S.h, s, { g: s.n, P: s.Pe === undefined ? s.P : s.Pe, Pm: s.Pm }); const R = FL; R.acc = (R.acc || 0) + D; while (R.acc >= R.dt) { R.acc -= R.dt; R.T.push(s.t); R.PH.push('fly'); for (const c of CHAN) R[c].push(c === 'g' ? s.n : c === 'P' ? S.h.P : s[c] || 0); R.n++; if (R.n > 9000) for (const a of [R.T, R.PH, ...CHAN.map(c => R[c])]) a.splice(0, 3000); R.n = R.T.length; }
  S.t = s.t; const W = (k, f, m) => { if (f && !HIN['w' + k]) { say(...m); HIN['w' + k] = 1; } else if (!f) HIN['w' + k] = 0; }; W('v', s.I > 0.3, ['red', 'Vortex ring', 'Fly forward or sideways out of it']); W('b', s.sf > 0.12, ['red', 'Blade stall', 'Lower the collective']); W('n', s.nr < 95, ['red', 'Low rotor RPM', 'Lower the collective']); W('g', s.n < 0.35, ['red', 'Low-g', 'Gently aft cyclic']);
  const end = (k, a, b) => { handOver = true; say(k, a, b, 9000); syncUi(); }; if (s.bump) end('red', 'Mast bumping', 'The hub struck the mast'); else if (Math.abs(s.rol) > 80 * DEG || Math.abs(s.pit) > 65 * DEG) end('red', 'Control lost', 'Attitude too extreme'); else if (s.gnd) { const v = s.vTD * FPM, u = Math.hypot(s.vx, s.vz) / KTM; if (v > 480 || u > 25) end('red', 'Hard impact', fmt(v) + ' ft/min'); else if (HIN.col < 0.2) end('green', 'Landed', fmt(v) + ' ft/min'); }
}
$('#handBtn').addEventListener('click', () => { if (S.hand) { handOff(); re('side'); } else handOn(); }); $('#handH').addEventListener('click', () => handOn(false)); $('#handC').addEventListener('click', () => handOn(true)); $('#handX').addEventListener('click', () => { handOff(); re('side'); });
for (const [id, a, b] of [['#stL', 'cx', 'cy'], ['#stR', 'sx', 'sy']]) { const e = $(id), k = e.querySelector('i'); let pid = null; const mv = ev => { const r = e.getBoundingClientRect(), q = r.width / 2; let x = (ev.clientX - r.left - q) / (q * 0.75), y = -(ev.clientY - r.top - q) / (q * 0.75); const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; if (a === 'cx') { x = Math.abs(x) < 0.25 ? 0 : x; y = Math.abs(y) < 0.2 ? 0 : y; } HIN[a] = x; HIN[b] = y; k.style.transform = `translate(${x * q * 0.6}px,${-y * q * 0.6}px)`; }; e.addEventListener('pointerdown', ev => { pid = ev.pointerId; e.setPointerCapture(pid); mv(ev); ev.preventDefault(); }); e.addEventListener('pointermove', ev => { if (ev.pointerId === pid) mv(ev); }); const up = ev => { if (ev.pointerId !== pid) return; pid = null; HIN[a] = HIN[b] = 0; k.style.transform = ''; }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); }

const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function flyTable() {
  const R = FL, at = siteAt(); let h = tr('Density altitude', fmt(at.da) + ' ft') + tr('Hover power, out of ground effect', Math.round(hoverP(at, S.mass) / pMax(at, 102) * 100) + '% of available', hoverP(at, S.mass) > pMax(at, 102) ? 'bad' : 'good'); if (S.hand || R.o.kind === 'hold') return h;
  if (S.kind === 'vrs') { h += tr('Highest sink rate', fmt(-R.vsMax * FPM) + ' ft/min') + (R.tOn === null ? tr('Vortex ring', 'not reached', 'good') : R.loss !== null ? tr('Height lost after the reaction', ftm(R.loss) + (R.tOut === null ? ', not recovered' : ''), R.tOut === null ? 'bad' : 'good') : ''); }
  if (S.kind === 'lte') h += tr('Highest yaw rate', fmt(R.rMax / DEG) + '°/s', R.rMax > 0.8 ? 'bad' : 'good') + tr('Rotation stopped', R.tOn === null ? 'never started' : R.tOut === null ? 'no' : (R.tOut - R.tRe).toFixed(1) + ' s after full pedal', R.tOn !== null && R.tOut === null ? 'bad' : 'good');
  if (S.kind === 'rbs') h += tr('Stall begins at (calculated)', fmt(vSt(S.mass, S.pa, S.oat)) + ' kt'); if (S.kind === 'lowg') h += tr('Lowest load factor', R.gMin.toFixed(1) + ' g', R.gMin < 0.5 ? 'bad' : 'good'); if (S.kind === 'rpm') h += tr('Lowest rotor speed', Math.round(Math.min(...R.nr)) + '%', 'bad'); if (S.kind === 'roll') h += tr('Largest tilt', Math.round(Math.max(...R.rol) / DEG) + '°');
  return h;
}
const VSTC = {}; const vSt = (m, pa, oat) => { const k = m + '|' + pa + '|' + oat; return VSTC[k] || (VSTC[k] = vStall(m, pa, oat)); };
function legendItems() {
  if (S.disc === 'aoa') return [['#2c50c8', 'Low angle of attack'], ['#f0cd32', 'High'], ['#be0c3c', 'Stalled'], ['#696e7a', 'Reversed flow']]; if (S.disc === 'mach') return [['#2c50c8', 'Mach 0.1'], ['#46be5a', 'Mach 0.55'], ['#d71e32', 'Mach 0.9']];
  if (!S.air || cabV()) return []; return [[LUFT.cols && isDark() ? '#4f9bff' : AIRC.down, 'Air pushed down'], ['#b9c6d8', 'Air moving up'], [AIRC.re, 'Through the rotor again']];
}
function syncUi() {
  curFlight(); const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))); const K = S.hand ? 'hand' : S.kind;
  press('#kindPick [data-k]', 'k', K); press('#camSeg [data-v]', 'v', S.view); press('#discSeg [data-x]', 'x', S.disc || 'off'); const rp = $('#reactPick'), rk = K + S.heli; $('#reactBox').hidden = !REACT[K]; if (REACT[K] && rp._k !== rk) { rp._k = rk; rp.innerHTML = Object.entries(REACT[K]).map(([r, [a, b]]) => `<button type="button" data-r="${r}">${RSIDE(a)}<small>${RSIDE(b)}</small></button>`).join(''); } press('#reactPick [data-r]', 'r', S.react);
  $('#mSl').value = S.mass; setOut('#mOut', fmt(S.mass) + ' kg'); $('#paSl').value = S.pa; setOut('#paOut', fmt(S.pa) + ' ft'); $('#oatSl').value = S.oat; setOut('#oatOut', S.oat + ' °C'); $('#wSl').value = S.wind; setOut('#wOut', S.wind ? S.wind + ' kt' : 'calm'); $('#wdSl').value = S.wdir; setOut('#wdOut', String(S.wdir).padStart(3, '0') + '° from the nose'); $('#vsBox').hidden = K !== 'vrs'; $('#windBox').hidden = !['lte', 'hand', 'vrs'].includes(K); $('#vsSl').value = -S.vs; setOut('#vsOut', fmt(-S.vs) + ' ft/min');
  for (const [id, k] of SW) $(id).checked = !!S[k]; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); if (!S.hand) $('#tSl').max = flEnd().toFixed(2);
  $('#handBtn').textContent = S.hand ? 'Give the controls back' : 'Take the controls'; setOut('#hudT', HDAT[S.heli].n + ' · ' + (S.hand ? 'you fly' : K === 'hold' ? 'steady flight' : KN[K][0])); setOut('#flyTbl', flyTable()); $('#flyCh').dataset.ch = { vrs: 'vrs', lte: 'yaw', rbs: 'blade', lowg: 'load', rpm: 'nr', roll: 'roll', hold: 'vrs', hand: 'vrs' }[K];
  const it = legendItems(); $('#legend').hidden = !it.length; $('#legend').innerHTML = it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''); if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Vortex ring needs', 'steep descent, low speed, power on'], ['Descent below 30 kt', '≤ 300–500 ft/min'], ['Sectors of the wind (rotor counter-clockwise)', '120–240°, 210–330°, 285–315°'], ['Rotor RPM and lift', 'lift changes with RPM²'], ['Critical rollover angle', 'gone in one or two seconds'], ['R44 II maximum mass', '1,134 kg'], ['R44 rotor', 'two blades, teetering, 102% = 408 RPM']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k / Math.min(2, renderer.getPixelRatio()); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); airMats.forEach(m => m.uniforms.uRes.value.set(stage.clientWidth, stage.clientHeight)); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); dirty = true; drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  if (ORT[S.site].visible !== true || BODU.uSite.value !== siteIx()) ortSync();
  placeHeli(dt || 0); if (S.hand) { let d = S.h.psi - camPsi; camPsi += d * Math.min(1, (dt || 0) * 2.5); } else camPsi = 0;
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = heliC(); camera.position.lerpVectors(tw.p0.clone().add(a), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(a), c.t, e); camera.lookAt(controls.target); lastAnchor = a; if (u >= 1) tw = null; } else { followCam(); if (!inCab(S.view)) controls.update(); }
  const cp = camera.position, gy = groundY() + 0.6 + Math.max(0, hAt(cp.x, cp.z)); if (!inCab(S.view) && cp.y < gy) { cp.y = gy; camera.lookAt(controls.target); }
  const nr = S.view === 'pilot' || S.view === 'hub' ? 0.08 : clamp(cp.distanceTo(HP0) * 0.03, 0.2, 8); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(HP0, S.h.h > 60 ? 260 : 40); sky.position.copy(cp); zeichenStep(); luftStep((dt || 0) * (S.hand ? 1 : S.t >= flEnd() - 0.01 && !lebt() ? 0 : S.rate)); windStep(now / 1000); CU.step(); if (S.play && dt) VERKEHR.forEach(f => f(dt));
  renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.ROTG_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else heliUpdate(); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 110) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } const ts = $('#tSl'); if (document.activeElement !== ts || S.play) ts.value = S.t; if (LES && LES.current >= 0) lesAfter(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
camera.up.set(0, 1, 0); setKind('vrs', { react: 'fwd' }); curFlight(); buildLessons(); buildInfo(); buildPractice(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz) { quizOff(); re(); } else if (n === 'lessons' && S.hand) { handOff(); re('side'); } dirty = true; }, onLayout: resize });
if (LES.current < 0) { startAt(0); go('side', true); }
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
