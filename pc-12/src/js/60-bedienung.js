/* PC-12, Teil 60: Bedienung. Sichtbarkeit, Triebwerksschnitt, Schnellwahl, Teileliste, Lektionen, Beschriftungen, Antippen, Kamera,
   Strömungspunkte und die Schleife, die alles bewegt und zeichnet. */
/* ---------- Sichtbarkeit und Material ---------- */
function hiOf(m) {
  if (!m.isMeshStandardMaterial) return m.userData.hi || m;
  if (!m.userData.hi) { const h = m.clone(); h.emissive = lin(0xff9a00); h.emissiveIntensity = 0.42; h.clippingPlanes = m.clippingPlanes; h.onBeforeCompile = m.onBeforeCompile; h.customProgramCacheKey = m.customProgramCacheKey; h.userData = { isHi: true }; m.userData.hi = h; }
  return m.userData.hi;
}
const mapMat = (m, fn) => Array.isArray(m) ? m.map(fn) : fn(m);
const isGhost = p => p.ghost, CTLM = [MAT.skinC, MAT.navyC, MAT.finC, WMAT[0][1], WMAT[1][1]];                // CTLM: Haut der Ruder
const HIDEIN = { wiring: 1, 'boot-air-supply': 1, 'control-cables': 1, structure: 1, 'fuel-lines': 1, 'power-distribution': 1, 'oxygen-system': 1, 'air-conditioning': 1, 'fire-detector': 1 };          // liegt hinter der Verkleidung
function partShown(p) { return p.on && !(inCockpit && (HIDEIN[p.id] || p.grp === 'engine' || p.id === 'pilot' && nearPilot)); }
const syncInside = () => parts.forEach(p => { p.g.visible = partShown(p); });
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
  const o = S.skin, set = (list, k) => list.forEach(m => { m.transparent = k < 0.995; m.opacity = k; m.depthWrite = k > 0.6; const a = m.map && m.map.hole ? (k < 0.995 ? 0.02 : 0.5) : 0; if (m.alphaTest !== a) { m.alphaTest = a; m.needsUpdate = true; } if (m.clearcoat !== undefined) { m.clearcoat = 0.8 * k; m.envMapIntensity = 0.75 * k; } });          // Fenster sind Löcher im Bild der Haut
  set(SKINS, o); const solo = o < 0.5 && byId.ailerons.on && !byId['main-tanks'].on; set(CTLM, solo ? 1 : o); [MAT.boot].forEach(m => { m.transparent = o < 0.5; m.opacity = o < 0.5 ? 0.55 : 1; });
  MAT.glass.opacity = 0.05 + 0.39 * o;
  capMeshes.forEach(m => { m.visible = S.cut && !isGhost(partOf(m)); });
  paintSky(false, S.skin); dirty = true; syncList();
}

/* ---------- Einstellungen einer Lektion oder Schnellwahl ---------- */
function applySet(s) {
  const only = s.only ? s.only.concat(['airframe']) : null;
  parts.forEach(p => { p.ghost = false; p.on = only ? only.indexOf(p.grp) >= 0 : true; });
  (s.show || []).forEach(id => { byId[id].on = true; }); (s.hide === 'ONLYENG' ? ONLYENG : s.hide || []).forEach(id => { byId[id].on = false; }); (s.ghost || []).forEach(id => { byId[id].ghost = true; byId[id].on = true; });
  S.skin = s.skin == null ? 1 : s.skin; S.cut = !!s.cut; S.hud = s.hud || false; S.lblIds = s.labels || []; S.ovr = s.ovr || ''; S.motion = s.motion || 'real'; S.pause = REDUCED;      // wer weniger Bewegung wünscht, startet die Animation selbst (Reiter Fly, Motion)
  S.pv = null; S.sharp = false; S.im = S.lowf = 0; setRun(s.run || 'off');
  if (S.hud) $('hint').classList.add('gone');
  placeRoot(0); applyVis(); syncView(); syncRun(true);
  S.base = s;
  if (s.cam) goCam(s.cam, s.wide);
  if (s.then) act(s.then);
}
const ONLYENG = ['cowling', 'fuselage', 'windshield', 'cabin-windows', 'passenger-door', 'cargo-door', 'emergency-exit', 'fin', 'stabiliser', 'ventral-fins', 'structure', 'wings', 'winglets', 'flap-fairings', 'weather-radar', 'antennas'];
const PRESETS = [
  { id: 'all', n: 'Aircraft', set: { cam: CAMS.home, wide: true, run: 'off' } },
  { id: 'xray', n: 'See-through', set: { cam: CAMS.above, wide: true, skin: 0.1, run: 'off' } },
  { id: 'cockpit', n: 'Cockpit', set: { cam: CAMS.cockpit, run: 'cruise' } },
  { id: 'cabin', n: 'Cabin', set: { cam: CAMS.cabin, run: 'cruise' } },
  { id: 'cut', n: 'Engine cutaway', set: { cam: CAMS.engine, cut: true, motion: 'slow', run: 'idle', only: ['engine', 'prop'], hide: ONLYENG } },
  { id: 'gear', n: 'Landing gear', set: { cam: CAMS.gear, wide: true, run: 'off' } },
  { id: 'fuel', n: 'Fuel', set: { cam: CAMS.fuel, wide: true, skin: 0.1, run: 'off', only: ['fuel'] } },
  { id: 'elec', n: 'Electrics', set: { cam: CAMS.elec, wide: true, skin: 0.1, run: 'idle', only: ['elec'] } },
  { id: 'ice', n: 'Ice protection', set: { cam: CAMS.wing, wide: true, skin: 0.14, run: 'ice', only: ['ice', 'prop'], then: 'boots:1' } },
  { id: 'air', n: 'Cabin air', set: { cam: CAMS.cabinX, wide: true, skin: 0.12, run: 'cruise', only: ['air', 'cabin'], hide: ['cabin-interior'] } },
  { id: 'ctl', n: 'Controls', set: { cam: CAMS.elec, wide: true, skin: 0.1, run: 'off', only: ['lines', 'ctl'], then: 'seq:check' } }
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
  if (a === 'solo') { parts.forEach(q => { q.on = q.grp === p.grp || q.grp === 'airframe'; q.ghost = false; }); if (S.skin > 0.5 && p.grp !== 'airframe') S.skin = 0.1; applyVis(); syncView(); renderInfo(); }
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
  const items = LESSONS.map((L, i) => { if (L.g) return L; LES_IDX.push(i); const live = (L.acts || []).some(a => !/^(cam|skin|motion|cut|preset|tab|ovr):/.test(a[1])); return Object.assign({}, L, { labels: (L.set.labels || []).length > 3 ? L.set.labels.map(id => INFO[id].n) : undefined, b: L.b + (live ? '<div class="note" data-note></div>' : ''), acts: (L.acts || []).map(a => [a[1], a[0]]) }); });
  LES = Rahmen.lessons({ el: '#lessons', items, key: 'pc-12', open: k => lesson(LES_IDX[k]), act });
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
  setSeg('cutSeg', 'x', S.cut ? '1' : '0'); setSeg('ovrSeg', 'o', S.ovr);
  $('lblBtn').checked = S.labels; $('flowBtn').checked = S.flows;
}
function buildView() {
  $('skin').addEventListener('input', e => { S.skin = +e.target.value / 100; applyVis(); syncView(); });
  $('cutSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.cut = b.dataset.x === '1'; applyVis(); syncView(); });
  $('ovrSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.ovr = b.dataset.o; dirty = true; syncView(); });
  $('lblBtn').addEventListener('change', e => { S.labels = e.target.checked; dirty = true; }); $('flowBtn').addEventListener('change', e => { S.flows = e.target.checked; dirty = true; });
  $('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });
  $('howTo').innerHTML = [['Rotate', 'Drag with the mouse or with one finger.'], ['Zoom', 'Mouse wheel or pinch with two fingers.'], ['Pan', 'Right mouse button, or drag with two fingers.'], ['Select', 'Click or tap a part: its description appears under Parts.'], ['Zoom to a part', 'Double-click or double-tap it.'], ['Lessons', 'Each lesson sets up the model; the buttons inside a lesson operate it.'], ['Fly', 'Start the engine, take off, land, choose a flight condition and work every switch.']].map(q => '<li><b>' + q[0] + '</b><span>' + q[1] + '</span></li>').join('');
  $('sysLegend').innerHTML = [['Fuel', SYS.fuel], ['Oil', SYS.oil], ['Engine air', SYS.air], ['Hot gas', SYS.hot], ['Bleed air', SYS.bleed], ['Electrical', SYS.elec], ['Ice protection', SYS.ice], ['Cabin air', SYS.cabin], ['Oxygen', SYS.oxy]].map(q => '<span><i style="--c:' + q[1] + '"></i>' + q[0] + '</span>').join('');
  if (TOUCH) $('ctlTxt').textContent = 'One finger rotates, two fingers zoom and pan. Double-tap a part to move the camera close to it.';
}
function syncInfo() {
  $('specs').innerHTML = [['14.40 m', 'Length'], ['16.28 m', 'Wing span'], ['4.26 m', 'Height'], ['25.81 m²', 'Wing area'], ['4740 kg', 'Maximum take-off mass'], ['4500 kg', 'Maximum landing mass'], ['4100 kg', 'Maximum zero fuel mass'], ['1200 shp', 'Pratt & Whitney Canada PT6E-67XP, flat rated'], ['2.67 m', 'Hartzell five-blade propeller, 1700 rpm'], ['1522 litres', 'Usable fuel'], ['290 kt', 'Maximum cruise speed'], ['240 kt, Mach 0.49', 'VMO and MMO'], ['30 000 ft', 'Maximum operating altitude'], ['5.75 psi', 'Maximum cabin pressure difference'], ['758 m', 'Take-off over 50 ft'], ['661 m', 'Landing over 50 ft']].map(q => '<li><b>' + q[0] + '</b><span>' + q[1] + '</span></li>').join('');
}

/* ---------- Beschriftungen: Schild neben dem Bauteil, mit Linie zum Ankerpunkt ---------- */
const lblEl = {}, _p = new T.Vector3(), ov = $('ov'), ovx = ov.getContext('2d');
function label(id) { if (!lblEl[id]) { const d = document.createElement('div'); d.className = 'lbl'; d.textContent = INFO[id].n; const g = GROUPS.filter(q => q.id === byId[id].grp)[0]; d.style.setProperty('--c', g.c); $('labels').appendChild(d); lblEl[id] = d; } return lblEl[id]; }
const FACE = { 'passenger-door': -1, 'cargo-door': -1, 'emergency-exit': 1 };
function updateLabels() {
  const w = stage.clientWidth, h = stage.clientHeight, want = {}, list = [], small = w < 520, off = small ? 46 : 78, lh = small ? 20 : 24;
  if (ov.width !== Math.round(w * DPR) || ov.height !== Math.round(h * DPR)) { ov.width = Math.round(w * DPR); ov.height = Math.round(h * DPR); }
  ovx.setTransform(DPR, 0, 0, DPR, 0, 0); ovx.clearRect(0, 0, w, h);
  if (S.labels && !inCockpit) S.lblIds.slice(0, small ? 5 : 12).forEach(id => { want[id] = 1; }); if (S.sel) want[S.sel.id] = 1;
  for (const id in lblEl) if (!want[id]) lblEl[id].style.visibility = 'hidden';
  for (const id in want) {
    const p = byId[id], a = INFO[id].a, el = label(id);
    if (!p.g.visible || !a) { el.style.visibility = 'hidden'; continue; }
    if (FACE[id] && S.skin > 0.9) { _v3.copy(camera.position); root.worldToLocal(_v3); if (_v3.z * FACE[id] < 0.6) { el.style.visibility = 'hidden'; continue; } }          // Tür auf der abgewandten Seite
    toWorld(_p.set(a[0], a[1], a[2])).project(camera);
    if (_p.z > 1 || _p.z < -1 || Math.abs(_p.x) > 1 || Math.abs(_p.y) > 1) { el.style.visibility = 'hidden'; continue; }
    const ax = (_p.x + 1) / 2 * w, ay = (1 - _p.y) / 2 * h, lw = el._w || (el.offsetWidth > 24 ? (el._w = el.offsetWidth) : 0) || INFO[id].n.length * (small ? 6.3 : 7.4) + (small ? 26 : 32);
    let dx = ax - w / 2, dy = ay - h * 0.52; const dl = Math.hypot(dx, dy); if (dl < 8) { dx = 0; dy = -1; } else { dx /= dl; dy /= dl; }
    list.push({ el: el, ax: ax, ay: ay, x: ax + dx * off * 1.25 + (dx < 0 ? -lw : 0), y: ay + dy * off - lh / 2, w: lw, sel: S.sel === p });
  }
  const hud = $('hud'), hw = S.hud ? hud.offsetWidth + 14 : 0, hh = S.hud ? hud.offsetTop + hud.offsetHeight + 8 : 0;
  list.forEach(l => { l.x = clamp(l.x, 6, w - l.w - 6); l.y = clamp(l.y, small ? 34 : 44, h - (small ? 78 : 92)); if (hw && l.x + l.w > w - hw && l.y < hh) l.y = hh; });
  list.sort((a, b) => a.y - b.y);
  for (let pass = 0; pass < 3; pass++) for (let i = 1; i < list.length; i++) for (let j = 0; j < i; j++) { const a = list[j], b = list[i]; if (b.x < a.x + a.w + 6 && a.x < b.x + b.w + 6 && Math.abs(b.y - a.y) < lh + 2) b.y = a.y + lh + 2; }
  const low = h - (small ? 78 : 92);                                                    // unten beginnt die Leiste mit den Ansichten: Schilder, die darunter gerieten, rücken wieder hoch
  for (let i = list.length - 1; i >= 0; i--) { const a = list[i]; a.y = Math.min(a.y, low); for (let n = 0, hit = true; hit && n < 8; n++) { hit = false; for (let j = i + 1; j < list.length; j++) { const b = list[j]; if (b.x < a.x + a.w + 6 && a.x < b.x + b.w + 6 && Math.abs(b.y - a.y) < lh + 1.5) { a.y = b.y - lh - 2; hit = true; } } } }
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
  const hits = ray.intersectObjects([root], true);
  for (let i = 0; i < hits.length; i++) {
    const h = hits[i], o = h.object; if (o.userData.cap || o === flowMesh || !o.isMesh || !shownDeep(o)) continue;
    const p = partOf(o); if (!p || isGhost(p)) continue;
    const mat = Array.isArray(o.material) ? o.material[h.face ? h.face.materialIndex : 0] : o.material; if (!mat || mat.userData.glass || mat === MAT.glass) continue;
    if (mat.map && mat.map.hole && h.uv && skinHole(mat.map, h.uv)) continue; if (mat.transparent && mat.opacity < 0.5) continue;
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
let camAnim = null, nearPilot = false;
const FOV = 32;
function flyTo(p, t, dur, fov) {
  fov = fov || FOV;
  if (TESTMODE || REDUCED || dur === 0) { camera.position.copy(p); controls.target.copy(t); camera.fov = fov; camera.updateProjectionMatrix(); controls.update(); dirty = true; return; }
  camAnim = { p0: camera.position.clone(), t0: controls.target.clone(), f0: camera.fov, p1: p, t1: t, f1: fov, k: 0, dur: dur || 1.0 };
}
let inCockpit = false, lastCam = null;                                                    // lastCam: letzte feste Ansicht, solange niemand selbst dreht; nach einer neuen Bildgrösse wird sie neu eingepasst
function goCam(c, wide) { lastCam = [c, wide]; const was = inCockpit, np = nearPilot; inCockpit = !!c[6]; nearPilot = c === CAMS.cockpit || c === CAMS.lever; if (was !== inCockpit || np !== nearPilot) syncInside(); const t = toWorld(V(c[3], c[4], c[5])), p = toWorld(V(c[0], c[1], c[2])), k = c[6] ? 1 : wide ? clamp(1.72 / camera.aspect, 1, 3.2) : clamp(1.25 / camera.aspect, 1, 2); p.sub(t).multiplyScalar(k).add(t); if (S.hud && !c[6] && camera.aspect < 1.75) { const f = t.clone().sub(p), L = f.length(), r = f.normalize().clone().cross(V(0, 1, 0)).normalize(), h = V(0, 1, 0).multiplyScalar((innerWidth < 700 ? 0.12 : 0.075) * L).addScaledVector(r, 0.02 * L); p.add(h); t.add(h); }      /* Platz für die Anzeige oben rechts */
  flyTo(p, t, undefined, c[6]); }
/* In Lektionen, die nur einzelne Systeme zeigen, wird für den Blick nach innen das ganze Flugzeug eingeblendet und danach wieder zurückgestellt */
function insideView(on) {
  if (on && !S.pv && (S.skin < 0.9 || S.cut || !byId['instrument-panel'].on || !byId['cabin-interior'].on || !byId.fuselage.on)) { S.pv = { skin: S.skin, cut: S.cut, on: parts.map(p => [p, p.on, p.ghost]) }; S.skin = 1; S.cut = false; parts.forEach(p => { p.on = true; p.ghost = false; }); applyVis(); syncView(); }
  else if (!on && S.pv) { const v = S.pv; S.pv = null; S.skin = v.skin; S.cut = v.cut; v.on.forEach(q => { q[0].on = q[1]; q[0].ghost = q[2]; }); applyVis(); syncView(); }
}
const WHOLE = { home: 1, side: 1, front: 1, top: 1, rear: 1, below: 1 };
function goView(n) { if (n === 'below' && E.scene !== 'air') n = 'gear'; if (CAMS[n]) { if (!CAMS[n][6]) insideView(false); if (CAMS[n][6] || WHOLE[n] && !byId.fuselage.on && !byId.wings.on) insideView(true); } if (CAMS[n]) goCam(CAMS[n], ['cockpit', 'lever', 'cabin', 'cut', 'engine', 'turb', 'hub', 'sep', 'nlg', 'mlg'].indexOf(n) < 0); }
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
  let n = 0; FLOWS.forEach(f => { f.i0 = n; n += f.n; f.act = null; });
  flowMesh = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial({ toneMapped: false }), n);
  flowMesh.instanceMatrix.setUsage(T.DynamicDrawUsage); flowMesh.frustumCulled = false; flowMesh.raycast = function () {}; flowMesh.renderOrder = 3;
  const c = new T.Color(); FLOWS.forEach(f => { c.set(f.col).convertSRGBToLinear(); for (let i = 0; i < f.n; i++) { flowMesh.setColorAt(f.i0 + i, c); flowMesh.setMatrixAt(f.i0 + i, _z4); } });
  root.add(flowMesh);
}
/* Strömung in verdeckten Leitungen nur zeigen, wenn man hineinsieht */
function flowOpen(p, f) { if (f.eng) return S.cut || S.skin < 0.6 && !byId['gas-generator-case'].on; return S.skin < 0.6 || p === P_SEP || p.grp === 'engine' && !byId.cowling.on || p === P_DUCT && inCockpit; }
function updateFlows(dt) {
  let any = false, ch = false;
  const big = inCockpit ? 0.35 : clamp(camera.position.distanceTo(controls.target) / 4, 0.7, 2.8);        // aus der Ferne grössere Punkte
  for (let k = 0; k < FLOWS.length; k++) {
    const f = FLOWS[k], p = f.part, on = S.flows && (!p || (p.g.visible && flowOpen(p, f))) && (!f.on || f.on());
    if (!on) { if (f.act !== false) { for (let i = 0; i < f.n; i++) flowMesh.setMatrixAt(f.i0 + i, _z4); f.act = false; ch = true; } continue; }
    const r = f.rate ? f.rate() : 1; f.ph = mod(f.ph + f.v * r * dt / f.path.len, 1);
    for (let i = 0; i < f.n; i++) { f.path.at((f.ph + i / f.n) % 1, _v3); _m4.makeScale(f.size * big, f.size * big, f.size * big).setPosition(_v3); flowMesh.setMatrixAt(f.i0 + i, _m4); }
    f.act = true; any = true; ch = true;
  }
  if (ch) flowMesh.instanceMatrix.needsUpdate = true;
  return any;
}

/* ---------- Lage des Flugzeugs in der Szene: gedreht wird um den Schwerpunkt. Im Cockpit geht die Kamera mit ---------- */
const _m0 = new T.Matrix4(), _m1 = new T.Matrix4(), _cg = new T.Vector3();
function placeRoot(dt) {
  const sh = E.fly && !REDUCED ? E.buf * 0.35 * D2R : 0, rw = E.scene === 'runway'; _m0.copy(root.matrixWorld);
  root.rotation.set(E.bank * D2R + sh * Math.sin(tAnim * 71), -E.yaw * D2R, E.pit * D2R + sh * 0.5 * Math.sin(tAnim * 57), 'YZX');
  const piv = rw && E.h < 0.6 ? MAINW : CG;                                               // am Boden dreht das Flugzeug um die Haupträder
  if (E.fly) { root.updateMatrix(); _cg.copy(piv).applyEuler(root.rotation); root.position.copy(piv).sub(_cg); } else root.position.set(0, 0, 0);
  root.updateMatrixWorld(true); moveCuts(); moveGround(E, dt);
  if (inCockpit && dt) { _m1.copy(_m0).invert().premultiply(root.matrixWorld); [camera.position, controls.target].concat(camAnim ? [camAnim.p0, camAnim.p1, camAnim.t0, camAnim.t1] : []).forEach(v => v.applyMatrix4(_m1)); camera.up.set(0, 1, 0).applyQuaternion(root.quaternion); } else if (!inCockpit) camera.up.set(0, 1, 0);
}

/* ---------- Schleife ---------- */
let engKey = '', simAcc = 0, tAnim = 0, lastT = 0, loopOn = true, poseKey = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const was = camera.aspect; camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; if (lastCam && Math.abs(was / camera.aspect - 1) > 0.02) goCam(lastCam[0], lastCam[1]); }
/* Drehzahlen im Bild (Umdrehungen je Sekunde bei 100 %): sichtbar verlangsamt, in der Zeitlupe noch einmal deutlich */
const RATE = { real: 1, slow: 0.05 };
function tick(dt) {
  tAnim += dt; if (!S.pause) simAcc += Math.min(dt, 0.25);                       // auch bei wenigen Bildern je Sekunde läuft der Ablauf in Echtzeit
  let n = 0; while (simAcc >= 1 / 60 - 1e-9 && n++ < 16) { moveExtra(1 / 60); stepSim(E, 1 / 60); simAcc -= 1 / 60; }
  let moved = false; const pt = S.pause ? 0 : dt; S.slow = RATE[S.motion] || 1; if (S.act !== 'off' || E.betaX == null) S.sharp = S.motion === 'slow' || S.pause;
  placeRoot(pt);
  const key = [E.flap, E.ail, E.elev, E.rud, E.trim, E.gear, E.emer, E.door, E.cdoor, E.boot, E.lev, E.stX, E.stY, E.ped, E.bank, E.pit, E.yaw, E.comp, E.push, E.pax, E.cargo, E.cgoAft, E.rwx, E.h, S.ovr, E.boots].join();
  if (key !== poseKey || E.shake) { poseKey = key; moved = true; setSurfaces(E); setGear(E); setInside(E); P_BAG.crates.position.x = E.cgoAft ? -0.55 : 0; P_SEAT.g.visible = partShown(P_SEAT) && !P_BAG.crates.visible; }
  const eng = [E.e.np, E.e.ng, E.e.beta, E.sep, E.fuel, E.mask, E.volts > 18, E.sw.nav, E.sw.land, E.sw.strobe, E.icing, S.wsh, S.sharp].join(); if (eng !== engKey || E.e.np || E.e.ng || E.sw.strobe) { engKey = eng; moved = true; }
  updateOvr(); setProp(E, pt); setEngine(E, pt); setSystems(E, pt); if (LAMPS.land[0].visible) LAMPS.land.forEach(l => { l.getWorldPosition(_p); l.material.opacity = sstep(-0.05, 0.45, _p.sub(camera.position).normalize().negate().dot(_v3.set(1, 0, 0).applyQuaternion(root.quaternion))); }); if (byId.displays.g.visible && (inCockpit || camera.position.distanceTo(root.position) < 9)) drawDisplays(E); const fl = updateFlows(pt);
  if (camAnim) { camAnim.k = Math.min(1, camAnim.k + dt / camAnim.dur); const e = sstep(0, 1, camAnim.k); camera.position.lerpVectors(camAnim.p0, camAnim.p1, e); controls.target.lerpVectors(camAnim.t0, camAnim.t1, e); if (camAnim.f0 !== camAnim.f1) { camera.fov = lerp(camAnim.f0, camAnim.f1, e); camera.updateProjectionMatrix(); } if (camAnim.k >= 1) camAnim = null; moved = true; }
  else if (camera.fov > FOV + 0.5 && camera.position.distanceTo(controls.target) > 2.4) { inCockpit = false; syncInside(); camera.fov = Math.max(FOV, camera.fov - dt * 60); camera.updateProjectionMatrix(); moved = true; }      // aus dem Cockpit herausgezoomt: wieder der normale Bildwinkel
  controls.update();
  const fy = E.scene === 'air' ? -1e9 : E.scene === 'runway' ? -E.h + 0.15 : GROUND + 0.06; if (camera.position.y < fy) camera.position.y = fy;                    // nicht unter den Boden
  if (!S.mute && (moved || fl || dirty || E.seq || (E.fly && !S.pause))) { updateLabels(); renderer.render(scene, camera); dirty = false; }
  syncRun(); drawCharts();
}
function frame(now) { if (!loopOn) return; requestAnimationFrame(frame); const dt = clamp((now - lastT) / 1000, 0, 0.25); lastT = now; tick(dt); }
