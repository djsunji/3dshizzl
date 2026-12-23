/* Junkers Ju 52/3m, Teil 60: Bedienung. Sichtbarkeit, Schnitt, Explosionsansicht, Schnellwahl, Teileliste, Lektionen, Beschriftungen,
   Antippen, Kamera, Kopien des mittleren Motors für die Flügel, Strömungspunkte und die Schleife, die alles bewegt und zeichnet. */

/* ---------- Sichtbarkeit und Material ---------- */
function hiOf(m) {
  if (!m.isMeshStandardMaterial) return m;
  if (!m.userData.hi) { const h = m.clone(); h.emissive = lin(0xff9a00); h.emissiveIntensity = 0.42; h.clippingPlanes = m.clippingPlanes; h.userData = { isHi: true }; m.userData.hi = h; }
  return m.userData.hi;
}
const mapMat = (m, fn) => Array.isArray(m) ? m.map(fn) : fn(m);
const isGhost = p => p.ghost || (p.id === 'crankcase' && S.explode > 0.02);
/* Leitungen in Zelle und Flügel: hinter fester Haut nicht zeigen, sonst liegen sie frei in der Kabine */
const BEHIND = {}; ['frames', 'spars', 'wing-ribs', 'wing-joints', 'fuel-cells', 'fuel-lines', 'fire-cocks', 'flap-drive', 'stabiliser-screw', 'control-rods', 'engine-controls', 'air-bottle'].forEach(k => { BEHIND[k] = 1; });
function partShown(p) { if (BEHIND[p.id] && S.skin > 0.97 && byId.fuselage.on && !byId.fuselage.ghost && S.explode < 0.02 && S.sel !== p) return false; if (S.explode > 0.02 && (p.exHide || p.parent !== ENG)) return false; return p.on; }
/* Die Flügelmotoren sind Kopien des mittleren Motors: gleiche Körper, nicht gespiegelt, denn alle drei drehen gleich herum. Nur aussen; Schnitt und Explosionsansicht zeigen den mittleren Motor. */
const NOTWIN = { 'townend-ring': 1 };
function twinOf(o) {
  let c; if (o.isMesh) { c = new T.Mesh(o.geometry, o.material); c.renderOrder = o.renderOrder; c.visible = o.visible; } else c = new T.Group();
  c.position.copy(o.position); c.quaternion.copy(o.quaternion); c.scale.copy(o.scale);
  o.children.forEach(k => { if (k.isSprite || k.userData.cap || k.userData.part || !(k.isMesh || k.isGroup)) return; c.add(twinOf(k)); }); return c;
}
/* Die Kopien bewegen sich nicht einzeln: alle Körper eines Teils kommen in eine Gruppe und werden zusammengefasst */
function flat(g) { g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), l = []; g.traverse(m => { if (m.isMesh) l.push(m); }); l.forEach(m => { m.matrixWorld.clone().premultiply(inv).decompose(m.position, m.quaternion, m.scale); }); g.clear(); l.forEach(m => { m.clear(); g.add(m); }); fuse(g); return g; }
function buildTwin() { parts.forEach(p => { p.twins = []; let f = null; if (p.parent !== ENG || p.grp === 'inside' && p.id !== 'pushrods' || NOTWIN[p.id]) return; TWINS.forEach(t => { let g; if (!f) g = f = flat(twinOf(p.g)); else { g = new T.Group(); g.position.copy(f.position); g.quaternion.copy(f.quaternion); g.scale.copy(f.scale); f.children.forEach(m => { const c = new T.Mesh(m.geometry, m.material); c.position.copy(m.position); c.quaternion.copy(m.quaternion); c.scale.copy(m.scale); c.renderOrder = m.renderOrder; c.visible = m.visible; g.add(c); }); } g.userData.part = p; p.twins.push(g); t.add(g); }); }); }
function paintPart(p) {
  const gh = isGhost(p), hi = S.sel === p && !gh;
  [p.g].concat(p.twins).forEach(g => { if (g) g.traverse(m => {
    if (!m.isMesh || m.userData.cap || m === flowMesh || partOf(m) !== p) return;
    if (m.userData.m0 === undefined) m.userData.m0 = m.material;
    m.material = gh ? mapMat(m.userData.m0, ghostOf) : hi ? mapMat(m.userData.m0, hiOf) : m.userData.m0;
  }); });
}
const HULL = SKINS.concat(COWLS, SKIN, [MAT.lining, MAT.wall, MAT.curtain, MAT.floor, MAT.frame]), PANES = [MAT.glass];
function applyVis() {
  parts.forEach(p => { p.g.visible = partShown(p); p.twins.forEach(t => { t.visible = p.g.visible; }); if (p.g.visible) paintPart(p); }); TWINS.forEach(t => { t.visible = S.explode < 0.02 && S.cut === 'off' && !S.solo; }); pNaca.g.visible = pNaca.on && TWINS[0].visible; crankFront.visible = S.cut === 'off'; props.forEach((q, i) => { if (i !== 1) q.spin.forEach(g => { g.parent.visible = TWINS[0].visible; }); });
  HULL.forEach(m => { const o = S.skin, tr = o < 0.995; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = o; m.depthWrite = o > 0.6; if (m.userData.at) m.alphaTest = m.userData.at * Math.min(1, o); });
  MAT.reg.visible = S.skin > 0.97; PANES.forEach(m => { m.opacity = 0.26 * (0.25 + 0.75 * S.skin); });
  const c = S.cut !== 'off', f = S.cut === 'full';
  cutPlanes();
  capMeshes.cyl.forEach(m => { m.visible = c && !isGhost(partOf(m)); }); capMeshes.kase.forEach(m => { m.visible = f && !isGhost(partOf(m)); });
  paintSky(false, S.skin); needShadow(); dirty = true; syncList();
}
/* Schnittebenen durch die Kurbelwellenachse: stehen in der Szene und werden mit dem Flugzeug nachgeführt */
const _cn = new T.Vector3(), _co = new T.Vector3();
function cutPlanes() {
  if (S.cut !== 'off') { ENG.updateWorldMatrix(true, false); _co.setFromMatrixPosition(ENG.matrixWorld); _cn.set(-1, 0, 0).transformDirection(ENG.matrixWorld); }
  if (S.cut !== 'off') { cutCyl.setFromNormalAndCoplanarPoint(_cn, _co); cutCyl.constant += 0.0006; } else { cutCyl.normal.set(-1, 0, 0); cutCyl.constant = 1e3; }
  if (S.cut === 'full') cutCase.copy(cutCyl); else { cutCase.normal.set(-1, 0, 0); cutCase.constant = 1e3; }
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
  const keep = { th: E.th, noteN: E.noteN + 1 }; Object.assign(E, newState(), keep); S.altT = null; const o = s.run;
  if (o === 'idle') warmGround(E); else if (o === 'to' || o === 'ld' || (o && o.go)) startRun(E, o.go || o, o); else if (typeof o === 'object') warmFlight(E, o); else settle(E, 0.5);
  if (o && o.load && !E.fly) setLoad(E, o.load); if (o && o.hold0) E.run.hold = true; if (o && o.set) Object.assign(E, o.set); E.note = null; E.noteN++;
}
function applySet(s) {
  fgList = [];
  parts.forEach(p => { p.ghost = false; p.on = s.only ? s.only.indexOf(p.grp) >= 0 || (p.grp === 'airframe' && !s.frameOff) : true; });
  OVERLAY.forEach(id => { byId[id].on = false; }); S.lift = !!s.lift; S.puddle = !!s.puddle; S.solo = !!s.frameOff;
  (s.show || []).forEach(id => { byId[id].on = true; }); (s.hide || []).forEach(id => { byId[id].on = false; }); (s.ghost || []).forEach(id => { byId[id].ghost = true; byId[id].on = true; });
  S.onSet = {}; parts.forEach(p => { S.onSet[p.id] = p.on; });
  S.skin = s.skin == null ? 1 : s.skin; S.cut = s.cut || 'off'; S.hud = s.hud || false; S.lblIds = s.labels || []; S.quiet = s.quiet || null; S.motion = s.motion || 'real'; S.pause = REDUCED;     // wer weniger Bewegung wünscht, startet die Animation selbst (Reiter Run, Motion)
  if (s.cyl != null) S.cyl = s.cyl;
  if (s.run != null) S.runSet = s.run; setRun(s); moveAircraft();
  exAnim = null; exCam = null; S.explode = 0; applyExplode();
  setWorld(E); if (S.hud) $('hint').classList.add('gone');
  applyVis(); syncView(); syncRun(true);
  if (s.cam) goCam(s.cam, s.wide);
}
const PRESETS = [
  { id: 'all', n: 'Aircraft', set: { cam: CAMS.home, wide: true } },
  { id: 'xray', n: 'See-through', set: { cam: CAMS.home, wide: true, skin: 0.1 } },
  { id: 'struct', n: 'Structure', set: { cam: CAMS.home, wide: true, skin: 0.08, only: ['struct'] } },
  { id: 'engine', n: 'Engine', set: { cam: CAMS.engine, hide: COWLOFF } },
  { id: 'cut', n: 'Cutaway', set: { cam: CAMS.star, only: ['engine', 'inside', 'ign', 'oil', 'air'], frameOff: true, cut: 'full', run: 'idle', motion: 'slow', hud: 'cyl', hide: CUTHIDE.concat(COWLOFF) } },
  { id: 'fuel', n: 'Fuel', set: { cam: CAMS.wingtop, wide: true, skin: 0.08, only: ['fuel', 'engine'] } },
  { id: 'ctl', n: 'Controls', set: { cam: [-16, 9, -17, -4, 2.2, 0], wide: true, skin: 0.1, only: ['ctl'] } },
  { id: 'gear', n: 'Gear', set: { cam: [8, 2.4, -7.5, 0.4, 1.3, 0], wide: true, only: ['gear'], skin: 0.12 } },
  { id: 'cabin', n: 'Cabin', set: { cam: CAMS.cabin, only: ['cabin'] } }
];
function runPreset(id) { const p = PRESETS.filter(q => q.id === id)[0]; if (!p) return; applySet(Object.assign({ hud: false }, p.set)); $('presets').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === id ? 'true' : 'false')); }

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
  if (p !== S.sel) clearSight();
  const old = S.sel; S.sel = p || null; [old, p].forEach(q => { if (q && BEHIND[q.id]) { q.g.visible = partShown(q); q.twins.forEach(t => { t.visible = q.g.visible; }); } });
  if (old && old.g.visible) paintPart(old); if (p && p.g.visible) paintPart(p);
  renderInfo(); syncList(); dirty = true;
  if (p && !fromList) { Rahmen.show('parts', true); const s = document.querySelector('.ar-panel[data-panel=parts]'); if (s && !matchMedia('(max-width:820px)').matches) s.scrollTop = 0; }
}

/* ---------- Lektionen ---------- */
const LES_IDX = [];     // Lektion k (ohne Kapitel) → Index in LESSONS
let LES = null;
function buildLessons() {
  // Lektionen «Schritt für Schritt» im gemeinsamen Rahmen (Dejan, 13.12.2026).
  const items = LESSONS.map((L, i) => { if (L.g) return L; LES_IDX.push(i); return L; });
  LES = Rahmen.lessons({ el: '#lessons', items, key: 'ju-52', open: k => lesson(LES_IDX[k]), act });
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
  $('lblBtn').checked = S.labels; $('flowBtn').checked = S.flows; $('gasBtn').checked = S.gas; $('doorBtn').checked = E.doors;
}
function buildView() {
  $('skin').addEventListener('input', e => { S.skin = +e.target.value / 100; applyVis(); syncView(); });
  $('cutSeg').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; S.cut = b.dataset.x;
    if (S.cut !== 'off') { COWLOFF.concat(CUTHIDE).forEach(id => { byId[id].on = false; }); if (!S.hud) S.hud = 'cyl'; }
    applyVis(); syncView(); syncRun(true); if (S.cut !== 'off') goCam(CAMS.star);
  });
  $('exS').addEventListener('input', e => { const v = +e.target.value / 100; if (v > 0.02 && S.explode <= 0.02) goCam([8.6, 4.4, -3.6, 4.55, 3.1, 0]); setExplode(v, false); });
  $('lblBtn').addEventListener('change', e => { S.labels = e.target.checked; dirty = true; }); $('flowBtn').addEventListener('change', e => { S.flows = e.target.checked; dirty = true; }); $('gasBtn').addEventListener('change', e => { S.gas = e.target.checked; dirty = true; });
  $('doorBtn').addEventListener('change', e => { if (E.fly || E.run) { e.target.checked = false; say(E, 'needground'); } else E.doors = e.target.checked; dirty = true; });
  $('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });
  $('howTo').innerHTML = [['Rotate', 'Drag with the mouse or with one finger.'], ['Zoom', 'Mouse wheel or pinch with two fingers.'], ['Pan', 'Right mouse button, or drag with two fingers.'], ['Select', 'Click or tap a part: its description appears under Parts.'], ['Zoom to a part', 'Double-click or double-tap it.'], ['Lessons', 'Each lesson sets up the model; the buttons inside a lesson operate it.'], ['Run', 'Start the three engines, take off, fly, fail an engine, land.']].map(q => '<li><b>' + q[0] + '</b><span>' + q[1] + '</span></li>').join('');
  $('sysLegend').innerHTML = [['Fuel', SYS.fuel], ['Oil', SYS.oil], ['Air and mixture', SYS.air], ['Exhaust gas', SYS.exh], ['Electrical', SYS.elec], ['Compressed air', SYS.pneu], ['Pitot pressure', SYS.pitot], ['Static pressure', SYS.stat], ['Magneto 1', '#ff8f1f'], ['Magneto 2', '#a6d936']].map(q => '<span><i style="--c:' + q[1] + '"></i>' + q[0] + '</span>').join('');
  if (TOUCH) $('ctlTxt').textContent = 'One finger rotates, two fingers zoom and pan. Double-tap a part to move the camera close to it.';
}
function syncInfo() {
  $('specs').innerHTML = [['3 × 725 PS', 'BMW 132 A3 radial engines, take-off power for 1 minute at 2050 RPM'], ['660 PS', 'Rated power up to 900 m'], ['10 500 kg', 'Maximum take-off mass'], ['29.25 m', 'Span'], ['18.90 m', 'Length'], ['6.10 m', 'Height'], ['110.5 m²', 'Wing area'], ['7.75', 'Aspect ratio'], ['2450 litres', 'Fuel in 14 wing cells'], ['17', 'Passengers in this layout'], ['3', 'Crew: two pilots and a flight engineer'], ['271 km/h', 'Maximum level speed at 1000 m'], ['107 km/h', 'Stall speed, flaps up, 9200 kg, engines at 1750 RPM'], ['3.55 m/s', 'Climb at 1000 m, measured in 1939'], ['1.650 to 2.060 m', 'Centre of gravity range behind the leading edge datum'], ['1939', 'Year of the acceptance flights used for the numbers']].map(q => '<li><b>' + q[0] + '</b><span>' + q[1] + '</span></li>').join('');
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
/* weite Ansichten stehen in der Welt, damit man Querlage und Längsneigung sieht; nahe drehen sich mit dem Flugzeug */
let lastCam = null;                                                                      // letzte feste Ansicht, solange niemand selbst dreht; nach einer neuen Bildgrösse wird sie neu eingepasst
function goCam(c, wide) { lastCam = [c, wide]; exCam = null; const w = v => wide ? v : toWorld(v), t = w(V(c[3], c[4], c[5])), p = w(V(c[0], c[1], c[2])), k = c[6] ? 1 : wide ? clamp(1.6 / camera.aspect, 1, 2.8) : clamp(1.25 / camera.aspect, 1, 2); p.sub(t).multiplyScalar(k).add(t); flyTo(p, t, undefined, c[6]); }
function goView(n) { if (['engine', 'star', 'cam', 'rear'].indexOf(n) < 0) wholeAgain(); if (CAMS[n]) goCam(CAMS[n], WIDECAM[n]); }
/* Im Cockpit dreht sich die Kamera mit dem Flugzeug, von aussen nicht */
const _lq = new T.Quaternion(), _mo = new T.Matrix4(), _cab = new T.Vector3();
function moveAircraft() {
  _mo.copy(root.matrixWorld).invert(); _cab.copy(camera.position).applyMatrix4(_mo); const inCab = _cab.x > -5 && _cab.x < 3.3 && Math.abs(_cab.z) < 0.86 && _cab.y > 2.2 && _cab.y < 4.5;
  const d = poseAircraft(); _mo.premultiply(root.matrixWorld);
  if (S.cut !== 'off') cutPlanes();
  if (!inCab && d.lengthSq() < 1e-12 && root.quaternion.angleTo(_lq) < 1e-6) return false; _lq.copy(root.quaternion); needShadow();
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
  const eye = c.clone().addScaledVector(dir, r / Math.tan(FOV * D2R / 2) * 1.25 / Math.min(1, camera.aspect)); freeSight(p, eye); flyTo(eye, c, 0.8);
}
/* Was den Blick auf das Teil versperrt, wird durchsichtig. Geprüft an einigen Punkten des Teils; ist ein Drittel davon schon zu sehen, bleibt alles, wie es ist. */
let fgList = [];
function clearSight() { if (!fgList.length) return; fgList.forEach(q => { q.ghost = false; }); fgList = []; applyVis(); }
function freeSight(p, eye) {
  clearSight(); const pts = [], block = new Set(); let seen = 0; const ms = []; p.g.traverse(m => { if (m.isMesh && !m.isInstancedMesh && !m.userData.cap && m !== flowMesh && partOf(m) === p) ms.push(m); });
  for (let i = 0; i < 9 && ms.length; i++) { const m = ms[Math.floor(i * ms.length / 9)], a = m.geometry.attributes.position; pts.push(new T.Vector3().fromBufferAttribute(a, Math.floor((i * 0.618 % 1) * a.count)).applyMatrix4(m.matrixWorld)); }
  pts.forEach(q => {
    const d = q.clone().sub(eye), l = d.length(); ray.set(eye, d.normalize()); let free = true;
    for (const h of ray.intersectObject(root, true)) {
      const o = h.object; if (h.distance > l - 0.004) break; if (!o.isMesh || o.userData.cap || o === flowMesh || !shownDeep(o)) continue; const b = partOf(o); if (b === p) break; if (!b || isGhost(b)) continue;
      const mat = Array.isArray(o.material) ? o.material[0] : o.material; if (PANES.indexOf(mat) >= 0 || mat.transparent && mat.opacity < 0.5 || mat.map && mat.map.hole && h.uv && skinHole(mat.map, h.uv)) continue; free = false; block.add(b);
    }
    if (free) seen++;
  });
  if (seen * 3 >= pts.length) return; block.forEach(b => { b.ghost = true; fgList.push(b); }); applyVis();
}
controls.addEventListener('change', () => { dirty = true; });
controls.addEventListener('start', () => { lastCam = null; });

/* ---------- Strömungspunkte: ein Körper mit vielen Kopien ---------- */
const _m4 = new T.Matrix4(), _v3 = new T.Vector3(), _z4 = new T.Matrix4().makeScale(0, 0, 0);
function buildFlows() {
  /* Wege der Motorteile sind im Motorsystem gezeichnet: ins Rumpfsystem umrechnen, in dem die Punkte liegen, und für die Flügelmotoren wiederholen */
  root.updateMatrixWorld(true); const inv = new T.Matrix4().copy(root.matrixWorld).invert(), mm = ENGS.map(e => inv.clone().multiply(e.matrixWorld));
  FLOWS.slice().forEach(f => { f.eng = 1; if (!f.part || f.part.parent !== ENG) return; const P = f.path.P.map(p => p.clone()), to = i => mkPath(P.map(p => p.clone().applyMatrix4(mm[i]))); f.path = to(1); f.own = true; if (f.part.twins.length) [0, 2].forEach(i => FLOWS.push(Object.assign({}, f, { path: to(i), eng: i, ph: Math.random() }))); });
  let n = 0; FLOWS.forEach(f => { f.i0 = n; n += f.n; f.act = null; });
  flowMesh = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial({ toneMapped: false }), n);
  flowMesh.instanceMatrix.setUsage(T.DynamicDrawUsage); flowMesh.frustumCulled = false; flowMesh.raycast = function () {}; flowMesh.renderOrder = 3;
  const c = new T.Color(); FLOWS.forEach(f => { c.set(f.col).convertSRGBToLinear(); for (let i = 0; i < f.n; i++) { flowMesh.setColorAt(f.i0 + i, c); flowMesh.setMatrixAt(f.i0 + i, _z4); } });
  root.add(flowMesh);
}
const HIDDENFLOW = { oil: 1, fuel: 1, gear: 1, inside: 1 };
function updateFlows(dt) {
  let any = false, ch = false; const hid = S.skin > 0.97 && byId['nose-section'].on && !byId['nose-section'].ghost;          // hinter geschlossener Haube keine Punkte
  const big = clamp(camera.position.distanceTo(controls.target) / 5, 1, 2.4);        // aus der Ferne grössere Punkte
  for (let k = 0; k < FLOWS.length; k++) {
    const f = FLOWS[k], p = f.part, on = S.flows && S.explode < 0.02 && !(hid && p && HIDDENFLOW[p.grp]) && (!p || (p.g.visible && !(S.quiet && S.quiet.indexOf(p.id) >= 0))) && (f.eng === 1 || TWINS[0].visible) && (!f.on || f.on(E.e[f.eng]));
    if (!on) { if (f.act !== false) { for (let i = 0; i < f.n; i++) flowMesh.setMatrixAt(f.i0 + i, _z4); f.act = false; ch = true; } continue; }
    const r = f.rate ? f.rate(E.e[f.eng]) : 1; f.ph = mod(f.ph + f.v * r * dt / f.path.len, 1);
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
  tAnim += dt; simAcc += Math.min(dt, 0.25);                                                      // auch bei wenigen Bildern je Sekunde läuft die Simulation in Echtzeit
  if (S.altT != null) { const d = S.altT - E.alt, v = Math.max(260, Math.abs(d) * 1.6) * Math.min(dt, 0.25); E.alt = Math.abs(d) <= v ? S.altT : E.alt + Math.sign(d) * v; E.e.forEach(e => { e.mix = mixBest(atm(E.alt).sig); }); if (E.alt === S.altT) S.altT = null; }          // Höhenwahl: das Modell wechselt die Höhe im Zeitraffer
  let n = 0; while (simAcc >= 1 / 60 && n++ < 16) { if (!(E.run && E.run.hold)) stepSim(E, 1 / 60); simAcc -= 1 / 60; }
  /* Drehung im Bild, in Umdrehungen: stark verlangsamt. Der Propeller sitzt direkt auf der Kurbelwelle. */
  const rot = [0, 0, 0]; let moved = false;
  if (S.motion === 'hand') { rot.fill((S.dth || 0) / 360); S.dth = 0; }
  else if (!S.pause) E.e.forEach((e, i) => { const u = e.rpm / RPM_MAX, k = S.motion === 'slow' ? (S.hud === 'cyl' || S.cut !== 'off' ? (e.rpm > 20 ? 0.085 : 0) : 0.4 * u) : 5.5 * u; rot[i] = k * dt; });
  if (rot[1]) E.th = mod(E.th + rot[1] * 360, 5760);                                        // acht Umdrehungen: danach steht auch die Nockentrommel wieder gleich
  if (E.th !== lastTh) { setCrank(E.th); lastTh = E.th; moved = true; }
  const e0 = E.e[1]; setGas(E.th, e0.running ? clamp(0.25 + e0.ps / 700, 0, 1) : 0, e0.mag !== 'OFF' && e0.mag !== '2', e0.mag !== 'OFF' && e0.mag !== '1', S.gas, e0.rpm > 20 || S.motion === 'hand');
  if (e0.fly > 0.01 && !S.pause) { starterFly.rotation.x += dt * 26 * e0.fly; moved = true; }
  const lit = setLights(tAnim);
  if (updateRunVisuals(dt, rot.map(v => v * TAU), !S.pause)) moved = true;
  if (moveAircraft()) moved = true;
  if (setWorld(E)) moved = true;
  const fl = updateFlows(dt);
  if (exAnim) { exAnim.k = Math.min(1, exAnim.k + dt / 0.9); S.explode = lerp(exAnim.from, exAnim.to, sstep(0, 1, exAnim.k)); applyExplode(); if (exAnim.k >= 1) { exAnim = null; applyVis(); } syncView(); moved = true; }
  if (camAnim) { camAnim.k = Math.min(1, camAnim.k + dt / camAnim.dur); const e = sstep(0, 1, camAnim.k); camera.position.lerpVectors(camAnim.p0, camAnim.p1, e); controls.target.lerpVectors(camAnim.t0, camAnim.t1, e); if (camAnim.f0 !== camAnim.f1) { camera.fov = lerp(camAnim.f0, camAnim.f1, e); camera.updateProjectionMatrix(); } if (camAnim.k >= 1) camAnim = null; moved = true; }
  else if (camera.fov > FOV + 0.5 && camera.position.distanceTo(controls.target) > 4) { camera.fov = Math.max(FOV, camera.fov - dt * 60); camera.updateProjectionMatrix(); moved = true; }      // aus dem Cockpit herausgezoomt: wieder der normale Bildwinkel
  controls.update();
  { const g0 = E.fly ? -1e9 : E.run ? -E.hgt : 0; if (camera.position.y < g0 + 0.08) camera.position.y = g0 + 0.08; }                    // nicht unter den Boden
  if (moved || fl || dirty || lit || E.seq) { updateLabels(); renderer.render(scene, camera); dirty = false; }
  syncRun(); drawCharts(); drawPanel();
}
function frame(now) { if (!running) return; requestAnimationFrame(frame); const dt = clamp((now - lastT) / 1000, 0, 0.25); lastT = now; tick(dt); }
