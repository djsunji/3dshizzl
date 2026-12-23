// Start: Flug abspielen, Ansagen, Kameras, Werte oben rechts, Menü «Fly», von Hand fliegen, hell/dunkel, Grösse, Bildschleife.
/* ---------- Ablauf und Ansagen ---------- */
let EV = [], evI = 0, callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
const REACT = {
  job: { norm: ['Normal lift', 'Line vertical'], slant: ['Lift from the side', 'Line slanted'], snag: ['Load caught', 'Tied to the ground'] },
  swing: { still: ['Hold the hover', 'Do nothing'], chase: ['Chase the load', 'Always late'], follow: ['Follow the load', 'Be above it'] },
  stop: { hard: ['Hard stop', 'Nose up'], soft: ['Gentle stop', 'Start early'] }, cruise: { ok: ['Safe speed', 'For this load'], slow: ['Too fast, slow down', 'In time'], fast: ['Too fast, stay fast', 'Jettison'] },
  bare: { light: ['Light line, fast', 'Down quickly'], gentle: ['Light line, gently', '55 kt'], bal: ['With ballast', '20 kg'] }, bounce: { grip: ['Hold tight', 'It grows'], loose: ['Loosen the grip', 'It dies out'] }, drop: { drop: ['Release the load', 'Then flare'], keep: ['Keep the load', 'It pulls'] },
};
// Ansagen aus dem Ablauf des Flugs: [Zeit, Farbe, Satz, Zusatz]
function mkEvents() {
  const R = FL, k = S.kind, E = R.ev, L = [], add = (t, ...m) => { if (t !== undefined && t !== null) L.push([t, ...m]); };
  if (k === 'job') { add(R.tSt, 'amber', 'Static discharged', 'The ground tool touches first'); add(E.tens, S.react === 'slant' ? 'amber' : 'blue', S.react === 'slant' ? 'Not above the load' : 'Tighten the line', S.react === 'slant' ? 'The pull is slanted' : 'Straight above the load'); add(E.lift, S.react === 'slant' ? 'red' : 'green', S.react === 'slant' ? 'The load swings' : 'Load in the air', S.react === 'slant' ? 'It leaves the ground sideways' : 'Straight up'); add(E.go, 'blue', 'To the hut', 'Accelerate gently'); add(E.lower, 'blue', 'Above the drop point', 'Lower slowly'); add(E.touch, 'green', 'Touch', 'A little lower: line slack'); add(R.tOff, 'green', 'Release', 'Hook open, climb'); add(E.snag, 'red', 'The load is caught', 'Pull above its weight'); if (S.react === 'snag') add(R.tRel, 'amber', 'Released', 'The helicopter is free'); add(E.heavy, 'red', 'Too heavy', 'Power at the limit, no lift-off'); }
  if (k === 'swing') { add(0.6, 'amber', 'The load swings', ''); add(E.chase, 'red', 'Chasing the load', 'One second too late each time'); add(E.follow, 'blue', 'Follow the load', 'Be above it when it turns'); add(R.tCalm, 'green', 'The load is calm', ''); }
  if (k === 'stop') { add(E.brake, S.react === 'hard' ? 'red' : 'blue', S.react === 'hard' ? 'Hard stop' : 'Slow down gently', S.react === 'hard' ? 'The load flies on' : 'The load stays below'); }
  if (k === 'cruise') { add(S.react === 'ok' ? 2 : 1, S.react === 'ok' ? 'green' : 'amber', 'Accelerate to ' + Math.round(R.vT) + ' kt', S.react === 'ok' ? 'The load hangs calmly' : 'Too fast for this load'); add(E.slow, 'blue', 'Slow down', 'Below the critical speed'); }
  if (k === 'turn') add(E.turn, 'blue', 'Roll in slowly', S.bank + '° bank'); if (k === 'bare') { add(E.desc, S.react === 'light' ? 'amber' : 'blue', S.react === 'light' ? 'Fast descent' : S.react === 'bal' ? 'Descent with ballast' : 'Gentle descent', ''); add(R.tHit, 'red', 'Line in the tail rotor', ''); }
  if (k === 'bounce') { add(E.bob, 'amber', 'It starts to bounce', S.react === 'grip' ? 'Hand firm on the collective' : ''); add(E.relax, 'blue', 'Loosen the grip', 'The bounce dies out'); } if (k === 'drop') { add(R.tFail, 'red', 'Engine failure', 'Lower the collective'); add(E.flare, 'blue', 'Flare', ''); if (S.react === 'keep' && R.end === 'dragged') add(R.tEnd, 'red', 'The load is on the ground', 'It pulls the helicopter down'); add(E.ground, 'green', 'On the ground', ''); }
  if (R.end === 'jett' && R.tRel !== undefined) add(R.tRel, 'red', 'Load jettisoned', 'The helicopter comes first'); if (k === 'drop' && R.tRel !== undefined) add(R.tRel, 'amber', 'Load released', '');
  return L;
}
flHooks.push(() => { EV = mkEvents().sort((a, b) => a[0] - b[0]); setEv(); });
const setEv = () => { evI = EV.findIndex(e => e[0] >= S.t - 0.01); if (evI < 0) evI = EV.length; };
function heliUpdate() { if (S.hand) return; curFlight(); S.t = clamp(S.t, 0, flEnd()); S.h = stateAt(FL, S.t); }
function startAt(t) { curFlight(); S.t = clamp(t, 0, flEnd()); S.hold = 0; callT = 0; setEv(); heliUpdate(); }
// Zeitpunkt: Zahl, ['Fail', −3] (Punkt des Flugs) oder ['@lower', 1] (Beginn eines Abschnitts)
function tOf(f) { if (typeof f === 'number') return f; const p = f[0][0] === '@' ? FL.ev[f[0].slice(1)] : FL['t' + f[0]]; return Math.max(0, (p === null || p === undefined ? 0 : p) + f[1]); }
const t0Of = () => { curFlight(); return tOf(S.from); };
function advance(dt) {
  if (S.hand) { handStep(dt); return; } if (S.kind === 'park') { S.t = (S.t + dt) % flEnd(); heliUpdate(); return; }
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 3 && !S.ask) startAt(t0Of()); return; }
  S.hold = 0; S.t = Math.min(flEnd(), S.t + dt * S.rate); heliUpdate(); while (evI < EV.length && EV[evI][0] <= S.t) { const e = EV[evI++]; if (!(S.ask && e[1] !== 'red' && e[1] !== 'amber')) say(e[1], e[2], e[3]); }
  if (S.ask && S.t >= S.ask.t) askNow();
}

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['side', 'Side', 'Side'], ['chase', 'Behind', 'Behind'], ['top', 'Top', 'Top'], ['crew', 'Ground', 'Ground'], ['pilot', 'Pilot', 'Pilot'], ['down', 'Down', 'Down']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches, inCab = v => v === 'pilot' || v === 'down' || v === 'crew', crewOk = () => !S.hand && ['park', 'job', 'swing', 'stop', 'bounce', 'drop'].includes(S.kind);
const FOV = 38, tanF = Math.tan(FOV * DEG / 2), OAZ = { park: 58, job: 142, swing: 125, stop: 60, cruise: -130, turn: 150, bare: -125, bounce: 120, drop: -125 };
const hdNow = () => SITE[siteOf()].hdg + S.h.psi / DEG, lenNow = () => S.kind === 'bare' ? FL.o.L : FL.o.L + LD().leg + LD().hc;
// Bildmitte: zwischen Rotor und Last; nach dem Ablegen oder Abwurf rückt sie zum Hubschrauber
function anchorP() { const h = S.h, los = FL.tRel === undefined || siteOf() !== 'cruise' ? 0 : sstep(0, 4, h.t - FL.tRel), L = lenNow() * (1 - 0.75 * los), an = h.b[0] === 'L' || h.b[0] === 'H', g = FL.gr(h.s, h.l), un = Math.max(h.h + PIV - L, g), y = (h.h + 3.3 + un) / 2, sw = 0.32 * (1 - los), bs = lerp(h.s, an ? h.bs : h.qs, sw), bl = lerp(h.l, an ? h.bl : h.ql, sw); return toW(bs, bl, y); }
function frame(c) {
  const hud = $('#hud'), hw = hud && !S.hand && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth * (phone() ? S.kind === 'bare' ? 1.1 : 0.72 : 0.55) : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k, fw = c.t.clone().sub(c.p).normalize(), rt = fw.cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) return c; rt.normalize().multiplyScalar(hw / 2 * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
// Richtung im Bild: Winkel von vorn nach rechts, Höhenwinkel
function richt(az, el, hd) { const a = ((hd === undefined ? SITE[siteOf()].hdg : hd) + az) * DEG, c = Math.cos(el * DEG); return V(Math.sin(a) * c, Math.sin(el * DEG), -Math.cos(a) * c); }
function camPose(id) {
  const h = S.h, as = Math.max(0.5, camera.aspect), L = lenNow() * (S.kind === 'drop' ? 0.8 : 1), H2 = (L + 9) / 2, W2 = Math.max(7.5, 0.42 * L), D = Math.max(H2 / 0.8 / tanF, W2 / (tanF * as * (as > 1.2 ? 0.62 : 0.9))) * S.zoom * (S.kind === 'bare' && phone() ? 1.45 : 1), t = anchorP();
  if (id === 'pilot') { const e = [1.56, 1.98, 0.4], dn = S.kind === 'job' && (h.ph === 'lower' || h.ph === 'touch') || S.kind === 'park' ? 14 : 8; return { p: bodyPt(e), t: bodyPt([e[0] + 20, e[1] - 20 * Math.tan(dn * DEG), e[2] - 0.7]), q: true }; }
  if (id === 'down') { const e = [1.5, 1.35, 1.42], p = bodyPt(e), u = h.b !== '' && h.b !== '-' ? (h.b.startsWith('L') ? LP : HKP) : h.b === '-' ? LP : toW(h.s, h.l, FL.gr(h.s, h.l)), f = V(Math.sin(hdNow() * DEG), 0, -Math.cos(hdNow() * DEG)), t0 = toW(h.s, h.l, h.h - L).addScaledVector(f, -0.02), t1 = t0.lerp(u, h.b.startsWith('L') || h.b.startsWith('H') ? 0.45 : 0.2); return { p, t: t1, up: f }; }
  if (id === 'crew') { if (S.kind === 'drop') { const i = FL.n - 1, q = toW(FL.s[i] + 10, FL.l[i] + 19, 0); q.y = hAt(q.x, q.z) + 1.9; return { p: q, t: HP0.clone().add(V(0, 1, 0)) }; }
    if (S.kind === 'job' || S.kind === 'park') { const hut = S.kind === 'job' && h.s > HUT.x * 0.55, q = hut ? V(HUT.x - 19, 0, 15) : V(-15, 0, -8), r = hut ? 0 : 1, d = 1 + FL.o.L / (hut ? 80 : 160); if (hut) { q.x = HUT.x - 19 * d; q.z *= d; } else q.set(S.kind === 'park' ? 9 : 2.6, 0, S.kind === 'park' ? -14 - 0.8 * FL.o.L : -13.5 * d); q.y = hAt(q.x, q.z) + 1.8; const E = FL.ev, t = h.t, e = E.lift || E.snag && E.snag + 6 || 1e9, naeh = !hut && S.kind === 'job' ? 0.3 * sstep(E.hook - 8, E.hook - 4, t) * (1 - sstep(e, e + 4, t)) : 0, tief = hut ? 0.38 * sstep(16, 4, (h.b[0] === 'L' ? h.bh : h.qh) - HUT.y) * (FL.tOff ? 1 - sstep(FL.tOff + 1, FL.tOff + 4, t) : 1) : 0, u = AP.clone().lerp(LP, 0.5 + naeh + tief); return { p: q, t: u }; }
    const q = toW(16 + FL.o.L * 0.35, 15 + FL.o.L * 0.35, 0); q.y = hAt(q.x, q.z) + 1.8; return { p: q, t: anchorP() }; }
  if (id === 'chase') { const a = hdNow() * DEG, f = V(Math.sin(a), 0, -Math.cos(a)), k = D * 0.95, m = anchorP(); return frame({ t: m.clone().add(V(0, -0.5, 0)), p: m.clone().addScaledVector(f, -k * 0.97).add(V(0, k * 0.24, 0)) }); }
  if (id === 'top') { const f = V(Math.sin(hdNow() * DEG), 0, -Math.cos(hdNow() * DEG)), q = HP0.clone(), z = (S.zone ? 1.5 * D : 19 / tanF * S.zoom / clamp(as, 0.62, 1.3)) + 3; return frame({ t: q, p: q.clone().addScaledVector(f, -z * 0.03).add(V(0, z, 0)) }); }
  if (id === 'over') return frame({ t, p: t.clone().addScaledVector(richt(OAZ[S.kind], S.zone ? 32 : 9), D * 1.35) });
  return frame({ t, p: t.clone().addScaledVector(richt(siteOf() === 'cruise' ? -90 : 90, 3, S.kind === 'turn' ? hdNow() : undefined), D) });
}
let tw = null, lastAnchor = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const dreht = v => v === 'chase' || S.kind === 'turn' && v === 'side';
function go(id, instant) {
  if (id === 'crew' && !crewOk()) id = 'side'; const cab0 = inCab(S.view); S.view = id; S.uCh = null; const cab = inCab(id); controls.enabled = !cab; heliUpdate(); placeHeli(0); worldStep(0); const f = id === 'pilot' ? 68 : id === 'down' ? (FL.o.L > 28 ? 42 : 54) : id === 'crew' ? 56 : FOV; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); } resizePx(); glasInnen(id === 'pilot' || id === 'down'); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); const an = anchorP(), weit = lastAnchor && lastAnchor.distanceTo(an) > 160; lastAnchor = an;
  if (instant || cab || cab0 || weit || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); if (!cab) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(lastAnchor), t0: controls.target.clone().sub(lastAnchor), s: performance.now(), d: 1000 }; dirty = true;
}
const _up = V(0, 1, 0);
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); if (c.up) camera.up.copy(c.up); else if (c.q) camera.up.copy(_up.set(0, 1, 0).applyQuaternion(KIPP.quaternion)); else camera.up.set(0, 1, 0); camera.lookAt(c.t); camera.up.set(0, 1, 0); }
function followCam() {
  const an = anchorP(); if (inCab(S.view)) { setCam(camPose(S.view)); lastAnchor = an; return; }
  if (dreht(S.view)) { const c = camPose(S.view); if (!lastAnchor || !S.uCh) setCam(c); else { camera.position.add(c.p.clone().sub(S.uCh.p)); controls.target.add(c.t.clone().sub(S.uCh.t)); } S.uCh = c; lastAnchor = an; return; }
  S.uCh = null; if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 160) { setCam(camPose(S.view)); return; } camera.position.add(d); controls.target.add(d);
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const bar = (n, u, cls, txt) => `<div class="tq ${cls || ''}"><span>${n}</span><i><u style="width:${(clamp(u, 0, 1) * 100).toFixed(1)}%"></u></i><b>${txt}</b></div>`;
const ftR = m => fmt(m / FTM / 5) === '0' ? '0 ft' : fmt(Math.round(m / FTM / 5) * 5) + ' ft', hoeheLast = h => (h.b.startsWith('L') ? h.bh - LD().hc : h.b.startsWith('H') ? h.bh : h.qh - LD().hc) - FL.gr(h.b.startsWith('L') || h.b.startsWith('H') ? h.bs : h.qs, h.b.startsWith('L') || h.b.startsWith('H') ? h.bl : h.ql);
function hudHtml() {
  const h = S.h, k = S.hand ? 'hand' : S.kind, on = h.b.startsWith('L'), kgN = hookKg(h), p = clamp((h.P || 0) / FL.pa, 0, 1.2); let t = '';
  if (k === 'park') { t = row('Hook limit', fmt(HK.hook) + ' kg') + row('Line', S.L + ' m') + row('Load', LD().n) + row('Mass of the load', fmt(loadM()) + ' kg') + row('Maximum mass', fmt(HK.max) + ' kg'); return '<table>' + t + '</table>'; }
  t += row('Load on the hook', kgv(kgN), kgN > HK.hook ? 'bad' : 'ok'); if (k !== 'job' || h.ang > 2) t += row('Line angle', h.b === '' ? 'no load' : Math.round(h.ang) + '°', h.ang > 30 && h.b !== '' && k !== 'bare' ? 'bad' : 'ok');
  if (k === 'hand' && S.hand === 'place') t += row('Off the target', Math.hypot(h.bs, h.bl).toFixed(1) + ' m', Math.hypot(h.bs, h.bl) > 3.2 ? 'bad' : 'ok'); if (['job', 'hand', 'swing', 'stop', 'bounce'].includes(k)) t += row('Load above ground', ftR(Math.max(0, hoeheLast(h)))); if (k === 'drop') t += row('Above ground', ftR(h.h - FL.gr(h.s, h.l))) + row('Rotor speed', Math.round(h.nr) + '%', h.nr < 95 ? 'bad' : 'ok');
  if (['cruise', 'turn', 'bare', 'drop', 'stop', 'job'].includes(k)) t += row('Airspeed', Math.round(h.as / KTM) + ' kt', k === 'cruise' && h.as / KTM > LD().vc + 1 ? 'bad' : 'ok', k === 'job'); if (k === 'bare') { const g = gapNow(); t += row('Line to tail rotor', g === null ? 'contact' : Math.max(0, g).toFixed(1) + ' m', g === null || g < 1 ? 'bad' : 'ok'); } if (k === 'turn') t += row('Bank', Math.round(Math.abs(h.rol) / DEG) + '°');
  return '<table>' + t + '</table><div class="tqs">' + bar('Torque', p, p > 0.995 ? 'off' : p > 0.9 ? 'hi' : '', Math.round(p * 100) + '%') + '</div>';
}
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Fly» ---------- */
const KN = { job: ['Trip to the hut', 'Pick up, fly, set down'], swing: ['Swing in the hover', 'Pendulum'], stop: ['Stop with a load', '35 kt to hover'], cruise: ['Cruise', 'Speed and load'], turn: ['Turn', 'Bank angle'], bare: ['Empty line', 'Tail rotor'], bounce: ['Vertical bounce', 'Up and down'], drop: ['Engine failure', 'In cruise'] };
const FROM0 = () => S.kind === 'job' && S.react === 'norm' ? ['@tens', -4] : S.kind === 'turn' ? 2 : S.kind === 'park' ? 0 : FROMR[S.kind][S.react];
$('#kindPick').innerHTML = Object.entries(KN).map(([k, [a, b]]) => `<button type="button" data-k="${k}">${a}<small>${b}</small></button>`).join('');
$('#loadPick').innerHTML = Object.entries(LOADS).map(([k, D]) => `<button type="button" data-l="${k}">${D.n}<small>${fmt(D.m)} kg</small></button>`).join('');
const re = v => { handOff(); FL_KEY = ''; curFlight(); startAt(t0Of()); S.play = true; go(v || S.view); syncUi(); };
function setKind(k, o) { handOff(); Object.assign(S, { m: null, L: 20, fuel: 150, pa: 4000, oat: 15, ws: 0, dir: 'fa', amp: 25, bank: 30, wash: false, force: false, zone: false, path: false, zoom: 1, from: 0, rate: 1, kind: k, react: KIND[k].react[0] || 'norm' }, KDEF[k], o || {}); callT = 0; if (k !== 'park' && !KIND[k].react.includes(S.react)) S.react = KIND[k].react[0]; }
$$('#kindPick [data-k]').forEach(b => b.addEventListener('click', () => { setKind(b.dataset.k, { path: true }); S.from = FROM0(); re(S.view); }));
$$('#loadPick [data-l]').forEach(b => b.addEventListener('click', () => { S.load = b.dataset.l; S.m = null; if (S.hand) { handOn(S.hand); return; } S.from = FROM0(); re(); }));
$('#reactPick').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.react = b.dataset.r; S.from = FROM0(); re(); });
const sl = (id, f, neu) => $(id).addEventListener('input', e => { f(+e.target.value); if (S.hand) { syncUi(); return; } curFlight(); if (neu) startAt(t0Of()); else { S.t = Math.min(S.t, flEnd()); setEv(); heliUpdate(); } syncUi(); });
sl('#mSl', v => { S.m = v; }); sl('#lSl', v => { S.L = v; }); sl('#bkSl', v => { S.bank = v; }); sl('#paSl', v => { S.pa = v; }); sl('#oatSl', v => { S.oat = v; }); sl('#fuSl', v => { S.fuel = v; }); $('#lSl').addEventListener('change', () => { if (S.hand) handOn(S.hand); else go(S.view); }); $('#mSl').addEventListener('change', () => { if (S.hand) handOn(S.hand); });
for (const [id, k] of [['#fBtn', 'force'], ['#wBtn', 'wash'], ['#zBtn', 'zone']]) $(id).addEventListener('change', e => { S[k] = e.target.checked; syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.ask && S.ask.on) return; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
const RATES = [0.25, 0.5, 1, 2, 4]; $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.play = false; S.t = +e.target.value; S.hold = 0; callT = 0; heliUpdate(); setEv(); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (S.hand && k) { HIN.k[k] = 1; e.preventDefault(); e.stopPropagation(); }
}, true);
document.addEventListener('keyup', e => { const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) HIN.k[k] = 0; }, true); window.addEventListener('blur', () => { HIN.k = {}; HIN.c = 0; });

/* ---------- Von Hand fliegen: Last beruhigen oder auf das Ziel setzen, mit demselben Rechenkern ---------- */
const KEYS = { w: 'u', s: 'd', ArrowUp: 'f', ArrowDown: 'b', ArrowLeft: 'l', ArrowRight: 'r' }, HIN = { k: {}, c: 0, sx: 0, sy: 0 }; let handQ = null, handEnd = null, ruheT = 0;
function handOn(w) {
  const keep = { load: S.load, L: S.L, m: S.m, view: S.hand ? S.view : w === 'place' ? 'down' : 'chase' }; if (S.hand) handOff(); quizOff(); if (S.kind === 'bare') keep.L = 20; setKind('swing', Object.assign({ react: 'still', amp: 20 }, keep)); curFlight(); handQ = mkSim(flOpt({ hand: w })); handQ.rec(); const R = handQ.R; R.n = 1; R.last = 1e9; FL = R; FL_KEY = ''; EV = []; handEnd = null; ruheT = 0; Object.assign(HIN, { k: {}, c: 0, sx: 0, sy: 0 });
  S.hand = w; S.play = true; S.rate = 1; S.acc = 0; S.t = 0; document.body.classList.add('hand-on'); handStep(0.06); go(S.view, true); syncUi(); say('blue', w === 'calm' ? 'Calm the load' : 'Place the load', w === 'calm' ? 'Move with the swing' : 'Onto the red target, slowly', 7000);
}
function handOff() { if (!S.hand) return; S.hand = null; handQ = null; handEnd = null; FL_KEY = ''; document.body.classList.remove('hand-on'); controls.enabled = true; }
function handStep(dt) {
  const Q = handQ, K = HIN.k, D = dt * S.rate; if (handEnd && handEnd.stop) return; const tx = clamp((K.r ? 1 : 0) - (K.l ? 1 : 0) + HIN.sx, -1, 1), ty = clamp((K.f ? 1 : 0) - (K.b ? 1 : 0) + HIN.sy, -1, 1), q = Math.min(1, D * 5); Q.cmd.x += (tx - Q.cmd.x) * q; Q.cmd.y += (ty - Q.cmd.y) * q; Q.cmd.z = clamp((K.u ? 1 : 0) - (K.d ? 1 : 0) + HIN.c, -1, 1);
  S.acc += D; const R = FL; while (S.acc >= R.dt) { S.acc -= R.dt; Q.step(); Q.rec(); if (R.T.length > 4000) for (const a of [R.T, R.PH, R.BT, ...CHAN.map(c => R[c])]) a.splice(0, 2000); R.n = R.T.length; const b = Q.b, s = Q.s, an = Q.angle(); if (handEnd) continue;
    if (an > 55) { Q.release(); handEnd = { bad: true }; say('red', 'Load jettisoned', 'The swing was too large', 9000); syncUi(); break; }
    if (S.hand === 'calm') { ruheT = an < 3 && Math.hypot(b.vs - s.us, b.vl - s.ul) < 0.6 ? ruheT + R.dt : 0; if (ruheT > 2.5 && s.t > 3) { handEnd = { t: s.t }; say('green', 'The load is calm', `After ${Math.round(s.t)} seconds`, 9000); syncUi(); break; } if (b.gnd) { handEnd = { bad: true, stop: true }; say('red', 'The load hit the ground', '', 9000); syncUi(); break; } }
    else if (b.gnd) { const v = R.vT || 0, r = Math.hypot(b.s, b.l), good = r < 3.2 && v < 1; handEnd = { r, v, stop: true, bad: !good }; say(good ? 'green' : 'amber', good ? 'Well placed' : v >= 1 ? 'Too hard' : 'Beside the target', `${r.toFixed(1)} m off the centre, ${v.toFixed(1)} m/s`, 9000); syncUi(); break; }
    if (Math.hypot(s.s, s.l) > 90 && !HIN.w) { HIN.w = 1; say('amber', 'Come back to the target', ''); } else if (Math.hypot(s.s, s.l) < 70) HIN.w = 0; if (s.h > 140) Q.cmd.z = Math.min(0, Q.cmd.z); }
  const i = R.n - 1, h = { t: R.T[i], ph: R.PH[i], b: R.BT[i] }; for (const c of CHAN) h[c] = R[c][i]; S.h = h; S.t = R.T[i];
}
const handAus = () => { handOff(); setKind('swing', { react: 'follow' }); S.from = FROM0(); re('side'); };
$$('[data-h]').forEach(b => b.addEventListener('click', () => { if (S.hand === b.dataset.h && !handEnd) handAus(); else handOn(b.dataset.h); })); $('#handX').addEventListener('click', () => { if (handEnd) handOn(S.hand); else handAus(); });
{ const e = $('#stR'), k = e.querySelector('i'); let pid = null; const mv = ev => { const r = e.getBoundingClientRect(), q = r.width / 2; let x = (ev.clientX - r.left - q) / (q * 0.75), y = -(ev.clientY - r.top - q) / (q * 0.75); const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; HIN.sx = x; HIN.sy = y; k.style.transform = `translate(${x * q * 0.6}px,${-y * q * 0.6}px)`; }; e.addEventListener('pointerdown', ev => { pid = ev.pointerId; e.setPointerCapture(pid); mv(ev); ev.preventDefault(); }); e.addEventListener('pointermove', ev => { if (ev.pointerId === pid) mv(ev); }); const up = ev => { if (ev.pointerId !== pid) return; pid = null; HIN.sx = HIN.sy = 0; k.style.transform = ''; }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); }
for (const [id, v] of [['#cabU', 1], ['#cabD', -1]]) { const e = $(id), on = ev => { HIN.c = v; ev.preventDefault(); }, off = () => { HIN.c = 0; }; e.addEventListener('pointerdown', on); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) e.addEventListener(n, off); }

const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function flyTable() {
  const R = FL, l = liftM(atmo(S.pa, S.oat), S.fuel, 0), k = S.kind; let h = k === 'bare' ? '' : tr('Highest load', kgv(l.m) + ', ' + LIMN[l.k], l.m < loadM() ? 'bad' : 'good') + tr('One full swing', period(S.L + LD().leg).toFixed(1) + ' s'); if (S.hand) return h;
  if (k === 'swing' || k === 'stop') h += tr('Largest angle', Math.round(R.angMax) + '°', R.angMax > 30 ? 'bad' : ''); if (k === 'swing' && R.tCalm) h += tr('Calm after', Math.round(R.tCalm) + ' s', 'good'); if (k === 'cruise') h += tr('Speed limit of this load', LD().vc > HK.vne ? '80 kt, VNE' : 'about ' + LD().vc + ' kt', R.vT > LD().vc ? 'bad' : 'good'); if (k === 'turn') h += tr('Load factor', (1 / Math.cos(S.bank * DEG)).toFixed(2)) + tr('On the hook', kgv(loadM() / Math.cos(S.bank * DEG)), loadM() / Math.cos(S.bank * DEG) > HK.hook ? 'bad' : 'good'); if (k === 'bare') h += tr('Closest to the tail rotor', R.gap < 0.3 ? 'contact' : R.gap.toFixed(1) + ' m', R.gap < 1 ? 'bad' : 'good'); if (k === 'bounce') h += tr('Largest line pull', kgv(Math.max(...R.ten.slice(0, R.n)) / G)); if (k === 'job') h += tr('Wind on the ground', Math.round(groundWash() / KTM) + ' kt'); return h;
}
function syncUi() {
  curFlight(); const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))), Z = S.hand ? 'hand' : S.kind, vb = $('#camSeg').querySelector('[data-v="crew"]'); vb.style.display = crewOk() ? '' : 'none';
  press('#kindPick [data-k]', 'k', Z); press('#camSeg [data-v]', 'v', S.view); press('[data-h]', 'h', S.hand); press('#loadPick [data-l]', 'l', S.load); const rp = $('#reactPick'); $('#reactBox').hidden = !REACT[Z]; if (REACT[Z] && rp._k !== Z) { rp._k = Z; rp.innerHTML = Object.entries(REACT[Z]).map(([r, [a, b]]) => `<button type="button" data-r="${r}">${a}<small>${b}</small></button>`).join(''); } press('#reactPick [data-r]', 'r', S.react);
  $('#mSl').value = loadM(); setOut('#mOut', fmt(loadM()) + ' kg'); $('#lSl').value = S.L; setOut('#lOut', S.L + ' m'); $('#bkSl').value = S.bank; setOut('#bkOut', S.bank + '°'); $('#paSl').value = S.pa; setOut('#paOut', fmt(S.pa) + ' ft'); $('#oatSl').value = S.oat; setOut('#oatOut', String(S.oat).replace('-', '\u2212') + ' °C'); $('#fuSl').value = S.fuel; setOut('#fuOut', S.fuel + ' kg'); $('#bkBox').hidden = Z !== 'turn'; $('#mBox').hidden = $('#loadPick').hidden = Z === 'bare'; $('#lBox').hidden = Z === 'bare'; $('#loadPick').style.display = Z === 'bare' ? 'none' : '';
  $('#fBtn').checked = S.force; $('#wBtn').checked = S.wash; $('#zBtn').checked = S.zone; $('#zRow').hidden = Z !== 'job'; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); if (!S.hand) $('#tSl').max = flEnd().toFixed(2); $('#timebar').style.display = S.kind === 'park' ? 'none' : '';
  setOut('#handBtn', S.hand === 'calm' ? (handEnd ? 'Try again' : 'Stop') + '<small>Calm the load</small>' : 'Calm the load<small>It swings: stop it</small>'); setOut('#handBtn2', S.hand === 'place' ? (handEnd ? 'Try again' : 'Stop') + '<small>Place the load</small>' : 'Place the load<small>On the red target</small>'); $('#handX').textContent = handEnd ? 'Try again' : 'Stop'; setOut('#hudT', 'H125 · ' + (S.hand ? 'you fly' : S.kind === 'park' ? 'external load' : KN[S.kind][0].toLowerCase())); setOut('#flyTbl', flyTable());
  const ch = { job: S.react === 'snag' ? 'ten' : 'lift', swing: 'ang', stop: 'ang', cruise: 'trail', turn: 'bank', bare: 'gap', bounce: 'ten', drop: 'auto', park: 'lift', hand: 'plan' }[Z]; $('#flyCh').dataset.ch = ch; $('#handCh').hidden = !S.hand;
  if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() { $('#specs').innerHTML = [['H125 cargo hook', '1,400 kg'], ['H125 maximum mass with load', '2,800 kg'], ['H125 VNE with a load', '80 kt'], ['HESLO 1, line length', '≤ 20 m'], ['HESLO 2, line length', '> 20 m'], ['HEC 1, line length', '≤ 25 m'], ['Limit load factor, cargo', '2.5'], ['Limit load factor, people', '3.5']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Welt je Bild ---------- */
function worldStep() { schildStep(); const nahG = Math.min(camera.position.length(), Math.hypot(camera.position.x - HUT.x, camera.position.y - HUT.y, camera.position.z)) < 230; GRASG.forEach(m => { m.visible = nahG; }); BODU.uZeit.value = (performance.now() / 1000) % 3600; }
/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); dirty = true; drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  placeHeli((dt || 0) * S.rate);
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = anchorP(); camera.position.lerpVectors(tw.p0.clone().add(a), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(a), c.t, e); camera.lookAt(controls.target); lastAnchor = a; if (u >= 1) tw = null; } else { followCam(); if (!inCab(S.view)) controls.update(); }
  const cp = camera.position; if (!inCab(S.view)) { const g = hAt(cp.x, cp.z) + 1.6; if (cp.y < g) { cp.y = g; camera.lookAt(controls.target); } }
  const nr = S.view === 'pilot' || S.view === 'down' ? 0.08 : clamp(cp.distanceTo(controls.target) * 0.03, 0.15, 12); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  zeichenStep(now / 1000); worldStep(); const mid = anchorP(); mid.y = Math.max(mid.y - lenNow() / 2, hAt(mid.x, mid.z)); sunAt(mid, S.zoom > 1.6 || S.zone ? 150 : 40 + S.L * 0.8); sky.position.copy(cp); CU.step();
  renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.LOADSIM_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else heliUpdate(); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 110) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } const ts = $('#tSl'); if (document.activeElement !== ts || S.play) ts.value = S.t; if (LES && LES.current >= 0) lesAfter(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; }); controls.maxDistance = 2500; camera.far = 60000;
camera.up.set(0, 1, 0); setKind('job', { path: true, from: ['@tens', -4] }); curFlight(); startAt(t0Of()); buildLessons(); buildInfo(); buildPractice(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz) { quizOff(); re(); } else if (n === 'lessons' && S.hand) handAus(); dirty = true; }, onLayout: resize });
if (LES.current < 0) { startAt(t0Of()); go('over', true); }
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
