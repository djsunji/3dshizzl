/* ====================== BEDIENUNG UND DARSTELLUNG ====================== */
let dirty = true;
const S = { sel: null, hit: '', cut: 'aus', cutX: 12, labels: true, preset: 'aussen', view: 'home', inside: false, mode: 'model', doc: null, lblOnly: null };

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
/* Die Stauluftturbine hängt sichtbar am Rumpf, auch wenn die blaue Hydraulik ausgeblendet ist */
if (RAT.g) byId.verkleidung.g.add(RAT.g.g);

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
function syncOcc() { const r = byId.rumpf; OCC.value = r.vis && !r.ghost && (S.cut === 'aus' || (S.cut === 'quer' && S.cutX < 2.3)) ? 1 : 0; }
const CUTS = { aus: [], laengs: [new T.Plane(V(0, 0, -1), 0.25)], oben: [new T.Plane(V(0, -1, 0), 0.75)], quer: [new T.Plane(V(1, 0, 0), -12)] };
function applyCut() {
  const pl = CUTS[S.cut]; CUTS.quer[0].constant = -S.cutX;
  comps.forEach(c => { const q = CLIPQ.indexOf(c.id) >= 0; if (c.clip || q) c.all.forEach(m => { m.clippingPlanes = m.userData.fuel ? [FUEL.plane].concat(pl) : (q && S.cut !== 'quer' ? [] : pl); m.needsUpdate = true; }); });
  $('cutX').hidden = S.cut !== 'quer';
  syncOcc(); syncBar(); shadowDirty = true; dirty = true;
}

/* ---------- Systemliste ---------- */
const CAT_ORDER = ['Struktur', 'Flugsteuerung', 'Fahrwerk', 'Triebwerke', 'Systeme', 'Kabine und Fracht', 'Avionik und Licht'];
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
const SKINS = ['rumpf', 'radom', 'verkleidung', 'tueren', 'fluegel', 'sharklet', 'hoehenleitwerk', 'seitenleitwerk', 'gondel'];
const CTRL = ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder'];
const SYS = ['kraftstoff', 'hyd_g', 'hyd_b', 'hyd_y', 'elektrik', 'zapfluft', 'klima', 'apu', 'wasser', 'sauerstoff', 'brandschutz', 'eisschutz', 'rechner'];
const GEARS = ['hauptfahrwerk', 'bugfahrwerk'], ENGS = ['triebwerk', 'anbau', 'pylone'];
const PRESETS = [
  { id: 'aussen', name: 'Aussen', vis: without(ALL, ['struktur', 'fluegelstruktur'].concat(SYS)).concat(['apu']), ghost: [], cut: 'aus', view: 'home' },
  { id: 'roentgen', name: 'Röntgen', vis: without(ALL, ['struktur', 'fluegelstruktur', 'kabine']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'struktur', name: 'Struktur', vis: ['rumpf', 'struktur', 'fluegelstruktur', 'fluegel', 'sharklet', 'hoehenleitwerk', 'seitenleitwerk', 'verkleidung', 'gondel'].concat(CTRL, GEARS, ENGS), ghost: ['rumpf', 'fluegel', 'sharklet', 'hoehenleitwerk', 'seitenleitwerk', 'verkleidung'], cut: 'aus', view: 'home' },
  { id: 'systeme', name: 'Alle Systeme', vis: SKINS.concat(CTRL, GEARS, ENGS, SYS, ['sensoren', 'licht']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'hydraulik', name: 'Hydraulik', vis: SKINS.concat(CTRL, GEARS, ['triebwerk', 'pylone', 'hyd_g', 'hyd_b', 'hyd_y']), ghost: SKINS, cut: 'aus', view: 'top' },
  { id: 'kraftstoff', name: 'Kraftstoff', vis: SKINS.concat(['triebwerk', 'pylone', 'kraftstoff', 'apu']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'luft', name: 'Luft und Klima', vis: SKINS.concat(['triebwerk', 'pylone', 'zapfluft', 'klima', 'apu']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'kabine', name: 'Kabine', vis: without(ALL, ['struktur', 'fluegelstruktur'].concat(SYS)).concat(['apu']), ghost: [], cut: 'oben', view: 'top' },
  { id: 'triebwerk', name: 'Triebwerke frei', vis: without(ALL, ['struktur', 'fluegelstruktur', 'gondel'].concat(SYS)).concat(['apu']), ghost: [], cut: 'aus', view: 'eng' }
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
/* Lackierung umschalten (bisherige und drei Vorschläge) */
livMats(LIVS[LIVI]);
if ($('livSeg')) $('livSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setLivery(+b.dataset.l); });

/* ---------- Kamera ---------- */
const VIEWS = {
  home: { dir: [-0.62, 0.30, 0.72], t: [22.0, 0.3, 0], span: 35 }, side: { dir: [0, 0.03, 1], t: [22.2, 1.9, 0], span: 47 },
  top: { dir: [0.0001, 1, 0.012], t: [22.2, 0, 0], span: 46 }, front: { dir: [-1, 0.1, 0.06], t: [18, 1.2, 0], span: 37 },
  rear: { dir: [1, 0.22, 0.34], t: [22, 1.6, 0], span: 40 }, eng: { dir: [-0.78, 0.12, 0.62], t: [XE + 1.4, YE + 0.25, ZE], span: 8.5 },
  cockpit: { pos: [3.72, 1.02, -0.02], t: [2.05, 0.36, 0], fov: 66 }, pilot: { pos: [2.70, 0.88, 0.56], t: [1.96, 0.55, 0.47], fov: 64 },
  cabin: { pos: [34.2, 0.98, 0.25], t: [12, 0.55, 0], fov: 62 }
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
  controls.minDistance = on ? 0.02 : 0.4; controls.maxDistance = on ? 2.0 : S.mode === 'pof' ? 240 : 170; controls.maxPolarAngle = on ? PI * 0.97 : S.mode === 'pof' ? PI * 0.96 : PI * 0.6;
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
  if (inside) { const p = V(w.pos[0], w.pos[1], w.pos[2]), t = V(w.t[0], w.t[1], w.t[2]); flyTo(p, p.clone().addScaledVector(t.sub(p).normalize(), 0.25), dur); }
  else {
    const portrait = camera.aspect < 0.9, dd = v === 'top' && portrait ? [0.012, 1, 0.0001] : w.dir;      // Draufsicht im Hochformat mit der Nase nach oben
    const d = V(dd[0], dd[1], dd[2]).normalize(), t = V(w.t[0], w.t[1], w.t[2]); flyTo(t.clone().addScaledVector(d, distFor(v === 'top' && portrait ? 40 : w.span)), t, dur);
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
const INTRO = '<div class="ih"><h2>Bauteil wählen</h2></div><p class="txt" style="margin-top:8px">' + (TOUCH ? 'Ein Tipp' : 'Ein Klick') + ' auf ein Bauteil im Modell oder in der Liste zeigt Aufgabe, Kenndaten und Bestandteile. Mit dem Häkchen blendet man ein System ein oder aus, der Halbkreis macht es durchsichtig.</p>';
const FLOWHINT = { kraftstoff: 'fuel', hyd_g: 'hyd_g', hyd_b: 'hyd_b', hyd_y: 'hyd_y', elektrik: 'elec', zapfluft: 'bleed', klima: 'pack', wasser: 'water', sauerstoff: 'oxy', brandschutz: 'fire', eisschutz: 'wai' };
function renderInfo() {
  const c = S.sel;
  infoEl.hidden = !c && !PHONE.matches;
  if (!c) { infoEl.innerHTML = INTRO; return; }
  infoEl.innerHTML = '<div class="ih"><h2>' + esc(c.name) + '</h2><button type="button" data-act="close" aria-label="Schliessen" title="Schliessen">✕</button></div>' +
    '<p class="meta"><span>ATA ' + esc(c.ata) + '</span><span>' + esc(c.cat) + '</span></p>' +
    (S.hit ? '<p class="hit">Angeklickt: ' + esc(S.hit) + '</p>' : '') +
    (FLOWHINT[c.id] ? '<p class="live" id="liveStat"></p>' : '') + '<p class="txt">' + esc(c.text) + '</p>' +
    (c.facts.length ? '<dl class="facts">' + c.facts.map(f => '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>').join('') + '</dl>' : '') +
    (c.parts.length ? '<h3>Bestandteile</h3><ul class="parts">' + c.parts.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') +
    '<div class="acts"><button type="button" class="btn" data-act="focus">Heranfahren</button><button type="button" class="btn" data-act="iso">Nur dies zeigen</button>' +
    '<button type="button" class="btn" data-act="ghost" aria-pressed="' + c.ghost + '">' + (c.ghost ? 'Deckend zeigen' : 'Durchsichtig') + '</button><button type="button" class="btn" data-act="hide">' + (c.vis ? 'Ausblenden' : 'Einblenden') + '</button></div>' +
    (c.engine ? '<p class="src">Das Triebwerk stammt aus dem Schnittmodell <a href="' + ENG_URL + '" target="_blank" rel="noopener">LEAP-1A Triebwerk 3D</a>; dort lassen sich alle Baugruppen einzeln aufschneiden.</p>' : '');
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
$('cutX').addEventListener('input', e => { S.cutX = +e.target.value; CUTS.quer[0].constant = -S.cutX; syncOcc(); shadowDirty = true; dirty = true; });
$('lblSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.labels = b.dataset.l === '1'; syncBar(); dirty = true; });
$('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });
function setTab(t) { document.body.dataset.tab = t; document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t)); dirty = true; }
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTab(b.dataset.tab); });

/* ---------- Flugzeugzustand ---------- */
const CONF = [[0, 0, '0'], [18, 0, '1'], [18, 10, '1+F'], [22, 14, '2'], [22, 21, '3'], [27, 25, 'FULL']];
const VFE = [350, 235, 225, 215, 195, 190];        // A321: höchste Fahrt je Klappenstellung (kt)
const A = {
  gear: 1, gearCmd: 1, conf: 0, slat: 0, flap: 0, sb: 0, sbCmd: 0, gs: 0, gsCmd: 0,
  roll: 0, rollCmd: 0, pitch: 0, pitchCmd: 0, yaw: 0, yawCmd: 0, ths: 2, thsCmd: 2,
  door: 0, doorCmd: 0, eng: [false, false], thr: 0, n1: [0, 0], n2: [0, 0], ang1: [0, 0], ang2: [0, 0], rev: 0, revCmd: 0,
  apu: false, apuN: 0, apuFlap: 0, ext: false, yelec: false, ratCmd: false, rat: 0, ratAng: 0, fuel: 62,
  lights: false, radar: false, air: false, ias: 0, iasCmd: 0, alt: 0, altCmd: 0, hp: [0, 0, 0], ptu: false, t: 0, ai: false
};
const toward = (x, t, r) => x < t ? Math.min(t, x + r) : Math.max(t, x - r);
const run = k => A.n2[k] > 0.5;
const FS = {};   // Strömung je System
function systems(dt) {
  const any = run(0) || run(1), cargoOp = !A.air && A.door > 0.002 && A.door < 0.998;
  const gS = run(0), yS = run(1) || A.yelec || cargoOp, bS = any || (A.rat > 0.95 && A.air);
  const ptu = gS !== yS && !cargoOp && (any || A.yelec);
  const tgt = [gS ? 3000 : ptu ? 2950 : 0, bS ? (any ? 3000 : 2500) : 0, yS ? 3000 : ptu ? 2950 : 0];
  A.hp = A.hp.map((p, i) => toward(p, tgt[i], dt * (tgt[i] > p ? 2600 : 700)));
  A.ptu = ptu;
  const gen = any || A.apuN > 0.95 || A.ext, bleed = any || A.apuN > 0.95;
  FS.fuel = A.n2[0] > 0.05 || A.n2[1] > 0.05 || A.apuN > 0.1;
  FS.hyd_g = A.hp[0] > 1500; FS.hyd_b = A.hp[1] > 1500; FS.hyd_y = A.hp[2] > 1500;
  FS.elec = gen; FS.bleed = bleed; FS.pack = bleed;
  const df = S.mode === 'sys' && S.doc && S.doc.flow || [];
  FS.water = S.sel === byId.wasser || df.indexOf('water') >= 0; FS.oxy = S.sel === byId.sauerstoff || df.indexOf('oxy') >= 0; FS.fire = S.sel === byId.brandschutz || df.indexOf('fire') >= 0;
  FS.wai = A.ai && (run(0) || run(1));
  /* Stauluftturbine fährt im Flug von selbst aus, wenn keine Stromquelle mehr läuft */
  if (A.air && !gen && !A.ratCmd) { A.ratCmd = true; syncCtl(); }
}
function poseSum() { return A.gear + A.slat + A.flap + A.sb + A.gs + A.roll + A.pitch + A.yaw + A.ths + A.door + A.rev + A.rat + A.apuFlap; }
function step(dt) {
  A.t += dt;
  const before = poseSum();
  A.gear = toward(A.gear, A.gearCmd, dt / 7);
  A.slat = toward(A.slat, CONF[A.conf][0], dt * 9); A.flap = toward(A.flap, CONF[A.conf][1], dt * 6);
  A.sb = toward(A.sb, A.sbCmd, dt * 1.5); A.gs = toward(A.gs, A.gsCmd, dt * 1.5);
  A.roll = toward(A.roll, A.rollCmd, dt * 2.5); A.pitch = toward(A.pitch, A.pitchCmd, dt * 2.5); A.yaw = toward(A.yaw, A.yawCmd, dt * 2.5);
  A.ths = toward(A.ths, A.thsCmd, dt * 2.5);
  A.door = toward(A.door, A.doorCmd, dt / 4);
  A.rev = toward(A.rev, A.revCmd, dt / 2);
  A.rat = toward(A.rat, A.ratCmd ? 1 : 0, dt / 1.4);
  A.apuFlap = toward(A.apuFlap, A.apu || A.apuN > 0.02 ? 1 : 0, dt / 1.6);
  A.apuN = toward(A.apuN, A.apu && A.apuFlap > 0.99 ? 1 : 0, dt * (A.apu ? 0.16 : 0.1));
  for (let k = 0; k < 2; k++) {
    const thrE = A.rev > 0.5 ? 0.62 : A.thr;
    if (A.eng[k]) {
      A.n2[k] = toward(A.n2[k], 0.6 + 0.4 * A.n1[k], dt * 0.12);
      const n1t = A.n2[k] > 0.55 ? 0.2 + 0.72 * thrE : A.n2[k] * 0.3;
      A.n1[k] = toward(A.n1[k], n1t, dt * (n1t > A.n1[k] ? 0.14 : 0.1));
    } else { A.n2[k] = toward(A.n2[k], 0, dt * 0.08); A.n1[k] = toward(A.n1[k], 0, dt * 0.06); }
    A.ang1[k] = (A.ang1[k] + A.n1[k] * 5.2 * dt) % TAU; A.ang2[k] = (A.ang2[k] + A.n2[k] * 9.0 * dt) % TAU;
  }
  if (A.rat > 0.9 && A.air) A.ratAng = (A.ratAng + dt * 24) % TAU;
  A.ias = toward(A.ias, A.iasCmd, dt * 25); A.alt = toward(A.alt, A.altCmd, dt * 2500);
  systems(dt);
  const moved = Math.abs(before - poseSum()) > 1e-7;
  applyAnim();
  const flowing = Object.keys(FS).some(k => FS[k]);
  return { moved, active: moved || A.n1[0] > 0.001 || A.n1[1] > 0.001 || A.n2[0] > 0.001 || A.n2[1] > 0.001 || A.apuN > 0.001 || A.lights || A.radar || A.eng[0] || A.eng[1] || flowing || (A.rat > 0.9 && A.air) };
}
let flowT = 0;
function applyAnim() {
  ANIM.slats.forEach(p => { const k = A.slat / 27, ch = W.ch(Math.abs(p.A.z)); setPivot(p, A.slat * D2R * p.side, V(-0.05 * ch * k, -0.028 * ch * k, 0)); });
  ANIM.flaps.forEach(p => { const k = A.flap / 25; setPivot(p, -A.flap * D2R * p.side, V(0.8 * p.cf * k, -0.1 * p.cf * k, 0)); });
  ANIM.tabs.forEach(p => { const e = Math.max(0, A.flap - 10) / 15 * 10; setPivot(p, -e * D2R * p.side); });
  const droop = 5 * Math.min(1, A.flap / 10);
  ANIM.ail.forEach(p => { const down = (p.side > 0 ? A.roll : -A.roll) * 25 + droop; setPivot(p, -down * D2R * p.side); });
  ANIM.spoil.forEach(p => {
    const up = p.side < 0 ? Math.max(0, A.roll) : Math.max(0, -A.roll); let a = 0;
    if (p.n >= 2) a = Math.max(a, up * 35); if (p.n >= 2 && p.n <= 4) a = Math.max(a, A.sb * 40); a = Math.max(a, A.gs * 50);
    setPivot(p, a * D2R * p.side);
  });
  ANIM.ths.forEach(p => setPivot(p, A.ths * D2R));
  ANIM.elev.forEach(p => { const up = A.pitch > 0 ? A.pitch * 30 : A.pitch * 17; setPivot(p, up * D2R * p.side); });
  ANIM.rud.forEach(p => setPivot(p, A.yaw * 25 * D2R));
  poseGear(A.gear);
  const k1 = sstep(0, 0.3, A.door), k2 = sstep(0.25, 1, A.door);
  ANIM.doors.forEach(d => d.g.position.set(-(d.w + 0.12) * k2, 0.05 * k1, d.side * 0.30 * k1));
  ANIM.cargo.forEach(p => setPivot(p, 2.0 * sstep(0.1, 1, A.door)));
  if (RAT.g) { setPivot(RAT.g, (1 - sstep(0, 1, A.rat)) * PI / 2); RAT.blades.rotation.x = A.ratAng; }
  if (APU.flap) setPivot(APU.flap, -0.62 * sstep(0, 1, A.apuFlap));
  ENG.forEach(E => {
    const k = E.no - 1;
    E.comps.forEach(ec => { if (ec.spool) ec.rot.rotation.x = -(ec.spool === 1 ? A.ang1[k] : A.ang2[k]); });
    E.SPIN.forEach(o => { o.g.rotation.x = -(o.spool === 1 ? A.ang1[k] : A.ang2[k]); });
    const rv = sstep(0, 1, A.rev) * (A.eng[k] || A.n2[k] > 0.3 ? 1 : 0.0001);
    if (E.revSet !== rv) { E.revSet = rv; E.setReverser(rv); }
    const fm = E.getFlame(); if (fm) fm.opacity = A.eng[k] && A.n2[k] > 0.5 ? (0.3 + 0.4 * A.thr) * (0.9 + 0.1 * Math.sin(A.t * 31)) : Math.max(0, fm.opacity - 0.05);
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
  ICE.heat.forEach(m => { m.emissiveIntensity = heat ? 1.2 : 0; });
  /* Bodengeräte: Keile und Pylonen nur bei stehenden Triebwerken, Bodenstromgerät nur mit Bodenstrom */
  const gv = !A.air && !A.eng[0] && !A.eng[1], pv = A.ext && !A.air;
  if (ENV.gse.visible !== gv || ENV.gpu.visible !== pv) { ENV.gse.visible = gv; ENV.gpu.visible = pv; shadowDirty = true; }
}

/* ---------- Cockpitanzeigen ---------- */
let duKey = '', duT = -1e9, altPrev = 0, vsF = 0;
const CKC = V(3.0, 0.5, 0);
function drawDU(now) {
  if (now - duT < 120) return; const dts = Math.min(1, Math.max(0.05, (now - duT) / 1000)); duT = now;
  const run = k => A.n2[k] > 0.5, any = run(0) || run(1), pwr = A.apuN > 0.95 || A.ext || any, emer = !pwr && A.rat > 0.5 && A.air;
  const appr = A.air && A.gearCmd, to = !A.air && any && A.thr > 0.5, roll = !A.air && A.rev > 0.05, door = !A.air && A.door > 0.5;
  const fob = Math.round(18700 * A.fuel / 100 / 10) * 10;
  vsF = lerp(vsF, clamp((A.alt - altPrev) / dts * 60, -6000, 6000), 0.5); altPrev = A.alt;
  const tas = A.ias * (1 + A.alt / 1000 * 0.02), sat = Math.round(Math.max(-56, 15 - A.alt / 1000 * 2)), mach = tas / (661 - Math.min(36000, A.alt) / 1000 * 2.4);
  const memo = [];
  if (appr) { memo.push(['LDG GEAR DN', A.gear > 0.99 ? GRN : CYN], ['SIGNS ON', GRN], ['CABIN READY', GRN], ['SPLRS ARM', A.gsCmd ? GRN : CYN], ['FLAPS FULL', A.conf === 5 ? GRN : CYN]); }
  else if (to) { memo.push(['AUTO BRK MAX', GRN], ['SIGNS ON', GRN], ['SPLRS ARM', GRN], ['FLAPS T.O', GRN], ['T.O CONFIG NORMAL', CYN]); }
  else {
    if (A.apuN > 0.95) memo.push(['APU AVAIL', GRN]); else if (A.apu) memo.push(['APU START', WHT]);
    if (!A.air && A.ias < 1 && A.thr < 0.05) memo.push(['PARK BRK', GRN]);
    if (A.ptu) memo.push(['HYD PTU', GRN]);
    if (A.rat > 0.5) memo.push(['RAT OUT', AMB]);
    if (A.gsCmd) memo.push(['GND SPLRS ARMED', GRN]);
    if (any || A.air) memo.push(['SEAT BELTS', GRN], ['NO SMOKING', GRN]);
    if (A.lights) memo.push(['LDG LT', GRN]);
  }
  while (memo.length < 5) memo.push(['', WHT]);
  if (to) memo.push(['T.O INHIBIT', MAG]); else if (appr && A.alt < 1000) memo.push(['LDG INHIBIT', MAG]);
  if (door) memo.push(['DOORS OPEN', AMB]);
  const W = WHT, fma = A.air ? (appr ? [[['SPEED', GRN]], [['G/S', GRN]], [['LOC', GRN]], [['CAT 3', W], ['DUAL', W], ['DH 100', W]], [['AP1+2', W], ['1 FD 2', W], ['A/THR', W]]]
    : [[['MACH', GRN]], [['ALT CRZ', GRN]], [['NAV', GRN]], null, [['AP1', W], ['1 FD 2', W], ['A/THR', W]]])
    : roll ? [null, [['ROLL OUT', GRN, false, 51]], null, null, [null, ['1 FD 2', W]]]
    : to ? [[['MAN', W, true], ['TOGA', W, true]], [['SRS', GRN]], [['RWY', GRN]], null, [null, ['1 FD 2', W], ['A/THR', CYN]]]
    : [null, null, null, null, [null, ['1 FD 2', W]]];
  const s = {
    pwr, roll: A.roll * 0.45, pitch: (A.pitch * 0.25 + (A.air ? 0.05 : 0)) / D2R * 0.6, ias: Math.round(A.ias), alt: Math.round(A.alt / 10) * 10, vs: Math.round(vsF / 50) * 50, hdg: 266, fma,
    iasT: A.air || to ? (A.air ? (appr ? 138 : 275) : 145) : null, spdMan: false, vmax: A.air || to ? VFE[A.conf] : null, vls: A.air ? [210, 165, 160, 150, 140, 128][A.conf] : null,
    trend: Math.round(clamp(A.iasCmd - A.ias, -20, 20)), mach: Math.round(mach * 100) / 100, altT: A.air ? A.altCmd : 5000, altMan: true, gnd: !A.air, std: A.alt > 18000, ils: appr ? '2.8NM' : null,
    fd: A.air || to, fdp: 0, fdr: 0, n1: A.n1.map(v => Math.round(v * 1000) / 1000), n2: A.n2.map(v => Math.round(v * 1000) / 1000), thr: Math.round(A.thr * 100) / 100,
    lim: any ? (A.thr > 0.9 ? ['TOGA', '95.6%'] : ['CL', '89.4%']) : null, fob, slat: Math.round(A.slat / 27 * 50) / 50, flap: Math.round(A.flap / 25 * 50) / 50, conf: CONF[A.conf][2], memo,
    page: door ? 'door' : 'hyd', doors: [door, door, door], hyd: A.hp.map(v => Math.round(v / 10) * 10), ptu: A.ptu, rat: A.rat > 0.5, eng: [run(0), run(1)], bluePump: any, yelec: A.yelec,
    tat: Math.round(sat + 0.2 * mach * mach * (sat + 273)), sat, gw: 58000 + fob, rng: A.air ? (appr ? 20 : 80) : 10, wx: A.radar, air: A.air, gs: tas, tas, trk: A.air ? 268 : 266, emer
  };
  const key = JSON.stringify(s); if (key === duKey) return; duKey = key;
  const s1 = Object.assign({}, s, { pwr: pwr || emer });
  drawPFD(DU.pfd[0], s1); drawPFD(DU.pfd[1], s); drawND(DU.nd[0], s1); drawND(DU.nd[1], s);
  drawEWD(DU.ewd, s1); drawSD(DU.sd, s); drawISIS(DU.isis, { pwr: pwr || emer || true, roll: s.roll, pitch: s.pitch, ias: s.ias, alt: s.alt, std: s.std });
  drawFCU({ spd: A.air || to ? null : 145, hdg: A.air ? null : 266, alt: s.altT, altMan: A.air ? false : true, vs: null });
  dirty = true;
}

/* ---------- Bedienfeld ---------- */
const PH = {
  park: { gearCmd: 1, conf: 0, sbCmd: 0, gsCmd: 0, eng: [false, false], thr: 0, revCmd: 0, doorCmd: 1, lights: false, radar: false, apu: true, yelec: false, ratCmd: false, air: false, iasCmd: 0, altCmd: 0, thsCmd: 2 },
  to: { gearCmd: 1, conf: 2, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 1, revCmd: 0, doorCmd: 0, lights: true, radar: true, apu: false, yelec: false, ratCmd: false, air: false, iasCmd: 145, altCmd: 0, thsCmd: 4 },
  cruise: { gearCmd: 0, conf: 0, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 0.75, revCmd: 0, doorCmd: 0, lights: false, radar: true, apu: false, yelec: false, ratCmd: false, air: true, iasCmd: 275, altCmd: 35000, thsCmd: 1 },
  ldg: { gearCmd: 1, conf: 5, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 0.3, revCmd: 0, doorCmd: 0, lights: true, radar: true, apu: false, yelec: false, ratCmd: false, air: true, iasCmd: 138, altCmd: 1500, thsCmd: 3 },
  roll: { gearCmd: 1, conf: 5, sbCmd: 0, gsCmd: 1, eng: [true, true], thr: 0, revCmd: 1, doorCmd: 0, lights: true, radar: false, apu: false, yelec: false, ratCmd: false, air: false, iasCmd: 70, altCmd: 0, thsCmd: 3 }
};
let phase = 'park';
function setPhase(p) { phase = p; const o = PH[p]; Object.keys(o).forEach(k => { A[k] = Array.isArray(o[k]) ? o[k].slice() : o[k]; }); A.rollCmd = A.pitchCmd = A.yawCmd = 0; syncCtl(); }
$('phases').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPhase(b.dataset.p); });
const ctl = { gear: $('gearBtn'), door: $('doorBtn'), gs: $('gsBtn'), rev: $('revBtn'), light: $('lightBtn'), radar: $('radarBtn') };
const anyCmd = () => { phase = null; syncCtl(); };
ctl.gear.addEventListener('click', () => { A.gearCmd = A.gearCmd ? 0 : 1; if (!A.gearCmd) { A.air = true; if (A.doorCmd) A.doorCmd = 0; } anyCmd(); });
ctl.door.addEventListener('click', () => { A.doorCmd = A.doorCmd ? 0 : 1; anyCmd(); });
ctl.gs.addEventListener('click', () => { A.gsCmd = A.gsCmd ? 0 : 1; anyCmd(); });
ctl.rev.addEventListener('click', () => { A.revCmd = A.revCmd ? 0 : 1; if (A.revCmd) A.thr = 0; anyCmd(); });
ctl.light.addEventListener('click', () => { A.lights = !A.lights; anyCmd(); });
ctl.radar.addEventListener('click', () => { A.radar = !A.radar; anyCmd(); });
$('engBtns').addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (!b) return; const k = +b.dataset.e; A.eng[k] = !A.eng[k]; if (!A.eng[0] && !A.eng[1]) { A.thr = 0; A.revCmd = 0; } anyCmd(); });
$('sysBtns').addEventListener('click', e => {
  const b = e.target.closest('[data-s]'); if (!b) return; const s = b.dataset.s;
  if (s === 'apu') A.apu = !A.apu; if (s === 'ext') A.ext = !A.ext; if (s === 'yelec') A.yelec = !A.yelec; if (s === 'rat') A.ratCmd = !A.ratCmd;
  anyCmd();
});
$('flapSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; A.conf = +b.dataset.f; anyCmd(); });
$('sbS').addEventListener('input', e => { A.sbCmd = e.target.value / 100; anyCmd(); });
$('thrS').addEventListener('input', e => { A.thr = e.target.value / 100; if (A.thr > 0 && !A.eng[0] && !A.eng[1]) A.eng = [true, true]; if (A.thr > 0) A.revCmd = 0; anyCmd(); });
$('thsS').addEventListener('input', e => { A.thsCmd = e.target.value / 10; anyCmd(); });
$('fuelS').addEventListener('input', e => { A.fuel = +e.target.value; FUEL.plane.constant = lerp(-1.78, 0.62, A.fuel / 100); shadowDirty = true; anyCmd(); });
[['rollS', 'rollCmd'], ['pitchS', 'pitchCmd'], ['yawS', 'yawCmd']].forEach(q => $(q[0]).addEventListener('input', e => { A[q[1]] = e.target.value / 100; anyCmd(); }));
$('ctrNeutral').addEventListener('click', () => { A.rollCmd = A.pitchCmd = A.yawCmd = 0; anyCmd(); });
const thrName = t => t < 0.02 ? 'IDLE' : t < 0.6 ? 'Teil' : t < 0.8 ? 'CL' : t < 0.97 ? 'FLX/MCT' : 'TOGA';
function syncCtl() {
  document.querySelectorAll('#phases button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === phase));
  document.querySelectorAll('#flapSeg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === A.conf));
  document.querySelectorAll('#engBtns [data-e]').forEach(b => b.setAttribute('aria-pressed', !!A.eng[+b.dataset.e]));
  const sv = { apu: A.apu, ext: A.ext, yelec: A.yelec, rat: A.ratCmd };
  document.querySelectorAll('#sysBtns [data-s]').forEach(b => b.setAttribute('aria-pressed', !!sv[b.dataset.s]));
  ctl.gear.textContent = A.gearCmd ? 'Fahrwerk einfahren' : 'Fahrwerk ausfahren';
  ctl.door.textContent = A.doorCmd ? 'Türen schliessen' : 'Türen öffnen'; ctl.door.setAttribute('aria-pressed', !!A.doorCmd);
  ctl.gs.setAttribute('aria-pressed', !!A.gsCmd); ctl.gs.textContent = A.gsCmd ? 'Bodenspoiler einfahren' : 'Bodenspoiler ausfahren';
  ctl.rev.setAttribute('aria-pressed', !!A.revCmd); ctl.light.setAttribute('aria-pressed', A.lights); ctl.light.textContent = A.lights ? 'Licht aus' : 'Licht ein';
  ctl.radar.setAttribute('aria-pressed', A.radar);
  $('sbS').value = Math.round(A.sbCmd * 100); $('sbOut').textContent = Math.round(A.sbCmd * 100) + ' %';
  $('thrS').value = Math.round(A.thr * 100); $('thrOut').textContent = A.revCmd ? 'REV' : thrName(A.thr);
  $('thsS').value = Math.round(A.thsCmd * 10); $('thsOut').textContent = (A.thsCmd >= 0 ? '' : '−') + nf(Math.abs(A.thsCmd), 1) + '°';
  $('fuelS').value = Math.round(A.fuel); $('fuelOut').textContent = Math.round(A.fuel) + ' %';
  [['rollS', 'rollCmd', 'rollOut'], ['pitchS', 'pitchCmd', 'pitchOut'], ['yawS', 'yawCmd', 'yawOut']].forEach(q => { $(q[0]).value = Math.round(A[q[1]] * 100); $(q[2]).textContent = Math.round(A[q[1]] * 100); });
  lastLive = ''; dirty = true;
}
let lastLive = '';
function syncLive(force) {
  const g = A.gear >= 0.999 ? 'ausgefahren' : A.gear <= 0.001 ? 'eingefahren' : A.gearCmd ? 'fährt aus …' : 'fährt ein …';
  const f = 'CONF ' + CONF[A.conf][2] + ' | ' + Math.round(A.slat) + '°/' + Math.round(A.flap) + '°';
  const n = 'N1 ' + Math.round(A.n1[0] * 100) + ' | ' + Math.round(A.n1[1] * 100) + ' %';
  const src = [run(0) || run(1) ? 'Triebwerke' : '', A.apuN > 0.95 ? 'APU' : A.apu ? 'APU startet' : '', A.ext ? 'Bodenstrom' : '', A.rat > 0.95 && A.air ? 'RAT' : ''].filter(Boolean);
  const sys = src.length ? src.join(', ') : 'nur Batterie';
  const hp = A.hp.map(p => Math.round(p / 50) * 50);
  const chips = [['Positionslichter', A.lights], ['Strobe', A.lights], ['Beacon', A.lights || A.eng[0] || A.eng[1]], ['Landelicht', A.lights], ['Schubumkehr', A.rev > 0.5], ['Bodenspoiler', A.gs > 0.5]];
  const live = S.sel && FLOWHINT[S.sel.id] ? liveText(S.sel.id, hp) : '';
  const dl = S.mode === 'sys' && S.doc ? sysLive(S.doc) : '';
  const key = g + f + n + sys + hp.join() + A.ptu + chips.map(x => x[1] ? 1 : 0).join('') + live + dl;
  if (key === lastLive && !force) return; lastLive = key;
  if (S.mode === 'sys') syncDoc(dl);
  $('gearOut').textContent = g; $('flapOut').textContent = f; $('n1Out').textContent = n; $('sysOut').textContent = sys;
  $('hydOut').innerHTML = [['Grün', 0x3fbf5f], ['Blau', 0x4d7dff], ['Gelb', 0xffd23f]].map((h, i) => '<span class="' + (hp[i] > 1500 ? 'on' : '') + '" style="--c:' + hex(h[1]) + '"><b>' + h[0] + '</b>' + hp[i] + ' psi</span>').join('') + '<span class="ptu' + (A.ptu ? ' on' : '') + '">PTU</span>';
  $('stat').innerHTML = chips.map(x => '<span class="' + (x[1] ? 'on' : '') + '">' + x[0] + '</span>').join('');
  const ls = $('liveStat'); if (ls) ls.textContent = live;
  syncLegend();
}
function liveText(id, hp) {
  const on = FS[FLOWHINT[id]];
  if (id.indexOf('hyd_') === 0) { const i = ['hyd_g', 'hyd_b', 'hyd_y'].indexOf(id), src = i === 0 ? (run(0) ? 'Triebwerkspumpe 1' : A.ptu ? 'PTU vom gelben System' : '') : i === 1 ? (run(0) || run(1) ? 'Elektropumpe' : A.rat > 0.95 && A.air ? 'Stauluftturbine' : '') : (run(1) ? 'Triebwerkspumpe 2' : A.yelec ? 'Elektropumpe' : A.ptu ? 'PTU vom grünen System' : A.door > 0.002 && A.door < 0.998 ? 'Elektropumpe (Frachttür)' : '');
    return 'Jetzt: ' + hp[i] + ' psi' + (src ? ', Quelle ' + src : ', drucklos. Druck gibt es mit laufendem Triebwerk oder der Y-Pumpe (Bedienung › Systeme).'); }
  if (id === 'kraftstoff') return 'Jetzt: ' + Math.round(A.fuel) + ' % Füllung, ' + (on ? 'Pumpen fördern zu ' + [run(0) || A.eng[0] ? 'Triebwerk 1' : '', run(1) || A.eng[1] ? 'Triebwerk 2' : '', A.apuN > 0.1 ? 'APU' : ''].filter(Boolean).join(', ') : 'kein Verbraucher in Betrieb') + '.';
  if (id === 'elektrik') return on ? 'Jetzt: Netz versorgt über ' + [run(0) ? 'IDG 1' : '', run(1) ? 'IDG 2' : '', A.apuN > 0.95 ? 'APU-Generator' : '', A.ext ? 'Bodenstrom' : ''].filter(Boolean).join(', ') + '.' : 'Jetzt: nur Batterie. APU oder Bodenstrom unter Bedienung › Systeme einschalten.';
  if (id === 'zapfluft' || id === 'klima') return on ? 'Jetzt: Zapfluft von ' + [run(0) ? 'Triebwerk 1' : '', run(1) ? 'Triebwerk 2' : '', A.apuN > 0.95 && !(run(0) || run(1)) ? 'der APU' : ''].filter(Boolean).join(', ') + (id === 'klima' ? '; beide Klimaaggregate laufen.' : '.') : 'Jetzt: keine Zapfluft. APU oder ein Triebwerk starten.';
  return 'Die Streifen zeigen den Weg des Mediums, solange das System ausgewählt ist.';
}
/* Legende der sichtbaren Systeme mit Strömungszustand */
const LEG = [['kraftstoff', 'fuel', 'Kraftstoff'], ['hyd_g', 'hyd_g', 'Hydraulik grün'], ['hyd_b', 'hyd_b', 'Hydraulik blau'], ['hyd_y', 'hyd_y', 'Hydraulik gelb'], ['elektrik', 'elec', 'Elektrik'], ['zapfluft', 'bleed', 'Zapfluft'], ['klima', 'pack', 'Klimaluft'], ['eisschutz', 'wai', 'Flügel-Enteisung']];
let legKey = '';
function syncLegend() {
  const rows = LEG.filter(l => byId[l[0]].vis && !byId[l[0]].ghost);
  const key = rows.map(l => l[0] + (FS[l[1]] ? 1 : 0)).join();
  if (key === legKey) return; legKey = key;
  $('legend').innerHTML = rows.length >= 2 || (rows.length && S.preset !== 'aussen') ? rows.map(l => '<span class="' + (FS[l[1]] ? '' : 'off') + '" style="--c:' + hex(byId[l[0]].color) + '"><i></i>' + l[2] + ' <em>' + (FS[l[1]] ? 'fliesst' : 'steht') + '</em></span>').join('') : '';
}

/* ---------- Beschriftung ---------- */
const labelsEl = $('labels');
const PRIO = ['rumpf', 'fluegel', 'triebwerk', 'seitenleitwerk', 'hoehenleitwerk', 'hauptfahrwerk', 'bugfahrwerk', 'cockpit', 'kabine', 'fracht', 'kraftstoff', 'hyd_g', 'hyd_b', 'hyd_y', 'zapfluft', 'klima', 'elektrik', 'apu', 'wasser', 'sauerstoff', 'brandschutz', 'struktur', 'fluegelstruktur'];
const prio = c => { const i = PRIO.indexOf(c.id); return i < 0 ? 50 + comps.indexOf(c) : i; };
const LBL = comps.filter(c => c.label).sort((a, b) => prio(a) - prio(b)).map(c => { const el = document.createElement('div'); el.className = 'lbl'; el.textContent = c.short || c.name; el.style.setProperty('--c', hex(c.color)); labelsEl.appendChild(el); return { c, el, p: V(c.anchor[0], c.anchor[1], c.anchor[2]), w: 0, h: 0 }; });
const _v = V();
function drawLabels(W, H) {
  const show = S.labels && !S.inside && S.mode !== 'pof', placed = [];
  const order = S.sel ? LBL.slice().sort((a, b) => (b.c === S.sel) - (a.c === S.sel)) : LBL;
  order.forEach(l => {
    let vis = show && l.c.vis && (!S.lblOnly || S.lblOnly.indexOf(l.c.id) >= 0);
    if (vis) { _v.copy(l.p).project(camera); vis = _v.z < 1 && Math.abs(_v.x) < 1.05 && Math.abs(_v.y) < 1.05; }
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
  const hits = ray.intersectObjects(targets, true), pl = CUTS[S.cut];
  for (const h of hits) {
    let o = h.object, ok = true; while (o && o !== root) { if (!o.visible) { ok = false; break; } o = o.parent; }
    if (!ok) continue;
    const c = h.object.userData.c; if (!c || c.ghost) continue;
    if ((c.clip || (S.cut === 'quer' && CLIPQ.indexOf(c.id) >= 0)) && pl.some(p => p.distanceToPoint(h.point) < 0)) continue;
    const m = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material;
    if (m.userData && m.userData.fuel && FUEL.plane.distanceToPoint(h.point) < 0) continue;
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
  renderer.setSize(CW, CH, false); camera.aspect = CW / CH; camera.updateProjectionMatrix(); dirty = true;
}
const ro = new ResizeObserver(resize); ro.observe(stage); resize();
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
  const st = step(dt), cam = stepCam(dt), md = modeFrame(dt);
  controls.update();
  if (st.active) syncLive();
  if (byId.cockpit.vis && camera.position.distanceToSquared(CKC) < 400) drawDU(now);
  if (st.moved) shadowDirty = true;
  if (Object.keys(FS).some(k => FS[k])) { flowT += dt; FLOW.offset.x = -flowT * 0.9; }
  if (dirty || st.active || cam || md) {
    if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
    renderer.render(scene, camera); drawLabels(CW, CH); if (S.mode === 'pof') drawPofLabels(CW, CH); dirty = false;
  }
}
