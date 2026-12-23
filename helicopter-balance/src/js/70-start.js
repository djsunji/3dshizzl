// Start: Ablauf, Kameras, Werte oben rechts, Menüs «Load» und «Fly», selbst schweben, hell/dunkel, Grösse, Bildschleife.
/* ---------- Ablauf ---------- */
let brT = 0;
function advance(dt) {
  curCG(); if (!SIM) simSettle(); if (S.burn) { if (S.fuel > 0) { S.fuel = Math.max(0, S.fuel - S.f0 * dt / 12); brT = 0; } else { brT += dt; if (brT > 4) { S.fuel = S.f0; brT = 0; } } }
  const e = simEnv(); if (S.hand) handStep(dt); acc += dt; const n = Math.floor(acc * 240); acc -= n / 240; for (let i = 0; i < Math.min(n, 60); i++) step(SIM, e, 1 / 240); if (S.mode === 'fwd' && SIM.x > 3000) { SIM.x -= 6000; lastAnchor = null; }
  if (S.mode !== 'fwd' && Math.abs(SIM.x) > 60 && !S.hand) { SIM.x = clamp(SIM.x, -8, 8); lastAnchor = null; }
}
let acc = 0;
/* ---------- Kameras ---------- */
const VIEWS = [['side', 'Side', 'Side'], ['rear', 'Behind', 'Behind'], ['top', 'Top', 'Top'], ['load', 'Cabin', 'Cabin'], ['cg', 'CG', 'CG'], ['pilot', 'Pilot', 'Pilot']], BTN = v => v === 'load3' ? 'load' : v === 'top3' ? 'cg' : v;
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches, inCab = v => v === 'pilot';
const nahV = v => v === 'cg' || v === 'top3', heliC = () => nahV(S.view) ? cgP().clone() : V(HP0.x, HP0.y, HP0.z), FOV = 38, tanF = Math.tan(FOV * DEG / 2);
function frame(c) {
  const hud = $('#hud'), hw = !phone() && hud && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth * 0.7 : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k * 0.5, fw = c.t.clone().sub(c.p).normalize(), rt = fw.cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(0, 0, 1); rt.normalize().multiplyScalar(hw * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), g = S.ty === 'h145' ? 1.2 : 1, hz = S.ty === 'h145' && S.L.ho ? 1 : 0, dist = r => r / (tanF * clamp(as, 0.62, 1.55)), b = V(HP0.x, HP0.y, HP0.z), F0 = (t, d, r) => ({ t, p: t.clone().addScaledVector(d.normalize(), dist(r)) }), F = (t, d, r) => frame({ t, p: t.clone().addScaledVector(d.normalize(), dist(r)) });
  if (id === 'pilot') { const e = AC.eye; return { p: bodyPt(e), t: bodyPt([e[0] + 20, e[1] - 20 * Math.tan((as < 1 ? 20 : 17) * DEG), e[2] - (as < 1 ? 5 : 3.5)]), q: true }; }
  if (id === 'rear') return F0(b.add(V(0, 0.15 - hz * 1.1, hz * 0.5)), V(-1, 0.1, S.ty === 'h145' ? 0.16 : 0), (S.arms ? 3 : 4.2 + hz * 1.1) * g); if (id === 'top') return S.arms ? F(b.add(V(0.2, 0.3, 0)), V(-0.05, 1, 0.001), 3.1 * g) : F(b.add(V(-1, 0, 0)), V(-0.02, 1, 0), 7.6 * g);
  if (id === 'load') return F(b.add(V(0.2, 0.05, 0)), V(0.62, 0.42, 0.9), 3.3 * g); if (id === 'load3') return F(b.add(V(0.75, 0.2, 0)), V(0.28, 0.2, 1), 3.1 * g);
  if (id === 'cg') return F(b.copy(cgP()).add(V(0.02, 0, 0)), V(0.25, 0.62, 0.9), 0.3 * g); if (id === 'top3') return F(b.copy(cgP()), V(-0.55, 1, 0.02), 0.27 * g);
  return F(b.add(V(-0.9, 0.25, 0)), V(0, 0.06, 1), (!phone() && getComputedStyle($('#hud')).display !== 'none' ? 8.2 : 6.6) * g);
}
let tw = null, lastAnchor = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  const v0 = S.view, cab0 = inCab(v0); S.view = id; if (nahV(id)) S.plate = true; const cab = inCab(id); controls.enabled = !cab; curCG(); if (!SIM) simSettle(); placeHeli(0); const f = cab ? 68 : FOV; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); resizePx(); } const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === BTN(id))); showBtn(BTN(id)); lastAnchor = heliC(); dirty = true;
  if (instant || cab || cab0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); if (!cab) controls.update(); tw = null; return; } tw = { p0: camera.position.clone().sub(lastAnchor), t0: controls.target.clone().sub(lastAnchor), s: performance.now(), d: 1000 };
}
const _up = V(0, 1, 0);
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); if (c.q) camera.up.copy(_up.set(0, 1, 0).applyQuaternion(KIPP.quaternion)); else camera.up.set(0, 1, 0); camera.lookAt(c.t); camera.up.set(0, 1, 0); }
function followCam() { const an = heliC(); if (inCab(S.view)) { setCam(camPose(S.view)); lastAnchor = an; return; } if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); if (d.length() > 500) { lastAnchor = an; setCam(camPose(S.view)); return; } lastAnchor = an; camera.position.add(d); controls.target.add(d); }

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const c = curCG(), t = T_(), s = SIM, b = c.bad, p = s.c1 / DEG, r = s.c2 / DEG; if (S.hand) return '<table>' + row('In the circle', hM.t.toFixed(0) + ' of 20 s', hM.in ? 'ok' : '') + row('Away from the centre', Math.hypot(s.x, s.z).toFixed(1) + ' m', hM.in ? 'ok' : 'bad') + row('Nose', grd(s.pit / DEG, 'up', 'down')) + '</table>';
  return '<table>' + row('Mass', fmt(c.m) + ' kg', b.m ? 'bad' : 'ok') + row('CG along', fmt(c.x) + ' mm', b.f || b.a ? 'bad' : 'ok') + `<tr class="mi"><td>Limits</td><td>${fmt(c.lim.fwd)} to ${fmt(c.lim.aft)}</td></tr>` + row('CG across', vz(c.y) + ' mm', b.l || b.r ? 'bad' : 'ok') + `<tr class="mi"><td>Limit</td><td>±${fmt(c.lim.lat)}</td></tr>` + row('Nose', grd(s.pit / DEG, 'up', 'down')) + row('Stick', p < 0 ? Math.round(-p / t.stop.a * 100) + '% aft' : Math.round(p / t.stop.f * 100) + '% forward') + '</table>';
}
const hudB = $('#hudB'); function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }
const callEl = $('#call'); let callMsg = null, callT = 0; function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4000); }
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }

/* ---------- Menü «Load» ---------- */
let loCh = 'env', flCh = 'stick';
function loadMenu() {
  const t = T_(), box = $('#sitz'); if (box._k !== S.ty) { box._k = S.ty; box.innerHTML = t.items.map(q => `<div class="slrow"><span>${q.n}</span><output id="o_${q.id}"></output></div><input type="range" data-i="${q.id}" min="0" max="${q.max}" step="1" aria-label="${q.n}">`).join('');
    $$('#sitz [data-i]').forEach(e => e.addEventListener('input', () => { ladeL(e.dataset.i + '=' + e.value); if (S.hand) handOff(); syncUi(); })); $('#casePick').innerHTML = Object.entries(CASES[S.ty]).map(([k, [n]]) => `<button type="button" data-k="${k}">${n}</button>`).join(''); $$('#casePick [data-k]').forEach(b => b.addEventListener('click', () => act('case:' + b.dataset.k))); $('#fSl').max = fuelMax(t); }
  $$('#casePick [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === caseK)); for (const q of t.items) { const v = S.L[q.id] || 0, e = $(`#sitz [data-i="${q.id}"]`); if (document.activeElement !== e) e.value = v; setOut('#o_' + q.id, v ? fmt(v) + ' kg' : 'empty'); } $('#drBox').hidden = S.ty !== 'r44'; $('#drBtn').checked = !!S.L.doors;
}
function urteil() { const c = curCG(), b = c.bad, L = []; if (b.m) L.push('too heavy'); if (b.f) L.push('CG too far forward'); if (b.a) L.push('CG too far aft'); if (b.l) L.push('CG too far left'); if (b.r) L.push('CG too far right'); const o = CG0.bad, M = []; if (c.ok) { if (o.f) M.push('forward'); if (o.a) M.push('aft'); if (o.l) M.push('left'); if (o.r) M.push('right'); } return L.length ? ['bad', 'Outside: ' + L.join(', ')] : M.length ? ['warn', 'Inside now, but too far ' + M.join(' and ') + ' with empty tanks'] : ['ok', 'Inside the limits, also with empty tanks']; }
$('#tySeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.x !== S.ty) act('case:' + (b.dataset.x === 'h145' ? 'crew' : 'two')); });
$('#fSl').addEventListener('input', e => { S.burn = false; S.fuel = S.f0 = +e.target.value; caseK = ''; syncUi(); }); $('#drBtn').addEventListener('change', e => { act('doors:' + (e.target.checked ? 1 : 0)); }); $('#burnBtn').addEventListener('click', () => { if (S.burn) { S.burn = false; S.fuel = S.f0; } else burnOn(); syncUi(); });
const seg3 = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) { f(b.dataset.x); syncUi(); } }); seg3('#loSeg', x => { loCh = x; }); seg3('#flSeg', x => { flCh = x; });

/* ---------- Menü «Fly» ---------- */
seg3('#moSeg', x => { if (S.hand) handOff(); if (x === 'ground' && S.L.ho) { delete S.L.ho; caseK = ''; } S.mode = x; if (x === 'fwd' && !S.V) S.V = 80; if (x === 'fwd' && ['rear', 'cg', 'top3'].includes(S.view)) go('side'); });
$('#vSl').addEventListener('input', e => { S.V = +e.target.value; syncUi(); }); $('#wSl').addEventListener('input', e => { S.wind = +e.target.value; syncUi(); }); $('#wdSl').addEventListener('input', e => { S.wdir = +e.target.value; syncUi(); });
const SW = [['#xrBtn', 'xray'], ['#liBtn', 'line'], ['#foBtn', 'force'], ['#plBtn', 'plate'], ['#trBtn', 'trail']]; for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; syncUi(); });
seg3('#armSeg', x => { S.arms = x === '0' ? '' : x; if (S.arms) go(S.arms === 'x' ? 'load3' : 'top'); });
/* ---------- Selbst schweben: der Knüppel bleibt, wo man ihn hinstellt ---------- */
const KEYS = { ArrowUp: 'f', ArrowDown: 'b', ArrowLeft: 'l', ArrowRight: 'r' }, HIN = { k: {}, x: 0, y: 0 }, hM = { t: 0, in: false, done: false };
const HAND = () => { const s = T_().stop; return [(HIN.y > 0 ? HIN.y * s.f : HIN.y * s.a) * DEG, (HIN.x > 0 ? HIN.x * s.r : HIN.x * s.l) * DEG]; };
function handOn() { S.mode = 'hover'; S.V = 0; S.burn = false; if (S.L.ho) delete S.L.ho; S.hand = false; simSettle(); const st = T_().stop, q = trimNow(); S.hand = true; HIN.k = {}; HIN.y = clamp(q.c1 / DEG / (q.c1 > 0 ? st.f : st.a), -1, 1) * 0.55; HIN.x = clamp(q.c2 / DEG / (q.c2 > 0 ? st.r : st.l), -1, 1) * 0.5; Object.assign(hM, { t: 0, in: false, done: false }); document.body.classList.add('hand-on'); S.play = true; S.line = false; S.plate = false; S.trail = false; S.arms = ''; go(S.view === 'pilot' ? 'pilot' : 'rear', true); zeigStick(); say('blue', 'You have the cyclic', COARSE ? 'Drag the stick. It stays where you leave it' : 'Arrow keys or drag the stick. It stays where you leave it', 6000); syncUi(); }
function handOff() { if (!S.hand) return; S.hand = false; document.body.classList.remove('hand-on'); callT = 0; lastAnchor = null; if (SIM && Math.hypot(SIM.x, SIM.z) > 3) simSettle(); }
function handStep(dt) {
  const K = HIN.k, s = SIM; HIN.x = clamp(HIN.x + ((K.r ? 1 : 0) - (K.l ? 1 : 0)) * 0.4 * dt, -1, 1); HIN.y = clamp(HIN.y + ((K.f ? 1 : 0) - (K.b ? 1 : 0)) * 0.4 * dt, -1, 1); if (K.f || K.b || K.l || K.r) zeigStick();
  const d = Math.hypot(s.x, s.z); hM.in = d < 1.5; if (!hM.done) { hM.t = hM.in ? hM.t + dt : Math.max(0, hM.t - dt * 0.5); if (hM.t >= 20) { hM.done = true; hM.t = 20; say('green', 'Well held', '20 seconds over the circle', 6000); } } if (d > 18 || Math.abs(s.pit) > 35 * DEG || Math.abs(s.rol) > 35 * DEG) { const w = Math.abs(s.x) > Math.abs(s.z) ? (s.x > 0 ? 'forward' : 'back') : s.z > 0 ? 'right' : 'left'; handOn(); say('red', 'Too far ' + w, 'Move the stick against the drift, then try again', 5000); }
}
const stE = $('#stR'), stI = stE.querySelector('i'); function zeigStick() { const q = stE.clientWidth / 2 * 0.6; stI.style.transform = `translate(${HIN.x * q}px,${-HIN.y * q}px)`; }
{ let pid = null; const mv = ev => { const r = stE.getBoundingClientRect(), q = r.width / 2; HIN.x = clamp((ev.clientX - r.left - q) / (q * 0.6), -1, 1); HIN.y = clamp(-(ev.clientY - r.top - q) / (q * 0.6), -1, 1); zeigStick(); }; stE.addEventListener('pointerdown', ev => { pid = ev.pointerId; stE.setPointerCapture(pid); mv(ev); ev.preventDefault(); }); stE.addEventListener('pointermove', ev => { if (ev.pointerId === pid) mv(ev); }); for (const n of ['pointerup', 'pointercancel']) stE.addEventListener(n, ev => { if (ev.pointerId === pid) pid = null; }); }
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); } $('#playBtn').addEventListener('click', togglePlay); $('#handBtn').addEventListener('click', () => { if (S.hand) handOff(); else handOn(); syncUi(); }); $('#handX').addEventListener('click', () => { handOff(); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } if (S.hand && KEYS[e.key]) { HIN.k[KEYS[e.key]] = 1; e.preventDefault(); e.stopPropagation(); } }, true);
document.addEventListener('keyup', e => { if (KEYS[e.key]) HIN.k[KEYS[e.key]] = 0; }, true); window.addEventListener('blur', () => { HIN.k = {}; });

function syncUi() {
  curCG(); if (!SIM) simSettle(); const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))); press('#camSeg [data-v]', 'v', BTN(S.view)); press('#tySeg [data-x]', 'x', S.ty); press('#loSeg [data-x]', 'x', loCh); press('#flSeg [data-x]', 'x', flCh); press('#moSeg [data-x]', 'x', S.hand ? '' : S.mode); press('#armSeg [data-x]', 'x', S.arms || '0'); loadMenu();
  $('#loCv').dataset.ch = loCh; $('#flCv').dataset.ch = flCh; for (const [id, k] of SW) $(id).checked = !!S[k]; $('#vBox').hidden = S.mode !== 'fwd'; $('#wBox').hidden = S.mode === 'fwd'; $('#vSl').value = S.V; setOut('#vOut', S.V + ' kt'); $('#wSl').value = S.wind; setOut('#wOut', S.wind ? S.wind + ' kt' : 'calm'); $('#wdSl').value = S.wdir; setOut('#wdOut', { 0: 'the front', 90: 'the right', 180: 'behind', 270: 'the left' }[S.wdir] || S.wdir + '° right of the nose');
  $('#burnBtn').textContent = S.burn ? 'Stop, back to take-off fuel' : 'Burn the fuel in fast forward'; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#handBtn').textContent = S.hand ? 'Give back control' : 'Take the cyclic'; setOut('#hudT', S.hand ? 'You hold the hover' : T_().n); if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function fuelUi() { const e = $('#fSl'); if (document.activeElement !== e || S.burn) e.value = S.fuel; setOut('#fOut', fmt(S.fuel) + ' kg · ' + fmt(S.fuel / T_().rho) + ' L'); const u = urteil(), el = $('#urteil'); if (el.textContent !== u[1]) { el.textContent = u[1]; el.className = 'urteil ' + u[0]; } }
function buildInfo() { $('#specs').innerHTML = [['R44 II maximum mass', '1,134 kg'], ['R44 CG range at low mass', '2,337 to 2,604 mm'], ['R44 CG range at maximum mass', '2,362 to 2,489 mm'], ['R44 lateral limit', '±76 mm, aft ±38 mm'], ['R44 usable fuel (bladder tanks)', '112 + 64 L'], ['H145 maximum mass', '3,800 kg'], ['H145 lateral limit', '±100 mm, above 3,000 kg ±80 mm']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k / Math.min(2, renderer.getPixelRatio()); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); if (Math.abs(a0 - camera.aspect) > 0.03 && AC && !tw) { lastAnchor = heliC(); setCam(camPose(S.view)); } dirty = true; drawCharts(true); }
window.addEventListener('resize', resize); new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  if (ORT[S.site].visible !== true || BODU.uSite.value !== siteIx()) ortSync(); placeHeli(dt || 0);
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = heliC(); camera.position.lerpVectors(tw.p0.clone().add(a), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(a), c.t, e); camera.lookAt(controls.target); lastAnchor = a; if (u >= 1) tw = null; } else { followCam(); if (!inCab(S.view)) controls.update(); }
  const cp = camera.position, gy = 0.4 + Math.max(0, hAt(cp.x, cp.z)); if (!inCab(S.view) && cp.y < gy) { cp.y = gy; camera.lookAt(controls.target); } camera.updateMatrixWorld();
  const nr = inCab(S.view) ? 0.08 : clamp(cp.distanceTo(controls.target) * 0.05, 0.05, 8); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(HP0, HP0.y > 60 ? 200 : 14); sky.position.copy(cp); zeichenStep(); schilderText(); windStep(now / 1000); CU.step(); if (S.play && dt) VERKEHR.forEach(f => f(dt)); renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.HBAL_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 110) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } fuelUi(); lesAfter(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; }); controls.minDistance = 0.5; controls.maxDistance = 400;
setLoad('r44', CASES.r44.two[1], CASES.r44.two[2]); simSettle(); ortSync(); buildLessons(); buildInfo(); buildPractice(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else { if (S.quiz) { quizOff(); zustand({ c: 'two', view: n === 'load' ? 'load' : 'side' }); go(S.view); } if (n === 'lessons' && S.hand) handOff(); if (n === 'load' && !['load', 'cg', 'top3', 'load3'].includes(S.view) && !S.hand) go('load'); } syncUi(); }, onLayout: resize });
if (LES.current < 0) go('side', true);
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
