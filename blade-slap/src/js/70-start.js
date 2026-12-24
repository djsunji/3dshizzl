// Start: Ablauf (Rotor in Zeitlupe oder Zeitlauf eines Flugs), Ansagen, Kameras, Werte oben rechts, Menüs, hell/dunkel, Grösse, Bildschleife.
/* ---------- Einstellen und Ablauf ---------- */
const FLAGS = { solo: '', fr: 4 };
// Alles auf den Anfang, dann die Vorgaben o. ps (Grad ab dem Heck in Drehrichtung) hält Blatt 1 dort an
function setzen(o) { Object.assign(S, DEF, FLAGS, o || {}); S.quiz = null; callT = 0; hold = 0; wellenAus(); if (S.kind !== 'disc') S.fr = S.kind === 'app' ? 4 : 2; if (S.view === 'house') S.fr = 1; if (S.ps !== null) halte(S.ps * DEG); if (!disc()) { FL = getFlight(flOpt()); setEv0(); startAt(S.from); } }
function halte(p) { PSI = p; S.ps = p; S.play = false; wellenAus(); syncUi(); }
function neuFlug() { FL = getFlight(flOpt()); setEv0(); startAt(S.from || 0); S.play = true; }
let EV = [], evI = 0, callMsg = null, callT = 0, hold = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
function setEv0() {
  const M = FL.M, L = [], add = (t, ...m) => { if (t !== undefined) L.push([t, ...m]); }, o = FL.o; let an = null, aus = 0; add(0.2, 'blue', o.kind === 'app' ? 'Approach at ' + GAMMA[o.path] + '°' : o.kind === 'turn' ? (o.side === 'L' ? 'Left' : 'Right') + ' turn, ' + (o.lev ? 'level' : 'descending') : 'Overflight at ' + fmt(o.ft) + ' ft', FL.H.n);
  for (let i = 0; i < FL.n; i++) { const d = FL.bvi[i] - FL.base[i], t = FL.T[i]; if (d > 3 && an === null) { an = t; if (t - aus > 12 || !aus) add(t, 'red', 'Blade slap', FL.w[i] > -1 ? 'Slowing down brings the wake back' : 'The rotor flies in its own vortices'); } if (d < 0 && an !== null) { if (t - an > 5) add(t, 'green', 'Slap is over', 'The vortices leave the disc'); an = null; aus = t; } }
  if (FL.max > 62) add(FL.tMax, 'amber', 'Loudest at the house', Math.round(FL.max) + ' dB(A)'); EV = L.sort((a, b) => a[0] - b[0]); setEv();
}
const setEv = () => { evI = EV.findIndex(e => e[0] >= S.t - 0.01); if (evI < 0) evI = EV.length; };
function startAt(t) { S.t = clamp(t || 0, 0, FL.tEnd); hold = 0; callT = 0; setEv(); }
function advance(dt) {
  if (disc()) { const H = HX(), a = PSI, d = H.om * dt / S.rate; if (S.quiz) { PSI = (PSI + d) % TAU; XF += S.kt * KTM * dt * 0.25; return; } if (CN) ausloesen(a, a + d); PSI = (PSI + d) % TAU; XF += S.kt * KTM * dt * 0.25; return; }
  const d = dt * S.fr; PSI = (PSI + 12 * dt) % TAU; if (S.t >= FL.tEnd - 0.01) { hold += dt; if (hold > 3.6 && !S.quiz) { startAt(S.from || 0); if (S.view !== 'map') lastAnchor = null; } return; } S.t = Math.min(FL.tEnd, S.t + d); while (evI < EV.length && EV[evI][0] <= S.t) { const e = EV[evI++]; say(e[1], e[2], e[3]); }
}

/* ---------- Kameras ---------- */
const VIEWS = [['rotor', 'Rotor', 'Rotor'], ['top', 'Top', 'Top'], ['side', 'Side', 'Side'], ['behind', 'Behind', 'Behind'], ['blade', 'On the blade', 'Blade'], ['chase', 'Follow', 'Follow'], ['map', 'Map', 'Map'], ['house', 'From the house', 'House']], VD = ['rotor', 'top', 'side', 'behind', 'blade'], VF = ['side', 'chase', 'map', 'house'];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches, fest = v => v === 'blade' || v === 'house', ruht = v => v === 'map' || v === 'house';
const FOV = 38, tanF = Math.tan(FOV * DEG / 2);
// Bild neben die Werte oben rechts rücken
function frame(c) {
  const hud = $('#hud'), hw = !phone() && hud && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth * 0.5 : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k * 0.4, rt = c.t.clone().sub(c.p).normalize().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(0, 0, 1); rt.normalize().multiplyScalar(hw * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
const HAUS = V(MIC.x + 6, 1.9, MIC.z + 3.4);
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), fit = r => r / (tanF * clamp(as, 0.6, 1.5)), R = HX().R, D = disc(), t = HC.clone(), at = (d, r, dy, dx) => { const c = t.clone().add(V(dx || 0, dy || 0, 0)); return frame({ t: c, p: c.clone().add(d.normalize().multiplyScalar(fit(r))) }); }, kp = S.dome ? 1.38 : 1;
  if (id === 'house') { const d = HC.clone().sub(HAUS); d.y = Math.max(d.y, 0); const w = Math.atan2(d.y, Math.hypot(d.x, d.z)), up = Math.max(0, w - 0.5 * FOV * DEG * 0.55); if (w < 1.2) { d.normalize(); d.y = Math.tan(clamp(up + 0.1, 0.1, 1.3)) * Math.hypot(d.x, d.z); if (w > 0.3) d.y = Math.tan(w - 0.12) * Math.hypot(d.x, d.z); } return { t: HAUS.clone().addScaledVector(d.normalize(), 50), p: HAUS.clone() }; }
  if (id === 'map') { const c = S.kind === 'app' ? V(-2500, 0, 0) : S.kind === 'turn' ? V(-2750, 0, 0) : V(-2200, 0, 0), b = S.kind === 'app' ? 3500 : S.kind === 'turn' ? 1150 : 2500, r = Math.max(b / as, b * 0.34) * (phone() ? 1.02 : 1.12); return frame({ t: c, p: c.clone().add(V(-0.02, 1, 0.42).normalize().multiplyScalar(r / tanF)) }); }
  if (id === 'chase') { const h = H0 ? H0.hd : 0; return at(V(-Math.cos(h) + 0.35 * Math.sin(h), 0.34, -Math.sin(h) - 0.35 * Math.cos(h)), R * 2.5, 0); }
  if (id === 'blade') { const a = rotOf(HX(), PSI, 0), f = V(Math.cos(a), 0, -Math.sin(a)), n = V(Math.sin(a), 0, Math.cos(a)).multiplyScalar(HX().dir), k = as < 1 ? 1.3 : 1; return { t: t.clone().addScaledVector(f, R * 0.74).addScaledVector(n, -0.5 * HX().dir).add(V(0, R * 0.03, 0)), p: t.clone().addScaledVector(f, -R * 0.26 * k).addScaledVector(n, -R * 0.2 * k * HX().dir).add(V(0, R * 0.27 * k, 0)) }; }
  if (id === 'top') return at(V(-0.02, 1, 0), R * 1.55 * (S.wave && !S.wake ? 2.3 : S.wave || S.beat ? 1.3 : 1), 0, -R * 0.3);
  if (id === 'side') return D ? at(V(0, S.dome ? 0.12 : 0.05, 1), R * 1.62 * (S.dome ? 1.2 : 1), S.dome ? -R * 0.5 : -0.6, -R * 0.2) : at(V(-0.8, 0.42, 1), Math.max(R * 3, (H0 ? H0.h : 100) * 0.36), -(H0 ? H0.h : 100) * 0.16);
  if (id === 'behind') return at(V(-1, S.dome ? 0.2 : 0.13, 0), R * 1.32 * kp, S.dome ? -R * 0.5 : -0.5, 0);
  return at(V(-0.8, 0.62, 0.42), R * 1.5 * kp, S.dome ? -R * 0.35 : 0, -R * 0.2);
}
let tw = null, lastAnchor = null, tw0 = '';
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function grenzen() { const mp = S.view === 'map', nah = disc() || S.view === 'chase'; controls.minDistance = mp ? 300 : 1.5; controls.maxDistance = mp ? 16000 : nah ? 90 : 2600; controls.maxPolarAngle = disc() ? PI * 0.72 : PI * 0.497; }
function setCam(c) { grenzen();  camera.position.copy(c.p); controls.target.copy(c.t); camera.up.set(0, 1, 0); camera.lookAt(c.t); }
function go(id, instant) {
  const f0 = fest(S.view); if (disc() ? !VD.includes(id) : !VF.includes(id)) id = disc() ? 'rotor' : 'side'; if (id === 'house' && S.view !== 'house') S.fr = 1; S.view = id; placeAll(); controls.enabled = !fest(id); const c = camPose(id); if (ruht(id) || ruht(tw0)) instant = true; tw0 = id;
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); const far = !lastAnchor || lastAnchor.distanceTo(HC) > 12; lastAnchor = HC.clone();
  if (instant || far || fest(id) || f0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); if (!fest(id)) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(HC), t0: controls.target.clone().sub(HC), s: performance.now(), d: 900 }; dirty = true;
}
function followCam() { if (S.view === 'map') { lastAnchor = HC.clone(); return; } if (fest(S.view)) { setCam(camPose(S.view)); lastAnchor = HC.clone(); return; } if (!lastAnchor) lastAnchor = HC.clone(); const d = HC.clone().sub(lastAnchor); lastAnchor.copy(HC); camera.position.add(d); controls.target.add(d); }

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const c = CN; if (!c) return ''; const v = (f, n) => f > 0 ? fmt(f) + ' ft/min' : f < 0 ? fmt(-f) + ' ft/min up' : 'level';
  if (disc()) return '<table>' + row('Airspeed', S.kt + ' kt') + row('Descent', v(S.fpm)) + (S.dec ? row('Slowing down', S.dec + ' kt/s') : '') + (S.bank ? row('Bank', Math.abs(S.bank) + '° ' + (S.bank > 0 ? 'right' : 'left')) : '') + row('Advancing tip', 'Mach ' + c.Mat.toFixed(2), c.Mat > 0.86 ? 'bad' : 'ok') + row('Loudest at 150 m', Math.round(c.L) + ' dB(A)', c.L > HX().lb + 6 ? 'bad' : 'ok') + '</table>';
  return '<table>' + row('Airspeed', Math.round(H0.V / KTM) + ' kt') + row('Height', fmt(rund(H0.h / FTM, 10)) + ' ft') + row('Descent', v(Math.max(0, rund(-H0.w * FPM, 50)))) + row('At the house', Math.round(H0.Lh) + ' dB(A)', H0.Lh > 70 ? 'bad' : 'ok') + '</table>';
}
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menüs ---------- */
let rotCh = 'egg';
const CHN = { egg: 'Map', cut: 'Descent', pulse: 'Sound wave', jump: 'On the blade', mach: 'Tip Mach', src: 'Sources' };
$('#headPick').innerHTML = [['r44', 'Robinson R44', '2 blades'], ['h125', 'Airbus H125', '3 blades, clockwise'], ['h145', 'Airbus H145', '5 blades, Fenestron']].map(([k, a, b], i) => `<button type="button" data-h="${k}">${a}<small>${b}</small></button>`).join(''); $('#headPick2').innerHTML = $('#headPick').innerHTML;
$('#chSeg').innerHTML = Object.entries(CHN).map(([k, n]) => `<button type="button" data-x="${k}">${n}</button>`).join('');
const kl = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) { f(b.dataset); syncUi(); } });
for (const id of ['#headPick', '#headPick2']) kl(id, d => { act('head:' + d.h); }); kl('#chSeg', d => { rotCh = d.x; });
const nachArt = v => { go(v || S.view, true); };
kl('#kindSeg', d => { S.kind = d.x; S.from = 0; S.fr = d.x === 'app' ? 4 : 2; neuFlug(); nachArt(); }); kl('#pathPick', d => { S.path = d.p; S.from = 0; neuFlug(); nachArt(); }); kl('#turnPick', d => { S.side = d.p === 'R' ? 'R' : 'L'; S.lev = d.p === 'V'; S.from = 0; neuFlug(); nachArt(); });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); syncUi(); });
sl('#ktSl', v => { S.kt = v; }); sl('#fpmSl', v => { S.fpm = v; }); sl('#decSl', v => { S.dec = v; }); sl('#bankSl', v => { S.bank = v; }); sl('#tpSl', v => { S.T = v; });
sl('#ftSl', v => { S.ft = v; }); sl('#oktSl', v => { S.okt = v; }); for (const id of ['#ftSl', '#oktSl']) $(id).addEventListener('change', () => { S.from = 0; neuFlug(); nachArt(); syncUi(); });
const SW = [['#wakeBtn', 'wake'], ['#hitBtn', 'hits'], ['#waveBtn', 'wave'], ['#domeBtn', 'dome'], ['#mapBtn', 'map'], ['#wegBtn', 'weg']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (k === 'dome') { S.solo = ''; go(S.view === 'blade' ? 'rotor' : S.view); } syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; if (S.play) S.ps = null; else if (disc()) S.ps = PSI; syncUi(); }
const RATES = [120, 60, 40, 20], FRS = [1, 2, 4, 8];
$('#tonBtn').addEventListener('click', () => { act('ton:' + (S.ton ? 0 : 1)); });
const TON_A = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>', TON_O = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { if (disc()) S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; else S.fr = FRS[(FRS.indexOf(S.fr) + 1) % FRS.length]; syncUi(); });
$('#tSl').addEventListener('input', e => { const v = +e.target.value; if (disc()) halte(v * DEG); else { S.play = false; S.t = v; hold = 0; callT = 0; setEv(); syncUi(); } });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } }, true);

const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
const flTable = () => tr('Loudest at the house', Math.round(FL.max) + ' dB(A)', FL.max > 75 ? 'bad' : FL.max < 72 ? 'good' : '') + tr('Louder than 65 dB(A) there', FL.s65 ? Math.round(FL.s65) + ' s' : 'never') + tr('Area above 75 dB(A)', FL.km75 < 0.02 ? 'none' : f1(FL.km75) + ' km²') + tr('Seconds of blade slap', String(Math.round(FL.bvi.filter((b, i) => b - FL.base[i] > 2).length * FL.dt)));
const skala = (n, a, b) => [1, `<span>${n}</span><span class="skala"></span><span class="enden"><span>${a}</span><span>${b}</span></span>`];
function legende() {
  if (!disc()) return [0, [...(S.map ? [[STUF[4][1], 'above 80 dB(A)'], [STUF[3][1], '75 to 80'], [STUF[2][1], '70 to 75'], [STUF[1][1], '65 to 70'], [STUF[0][1], '60 to 65']] : []), ...(S.weg && S.view !== 'house' ? [[WC.c, 'Path: blade slap']] : [])], 1];
  if (S.dome && S.view !== 'blade') return skala((S.solo ? SRC[S.solo] : 'Noise') + ' at 150 m, dB(A)', D0, D1); if (S.wake) return [0, [[FARB.wirbel, 'Vortex clear of the blades'], [FARB.nah, 'Vortex close to the blades']], S.near]; return null;
}
function syncUi() {
  const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))), D = disc(); placeAll();
  press('#headPick [data-h]', 'h', S.head); press('#headPick2 [data-h]', 'h', S.head); press('#chSeg [data-x]', 'x', rotCh); press('#kindSeg [data-x]', 'x', S.kind); press('#pathPick [data-p]', 'p', S.path); press('#turnPick [data-p]', 'p', S.lev ? 'V' : S.side); press('#camSeg [data-v]', 'v', S.view); $$('#camSeg [data-v]').forEach(b => { b.hidden = !(D ? VD : VF).includes(b.dataset.v); });
  for (const [id, k] of [['#appBox', 'app'], ['#turnBox', 'turn'], ['#overBox', 'over']]) $(id).hidden = S.kind !== k; if (!D && !['app', 'turn', 'over'].includes(S.kind)) S.kind = 'app';
  const vz = (v, u) => (v < 0 ? '\u2212' : '') + fmt(Math.abs(v)) + u; $('#ktSl').value = S.kt; setOut('#ktOut', S.kt + ' kt'); $('#fpmSl').value = S.fpm; setOut('#fpmOut', S.fpm > 0 ? fmt(S.fpm) + ' ft/min down' : S.fpm < 0 ? fmt(-S.fpm) + ' ft/min up' : 'level'); $('#decSl').value = S.dec; setOut('#decOut', S.dec ? S.dec + ' kt per second' : 'steady speed'); $('#bankSl').value = S.bank; setOut('#bankOut', S.bank ? Math.abs(S.bank) + '° ' + (S.bank > 0 ? 'right' : 'left') : 'straight'); $('#tpSl').value = S.T; setOut('#tpOut', vz(S.T, ' °C')); $('#ftSl').value = S.ft; setOut('#ftOut', fmt(S.ft) + ' ft'); $('#oktSl').value = S.okt || 100; setOut('#oktOut', (S.okt || 100) + ' kt'); $('#rotCh').dataset.ch = rotCh; if (!D) setOut('#flTbl', flTable());
  for (const [id, k] of SW) $(id).checked = !!S[k]; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); const tb = $('#tonBtn'); tb.innerHTML = S.ton ? TON_A : TON_O; tb.setAttribute('aria-pressed', S.ton); tb.setAttribute('aria-label', S.ton ? 'Sound off' : 'Sound on'); const rb = $('#rateBtn'); setOut('#rateBtn', D ? '1:' + S.rate : '×' + S.fr); rb.title = D ? 'Slow motion' : 'Playback speed'; const ts = $('#tSl'); ts.max = D ? 360 : FL.tEnd.toFixed(2); ts.step = D ? 1 : 0.25; ts.setAttribute('aria-label', D ? 'Position of the blade' : 'Time in the flight');
  setOut('#hudT', HX().k + (D ? '' : S.kind === 'app' ? ' · approach ' + GAMMA[S.path] + '°' : S.kind === 'turn' ? ' · turn' : ' · overflight')); const l = legende(), lg = $('#legend'); lg.hidden = !l; lg.classList.toggle('karte', !!(l && (l[0] || l[2]))); setOut('#legend', l ? l[0] ? l[1] : l[1].map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('') : '');
  if (LES) LES.refresh(); drawCharts(true); tonStep(); dirty = true; lastUi = 0;
}
function buildInfo() { $('#specs').innerHTML = [['R44: blades passing per second', '13.6'], ['H125', '19.5'], ['H145', '31.9'], ['Strongest slap, light helicopters', 'about 50 to 80 kt, 300 to 700 ft/min'], ['Losing 1 kt per second', 'like 3° steeper'], ['Twice the distance', '6 to 7 dB less'], ['High-speed noise', 'tip above about Mach 0.85'], ['Counter-clockwise rotor', 'loud side right'], ['Clockwise rotor', 'loud side left']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k / Math.min(2, renderer.getPixelRatio()); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
let rsW = 0;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); if (Math.abs(a0 - camera.aspect) > 0.05 && rsW && !tw) go(S.view, true); rsW = w; dirty = true; drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  placeAll(); const mp = S.view === 'map'; grenzen();
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0.clone().add(HC), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(HC), c.t, e); camera.lookAt(controls.target); lastAnchor = HC.clone(); if (u >= 1) tw = null; } else { followCam(); if (!fest(S.view)) controls.update(); }
  const cp = camera.position; if (!fest(S.view) && cp.y < 0.5) { cp.y = 0.5; camera.lookAt(controls.target); }
  const nr = mp ? 60 : S.view === 'house' ? 0.3 : clamp(cp.distanceTo(HC) * 0.05, 0.05, 1); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(S.view === 'house' ? HAUS : HC, S.view === 'house' ? 90 : mp ? 900 : 16); sky.position.copy(cp); zeichenStep(); wellen(dt || 0); windStep(now / 1000); CU.step(); renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.SLAP_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.06); last = now; if (S.play) advance(dt); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 120) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } const ts = $('#tSl'); if (document.activeElement !== ts || S.play) ts.value = disc() ? PSI / DEG % 360 : S.t; if (LES && LES.current >= 0) lesAfter(); tonStep(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
camera.up.set(0, 1, 0); ortSync(); setzen({ fpm: 600 }); buildLessons(); buildInfo(); buildPractice(); applyTheme();
let tabJetzt = 'lessons';
Rahmen.init({ onTab: n => {
  if (n === tabJetzt) return; tabJetzt = n; S.les = false; if (n === 'practice') { newQuestion(); return; } quizOff();
  if (n === 'rotor') { setzen({ fpm: 600, wave: true }); go('rotor', true); } else if (n === 'take') { setzen({ kind: 'app', path: 'norm', view: 'map' }); go('map', true); } else if (LES && LES.current >= 0) setupLesson(LES.current); else { setzen({ fpm: 600 }); go('rotor', true); } syncUi();
}, onLayout: resize });
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
