// Start: Teil wählen, Kameras, Beschriftungen, Werte, Bedienung, Bildschleife.
let uiDirty = true;
function changed() { uiDirty = true; dirty = true; }
function setMode(m, view) {
  S.mode = m; const st = inStudio(); BENCH.visible = st; for (const k of STUDIO) BG[k].visible = k === m; CKP.visible = !st; WORLD.visible = !st;
  cockpitOpen(!st); for (const k in MOVT) MOVT[k] = 0; for (const k in ONCE) delete ONCE[k]; if (!st) cockpitRest({ ap: 0 });
  keyL.position.set(...(st ? [-3, 6, 9] : [-4, 12, -8])); buildViews(); xReset(); go(view || defView(), true); place(); changed();
}
const defView = () => ({ eye: 'side', reach: 'side', zone: 'pilot', look: 'spot', way: 'spot', col: 'ewd', dark: 'ovh' })[S.mode] || 'front';

/* ---------- Alles an den Zustand anpassen ---------- */
const MSG = {
  red: { msg: [['ENG 1 FIRE', DRED], ['−THR LEVER 1 ....... IDLE', DCYN], ['−ENG MASTER 1 ....... OFF', DCYN], ['−ENG 1 FIRE P/B .... PUSH', DCYN]] },
  amber: { msg: [['HYD G ENG 1 PUMP LO PR', DAMB], ['−GREEN ENG 1 PUMP .. OFF', DCYN]] }, green: { msg: [['SEAT BELTS', DGRN], ['NO SMOKING', DGRN], ['LDG LT', DGRN]] },
  all: { msg: [['ENG 1 FIRE', DRED], ['−THR LEVER 1 ....... IDLE', DCYN], ['HYD G ENG 1 PUMP LO PR', DAMB], ['SEAT BELTS', DGRN], ['LDG LT', DGRN]] },
};
function place() {
  if (S.mode === 'knobs') setNight(S.night);
  document.body.classList.toggle('dim', S.mode === 'knobs' && S.night); const n = S.mode === 'knobs' && S.night; keyL.intensity = n ? 0.12 : TH.key; hemiL.intensity = n ? 0.1 : TH.hemi; rimL.intensity = n ? 0.25 : 0.35; scene.traverse(o => { if (o.isMesh && o.material && o.material === nightM) o.material.envMapIntensity = 0.55; });
  cv.style.filter = S.mode === 'col' && S.cvd !== 'none' ? `url(#cvd-${S.cvd})` : ''; if (inStudio()) return;
  const v = S.view, dy = S.mode === 'eye' ? S.seat / 100 : 0, outside = S.mode === 'eye' && v === 'appr', inside = v !== 'side' && v !== 'appr' && v !== 'back';
  drawPFD({ spd: S.mode === 'eye' ? 140 : 250, alt: S.mode === 'eye' ? 1620 : 6000, pitch: S.mode === 'eye' ? 2.5 : 1.5, bank: 0 }); drawND({}); drawSD(0); drawEWD(S.mode === 'col' ? MSG[S.col] : { msg: [['SEAT BELTS', DGRN], ['NO SMOKING', DGRN]] });
  setCut(v === 'side'); setSkin(1); LAMPG.visible = S.mode === 'dark'; CREW.forEach(g => { g.visible = !inside; });
  if (S.mode === 'reach') seatCrew(S.stat, S.fit, 0, S.to); else seatCrew(178, true, dy, null);
  if (S.mode === 'eye') placeSight(); else { SIGHT.visible = GSTR.visible = false; placeWorld(2600, 640, 1.5); }
  setFog(S.mode === 'eye' && v === 'pilot' ? S.rvr : 0); placeZone(); if (S.mode === 'look') { for (const k in MOVT) MOVT[k] = 0; MOVT.flap = S.look === 'flap' && !S.mv ? 1.04 : 0.52; if (S.look === 'gear') MOVT.gear = S.mv ? 1 : -1; if (S.look === 'thr') MOVT.thr = S.mv ? 1 : 0; ENGT = S.look === 'eng' && S.mv ? 1 : 0; } else ENGT = 0;
  dirty = true;
}
/* Triebwerks-Hauptschalter und eine rote Schutzklappe, die sich heben lassen */
let ENGT = 0, ENGV = 0, GDV = 0; const GUARD = group(CKP);
(function () { const red = mStd('#d8241f', { roughness: 0.35, transparent: true, opacity: 0.72 }), c = Math.cos(24 * DEG), s = Math.sin(24 * DEG); for (const [x, y] of [[296, 214], [194, 526], [604, 526], [470, 666]]) { const g = group(GUARD, OVP(x, y - 14, 0.003).toArray()); g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(0, 0, 1), V(-c, s, 0), V(-s, -c, 0))); const f = group(g); mesh(roundBox(0.024, 0.027, 0.011, 0.002), red, f, [0, -0.0135, 0.006]); mesh(new T.CylinderGeometry(0.0022, 0.0022, 0.027, 10).rotateZ(Math.PI / 2), M.steel, g); GUARD.children[GUARD.children.length - 1].userData.f = f; } })();
function tickMov(dt) {
  applyMov(dt); const e = Math.min(1, dt * 4); if (Math.abs(ENGT - ENGV) > 1e-3) { ENGV += (ENGT - ENGV) * e; (AK.mov.eng1 || []).forEach(g => { g.rotation.x = lerp(0.45, -0.45, smooth(ENGV, 0.35, 0.9)); g.position.z = 0.004 + 0.009 * Math.sin(Math.PI * clamp(ENGV, 0, 1)); }); dirty = true; }
  const gt = S.mode === 'look' && S.look === 'guard' && S.mv ? 1 : 0; if (Math.abs(gt - GDV) > 1e-3) { GDV += (gt - GDV) * e; GUARD.children[0].userData.f.rotation.x = -GDV * 1.9; dirty = true; }
  if (S.mode === 'way' && X.ph === 'run' && AKN) AKN.rotation.z = -MOV.alt * 1.6;
}
let AKN = null;                                                                        // Höhenknopf am Autopilotenpaneel: eigener Pfeilring, weil der Knopf im Netz fest ist
const TURN = group(CKP); (function () { const m = glow('#ffffff', 0.95, { depthTest: false }), r = 0.021; mesh(new T.TorusGeometry(r, 0.0013, 8, 40, 4.4), m, TURN).renderOrder = 22; AKN = TURN; const g = AK.gsfMatrix(92, 96, 0.03), p = V(), q = new T.Quaternion(), s = V(); g.decompose(p, q, s); const h = group(CKP, p.toArray()); h.quaternion.copy(q); h.add(TURN); const a = mesh(new T.ConeGeometry(0.0045, 0.01, 16), m, TURN, [r, 0, 0], [0, 0, Math.PI]); a.renderOrder = 22; TURN.userData.h = h; })();

/* ---------- Kameras ---------- */
const VIEWS = {
  eye: [['side', 'Cut open', 'Cut'], ['pilot', 'Window', 'Window'], ['balls', 'Three balls', 'Balls'], ['appr', 'Outside', 'Outside']],
  reach: [['side', 'Cut-open cockpit', 'Cut'], ['back', 'From behind', 'Behind']], zone: [['pilot', 'Through the eyes', 'Eyes'], ['side', 'Cut-open cockpit', 'Cut']], col: [['ewd', 'Engine display', 'Display'], ['eye', 'From the seat', 'Seat']],
};
const SPOTS = { gear: ['gear', [-0.5, 0.2, -0.16], 30], flap: ['flap', [-0.42, 0.3, -0.1], 36], thr: ['thr', [-0.5, 0.36, -0.12], 38], sb: ['sb', [-0.42, 0.3, -0.06], 36], stick: ['stick', [-0.5, 0.3, 0.32], 38], alt: ['alt', [-0.46, 0.04, -0.04], 26] };
function buildViews() {
  const seg = $('#camSeg'), L = VIEWS[S.mode]; seg.hidden = !L; if (!L || seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
const phone = () => matchMedia('(max-width:820px)').matches;
const spotKey = () => S.mode === 'way' ? (X.ph === 'run' && X.plan[X.i] ? X.plan[X.i].k : 'thr') : S.look;
function camPose(id) {
  const asp = Math.max(0.45, camera.aspect), e = EYE.clone().add(V(0, S.mode === 'eye' ? S.seat / 100 : 0, 0)), at = (t, d, k, ref, fov) => ({ t, p: t.clone().addScaledVector(d.normalize(), k * Math.max(1, (ref || 1.2) / asp)), fov: fov || 34 });
  if (inStudio()) { const B = { knobs: [V(0, -0.25, 0), V(0.1, 0.16, 1), 9.6, 1.55], sw: [V(0, 0.62, 0), V(0, 0.2, 1), 9.2, 1.32], lev: [V(0, 0, 0), V(0, 0.16, 1), 8.2, 1.55], alt: [V(0, 0, 0), V(0, 0, 1), 8.2, 1.0], chk: [V(0, 0, 0), V(0, 0, 1), 9.8, 0.82], tee: [V(0, 0, 0), V(0.12, 0.08, 1), 7.6, 1.5] }[S.mode]; return at(B[0], B[1], B[2], B[3]); }
  if (id === 'side') return at(V(S.mode === 'reach' ? 18.55 : S.mode === 'zone' ? 18.62 : 18.72, 4.4, 0), V(0, 0.045, -1), 4.0, 1.3);
  if (id === 'back') { const t = V(18.55, 4.32, -0.2); return { t, p: V(17.35, 5.02, 0.34), fov: asp < 1 ? 74 : 58 }; }
  if (id === 'balls') return { p: e, t: V(19.0, EYE.y, 0), fov: 9 };
  if (id === 'pilot' && S.mode === 'zone' && R.zone(R.look(TARGETS[S.spot].p.toArray()).a) > 2) { const t = TARGETS[S.spot].p.clone(); return { p: e, t, fov: asp < 1 ? 80 : 64 }; }
  if (id === 'pilot') return S.mode === 'zone' ? { p: e, t: e.clone().add(V(1, -0.27, S.spot === 'gear' || S.spot === 'alt' ? 0.25 : 0.06)), fov: asp < 1 ? 88 : 72 } : { p: e, t: e.clone().add(V(1, -0.16, 0.02)), fov: asp < 1 ? 58 : 46 };
  if (id === 'appr') { const w = (R.segment(S.seat / 100, S.rvr).far + 110) / 2, x = EYE.x + w - 70, k = w * 1.02 / (Math.tan(20 * DEG) * asp); return { p: V(x + 20, 0.2 * k, -k), t: V(x, -22, 0), fov: 40, up: V(Math.sin(R.PITCH * DEG), Math.cos(R.PITCH * DEG), 0) }; }
  if (id === 'ovh') { const c = OVP(404, 400, 0), n = V(-Math.sin(24 * DEG), -Math.cos(24 * DEG), 0); return { t: c, p: c.clone().addScaledVector(n, 0.92 * Math.max(1, 1.05 / asp)), fov: 48 }; }
  if (id === 'ewd') return { t: ANK.ewd.p.clone(), p: ANK.ewd.p.clone().addScaledVector(ANK.ewd.n, 0.46 * Math.max(1, 0.95 / asp)), fov: 34 };
  if (id === 'eye') return { p: e.clone().add(V(-0.05, 0.02, 0.1)), t: e.clone().add(V(1, -0.32, 0.3)), fov: asp < 1 ? 66 : 54 };
  const k = spotKey(); if (k === 'eng') { const t = PEP(250, 465).add(V(0, 0.03, 0)); return { t, p: t.clone().add(V(-0.3, 0.3, -0.1)), fov: asp < 1 ? 48 : 40 }; } if (k === 'guard') { const t = OVP(296, 214, 0.005), n = V(-Math.sin(24 * DEG), -Math.cos(24 * DEG), 0); return { t, p: t.clone().addScaledVector(n, 0.3).add(V(-0.05, -0.02, -0.04)), fov: 42 }; }
  const q = SPOTS[k], t = TARGETS[q[0]].p.clone(); return { t, p: t.clone().add(V(...q[1])), fov: q[2] * (asp < 1 ? 1.35 : 1) };
}
let tw = null, cardH = 0;
function go(id, instant) {
  const L = VIEWS[S.mode]; if (L ? !L.some(x => x[0] === id) : true) id = L ? L[0][0] : defView(); if (L && !id) id = defView();
  const st = inStudio(), same = camera.userData.m === S.mode; S.view = id; camera.userData.m = S.mode; frame(); const c = camPose(id), orbit = st || id === 'side';
  camera.up.copy(c.up || V(0, 1, 0)); camera.fov = c.fov; camera.near = st ? 0.1 : id === 'appr' ? 1 : 0.04; camera.far = st ? 200 : 32000; controls.enabled = orbit; controls.enablePan = orbit; controls.minDistance = st ? 3 : 0.8; controls.maxDistance = st ? 26 : 9;
  controls.minAzimuthAngle = st ? -1.2 : Math.PI - 0.8; controls.maxAzimuthAngle = st ? 1.2 : -Math.PI + 0.8; controls.minPolarAngle = st ? 0.5 : 1.0; controls.maxPolarAngle = st ? 2.2 : 1.75; camera.updateProjectionMatrix();
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); $('#hint').hidden = !orbit; place(); dirty = true;
  const smoothly = same && !instant && (S.mode === 'look' || S.mode === 'way') && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!smoothly) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (orbit) controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}
// die Karte unten verdeckt einen Teil: Bildmitte in den freien Teil darüber schieben
function frame() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; camera.aspect = w / Math.max(80, h - cardH); camera.setViewOffset(w, h - cardH, 0, 0, w, h); camera.updateProjectionMatrix(); dirty = true; }
new ResizeObserver(() => { const h = cardEl.hidden ? 0 : cardEl.offsetHeight + 16; if (Math.abs(h - cardH) > 1 && !(X.ph === 'run' && h <= cardH && X.i > 0)) { cardH = h; stage.style.setProperty('--card', h + 'px'); go(S.view, true); } }).observe(cardEl);

/* ---------- Beschriftungen ---------- */
const eyeV = v => () => S.mode === 'eye' && S.view === v, G0 = x => LANDG.localToWorld(V(-D100 + x, 1, EYE.z));
label('Design eye position', '', '#64748b', () => EYE.clone().add(V(-0.02, 0.06, 0)), eyeV('side'), 1);
label('Line over the nose', '', RED2, () => EDOT.position.clone().addScaledVector(dirDown(R.cutoff(S.seat / 100)), phone() ? 0.95 : 1.35), eyeV('side'), 2); label('Hidden from you', '', RED2, () => EDOT.position.clone().addScaledVector(dirDown(R.cutoff(S.seat / 100) + 9), phone() ? 0.95 : 1.3).add(V(0, -0.16, 0)), eyeV('side'), 3);
label('Hidden by the nose', '', RED2, () => G0(SEG ? SEG.near / 2 : 0), eyeV('appr'), 2); label('What you see', '', GRN2, () => G0(SEG ? (SEG.near + SEG.far) / 2 : 0), eyeV('appr'), 1); label('Needed: 3 seconds', '', '#64748b', () => LANDG.localToWorld(V(-D100 + (SEG ? SEG.near + SEG.need * 0.75 : 0), 1, -90)), eyeV('appr'), 3);
label('Seat', '', '#64748b', () => V(18.1 + SEAT.position.x, 4.0 + SEAT.position.y, -0.8), () => S.mode === 'reach' && S.view === 'side', 3);
const LT = label('Target', '', GRN2, () => TARGETS[S.mode === 'zone' ? S.spot : S.to].p.clone().add(V(0, 0.035, 0)), () => S.mode === 'reach' || S.mode === 'zone', 1);
LT.d.setAttribute('data-ar-keep', '');
const ringTop = i => () => { const a = [15, 35][i], ax = dirDown(R.LOS), u = V(-ax.y, ax.x, 0); return EYE.clone().addScaledVector(ax, 0.55 * Math.cos(a * DEG)).addScaledVector(u, 0.55 * Math.sin(a * DEG)); };
label('Easy: 15°', '', GRN2, ringTop(0), () => S.mode === 'zone', 3); label('Eyes only: 35°', '', AMB2, ringTop(1), () => S.mode === 'zone', 3);
KNOBS.forEach((K, i) => label(K.n, K.s, K.c === '#e9edf0' ? '#94a3b8' : K.c, () => V(KX(i), 1.0, 0.2), () => S.mode === 'knobs' && !S.night && (!phone() || S.knob === 'all' || S.knob === K.k), S.knob === K.k ? 1 : 2));
const SWL = [0, 1].map(i => { const o = label('Flaps', '', '#0b2350', () => wpos(SW.L[i].q, 0.9).add(V(0, 0.55, 0)), () => S.mode === 'sw' && X.flash, 0); o.d.setAttribute('data-ar-keep', ''); return o; });
TEEN.forEach(([n], i) => label(n, '', i < 4 ? '#ff2d78' : '#94a3b8', () => TEE[i].g.position.clone().add(V(0, 0.62, 0.1)), () => S.mode === 'tee' && S.tee !== 'pfd' && Math.abs(TEE.k - TEE.kt) < 0.05, i < 4 ? 1 : 2));
[['Attitude', 0, 1.0], ['Airspeed', -1.35, 1.15], ['Altitude', 1.35, 1.15], ['Heading', 0, -1.78]].forEach(([n, x, y]) => label(n, '', '#ff2d78', () => V(x, y, 0.1), () => S.mode === 'tee' && S.tee === 'pfd', 1));
const LOOKN = { eng: ['Engine masters', 'pull, then move'], flap: ['Flap lever', 'gates at 1 and 3'], gear: ['Gear lever', 'locked on the ground'], thr: ['Thrust levers', 'detents'], guard: ['Red guards', 'lift first'] };
const LL = label('x', '', '#64748b', () => S.look === 'eng' ? PEP(250, 440).add(V(0, 0.075, 0)) : S.look === 'guard' ? OVP(296, 190, 0.02) : TARGETS[S.look].p.clone().add(V(0, S.look === 'gear' ? 0.03 : 0.035, 0)), () => S.mode === 'look', 1); LL.d.setAttribute('data-ar-keep', '');

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`, cm = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v)) + ' cm';
function hudHtml() {
  if (S.mode === 'eye' && SEG) return row('Eyes', S.seat ? cm(S.seat) : 'correct', S.seat) + row('View down', f1(R.cutoff(S.seat / 100)) + '°') + row('Hidden ahead', fmt(SEG.near) + ' m', 0, 1) + row('Ground in view', fmt(SEG.seg) + ' m', !SEG.ok) + row('Needed, 3 s', fmt(SEG.need) + ' m', 0, 1);
  if (S.mode === 'reach') { const h = S.stat / 100, y = R.eyeAt(h, S.fit)[1] - EYE.y; return row('Body height', h.toFixed(2) + ' m') + row('Seat', S.fit ? cm(R.seatFor(h) * 100) : 'fixed', 0, 1) + row('Eyes', Math.abs(y) < 0.005 ? 'correct' : cm(y * 100), Math.abs(y) >= 0.005) + row('Lean', !RCH || RCH.lean === null ? 'out of reach' : RCH.lean < 2 ? 'none' : RCH.lean + '°', !RCH || RCH.lean === null || RCH.lean > 30); }
  if (S.mode === 'zone') { const q = R.look(TARGETS[S.spot].p.toArray()), z = R.zone(q.a); return row('Off the line', fmt(q.a) + '°', z > 1) + row('Distance', fmt(q.d * 100) + ' cm', 0, 1) + row('You need', ['no effort', 'eyes only', 'eyes and head', 'a head turn'][z], z > 2); }
  return '';
}
const hasHud = () => ['eye', 'reach', 'zone'].includes(S.mode);
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
/* ---------- Bedienung ---------- */
$$('.ar-panel [data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
[['#seatSl', 'seat'], ['#rvrSl', 'rvr'], ['#statSl', 'stat']].forEach(([i, k]) => $(i).addEventListener('input', e => act(k + ':' + e.target.value)));
[['#fitBtn', 'fit'], ['#nightBtn', 'night']].forEach(([i, k]) => $(i).addEventListener('change', e => act(k + ':' + (e.target.checked ? 1 : 0))));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
let pd0 = null; cv.addEventListener('pointerdown', e => { pd0 = [e.clientX, e.clientY]; if (X.ph === 'run' && hasExp() && inStudio()) controls.enabled = false; }, true); cv.addEventListener('pointerup', e => { if (pd0 && Math.hypot(e.clientX - pd0[0], e.clientY - pd0[1]) < 14) xTap(e.clientX, e.clientY); pd0 = null; if (inStudio()) controls.enabled = true; });
const TITLE = { eye: 'Eye position', reach: 'Reach', zone: 'Field of view' };
function syncUi() {
  $$('.ar-panel [data-act]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.act)));
  $$('.sub[data-for]').forEach(b => { b.hidden = !b.dataset.for.split(' ').includes(S.mode); });
  $('#seatSl').value = S.seat; setOut('#seatOut', S.seat ? cm(S.seat) : 'correct'); $('#rvrSl').value = S.rvr; setOut('#rvrOut', S.rvr + ' m'); $('#statSl').value = S.stat; setOut('#statOut', (S.stat / 100).toFixed(2) + ' m');
  $('#fitBtn').checked = S.fit; $('#nightBtn').checked = S.night; $('#lblBtn').checked = S.labels; setOut('#hudT', TITLE[S.mode] || ''); $('#hud').classList.toggle('empty', !hasHud()); document.body.classList.toggle('nohud', !hasHud()); uiDirty = true; if (LES) { LES.refresh(); liveRes(); }
}
$('#specs').innerHTML = [['View down over the nose', '17° or more'], ['Ground in view at 100 ft', '3 seconds'], ['Normal line of sight', '15° down'], ['Primary field of view', '± 15°'], ['Body height to design for', '1.58–1.90 m'], ['Eye to instruments', 'about 75 cm'], ['Red-green deficiency', '8 % of men']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const a = camera.aspect; frame(); if (Math.abs(a - camera.aspect) > 0.01) go(S.view, true); changed(); }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); place(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); place(); changed(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function advance(dt) {
  if (hasExp()) xTick(clock()); if (inStudio()) tickBench(dt); else tickMov(dt);
  if (S.mode === 'sw') SWL.forEach((o, i) => setLabel(o, SW.L[i].is === 'gear' ? 'LANDING GEAR' : 'FLAPS', ''));
  if (S.mode === 'reach' || S.mode === 'zone') setLabel(LT, TARGETS[S.mode === 'zone' ? S.spot : S.to].n, ''); if (S.mode === 'look') setLabel(LL, ...LOOKN[S.look]);
  TURN.visible = S.mode === 'way' && X.ph === 'run' && X.plan[X.i] && X.plan[X.i].k === 'alt' && X.sub === 'why'; GUARD.visible = S.mode !== 'dark';
  const b = Math.floor(clock() * 3) % 2 ? 1 : 0.4, c = S.mode === 'col'; MW.forEach(m => { m.opacity = c && (S.col === 'red' || S.col === 'all') ? b : 0; }); MC.forEach(m => { m.opacity = c && (S.col === 'amber' || S.col === 'all') ? 0.95 : 0; });
}
function draw(now) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else if (inStudio() || S.view === 'side') controls.update();
  if (TMARK.visible && !inStudio()) TRING.quaternion.copy(camera.quaternion);
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } }
  renderer.render(scene, camera); updLabels();
}
function tick(now) { requestAnimationFrame(tick); if (held !== null) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now; advance(dt); draw(now); }
/* ---------- Start ---------- */
buildLessons(); applyTheme();
const TABM = { eye: ['eye', 'reach'], controls: ['knobs', 'sw', 'way', 'lev', 'look'], displays: ['alt', 'chk', 'tee'], layout: ['zone', 'col', 'dark'] };
Rahmen.init({ onTab: n => { if (TABM[n] && !TABM[n].includes(S.mode)) setMode(TABM[n][0]); syncUi(); }, onLayout: resize });
setMode('eye', 'side'); resize(); syncUi(); go('side', true);
$('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
requestAnimationFrame(tick);
// Prüfung von aussen: hold(true) hält die Uhr an, step(s) rechnet weiter, draw() zeichnet ein Bild
window.CKD = { CREW, TARGETS, REST, S, X, R, RES, act, go, openLesson: k => LES.open(k, 0), lessons: lessonItems, setMode, syncUi, xInput, xTap, scr, SW, LV, LAMPS, camera, controls, scene, renderer, MOV, MOVT, wpos, hold(on) { held = on ? performance.now() / 1000 : null; last = performance.now(); }, step(s, h) { h = h || 0.05; for (let t = 0; t < s - 1e-9; t += h) { held += h; advance(h); } }, draw() { if (tw) tw.s = -1e9; draw(performance.now()); } };
