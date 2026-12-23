// Start: Ablauf abspielen, Ansagen, Beschriftungen, Kameras, Werte oben rechts, Menüs, hell/dunkel, Grösse, Bildschleife.

/* ---------- Ablauf und Ansagen ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4500); }
function eventList() {
  if (S.mode === 'cool') return [{ t: BANG, k: 'red', s: 'Bang', b: 'Vibration, autopilot off' }].concat(TASKS.filter(q => hSt(q.k) !== undefined).map(q => ({ t: hSt(q.k) + 0.3, k: q.col, s: q.n, b: q.say })));
  if (S.mode === 'ms') return [{ t: 2.5, k: 'red', s: 'Bang', b: 'Reflex starts' }, { t: tOfMs(THINK), k: 'blue', s: 'Thinking', b: '“What was that?”' }];
  return isFl() ? FL.E.map(e => ({ t: e.t, k: e.c, s: e.who, b: e.tx })) : [];
}
function events() { let l = null; for (const e of eventList()) if (e.t > S.evT && e.t <= S.t && (!l || e.t >= l.t)) l = e; if (l) say(l.k, l.s, l.b); S.evT = S.t; }
function advance(dt) {
  if (S.t >= flEnd() - 0.01) { if (S.mode === 'who' || S.mode === 'quiz') { S.t = 0; return; } S.hold = (S.hold || 0) + dt; if (S.hold > 3) { startAt(...S.from); go(S.view); } return; }
  S.hold = 0; S.t += dt * S.rate; acUpdate(); events();
}

/* ---------- Beschriftungen im Bild ---------- */
const headPt = i => headAt(i ? FOP : CAP).clone(), wPt = (o, x, y, z) => o.localToWorld(V(x, y, z)).multiplyScalar(0.001 * OWN.scale.x).applyQuaternion(OWN.quaternion).add(OWN.position), seatLbl = () => inCab(S.view) && !S.quiz && S.view !== 'body';
label('Captain', '', COWN, () => headPt(0), () => thEl.hidden && (seatLbl() || (S.view === 'body' && S.mode !== 'ms' && !S.quiz)), 1); label('Co-pilot', '', '#2563c9', () => headPt(1), () => seatLbl() && S.view !== 'pilot', 1);
const msOn = () => S.mode === 'ms' && S.view === 'body' && !S.quiz, U_ = CAP.userData, msLb = (k, n, get) => { const q = REF.find(e => e.k === k); label(n, q.a + ' to ' + q.b + ' ms', '#ff5a2a', get, () => msOn() && msOf(S.t) >= LAT[k] - 15, 2); };
msLb('eye', 'Eyelids', () => wPt(U_.hd, 0.09, 0.12, -0.05)); msLb('neck', 'Neck', () => wPt(U_.up, 0.02, 0.72, -0.05)); msLb('sh', 'Shoulders', () => wPt(U_.up, 0.02, 0.66, -0.2)); msLb('arm', 'Arms', () => wPt(U_.arms[0].el, 0.05, 0, 0)); msLb('leg', 'Legs', () => wPt(U_.legs[0].hip, 0.34, 0.05, 0));
label('Thinking', 'after 500 ms', '#37a0ff', () => wPt(U_.hd, 0.02, 0.25, 0.02), () => msOn() && msOf(S.t) > 330, 1);
const outOn = () => !orb(S.view) && !S.quiz, bigV = () => outOn() && S.view !== 'chase' && isFl();
label('A321neo', '', COWN, () => OWN.position.clone().add(V(0, 0.02 * OWN.scale.x * 0.6, 0)), bigV, 1);
label('Decision', '', '#f59e0b', () => { const q = at(FL, FL.P.dec); return V(q.x, Y(q.ft), q.z); }, () => bigV() && S.t > FL.P.dec, 3);
label('Thunderstorm', '', '#7c3aed', () => V(STORM.x + 1, CBY + 7.6, STORM.z), () => stormOn() && outOn(), 2);
label('Crosswind', '38 kt, gusts 48', '#5aa9ff', () => V(0.7, Y(THR_FT) + 0.12, 0.35), () => windOn() && outOn(), 2);

/* ---------- Gedankenblase über dem Captain ---------- */
const thEl = $('#think');
function updThink() {
  let tx = '', bad = true; if (inCab(S.view) && !S.quiz) { if (S.mode === 'who' && WH.cs) { tx = WH.done ? ATT[WH.cs.k].ant : WH.cs.tx; bad = !WH.done; } else if (S.mode === 'att' && FL.P.th !== undefined && S.t > FL.P.th - 1 && S.t < FL.P.th + (S.sc === 'imp' ? 9 : 22)) { tx = ATT[S.sc][S.how === 'haz' ? 'th' : 'ant']; bad = S.how === 'haz'; } }
  const k = tx + bad; if (thEl._k !== k) { thEl._k = k; thEl.hidden = !tx; thEl.className = bad ? 'bad' : 'ok'; thEl.querySelector('span').textContent = tx; } if (!tx) return;
  const w = stage.clientWidth, h = stage.clientHeight, e = headPt(0).project(camera), hw = thEl.offsetWidth / 2, hh = thEl.offsetHeight, call = callEl.classList.contains('on') ? callEl.getBoundingClientRect().bottom - stage.getBoundingClientRect().top : 0;
  let x = clamp((e.x + 1) / 2 * w, hw + 8, w - hw - 8), y = (1 - e.y) / 2 * h - 34; if (S.view === 'pilot') { x = clamp(w * 0.3, hw + 8, w - hw - 8); y = h * 0.62; } y = clamp(y, Math.max(hh + (phone() ? 50 : 12), call && x - hw < callEl.offsetLeft + callEl.offsetWidth ? call + hh + 10 : 0), h - 90);
  // nie über der Karte rechts oben oder der Anzeige links: daneben, der Zeiger bleibt beim Kopf
  const hud = $('#hud'), ins = $('#inst'), hx = x, top = y - hh; if (hud.offsetParent && x + hw > hud.offsetLeft - 8 && top < hud.offsetTop + hud.offsetHeight + 8) x = Math.max(hw + 8, hud.offsetLeft - 10 - hw);
  if (ins && ins.offsetParent && x - hw < ins.offsetLeft + ins.offsetWidth + 8 && top < ins.offsetTop + ins.offsetHeight + 8) x = Math.min(w - hw - 8, ins.offsetLeft + ins.offsetWidth + 10 + hw); thEl.style.setProperty('--tx', clamp(hx - x, 14 - hw, hw - 14).toFixed(1) + 'px');
  thEl.style.left = x.toFixed(1) + 'px'; thEl.style.top = y.toFixed(1) + 'px';
}

/* ---------- Kameras ---------- */
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches, apos = () => V(S.ac.x, Y(S.ac.ft), S.ac.z);
// Ausschnitt von der Seite und von oben: der Teil des Flugs, um den es geht, mit beiden Bahnen
const BX = {};
function box() {
  if (!isFl()) { const a = S.ac; return { x: a.x, z: a.z, y: Y(a.ft), r: 0.9, rz: 0.3 }; } if (BX[S.sc]) return BX[S.sc]; let X = [], Z = [], F = [];
  for (const h of ['haz', 'anti']) { const f = flyC(S.sc, h), P = f.P, t0 = S.sc === 'inv' && h === 'haz' ? 0 : P.dec - 8, t1 = S.sc === 'macho' && h === 'anti' ? P.ga + 32 : S.sc === 'anti' && h === 'anti' ? P.ga + 34 : S.sc === 'inv' && h === 'haz' ? P.esc : f.end; for (const r of f.S) if (r.t >= t0 && r.t <= t1) { X.push(r.x); Z.push(r.z); F.push(r.ft); } } if (S.sc === 'inv') F.push(THR_FT + 15000);
  const lo = Math.min(...X), hi = Math.max(...X), f0 = Math.min(...F), f1 = Math.max(...F), z0 = Math.min(...Z), z1 = Math.max(...Z); return (BX[S.sc] = { x: (lo + hi) / 2, z: (z0 + z1) / 2, y: Y((f0 + f1) / 2), r: Math.max((hi - lo) * 0.54, Y(f1 - f0) * 0.75, 0.5), rz: (z1 - z0) / 2 });
}
function anchor(v) { if (v === 'side' || v === 'above') { const b = box(); return V(b.x, b.y, b.z); } return apos(); }
// Die Karte rechts und die Anzeige links verdecken einen Teil: das Bild rückt in die freie Fläche
function frameC(c) {
  const w = stage.clientWidth, h = stage.clientHeight, ph = phone(), hud = $('#hud'), hw = !ph && hud && hud.offsetParent ? hud.offsetWidth + 16 : 0, k = c.p.distanceTo(c.t) * PX.k, dx = ph ? 0 : ((S.inst && !S.quiz ? 200 : 0) - hw) * 0.4, dy = S.quiz ? 0 : h * (ph ? 0.1 : 0.07), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)).normalize();
  const uu = rt.clone().cross(fw), sh = rt.multiplyScalar(-dx * k).addScaledVector(uu, dy * k); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
const camPose = id => frameC(camPose0(id));
function camPose0(id) {
  const as = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.15 : 1, 1.25 / as), a = S.ac, t = anchor(id);
  if (id === 'side') { const r = box().r * f; return { t, p: V(t.x + r * 0.1, t.y + r * 0.2, t.z - r * 2.1) }; }
  if (id === 'above') { const b = box(), r = (S.sc === 'macho' ? 1.1 : Math.max(b.r, b.rz * 1.5)) * f; if (S.sc === 'macho') t.set(1.1, Y(THR_FT), 0); return { t, p: V(t.x + r * 0.02, t.y + r * 2.5, t.z - r * 0.9) }; }
  const d = dirT(a.trk), n = dirT(a.trk + 90), b = 0.13 * f; return { t: t.clone().add(V(d.x * 0.02, 0.001, d.z * 0.02)), p: t.clone().add(V(-d.x * b + n.x * b * 0.5, 0.036 * f, -d.z * b + n.z * b * 0.5)) };
}
let tw = null, lastAnchor = null, lastTrk = 0, lastR = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const boxR = () => 1;
function go(id, instant) {
  if ((id === 'cols') !== (S.mode === 'me')) id = S.mode === 'me' ? 'cols' : 'crew'; if (!inCab(id) && id !== 'cols' && !isFl()) id = 'crew'; const was = S.view; S.view = id; CO.az = CO.el = 0; CO.k = 1; controls.enabled = !orb(id); drawInst(); if (!orb(id)) outCam();
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); $('#camSeg').hidden = id === 'cols'; $$('#camSeg [data-v]').forEach(b => { const v = b.dataset.v; b.hidden = v === 'cols' || (!isFl() && !inCab(v)) || (v === 'above' && !(S.mode === 'att' && ['inv', 'macho', 'res'].includes(S.sc))); }); showBtn(id); if (LES) LES.refresh(); camera.up.set(0, 1, 0);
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
const colCam = new T.PerspectiveCamera(34, 1, 0.1, 200);
function placeColCam() { const as = Math.max(0.45, camera.aspect), d = Math.max(14.5, 12.9 / (2 * Math.tan(17 * DEG) * as)) * CO.k, az = CO.az, el = clamp(0.24 - CO.el, 0.02, 1.2), t = V(0, 2.6, 0); colCam.aspect = camera.aspect; colCam.position.set(Math.sin(az) * Math.cos(el) * d, t.y + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d); colCam.lookAt(t); colCam.updateProjectionMatrix(); }

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), nam = (n, s) => (s ? `<span class="w">${n}</span><span class="s">${s}</span>` : n);
const row = (n, a, cls, s) => `<tr><td>${nam(n, s)}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const a = S.ac, agl = a.ft - THR_FT, f = v => fmt(v);
  if (S.mode === 'me') return ''; if (S.mode === 'ms') { const m = msOf(S.t), j = CS.j || J0; return row('After the bang', m < 0 ? 'before' : f(m < 1000 ? m : Math.round(m / 100) * 100) + ' ms', 0, 'Time') + row('Eyes', j.eye > 0.35 ? 'closed' : 'open', j.eye > 0.35 ? 'bad' : 'ok') + row('Reflex', Math.round(Math.min(1.2, Math.max(...REF.map(q => reflex(q.k, m, S.amp)))) * 100) + ' %', Math.max(j.neck, j.sh, j.arm) > 0.2 ? 'bad' : 'ok') + row('Thinking', m < THINK ? (m < 0 ? 'free' : 'not yet') : 'starts', m >= 0 && m < THINK ? 'bad' : 'ok'); }
  if (S.mode === 'who' || S.mode === 'quiz') return row('Altitude', '35,000 ft') + row('Autopilot', 'on');
  if (S.mode === 'cool') { const g = coolCog(S.t); return row('Altitude', f(Math.round(a.ft / 10) * 10) + ' ft', Math.abs(a.ft - 35000) > 200 ? 'bad' : 'ok') + row('Bank', Math.round(Math.abs(a.bank)) + '°', Math.abs(a.bank) > 5 ? 'bad' : 'ok') + row('Autopilot', a.ap ? 'on' : 'off', a.ap ? 'ok' : 'bad') + row('Clear thinking', pcT(g), g < 0.7 ? 'bad' : 'ok', 'Thinking'); }
  const ph = PHS(); if (ph === 'crz') return row('Altitude', f(Math.round(a.ft / 10) * 10) + ' ft', Math.abs(a.ft - 35000) > 200 ? 'bad' : 'ok') + row('Pitch', a.pitch.toFixed(1) + '°', a.pitch > 6 ? 'bad' : 'ok') + row('Climb', f(Math.round(a.vs / 100) * 100) + ' ft/min', Math.abs(a.vs) > 1000 ? 'bad' : 'ok') + row('Autopilot', a.ap ? 'on' : 'off', a.ap ? 'ok' : 'bad');
  if (ph === 'hold') return row('Fuel', a.fuel < 20 ? '0 kg' : f(Math.round(a.fuel / 10) * 10) + ' kg', a.fuel < FUEL.res ? 'bad' : 'ok') + row('Final reserve', f(FUEL.res) + ' kg', 0, 'Reserve') + row('Height', f(Math.round(agl / 10) * 10) + ' ft') + row('Speed', Math.round(a.kt) + ' kt');
  let h = row('Height', f(Math.max(0, agl < 200 ? Math.round(agl) : Math.round(agl / 10) * 10)) + ' ft') + row('Speed', Math.round(a.kt) + ' kt', S.sc === 'anti' && a.kt > 160 && a.ph === 'app' ? 'bad' : 'ok');
  if (S.sc === 'imp') return h + row('Engine 1', a.nl < 0.2 ? 'off' : 'running', a.nl < 0.2 ? 'bad' : 'ok') + row('Engine 2', a.nr < 0.2 ? 'off' : a.nr < 0.8 ? 'failing' : 'running', a.nr < 0.8 ? 'bad' : 'ok'); if (S.sc === 'inv') return h + row('Wind along', Math.abs(a.hw) < 1 ? 'calm' : Math.round(Math.abs(a.hw) / KT) + (a.hw > 0 ? ' kt head' : ' kt tail'), a.hw < -2 ? 'bad' : 'ok', 'Wind') + row('Vertical speed', f(Math.round(a.vs / 50) * 50) + ' ft/min', a.vs < -1100 ? 'bad' : 'ok', 'Vert.');
  if (S.sc === 'macho') return h + row('Crosswind', Math.round(gustAt(S.t)) + ' kt', gustAt(S.t) > 38.5 ? 'bad' : 'ok') + row('Limit with gusts', '38 kt', 0, 'Limit'); if (S.sc === 'v1') return h + row('V1', V1 + ' kt') + row('Runway left', f(Math.max(0, Math.round((a.x - THR09.x) * 100) * 10)) + ' m', a.x < THR09.x ? 'bad' : 'ok', 'Runway');
  if (a.ph === 'land') return h + row('Runway left', f(Math.max(0, Math.round((a.x - THR09.x) * 100) * 10)) + ' m', a.x - THR09.x < 0.6 ? 'bad' : 'ok', 'Runway');
  return h + row('Target speed', VAPP + ' kt', 0, 'Target') + row('Above glide path', f(Math.max(0, Math.round((a.ft - pathFt(a.x)) / 10) * 10)) + ' ft', a.ph === 'app' && a.ft - pathFt(a.x) > 75 ? 'bad' : 'ok', 'Too high');
}
function hudTitle() { if (S.mode === 'att') return ATT[S.sc].n; if (S.mode === 'jolt') return S.sc === 'v1' ? 'Take-off' : 'Cruise'; return { ms: 'Slow motion', cool: 'After the bang', who: 'Cruise', quiz: 'Cruise' }[S.mode] || ''; }
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz && S.mode !== 'me' && !(!thEl.hidden && callMsg.s === 'Captain' && ['th', 'ant'].some(q => ATT[S.sc] && callMsg.b.startsWith(ATT[S.sc][q].slice(0, -1)))) ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k !== key) { callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; } }
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

/* ---------- Menüs «Attitudes», «Startle», «Recover» ---------- */
const btns = (id, L) => { $(id).innerHTML = L.map(([k, n, s, c]) => `<button type="button" data-v="${k}"${c || ''}>${n}<small>${s}</small></button>`).join(''); }, on = (sel, f) => $$(sel).forEach(b => b.addEventListener('click', () => { f(b.dataset.v); S.play = true; syncUi(); }));
btns('#atBtns', AKEYS.map((k, i) => [k, ATT[k].n, '“' + ATT[k].th + '”', i === 4 ? ' class="wide"' : ''])); btns('#jlBtns', [['v1', 'Bang after V1', 'tyre burst on take-off'], ['crz', 'Bang in cruise', 'autopilot drops out']]);
const RT0 = { anti: 2, imp: 1, inv: 2, macho: 1, res: 2, v1: 1, crz: 2 }, VW0 = { anti: 'behind', imp: 'crew', inv: 'side', macho: 'chase', res: 'crew', v1: 'behind', crz: 'side' };
function openFl(mode, sc, how, view) { quizOff(); const v = view || (isFl() && S.sc === sc && S.view !== 'cols' ? S.view : VW0[sc]); Object.assign(S, DEF, { mode, sc, how, rate: RT0[sc] }); startAt(sc === 'inv' && how === 'haz' ? 'in' : 'dec', sc === 'inv' && how === 'haz' ? -14 : -5); go(v, true); syncUi(); }
on('#atBtns [data-v]', v => openFl('att', v, 'haz', VW0[v])); on('#hwSeg [data-v]', v => openFl('att', S.mode === 'att' ? S.sc : 'anti', v)); on('#jlBtns [data-v]', v => openFl('jolt', v, 'haz', VW0[v])); on('#jhSeg [data-v]', v => openFl('jolt', S.mode === 'jolt' ? S.sc : 'v1', v));
function openMs(a) { quizOff(); const v = S.view === 'crew' || S.view === 'behind' ? S.view : 'body'; Object.assign(S, DEF, { mode: 'ms', amp: a }); startAt('go', 1); go(v, true); syncUi(); } on('#ampSeg [data-v]', v => openMs(v)); $('#msGo').addEventListener('click', () => openMs(S.amp));
const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
const cmp = (sc, a, b) => { const h = result(flyC(sc, 'haz')), g = result(flyC(sc, 'anti')); return tr(a, h.tx, 'n') + tr(b, g.tx, 'y'); };
function flTable() { $('#atBox').hidden = S.mode !== 'att'; $('#jlBox').hidden = S.mode !== 'jolt'; if (S.mode === 'att') { const q = ATT[S.sc]; setOut('#atTbl', tr('Thought', q.th, 'n') + tr('Antidote', q.ant, 'y') + cmp(S.sc, 'Attitude', 'Antidote flown')); } if (S.mode === 'jolt') setOut('#jlTbl', cmp(S.sc, 'Startled', 'Trained')); }

/* ---------- Zeitleiste, Tasten, Abgleich ---------- */
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
const rates = () => (S.sc === 'res' && S.mode === 'att' ? [1, 2, 4, 8] : [0.5, 1, 2, 4]);
function togglePlay() { S.play = !S.play; S.msAt = null; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { const R = rates(), i = R.findIndex(r => r > S.rate + 0.01); S.rate = R[i < 0 ? 0 : i]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.t = +e.target.value; S.evT = S.t; S.play = false; S.msAt = null; acUpdate(); placeAc(-1); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function syncUi() {
  acUpdate(); crewState(); const pr = (s, f) => $$(s + ' [data-v]').forEach(b => b.setAttribute('aria-pressed', !!f(b.dataset.v))); pr('#atBtns', v => S.mode === 'att' && v === S.sc); pr('#hwSeg', v => S.mode === 'att' && v === S.how); pr('#jlBtns', v => S.mode === 'jolt' && v === S.sc); pr('#jhSeg', v => S.mode === 'jolt' && v === S.how); pr('#ampSeg', v => v === S.amp); pr('#camSeg', v => v === S.view);
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + (S.rate === 0.5 ? '½' : S.rate)); const free = S.mode === 'who' || S.mode === 'quiz' || (S.mode === 'cool' && !S.auto); $('#timebar').hidden = S.mode === 'me' || S.mode === 'who' || S.mode === 'quiz'; stage.classList.toggle('isme', S.mode === 'me'); $('#tSl').hidden = $('#tOut').hidden = free; if (!free) { $('#tSl').max = flEnd(); $('#tSl').value = S.t; }
  drawInst(); flTable(); tkUi(); whUi(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } visibility(); changed();
}
function visibility() { const it = []; if (S.ac && bigV()) it.push([CPRE, 'Before the decision'], [CBAD, S.mode === 'att' ? 'With the attitude' : 'Startled'], [COK, S.mode === 'att' ? 'With the antidote' : 'Trained']); if (S.mode === 'ms' && S.view === 'body') it.push(['#ff5a2a', 'Reflex'], ['#37a0ff', 'Thinking']); const lg = $('#legend'); lg.hidden = !it.length || !!S.quiz; setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('')); }
function buildInfo() { $('#specs').innerHTML = [['Hazardous attitudes', '5'], ['Eye blink', '20 to 40 ms'], ['Shoulders', '100 to 121 ms'], ['Conscious processing', 'over 500 ms'], ['Startle reflex', 'up to 1.5 s'], ['Impaired thinking', 'up to 30 s']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse, Dunst ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx(); dirty = true; }
window.addEventListener('resize', resize); function changed() { dirty = true; }
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
function haze() { const near = inCab(S.view) || S.view === 'chase', w = near && isFl() ? S.ac.rain : 0, k = (near ? 0.018 : 0.013) + 0.75 * w * w; scene.fog.density += (k - scene.fog.density) * (S.play ? 0.2 : 1); _fc.set(TH.fog).lerp(_fr.set(isDark() ? '#0d131f' : '#7c8898'), w); scene.fog.color.copy(_fc); skyU.uHazeC.value.copy(_fc); skyU.uHaze.value = w; if (skyU.uFill) skyU.uFill.value = 0.9 * w; }
const _fc = new T.Color(), _fr = new T.Color();

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  const cab = inCab(S.view); drawScreens(now); updCall(now);
  if (S.mode === 'me') { COLS.step(dt === undefined ? 1 : dt); placeColCam(); renderer.render(colScene, colCam); updLabels(); thEl.hidden = true; thEl._k = ''; return; }
  if (stormOn() && !CBG) CBG = makeStorm(); if (CBG) { CBG.visible = stormOn(); CBG.userData.m.uniforms.uT.value = now / 1000; } WIND.visible = windOn(); WIND.material.uniforms.uT.value = now / 1000;
  if (!cab) {
    if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else { followCam(); controls.update(); }
    const g = hAt(camera.position.x, camera.position.z) + 0.006; if (camera.position.y < g) camera.position.y = g;
  }
  scaleAc(); placeAc(0); if (cab) { ACP.updateMatrixWorld(true); const c = crewState(), m = S.mode === 'ms' ? msOf(S.t) : isFl() && S.mode === 'jolt' ? (S.t - FL.P.dec) * 1000 : -9e9; poseCrew(c, now / 1000); NV.step(m, S.mode === 'ms' && S.view === 'body', S.mode === 'ms'); flashV = m >= 0 && m < 260 ? Math.exp(-m / 90) : 0; cabCams(); liveCockpit(S.ac); } showPaths(); CU.step(); TREES.step(camera.position, window.HAZ_STOP); waterU.uT.value = now / 1000; haze();
  { const nr = cab ? 0.012 : clamp(Math.min(camera.position.y - hAt(camera.position.x, camera.position.z), camera.position.distanceTo(OWN.position)) * 0.05, 0.0012, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  renderer.render(scene, camera);
  if (cab) { cabScene.environment = scene.environment; const d = isDark() || S.night; cabScene.userData.h.intensity = (d ? 0.5 : 0.95) + 0.55 * flashV; cabScene.userData.k.intensity = d ? 0.25 : 0.75; cabScene.userData.r.intensity = d ? 0.15 : 0.35; renderer.autoClear = false; renderer.clearDepth(); renderer.render(cabScene, cabCam); renderer.autoClear = true; }
  updLabels(); updThink();
}
let flashV = 0;
function tick(now) {
  if (!window.HAZ_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { advance(dt); placeAc(dt * S.rate); spinFans(dt); } else acUpdate(); render(now, dt);
  if (now - lastUi > 150) {
    lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } setOut('#hudT', hudTitle()); if (!$('#tSl').hidden) { $('#tSl').value = S.t; setOut('#tOut', S.mode === 'ms' ? fmt(Math.round(msOf(S.t) / 10) * 10) + ' ms' : S.t > 99 ? Math.floor(S.t / 60) + ':' + String(Math.floor(S.t % 60)).padStart(2, '0') : Math.round(S.t) + ' s'); }
    if (LES && LES.current >= 0) lesAfter(); visibility(); if (tab0 === 'startle') drawMs(); if (tab0 === 'recover') { tkUi(); drawCog(); }
  }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; }); controls.maxDistance = 40; controls.minDistance = 0.03; camera.far = 400; camera.updateProjectionMatrix();
acUpdate(); buildLessons(); buildInfo(); applyTheme();
let tab0 = 'lessons';
function openHome() { Object.assign(S, DEF); startAt('dec', -5); go('crew', true); syncUi(); }
Rahmen.init({ onTab: n => {
  if (n !== 'practice') quizOff(); if (n === tab0) return; tab0 = n;
  if (n === 'practice') newQuestion(); else if (n === 'attitudes') openFl('att', S.mode === 'att' ? S.sc : 'anti', 'haz', 'crew'); else if (n === 'startle') openMs('calm'); else if (n === 'recover') newHandle(false); else if (n === 'you') meStart(); else if (LES && LES.current >= 0) setupLesson(LES.current); else openHome(); changed();
}, onLayout: resize });
if (LES.current < 0 && tab0 === 'lessons') openHome();
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
