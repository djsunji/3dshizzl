// Start: Ablauf (Rotor in Zeitlupe oder Zeitlauf eines Flugs), Ansagen, Kameras, Werte oben rechts, Menüs, hell/dunkel, Grösse, Bildschleife.
/* ---------- Einstellen und Ablauf ---------- */
const FLAGS = { ring: false, rev: false, top2: false, mark: false, sweep: false, fr: 1 };
// Alles auf den Anfang, dann die Vorgaben o. ps (Grad ab dem Heck in Drehrichtung) hält Blatt 1 dort an
function setzen(o) {
  Object.assign(S, DEF, FLAGS, o || {}); if (!disc()) S.head = 'r44'; S.quiz = null; callT = 0; schKey = revKey = lKey = ''; luftRes(); hold = 0;
  if (S.ps !== null) halte(S.ps * DEG); if (!disc()) { FL = getFlight(flOpt()); setEv0(); startAt(S.from); }
}
function halte(p) { PSI = p; S.ps = p; S.play = false; S.sweep = false; syncUi(); }
function neuFlug() { FL = getFlight(flOpt()); setEv0(); startAt(S.from || 0); S.play = true; }
let EV = [], evI = 0, callMsg = null, callT = 0, hold = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
function setEv0() {
  const M = FL.M, L = [], add = (t, ...m) => { if (t !== undefined) L.push([t, ...m]); }, p = FL.o.pil;
  if (FL.o.kind === 'take') {
    if (p === 'fixed') { add(M.go, 'blue', 'Forward cyclic', 'The helicopter starts to move'); add(M.hold, 'amber', 'Hands still', 'All controls stay where they are'); add(FL.tEnd - 0.05, 'red', 'Flight stopped here', 'Rolled right, nose up'); }
    else { add(M.go, 'blue', 'Forward cyclic', p === 'coll' ? 'The collective stays where it is' : 'A little collective to stay level'); add(M.tr, 'amber', 'Vibration, roll to the right', 'Transverse flow: left cyclic'); add(M.e0, 'green', 'Translational lift takes hold', p === 'coll' ? 'It climbs without more collective' : 'Nose wants up: more forward cyclic'); add(M.e1, 'green', 'Through 24 kt', 'The old air stays behind'); }
  } else {
    add(0.4, 'blue', 'Approach', 'Slowing down for the hover'); if (p === 'late') { add(M.stop, 'red', 'Collective stays too low', 'The rotor loses translational lift'); add(M.pull, 'amber', 'Full collective', 'Too late'); add(FL.end === 'hard' ? FL.tEnd - 0.05 : undefined, 'red', 'Hard landing', fmt(rund(FL.vTD * FPM, 10)) + ' ft/min at touchdown'); }
    else { add(M.e1, 'amber', 'Below 24 kt', 'Raise the collective, power comes up'); add(M.e0, 'amber', 'Translational lift is gone', 'Back in its own downwash'); add(FL.tEnd - 2.5, 'green', 'Hover', 'With full hover power'); }
  }
  EV = L.sort((a, b) => a[0] - b[0]); setEv();
}
const setEv = () => { evI = EV.findIndex(e => e[0] >= S.t - 0.01); if (evI < 0) evI = EV.length; };
function startAt(t) { S.t = clamp(t || 0, 0, FL.tEnd); hold = 0; callT = 0; setEv(); luftRes(); }
let swK = 0;
function advance(dt) {
  if (disc()) {
    const H = HX(); PSI = (PSI + H.om * dt / S.rate) % TAU; XF += S.kt * KTM * dt * (S.air ? 1 : 0.25); if (S.sweep) { swK += dt * 9; const k = Math.min(120, Math.floor(swK)); if (k !== S.kt) S.kt = k; if (k >= 120) { S.sweep = false; syncUi(); } } else swK = 0; return;
  }
  const d = dt * S.fr; PSI = (PSI + 12 * d) % TAU; if (S.t >= FL.tEnd - 0.01) { hold += dt; if (hold > 3.6 && !S.quiz) startAt(S.from || 0); return; } S.t = Math.min(FL.tEnd, S.t + d); while (evI < EV.length && EV[evI][0] <= S.t) { const e = EV[evI++]; say(e[1], e[2], e[3]); }
}

/* ---------- Kameras ---------- */
const VIEWS = [['rotor', 'Rotor', 'Rotor'], ['top', 'Top', 'Top'], ['side', 'Side', 'Side'], ['behind', 'Behind', 'Behind'], ['blade', 'On the blade', 'Blade']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches, fest = v => v === 'blade';
const FOV = 38, tanF = Math.tan(FOV * DEG / 2);
// Bild neben die Werte oben rechts rücken
function frame(c) {
  const hud = $('#hud'), hw = !phone() && hud && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth * 0.5 : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k * 0.4, rt = c.t.clone().sub(c.p).normalize().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(0, 0, 1); rt.normalize().multiplyScalar(hw * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), fit = r => r / (tanF * clamp(as, 0.6, 1.5)), R = HX().R, D = disc(), t = HC.clone(), at = (d, r, dy, dx) => { const c = t.clone().add(V(dx || 0, dy || 0, 0)); return frame({ t: c, p: c.clone().add(d.normalize().multiplyScalar(fit(r))) }); };
  if (id === 'blade') { const a = rotOf(HX(), PSI, 0), f = V(Math.cos(a), 0, -Math.sin(a)), n = V(Math.sin(a), 0, Math.cos(a)).multiplyScalar(HX().dir), k = as < 1 ? 1.3 : 1; return { t: t.clone().addScaledVector(f, R * 0.62).addScaledVector(n, -0.35 * HX().dir), p: t.clone().addScaledVector(f, -R * 0.3 * k).addScaledVector(n, -R * 0.24 * k * HX().dir).add(V(0, R * 0.3 * k, 0)) }; }
  if (id === 'top') return at(V(-0.02, 1, 0), R * (D ? 1.3 : 1.7), 0, D ? 0.2 : 0);
  if (id === 'side') return S.air ? at(V(-0.04, 0.1, 1), R * 1.85, D ? -1.6 : -0.6, D ? -1.4 : 0) : D ? at(V(0, 0.06, 1), R * 1.25, -0.8) : at(V(0, 0.07, 1), R * 1.75, 0.2, 1);
  if (id === 'behind') return at(V(-1, D ? 0.2 : 0.16, 0), R * (D ? 1.32 : 1.7), D ? -0.5 : 0);
  return at(V(-0.8, S.berg ? 0.62 : 0.72, 0.34), R * (D ? 1.36 : 1.75), D && S.berg ? 0.5 : 0);
}
let tw = null, lastAnchor = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); camera.up.set(0, 1, 0); camera.lookAt(c.t); }
function go(id, instant) {
  const f0 = fest(S.view); if (fest(id) && !disc()) id = 'rotor'; S.view = id; placeAll(); controls.enabled = !fest(id); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); const far = !lastAnchor || lastAnchor.distanceTo(HC) > 12; lastAnchor = HC.clone();
  if (instant || far || fest(id) || f0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); if (!fest(id)) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(HC), t0: controls.target.clone().sub(HC), s: performance.now(), d: 900 }; dirty = true;
}
function followCam() { if (fest(S.view)) { setCam(camPose('blade')); lastAnchor = HC.clone(); return; } if (!lastAnchor) lastAnchor = HC.clone(); const d = HC.clone().sub(lastAnchor); lastAnchor.copy(HC); camera.position.add(d); controls.target.add(d); }

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const COLU = c => clamp((c - 0.02) / 0.25, 0, 1);
function hudHtml() {
  const c = CN, H = HX(); if (!c) return ''; let t = '';
  if (disc()) { t = row('Airspeed', S.kt + ' kt') + row('Induced velocity', f1(c.vi) + ' m/s') + row('Power needed', Math.round(power(H, H.m, S.kt).tot / HPW) + ' hp'); t += S.flap === 'none' ? row('Rolling moment', S.kt ? f1(Math.abs(c.roll) / 1000) + ' kNm ' + (c.roll > 0 ? 'right' : 'left') : 'none', S.kt ? 'bad' : 'ok') : row('Disc tilt', S.flap === 'trim' ? (S.kt ? 'held level' : 'level') : neig(c.A, 'back', 'forward')); return '<table>' + t + '</table>'; }
  const h = H0, x = clamp(h.cy / 0.11, -1, 1) * 20, y = -clamp(h.cx / 0.11, -1, 1) * 20; t = row('Airspeed', Math.round(h.ias) + ' kt') + (S.hw ? row('Ground speed', Math.round(Math.abs(h.u) / KTM) + ' kt') : '') + row('Height', Math.round(h.h / FTM) + ' ft') + row('Power', Math.round(h.P / HPW) + ' hp');
  return '<table>' + t + `</table><div class="heb"><svg viewBox="-27 -27 54 54" aria-label="Cyclic position"><circle r="26" fill="var(--ar-bg)" stroke="var(--ar-border)"/><path d="M-22 0H22M0 -22V22" stroke="var(--ar-muted)" stroke-width=".8"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" fill="#d6246e"/></svg><div>Cyclic<div style="margin-top:6px">Collective<i><u style="width:${(COLU(h.coll) * 100).toFixed(1)}%"></u></i></div></div></div>`;
}
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menüs ---------- */
let rotCh = 'rlift';
const MAPS = [['', 'None', ''], ['speed', 'Speed', 'Air meeting the blade'], ['aoa', 'Angle of attack', 'Red is close to the stall'], ['lift', 'Lift', 'Per metre of blade'], ['inflow', 'Downwash', 'Front and rear']], CHN = { rlift: 'Lift', raoa: 'Angle', rspeed: 'Speed', rflap: 'Flapping', sect: 'Section', vi: 'Downwash', pow: 'Power', blow: 'Blowback', ret: 'Limit' };
const PILS = { take: [['ok', 'Correct', 'Cyclic and collective'], ['coll', 'Collective fixed', 'See the free lift'], ['fixed', 'Hands still', 'All controls frozen']], land: [['ok', 'Correct', 'Collective comes up'], ['late', 'Too late', 'Collective stays low']] };
$('#headPick').innerHTML = [['r44', 'Robinson R44', '2 blades, counter-clockwise'], ['h125', 'Airbus H125', '3 blades, clockwise']].map(([k, a, b]) => `<button type="button" data-h="${k}">${a}<small>${b}</small></button>`).join('');
$('#mapPick').innerHTML = MAPS.map(([k, a, b]) => `<button type="button" data-m="${k}"${k ? '' : ' class="wide"'}>${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); $('#chSeg').innerHTML = Object.entries(CHN).map(([k, n]) => `<button type="button" data-x="${k}">${n}</button>`).join('');
const kl = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) { f(b.dataset); syncUi(); } });
kl('#headPick', d => { S.head = d.h; go(S.view, true); }); kl('#mapPick', d => { S.map = d.m; if (S.map) S.strobe = false; if (S.map && S.view === 'blade') go('rotor'); }); kl('#chSeg', d => { rotCh = d.x; }); kl('#flapSeg', d => { S.flap = d.x; });
kl('#kindSeg', d => { S.kind = d.x; S.pil = 'ok'; S.from = 0; neuFlug(); go(S.view, true); }); $('#pilPick').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.pil = b.dataset.p; neuFlug(); go(b.dataset.p === 'fixed' ? 'behind' : S.view, true); syncUi(); } });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); syncUi(); });
sl('#ktSl', v => { S.kt = v; S.sweep = false; }); sl('#exSl', v => { S.ex = v; }); const neu = () => { const t = S.t, p = S.play; neuFlug(); S.t = Math.min(t, FL.tEnd); setEv(); S.play = p; }; sl('#mSl', v => { S.m = v; neu(); }); sl('#hwSl', v => { S.hw = v; neu(); });
const SW = [['#arrBtn', 'arr'], ['#strBtn', 'strobe'], ['#berBtn', 'berg'], ['#ringBtn', 'ring'], ['#airBtn', 'air'], ['#uniBtn', 'uni'], ['#traBtn', 'trace'], ['#air2Btn', 'air']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (S[k]) { if (k === 'strobe') S.berg = false; if (k === 'berg') S.strobe = false; if (S.view === 'blade' && k !== 'arr' && k !== 'uni') go('rotor'); if (k === 'air' && S.view === 'top') go('side'); } luftRes(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.quiz === 'blade') return; S.play = !S.play; if (S.play) S.ps = null; else if (disc()) S.ps = PSI; syncUi(); }
const RATES = [120, 60, 40, 20, 10], FRS = [0.25, 0.5, 1, 2];
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { if (disc()) S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; else S.fr = FRS[(FRS.indexOf(S.fr) + 1) % FRS.length]; syncUi(); });
$('#tSl').addEventListener('input', e => { const v = +e.target.value; if (disc()) halte(v * DEG); else { S.play = false; S.t = v; hold = 0; callT = 0; setEv(); luftRes(); syncUi(); } });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } }, true);

const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function flTable() {
  const M = FL.M, at = t => t === undefined ? 'not reached' : `after ${f1(t)} s, ${Math.round(Math.abs(stateAt(FL, t).x - FL.x[0]))} m`; if (FL.o.kind === 'take') return tr('16 kt airspeed', at(M.e0)) + tr('24 kt airspeed', at(M.e1)) + tr('Result', FL.end === 'ok' ? 'climbing away' : 'rolled right, nose up', FL.end === 'ok' ? 'good' : 'bad');
  return tr('Most power', Math.round(Math.max(...FL.P) / HPW) + ' hp') + tr('Least power', Math.round(Math.min(...FL.P) / HPW) + ' hp') + tr('Result', FL.end === 'hard' ? 'hard landing, ' + fmt(rund(FL.vTD * FPM, 10)) + ' ft/min' : 'steady hover', FL.end === 'hard' ? 'bad' : 'good');
}
const FLCAP = { none: 'Same pitch all round, no flapping: the lift stays uneven.', free: 'Blades flap, cyclic held still: the disc tilts back.', trim: 'Cyclic forward: the disc stands straight again.' };
function legende() {
  if (S.view === 'blade') return S.arr ? [0, [[FARB.adv, 'More air than from rotation alone'], [FARB.ret, 'Less air']]] : null; const m = disc() ? S.berg && !S.map ? 'lift' : S.map : '';
  if (m) { const K = KARTE[m]; return [1, `<span>${K.n}</span><span class="skala"></span><span class="enden"><span>${K.a}</span><span>${K.b}</span></span>`]; }
  if (S.air) return [0, [[FRISCH, 'Fresh air'], [isDark() ? '#4f9bff' : AIRC.down, 'Has gone through the rotor']]];
  if (!disc()) return S.trace ? [0, [[WC.a, 'Below 10 kt'], [WC.b, '10 to 16 kt'], [WC.c, 'ETL, 16 to 24 kt'], [WC.d, 'Above 24 kt']]] : null;
  if (S.strobe) return [0, [[FARB.adv, 'More lift than its share'], [FARB.lift, 'About its share'], [FARB.ret, 'Less than its share']]]; if (S.arr) return [0, [[FARB.adv, 'More air than from rotation alone'], [FARB.ret, 'Less air'], [FARB.rev, 'Air from behind']]]; return null;
}
function syncUi() {
  const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))), D = disc(); placeAll();
  press('#headPick [data-h]', 'h', S.head); press('#mapPick [data-m]', 'm', S.map); press('#chSeg [data-x]', 'x', rotCh); press('#flapSeg [data-x]', 'x', S.flap); press('#kindSeg [data-x]', 'x', S.kind); press('#camSeg [data-v]', 'v', S.view); const bb = $('#camSeg [data-v=blade]'); bb.hidden = !D;
  const pp = $('#pilPick'), pk = D ? 'take' : S.kind; if (pp._k !== pk) { pp._k = pk; pp.innerHTML = PILS[pk].map(([k, a, b], i, A) => `<button type="button" data-p="${k}"${A.length % 2 && i === 0 ? ' class="wide"' : ''}>${a}<small>${b}</small></button>`).join(''); } press('#pilPick [data-p]', 'p', S.pil);
  $('#ktSl').value = S.kt; setOut('#ktOut', S.kt + ' kt'); $('#exSl').value = S.ex; setOut('#exOut', '×' + S.ex); $('#mSl').value = S.m; setOut('#mOut', fmt(S.m) + ' kg'); $('#hwSl').value = S.hw; setOut('#hwOut', S.hw ? Math.abs(S.hw) + ' kt ' + (S.hw > 0 ? 'headwind' : 'tailwind') : 'calm'); setOut('#flapCap', FLCAP[S.flap]); $('#rotCh').dataset.ch = rotCh; if (!D) setOut('#flTbl', flTable());
  for (const [id, k] of SW) $(id).checked = !!S[k]; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); const rb = $('#rateBtn'); setOut('#rateBtn', D ? '1:' + S.rate : '×' + S.fr); rb.title = D ? 'Slow motion' : 'Playback speed'; const ts = $('#tSl'); ts.max = D ? 360 : FL.tEnd.toFixed(2); ts.step = D ? 1 : 0.05; ts.setAttribute('aria-label', D ? 'Position of the blade' : 'Time in the flight');
  setOut('#hudT', HX().k + (D ? ' · level flight' : S.kind === 'land' ? ' · approach' : ' · take-off')); const l = legende(), lg = $('#legend'), ex = S.ex > 1 && (!D || (S.flap === 'free' && S.kt > 0)) && S.view !== 'blade' && !S.air ? `<span class="cap">Disc tilt drawn ×${S.ex}</span>` : ''; lg.hidden = !l && !ex; lg.classList.toggle('karte', !!(l && l[0])); setOut('#legend', (l ? l[0] ? l[1] : l[1].map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('') : '') + ex);
  if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Blade tip R44, rotation only', '215 m/s'], ['80 kt airspeed', '41 m/s more or less at the tip'], ['Transverse flow, vibration', 'about 10 to 20 kt'], ['Effective translational lift', '16 to 24 kt'], ['Highest point of the disc', 'about 90° after the most lift'], ['Lowest power, R44 in the model', 'about 55 kt'], ['Counter-clockwise rotor', 'advancing side right'], ['Clockwise rotor', 'advancing side left']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k / Math.min(2, renderer.getPixelRatio()); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); airMats.forEach(m => m.uniforms.uRes.value.set(stage.clientWidth, stage.clientHeight)); }
let rsW = 0;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); if (Math.abs(a0 - camera.aspect) > 0.05 && rsW && !tw) go(S.view, true); rsW = w; dirty = true; drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  placeAll(); controls.minDistance = 1.5; controls.maxDistance = 90;
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0.clone().add(HC), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(HC), c.t, e); camera.lookAt(controls.target); lastAnchor = HC.clone(); if (u >= 1) tw = null; } else { followCam(); if (!fest(S.view)) controls.update(); }
  const cp = camera.position; if (!fest(S.view) && cp.y < 0.5) { cp.y = 0.5; camera.lookAt(controls.target); }
  const nr = clamp(cp.distanceTo(HC) * 0.05, 0.05, 1); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(HC, 16); sky.position.copy(cp); zeichenStep(); schilder(); luftStep((dt || 0) * (disc() ? 1 : S.t >= FL.tEnd - 0.01 && FL.end !== 'ok' ? 0 : S.fr)); windStep(now / 1000); CU.step(); renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.TL_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.06); last = now; if (S.play) advance(dt); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 120) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } if (S.sweep) { setOut('#ktOut', S.kt + ' kt'); $('#ktSl').value = S.kt; } const ts = $('#tSl'); if (document.activeElement !== ts || S.play) ts.value = disc() ? PSI / DEG % 360 : S.t; if (LES && LES.current >= 0) lesAfter(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
camera.up.set(0, 1, 0); ortSync(); setzen({ arr: true, rate: 60 }); buildLessons(); buildInfo(); buildPractice(); applyTheme();
let tabJetzt = 'lessons';
Rahmen.init({ onTab: n => {
  if (n === tabJetzt) return; tabJetzt = n; S.les = false; if (n === 'practice') { newQuestion(); return; } quizOff();
  if (n === 'rotor') { setzen({ flap: 'free', strobe: true, ring: true }); go('rotor', true); } else if (n === 'take') { setzen({ kind: 'take', trace: true, view: 'side' }); go('side', true); } else if (LES && LES.current >= 0) setupLesson(LES.current); else { setzen({ arr: true, rate: 60 }); go('rotor', true); } syncUi();
}, onLayout: resize });
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
