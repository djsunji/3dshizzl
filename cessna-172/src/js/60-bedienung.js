/* Cessna 172, Teil 60: Bedienung. Sichtbarkeit, Schnitt, Explosionsansicht, Schnellwahl, Teileliste, Lektionen, Beschriftungen,
   Antippen, Kamera, Strömungspunkte und die Schleife, die alles bewegt und zeichnet. */
const VARM = [];                                           // einzelne Leitungen, die es nur bei einer Bauart der Gemischbildung gibt
EXP.push({ o: P_PROP.g, ex: V(0.26, 0, 0) });

/* ---------- Sichtbarkeit und Material ---------- */
function hiOf(m) {
  if (!m.isMeshStandardMaterial) return m;
  if (!m.userData.hi) { const h = m.clone(); h.emissive = lin(0xff9a00); h.emissiveIntensity = 0.42; h.clippingPlanes = m.clippingPlanes; h.userData = { isHi: true }; m.userData.hi = h; }
  return m.userData.hi;
}
const mapMat = (m, fn) => Array.isArray(m) ? m.map(fn) : fn(m);
const isGhost = p => p.ghost || (p.id === 'crankcase' && S.explode > 0.02);
function partShown(p) { return p.on && (!p.only || p.only === E.sys) && !(p.exHide && S.explode > 0.02) && !(p.id === 'cowl' && S.cowl === 'off'); }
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
  VARM.forEach(m => { m.visible = m.userData.only === E.sys; });
  knob.heat.visible = E.sys === 'carb';
  const set = (list, o) => list.forEach(m => { m.transparent = o < 0.995; m.opacity = o; m.depthWrite = o > 0.6; });
  set(SKINS, S.skin); set(COWLS, S.cowl === 'glass' ? Math.min(0.1, S.skin) : S.skin);
  MAT.glass.opacity = 0.06 + 0.14 * S.skin;
  const c = S.cut !== 'off', f = S.cut === 'full';
  cutCyl.constant = c ? 0.0006 : 1e3; cutCase.constant = f ? 0.0006 : 1e3;
  capMeshes.cyl.forEach(m => { m.visible = c && !isGhost(partOf(m)); }); capMeshes.kase.forEach(m => { m.visible = f && !isGhost(partOf(m)); });
  paintSky(false, S.skin); dirty = true; syncList();
}
let exAnim = null;
function applyExplode() { EXP.forEach(n => n.o.position.copy(n.ex).multiplyScalar(S.explode)); }
function setExplode(e, smooth) {
  if (e > 0 && S.cowl === 'on') S.cowl = 'off';
  if (smooth && !TESTMODE && !REDUCED) exAnim = { from: S.explode, to: e, k: 0 }; else { exAnim = null; S.explode = e; applyExplode(); }
  applyVis(); syncView();
}

/* ---------- Einstellungen einer Lektion oder Schnellwahl ---------- */
function setRun(r) {
  if (r == null) return;
  E.seq = null; E.heat = false; E.icing = false; E.ice = 0; E.pump = false; E.roll = E.pitch = E.yaw = E.trim = 0; E.flapTo = 0; E.brake = false; E.doors = false; E.cabinHeat = false; E.sel = 'BOTH'; E.starter = false; E.mix = 1;
  if (E.fuelL < 30 || E.fuelR < 30) { E.fuelL = E.fuelR = 76; }
  if (r === 'off') { Object.assign(E, { running: false, rpm: 0, key: 'OFF', master: false, alt: false, thr: 0, ind: 0, air: AIR0, note: null, noteN: E.noteN + 1 }); for (const k in E.sw) E.sw[k] = false; return; }
  if (!E.running) { warmIdle(E); E.note = null; E.noteN++; }
  E.master = true; E.alt = true; E.key = 'BOTH'; E.thr = r === 'idle' ? THR_1000 : r;
}
function applySet(s) {
  const only = s.only ? s.only.concat(['airframe']) : null;
  parts.forEach(p => { p.ghost = false; p.on = only ? only.indexOf(p.grp) >= 0 : true; });
  byId.baffles.on = byId['cooling-air'].on = false;
  (s.show || []).forEach(id => { byId[id].on = true; }); (s.hide || []).forEach(id => { byId[id].on = false; }); (s.ghost || []).forEach(id => { byId[id].ghost = true; byId[id].on = true; });
  S.skin = s.skin == null ? 1 : s.skin; S.cowl = s.cowl || 'on'; S.cut = s.cut || 'off'; S.hud = s.hud || false; S.lblIds = s.labels || []; S.quiet = s.quiet || null; S.motion = s.motion || 'real'; S.pause = REDUCED;      // wer weniger Bewegung wünscht, startet die Animation selbst (Reiter Run, Motion)
  if (s.cyl != null) S.cyl = s.cyl;
  if (s.sys && s.sys !== E.sys) { E.sys = s.sys; E.ice = 0; E.heat = false; E.pump = false; syncInfo(); }
  setRun(s.run);
  exAnim = null; S.explode = 0; applyExplode();
  if (S.hud) $('hint').classList.add('gone');
  applyVis(); syncView(); syncRun(true);
  if (s.cam) goCam(s.cam, s.wide);
}
const PRESETS = [
  { id: 'all', n: 'Aircraft', set: { cam: CAMS.home, wide: true } },
  { id: 'xray', n: 'See-through', set: { cam: CAMS.home, wide: true, skin: 0.1, cowl: 'glass' } },
  { id: 'engine', n: 'Engine', set: { cam: CAMS.engine, cowl: 'off' } },
  { id: 'cut', n: 'Cutaway', set: { cam: [1.02, 1.3, -0.8, 0.52, 0, 0], cowl: 'off', cut: 'full', motion: 'slow', hud: 'cyl', hide: CUTHIDE } },
  { id: 'fuel', n: 'Fuel', set: { cam: [4.7, 3.7, -5.7, -1.1, 0.15, 0], wide: true, skin: 0.1, cowl: 'glass', only: ['fuel', 'engine'] } },
  { id: 'elec', n: 'Electrics', set: { cam: [3.9, 2.6, -4.7, -0.9, 0.1, 0], wide: true, skin: 0.1, cowl: 'glass', only: ['elec', 'light', 'ign', 'engine'] } },
  { id: 'ctl', n: 'Controls', set: { cam: [-9.6, 4.3, -6.4, -2.7, 0.3, 0], wide: true, skin: 0.12, only: ['ctl'] } },
  { id: 'inst', n: 'Instruments', set: { cam: [1.5, 2.1, -4.6, -0.9, 0.35, -0.9], wide: true, skin: 0.1, cowl: 'glass', only: ['inst'], show: ['panel'] } },
  { id: 'gear', n: 'Gear, brakes', set: { cam: [2.9, -0.35, -3.9, -0.6, -0.72, 0], wide: true, skin: 0.12, cowl: 'glass', only: ['gear'], show: ['pedals'] } }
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
      r.querySelector('span').textContent = p.n + (p.only ? (p.only === 'carb' ? ' · carburettor' : ' · injection') : '');
      r.querySelector('input').addEventListener('change', e => { p.on = e.target.checked; applyVis(); });
      r.querySelector('.nm').addEventListener('click', () => select(S.sel === p ? null : p, true));
      host.appendChild(r); rowEl[p.id] = r;
    });
  });
}
function syncList() {
  if (!rowEl.fuselage) return;
  parts.forEach(p => { const r = rowEl[p.id]; r.querySelector('input').checked = p.on; r.classList.toggle('off', !p.on); r.classList.toggle('sel', S.sel === p); r.hidden = !!(p.only && p.only !== E.sys); });
  GROUPS.forEach(g => { g.btn.textContent = g.parts.some(p => p.on) ? 'Hide all' : 'Show all'; });
}
function renderInfo() {
  const el = $('info'), p = S.sel; if (!p) { el.innerHTML = ''; return; }
  const i = INFO[p.id], g = GROUPS.filter(q => q.id === p.grp)[0];
  el.innerHTML = '<div class="card selc"><div class="ih"><h2></h2><button type="button" aria-label="Close" data-a="x">✕</button></div><div class="meta"><span><i style="--c:' + g.c + '"></i>' + g.n + '</span>' + (p.only ? '<span>' + (p.only === 'carb' ? 'Carburettor engine' : 'Injected engine') + '</span>' : '') + '</div><div class="txt"><p></p></div>' +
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
const lesEl = [];
function buildLessons() {
  const host = $('lessons'); let n = 0;
  LESSONS.forEach((L, i) => {
    if (L.g) { const h = document.createElement('h3'); h.className = 'lgrp'; h.textContent = L.g; host.appendChild(h); lesEl.push(null); return; }
    n++; const c = document.createElement('div'); c.className = 'lc';
    c.innerHTML = '<button type="button" aria-expanded="false"><span class="n">' + n + '</span><span><b></b><small></small></span></button><div class="lb">' + L.b + '<div class="ar-exam"><b>Exam tip</b> <span></span></div>' + (L.acts ? '<div class="acts">' + L.acts.map(a => '<button type="button" class="btn" data-act="' + a[1] + '">' + a[0] + '</button>').join('') + '</div>' : '') + '</div>';
    c.querySelector('b').textContent = L.t; c.querySelector('small').textContent = L.s; c.querySelector('.ar-exam span').textContent = L.x;
    c.firstChild.addEventListener('click', () => lesson(S.lesson === i ? -1 : i));
    c.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
    host.appendChild(c); lesEl.push(c);
  });
}
function markLesson() { lesEl.forEach((c, i) => { if (!c) return; c.classList.toggle('on', i === S.lesson); c.firstChild.setAttribute('aria-expanded', i === S.lesson ? 'true' : 'false'); }); lastNote = -1; }
function lesson(i, quiet) {
  S.lesson = i; markLesson();
  if (i < 0) return;
  E.note = null; E.noteN++;
  if (S.sel) select(null, true);
  applySet(LESSONS[i].set); $('presets').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', 'false'));
  drawCharts(true);
  if (!quiet) { const c = lesEl[i], side = c.closest('.ar-panel'); if (matchMedia('(max-width:820px)').matches) { const y = c.getBoundingClientRect().top + window.scrollY - $('stage').offsetHeight - document.querySelector('.ar-head').offsetHeight - 8; window.scrollTo({ top: Math.max(0, y), behavior: REDUCED ? 'auto' : 'smooth' }); } else side.scrollTop = Math.max(0, c.offsetTop - side.offsetTop - 12); }
}

/* ---------- Reiter View und Info ---------- */
function syncView() {
  $('skin').value = Math.round(S.skin * 100); $('skinOut').textContent = S.skin > 0.97 ? 'solid' : Math.round(S.skin * 100) + ' %';
  setSeg('cowlSeg', 'c', S.cowl); setSeg('cutSeg', 'x', S.cut);
  if (document.activeElement !== $('exS')) $('exS').value = Math.round(S.explode * 100); $('exOut').textContent = Math.round(S.explode * 100) + ' %';
  $('lblBtn').checked = S.labels; $('flowBtn').checked = S.flows; $('gasBtn').checked = S.gas;
}
function buildView() {
  $('skin').addEventListener('input', e => { S.skin = +e.target.value / 100; applyVis(); syncView(); });
  $('cowlSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.cowl = b.dataset.c; applyVis(); syncView(); });
  $('cutSeg').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; S.cut = b.dataset.x;
    if (S.cut !== 'off') { if (S.cowl === 'on') S.cowl = 'off'; byId.baffles.on = false; if (!S.hud) S.hud = 'cyl'; }
    applyVis(); syncView(); syncRun(true);
  });
  $('exS').addEventListener('input', e => setExplode(+e.target.value / 100, false));
  $('lblBtn').addEventListener('change', e => { S.labels = e.target.checked; dirty = true; }); $('flowBtn').addEventListener('change', e => { S.flows = e.target.checked; dirty = true; }); $('gasBtn').addEventListener('change', e => { S.gas = e.target.checked; dirty = true; });
  $('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });
  $('howTo').innerHTML = [['Rotate', 'Drag with the mouse or with one finger.'], ['Zoom', 'Mouse wheel or pinch with two fingers.'], ['Pan', 'Right mouse button, or drag with two fingers.'], ['Select', 'Click or tap a part: its description appears under Parts.'], ['Zoom to a part', 'Double-click or double-tap it.'], ['Lessons', 'Each lesson sets up the model; the buttons inside a lesson operate it.'], ['Run', 'Start the engine, slow it down or turn it by hand, and work every control.']].map(q => '<li><b>' + q[0] + '</b><span>' + q[1] + '</span></li>').join('');
  $('sysLegend').innerHTML = [['Fuel', SYS.fuel], ['Oil', SYS.oil], ['Air', SYS.air], ['Exhaust gas', SYS.exh], ['Hot air', SYS.heat], ['Electrical', SYS.elec], ['Left magneto', '#ff8f1f'], ['Right magneto', '#a6d936'], ['Suction', SYS.vac], ['Pitot pressure', SYS.pitot], ['Static pressure', SYS.stat], ['Brake fluid', SYS.hyd], ['Control cables', '#9aa7b5']].map(q => '<span><i style="--c:' + q[1] + '"></i>' + q[0] + '</span>').join('');
  if (TOUCH) $('ctlTxt').textContent = 'One finger rotates, two fingers zoom and pan. Double-tap a part to move the camera close to it.';
}
function syncInfo() {
  const inj = E.sys === 'inj';
  $('specs').innerHTML = [[inj ? '180 hp' : '160 hp', 'Rated power at 2700 RPM, Lycoming ' + (inj ? 'IO-360-L2A' : 'O-320-D2J')], [inj ? '5.9 litres' : '5.2 litres', 'Displacement, four cylinders'], ['8.5 : 1', 'Compression ratio'], ['1-3-2-4', 'Firing order'], ['2 × 100 litres', 'Usable fuel, AVGAS 100LL'], ['1157 kg', 'Maximum take-off mass (172S)'], ['11.00 m', 'Wing span'], ['28 V · 60 A', 'Electrical system and alternator']].map(q => '<li><b>' + q[0] + '</b><span>' + q[1] + '</span></li>').join('');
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
    toWorld(_p.set(a[0], a[1], a[2])).project(camera);
    if (_p.z > 1 || _p.z < -1 || Math.abs(_p.x) > 1 || Math.abs(_p.y) > 1) { el.style.visibility = 'hidden'; continue; }
    const ax = (_p.x + 1) / 2 * w, ay = (1 - _p.y) / 2 * h, lw = el._w || (el._w = el.offsetWidth) || INFO[id].n.length * (small ? 6.3 : 7.4) + (small ? 26 : 32);
    let dx = ax - w / 2, dy = ay - h * 0.52; const dl = Math.hypot(dx, dy); if (dl < 8) { dx = 0; dy = -1; } else { dx /= dl; dy /= dl; }
    list.push({ el: el, ax: ax, ay: ay, x: ax + dx * off * 1.25 + (dx < 0 ? -lw : 0), y: ay + dy * off - lh / 2, w: lw, sel: S.sel === p });
  }
  const hud = $('hud'), hw = S.hud ? hud.offsetWidth + 14 : 0, hh = S.hud ? hud.offsetHeight + 22 : 0;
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
    const mat = Array.isArray(o.material) ? o.material[h.face ? h.face.materialIndex : 0] : o.material; if (!mat || mat === MAT.glass) continue;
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
function goCam(c, wide) { const t = toWorld(V(c[3], c[4], c[5])), p = toWorld(V(c[0], c[1], c[2])), k = c[6] ? 1 : wide ? clamp(1.9 / camera.aspect, 1, 3) : clamp(1.25 / camera.aspect, 1, 2); p.sub(t).multiplyScalar(k).add(t); flyTo(p, t, undefined, c[6]); }
function goView(n) { if (CAMS[n]) goCam(CAMS[n], n !== 'engine' && n !== 'cockpit'); }
const _box = new T.Box3();
function focusPart(p) {
  _box.makeEmpty(); p.g.updateWorldMatrix(true, true);
  p.g.traverse(m => { if (m.isMesh && !m.userData.cap && m !== flowMesh && m.geometry && !m.isSprite) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); _box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); } });
  if (_box.isEmpty()) return;
  const c = _box.getCenter(V(0, 0, 0)), r = Math.max(_box.getSize(V(0, 0, 0)).length() * 0.5, 0.06), dir = camera.position.clone().sub(controls.target).normalize();
  if (dir.y < 0.15) { dir.y = 0.3; dir.normalize(); }
  flyTo(c.clone().addScaledVector(dir, r / Math.tan(FOV * D2R / 2) * 1.25 / Math.min(1, camera.aspect)), c, 0.8);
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
    const f = FLOWS[k], p = f.part, on = S.flows && S.explode < 0.02 && (!f.only || f.only === E.sys) && (!p || (p.g.visible && !(S.quiet && S.quiet.indexOf(p.id) >= 0))) && (!f.on || f.on());
    if (!on) { if (f.act !== false) { for (let i = 0; i < f.n; i++) flowMesh.setMatrixAt(f.i0 + i, _z4); f.act = false; ch = true; } continue; }
    const r = f.rate ? f.rate() : 1; f.ph = mod(f.ph + f.v * r * dt / f.path.len, 1);
    for (let i = 0; i < f.n; i++) { f.path.at((f.ph + i / f.n) % 1, _v3); _m4.makeScale(f.size * big, f.size * big, f.size * big).setPosition(_v3); flowMesh.setMatrixAt(f.i0 + i, _m4); }
    f.act = true; any = true; ch = true;
  }
  if (ch) flowMesh.instanceMatrix.needsUpdate = true;
  return any;
}

/* ---------- Schleife ---------- */
let simAcc = 0, tAnim = 0, lastTh = -1, lastT = 0, running = true;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; }
function tick(dt) {
  tAnim += dt; simAcc += Math.min(dt, 0.25);                       // auch bei wenigen Bildern je Sekunde läuft der Motorlauf in Echtzeit
  let n = 0; while (simAcc >= 1 / 60 && n++ < 16) { stepSim(E, 1 / 60); simAcc -= 1 / 60; }
  let rev = 0, moved = false;
  if (!S.pause && S.motion !== 'hand' && E.rpm > 1) rev = S.motion === 'slow' ? 0.085 * Math.min(1, E.rpm / 300) : 0.15 + 2.1 * Math.pow(E.rpm / RPM_MAX, 0.8);
  if (rev) E.th = mod(E.th + rev * 360 * dt, 720);
  if (E.th !== lastTh) { setCrank(E.th); lastTh = E.th; moved = true; }
  const magL = E.key === 'L' || E.key === 'BOTH' || E.key === 'START', magR = E.key === 'R' || E.key === 'BOTH' || E.key === 'START';
  setGas(E.th, E.running ? clamp(0.25 + E.ind, 0, 1) : 0, magL, magR, S.gas, E.rpm > 20 || S.motion === 'hand');
  if (E.starter) { startSpin.rotation.x -= dt * 25; moved = true; }
  ENG.position.y = E.rough > 0.3 && !S.pause ? (Math.random() - 0.5) * 0.004 * E.rough : 0;
  const lit = setLights(tAnim);
  if (updateRunVisuals(dt)) moved = true;
  const fl = updateFlows(dt);
  if (exAnim) { exAnim.k = Math.min(1, exAnim.k + dt / 0.9); S.explode = lerp(exAnim.from, exAnim.to, sstep(0, 1, exAnim.k)); applyExplode(); if (exAnim.k >= 1) { exAnim = null; applyVis(); } syncView(); moved = true; }
  if (camAnim) { camAnim.k = Math.min(1, camAnim.k + dt / camAnim.dur); const e = sstep(0, 1, camAnim.k); camera.position.lerpVectors(camAnim.p0, camAnim.p1, e); controls.target.lerpVectors(camAnim.t0, camAnim.t1, e); if (camAnim.f0 !== camAnim.f1) { camera.fov = lerp(camAnim.f0, camAnim.f1, e); camera.updateProjectionMatrix(); } if (camAnim.k >= 1) camAnim = null; moved = true; }
  else if (camera.fov > FOV + 0.5 && camera.position.distanceTo(controls.target) > 1.6) { camera.fov = Math.max(FOV, camera.fov - dt * 60); camera.updateProjectionMatrix(); moved = true; }      // aus dem Cockpit herausgezoomt: wieder der normale Bildwinkel
  controls.update();
  if (camera.position.y < GROUND + 0.06) camera.position.y = GROUND + 0.06;                    // nicht unter den Boden
  const blink = E.bus && (E.sw.bcn || E.sw.strobe);
  if (moved || fl || dirty || blink || lit || E.rpm > 1 || E.seq || E.flapMoving) { updateLabels(); renderer.render(scene, camera); dirty = false; }
  syncRun(); drawCharts(); drawPanel();
}
function frame(now) { if (!running) return; requestAnimationFrame(frame); const dt = clamp((now - lastT) / 1000, 0, 0.25); lastT = now; tick(dt); }
