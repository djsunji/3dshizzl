/* F-35B, Teil 60: Bedienung (Grundlage aus f-22/). Sichtbarkeit, Schnitt, Schnellwahl, Teileliste, Lektionen, Beschriftungen, Antippen, Kamera,
   Strömungspunkte und die Schleife, die alles bewegt und zeichnet. */
/* ---------- Sichtbarkeit und Material ---------- */
function hiOf(m) {
  if (!m.isMeshStandardMaterial) return m.userData.hi || m;
  if (!m.userData.hi) { const h = m.clone(); h.emissive = lin(0xff9a00); h.emissiveIntensity = 0.42; h.clippingPlanes = m.clippingPlanes; h.onBeforeCompile = m.onBeforeCompile; h.customProgramCacheKey = m.customProgramCacheKey; h.userData = { isHi: true }; m.userData.hi = h; }
  return m.userData.hi;
}
const mapMat = (m, fn) => Array.isArray(m) ? m.map(fn) : fn(m);
const isGhost = p => p.ghost;
function partShown(p) { return p.on && !(p.id === 'pilot' && inCockpit); }
const CUTG = ['airframe', 'ctl', 'gear', 'stores', 'fuel', 'hyd', 'elec', 'light', 'avio'];             // im Schnitt fällt bei diesen Gruppen die rechte Hälfte weg; Hubsystem und Triebwerk haben eigene Schnittflächen
function paintPart(p) {
  const sk = S.cut && CUTG.indexOf(p.grp) >= 0 && p.id !== 'canopy';
  const gh = isGhost(p), hi = S.sel === p && !gh;
  p.g.traverse(m => {
    if (!m.isMesh || m.userData.cap || m === flowMesh || partOf(m) !== p) return;
    if (m.userData.m0 === undefined) m.userData.m0 = m.material;
    m.material = gh ? mapMat(m.userData.m0, ghostOf) : hi ? mapMat(m.userData.m0, hiOf) : sk && !m.isInstancedMesh ? mapMat(m.userData.m0, skinCut) : m.userData.m0;
  });
}
function applyVis() {
  cutOn = S.cut;
  parts.forEach(p => { p.g.visible = partShown(p); if (p.g.visible) paintPart(p); });
  const o = S.skin, set = (list, k) => list.forEach(m => { m.transparent = k < 0.995; m.opacity = k; m.depthWrite = k > 0.6; });
  set(SKINS, o);
  DECALS.forEach(m => { m.opacity = o; m.visible = o > 0.04; });
  MAT.glass.opacity = inCockpit ? 0.06 : 0.12 + 0.52 * o;
  capMeshes.forEach(m => { m.visible = S.cut && !isGhost(partOf(m)); });
  paintSky(false, S.skin); dirty = true; syncList();
}

/* ---------- Einstellungen einer Lektion oder Schnellwahl ---------- */
function applySet(s) {
  const only = s.only ? s.only.concat(['airframe']) : null;
  parts.forEach(p => { p.ghost = false; p.on = only ? only.indexOf(p.grp) >= 0 : true; });
  (s.show || []).forEach(id => { byId[id].on = true; }); (s.hide || []).forEach(id => { byId[id].on = false; }); (s.ghost || []).forEach(id => { byId[id].ghost = true; byId[id].on = true; });
  S.skin = s.skin == null ? 1 : s.skin; S.cut = !!s.cut; S.hud = s.hud || false; S.lblIds = s.labels || []; S.ovr = s.ovr || ''; S.motion = s.motion || 'real'; S.pause = REDUCED;      // wer weniger Bewegung wünscht, startet die Animation selbst (Reiter Fly, Motion)
  setRun(s.run); if (s.cut) E.sw.land = false; if (S.hud === 'fuel') E.fuelX = 60; 
  if (S.hud) $('hint').classList.add('gone');
  placeRoot(0); applyVis(); syncView(); syncRun(true);
  S.pv = null; S.base = s;
  if (s.cam) goCam(s.cam, s.wide);
  if (s.then) act(s.then);
}
const PRESETS = [
  { id: 'all', n: 'Aircraft', set: { cam: CAMS.home, wide: true } },
  { id: 'hover', n: 'Hover', set: { cam: CAMS.low, wide: true, run: 'hover', ovr: 'lift', hud: 'lift' } },
  { id: 'lift', n: 'Lift system', set: { cam: CAMS.above, wide: true, run: 'hover', skin: 0.1, only: ['lift', 'engine'], hide: ['intake-ducts'] } },
  { id: 'cut', n: 'Cut open', set: { cam: CAMS.cut, cut: true, hide: ['tank-1', 'tank-2', 'tank-3', 'fuel-lines'], motion: 'slow', run: 'hover' } },
  { id: 'xray', n: 'See-through', set: { cam: CAMS.above, wide: true, skin: 0.1 } },
  { id: 'gear', n: 'Landing gear', set: { cam: [11.5, -1.4, -12.5, 1.0, 1.5, 0], wide: true, run: 'gear' } },
  { id: 'bays', n: 'Weapon bays', set: { cam: CAMS.bays, wide: true, run: 'cruise', then: 'bay:1' } },
  { id: 'cockpit', n: 'Cockpit', set: { cam: CAMS.cockpit, run: 'hover' } },
  { id: 'ship', n: 'On the ship', set: { cam: CAMS.deck, wide: true, run: 'deck' } },
  { id: 'fuel', n: 'Fuel', set: { cam: CAMS.fuel, wide: true, skin: 0.1, only: ['fuel', 'engine'] } },
  { id: 'elec', n: 'Electrics and actuators', set: { cam: CAMS.elec, wide: true, run: 'idle', skin: 0.1, only: ['elec', 'hyd', 'ctl', 'avio'], hide: ['intake-ducts'] } }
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
  const items = LESSONS.map((L, i) => { if (L.g) return L; LES_IDX.push(i); const live = (L.acts || []).some(a => /^(seq|mass|wx|cg|lid|dump|heavy|thr|nz|mach|bank|pull|gear|gen|off|can|bay|prb|alt|fill|stick)(:|$)/.test(a[1])); return Object.assign({}, L, { labels: L.set.labels && L.set.labels.map(id => INFO[id].n), b: L.b + (live ? '<div class="note" data-note></div>' : ''), acts: (L.acts || []).map(a => [a[1], a[0]]) }); });
  LES = Rahmen.lessons({ el: '#lessons', items, key: 'f-35b', open: k => lesson(LES_IDX[k]), act });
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
  $('cutSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.cut = b.dataset.x === '1'; if (S.cut) { S.skin = 1; goView('cut'); } else if (!S.cut) S.skin = 1; applyVis(); syncView(); });
  $('ovrSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.ovr = b.dataset.o; const o = S.ovr; if (o === 'mach' || o === 'intake') { if (E.M < 1.2 || !E.fly || E.jet) act('mach:1.6'); } else if (o === 'lift' || o === 'jets') { if (!E.jet) act('run:hover'); } else if (o === 'share') { if (!E.jet) act('seq:decel'); } else if (o === 'forces') { if (!E.fly || E.jet) act('bank:60'); } S.ovr = o; dirty = true; syncView(); });
  $('lblBtn').addEventListener('change', e => { S.labels = e.target.checked; dirty = true; }); $('flowBtn').addEventListener('change', e => { S.flows = e.target.checked; dirty = true; });
  $('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });
  $('howTo').innerHTML = [['Rotate', 'Drag with the mouse or with one finger.'], ['Zoom', 'Mouse wheel or pinch with two fingers.'], ['Pan', 'Right mouse button, or drag with two fingers.'], ['Select', 'Click or tap a part: its description appears under Parts.'], ['Zoom to a part', 'Double-click or double-tap it.'], ['Lessons', 'Each lesson sets up the model; the buttons inside a lesson operate it.'], ['Fly', 'Convert, hover, take off and land by yourself, start the engine, and work every switch.']].map(q => '<li><b>' + q[0] + '</b><span>' + q[1] + '</span></li>').join('');
  $('sysLegend').innerHTML = [['Fuel', SYS.fuel], ['Oil', SYS.oil], ['Air', SYS.air], ['Hot gas', SYS.hot], ['Electrical', SYS.elec], ['Cold jet of the lift fan', JC.fan], ['Hot jet of the nozzle', JC.noz], ['Roll posts', JC.rp], ['Flight control computers', SYS.ctl], ['Radar', SYS.radar]].map(q => '<span><i style="--c:' + q[1] + '"></i>' + q[0] + '</span>').join('');
  if (TOUCH) $('ctlTxt').textContent = 'One finger rotates, two fingers zoom and pan. Double-tap a part to move the camera close to it.';
}
function syncInfo() {
  $('specs').innerHTML = [['15.60 m', 'Length'], ['10.70 m', 'Wing span'], ['4.36 m', 'Height'], ['42.7 m²', 'Wing area'], ['14.7 t', 'Empty mass'], ['27.2 t', 'Maximum take-off mass'], ['182 kN', 'Thrust with afterburner, F135-PW-600'], ['181 kN', 'Vertical thrust in hover'], ['5940 kg', 'Internal fuel'], ['17.6 t', 'Hover mass at sea level, 15 °C'], ['Mach 1.6', 'Maximum speed'], ['50 000 ft', 'Service ceiling'], ['7 g', 'Load factor limit'], ['18 March 2010', 'First vertical landing']].map(q => '<li><b>' + q[0] + '</b><span>' + q[1] + '</span></li>').join('');
}

/* ---------- Beschriftungen: Schild neben dem Bauteil, mit Linie zum Ankerpunkt ---------- */
const lblEl = {}, _p = new T.Vector3(), ov = $('ov'), ovx = ov.getContext('2d');
function label(id) { if (!lblEl[id]) { const d = document.createElement('div'); d.className = 'lbl'; d.textContent = INFO[id].n; const g = GROUPS.filter(q => q.id === byId[id].grp)[0]; d.style.setProperty('--c', g.c); $('labels').appendChild(d); lblEl[id] = d; } return lblEl[id]; }
function updateLabels() {
  const w = stage.clientWidth, h = stage.clientHeight, want = {}, list = [], small = w < 520, off = small ? 46 : 78, lh = small ? 20 : 24;
  if (ov.width !== Math.round(w * DPR) || ov.height !== Math.round(h * DPR)) { ov.width = Math.round(w * DPR); ov.height = Math.round(h * DPR); }
  ovx.setTransform(DPR, 0, 0, DPR, 0, 0); ovx.clearRect(0, 0, w, h);
  if (S.labels && !inCockpit) S.lblIds.slice(0, small ? 3 : 12).forEach(id => { want[id] = 1; }); if (S.sel) want[S.sel.id] = 1;
  for (const id in lblEl) if (!want[id]) lblEl[id].style.visibility = 'hidden';
  for (const id in want) {
    const p = byId[id], a = INFO[id].a, el = label(id);
    if (!p.g.visible || !a) { el.style.visibility = 'hidden'; continue; }
    toWorld(_p.set(a[0], a[1], a[2])).project(camera);
    if (_p.z > 1 || _p.z < -1 || Math.abs(_p.x) > 1 || Math.abs(_p.y) > 1) { el.style.visibility = 'hidden'; continue; }
    const ax = (_p.x + 1) / 2 * w, ay = (1 - _p.y) / 2 * h, lw = el._w || (el.offsetWidth > 24 ? (el._w = el.offsetWidth) : 0) || INFO[id].n.length * (small ? 6.3 : 7.4) + (small ? 26 : 32);
    let dx = ax - w / 2, dy = ay - h * 0.52; const dl = Math.hypot(dx, dy); if (dl < 8) { dx = 0; dy = -1; } else { dx /= dl; dy /= dl; }
    list.push({ el: el, ax: ax, ay: ay, x: ax + dx * off * 1.25 + (dx < 0 ? -lw : 0), y: ay + dy * off - lh / 2, w: lw, sel: S.sel === p });
  }
  const hud = $('hud'), hw = S.hud ? hud.offsetWidth + 14 : 0, hh = S.hud ? hud.offsetTop + hud.offsetHeight + 8 : 0;
  list.forEach(l => { l.x = clamp(l.x, 6, w - l.w - 6); l.y = clamp(l.y, small ? 34 : 44, h - (small ? 66 : 92)); if (hw && l.x + l.w > w - hw && l.y < hh) l.y = hh; });
  list.sort((a, b) => a.y - b.y);
  for (let pass = 0; pass < 3; pass++) for (let i = 1; i < list.length; i++) for (let j = 0; j < i; j++) { const a = list[j], b = list[i]; if (b.x < a.x + a.w + 6 && a.x < b.x + b.w + 6 && Math.abs(b.y - a.y) < lh + 2) b.y = a.y + lh + 2; }
  const low = h - (small ? 66 : 92);                                                    // unten beginnt die Leiste mit den Ansichten: Schilder, die darunter gerieten, rücken wieder hoch
  for (let i = list.length - 1; i >= 0; i--) { const a = list[i]; a.y = Math.min(a.y, low); for (let j = i + 1; j < list.length; j++) { const b = list[j]; if (b.x < a.x + a.w + 6 && a.x < b.x + b.w + 6 && b.y - a.y < lh + 2 && b.y >= a.y - 1) a.y = b.y - lh - 2; } }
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
let inCockpit = false, lastCam = null;                                                    // lastCam: letzte feste Ansicht, solange niemand selbst dreht; nach einer neuen Bildgrösse wird sie neu eingepasst
function goCam(c, wide) { lastCam = [c, wide]; const was = inCockpit; inCockpit = !!c[6]; if (was !== inCockpit) { byId.pilot.g.visible = partShown(byId.pilot); MAT.glass.opacity = inCockpit ? 0.06 : 0.12 + 0.52 * S.skin; } const t = toWorld(V(c[3], c[4], c[5])), p = toWorld(V(c[0], c[1], c[2])), k = c[6] ? 1 : wide ? clamp(1.72 / camera.aspect, 1, 3.2) : clamp(1.25 / camera.aspect, 1, 2); p.sub(t).multiplyScalar(k).add(t); flyTo(p, t, undefined, c[6]); }
function goView(n) { if (CAMS[n]) goCam(CAMS[n], ['cockpit', 'cut', 'nozzle', 'radar', 'intake', 'fan', 'clutch', 'core', 'nose'].indexOf(n) < 0); }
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
function flowOpen(p) { return S.skin < 0.6 || p.grp === 'engine'; }
function updateFlows(dt) {
  let any = false, ch = false;
  const big = clamp(camera.position.distanceTo(controls.target) / 2.8, 1, 3.4);        // aus der Ferne grössere Punkte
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

/* ---------- Lage des Flugzeugs in der Szene: gedreht wird um den Schwerpunkt. Im Cockpit geht die Kamera mit ---------- */
const _m0 = new T.Matrix4(), _m1 = new T.Matrix4(), _cg = new T.Vector3();
let mach0 = -1;
function placeRoot(dt) {
  const sh = E.fly && !REDUCED ? (E.buf || 0) * 0.35 * D2R : 0; _m0.copy(root.matrixWorld);
  root.rotation.set(E.bank * D2R + sh * Math.sin(tAnim * 71), -(E.jet || E.on ? E.yaw || 0 : 0) * D2R, E.pit * D2R + sh * 0.5 * Math.sin(tAnim * 57), 'YZX');
  if (E.fly || E.jet) { root.updateMatrix(); const pv = E.on ? GEARP : CG; _cg.copy(pv).applyEuler(root.rotation); root.position.copy(pv).sub(_cg).add(S.off); } else root.position.set(0, 0, 0);          // am Boden dreht es um die Haupträder, in der Luft um den Schwerpunkt
  root.updateMatrixWorld(true); moveCuts(); moveShadow(E.fly || E.jet ? E.alt : 0, -(E.yaw || 0) * D2R); moveGround(E, dt);
  if (inCockpit && dt) { _m1.copy(_m0).invert().premultiply(root.matrixWorld); [camera.position, controls.target].concat(camAnim ? [camAnim.p0, camAnim.p1, camAnim.t0, camAnim.t1] : []).forEach(v => v.applyMatrix4(_m1)); camera.up.set(0, 1, 0).applyQuaternion(root.quaternion); } else if (!inCockpit) camera.up.set(0, 1, 0);
}

/* ---------- Schleife ---------- */
let simAcc = 0, tAnim = 0, lastT = 0, loopOn = true, n1a = 0, n2a = 0, poseKey = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const was = camera.aspect; camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; if (lastCam && Math.abs(was / camera.aspect - 1) > 0.02) goCam(lastCam[0], lastCam[1]); }
/* Drehzahlen im Bild (Umdrehungen je Sekunde bei 100 %): sichtbar verlangsamt, in der Zeitlupe noch einmal deutlich */
const RATE = { real: 3.1, slow: 0.12 };
function tick(dt) {
  tAnim += dt; if (!S.pause) simAcc += Math.min(dt, 0.25);                       // auch bei wenigen Bildern je Sekunde läuft der Ablauf in Echtzeit
  let n = 0; while (simAcc >= 1 / 60 - 1e-9 && n++ < 16) { moveExtra(1 / 60); stepSim(E, 1 / 60); simAcc -= 1 / 60; }
  let moved = false; const q = RATE[S.motion];
  if (q && !S.pause && dt) { const k = TAU * dt; n1a += q * E.e.n1 / 100 * k; n2a += q * 0.8 * E.e.n2 / 100 * k; if (E.e.n1 > 0.2) moved = true; }
  placeRoot(S.pause ? 0 : dt);
  const key = [E.lef, E.tef, E.fla, E.stab, E.rud, E.sbk, E.bay, E.gear, E.can, E.prb, E.thr, E.stX, E.stY, E.bank, E.pit, E.yaw, E.gz, E.M, E.dr, E.nz, E.ny, E.vb, E.alt, E.px, E.pz, E.e.noz, S.ovr, S.motion].join();
  if (key !== poseKey) { poseKey = key; moved = true; setSurfaces(E); setBays(E); setGear(E.gear); setCockpit(E); }
  setLift(E, S.pause ? 0 : dt * q / RATE.real, tAnim); const wind = updateOvr(dt); N1G.forEach(g => { g.rotation.x = n1a; }); N2G.forEach(g => { g.rotation.x = -n2a; }); SCR.hud.visible = inCockpit && E.volts > 150; if (SHIP.visible) SHIP.rad.rotation.y = tAnim * 1.2;
  const lit = setEngines(E, tAnim), sys = setSystems(E, tAnim), fl = updateFlows(dt) || wind;
  if (camAnim) { camAnim.k = Math.min(1, camAnim.k + dt / camAnim.dur); const e = sstep(0, 1, camAnim.k); camera.position.lerpVectors(camAnim.p0, camAnim.p1, e); controls.target.lerpVectors(camAnim.t0, camAnim.t1, e); if (camAnim.f0 !== camAnim.f1) { camera.fov = lerp(camAnim.f0, camAnim.f1, e); camera.updateProjectionMatrix(); } if (camAnim.k >= 1) camAnim = null; moved = true; }
  else if (camera.fov > FOV + 0.5 && camera.position.distanceTo(controls.target) > 2.4) { inCockpit = false; MAT.glass.opacity = 0.12 + 0.52 * S.skin; byId.pilot.g.visible = partShown(byId.pilot); camera.fov = Math.max(FOV, camera.fov - dt * 60); camera.updateProjectionMatrix(); moved = true; }      // aus dem Cockpit herausgezoomt: wieder der normale Bildwinkel
  controls.update();
  { const gy = GROUND + 0.12 - (E.fly || E.jet ? E.alt : 0); if (!inCockpit && LANDUNG.visible + SHIP.visible && camera.position.y < gy) camera.position.y = gy; }                    // nicht unter den Boden
  if (!S.mute && (moved || fl || dirty || lit || sys || E.seq || ((E.fly || E.jet) && !S.pause))) { updateLabels(); root.updateMatrixWorld(); ROOTINV.value.copy(root.matrixWorld).invert(); renderer.render(scene, camera); dirty = false; }
  syncRun(); drawCharts(); drawPanel();
}
function frame(now) { if (!loopOn) return; requestAnimationFrame(frame); const dt = clamp((now - lastT) / 1000, 0, 0.25); lastT = now; tick(dt); }
