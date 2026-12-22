/* H125, Teil 60: Bedienung. Sichtbarkeit, Schnitt, Explosionsansicht, Schnellwahl, Teileliste, Lektionen, Beschriftungen,
   Antippen, Kamera, Strömungspunkte, Lage des Helikopters und die Schleife, die alles bewegt und zeichnet. */

/* ---------- Sichtbarkeit und Material ---------- */
function hiOf(m) {
  if (!m.isMeshStandardMaterial) return m;
  if (!m.userData.hi) { const h = m.clone(); h.emissive = lin(0xff9a00); h.emissiveIntensity = 0.42; h.clippingPlanes = m.clippingPlanes; h.userData = { isHi: true }; m.userData.hi = h; }
  return m.userData.hi;
}
const mapMat = (m, fn) => Array.isArray(m) ? m.map(fn) : fn(m);
const EXHIDE = ['engine-mount', 'firewall', 'fadec', 'accessory-gearbox', 'starter-generator', 'fuel-control', 'power-shaft', 'drive-cover', 'engine-shaft', 'fuel-line', 'fuel-shutoff', 'wiring', 'hyd-line-1', 'hyd-line-2'];
const isGhost = p => p.ghost;
function partShown(p) { return p.on && !(S.exE > 0.02 && EXHIDE.indexOf(p.id) >= 0) && !(S.exR > 0.02 && p.id === 'main-blades') && !(p.id === 'cowling' && S.cowl === 'off'); }
function paintPart(p) {
  const gh = isGhost(p), hi = S.sel === p && !gh;
  p.g.traverse(m => {
    if (!m.isMesh || m.isInstancedMesh || m.userData.cap || m.userData.keep || partOf(m) !== p) return;
    if (m.userData.m0 === undefined) m.userData.m0 = m.material;
    m.material = gh ? mapMat(m.userData.m0, ghostOf) : hi ? mapMat(m.userData.m0, hiOf) : m.userData.m0;
  });
}
const DECALS = []; P_FUS && root.traverse(m => { if (m.isMesh && m.material && m.material.map && m.material.transparent && partOf(m) && partOf(m).grp === 'airframe' && COWLTXT.indexOf(m.material) < 0) DECALS.push(m.material); });
function applyVis() {
  parts.forEach(p => { p.g.visible = partShown(p); if (p.g.visible) paintPart(p); });
  const set = (list, o) => list.forEach(m => { m.transparent = o < 0.995; m.opacity = o; m.depthWrite = o > 0.6; }), co = S.cowl === 'glass' ? Math.min(0.1, S.skin) : S.skin;
  set(SKINS, S.skin); set(COWLS, co); COWLTXT.forEach(m => { m.opacity = co; }); DECALS.forEach(m => { m.opacity = S.skin; });
  MAT.glass.opacity = 0.06 + 0.16 * S.skin; MAT.tint.opacity = 0.08 + 0.52 * S.skin;
  cutOn.v = S.cut !== 'off'; capMeshes.forEach(m => { const p = partOf(m); m.visible = cutOn.v && !(p && isGhost(p)); });
  paintSky(false, S.skin); dirty = true; syncList();
}
/* Explosionsansicht: jedes Teil rückt aus seiner Grundlage, Rotorkopf nach oben und unten, Triebwerk nach vorn und hinten */
const EXP = [];
[['rotor', 'vibration-absorber', 0, 0.62], ['rotor', 'star', 0, 0.36], ['rotor', 'spherical-bearings', 0, 0.18], ['rotor', 'frequency-adapters', 0, -0.10], ['rotor', 'mast', 0, -0.30], ['rotor', 'pitch-links', 0, -0.30], ['rotor', 'swash-rotating', 0, -0.30], ['rotor', 'swash-fixed', 0, -0.42],
  ['engine', 'axial-compressor', 0.40, 0], ['engine', 'centrifugal-compressor', 0.20, 0], ['engine', 'gas-shaft', 0.20, 0.36], ['engine', 'injection-wheel', 0.06, 0], ['engine', 'combustor', -0.04, 0], ['engine', 'gas-turbine', -0.20, 0], ['engine', 'power-turbine', -0.36, 0], ['engine', 'reduction-gearbox', -0.55, 0], ['engine', 'exhaust', -0.95, 0], ['engine', 'engine-casing', 0, 0, 0.55]]
  .forEach(([w, id, x, y, z]) => { const g = byId[id].g; EXP.push({ w, g, b: g.position.clone(), d: V(x, y, z || 0) }); });
let exAnim = null, exCam = null;
function applyExplode() { EXP.forEach(n => n.g.position.copy(n.b).addScaledVector(n.d, n.w === 'rotor' ? S.exR : S.exE)); }
function setExplode(w, e, smooth) {
  const k = w === 'rotor' ? 'exR' : 'exE';
  if (w === 'engine' && e > 0) { S.cowl = 'off'; S.cut = 'full'; }
  if (e > 0.3 && S[k] < 0.3) { lastCam = null; exCam = { p: camera.position.clone(), t: controls.target.clone() }; const t = controls.target.clone(); if (w === 'rotor') t.y += 0.12; flyTo(t.clone().add(camera.position.clone().sub(t).multiplyScalar(w === 'rotor' ? 1.7 : 1.6)), t, 0.9); } else if (e < 0.3 && exCam) { flyTo(exCam.p, exCam.t, 0.9); exCam = null; }
  if (smooth && !TESTMODE && !REDUCED) exAnim = { k: k, from: S[k], to: e, t: 0 }; else { exAnim = null; S[k] = e; applyExplode(); }
  applyVis(); syncView();
}

/* ---------- Einstellungen einer Lektion oder Schnellwahl ---------- */
function applySet(s, pre) {
  const only = s.only ? s.only.concat(['airframe']) : null;
  parts.forEach(p => { p.ghost = false; p.on = only ? only.indexOf(p.grp) >= 0 : true; });
  (s.show || []).forEach(id => { byId[id].on = true; }); (s.hide || []).forEach(id => { byId[id].on = false; }); (s.ghost || []).forEach(id => { byId[id].ghost = true; byId[id].on = true; });
  S.skin = s.skin == null ? 1 : s.skin; S.cowl = s.cowl || 'on'; S.cut = s.cut || 'off'; S.autoCowl = false;
  if (!pre) {
    S.hud = !!s.hud; S.lblIds = s.labels || []; S.motion = s.motion || 'real'; S.pause = REDUCED; S.blur = s.blur !== false; S.show3 = s.show3 || null;                 // wer weniger Bewegung wünscht, startet die Animation selbst (Reiter Run, Motion)
    CT.coll = CT.lon = CT.lat = null; const m = s.mode || ['flt']; goMode(m[0], m[1]); if (m[0] === 'cruise') E.Vt = E.V; E.doorF = E.doorR = 0; E.bench = !!s.bench; if (s.cyc) { E.lon = s.cyc[0]; E.lat = s.cyc[1]; } E.note = null; E.noteN++; if (s.azi != null) S.psi = s.azi;
    if (s.bench) for (let i = 0; i < 60; i++) stepSim(E, 1 / 60);
    if (S.hud) $('hint').classList.add('gone');
  }
  exAnim = null; exCam = null; S.exR = S.exE = 0; applyExplode(); poseBody(0, true);
  applyVis(); syncView(); syncRun(true);
  if (s.cam) goCam(s.cam, s.wide);
}
const PRESETS = [
  { id: 'all', n: 'Helicopter', set: { cam: CAMS.home, wide: true } },
  { id: 'xray', n: 'See-through', set: { cam: CAMS.home, wide: true, skin: 0.1, cowl: 'glass' } },
  { id: 'rotor', n: 'Rotor head', set: { cam: CAMS.rotor } },
  { id: 'trans', n: 'Transmission', set: { cam: [2.9, 4.6, -7.4, -2.7, 2.1, 0], wide: true, skin: 0.1, cowl: 'glass', only: ['trans', 'tail', 'engine', 'rotor'], ghost: ['mgb'], hide: ['drive-cover', 'main-blades', 'fadec'] } },
  { id: 'engine', n: 'Engine', set: { cam: CAMS.engine, cowl: 'off' } },
  { id: 'cut', n: 'Engine cutaway', set: { cam: [-0.45, 2.75, -1.75, -0.87, 2.24, 0], cowl: 'off', cut: 'full', ghost: ['fuel-control'], hide: ['hyd-line-1', 'tail-servo', 'wiring', 'main-blades', 'drive-cover', 'fuel-line', 'fuel-shutoff', 'engine-mount'] } },
  { id: 'ctl', n: 'Controls', set: { cam: [5.4, 4.2, -5.4, 0.1, 1.9, 0], wide: true, skin: 0.1, cowl: 'glass', only: ['ctl', 'hyd'], show: ['mast', 'star', 'sleeves', 'tail-pitch'], hide: ['hyd-line-1', 'hyd-line-2', 'hyd-pumps', 'hyd-reservoirs'] } },
  { id: 'fuel', n: 'Fuel', set: { cam: [4.4, 3.3, -5.6, -0.4, 1.5, 0], wide: true, skin: 0.1, cowl: 'glass', only: ['fuel', 'engine'] } },
  { id: 'elec', n: 'Electrics', set: { cam: [4.8, 3.6, -6.6, -0.8, 1.6, 0], wide: true, skin: 0.1, cowl: 'glass', only: ['elec', 'engine'] } }
];
function runPreset(id) { const p = PRESETS.filter(q => q.id === id)[0]; if (!p) return; applySet(p.set, true); $('presets').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === id ? 'true' : 'false')); }

/* ---------- Teileliste und Karte zum gewählten Teil ---------- */
const rowEl = {};
function buildList() {
  PRESETS.forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.textContent = p.n; b.dataset.p = p.id; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { S.lblIds = []; S.show3 = null; runPreset(p.id); }); $('presets').appendChild(b); });
  const host = $('list');
  GROUPS.forEach(g => {
    const h = document.createElement('div'); h.className = 'grp-h'; h.innerHTML = '<h3><i style="--c:' + g.c + '"></i>' + g.n + '</h3><button type="button">Hide all</button>'; host.appendChild(h);
    const btn = h.querySelector('button'), mine = parts.filter(p => p.grp === g.id);
    btn.addEventListener('click', () => { const on = !mine.some(p => p.on); mine.forEach(p => { p.on = on; }); applyVis(); });
    g.btn = btn; g.parts = mine;
    mine.forEach(p => {
      const n = INFO[p.id].n, r = document.createElement('div'); r.className = 'row'; r.innerHTML = '<input type="checkbox" aria-label="Show ' + n + '"><button type="button" class="nm"><span></span></button>';
      r.querySelector('span').textContent = n;
      r.querySelector('input').addEventListener('change', e => { p.on = e.target.checked; applyVis(); });
      r.querySelector('.nm').addEventListener('click', () => select(S.sel === p ? null : p, true));
      host.appendChild(r); rowEl[p.id] = r;
    });
  });
}
function syncList() {
  if (!rowEl.fuselage) return;
  parts.forEach(p => { const r = rowEl[p.id]; r.querySelector('input').checked = p.on; r.classList.toggle('off', !p.on); r.classList.toggle('sel', S.sel === p); });
  GROUPS.forEach(g => { g.btn.textContent = g.parts.some(p => p.on) ? 'Hide all' : 'Show all'; });
}
function renderInfo() {
  const el = $('info'), p = S.sel; if (!p) { el.innerHTML = ''; return; }
  const i = INFO[p.id], g = GROUPS.filter(q => q.id === p.grp)[0];
  el.innerHTML = '<div class="card selc"><div class="ih"><h2></h2><button type="button" aria-label="Close" data-a="x">✕</button></div><div class="meta"><span><i style="--c:' + g.c + '"></i>' + g.n + '</span></div><div class="txt"><p></p></div>' +
    (i.f ? '<dl class="facts">' + i.f.map(f => '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>').join('') + '</dl>' : '') +
    '<div class="acts"><button type="button" class="btn" data-a="zoom">Zoom to it</button><button type="button" class="btn" data-a="ghost" aria-pressed="' + (p.ghost ? 'true' : 'false') + '">See-through</button><button type="button" class="btn" data-a="solo">Show only its system</button><button type="button" class="btn" data-a="hide">' + (p.on ? 'Hide' : 'Show') + '</button></div></div>';
  el.querySelector('h2').textContent = i.n; el.querySelector('.txt p').textContent = i.d;
}
$('info').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'), p = S.sel; if (!b || !p) return; const a = b.dataset.a;
  if (a === 'x') return select(null);
  if (a === 'zoom') { if (!p.on) { p.on = true; applyVis(); } focusPart(p); }
  if (a === 'ghost') { p.ghost = !p.ghost; applyVis(); renderInfo(); }
  if (a === 'solo') { parts.forEach(q => { q.on = q.grp === p.grp || q.grp === 'airframe'; q.ghost = false; }); if (S.skin > 0.5 && p.grp !== 'airframe') S.skin = 0.1; if (S.cowl === 'on') S.cowl = 'glass'; applyVis(); syncView(); renderInfo(); }
  if (a === 'hide') { p.on = !p.on; applyVis(); renderInfo(); }
});
function select(p, fromList) {
  const old = S.sel; S.sel = p || null;
  if (old && old.g.visible) paintPart(old); if (p && p.g.visible) paintPart(p);
  renderInfo(); syncList(); dirty = true;
  if (p && !fromList) { Rahmen.show('parts', true); const s = document.querySelector('.ar-panel[data-panel=parts]'); if (s && !matchMedia('(max-width:820px)').matches) s.scrollTop = 0; }
}

/* ---------- Lektionen ---------- */
const LES_IDX = [];     // Lektion k (ohne Kapitel) → Index in LESSONS
let LES = null;
function buildLessons() {
  // Knöpfe hier [Name, Befehl], im gemeinsamen Rahmen [Befehl, Name]
  const items = LESSONS.map((L, i) => { if (L.g) return L; LES_IDX.push(i); return Object.assign({}, L, { acts: (L.acts || []).map(a => [a[1], a[0]]) }); });
  LES = Rahmen.lessons({ el: '#lessons', items, key: 'h125', open: k => lesson(LES_IDX[k]), act });
}
function lesson(i) {
  S.lesson = i; lastNote = -1; if (i < 0) return;
  if (S.sel) select(null, true);
  applySet(LESSONS[i].set); $('presets').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', 'false'));
}

/* ---------- Reiter View und Info ---------- */
function syncView() {
  $('skin').value = Math.round(S.skin * 100); $('skinOut').textContent = S.skin > 0.97 ? 'solid' : Math.round(S.skin * 100) + ' %';
  setSeg('cowlSeg', 'c', S.cowl); setSeg('cutSeg', 'x', S.cut); setSeg('showSeg', 'w', S.show3 || 'off');
  [['exRS', 'exRO', 'exR'], ['exES', 'exEO', 'exE']].forEach(([a, b, k]) => { if (document.activeElement !== $(a)) $(a).value = Math.round(S[k] * 100); $(b).textContent = Math.round(S[k] * 100) + ' %'; });
  $('lblBtn').checked = S.labels; $('flowBtn').checked = S.flows; $('hudBtn').checked = S.hud; $('blurBtn').checked = S.blur;
}
function buildView() {
  $('skin').addEventListener('input', e => { S.skin = +e.target.value / 100; applyVis(); syncView(); });
  $('cowlSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.cowl = b.dataset.c; S.autoCowl = false; applyVis(); syncView(); });
  $('cutSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.cut = b.dataset.x; if (S.cut !== 'off') { S.cowl = 'off'; S.lblIds = []; goCam([-0.45, 2.75, -1.75, -0.87, 2.24, 0]); } applyVis(); syncView(); });
  $('showSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.show3 = b.dataset.w === 'off' ? null : b.dataset.w; dirty = true; syncView(); });
  $('exRS').addEventListener('input', e => setExplode('rotor', +e.target.value / 100, false)); $('exES').addEventListener('input', e => setExplode('engine', +e.target.value / 100, false));
  [['lblBtn', 'labels'], ['flowBtn', 'flows'], ['hudBtn', 'hud'], ['blurBtn', 'blur']].forEach(([id, k]) => $(id).addEventListener('change', e => { S[k] = e.target.checked; dirty = true; syncRun(true); }));
  $('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });
  $('howTo').innerHTML = [['Rotate', 'Drag with the mouse or with one finger.'], ['Zoom', 'Mouse wheel or pinch with two fingers.'], ['Pan', 'Right mouse button, or drag with two fingers.'], ['Select', 'Click or tap a part: its description appears under Parts.'], ['Zoom to a part', 'Double-click or double-tap it.'], ['Lessons', 'Each lesson sets up the model; the buttons inside a lesson operate it.'], ['Run', 'Start the engine, hover, fly and work every control yourself.']].map(q => '<li><b>' + q[0] + '</b><span>' + q[1] + '</span></li>').join('');
  $('sysLegend').innerHTML = [['Fuel', SYS.fuel], ['Air', SYS.air], ['Exhaust gas', SYS.exh], ['Electrical', SYS.elec], ['Hydraulic system 1', SYS.hyd], ['Hydraulic system 2', SYS.hyd2], ['Control rods', SYS.ctl]].map(q => '<span><i style="--c:' + q[1] + '"></i>' + q[0] + '</span>').join('');
  $('specs').innerHTML = [['710 kW', 'Take-off power, Safran Arriel 2D'], ['10.69 m', 'Main rotor diameter, three blades'], ['1.86 m', 'Tail rotor diameter, two blades'], ['2370 kg', 'Maximum take-off mass (dual hydraulics)'], ['2800 kg', 'With external load'], ['540 litres', 'Fuel, Jet A-1'], ['155 kt', 'VNE power on, sea level'], ['375 to 405 rpm', 'Rotor speed, power on']].map(q => '<li><b>' + q[0] + '</b><span>' + q[1] + '</span></li>').join('');
  if (TOUCH) $('ctlTxt').textContent = 'One finger rotates, two fingers zoom and pan. Double-tap a part to move the camera close to it.';
}

/* ---------- Beschriftungen: Schild neben dem Bauteil, mit Linie zum Ankerpunkt ---------- */
const lblEl = {}, _p = new T.Vector3(), ov = $('ov'), ovx = ov.getContext('2d');
function label(id) { if (!lblEl[id]) { const d = document.createElement('div'); d.className = 'lbl'; d.setAttribute('data-ar-keep', ''); d.textContent = INFO[id].n; const g = GROUPS.filter(q => q.id === byId[id].grp)[0]; d.style.setProperty('--c', g.c); $('labels').appendChild(d); lblEl[id] = d; } return lblEl[id]; }
function updateLabels() {
  const w = stage.clientWidth, h = stage.clientHeight, want = {}, list = [], small = w < 520, off = small ? 46 : 78, lh = small ? 20 : 24;
  if (ov.width !== Math.round(w * DPR) || ov.height !== Math.round(h * DPR)) { ov.width = Math.round(w * DPR); ov.height = Math.round(h * DPR); }
  ovx.setTransform(DPR, 0, 0, DPR, 0, 0); ovx.clearRect(0, 0, w, h);
  if (S.labels) S.lblIds.slice(0, small ? 5 : 12).forEach(id => { want[id] = 1; }); if (S.sel) want[S.sel.id] = 1;
  for (const id in lblEl) if (!want[id]) lblEl[id].style.visibility = 'hidden';
  for (const id in want) {
    const p = byId[id], a = INFO[id].a, el = label(id);
    if (!p.g.visible || !a) { el.style.visibility = 'hidden'; continue; }
    _p.set(a[0], a[1], a[2]); EXP.forEach(x => { if (x.g === p.g) _p.addScaledVector(x.d, x.w === 'rotor' ? S.exR : S.exE); }); toWorld(_p).project(camera);
    if (_p.z > 1 || _p.z < -1 || Math.abs(_p.x) > 1 || Math.abs(_p.y) > 1) { el.style.visibility = 'hidden'; continue; }
    const ax = (_p.x + 1) / 2 * w, ay = (1 - _p.y) / 2 * h, lw = el._w || (el._w = el.offsetWidth) || INFO[id].n.length * (small ? 6.3 : 7.4) + (small ? 26 : 32);
    let dx = ax - w / 2, dy = ay - h * 0.52; const dl = Math.hypot(dx, dy); if (dl < 8) { dx = 0; dy = -1; } else { dx /= dl; dy /= dl; }
    list.push({ el: el, ax: ax, ay: ay, x: ax + dx * off * 1.25 + (dx < 0 ? -lw : 0), y: ay + dy * off - lh / 2, w: lw, sel: S.sel === p });
  }
  TAGS.forEach(t => {
    const txt = S.labels && S.show3 === t.lay ? (typeof t.txt === 'function' ? t.txt() : t.txt) : '', el = t.el || (t.el = Object.assign($('labels').appendChild(document.createElement('div')), { className: 'lbl' })); el.setAttribute('data-ar-keep', '');
    if (!txt) { el.style.visibility = 'hidden'; return; } if (t.last !== txt) { t.last = txt; el.textContent = txt; el.style.setProperty('--c', t.col); el.style.textTransform = 'none'; el.style.letterSpacing = '.02em'; el._w = 0; }
    toWorld(_p.copy(t.pos())).project(camera); if (_p.z > 1 || Math.abs(_p.x) > 1 || Math.abs(_p.y) > 1) { el.style.visibility = 'hidden'; return; }
    const ax = (_p.x + 1) / 2 * w, ay = (1 - _p.y) / 2 * h, lw = el._w || (el._w = el.offsetWidth); list.push({ el: el, ax: ax, ay: ay, x: ax + (ax < w / 2 ? -lw - 14 : 14), y: ay - lh / 2 - 12, w: lw, sel: false });
  });
  const hud = $('hud'), hw = S.hud ? hud.offsetWidth + 14 : 0, hh = S.hud ? hud.offsetTop + hud.offsetHeight + 8 : 0;
  list.forEach(l => { l.x = clamp(l.x, 6, w - l.w - 6); l.y = clamp(l.y, small ? 34 : 44, h - (small ? 62 : 74)); if (hw && l.x + l.w > w - hw && l.y < hh) l.y = hh; });
  list.sort((a, b) => a.y - b.y);
  for (let pass = 0; pass < 3; pass++) for (let i = 1; i < list.length; i++) for (let j = 0; j < i; j++) { const a = list[j], b = list[i]; if (b.x < a.x + a.w + 6 && a.x < b.x + b.w + 6 && Math.abs(b.y - a.y) < lh + 2) b.y = a.y + lh + 2; }
  ovx.lineWidth = 1.2;
  list.forEach(l => {
    l.el.style.visibility = 'visible'; l.el.classList.toggle('sel', l.sel); l.el.style.transform = 'translate(' + Math.round(l.x) + 'px,' + Math.round(l.y) + 'px)';
    const tx = clamp(l.ax, l.x + 4, l.x + l.w - 4), ty = l.ay < l.y ? l.y : l.y + lh - 2;
    ovx.strokeStyle = l.sel ? 'rgba(255,178,36,.95)' : 'rgba(227,234,240,.6)'; ovx.beginPath(); ovx.moveTo(l.ax, l.ay); ovx.lineTo(tx, ty); ovx.stroke();
    ovx.fillStyle = l.sel ? '#ffb224' : '#e3eaf0'; ovx.beginPath(); ovx.arc(l.ax, l.ay, 2.6, 0, TAU); ovx.fill();
  });
}

/* ---------- Antippen ---------- */
const ray = new T.Raycaster(), ptr = new T.Vector2();
let flowMesh = null;
function shownDeep(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
function pick(cx, cy) {
  const r = cv.getBoundingClientRect(); ptr.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height * 2 - 1)); ray.setFromCamera(ptr, camera);
  const hits = ray.intersectObject(root, true);
  for (let i = 0; i < hits.length; i++) {
    const h = hits[i], o = h.object; if (o.userData.cap || o === flowMesh || !o.isMesh || !shownDeep(o)) continue;
    const p = partOf(o); if (!p || isGhost(p)) continue;
    const mat = Array.isArray(o.material) ? o.material[h.face ? h.face.materialIndex : 0] : o.material; if (!mat || mat === MAT.glass || mat === MAT.tint) continue;
    if (mat.transparent && mat.opacity < 0.5) continue;
    if (mat.clippingPlanes && mat.clippingPlanes.some(pl => pl.distanceToPoint(h.point) < 0)) continue;
    return p;
  }
  return null;
}
let down = null, lastTap = 0, hovT = 0;
cv.addEventListener('pointerdown', e => {
  down = { x: e.clientX, y: e.clientY, t: performance.now() }; camAnim = null; $('hint').classList.add('gone');
  const f = document.activeElement; if (f && f !== document.body && f.blur) f.blur();          // sonst löst die Leertaste den zuletzt gedrückten Knopf noch einmal aus
});
cv.addEventListener('pointerup', e => {
  if (!down) return; const d = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t; down = null;
  if (d > 6 || dt > 600) return;
  const p = pick(e.clientX, e.clientY), now = performance.now();
  if (p && now - lastTap < 380 && S.sel === p) { focusPart(p); lastTap = 0; return; }
  lastTap = now; select(p && p !== S.sel ? p : (p ? p : null));
});
cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) return; const now = performance.now(); if (now - hovT < 90) return; hovT = now; cv.classList.toggle('onpart', !!pick(e.clientX, e.clientY)); });
document.addEventListener('keydown', e => {
  const t = e.target, tag = t && t.tagName; if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') { select(null); return; }
  if (e.key === ' ' && tag !== 'BUTTON' && tag !== 'INPUT' && tag !== 'SUMMARY') { S.pause = !S.pause; dirty = true; syncRun(true); e.preventDefault(); }
});

/* ---------- Kamera ---------- */
let camAnim = null;
const FOV = 32;
function flyTo(p, t, dur, fov) {
  fov = fov || FOV;
  if (TESTMODE || REDUCED || dur === 0) { camera.position.copy(p); controls.target.copy(t); camera.fov = fov; camera.updateProjectionMatrix(); controls.update(); dirty = true; return; }
  camAnim = { p0: camera.position.clone(), t0: controls.target.clone(), f0: camera.fov, p1: p, t1: t, f1: fov, k: 0, dur: dur || 1.0 };
}
let lastCam = null;                                         // letzte feste Ansicht: ändert sich das Bildformat, bevor jemand die Kamera anfasst, wird sie neu eingepasst
controls.addEventListener('start', () => { lastCam = null; });
function goCam(c, wide, now) { exCam = null; lastCam = { c, wide, a: camera.aspect }; const t = toWorld(V(c[3], c[4], c[5])), p = toWorld(V(c[0], c[1], c[2])), k = c[6] ? 1 : wide ? clamp(1.9 / camera.aspect, 1, 3) : clamp(1.5 / camera.aspect, 1, 2.2); p.sub(t).multiplyScalar(k).add(t); flyTo(p, t, now ? 0 : undefined, c[6]); }
function goView(n) {
  if (!CAMS[n]) return;
  if (n === 'engine' && S.cowl === 'on') { S.cowl = 'off'; S.autoCowl = true; applyVis(); syncView(); } else if (n !== 'engine' && S.autoCowl) { S.cowl = 'on'; S.autoCowl = false; applyVis(); syncView(); }
  goCam(CAMS[n], n !== 'engine' && n !== 'cockpit' && n !== 'rotor' && n !== 'tail');
}
const _box = new T.Box3();
function focusPart(p) {
  _box.makeEmpty(); p.g.updateWorldMatrix(true, true);
  p.g.traverse(m => { if (m.isMesh && !m.userData.cap && m !== flowMesh && !m.isInstancedMesh && m !== MOV.disc && m !== MOV.tdisc && m.geometry && !m.isSprite) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); _box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); } });
  if (_box.isEmpty()) return;
  const c = _box.getCenter(V(0, 0, 0)), r = Math.max(_box.getSize(V(0, 0, 0)).length() * 0.5, 0.06), dir = camera.position.clone().sub(controls.target).normalize();
  if (dir.y < 0.15) { dir.y = 0.3; dir.normalize(); }
  lastCam = null; flyTo(c.clone().addScaledVector(dir, r / Math.tan(FOV * D2R / 2) * 1.25 / Math.min(1, camera.aspect)), c, 0.8);
}
controls.addEventListener('change', () => { dirty = true; });

/* ---------- Strömungspunkte: ein Körper mit vielen Kopien ---------- */
const _m4 = new T.Matrix4(), _v3 = new T.Vector3(), _z4 = new T.Matrix4().makeScale(0, 0, 0);
function buildFlows() {
  let n = 0; FLOWS.forEach(f => { f.i0 = n; n += f.n; f.act = null; });
  flowMesh = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial({ toneMapped: false }), n);
  flowMesh.instanceMatrix.setUsage(T.DynamicDrawUsage); flowMesh.frustumCulled = false; flowMesh.raycast = function () {}; flowMesh.renderOrder = 3;
  const c = new T.Color(); FLOWS.forEach(f => { c.set(f.col).convertSRGBToLinear(); for (let i = 0; i < f.n; i++) { flowMesh.setColorAt(f.i0 + i, c); flowMesh.setMatrixAt(f.i0 + i, _z4); } });
  root.add(flowMesh);
}
function updateFlows(dt) {
  let any = false, ch = false;
  const big = clamp(camera.position.distanceTo(controls.target) / 2.6, 1, 3.4);        // aus der Ferne grössere Punkte
  for (let k = 0; k < FLOWS.length; k++) {
    const f = FLOWS[k], p = f.part, on = S.flows && S.exE < 0.02 && !(S.cowl === 'on' && S.skin > 0.6) && (!p || (p.g.visible)) && (!f.on || f.on());
    if (!on) { if (f.act !== false) { for (let i = 0; i < f.n; i++) flowMesh.setMatrixAt(f.i0 + i, _z4); f.act = false; ch = true; } continue; }
    const r = f.rate ? f.rate() : 1; const sz = Math.min(f.size * big, Math.max(f.size, f.gap * 0.34)); f.ph = mod(f.ph + f.v * r * dt / f.path.len, 1);
    for (let i = 0; i < f.n; i++) { f.path.at((f.ph + i / f.n) % 1, _v3); _m4.makeScale(sz, sz, sz).setPosition(_v3); flowMesh.setMatrixAt(f.i0 + i, _m4); }
    f.act = true; any = true; ch = true;
  }
  if (ch) flowMesh.instanceMatrix.needsUpdate = true;
  return any;
}

/* ---------- Lage: am Boden, im Schwebeflug über dem Platz oder auf einem weiten Kreis über dem Tal ----------
   Die Kamera fliegt mit: Verschiebung und Kursänderung des Kreises gehen auch auf Kamera und Blickpunkt über, das Gieren im Schwebeflug nicht. */
const ORB = { R: 620, h: 380, a: 2.2 }, BASE = { p: V(0, 0, 0), hd: 0 }, _o = V(0, 0, 0); let pit = 0, sink = 0;
function poseBody(dt, now) {
  let p, hd = 0, pt = 0;
  if (E.cruise) {
    ORB.a -= E.V * 0.45 / ORB.R * dt; sink = E.engFail ? sink - E.vc * dt : 0;
    p = V(ORB.R * Math.cos(ORB.a), ORB.h - 130 * (1 - Math.exp(-Math.max(0, sink) / 150)), ORB.R * Math.sin(ORB.a)); hd = PI / 2 - ORB.a; pt = -0.10 * clamp(E.V / 70, 0, 1.2) ** 1.5;
  } else { p = V(0, E.agl, 0); sink = 0; }
  const dh = hd - BASE.hd, move = v => v.sub(BASE.p).applyAxisAngle(_Y, dh).add(p);
  if (dh || !p.equals(BASE.p)) { move(camera.position); move(controls.target); if (camAnim) [camAnim.p0, camAnim.p1, camAnim.t0, camAnim.t1].forEach(move); if (exCam) { move(exCam.p); move(exCam.t); } }
  BASE.p.copy(p); BASE.hd = hd; pit = now ? pt : lerp(pit, pt, 1 - Math.exp(-dt / 0.6));
  root.position.copy(p); root.rotation.set(0, hd + (E.cruise ? 0 : E.yaw), pit); root.updateMatrixWorld(true); updateCut();
  SHG.visible = !E.cruise; SHG.rotation.y = E.yaw; MOVSH.material.opacity = 0.8 * Math.exp(-E.agl / 9); const k = 1 + E.agl * 0.03; SHG.scale.set(k, 1, k);
}
/* Türen: Fronttüren und rechte Hecktür schwenken, die linke Hecktür gleitet nach hinten */
const DR = { f: 0, r: 0 };
function poseDoors(dt) {
  const st = (k, t) => { const d = t - DR[k]; if (Math.abs(d) < 1e-3) { if (d) DR[k] = t; return !!d; } DR[k] += clamp(d, -dt * 1.3, dt * 1.3); return true; }, a = st('f', E.doorF || 0), b = st('r', E.doorR || 0); if (!a && !b) return false;
  const e = x => x * x * (3 - 2 * x); DOORS.FR.pivot.rotation.z = -e(DR.f) * 1.15; DOORS.FL.pivot.rotation.z = e(DR.f) * 1.15; DOORS.RR.pivot.rotation.z = e(DR.r) * 1.25;
  DOORS.RL.pivot.position.set(-0.98 * sstep(0.18, 1, DR.r), 0, -0.07 * sstep(0, 0.22, DR.r)); return true;
}

/* ---------- Schleife ---------- */
let simAcc = 0, tAnim = 0, lastT = 0, running = true, gasA = 0, powA = 0, lastPose = '', lastFuel = -9;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; if (lastCam && Math.abs(lastCam.a / camera.aspect - 1) > 0.04) { camAnim = null; goCam(lastCam.c, lastCam.wide, true); } }
function tick(dt) {
  tAnim += dt; simAcc += Math.min(dt, 0.25); let moved = false;
  let n = 0; while (simAcc >= 1 / 60 && n++ < 16) { stepSim(E, 1 / 60); simAcc -= 1 / 60; }                          // auch bei wenigen Bildern je Sekunde in Echtzeit
  if (relight && E.ng > 14 && !E.lit) { E.lit = true; E.gen = true; relight = false; }
  if (runControls(dt)) moved = true;
  /* sichtbare Drehung: die echte Drehzahl wäre nur ein Flimmern, darum deutlich langsamer */
  const w = S.pause || S.motion === 'hand' ? 0 : S.motion === 'slow' ? 34 * Math.min(1, E.nr / 200) : E.nr * 6 * lerp(1, 0.33, sstep(20, 160, E.nr)), g = S.pause || S.motion === 'hand' ? 0 : S.motion === 'slow' ? 1.1 * Math.min(1, E.ng / 60) : E.ng * 0.30;
  S.psi = mod(S.psi + w * dt, 360 * 386); gasA = mod(gasA + g * dt, TAU); powA = mod(powA + (S.motion === 'slow' ? 0.8 * Math.min(1, E.nf / 60) : S.pause || S.motion === 'hand' ? 0 : E.nf * 0.22) * dt, TAU);
  const pose = [S.psi.toFixed(2), gasA.toFixed(3), powA.toFixed(3), E.coll.toFixed(3), E.lon.toFixed(3), E.lat.toFixed(3), E.cone.toFixed(2), E.a1.toFixed(2), E.b1.toFixed(2), E.pedShow.toFixed(2), S.pause, S.blur, (E.nr / 8) | 0].join();
  if (pose !== lastPose) { lastPose = pose; setRotor(E, S.psi); setControls(E); setServos(); MOV.gas.forEach(o => { o.rotation.x = gasA; }); MOV.power.forEach(o => { o.rotation.x = -powA; }); (MOV.red || []).forEach(([o, f]) => { o.rotation.x = powA * f; }); moved = true; }
  if (Math.abs(E.fuel - lastFuel) > 3) { lastFuel = E.fuel; MOV.setFuel(E.fuel); }
  MOV.flame.material.opacity = E.lit && !E.engFail ? 0.26 + 0.07 * Math.sin(tAnim * 31) * Math.sin(tAnim * 17) : 0; MOV.flame.visible = E.lit;
  poseBody(dt); if (poseDoors(dt)) moved = true;
  const lit = setLights(tAnim, E), fl = updateFlows(S.pause ? 0 : dt), sh = updateShow(S.pause ? 0 : dt, S.show3);
  if (exAnim) { exAnim.t = Math.min(1, exAnim.t + dt / 0.9); S[exAnim.k] = lerp(exAnim.from, exAnim.to, sstep(0, 1, exAnim.t)); applyExplode(); if (exAnim.t >= 1) { exAnim = null; applyVis(); } syncView(); moved = true; }
  if (camAnim) { camAnim.k = Math.min(1, camAnim.k + dt / camAnim.dur); const e = sstep(0, 1, camAnim.k); camera.position.lerpVectors(camAnim.p0, camAnim.p1, e); controls.target.lerpVectors(camAnim.t0, camAnim.t1, e); if (camAnim.f0 !== camAnim.f1) { camera.fov = lerp(camAnim.f0, camAnim.f1, e); camera.updateProjectionMatrix(); } if (camAnim.k >= 1) camAnim = null; moved = true; }
  else if (camera.fov > FOV + 0.5 && camera.position.distanceTo(controls.target) > 2.2) { camera.fov = Math.max(FOV, camera.fov - dt * 60); camera.updateProjectionMatrix(); moved = true; }      // aus dem Cockpit herausgezoomt: wieder der normale Bildwinkel
  controls.update();
  const gy = groundY(camera.position.x, camera.position.z) + 0.12; if (camera.position.y < gy) { camera.position.y = gy; camera.lookAt(controls.target); }                    // nicht unter den Boden
  if (moved || fl || sh || dirty || lit || E.nr > 1 || E.seq || E.cruise || E.agl > 0) { updateLabels(); renderer.render(scene, camera); dirty = false; }
  syncRun(); drawPanel();
}
function frame(now) { if (!running) return; requestAnimationFrame(frame); const dt = clamp((now - lastT) / 1000, 0, 0.25); lastT = now; tick(dt); }
