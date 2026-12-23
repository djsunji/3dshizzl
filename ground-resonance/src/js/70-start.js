// Start: Ablauf abspielen, Ansagen, Kameras, Werte oben rechts, Menü «Try», selbst reagieren, hell/dunkel, Grösse, Bildschleife.
/* ---------- Ablauf und Ansagen ---------- */
let EV = [], evI = 0, callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
const ACTN = { none: ['Nothing', 'Everything stays as it is'], lift: ['Lift off', 'Into the hover'], down: ['Shut down', 'Throttle closed, collective down'], again: ['Lift off, touch again', 'Too early'], wait: ['Collective down only', 'Rotor speed stays'] };
const ENDM = {
  broken: R => ['red', 'Broken up', (R.tEnd - (R.M.touch || R.M.push || 0)).toFixed(1) + ' s after the ' + (R.M.touch ? 'touchdown' : 'shock')], calm: R => R.o.kind === 'free' ? null : ['green', R.tEnd > 12 ? 'Nothing builds up' : 'It dies out', R.a.starr ? 'No lead-lag, no resonance' : R.tEnd > 12 ? 'Not from this shock' : 'The dampers take the energy'], shaking: () => ['amber', 'Still shaking', 'It does not break, but it does not stop'],
  flown: () => ['green', 'Safe in the hover', 'The blades find their spacing'], stopped: () => ['green', 'Rotor slowed down', 'The energy is gone'] };
flHooks.push(() => {
  const R = FL, L = [], M = R.M, o = R.o, a = o.act, add = (t, ...m) => { if (t !== undefined && t !== null) L.push([t, ...m]); };
  if (S.kind === 'still') { EV = []; return; } if (o.kind === 'land') { add(0.1, 'blue', 'Touchdown', o.tilt > 0 ? (R.a.rad ? 'One wheel first' : 'One skid first') : 'Level'); }
  if (o.kind === 'stand') { add(0.1, 'blue', 'On the ground', 'Rotor at ' + Math.round(o.nr * 100) + '%'); add(M.push, 'blue', 'A shock from the side', ''); } if (o.kind === 'free') add(0.55, 'blue', 'One push', 'Rotor stopped');
  if (o.kind === 'runup') { add(0.1, 'blue', 'Run-up', 'Rotor speed rises'); add(M.full, 'blue', 'Rotor at 100%', ''); }
  if (!S.hand && R.tDet && ['broken', 'shaking', 'flown', 'stopped'].includes(R.end)) add(R.tDet, 'amber', 'It builds up', 'Ground resonance');
  if (R.tAct) add(R.tAct, a === 'lift' || a === 'down' ? 'green' : a === 'again' ? 'amber' : 'red', { lift: 'Lift off', down: 'Shut down', again: 'Lift off', wait: 'Collective down' }[a], { lift: 'Off the ground', down: 'Throttle closed, collective down', again: 'Off the ground', wait: 'Rotor speed stays high' }[a]); if (a === 'again') add(M.drop, 'red', 'Touches down again', 'The blades have not settled');
  if (R.end) { const m = ENDM[R.end](R); if (m) add(Math.max(0, R.tEnd - 0.02), ...m); } EV = L.sort((x, y) => x[0] - y[0]); setEv();
});
const setEv = () => { evI = EV.findIndex(e => e[0] >= S.t - 0.01); if (evI < 0) evI = EV.length; };
function flUpdate() { curFlight(); S.t = clamp(S.t, 0, flEnd()); S.h = stateAt(FL, S.t); }
function startAt(t) { curFlight(); S.t = clamp(t, 0, flEnd()); S.hold = 0; callT = 0; setEv(); flUpdate(); }
const t0Of = () => { curFlight(); const f = S.from; if (typeof f === 'string') return clamp(FL.tEnd + +f.slice(3), 0, flEnd()); return Math.min(f || 0, Math.max(0, FL.tEnd - 1)); };
function advance(dt) {
  if (S.kind === 'still') return; if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 4 && !S.ask && !S.hand) startAt(t0Of()); return; }
  S.hold = 0; S.t = Math.min(flEnd(), S.t + dt * S.rate); flUpdate(); while (evI < EV.length && EV[evI][0] <= S.t) { const e = EV[evI++]; if (!(S.ask && (e[1] === 'green' || e[1] === 'red'))) say(e[1], e[2], e[3], evI === EV.length ? 7000 : clamp(1600 / S.rate, 2600, 6000)); }
  if (S.ask && S.t >= S.ask.t) askNow(); if (S.hand && !S.over && S.t >= FL.tEnd - 0.03) handEnd();
}

/* ---------- Kameras ---------- */
const VIEWS = [['heli', 'Whole', 'Whole'], ['front', 'Front', 'Front'], ['top', 'Top', 'Top'], ['rotor', 'Ride with rotor', 'Ride'], ['head', 'Rotor head', 'Head'], ['gear', 'Landing gear', 'Gear']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches, FOV = 38, tanF = Math.tan(FOV * DEG / 2);
// Bezugspunkt der Kamera: steht am Boden und folgt nur der Höhe über Grund, damit das Schaukeln zu sehen ist
let ankY = 0; const ankerP = () => V(0, ankY, 0);
// Bild um den Platz der Werte oben rechts nach links rücken
function frame(c) {
  const hud = $('#hud'), hw = !phone() && hud && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth * 0.5 : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k * 0.4, fw = c.t.clone().sub(c.p).normalize(), rt = fw.cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(0, 0, 1); rt.normalize().multiplyScalar(hw / 2 * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
const FUSS = { h300: [0.35, 0.42, 0.55, 0.72], uh60: [1.6, 0.75, 1.0, 1.35], h125: [0.6, 0.5, 0.7, 1.0], r44: [0.5, 0.5, 0.7, 0.9] };
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), kA = clamp(as, 0.6, 1.5), a = AX(), R = a.R, an = ankerP(), hub = V(0, a.hub, 0).add(an), at = (t, d, r) => ({ t, p: t.clone().add(d.normalize().multiplyScalar(r / (tanF * kA))) });
  if (id === 'rotor') { const r = R * 1.27 / (tanF * clamp(as, 0.6, 1)), s = S.h.psi, up = V(Math.cos(s), 0, -a.dir * Math.sin(s)), n = V(0, 1, 0).transformDirection(NG.matrixWorld); return { t: HC.clone(), p: HC.clone().addScaledVector(n, r), up }; }
  if (id === 'head') { const s = GEO[S.heli].s; return at(hub.clone().add(V(s * 0.15, -s * 0.05, 0)), V(0.6, 0.66, 0.95), s * 1.6); }
  if (id === 'gear') { const f = FUSS[S.heli]; return at(V(f[0], f[1], f[2]).add(an), V(0.9, 0.2, 1), f[3]); }
  if (id === 'front') return frame(at(V(0, a.hub * 0.55, 0).add(an), V(1, 0.05, 0.1), Math.max(R * 0.7, a.hub * 0.88)));
  if (id === 'top') return frame(at(hub.clone().add(V(-0.12 * R, 0, 0)), V(-0.06, 1, 0), R * 1.12));
  return frame(at(V(-R * 0.14, a.hub * 0.55, 0).add(an), V(0.62, 0.3, 1), R * 1.02));
}
let tw = null, lastAnchor = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); if (c.up) camera.up.copy(c.up); else camera.up.set(0, 1, 0); camera.lookAt(c.t); camera.up.set(0, 1, 0); }
function go(id, instant) {
  const v0 = S.view, f = fest(id) || fest(v0); S.view = id; controls.enabled = !fest(id); flUpdate(); ankY = Math.max(0, S.h.y) * 0.75; placeAll(); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = ankerP();
  if (instant || f || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); if (!fest(id)) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(lastAnchor), t0: controls.target.clone().sub(lastAnchor), s: performance.now(), d: 1000 }; dirty = true;
}
function followCam() { if (fest(S.view)) { setCam(camPose(S.view)); return; } const an = ankerP(); if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; camera.position.add(d); controls.target.add(d); }

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const bar = (n, u, cls, t) => `<div class="tq ${cls || ''}"><span>${n}</span><i><u style="width:${(clamp(u, 0, 1) * 100).toFixed(1)}%"></u></i><b>${t}</b></div>`;
const sekT = () => S.t.toFixed(1) + ' s';
function hudHtml() {
  const h = S.h, R = FL, a = AX(), W = R.e.W, F = Math.hypot(h.hx, h.hz) / W, z = zNow(), i = Math.min(R.n - 1, Math.round(S.t / R.dt)), roll = R.amp[i]; if (S.kind === 'still') return '';
  let t = row('Time', sekT()) + row('Rocking', '±' + Math.min(roll, 45).toFixed(1) + '°', roll > 1.4 && S.t > (R.M.touch || 0) + 0.5 && h.fase !== 'hover' && h.y < 0.2 ? 'bad' : 'ok'); if (!a.starr && S.kind !== 'free') t += row('Largest blade swing', z.toFixed(1) + '°', z > 5 ? 'bad' : 'ok');
  if (S.kind === 'free') return '<table>' + t + '</table>'; return '<table>' + t + '</table><div class="tqs">' + bar('Rotor', h.nr / 1.1, 'co', Math.round(h.nr * 100) + '%') + bar('Coll', h.co, 'co', Math.round(h.co * 100) + '%') + (a.starr ? '' : bar('Shake', F / 1.5, F > 0.7 ? 'off' : F > 0.3 ? 'hi' : '', Math.round(F * 100) + '%')) + '</div>';
}
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Try» ---------- */
const KINDS = { land: ['Touchdown', 'One side first'], stand: ['Shock on the ground', 'Rotor turning'], runup: ['Run-up', 'From 0 to 100%'], free: ['One push', 'Rotor stopped'] };
const FAULTN = { ok: ['All good', 'As it should be'], worn: ['Gear worn', 'Dampers at 60%'], gear: ['Gear bad', 'Struts stuck'], lag: ['Blade dampers bad', 'Gear good'], one: ['One blade damper', 'And bad gear'], both: ['Both bad', 'The worst case'] };
const knopf = (id, L, f) => { $(id).innerHTML = L.map(([k, a, b]) => `<button type="button" data-k="${k}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) f(b.dataset.k); }); };
const re = v => { handOff(); FL_KEY = ''; curFlight(); startAt(t0Of()); S.play = true; go(v || S.view); syncUi(); };
function setKind(o) { handOff(); const f = o.fault || SDEF.fault; Object.assign(S, SDEF, o); faultSet(f); S.play = true; }
const TRYV = { act: 'none', from: 0 };
knopf('#heliPick', KEYS_A.map(k => [k, ART[k].n, { h300: '3 blades, hinges, skids', uh60: '4 blades, hinges, wheels', h125: '3 blades, elastic, skids', r44: '2 blades, teetering, skids' }[k]]), k => { S.heli = k; re(); go(S.view, true); });
knopf('#faultPick', Object.entries(FAULTN).map(([k, v]) => [k, ...v]), k => { faultSet(k); re(); });
knopf('#kindPick', Object.entries(KINDS).map(([k, v]) => [k, ...v]), k => { S.kind = k; S.from = 0; S.soft = false; if (k === 'land') S.nr = Math.max(S.nr, 0.95); re(); });
knopf('#actPick', Object.entries(ACTN).map(([k, v]) => [k, ...v]), k => { S.act = k; re(); });
const CHN = { rock: 'Rocking', lag: 'Lead-lag', trace: 'CG path', freq: 'Frequency', grow: 'Growth', trig: 'Shock size', map: 'Dampers', load: 'Legs' }, CHC = { freq: 'Tap the diagram to set the rotor speed.', grow: 'Tap the diagram to set the rotor speed. Valid for small movements.', map: 'Tap the diagram to set both dampers. Valid for small movements.', trig: 'The further the blades are displaced, the less their dampers can hold them.', trace: 'The last 1.6 seconds, real size.', load: 'Zero means: this leg carries nothing.' };
let tryCh = 'rock';
$('#chSeg').innerHTML = Object.entries(CHN).map(([k, n]) => `<button type="button" data-x="${k}">${n}</button>`).join(''); $('#chSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { tryCh = b.dataset.x; syncUi(); } });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); if (S.hand) handOff(); S.from = 0; curFlight(); startAt(0); S.play = true; syncUi(); });
sl('#lagSl', v => { S.fault = 'own'; S.one = false; S.lag = v / 100; }); sl('#gearSl', v => { S.fault = 'own'; S.one = false; S.gear = v / 100; }); sl('#vsSl', v => { S.vs = v; }); sl('#tiSl', v => { S.tilt = v; }); sl('#nrSl', v => { S.nr = v / 100; }); sl('#dlSl', v => { S.delay = v; });
const SW = [['#gapBtn', 'gaps'], ['#cgBtn', 'cg'], ['#forceBtn', 'force'], ['#loadBtn', 'loads']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.ask && S.ask.on) return; S.play = !S.play; if (S.play && S.t >= flEnd() - 0.02) startAt(t0Of()); syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
const RATES = [0.05, 0.1, 0.25, 0.5, 1], rateT = r => r >= 1 ? 'Real' : '1:' + Math.round(1 / r); $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.play = false; S.t = +e.target.value; S.hold = 0; callT = 0; flUpdate(); setEv(); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); }
  if (!S.hand || S.over || e.ctrlKey || e.metaKey) return; if (e.key === 'l' || e.key === 'L') { handAct('lift'); e.preventDefault(); e.stopPropagation(); } if (e.key === 'd' || e.key === 'D') { handAct('down'); e.preventDefault(); e.stopPropagation(); }
}, true);

/* ---------- Selbst reagieren: zufälliger Fall, der Knopf wirkt genau in dem Augenblick, in dem er gedrückt wird ---------- */
// ok: was richtig ist (lift, down oder none)
const FAELLE = [{ kind: 'land', fault: 'gear', ok: 'lift' }, { kind: 'land', fault: 'gear', side: -1, ok: 'lift' }, { kind: 'land', fault: 'one', ok: 'lift' }, { kind: 'stand', fault: 'both', nr: 0.85, ok: 'down' }, { kind: 'stand', fault: 'both', nr: 0.88, side: -1, ok: 'down' }, { kind: 'land', fault: 'ok', ok: 'none' }, { kind: 'land', fault: 'worn', side: -1, ok: 'none' }, { kind: 'land', heli: 'uh60', fault: 'one', ok: 'lift' }];
let HAND = null, handL = -1;
function handOn(n) { let i = n === undefined ? (Math.random() * FAELLE.length) | 0 : n; if (n === undefined && i === handL) i = (i + 1) % FAELLE.length; handL = i; const f = FAELLE[i], q = Object.assign({}, f); delete q.ok; quizOff(); setKind(Object.assign({ rate: 0.5, view: 'heli' }, q, { mark: false })); S.hand = true; S.over = false; HAND = { ok: f.ok, did: null, i }; document.body.classList.add('hand-on'); $('#pads').classList.remove('over'); FL_KEY = ''; curFlight(); startAt(0); go('heli', true); syncUi(); say('blue', 'Your turn', 'Rotor speed ' + Math.round(S.nr * 100) + '%. Lift off, shut down or nothing?', 5000); }
function handAct(a) { if (!S.hand || S.over || HAND.did) return; HAND.did = a; HAND.t = S.t; S.act = a; S.at = S.t; const t = S.t; curFlight(); S.t = Math.min(t, flEnd()); setEv(); flUpdate(); S.play = true; syncUi(); }
function handEnd() {
  S.over = true; S.mark = true; const R = FL, h = HAND, gut = ['flown', 'stopped', 'calm'].includes(R.end), kr = R.o.kind === 'stand' ? 'The rotor was too slow to fly.' : 'Rotor speed was normal.', w = h.ok === 'none' ? (h.did ? ['amber', 'Nothing was wrong', 'The rocking would have died out'] : ['green', 'Right: nothing to do', 'The rocking dies out']) : gut && h.did === h.ok ? ['green', h.ok === 'lift' ? 'Saved: lifted off' : 'Saved: shut down', kr] : gut ? ['amber', 'It held, with luck', h.ok === 'lift' ? 'Lifting off is the right action here' : 'Shutting down is the right action here'] : ['red', h.did === h.ok ? 'Right, but too late' : h.did ? 'The wrong reaction' : 'No reaction', h.ok === 'lift' ? 'Lift off as soon as it builds up' : 'Too slow to fly: shut down at once'];
  say(...w, 14000); evI = EV.length; $('#pads').classList.add('over'); syncUi();
}
function handOff() { if (!S.hand) return; S.hand = false; S.over = false; HAND = null; S.at = undefined; S.act = 'none'; S.mark = true; FL_KEY = ''; callT = 0; document.body.classList.remove('hand-on'); $('#pads').classList.remove('over'); }
$('#handBtn').addEventListener('click', () => { if (S.hand) re(); else handOn(); }); $('#handX').addEventListener('click', () => re()); $('#againBtn').addEventListener('click', () => handOn()); $('#liftBtn').addEventListener('click', () => handAct('lift')); $('#downBtn').addEventListener('click', () => handAct('down'));

const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function tryTable() {
  if (S.hand && !S.over) return tr('Result', 'still open'); const R = FL, a = AX(), g = S.kind === 'free' ? null : grow(dampOpt(), S.kind === 'runup' ? 1 : S.nr); let h = tr('Result', endText(R), ['broken', 'shaking'].includes(R.end) ? 'bad' : 'good'); if (R.end === 'broken') h += tr('From the shock to the break-up', (R.tEnd - (R.M.touch || R.M.push || 0)).toFixed(1) + ' s');
  h += tr('Rocking frequency on the gear', hz(bodyF(dampOpt())[0])); if (!a.starr) h += tr('Slow whirl at this rotor speed', hz(lagF(a, S.kind === 'runup' ? 1 : S.nr)[0])); if (g !== null) h += tr('Small movements', g > 0.02 ? 'double in ' + (Math.LN2 / g).toFixed(1) + ' s' : 'die out', g > 0.02 ? 'bad' : 'good'); return h + tr('Energy in the rotor at 100%', energieT(rotE(a)));
}
function syncUi() {
  curFlight(); const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))), H = !!S.hand, geheim = H && !S.over; if (!S.h) flUpdate();
  press('#heliPick [data-k]', 'k', S.heli); press('#faultPick [data-k]', 'k', geheim ? '' : S.fault); press('#kindPick [data-k]', 'k', S.kind); press('#actPick [data-k]', 'k', geheim ? '' : S.act); press('#camSeg [data-v]', 'v', S.view); press('#chSeg [data-x]', 'x', tryCh);
  $('#dampBox').hidden = geheim; $('#tdBox').hidden = S.kind !== 'land'; $('#nrBox').hidden = S.kind === 'runup' || S.kind === 'free' || S.kind === 'land'; $('#actBox').hidden = H || S.kind === 'free'; $('#dlBox').hidden = S.act === 'none'; if (geheim && !['rock', 'lag', 'trace'].includes(tryCh)) tryCh = 'rock'; $$('#chSeg button').forEach(b => { b.hidden = geheim && !['rock', 'lag', 'trace'].includes(b.dataset.x); });
  $('#lagSl').value = S.lag * 100; setOut('#lagOut', S.one ? 'one failed' : Math.round(S.lag * 100) + '%'); $('#gearSl').value = S.gear * 100; setOut('#gearOut', Math.round(S.gear * 100) + '%'); $('#vsSl').value = S.vs; setOut('#vsOut', S.vs.toFixed(1) + ' m/s (' + fmt(Math.round(S.vs / FTM * 6) * 10) + ' ft/min)'); $('#tiSl').value = S.tilt; setOut('#tiOut', S.tilt ? S.tilt + '° bank' : 'level'); $('#nrSl').value = S.nr * 100; setOut('#nrOut', Math.round(S.nr * 100) + '%'); $('#dlSl').value = S.delay; setOut('#dlOut', S.delay.toFixed(1) + ' s');
  for (const [id, k] of SW) $(id).checked = !!S[k]; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', rateT(S.rate)); $('#timebar').hidden = S.kind === 'still'; $('#timebar').style.display = S.kind === 'still' ? 'none' : ''; $('#tSl').max = flEnd().toFixed(2); $('#tSl').disabled = geheim;
  $('#handBtn').textContent = H ? 'End' : 'React yourself'; setOut('#hudT', AX().n); document.body.classList.toggle('still-on', S.kind === 'still'); setOut('#tryTbl', tryTable()); $('#tryCh').dataset.ch = tryCh; setOut('#chCap', CHC[tryCh] || '');
  const L = []; if (S.rate < 1 && S.kind !== 'still') L.push('Slow motion ' + rateT(S.rate)); if (S.kind !== 'still' && !fest(S.view) && S.view !== 'top') L.push('Rocking drawn ×' + GROSS); setOut('#legend', L.map(x => `<span>${x}</span>`).join('')); $('#legend').hidden = !L.length; if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() { const o = { heli: 'h300' }, a = ART.h300, u = ART.uh60; $('#specs').innerHTML = [['Blade spacing, 3 and 4 blades', '120° and 90°'], ['Rotor of the 300C', lagF(a, 1)[2].toFixed(1) + ' Hz'], ['Lead-lag of its blades', lagF(a, 1)[1].toFixed(1) + ' Hz'], ['Slow whirl', lagF(a, 1)[0].toFixed(1) + ' Hz'], ['Energy in the rotor, 300C', energieT(rotE(a))], ['Energy in the rotor, UH-60', energieT(rotE(u))], ['Not affected', 'two-blade teetering rotors']].map(([x, y]) => `<li><b>${y}</b><span>${x}</span></li>`).join(''); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k / Math.min(2, renderer.getPixelRatio()); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
let gr0 = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); const g = w + 'x' + h; if (g !== gr0 && FL && !tw) { gr0 = g; setCam(camPose(S.view)); lastAnchor = ankerP(); } dirty = true; drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  const zy = Math.max(0, S.h.y) * 0.75; ankY += (zy - ankY) * (dt ? Math.min(1, dt * 5) : 1); placeAll(); controls.minDistance = 0.7; controls.maxDistance = 120;
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = ankerP(); camera.position.lerpVectors(tw.p0.clone().add(a), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(a), c.t, e); camera.lookAt(controls.target); lastAnchor = a; if (u >= 1) tw = null; } else { followCam(); if (!fest(S.view)) controls.update(); }
  const cp = camera.position; if (!fest(S.view) && cp.y < 0.25) { cp.y = 0.25; camera.lookAt(controls.target); }
  const nr = clamp(cp.distanceTo(controls.target) * 0.05, 0.05, 1); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(V(0, 1, 0), AX().R * 2.2); sky.position.copy(cp); windStep(now / 1000); CU.step(); schilder(); renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.GRES_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.06); last = now; if (S.play) advance(dt); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 110) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } const ts = $('#tSl'); if (document.activeElement !== ts || S.play) ts.value = S.t; if (LES && LES.current >= 0) lesAfter(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
camera.up.set(0, 1, 0); setKind({}); curFlight(); flUpdate(); ortSync(); buildLessons(); buildInfo(); buildPractice(); applyTheme();
let tabJetzt = 'lessons';
Rahmen.init({ onTab: n => { if (n === tabJetzt) return; tabJetzt = n; if (n === 'practice') { if (!S.quiz) newQuestion(); } else { const q = !!S.quiz; if (q) quizOff(); if (n === 'lessons') { if (LES && LES.current >= 0) setupLesson(LES.current); else re('heli'); } else if (n === 'try') { S.act = 'none'; S.halt = false; if (S.kind === 'still') S.kind = 'land'; S.soft = false; S.from = 0; S.mark = true; re(fest(S.view) || q ? 'heli' : S.view); } } dirty = true; }, onLayout: resize });
if (LES.current < 0) { startAt(0); go('heli', true); }
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
