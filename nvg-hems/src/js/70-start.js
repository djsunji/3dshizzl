// Start: Flug abspielen, Ansagen, Kameras, Kopf drehen, Trennlinie, Werte, Menüs «Goggles» und «Mission», selbst fliegen, Grösse, Bildschleife.
/* ---------- Ablauf und Ansagen ---------- */
let EV = [], evI = 0, callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4600); }
const EVT = {
  mission: [['lift', 0, 'blue', 'Take-off from the lit roof', 'With the naked eye'], ['climb', 6, 'green', 'Goggles down', 'Above the minimum height'], ['cruise', 1, 'amber', 'Two masts beside the route', 'One is dark in the goggles'], ['descent', 1, 'blue', 'Descend to 500 ft', 'Light of the accident ahead'], ['recon', 1, 'blue', 'Reconnaissance', 'Size, slope, wires, wind'], ['final', 1, 'amber', 'Power line ahead', 'Stay well above the pylons'], ['final', 20, 'green', 'Line crossed', 'Continue the approach'], ['short', 3, 'amber', 'Wires behind the site', 'No go-around straight ahead'], ['down', 0, 'green', 'On the ground', '']],
  imc: [['cruise', 4, 'blue', 'Look for the signs', 'Noise, halos, missing lights'], ['turn', 0, 'green', 'Turn back', 'The ground is still in sight'], ['home', 0, 'green', 'Back to better weather', ''], ['inside', 0, 'red', 'In cloud', 'Instruments, wings level'], ['climb', 0, 'amber', 'Climb', 'Tell ATC']],
  fail: [['dark', 0, 'red', 'Goggle failure', 'Say it aloud'], ['climb', 0, 'amber', 'Climb', 'Look at the instruments'], ['climb', 12, 'green', 'Second battery on', 'The picture is back'], ['home', 0, 'green', 'Return', 'To a lit landing site']],
};
flHooks.push(() => { EV = (EVT[S.kind] || []).filter(e => FL.ev[e[0]] !== undefined).map(e => [FL.ev[e[0]] + e[1], ...e.slice(2)]).sort((a, b) => a[0] - b[0]); setEv(); });
const setEv = () => { evI = EV.findIndex(e => e[0] >= S.t - 0.01); if (evI < 0) evI = EV.length; };
function flUpdate() { if (S.hand) return; curFlight(); S.t = clamp(S.t, 0, flEnd()); S.st = stateAt(FL, S.t); }
function startAt(t) { curFlight(); S.t = clamp(t, 0, flEnd()); S.hold = 0; callT = 0; setEv(); flUpdate(); }
// Zeitpunkt: Zahl oder ['final', 4]: vier Sekunden nach Beginn des Abschnitts
function tOf(f) { if (typeof f === 'number') return f; const p = FL.ev[f[0]]; return Math.max(0, (p === undefined ? 0 : p) + f[1]); }
function t0Of() { curFlight(); return tOf(S.from); }
function advance(dt) {
  if (S.hand) { handFly(dt * S.rate); return; } if (['site', 'roof', 'lab'].includes(S.kind)) { S.t = (S.t + dt) % flEnd(); flUpdate(); return; }
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 4 && !S.ask) startAt(t0Of()); return; }
  S.hold = 0; S.t = Math.min(flEnd(), S.t + dt * S.rate); flUpdate(); while (evI < EV.length && EV[evI][0] <= S.t) { const e = EV[evI++]; if (!S.ask) say(e[1], e[2], e[3]); }
  if (S.ask && !S.ask.on && S.t >= S.ask.t) askNow();
}
// Brille fällt aus (Flug «fail») und wird beim Start erst im Dunkeln heruntergeklappt (auto)
function brilleStep() {
  if (!S.deadMan) { const E = FL.ev; let d = 0; if (S.kind === 'fail' && !S.hand) { const t = S.t; if (t >= E.dark && t < E.climb + 12) d = 2; else if (t > E.dark - 2.5 && t < E.dark) d = hsh(Math.floor(t * 9), 5) < 0.45 ? 2 : 0; } S.dead = d; }
  if (S.auto && S.kind === 'mission' && !S.hand) { const l = S.t >= FL.ev.climb + 6 ? 'nvg' : 'eye'; if (l !== S.look) { S.look = l; syncUi(); } }
}

/* ---------- Kameras ---------- */
const VIEWS = [['pilot', 'Pilot', 'Pilot'], ['chase', 'Behind', 'Behind'], ['over', 'Overview', 'All'], ['side', 'Side', 'Side'], ['top', 'Top', 'Top'], ['ground', 'Ground', 'Ground']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { if (inLab()) setTo({ kind: 'mission', look: 'nvg', phase: S.phase, el: S.el, from: ['cruise', 5], view: b.dataset.v }); else go(b.dataset.v); }));
const phone = () => matchMedia('(max-width:820px)').matches, FOV = 38, FOVP = 62, tanF = Math.tan(FOV * DEG / 2), EYE = [1.7, 1.93, 0.42], UPV = V(0, 1, 0);
const amSite = () => S.kind === 'site' || Math.hypot(S.st.x - SITE.x, S.st.z - SITE.z) < 60;
// Bildmitte: Hubschrauber, in der Übersicht nahe der Unfallstelle der Landeplatz
function anchorP() {
  const h = V(S.st.x, S.st.h + 1.6, S.st.z); if (S.view === 'ground') return h; if (S.zoom > 4 && (S.view === 'over' || S.view === 'top') && Math.hypot(S.st.x - SITE.x, S.st.z - SITE.z) < 2600) return V(SITE.x - 60, 60, SITE.z); if (S.kind === 'site') return V(SITE.x - 12, 1.5, SITE.z + (S.view === 'top' ? 0 : 14)); return h;
}
function camPose(id) {
  const as = Math.max(0.5, camera.aspect), t = anchorP(), psi = S.st.psi || 0, f = V(Math.cos(psi), 0, Math.sin(psi)), dist = b => b * S.zoom / (tanF * clamp(as, 0.62, 1.6));
  if (id === 'lab') { if (S.lab === 'helm') { const D = 3.9 / (tanF * clamp(as, 0.62, 1.15)), c = V(0.35, -0.35, 0); return { t: c, p: c.clone().add(V(0.62, 0.16, 0.77).normalize().multiplyScalar(D)) }; } const D = 11.6 / (tanF * clamp(as, 0.62, 2)), c = V(-0.9, 0, 0); return { t: c, p: c.clone().add(V(0.12, 0.3, 1).normalize().multiplyScalar(D)) }; }
  if (id === 'pilot') { const p = bodyPt(EYE), ph = S.st.ph, dn = S.kind === 'roof' ? 8 : ph === 'land' || ph === 'down' ? 13 : ph === 'short' || ph === 'final' ? 7 : ph === 'recon' || ph === 'base' ? 9 : 2.5, a = psi + (S.yaw - 2) * DEG + (ph === 'recon' && !S.hand ? 0.8 : 0), e = (S.pitch - dn) * DEG + S.st.pit * 0.35; return { p, t: p.clone().add(V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)).multiplyScalar(30)), roll: S.st.bank * 0.55 }; }
  if (id === 'chase') { const k = (as < 1 ? 1.35 : 1) * S.zoom; return { t: t.clone().addScaledVector(f, 18).add(V(0, -1.6, 0)), p: t.clone().addScaledVector(f, -25 * k).add(V(0, 6.5 * k, 0)) }; }
  if (id === 'top') { const D = dist(S.kind === 'site' ? 34 : 60); return { t, p: t.clone().add(V(0, D, 0)).addScaledVector(S.kind === 'site' || S.zoom > 4 ? V(1, 0, 0) : f, -D * 0.02) }; }
  if (id === 'side') { const nah = !S.hand && Math.abs(S.st.x - LINE.x) < 520 && S.st.ph === 'final', D = dist(nah ? 300 : 34), m = nah ? V(LINE.x - 130, 75, SITE.z) : t; return { t: m, p: m.clone().add(V(-0.16, nah ? 0.05 : 0.12, -1).normalize().multiplyScalar(D)) }; }
  if (id === 'ground') { if (S.kind !== 'site' && S.st.x < 1500) { const p = V(-24, 34.4, 11); return { p, t: t.clone().sub(p).length() > 8 ? t : V(0, 33.5, 0) }; } const nah = amSite(), p = nah ? V(SITE.x + 21, 2.3, SITE.z - 15) : V(SITE.x + 34, 2.3, SITE.z - 20); return { p, t: nah ? V(SITE.x - 6, 3.2, SITE.z + 7) : t.clone().lerp(V(SITE.x, 2, SITE.z), 0.12) }; }
  const D = dist(S.kind === 'site' ? 26 : S.zoom > 4 ? 60 : 44), q = S.zoom > 4 ? V(-0.75, 0.62, 0.5) : S.kind === 'site' ? V(0.42, 0.42, -0.85) : S.kind === 'roof' ? V(0.8, 0.5, 0.6) : f.clone().multiplyScalar(-0.62).add(V(-f.z, 0, f.x).multiplyScalar(0.6)).add(V(0, 0.42, 0)); return { t, p: t.clone().addScaledVector(q.normalize(), D) };
}
let tw = null, lastAnchor = null, chP = null;
function go(id, instant) {
  const cab0 = inCab() || S.view === 'lab', same = S.view === id; S.view = id; chP = null; if (!same) { S.yaw = S.pitch = 0; } const cab = inCab(id); controls.enabled = !cab; flUpdate(); placeHeli(0); const f = cab ? FOVP : id === 'ground' ? 46 : FOV; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); resizePx(); }
  controls.minDistance = id === 'lab' ? 6 : 8; controls.maxPolarAngle = id === 'lab' ? PI * 0.9 : PI * 0.497; controls.maxDistance = id === 'lab' ? 60 : 9000; $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2;
  const an = anchorP(), weit = lastAnchor && lastAnchor.distanceTo(an) > 160; lastAnchor = an; if (instant || cab || cab0 || weit || id === 'ground' || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(camPose(id)); if (!cab) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(an), t0: controls.target.clone().sub(an), s: performance.now(), d: 1000 }; dirty = true;
}
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); camera.up.set(0, 1, 0); camera.lookAt(c.t); if (c.roll) camera.rotateZ(-c.roll); }
function followCam() {
  if (S.view === 'lab') return; const an = anchorP(); if (inCab()) { setCam(camPose('pilot')); lastAnchor = an; return; } if (S.view === 'ground') { const c = camPose('ground'); if (!lastAnchor) lastAnchor = an; if (chP && chP.p.distanceTo(c.p) < 1) { controls.target.add(c.t.clone().sub(chP.t)); } else setCam(c); chP = c; lastAnchor = an; const fo = amSite() || S.st.x < 1500 ? 46 : clamp(2 * Math.atan(24 / Math.max(1, c.p.distanceTo(an))) / DEG, 16, 46); if (Math.abs(fo - camera.fov) > 0.2) { camera.fov = fo; camera.updateProjectionMatrix(); resizePx(); } return; }
  if (S.view === 'chase' || (S.view === 'side')) { const c = camPose(S.view); if (!chP || chP.p.distanceTo(c.p) > 160) setCam(c); else { camera.position.add(c.p.clone().sub(chP.p)); controls.target.add(c.t.clone().sub(chP.t)); } chP = c; lastAnchor = an; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 160) { setCam(camPose(S.view)); return; } camera.position.add(d); controls.target.add(d);
}
// Im Cockpit dreht Ziehen den Kopf; «Scan» schwenkt ihn von selbst
{ let q = null; cv.addEventListener('pointerdown', e => { if (!inCab()) return; q = [e.clientX, e.clientY, S.yaw, S.pitch]; cv.setPointerCapture(e.pointerId); if (S.scan) { S.scan = false; syncUi(); } }); cv.addEventListener('pointermove', e => { if (!q || !inCab()) return; const k = camera.fov / Math.max(1, stage.clientHeight); S.yaw = clamp(q[2] - (e.clientX - q[0]) * k, -110, 110); S.pitch = clamp(q[3] + (e.clientY - q[1]) * k, -45, 40); dirty = true; }); const up = () => { q = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); }
function scanStep(dt) { if (!S.scan || !inCab()) return; S.scT = (S.scT || 0) + dt; S.yaw = 46 * Math.sin(S.scT * 0.62); S.pitch = -3 * (1 - Math.cos(S.scT * 1.24)); }

/* ---------- Blick und Trennlinie ---------- */
$$('#lookSeg [data-l]').forEach(b => b.addEventListener('click', () => { act('look:' + b.dataset.l); }));
{ const w = $('#wipe'); let on = false; const set = x => { S.wipe = clamp(x, 0.05, 0.95); w.style.left = S.wipe * 100 + '%'; w.setAttribute('aria-valuenow', Math.round(S.wipe * 100)); dirty = true; }; w.addEventListener('pointerdown', e => { on = true; w.setPointerCapture(e.pointerId); e.preventDefault(); }); w.addEventListener('pointermove', e => { if (on) { const r = stage.getBoundingClientRect(); set((e.clientX - r.left) / r.width); } }); const up = () => { on = false; }; w.addEventListener('pointerup', up); w.addEventListener('pointercancel', up); w.addEventListener('keydown', e => { const d = e.key === 'ArrowLeft' ? -0.05 : e.key === 'ArrowRight' ? 0.05 : 0; if (d) { set(S.wipe + d); e.preventDefault(); e.stopPropagation(); } }); }

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const h = S.st, L = luxNow().sum, day = S.look === 'day'; let t = row('Radio altimeter', ftm(raNow()), raNow() < 60 && !['short', 'land', 'down', 'park', 'ready', 'lift', 'dep'].includes(h.ph) ? 'bad' : 'ok') + row('Speed', Math.round(h.v / KTM) + ' kt');
  if (S.hand || S.kind === 'mission') { const d = Math.hypot(SITE.x - h.x, SITE.z - h.z); if (S.hand || !['down', 'land'].includes(h.ph)) t += row('To the site', (d / NMM).toFixed(1) + ' NM', '', !S.hand); }
  if (!day) t += row('Light', mlxT(L), L < MINLX ? 'bad' : 'ok') + (S.look !== 'eye' ? row('Goggle gain', lesVal('gain'), '', true) : ''); return '<table>' + t + '</table>';
}
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !inLab() ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
const setOut = (id, v) => { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; };

/* ---------- Menüs «Goggles» und «Mission» ---------- */
const KN = { mission: ['Whole mission', 'Hospital to accident', 'mission', 'norm', ['climb', 8]], back: ['Weather gets worse', 'Turn back in time', 'imc', 'back', 8], norm: ['Into cloud', 'Climb on instruments', 'imc', 'norm', ['inside', -20]], fail: ['Goggle failure', 'In low cruise', 'fail', 'norm', ['dark', -7]], site: ['At the accident', 'On the ground', 'site', 'norm', 0], roof: ['On the hospital roof', 'Waiting for a call', 'roof', 'norm', 0] };
$('#kindPick').innerHTML = Object.entries(KN).map(([k, [a, b]]) => `<button type="button" data-k="${k}">${a}<small>${b}</small></button>`).join('');
const kindKey = () => S.hand ? '' : S.kind === 'imc' ? S.react : S.kind;
$$('#kindPick [data-k]').forEach(b => b.addEventListener('click', () => { const [, , kind, react, from] = KN[b.dataset.k]; handOff(); quizOff(); const cam = ['site', 'roof'].includes(kind) ? 'over' : 'pilot'; setTo(Object.assign({}, lightNow(), { kind, react, from, view: cam, look: S.look === 'day' ? 'day' : 'nvg', zoom: kind === 'site' ? 1.6 : kind === 'roof' ? 0.6 : 1, ov: S.ov })); }));
const lightNow = () => ({ phase: S.phase, el: S.el, az: S.az, cl: S.cl, phos: S.phos, pilots: S.pilots, base: S.base, vis: S.vis });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); if (inLab() && id !== '#cbSl') { /* im Labor zeigt das Licht nur die Zahl der Teilchen */ } syncUi(); });
sl('#mpSl', v => { S.phase = v / 100; }); sl('#meSl', v => { S.el = v; }); sl('#maSl', v => { S.az = v; }); sl('#clSl', v => { S.cl = v / 100; }); sl('#cbSl', v => { S.base = v; }); sl('#viSl', v => { S.vis = v; });
const segm = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) { f(b.dataset.x); syncUi(); } });
const zumFlug = () => { if (inLab()) setTo(Object.assign(lightNow(), { kind: 'mission', from: ['cruise', 5], view: 'pilot' })); if (S.look === 'day' || S.look === 'eye') { S.look = 'nvg'; S.auto = false; } };
segm('#phosSeg', v => { zumFlug(); S.phos = v; }); segm('#cabSeg', v => { zumFlug(); S.cab = v === '1'; if (!inCab()) go('pilot'); }); segm('#deadSeg', v => { zumFlug(); act('dead:' + v); if (!inCab()) go('pilot'); }); segm('#pilSeg', v => { S.pilots = +v; }); segm('#landSeg', v => { S.land = v; });
$('#scanBtn').addEventListener('change', e => { zumFlug(); if (!inCab()) go('pilot'); act('scan:' + (e.target.checked ? 1 : 0)); }); $('#flutBtn').addEventListener('change', e => { S.flut = e.target.checked; syncUi(); }); $$('[data-ov]').forEach(b => b.addEventListener('change', () => { setOv(b.dataset.ov, b.checked); if (b.checked && b.dataset.ov === 'path' && inCab()) go('chase'); syncUi(); }));
$('#labTube').addEventListener('click', () => setTo(Object.assign(lightNow(), { kind: 'lab', lab: 'tube' }))); $('#labHelm').addEventListener('click', () => { if (inLab() && S.lab === 'helm') act('flip:' + (S.flip ? 0 : 1)); else setTo(Object.assign(lightNow(), { kind: 'lab', lab: 'helm' })); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.ask && S.ask.on) return; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); const RATES = [0.5, 1, 2, 4]; $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.play = false; S.t = +e.target.value; S.hold = 0; callT = 0; flUpdate(); setEv(); syncUi(); });
$('#evs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; startAt(Math.max(0, +b.dataset.t - 1)); S.play = true; go(S.view, true); syncUi(); });
function syncUi() {
  curFlight(); const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))), B = document.body.classList; B.toggle('in-lab', inLab()); B.toggle('split', S.look === 'split' && !inLab());
  press('#camSeg [data-v]', 'v', S.view); press('#lookSeg [data-l]', 'l', S.look); press('#kindPick [data-k]', 'k', kindKey()); press('#phosSeg [data-x]', 'x', S.phos); press('#cabSeg [data-x]', 'x', S.cab ? 1 : 0); press('#deadSeg [data-x]', 'x', S.dead); press('#pilSeg [data-x]', 'x', S.pilots); press('#landSeg [data-x]', 'x', S.land);
  $('#mpSl').value = S.phase * 100; setOut('#mpOut', Math.round(S.phase * 100) + ' %'); $('#meSl').value = S.el; setOut('#meOut', S.el > 0 ? Math.round(S.el) + '°' : 'below the horizon'); $('#maSl').value = S.az; setOut('#maOut', ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(S.az / 45) % 8]); $('#clSl').value = S.cl * 100; setOut('#clOut', Math.round(S.cl * 100) + ' %'); $('#cbSl').value = S.base; setOut('#cbOut', fmt(S.base) + ' ft'); $('#viSl').value = S.vis; setOut('#viOut', fmt(S.vis) + ' m'); $('#scanBtn').checked = S.scan; $('#flutBtn').checked = S.flut; $$('[data-ov]').forEach(b => { b.checked = has(b.dataset.ov); });
  const L = luxNow(); setOut('#litTbl', [['Moon', L.moon], ['Stars and sky', L.star], ['Town nearby', L.town], ['Together', L.sum]].map(([n, v]) => `<tr><td>${n}</td><td${n === 'Together' && v < MINLX ? ' class="bad"' : ''}>${mlxT(v)}</td></tr>`).join('') + `<tr><td>Goggles, eye</td><td>20/${lesVal('akN')}, 20/${lesVal('akA')}</td></tr>`);
  const ok = lesVal('wx'); $('#verd').className = 'verd' + (ok === 'Go' ? '' : ' no'); setOut('#verd', ok === 'Go' ? 'Go: cloud base and visibility are enough.' : ok + '.');
  const ek = kindKey() + EV.length + (EV[0] ? EV[0][0] : ''); if ($('#evs')._k !== ek) { $('#evs')._k = ek; $('#evs').innerHTML = S.hand ? '' : EV.map(e => `<button type="button" class="ev" data-t="${e[0].toFixed(1)}"><span>${Math.floor(e[0] / 60)}:${String(Math.floor(e[0] % 60)).padStart(2, '0')}</span><b>${e[2]}</b><small>${e[3]}</small></button>`).join(''); }
  $('#labHelm').querySelector('small').textContent = inLab() && S.lab === 'helm' ? (S.flip ? 'Swing them down' : 'Swing them up') : 'Swing them up and down';
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); if (!S.hand) $('#tSl').max = flEnd().toFixed(2); $('#timebar').style.display = ['site', 'roof'].includes(S.kind) ? 'none' : ''; $('#handBtn').textContent = S.hand ? handEnd ? 'Try again' : 'Stop' : 'Fly it yourself'; $('#handX').textContent = handEnd ? 'Try again' : 'Stop'; setOut('#hudT', 'H145 · ' + (S.hand ? 'you fly' : KN[kindKey()] ? KN[kindKey()][0].toLowerCase() : 'goggles'));
  if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Field of view of the goggles', 'about 40°'], ['Range with a class B filter', '665 to 930 nm'], ['Planning minimum for light', '1.5 mlx'], ['Cloud base at night (on the way, briefly)', '1,200 ft (1,000 ft)'], ['Visibility at night, two pilots, one pilot', '2,500 m, 3,000 m'], ['Unsurveyed site, day, night', '2 D × 2 D, 4 D × 2 D'], ['NVIS currency', '3 flights in 90 days'], ['H145: D-value', '13.54 m']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Selbst fliegen ---------- */
const KEYS = { w: 'f', s: 'b', ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r' }, HIN = { k: {}, v: 0, sx: 0, sy: 0 }; let handEnd = null, hWarn = 0;
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (S.hand && k) { HIN.k[k] = 1; e.preventDefault(); e.stopPropagation(); }
}, true);
document.addEventListener('keyup', e => { const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) HIN.k[k] = 0; }, true); window.addEventListener('blur', () => { HIN.k = {}; HIN.v = 0; });
function handOn() {
  if (S.hand) handOff(); quizOff(); setTo(Object.assign(lightNow(), { kind: 'mission', view: 'pilot', look: S.look === 'day' || S.look === 'split' ? 'nvg' : S.look, phase: S.phase, from: ['cruise', 0] })); Object.assign(HIN, { k: {}, v: 0, sx: 0, sy: 0 }); handEnd = null; hWarn = 0; S.hand = true; S.play = true; S.rate = 1; S.t = 0; S.st = handNew(); EV = []; document.body.classList.add('hand-on'); go('pilot', true); syncUi(); say('blue', 'Fly to the accident', COARSE ? 'Stick: turn and climb' : 'Arrows: turn, climb · W S: speed', 7000);
}
function handOff() { if (!S.hand) return; S.hand = false; handEnd = null; FL_KEY = ''; document.body.classList.remove('hand-on'); curFlight(); startAt(0); }
const HEND = { wire: ['red', 'Hit the power line', 'Cross at least 100 ft above the pylons'], mast: ['red', 'Hit a mast', 'The LED mast is dark in the goggles'], ground: ['red', 'Hit the ground', 'Watch the radio altimeter'], site: ['green', 'You are at the site', 'Now the landing itself'], lost: ['amber', 'Too far away', 'Follow the line on the map'] };
function handFly(dt) {
  if (handEnd) return; const K = HIN.k, c = { x: clamp((K.r ? 1 : 0) - (K.l ? 1 : 0) + HIN.sx, -1, 1), y: clamp((K.u ? 1 : 0) - (K.d ? 1 : 0) + HIN.sy, -1, 1), v: clamp((K.f ? 1 : 0) - (K.b ? 1 : 0) + HIN.v, -1, 1) }; let d = dt; while (d > 1e-5) { handStep(S.st, c, Math.min(0.02, d), hAt); d -= 0.02; if (S.st.end) break; } S.t = S.st.t;
  if (S.st.end) { handEnd = S.st.end; const m = HEND[handEnd]; say(m[0], m[1], m[2], 12000); syncUi(); return; }
  const s = S.st, ra = raNow(); if (ra < 46 && hWarn !== 1 && Math.hypot(s.x - SITE.x, s.z - SITE.z) > 700) { hWarn = 1; say('red', 'Too low', 'Below 150 ft', 2500); } else if (ra > 60 && hWarn === 1) hWarn = 0; if (s.x > 4900 && s.x < 5500 && s.h < LINE.h + 35 && hWarn !== 2) { hWarn = 2; say('amber', 'Power line ahead', 'Climb', 4000); } if (Math.hypot(s.x - SITE.x, s.z - SITE.z) < 900 && s.x > LINE.x + 30 && hWarn !== 3) { hWarn = 3; say('blue', 'Slow down and descend', 'Below 250 ft and 40 kt', 5000); }
}
$('#handBtn').addEventListener('click', () => { if (S.hand && !handEnd) { handOff(); go('pilot', true); syncUi(); } else handOn(); }); $('#handX').addEventListener('click', () => { if (handEnd) handOn(); else { handOff(); go('pilot', true); syncUi(); } });
{ const e = $('#stR'), k = e.querySelector('i'); let pid = null; const mv = ev => { const r = e.getBoundingClientRect(), q = r.width / 2; let x = (ev.clientX - r.left - q) / (q * 0.75), y = -(ev.clientY - r.top - q) / (q * 0.75); const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; HIN.sx = x; HIN.sy = y; k.style.transform = `translate(${x * q * 0.6}px,${-y * q * 0.6}px)`; }; e.addEventListener('pointerdown', ev => { pid = ev.pointerId; e.setPointerCapture(pid); mv(ev); ev.preventDefault(); }); e.addEventListener('pointermove', ev => { if (ev.pointerId === pid) mv(ev); }); const up = ev => { if (ev.pointerId !== pid) return; pid = null; HIN.sx = HIN.sy = 0; k.style.transform = ''; }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); }
for (const [id, v] of [['#cabU', 1], ['#cabD', -1]]) { const e = $(id), on = ev => { HIN.v = v; ev.preventDefault(); }, off = () => { HIN.v = 0; }; e.addEventListener('pointerdown', on); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) e.addEventListener(n, off); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); BODU.uPx.value = PX.k; }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); if (inLab()) setCam(camPose('lab')); dirty = true; drawCharts(true); }
window.addEventListener('resize', resize); new MutationObserver(() => { applyTheme(); dayWas = null; syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); dayWas = null; syncUi(); });
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  dt = dt || 0;
  if (inLab()) { labStep(dt || 0.016); if (tw) tw = null; controls.update(); if (Math.abs(camera.near - 0.1) > 0.05) { camera.near = 0.1; camera.updateProjectionMatrix(); } LABS.environment = envRT.texture; renderer.setRenderTarget(null); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(LABS, camera); updLabels(); updCall(now); return; }
  brilleStep(); scanStep(dt); autoStep(dt * S.rate); VERKEHR.forEach(f => f(dt)); windStep(now / 1000); placeHeli(dt * (S.play ? 1 : 0));
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = anchorP(); camera.position.lerpVectors(tw.p0.clone().add(a), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(a), c.t, e); camera.up.set(0, 1, 0); camera.lookAt(controls.target); lastAnchor = a; if (u >= 1) { tw = null; chP = c; } } else { followCam(); if (!inCab()) controls.update(); }
  const cp = camera.position, gy = hAt(cp.x, cp.z); if (!inCab() && cp.y < gy + 1.6) { cp.y = gy + 1.6; camera.lookAt(controls.target); }
  const nr = inCab() ? 0.08 : clamp(cp.distanceTo(controls.target) * 0.03, 0.15, 12); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(S.view === 'over' || S.view === 'top' ? controls.target : HP, S.zoom > 4 ? 420 : S.view === 'top' ? 90 : S.st.h > 60 && !inCab() ? 60 : inCab() ? 90 : 46); sky.position.copy(cp); NSKY.position.copy(cp); zeichenSync(); CU.step(); camera.updateMatrixWorld();
  renderWorld(now, dt); renderOver(); updLabels(); updCall(now);
}
function tick(now) { if (!window.NVG_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else flUpdate(); render(now, dt); ui(now); }
function ui(now) { if (now - lastUi < 110) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } const ts = $('#tSl'); if (document.activeElement !== ts || S.play) ts.value = S.t; if (LES && LES.current >= 0) lesAfter(); let n = -1; EV.forEach((e, i) => { if (S.t >= e[0]) n = i; }); $$('#evs .ev').forEach((b, i) => b.classList.toggle('now', i === n)); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; }); camera.far = 90000; ortSync(); curFlight(); startAt(t0Of()); applyTheme(); buildLessons(); buildInfo(); buildPractice();
const heim = () => { if (LES && LES.current >= 0) setupLesson(LES.current); else setTo(lessonItems[0].set); };
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else { if (S.quiz) { quizOff(); if (n !== 'lessons') setTo({ kind: 'mission', from: ['cruise', 5], phase: 0.5, el: 42 }); } if (n === 'lessons' && LES) heim(); if (n === 'mission' && inLab()) setTo(Object.assign(lightNow(), { kind: 'mission', from: ['cruise', 5] })); } if (n !== 'practice') syncUi(); dirty = true; }, onLayout: resize });
if (LES.current < 0) setTo(lessonItems[0].set);
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
