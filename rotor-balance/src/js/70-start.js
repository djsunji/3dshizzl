// Start: Ablauf, Stellen von Rotor und Rumpf, Kameras, Werte oben rechts, Menüs, hell/dunkel, Grösse, Bildschleife.
const RATES = [40, 20, 10, 5];
let altY = 1.5, XF = 0, callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4600); }
/* ---------- Fehlerbilder ---------- */
function fehler(k, f) {
  const H = HD[k], st = neuSt(H), ws = BX[k].ws, g = x => Math.round(x / kLat(H) * 1000 / ws) * ws;
  if (f === 'mass' || f === 'both') st.fm[0] = k === 'r44' ? 8 : g(0.55); if (f === 'heavy1') st.fm[0] = 20; if (f === 'ice') st.fm[0] = g(1.4); if (f === 'chord') { st.fm[0] = 6; st.fs = 120; }
  if (f === 'track' || f === 'both') st.fh[0] = 6 * flatMm(H); if (f === 'climb' || f === 'both') st.fc[1] = 3 * TAB1 * H.R / 5.03; if (f === 'tail') st.tail = 0.6; return st;
}
function wechsel(k) { S.head = k; S.st = fehler(k, S.fault || 'clean'); S.sel = Math.min(S.sel, HD[k].N - 1); PTS.length = 0; WK = STK = ''; letzt = []; }
// Alles auf den Anfang, dann die Wünsche o
function setzen(o) { Object.assign(S, DEF, { head: S.head, clock: false, fault: 'clean' }, o); S.st = fehler(S.head, S.fault); FIX = S.kt ? 'none,' + S.kt : 'none,0'; PTS.length = 0; WK = STK = fahneKey = ''; letzt = []; ZT = 0; NRV = S.still ? 0 : 1; callT = 0; S.play = true; }
function advance(dt) { const H = HX(), z = S.still ? 0 : 1; NRV += clamp(z - NRV, -dt * 0.9, dt * 0.7); ZT += dt; const sl = dt / S.rate; PSI += H.om * S.nr / 100 * NRV * sl; if (PSI > 2e4 * PI) { PSI -= 2e4 * PI; letzt = []; } if (S.at === 'fly') XF += sl * S.kt * KTM; }
/* ---------- Bild stellen ---------- */
const HC = V(0, 0, 0);
function placeAll(dt) {
  for (const k in KOPFE) KOPFE[k].g.visible = k === S.head; const o = makeKopf(S.head), H = o.H; ausbau(o); const w = pose(H), r = ruettel(H), cg = o.G.hub - H.h, y = S.still || S.at === 'ground' ? 0 : S.kt ? 160 : 1.5;
  if (Math.abs(y - altY) > 10 || !S.play || !dt) altY = y; else altY += (y - altY) * Math.min(1, dt * 2.5);
  const roll = 0.8 * r.z / H.h, nick = r.nose * 0.75 / 1.9 + 0.4 * r.x / H.h * -1;
  o.g.position.set((S.kt && !S.still ? ((XF + 500) % 3200) - 500 : 0) + r.x * 0.3, altY + (altY < 0.02 && S.at !== 'ground' ? 0 : r.y + r.nose * 0.25) * (S.at === 'ground' ? 0.25 : 1), r.z * 0.2); o.kipp.position.set(0, cg, 0); o.kipp.rotation.set(roll * (S.at === 'ground' ? 0.3 : 1), r.tail / 6, (S.kt && !S.still ? -clamp(S.kt / 100, 0, 1.4) * 2.2 * DEG : 0) + nick * (S.at === 'ground' ? 0.3 : 1), 'YZX'); o.M.ROOT.position.set(0, -cg, 0);
  o.M.heck(PSI); o.M.lights(performance.now() / 1000, true); o.g.updateMatrixWorld(true); stellen(o, w);
  // Tilger: H125 Masse auf Federn, UH-60 pendelnde Gewichte, jeweils gegen die Schwingung
  const ab = S.st.abs, P = H.N * PSI, W = werte(); if (S.head === 'h125') { const g = o.M.byId['vibration-absorber'].g; g.visible = ab; const a = 0.028 * W.n / 0.2 * NRV; g.position.set(a * Math.cos(P), 0, a * Math.sin(P)); } if (S.head === 'uh60') { const f = o.K.SPIN.bif; f.visible = ab; f.w.forEach((q, i) => { q.rotation.y = 0.5 * clamp(W.n / 0.2, 0.2, 1.4) * NRV * Math.sin(3 * PSI + i * PI / 2); }); }
  o.bb.forEach((b, i) => { b.tab.rotation.z = 0; b.tab.rotation.x = -H.dir * S.st.tab[i] * 3 * DEG; const n = Math.min(10, S.st.w[i] ? Math.max(1, Math.round(S.st.w[i] / BXX().ws / (S.head === 'r44' ? 1 : 3))) : 0); b.W.forEach((m, j) => { m.visible = j < n; }); });
  if (o.sehne) { const c = S.st.ch, n = Math.ceil(Math.abs(c) / 40); o.sehne.forEach((m, j) => { m.visible = j < n; m.position.set(0, -0.03, -Math.sign(c) * (0.15 + j * 0.014)); }); }
  o.sensL.visible = o.sensV.visible = S.sens && ['heli', 'cabin'].includes(S.view);
  o.g.updateMatrixWorld(true);
  // Nabe ohne Zittern: Bahnen, Uhr und Kameras stehen ruhig, der Rumpf bewegt sich darunter
  HC.set(o.g.position.x - r.x * 0.3 - Math.sin(o.G.tilt) * o.G.hub * 0 , altY + o.G.hub, 0); NG.position.copy(nabe(o, _k1)); o.M.ROOT.getWorldQuaternion(NG.quaternion); NG.quaternion.multiply(_qa.setFromAxisAngle(_na.set(0, 0, 1), o.G.tilt)); NG.updateMatrixWorld(true);
  BAHN.visible = S.rings && NRV > 0.6 && ['heli', 'edge', 'top'].includes(S.view); if (BAHN.visible) bahnen(H); uhr(H); kraefte(H); blitze(H, dt || 0); fahne(H); schildWerte();
  FAHRT.visible = S.kt > 5 && !S.still && ['heli', 'edge', 'top'].includes(S.view); if (FAHRT.visible) FAHRT.set(_k1.copy(HC).add(_k2.set(H.R * 1.25, 0, 0)), _k2.set(1, 0, 0), (0.6 + S.kt / 60) * H.R / 5);
}
/* ---------- Kameras ---------- */
const VIEWS = [['heli', 'Helicopter', 'All'], ['cabin', 'Cabin', 'Cabin'], ['edge', 'Rotor edge', 'Edge'], ['tips', 'Blade tips', 'Tips'], ['blade', 'Trim tab', 'Tab'], ['head', 'Rotor head', 'Head'], ['top', 'Top', 'Top']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches, fest = v => v === 'blade', FOV = 38, tanF = Math.tan(FOV * DEG / 2);
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), fit = r => r / (tanF * clamp(as, 0.6, 1.5)), t = HC.clone(), H = HX(), R = H.R, o = kopf(), s = o.G.s, at = (d, r, off) => { const c = t.clone().add(off || V(0, 0, 0)); return { t: c, p: c.clone().add(d.normalize().multiplyScalar(fit(r))) }; };
  if (id === 'cabin') { const a = SITZE[S.head][0].at; return at(V(1.5, 0.5, 0.95), S.head === 'r44' ? 1.05 : 1.45, V(a[0] + 0.15, a[1] + 0.3 - o.G.hub, 0)); }
  if (id === 'edge') return at(V(0.34, 0.035, 1), R * 1.18, V(0, R * 0.02, 0)); if (id === 'top') return at(V(-0.02, 1, 0), R * (S.clock ? 1.36 : 1.2), V(0, 0, 0));
  if (id === 'head') return at(V(0.62, 0.42, 0.95), s * 1.5, V(s * 0.12, -s * 0.2, 0));
  if (id === 'tips') { const b = flug().b0, c = t.clone().addScaledVector(dirA, R * Math.cos(b)); c.y += R * Math.sin(b) + (S.flag ? -0.1 : 0); const q = S.flag ? _k1.copy(dirA).multiplyScalar(0.45).addScaledVector(quer, -0.55).normalize() : _k1.copy(dirA); return { t: c, p: c.clone().addScaledVector(q, fit(S.flag ? 0.95 : 0.4 + 0.16 * H.N)).add(V(0, S.flag ? 0.12 : 0.05, 0)) }; }
  if (id === 'blade') { const b = o.bb[S.sel], u = R / 5.03, k = as < 1 ? 1.3 : 1, z = H.dir, p = V(0, 0, 0), q = V(0, 0, 0); b.g.localToWorld(q.set(lerp(b.xk, b.xT, 0.42), 0, b.te * 0.4)); b.g.localToWorld(p.set(lerp(b.xk, b.xT, 0.1) - 0.2 * u, 0.85 * u * k, b.te + z * 1.75 * u * k)); return { t: q, p }; }
  return at(V(0.62, 0.17, 1), R * 1.24, V(-R * 0.12, -R * 0.13, 0));
}
let tw = null, lastAnchor = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); camera.up.set(0, 1, 0); camera.lookAt(c.t); }
function go(id, instant) {
  const f0 = fest(S.view); S.view = id; placeAll(); controls.enabled = !fest(id); const c = camPose(id); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); const far = lastAnchor && lastAnchor.distanceTo(HC) > 12; lastAnchor = HC.clone();
  if (instant || far || fest(id) || f0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); if (!fest(id)) controls.update(); tw = null; dirty = true; return; } tw = { p0: camera.position.clone().sub(HC), t0: controls.target.clone().sub(HC), s: performance.now(), d: 900 }; dirty = true;
}
function followCam() { if (fest(S.view)) { setCam(camPose('blade')); lastAnchor = HC.clone(); return; } if (!lastAnchor) lastAnchor = HC.clone(); const d = HC.clone().sub(lastAnchor); lastAnchor.copy(HC); camera.position.add(d); controls.target.add(d); }

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const H = HX(), w = werte(); if (S.still) return '<table>' + row('Rotor', 'stopped') + '</table>'; const l = v => v > 0.2 ? 'bad' : 'ok', L = LIM(H, w.v);
  return '<table>' + row('Sideways 1/rev', ips(w.lat), l(w.lat)) + row('Up-down 1/rev', ips(w.vert), l(w.vert)) + (phone() && S.only !== 'n' ? '' : row('Normal ' + H.N + '/rev', ips(w.n))) + (S.st.tail > 0.1 ? row('Tail rotor', ips(w.tail), 'bad') : '') + row('Track difference', f1(w.sp) + ' mm', w.sp > L ? 'bad' : 'ok') + (S.auto ? row('Autorotation rpm', f1(autoNr(H, S.st)) + '%', Math.abs(autoNr(H, S.st) - 100) > 1 ? 'bad' : 'ok') : '') + (phone() ? '' : row('Airspeed', S.at === 'ground' ? 'on ground' : S.kt ? S.kt + ' kt' : 'hover')) + '</table>';
}
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e._o !== v) { e._o = v; e.innerHTML = v; } }

/* ---------- Menü «Rotor» ---------- */
const FAULTS = [['clean', 'Healthy rotor', 'Only the normal shake'], ['mass', 'Heavy blade', 'Mass imbalance'], ['track', 'High blade', 'Out of track'], ['climb', 'Climbing blade', 'Grows with airspeed'], ['chord', 'Heavy across', 'R44: chordwise'], ['both', 'Several faults', 'Mass and track'], ['tail', 'Tail rotor', 'Fast buzz'], ['ice', 'Ice shed', 'From one blade']];
for (const id of ['#headPick', '#headPickJ']) { $(id).innerHTML = KEYS_B.map(k => `<button type="button" data-h="${k}">${HD[k].k}<small>${HD[k].N} blades</small></button>`).join(''); $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (id === '#headPickJ') { jobNeu(b.dataset.h); return; } if (S.fault === 'chord' && b.dataset.h !== 'r44') S.fault = 'mass'; wechsel(b.dataset.h); go(S.view, true); syncUi(); }); }
$('#faultPick').innerHTML = FAULTS.map(([k, a, b]) => `<button type="button" data-f="${k}">${a}<small>${b}</small></button>`).join('');
$('#faultPick').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.fault = b.dataset.f; S.st = fehler(S.head, S.fault); if (S.fault === 'climb' && S.kt < 60) S.kt = 100; PTS.length = 0; go(S.view); syncUi(); });
werkzeug($('#labTools'), false); werkzeug($('#jobTools'), true);
$('#onlySeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.only = b.dataset.x; syncUi(); } }); $('#chSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.chart = b.dataset.x; S.clock = b.dataset.x === 'polar' ? 'lat' : b.dataset.x === 'polarv' ? 'vert' : false; PTS.length = 0; syncUi(); } });
$('#ktSl').addEventListener('input', e => { S.kt = +e.target.value; S.at = 'fly'; syncUi(); }); $('#nrSl').addEventListener('input', e => { S.nr = +e.target.value; syncUi(); });
const SW = [['#ringBtn', 'rings'], ['#forceBtn', 'force'], ['#sensBtn', 'sens']]; for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (k !== 'sens' && S[k] && !['heli', 'edge', 'top'].includes(S.view) || k === 'sens' && S[k] && S.view !== 'cabin') go('heli'); syncUi(); });
$('#absBtn').addEventListener('change', e => { S.st = Object.assign({}, S.st, { abs: e.target.checked }); syncUi(); }); $('#flagBtn').addEventListener('change', e => { S.flag = e.target.checked; ZT = 0; if (S.flag) { S.at = 'ground'; S.kt = 0; go('tips', true); } else { S.at = 'fly'; go(S.view, true); } syncUi(); });
$('#jobNew').addEventListener('click', () => jobNeu()); $('#jobAgain').addEventListener('click', () => jobNeu()); $('#jobHint').addEventListener('click', jobTipp); $$('#jobRuns button').forEach((b, i) => b.addEventListener('click', () => jobRun(i)));
$('#jobCh').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.jch = b.dataset.x; S.clock = S.jch === 'polar' ? 'lat' : false; syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } }, true);
const ONLYN = { lat: 'Only the sideways shake shown', vert: 'Only the up-down shake shown', n: 'Only the blade rhythm shown', tail: 'Only the tail rotor shake shown' };
function syncUi() {
  // Kräfte: in den Lektionen immer, ausser im Rätsel
  werte(); const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))), H = HX(); if (S.les) S.force = ['mass', 'track', 'climb', 'both', 'chord', 'ice', 'heavy1'].includes(S.fault); if (S.quiz) S.force = QZ.q ? QZ.q.done !== null : false, S.rings = S.force || S.quiz !== 'fault';
  press('#headPick [data-h]', 'h', S.head); press('#headPickJ [data-h]', 'h', JOB.on ? S.head : ''); press('#faultPick [data-f]', 'f', S.fault); press('#onlySeg button', 'x', S.only); press('#camSeg [data-v]', 'v', S.view); press('#chSeg button', 'x', S.chart || 'spec'); press('#jobCh button', 'x', S.jch || 'polar');
  $$('#faultPick [data-f=chord]').forEach(b => { b.hidden = S.head !== 'r44'; }); wzSync($('#labTools')); jobSync(); $('#ktSl').value = S.kt; setOut('#ktOut', S.kt ? S.kt + ' kt' : 'hover'); $('#nrSl').value = S.nr; setOut('#nrOut', S.nr + '%'); for (const [id, k] of SW) $(id).checked = !!S[k]; $('#absBtn').checked = S.st.abs; $('#absRow').hidden = !BXX().abs; $('#flagBtn').checked = S.flag;
  const m = $('#mainCh'); m.dataset.ch = S.chart || 'spec'; $('#jobChC').dataset.ch = S.jch || 'polar'; $('#jobChC').hidden = !JOB.on || JOB.now === null; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '1:' + S.rate); setOut('#hudT', H.n);
  const L = []; if (!S.still) { L.push(`Slow motion 1:${S.rate}`); if (['heli', 'cabin', 'head'].includes(S.view)) L.push(`Shake drawn ×${VX}`); if (['heli', 'edge', 'tips'].includes(S.view)) L.push(`Track drawn ×${EXT()}`); if (S.only && !S.quiz) L.push(ONLYN[S.only]); } setOut('#legend', L.map(x => `<span>${x}</span>`).join('')); $('#legend').hidden = !L.length;
  if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() { $('#specs').innerHTML = [['1/rev sideways', 'mass, tip or chord weights'], ['1/rev up and down', 'track, pitch link or trim tab'], ['N/rev', 'normal, as many as blades'], ['Usual limit', '0.2 ips after balancing'], ['R44 track limits', '¼ inch hover, ⅜ inch in flight'], ['R44 pitch link', 'half a turn: 0.24°, about 6 mm']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k / Math.min(2, renderer.getPixelRatio()); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
let rsW = 0;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); if (Math.abs(a0 - camera.aspect) > 0.05 && rsW && !tw) go(S.view, true); rsW = w; dirty = true; drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  placeAll(dt); controls.minDistance = 0.6; controls.maxDistance = 90;
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0.clone().add(HC), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(HC), c.t, e); camera.lookAt(controls.target); lastAnchor = HC.clone(); if (u >= 1) tw = null; } else { followCam(); if (!fest(S.view)) controls.update(); }
  const cp = camera.position; if (cp.y < 0.5) { cp.y = 0.5; camera.lookAt(controls.target); } const nr = clamp(cp.distanceTo(HC) * 0.05, 0.05, 1); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(HC, ['head', 'cabin'].includes(S.view) ? 9 : 16); sky.position.copy(cp); windStep(now / 1000); CU.step(); renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.BAL_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.06); last = now; if (S.play) advance(dt); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { drawCharts(); if (now - lastUi < 120) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } if (LES && LES.current >= 0) lesAfter(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
camera.up.set(0, 1, 0); ortSync(); setzen({ head: 'r44', fault: 'mass' }); S.force = true; buildLessons(); buildInfo(); buildPractice(); applyTheme();
let tabJetzt = 'lessons';
Rahmen.init({ onTab: n => {
  if (n === tabJetzt) return; tabJetzt = n; S.les = false; if (n !== 'practice' && S.quiz) quizOff();
  if (n === 'practice') newQuestion(); else if (n === 'rotor') { setzen({ fault: 'mass', force: true }); S.clock = S.chart === 'polar' ? 'lat' : S.chart === 'polarv' ? 'vert' : false; go('heli', true); } else if (n === 'workshop') { if (JOB.on) { setzen({ view: 'heli', sens: true }); S.st = JOB.st; S.still = JOB.now === null; NRV = S.still ? 0 : 1; if (!S.still) S.kt = FAHRTEN[JOB.now]; S.clock = (S.jch || 'polar') === 'polar' ? 'lat' : false; go('heli', true); } else { setzen({ fault: 'clean', still: true, sens: true }); go('heli', true); } } else if (n === 'lessons' && LES) { if (LES.current >= 0) setupLesson(LES.current); else { setzen({ head: 'r44', fault: 'mass', force: true }); go('heli', true); } } syncUi();
}, onLayout: resize });
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
