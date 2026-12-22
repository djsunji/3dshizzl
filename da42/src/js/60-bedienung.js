/* Diamond DA42, Teil 60: Bedienung. Sichtbarkeit, Schnellwahl, Teileliste, Lektionen, Beschriftungen, Antippen, Kamera,
   Strömungspunkte und die Schleife, die alles bewegt und zeichnet. */
const SHELL = ['fuselage', 'canopy', 'rear-door', 'wings', 'winglets', 'nacelles', 'stabilizer', 'fin', 'ventral-fin', 'seats', 'floor'];             // fehlen bei «Skin off»

/* ---------- Sichtbarkeit und Material ---------- */
function hiOf(m) {
  if (!m.isMeshStandardMaterial) return m;
  if (!m.userData.hi) { const h = m.clone(); h.emissive = lin(0xff9a00); h.emissiveIntensity = 0.42; h.userData = { isHi: true }; m.userData.hi = h; }
  return m.userData.hi;
}
const mapMat = (m, fn) => Array.isArray(m) ? m.map(fn) : fn(m);
const isGhost = p => p.ghost;
function partShown(p) { return p.on && !(S.cowl === 'off' && SHELL.indexOf(p.id) >= 0) && !(S.cowl === 'on' && under(p) && S.sel !== p); }
function paintPart(p) {
  const gh = isGhost(p), hi = S.sel === p && !gh;
  p.g.traverse(m => {
    if (!m.isMesh || m === flowMesh || partOf(m) !== p || m === ICE.film || m.material === ICE.film || BLURS.indexOf(m) >= 0) return;
    if (m.userData.m0 === undefined) m.userData.m0 = m.material;
    m.material = gh ? mapMat(m.userData.m0, ghostOf) : hi ? mapMat(m.userData.m0, hiOf) : m.userData.m0;
  });
}
function applyVis() {
  parts.forEach(p => { p.g.visible = partShown(p); if (p.g.visible) paintPart(p); });
  const o = S.skin, set = m => { m.transparent = o < 0.995; m.opacity = o; m.depthWrite = o > 0.6; if (m.map) m.alphaTest = 0.5 * o; };
  SKINS.concat(COWLS, S.ctl ? [] : CTLS).forEach(m => { set(m); if (m.userData.hi) set(m.userData.hi); }); if (S.ctl) CTLS.forEach(m => { m.transparent = false; m.opacity = 1; m.depthWrite = true; }); DECALS.forEach(m => { m.opacity = o; });
  GLASSES.forEach(m => { m.opacity = 0.05 + 0.15 * o; });
  paintSky(false, S.cowl === 'glass' ? o : 1); dirty = true; syncList();
}

/* Teile unter der geschlossenen Haut werden gar nicht erst gezeichnet */
const under = p => ['engine', 'fuel'].indexOf(p.grp) >= 0 || INSIDE.indexOf(p.id) >= 0;

/* ---------- Einstellungen einer Lektion oder Schnellwahl ---------- */
function setRun(r) {
  if (r == null) return; E.seq = null; E.icing = false; E.ice = 0; E.tks = 'off'; E.tksF = 30; E.xfer = [false, false]; E.sm = [80, 80]; E.sa = [30, 30]; E.canopy = E.door = 0; E.land = false; E.emg = false; E.chg = 0.95; E.elev = 0; E.note = null; E.noteN++;
  if (r === 'off') { allOff(E); return; }
  if (r === 'run') { setMode(E, 'ground'); runNow(E); for (let i = 0; i < 120; i++) stepSim(E, 1 / 60); return; }
  const k = r[0];
  if (k === 'to') { toMode(r[1]); return; } if (k === 'oei') { oei(r[1], r[2], 0, !!r[3]); return; }
  setMode(E, 'flight', r[1]); setFlight(E, r[1], r[2], r[3]); for (let i = 0; i < 240; i++) stepSim(E, 1 / 60);                       // eingeschwungen beginnen
}
function applySet(s) {
  parts.forEach(p => { p.ghost = false; p.on = s.only ? s.only.indexOf(p.grp) >= 0 || p.grp === 'airframe' : true; });
  (s.show || []).forEach(id => { byId[id].on = true; }); (s.hide || []).forEach(id => { byId[id].on = false; }); (s.ghost || []).forEach(id => { byId[id].ghost = true; byId[id].on = true; });
  S.cowl = s.cowl || 'on'; S.skin = s.cowl === 'glass' ? (s.skin || 0.14) : 1; S.ctl = !!s.only && s.only.indexOf('ctl') >= 0; S.hud = s.hud || false; S.lblIds = s.labels || []; S.motion = s.motion || 'real'; S.pause = REDUCED; S.vec = s.vec || [];
  if (s.run) setRun(s.run); else if (E.mode !== 'ground') { setMode(E, 'ground'); runNow(E); } E.fuelX = s.only && s.only.indexOf('fuel') >= 0 && s.run ? 30 : 1; canNow = E.canopy; gearWas = E.gear;
  if (S.hud) $('hint').classList.add('gone');
  applyVis(); syncView(); syncRun(true); if (s.cam) goCam(s.cam, s.wide);
}
const PRESETS = [
  { id: 'all', n: 'Aeroplane', set: { cam: CAMS.home, wide: true } }, { id: 'xray', n: 'See-through', set: { cam: CAMS.home, wide: true, cowl: 'glass' } }, { id: 'engine', n: 'Engine', set: { cam: CAMS.engine, cowl: 'off', only: ['engine'], show: ['gearbox', 'alternators', 'starters'] } }, { id: 'prop', n: 'Propeller', set: { cam: CAMS.hub, cowl: 'off', only: ['prop'], ghost: ['propellers'], show: ['engine-block'] } },
  { id: 'gear', n: 'Landing gear', set: { cam: CAMS.gear, wide: true, cowl: 'glass', only: ['gear'] } }, { id: 'ctl', n: 'Controls', set: { cam: [-9.4, 5.6, 5.0, -2.0, 1.2, 0], wide: true, cowl: 'glass', skin: 0.18, only: ['ctl'], show: ['sticks', 'pedals'] } }, { id: 'fuel', n: 'Fuel', set: { cam: [-3.4, 4.6, 6.2, -0.1, 0.95, 0], wide: true, cowl: 'glass', only: ['fuel'], show: ['engine-block', 'hp-pump'] } }, { id: 'elec', n: 'Electrics', set: { cam: [6.4, 4.4, -6.6, -0.8, 1.0, 0], wide: true, cowl: 'glass', only: ['elec'], show: ['ecu', 'panel'] } },
  { id: 'ice', n: 'Ice protection', set: { cam: [6.4, 3.6, 7.2, -0.6, 1.1, 0.6], wide: true, cowl: 'glass', skin: 0.3, only: ['ice'], show: ['propellers'] } }, { id: 'frame', n: 'Structure', set: { cam: CAMS.wing, wide: true, cowl: 'glass', only: ['airframe'] } }, { id: 'tail', n: 'Tail', set: { cam: CAMS.tail } }, { id: 'cockpit', n: 'Cockpit', set: { cam: CAMS.cockpit } }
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
      const r = document.createElement('div'); r.className = 'row'; r.innerHTML = '<input type="checkbox" aria-label="Show ' + INFO[p.id].n + '"><button type="button" class="nm"><span></span></button>';
      r.querySelector('span').textContent = INFO[p.id].n;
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
  el.innerHTML = '<div class="card selc"><div class="ih"><h2></h2><button type="button" aria-label="Close" data-a="x">✕</button></div><div class="meta"><span><i style="--c:' + g.c + '"></i>' + g.n + '</span>'+ '</div><div class="txt"><p></p></div>' +
    (i.f ? '<dl class="facts">' + i.f.map(f => '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>').join('') + '</dl>' : '') +
    '<div class="acts"><button type="button" class="btn" data-a="zoom">Zoom to it</button><button type="button" class="btn" data-a="ghost" aria-pressed="' + (p.ghost ? 'true' : 'false') + '">See-through</button><button type="button" class="btn" data-a="solo">Show only its system</button><button type="button" class="btn" data-a="hide">' + (p.on ? 'Hide' : 'Show') + '</button></div></div>';
  el.querySelector('h2').textContent = i.n; el.querySelector('.txt p').textContent = i.d;
}
$('info').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'), p = S.sel; if (!b || !p) return; const a = b.dataset.a;
  if (a === 'x') return select(null);
  if (a === 'zoom') { if (!p.on) { p.on = true; applyVis(); } openFor(p); focusPart(p); }
  if (a === 'ghost') { p.ghost = !p.ghost; applyVis(); renderInfo(); }
  if (a === 'solo') { parts.forEach(q => { q.on = q.grp === p.grp || q.grp === 'airframe'; q.ghost = false; }); if (S.cowl === 'on' && p.grp !== 'airframe') { S.cowl = 'glass'; S.skin = 0.14; } applyVis(); syncView(); renderInfo(); }
  if (a === 'hide') { p.on = !p.on; applyVis(); renderInfo(); }
});
const INSIDE = ['spars', 'firewalls', 'prop-hub', 'prop-governor', 'accumulator', 'gearbox', 'rods', 'cables', 'elevator-stop', 'gear-pump', 'gear-lines', 'gear-actuators', 'battery', 'ecu-batteries', 'alternators', 'starters', 'buses', 'tks-tank'];
function openFor(p) { if (S.cowl === 'on' && under(p)) { S.cowl = 'glass'; S.skin = 0.14; applyVis(); syncView(); } }        // Teil unter der Haut: Haut durchsichtig
function select(p, fromList) {
  if (p && fromList) openFor(p);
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
  const items = LESSONS.map((L, i) => { if (L.g) return L; LES_IDX.push(i); return Object.assign({}, L, { acts: (L.acts || []).map(a => [a[1], a[0]]), labels: (L.set.labels || []).slice(0, 5).map(id => (SPOTS[id] || INFO[id]).n) }); });
  LES = Rahmen.lessons({ el: '#lessons', items, key: 'da42', open: k => lesson(LES_IDX[k]), act, isActive });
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
  setSeg('cowlSeg', 'c', S.cowl); $('skin').value = Math.round(S.skin * 100); $('skinOut').textContent = S.skin > 0.97 ? 'solid' : Math.round(S.skin * 100) + ' %'; $('lblBtn').checked = S.labels; $('flowBtn').checked = S.flows; $('hudBtn').checked = !!S.hud;
}
function buildView() {
  $('skin').addEventListener('input', e => { S.skin = +e.target.value / 100; S.cowl = S.skin > 0.97 ? 'on' : 'glass'; applyVis(); syncView(); });
  $('cowlSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; act('cowl:' + b.dataset.c); });
  $('lblBtn').addEventListener('change', e => { S.labels = e.target.checked; dirty = true; }); $('flowBtn').addEventListener('change', e => { S.flows = e.target.checked; dirty = true; }); $('hudBtn').addEventListener('change', e => { S.hud = e.target.checked; syncRun(true); });
  $('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });
  $('howTo').innerHTML = [['Rotate', 'Drag with the mouse or with one finger.'], ['Zoom', 'Mouse wheel or pinch with two fingers.'], ['Pan', 'Right mouse button, or drag with two fingers.'], ['Select', 'Click or tap a part: its description appears under Parts.'], ['Zoom to a part', 'Double-click or double-tap it.'], ['Lessons', 'Each lesson sets up the model; the buttons inside a lesson operate it.'], ['Run', 'Start the engines, fly the take-off or the cruise, and fail an engine.']].map(q => '<li><b>' + q[0] + '</b><span>' + q[1] + '</span></li>').join('');
  $('sysLegend').innerHTML = [['Fuel', SYS.fuel], ['Oil', SYS.oil], ['Coolant', SYS.cool], ['Air', SYS.air], ['Exhaust gas', SYS.exh], ['Electrical', SYS.elec], ['Hydraulics', SYS.hyd], ['Control rods', '#9aa7b5'], ['Propeller control', SYS.drive], ['De-icing fluid', SYS.tks]].map(q => '<span><i style="--c:' + q[1] + '"></i>' + q[0] + '</span>').join('');
  $('specs').innerHTML = [['2 × 123.5 kW', 'Take-off power (168 hp each), 5 minutes'], ['13.42 m', 'Wing span'], ['8.56 m', 'Length'], ['1900 kg', 'Maximum take-off mass'], ['76 KIAS', 'VMCA, minimum control speed in the air'], ['85 KIAS', 'VYSE, blue line'], ['1.87 m', 'Propeller diameter'], ['189 + 100 litres', 'Usable fuel, main and auxiliary tanks']].map(q => '<li><b>' + q[0] + '</b><span>' + q[1] + '</span></li>').join('');
  if (TOUCH) $('ctlTxt').textContent = 'One finger rotates, two fingers zoom and pan. Double-tap a part to move the camera close to it.';
}

/* ---------- Beschriftungen: Schild neben dem Bauteil, mit Linie zum Ankerpunkt ---------- */
const lblEl = {}, _p = new T.Vector3(), ov = $('ov'), ovx = ov.getContext('2d');
function label(id) { if (!lblEl[id]) { const d = document.createElement('div'); d.className = 'lbl'; const sp = SPOTS[id]; d.textContent = (sp || INFO[id]).n; d.style.setProperty('--c', sp ? sp.c : GROUPS.filter(q => q.id === byId[id].grp)[0].c); $('labels').appendChild(d); lblEl[id] = d; } return lblEl[id]; }
/* Ankerpunkte: je Bauteil links, Mitte und rechts der Punkt der Oberfläche, der der Mitte am nächsten liegt. Er hängt am Körper und bewegt sich mit. */
const ANC = {};
function anchorAll() {
  root.updateMatrixWorld(true); const v = V(0, 0, 0);
  parts.forEach(p => {
    const B = [[], [], []]; p.g.traverse(m => { if (!m.isMesh || partOf(m) !== p || BLURS.indexOf(m) >= 0 || m.material === ICE.film || m.material === MAT.glass) return; const a = m.geometry.attributes.position, st = Math.max(1, Math.floor(a.count / 1500)); for (let i = 0; i < a.count; i += st) { v.fromBufferAttribute(a, i); const l = v.clone(); v.applyMatrix4(m.matrixWorld); B[v.z < -0.25 ? 0 : v.z > 0.25 ? 2 : 1].push([v.clone(), m, l]); } });
    const all = B[0].length + B[1].length + B[2].length, out = []; B.forEach(L => { if (L.length < all * 0.08) return; const c = V(0, 0, 0); L.forEach(q => c.add(q[0])); c.multiplyScalar(1 / L.length); let b = null, bd = 1e9; L.forEach(q => { const d = q[0].distanceTo(c) - 0.35 * (q[0].y - c.y); if (d < bd) { bd = d; b = q; } }); out.push({ m: b[1], p: b[2] }); }); ANC[p.id] = out;
  });
}
const _pa = V(0, 0, 0);
function anchorNow(id, out) { let b = null, bd = 1e9; (ANC[id] || []).forEach(q => { _pa.copy(q.p).applyMatrix4(q.m.matrixWorld); let d = _pa.distanceTo(camera.position) * (lblEl[id]._a === q ? 0.85 : 1); const w = _pa.clone().project(camera); if (Math.abs(w.x) > 0.96 || Math.abs(w.y) > 0.96 || w.z > 1) d += 1000; if (d < bd) { bd = d; b = q; } }); if (!b) return false; lblEl[id]._a = b; out.copy(b.p).applyMatrix4(b.m.matrixWorld); return true; }
const spotOn = (id, sp) => S.vec.indexOf(sp.s) >= 0 && E.mode !== 'ground' && VEC[sp.s].visible;
function updateLabels() {
  const w = stage.clientWidth, h = stage.clientHeight, want = {}, list = [], small = w < 520, off = small ? 46 : 78, lh = small ? 20 : 24;
  if (ov.width !== Math.round(w * DPR) || ov.height !== Math.round(h * DPR)) { ov.width = Math.round(w * DPR); ov.height = Math.round(h * DPR); }
  ovx.setTransform(DPR, 0, 0, DPR, 0, 0); ovx.clearRect(0, 0, w, h);
  if (S.labels) S.lblIds.slice(0, small ? 5 : 12).forEach(id => { want[id] = 1; }); if (S.sel) want[S.sel.id] = 1;
  for (const id in lblEl) if (!want[id]) lblEl[id].style.visibility = 'hidden';
  for (const id in want) {
    const sp = SPOTS[id], p = byId[id], a = sp && sp.a, el = label(id);
    if (sp ? !spotOn(id, sp) : !p.g.visible || !anchorNow(id, _p)) { el.style.visibility = 'hidden'; continue; }
    if (sp) toWorld(_p.set(a[0], a[1], a[2])); _p.project(camera);
    if (_p.z > 1 || _p.z < -1 || Math.abs(_p.x) > 1 || Math.abs(_p.y) > 1) { el.style.visibility = 'hidden'; continue; }
    const ax = (_p.x + 1) / 2 * w, ay = (1 - _p.y) / 2 * h, lw = el._w || (el._w = el.offsetWidth) || (sp || INFO[id]).n.length * (small ? 6.3 : 7.4) + (small ? 26 : 32);
    let dx = ax - w / 2, dy = ay - h * 0.52; const dl = Math.hypot(dx, dy); if (dl < 8) { dx = 0; dy = -1; } else { dx /= dl; dy /= dl; }
    const fk = el.getAttribute('data-ar-f'); if (fk === 'hide') continue; if (fk === 'dot') { el.style.visibility = 'visible'; el.style.transform = 'translate(' + Math.round(ax) + 'px,' + Math.round(ay) + 'px)'; el._w = 0; continue; }
    list.push({ el: el, ax: ax, ay: ay, x: ax + dx * off * 1.25 + (dx < 0 ? -lw : 0), y: ay + dy * off - lh / 2, w: lw, sel: !!p && S.sel === p });
  }
  const hud = $('hud'), hw = S.hud ? hud.offsetWidth + 14 : 0, top0 = hud.offsetHeight ? hud.offsetTop + hud.offsetHeight + 8 : 52, hh = S.hud ? top0 : 0;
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
    const h = hits[i], o = h.object; if (o === flowMesh || !o.isMesh || !shownDeep(o)) continue;
    const p = partOf(o); if (!p || isGhost(p)) continue;
    const mat = Array.isArray(o.material) ? o.material[h.face ? h.face.materialIndex : 0] : o.material; if (!mat || GLASSES.indexOf(mat) >= 0) continue;
    if (mat.map && mat.map.hole && h.uv && skinHole(mat.map, h.uv)) continue;                     // durch ein Fenster getippt
    if (mat.transparent && mat.opacity < 0.5) continue;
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
function goCam(c, wide) { lastCam = [c, wide]; const t = V(c[3], c[4], c[5]), p = V(c[0], c[1], c[2]), k = c[6] ? 1 : wide ? clamp(1.6 / camera.aspect, 1, 3) : clamp(1.25 / camera.aspect, 1, 2); p.sub(t).multiplyScalar(k).add(t); flyTo(p, t, undefined, c[6]); }
function goView(n) { if (n === 'behind' && S.vec.length) n = 'asym'; if (CAMS[n]) goCam(CAMS[n], ['home', 'side', 'front', 'top', 'rear', 'behind', 'asym', 'belly', 'wing', 'gear'].indexOf(n) >= 0); }
const _box = new T.Box3();
function focusPart(p) {
  lastCam = null;
  const bs = []; _box.makeEmpty(); p.g.updateWorldMatrix(true, true);
  p.g.traverse(m => { if (m.isMesh && m !== flowMesh && BLURS.indexOf(m) < 0 && m.material !== ICE.film && m.geometry && !m.isSprite) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); bs.push(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); } });
  // paarige Teile (je Triebwerk oder Flügel eines): nur die Seite zeigen, auf der die Kamera steht
  const cz = bs.map(b => root.worldToLocal(b.getCenter(V(0, 0, 0))).z), pair = cz.every(z => Math.abs(z) > 0.8) && cz.some(z => z < 0) && cz.some(z => z > 0), sd = root.worldToLocal(camera.position.clone()).z < 0 ? -1 : 1;
  bs.forEach((b, i) => { if (!pair || cz[i] * sd > 0) _box.union(b); });
  if (_box.isEmpty()) return;
  const c = _box.getCenter(V(0, 0, 0)), r = Math.max(_box.getSize(V(0, 0, 0)).length() * 0.5, 0.06), fit = r / Math.tan(FOV * D2R / 2) * 1.25 / Math.min(1, camera.aspect);
  if (COCKPIT.indexOf(p.id) >= 0) {                                                          // Teile im Cockpit: vom Sitz aus ansehen
    const k = CAMS.cockpit, e = V(k[0], k[1], k[2]); if (p.id === 'pedals') { ['panel', 'switches', 'pedestal', 'gear-lever'].forEach(i => { byId[i].ghost = true; }); applyVis(); syncList(); }
    flyTo(e, c, 0.8, clamp(2 * Math.atan(r * 1.3 / Math.min(1, camera.aspect) / e.distanceTo(c)) / D2R, 18, 62)); return;
  }
  // freie Sicht suchen: Strahlen vom Teil aus in mehrere Richtungen; am besten nahe an der jetzigen Blickrichtung
  const now = camera.position.clone().sub(controls.target).normalize(), pts = (ANC[p.id] || []).map(q => q.p.clone().applyMatrix4(q.m.matrixWorld)).filter(q => _box.clone().expandByScalar(0.01).containsPoint(q)).concat([c]);
  if (now.y < 0.15) { now.y = 0.3; now.normalize(); }
  let best = null, bs1 = -1e9;
  [now].concat(VIEWDIRS).forEach(d => {
    let hid = 0; const at = c.clone().addScaledVector(d, fit), bl = []; if (at.y < 0.15) return;
    pts.forEach(q => { const w = blockers(p, at, q); if (w.length) hid++; w.forEach(x => { if (bl.indexOf(x) < 0) bl.push(x); }); });
    const sc = -2 * hid / pts.length - 0.15 * bl.length + 0.8 * d.dot(now); if (sc > bs1) { bs1 = sc; best = { d: d, bl: bl }; }
  });
  if (best.bl.length) { best.bl.forEach(q => { q.ghost = true; }); applyVis(); syncList(); }    // was dann noch davor liegt, wird durchsichtig
  flyTo(c.clone().addScaledVector(best.d, fit), c, 0.8);
}
const COCKPIT = ['panel', 'switches', 'gear-lever', 'power-levers', 'sticks', 'pedals', 'fuel-selectors', 'pedestal'];
const VIEWDIRS = []; [0.25, 0.9, -0.35].forEach(y => { for (let i = 0; i < 8; i++) VIEWDIRS.push(V(Math.cos(i * TAU / 8), y, Math.sin(i * TAU / 8)).normalize()); });
/* Teile, die zwischen a und b undurchsichtig im Weg stehen */
function blockers(p, a, b) {
  const d = b.clone().sub(a), L = d.length(), out = []; ray.set(a, d.normalize()); ray.far = L - 0.01;
  ray.intersectObject(root, true).forEach(h => {
    const o = h.object; if (o === flowMesh || !o.isMesh || !shownDeep(o)) return; const q = partOf(o); if (!q || q === p || isGhost(q) || out.indexOf(q) >= 0) return;
    const m = Array.isArray(o.material) ? o.material[h.face ? h.face.materialIndex : 0] : o.material; if (!m || GLASSES.indexOf(m) >= 0 || (m.transparent && m.opacity < 0.5)) return; out.push(q);
  });
  ray.far = Infinity; return out;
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
function updateFlows(dt) {
  let any = false, ch = false;
  const cd = camera.position.distanceTo(controls.target), bigP = clamp(cd / 4, 0.8, 3);        // aus der Ferne grössere Punkte
  for (let k = 0; k < FLOWS.length; k++) {
    const f = FLOWS[k], p = f.part, on = S.flows && (!p || p.g.visible) && (!f.on || f.on());
    if (!on) { if (f.act !== false) { for (let i = 0; i < f.n; i++) flowMesh.setMatrixAt(f.i0 + i, _z4); f.act = false; ch = true; } continue; }
    const r = f.rate ? f.rate() : 1; f.ph = mod(f.ph + (S.pause ? 0 : f.v * r * dt / f.path.len), 1); const sz = f.size * bigP;
    for (let i = 0; i < f.n; i++) { f.path.at((f.ph + i / f.n) % 1, _v3); _m4.makeScale(sz, sz, sz).setPosition(_v3); flowMesh.setMatrixAt(f.i0 + i, _m4); }
    f.act = true; any = true; ch = true;
  }
  if (ch) flowMesh.instanceMatrix.needsUpdate = true;
  return any;
}

/* ---------- Schleife ---------- */
let simAcc = 0, tAnim = 0, lastT = 0, running = true, canNow = 0, elNow = 0, t0Tr = 0; const PA = [0.35, 1.2], CA = [0.4, 1.9], _q = V(0, 0, 0);
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const was = camera.aspect; camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; if (lastCam && Math.abs(was / camera.aspect - 1) > 0.02) goCam(lastCam[0], lastCam[1]); }
function pose(dt) {
  /* Drehzahl im Bild: die Propeller drehen sichtbar langsamer, die Übersetzung stimmt; im schnellen Lauf dazu die unscharfe Scheibe */
  const slow = S.motion === 'slow', skinOn = S.cowl === 'on'; E.e.forEach((g, i) => { const w = S.pause ? 0 : (slow ? 0.16 : 1.9) * g.rpm / 2100 * TAU * dt; PA[i] = mod(PA[i] + w, TAU * 100); CA[i] = mod(CA[i] + w * DA.gear, TAU * 169 * 4); setEngine(i, PA[i], CA[i], g, slow ? 0 : sstep(300, 1100, g.rpm) * 0.9, skinOn && !S.sel); });
  if (S.sel && S.sel.id === 'propellers') BLURS.forEach(b => { b.visible = false; });
  canNow += clamp(E.canopy - canNow, -dt * 0.8, dt * 0.8); const o = sstep(0, 1, canNow); elNow += clamp(Math.min(E.elev, E.stopLim ? 13 : 15.5) - elNow, -dt * 22, dt * 22);
  setSurfaces({ flap: E.flap, ail: E.ail, elev: elNow + (E.mode === 'takeoff' && E.phase === 'rot' ? 7 : 0), rud: E.rud, canopy: o, door: o, lev: [E.e[0].lever, E.e[1].lever], sel: E.sel, gearTo: E.gearTo, green: lamps(E).gearG }); setGear(E.gear, E.mode === 'flight' ? 0 : E.rud * 0.5, E.mode === 'takeoff' ? -E.x / GEAR.rm : 0);
  setFuel(E); setRods(E); setIce(E); ICE.g.visible = ICE.g.visible && S.cowl !== 'off'; setVec();
  /* Lage: am Boden um die Haupträder, in der Luft um den Schwerpunkt */
  const a = sstep(0, 3, E.h); root.rotation.set(E.phi * D2R, -E.psi * D2R, E.pit * D2R, 'YZX'); _q.set(GEAR.mx * (1 - a), lerp(GEAR.rm, 1.1, a), 0); root.position.copy(_q).sub(_q.clone().applyEuler(root.rotation));
  const gnd = E.mode !== 'flight'; moveWorld(E.x, E.z, E.h, gnd); shadow.rotation.y = -E.psi * D2R;
}
function tick(dt) {
  if (!S.pause) { tAnim += dt; simAcc += Math.min(dt, 0.25); let n = 0; while (simAcc >= 1 / 60 && n++ < 16) { stepSim(E, 1 / 60); simAcc -= 1 / 60; } }
  if (E.mode === 'takeoff' && !S.pause) trace();
  pose(dt); const lit = setLights(tAnim), fl = updateFlows(dt);
  let moved = false;
  if (camAnim) { camAnim.k = Math.min(1, camAnim.k + dt / camAnim.dur); const e = sstep(0, 1, camAnim.k); camera.position.lerpVectors(camAnim.p0, camAnim.p1, e); controls.target.lerpVectors(camAnim.t0, camAnim.t1, e); if (camAnim.f0 !== camAnim.f1) { camera.fov = lerp(camAnim.f0, camAnim.f1, e); camera.updateProjectionMatrix(); } if (camAnim.k >= 1) camAnim = null; moved = true; }
  else if (camera.fov > FOV + 0.5 && camera.position.distanceTo(controls.target) > 2.4) { camera.fov = Math.max(FOV, camera.fov - dt * 60); camera.updateProjectionMatrix(); moved = true; }
  controls.update();
  const fl0 = -E.h + 0.22; if (PORT.visible && camera.position.y < fl0) { camera.position.y = fl0; camera.lookAt(controls.target); }                       // nicht unter den Boden
  if (moved || fl || dirty || lit || E.e[0].rpm > 0.5 || E.e[1].rpm > 0.5 || E.seq || E.mode !== 'ground' || Math.abs(E.canopy - canNow) > 0.001 || Math.abs(E.flap - E.flapTo) > 0.01 || Math.abs(E.elev - elNow) > 0.01) { scene.updateMatrixWorld(); updateLabels(); renderer.render(scene, camera); dirty = false; }
  syncRun(); drawCharts(); drawPanel();
}
/* Aufzeichnung des Starts für das Diagramm: Zeit, Höhe in Fuss, Fahrt, Ausfall */
function trace() { if (!TRACE.length) t0Tr = E.t; const t = E.t - t0Tr, l = TRACE[TRACE.length - 1]; if (t <= 80 && (!l || t - l[0] > 0.25)) TRACE.push([t, E.h / FT, E.V / KT, E.e[0].fail]); }
function frame(now) { if (!running) return; requestAnimationFrame(frame); const dt = clamp((now - lastT) / 1000, 0, 0.25); lastT = now; tick(dt); }
