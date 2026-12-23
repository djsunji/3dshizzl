/* CH-47F, Teil 60: Bedienung. Sichtbarkeit, Triebwerksschnitt, Schnellwahl, Teileliste, Lektionen, Beschriftungen, Antippen, Kamera,
   Strömungspunkte und die Schleife, die alles bewegt und zeichnet. */
/* ---------- Sichtbarkeit und Material ---------- */
function hiOf(m) {
  if (!m.isMeshStandardMaterial) return m;
  if (!m.userData.hi) { const h = m.clone(); h.emissive = lin(0xff9a00); h.emissiveIntensity = 0.42; h.clippingPlanes = m.clippingPlanes; h.userData = { isHi: true }; m.userData.hi = h; }
  return m.userData.hi;
}
const mapMat = (m, fn) => Array.isArray(m) ? m.map(fn) : fn(m);
const isGhost = p => p.ghost;
const COWLED = { 'drive-tunnel': 1, 'engine-nacelles': 1, 'forward-pylon': 1, 'aft-pylon': 1 };                       // was mit «Cowlings off» verschwindet
function partShown(p) { return p.on && !(p.id === 'sling-load' && !E.load && !E.left) && !(COWLED[p.id] && S.cowl === 'off' && !p.ghost); }
/* Schatten nur, solange die Haut undurchsichtig ist; am Handy jedes zweite Bild */
let shTick = 0, shOn = null;
/* Von innen sind die Scheiben fast klar, von aussen dunkel getönt */
let glIn = null; const _gv = new T.Vector3();
function glassView() { root.worldToLocal(_gv.copy(camera.position)); const i = _gv.x > -5.2 && _gv.x < 7.2 && Math.abs(_gv.z) < 1.25 && _gv.y > 0.6 && _gv.y < 3.1; if (i !== glIn) { glIn = i; setGlass(); } }
function setGlass() { GLASS.forEach(m => { m.opacity = glIn ? 0.09 : 0.05 + 0.37 * S.skin; m.alphaTest = 0.02 * m.opacity; }); }
function drawShadow() { glassView(); if (!SHD) return; const on = S.skin > 0.6; if (on !== shOn) { shOn = on; sun.castShadow = on; } if (on && (!TOUCH || shTick++ % 2 === 0 || TESTMODE)) renderer.shadowMap.needsUpdate = true; }
function castShadows() {
  if (!SHD) return; const drop = ['windows', 'frames', 'nav-lights', 'anti-collision', 'landing-lights'];
  parts.forEach(p => { if (drop.includes(p.id)) return; const out = ['airframe', 'rotor', 'light', 'load'].includes(p.grp) || p.id === 'exhausts'; p.g.traverse(m => { if (m.isMesh && m !== flowMesh && !m.userData.decal && !(m.material.userData && m.material.userData.glass)) { m.castShadow = out; m.receiveShadow = true; } }); });
  LANDUNG.traverse(m => { if (m.isMesh && m.material.isMeshStandardMaterial) m.receiveShadow = true; });
}
function paintPart(p) {
  const gh = isGhost(p), hi = S.sel === p && !gh;
  p.g.traverse(m => {
    if (!m.isMesh || m.userData.cap || m === flowMesh || partOf(m) !== p) return;
    if (m.userData.m0 === undefined) m.userData.m0 = m.material;
    m.material = gh ? mapMat(m.userData.m0, ghostOf) : hi ? mapMat(m.userData.m0, hiOf) : m.userData.m0;
  });
}
function applyVis() {
  cutOn = S.cut;
  parts.forEach(p => { p.g.visible = partShown(p); if (p.g.visible) paintPart(p); });
  const o = S.skin, set = (list, k) => list.forEach(m => { m.transparent = k < 0.995; m.opacity = k; m.depthWrite = k > 0.6; });
  set(SKINS, o); set(COWLS, S.cowl === 'glass' ? Math.min(0.1, o) : o);
  ALPHA.forEach(m => { m.alphaTest = 0.5 * m.opacity; });                              // Ausschnitte bleiben auch bei durchsichtiger Haut offen
  DECALS.forEach(m => { m.opacity = o; m.visible = o > 0.04; });
  setGlass();
  capMeshes.forEach(m => { m.visible = S.cut && !isGhost(partOf(m)); });
  paintSky(false, S.skin); dirty = true; syncList();
}

/* ---------- Einstellungen einer Lektion oder Schnellwahl ---------- */
function applySet(s) {
  const only = s.only ? s.only.concat(['airframe']) : null;
  parts.forEach(p => { p.ghost = false; p.on = p.only ? false : only ? only.indexOf(p.grp) >= 0 : true; });
  (s.show || []).forEach(id => { byId[id].on = true; }); (s.hide || []).forEach(id => { byId[id].on = false; }); (s.ghost || []).forEach(id => { byId[id].ghost = true; byId[id].on = true; });
  S.skin = s.skin == null ? 1 : s.skin; S.cowl = s.cowl || 'on'; S.cut = !!s.cut; S.hud = s.hud || false; S.lblIds = s.labels || []; S.ovr = s.ovr || ''; S.motion = s.motion || 'real'; S.pause = REDUCED;      // wer weniger Bewegung wünscht, startet die Animation selbst (Reiter Run, Motion)
  collTo = cycTo = pedTo = cgTo = null; byId['sling-load'].on = true;
  setRun(s.run, s.ias); if (s.coll != null) E.coll = s.coll;
  if (S.hud) $('hint').classList.add('gone');
  if (s.cam && !s.wide) S.phi = mod(Math.atan2(-s.cam[2], s.cam[0]) + PI / 4, TAU);                     // in Nahansichten steht die Lücke zwischen zwei Blättern zur Kamera
  placeRoot(0); applyVis(); syncView(); syncRun(true);
  if (s.cam) goCam(s.cam, s.wide);
  if (s.then) act(s.then);
}
const PRESETS = [
  { id: 'all', n: 'Helicopter', set: { cam: CAMS.home, wide: true } },
  { id: 'xray', n: 'See-through', set: { cam: CAMS.home, wide: true, skin: 0.1, cowl: 'glass' } },
  { id: 'rotor', n: 'Rotor head', set: { cam: CAMS.rotor, cowl: 'on', motion: 'slow' } },
  { id: 'sync', n: 'Drive train', set: { cam: CAMS.drive, wide: true, skin: 0.06, cowl: 'off', motion: 'slow', only: ['drive'], show: ['rotor-heads', 'pitch-shafts', 'engine-1', 'engine-2'] } },
  { id: 'gears', n: 'Forward gears', set: { cam: [8.2, 4.35, 2.9, 5.85, 3.55, 0], skin: 0.06, cowl: 'off', motion: 'slow', only: ['drive'], show: ['rotor-heads', 'pitch-shafts'], ghost: ['forward-transmission'] } },
  { id: 'aftgears', n: 'Aft gears', set: { cam: [-9.2, 5.2, 3.6, -6.1, 4.1, 0], skin: 0.06, cowl: 'off', motion: 'slow', only: ['drive'], show: ['rotor-heads', 'pitch-shafts'], ghost: ['aft-transmission'] } },
  { id: 'comb', n: 'Combining gearbox', set: { cam: [-0.2, 5.6, 3.7, -3.7, 3.4, 0], skin: 0.06, cowl: 'off', motion: 'slow', only: ['drive'], show: ['engine-1', 'engine-2'], hide: ['oil-cooler'] } },
  { id: 'cut', n: 'Engine cutaway', set: { cam: [-4.1, 4.15, -3.9, -4.68, 3.42, -1.17], cowl: 'off', cut: true, motion: 'slow', only: ['engine'], hide: ['engine-2', 'apu', 'fadec'], ghost: ['aft-pylon'] } },
  { id: 'apu', n: 'APU', set: { cam: [-9.6, 4.9, 2.6, -7.05, 3.4, 0], skin: 0.12, cowl: 'glass', only: ['engine', 'hyd'] } },
  { id: 'mix', n: 'Mixing unit', set: { cam: [8.3, 3.3, -3.3, 5.85, 1.85, -0.35], skin: 0.05, cowl: 'off', only: ['ctl', 'hyd'], show: ['swashplates', 'rotor-heads', 'pitch-shafts'], motion: 'slow' } },
  { id: 'fuel', n: 'Fuel', set: { cam: [6.8, 6.0, 12.5, -1.4, 1.9, 0], wide: true, skin: 0.1, cowl: 'glass', only: ['fuel', 'engine'] } },
  { id: 'hyd', n: 'Hydraulics', set: { cam: [8.6, 4.7, 2.9, 5.9, 3.65, 0], skin: 0.06, cowl: 'off', only: ['hyd'], show: ['swashplates', 'rotor-heads', 'pitch-shafts'], motion: 'slow', hud: 'hyd' } },
  { id: 'elec', n: 'Electrics', set: { cam: [13, 7.2, -19, -0.6, 2.4, 0], wide: true, skin: 0.1, cowl: 'glass', only: ['elec', 'light', 'engine'], show: ['instrument-panel'] } },
  { id: 'cabin', n: 'Cabin', set: { cam: CAMS.cabin } }
];
function runPreset(id) { const p = PRESETS.filter(q => q.id === id)[0]; if (!p) return; applySet(p.set); $('presets').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === id ? 'true' : 'false')); }

/* ---------- Teileliste und Karte zum gewählten Teil ---------- */
const rowEl = {};
function buildList() {
  PRESETS.forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.textContent = p.n; b.dataset.p = p.id; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { S.lesson = -1; markLesson(); runPreset(p.id); }); $('presets').appendChild(b); });
  const host = $('list');
  GROUPS.forEach(g => {
    const h = document.createElement('div'); h.className = 'grp-h'; h.innerHTML = '<h3><i style="--c:' + g.c + '"></i>' + g.n + '</h3><button type="button">Hide all</button>'; host.appendChild(h);
    const btn = h.querySelector('button'), mine = parts.filter(p => p.grp === g.id);
    btn.addEventListener('click', () => { const on = !mine.some(p => p.on); mine.forEach(p => { p.on = on; }); applyVis(); });
    g.btn = btn; g.parts = mine;
    mine.forEach(p => {
      const r = document.createElement('div'); r.className = 'row'; r.innerHTML = '<input type="checkbox" aria-label="Show ' + p.n + '"><button type="button" class="nm"><span></span></button>';
      r.querySelector('span').textContent = p.n;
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
  el.innerHTML = '<div class="card selc"><div class="ih"><h2></h2><button type="button" aria-label="Close" data-a="x">✕</button></div><div class="meta"><span><i style="--c:' + g.c + '"></i>' + g.n + '</span>' + '</div><div class="txt"><p></p></div>' +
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
  // Lektionen «Schritt für Schritt» im gemeinsamen Rahmen (Dejan, 13.12.2026). Knöpfe hier [Name, Befehl], im Rahmen [Befehl, Name].
  const items = LESSONS.map((L, i) => { if (L.g) return L; LES_IDX.push(i); const live = (L.acts || []).some(a => /^(seq|height|afcs|xf|aux|uneven|hyd|apu|gen|ias|lct|cg|load)(:|$)/.test(a[1])); return Object.assign({}, L, { labels: undefined, b: L.b + (live ? '<div class="note" data-note></div>' : ''), acts: (L.acts || []).map(a => [a[1], a[0]]) }); });
  LES = Rahmen.lessons({ el: '#lessons', items, key: 'ch47', open: k => lesson(LES_IDX[k]), act });
}
function markLesson() { lastNote = -1; }
// stellt das Modell für LESSONS[i] ein (die Anzeige macht Rahmen.lessons)
function lesson(i) {
  S.lesson = i; markLesson();
  if (i < 0) return;
  E.note = null; E.noteN++;
  if (S.sel) select(null, true);
  applySet(LESSONS[i].set); $('presets').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', 'false'));
  drawCharts(true);
}

/* ---------- Reiter View und Info ---------- */
function syncView() {
  $('skin').value = Math.round(S.skin * 100); $('skinOut').textContent = S.skin > 0.97 ? 'solid' : Math.round(S.skin * 100) + ' %';
  setSeg('cowlSeg', 'c', S.cowl); setSeg('cutSeg', 'x', S.cut ? '1' : '0'); setSeg('ovrSeg', 'o', S.ovr);
  $('lblBtn').checked = S.labels; $('flowBtn').checked = S.flows;
}
function buildView() {
  $('skin').addEventListener('input', e => { S.skin = +e.target.value / 100; applyVis(); syncView(); });
  $('cowlSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.cowl = b.dataset.c; applyVis(); syncView(); });
  $('cutSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.cut = b.dataset.x === '1'; if (S.cut && S.cowl === 'on') S.cowl = 'off'; applyVis(); syncView(); });
  $('ovrSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.ovr = b.dataset.o; dirty = true; syncView(); });
  $('lblBtn').addEventListener('change', e => { S.labels = e.target.checked; dirty = true; }); $('flowBtn').addEventListener('change', e => { S.flows = e.target.checked; dirty = true; });
  $('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });
  $('howTo').innerHTML = [['Rotate', 'Drag with the mouse or with one finger.'], ['Zoom', 'Mouse wheel or pinch with two fingers.'], ['Pan', 'Right mouse button, or drag with two fingers.'], ['Select', 'Click or tap a part: its description appears under Parts.'], ['Zoom to a part', 'Double-click or double-tap it.'], ['Lessons', 'Each lesson sets up the model; the buttons inside a lesson operate it.'], ['Run', 'Start the engines, hover, pick up a load, fail an engine, and work every control and switch.']].map(q => '<li><b>' + q[0] + '</b><span>' + q[1] + '</span></li>').join('');
  $('sysLegend').innerHTML = [['Fuel', SYS.fuel], ['Oil', SYS.oil], ['Air', SYS.air], ['Hot gas', SYS.hot], ['Electrical', SYS.elec], ['Hydraulic system 1', SYS.hyd1], ['Hydraulic system 2', SYS.hyd2], ['Utility hydraulics', SYS.hyd3], ['Control rods', SYS.ctl], ['Drive shafts, freewheels', SYS.drive], ['Fire protection', SYS.fire]].map(q => '<span><i style="--c:' + q[1] + '"></i>' + q[0] + '</span>').join('');
  if (TOUCH) $('ctlTxt').textContent = 'One finger rotates, two fingers zoom and pan. Double-tap a part to move the camera close to it.';
}
function syncInfo() {
  $('specs').innerHTML = [['2 × 3562 kW', 'Maximum power per engine, T55-GA-714A'], ['5593 kW', 'Transmission limit with both engines'], ['22 680 kg', 'Maximum gross weight'], ['18.3 m', 'Diameter of each rotor, three blades'], ['30.1 m', 'Overall length, rotors turning'], ['5.7 m', 'Height'], ['225 RPM', 'Rotor speed at 100 %'], ['170 kt', 'Maximum speed'], ['about 3900 litres', 'Fuel in six tanks'], ['20 000 ft', 'Service ceiling'], ['11 793 kg', 'Load limit of the centre hook'], ['3 + 33', 'Crew and troops']].map(q => '<li><b>' + q[0] + '</b><span>' + q[1] + '</span></li>').join('');
}

/* ---------- Beschriftungen: Schild neben dem Bauteil, mit Linie zum Ankerpunkt ---------- */
/* Ankerpunkt eines Bauteils. Was sich mit einem Rotor dreht, nimmt seinen Punkt mit und springt nach einer Dritteldrehung zum nächsten Blatt zurück */
const TURNS = { 'forward-blades': 0, 'aft-blades': 1, 'pitch-shafts': 0, 'lag-dampers': 0, 'pitch-links': 0 }, TURNH = [HUBF, HUBA];
function anchorAt(id, v) { const a = INFO[id].a; v.set(a[0], a[1], a[2]); const k = TURNS[id]; if (k != null) { const h = TURNH[k], a = S.motion === 'real' ? 0 : (k ? -1 : 1) * mod(S.phi, TAU / 3); v.x -= h.x; v.y -= h.y; v.applyAxisAngle(_Z, h.tilt).applyAxisAngle(_Y, a).applyAxisAngle(_Z, -h.tilt); v.x += h.x; v.y += h.y; } return v; }
const _Z = V(0, 0, 1);
const lblEl = {}, _p = new T.Vector3(), ov = $('ov'), ovx = ov.getContext('2d');
function label(id) { if (!lblEl[id]) { const d = document.createElement('div'); d.className = 'lbl'; d.textContent = INFO[id].n; const g = GROUPS.filter(q => q.id === byId[id].grp)[0]; d.style.setProperty('--c', g.c); $('labels').appendChild(d); lblEl[id] = d; } return lblEl[id]; }
function updateLabels() {
  const w = stage.clientWidth, h = stage.clientHeight, want = {}, list = [], small = w < 520, off = small ? 46 : 78, lh = small ? 20 : 24;
  if (ov.width !== Math.round(w * DPR) || ov.height !== Math.round(h * DPR)) { ov.width = Math.round(w * DPR); ov.height = Math.round(h * DPR); }
  ovx.setTransform(DPR, 0, 0, DPR, 0, 0); ovx.clearRect(0, 0, w, h);
  if (S.labels) S.lblIds.slice(0, small ? 5 : 12).forEach(id => { want[id] = 1; }); if (S.sel) want[S.sel.id] = 1;
  for (const id in lblEl) if (!want[id]) lblEl[id].style.visibility = 'hidden';
  for (const id in want) {
    const p = byId[id], a = INFO[id].a, el = label(id);
    if (!p.g.visible || !a) { el.style.visibility = 'hidden'; continue; }
    toWorld(anchorAt(id, _p)).project(camera);
    if (_p.z > 1 || _p.z < -1 || Math.abs(_p.x) > 1 || Math.abs(_p.y) > 1) { el.style.visibility = 'hidden'; continue; }
    const ax = (_p.x + 1) / 2 * w, ay = (1 - _p.y) / 2 * h, lw = el._w || (el.offsetWidth > 24 ? (el._w = el.offsetWidth) : 0) || INFO[id].n.length * (small ? 6.3 : 7.4) + (small ? 26 : 32);
    let dx = ax - w / 2, dy = ay - h * 0.52; const dl = Math.hypot(dx, dy); if (dl < 8) { dx = 0; dy = -1; } else { dx /= dl; dy /= dl; }
    list.push({ el: el, ax: ax, ay: ay, x: ax + dx * off * 1.25 + (dx < 0 ? -lw : 0), y: ay + dy * off - lh / 2, w: lw, sel: S.sel === p });
  }
  const hud = $('hud'), hw = S.hud ? hud.offsetWidth + 14 : 0, hh = S.hud ? hud.offsetTop + hud.offsetHeight + 8 : 0;
  list.forEach(l => { l.x = clamp(l.x, 6, w - l.w - 6); l.y = clamp(l.y, small ? 34 : 44, h - (small ? 62 : 74)); if (hw && l.x + l.w > w - hw && l.y < hh) l.y = hh; });
  list.sort((a, b) => a.y - b.y);
  for (let pass = 0; pass < 3; pass++) for (let i = 1; i < list.length; i++) for (let j = 0; j < i; j++) { const a = list[j], b = list[i]; if (b.x < a.x + a.w + 6 && a.x < b.x + b.w + 6 && Math.abs(b.y - a.y) < lh + 2) b.y = a.y + lh + 2; }
  ovx.lineWidth = 1.2;
  list.forEach(l => {
    const f = l.el.getAttribute('data-ar-f'); if (f === 'hide') return;
    if (f === 'dot') { l.el.style.visibility = 'visible'; l.el.style.transform = 'translate(' + Math.round(l.ax) + 'px,' + Math.round(l.ay) + 'px)'; return; }      // der Rahmen zeigt nur einen Punkt: gleich am Bauteil, ohne Linie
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
    const mat = Array.isArray(o.material) ? o.material[h.face ? h.face.materialIndex : 0] : o.material; if (!mat || mat.userData.glass || mat === MAT.glass) continue;
    if (mat.map && mat.map.hole && h.uv && skinHole(mat.map, h.uv)) continue;                     // durch ein Fenster getippt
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
let inCockpit = false;
let lastCam = null;                                                                      // letzte feste Ansicht, solange niemand selbst dreht; nach einer neuen Bildgrösse wird sie neu eingepasst
function goCam(c, wide) { lastCam = [c, wide]; inCockpit = !!c[6]; const t = toWorld(V(c[3], c[4], c[5])), p = toWorld(V(c[0], c[1], c[2])), k = c[6] ? 1 : wide ? clamp(1.42 / camera.aspect, 1, 3) : clamp(1.25 / camera.aspect, 1, 2); p.sub(t).multiplyScalar(k).add(t); flyTo(p, t, undefined, c[6] && clamp(2 * Math.atan(Math.tan(c[6] * D2R / 2) * Math.max(1, 1.45 / camera.aspect)) / D2R, c[6], 92)); }          // im Cockpit weitet sich der Bildwinkel auf schmalen Bildern, damit das Brett hineinpasst
function goView(n) { if (S.ovr === 'overlap' && ['engine', 'rotor', 'cockpit'].includes(n)) { S.ovr = ''; syncView(); }      // die Fläche läge sonst direkt vor der Kamera
  if ((n === 'engine') && S.cowl === 'on') { S.cowl = 'off'; applyVis(); syncView(); } if (CAMS[n]) goCam(CAMS[n], n !== 'engine' && n !== 'cockpit' && n !== 'rotor' && n !== 'aft' && n !== 'cabin'); }
const _box = new T.Box3();
const OUTSIDE = ['exhausts', 'refuelling-point', 'external-power', 'sling-load'], CUTPARTS = ['axial-compressor', 'centrifugal-compressor', 'combustor', 'gas-generator-turbine', 'power-turbine'];
function uncover(p) {      // Teile im Innern: Haut und Verkleidungen durchsichtig, sonst zeigt die Kamera nur Blech
  if ((['airframe', 'rotor', 'light'].includes(p.grp) && p.id !== 'frames') || OUTSIDE.includes(p.id)) return;
  if (S.skin > 0.3) S.skin = 0.1; if (S.cowl === 'on') S.cowl = 'glass'; if (CUTPARTS.includes(p.id)) S.cut = true; applyVis(); syncView();
}
function focusPart(p) {
  lastCam = null; uncover(p);
  _box.makeEmpty(); p.g.updateWorldMatrix(true, true);
  p.g.traverse(m => { if (m.isMesh && !m.userData.cap && m !== flowMesh && m.geometry && !m.isSprite) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); _box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); } });
  if (_box.isEmpty()) return;
  const c = _box.getCenter(V(0, 0, 0)), r = Math.max(_box.getSize(V(0, 0, 0)).length() * 0.5, 0.06), dir = camera.position.clone().sub(controls.target).normalize();
  if (dir.y < 0.15) { dir.y = 0.3; dir.normalize(); }
  const lc = root.worldToLocal(c.clone()), side = _d.set(0, 0, 1).transformDirection(root.matrixWorld), q = dir.dot(side); if (Math.abs(lc.z) > 0.3 && q * lc.z < 0) dir.addScaledVector(side, -2 * q);      // von der Seite schauen, auf der das Teil sitzt
  flyTo(c.clone().addScaledVector(dir, r / Math.tan(FOV * D2R / 2) * 1.25 / Math.min(1, camera.aspect)), c, 0.8);
}
controls.addEventListener('change', () => { dirty = true; });
controls.addEventListener('start', () => { lastCam = null; });

/* ---------- Strömungspunkte: ein Körper mit vielen Kopien ---------- */
const _m4 = new T.Matrix4(), _v3 = new T.Vector3(), _z4 = new T.Matrix4().makeScale(0, 0, 0);
function buildFlows() {
  let n = 0; FLOWS.forEach(f => { f.i0 = n; n += f.n; f.act = null; });
  flowMesh = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial({ toneMapped: false }), n);
  flowMesh.instanceMatrix.setUsage(T.DynamicDrawUsage); flowMesh.frustumCulled = false; flowMesh.raycast = function () {}; flowMesh.renderOrder = 3;
  const c = new T.Color(); FLOWS.forEach(f => { c.set(f.col).convertSRGBToLinear(); for (let i = 0; i < f.n; i++) { flowMesh.setColorAt(f.i0 + i, c); flowMesh.setMatrixAt(f.i0 + i, _z4); } });
  root.add(flowMesh);
}
/* Strömung in verdeckten Leitungen nur zeigen, wenn man hineinsieht */
function flowOpen(p) { return S.skin < 0.6 || p.grp === 'engine' || (S.cowl !== 'on' && p.grp !== 'fuel' && p.grp !== 'elec'); }
function updateFlows(dt) {
  let any = false, ch = false;
  const big = clamp(camera.position.distanceTo(controls.target) / 2.8, 1, 4.6);        // aus der Ferne grössere Punkte
  for (let k = 0; k < FLOWS.length; k++) {
    const f = FLOWS[k], p = f.part, on = S.flows && (!p || (p.g.visible && flowOpen(p))) && (!f.on || f.on());
    if (!on) { if (f.act !== false) { for (let i = 0; i < f.n; i++) flowMesh.setMatrixAt(f.i0 + i, _z4); f.act = false; ch = true; } continue; }
    const r = f.rate ? f.rate() : 1; f.ph = mod(f.ph + f.v * r * dt / f.path.len, 1);
    for (let i = 0; i < f.n; i++) { f.path.at((f.ph + i / f.n) % 1, _v3); _m4.makeScale(f.size * big, f.size * big, f.size * big).setPosition(_v3); flowMesh.setMatrixAt(f.i0 + i, _m4); }
    f.act = true; any = true; ch = true;
  }
  if (ch) flowMesh.instanceMatrix.needsUpdate = true;
  return any;
}

/* ---------- Lage des Hubschraubers in der Szene; die Kamera geht mit der Höhe mit, im Cockpit auch mit der Drehung ---------- */
const _m0 = new T.Matrix4(), _m1 = new T.Matrix4();
S.pit = 0;
function placeRoot(dt) {
  const want = E.fly ? (E.flare ? 5 + 12 * clamp((E.agl - 3) / 25, 0, 1) : pitchAt(E.ias, E.lct)) * D2R : 5 * sstep(0.02, 0.6, E.h) * D2R - 0.05 * E.cycX * sstep(0.02, 0.6, E.h);
  S.pit = dt ? S.pit + (want - S.pit) * Math.min(1, dt * 1.6) : want;
  _m0.copy(root.matrixWorld); const y0 = root.position.y;
  root.position.y = E.h; root.rotation.set(E.rol, -E.yaw, S.pit, 'YXZ'); root.updateMatrixWorld(true); moveCuts();
  moveShadow(E.fly ? E.agl * 0.3 : E.h, E.yaw); moveGround(E.fly, E.fly ? E.agl * 0.3048 : 0, E.ias * 0.5144, dt);
  if (!dt) return;
  if (inCockpit) { _m1.copy(_m0).invert().premultiply(root.matrixWorld); [camera.position, controls.target].concat(camAnim ? [camAnim.p0, camAnim.p1, camAnim.t0, camAnim.t1] : []).forEach(v => v.applyMatrix4(_m1)); }
  else { const d = root.position.y - y0; if (d) [camera.position, controls.target].concat(camAnim ? [camAnim.p0, camAnim.p1, camAnim.t0, camAnim.t1] : []).forEach(v => { v.y += d; }); }
}

/* ---------- Schleife ---------- */
let simAcc = 0, tAnim = 0, lastT = 0, loopOn = true, fanA = 0, n1a = [0, 0], n2a = [0, 0], poseKey = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const was = camera.aspect; camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; if (lastCam && Math.abs(was / camera.aspect - 1) > 0.02) goCam(lastCam[0], lastCam[1]); }
/* Drehzahlen im Bild (Umdrehungen je Sekunde bei 100 %): sichtbar verlangsamt, in der Zeitlupe noch einmal deutlich */
const RATE = { real: { r: 1.3, f: 2.4, n: 3.1 }, slow: { r: 0.045, f: 0.09, n: 0.14 } };
function tick(dt) {
  tAnim += dt; simAcc += Math.min(dt, 0.25);                       // auch bei wenigen Bildern je Sekunde läuft der Ablauf in Echtzeit
  let n = 0; while (simAcc >= 1 / 60 - 1e-9 && n++ < 16) { holdHeight(1 / 60); moveSticks(1 / 60); stepSim(E, 1 / 60); simAcc -= 1 / 60; }
  let moved = false; const q = RATE[S.motion];
  if (q && !S.pause && dt) { const k = TAU * dt; S.phi = mod(S.phi + q.r * E.nr / 100 * k, TAU * 5 * 22 * 33 * 43); fanA += q.f * E.nr / 100 * k; [0, 1].forEach(i => { n1a[i] += q.n * E.e[i].n1 / 100 * k; n2a[i] += q.n * 0.8 * E.e[i].n2 / 100 * k; }); if (E.nr > 0.2 || E.e[0].n1 > 0.2 || E.e[1].n1 > 0.2) moved = true; }
  placeRoot(dt);
  const key = [S.phi, E.nr, E.coll, E.cycX, E.cycY, E.lift, E.ped, E.tank.join(), E.xf, E.lct, E.cg, E.mass, E.load, E.left, E.loadM, E.lsw, E.ly, E.steer, E.e[0].sw, E.e[1].sw, E.doorD, E.doorR, E.h, E.yaw, E.rol, S.pit, S.ovr, E.ias, E.mq, E.e[0].p, E.e[1].p, S.motion].join();
  if (key !== poseKey) {
    poseKey = key; moved = true; setControls(E); setRotor(S.phi, E, S.motion === 'real' ? 1 : 1.6); if (S.motion === 'hand') fanA = S.phi * 2; setGears(S.phi, n2a[0], n2a[1], fanA);
    [0, 1].forEach(i => { N1G[i].forEach(g => { g.rotation.x = n1a[i]; }); N2G[i].forEach(g => { g.rotation.x = -n2a[i]; }); }); updateOvr();
  }
  const burn = updateFire(dt), lit = setLights(tAnim) || burn, fl = updateFlows(dt);
  if (camAnim) { camAnim.k = Math.min(1, camAnim.k + dt / camAnim.dur); const e = sstep(0, 1, camAnim.k); camera.position.lerpVectors(camAnim.p0, camAnim.p1, e); controls.target.lerpVectors(camAnim.t0, camAnim.t1, e); if (camAnim.f0 !== camAnim.f1) { camera.fov = lerp(camAnim.f0, camAnim.f1, e); camera.updateProjectionMatrix(); } if (camAnim.k >= 1) camAnim = null; moved = true; }
  else if (camera.fov > FOV + 0.5 && camera.position.distanceTo(controls.target) > 2.4) { inCockpit = false; camera.fov = Math.max(FOV, camera.fov - dt * 60); camera.updateProjectionMatrix(); moved = true; }      // aus dem Cockpit herausgezoomt: wieder der normale Bildwinkel
  controls.update();
  if (!E.fly && camera.position.y < GROUND + 0.06) camera.position.y = GROUND + 0.06;                    // nicht unter den Boden
  if (!S.mute && (moved || fl || dirty || lit || E.seq || E.fly)) { updateLabels(); drawShadow(); renderer.render(scene, camera); dirty = false; }
  syncRun(); drawCharts(); drawPanel();
}
function frame(now) { if (!loopOn) return; requestAnimationFrame(frame); const dt = clamp((now - lastT) / 1000, 0, 0.25); lastT = now; tick(dt); }
