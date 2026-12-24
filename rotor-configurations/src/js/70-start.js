// Start: Ablauf (stetiger Flug, Rotoren in Zeitlupe), Kameras, Werte oben rechts, Menüs, hell/dunkel, Grösse, Bildschleife.
/* ---------- Einstellen und Ablauf ---------- */
const FLAGS = { groesse: false, zeigCg: false, klappe: false, haken: false };
function setzen(o) { Object.assign(S, DEF, FLAGS, o || {}); S.quiz = null; lKey = ''; PHASE = 0; swK = 0; KLB = 0; XF = 0; stkNull(); luftRes(); }
function stkNull() { for (const k in STK) STK[k] = 0; for (const k in HANDL) HANDL[k] = 0; }
let swK = 0;
function advance(dt) {
  // An der Servo Flap steht der Rotor im Bild still, damit die kleine Bewegung zu sehen ist
  if (S.view === 'klappe') PS.mesh = 5.35; else for (const id of IDS) PS[id] = (PS[id] + HD[id].om * dt / S.rate) % (TAU * 60); PHASE += dt; if (S.hand) handStep(dt); XF += (S.gnd ? 0 : S.kt * KTM) * dt * 0.3;
  if (S.sweep) { swK += dt * 8; const mx = quad() ? 160 : HD[S.id].vne, k = Math.min(mx, Math.floor(swK)); S.kt = k; if (k >= mx) { S.sweep = false; syncUi(); } } else swK = 0;
}

/* ---------- Kameras ---------- */
const VIEWS = [['front', 'Front', 'Front'], ['side', 'Side', 'Side'], ['top', 'Top', 'Top'], ['behind', 'Behind', 'Behind'], ['rotor', 'Close up', 'Close']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches;
const FOV = 38, tanF = Math.tan(FOV * DEG / 2);
// Bild neben die Werte oben rechts rücken
function frame(c) {
  const hud = $('#hud'), hw = !phone() && hud && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth * 0.45 : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k * 0.4, rt = c.t.clone().sub(c.p).normalize().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(0, 0, 1); rt.normalize().multiplyScalar(hw * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
// rw: halbe Breite, rh: halbe Höhe des Bildinhalts (m)
function camPose(id) {
  const as = Math.max(0.45, camera.aspect), t = HC.clone(), at = (d, rw, rh, dy, dx, dz) => { const D = Math.max(rw / (tanF * as), rh / tanF) * 1.06, c = t.clone().add(V(dx || 0, dy || 0, dz || 0)); return frame({ t: c, p: c.clone().addScaledVector(d.normalize(), D) }); }, k = S.kraft ? 1 : 0, id1 = S.id;
  if (quad()) { if (id === 'top') return at(V(-0.02, 1, 0), 24, 31); if (id === 'side') return at(V(0.12, 0.5, 1), 27, 17); if (id === 'behind') return at(V(-1, 0.5, 0.12), 25, 21); return at(V(1, 0.5, 0.14), 25, 21); }
  if (id === 'klappe') { PS.mesh = 5.35; const q = flz('mesh').rot[0].bl[KLB].q, u = q.userData.vh; q.updateWorldMatrix(true, false); q.localToWorld(t.set(0.75 * HD.mesh.R, 0, -u * 0.1)); const e = V(0.75 * HD.mesh.R + 1.0, 1.25, -u * 2.1); return at(q.localToWorld(e).sub(t), 1.15, 0.8); }
  if (id === 'rotor') { t.copy(NAB[0]); if (id1 === 'tandem') { t.lerp(NAB[1], 0.5); return at(V(0.25, 0.42, 1), 8.6, 4); } if (id1 === 'coax') { t.lerp(NAB[1], 0.5); return at(V(0.85, 0.22, 0.8), 2.9, 1.75); } if (id1 === 'mesh') { t.z = 0; return at(V(1, 0.62, 0.34), 2.9, 2.0, 0.2); } return at(V(0.6, 0.4, 0.8), 4.5, 2.4); }
  const wB = { single: 8.8, tandem: 9.8, coax: 8.6, mesh: 8.1 }[id1], lB = { single: 11, tandem: 16, coax: 8.8, mesh: 8.8 }[id1], mL = id1 === 'single' ? -2.6 : id1 === 'mesh' ? -0.4 : 0;
  if (S.man) { if (id === 'side') return at(V(0.1, 0.14, 1), 11.5, 4.6, 0.2, S.man === 'front' ? 3 : 0); if (id === 'front') return at(V(1, 0.16, S.man === 'front' ? 0.7 : 0.18), 11.5, 4.6, 0.2, 1.5, S.man === 'side' ? 2 : 0); }
  if (id === 'top') return at(V(-0.02, 1, 0), wB + 0.7, lB + 0.4, 0, mL); if (id === 'side') return at(V(S.air ? 0.04 : 0.02, S.air ? 0.04 : 0.09, 1), lB + (S.air ? 3 : 0.8), 5.8 + k * 1.6 + (S.air ? 1.8 : 0), (S.air ? -1 : 0) + k * 0.8, mL * 0.7); if (id === 'behind') return at(V(-1, 0.22, 0), wB + 0.8, 5.4 + k * 1.6, 0.2 + k * 1.1);
  if (S.gap) return at(V(1, 0.03, 0), wB + 0.4, 5, 0.6); if (S.teil) return at(V(1, 0.1, 0), 8.6, 6, 2);
  return at(V(1, 0.3, S.air ? 0.02 : S.kraft || S.mom ? 0.2 : 0.55), wB + 1.4, 5.8 + k * 1.6, 0.2 + k * 1.1);
}
let tw = null, lastAnchor = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); camera.up.set(0, 1, 0); camera.lookAt(c.t); }
function go(id, instant) {
  if ((id === 'rotor' || id === 'klappe') && quad()) id = 'front'; if (id === 'klappe' && S.id !== 'mesh') id = 'rotor'; S.view = id; placeAll(); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); const far = !lastAnchor || lastAnchor.distanceTo(HC) > 30; lastAnchor = HC.clone();
  if (instant || far || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(HC), t0: controls.target.clone().sub(HC), s: performance.now(), d: 900 }; dirty = true;
}
function followCam() { if (!lastAnchor) lastAnchor = HC.clone(); const d = HC.clone().sub(lastAnchor); lastAnchor.copy(HC); camera.position.add(d); controls.target.add(d); }

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
// Balken der Drehmomente auf den Rumpf: nach rechts und nach links, je Rotor in seiner Farbe
function momBild(c) { const L = momente(Object.assign({}, c)), q0 = Math.max(1, ...momente(zustand(S.id, S.kt, S.cg)).map(Math.abs)) * 1.6, F = L.map((_, i) => c.Tt && i === L.length - 1 ? FARB.heck : i ? FARB.r1 : FARB.r0), sum = L.reduce((a, b) => a + b, 0) / q0; return `<div class="mom"><svg viewBox="0 0 220 ${L.length * 13 + 4}" aria-label="Turning moments on the fuselage">${L.map((m, i) => { const w = Math.min(108, Math.abs(m) / q0 * 108); return `<rect x="${m > 0 ? 110 : 110 - w}" y="${2 + i * 13}" width="${w.toFixed(1)}" height="9" rx="2" fill="${F[i]}"/>`; }).join('')}<path d="M110 0V${L.length * 13 + 4}" stroke="var(--ar-text)" stroke-width="1.5"/></svg><div><span>nose left</span><b class="${Math.abs(sum) < 0.05 ? '' : 'bad'}">${Math.abs(sum) < 0.05 ? 'balanced' : sum > 0 ? 'turns right' : 'turns left'}</b><span>nose right</span></div></div>`; }
function hudHtml() {
  const c = CN; if (!c) return '';
  if (quad()) { const f = (n, g) => `<tr><td>${n}</td>${IDS.map(id => `<td>${g(id, CT[id])}</td>`).join('')}</tr>`; return `<table class="q"><tr><th></th><th>UH-60</th><th>CH-47</th><th>Ka-32</th><th>K-MAX</th></tr>` + f('kt', id => Math.round(ktOf(id))) + f('kW/t', (id, q) => Math.round(q.P / HD[id].m)) + f('t', id => f1(HD[id].m / 1000)) + '</table>'; }
  let t = S.gnd ? row('Rotors', 'turning') : row('Airspeed', Math.round(c.kt) + ' kt') + (S.pw < 0.98 ? row('Engine power', proz(S.pw) + (S.pw < 0.03 ? ', autorotation' : '')) : row('Power', fmt(rund(c.P / 1000, 10)) + ' kW')) + row('Mass', f1(c.H.m / 1000) + ' t');
  if (!S.gnd && c.H.nR > 1 && (S.kraft || S.ctl || S.hand)) t += c.T1.map((v, i) => row(RN[S.id][i], kn(v))).join(''); return '<table>' + t + '</table>' + (S.mom || S.hand || (paar(S.id) && S.ctl === 'yaw') ? momBild(c) : '');
}
const hudB = $('#hudB');
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menüs ---------- */
let cmpCh = 'pow';
const CHN = { pow: 'Speed', teil: 'Hover power', dload: 'Disc loading', gier: 'Pedal effect', spalt: 'Blade gap', naht: 'Timing', hinten: 'Rear rotor' }, CHID = { gier: ['coax', 'mesh'], spalt: ['coax'], naht: ['mesh'], hinten: ['tandem'] };
const CAPT = { pow: 'Tap to set the speed.', teil: 'Each at its highest mass without a load on the hook.', dload: 'Less mass per square metre of disc needs less power in the hover.', gier: 'Differential collective on the Ka-32 and the K-MAX. Tap to set the power.', spalt: 'Ka-32: smallest gap between the blade tips. Tap to set the speed.', naht: 'K-MAX: turn one rotor against the other. Tap to choose a timing error.', hinten: 'CH-47F: the rear rotor works in the downwash of the front rotor.' };
const PICKS = [['quad', 'All four', 'Side by side'], ...IDS.map(id => [id, HD[id].kurz, HD[id].art])], pickHtml = PICKS.map(([k, a, b]) => `<button type="button" data-i="${k}"${k === 'quad' ? ' class="wide"' : ''}>${a}<small>${b}</small></button>`).join('');
$('#idPick').innerHTML = $('#idPick2').innerHTML = pickHtml; $('#chSeg').innerHTML = Object.entries(CHN).map(([k, n]) => `<button type="button" data-x="${k}">${n}</button>`).join('');
const klick = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) { f(b.dataset); syncUi(); } });
function nimm(id) { S.id = id; S.sweep = false; if (!quad()) S.kt = Math.min(S.kt, HD[id].vne); if (!paar(id)) S.pw = 1; S.cg = 0; S.ph = 90; stkNull(); if (quad()) S.air = false; S.gap = cmpCh === 'spalt' && id === 'coax' && !S.hand; S.naht = cmpCh === 'naht' && id === 'mesh' && !S.hand; luftRes(); go(S.view === 'klappe' ? 'rotor' : S.view, true); }
klick('#idPick', d => nimm(d.i)); klick('#idPick2', d => { nimm(d.i); if (CHID[cmpCh] && !CHID[cmpCh].includes(S.id)) cmpCh = 'pow'; });
klick('#chSeg', d => { cmpCh = d.x; const w = CHID[cmpCh]; S.pw = 1; S.ctl = ''; nimm(w ? (w.includes(S.id) ? S.id : w[0]) : cmpCh === 'teil' || cmpCh === 'dload' ? 'quad' : S.id); if (cmpCh === 'gier') { S.ctl = 'yaw'; S.kt = 60; } if (cmpCh === 'naht') { S.rate = 30; go('rotor'); } else if (cmpCh === 'spalt') go('front'); else if (cmpCh === 'hinten') { S.kt = 70; S.air = true; go('side', true); } });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); syncUi(); });
sl('#ktSl', v => { S.kt = quad() ? v : Math.min(v, HD[S.id].vne); S.sweep = false; }); sl('#pwSl', v => { S.pw = v / 100; });
const STN = { pitch: ['Stick', 'forward', 'back'], roll: ['Stick', 'right', 'left'], yaw: ['Pedals', 'right', 'left'], up: ['Collective', 'up', 'down'] };
for (const k in STN) sl('#st_' + k, v => { STK[k] = v / 100; }); $('#stNull').addEventListener('click', () => { stkNull(); syncUi(); });
const SW = [['#krBtn', 'kraft'], ['#moBtn', 'mom'], ['#airBtn', 'air'], ['#umBtn', 'umk'], ['#kr2Btn', 'kraft'], ['#air2Btn', 'air'], ['#schBtn', 'scheibe'], ['#drBtn', 'dreh']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; luftRes(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
const RATES = [60, 30, 12, 5];
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } }, true);

const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
const WER = { single: { pitch: 'Disc tilts forward or back', roll: 'Disc leans to the side', yaw: 'Tail rotor thrust', up: 'Pitch on the main rotor' }, tandem: { pitch: 'Differential collective, front against rear', roll: 'Both discs lean to the side', yaw: 'Discs lean to opposite sides', up: 'Pitch on both rotors' }, coax: { pitch: 'Both discs tilt', roll: 'Both discs lean', yaw: 'Differential collective, upper against lower', up: 'Pitch on both rotors' }, mesh: { pitch: 'Both discs tilt', roll: 'Both discs lean', yaw: 'Differential collective and cyclic', up: 'Pitch on both rotors' } };
function werTable() { if (quad()) return ''; const w = WER[S.id]; return tr('Pitch', w.pitch) + tr('Roll', w.roll) + tr('Yaw', w.yaw) + tr('Climb', w.up); }
function cmpTable() { if (quad()) return ''; const H = HD[S.id], c = CN; return tr('Layout', H.bau) + tr('Highest mass without external load', fmt(H.m) + ' kg') + tr('Rotor', H.nR + ' × ' + (H.R * 2).toFixed(1) + ' m, ' + H.N + ' blades each') + tr('Rotor speed', H.rpm + ' rpm') + tr('Size with turning rotors', H.L.toFixed(1) + ' × ' + H.B.toFixed(1) + ' m') + tr('Disc loading', Math.round(dichteP(H)) + ' kg/m²') + tr('Power now', fmt(rund(c.P / 1000, 10)) + ' kW of ' + fmt(rund(H.P / 1000, 10)) + ' kW'); }
function legende() {
  if (S.air && !quad()) return [[FRISCH, 'Fresh air'], [isDark() ? '#4f9bff' : AIRC.down, S.id === 'coax' ? 'Through the upper rotor' : 'Has gone through a rotor']].concat(S.id === 'coax' && S.kt < 30 ? [[GRUEN, 'Fresh air for the lower rotor']] : []); return null;
}
function syncUi() {
  const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))); placeAll();
  press('#idPick [data-i]', 'i', S.id); press('#idPick2 [data-i]', 'i', S.id); press('#chSeg [data-x]', 'x', cmpCh); press('#camSeg [data-v]', 'v', S.view); $('#camSeg [data-v=rotor]').hidden = quad();
  $('#cmpCh').dataset.ch = cmpCh; setOut('#cmpCap', CAPT[cmpCh]); $('#pwBox').hidden = !paar(S.id); for (const [id, w] of [['#moBtn', !quad()], ['#airBtn', !quad()], ['#air2Btn', !quad()]]) $(id).closest('.opt').hidden = !w;
  $('#ktSl').max = quad() ? 160 : HD[S.id].vne; $('#ktSl').value = S.kt; setOut('#ktOut', S.kt + ' kt'); $('#pwSl').value = S.pw * 100; setOut('#pwOut', proz(S.pw) + ' of hover power'); setOut('#cmpTbl', cmpTable()); setOut('#werTbl', werTable());
  for (const k in STN) { const v = Math.round(STK[k] * 100), e = $('#st_' + k); if (+e.value !== v) e.value = v; setOut('#so_' + k, Math.abs(v) < 1 ? 'centred' : Math.abs(v) + '% ' + STN[k][v > 0 ? 1 : 2]); } if (paar(S.id)) setOut('#pwCap', S.pw < P0S(S.id) ? (S.umk ? 'The reverser keeps the pedals working the right way.' : 'Pedals work the wrong way round now.') : S.pw < 0.5 ? 'The pedals are weak at low power.' : 'The pedals work normally.');
  for (const [id, k] of SW) $(id).checked = !!S[k]; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', S.view === 'klappe' ? 'Frozen' : '1:' + S.rate);
  setOut('#hudT', quad() ? 'All four' : HD[S.id].n + ' · ' + HD[S.id].art.toLowerCase()); const l = legende(), lg = $('#legend'); lg.hidden = !l; setOut('#legend', l ? l.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('') : '');
  if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() { $('#specs').innerHTML = [['CH-47F, distance between the hubs', '11.9 m'], ['Ka-32, distance between the rotors', '1.40 m'], ['Ka-32, rotor diameter', '15.9 m'], ['K-MAX, masts tilted outward', '12.5° each'], ['K-MAX, empty mass', '2,334 kg'], ['K-MAX, load on the hook', '2,722 kg'], ['K-MAX, top speed without load', '100 kt'], ['Coaxial, hover power against a single rotor', 'about 5% less']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k / Math.min(2, renderer.getPixelRatio()); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); airMats.forEach(m => m.uniforms.uRes.value.set(stage.clientWidth, stage.clientHeight)); }
let rsW = 0;
// Handy: ist die Wertekarte offen, rückt das Bild nach unten, damit sie nichts verdeckt
let vsN = 0;
function versatz(dt) { const h = $('#hud'), w = stage.clientWidth, H = stage.clientHeight, z = phone() && !quad() && h && getComputedStyle(h).display !== 'none' ? Math.min(0.16, h.offsetHeight / H * 0.42) : 0; vsN = Math.abs(z - vsN) < 0.002 ? z : vsN + (z - vsN) * Math.min(1, (dt || 0.03) * 5); if (vsN) camera.setViewOffset(w, H, 0, -vsN * H, w, H); else if (camera.view) camera.clearViewOffset(); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); if (Math.abs(a0 - camera.aspect) > 0.05 && rsW && !tw) go(S.view, true); rsW = w; dirty = true; drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  placeAll(); controls.minDistance = 3; controls.maxDistance = 260;
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0.clone().add(HC), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(HC), c.t, e); camera.lookAt(controls.target); lastAnchor = HC.clone(); if (u >= 1) tw = null; } else { followCam(); controls.update(); }
  const cp = camera.position; if (cp.y < 0.7) { cp.y = 0.7; camera.lookAt(controls.target); }
  const nr = clamp(cp.distanceTo(HC) * 0.04, 0.1, 2); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(HC, quad() ? 36 : S.id === 'tandem' ? 20 : 14); sky.position.copy(cp); zeichenStep(); versatz(dt); schilder(); luftStep(dt || 0); windStep(now / 1000); CU.step(); renderer.render(scene, camera); updLabels();
}
function tick(now) { if (!window.ROCO_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.06); last = now; if (S.play) advance(dt); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 120) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } if (S.sweep) { setOut('#ktOut', S.kt + ' kt'); $('#ktSl').value = S.kt; } if (LES && LES.current >= 0) lesAfter(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
const ANFANG = { id: 'quad', kt: 0, view: 'front' };
camera.up.set(0, 1, 0); ortSync(); setzen(ANFANG); buildLessons(); buildInfo(); buildPractice(); applyTheme();
let tabJetzt = 'lessons';
Rahmen.init({ onTab: n => {
  if (n === tabJetzt) return; tabJetzt = n; S.les = false; if (n === 'practice') { newQuestion(); return; } quizOff();
  if (n === 'controls') { setzen({ id: S.id === 'quad' ? 'coax' : S.id, hand: true, kraft: true, view: 'front' }); go('front', true); } else if (n === 'compare') { cmpCh = 'pow'; setzen({ id: 'quad', kt: 80, view: 'front' }); go('front', true); } else if (LES && LES.current >= 0) setupLesson(LES.current); else { setzen(ANFANG); go('front', true); } syncUi();
}, onLayout: resize });
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
