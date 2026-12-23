/* ====================== BEDIENUNG UND DARSTELLUNG ====================== */
let dirty = true;
const S = { sel: null, hit: '', cut: 'aus', cutX: 7, labels: false, preset: 'aussen', view: 'home', inside: false, mode: 'model', doc: null, lblOnly: null };

/* ---------- Bauteile vorbereiten: Werkstoffe einsammeln, Treffer zuordnen ---------- */
byId.verkleidung.clip = true;
const CLIPQ = ['bugfahrwerk'];          // nur beim Querschnitt mitschneiden
const SELC = lin(0x5c3c00);
comps.forEach(c => {
  const set = new Set();
  c.g.traverse(o => { if (o.isMesh) { o.userData.c = c; o.userData.cs0 = o.castShadow; (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => set.add(m)); } });
  c.all = Array.from(set);
  c.mats = c.all.filter(m => m.isMeshStandardMaterial);
  c.mats.forEach(m => { m.userData.e0 = m.emissive.clone(); m.userData.o0 = { t: m.transparent, o: m.opacity, d: m.depthWrite }; });
  if (c.clip || CLIPQ.indexOf(c.id) >= 0) c.all.forEach(m => { m.clipShadows = true; if (!m.clippingPlanes) m.clippingPlanes = []; });
});
LIGHTS.forEach(l => { l.m.userData.noHi = true; });

function applyGhost(c) {
  c.mats.forEach(m => {
    const o = m.userData.o0;
    if (o.env == null) { o.env = m.envMapIntensity; o.cc = m.clearcoat || 0; }
    if (c.ghost) { m.transparent = true; m.opacity = Math.min(o.o, 0.13); m.depthWrite = false; m.envMapIntensity = 0.25; if (m.isMeshPhysicalMaterial) m.clearcoat = 0; }
    else { m.transparent = o.t; m.opacity = o.o; m.depthWrite = o.d; m.envMapIntensity = o.env; if (m.isMeshPhysicalMaterial) m.clearcoat = o.cc; }
    if (m.userData.u && m.userData.u.uHatch) m.userData.u.uHatch.value = c.ghost || m.userData.solid === false ? 0 : 1;
    m.needsUpdate = true;
  });
  c.g.traverse(o => { if (o.isMesh) o.castShadow = !c.ghost && !!o.userData.cs0; });
  shadowDirty = true; dirty = true;
}
function applyHi(c) {
  const on = S.sel === c;
  c.mats.forEach(m => { if (m.userData.noHi) return; m.emissive.copy(m.userData.e0); if (on) m.emissive.add(SELC); });
  dirty = true;
}
/* Innere Triebwerksteile nur zeichnen, wenn die Gondel offen oder durchsichtig ist */
function engInner() { const g = byId.gondel, closed = g.vis && !g.ghost; ENG.forEach(E => E.comps.forEach(ec => { if (ec.inner) ec.g.visible = !closed; })); }
function applyVis() {
  comps.forEach(c => { c.g.visible = c.vis; if (c.row) { c.chk.checked = c.vis; c.row.classList.toggle('off', !c.vis); c.ghBtn.setAttribute('aria-pressed', c.ghost); } });
  engInner(); syncPresets(); syncLegend(); syncOcc(); shadowDirty = true; dirty = true;
}
/* Cockpit innen abgedunkelt, solange der Rumpf geschlossen ist */
function syncOcc() { const r = byId.rumpf; OCC.value = r.vis && !r.ghost && (S.cut === 'aus' || (S.cut === 'quer' && S.cutX < 1.6)) ? 1 : 0; }
const CUTS = { aus: [], laengs: [new T.Plane(V(0, 0, -1), 0.17)], oben: [new T.Plane(V(0, -1, 0), 0.40)], quer: [new T.Plane(V(1, 0, 0), -12)] };
/* Schnittebenen gelten in Flugzeugachsen; three.js schneidet in Weltachsen, darum Kopien mit der Lage des Flugzeugs (im Flug gedreht) */
const CUTW = {}; Object.keys(CUTS).forEach(k => { CUTW[k] = CUTS[k].map(p => p.clone()); });
const FUELW = FUEL.plane.clone();
function syncPlanes() {
  root.updateMatrixWorld(); CUTS.quer[0].constant = -S.cutX;
  Object.keys(CUTS).forEach(k => CUTS[k].forEach((p, i) => CUTW[k][i].copy(p).applyMatrix4(root.matrixWorld)));
  FUELW.copy(FUEL.plane).applyMatrix4(root.matrixWorld);
}
function applyCut() {
  syncPlanes(); const pl = CUTW[S.cut];
  comps.forEach(c => { const q = CLIPQ.indexOf(c.id) >= 0; if (c.clip || q) c.all.forEach(m => { m.clippingPlanes = m.userData.fuel ? [FUELW].concat(pl) : (q && S.cut !== 'quer' ? [] : pl); m.needsUpdate = true; }); });
  $('cutX').hidden = S.cut !== 'quer';
  syncOcc(); syncBar(); shadowDirty = true; dirty = true;
}

/* ---------- Systemliste ---------- */
const CAT_ORDER = ['Structure', 'Flight controls', 'Landing gear', 'Engines', 'Systems', 'Cabin and cargo', 'Avionics and lights'];
const listEl = $('list'), infoEl = $('info');
const ICON_GHOST = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor"/></svg>';
CAT_ORDER.forEach(cat => {
  const ids = comps.filter(c => c.cat === cat); if (!ids.length) return;
  const h = document.createElement('div'); h.className = 'grp-h'; h.innerHTML = '<h3>' + esc(cat) + '</h3><button type="button" data-cat="' + esc(cat) + '">all on/off</button>'; listEl.appendChild(h);
  const ul = document.createElement('ul');
  ids.forEach(c => {
    const li = document.createElement('li'); li.className = 'row'; li.dataset.id = c.id;
    li.innerHTML = '<input type="checkbox" aria-label="' + esc(c.name) + ' show"><button type="button" class="nm"><i class="sw" style="background:' + hex(c.color) + '"></i><span>' + esc(c.name) + '</span><small>' + esc(c.ata) + '</small></button><button type="button" class="gh" aria-pressed="false" aria-label="' + esc(c.name) + ' transparent" title="Transparent">' + ICON_GHOST + '</button>';
    ul.appendChild(li); c.row = li; c.chk = li.firstChild; c.ghBtn = li.lastChild;
  });
  listEl.appendChild(ul);
});
listEl.addEventListener('change', e => { const li = e.target.closest('.row'); if (!li) return; byId[li.dataset.id].vis = e.target.checked; S.preset = null; applyVis(); });
listEl.addEventListener('click', e => {
  const gb = e.target.closest('[data-cat]');
  if (gb) { const cs = comps.filter(c => c.cat === gb.dataset.cat), any = cs.some(c => c.vis); cs.forEach(c => { c.vis = !any; }); S.preset = null; applyVis(); return; }
  const li = e.target.closest('.row'); if (!li) return; const c = byId[li.dataset.id];
  if (e.target.closest('.gh')) { c.ghost = !c.ghost; if (c.ghost) c.vis = true; applyGhost(c); S.preset = null; applyVis(); if (S.sel === c) renderInfo(); }
  else if (e.target.closest('.nm')) { if (!c.vis) { c.vis = true; applyVis(); } select(c, '', true); }
});

/* ---------- Ansichten ---------- */
const ALL = comps.map(c => c.id), without = (a, b) => a.filter(x => b.indexOf(x) < 0);
const SKINS = ['rumpf', 'radom', 'verkleidung', 'tueren', 'fluegel', 'vorderkante', 'fluegelspitze', 'hoehenleitwerk', 'seitenleitwerk', 'gondel'];
const CTRL = ['klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder'];
const SYS = ['kraftstoff', 'seile', 'hyd', 'elektrik', 'zapfluft', 'klima', 'wasser', 'sauerstoff', 'brandschutz', 'eisschutz', 'rechner'];
const GEARS = ['hauptfahrwerk', 'bugfahrwerk'], ENGS = ['triebwerk', 'anbau', 'pylone'];
const OUT = without(ALL, ['struktur', 'fluegelstruktur'].concat(SYS));
const PRESETS = [
  { id: 'aussen', name: 'Exterior', vis: OUT, ghost: [], cut: 'aus', view: 'home' },
  { id: 'roentgen', name: 'X-ray', vis: without(ALL, ['struktur', 'fluegelstruktur', 'kabine']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'struktur', name: 'Structure', vis: ['struktur', 'fluegelstruktur'].concat(SKINS, CTRL, GEARS, ENGS), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'systeme', name: 'All systems', vis: SKINS.concat(CTRL, GEARS, ENGS, SYS, ['sensoren', 'licht']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'steuerung', name: 'Flight controls', vis: SKINS.concat(CTRL, GEARS, ENGS, ['seile', 'cockpit']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'kraftstoff', name: 'Fuel', vis: SKINS.concat(GEARS, ENGS, ['kraftstoff']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'luft', name: 'Air and air conditioning', vis: SKINS.concat(GEARS, ENGS, ['zapfluft', 'klima', 'eisschutz']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'kabine', name: 'Cabin', vis: OUT, ghost: [], cut: 'oben', view: 'cabtop' },
  { id: 'triebwerk', name: 'Engines exposed', vis: without(OUT, ['gondel']), ghost: [], cut: 'aus', view: 'eng' }
];
const presetEl = $('presets');
PRESETS.forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.textContent = p.name; b.dataset.p = p.id; presetEl.appendChild(b); p.btn = b; });
function syncPresets() { PRESETS.forEach(p => p.btn.setAttribute('aria-pressed', S.preset === p.id)); }
function runPreset(p, dur) {
  comps.forEach(c => { c.vis = p.vis.indexOf(c.id) >= 0; const g = p.ghost.indexOf(c.id) >= 0; if (g !== c.ghost) { c.ghost = g; applyGhost(c); } });
  S.preset = p.id; S.cut = p.cut; applyCut(); applyVis(); goView(p.view, dur);
  if (S.sel) renderInfo();
}
presetEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) runPreset(PRESETS.filter(p => p.id === b.dataset.p)[0]); });

/* ---------- Kamera ---------- */
const VIEWS = {
  home: { dir: [-0.66, 0.24, 0.71], t: [8.4, 0.2, 0], span: 13 }, side: { dir: [0, 0.03, 1], t: [8.4, 0.7, 0], span: 18.5 },
  top: { dir: [0.0001, 1, 0.012], t: [8.4, 0, 0], span: 21 }, front: { dir: [-1, 0.08, 0.05], t: [6, 0.55, 0], span: 17.5 },
  rear: { dir: [1, 0.20, 0.45], t: [10.5, 0.5, 0], span: 14.5 }, eng: { dir: [-0.78, 0.26, 0.62], t: [XE + 1.4, YE, ZE - 0.3], span: 4.4 },
  cabtop: { dir: [-0.10, 1, 0.42], t: [7.3, -0.2, 0], span: 9.5 },
  cockpit: { pos: [3.80 + CKDX, 0.42, 0.0], t: [2.60 + CKDX, 0.02, 0], fov: 74 }, pilot: { pos: [3.36 + CKDX, 0.47, 0.40], t: [2.60 + CKDX, 0.17, 0.30], fov: 80 },
  cabin: { pos: [XT(9.45), 0.42, 0.0], t: [5, -0.10, 0], fov: 68 }
};
let camAnim = null;
function flyTo(pos, tgt, dur) {
  if (REDUCED || dur === 0) { camera.position.copy(pos); controls.target.copy(tgt); camAnim = null; dirty = true; return; }
  camAnim = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: tgt, k: 0, dur: dur || 1.1 };
}
function stepCam(dt) {
  if (!camAnim) return false;
  camAnim.k = Math.min(1, camAnim.k + dt / camAnim.dur); const e = sstep(0, 1, camAnim.k);
  camera.position.lerpVectors(camAnim.p0, camAnim.p1, e); controls.target.lerpVectors(camAnim.t0, camAnim.t1, e);
  if (camAnim.k >= 1) camAnim = null; return true;
}
function distFor(span) {
  const vf = camera.fov * D2R / 2, hf = Math.atan(Math.tan(vf) * camera.aspect);
  return span / 2 / Math.tan(Math.min(vf, hf)) * 1.06 + span * 0.1;
}
function setInside(on) {
  S.inside = on; document.body.classList.toggle('inside', on);
  camera.near = on ? 0.03 : 0.1; camera.updateProjectionMatrix();
  controls.minDistance = on ? 0.02 : 0.3; controls.maxDistance = on ? 1.6 : 110; controls.maxPolarAngle = on ? PI * 0.97 : S.mode === 'pof' ? PI * 0.96 : PI * 0.6;
  controls.rotateSpeed = on ? 0.45 : 0.7;
}
function goView(v, dur) {
  const w = VIEWS[v]; if (!w) return; S.view = v;
  const inside = !!w.pos; if (inside || S.inside) dur = 0;      // durch die Rumpfhaut wird nicht geflogen
  if (inside) {
    /* Innenansicht: Rumpf geschlossen und deckend, Innenraum sichtbar */
    ['rumpf', 'tueren', 'cockpit', 'kabine'].forEach(id => { const c = byId[id]; c.vis = true; if (c.ghost) { c.ghost = false; applyGhost(c); } });
    if (S.cut !== 'aus') { S.cut = 'aus'; applyCut(); }
    S.preset = null; applyVis();
  }
  setInside(inside);
  const fov = inside ? w.fov : 30; if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  if (inside) { root.updateMatrixWorld(); const p = V(w.pos[0], w.pos[1], w.pos[2]).applyMatrix4(root.matrixWorld), t = V(w.t[0], w.t[1], w.t[2]).applyMatrix4(root.matrixWorld); flyTo(p, p.clone().addScaledVector(t.sub(p).normalize(), 0.25), dur); }
  else {
    const portrait = camera.aspect < 0.9, dd = v === 'top' && portrait ? [0.012, 1, 0.0001] : w.dir;      // Draufsicht im Hochformat mit der Nase nach oben
    const d = V(dd[0], dd[1], dd[2]).normalize(), t = V(w.t[0], w.t[1], w.t[2]); flyTo(t.clone().addScaledVector(d, distFor(v === 'top' && portrait ? 21 : v === 'home' && camera.aspect < 1.15 ? 16 : w.span)), t, dur);
  }
  syncBar(); dirty = true;
}
function focusComp(c) {
  if (S.inside) setInside(false);
  if (camera.fov !== 30) { camera.fov = 30; camera.updateProjectionMatrix(); }
  const b = new T.Box3(); c.g.traverseVisible(o => { if (o.isMesh) b.expandByObject(o); });
  if (b.isEmpty()) b.setFromObject(c.g); if (b.isEmpty()) return;
  const ctr = b.getCenter(V()), size = b.getSize(V()).length();
  const dir = camera.position.clone().sub(controls.target).normalize();
  flyTo(ctr.clone().addScaledVector(dir, Math.max(1.2, distFor(size * 0.72))), ctr); S.view = null; syncBar();
}

/* ---------- Infokarte ---------- */
const INTRO = '<div class="ih"><h2>Choose a part</h2></div><p class="txt" style="margin-top:8px">' + (TOUCH ? 'A tap' : 'A click') + ' on a part in the model or in the list shows its function, data and components. The tick box shows or hides a system, the half circle makes it transparent.</p>';
const FLOWHINT = { kraftstoff: 'fuel', hyd: 'hyd', elektrik: 'elec', zapfluft: 'bleed', klima: 'pack', wasser: 'water', sauerstoff: 'oxy', brandschutz: 'fire', eisschutz: 'wai' };
function renderInfo() {
  const c = S.sel;
  infoEl.hidden = !c && !PHONE.matches;
  if (!c) { infoEl.innerHTML = INTRO; return; }
  infoEl.innerHTML = '<div class="ih"><h2>' + esc(c.name) + '</h2><button type="button" data-act="close" aria-label="Close" title="Close">✕</button></div>' +
    '<p class="meta"><span>ATA ' + esc(c.ata) + '</span><span>' + esc(c.cat) + '</span></p>' +
    (S.hit ? '<p class="hit">Clicked: ' + esc(S.hit) + '</p>' : '') +
    (FLOWHINT[c.id] ? '<p class="live" id="liveStat"></p>' : '') + '<p class="txt">' + esc(c.text) + '</p>' +
    (c.facts.length ? '<dl class="facts">' + c.facts.map(f => '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>').join('') + '</dl>' : '') +
    (c.parts.length ? '<h3>Components</h3><ul class="parts">' + c.parts.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') +
    '<div class="acts"><button type="button" class="btn" data-act="focus">Fly to</button><button type="button" class="btn" data-act="iso">Show only this</button>' +
    '<button type="button" class="btn" data-act="ghost" aria-pressed="' + c.ghost + '">' + (c.ghost ? 'Show opaque' : 'Transparent') + '</button><button type="button" class="btn" data-act="hide">' + (c.vis ? 'Hide' : 'Show') + '</button></div>' +
    '';
  infoEl.scrollTop = 0; lastLive = ''; syncLive(true);
}
infoEl.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'), c = S.sel; if (!b || !c) return;
  const a = b.dataset.act;
  if (a === 'close') { select(null); return; }
  if (a === 'focus') { if (!c.vis) { c.vis = true; applyVis(); } focusComp(c); return; }
  if (a === 'iso') { comps.forEach(x => { x.vis = x === c; }); if (c.ghost) { c.ghost = false; applyGhost(c); } S.preset = null; applyVis(); focusComp(c); }
  if (a === 'ghost') { c.ghost = !c.ghost; if (c.ghost) c.vis = true; applyGhost(c); S.preset = null; applyVis(); }
  if (a === 'hide') { c.vis = !c.vis; S.preset = null; applyVis(); }
  renderInfo();
});
function select(c, hit, fromList) {
  const prev = S.sel; S.sel = c || null; S.hit = hit || '';
  if (prev && prev !== c) applyHi(prev);
  if (c) { applyHi(c); if (!fromList && c.row.scrollIntoView) c.row.scrollIntoView({ block: 'nearest' }); if (PHONE.matches) setTab('info'); }
  comps.forEach(x => x.row && x.row.classList.toggle('sel', x === S.sel));
  renderInfo(); syncLegend(); dirty = true;
}
PHONE.addEventListener && PHONE.addEventListener('change', renderInfo);

/* ---------- Ansichtsleiste und Reiter ---------- */
function syncBar() {
  document.querySelectorAll('#cutSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.cut));
  document.querySelectorAll('#lblSeg button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.l === '1') === S.labels));
  const lv = S.mode === 'pof' ? LESSONS[PF.lesson].view : '', own = !!document.querySelector('#pofCam [data-v="' + lv + '"]');
  document.querySelectorAll('#camSeg button, #pofCam button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view || (b.dataset.v === 'lesson' && !own && S.view === lv)));
}
$('cutSeg').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; S.cut = b.dataset.c; S.preset = null;
  if (S.inside && S.cut !== 'aus') goView('home');
  applyCut(); syncPresets();
});
$('cutX').addEventListener('input', e => { S.cutX = +e.target.value; syncPlanes(); syncOcc(); shadowDirty = true; dirty = true; });
$('lblSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.labels = b.dataset.l === '1'; syncBar(); dirty = true; });
$('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });
function setTab(t) { document.body.dataset.tab = t; document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t)); dirty = true; }
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTab(b.dataset.tab); });

/* ---------- Flugzeugzustand ---------- */
/* PC-24: keine Vorflügel; Klappenstellungen 0, 8, 15 und 33 Grad */
const CONF = [[0, 0, '0'], [0, 8, '8'], [0, 15, '15'], [0, 33, '33']];
const VFE = [290, 200, 200, 175], VLE = 250;        // Grenzgeschwindigkeiten nach EASA-Datenblatt (kt)
/* qpm = Quiet Power Mode: das rechte Triebwerk läuft am Boden gedrosselt als Stromquelle; genf = beide Generatoren ausgefallen; bp = Bremsdruck */
const A = {
  gear: 1, gearCmd: 1, conf: 0, flap: 0, sb: 0, sbCmd: 0, gs: 0, gsCmd: 0,
  roll: 0, rollCmd: 0, pitch: 0, pitchCmd: 0, yaw: 0, yawCmd: 0, ths: 0, thsCmd: 0,
  door: 0, doorCmd: 0, cargo: 0, eng: [false, false], thr: 0, n1: [0, 0], n2: [0, 0], ang1: [0, 0], ang2: [0, 0],
  qpm: false, ext: false, genf: false, bat: 100, fuel: 62,
  lights: false, radar: false, air: false, ias: 0, iasCmd: 0, alt: 0, altCmd: 0, bp: 3000, pump: false, t: 0, ai: false
};
const toward = (x, t, r) => x < t ? Math.min(t, x + r) : Math.max(t, x - r);
const run = k => A.n2[k] > 0.43;
const genOn = k => run(k) && !A.genf, busOn = () => genOn(0) || genOn(1) || A.ext;
const FS = {};   // Strömung je System
function systems(dt) {
  const any = run(0) || run(1), bus = busOn();
  /* Bremshydraulik: die elektrische Pumpe läuft nur, wenn der Druck unter 2700 psi sinkt, und stoppt bei 3100 psi. Fahrwerk am Boden: Bremsen verbraucht Druck */
  if (A.bp < 2700) A.pump = true; if (A.bp > 3090) A.pump = false;
  const braking = phase === 'roll' ? 60 : 8;
  A.bp = clamp(A.bp + (A.pump ? 420 : -braking) * dt, 0, 3100);
  A.bat = bus ? Math.min(100, A.bat + dt * 2) : Math.max(0, A.bat - dt * 100 / 3600);
  FS.fuel = A.n2[0] > 0.05 || A.n2[1] > 0.05;
  FS.hyd = A.pump; FS.elec = bus; FS.bleed = any; FS.pack = any || bus;
  const df = S.mode === 'sys' && S.doc && S.doc.flow || [];
  FS.water = S.sel === byId.wasser || df.indexOf('water') >= 0; FS.oxy = S.sel === byId.sauerstoff || df.indexOf('oxy') >= 0; FS.fire = S.sel === byId.brandschutz || df.indexOf('fire') >= 0;
  FS.wai = A.ai && any;
}
function poseSum() { return A.gear + A.flap * 1.01 + A.sb + A.gs + A.roll * 1.03 + A.pitch * 1.07 + A.yaw * 1.09 + A.ths + A.door + A.cargo; }
function step(dt) {
  A.t += dt;
  const before = poseSum();
  A.gear = toward(A.gear, A.gearCmd, dt / 7);
  A.flap = toward(A.flap, CONF[A.conf][1], dt * 5);
  A.sb = toward(A.sb, A.sbCmd, dt * 1.5); A.gs = toward(A.gs, A.gsCmd, dt * 1.5);
  A.roll = toward(A.roll, A.rollCmd, dt * 2.5); A.pitch = toward(A.pitch, A.pitchCmd, dt * 2.5); A.yaw = toward(A.yaw, A.yawCmd, dt * 2.5);
  A.ths = toward(A.ths, A.thsCmd, dt * 2.5);
  A.door = toward(A.door, A.doorCmd, dt / 4);
  A.cargo = toward(A.cargo, A.doorCmd && A.n2[0] < 0.1 && !A.eng[0] ? 1 : 0, dt / 5);      // nicht bei laufendem linkem Triebwerk
  for (let k = 0; k < 2; k++) {
    const q = k === 1 && A.qpm && !A.eng[1] && !A.air;
    if (A.eng[k] || q) {
      const n2t = q ? 0.45 : 0.534 + 0.466 * clamp((A.n1[k] - 0.25) / 0.75, 0, 1);
      A.n2[k] = toward(A.n2[k], n2t, dt * 0.12);
      const n1t = q ? A.n2[k] * 0.40 : A.n2[k] > 0.50 ? 0.25 + 0.73 * A.thr : A.n2[k] * 0.45;
      A.n1[k] = toward(A.n1[k], n1t, dt * (n1t > A.n1[k] ? 0.14 : 0.1));
    } else { A.n2[k] = toward(A.n2[k], 0, dt * 0.08); A.n1[k] = toward(A.n1[k], 0, dt * 0.08); }
    A.ang1[k] = (A.ang1[k] + A.n1[k] * 5.2 * dt) % TAU; A.ang2[k] = (A.ang2[k] + A.n2[k] * 9.0 * dt) % TAU;
  }
  A.ias = toward(A.ias, A.iasCmd, dt * 25); A.alt = toward(A.alt, A.altCmd, dt * 2500);
  systems(dt);
  const moved = Math.abs(before - poseSum()) > 1e-7;
  applyAnim();
  const flowing = Object.keys(FS).some(k => FS[k]);
  return { moved, active: moved || A.n1[0] > 0.001 || A.n1[1] > 0.001 || A.n2[0] > 0.001 || A.n2[1] > 0.001 || A.lights || A.radar || A.eng[0] || A.eng[1] || A.qpm || flowing };
}
let flowT = 0;
function applyAnim() {
  /* Doppelspalt-Fowlerklappe: zuerst nach hinten, dann nach unten; der hintere Teil dreht zusätzlich */
  ANIM.flaps.forEach(p => { const k = sstep(0, 17, A.flap), a = A.flap * 0.80; setPivot(p, -a * D2R * p.side, V(0.42 * p.cf * k, -0.10 * p.cf * k, 0)); });
  ANIM.tabs.forEach(p => { const e = Math.max(0, A.flap - 6) / 27 * 16; setPivot(p, -e * D2R * p.side); });
  ANIM.ail.forEach((p, i) => { const u = p.side > 0 ? A.roll : -A.roll, down = u * (u > 0 ? 15 : 25); setPivot(p, -down * D2R * p.side); setPivot(ANIM.ailTab[i], down * 0.55 * D2R * p.side); });
  ANIM.spoil.forEach(p => {
    /* Multifunktionsspoiler (3, 4) helfen ab halbem Ausschlag beim Rollen und dienen als Luftbremse; am Boden fahren alle aus */
    const up = p.side < 0 ? Math.max(0, A.roll) : Math.max(0, -A.roll); let a = 0;
    if (p.n >= 3) a = Math.max(sstep(0.3, 1, up) * 35, A.sb * 35, A.gs * 35); else a = A.gs * 50;
    setPivot(p, a * D2R * p.side);
  });
  ANIM.ths.forEach(p => setPivot(p, A.ths * D2R));
  ANIM.elev.forEach(p => { const up = A.pitch > 0 ? A.pitch * 25 : A.pitch * 15; setPivot(p, up * D2R * p.side); });
  const rm = CONF[A.conf][1] < 1 ? 20 : CONF[A.conf][1] < 10 ? 26 : 28; ANIM.rud.forEach(p => setPivot(p, A.yaw * rm * D2R)); ANIM.rudTab.forEach(p => setPivot(p, -A.yaw * rm * 0.5 * D2R));
  poseGear(A.gear);
  ANIM.stairs.forEach(p => setPivot(p, STAIR_ANG * sstep(0, 1, A.door)));
  ANIM.cargo.forEach(p => setPivot(p, -1.75 * sstep(0, 1, A.cargo)));
  ENG.forEach(E => {
    const k = E.no - 1;
    E.comps.forEach(ec => { if (ec.spool) ec.rot.rotation.x = -(ec.spool === 1 ? A.ang1[k] : A.ang2[k]); });
    E.SPIN.forEach(o => { o.g.rotation.x = -(o.spool === 1 ? A.ang1[k] : A.ang2[k]); });
    const fm = E.getFlame().material; fm.emissive.setHex(0xff5a10); fm.emissiveIntensity = A.n2[k] > 0.4 && (A.eng[k] || A.qpm) ? 0.8 + 0.9 * A.thr + 0.08 * Math.sin(A.t * 31) : 0;
  });
  RADAR.rotation.y = A.radar ? Math.sin(A.t * 1.3) * 1.0 : RADAR.rotation.y * 0.9;
  const ph = A.t % 1, strobe = A.lights && (ph < 0.05 || (ph > 0.13 && ph < 0.18)), beacon = (A.lights || A.eng[0] || A.eng[1] || A.n2[0] > 0.05 || A.n2[1] > 0.05) && ((A.t * 1.1) % 1) < 0.14;
  LIGHTS.forEach(l => {
    const on = l.kind === 'strobe' ? strobe : l.kind === 'beacon' ? beacon : A.lights;
    l.m.emissiveIntensity = on ? 3 : 0.15; l.sp.visible = on; l.sp.material.opacity = on ? 0.9 : 0;
  });
  /* Cockpit: Hebel, Schalter, Leuchttasten */
  COCKPIT.anim(A);
  /* Strömung in den Leitungen */
  FLOWMATS.forEach(m => { const on = !!FS[m.userData.flowKey]; m.emissiveIntensity = on ? 1.7 : 0; });
  /* Eisschutz: beheizte Zonen glühen, solange sie geheizt werden */
  const engOn = run(0) || run(1), wai = !!FS.wai, eai = A.ai && engOn, heat = engOn || A.ai;
  ICE.wing.forEach(m => { m.emissiveIntensity = wai ? 1.6 : 0; });
  ICE.eng.forEach(m => { m.emissiveIntensity = eai ? 1.6 : 0; });
  ICE.boots.forEach(m => { const h = A.ai && (A.t % 6) < 2.2; m.emissiveIntensity = eai ? (h ? 1.7 : 0.45) : 0; });
  ICE.heat.forEach(m => { m.emissiveIntensity = heat ? 1.2 : 0; });
  /* Bodengeräte: Keile und Pylonen nur bei stehenden Triebwerken, Bodenstromgerät nur mit Bodenstrom */
  const gv = !A.air && !A.eng[0] && !A.eng[1] && !A.qpm, pv = A.ext && !A.air;
  if (ENV.gse.visible !== gv || ENV.gpu.visible !== pv) { ENV.gse.visible = gv; ENV.gpu.visible = pv; shadowDirty = true; }
}

/* ---------- Cockpitanzeigen ---------- */
let duKey = '', duT = -1e9, altPrev = 0, vsF = 0;
const CKC = V(2.62 + CKDX, 0.05, 0);
function drawDU(now) {
  if (now - duT < 120) return; const dts = Math.min(1, Math.max(0.05, (now - duT) / 1000)); duT = now;
  const appr = A.air && A.gearCmd, any = run(0) || run(1), to = !A.air && run(0) && run(1) && A.thr > 0.5, elec = FS.elec;
  vsF = lerp(vsF, clamp((A.alt - altPrev) / dts * 60, -6000, 6000), 0.5); altPrev = A.alt;
  const eng = [0, 1].map(k => { const n1 = A.n1[k], n2 = A.n2[k], lit = n2 > 0.3; return { n1: Math.round(n1 * 1000) / 10, n2: Math.round(n2 * 1000) / 10, itt: lit ? Math.round((455 + n1 * 370) / 5) * 5 : Math.round(20 + n2 * 300), ff: lit ? Math.round((150 + 1350 * n1 * n1) / 10) * 10 : 0, oilT: lit ? 82 : 21, oilP: lit ? Math.round(25 + 40 * n2) : 0 }; });
  const at = isa(A.alt), mach = casToM(Math.max(0, A.ias) * KT, at.p), gearDn = A.gear > 0.999, gearTr = A.gear > 0.001 && A.gear < 0.999;
  /* CAS-Meldungen: rot Warnung, bernstein Vorsicht, grün Hinweis, weiss Status */
  const m = [], add = (t, col) => m.push([t, col]);
  if (!any && A.air) add('ENG 1+2 FAIL', RED); if ((A.door > 0.02 || A.cargo > 0.02) && any) add('DOOR OPEN', RED); if (to && (A.conf < 1 || A.conf > 2)) add('NO TAKEOFF FLAPS', RED); if (to && A.gs > 0.1) add('NO TAKEOFF SPLR', RED);
  if (A.genf && (any || A.air)) add('GEN 1+2 OFF', RED);
  if (A.air && any && !(run(0) && run(1))) add('ENG ' + (run(0) ? '2' : '1') + ' FAIL', AMB); if (A.door > 0.02 && !any) add('PAX DOOR', AMB); if (A.cargo > 0.02 && !any) add('CARGO DOOR', AMB);
  if (A.fuel < 12) add('FUEL LOW', AMB); if (A.bp < 2000) add('BRAKE PRESS LOW', AMB);
  if (!elec && !A.genf) add('ON BATTERY', AMB); if (A.ai && any) add('ICE PROT ON', GRN);
  if (A.gs > 0.5) add('GND SPOILERS', GRN); if (A.sb > 0.05) add('SPEED BRAKE', GRN); if (phase === 'park') add('PARK BRAKE ON', GRN);
  if (A.qpm && run(1)) add('QUIET POWER', GRN); if (A.ext) add('EXT PWR ON', WHT);
  const fq = [0, 1].map(() => Math.round(2982 * A.fuel / 100 / 10) * 10);                         // lb je Flügel
  const s = {
    ias: Math.round(A.ias), mach: Math.round(mach * 100) / 100, tas: Math.round(mach * at.a / KT), alt: Math.round(A.alt / 10) * 10, vs: Math.round(vsF / 50) * 50, air: A.air, radar: A.radar,
    roll: A.roll * 25, pitch: Math.round(((A.air ? (appr ? 1.5 : 2.2) : 0) + A.pitch * 8) * 10) / 10, hdg: 266, crs: 266, dev: appr ? 0.3 : 0,
    fd: A.air || to, fdp: to ? 14 : 0, to, ap: A.air && !appr, stall: false, vfe: A.air ? (A.conf ? VFE[A.conf] : mach > 0.5 ? Math.round(Math.min(290, mToCas(0.74, at.p) / KT)) : 290) : 0, warn: m.some(q => q[1] === RED), caution: m.some(q => q[1] === AMB) && (any || A.air),
    eng, msgs: m, qpm: A.qpm && run(1), ext: A.ext, gen: [genOn(0), genOn(1)], bus: elec, ai: FS.wai, bp: Math.round(A.bp / 100) * 100, flap: Math.round(A.flap), gearDn, gearTr, fq, ths: Math.round(A.ths * 10) / 10,
    cabAlt: Math.round(clamp(A.alt / 45000, 0, 1) * 80) * 100, dp: Math.round(clamp((isa(clamp(A.alt / 45000, 0, 1) * 8000).p - at.p) / 6894.8, 0, 8.78) * 10) / 10
  };
  const key = JSON.stringify(s); if (key === duKey) return; duKey = key;
  drawMIP(s);
  dirty = true;
}

/* ---------- Bedienfeld ---------- */
const PH = {
  park: { gearCmd: 1, conf: 0, sbCmd: 0, gsCmd: 0, eng: [false, false], thr: 0, doorCmd: 0, lights: false, radar: false, qpm: false, genf: false, air: false, iasCmd: 0, altCmd: 0, thsCmd: 0 },
  to: { gearCmd: 1, conf: 2, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 1, doorCmd: 0, lights: true, radar: true, qpm: false, ext: false, genf: false, air: false, iasCmd: 95, altCmd: 0, thsCmd: 1.5 },
  cruise: { gearCmd: 0, conf: 0, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 0.80, doorCmd: 0, lights: false, radar: true, qpm: false, ext: false, genf: false, air: true, iasCmd: 210, altCmd: 41000, thsCmd: 0.5 },
  ldg: { gearCmd: 1, conf: 3, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 0.32, doorCmd: 0, lights: true, radar: true, qpm: false, ext: false, genf: false, air: true, iasCmd: 100, altCmd: 1500, thsCmd: 3 },
  roll: { gearCmd: 1, conf: 3, sbCmd: 0, gsCmd: 1, eng: [true, true], thr: 0, doorCmd: 0, lights: true, radar: false, qpm: false, ext: false, genf: false, air: false, iasCmd: 60, altCmd: 0, thsCmd: 3 }
};
let phase = 'park';
function setPhase(p) { phase = p; const o = PH[p]; Object.keys(o).forEach(k => { A[k] = Array.isArray(o[k]) ? o[k].slice() : o[k]; }); A.rollCmd = A.pitchCmd = A.yawCmd = 0; syncCtl(); }
$('phases').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPhase(b.dataset.p); });
const ctl = { gear: $('gearBtn'), door: $('doorBtn'), gs: $('gsBtn'), light: $('lightBtn'), radar: $('radarBtn') };
const anyCmd = () => { phase = null; syncCtl(); };
ctl.gear.addEventListener('click', () => { A.gearCmd = A.gearCmd ? 0 : 1; if (!A.gearCmd) { A.air = true; A.ext = false; if (A.doorCmd) A.doorCmd = 0; } anyCmd(); });
ctl.door.addEventListener('click', () => { A.doorCmd = A.doorCmd ? 0 : 1; anyCmd(); });
ctl.gs.addEventListener('click', () => { A.gsCmd = A.gsCmd ? 0 : 1; anyCmd(); });
ctl.light.addEventListener('click', () => { A.lights = !A.lights; anyCmd(); });
ctl.radar.addEventListener('click', () => { A.radar = !A.radar; anyCmd(); });
$('engBtns').addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (!b) return; const k = +b.dataset.e; A.eng[k] = !A.eng[k]; if (!A.eng[0] && !A.eng[1]) A.thr = 0; anyCmd(); });
$('sysBtns').addEventListener('click', e => {
  const b = e.target.closest('[data-s]'); if (!b) return; const s = b.dataset.s;
  if (s === 'qpm') { A.qpm = !A.qpm; if (A.qpm) { A.air = false; A.eng[1] = false; } } if (s === 'ext') { A.ext = !A.ext; if (A.ext) A.air = false; } if (s === 'genf') A.genf = !A.genf;
  anyCmd();
});
$('flapSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; A.conf = +b.dataset.f; anyCmd(); });
$('sbS').addEventListener('input', e => { A.sbCmd = e.target.value / 100; anyCmd(); });
$('thrS').addEventListener('input', e => { A.thr = e.target.value / 100; if (A.thr > 0 && !A.eng[0] && !A.eng[1]) A.eng = [true, true]; anyCmd(); });
$('thsS').addEventListener('input', e => { A.thsCmd = e.target.value / 10; anyCmd(); });
$('fuelS').addEventListener('input', e => { A.fuel = +e.target.value; setFuel(); syncPlanes(); shadowDirty = true; anyCmd(); });
[['rollS', 'rollCmd'], ['pitchS', 'pitchCmd'], ['yawS', 'yawCmd']].forEach(q => $(q[0]).addEventListener('input', e => { A[q[1]] = e.target.value / 100; anyCmd(); }));
$('ctrNeutral').addEventListener('click', () => { A.rollCmd = A.pitchCmd = A.yawCmd = 0; anyCmd(); });
const thrName = t => t < 0.02 ? 'IDLE' : t < 0.6 ? 'Part' : t < 0.85 ? 'Cruise' : t < 0.97 ? 'Climb' : 'Take-off';
function syncCtl() {
  document.querySelectorAll('#phases button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === phase));
  document.querySelectorAll('#flapSeg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === A.conf));
  document.querySelectorAll('#engBtns [data-e]').forEach(b => b.setAttribute('aria-pressed', !!A.eng[+b.dataset.e]));
  const sv = { qpm: A.qpm, ext: A.ext, genf: A.genf };
  document.querySelectorAll('#sysBtns [data-s]').forEach(b => b.setAttribute('aria-pressed', !!sv[b.dataset.s]));
  ctl.gear.textContent = A.gearCmd ? 'Retract gear' : 'Extend gear';
  ctl.door.textContent = A.doorCmd ? 'Close doors' : 'Open doors'; ctl.door.setAttribute('aria-pressed', !!A.doorCmd);
  ctl.gs.setAttribute('aria-pressed', !!A.gsCmd); ctl.gs.textContent = A.gsCmd ? 'Retract ground spoilers' : 'Extend ground spoilers';
  ctl.light.setAttribute('aria-pressed', A.lights); ctl.light.textContent = A.lights ? 'Lights off' : 'Lights on';
  ctl.radar.setAttribute('aria-pressed', A.radar);
  $('sbS').value = Math.round(A.sbCmd * 100); $('sbOut').textContent = Math.round(A.sbCmd * 100) + ' %';
  $('thrS').value = Math.round(A.thr * 100); $('thrOut').textContent = thrName(A.thr);
  $('thsS').value = Math.round(A.thsCmd * 10); $('thsOut').textContent = (A.thsCmd > 0.04 ? '+' : A.thsCmd < -0.04 ? '−' : '') + nf(Math.abs(A.thsCmd), 1) + '°';
  $('fuelS').value = Math.round(A.fuel); $('fuelOut').textContent = Math.round(A.fuel) + ' %';
  [['rollS', 'rollCmd', 'rollOut'], ['pitchS', 'pitchCmd', 'pitchOut'], ['yawS', 'yawCmd', 'yawOut']].forEach(q => { $(q[0]).value = Math.round(A[q[1]] * 100); $(q[2]).textContent = Math.round(A[q[1]] * 100); });
  lastLive = ''; dirty = true;
}
let lastLive = '';
function syncLive(force) {
  const g = A.gear >= 0.999 ? 'down' : A.gear <= 0.001 ? 'up' : A.gearCmd ? 'extending …' : 'retracting …';
  const f = CONF[A.conf][2] + (A.conf ? ' | ' + Math.round(A.flap) + '°' : '') + '';
  const n = 'N1 ' + Math.round(A.n1[0] * 100) + ' | ' + Math.round(A.n1[1] * 100) + ' %';
  const src = [[0, 1].filter(genOn).map(k => k && A.qpm && !A.eng[1] ? 'Quiet Power Mode' : 'Generator ' + (k + 1)).join(' + '), A.ext ? 'External power' : ''].filter(Boolean);
  const sys = src.length ? src.join(', ') : 'batteries only';
  const hp = Math.round(A.bp / 100) * 100;
  const chips = [['Navigation lights', A.lights], ['Strobe', A.lights], ['Beacon', A.lights || A.eng[0] || A.eng[1]], ['Landing light', A.lights], ['Speed brake', A.sb > 0.05], ['Ground spoilers', A.gs > 0.5]];
  const live = S.sel && FLOWHINT[S.sel.id] ? liveText(S.sel.id, hp) : '';
  const dl = S.mode === 'sys' && S.doc ? sysLive(S.doc) : '';
  const key = g + f + n + sys + hp + A.pump + chips.map(x => x[1] ? 1 : 0).join('') + live + dl;
  if (key === lastLive && !force) return; lastLive = key;
  if (S.mode === 'sys') syncDoc(dl);
  $('gearOut').textContent = g; $('flapOut').textContent = f; $('n1Out').textContent = n; $('sysOut').textContent = sys;
  $('hydOut').innerHTML = '<span class="' + (hp > 2000 ? 'on' : '') + '" style="--c:' + hex(0x4d7dff) + '"><b>Brakes</b>' + hp + ' psi' + (A.pump ? ', pump on' : '') + '</span>';
  $('stat').innerHTML = chips.map(x => '<span class="' + (x[1] ? 'on' : '') + '">' + x[0] + '</span>').join('');
  const ls = $('liveStat'); if (ls) ls.textContent = live;
  syncLegend();
}
function liveText(id, hp) {
  const on = FS[FLOWHINT[id]];
  const E = [run(0) ? 'engine 1' : '', run(1) ? 'engine 2' : ''].filter(Boolean).join(' and ');
  if (id === 'hyd') return 'Now: ' + hp + ' psi, ' + (on ? 'the electric pump is running.' : 'the pump rests; it starts again below 2,700 psi.');
  if (id === 'kraftstoff') return 'Now: ' + Math.round(A.fuel) + ' % full, ' + (on ? 'feeding ' + ([A.n2[0] > 0.05 ? 'engine 1' : '', A.n2[1] > 0.05 ? 'engine 2' : ''].filter(Boolean).join(' and ')) : 'no engine running') + '.';
  if (id === 'elektrik') return on ? 'Now: supplied by ' + [genOn(0) ? 'generator 1' : '', genOn(1) ? 'generator 2' + (A.qpm && !A.eng[1] ? ' in Quiet Power Mode' : '') : '', A.ext ? 'external power' : ''].filter(Boolean).join(', ') + '.' : 'Now: batteries only, ' + Math.round(A.bat) + ' % left, enough for about ' + Math.round(A.bat * 0.6) + ' min. Connect external power or start an engine.';
  if (id === 'zapfluft') return on ? 'Now: bleed air from ' + E + '.' : 'Now: no bleed air. Start an engine.';
  if (id === 'klima') return E ? 'Now: bleed air from ' + E + ' builds up the cabin pressure, electric cooling available.' : on ? 'Now: electric cooling and heating on external power, no pressurisation.' : 'Now: off. It needs an engine or external power.';
  return 'The stripes show the path of the medium while the system is selected.';
}
/* Legende der sichtbaren Systeme mit Strömungszustand */
const LEG = [['kraftstoff', 'fuel', 'Fuel'], ['hyd', 'hyd', 'Brake hydraulics'], ['elektrik', 'elec', 'Electrics'], ['zapfluft', 'bleed', 'Bleed air'], ['klima', 'pack', 'Conditioned air'], ['eisschutz', 'wai', 'Ice protection']];
let legKey = '';
function syncLegend() {
  const rows = LEG.filter(l => byId[l[0]].vis && !byId[l[0]].ghost);
  const key = rows.map(l => l[0] + (FS[l[1]] ? 1 : 0)).join();
  if (key === legKey) return; legKey = key;
  $('legend').innerHTML = rows.length >= 2 || (rows.length && S.preset !== 'aussen') ? rows.map(l => '<span class="' + (FS[l[1]] ? '' : 'off') + '" style="--c:' + hex(byId[l[0]].color) + '"><i></i>' + l[2] + ' <em>' + (FS[l[1]] ? 'flowing' : 'stopped') + '</em></span>').join('') : '';
}

/* ---------- Beschriftung ---------- */
const labelsEl = $('labels');
const PRIO = ['rumpf', 'fluegel', 'triebwerk', 'seitenleitwerk', 'hoehenleitwerk', 'hauptfahrwerk', 'bugfahrwerk', 'cockpit', 'kabine', 'fracht', 'kraftstoff', 'hyd', 'seile', 'zapfluft', 'klima', 'elektrik', 'wasser', 'sauerstoff', 'brandschutz', 'struktur', 'fluegelstruktur'];
const prio = c => { const i = PRIO.indexOf(c.id); return i < 0 ? 50 + comps.indexOf(c) : i; };
const LBL = comps.filter(c => c.label).sort((a, b) => prio(a) - prio(b)).map(c => { const el = document.createElement('div'); el.className = 'lbl'; el.textContent = c.short || c.name; el.style.setProperty('--c', hex(c.color)); labelsEl.appendChild(el); return { c, el, p: V(c.anchor[0], c.anchor[1], c.anchor[2]), w: 0, h: 0 }; });
const _v = V();
function drawLabels(W, H) {
  const show = S.labels && !S.inside && S.mode !== 'pof', placed = [];
  const order = S.sel ? LBL.slice().sort((a, b) => (b.c === S.sel) - (a.c === S.sel)) : LBL;
  order.forEach(l => {
    let vis = show && l.c.vis && (!S.lblOnly || S.lblOnly.indexOf(l.c.id) >= 0);
    if (vis) { _v.copy(l.p).applyMatrix4(root.matrixWorld).project(camera); vis = _v.z < 1 && Math.abs(_v.x) < 1.05 && Math.abs(_v.y) < 1.05; }
    if (vis) {
      if (!l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
      const x = (_v.x + 1) / 2 * W, y = (1 - _v.y) / 2 * H, r = [x - l.w / 2 - 3, y - l.h / 2 - 2, x + l.w / 2 + 3, y + l.h / 2 + 2];
      if (r[0] < 2 || r[2] > W - 2 || r[1] < 2 || r[3] > H - 2 || placed.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])) vis = false;
      else { placed.push(r); l.el.style.transform = 'translate(' + Math.round(x - l.w / 2) + 'px,' + Math.round(y - l.h / 2) + 'px)'; }
    }
    l.el.style.visibility = vis ? 'visible' : 'hidden';
    l.el.classList.toggle('sel', l.c === S.sel);
  });
}

/* ---------- Anklicken ---------- */
const ray = new T.Raycaster(), ndc = new T.Vector2();
function pick(ev) {
  if (S.mode === 'pof') return null;
  const r = cv.getBoundingClientRect(); ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera); ray.near = camera.near;
  const targets = comps.filter(c => c.vis && !c.ghost).map(c => c.g);
  const hits = ray.intersectObjects(targets, true), pl = CUTW[S.cut];
  for (const h of hits) {
    let o = h.object, ok = true; while (o && o !== root) { if (!o.visible) { ok = false; break; } o = o.parent; }
    if (!ok) continue;
    const c = h.object.userData.c; if (!c || c.ghost) continue;
    if ((c.clip || (S.cut === 'quer' && CLIPQ.indexOf(c.id) >= 0)) && pl.some(p => p.distanceToPoint(h.point) < 0)) continue;
    const m = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material;
    if (m.userData && m.userData.fuel && FUELW.distanceToPoint(h.point) < 0) continue;
    return { c, sub: h.object.userData.sub || '' };
  }
  return null;
}
let down = null;
cv.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; $('hint').classList.add('gone'); });
cv.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { down = null; return; }
  down = null; const h = pick(e);
  if (S.mode === 'sys') { if (h) sysPick(h.c, h.sub); return; }
  if (S.mode === 'model') select(h ? h.c : null, h ? h.sub : '');
});
cv.addEventListener('dblclick', e => { if (S.mode === 'pof') return; const h = pick(e); if (!h) return; if (S.mode === 'sys') sysPick(h.c, h.sub); else select(h.c, h.sub); focusComp(h.c); });
controls.addEventListener('change', () => { dirty = true; });
controls.addEventListener('start', () => { camAnim = null; if (S.view) { S.view = null; syncBar(); } });

/* ---------- Bildaufbau ---------- */
let CW = 1, CH = 1;
function resize() {
  const r = stage.getBoundingClientRect(); CW = Math.max(1, r.width); CH = Math.max(1, r.height);
  renderer.setSize(CW, CH, false); camera.aspect = CW / CH;
  /* Flugphysik am Handy: Bildmitte nach unten, unter die Werte */
  if (S.mode === 'pof' && CW < 640) camera.setViewOffset(CW, CH, 0, -0.09 * CH, CW, CH); else camera.clearViewOffset();
  camera.updateProjectionMatrix(); dirty = true;
}
const ro = new ResizeObserver(resize); ro.observe(stage); resize();
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
  const st = step(dt), cam = stepCam(dt), md = modeFrame(dt);
  controls.update();
  if (st.active) syncLive();
  if (byId.cockpit.vis && camera.position.distanceToSquared(CKC) < 150) drawDU(now);
  if (st.moved) shadowDirty = true;
  if (Object.keys(FS).some(k => FS[k])) { flowT += dt; FLOW.offset.x = -flowT * 0.9; }
  if (dirty || st.active || cam || md) {
    if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
    renderer.render(scene, camera); drawLabels(CW, CH); if (S.mode === 'pof') drawPofLabels(CW, CH); dirty = false;
  }
}
