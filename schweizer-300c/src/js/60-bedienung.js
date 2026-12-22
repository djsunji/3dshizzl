/* Schweizer 300C, Teil 60: Bedienung. Sichtbarkeit, Schnitt, Explosionsansicht, Schnellwahl, Teileliste, Lektionen, Beschriftungen,
   Antippen, Kamera (folgt dem fliegenden Helikopter), Strömungspunkte und die Schleife, die alles bewegt und zeichnet. */

/* ---------- Sichtbarkeit und Material ---------- */
function hiOf(m) {
  if (!m.isMeshStandardMaterial) return m;
  if (!m.userData.hi) { const h = m.clone(); h.emissive = lin(0xff9a00); h.emissiveIntensity = 0.42; h.clippingPlanes = m.clippingPlanes; h.userData = { isHi: true }; m.userData.hi = h; }
  return m.userData.hi;
}
const mapMat = (m, fn) => Array.isArray(m) ? m.map(fn) : fn(m);
const isGhost = p => p.ghost || ((p.id === 'crankcase' || p.id === 'frame') && S.explode > 0.02);
const EXKEEP = { frame: 1, 'cooling-fan': 1, 'lower-pulley': 1 };          // was beim auseinandergezogenen Motor stehen bleibt
function partShown(p) { if (S.explode > 0.02 && (p.exHide || (p.parent !== ENG && !EXKEEP[p.id]))) return false; return p.on; }
function paintPart(p) {
  const gh = isGhost(p), hi = S.sel === p && !gh;
  p.g.traverse(m => {
    if (!m.isMesh || m.userData.cap || m === flowMesh || partOf(m) !== p) return;
    if (m.userData.m0 === undefined) m.userData.m0 = m.material;
    m.material = gh ? mapMat(m.userData.m0, ghostOf) : hi ? mapMat(m.userData.m0, hiOf) : m.userData.m0;
  });
}
function applyVis() {
  parts.forEach(p => { p.g.visible = partShown(p); if (p.g.visible) paintPart(p); });
  const set = (list, o) => list.forEach(m => { m.transparent = o < 0.995 || m === MAT.decal2; m.opacity = o; m.depthWrite = o > 0.6 && m !== MAT.decal2; if (m.alphaTest) m.alphaTest = Math.max(0.01, 0.5 * o); });
  set(HULLSKINS.concat([MAT.boom, MAT.tankskin, MAT.decal2]), S.skin);
  PANES.forEach(m => { m.opacity = 0.3 * (0.25 + 0.75 * S.skin); m.alphaTest = m.opacity * 0.45; });
  const c = S.cut !== 'off', f = S.cut === 'full';
  cutPlanes();
  capMeshes.cyl.forEach(m => { m.visible = c && !isGhost(partOf(m)); }); capMeshes.kase.forEach(m => { m.visible = f && !isGhost(partOf(m)); });
  paintSky(false, S.skin); dirty = true; syncList();
}
/* Schnittebenen durch die Kurbelwellenachse: stehen in der Szene und werden mit dem Helikopter nachgeführt */
const _cn = new T.Vector3(), _co = new T.Vector3();
function cutPlanes() {
  if (S.cut !== 'off') { ENG.updateWorldMatrix(true, false); _co.setFromMatrixPosition(ENG.matrixWorld); _cn.set(0, -1, 0).transformDirection(ENG.matrixWorld); }
  if (S.cut !== 'off') { cutCyl.setFromNormalAndCoplanarPoint(_cn, _co); cutCyl.constant += 0.0006; } else { cutCyl.normal.set(0, -1, 0); cutCyl.constant = 1e3; }
  if (S.cut === 'full') cutCase.copy(cutCyl); else { cutCase.normal.set(0, -1, 0); cutCase.constant = 1e3; }
}
let exAnim = null;
function applyExplode() { EXP.forEach(n => n.o.position.copy(n.ex).multiplyScalar(S.explode)); }
// Lesson buttons «Pull it apart»: the parts fly far out, so the camera backs off and comes back when it is put together.
let exCam = null;
function explodeCam(e) {
  if (e > 0.3 && S.explode < 0.3) {
    lastCam = null; exCam = { p: camera.position.clone(), t: controls.target.clone() };
    flyTo(controls.target.clone().add(camera.position.clone().sub(controls.target).multiplyScalar(1 + 0.7 * e)), controls.target.clone(), 0.9);
  } else if (e < 0.3 && exCam) { flyTo(exCam.p, exCam.t, 0.9); exCam = null; }
}
function setExplode(e, smooth) {
  if (smooth && !TESTMODE && !REDUCED) exAnim = { from: S.explode, to: e, k: 0 }; else { exAnim = null; S.explode = e; applyExplode(); }
  applyVis(); syncView();
}

/* ---------- Einstellungen einer Lektion oder Schnellwahl ---------- */
function setRun(s) {
  if (s.run == null) return;
  const keep = { th: E.th, noteN: E.noteN + 1 }; Object.assign(E, newState(), keep, { govI: 0.1, oilT: 15 }); S.autoHold = false; S.slow = false;
  if (s.run === 'idle') warm(E, IDLE, false);
  if (s.run === 'full') { warm(E, 1, true); if (s.hover) Object.assign(E, { h: s.hover, hover: s.hover, tw: 1, coll: HOVC / (1 + groundGain(s.hover)), roll: -2, thr: 0.66, govI: 0.66, air: 0.63 }); else E.coll = s.coll || 0; }
  if (s.cyc) { E.cx = s.cyc[0]; E.cy = s.cyc[1]; }
  if (s.auto) { autoStart(E); S.autoHold = true; }                       // steht vor dem Motorausfall, bis der Knopf gedrückt wird
  for (let i = 0; i < 30 && !s.auto; i++) stepSim(E, 1 / 60); E.note = null; E.noteN++;
}
function applySet(s) {
  parts.forEach(p => { p.ghost = false; p.on = s.only ? s.only.indexOf(p.grp) >= 0 || (p.grp === 'airframe' && !s.frameOff) : true; });
  byId['rotor-disc'].on = byId.airflow.on = false;
  (s.show || []).forEach(id => { byId[id].on = true; }); (s.hide || []).forEach(id => { byId[id].on = false; }); (s.ghost || []).forEach(id => { byId[id].ghost = true; byId[id].on = true; });
  S.skin = s.skin == null ? 1 : s.skin; S.cut = s.cut || 'off'; S.hud = s.hud || false; S.lblIds = s.labels || []; S.quiet = s.quiet || null; S.motion = s.motion || 'real'; S.pause = REDUCED; S.doors = 'on';     // wer weniger Bewegung wünscht, startet die Animation selbst (Reiter Run, Motion)
  if (s.cyl != null) S.cyl = s.cyl; if (s.disc != null) S.disc = s.disc;
  setRun(s); moveHeli(); ROT.a = E.cy * 0.1; ROT.b = E.cx * 0.1; ROT.col = (1 + 12 * E.coll) * D2R;
  exAnim = null; exCam = null; S.explode = 0; applyExplode();
  if (S.hud) $('hint').classList.add('gone');
  applyVis(); syncView(); syncRun(true);
  if (s.cam) goCam(s.cam, s.wide);
}
const PRESETS = [
  { id: 'all', n: 'Helicopter', set: { cam: CAMS.home, wide: true } },
  { id: 'xray', n: 'See-through', set: { cam: CAMS.home, wide: true, skin: 0.1, ghost: ['fan-shroud', 'belt-cover', 'main-gearbox'] } },
  { id: 'head', n: 'Rotor head', set: { cam: CAMS.head, hide: HEADHIDE } },
  { id: 'drive', n: 'Drive train', set: { cam: [2.2, 3.1, -5.2, -1.5, 1.5, 0], wide: true, skin: 0.1, only: ['drive', 'rotor', 'tail'], show: ['cooling-fan', 'crankcase', 'cylinders', 'heads'], hide: ['belt-cover', 'fuselage'], ghost: ['main-gearbox', 'crankcase', 'cylinders', 'heads'] } },
  { id: 'engine', n: 'Engine', set: { cam: [-1.0, 1.15, -1.95, -0.05, 0.85, 0], hide: ['tanks', 'fuel-level', 'battery', 'belt-cover', 'doors', 'fan-shroud'] } },
  { id: 'cut', n: 'Cutaway', set: { cam: [0.62, 1.95, -0.62, 0.02, 0.8, 0], only: ENGONLY, frameOff: true, cut: 'full', run: 'idle', motion: 'slow', hud: 'cyl', hide: CUTHIDE } },
  { id: 'fuel', n: 'Fuel', set: { cam: [-2.0, 2.3, -3.1, -0.05, 1.15, 0], skin: 0.12, only: ['fuel', 'engine'], hide: ['tailboom'] } },
  { id: 'ctl', n: 'Controls', set: { cam: [3.0, 2.7, -4.0, -0.5, 1.45, 0], wide: true, skin: 0.1, only: ['ctl', 'rotor'], show: ['tail-rotor'] } },
  { id: 'elec', n: 'Electrics', set: { cam: [3.4, 2.4, -4.4, -0.9, 1.1, 0], wide: true, skin: 0.1, only: ['elec', 'ign', 'engine'] } }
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
  if (a === 'solo') { parts.forEach(q => { q.on = q.grp === p.grp || (q.grp === 'airframe' && p.grp !== 'inside'); q.ghost = false; }); if (S.skin > 0.5 && p.grp !== 'airframe') S.skin = 0.1; applyVis(); syncView(); renderInfo(); }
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
  // Lektionen «Schritt für Schritt» im gemeinsamen Rahmen (Dejan, 13.12.2026). Knöpfe: [Befehl, Name], wie im Rahmen.
  const items = LESSONS.map((L, i) => { if (L.g) return L; LES_IDX.push(i); return L; });
  LES = Rahmen.lessons({ el: '#lessons', items, key: 'schweizer-300c', open: k => lesson(LES_IDX[k]), act });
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
  setSeg('cutSeg', 'x', S.cut);
  if (document.activeElement !== $('exS')) $('exS').value = Math.round(S.explode * 100); $('exOut').textContent = Math.round(S.explode * 100) + ' %';
  $('lblBtn').checked = S.labels; $('flowBtn').checked = S.flows; $('gasBtn').checked = S.gas; $('doorBtn').checked = S.doors === 'open';
}
function buildView() {
  $('skin').addEventListener('input', e => { S.skin = +e.target.value / 100; applyVis(); syncView(); });
  $('cutSeg').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; S.cut = b.dataset.x;
    if (S.cut !== 'off') { ['fan-shroud', 'tanks', 'fuel-level', 'belt-cover'].concat(CUTHIDE).forEach(id => { byId[id].on = false; }); if (!S.hud) S.hud = 'cyl'; }
    applyVis(); syncView(); syncRun(true);
  });
  $('exS').addEventListener('input', e => setExplode(+e.target.value / 100, false));
  $('lblBtn').addEventListener('change', e => { S.labels = e.target.checked; dirty = true; }); $('flowBtn').addEventListener('change', e => { S.flows = e.target.checked; dirty = true; }); $('gasBtn').addEventListener('change', e => { S.gas = e.target.checked; dirty = true; });
  $('doorBtn').addEventListener('change', e => { S.doors = e.target.checked ? 'open' : 'on'; dirty = true; });
  $('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });
  $('howTo').innerHTML = [['Rotate', 'Drag with the mouse or with one finger.'], ['Zoom', 'Mouse wheel or pinch with two fingers.'], ['Pan', 'Right mouse button, or drag with two fingers.'], ['Select', 'Click or tap a part: its description appears under Parts.'], ['Zoom to a part', 'Double-click or double-tap it.'], ['Lessons', 'Each lesson sets up the model; the buttons inside a lesson operate it.'], ['Run', 'Start the engine, engage the rotor, hover, land and work every control.']].map(q => '<li><b>' + q[0] + '</b><span>' + q[1] + '</span></li>').join('');
  $('sysLegend').innerHTML = [['Fuel', SYS.fuel], ['Oil', SYS.oil], ['Air', SYS.air], ['Exhaust gas', SYS.exh], ['Electrical', SYS.elec], ['Left magneto', '#ff8f1f'], ['Right magneto', '#a6d936'], ['Control rods', SYS.pitot], ['Control cables', '#9aa7b5']].map(q => '<span><i style="--c:' + q[1] + '"></i>' + q[0] + '</span>').join('');
  if (TOUCH) $('ctlTxt').textContent = 'One finger rotates, two fingers zoom and pan. Double-tap a part to move the camera close to it.';
}
function syncInfo() {
  $('specs').innerHTML = [['190 hp', 'Lycoming HIO-360-D1A at 3200 RPM'], ['8.18 m', 'Main rotor diameter, 3 blades'], ['442 to 471', 'Rotor RPM with power'], ['390 to 504', 'Rotor RPM in autorotation'], ['930 kg', 'Maximum gross mass (2050 lb)'], ['499 kg', 'Typical empty mass (1100 lb)'], ['95 KIAS', 'VNE at sea level, doors on'], ['9.40 m', 'Length with turning rotors'], ['3', 'Seats, pilot in command on the left'], ['113 + 71 litres', 'Main tank + optional auxiliary tank']].map(q => '<li><b>' + q[0] + '</b><span>' + q[1] + '</span></li>').join('');
}

/* ---------- Beschriftungen: Schild neben dem Bauteil, mit Linie zum Ankerpunkt ---------- */
const lblEl = {}, _p = new T.Vector3(), ov = $('ov'), ovx = ov.getContext('2d');
function label(id) { if (!lblEl[id]) { const d = document.createElement('div'); d.className = 'lbl'; d.textContent = INFO[id].n; const g = GROUPS.filter(q => q.id === byId[id].grp)[0]; d.style.setProperty('--c', g.c); $('labels').appendChild(d); lblEl[id] = d; } return lblEl[id]; }
function updateLabels() {
  const w = stage.clientWidth, h = stage.clientHeight, want = {}, list = [], small = w < 520, off = small ? 46 : 78, lh = small ? 20 : 24;
  if (ov.width !== Math.round(w * DPR) || ov.height !== Math.round(h * DPR)) { ov.width = Math.round(w * DPR); ov.height = Math.round(h * DPR); }
  ovx.setTransform(DPR, 0, 0, DPR, 0, 0); ovx.clearRect(0, 0, w, h);
  if (S.labels && S.explode < 0.02) S.lblIds.slice(0, small ? 5 : 12).forEach(id => { want[id] = 1; }); if (S.sel) want[S.sel.id] = 1;
  for (const id in lblEl) if (!want[id]) lblEl[id].style.visibility = 'hidden';
  for (const id in want) {
    const p = byId[id], a = INFO[id].a, el = label(id);
    if (!p.g.visible || !a) { el.style.visibility = 'hidden'; continue; }
    if (typeof a === 'function') toWorld(_p.copy(a())); else p.parent.localToWorld(_p.set(a[0], a[1], a[2]));
    _p.project(camera);
    if (_p.z > 1 || _p.z < -1 || Math.abs(_p.x) > 1 || Math.abs(_p.y) > 1) { el.style.visibility = 'hidden'; continue; }
    const ax = (_p.x + 1) / 2 * w, ay = (1 - _p.y) / 2 * h, lw = el._w || (el._w = el.offsetWidth) || INFO[id].n.length * (small ? 6.3 : 7.4) + (small ? 26 : 32);
    let dx = ax - w / 2, dy = ay - h * 0.52; const dl = Math.hypot(dx, dy); if (dl < 8) { dx = 0; dy = -1; } else { dx /= dl; dy /= dl; }
    list.push({ el: el, ax: ax, ay: ay, x: ax + dx * off * 1.25 + (dx < 0 ? -lw : 0), y: ay + dy * off - lh / 2, w: lw, sel: S.sel === p });
  }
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
    const mat = Array.isArray(o.material) ? o.material[h.face ? h.face.materialIndex : 0] : o.material; if (!mat || PANES.indexOf(mat) >= 0) continue;
    if (mat.map && mat.map.hole && h.uv && mat.map.hole(h.uv)) continue;                     // durch ein Fenster getippt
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
let lastCam = null;                                                                      // letzte feste Ansicht, solange niemand selbst dreht; nach einer neuen Bildgrösse wird sie neu eingepasst
function goCam(c, wide) { lastCam = [c, wide]; exCam = null; const t = toWorld(V(c[3], c[4], c[5])), p = toWorld(V(c[0], c[1], c[2])), k = c[6] ? 1 : wide ? clamp(1.9 / camera.aspect, 1, 3) : clamp(1.25 / camera.aspect, 1, 2); p.sub(t).multiplyScalar(k).add(t); flyTo(p, t, undefined, c[6]); }
function goView(n) { if (CAMS[n]) goCam(CAMS[n], n !== 'engine' && n !== 'cockpit' && n !== 'head'); }
/* Die Kamera fliegt mit: im Cockpit dreht sie sich mit dem Helikopter, von aussen folgt sie nur seiner Position */
const _mo = new T.Matrix4(), _cab = new T.Vector3();
function moveHeli() {
  _mo.copy(root.matrixWorld).invert(); _cab.copy(camera.position).applyMatrix4(_mo); const inCab = Math.hypot(_cab.x - 0.5, _cab.y - 1.7, _cab.z) < 0.8;
  const d = poseHeli(); _mo.premultiply(root.matrixWorld);
  if (S.cut !== 'off') cutPlanes();
  if (!inCab && d.lengthSq() < 1e-12) return false;
  [camera.position, controls.target].concat(camAnim ? [camAnim.p0, camAnim.p1, camAnim.t0, camAnim.t1] : [], exCam ? [exCam.p, exCam.t] : []).forEach(v => { if (inCab) v.applyMatrix4(_mo); else v.add(d); });
  return true;
}
const _box = new T.Box3();
function focusPart(p) {
  lastCam = null;
  _box.makeEmpty(); p.g.updateWorldMatrix(true, true);
  p.g.traverse(m => { if (m.isMesh && !m.userData.cap && m !== flowMesh && m.geometry && !m.isSprite) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); _box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); } });
  if (_box.isEmpty()) return;
  const c = _box.getCenter(V(0, 0, 0)), r = Math.max(_box.getSize(V(0, 0, 0)).length() * 0.5, 0.06), dir = camera.position.clone().sub(controls.target).normalize();
  if (dir.y < 0.15) { dir.y = 0.3; dir.normalize(); }
  flyTo(c.clone().addScaledVector(dir, r / Math.tan(FOV * D2R / 2) * 1.25 / Math.min(1, camera.aspect)), c, 0.8);
}
controls.addEventListener('change', () => { dirty = true; });
controls.addEventListener('start', () => { lastCam = null; });

/* ---------- Strömungspunkte: ein Körper mit vielen Kopien ---------- */
const _m4 = new T.Matrix4(), _v3 = new T.Vector3(), _z4 = new T.Matrix4().makeScale(0, 0, 0);
function buildFlows() {
  /* Wege der Motorteile sind im Motorsystem gezeichnet: ins Rumpfsystem umrechnen, in dem die Punkte liegen */
  root.updateMatrixWorld(true); const mE = new T.Matrix4().copy(root.matrixWorld).invert().multiply(ENG.matrixWorld);
  FLOWS.forEach(f => { if (f.part && f.part.parent === ENG) f.path = mkPath(f.path.P.map(p => p.clone().applyMatrix4(mE))); });
  let n = 0; FLOWS.forEach(f => { f.i0 = n; n += f.n; f.act = null; });
  flowMesh = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial({ toneMapped: false }), n);
  flowMesh.instanceMatrix.setUsage(T.DynamicDrawUsage); flowMesh.frustumCulled = false; flowMesh.raycast = function () {}; flowMesh.renderOrder = 3;
  const c = new T.Color(); FLOWS.forEach(f => { c.set(f.col).convertSRGBToLinear(); for (let i = 0; i < f.n; i++) { flowMesh.setColorAt(f.i0 + i, c); flowMesh.setMatrixAt(f.i0 + i, _z4); } });
  root.add(flowMesh);
}
function updateFlows(dt) {
  let any = false, ch = false;
  const big = clamp(camera.position.distanceTo(controls.target) / 2.6, 1, 1.9);        // aus der Ferne grössere Punkte
  for (let k = 0; k < FLOWS.length; k++) {
    const f = FLOWS[k], p = f.part, on = S.flows && S.explode < 0.02 && (!p || (p.g.visible && !(S.quiet && S.quiet.indexOf(p.id) >= 0))) && (!f.on || f.on());
    if (!on) { if (f.act !== false) { for (let i = 0; i < f.n; i++) flowMesh.setMatrixAt(f.i0 + i, _z4); f.act = false; ch = true; } continue; }
    const r = f.rate ? f.rate() : 1; f.ph = mod(f.ph + f.v * r * dt / f.path.len, 1);
    for (let i = 0; i < f.n; i++) { f.path.at((f.ph + i / f.n) % 1, _v3); _m4.makeScale(f.size * (f.fix ? 1 : big), f.size * (f.fix ? 1 : big), f.size * (f.fix ? 1 : big)).setPosition(_v3); flowMesh.setMatrixAt(f.i0 + i, _m4); }
    f.act = true; any = true; ch = true;
  }
  if (ch) flowMesh.instanceMatrix.needsUpdate = true;
  return any;
}

/* ---------- Schleife ---------- */
let simAcc = 0, tAnim = 0, lastTh = -1, lastT = 0, running = true;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const was = camera.aspect; camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; if (lastCam && Math.abs(was / camera.aspect - 1) > 0.02) goCam(lastCam[0], lastCam[1]); }
function tick(dt) {
  tAnim += dt; simAcc += S.autoHold ? 0 : Math.min(dt, 0.25) * (S.slow && E.auto ? 0.3 : 1);                       // auch bei wenigen Bildern je Sekunde läuft die Simulation in Echtzeit
  let n = 0; while (simAcc >= 1 / 60 && n++ < 16) { stepSim(E, 1 / 60); simAcc -= 1 / 60; }
  /* Drehung im Bild, in Umdrehungen: stark verlangsamt, aber Motor und Rotor im echten Verhältnis zueinander */
  let eng = 0, rot = 0, moved = false;
  if (S.motion === 'hand') { eng = (S.dth || 0) / 360; S.dth = 0; rot = E.locked || E.clutch > 0.9 ? eng / H3.ratio : 0; }
  else if (!S.pause) { const k = (S.motion === 'slow' ? (S.hud === 'cyl' || S.cut !== 'off' ? 0.085 / Math.max(E.ne, 0.1) : 0.75) : 7.5 * (S.slow && E.auto ? 0.4 : 1)); eng = k * E.ne * dt; rot = k * E.nr / H3.ratio * dt; }
  if (eng) E.th = mod(E.th + eng * 360, 720);
  if (E.th !== lastTh) { setCrank(E.th); lastTh = E.th; moved = true; }
  if (eng || rot) turnDrive(eng * TAU, rot * TAU);
  const magL = E.key === 'L' || E.key === 'BOTH' || E.key === 'START', magR = E.key === 'R' || E.key === 'BOTH' || E.key === 'START';
  setGas(E.th, E.running ? clamp(0.25 + E.ind, 0, 1) : 0, magL, magR, S.gas, E.rpm > 20 || S.motion === 'hand');
  if (E.starter) { startSpin.rotation.x -= dt * 25; moved = true; }
  const lit = setLights(tAnim);
  if (updateRunVisuals(dt, rot * TAU)) moved = true;
  if (moveHeli()) moved = true;
  const fl = updateFlows(dt);
  if (exAnim) { exAnim.k = Math.min(1, exAnim.k + dt / 0.9); S.explode = lerp(exAnim.from, exAnim.to, sstep(0, 1, exAnim.k)); applyExplode(); if (exAnim.k >= 1) { exAnim = null; applyVis(); } syncView(); moved = true; }
  if (camAnim) { camAnim.k = Math.min(1, camAnim.k + dt / camAnim.dur); const e = sstep(0, 1, camAnim.k); camera.position.lerpVectors(camAnim.p0, camAnim.p1, e); controls.target.lerpVectors(camAnim.t0, camAnim.t1, e); if (camAnim.f0 !== camAnim.f1) { camera.fov = lerp(camAnim.f0, camAnim.f1, e); camera.updateProjectionMatrix(); } if (camAnim.k >= 1) camAnim = null; moved = true; }
  else if (camera.fov > FOV + 0.5 && camera.position.distanceTo(controls.target) > 1.6) { camera.fov = Math.max(FOV, camera.fov - dt * 60); camera.updateProjectionMatrix(); moved = true; }      // aus dem Cockpit herausgezoomt: wieder der normale Bildwinkel
  controls.update();
  if (camera.position.y < GROUND + 0.06) camera.position.y = GROUND + 0.06;                    // nicht unter den Boden
  const blink = E.bus && E.sw.bcn;
  if (moved || fl || dirty || blink || lit || E.rpm > 1 || E.seq) { updateLabels(); renderer.render(scene, camera); dirty = false; }
  syncRun(); drawCharts(); drawPanel();
}
function frame(now) { if (!running) return; requestAnimationFrame(frame); const dt = clamp((now - lastT) / 1000, 0, 0.25); lastT = now; tick(dt); }
