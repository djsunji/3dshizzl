/* Robinson R44, Teil 60: Bedienung. Sichtbarkeit, Schnellwahl, Teileliste, Lektionen, Beschriftungen, Antippen, Kamera,
   Strömungspunkte und die Schleife, die alles bewegt und zeichnet. */
const SHELL = ['fuselage', 'windshield', 'doors', 'cowlings', 'mast-fairing', 'tailcone', 'seats', 'floor'];             // fehlen bei «Skin off»

/* ---------- Sichtbarkeit und Material ---------- */
function hiOf(m) {
  if (!m.isMeshStandardMaterial) return m;
  if (!m.userData.hi) { const h = m.clone(); h.emissive = lin(0xff9a00); h.emissiveIntensity = 0.42; h.userData = { isHi: true }; m.userData.hi = h; }
  return m.userData.hi;
}
const mapMat = (m, fn) => Array.isArray(m) ? m.map(fn) : fn(m);
const isGhost = p => p.ghost;
function partShown(p) { return p.on && !(S.cowl === 'off' && SHELL.indexOf(p.id) >= 0); }
function paintPart(p) {
  const gh = isGhost(p), hi = S.sel === p && !gh;
  p.g.traverse(m => {
    if (!m.isMesh || m === flowMesh || partOf(m) !== p || m === blur || m === discMesh || m === P_TROT.blur) return;
    if (m.userData.m0 === undefined) m.userData.m0 = m.material;
    m.material = gh ? mapMat(m.userData.m0, ghostOf) : hi ? mapMat(m.userData.m0, hiOf) : m.userData.m0;
  });
}
function applyVis() {
  parts.forEach(p => { p.g.visible = partShown(p); if (p.g.visible) paintPart(p); });
  const o = S.skin, set = m => { m.transparent = o < 0.995; m.opacity = o; m.depthWrite = o > 0.6; if (m.map) m.alphaTest = 0.5 * o; };
  SKINS.forEach(m => { set(m); if (m.userData.hi) set(m.userData.hi); }); DECALS.forEach(m => { m.opacity = o; });
  GLASSES.forEach(m => { m.opacity = 0.05 + 0.15 * o; m.alphaTest = 0.02 * m.opacity; });
  paintSky(false, S.cowl === 'glass' ? o : 1); dirty = true; syncList();
}

/* ---------- Einstellungen einer Lektion oder Schnellwahl ---------- */
function setRun(r) {
  if (r == null) return; E.seq = null; E.gov = E.hyd = E.alt = true; E.doors = 0; E.land = false; E.note = null; E.noteN++; E.yaw = 0; E.x = 0; E.tColl = E.tLon = E.tLat = E.tPed = 0; E.coll = E.lon = E.lat = E.ped = 0; E.pit = E.rol = 0; if (E.main < 20) { E.main = 26; E.aux = 14; }
  if (r === 'off') { allOff(E); return; }
  E.fail = false; if (E.mode !== 'ground' || !E.running || E.rot < 101 || E.belt < 1) { setMode(E, 'ground'); runNow(E); } E.master = true; E.lights = true;
  if (r === 'run') { setMode(E, 'ground'); return; }
  if (r === 'auto') { startAuto(); return; } if (typeof r === 'string') { setMode(E, r); return; }
  setMode(E, r[0], r[0] === 'hover' ? r[1] : r[1]); if (r[0] === 'hover') E.h = r[1]; for (let i = 0; i < 180; i++) stepSim(E, 1 / 60); E.x = 0;                       // eingeschwungen beginnen
}
function applySet(s) {
  parts.forEach(p => { p.ghost = false; p.on = s.only ? s.only.indexOf(p.grp) >= 0 || p.grp === 'airframe' || (s.cowl === 'glass' && p.grp === 'rotor') : true; });
  if (s.only && s.cowl === 'off') { ['fins', 'stabilizer', 'tail-guard', 'firewalls', 'frame'].forEach(id => { byId[id].on = false; }); }
  if (s.only && s.cowl === 'on') SHELL.forEach(id => { byId[id].on = true; });
  (s.show || []).forEach(id => { byId[id].on = true; }); (s.hide || []).forEach(id => { byId[id].on = false; }); (s.ghost || []).forEach(id => { byId[id].ghost = true; byId[id].on = true; });
  S.cowl = s.cowl || 'on'; S.skin = s.cowl === 'glass' ? (s.skin || 0.12) : 1; S.hud = s.hud || false; S.lblIds = s.labels || []; S.motion = s.motion || 'real'; S.pause = REDUCED; S.disc = s.disc || null; S.wake = s.wake || null; S.vec = s.vec || [];
  followHub = false; if (s.run) setRun(s.run); else if (E.mode !== 'ground') { setMode(E, 'ground'); runNow(E); E.yaw = E.pit = E.rol = 0; }
  if (S.hud) $('hint').classList.add('gone');
  applyVis(); syncView(); syncRun(true); if (s.cam) goCam(s.cam, s.wide);
}
const PRESETS = [
  { id: 'all', n: 'Helicopter', set: { cam: CAMS.home, wide: true } }, { id: 'xray', n: 'See-through', set: { cam: CAMS.home, wide: true, cowl: 'glass' } }, { id: 'engine', n: 'Engine', set: { cam: CAMS.engine, cowl: 'off', only: ['engine', 'drive'], ghost: ['cooling-shroud'], show: ['frame'] } },
  { id: 'drive', n: 'Drive', set: { cam: [-6.4, 3.6, 5.2, -2.3, 1.5, 0], wide: true, cowl: 'glass', only: ['drive'], show: ['tail-rotor', 'crankcase'] } }, { id: 'head', n: 'Rotor head', set: { cam: CAMS.head, only: ['rotor', 'ctl'] } }, { id: 'tail', n: 'Tail rotor', set: { cam: CAMS.tail } },
  { id: 'ctl', n: 'Controls', set: { cam: [4.6, 3.4, 4.8, 0.2, 1.7, 0], wide: true, cowl: 'glass', only: ['ctl'], show: ['servos'] } }, { id: 'hyd', n: 'Hydraulics', set: { cam: [1.35, 2.35, 1.5, -0.08, 1.72, 0], cowl: 'off', only: ['hyd'], show: ['push-pull-tubes', 'main-gearbox', 'mast', 'swashplate'] } }, { id: 'fuel', n: 'Fuel', set: { cam: [-2.5, 2.6, -2.7, -0.25, 1.1, 0], cowl: 'off', only: ['fuel'], show: ['crankcase', 'cylinders', 'main-gearbox', 'frame'] } },
  { id: 'elec', n: 'Electrics', set: { cam: CAMS.elec, wide: true, cowl: 'glass', only: ['elec'], show: ['panel', 'crankcase'] } }, { id: 'frame', n: 'Structure', set: { cam: [-4.6, 3.0, 4.8, -0.7, 1.1, 0], wide: true, cowl: 'off', only: ['gear'], show: ['frame', 'firewalls', 'mast', 'main-gearbox', 'crankcase', 'fins', 'stabilizer'] } }, { id: 'cockpit', n: 'Cockpit', set: { cam: CAMS.cockpit } }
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
  if (a === 'solo') { parts.forEach(q => { q.on = q.grp === p.grp || q.grp === 'airframe'; q.ghost = false; }); if (S.cowl === 'on' && p.grp !== 'airframe') { S.cowl = 'glass'; S.skin = 0.12; } applyVis(); syncView(); renderInfo(); }
  if (a === 'hide') { p.on = !p.on; applyVis(); renderInfo(); }
});
const INSIDE = ['frame', 'firewalls', 'push-pull-tubes', 'control-rods', 'tail-control-rod', 'governor', 'mast', 'battery', 'alternator', 'starter', 'wiring'];
function openFor(p) { if (S.cowl === 'on' && (['engine', 'drive', 'fuel', 'hyd'].indexOf(p.grp) >= 0 || INSIDE.indexOf(p.id) >= 0)) { S.cowl = 'glass'; S.skin = 0.12; applyVis(); syncView(); } }        // Teil unter der Haut: Haut durchsichtig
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
  LES = Rahmen.lessons({ el: '#lessons', items, key: 'r44', open: k => lesson(LES_IDX[k]), act, isActive });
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
  $('howTo').innerHTML = [['Rotate', 'Drag with the mouse or with one finger.'], ['Zoom', 'Mouse wheel or pinch with two fingers.'], ['Pan', 'Right mouse button, or drag with two fingers.'], ['Select', 'Click or tap a part: its description appears under Parts.'], ['Zoom to a part', 'Double-click or double-tap it.'], ['Lessons', 'Each lesson sets up the model; the buttons inside a lesson operate it.'], ['Run', 'Start the engine and rotor, move the controls, hover, cruise or fly an autorotation.']].map(q => '<li><b>' + q[0] + '</b><span>' + q[1] + '</span></li>').join('');
  $('sysLegend').innerHTML = [['Fuel', SYS.fuel], ['Oil', SYS.oil], ['Air', SYS.air], ['Exhaust gas', SYS.exh], ['Electrical', SYS.elec], ['Hydraulics', SYS.hyd], ['Control rods', '#9aa7b5'], ['Drive couplings', SYS.drive], ['Left magneto', '#ff8f1f'], ['Right magneto', '#a6d936']].map(q => '<span><i style="--c:' + q[1] + '"></i>' + q[0] + '</span>').join('');
  $('specs').innerHTML = [['205 hp', 'Maximum continuous power, Lycoming IO-540-AE1A5'], ['245 hp', 'Take-off power, 5 minutes'], ['10.06 m', 'Main rotor diameter'], ['408 RPM', 'Main rotor at 102 %'], ['1.47 m', 'Tail rotor diameter'], ['1134 kg', 'Maximum gross mass'], ['130 KIAS', 'Never-exceed speed up to 3000 ft'], ['112 + 64 litres', 'Usable fuel, main and auxiliary tank']].map(q => '<li><b>' + q[0] + '</b><span>' + q[1] + '</span></li>').join('');
  if (TOUCH) $('ctlTxt').textContent = 'One finger rotates, two fingers zoom and pan. Double-tap a part to move the camera close to it.';
}

/* ---------- Beschriftungen: Schild neben dem Bauteil, mit Linie zum Ankerpunkt ---------- */
const lblEl = {}, _p = new T.Vector3(), ov = $('ov'), ovx = ov.getContext('2d');
function label(id) { if (!lblEl[id]) { const d = document.createElement('div'); d.className = 'lbl'; const sp = SPOTS[id]; d.textContent = (sp || INFO[id]).n; d.style.setProperty('--c', sp ? sp.c : GROUPS.filter(q => q.id === byId[id].grp)[0].c); $('labels').appendChild(d); lblEl[id] = d; } return lblEl[id]; }
function spotOn(id, sp) {
  if (sp.s) return S.vec.indexOf(sp.s) >= 0; if (id === 'contact') return E.mode === 'lowg' && E.rol > 27; const V = E.V / KT;
  if (id === 'stall') return S.disc === 'aoa' && aoa(0.95, 270, E.V, E.rot) > 13.5; if (id === 'rev') return !!S.disc && V > 55; if (id === 'adv' || id === 'ret') return !!S.disc && V > 5; return S.disc === 'auto';
}
function updateLabels() {
  const w = stage.clientWidth, h = stage.clientHeight, want = {}, list = [], small = w < 520, off = small ? 46 : 78, lh = small ? 20 : 24;
  if (ov.width !== Math.round(w * DPR) || ov.height !== Math.round(h * DPR)) { ov.width = Math.round(w * DPR); ov.height = Math.round(h * DPR); }
  ovx.setTransform(DPR, 0, 0, DPR, 0, 0); ovx.clearRect(0, 0, w, h);
  if (S.labels) S.lblIds.slice(0, small ? 5 : 12).forEach(id => { want[id] = 1; }); if (S.sel) want[S.sel.id] = 1;
  for (const id in lblEl) if (!want[id]) lblEl[id].style.visibility = 'hidden';
  for (const id in want) {
    const sp = SPOTS[id], p = byId[id], a = (sp || INFO[id]).a, el = label(id);
    if (sp ? !spotOn(id, sp) : !p.g.visible || !a) { el.style.visibility = 'hidden'; continue; }
    (sp && !sp.s && id !== 'contact' ? _p.set(a[0], a[1] - 3.15, a[2]).applyMatrix4(discTilt.matrixWorld) : toWorld(_p.set(a[0], a[1], a[2]))).project(camera);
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
function goCam(c, wide) { lastCam = [c, wide]; const t = V(c[3], c[4], c[5]), p = V(c[0], c[1], c[2]), k = c[6] ? 1 : wide ? clamp(1.9 / camera.aspect, 1, 3) : clamp(1.25 / camera.aspect, 1, 2); p.sub(t).multiplyScalar(k).add(t); flyTo(p, t, undefined, c[6]); }
let followHub = false; const hubW = V(0, 3.15, 0), _hw = V(0, 0, 0);
function goView(n) { followHub = false; if (n === 'mast') { root.updateMatrixWorld(true); hubW.set(0, 3.15, 0).applyMatrix4(root.matrixWorld); const o = hubW.clone().sub(V(0, 3.15, 0)), c = CAMS.mast; goCam([c[0] + o.x, c[1] + o.y, c[2] + o.z, c[3] + o.x, c[4] + o.y, c[5] + o.z]); followHub = true; return; } if (CAMS[n]) goCam(CAMS[n], ['home', 'side', 'front', 'top', 'rear', 'elec'].indexOf(n) >= 0); }
const _box = new T.Box3();
function focusPart(p) {
  lastCam = null;
  _box.makeEmpty(); p.g.updateWorldMatrix(true, true);
  p.g.traverse(m => { if (m.isMesh && m !== flowMesh && m !== blur && m !== discMesh && m !== P_TROT.blur && m.geometry && !m.isSprite) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); _box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); } });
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
  let n = 0; FLOWS.forEach(f => { f.i0 = n; n += f.n; f.act = null; });
  flowMesh = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial({ toneMapped: false }), n);
  flowMesh.instanceMatrix.setUsage(T.DynamicDrawUsage); flowMesh.frustumCulled = false; flowMesh.raycast = function () {}; flowMesh.renderOrder = 3;
  const c = new T.Color(); FLOWS.forEach(f => { c.set(f.col).convertSRGBToLinear(); for (let i = 0; i < f.n; i++) { flowMesh.setColorAt(f.i0 + i, c); flowMesh.setMatrixAt(f.i0 + i, _z4); } });
  root.add(flowMesh);
}
function updateFlows(dt) {
  let any = false, ch = false;
  const cd = camera.position.distanceTo(controls.target), bigP = clamp(cd / 4, 0.8, 3), floor = E.mode === 'ground' || PORT.visible ? -E.h + 0.08 : -1e9;        // aus der Ferne grössere Punkte
  for (let k = 0; k < FLOWS.length; k++) {
    const f = FLOWS[k], p = f.part, on = (S.flows || f.wake) && (!p || p.g.visible) && (!f.on || f.on());
    if (!on) { if (f.act !== false) { for (let i = 0; i < f.n; i++) flowMesh.setMatrixAt(f.i0 + i, _z4); f.act = false; ch = true; } continue; }
    const r = f.rate ? f.rate() : 1; f.ph = mod(f.ph + (S.pause ? 0 : f.v * r * dt / f.path.len), 1); const sz = f.size * (f.wake ? clamp(cd / 15, 0.5, 1.5) : bigP);
    for (let i = 0; i < f.n; i++) { f.path.at((f.ph + i / f.n) % 1, _v3); if (f.wake && _v3.y < floor) _m4.copy(_z4); else _m4.makeScale(sz, sz, sz).setPosition(_v3); flowMesh.setMatrixAt(f.i0 + i, _m4); }
    f.act = true; any = true; ch = true;
  }
  if (ch) flowMesh.instanceMatrix.needsUpdate = true;
  return any;
}

/* ---------- Schleife ---------- */
let simAcc = 0, tAnim = 0, lastT = 0, running = true, doorNow = -1, thM = 0.6, thD = 0, thE = 0;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const was = camera.aspect; camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; if (lastCam && Math.abs(was / camera.aspect - 1) > 0.02) goCam(lastCam[0], lastCam[1]); }
function pose(dt) {
  /* Drehzahl im Bild: der Rotor dreht sichtbar langsamer, alle Übersetzungen stimmen; im schnellen Lauf dazu die unscharfe Scheibe */
  const slow = S.motion === 'slow', rr = S.pause ? 0 : (slow ? 0.11 : 1.55) * E.rot / 102, re = S.pause ? 0 : (slow ? 0.11 : 1.55) * E.eng / 102;
  thM = mod(thM + rr * TAU * dt, TAU * 660); thD = mod(thD + rr * TAU * dt * 57 / 11, TAU * 2700); thE = mod(thE + re * TAU * dt * 57 / 11 / R44.belt, TAU * 7000);
  const f = slow ? 0 : sstep(25, 90, E.rot); blur.material.opacity = f * (S.disc ? 0.2 : 0.85); P_TROT.blur.material.opacity = f * 0.16; discShadow.material.opacity = 0.13 * f / (1 + E.h * 0.03);
  const lift = E.mode === 'ground' ? 0.12 + 0.9 * E.coll : clamp(E.n, 0.05, 1.3), cone = E.rot < 20 ? 0.004 : clamp(2.9 * lift * Math.pow(102 / Math.max(E.rot, 55), 2), 0.2, 8) * D2R;
  let right = E.lat * 7 * D2R, fwd = E.lon * 7 * D2R; if (E.mode === 'lowg') right = -clamp((E.rol - 2) * 0.36, 0, 10.5) * D2R * (E.phase === 'reload' ? clamp(1.2 - E.n, 0, 1) : 1);
  const beta = E.mode === 'ground' && E.rot < 15 ? 0.012 : 0;
  setRotor({ th: thM, tt: thD * 31 / 27, coll: E.coll, fwd: fwd + beta, right: right, cone: cone, ped: E.ped, pit: lerp(COLL[0], COLL[1], E.coll) }); setLevers(E); setDrive(thE, thD); bevBig.rotation.y = thM; bevPin.rotation.x = -thD; setBelt(E.belt); setDisc(cone); setVec(); setFuel(E.main, E.aux);
  const dn = E.doors; if (doorNow < 0) doorNow = dn; doorNow += clamp(dn - doorNow, -dt * 1.4, dt * 1.4); setDoors(sstep(0, 1, doorNow));
  root.rotation.set(E.rol * D2R, -E.yaw * D2R, E.pit * D2R, 'YZX');
  moveWorld(E.mode === 'auto' ? E.x - landX : E.mode === 'ground' || E.mode === 'hover' ? 0 : E.x, E.h, E.mode === 'ground' || E.mode === 'hover' || E.mode === 'auto'); shadow.rotation.y = -E.yaw * D2R;
}
function tick(dt) {
  if (!S.pause) { tAnim += dt; simAcc += Math.min(dt, 0.25); let n = 0; while (simAcc >= 1 / 60 && n++ < 16) { stepSim(E, 1 / 60); simAcc -= 1 / 60; } }
  if (E.mode === 'auto' && !S.pause && (!TRACE.length || E.tAuto - TRACE[TRACE.length - 1][0] > 0.1) && E.tAuto < 33) TRACE.push([E.tAuto, E.rot, E.h / FT]);
  WAKE = wakeNow(); pose(dt);
  if (followHub) { root.updateMatrixWorld(true); _hw.set(0, 3.15, 0).applyMatrix4(root.matrixWorld); const d = _hw.clone().sub(hubW); hubW.copy(_hw); camera.position.add(d); controls.target.add(d); if (camAnim) [camAnim.p0, camAnim.p1, camAnim.t0, camAnim.t1].forEach(v => v.add(d)); }       // Blick auf den Rotorkopf bleibt beim Rollen am Kopf
  const lit = setLights(tAnim), fl = updateFlows(dt);
  let moved = false;
  if (camAnim) { camAnim.k = Math.min(1, camAnim.k + dt / camAnim.dur); const e = sstep(0, 1, camAnim.k); camera.position.lerpVectors(camAnim.p0, camAnim.p1, e); controls.target.lerpVectors(camAnim.t0, camAnim.t1, e); if (camAnim.f0 !== camAnim.f1) { camera.fov = lerp(camAnim.f0, camAnim.f1, e); camera.updateProjectionMatrix(); } if (camAnim.k >= 1) camAnim = null; moved = true; }
  else if (camera.fov > FOV + 0.5 && camera.position.distanceTo(controls.target) > 2) { camera.fov = Math.max(FOV, camera.fov - dt * 60); camera.updateProjectionMatrix(); moved = true; }
  controls.update();
  const fl0 = -E.h + 0.25; if (PORT.visible && camera.position.y < fl0) { camera.position.y = fl0; camera.lookAt(controls.target); }                       // nicht unter den Boden
  if (moved || fl || dirty || lit || E.rot > 0.5 || E.eng > 0.5 || E.seq || E.mode !== 'ground' || Math.abs(E.doors - doorNow) > 0.001) { scene.updateMatrixWorld(); updateLabels(); renderer.render(scene, camera); dirty = false; }
  syncRun(); drawCharts(); drawPanel();
}
function frame(now) { if (!running) return; requestAnimationFrame(frame); const dt = clamp((now - lastT) / 1000, 0, 0.25); lastT = now; tick(dt); }
