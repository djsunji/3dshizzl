// Start: Ablauf abspielen, Ansagen, Beschriftungen, Kameras, Werte oben rechts, Menüs, hell/dunkel, Grösse, Bildschleife.

/* ---------- Ablauf und Ansagen ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4500); }
function eventList() {
  if (S.mode === 'solo') return SOLO[S.occ].map(([t, b, c, k]) => ({ t: t || 0.05, k, s: c || Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'), b }));
  if (S.mode === 'handle') return [{ t: 1, k: 'red', s: 'Captain', b: 'Collapses' }].concat(TASKS.filter(q => hSt(q.k) !== undefined).map(q => { const [s, b, k] = TSAY[q.k]; return { t: hSt(q.k), k, s: q.k === 'ctl' ? 'Co-pilot' : s, b }; }));
  if (S.mode === 'cube') return []; return FL.E.map(e => ({ t: e.t, k: e.c, s: e.who, b: e.tx }));
}
function events() { let l = null; for (const e of eventList()) if (e.t > S.evT && e.t <= S.t && (!l || e.t >= l.t)) l = e; if (l) say(l.k, l.s, l.b); S.evT = S.t; }
function advance(dt) {
  if (S.mode === 'cube') return;
  if (S.t >= flEnd() - 0.01) { if (S.mode === 'catch') { caEnd(); S.play = false; syncUi(); return; } S.hold = (S.hold || 0) + dt; if (S.hold > 3) { startAt(...S.from); go(S.view); } return; }
  S.hold = 0; S.t += dt * S.rate; acUpdate(); events();
}

/* ---------- Beschriftungen im Bild ---------- */
const headPt = i => headAt(i ? FOP : CAP).clone(), seatLbl = i => inCab(S.view) && S.view !== 'pilot' && !S.quiz && !(i === 0 && CS.cap), inFlight = () => S.mode === 'flight' || S.mode === 'catch';
label('Pilot flying', '', COWN, () => headPt(IDX()), () => inFlight() && seatLbl(IDX()), 1); label('Pilot monitoring', '', '#2563c9', () => headPt(1 - IDX()), () => inFlight() && seatLbl(1 - IDX()), 1);
label('Captain', '', COWN, () => headPt(0), () => !inFlight() && inCab(S.view) && S.view !== 'pilot' && !S.quiz && !(CS.cap && CS.cap.X > 6.2), 1); label('Co-pilot', '', '#2563c9', () => headPt(1), () => !inFlight() && seatLbl(1), 1);
label('Cabin crew', '', '#0f8a6a', () => headAt(CCP).clone(), () => !!CS.cc && CCP.visible && inCab(S.view) && S.view !== 'pilot' && !S.quiz && CS.cc.X < 6, 1);
label('Priority light', '', COK, () => cabPt(1.86, 4.42, (CS.prio ? 1 : -1) * SZ), () => CS.prio !== null && S.view === 'pilot' && !S.quiz, 2);
const outOn = () => !orb(S.view) && !S.quiz;
label('A321neo', '', COWN, () => OWN.position.clone().add(V(0, 0.02 * OWN.scale.x * 0.6, 0)), () => outOn() && S.view === 'side', 1);
const ALTL = tubes(2); ALTL.renderOrder = 6; scene.add(ALTL); { const L = [[4000, '#5aa9ff'], [5000, '#f59e0b']].map(([h, c]) => ({ p: Array.from({ length: 90 }, (_, i) => V(-3 - i * 0.1, Y(h), 0)), c, a: 0.9, dash: 60 })); tubeGeo(L, ALTL.geometry); }
const altOn = () => outOn() && S.mode === 'flight' && FL.o.ph === 'clb' && S.view === 'side'; for (const [h, c] of [[4000, '#5aa9ff'], [5000, '#f59e0b']]) label(fmt(h) + ' ft', '', c, () => V(h === 4000 ? -4.2 : -8.6, Y(h), 0), altOn, 2);

/* ---------- Kameras ---------- */
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches, apos = () => V(S.ac.x, Y(S.ac.ft), S.ac.z);
// Ausschnitt der Seitenansicht: vom Ausfall bis zum Ende des Geschehens, beim gesunden Flug ein Fenster um das Flugzeug
function box() {
  const a = S.ac, P = FL.P; if (!inFlight() || FL.o.ph === 'crz') return { x: a.x - 0.2, z: a.z, y: Y(a.ft), r: 0.75 }; let t0 = S.t - 9, t1 = S.t + 22;
  if (P.evt !== undefined && S.mode === 'flight') { const e = P.ground ?? P.stopped ?? P.over ?? P.lift ?? (P.take === undefined ? FL.end : P.take + (FL.o.ph === 'clb' ? 40 : 16)); t0 = P.evt - 5; t1 = Math.min(FL.end, Math.max(e + 2, P.evt + 18)); }
  const p = at(FL, clamp(t0, 0, FL.end)), q = at(FL, clamp(t1, 0, FL.end)), L = FL.S.filter((r, i) => i % 8 === 0 && r.t >= t0 && r.t <= t1), X = [p.x, q.x, a.x], F = [p.ft, q.ft, a.ft, ...L.map(r => r.ft)], lo = Math.min(...X), hi = Math.max(...X), f0 = Math.min(...F), f1 = Math.max(...F); return { x: (lo + hi) / 2, z: a.z * 0.5, y: Y((f0 + f1) / 2), r: Math.max((hi - lo) * 0.54, Y(f1 - f0) * 1.1, 0.4) };
}
function anchor(v) { if (v === 'side') { const b = box(); return V(b.x, b.y, b.z); } return apos(); }
// Die Karte rechts und die Anzeige links verdecken einen Teil: das Bild rückt in die freie Fläche
function frameC(c) {
  const w = stage.clientWidth, h = stage.clientHeight, ph = phone(), hud = $('#hud'), hw = !ph && hud && hud.offsetParent ? hud.offsetWidth + 16 : 0, k = c.p.distanceTo(c.t) * PX.k, dx = ph ? 0 : ((S.inst && !S.quiz ? 200 : 0) - hw) * 0.4, dy = S.quiz ? 0 : h * (ph ? 0.1 : 0.07), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)).normalize();
  const uu = rt.clone().cross(fw), sh = rt.multiplyScalar(-dx * k).addScaledVector(uu, dy * k); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
const camPose = id => frameC(camPose0(id));
function camPose0(id) {
  const as = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.15 : 1, 1.25 / as), a = S.ac, t = anchor(id);
  if (id === 'side') { const r = box().r * f; return { t, p: V(t.x + r * 0.1, t.y + r * 0.2, t.z - r * 2.1) }; }
  const d = dirT(a.trk), n = dirT(a.trk + 90), b = 0.13 * f; return { t: t.clone().add(V(d.x * 0.02, 0.001, d.z * 0.02)), p: t.clone().add(V(-d.x * b + n.x * b * 0.5, 0.036 * f, -d.z * b + n.z * b * 0.5)) };
}
let tw = null, lastAnchor = null, lastTrk = 0, lastR = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const boxR = v => (v === 'side' ? box().r : 1);
function go(id, instant) {
  if ((id === 'cube') !== (S.mode === 'cube')) id = S.mode === 'cube' ? 'cube' : 'crew'; const was = S.view; S.view = id; CO.az = CO.el = 0; CO.k = 1; controls.enabled = !orb(id); drawInst(); if (!orb(id)) outCam();
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); $('#camSeg').hidden = id === 'cube'; $('#camSeg [data-v="cube"]').hidden = true; showBtn(id); if (LES) LES.refresh(); camera.up.set(0, 1, 0);
  if (orb(id)) { tw = null; visibility(); changed(); return; }
  const c = camPose(id); lastAnchor = anchor(id); lastTrk = S.ac.trk; lastR = boxR(id);
  if (instant || orb(was) || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; visibility(); changed(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 }; visibility(); changed();
}
function followCam() {
  const an = anchor(S.view);
  if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastTrk = S.ac.trk; lastR = boxR(S.view); return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 1.6) { go(S.view); return; } camera.position.add(d); controls.target.add(d);
  if (S.view === 'chase') { const dh = w180(S.ac.trk - lastTrk) * DEG; lastTrk = S.ac.trk; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); }
  const r = boxR(S.view), k = r / (lastR || r); lastR = r; if (Math.abs(k - 1) > 1e-6) camera.position.sub(controls.target).multiplyScalar(k).add(controls.target);   // Ausschnitt wächst mit, der gewählte Zoom bleibt
}
const cubeCam = new T.PerspectiveCamera(36, 1, 0.1, 200);
function placeCubeCam() { const as = Math.max(0.45, camera.aspect), d = 27 * Math.max(1, 1.25 / as) * CO.k, az = 0.62 + CO.az, el = clamp(0.5 + -CO.el, -0.1, 1.4), t = V(0, 0.6, 0), hw = phone() ? 0 : 0.09; cubeCam.aspect = camera.aspect; cubeCam.position.set(Math.sin(az) * Math.cos(el) * d, t.y + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d); cubeCam.lookAt(t); const w = stage.clientWidth, h = stage.clientHeight; cubeCam.setViewOffset(w, h, w * hw, phone() ? -h * 0.04 : 0, w, h); cubeCam.updateProjectionMatrix(); }

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), nam = (n, s) => (s ? `<span class="w">${n}</span><span class="s">${s}</span>` : n);
const row = (n, a, cls, s) => `<tr><td>${nam(n, s)}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const accT = r => (r.per9 < 10 ? r.per9.toFixed(1) : fmt(r.per9));
function hudHtml() {
  const a = S.ac, agl = a.ft - THR_FT;
  if (S.mode === 'cube') { const r = risk(S.rp, S.rl, 6, S.rf, S.crew); return row('Failures', '1,000') + (S.crew === 1 ? '' : row('In critical phases', fmt(r.crit), 0, 'Critical')) + row('Accidents', S.crew === 1 ? '1,000' : r.acc < 1 ? r.acc.toFixed(1) : fmt(r.acc), 'bad') + row('Per 1,000 million h', accT(r), r.per9 > 1.25 ? 'bad' : 'ok', 'Per 10⁹ h'); }
  if (S.mode === 'solo') { const u = clamp(S.t - SOLO_EV, 0, unatt(S.occ)), go_ = S.t >= SOLO_EV && S.t < SOLO_BACK[S.occ]; return row(S.occ === 'alone' ? 'Time, UTC' : 'Time', S.occ === 'alone' ? clock(S.t) : Math.round(S.t) + ' s') + row('Autopilot', 'on') + row('Fit pilot in the seat', go_ ? 'none' : S.t < SOLO_EV ? 'co-pilot' : 'captain', go_ ? 'bad' : 'ok', 'Fit pilot') + row('Without a pilot', secs(u), u > 0 ? 'bad' : 'ok', 'No pilot'); }
  if (S.mode === 'handle') return row('Altitude', fmt(Math.round(a.ft / 10) * 10) + ' ft', a.ft < 34700 ? 'bad' : 'ok') + row('Bank', Math.round(Math.abs(a.bank)) + '°', Math.abs(a.bank) > 5 ? 'bad' : 'ok') + row('Autopilot', a.ap ? 'on' : 'off', a.ap ? 'ok' : 'bad') + row('In control', CS.ctl === 1 ? 'co-pilot' : 'nobody', CS.ctl === 1 ? 'ok' : 'bad') + row('Captain', CS.sec > 0.95 ? 'secured' : 'on the controls', CS.sec > 0.95 ? 'ok' : 'bad');
  const crz = FL.o.ph === 'crz', hide = S.mode === 'catch' && !S.seen, dead = a.sick && a.ctl === 'pf', e = FL.P.evt; let h = crz ? row('Altitude', '35,000 ft') + row('Autopilot', 'on') : (FL.o.ph === 'clb' ? row('Altitude', fmt(Math.round(a.ft / 10) * 10) + ' ft', a.ft > MAA + 200 ? 'bad' : 'ok') : row('Height', fmt(Math.max(0, agl < 200 ? Math.round(agl) : Math.round(agl / 10) * 10)) + ' ft')) + row('Speed', Math.round(a.kt) + ' kt') + row(a.vs < -50 ? 'Sink rate' : 'Climb', fmt(Math.abs(Math.round(a.vs / 50) * 50)) + ' ft/min', a.vs < -1100 ? 'bad' : 'ok', a.vs < -50 ? 'Sink' : 'Climb') + row('Bank', Math.round(Math.abs(a.bank)) + '°', Math.abs(a.bank) > 9 && FL.o.ph === 'app' && !a.ap && agl < 2000 ? 'bad' : 'ok');
  if (hide) return h; h += row('In control', dead ? 'nobody' : a.ctl === 'pm' ? 'co-pilot' : 'captain', dead ? 'bad' : 'ok', 'Control'); if (e !== undefined && S.t >= e) h += row('Since the event', Math.round((FL.P.take !== undefined ? Math.min(S.t, FL.P.take) : S.t) - e) + ' s', dead ? 'bad' : 'ok', 'Noticed'); return h;
}
function hudTitle() { if (S.mode === 'cube') return 'Risk'; if (S.mode === 'solo') return S.occ === 'alone' ? 'Alone in the cockpit' : 'Two persons'; if (S.mode === 'handle') return 'Cruise'; const p = { to: 'Take-off', clb: 'Climb', crz: 'Cruise', app: S.ac.ph === 'ga' ? 'Go-around' : S.ac.ph === 'land' ? 'Landing' : 'Approach' }[FL.o.ph]; return p; }
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz && S.mode !== 'cube' ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k !== key) { callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; } }
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

/* ---------- Menü «Detect» ---------- */
const KD = [['freeze', 'Subtle', 'eyes open, no reaction'], ['collapse', 'Collapse', 'falls onto the controls'], ['seizure', 'Seizure', 'cramps, kicks the rudder'], ['none', 'Healthy', 'for comparison']], RC = [['sop', 'Standard calls', 'and the two-call rule'], ['dev', 'Only deviations', 'speaks when it goes wrong'], ['late', 'Notices late', 'you set the time'], ['never', 'Never notices', 'shows what follows']];
const btns = (id, L) => { $(id).innerHTML = L.map(([k, n, s]) => `<button type="button" data-v="${k}">${n}<small>${s}</small></button>`).join(''); }; btns('#kdBtns', KD); btns('#rcBtns', RC);
const ATR = { app: [100, 1400, 10], to: [40, 145, 1], clb: [2600, 3900, 20], crz: [10, 60, 1] }, atVal = u => { const [a, b, s] = ATR[S.ph]; return Math.round((a + (b - a) * u / 20) / s) * s; }, atPos = () => { const [a, b] = ATR[S.ph]; return (S.at - a) / (b - a) * 20; }, AT0 = { app: 1150, to: 70, clb: 2700, crz: 20 };
const on = (sel, f) => $$(sel).forEach(b => b.addEventListener('click', () => { f(b.dataset.v); S.play = true; syncUi(); }));
const reFlight = () => { catchOff(); S.mode = 'flight'; startAt(...(S.kind === 'none' ? ['go', 0] : ['evt', -4])); go(S.view === 'cube' ? 'crew' : S.view); };
on('#phSeg [data-v]', v => { S.ph = v; S.at = AT0[v]; reFlight(); }); on('#kdBtns [data-v]', v => { S.kind = v; reFlight(); }); on('#rcBtns [data-v]', v => { S.react = v; reFlight(); });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); S.play = true; syncUi(); }); sl('#atSl', v => { S.at = atVal(v); reFlight(); }); sl('#dlSl', v => { S.delay = v; reFlight(); });
const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function flTable() { $('#flBox').hidden = S.mode === 'catch' && !S.seen; $('#flCh').hidden = FL.o.ph === 'crz'; if (S.mode !== 'flight') return; const r = result(FL), P = FL.P, no = FL.o.kind === 'none'; let h = ''; if (!no) { h += tr('Noticed and taken over', r.det === null ? 'never' : 'after ' + r.det.toFixed(1) + ' s', r.det === null || r.det > 20 ? 'n' : 'y'); if (FL.o.ph === 'app') h += tr('Highest sink rate', fmt(Math.round(r.sink / 50) * 50) + ' ft/min', r.sink > 1100 ? 'n' : 'y') + tr('Lowest height', P.gKind === 'crash' ? 'ground' : P.ground !== undefined ? 'on the runway' : fmt(Math.round(r.min / 10) * 10) + ' ft', P.gKind === 'crash' ? 'n' : ''); if (FL.o.ph === 'clb') h += tr('Highest altitude', fmt(Math.round(r.max / 10) * 10) + ' ft', r.max > MAA + 200 ? 'n' : 'y'); if (FL.o.ph === 'to' && P.take !== undefined) h += tr('Speed at takeover', Math.round(at(FL, P.take).kt) + ' kt, V1 is ' + V1); } setOut('#flTbl', h + tr('Outcome', r.tx, r.bad ? 'n' : 'y')); }

/* ---------- Menü «Alone» und «Risk» ---------- */
on('#soSeg [data-v]', v => openSolo(v));
function openSolo(v) { quizOff(); catchOff(); Object.assign(S, DEF, { mode: 'solo', occ: v, rate: v === 'alone' ? 20 : 5 }); startAt('go', 0); go('door'); syncUi(); }
function soloUi() {
  if (S.mode !== 'solo') return; const L = SOLO[S.occ], cur = soloAt(S.occ, S.t); if ($('#soEv')._o !== S.occ) { $('#soEv')._o = S.occ; $('#soEv').innerHTML = L.map((e, i) => `<button type="button" class="ev" data-i="${i}"><span>${Math.floor(e[0] / 60)}:${String(e[0] % 60).padStart(2, '0')}</span><b>${e[1]}</b>${e[2] ? `<small>${e[2]} UTC</small>` : ''}</button>`).join(''); $$('#soEv .ev').forEach(b => b.addEventListener('click', () => { startAt('go', Math.max(0, SOLO[S.occ][+b.dataset.i][0] - 0.3)); S.rate = Math.min(S.rate, 5); S.play = true; syncUi(); })); }
  $$('#soEv .ev').forEach((b, i) => b.classList.toggle('now', L[i] === cur)); setOut('#soTbl', tr('Without a fit pilot, alone', secs(unatt('alone')), 'n') + tr('With a second person', secs(unatt('two')), 'y'));
}
sl('#rpSl', v => { S.rp = v; }); sl('#rlSl', v => { S.rl = v; }); sl('#rfSl', v => { S.rf = v; }); on('#rcSeg [data-v]', v => { S.crew = +v; });
function openRisk() { Object.assign(S, DEF, { mode: 'cube' }); startAt('go', 0); go('cube'); syncUi(); }
function riskUi() { if (S.mode !== 'cube') return; const r = risk(S.rp, S.rl, 6, S.rf, S.crew); setOut('#rkTbl', tr('One failure in', fmt(Math.round(r.every / 1000) * 1000) + ' h') + tr('In the critical phases', S.crew === 1 ? 'every phase counts' : '1 in ' + Math.round(1 / r.share)) + tr('Accidents per 1,000 million h', accT(r), r.per9 > 1.25 ? 'n' : 'y') + tr('Target of 1 reached', r.per9 <= 1.25 ? 'yes' : 'no', r.per9 <= 1.25 ? 'y' : 'n')); }

/* ---------- Zeitleiste, Tasten, Abgleich ---------- */
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
const rates = () => (S.mode === 'solo' ? [1, 5, 20, 60] : [0.5, 1, 2, 4]);
function togglePlay() { if (S.mode === 'catch' && CA.over && S.t >= flEnd() - 0.1) { newCatch(); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { const R = rates(), i = R.findIndex(r => r > S.rate + 0.01); S.rate = R[i < 0 ? 0 : i]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.t = +e.target.value; S.evT = S.t; S.play = false; acUpdate(); placeAc(-1); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function openDetect() { Object.assign(S, DEF); startAt('evt', -4); go('behind'); syncUi(); }
function syncUi() {
  acUpdate(); crewState(); const pr = (s, f) => $$(s + ' [data-v]').forEach(b => b.setAttribute('aria-pressed', !!f(b.dataset.v))); pr('#phSeg', v => S.mode === 'flight' && v === S.ph); pr('#kdBtns', v => S.mode === 'flight' && v === S.kind); pr('#rcBtns', v => S.mode === 'flight' && v === S.react); pr('#camSeg', v => v === S.view); pr('#soSeg', v => S.mode === 'solo' && v === S.occ); pr('#rcSeg', v => +v === S.crew);
  $('#atSl').value = atPos(); setOut('#atOut', S.ph === 'app' ? fmt(S.at) + ' ft' : S.ph === 'to' ? S.at + ' kt' : S.ph === 'clb' ? fmt(S.at) + ' ft' : S.at + ' s'); $('#dlSl').value = S.delay; setOut('#dlOut', S.delay + ' s'); $('#dlBox').hidden = S.react !== 'late'; $('#rpSl').value = S.rp; setOut('#rpOut', S.rp + ' % per year'); $('#rlSl').value = S.rl; setOut('#rlOut', S.rl < 120 ? S.rl + ' min' : S.rl / 60 + ' h'); $('#rfSl').value = S.rf; setOut('#rfOut', S.rf + ' in 100');
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + (S.rate === 0.5 ? '½' : S.rate)); const free = S.mode === 'catch' || (S.mode === 'handle' && !S.auto); $('#timebar').hidden = S.mode === 'cube'; $('#tSl').hidden = $('#tOut').hidden = free; if (!free) { $('#tSl').max = flEnd(); $('#tSl').value = S.t; }
  drawInst(); flTable(); soloUi(); riskUi(); tkUi(); caUi(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } visibility(); changed();
}
function visibility() { const it = []; if (S.ac && outOn() && inFlight() && FL.o.ph !== 'crz' && PATH.visible) { it.push([COWN, 'Captain flies'], [CBAD, 'Nobody in control'], [COK, 'Co-pilot flies']); if (PREF.visible) it.push([CREF, 'Normal flight']); } if (S.mode === 'cube' && S.crew === 2) it.push(['#ffb020', 'In critical phases'], ['#ff2f4e', 'Accident']); const lg = $('#legend'); lg.hidden = !it.length || !!S.quiz; setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('')); }
function buildInfo() { $('#specs').innerHTML = [['Suspect it after', '2 calls'], ['Large deviation', '1 call'], ['Australia, all causes', '≈ 23 per year'], ['Main cause', 'stomach, bowel'], ['Sidestick latch', '≈ 40 s'], ['Subtle, found after', '30 s to 4 min'], ['In the flight deck', '2 persons'], ['Medical risk', '1 % per year'], ['Multi-pilot only', 'from 60'], ['No commercial air transport', 'from 65']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse, Dunst ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx(); dirty = true; }
window.addEventListener('resize', resize); function changed() { dirty = true; }
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
function haze() { const near = inCab(S.view) || S.view === 'chase', k = near ? 0.018 : 0.013; scene.fog.density += (k - scene.fog.density) * (S.play ? 0.2 : 1); skyU.uHazeC.value.set(TH.fog); skyU.uHaze.value = 0; if (skyU.uFill) skyU.uFill.value = 0; }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  const cab = inCab(S.view); drawScreens(now); updCall(now);
  if (S.mode === 'cube') { CUBE.step(dt === undefined ? 1 : dt); placeCubeCam(); renderer.render(cubeScene, cubeCam); updLabels(); return; }
  if (!cab) {
    if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else { followCam(); controls.update(); }
    const g = hAt(camera.position.x, camera.position.z) + 0.006; if (camera.position.y < g) camera.position.y = g;
  }
  scaleAc(); placeAc(0); if (cab) { ACP.updateMatrixWorld(true); poseCrew(crewState(), now / 1000); cabCams(); liveCockpit(S.ac); } showPaths(); ALTL.visible = altOn(); CU.step(); TREES.step(camera.position, window.INCAP_STOP); waterU.uT.value = now / 1000; haze();
  { const nr = cab ? 0.012 : clamp(Math.min(camera.position.y - hAt(camera.position.x, camera.position.z), camera.position.distanceTo(OWN.position)) * 0.05, 0.0012, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  renderer.render(scene, camera);
  if (cab) { cabScene.environment = scene.environment; const d = isDark() || S.night; cabScene.userData.h.intensity = d ? 0.5 : 0.95; cabScene.userData.k.intensity = d ? 0.25 : 0.75; cabScene.userData.r.intensity = d ? 0.15 : 0.35; renderer.autoClear = false; renderer.clearDepth(); renderer.render(cabScene, cabCam); renderer.autoClear = true; }
  updLabels();
}
function tick(now) {
  if (!window.INCAP_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { advance(dt); placeAc(dt * S.rate); spinFans(dt); } else acUpdate(); render(now, dt);
  if (now - lastUi > 150) {
    lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } setOut('#hudT', hudTitle()); if (!$('#tSl').hidden) { $('#tSl').value = S.t; setOut('#tOut', S.mode === 'solo' && S.t > 99 ? Math.floor(S.t / 60) + ':' + String(Math.floor(S.t % 60)).padStart(2, '0') : Math.round(S.t) + ' s'); }
    if (LES && LES.current >= 0) lesAfter(); visibility(); if (tab0 === 'detect') drawFlChart(); if (tab0 === 'risk') drawCauses(); if (tab0 === 'alone') soloUi(); if (tab0 === 'handle') tkUi();
  }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; }); controls.maxDistance = 40; controls.minDistance = 0.03; camera.far = 400; camera.updateProjectionMatrix();
acUpdate(); buildLessons(); buildInfo(); applyTheme();
let tab0 = 'lessons';
function openHome() { Object.assign(S, DEF); startAt('evt', -6); go('behind', true); syncUi(); }
Rahmen.init({ onTab: n => {
  if (n !== 'practice') quizOff(); if (n !== 'detect') catchOff(); if (n === tab0) return; tab0 = n;
  if (n === 'practice') newQuestion(); else if (n === 'detect') openDetect(); else if (n === 'handle') newHandle(false); else if (n === 'alone') openSolo('alone'); else if (n === 'risk') openRisk(); else if (LES && LES.current >= 0) setupLesson(LES.current); else openHome(); changed();
}, onLayout: resize });
if (LES.current < 0 && tab0 === 'lessons') openHome();
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
