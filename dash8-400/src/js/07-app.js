/* ====================== BEDIENUNG, SIMULATION UND DARSTELLUNG ====================== */
let dirty = true;
const S = { sel: null, hit: '', cut: 'aus', labels: true, preset: 'aussen', view: 'home', inside: false, mode: 'model', doc: null, flow: true };
/* Zustand: Fahrwerk 0 = aus, 1 = eingefahren; Klappen in Grad; Hebel: pl -1 (Reverse) .. 0 (DISC) .. 0,25 (Flight Idle) .. 1 (Max) */
const A = { gear: 0, gearT: 0, flap: 0, flapT: 0, door: 1, doorT: 1, roll: 0, pitch: 0, yaw: 0, gs: 0, gsT: 0, pl: 0, cl: 0, tas: 0, alt: 0, air: false,
  ext: false, stby: false, ptuSw: false, deice: false, fuel: 55, light: false, phase: 'park', hdg: 280, fail: false, t: 0 };
const ENG = [0, 1].map(i => ({ i, on: false, nh: 0, np: 0, beta: 80, tq: 0, itt: 15, ang: 0 }));
const HY = { h1: false, h2: false, h3: true, ptu: false };
const FL_IDLE = 0.25;

/* ---------- Bauteile vorbereiten ---------- */
const SELC = lin(0x5c3c00);
comps.forEach(c => {
  const set = new Set();
  c.g.traverse(o => { if (o.isMesh) { o.userData.c = c; o.userData.cs0 = o.castShadow; (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => set.add(m)); } });
  c.all = Array.from(set);
  c.mats = c.all.filter(m => m.isMeshStandardMaterial);
  c.mats.forEach(m => { m.userData.e0 = m.emissive.clone(); m.userData.o0 = { t: m.transparent, o: m.opacity, d: m.depthWrite }; });
  if (c.clip) c.all.forEach(m => { m.clipShadows = true; if (!m.clippingPlanes) m.clippingPlanes = []; });
});
LIGHTS.forEach(l => { l.m.userData.noHi = true; });
ANIM.boots.forEach(b => { b.m.userData.noHi = true; });
function applyGhost(c) {
  c.mats.forEach(m => {
    const o = m.userData.o0;
    if (o.env == null) { o.env = m.envMapIntensity; o.cc = m.clearcoat || 0; o.at = m.alphaTest || 0; }
    if (c.ghost) { m.transparent = true; m.opacity = Math.min(o.o, 0.22); m.depthWrite = false; m.envMapIntensity = 0.45; m.alphaTest = 0; if (m.isMeshPhysicalMaterial) m.clearcoat = 0; }      // ohne Alpha-Test, sonst verschwindet die durchsichtige Haut ganz
    else { m.transparent = o.t; m.opacity = o.o; m.depthWrite = o.d; m.envMapIntensity = o.env; m.alphaTest = o.at; if (m.isMeshPhysicalMaterial) m.clearcoat = o.cc; }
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
function engInner() { const g = byId.gondel; byId.triebwerk.g.visible = !!(byId.triebwerk.vis && (!g.vis || g.ghost || S.cut !== 'aus')); }
function applyVis() {
  comps.forEach(c => { c.g.visible = !!c.vis; if (c.row) { c.chk.checked = !!c.vis; c.row.classList.toggle('off', !c.vis); c.ghBtn.setAttribute('aria-pressed', c.ghost); } });
  engInner(); syncPresets(); syncLegend(); shadowDirty = true; dirty = true;
}
const CUTS = { aus: [], laengs: [new T.Plane(V(0, 0, -1), 0.02)], oben: [new T.Plane(V(0, -1, 0), 0.55)] };
function applyCut() {
  const pl = CUTS[S.cut];
  comps.forEach(c => { if (c.clip) c.all.forEach(m => { m.clippingPlanes = pl; m.needsUpdate = true; }); });
  engInner(); syncBar(); shadowDirty = true; dirty = true;
}

/* ---------- Systemliste ---------- */
const CAT_ORDER = ['Struktur', 'Flugsteuerung', 'Fahrwerk', 'Triebwerke', 'Systeme', 'Kabine und Cockpit', 'Avionik und Licht'];
const listEl = $('list'), infoEl = $('info');
const ICON_GHOST = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor"/></svg>';
CAT_ORDER.forEach(cat => {
  const ids = comps.filter(c => c.cat === cat); if (!ids.length) return;
  const h = document.createElement('div'); h.className = 'grp-h'; h.innerHTML = '<h3>' + esc(cat) + '</h3><button type="button" data-cat="' + esc(cat) + '">alle ein/aus</button>'; listEl.appendChild(h);
  const ul = document.createElement('ul');
  ids.forEach(c => {
    const li = document.createElement('li'); li.className = 'row'; li.dataset.id = c.id;
    li.innerHTML = '<input type="checkbox" aria-label="' + esc(c.name) + ' anzeigen"><button type="button" class="nm"><i class="sw" style="background:' + hex(c.color) + '"></i><span>' + esc(c.name) + '</span><small>' + esc(c.ata) + '</small></button><button type="button" class="gh" aria-pressed="false" aria-label="' + esc(c.name) + ' durchsichtig" title="Durchsichtig">' + ICON_GHOST + '</button>';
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
const SKINS = ['rumpf', 'tueren', 'fluegel', 'seitenleitwerk', 'hoehenleitwerk', 'gondel'];
const CTRL = ['klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder'];
const SYS = ['kraftstoff', 'hyd1', 'hyd2', 'hyd3', 'elektrik', 'zapfluft', 'klima', 'apu'];
const GEARS = ['hauptfahrwerk', 'bugfahrwerk'];
const EXT = without(ALL, ['struktur', 'triebwerk'].concat(SYS));
const PRESETS = [
  { id: 'aussen', name: 'Aussen', vis: EXT, ghost: [], cut: 'aus', view: 'home' },
  { id: 'roentgen', name: 'Röntgen', vis: without(ALL, ['struktur', 'kabine']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'struktur', name: 'Struktur', vis: SKINS.concat(CTRL, GEARS, ['struktur', 'propeller']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'systeme', name: 'Alle Systeme', vis: SKINS.concat(CTRL, GEARS, SYS, ['propeller', 'triebwerk', 'eisschutz', 'avionik', 'licht']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'hydraulik', name: 'Hydraulik', vis: SKINS.concat(CTRL, GEARS, ['propeller', 'triebwerk', 'hyd1', 'hyd2', 'hyd3']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'kraftstoff', name: 'Kraftstoff', vis: SKINS.concat(['propeller', 'triebwerk', 'kraftstoff']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'luft', name: 'Luft und Enteisung', vis: SKINS.concat(['propeller', 'triebwerk', 'zapfluft', 'klima', 'eisschutz', 'apu']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'kabine', name: 'Kabine', vis: EXT, ghost: [], cut: 'oben', view: 'top' },
  { id: 'triebwerk', name: 'Triebwerk frei', vis: without(EXT, ['gondel']).concat(['triebwerk']), ghost: [], cut: 'aus', view: 'eng' }
];
const presetEl = $('presets');
PRESETS.forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.textContent = p.name; b.dataset.p = p.id; presetEl.appendChild(b); p.btn = b; });
function syncPresets() { PRESETS.forEach(p => p.btn.setAttribute('aria-pressed', S.preset === p.id)); }
function runPreset(p, dur) {
  comps.forEach(c => { c.vis = p.vis.indexOf(c.id) >= 0; const g = p.ghost.indexOf(c.id) >= 0; if (g !== c.ghost) { c.ghost = g; applyGhost(c); } });
  S.preset = p.id; S.cut = p.cut; applyCut(); applyVis(); goView(p.view, dur);
  if (!S.lblUser) { S.labels = p.id !== 'aussen' && p.id !== 'kabine'; syncBar(); }      // Aussenansicht ohne Schilder, bis der Nutzer selbst wählt
  if (S.sel) renderInfo();
}
presetEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) runPreset(PRESETS.filter(p => p.id === b.dataset.p)[0]); });

/* ---------- Kamera ---------- */
const VIEWS = {
  home: { dir: [-0.66, 0.24, 0.71], t: [15.4, 0.9, 0], span: 27 }, side: { dir: [0, 0.03, 1], t: [16.4, 1.6, 0], span: 35 },
  top: { dir: [0.0001, 1, 0.012], t: [17.0, 0, 0], span: 38 }, front: { dir: [-1, 0.10, 0.05], t: [12, 1.5, 0], span: 30 },
  rear: { dir: [1, 0.22, 0.34], t: [17, 1.6, 0], span: 32 }, eng: { dir: [-0.72, 0.18, 0.67], t: [XP + 1.8, YP - 0.1, ZN], span: 8.5 },
  cockpit: { pos: [3.92, 0.785, 0], t: [2.5, 0.245, 0], fov: 74 }, pilot: { pos: [3.10, 0.68, 0.46], t: [2.2, 0.47, 0.44], fov: 72 },
  cabin: { pos: [20.8, 0.50, 0.0], t: [8, 0.25, 0], fov: 62 }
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
  controls.minDistance = on ? 0.02 : 0.4; controls.maxDistance = on ? 2.0 : S.mode === 'pof' ? 200 : 130; controls.maxPolarAngle = on ? PI * 0.97 : S.mode === 'pof' ? PI * 0.96 : PI * 0.6;
  controls.rotateSpeed = on ? 0.45 : 0.7;
}
function goView(v, dur) {
  const w = VIEWS[v]; if (!w) return; S.view = v;
  const inside = !!w.pos; if (inside || S.inside) dur = 0;
  if (inside) {
    ['rumpf', 'tueren', 'cockpit', 'kabine'].forEach(id => { const c = byId[id]; c.vis = true; if (c.ghost) { c.ghost = false; applyGhost(c); } });
    if (S.cut !== 'aus') { S.cut = 'aus'; applyCut(); }
    S.preset = null; applyVis();
  }
  setInside(inside);
  const fov = inside ? w.fov : 30; if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  if (inside) { const p = V(w.pos[0], w.pos[1], w.pos[2]), t = V(w.t[0], w.t[1], w.t[2]); flyTo(p, p.clone().addScaledVector(t.sub(p).normalize(), 0.25), dur); }
  else {
    const portrait = camera.aspect < 0.9, dd = v === 'top' && portrait ? [0.012, 1, 0.0001] : w.dir;
    const d = V(dd[0], dd[1], dd[2]).normalize(), t = V(w.t[0], w.t[1], w.t[2]); flyTo(t.clone().addScaledVector(d, distFor(v === 'top' && portrait ? 30 : w.span)), t, dur);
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
  flyTo(ctr.clone().addScaledVector(dir, Math.max(3, distFor(size * 0.72))), ctr); S.view = null; syncBar();
}

/* ---------- Infokarte ---------- */
const INTRO = '<div class="ih"><h2>Bauteil wählen</h2></div><p class="txt" style="margin-top:8px">' + (TOUCH ? 'Ein Tipp' : 'Ein Klick') + ' auf ein Bauteil im Modell oder in der Liste zeigt Aufgabe, Kenndaten und Bestandteile. Oben rechts wechselt der Modus zu den Systemerklärungen nach ATA und zur Turboprop-Flugphysik.</p>';
const FLOWKEY = { kraftstoff: 'fuel', hyd1: 'hyd1', hyd2: 'hyd2', hyd3: 'hyd3', elektrik: 'elec', zapfluft: 'bleed', klima: 'pack', propeller: 'prop', triebwerk: 'prop', eisschutz: 'boots' };
function renderInfo() {
  const c = S.sel;
  infoEl.hidden = !c && !PHONE.matches;
  if (!c) { infoEl.innerHTML = INTRO; return; }
  infoEl.innerHTML = '<div class="ih"><h2>' + esc(c.name) + '</h2><button type="button" data-act="close" aria-label="Schliessen" title="Schliessen">✕</button></div>' +
    '<p class="meta"><span>ATA ' + esc(c.ata) + '</span><span>' + esc(c.cat) + '</span></p>' +
    (S.hit ? '<p class="hit">Angeklickt: ' + esc(S.hit) + '</p>' : '') +
    (FLOWKEY[c.id] ? '<p class="live" id="liveStat"></p>' : '') + '<p class="txt">' + esc(c.text) + '</p>' +
    (c.facts.length ? '<dl class="facts">' + c.facts.map(f => '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>').join('') + '</dl>' : '') +
    (c.parts.length ? '<h3>Bestandteile</h3><ul class="parts">' + c.parts.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') +
    '<div class="acts"><button type="button" class="btn" data-act="focus">Heranfahren</button><button type="button" class="btn" data-act="iso">Nur dies zeigen</button>' +
    '<button type="button" class="btn" data-act="ghost" aria-pressed="' + c.ghost + '">' + (c.ghost ? 'Deckend zeigen' : 'Durchsichtig') + '</button><button type="button" class="btn" data-act="hide">' + (c.vis ? 'Ausblenden' : 'Einblenden') + '</button></div>';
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
  if (c) { applyHi(c); if (!fromList && c.row && c.row.scrollIntoView) c.row.scrollIntoView({ block: 'nearest' }); if (PHONE.matches) setTab('info'); }
  comps.forEach(x => x.row && x.row.classList.toggle('sel', x === S.sel));
  renderInfo(); dirty = true;
}
PHONE.addEventListener && PHONE.addEventListener('change', renderInfo);

/* ---------- Ansichtsleiste und Reiter ---------- */
function syncBar() {
  document.querySelectorAll('#cutSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.cut));
  document.querySelectorAll('#lblSeg button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.l === '1') === S.labels));
  document.querySelectorAll('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
}
$('cutSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.cut = b.dataset.c; S.preset = null; if (S.inside) goView('home'); applyCut(); syncPresets(); });
$('lblSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.labels = b.dataset.l === '1'; S.lblUser = true; syncBar(); dirty = true; });
$('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });
function setTab(t) { document.body.dataset.tab = t; document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t)); onResize(); }
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTab(b.dataset.tab); });

/* ---------- Bedienfeld ---------- */
const PHASES = {
  park: { gear: 0, flap: 0, door: 1, eng: [0, 0], pl: 0, cl: 0, tas: 0, alt: 0, air: false, gs: 0, deice: false, light: false },
  taxi: { gear: 0, flap: 10, door: 0, eng: [1, 1], pl: 0.08, cl: 3, tas: 14, alt: 0, air: false, gs: 0, deice: false, light: true },
  to: { gear: 0, flap: 5, door: 0, eng: [1, 1], pl: 1, cl: 3, tas: 125, alt: 300, air: true, gs: 0, deice: false, light: true },
  cruise: { gear: 1, flap: 0, door: 0, eng: [1, 1], pl: 0.82, cl: 2, tas: 345, alt: 25000, air: true, gs: 0, deice: true, light: true },
  ldg: { gear: 0, flap: 35, door: 0, eng: [1, 1], pl: 0.4, cl: 3, tas: 120, alt: 800, air: true, gs: 0, deice: false, light: true },
  roll: { gear: 0, flap: 35, door: 0, eng: [1, 1], pl: -0.7, cl: 3, tas: 70, alt: 0, air: false, gs: 1, deice: false, light: true }
};
function setPhase(id) {
  const p = PHASES[id]; A.phase = id;
  A.gearT = p.gear; A.flapT = p.flap; A.doorT = p.door; A.pl = p.pl; A.cl = p.cl; A.tas = p.tas; A.alt = p.alt; A.air = p.air; A.gsT = p.gs; A.deice = p.deice; A.light = p.light; A.fail = false;
  ENG.forEach((e, i) => { e.on = !!p.eng[i]; if (e.on && e.nh < 60) { e.nh = 64; e.itt = 520; } });
  if (id === 'to' || id === 'cruise' || id === 'ldg') A.doorT = 0;
  syncCtl(); dirty = true;
}
$('phases').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPhase(b.dataset.p); });
$('engBtns').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'failBtn') { A.fail = !A.fail; }
  else { const en = ENG[+b.dataset.e]; en.on = !en.on; if (en.on && A.cl < 1) A.cl = 1; }
  A.phase = null; syncCtl();
});
$('plS').addEventListener('input', e => { A.pl = +e.target.value / 100; if (A.pl > 0 && A.pl < 0.06) A.pl = 0; A.phase = null; syncCtl(); });
$('clSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; A.cl = +b.dataset.c; A.phase = null; syncCtl(); });
$('gearBtn').addEventListener('click', () => { A.gearT = A.gearT ? 0 : 1; if (!A.air && A.gearT) { A.air = true; A.tas = Math.max(A.tas, 140); } syncCtl(); });
$('doorBtn').addEventListener('click', () => { A.doorT = A.doorT ? 0 : 1; syncCtl(); });
$('flapSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; A.flapT = +b.dataset.f; syncCtl(); });
[['rollS', 'roll'], ['pitchS', 'pitch'], ['yawS', 'yaw']].forEach(q => $(q[0]).addEventListener('input', e => { A[q[1]] = +e.target.value / 100; syncCtl(); }));
$('ctrNeutral').addEventListener('click', () => { A.roll = A.pitch = A.yaw = 0; syncCtl(); });
$('gsBtn').addEventListener('click', () => { A.gsT = A.gsT ? 0 : 1; syncCtl(); });
$('sysBtns').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.s; if (k === 'ext') A.ext = !A.ext; if (k === 'stby') A.stby = !A.stby; if (k === 'ptu') A.ptuSw = !A.ptuSw; if (k === 'deice') A.deice = !A.deice; syncCtl(); });
$('fuelS').addEventListener('input', e => { A.fuel = +e.target.value; FUEL.plane.constant = lerp(1.38, 2.06, A.fuel / 100); syncCtl(); dirty = true; });
$('lightBtn').addEventListener('click', () => { A.light = !A.light; syncCtl(); });
$('flowBtn').addEventListener('click', () => { S.flow = !S.flow; syncCtl(); });
$('rpBack').addEventListener('click', () => { document.body.dataset.rp = ''; });
const plTxt = p => p < -0.05 ? 'REV ' + Math.round(-p * 100) + ' %' : p < 0.06 ? 'DISC' : p < FL_IDLE ? 'BETA' : p < FL_IDLE + 0.03 ? 'FLT IDLE' : p > 0.97 ? 'MAX' : Math.round((p - FL_IDLE) / (1 - FL_IDLE) * 100) + ' %';
const CLN = ['FUEL OFF', 'START & FEATHER', 'MIN 850', 'MAX 1020'];
function syncCtl() {
  document.querySelectorAll('#phases button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === A.phase));
  document.querySelectorAll('#engBtns [data-e]').forEach(b => { const en = ENG[+b.dataset.e]; b.setAttribute('aria-pressed', en.on); b.textContent = 'ENG ' + (en.i + 1) + (en.on ? ' Stopp' : ' Start'); });
  $('failBtn').setAttribute('aria-pressed', A.fail);
  $('plS').value = Math.round(A.pl * 100); $('plOut').textContent = plTxt(A.pl);
  document.querySelectorAll('#clSeg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.c === A.cl));
  $('gearBtn').textContent = A.gearT ? 'Fahrwerk ausfahren' : 'Fahrwerk einfahren';
  $('doorBtn').setAttribute('aria-pressed', !!A.doorT); $('doorBtn').textContent = A.doorT ? 'Türen schliessen' : 'Türen öffnen';
  document.querySelectorAll('#flapSeg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === A.flapT));
  [['rollS', 'roll', 'rollOut'], ['pitchS', 'pitch', 'pitchOut'], ['yawS', 'yaw', 'yawOut']].forEach(q => { $(q[0]).value = Math.round(A[q[1]] * 100); $(q[2]).textContent = Math.round(A[q[1]] * 100); });
  $('gsBtn').setAttribute('aria-pressed', !!A.gsT); $('gsBtn').textContent = A.gsT ? 'Boden-Störklappen einfahren' : 'Boden-Störklappen ausfahren';
  document.querySelectorAll('#sysBtns button').forEach(b => { const k = b.dataset.s; b.setAttribute('aria-pressed', !!(k === 'ext' ? A.ext : k === 'stby' ? A.stby : k === 'ptu' ? A.ptuSw : A.deice)); });
  $('fuelS').value = A.fuel; $('fuelOut').textContent = Math.round(A.fuel) + ' %';
  $('lightBtn').setAttribute('aria-pressed', A.light); $('lightBtn').textContent = A.light ? 'Licht aus' : 'Licht ein';
  $('flowBtn').setAttribute('aria-pressed', S.flow);
  LIGHTS.forEach(l => { l.m.emissiveIntensity = A.light ? (l.nm.indexOf('Beacon') === 0 || l.nm.indexOf('Strobe') === 0 ? 0 : 2.2) : 0; });
  syncLive(true); dirty = true;
}

/* ---------- Simulation ---------- */
const approach = (v, t, r) => v < t ? Math.min(t, v + r) : Math.max(t, v - r);
function step(dt) {
  A.t += dt; let moved = false, active = false;
  const mv = (k, t, r) => { const o = A[k]; A[k] = approach(o, t, r); if (o !== A[k]) moved = true; };
  /* Triebwerke */
  ENG.forEach((e, i) => {
    const run = e.on && A.cl >= 1 && !(i === 0 && A.fail);
    const plEff = Math.max(0, (A.pl - FL_IDLE) / (1 - FL_IDLE)), rev = Math.max(0, -A.pl);
    const nhT = run ? 64 + 34 * plEff + 22 * rev : 0;
    const o = e.nh; e.nh = approach(e.nh, nhT, dt * (run ? (e.nh < 60 ? 9 : 14) : 12));
    let npT, betaT;
    const tasMS = A.tas * 0.5144;
    if (!run || A.cl === 1) {
      betaT = 80; npT = run ? 0 : (i === 0 && A.fail && A.air && A.cl >= 2 ? (A.featherFail ? 0 : 620) : 0);
      if (i === 0 && A.fail && A.air && !A.featherFail && A.cl >= 2) betaT = 22;          // ausgefallen, noch nicht in Segelstellung: Windmühle
    } else if (A.pl < FL_IDLE && !A.air) {
      betaT = A.pl < 0 ? lerp(0, -13, rev) : lerp(2, 9, A.pl / FL_IDLE); npT = A.pl < 0 ? lerp(780, 1020, rev) : 700;
    } else {
      npT = A.cl === 3 ? 1020 : 850;
      const w = npT / 60 * TAU, phi = Math.atan2(tasMS, w * 1.54) / D2R;
      betaT = phi + 3 + 8 * plEff;
    }
    npT *= run ? sstep(35, 62, e.nh) : 1;
    e.np = approach(e.np, npT, dt * 260); e.beta = approach(e.beta, betaT, dt * 22);
    e.tq = approach(e.tq, run && e.np > 100 ? clamp(7 + 88 * plEff + 45 * rev, 0, 110) : 0, dt * 60);
    e.itt = approach(e.itt, run ? 430 + 380 * plEff + 150 * rev : 15, dt * (run ? 160 : 60));
    if (o !== e.nh || Math.abs(e.np) > 1) active = true;
    if (e.np > 1) { e.ang += Math.min(e.np, 1020) / 1020 * 10 * dt; moved = true; }
  });
  /* Hydraulik und Strom */
  const g1 = ENG[0].nh > 50, g2 = ENG[1].nh > 50;
  HY.h1 = g1 || A.stby || (A.flap > 0 && !g1 && g2);
  HY.ptu = HY.h1 && (A.ptuSw || (!g2 && (A.flapT > 0 || A.air)));
  HY.h2 = g2 || HY.ptu; HY.h3 = true;
  if (HY.h2 || A.gearT === 0) mv('gear', A.gearT, dt / (HY.h2 ? 6 : 12));
  if (HY.h1) mv('flap', A.flapT, dt * 3.2);
  mv('door', A.doorT, dt * 0.35); mv('gs', A.gsT, dt * 1.5);
  /* Enteisungszyklus */
  if (A.deice) { active = true; }
  /* Strömung in den Leitungen */
  const fl = (k, on) => { if (FLOWS[k]) { FLOWS[k].on = S.flow && on; } };
  fl('fuel', ENG.some(e => e.nh > 30)); fl('hyd1', HY.h1 && (g1 || A.stby || HY.ptu)); fl('hyd2', HY.h2); fl('hyd3', true);
  fl('elec', true); fl('bleed', g1 || g2); fl('pack', g1 || g2);
  Object.keys(FLOWS).forEach(k => { const f = FLOWS[k]; if (f.on) { f.tex.offset.x -= dt * 1.1; active = true; } });
  return { moved, active };
}
const DOOR_OPEN = 85 * D2R;
function applyAnim() {
  /* Klappen: Fowler-Bewegung nach hinten und unten, dazu Drehung */
  const fr = Math.pow(A.flap / 35, 0.6);
  ANIM.flaps.forEach(f => { setPivot(f.p, -A.flap * D2R * 0.95, V(0.30 * f.ch * fr, -0.06 * fr, 0)); });
  ANIM.ail.forEach(a => setPivot(a.p, -a.side * A.roll * 20 * D2R));
  ANIM.spoil.forEach(s => {
    let d = 0;
    if (s.kind === 'roll') d = sstep(0.12, 1, Math.max(0, -s.side * A.roll)) * 42;
    d = Math.max(d, A.gs * (s.kind === 'gnd' ? 50 : 42));
    setPivot(s.p, d * D2R);
  });
  ANIM.elev.forEach(e => setPivot(e.p, A.pitch * 18 * D2R));
  ANIM.rud.forEach(r => setPivot(r.p, A.yaw * 18 * D2R * r.k));
  /* Fahrwerk und Türen */
  const dOpen = 1 - sstep(0.86, 1, A.gear);
  ANIM.gearM.forEach(g => setPivot(g.p, A.gear * MG.up));
  ANIM.links.forEach(l => { const a = l.ang(), ca = Math.cos(a), sa = Math.sin(a), vx = l.o.x + l.rel.x * ca - l.rel.y * sa - l.a.x, vy = l.o.y + l.rel.x * sa + l.rel.y * ca - l.a.y;
    l.g.rotation.z = Math.atan2(-vx, vy); l.g.scale.y = Math.hypot(vx, vy); });
  /* im Flug mit eingefahrenem Fahrwerk kein Vorfeld */
  { const gnd = S.mode !== 'pof' && !(A.air && A.gearT > 0.5 && A.gear > 0.5); if (ENV.g.visible !== gnd) { ENV.g.visible = gnd; shadowDirty = true; }
    /* Standlage am Boden: 0,7° nach vorn geneigt, gedreht um den Aufstandspunkt des Hauptfahrwerks */
    const tl = gnd && !S.noTilt ? TILT : 0; if (root.rotation.z !== tl) { const cs = Math.cos(tl), sn = Math.sin(tl); root.rotation.z = tl; root.position.set(TILT_X - (TILT_X * cs - GY * sn), GY - (TILT_X * sn + GY * cs), 0); root.updateMatrixWorld(true); shadowDirty = true; } }
  setPivot(ANIM.gearN, A.gear * NG.up);
  setPivot(ANIM.steer, A.air ? 0 : -A.yaw * 8 * D2R);
  const dSeq = sstep(0.01, 0.10, A.gear) * dOpen;                     // Klappen, die nur während des Fahrens offen stehen
  ANIM.mDoors.forEach(d => setPivot(d.p, -d.ds * DOOR_OPEN * (d.seq ? dSeq : dOpen)));
  ANIM.nDoors.forEach(d => setPivot(d.p, -d.ds * DOOR_OPEN * (d.seq ? dSeq : dOpen)));
  ANIM.doors.forEach(d => setPivot(d.p, d.ang * sstep(0, 1, A.door)));
  /* Propeller */
  ANIM.props.forEach((p, i) => {
    const e = ENG[p.side > 0 ? 0 : 1];
    p.hub.rotation.x = -e.ang;
    const pw = PWE[p.side > 0 ? 0 : 1]; if (pw && pw.lastAng !== e.ang) { pw.lastAng = e.ang; pwSpin(pw, e.ang, e.nh); }
    p.blades.forEach(b => { b.rotation.y = e.beta * D2R; });
    const k = S.mode === 'pof' && S.les && (S.les.id === 'prop' || S.les.id === 'cs') ? 0 : sstep(280, 900, e.np); p.disc.material.opacity = 0.16 * k; p.tipRing.material.opacity = 0.35 * k; p.disc.visible = p.tipRing.visible = k > 0.01;
  });
  /* Hebel im Cockpit */
  if (COCK.pl) {
    COCK.pl.forEach(g => { g.rotation.z = -A.pl * 0.55; });
    COCK.cl.forEach(g => { g.rotation.z = -(A.cl / 3 - 0.5) * 0.7; });
    COCK.yoke.forEach(y => { y.g.rotation.z = -A.pitch * 0.12; y.y.rotation.x = A.roll * 0.6; });
  }
}
let bootT = 0;
function animBoots(dt) {
  bootT += dt;
  ANIM.boots.forEach(b => {
    const ph = (bootT / 1.6) % 4, on = A.deice && Math.floor(ph) === b.ord, k = on ? Math.sin((ph % 1) * PI) : 0;
    b.m.emissive.setRGB(0.10 * k, 0.32 * k, 0.55 * k);
  });
  /* Blitzlichter */
  LIGHTS.forEach(l => {
    if (l.nm.indexOf('Beacon') === 0) l.m.emissiveIntensity = A.light ? (Math.sin(A.t * 6.5) > 0.6 ? 4 : 0.2) : 0;
    if (l.nm.indexOf('Strobe') === 0) l.m.emissiveIntensity = A.light && (A.t % 1.3) < 0.07 ? 6 : 0;
  });
}

/* ---------- Anzeige der Werte ---------- */
let lastLive = '';
function hydTxt() { return [['1', HY.h1, HYDC.h1], ['2', HY.h2, HYDC.h2], ['3', HY.h3, HYDC.h3]].map(h => '<span class="' + (h[1] ? 'on' : '') + '" style="--c:' + hex(h[2]) + '"><b>Hyd ' + h[0] + '</b>' + (h[1] ? '3000 psi' : '0 psi') + '</span>').join('') + '<span class="ptu' + (HY.ptu ? ' on' : '') + '">PTU</span>'; }
function engHtml() {
  return ENG.map(e => '<div class="' + (e.nh > 50 ? 'on' : '') + '"><b>ENG ' + (e.i + 1) + (e.i === 0 && A.fail ? ' · Ausfall' : '') + '</b>TRQ <span>' + Math.round(e.tq) + ' %</span><br>NP <span>' + Math.round(e.np) + '</span> NH <span>' + Math.round(e.nh) + ' %</span><br>β <span>' + nf(e.beta, 0) + '°</span> ITT <span>' + Math.round(e.itt) + '°C</span></div>').join('');
}
function liveText(id) {
  const e1 = ENG[0], e2 = ENG[1], run = ENG.filter(e => e.nh > 50).length;
  switch (id) {
    case 'propeller': return 'NP ' + Math.round(e1.np) + ' | ' + Math.round(e2.np) + ' U/min, Blattwinkel ' + nf(e1.beta, 0) + '° | ' + nf(e2.beta, 0) + '°' + (e1.beta > 70 ? ' (Segelstellung)' : e1.beta < 0 ? ' (Reverse)' : '');
    case 'triebwerk': return 'NH ' + Math.round(e1.nh) + ' | ' + Math.round(e2.nh) + ' %, Drehmoment ' + Math.round(e1.tq) + ' | ' + Math.round(e2.tq) + ' %, ITT ' + Math.round(e1.itt) + ' | ' + Math.round(e2.itt) + ' °C';
    case 'kraftstoff': return 'Inhalt ' + Math.round(A.fuel / 100 * 5318) + ' kg' + (run ? ', Förderung zu ' + run + ' Triebwerk' + (run > 1 ? 'en' : '') : ', keine Förderung');
    case 'hyd1': return 'System 1: ' + (HY.h1 ? '3000 psi' + (ENG[0].nh > 50 ? ' (Triebwerkspumpe)' : A.stby ? ' (Standby-Pumpe)' : '') : 'drucklos');
    case 'hyd2': return 'System 2: ' + (HY.h2 ? '3000 psi' + (HY.ptu && ENG[1].nh <= 50 ? ' (über PTU)' : '') : 'drucklos') + ', Fahrwerk ' + (A.gear < 0.02 ? 'ausgefahren' : A.gear > 0.98 ? 'eingefahren' : 'fährt');
    case 'hyd3': return 'System 3: Speicher geladen, DC-Pumpe bereit';
    case 'elektrik': return 'DC: ' + (run ? run + ' Starter-Generator' + (run > 1 ? 'en' : '') : A.ext ? 'Bodenstrom' : 'Batterie') + ', AC wild: ' + (ENG.filter(e => e.np > 300).length ? 'Generatoren am Netz' : 'aus');
    case 'zapfluft': case 'klima': return run ? 'Zapfluft von ' + run + ' Triebwerk' + (run > 1 ? 'en' : '') + ', Klimapakete laufen' : 'keine Zapfluft (Triebwerke aus)';
    case 'eisschutz': return A.deice ? 'Boots im Zyklus: Flügel innen, aussen, Höhen-, Seitenleitwerk' : 'Boots aus, Matten angesaugt';
  }
  return '';
}
function syncLive(force) {
  $('engOut').innerHTML = engHtml(); $('hydOut').innerHTML = hydTxt();
  const run = ENG.filter(e => e.nh > 50).length;
  $('sysOut').textContent = run ? run + ' Generator' + (run > 1 ? 'en' : '') : A.ext ? 'Bodenstrom' : 'Batterie';
  $('gearOut').textContent = A.gear < 0.02 ? 'ausgefahren' : A.gear > 0.98 ? 'eingefahren' : 'fährt';
  $('flapOut').textContent = Math.round(A.flap) + '°';
  $('stat').innerHTML = [['Boden', !A.air], ['Flug', A.air], ['TAS ' + Math.round(A.tas) + ' kt', A.tas > 0], ['Enteisung', A.deice], ['PTU', HY.ptu]].map(s => '<span class="' + (s[1] ? 'on' : '') + '">' + esc(s[0]) + '</span>').join('');
  const el = $('liveStat'); if (el && S.sel) { const t = liveText(S.sel.id); if (t !== lastLive || force) { el.textContent = t; lastLive = t; } }
}

/* ---------- Legende der Leitungen ---------- */
const LEG = [['kraftstoff', 'Kraftstoff', 'fuel'], ['hyd1', 'Hydraulik 1', 'hyd1'], ['hyd2', 'Hydraulik 2', 'hyd2'], ['hyd3', 'Hydraulik 3', 'hyd3'], ['elektrik', 'Strom', 'elec'], ['zapfluft', 'Zapfluft', 'bleed'], ['klima', 'Klimaluft', 'pack']];
function syncLegend() {
  const items = LEG.filter(l => byId[l[0]].vis);
  $('legend').innerHTML = items.map(l => '<span class="' + (FLOWS[l[2]] && FLOWS[l[2]].on ? '' : 'off') + '" style="--c:' + hex(byId[l[0]].color) + '"><i></i>' + esc(l[1]) + (FLOWS[l[2]] && FLOWS[l[2]].on ? '' : ' <em>steht</em>') + '</span>').join('');
}

/* ---------- Beschriftungen ---------- */
const lblEl = $('labels');
comps.forEach(c => {
  if (!c.label) return;
  const d = document.createElement('div'); d.className = 'lbl'; d.textContent = c.short || c.name; d.style.setProperty('--c', hex(c.color)); lblEl.appendChild(d); c.lbl = d;
  c.anc = V(c.anchor[0], c.anchor[1], c.anchor[2]);
});
const _v = V();
function drawLabels(w, h) {
  const show = S.labels && !S.inside && S.mode !== 'pof', list = [], placed = [];
  comps.forEach(c => {
    if (!c.lbl) return;
    const on = show && c.vis && (!c.ghost || S.sel === c) && (S.mode !== 'sys' || !S.doc || S.doc.comps.indexOf(c.id) >= 0);
    if (!on) { c.lbl.style.visibility = 'hidden'; return; }
    _v.copy(c.anc).project(camera);
    if (_v.z > 1 || Math.abs(_v.x) > 1.02 || Math.abs(_v.y) > 1.02) { c.lbl.style.visibility = 'hidden'; return; }
    list.push({ c, x: Math.round((_v.x + 1) / 2 * w), y: Math.round((1 - _v.y) / 2 * h - 12), z: _v.z });
  });
  /* Schilder dürfen sich nicht überdecken: das gewählte zuerst, dann von vorn nach hinten; ausweichen nach oben oder unten, sonst weglassen */
  if (list.length) { const lg = $('legend'), r = lg.getBoundingClientRect(), cr = cv.getBoundingClientRect(); if (r.width > 0 && r.height > 0) placed.push([r.left - cr.left, r.right - cr.left, r.top - cr.top, r.bottom - cr.top]); }   // Legende freihalten
  list.sort((a, b) => (S.sel === b.c) - (S.sel === a.c) || a.z - b.z);
  list.forEach(l => {
    const c = l.c, lw = c.lw || (c.lw = c.lbl.offsetWidth || 96), lh = 22; let yy = null;
    for (const dy of [0, -25, 25, -50, 50]) { const y0 = l.y + dy; if (y0 < 4 || y0 > h - 96) continue; if (!placed.some(p => l.x < p[1] + 6 && l.x + lw > p[0] - 6 && y0 < p[3] + 3 && y0 + lh > p[2] - 3)) { yy = y0; break; } }
    if (yy == null) { c.lbl.style.visibility = 'hidden'; return; }
    placed.push([l.x, l.x + lw, yy, yy + lh]);
    c.lbl.style.visibility = 'visible'; c.lbl.classList.toggle('sel', S.sel === c);
    c.lbl.style.transform = 'translate(' + l.x + 'px,' + yy + 'px)';
  });
}

/* ---------- Auswahl mit Maus und Finger ---------- */
const ray = new T.Raycaster(), ptr = new T.Vector2();
let downXY = null;
function pick(ev) {
  const r = cv.getBoundingClientRect(); ptr.set((ev.clientX - r.left) / r.width * 2 - 1, -(ev.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const objs = []; comps.forEach(c => { if (c.g.visible && !c.ghost) objs.push(c.g); });
  let hits = ray.intersectObjects(objs, true).filter(h => h.object.visible && h.object.userData.c && h.object.material.opacity > 0.05);
  if (!hits.length) { const g = []; comps.forEach(c => { if (c.g.visible && c.ghost) g.push(c.g); }); hits = ray.intersectObjects(g, true).filter(h => h.object.userData.c); }
  const cut = CUTS[S.cut]; if (cut.length) hits = hits.filter(h => !h.object.userData.c.clip || cut[0].distanceToPoint(h.point) >= 0);
  return hits[0];
}
cv.addEventListener('pointerdown', e => { downXY = [e.clientX, e.clientY]; $('hint').classList.add('gone'); });
cv.addEventListener('pointerup', e => {
  if (!downXY || Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]) > 6 || S.mode === 'pof') return;
  const h = pick(e); if (h) select(h.object.userData.c, h.object.userData.sub || ''); else if (!PHONE.matches) select(null);
});
cv.addEventListener('dblclick', e => { const h = pick(e); if (h) focusComp(h.object.userData.c); });
controls.addEventListener('change', () => { dirty = true; });

/* ---------- Grösse und Bildschleife ---------- */
let CW = 1, CH = 1;
function onResize() {
  const r = stage.getBoundingClientRect(); CW = Math.max(1, r.width); CH = Math.max(1, r.height);
  renderer.setSize(CW, CH, false); camera.aspect = CW / CH; camera.updateProjectionMatrix(); dirty = true;
}
window.addEventListener('resize', onResize); if (window.ResizeObserver) new ResizeObserver(onResize).observe(stage);
onResize();
const CKC = V(3.0, 0.3, 0);
let duT = 0;
function drawDU(dt) {
  duT += dt; if (duT < 0.2) return; duT = 0;
  const e = ENG.map(x => ({ tq: x.tq, np: x.np, nh: x.nh, itt: x.itt }));
  const st = { pitch: A.pitch * 8 + (A.air ? 3 : 0), roll: A.roll * 25, ias: A.air ? (A.alt > 10000 ? A.tas * 0.66 : A.tas) : A.tas * 0.98, alt: A.alt, hdg: A.hdg, fma: A.air ? 'IAS   ALT   ' : 'TO   ', tas: A.tas, gs: A.tas, hyd: HY, ptu: HY.ptu, fuel: A.fuel / 100 * 5318, flap: Math.round(A.flap), gear: A.gear > 0.5 };
  drawPFD(DU.pfd1, st); drawPFD(DU.pfd2, st); drawMFD(DU.mfd1, 'nd', st); drawMFD(DU.mfd2, 'sys', st); drawED(DU.ed, e);
}
let last = performance.now(), liveT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
  const st = step(dt), cam = stepCam(dt), md = modeFrame(dt);
  controls.update();
  applyAnim(); animBoots(dt);
  liveT += dt; if (liveT > 0.25) { liveT = 0; syncLive(); syncLegend(); }
  if (byId.cockpit.vis && camera.position.distanceToSquared(CKC) < 64) drawDU(dt);
  if (st.moved && liveT === 0) shadowDirty = true;
  if (dirty || st.active || st.moved || cam || md || A.deice || A.light) {
    if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
    renderer.render(scene, camera); drawLabels(CW, CH); if (S.mode === 'pof') drawPofLabels(CW, CH); dirty = false;
  }
}
