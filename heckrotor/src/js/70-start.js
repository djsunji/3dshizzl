// Start: Zeitschritt und Ereignisse, Ansagen, Kameras, Werte oben rechts, Menü «Compare», hell/dunkel, Grösse, Bildschleife.
/* ---------- Ablauf ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s: RSIDE(s), b: RSIDE(b || '') }; callT = S.t + (ms || 4200) / 1000 * S.speed; }
const FEST = ['vs', 'kt', 'feet', 'eng', 'drv', 'cyc', 'rate', 'h0'];
function vonVorn() { const b = S.sz ? Object.assign({}, VORGABE, curSet, SZ[S.sz]) : Object.assign({}, VORGABE, curSet); if (S.sz) for (const k of FEST) S[k] = b[k]; callT = 0; beginn(); luftRes(); }
function advance(dt) {
  const D = dt * S.speed, n = Math.max(1, Math.ceil(D * 110)), s = S.st;
  for (let i = 0; i < n; i++) {
    S.t += D / n; while (S.ev && S.evI < S.ev.length && S.ev[S.evI][0] <= S.t) { const [, o, m] = S.ev[S.evI++]; Object.assign(S, o); if (m) { say(...m); } if (S.free) syncUi(); }
    S.rn = (S.rn || 0) + clamp(S.rate - (S.rn || 0), -0.55 * D / n, 0.55 * D / n); if (S.rate || S.rn) S.psiT = s.psi; else if (S.kt > 10) S.psiT = 0; schritt(s, flug(), D / n);
  }
  if (S.loop && S.t > S.loop) { vonVorn(); return; }
  // Ohne Ende weiterfliegen: Strecke und Höhe unbemerkt zurücksetzen
  if (s.x > 3000) { s.x -= 5000; luftRes(); } if (!S.loop && (s.vs < -0.5 && s.h < 12 && S.h0 > 12 || s.h > 420)) { s.h = 150; luftRes(); } if (Math.abs(s.z) > 400) s.z = 0; laufStep();
}

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['side', 'Side', 'Side'], ['top', 'Top', 'Top'], ['behind', 'Behind', 'Behind'], ['tail', 'Tail', 'Tail'], ['inside', 'Inside', 'Inside'], ['slice', 'Slice', 'Slice']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches;
// Nahansichten: Zielpunkt am Rumpf, Richtung der Kamera, halbe Breite (m)
const NAHV = {
  tail: { r44: [[-5.95, 2.0, 0], [-0.75, 0.32, -1], 1.75], h125: [[-6.2, 2.1, 0], [-0.75, 0.32, 1], 1.9], h145: [[-6.95, 2.5, -0.2], [-0.95, 0.24, -0.9], 1.75], md520: [[-4.35, 1.75, 0], [-1, 0.42, 0.5], 2.0] },
  inside: { r44: [[-5.87, 1.93, -0.2], [-0.5, 0.35, -1], 0.62], h125: [[-6.05, 1.985, 0.3], [-0.5, 0.35, 1], 0.7], h145: [[-6.97, 2.3, 0.05], [-0.34, 1.5, 0.12], 0.92], md520: [[-3.0, 1.75, 0], [-0.25, 0.42, 1], 2.9] },
  slice: { md520: [[SX, 1.52, 0], [-1, 0.03, 0.0], 1.18] },
};
const FOV = 38, tanF = Math.tan(FOV * DEG / 2), istNah = () => nah() && !S.fleet;
const heliC = () => { const s = S.st; if (S.fleet) return V(s.x - 0.8, HP0.y + 0.6, 1.5); if (istNah()) return bodyPt(NAHV[S.view][S.k][0]); return V(HP0.x - Math.cos(s.psi) * 2.0, HP0.y + 0.5, S.sz === 'drift' ? 0 : HP0.z - Math.sin(s.psi) * 2.0); };
function frame(c) {
  const hud = $('#hud'), hw = !phone() && hud && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth * 0.6 : 0;
  if (phone() || camera.aspect < 1.2) { const d = c.t.clone().sub(c.p), l = d.length(), r = d.clone().cross(V(0, 1, 0)); if (r.lengthSq() < 0.001) r.set(0, 0, 1); const u = r.cross(d).normalize().multiplyScalar(l * (phone() ? 0.055 : 0.065)); c = { t: c.t.clone().add(u), p: c.p.clone().add(u) }; }     // schmales Bild: die Werte stehen oben, der Hubschrauber rückt nach unten
  if (!hw) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k * 0.4, fw = c.t.clone().sub(c.p).normalize(), rt = fw.cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize().multiplyScalar(hw / 2 * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
function camPose(id) {
  const t = heliC(), as = Math.max(0.5, camera.aspect), dist = r => r / (tanF * clamp(as, 0.62, 1.7)), s = S.st;
  if (S.fleet) { const D = dist(as < 1 ? 17.5 : 17); return { t: t.clone().add(V(0, 0.2, 0)), p: t.clone().add(V(-0.88, 0.36, -0.48).normalize().multiplyScalar(D)) }; }
  if (istNah() && NAHV[id]) { const [, d, r] = NAHV[id][S.k], c = Math.cos(s.psi), q = Math.sin(s.psi), v = V(d[0] * c - d[2] * q, d[1], d[0] * q + d[2] * c).normalize().multiplyScalar(dist(r)); return frame({ t: t.clone(), p: t.clone().add(v) }); }
  const D = dist({ over: 8.2, side: 8.4, top: 8.6, behind: 7.2 }[id] * S.zoom);
  if (id === 'top') return frame({ t: t.clone(), p: t.clone().add(V(-D * 0.03, D * 1.03, 0)) });
  if (id === 'behind') { const b = t.clone().add(V(2.0, S.hang ? -0.6 : 0, 0)); return frame({ t: b, p: b.clone().add(V(-D, S.hang ? D * 0.02 : D * 0.2, 0)) }); }
  if (id === 'side') return frame({ t: t.clone(), p: t.clone().add(V(0, D * 0.08, D)) });
  return frame({ t: t.clone(), p: t.clone().add(V(-0.72, 0.46, 0.72).normalize().multiplyScalar(D)) });
}
let tw = null, lastA = null, lastPsi = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  if (S.fleet && id !== 'over') S.fleet = false; if (id === 'slice' && S.k !== 'md520') id = 'inside'; S.view = id; placeHeli(0);
  $$('#camSeg [data-v]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === id); b.hidden = b.dataset.v === 'slice' && S.k !== 'md520'; }); showBtn(id); lastA = heliC(); lastPsi = S.st.psi;
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(camPose(id)); tw = null; dirty = true; return; }
  const far = camera.position.distanceTo(lastA) > 80; tw = { p0: far ? camPose('over').p.sub(lastA) : camera.position.clone().sub(lastA), t0: far ? V(0, 0, 0) : controls.target.clone().sub(lastA), s: performance.now(), d: 1000 }; dirty = true;
}
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); camera.up.set(0, 1, 0); camera.lookAt(c.t); }
function followCam() {
  const an = heliC(), dp = S.st.psi - lastPsi; lastPsi = S.st.psi; if (!lastA) lastA = an.clone(); const c = Math.cos(dp), q = Math.sin(dp);
  for (const p of [camera.position, controls.target]) { p.sub(lastA); if (istNah()) { const x = p.x, z = p.z; p.x = x * c - z * q; p.z = x * q + z * c; } p.add(an); } lastA = an;
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const bar = (n, u, cls, txt, mid) => `<div class="tq ${cls || ''}"><span>${n}</span><i>${mid ? `<u style="left:${(50 + Math.min(0, u) * 50).toFixed(1)}%;width:${(Math.abs(u) * 50).toFixed(1)}%"></u><s style="left:50%"></s>` : `<u style="width:${(clamp(u, 0, 1) * 100).toFixed(1)}%"></u>`}</i><b>${txt}</b></div>`;
function hudHtml() {
  const s = S.st, H = H_(), vs = Math.round(s.vs * FPM / 50) * 50, r = s.r / DEG, p = clamp(s.P / H.Pmax / 1000, 0, 1.3), pd = clamp(s.ped * -H.dir, -1, 1), pz = Math.round(Math.abs(pd) * 100); let t = row('Airspeed', fmt(s.V / KTM) + ' kt') + row('Vertical speed', (vs > 0 ? '+' : '') + fmt(vs) + ' ft/min', '', true) + row('Rotor torque', kNm(s.Q)) + row(H.kind === 'notar' ? 'Slots + nozzle' : H.dev, fmt(Math.round(s.T / 10) * 10) + ' N') + row('Yaw rate', fmt(Math.abs(r)) + '°/s ' + (Math.abs(r) < 1 ? '' : r > 0 ? 'right' : 'left'), Math.abs(r) > 25 ? 'bad' : 'ok');
  return '<table>' + t + '</table><div class="tqs">' + bar('Power', p, p > 1 ? 'off' : p > 0.88 ? 'hi' : '', Math.round(p * 100) + '%') + bar('Pedal', pd, s.drv < 0.5 ? 'off' : '', pz < 2 ? '0' : (pd > 0 ? 'R ' : 'L ') + pz, true) + '</div>';
}
const hudB = $('#hudB'), callEl = $('#call');
function updCall() { const k = callMsg && S.t < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Compare» ---------- */
$('#typPick').innerHTML = [['r44', 'Open tail rotor'], ['h145', 'Fenestron'], ['md520', 'NOTAR'], ['h125', 'Rotor clockwise']].map(([k, b]) => `<button type="button" data-k="${k}">${TYP[k].n}<small>${b}</small></button>`).join('');
let MCH = 'anteil', frei = {};
// Freier Flug: Regler wirken sofort, keine Ereignisse
function freiAn(o) { Object.assign(frei, o); curSet = Object.assign({ k: S.k, view: S.view, air: S.air, force: S.force, drill: S.drill, kt: 0, vs: 0 }, frei); }
function freiFlug(o, neu) { const alt = Object.assign({}, S); S.fleet = false; S.ev = null; S.loop = 0; S.sz = null; S.cyc = true; S.hang = false; Object.assign(S, o); freiAn(o); S.h0 = S.kt > 10 || S.vs < 0 || S.vs > 0 ? 120 : 3.2; if (neu) { beginn(); luftRes(); } else { const s = S.st; if (s.gnd || Math.abs(S.h0 - s.h) > 60 && s.h < 12) { s.h = S.h0; luftRes(); } if (S.kt > 10 && alt.kt <= 10 && s.x > -100) s.x = -2600; } S.play = true; }
$$('#typPick [data-k]').forEach(b => b.addEventListener('click', () => { ton(null); freiFlug({ k: b.dataset.k, m: null, drv: true, eng: true }, true); go(S.view); syncUi(); }));
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); syncUi(); });
sl('#ktSl', v => freiFlug({ kt: v })); sl('#vsSl', v => freiFlug({ vs: v })); sl('#mSl', v => { S.m = v; }); sl('#paSl', v => { S.pa = v; }); sl('#pdSl', v => freiFlug({ feet: 'man', pman: -v / 100 * H_().dir }));
$('#feetSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.f === 'hold') S.psiT = S.st.psi; freiFlug({ feet: b.dataset.f, pman: S.st.ped }); syncUi(); });
$('#drvBtn').addEventListener('change', e => { freiFlug({ drv: e.target.checked, feet: e.target.checked ? 'hold' : 'fixed' }); if (S.drv) S.psiT = S.st.psi; else say('red', 'Tail drive fails', 'The torque reaction wins'); syncUi(); });
$('#engBtn').addEventListener('change', e => { freiFlug(e.target.checked ? { eng: true, vs: 0 } : { eng: false, vs: -1700, kt: Math.max(60, S.kt) }); if (!S.eng) say('blue', 'Autorotation', 'The torque reaction is gone'); syncUi(); });
const SW = [['#airBtn', 'air'], ['#forceBtn', 'force'], ['#drillBtn', 'drill'], ['#slotBtn', 'slots'], ['#statBtn', 'stat'], ['#evenBtn', 'even']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (k === 'even' && S.ton) ton(S.even ? 'even' : 'uneven'); luftRes(); syncUi(); });
$('#mchSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { MCH = b.dataset.c; syncUi(); } });
$('#tonBtn').addEventListener('click', () => { ton(S.ton ? null : S.k === 'h145' ? (S.even ? 'even' : 'uneven') : S.k === 'md520' ? 'md520' : 'r44'); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#againBtn').addEventListener('click', () => { vonVorn(); S.play = true; syncUi(); });
const RATES = [0.25, 0.5, 1]; $('#rateBtn').addEventListener('click', () => { S.speed = RATES[(RATES.indexOf(S.speed) + 1) % RATES.length]; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } }, true);
const tr = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
function tabelle() { const H = H_(), t = trimm(S.k, massNow(), S.kt * KTM, S.vs / FPM, rhoNow()), h = haenge(S.k, massNow(), t.need); return tr('Thrust needed at the tail', S.eng ? fmt(Math.round(t.need / 10) * 10) + ' N' : 'almost none') + (!S.eng ? '' : tr(H.kind === 'notar' ? 'Slots · nozzle · stabilisers' : H.dev + ' · fin', (H.kind === 'notar' ? pct(t.ss) + ' · ' : '') + pct(t.sd) + ' · ' + pct(t.sf)) + tr('Power at the tail', (t.Pt / t.Ptot * 100).toFixed(1) + '% of the total')) + (S.kt < 5 ? tr('Disc tilt · low skid', Math.abs(h.b / DEG).toFixed(1) + '° · ' + Math.abs(h.phi / DEG).toFixed(1) + '° ' + (mir() ? 'right' : 'left')) : ''); }
function legendItems() {
  if (!S.air || S.fleet) return []; const k = H_().kind; if (k === 'open') return []; if (k === 'fen') return S.st.drv < 0.5 ? [] : [['#1f6fff', 'Slow air'], ['#ff3d57', 'Fast air, low pressure']]; return S.view === 'slice' ? [['#1f6fff', 'Downwash'], ['#ffa814', 'Air from the slots'], ['#35c4ff', 'Pressure below outside'], ['#ff5a6a', 'Pressure above outside']] : [['#1f6fff', 'Downwash'], ['#ffa814', 'Air from the fan']];
}
function syncUi() {
  const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))), H = H_(); press('#typPick [data-k]', 'k', S.fleet ? '' : S.k); press('#camSeg [data-v]', 'v', S.view); press('#feetSeg [data-f]', 'f', S.feet === 'hold' ? 'hold' : 'man'); press('#mchSeg [data-c]', 'c', MCH);
  const m = $('#mSl'); m.min = H.mMin; m.max = H.mMax; m.value = massNow(); setOut('#mOut', fmt(massNow()) + ' kg'); $('#ktSl').value = S.kt; setOut('#ktOut', S.kt + ' kt'); $('#vsSl').value = S.vs; setOut('#vsOut', (S.vs > 0 ? '+' : '') + fmt(S.vs) + ' ft/min'); $('#paSl').value = S.pa; setOut('#paOut', fmt(S.pa) + ' ft'); const pd = Math.round(-S.pman * H.dir * 100); $('#pdBox').hidden = S.feet === 'hold'; $('#pdSl').value = pd; setOut('#pdOut', pd ? Math.abs(pd) + '% ' + (pd > 0 ? 'right' : 'left') : 'neutral');
  for (const [id, k] of SW) $(id).checked = !!S[k]; $('#drvBtn').checked = S.drv; $('#engBtn').checked = S.eng; $('#slotRow').hidden = S.k !== 'md520'; $('#statRow').hidden = $('#evenRow').hidden = S.k !== 'h145'; $('#tonBtn').textContent = S.ton ? 'Stop the sound' : 'Hear the tail'; $('#cmpCh').dataset.ch = MCH; setOut('#cmpTbl', tabelle());
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.speed); document.body.classList.toggle('flotte', !!S.fleet); setOut('#hudT', H.n + ' · ' + H.dev);
  const it = legendItems(); $('#legend').hidden = !it.length; setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('')); if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() { $('#specs').innerHTML = [['R44 tail rotor', '2 blades, 1.47 m, 2,426 RPM'], ['H145 Fenestron', '10 blades, 1.15 m, 3,117 RPM'], ['MD 520N', 'fan about 5,800 RPM, boom about 0.5 psi'], ['Tail power in the hover', 'about 5–15% of the total'], ['Slots of the NOTAR in the hover', 'about 60–70% of the force'], ['Pedal rule', 'more power: pedal on the side of the advancing-blade turn']].slice(0, 5).map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k / Math.min(2, renderer.getPixelRatio()); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); airMats.forEach(m => m.uniforms.uRes.value.set(stage.clientWidth, stage.clientHeight)); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.fov = FOV; camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); dirty = true; drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0, nAir = 0;
function render(now, dt) {
  if (ORT[S.site].visible !== true || BODU.uSite.value !== siteIx()) ortSync(); placeHeli((dt || 0) * S.speed);
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = heliC(); camera.position.lerpVectors(tw.p0.clone().add(a), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(a), c.t, e); camera.lookAt(controls.target); lastA = a; lastPsi = S.st.psi; if (u >= 1) tw = null; } else { followCam(); controls.update(); }
  const cp = camera.position, gy = 0.5 + Math.max(0, hAt(cp.x, cp.z)); if (cp.y < gy) { cp.y = gy; camera.lookAt(controls.target); }
  const nr = istNah() ? 0.06 : clamp(cp.distanceTo(HP0) * 0.03, 0.1, 8); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(HP0, S.st.h > 60 ? 260 : 40); sky.position.copy(cp); kraftStep(); cpStep(); luftStep((dt || 0) * S.speed); if (airMats.length !== nAir) { nAir = airMats.length; resizePx(); } windStep(now / 1000); CU.step(); if (S.play && dt) VERKEHR.forEach(f => f(dt));
  renderer.render(scene, camera); updLabels(); updCall();
}
function tick(now) { if (!window.HECK_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 110) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } if (LES && LES.current >= 0) lesAfter(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
camera.up.set(0, 1, 0); setze({ k: 'h145', fleet: true, view: 'over', force: false, air: false }); buildLessons(); buildInfo(); buildPractice(); applyTheme();
Rahmen.init({ onTab: n => { ton(null); if (n === 'practice') { if (!S.quiz) newQuestion(); } else { if (S.quiz) quizOff(); if (n === 'compare') { freiFlug({ kt: S.kt, vs: 0, drv: true, eng: true, feet: 'hold' }, true); S.force = S.drill = S.air = true; go(S.view); } else if (n === 'lessons' && LES && LES.current >= 0) { setupLesson(LES.current); } } syncUi(); dirty = true; }, onLayout: resize });
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
