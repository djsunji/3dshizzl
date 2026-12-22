// Start: Szene wählen, Zeit, Kameras (fest, mitfliegend, im Schwarm, im Cockpit), Bedienung, Info, hell/dunkel, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
const tSl = $('#tSl');
function setTime(t) { S.t = clamp(t, 0, RUN ? RUN.T : 0); changed(); }
// Szene wechseln: apt Flughafen, fly Flug, imp Einschlag
function setScene(sc, view, t) {
  const old = S.scene; S.scene = sc; tw = null; IM.tau = 0; noSmoke(); PUFF(null); OV.visible = false; ENGG.visible = false; blobs.forEach(b => { b.visible = false; }); RINGL.visible = LINEL.visible = false; hideFx();
  if (sc === 'apt') resetApt(); S.rate = sc === 'fly' ? { climb: 4, geese: 2 }[S.run] || 1 : 1; if (sc === 'fly') { recompute(); S.t = clamp(t || 0, 0, RUN.T); }
  $('#timebar').hidden = sc !== 'fly'; stage.classList.toggle('ar-has-time', sc === 'fly'); applyTheme(); buildViews(); placeAll(0); go(view, old !== sc); changed();
}
const hideFx = () => { [FX.flash, ...FX.smoke, ...FX.rings, FX.beam, FX.spot].forEach(o => { o.visible = false; }); };
function placeAll(dt) { beginBirds(); if (S.scene === 'apt') placeApt(dt); else if (S.scene === 'fly') placeFly(dt); else placeImp(dt); endBirds(); if (S.view === 'pilot') body.visible = false;
  // Schatten: Lichtkasten folgt dem Gezeigten
  const f = sunL.target.position; if (S.scene === 'apt' && /truck|flock/.test(S.view)) f.copy(TRUCK.p); else if (S.scene === 'apt' && S.view === 'tip') f.copy(TIPG.position); else f.copy(S.part === 'engine' && ENGG.visible ? ENGG.position : craft.position); const r = S.scene === 'apt' && S.view === 'tip' ? 170 : S.scene === 'imp' && S.view !== 'whole' ? (S.part === 'engine' ? 4 : 12) : 40, sc = sunL.shadow.camera; if (sc.right !== r) { sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.updateProjectionMatrix(); }
  sunL.position.copy(SUN).multiplyScalar(400).add(f); const b = blobs[0], h = craft.position.y, k = craft.scale.x; b.visible = craft.visible && S.scene !== 'imp' && h < 250 && S.view !== 'pilot'; if (b.visible) { b.position.set(craft.position.x + 5, 0.35, craft.position.z); b.scale.setScalar(k); b.material.opacity = 0.85 * (1 - h / 250); } }

/* ---------- Kameras ---------- */
const VW = { over: ['Overview', 'All'], flock: ['At the gulls', 'Gulls'], truck: ['Bird control', 'Control'], pond: ['At the pond', 'Pond'], circle: ['13 km circle', '13 km'], line: ['Flight line', 'Line'], tip: ['At the landfill', 'Landfill'], ready: ['Behind the aircraft', 'Behind'], pilot: ['Pilot’s view', 'Pilot'], lineup: ['Side by side', 'Birds'],
  stat: ['Height bands', 'Heights'], chase: ['Behind the aircraft', 'Behind'], bird: ['From the flock', 'Flock'], side: ['From the side', 'Side'], part: ['Impact point', 'Impact'], whole: ['Whole aircraft', 'Aircraft'], cut: ['Cutaway', 'Cutaway'], front: ['From the front', 'Front'] };
const viewList = () => S.scene === 'apt' ? (S.show === 'wait' ? ['ready', 'pilot', 'truck', 'over'] : ['over', 'flock', 'truck', 'pond', 'line', 'circle', 'tip'].concat(S.view === 'lineup' ? ['lineup'] : [])) : S.scene === 'fly' ? (S.run === 'climb' ? ['stat', 'over', 'chase'] : ['chase', 'bird', 'pilot', 'side', 'over']) : S.part === 'engine' ? ['cut', 'front', 'whole'] : ['part', 'whole'];
function buildViews() {
  const seg = $('#camSeg'), L = viewList().filter(v => v !== 'pond' || S.pond), k = L.join(); if (seg._k === k) return; seg._k = k;
  seg.innerHTML = L.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === S.view}"><span class="w">${VW[v][0]}</span><span class="s">${VW[v][1]}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('view:' + b.dataset.v); if (LES) LES.refresh(); }));
}
const phone = () => matchMedia('(max-width:820px)').matches;
const FOLLOW = { chase: 1, side: 1 }, CUSTOM = v => S.scene === 'fly' && v === 'bird' || v === 'pilot';
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.2 : 1, 1.35 / asp), P = (t, o, q) => ({ t, p: t.clone().add(o.multiplyScalar(q === undefined ? f : q)) });
  if (S.scene === 'apt') {
    if (id === 'lineup') return lineTall() ? P(V(LINEUP.p.x, LINEUP.p.y - 0.22, LINEUP.p.z), V(0, -1.6, 5.4), Math.max(1, 0.86 / asp)) : P(V(LINEUP.p.x, LINEUP.p.y - 0.12, LINEUP.p.z), V(0, -1.75, 6.1), Math.max(1, 1.25 / asp));
    if (id === 'flock') { const g = GRP.gull.home; return P(V(g.x, 1.0, g.z + 2), V(-5, 2.7, 15)); }
    if (id === 'pond') return P(V(PLAN.POND.x, 1, PLAN.POND.z + 2), V(-20, 6.5, 38));
    if (id === 'truck') { const g = GRP[S.target].home, d = g.clone().sub(TRUCK.to).setY(0), l = d.length(); d.normalize(); const t = g.clone().addScaledVector(d, -l * 0.62).setY(2); return P(t, d.clone().multiplyScalar(-(l * 0.6 + 21)).add(V(-d.z * 9, 12, d.x * 9)), Math.max(1, 1.15 / asp)); }
    if (id === 'ready') return P(V(165, 2, 0), V(-185, 30, 44));
    if (id === 'circle') return P(V(1400, 0, 600), V(-200, 41000, 26000), Math.max(1.05, 1.12 / asp));
    if (id === 'tip') return P(V(PLAN.TIP.x + 45, TIPG.position.y + 15, PLAN.TIP.z + 2), V(66, 24, 66));
    if (id === 'line') { const t = lineAt(LINE.s0 - 200, 40); return P(t, V(620, 210, 900)); }
    return P(V(700, 0, -1500), V(900, 2500, 4300));
  }
  if (S.scene === 'imp') {
    if (id === 'cut') return P(V(0.95, -0.02, 0.1).add(IM.p), V(-1.6, 1.85, 4.95)); if (id === 'front') return P(V(0.2, 0, 0).add(IM.p), V(-3.4, 0.35, 1.7));
    if (id === 'whole') return P(IM.p.clone().add(V(0, 2.5, 0)), V(46, 17, -48));
    const s = findSpot(S.part), k = { wind: V(5.8, 1.5, -2.6), nose: V(5.6, 0.5, 3.6), wing: V(4.3, 2.7, -3.4), tail: V(4.6, 2.5, -3.2) }[S.part]; return P((s ? s.p.clone() : V(20, 4, 0)).add(IM.p).add(V(0.7, S.part === 'wing' || S.part === 'tail' ? (phone() ? 0.7 : 0.25) : 0, 0)), k, f * 0.8);
  }
  const c = craft.position, y = craft.rotation.y, rot = (a, h, b) => V(a * Math.cos(y) + b * Math.sin(y), h, -a * Math.sin(y) + b * Math.cos(y));
  if (id === 'chase') return P(c.clone().add(rot(16, 5, 0)), rot(-76, 15, 21)); if (id === 'side') return P(c.clone().add(rot(4, 4, 0)), rot(3, 8, 92));
  if (id === 'stat') return P(V(5450, 1500, -600), V(-1400, 3600, 12500));
  if (S.run === 'climb') return P(V(5600, 900, 0), V(-3200, 6500, 13500)); if (S.run === 'geese') return P(V(13200, 200, -3200), V(-5200, 6800, 11500)); if (S.run === 'app') return P(V(500, 60, 0), V(-900, 900, 2300)); if (S.run === 'avoid') { const h = RUN.hit || RUN.pass; return P(V(h.x, h.h, 0), V(-300, 420, 1900)); }
  return P(V(1500, 0, 0), V(-500, 1500, 2900));
}
let tw = null;
function go(id, instant) {
  const custom = CUSTOM(id), was = CUSTOM(S.view), wide = v => /^(over|stat|circle|line|tip)$/.test(v), jump = instant || was || S.view === 'lineup' || id === 'lineup' || wide(id) !== wide(S.view); S.view = id;
  HX.to = HX.v = S.scene === 'fly' && /over|stat/.test(id) ? { climb: 2.5, geese: 1.5 }[S.run] || 1 : 1;
  buildViews(); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === id))); { const sg = $('#camSeg'), a = sg.querySelector(`[data-v=${id}]`); if (a) sg.scrollLeft = a.offsetLeft - (sg.clientWidth - a.offsetWidth) / 2; } dirty = true;
  const fv = id === 'pilot' ? 52 : id === 'bird' ? 36 : S.scene === 'imp' ? 32 : 38; if (camera.fov !== fv) { camera.fov = fv; resize(); }
  const lim = S.scene === 'imp' ? (id === 'whole' ? [20, 300] : [1, 30]) : id === 'lineup' ? [2, 30] : wide(id) ? [100, 90000] : [6, 3000]; controls.minDistance = lim[0]; controls.maxDistance = lim[1]; controls.maxPolarAngle = S.scene === 'imp' || id === 'lineup' ? Math.PI * 0.98 : Math.PI * 0.495;
  controls.enabled = !custom; placeAll(0); if (custom) { tw = null; ownCam(0, true); return; }
  const c = camPose(id);
  if (jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.enableDamping = false; controls.update(); controls.enableDamping = true; tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100, follow: !!FOLLOW[id] };
}
// Kameras ohne Maus: aus dem Cockpit und aus dem Schwarm heraus
const _cT = V(); let cYaw = 0;
function ownCam(dt, first) {
  const c = craft.position;
  if (S.view === 'pilot') { const s = S.scene === 'fly' ? cur : { x: c.x, z: c.z, h: 0, yaw: 0, th: 0, bank: 0 }, e = acPoint(s, V(19.6, DIM.noseY + 1.05, -0.5)), q = acPoint(s, V(119.6, DIM.noseY + 1.05 - (S.scene === 'fly' && s.h > 5 ? 11 : 3), -0.5)); camera.position.copy(e); controls.target.copy(q); camera.up.set(0, 1, 0); camera.lookAt(q); camera.rotateZ(-(s.bank || 0) * DEG); return; }
  const H = RUN.hit || RUN.pass || { x: 3000, h: 0 }, low = H.h < 60; const q = clamp(S.t - H.t, -14, 2.5), vz = { geese: 15, avoid: 11 }[S.run] || 0; camera.position.set(H.x + (vz ? 74 : 92), low ? Math.max(4.2, H.h * 0.72) : H.h + 5, vz ? -18 + vz * q : 24);   // fliegt mit den Gänsen mit
  _cT.copy(c).add(V(6, 3, 0)); const d = camera.position.distanceTo(_cT); if (d < 0.1) return; controls.target.copy(_cT); camera.lookAt(_cT);
}

/* ---------- Bedienung ---------- */
$$('.pick [data-g], .ar-seg [data-g]').forEach(b => b.addEventListener('click', () => { act(b.dataset.g); if (LES) LES.refresh(); }));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
$('#ktSl').addEventListener('input', e => { S.kt = +e.target.value; IM.tau = Math.min(IM.tau, IMT + 0.4); syncUi(); });
$('#n1Sl').addEventListener('input', e => { S.n1 = +e.target.value; IM.tau = Math.min(IM.tau, IMT); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.scene === 'fly' && !S.play && S.t >= RUN.T - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
$('#rateBtn').addEventListener('click', () => { S.rate = { 1: 2, 2: 4, 4: 1 }[S.rate]; syncUi(); });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  $$('.ar-side .pick [data-g], .ar-side .ar-seg [data-g]').forEach(b => b.setAttribute('aria-pressed', String(isActive(b.dataset.g))));
  $('#hitBox').hidden = S.run !== 'to'; $$('.actBox').forEach(e => { e.hidden = e.dataset.run !== S.run; });
  $('#lblBtn').checked = S.labels; $('#ktSl').value = S.kt; setOut('#ktOut', S.kt + ' kt'); $('#n1Sl').value = S.n1; setOut('#n1Out', S.n1 + ' %');
  if (RUN) { tSl.max = RUN.T; tSl.value = S.t; } setOut('#tOut', mmss(S.t)); setOut('#rateBtn', '×' + S.rate);
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  $('#hud').classList.toggle('empty', S.scene === 'fly' && S.view === 'stat' || S.scene === 'imp' && S.view === 'whole' || S.view === 'lineup');
  setOut('#hudT', S.scene === 'apt' ? 'Birds at the aerodrome' : S.scene === 'fly' ? 'Airbus A321neo' : S.part === 'engine' ? 'Engine (LEAP-1A)' : BS.PARTS[S.part].n || 'Impact'); changed();
}
function buildInfo() {
  const sp = [['Where', '71 % of the strikes at or below 500 ft, 92 % at or below 3,500 ft'], ['When', 'dawn and dusk, spring and autumn migration, July to October in the north'], ['Impact energy', '½ m v²: grows with the square of the speed'], ['Airframe, CS-25.631', '1.8 kg (4 lb) at VC at sea level or 0.85 VC at 8,000 ft: continued safe flight and landing'], ['Tail, FAR 25.631', '3.6 kg (8 lb)'],
    ['Engine, large bird', '1.85, 2.75 or 3.65 kg by inlet size: no hazard, safe shutdown'], ['Engine, medium flock', 'at least 75 % thrust, 20 minutes'], ['Land use', '13 km circle around the aerodrome reference point'], ['BIRDTAM', 'intensity 0 to 8, published from 5'], ['Runway occupied by birds', 'wait, inform the tower'], ['Take-off roll', 'below 100 kt reject; 100 kt to V1 reject for a thrust loss; from V1 continue'],
    ['Birds ahead in flight', 'climb above them, lights on; radar has no effect'], ['Short final', 'no go-around: low thrust, land'], ['After a strike', 'avoid reverse thrust, inspection before the next flight'], ['Report', 'potential hazard to ATS as soon as workload allows; written report after significant damage'], ['Data', 'ICAO Bird Strike Information System (IBIS)']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('');
}

/* ---------- Grösse ---------- */
// Das Motiv rückt nach links, solange die Wertekarte rechts oben im Bild liegt
let shX = 0; const hudW = () => { const h = $('#hud'); return S.view !== 'pilot' && h.offsetWidth && h.offsetHeight ? h.offsetWidth * (phone() ? 0.3 : S.scene === 'imp' ? 0.26 : 0.4) : 0; };
function shift(dt) { const to = hudW(), w = stage.clientWidth, h = stage.clientHeight; if (Math.abs(to - shX) < 0.5) return; shX = dt ? shX + (to - shX) * Math.min(1, dt * 5) : to; if (shX < 1) camera.clearViewOffset(); else camera.setViewOffset(w, h, shX, phone() ? -shX * 0.5 : 0, w, h); dirty = true; }
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.clearViewOffset(); camera.updateProjectionMatrix(); shX = 0; PX.k = 2 * Math.tan(camera.fov / 2 * DEG) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true; uiDirty = true;
}
let lastAsp = 0;
function fitView() { resize(); const a = camera.aspect; if (RUN && Math.abs(a - lastAsp) > 0.05 && !tw && !CUSTOM(S.view)) go(S.view, true); lastAsp = a; }
window.addEventListener('resize', fitView);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
function drawPanels(now) { if (now - lastPanel < 300) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('apt')) aptPanel(); if (vis('fly')) flyPanel(); if (vis('imp')) impPanel(); }
let last = performance.now(), lastUi = 0; const _b = V();
function step(now, dt) {
  const run = S.play ? dt : 0; shift(dt);
  if (S.scene === 'fly' && S.play) { S.t = Math.min(RUN.T, S.t + dt * S.rate); if (S.t >= RUN.T) { S.play = false; syncUi(); } }
  if (S.play) { BIRDU.uT.value += S.scene === 'imp' ? dt * 0.22 : dt; dirty = true; }                       // Zeitlupe beim Einschlag
  if (S.scene === 'fly' && S.view === 'bird' && S.play && !tw) { const H = RUN.hit || RUN.pass; if (H && S.t > H.t + 5) { go('chase', true); syncUi(); } }   // nach dem Durchflug wieder hinter das Flugzeug
  _b.copy(craft.position); if (dirty || S.play) placeAll(run);
  if (S.scene !== 'imp' || S.part !== 'engine') for (const f of FANS) { f.w += (f.target - f.w) * Math.min(1, dt * 1.2); f.a += run * f.w * 9; f.set(f.a); }
  acLights(now / 1000); if (S.play || tw) dirty = true;
  const delta = _cT.copy(craft.position).sub(_b);
  if (CUSTOM(S.view)) ownCam(dt);
  else if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; if (tw.follow) { tw.p1.add(delta); tw.t1.add(delta); } camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; dirty = true; camera.lookAt(controls.target); }
  else { if (S.scene === 'fly' && FOLLOW[S.view] && delta.lengthSq() > 0) { camera.position.add(delta); controls.target.add(delta); } if (controls.update()) dirty = true; if (S.scene !== 'imp' && S.view !== 'circle') { const g = hAtGround(camera.position.x, camera.position.z) + 1.2; if (camera.position.y < g) camera.position.y = g; } }
  const dist = camera.position.distanceTo(controls.target), nr = CUSTOM(S.view) ? 0.8 : S.scene === 'imp' ? 0.08 : clamp(Math.min(dist * 0.02, camera.position.y * 0.3), 0.15, 60);
  if (Math.abs(camera.near - nr) / nr > 0.2) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (now - lastUi > 120 || uiDirty) { lastUi = now; uiDirty = false; drawHud(); if (S.scene === 'fly') { setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl) tSl.value = S.t; } }
  const nb = S.scene !== 'imp' && camera.position.y < 5200; for (const I of NEARBY) I.visible = nb; TUFT.visible = S.scene === 'apt' && camera.position.y < 26 || S.scene === 'fly' && camera.position.y < 14; terrU.uNT.value = BIRDU.uT.value;
  if (dirty) { dirty = false; renderer.render(scene, camera); updLabels(); }
  updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); drawPanels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); if (hold) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); recompute(); resize(); setScene('apt', 'over'); go('over', true);
Rahmen.init({ onTab: n => { if (/^(apt|fly|imp)$/.test(n) && S.scene !== n) { Object.assign(S, STD); if (n === 'fly') { S.run = 'to'; S.hit = 'late'; S.act = 'go'; } setScene(n, { apt: 'over', fly: 'chase', imp: 'part' }[n], 0); S.play = true; } syncUi(); }, onLayout: fitView });
syncUi(); lastAsp = camera.aspect; setTimeout(() => $('#load').classList.add('done'), 7000); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000); requestAnimationFrame(tick);
window.BIRD = { S, BS, GRP, FLK, FX, IM, SPOT, TRUCK, HX, go, act, openLesson, setScene, setTime, syncUi, camera, controls, lessonItems, LESSONS, renderer, scene, craft, step, run: () => RUN, hold: v => { hold = v; } };
