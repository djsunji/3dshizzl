// Start: Ablauf abspielen, Ansagen, Kameras, Werte oben rechts, Menü «Fly», selbst fliegen, hell/dunkel, Grösse, Bildschleife.
/* ---------- Ablauf und Ansagen ---------- */
let EV = [], evI = 0, callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
const ACTN = {
  land: { ok: ['Correct', 'Slowly, disc level'], nocyc: ['Cyclic not moved', 'Slides downhill'], drop: ['Collective dropped', 'Hard contact'], force: ['Down anyway', 'On a steep slope'] },
  nose: { ok: ['Correct', 'Slowly, disc level'], drop: ['Collective dropped', 'Hard contact'] },
  lift: { ok: ['Correct', 'Cyclic, then collective'], nocyc: ['No cyclic', 'Slides downhill'], over: ['Too much cyclic', 'Rolls uphill'], overfix: ['Too much, corrected', 'Collective down'] },
  roll: { none: ['No reaction', 'Collective keeps rising'], left: ['Opposite cyclic only', 'Collective stays up'], low: ['Collective down', 'The right reaction'], pull: ['More collective', 'To break free'] },
  state: { left: ['Opposite cyclic only', 'Collective stays up'], low: ['Collective down', 'The right reaction'] },
};
const seite = q => q > 0 ? 'right' : 'left', ENDM = {
  ok: R => R.o.act === 'force' ? ['amber', 'It stands, just', 'Only friction holds it'] : ['green', R.o.kind === 'lift' ? 'Clean lift-off' : 'Safe on the slope', R.o.kind === 'lift' ? 'Straight up into the hover' : 'Collective down, nothing slides'], abort: () => ['green', 'Back in the hover', 'Look for a flatter place'], slid: () => ['red', 'Slides downhill', 'The thrust pulls it down the slope'], hard: R => ['amber', 'Hard contact', 'Up to ' + Math.round(R.pk * 100) + '% of the weight on one skid'],
  rolled: () => ['red', 'Rolled over', 'The blades hit the ground'], saved: R => ['green', 'Saved', 'Largest roll angle ' + Math.round(R.rmax) + '°'], free: () => ['amber', 'The skid came free', 'Luck: do not count on it'], held: () => ['amber', 'It stays hanging', 'Now lower the collective'], tail: () => ['red', 'Tail strike', 'The tail rotor hits the slope'], toppled: () => ['red', 'Tips over', 'The centre of gravity has passed the skid'], time: () => null };
flHooks.push(() => {
  if (S.hand) return; const R = FL, L = [], M = R.M, o = R.o, a = o.act, add = (t, ...m) => { if (t !== undefined && t !== null) L.push([t, ...m]); }, nose = o.kind === 'nose';
  if (o.kind === 'land' || nose) { add(0.3, 'blue', 'Hover', nose ? (o.up > 0 ? 'Nose uphill' : 'Tail uphill') : 'Across the slope'); add(M.touch, 'blue', nose ? 'First contact' : 'Upslope skid touches', 'Hold it there'); add(M.lower, a === 'ok' ? 'blue' : 'red', a === 'drop' ? 'Collective dropped' : a === 'force' ? 'Collective keeps going down' : 'Collective down slowly', a === 'nocyc' ? 'The cyclic stays where it is' : a === 'ok' ? 'Cyclic into the slope' : 'Too fast to correct'); if (a === 'force') L.pop(), add(M.lower, 'red', 'Collective keeps going down', 'The cyclic is at the stop'); add(M.settle, 'blue', nose ? 'Second contact' : 'Downslope skid stands', 'Collective fully down'); add(M.back, 'amber', 'Cyclic at the stop', 'Raise the collective, back to the hover'); }
  if (o.kind === 'lift') { add(M.cyclic, a === 'ok' || a === 'overfix' ? 'blue' : a === 'over' ? 'red' : 'red', a === 'nocyc' ? 'Cyclic stays in the middle' : /^over/.test(a) ? 'Too much cyclic' : 'Cyclic into the slope', a === 'ok' ? 'Disc level' : a === 'nocyc' ? 'Disc parallel to the slope' : 'Disc tilts uphill'); add(M.raise, 'blue', 'Collective up slowly', 'The downslope skid gets light'); if (a !== 'nocyc') add(M.level, 'blue', 'Downslope skid lifts', 'Rolling to level'); if (a === 'over' && M.level) add(R.T[R.rol.findIndex((r, i) => R.T[i] > M.level && r * o.up > -1 * DEG)], 'red', 'It does not stop at level', 'It rolls over the upslope skid'); if (a === 'ok') add(M.up, 'green', 'Level', 'Straight up'); add(M.save, 'green', 'Collective down', 'The thrust goes away'); }
  if (o.kind === 'roll') { add(M.raise, 'blue', 'Collective up', o.act === 'clean' ? 'Light on the skids' : ''); if (o.trap !== 'none') { add(R.tOn, 'amber', 'It rolls ' + seite(o.side), 'The ' + seite(o.side) + ' skid is held'); add(M.react, a === 'low' ? 'green' : 'red', { none: 'No reaction', left: 'Full ' + seite(-o.side) + ' cyclic', low: 'Collective down', pull: 'More collective' }[a] || 'Reaction', { none: 'The collective stays up', left: 'The collective stays up', low: 'The weight rights it', pull: 'More thrust, more tipping' }[a]); } else if (M.fly !== undefined || R.end === 'free') add((R.tEnd || 3) - 0.8, 'blue', 'Both skids free', 'Straight up into the hover'); }
  if (o.kind === 'state') { add(0.02, 'amber', 'Rolling with ' + Math.round(o.p0) + '°/s', 'Not yet noticed'); add(o.delay, a === 'low' ? 'green' : 'red', a === 'low' ? 'Collective down' : 'Opposite cyclic only', a === 'low' ? 'The weight rights it' : 'The collective stays up'); }
  if (o.kind === 'tilt') add(0.6, 'blue', 'The table tilts', 'Rotor stopped');
  if (R.end && !(o.kind === 'roll' && o.trap === 'none')) { const m = ENDM[R.end](R); if (m) add(Math.max(0, Math.min(R.tEnd, R.T[R.n - 1]) - 0.02), ...m); } EV = L.sort((x, y) => x[0] - y[0]); setEv();
});
const setEv = () => { evI = EV.findIndex(e => e[0] >= S.t - 0.01); if (evI < 0) evI = EV.length; };
function heliUpdate() { if (S.hand) return; curFlight(); S.t = clamp(S.t, 0, flEnd()); Object.assign(S.h, stateAt(FL, S.t)); }
function startAt(t) { curFlight(); S.t = clamp(t, 0, flEnd()); S.hold = 0; callT = 0; setEv(); heliUpdate(); }
const t0Of = () => { curFlight(); const f = S.from; if (typeof f === 'number') return f; const p = f[0] === 'react' ? FL.tRe || FL.tOn : FL.M[f[0]]; return Math.max(0, (p || 0) + f[1]); };
function advance(dt) {
  if (S.hand) { handStep(dt); return; }
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 4 && !S.ask) startAt(t0Of()); return; }
  S.hold = 0; S.t = Math.min(flEnd(), S.t + dt * S.rate); heliUpdate(); while (evI < EV.length && EV[evI][0] <= S.t) { const e = EV[evI++]; if (!(S.ask && e[1] !== 'red' && e[1] !== 'amber')) say(e[1], e[2], e[3], 3200 / Math.min(1, S.rate)); }
  if (S.ask && S.t >= S.ask.t) askNow();
}

/* ---------- Kameras ---------- */
const VIEWS = [['back', 'Back', 'Back'], ['front', 'Front', 'Front'], ['side', 'Side', 'Side'], ['top', 'Top', 'Top'], ['skid', 'Skid', 'Skid'], ['pilot', 'Pilot', 'Pilot']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches, FOV = 38, tanF = Math.tan(FOV * DEG / 2);
// Bezugspunkt der Kamera: steht am Hang, folgt dem Hubschrauber nur seitlich (sonst wackelt das Bild mit)
const heliC = () => { const p = wP(S.h.z, 0, 0); return V(p.x, basisY() + Math.max(0, HP0.y - basisY() - 1.7) * 0.8, p.z); };
function frame(c) {
  const hud = $('#hud'), hw = !phone() && hud && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth * 0.5 : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k * 0.4, fw = c.t.clone().sub(c.p).normalize(), rt = fw.cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(0, 0, 1); rt.normalize().multiplyScalar(hw / 2 * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), kA = clamp(as, 0.62, 1.55), b = heliC(), L = laengs(), t = b.clone().add(V(0, S.kind === 'tilt' ? 1.2 : S.clear ? 1.9 : 2.1, 0)), D = (S.kind === 'tilt' ? 6.2 : S.clear ? 7.6 : 6.4) * S.zoom / (tanF * kA);
  if (id === 'pilot') { const e = HDAT[S.heli].eye; return { p: bodyPt(e), t: bodyPt([e[0] + 20, e[1] - 20 * Math.tan((as < 1 ? 15 : 13) * DEG), e[2] - (as < 1 ? 6 : 4)]), q: true }; }
  if (id === 'front') return frame({ t, p: t.clone().add(V(D, D * 0.055, D * 0.12)) });
  if (id === 'side') { const s = (L ? 7.6 : 7.4) / (tanF * kA), q = V(b.x - 2, b.y + 2, b.z); return frame({ t: q, p: q.clone().add(V(0, s * 0.06, s)) }); }
  if (id === 'top') { const d = 6.6 / (tanF * clamp(as, 0.62, 1.7)), q = V(b.x - 0.4, b.y, b.z); return frame({ t: q, p: q.clone().add(V(-d * 0.03, d * 1.05, 0)) }); }
  if (id === 'skid') { const i = pivI(), p = b.clone().add(V(0.5, 0.5, L ? 0 : ART[S.heli].P[i] * 0.55)), d = 2.35 / (tanF * kA), q = L ? 1 : i ? 1 : -1; return { t: p, p: p.clone().add(V(-0.72, S.kind === 'tilt' || flach() ? 0.26 : 0.36, 0.72 * q).normalize().multiplyScalar(d)) }; }
  return frame({ t, p: t.clone().add(V(-D, D * 0.055, L ? D * 0.5 : -D * 0.1)) });
}
let tw = null, lastAnchor = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  const v0 = S.view, cab0 = v0 === 'pilot'; S.view = id; const cab = id === 'pilot'; controls.enabled = !cab; heliUpdate(); hangStep(); placeHeli(0); const f = cab ? 66 : FOV; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); resizePx(); } const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = heliC();
  if (instant || cab || cab0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); if (!cab) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(lastAnchor), t0: controls.target.clone().sub(lastAnchor), s: performance.now(), d: 1000 }; dirty = true;
}
const _up = V(0, 1, 0);
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); if (c.q) camera.up.copy(_up.set(0, 1, 0).applyQuaternion(makeHeli(S.heli).kipp.quaternion)); else camera.up.set(0, 1, 0); camera.lookAt(c.t); camera.up.set(0, 1, 0); }
function followCam() { const an = heliC(); if (S.view === 'pilot') { setCam(camPose(S.view)); lastAnchor = an; return; } if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; camera.position.add(d); controls.target.add(d); }

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const bar = (n, u, cls, t) => `<div class="tq ${cls || ''}"><span>${n}</span><i><u style="width:${(clamp(u, 0, 1) * 100).toFixed(1)}%"></u></i><b>${t}</b></div>`;
// Cyclic: von der Mitte aus, links oder rechts
const barM = (n, v, cls, t) => `<div class="tq mid ${cls || ''}"><span>${n}</span><i><u style="left:${(v < 0 ? 50 + v * 50 : 50).toFixed(1)}%;width:${(Math.abs(v) * 50).toFixed(1)}%"></u><em></em></i><b>${t}</b></div>`;
function hudHtml() {
  const h = S.h, e = S.hand ? handE : envNow(), L = laengs(), W = e.W, kr = kritNow(), q = pivI() ? 1 : -1, w = h.rol / DEG, za = v => clamp(v, -1, 1), rot = S.kind !== 'land' && S.kind !== 'nose' && !flachOk(w * q, kr), ld = F => Math.max(0, F / W);
  let t = (S.kind === 'tilt' ? row('Table', Math.round(Math.abs(h.sl) / DEG) + '°') : flach() ? '' : row('Slope', S.slope + '°')) + row(L ? 'Pitch' : 'Roll', Math.round(Math.abs(w)) + '°' + (Math.abs(w) < 0.5 ? '' : L ? (w > 0 ? ' nose down' : ' nose up') : w > 0 ? ' right' : ' left'), rot ? 'bad' : 'ok'); if (S.kind !== 'tilt') t += row('Thrust', Math.round(h.T / W * 100) + '% of weight');
  if (S.kind === 'tilt') return '<table>' + t + row('Tips over at', Math.round(kr) + '°') + '</table>';
  return '<table>' + t + '</table><div class="tqs">' + bar('Coll', h.coll, 'co', Math.round(h.coll * 100) + '%') + barM('Cyclic', za(h.cyc), Math.abs(h.cyc) > 0.97 ? 'off' : Math.abs(h.cyc) > 0.8 ? 'hi' : '', Math.round(Math.abs(h.cyc) * 100) + '%') + bar(L ? 'Rear' : 'L skid', ld(h.FL), '', Math.round(ld(h.FL) * 100) + '%') + bar(L ? 'Front' : 'R skid', ld(h.FR), '', Math.round(ld(h.FR) * 100) + '%') + '</div>';
}
const flachOk = (w, kr) => w < kr;
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Fly» ---------- */
const SITS = { land: ['Slope landing', 'Across the slope', { kind: 'land' }], lift: ['Slope lift-off', 'Across the slope', { kind: 'lift' }], roll: ['Stuck skid', 'Flat ground', { kind: 'roll', trap: 'tie', act: 'low', gauge: true }], nose: ['Up and down', 'Nose or tail uphill', { kind: 'nose' }], tilt: ['Tilting table', 'Rotor stopped', { kind: 'tilt', gauge: true }] };
let flyCh = 'cyc';
const knopf = (id, L, f) => { $(id).innerHTML = L.map(([k, a, b]) => `<button type="button" data-k="${k}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) f(b.dataset.k); }); };
const re = v => { handOff(); FL_KEY = ''; curFlight(); startAt(t0Of()); S.play = true; go(v || S.view); syncUi(); };
function setKind(k, o) { handOff(); Object.assign(S, { heli: 'r44', act: k === 'roll' ? 'none' : k === 'state' ? 'low' : 'ok', slope: 6, up: 1, mass: 0, wind: 0, zo: 0, trap: 'none', side: 1, delay: 0.4, mu: 0.55, r0: 6, p0: 10, tw: 1, force: false, gauge: false, disc: true, clear: false, zoom: 1, from: 0, tj: 100, halt: false }, KDEF[k], { kind: k }, o || {}); if (k === 'tilt') S.disc = false; ortSync(); }
const setSit = k => { const w = { heli: S.heli, mass: S.mass, wind: S.wind, zo: S.zo, up: S.up, side: S.side }, sl = S.slope || 6; setKind(SITS[k][2].kind, Object.assign({}, SITS[k][2], w, SITS[k][2].kind === 'roll' || k === 'tilt' ? {} : { slope: sl })); };
knopf('#kindPick', Object.entries(SITS).map(([k, v]) => [k, v[0], v[1]]), k => { setSit(k); chOk(); re(S.view === 'pilot' ? 'pilot' : KDEF[k].view); });
knopf('#heliPick', [['r44', 'R44', 'Rotor counter-clockwise'], ['h125', 'H125', 'Rotor clockwise']], k => { S.heli = k; S.mass = 0; if (S.hand) handOn(); else re(); });
knopf('#upPick', [['1', 'Right side uphill'], ['-1', 'Left side uphill']], k => { S.up = +k; if (S.hand) handOn(); else re(); });
knopf('#sidePick', [['1', 'Right'], ['-1', 'Left']], k => { S.side = +k; re(); });
knopf('#trapPick', [['tie', 'Tie-down', 'Does not let go'], ['ice', 'Ice', 'Breaks at some point'], ['mud', 'Mud', 'Holds a little'], ['root', 'Tree root', 'Blocks sideways']], k => { S.trap = k; re(); });
$('#actPick').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.act = b.dataset.r; if (S.act === 'force' && S.slope < 9) S.slope = S.up * ART[S.heli].rot > 0 ? 16 : 14; re(); });
const CHN = { cyc: 'Cyclic', load: 'Loads', lim: 'Slope', mom: 'Moments', crit: 'Angle', phase: 'Rate' }, CHC = { lim: 'Tap the diagram to choose a slope.', crit: 'Tap the diagram: critical angle at this thrust.', phase: 'Tap the diagram: the helicopter starts with this angle and roll rate.', mom: 'With full cyclic against the roll.' };
const CHF = { land: ['cyc', 'load', 'lim'], nose: ['cyc', 'load'], lift: ['cyc', 'load', 'lim', 'mom'], roll: ['cyc', 'load', 'mom', 'crit', 'phase'], state: ['phase', 'cyc', 'crit'], tilt: ['crit'] }, chOk = () => { if (!CHF[S.kind].includes(flyCh)) flyCh = CHF[S.kind][0]; };
$('#chSeg').innerHTML = Object.entries(CHN).map(([k, n]) => `<button type="button" data-x="${k}">${n}</button>`).join(''); $('#chSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { flyCh = b.dataset.x; syncUi(); } });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); if (S.hand) { handOn(); return; } const t = S.t; curFlight(); S.t = Math.min(t, flEnd()); setEv(); heliUpdate(); syncUi(); });
sl('#slSl', v => { S.slope = v; if (S.act === 'force' && v < 9) S.act = 'ok'; }); sl('#mSl', v => { S.mass = v === ART[S.heli].m ? 0 : v; }); sl('#wSl', v => { S.wind = v; }); sl('#zoSl', v => { S.zo = v / 100; }); sl('#dlSl', v => { S.delay = v; });
const SW = [['#forceBtn', 'force'], ['#gaugeBtn', 'gauge'], ['#discBtn', 'disc'], ['#clearBtn', 'clear']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; syncUi(); if (k === 'clear') go(S.view); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.ask && S.ask.on) return; S.play = !S.play; if (S.play && !S.hand && S.t >= flEnd() - 0.02) startAt(t0Of()); syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
const RATES = [0.25, 0.5, 1, 2]; $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % (S.hand ? 3 : 4)]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.play = false; S.t = +e.target.value; S.hold = 0; callT = 0; heliUpdate(); setEv(); syncUi(); });
const KEYS = { w: 'cu', s: 'cd', ArrowLeft: 'l', ArrowRight: 'r' };
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } if (!S.hand || e.ctrlKey || e.metaKey) return; const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) { HIN.k[k] = 1; e.preventDefault(); e.stopPropagation(); } if (e.key === 'x' || e.key === 'X') HIN.cyc = 0;
}, true);
document.addEventListener('keyup', e => { const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) HIN.k[k] = 0; }, true); window.addEventListener('blur', () => { HIN.k = {}; });

/* ---------- Selbst fliegen: derselbe Rechenschritt, Hebel bleiben stehen (Tasten oder zwei Schieber) ---------- */
// Mit «Help in the air» führt der Cyclic in der Luft die Seitengeschwindigkeit; sobald eine Kufe den Boden berührt, geht er gerade auf die Rotorscheibe (null = Trimmlage im Schweben).
const HIN = { k: {}, col: 0.6, cyc: 0 }; let handO = null, handS = null, handE = null, handOver = null, hSit = 'land', hilfe = true, langsam = false, hMix = 0;
const HK1 = { land: 'land', lift: 'lift', stuck: 'roll' };
function handOn(si) {
  if (si) hSit = si; S.quiz = null; const fr = document.querySelector('[data-panel=lessons]:not([hidden])'), w = { heli: S.heli, mass: S.mass, wind: S.wind, zo: S.zo, up: S.up }, sl = S.slope; const k = HK1[hSit]; setKind(k, Object.assign(fr ? {} : w, k === 'roll' ? { gauge: true, trap: 'none' } : { slope: sl > 0 && sl <= 16 && !fr ? sl : 6 }));
  const z = Math.random(), fall = k !== 'roll' ? 'none' : z < 0.3 ? 'none' : z < 0.55 ? 'ice' : z < 0.8 ? 'tie' : 'root', side = Math.random() < 0.6 ? ART[S.heli].rot : -ART[S.heli].rot; handO = Object.assign({}, DEF, flOpt(), { trap: fall, side, act: 'ok', h0: 1.2, sicht: false }); handE = envOf(handO); handS = NEW(); setz(handS, handE, handO); handOver = null; hMix = k === 'land' ? 0 : 1; for (const q in HIN) if (q !== 'k') delete HIN[q]; HIN.k = {}; HIN.col = handS.coll; HIN.cyc = 0; HIN.tr = trimOf(handE, handE.W);
  S.side = side; S.hand = hSit; S.rate = 1; handS.t = 0; handS.los0 = 0; const R = { o: handO, e: handE, T: [], PH: [], M: {}, dt: 1 / 30, n: 0, end: null, tEnd: 1e9, tOn: null, tRe: null, pk: 0, rmax: 0 }; for (const c of CHAN) R[c] = []; FL = R; FL_KEY = ''; EV = []; callT = 0; S.play = true; HIN.acc = 1; handRec(0); document.body.classList.add('hand-on'); go(['front', 'side', 'top', 'skid'].includes(S.view) ? 'back' : S.view, true); schieb(); syncUi();
  say('blue', 'You have control', k === 'land' ? 'Lower the collective, upslope skid first' : k === 'lift' ? 'Cyclic into the slope, then collective' : 'Lift off. Is a skid stuck?', 6000);
}
function handOff() { if (!S.hand) return; S.hand = false; handS = handO = handE = null; handOver = null; FL_KEY = ''; document.body.classList.remove('hand-on'); $('#pads').classList.remove('over'); controls.enabled = true; lastAnchor = null; }
function handRec(D) { const s = handS, R = FL; Object.assign(S.h, { z: s.z, y: s.y, vz: s.vz, vy: s.vy, rol: s.rol, p: s.p, T: s.T, b1: s.b1, cyc: s.cyc, coll: s.coll, Tt: s.Tt, FL: s.F[0], FR: s.F[1], sl: handE.sl, hk: kufeH(s, handE), ph: 'hand' }); HIN.acc = (HIN.acc || 0) + D; while (HIN.acc >= R.dt) { HIN.acc -= R.dt; if (HIN.acc > R.dt) HIN.acc = 0; R.T.push(s.t); R.PH.push('hand'); for (const c of CHAN) R[c].push(c === 'TR' ? s.T : c === 'FL' ? s.F[0] : c === 'FR' ? s.F[1] : c === 'sl' ? handE.sl : c === 'hk' ? S.h.hk : s[c]); if (R.T.length > 7000) for (const a of [R.T, R.PH, ...CHAN.map(c => R[c])]) a.splice(0, 2000); R.n = R.T.length; } S.t = s.t; }
function handStep(dt) {
  const s = handS, e = handE, K = HIN.k, fertig = handOver === 'rolled'; if (fertig) return; const D = dt * S.rate * (langsam ? 0.5 : 1), n = Math.max(1, Math.round(D * 480)), d = Math.sign(e.sl) || 1;
  HIN.col = clamp(HIN.col + ((K.cu ? 1 : 0) - (K.cd ? 1 : 0)) * 0.22 * D, 0, 1); HIN.cyc = clamp(HIN.cyc + ((K.r ? 1 : 0) - (K.l ? 1 : 0)) * 0.7 * D, -1, 1); schieb();
  for (let i = 0; i < n; i++) {
    const h = D / n, boden = s.an[0] !== null || s.an[1] !== null, direkt = clamp(HIN.tr.b / e.a.bm * sst(0.5, 0.9, s.T / e.W) + HIN.cyc, -1, 1); hMix += ((boden || !hilfe ? 1 : 0) - hMix) * Math.min(1, h / 0.12); let c = direkt;
    if (hilfe && hMix < 0.999) { if (HIN.z0 === undefined || Math.abs(HIN.cyc) > 0.04 || boden) HIN.z0 = s.z; const u = hover(s, e, { z0: HIN.z0, vz: HIN.cyc * 1.1, vy: 0 }); c = lerp(clamp(u.cyc, -1, 1), direkt, hMix); }
    let co = HIN.col; if (hilfe && !boden) co = clamp(co - 0.06 * s.vy, 0, 1); step(s, { cyc: c, coll: co }, e, h);
  }
  handRec(D); const R = FL, W = e.W, q = handO.side; R.pk = s.pk / W; R.rmax = Math.max(R.rmax, Math.abs(s.rol) / DEG); if (handOver) return;
  const beide = s.F[0] > 0.1 * W && s.F[1] > 0.1 * W, hk = S.h.hk, warn = (k, f, m) => { if (f && !HIN['w' + k]) { say(...m); HIN['w' + k] = 1; } else if (!f) HIN['w' + k] = 0; };
  warn('c', Math.abs(s.cyc) > 0.98 && s.T > 0.4 * W, ['amber', 'Cyclic at the stop', hSit === 'land' ? 'Back to the hover' : 'Collective down']); warn('u', hSit === 'land' && !beide && (d > 0 ? s.F[1] : s.F[0]) > 0.02 * W, ['blue', 'Upslope skid down', 'Cyclic into the slope, collective slowly']); warn('d', hSit === 'land' && beide && s.coll > 0.08, ['blue', 'Both skids stand', 'Collective fully down']);
  if (hSit === 'stuck') warn('r', Math.abs(s.rol + e.sl) > 5 * DEG && s.T > 0.3 * W && (s.an[0] === null) !== (s.an[1] === null), ['red', 'It rolls', 'Collective down']); if (hSit === 'stuck' && Math.abs(s.rol) > 4 * DEG) HIN.gerollt = 1;
  const ende = x => { handOver = x; R.end = x; handO.sicht = true; if (x === 'rolled' || x === 'slid' || hSit === 'stuck') handO.sicht = true; const nm = { ice: 'The ' + seite(q) + ' skid was frozen', tie: 'The ' + seite(q) + ' skid was tied down', root: 'The ' + seite(q) + ' skid sat behind a root', none: 'No skid was stuck' }[handO.trap]; const m = ENDM[x](R); say(m[0], x === 'free' ? (handO.trap === 'none' ? 'In the hover' : m[1]) : m[1], hSit === 'stuck' ? nm : m[2], 15000); $('#pads').classList.add('over'); syncUi(); };
  if (s.strike || Math.abs(s.rol) > 50 * DEG) ende('rolled'); else if (hSit !== 'stuck' && s.slip > 1.4) ende('slid');
  else if (hSit === 'land') { if (beide && s.coll < 0.03 && Math.abs(s.p) < 0.02) ende(s.pk > 1.35 * W ? 'hard' : s.slip > 0.5 ? 'slid' : 'ok'); }
  else if (hSit === 'lift') { HIN.hz = hk > 0.7 && !s.F[0] && !s.F[1] ? (HIN.hz || 0) + D : 0; if (HIN.hz > 1.2) ende('ok'); }
  else { HIN.hz = hk > 0.6 ? (HIN.hz || 0) + D : 0; if (HIN.hz > 1.2) ende(handO.trap === 'none' ? 'free' : 'free'); if (HIN.gerollt && beide && s.coll < 0.1) { HIN.gerollt = 0; if (handO.trap !== 'none') ende('saved'); } }
}
function schieb() { const c = $('#hebC i'), x = $('#hebX i'), H = $('#hebC').clientHeight, W = $('#hebX').clientWidth; if (!H) return; c.style.bottom = (4 + HIN.col * (H - 8 - c.offsetHeight)).toFixed(1) + 'px'; x.style.transform = `translateX(${(HIN.cyc * (W / 2 - 5 - x.offsetWidth / 2)).toFixed(1)}px)`; }
for (const [id, hoch] of [['#hebC', true], ['#hebX', false]]) {
  const e = $(id); let pid = null, g0 = 0, v0 = 0; const mv = ev => { const r = e.getBoundingClientRect(); if (hoch) HIN.col = clamp(v0 + (g0 - ev.clientY) / (r.height * 1.5), 0, 1); else HIN.cyc = clamp(v0 + (ev.clientX - g0) / (r.width * 0.55), -1, 1); schieb(); };
  e.addEventListener('pointerdown', ev => { pid = ev.pointerId; e.setPointerCapture(pid); g0 = hoch ? ev.clientY : ev.clientX; v0 = hoch ? HIN.col : HIN.cyc; ev.preventDefault(); }); e.addEventListener('pointermove', ev => { if (ev.pointerId === pid) mv(ev); }); const up = ev => { if (ev.pointerId === pid) pid = null; }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
}
$('#hebX').addEventListener('dblclick', () => { HIN.cyc = 0; schieb(); });
$('#handBtn').addEventListener('click', () => { if (S.hand) re('back'); else handOn(); }); $('#handX').addEventListener('click', () => re('back')); $('#againBtn').addEventListener('click', () => handOn());
$('#hSitSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { hSit = b.dataset.x; if (S.hand) handOn(); else syncUi(); } }); $('#helpBtn').addEventListener('change', e => { hilfe = e.target.checked; }); $('#slowBtn').addEventListener('change', e => { langsam = e.target.checked; });

const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function flyTable() {
  const R = FL; if (S.kind === 'tilt') return tr('Tips over at', Math.round(statCrit(envNow())(pivI())) + '°'); if (S.hand) return tr('Result', handOver ? endText(R) : 'in flight', handOver ? (['ok', 'saved', 'free'].includes(handOver) ? 'good' : 'bad') : '') + (handOver ? (hSit === 'stuck' ? tr('What held it', { none: 'nothing', ice: 'ice', tie: 'a tie-down', root: 'a tree root' }[handO.trap] + (handO.trap === 'none' ? '' : ', ' + seite(handO.side) + ' skid')) : '') + tr('Peak skid load', Math.round(R.pk * 100) + '% of weight') + tr('Largest roll angle', Math.round(R.rmax) + '°') : '');
  let h = tr('Result', endText(R), ['ok', 'saved', 'abort'].includes(R.end) || (R.end === 'free' && R.o.trap === 'none') ? 'good' : 'bad'); if (S.kind === 'land' || S.kind === 'lift') h += tr('Cyclic needed', needNow() > 1 ? 'more than there is' : Math.round(needNow() * 100) + '%', needNow() > 1 ? 'bad' : '') + tr('Steepest slope this way', Math.round(maxNow()) + '°'); if (S.kind === 'land' || S.kind === 'nose') h += tr('Peak skid load', Math.round(R.pk * 100) + '% of weight', R.pk > 1.15 ? 'bad' : ''); if (S.kind === 'roll' || S.kind === 'state') h += tr('Largest roll angle', Math.min(90, Math.round(R.rmax)) + '°') + tr('Critical angle at full thrust', Math.round(critAng(envNow(), pivI(), envNow().W)) + '°'); return h;
}
const windT = v => !v ? 'calm' : Math.abs(v) + ' kt from the ' + (v > 0 ? 'left' : 'right');
function syncUi() {
  curFlight(); const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))), H = !!S.hand, hang = ['land', 'lift', 'nose'].includes(S.kind); chOk();
  press('#kindPick [data-k]', 'k', H ? '' : S.kind === 'state' ? 'roll' : S.kind); press('#heliPick [data-k]', 'k', S.heli); press('#upPick [data-k]', 'k', S.up); press('#sidePick [data-k]', 'k', S.side); press('#trapPick [data-k]', 'k', S.trap); press('#camSeg [data-v]', 'v', S.view); press('#hSitSeg [data-x]', 'x', hSit); press('#chSeg [data-x]', 'x', flyCh);
  const A = H ? null : ACTN[S.kind], ap = $('#actPick'); $('#actBox').hidden = !A; if (A && ap._k !== S.kind) { ap._k = S.kind; ap.innerHTML = Object.entries(A).map(([r, [a, b]]) => `<button type="button" data-r="${r}">${a}<small>${b}</small></button>`).join(''); } press('#actPick [data-r]', 'r', S.act);
  $('#trapBox').hidden = H || S.kind !== 'roll'; $('#slBox').hidden = !hang; $('#sideBox').hidden = H || !['roll', 'state', 'tilt'].includes(S.kind); $('#wBox').hidden = S.kind === 'nose'; $('#dlBox').hidden = H || !(S.kind === 'roll' || S.kind === 'state' || S.act === 'overfix'); $$('#chSeg button').forEach(b => { b.hidden = !CHF[S.kind].includes(b.dataset.x); }); const ub = $$('#upPick button'); setTxt(ub[0], S.kind === 'nose' ? 'Nose uphill' : 'Right side uphill'); setTxt(ub[1], S.kind === 'nose' ? 'Tail uphill' : 'Left side uphill');
  const a = ART[S.heli], ms = $('#mSl'); ms.min = a.m0; ms.max = a.m1; ms.value = S.mass || a.m; setOut('#mOut', fmt(S.mass || a.m) + ' kg'); $('#slSl').value = S.slope; setOut('#slOut', S.slope + '°'); $('#wSl').value = S.wind; setOut('#wOut', windT(S.wind)); const zc = Math.round(S.zo * 100); $('#zoSl').value = zc; setOut('#zoOut', zc ? Math.abs(zc) + ' cm ' + seite(zc) : 'in the middle'); $('#dlSl').value = S.delay; setOut('#dlOut', S.delay.toFixed(1) + ' s');
  for (const [id, k] of SW) $(id).checked = !!S[k]; $('#helpBtn').checked = hilfe; $('#slowBtn').checked = langsam; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); if (!H) $('#tSl').max = flEnd().toFixed(2);
  $('#handBtn').textContent = H ? 'End the flight' : 'Take the controls'; setOut('#hudT', a.n + ' · ' + (H ? 'you fly' : { land: 'slope landing', nose: S.up > 0 ? 'nose uphill' : 'tail uphill', lift: 'slope lift-off', roll: 'lift-off', state: 'rolling', tilt: 'tilting table' }[S.kind])); setOut('#flyTbl', flyTable()); $('#flyCh').dataset.ch = flyCh; setOut('#chCap', H ? '' : CHC[flyCh] || '');
  if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
const setTxt = (e, t) => { if (e && e.textContent !== t) e.textContent = t; };
function buildInfo() { const e = envOf({ heli: 'r44' }), f = envOf({ heli: 'h125' }); $('#specs').innerHTML = [['Practical roll limit on a slope (FAA)', '5 to 8°'], ['Critical angle can be passed in', 'less than 2 s'], ['Static angle in this model, R44', Math.round(statCrit(e)(1)) + '°'], ['Static angle in this model, H125', Math.round(statCrit(f)(1)) + '°'], ['Hover height for sideward flight (Robinson)', '5 ft or more'], ['Rotor seen from above, R44', 'counter-clockwise'], ['Rotor seen from above, H125', 'clockwise']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k / Math.min(2, renderer.getPixelRatio()); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
let gr0 = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); const g = w + 'x' + h; if (g !== gr0 && FL && !tw) { gr0 = g; setCam(camPose(S.view)); lastAnchor = heliC(); } dirty = true; schieb(); drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
const hangY = (x, z) => { if (flach()) return 0; const L = laengs(); return hHang((L ? x : z) * S.up, L ? z : x); };
function render(now, dt) {
  if (ORT[S.site].visible !== true || BODU.uSite.value !== siteIx()) ortSync(); hangStep(); tischStep(); placeHeli(dt || 0); fallStep(); leuteStep();
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = heliC(); camera.position.lerpVectors(tw.p0.clone().add(a), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(a), c.t, e); camera.lookAt(controls.target); lastAnchor = a; if (u >= 1) tw = null; } else { followCam(); if (S.view !== 'pilot') controls.update(); }
  const cp = camera.position, gy = 0.45 + Math.max(0, hAt(cp.x, cp.z), hangY(cp.x, cp.z)); if (S.view !== 'pilot' && cp.y < gy) { cp.y = gy; camera.lookAt(controls.target); }
  const nr = S.view === 'pilot' ? 0.08 : clamp(cp.distanceTo(HP0) * 0.03, 0.1, 8); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(HP0, 34); sky.position.copy(cp); zeichenStep(); schilder(); windStep(now / 1000); CU.step(); renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.SLOPE_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else heliUpdate(); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 110) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } const ts = $('#tSl'); if (document.activeElement !== ts || S.play) ts.value = S.t; if (LES && LES.current >= 0) lesAfter(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
camera.up.set(0, 1, 0); setKind('land'); curFlight(); buildLessons(); buildInfo(); buildPractice(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz) { quizOff(); re(); } else if (n === 'lessons' && S.hand) re('back'); dirty = true; }, onLayout: resize });
if (LES.current < 0) { startAt(0); go('back', true); }
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
