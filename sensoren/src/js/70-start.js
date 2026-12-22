// Start: Ort wählen, Zeit, Kameras, Beschriftungen, Kurven (Bild, Wertekarte, Menü), Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, cur0 = {}, lastMode = '';
const PLACES = { prs: PRS, bou: BOU, sol: SOL, bim: BIM, res: RES, tc: TCO, har: HAR, tat: TAT, eng: ENG, tac: TAC, pho: PHO, tor: TOR, vib: VIB, qty: QTY, ff: FLO, ra: RA };
const TABOF = { prs: 'prs', bou: 'prs', sol: 'prs', bim: 'tmp', res: 'tmp', tc: 'tmp', har: 'tmp', tat: 'tmp', eng: 'eng', tac: 'eng', pho: 'eng', tor: 'eng', vib: 'eng', qty: 'fue', ff: 'fue', ra: 'ra' };
const NAME = { prs: 'Three pressures', bou: 'Bourdon gauge', sol: 'Silicon sensor', bim: 'Bimetal', res: 'Resistance bulb', tc: 'Thermocouple', har: 'EGT harness', tat: 'Air temperature', eng: 'JT8D engine', tac: 'Tachometer', pho: 'Speed probe', tor: 'Torquemeter', vib: 'Vibration', qty: 'Fuel quantity', ff: 'Fuel flow', ra: 'Radio altimeter' };
const timed = () => S.mode === 'ra';
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }

/* ---------- Kameras ---------- */
const VIEWS = {
  prs: [['all', 'All three', 'All'], ['abs', 'Absolute', 'Abs.'], ['gau', 'Gauge', 'Gauge'], ['dif', 'Differential', 'Diff.']],
  bou: [['all', 'Whole gauge', 'Gauge'], ['gear', 'Lever and gear', 'Gear']],
  sol: [['all', 'Sensor and bridge', 'All'], ['chip', 'Diaphragm', 'Chip']],
  bim: [['all', 'Whole thermometer', 'All'], ['coil', 'Bimetal coil', 'Coil']],
  res: [['all', 'Bulb and bridge', 'All'], ['wire', 'Inside the wire', 'Wire'], ['ind', 'Bridge and gauge', 'Gauge']],
  tc: [['all', 'Whole circuit', 'All'], ['hot', 'Hot junction', 'Hot'], ['cold', 'Cold junction', 'Cold']],
  har: [['all', 'Eight probes', 'Probes']],
  tat: [['all', 'Probe in the airflow', 'Probe'], ['in', 'Sensing element', 'Element']],
  eng: [['all', 'Engine and gauges', 'All'], ['nose', 'Pt2 probe', 'Pt2'], ['turb', 'Turbine exhaust', 'Exhaust'], ['dials', 'Gauges', 'Gauges']],
  tac: [['all', 'Whole system', 'All'], ['cup', 'Magnet and cup', 'Cup'], ['src', 'Engine end', 'Source']],
  pho: [['all', 'Wheel and probe', 'All'], ['gap', 'Tooth and coil', 'Tooth'], ['scope', 'Oscilloscope', 'Scope']],
  tor: [['all', 'Whole shaft', 'Shaft'], ['tee', 'Tooth wheels', 'Teeth'], ['scope', 'Oscilloscope', 'Scope']],
  vib: [['all', 'Rotor and pickup', 'All'], ['pick', 'Accelerometer', 'Pickup'], ['scope', 'Oscilloscope', 'Scope']],
  qty: [['all', 'Whole tank', 'Tank'], ['probe', 'Capacitance probe', 'Probe'], ['float', 'Float gauge', 'Float']],
  ff: [['all', 'Both meters', 'Both'], ['vol', 'Volume meter', 'Volume'], ['mas', 'Mass flowmeter', 'Mass'], ['tot', 'Fuel used', 'Used']],
  ra: [['all', 'Side view', 'Side'], ['ac', 'Aircraft', 'Near'], ['ant', 'Antennas', 'Belly'], ['land', 'Path', 'Path']],
};
function buildViews() {
  const seg = $('#camSeg'), k = S.mode; if (seg._k === k) return; seg._k = k; seg.innerHTML = VIEWS[k].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
const FL0 = { prs: [0, -2.68, 0.2, 16, 6], bou: [0.4, -4.4, 0, 9, 5], sol: [-0.2, -3.6, 0, 13, 8], bim: [-0.8, -2.2, 0, 10, 6], res: [0, -3.9, 0, 13, 5], tc: [0, -3.4, 0, 13, 5], har: [0, -3.3, 0, 12, 5], tat: [0.3, -2.73, 0, 15, 7], eng: [0, -3.55, 0.2, 15, 6], tac: [-1, -2.1, 0, 14, 6], pho: [0.5, -3.3, 0, 13, 6], tor: [0, -3.95, 0.4, 13, 6], vib: [1, -3.3, 0, 14, 6], qty: [0.3, -2.6, 0, 16, 7], ff: [1.5, -3.2, 0, 16, 6], ra: [1.2, -0.8, 0, 46, 12] };
const SCP = { pho: [4.3, 1.35, 0.1, -0.1], tor: [-0.6, 2.6, -1.4, 0.03], vib: [6.0, 0.95, -0.2, -0.05] };
function setMode(m, view, force) {
  const same = S.mode === m && !force; S.mode = m; for (const k in PLACES) PLACES[k].visible = k === m; FLOOR.put(...FL0[m]); const sp = SCP[m]; SCOPE.visible = !!sp; if (sp) { SCOPE.position.set(sp[0], sp[1], sp[2]); SCOPE.rotation.y = sp[3]; }
  const ra = m === 'ra', q = ra ? 4.5 : 13; keyL.position.set(-6, 12, 9); keyL.target.position.set(0, 0, 0); Object.assign(keyL.shadow.camera, { left: -q, right: q, top: q, bottom: -q }); keyL.shadow.camera.updateProjectionMatrix(); keyL.shadow.normalBias = ra ? 0.004 : 0.03; keyL.target.updateMatrixWorld(); controls.minDistance = ra ? 0.25 : 0.6; controls.maxDistance = ra ? 70 : 40;
  if (ra) RH.last = null; S.view = view || (same ? S.view : 'all'); step(0); if (ra) follow(); buildViews(); go(view || (same ? S.view : 'all'), force && ra); changed();
}
const phone = () => matchMedia('(max-width:820px)').matches;
function free() {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), hud = !document.body.classList.contains('ar-fk-nov'), r = hud && !ph ? 268 : 0, t = ph ? 46 : hud ? 10 : 46, b = ph ? 48 : Math.min(120, $('#camSeg').offsetHeight + 24);
  return { W, H, w: Math.max(120, W - r - 16), h: Math.max(100, H - t - b), x: r / 2, y: (b - t) / 2 };
}
const off = { x: null, y: 0, w: 0, h: 0 };
function shift(dt) {
  const F = free(), k = off.x === null || !dt ? 1 : 1 - Math.exp(-dt / 0.18), x = off.x === null ? F.x : off.x + (F.x - off.x) * k, y = off.x === null ? F.y : off.y + (F.y - off.y) * k; if (Math.abs(x - off.x) < 0.2 && Math.abs(y - off.y) < 0.2 && off.x !== null && off.w === F.W && off.h === F.H) return;
  Object.assign(off, { x, y, w: F.W, h: F.H }); camera.setViewOffset(F.W, F.H, x, y, F.W, F.H);
}
// t: Ziel, d: Richtung zur Kamera, w, h: Breite und Höhe, die ins Bild müssen
function camPose(id) {
  const F = free(), P = (x, y, z, dx, dy, dz, w, h) => { const tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; };
  const scope = () => { const s = SCOPE.position, a = SCOPE.rotation.y; return P(s.x, s.y, s.z, Math.sin(a), 0.1, Math.cos(a), 3.6, 2.7); }, b = RH.b.position, g = RH.g2 || 0;
  return {
    prs: { all: () => P(0.25, 0.3, 0.3, 0.06, 0.16, 1, 13.2, 6.9), abs: () => P(-3.8, 0.3, 0, 0.1, 0.18, 1, 4.6, 6.7), gau: () => P(0, 0.3, 0, 0.1, 0.18, 1, 4.6, 6.7), dif: () => P(3.8, 0.2, 0.4, 0.08, 0.2, 1, 4.8, 6.9) },
    bou: { all: () => P(0.3, -0.75, 0, 0.16, 0.12, 1, 7.4, 7.6), gear: () => P(-0.35, -0.35, 0, 0.05, 0.05, 1, 3.8, 3.4) },
    sol: { all: () => P(0.8, -0.8, 0.2, 0.05, 0.5, 1, 12.4, 7.0), chip: () => P(-1.7, -0.5, 0.2, 0.18, 0.7, 1, 6.0, 4.2) },
    bim: { all: () => P(-1.1, 0.1, 0, 0.85, 0.32, 1, 7.4, 4.8), coil: () => P(-2.2, 0, 0, 0.2, 0.25, 1, 4.6, 2.4) },
    res: { all: () => P(-0.15, 0.1, 0, 0.05, 0.12, 1, 11.4, 8.4), wire: () => P(-2.5, 3.05, 0, 0.05, 0.12, 1, 5.8, 2.6), ind: () => P(3.1, -0.4, 0, -0.05, 0.05, 1, 4.6, 7.0) },
    tc: { all: () => P(0.1, 0.3, 0, 0.05, 0.16, 1, 12.0, 6.6), hot: () => P(-3.4, 0, 0, 0.12, 0.2, 1, 4.2, 3.6), cold: () => P(1.6, 0.2, 0, 0.1, 0.25, 1, 4.4, 3.2) },
    har: { all: () => P(0.2, 0, 0, 0.75, 0.2, 1, 9.2, 6.8) },
    tat: { all: () => P(0.55, 0.0, 0, 0.1, 0.28, 1, 13.2, 5.8), in: () => P(0.2, 0.2, 0, 0.02, 0.18, 1, 5.4, 2.7) },
    eng: { all: () => P(0.2, -0.75, 0, -0.1, 0.26, 1, 11.6, 6.6), nose: () => P(-3.7, 0.95, 0, -0.55, 0.42, 1, 2.6, 2.0), turb: () => P(0.95, 1.15, 0, 0.42, 0.55, 1, 2.3, 1.7), dials: () => P(0, EN.Dy, 0.4, 0, 0.05, 1, 10.6, 2.9) },
    tac: { all: () => P(-0.1, -0.15, 0, 0.8, 0.34, 1, 11.4, 5.0), cup: () => P(1.95, 0.05, 0, 0.1, 0.28, 1, 4.6, 3.2), src: () => P(-3.6, -0.4, 0, 0.45, 0.35, 1, 4.6, 3.4) },
    pho: { all: () => P(0.95, -0.35, 0, 0.12, 0.16, 1, 10.7, 6.2), gap: () => P(1.0, -0.3, 0, 0.15, 0.25, 1, 5.0, 3.0), scope },
    tor: { all: () => P(0.1, -0.1, 0, 0.12, 0.26, 1, 9.8, 8.6), tee: () => P(2.4, 0.2, 0, 0.35, 0.45, 1, 4.4, 3.8), scope },
    vib: { all: () => P(1.85, -0.3, 0, 0.06, 0.14, 1, 12.8, 6.0), pick: () => P(2.6, -0.35, 0, 0.12, 0.2, 1, 3.8, 3.9), scope },
    qty: { all: () => P(0.55, 0.75, 0, 0.08, 0.26, 1, 12.6, 7.2), probe: () => P(5.25, 0.05, 0.2, 0.05, 0.2, 1, 3.2, 4.6), float: () => P(1.8, -0.1, 0, -0.05, 0.22, 1, 5.0, 3.6) },
    ff: { all: () => P(1.8, 0, 0, 0.1, 0.18, 1, 14.0, 6.5), vol: () => P(0.1, 1.55, 0, 0.1, 0.25, 1, 10.0, 3.2), mas: () => P(0.1, -1.55, 0, 0.1, 0.25, 1, 10.0, 3.2), tot: () => P(6.9, 0, 0, 0, 0.05, 1, 3.8, 4.8) },
    ra: { all: () => { const s = Math.max(1.0, (b.y - g) * 1.25 + 0.7); return P(b.x + 0.15, (b.y + g) / 2 + 0.08, 0, 0.12, 0.16, 1, s * 1.35, s); }, ac: () => P(b.x + 0.03, b.y + 0.02, 0, -0.75, 0.32, 1, 0.75, 0.4), ant: () => P(RH.at ? RH.at.x : b.x, b.y + 0.02, 0, 0.35, -0.62, 1, 0.6, 0.36), land: () => P(-0.6, 1.1, 0, -0.3, 0.42, 1, 34, 6) },
  }[S.mode][id]();
}
let tw = null, home = null, novWas = null;
function refit() { const n = document.body.classList.contains('ar-fk-nov'); if (n === novWas) return; novWas = n; if (home && !phone() && (tw || camera.position.distanceTo(home) < 0.05)) go(S.view); }
function go(id, instant) {
  if (VIEWS[S.mode].every(v => v[0] !== id)) id = 'all'; S.view = id; RH.last = null; if (S.mode === 'ra') follow(); const fresh = lastMode !== S.mode; lastMode = S.mode;
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  const c = camPose(id); home = c.p; renderer.shadowMap.needsUpdate = true; if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}
/* Radiohöhe: Kamera fliegt mit; in der Seitenansicht bleibt der Boden im Bild */
function follow() {
  if (S.mode !== 'ra' || S.view === 'land') { RH.last = null; return; } const b = RH.b.position, y = S.view === 'all' ? (b.y + RH.g2) / 2 : b.y, h = S.view === 'all' ? Math.max(1.0, (b.y - RH.g2) * 1.25 + 0.7) : 1, n = [b.x, y, h]; if (RH.last) { const d = V(n[0] - RH.last[0], n[1] - RH.last[1], 0), k = n[2] / RH.last[2]; const mv = (p, t) => { t.add(d); p.add(d); if (Math.abs(k - 1) > 1e-6) p.sub(t).multiplyScalar(k).add(t); }; if (tw) { mv(tw.p0, tw.t0); mv(tw.p1, tw.t1); } mv(camera.position, controls.target); if (home) home = tw ? tw.p1 : camera.position.clone(); } RH.last = n;
}

/* ---------- Beschriftungen ---------- */
const at = (m, ...v) => () => (Array.isArray(m) ? m : [m]).includes(S.mode) && (!v.length || v.includes(S.view)), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; }, GR = '#6b7784';
label('Absolute', 'against a vacuum', '#2f8de0', W3(-3.8, -1.85, 1.35), at('prs', 'all'), 1); label('Gauge', 'against outside air', '#7f93a8', W3(0, -1.85, 1.35), at('prs', 'all'), 1); label('Differential', 'one against the other', '#e09a1c', W3(3.8, -0.65, 1.35), at('prs', 'all'), 1);
label('Aneroid capsules', 'empty and sealed', '#c9974e', W3(-3.1, -0.85, 0.7), at('prs', 'abs'), 1); label('Manifold air', 'around the capsules', '#2f8de0', W3(-4.6, 0.1, 0.7), at('prs', 'abs'), 2); label('Bellows', 'oil inside', '#c9974e', W3(0.5, -0.9, 0.7), at('prs', 'gau'), 1); label('Outside air', 'through the holes', '#7f93a8', W3(-0.8, 0.45, 0.9), at('prs', 'gau'), 2); label('Capsule', 'pressure before the filter', '#c8402c', W3(3.3, -0.55, 0.8), at('prs', 'dif'), 1); label('Filter', '', '#b98a3a', W3(3.85, -1.7, 2.0), at('prs', 'dif'), 1);
label('Bourdon tube', 'flat, closed at the end', '#d9a94e', () => V(-1.0, 1.15, 0), at('bou'), 1); label('Link', '', GR, () => BO.link.position.clone().setZ(0.2), at('bou', 'gear'), 2); label('Toothed sector', '', '#c99a3c', W3(0.35, -0.62, 0.2), at('bou', 'gear'), 1); label('Pinion', 'turns the pointer', GR, W3(0.05, 0.12, 0.3), at('bou', 'gear'), 1); label('Oil from the engine', '', '#d98a1c', W3(2.4, -3.8, 0), at('bou', 'all'), 1);
label('Diaphragm', 'silicon, bends', '#8ea2bd', W3(-1.7, 0.12, -1.0), at('sol'), 2); label('Edge resistor', 'stretched', '#ff8a5a', W3(-2.95, 0.05, 0.75), at('sol'), 1); label('Middle resistor', 'compressed', '#58b7ff', W3(-1.35, 0.2, 0.75), at('sol'), 1); label('Pressure', '', '#f0a52a', W3(-1.2, -2.4, 1.0), at('sol'), 1); label('Bridge', '', '#4be08a', W3(3.75, 2.3, 0), at('sol', 'all'), 2);
label('Bimetal coil', 'brass and Invar', '#d9862f', W3(-2.6, 0.62, 0.3), at('bim'), 1); label('Shaft', 'turns with the free end', GR, W3(0.1, 0.1, 0.1), at('bim'), 2); label('Windscreen', '', '#7fb0d8', W3(0.42, 1.85, 0), at('bim', 'all'), 2);
label('Platinum wire', '', '#8fa0b8', W3(-2.6, -1.0, 0.4), at('res', 'all'), 1); label('Hot oil', '', '#e09a1c', W3(-4.6, -0.35, 0.6), at('res', 'all'), 2); label('Atoms', 'shake more when hot', '#9aa8b8', W3(-4.2, 3.7, 0.3), at('res', 'all', 'wire'), 1); label('Electrons', 'the current', '#ff9d00', W3(-1.0, 3.6, 0.3), at('res', 'all', 'wire'), 1); label('Bridge', '', '#4be08a', W3(3.1, 2.95, 0), at('res', 'all', 'ind'), 2); label('Broken wire', '', '#e0364b', W3(-1.0, 1.6, 0.1), () => at('res', 'all')() && S.rf === 'open', 1); label('Short circuit', '', '#e0364b', W3(-1.0, 1.6, 0.1), () => at('res', 'all')() && S.rf === 'short', 1);
label('Hot junction', '', '#ff5a1a', W3(-4.0, 0.3, 0.2), at('tc', 'all', 'hot'), 1); label('Chromel', 'positive', '#d9702a', W3(-0.3, 0.4, 0.1), at('tc'), 1); label('Alumel', 'negative', '#7fb35a', W3(-1.2, -0.62, 0.3), at('tc'), 1); label('Cold junction', 'reference temperature', '#5d7fa8', W3(1.2, 0.95, 0.3), at('tc', 'all', 'cold'), 1); label('Copper', '', '#c27a48', W3(2.6, 0.95, 0.3), at('tc', 'all', 'cold'), 3); label('Exhaust gas', '', '#ff7a2a', W3(-4.9, 2.2, 0.3), at('tc', 'all'), 2);
label('Thermocouple', '1 of 8', '#ff5a1a', W3(-1.7 - 1.65 * 0.38, 1.65 * 0.92, 0.3), at('har'), 1); label('Turbine exhaust', '', GR, W3(-1.7, 0.3, 0.8), at('har'), 2); label('Parallel wiring', 'gives the average', '#d9702a', W3(0.85, -1.8, 0.2), at('har'), 1); label('Broken probe', '', '#e0364b', () => HR.p[2].w.clone().setX(HR.p[2].w.x + 0.7), () => at('har')() && S.brk > 0, 1);
label('Sensing element', 'platinum wire', '#8fa0b8', W3(0.5, 0.42, 0.2), at('tat'), 1); label('Air is slowed', 'and gets warmer', '#ffb020', W3(-1.6, 0.35, 0.4), at('tat'), 1); label('Heater wires', '', '#ff5a1a', W3(1.6, 1.2, 0), at('tat', 'all'), 2); label('Fuselage skin', '', GR, W3(-3.6, -2.4, 1.2), at('tat', 'all'), 3); label('Free air', 'cold and fast', '#2f7de0', W3(-3.9, 1.9, 0), at('tat', 'all'), 2);
label('Pt2 probe', 'inlet pressure', '#2f8de0', () => EN.at(-0.42, 0.03, 0), at('eng', 'all', 'nose'), 1); label('Pt7 probes', 'exhaust pressure', '#e8590c', () => EN.at(2.79, 0.32, 1.5), at('eng', 'all', 'turb'), 1); label('Thermocouples', 'EGT', '#d6246e', () => EN.at(2.58, 0.3, 10.9), at('eng', 'turb'), 1); label('N1 sensor', '', '#16a34a', () => EN.at(-0.07, 0.08, 0), at('eng', 'nose'), 2); label('N2 sensor', 'on the gearbox', '#7c3aed', () => EN.at(0.655, 0.62, 6), at('eng', 'all'), 2); label('Fan', '', GR, () => EN.at(0.2, 0.5, 0.2), at('eng', 'all'), 3); label('Ice', 'blocks the probe', '#7fc4ea', () => EN.at(-0.36, 0.06, 6), () => at('eng', 'all', 'nose')() && S.ice && !S.ai, 1);
label('Accessory gearbox', '', GR, W3(-5.2, 0.95, 0.3), at('tac', 'all', 'src'), 2); label('Flexible shaft', '', '#ffb020', W3(-2.0, 0.65, 0.2), () => at('tac', 'all', 'src')() && S.link === 'cable', 1); label('Generator', 'three-phase', '#e59a12', W3(-3.4, 0.85, 0), () => at('tac', 'all', 'src')() && S.link === 'wires', 1); label('Synchronous motor', 'turns in step', '#e59a12', W3(-0.45, 1.1, 0), () => at('tac', 'all')() && S.link === 'wires', 1); label('Magnet', 'turns with the engine', '#d23a3f', W3(1.1, 0.5, 0.3), at('tac', 'cup'), 1); label('Aluminium cup', 'is dragged along', '#aab4c0', W3(1.9, 0.75, 0.1), at('tac', 'cup', 'all'), 1); label('Hairspring', 'holds back', '#c99a3c', W3(2.35, -0.55, 0.3), at('tac', 'cup'), 1);
label('Toothed wheel', '24 teeth', GR, W3(-2.5, 1.15, 0.3), at('pho', 'all'), 1); label('Soft iron', '', GR, W3(0.75, -0.12, 0.3), at('pho', 'gap'), 2); label('Coil', '', '#c8743a', W3(1.55, 0.12, 0.3), at('pho', 'all', 'gap'), 1); label('Magnet', '', '#d23a3f', W3(2.4, 0.08, 0.3), at('pho', 'all', 'gap'), 1); label('Magnetic field', '', CF, W3(0.9, 0.62, 0.1), at('pho', 'gap', 'all'), 2);
label('To the propeller', '', GR, W3(-3.9, 1.35, 0), at('tor', 'all'), 2); label('From the turbine', '', GR, W3(3.95, -1.25, 0.6), at('tor', 'all'), 2); label('Torque shaft', 'twists', '#ff9d00', W3(-1.0, 0.72, 0.3), at('tor', 'all'), 1); label('Reference tube', 'carries no load', '#4f8fdc', W3(0.7, 0.85, 0.2), at('tor', 'all', 'tee'), 1); label('Pickup', '', GR, W3(2.8, 2.5, 0.2), at('tor', 'all', 'tee'), 1); label('Angle', 'grows with torque', '#ff9d00', W3(3.2, 0.95, 0.8), at('tor', 'tee'), 1);
label('Fan rotor', 'N1', GR, W3(-2.0, 0.05, 0.6), at('vib', 'all'), 3); label('Ice on a blade', '', '#7fc4ea', () => { const a = VI.r.rotation.z + Math.PI / 2; return V(-2 + 1.6 * Math.cos(a), -0.6 + 1.6 * Math.sin(a), 0.4); }, () => at('vib', 'all')() && S.ub === 1, 1); label('Core out of balance', 'N2', '#7c3aed', W3(-1.6, -1.0, 0.9), () => at('vib', 'all')() && S.ub === 2, 1); label('Accelerometer', 'bolted to the case', GR, W3(-2.0, 2.05, 0.2), at('vib', 'all'), 1); label('Mass', '', '#8d98a5', () => V(2.9, -0.35 + VI.m.position.y, 0.8), at('vib', 'all', 'pick'), 2); label('Crystal', 'squeezed: gives a voltage', '#58b7ff', W3(2.2, -1.25, 0.7), at('vib', 'all', 'pick'), 1); label('Spring', '', GR, W3(2.9, 0.7, 0.4), at('vib', 'pick'), 2);
const QW = (x, y, z) => { const v = V(x, y, z); return () => v.clone().applyMatrix4(QT.T.matrixWorld); };
label('Capacitance probe', 'two tubes', '#ffb020', QW(0, 1.2, 0.4), at('qty', 'all'), 1); label('Float', '', '#e0364b', () => { const p = V(-1.72, 0.2, 0.26); return QT.arm.localToWorld(p); }, at('qty', 'all', 'float'), 1); label('Variable resistor', '', GR, QW(3.8, 0.4, 1.0), at('qty', 'float'), 2); label('Fuel', '', '#e8b93a', QW(-3.3, -1.0, 1.6), at('qty', 'all'), 3); label('Water', 'conducts', '#2f8fd6', QW(1.5, -1.15, 1.6), () => at('qty', 'all')() && !!S.water, 1); label('Air between the tubes', 'small charge', '#7f93a8', W3(5.55, 1.75, 0.6), () => at('qty', 'probe')() && S.fill < 85, 1); label('Fuel between the tubes', 'twice the charge', '#e8b93a', W3(5.55, -1.0, 0.8), () => at('qty', 'probe')() && S.fill > 15, 1);
label('Turbine', 'speed follows litres', '#4f7fc4', W3(-1.3, 2.35, 0.6), at('ff', 'all', 'vol'), 1); label('Pulse pickup', '', '#ffd23d', W3(-1.3, 3.35, 0), at('ff', 'vol'), 2); label('Impeller', 'constant speed', '#2f9e5b', W3(-2.4, -0.7, 0.6), at('ff', 'all', 'mas'), 1); label('Restrained turbine', 'turned by the swirl', '#e0862a', W3(-0.5, -0.7, 0.6), at('ff', 'all', 'mas'), 1); label('Spring', '', '#c99a3c', W3(0.9, -1.3, 0.5), at('ff', 'mas'), 2);
const raL = label('Radio height', '', '#e0364b', () => V(RH.b.position.x, (RH.b.position.y + RH.g2) / 2, 0), () => at('ra', 'all', 'ac')() && cur0.ra > 60, 1); label('A321neo', '', '#d6246e', () => RH.b.position.clone().add(V(0.05, 0.1, 0)), at('ra', 'all', 'land'), 2); label('Transmit', '4.2 to 4.4 GHz', '#ff9d00', () => RH.an[0].clone().applyMatrix4(RH.b.matrixWorld), at('ra', 'ant'), 1); label('Receive', '', '#2f8de0', () => RH.an[1].clone().applyMatrix4(RH.b.matrixWorld).add(V(-0.09, -0.02, 0)), at('ra', 'ant'), 1); label('Valley', '', '#3f86b8', W3(rx(1130), ry(-40), 0.6), () => at('ra', 'all', 'land')() && S.scn === 'app', 2); label('Runway', '', GR, W3(rx(100), 0.02, 0.3), () => at('ra', 'all', 'land')() && S.scn === 'app', 2); label('Ridge', '', '#8f8a78', W3(rx(2350), ry(520), 0), () => at('ra', 'all', 'land')() && S.scn === 'lvl', 2);

/* ---------- Kurven ---------- */
const SC = { bg: '#0a1a17', grid: '#1d3d37', v: '#ffd23d', u: '#7fe3ff', b: '#6cb8ff', o: '#ffb020' };
// Kanäle des Oszilloskops: Funktion(u), u = 0 … 1 über die Bildbreite (1 = jetzt)
function wave() {
  const m = S.mode; if (m === 'pho') { const f = S.prpm / 100, sp = 0.62 * f; return { ch: [[u => 0.85 * f * Math.sin((PO.a - sp * (1 - u)) * PO.n), SC.v]] }; }
  if (m === 'tac') { const f = S.rpm / 100, sp = 9 * f; return { ch: [0, 1, 2].map(k => [u => 0.85 * f * Math.cos(TA.a - sp * (1 - u) + k * TAU / 3), ['#ff6b70', '#ffc044', '#62a5ff'][k]]) }; }
  if (m === 'tor') { const pul = x => { const q = ((x % 1) + 1) % 1; return Math.exp(-Math.pow((q - 0.5) / 0.07, 2)); }, sp = 0.28 * S.np / 1020 * TO.n; return { base: 0.25, ch: [[u => 0.72 * pul(sp * u), SC.b], [u => 0.72 * pul(sp * u + (TO.tw || 0) / TAU * TO.n), SC.o]] }; }
  if (m === 'vib') { const r = cur0; return { ch: [[u => 0.115 * (r.n1 * Math.sin(VI.a - 9 * (1 - u) * S.vn / 100) + r.n2 * Math.sin(VI.b - 22 * (1 - u) * (0.6 + 0.4 * S.vn / 100))), SC.v]] }; } return null;
}
function drawScope(c) {
  const w = wave(), g = c.getContext('2d'), W = c.width, H = c.height, z = W / 480; g.setTransform(1, 0, 0, 1, 0, 0); g.setLineDash([]); g.fillStyle = SC.bg; g.fillRect(0, 0, W, H); if (!w) return; g.lineWidth = 1; g.strokeStyle = SC.grid; g.beginPath(); for (let i = 1; i < 10; i++) { g.moveTo(W * i / 10, 0); g.lineTo(W * i / 10, H); } for (let i = 1; i < 6; i++) { g.moveTo(0, H * i / 6); g.lineTo(W, H * i / 6); } g.stroke(); const Y = v => H * (w.base ? 0.86 : 0.5) - v * H * (w.base ? 0.95 : 0.48);
  g.strokeStyle = '#4d7a70'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(W, Y(0)); g.stroke(); for (const [f, col] of w.ch) { g.strokeStyle = col; g.lineWidth = 2.6 * z; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= 420; i++) { const x = i / 420 * W, y = Y(clamp(f(i / 420), -1, 1)); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
}
/* Sendefrequenz und Echo über der Zeit; Abstand = Höhe */
function drawFm(c) {
  const g = c.getContext('2d'), W = c.width, H = c.height; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = SC.bg; g.fillRect(0, 0, W, H); const L = 14, B = H - 34, T0 = 40, per = W * 0.62, tri = x => { const q = (((x / per) % 1) + 1) % 1; return q < 0.5 ? q * 2 : 2 - 2 * q; }, Y = v => lerp(B, T0, v), d = clamp(cur0.ra / 1200, 0, 1) * per * 0.24, sh = (RH.sw || 0) * per; const curve = (o, col) => { g.strokeStyle = col; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); for (let x = 0; x <= W; x += 2) { const y = Y(tri(x + sh - o)); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); };
  curve(0, SC.o); curve(d, SC.b); let xm = W * 0.5; for (let i = 0; i < 200; i++) { const q = ((((xm + sh) / per) % 1) + 1) % 1; if (q > 0.24 && q < 0.42) break; xm += per / 100; if (xm > W * 0.9) xm -= per * 0.8; } const a = Y(tri(xm + sh)), b = Y(tri(xm + sh - d)); if (Math.abs(a - b) > 5) { g.strokeStyle = '#ff6b70'; g.lineWidth = 4; g.beginPath(); g.moveTo(xm, a); g.lineTo(xm, b); g.stroke(); }
  g.font = `700 22px ${FONT}`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = SC.o; g.fillText('sent', L, 18); g.fillStyle = SC.b; g.fillText('echo', L + 62, 18); g.textAlign = 'right'; g.fillStyle = '#ff6b70'; g.fillText('Δf ' + f1(R.beat(cur0.ra) / 1000) + ' kHz', W - L, 18); g.fillStyle = '#8fc2b5'; g.font = `600 19px ${FONT}`; g.fillText('time', W - L, H - 15); g.textAlign = 'left'; g.fillText('frequency', L, H - 15);
}
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
const dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
function axes(cvs, x0, x1, y0, y1, xs, ys, xl, yl, fy) { const b = chartBase(cvs), g = b.g, L = 70, r = 18, t = 30, u = b.H - 48; b.X = v => L + (v - x0) / (x1 - x0) * (b.W - L - r); b.Y = v => u - (v - y0) / (y1 - y0) * (u - t); g.font = `500 17px ${FONT}`; g.fillStyle = b.muted; g.strokeStyle = b.grid; g.lineWidth = 1; g.textAlign = 'right'; g.textBaseline = 'middle'; for (const v of ys) { g.beginPath(); g.moveTo(L, b.Y(v)); g.lineTo(b.W - r, b.Y(v)); g.stroke(); g.fillText(fy ? fy(v) : fmt(v), L - 7, b.Y(v)); } g.textAlign = 'center'; g.textBaseline = 'top'; for (const v of xs) g.fillText(fmt(v), b.X(v), u + 6); g.textAlign = 'right'; g.fillText(xl, b.W - r, u + 26); g.textAlign = 'left'; g.fillText(yl, L + 2, 4); return b; }
const path = (g, pts, c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d || []); g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.setLineDash([]); };
const plot = (b, f, x0, x1, c, w, d) => { const p = []; for (let i = 0; i <= 120; i++) { const x = lerp(x0, x1, i / 120); p.push([b.X(x), b.Y(f(x))]); } path(b.g, p, c, w || 3.5, d); };
function drawTemp(cvs) {
  const m = S.mode; if (m === 'res') { const b = axes(cvs, -50, 200, 60, 200, [-50, 0, 50, 100, 150, 200], [60, 100, 140, 180], '°C', 'resistance, Ω'); plot(b, R.pt, -50, 200, '#e59a12'); dot(b.g, b.X(S.rt), b.Y(R.pt(S.rt)), '#e59a12', 8); }
  else if (m === 'tat') { const b = axes(cvs, 0, 0.9, -80, 40, [], [-80, -40, 0, 40], 'Mach', 'temperature, °C'); b.g.textAlign = 'center'; b.g.textBaseline = 'top'; b.g.fillStyle = b.muted; for (const v of [0, 0.2, 0.4, 0.6, 0.8]) b.g.fillText(v.toFixed(1), b.X(v), b.H - 42); const y = v => clamp(v, -80, 40); plot(b, () => y(S.sat), 0, 0.9, '#2f7de0', 3, [8, 6]); plot(b, x => y(R.tat(S.sat, x)), 0, 0.9, '#e8590c'); dot(b.g, b.X(S.mach), b.Y(y(R.tat(S.sat, S.mach))), '#e8590c', 8); }
  else { const b = axes(cvs, 0, 800, -2, 33, [0, 200, 400, 600, 800], [0, 10, 20, 30], 'hot junction, °C', 'voltage, mV'); plot(b, x => R.SEE * (x - (m === 'tc' ? S.cold : 20)), 0, 800, '#d6246e'); dot(b.g, b.X(S.hot), b.Y(R.SEE * (S.hot - (m === 'tc' ? S.cold : 20))), '#d6246e', 8); }
}
function drawRa(cvs) { const top = S.scn === 'lvl' ? 1400 : 500, b = axes(cvs, R.XR, S.scn === 'lvl' ? 100 : -250, -80, top, [2500, 2000, 1500, 1000, 500, 0].filter(v => S.scn === 'app' || v), S.scn === 'lvl' ? [0, 400, 800, 1200] : [0, 100, 200, 300, 400, 500], 'metres to go', 'feet'), g = b.g, N = 160, pts = Array.from({ length: N + 1 }, (_, i) => R.fly(i / N * 100, S.scn)); g.fillStyle = isDark() ? '#5b4a38' : '#c9b08c'; g.beginPath(); g.moveTo(b.X(pts[0].x), b.Y(-80)); pts.forEach(p => g.lineTo(b.X(p.x), b.Y(p.gr))); g.lineTo(b.X(pts[N].x), b.Y(-80)); g.fill(); path(g, pts.map(p => [b.X(p.x), b.Y(p.h)]), '#d6246e', 3); path(g, pts.map(p => [b.X(p.x), b.Y(p.ra)]), '#e8590c', 3.5, [9, 5]); const c = cur0; dot(g, b.X(c.x), b.Y(c.ra), '#e8590c', 7); dot(g, b.X(c.x), b.Y(c.h), '#d6246e', 7); }

/* ---------- Werte ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv'), row = (n, a, bad) => `<tr><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const HUD = {
  prs: r => row('Outside air', f1(r.amb) + ' inHg') + row('Manifold', f1(r.map) + ' inHg abs.') + row('Oil', fmt(r.oil) + ' psi gauge') + row('Filter ΔP', fmt(r.dp) + ' psi', r.bypass),
  bou: () => row('Oil pressure', fmt(S.psi) + ' psi', S.psi < 25) + row('Tube opens by', f1(BO.span / DEG * 0.095 * S.psi / 100) + '°'),
  sol: () => { const r = R.cell(S.sp); return row('Pressure', pc(S.sp)) + row('Edge resistor', fmt(r.r2) + ' Ω') + row('Middle resistor', fmt(r.r1) + ' Ω') + row('Bridge output', f1(r.mv) + ' mV'); },
  bim: () => row('Outside air', fmt(S.bt) + ' °C') + row('Coil has turned', fmt((S.bt + 40) * 2.7) + '°'),
  res: r => row('Oil', fmt(S.rt) + ' °C') + row('Bulb', S.rf === 'open' ? 'open' : S.rf === 'short' ? '0 Ω' : f1(r.r) + ' Ω', !r.ok) + row('Gauge', S.rf === 'open' ? 'maximum' : S.rf === 'short' ? 'minimum' : fmt(r.ind) + ' °C', !r.ok),
  tc: r => row('Hot junction', fmt(S.hot) + ' °C') + row('Cold junction', fmt(S.cold) + ' °C') + row('Voltage', f1(r.mv) + ' mV') + row('Gauge', fmt(r.ind) + ' °C', Math.abs(r.err) > 5),
  har: r => row('Probes working', r.n + ' of 8', r.n < 8) + row('Coolest', fmt(Math.min(...r.v.filter(v => v.ok).map(v => v.t))) + ' °C') + row('Hottest', fmt(Math.max(...r.v.filter(v => v.ok).map(v => v.t))) + ' °C') + row('Gauge', fmt(r.avg) + ' °C'),
  tat: r => row('Mach', f2(S.mach)) + row('SAT', fmt(S.sat) + ' °C') + row('TAT', fmt(r.t) + ' °C') + row('Ram rise', '+' + fmt(r.t - S.sat) + ' °C'),
  eng: r => row('EPR shown', f2(r.ind), r.bad && r.dev > 0.02) + row('EPR true', f2(r.epr)) + row('N1', f1(r.n1) + ' %') + row('EGT', fmt(r.egt) + ' °C') + row('N2', f1(r.n2) + ' %') + row('Fuel flow', fmt(Math.round(r.ff / 10) * 10) + ' kg/h'),
  tac: () => row('Engine', pc(S.rpm)) + row('Cup turned by', fmt(S.rpm / 110 * 270) + '°') + row('Link', S.link === 'cable' ? 'flexible shaft' : 'three wires'),
  pho: () => row('Speed', fmt(85.9 * S.prpm) + ' rpm') + row('N1', pc(S.prpm)) + row('Pulses', fmt(R.pulses(24, 85.9 * S.prpm)) + ' /s'),
  tor: r => row('Torque', pc(S.trq), S.trq > 106) + row('Propeller', fmt(S.np) + ' rpm') + row('Twist', f1(r.twist) + '°') + row('Power', fmt(r.shp) + ' shp'),
  vib: r => row('Rotor speed', pc(S.vn)) + row('N1 vibration', f1(r.n1), r.n1 > 6) + row('N2 vibration', f1(r.n2), r.n2 > 5),
  qty: r => row('True mass', fmt(r.mass) + ' kg') + row('Capacitance', fmt(r.capKg) + ' kg', Math.abs(r.capKg - r.mass) > 60) + row('True volume', fmt(r.litres) + ' l') + row('Float', fmt(r.floatL) + ' l', Math.abs(r.floatL - r.litres) > 60),
  ff: r => row('Volume flow', fmt(r.l) + ' l/h') + row('Density', r.d.toFixed(3) + ' kg/l') + row('Mass flow', fmt(r.kg) + ' kg/h') + row('Fuel used', fmt(FO.used / 10) + '0 kg'),
  ra: r => row('Radio height', r.ra > 2500 ? '– – –' : fmt(r.ra) + ' ft') + row('Above threshold', fmt(r.h) + ' ft') + row('Echo after', f2(R.delay(r.ra) * 1e6) + ' µs'),
};
function setHtml(e, h) { if (e && e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
const OUT = {
  prs: r => `Outside ${f1(r.ambPsi)} psi. Oil is <b>${fmt(r.oil)} psi</b> above that, so ${fmt(r.oilAbs)} psi absolute.` + (r.bypass ? '<br>' + bad('Filter clogged:') + ' the bypass valve opens, unfiltered oil flows on.' : ''),
  bou: () => S.psi < 25 ? bad('Low oil pressure.') + ' The tube has curled up again.' : `The tube uncurls by ${f1(BO.span / DEG * 0.095 * S.psi / 100)}°. Lever and gear turn that into ${fmt(2.7 * S.psi)}° at the pointer.`,
  sol: () => `The diaphragm bends by a few thousandths of a millimetre. Bridge: <b>${f1(R.cell(S.sp).mv)} mV</b>.`, bim: () => `Brass expands more than Invar, so the coil winds or unwinds. The gauge shows <b>${fmt(S.bt)} °C</b>.`,
  res: r => r.ok ? `The bulb has <b>${f1(r.r)} Ω</b>.` : S.rf === 'open' ? bad('Open circuit:') + ' endless resistance looks like endless heat.' : bad('Short circuit:') + ' no resistance looks like extreme cold.',
  tc: r => `41 µV × (${fmt(S.hot)} − ${fmt(S.cold)}) = <b>${f1(r.mv)} mV</b>.` + (S.comp ? '' : '<br>' + bad('No compensation:') + ` the gauge reads ${fmt(-r.err)} °C too low.`), har: r => `Average of ${r.n} probes: <b>${fmt(r.avg)} °C</b>.`,
  tat: r => !(S.mach > 0.01) ? (S.heat ? bad('Standing still, heater on:') + ' the probe reads far too warm.' : 'Standing still: TAT and SAT are equal.') : `${fmt(S.sat + 273)} K × (1 + 0.2 × ${f2(S.mach)}²) = ${fmt(r.t + 273)} K = <b>${fmt(r.t)} °C</b>`,
  eng: r => r.bad ? bad('Pt2 blocked.') + ` The gauge shows ${f2(r.ind)}, the engine gives ${f2(r.epr)}. N1, EGT and fuel flow are too low for this EPR.` : `EPR ${f2(r.epr)}: the pressure in the exhaust is ${f2(r.epr)} times the inlet pressure.`,
  tac: () => S.link === 'cable' ? 'The shaft turns the magnet directly. No electricity needed.' : 'The generator makes three-phase AC. Its frequency sets the speed of the motor in the gauge.', pho: () => `${fmt(R.pulses(24, 85.9 * S.prpm))} pulses per second ÷ 24 teeth × 60 = <b>${fmt(85.9 * S.prpm)} rpm</b>.`,
  tor: r => `${f1(r.knm)} kNm at ${fmt(S.np)} rpm = <b>${fmt(r.shp)} shp</b>.` + (S.trq > 106 ? '<br>' + bad('Overtorque:') + ' the gearbox may be damaged.' : ''), vib: r => S.ub === 0 ? good('Well balanced.') : `Unbalance on <b>N${S.ub}</b>: ${f1(S.ub === 1 ? r.n1 : r.n2)} units.` + ((S.ub === 1 ? r.n1 > 6 : r.n2 > 5) ? ' ' + bad('Above the advisory level.') : ''),
  qty: r => { const e = r.capKg - r.mass, fe = r.floatL - r.litres; return S.water ? bad('Water in the tank:') + ' the capacitance gauge reads far too high.' : (Math.abs(fe) > 60 ? bad('Float') + ` ${fmt(Math.abs(fe))} litres too ${fe > 0 ? 'high' : 'low'}. ` : 'Float correct in litres. ') + (Math.abs(e) > 60 ? bad('Capacitance off.') : good('Capacitance correct in kilograms.')); },
  ff: r => `${fmt(r.l)} l/h × ${r.d.toFixed(3)} = <b>${fmt(r.kg)} kg/h</b>.` + (Math.abs(r.err) > 20 ? `<br>With a fixed 0.800 the volume meter would be ${fmt(Math.abs(r.err))} kg/h too ${r.err > 0 ? 'high' : 'low'}.` : ''),
  ra: r => `2 × ${fmt(r.ra * R.FT)} m ÷ speed of light = <b>${f2(R.delay(r.ra) * 1e6)} µs</b>. In this time the transmitter has moved on by ${f1(R.beat(r.ra) / 1000)} kHz.`,
};

/* ---------- Ansage oben links ---------- */
const callEl = $('#call'), CALL = {
  prs: r => r.bypass ? ['amber', 'Oil filter', 'Bypass open'] : S.run === 0 && S.view !== 'dif' ? ['blue', 'Engine off', 'Manifold = outside air'] : null, bou: () => S.psi < 25 ? ['red', 'Oil', 'Pressure low'] : null, sol: () => null, bim: () => null, res: r => r.ok ? null : ['red', S.rf === 'open' ? 'Wire broken' : 'Short circuit', S.rf === 'open' ? 'Gauge at maximum' : 'Gauge at minimum'],
  tc: r => r.ind > 590 ? ['red', 'EGT', 'Above the limit'] : !S.comp && S.cold ? ['amber', 'No compensation', 'Reads too low'] : null, har: r => S.hot > 590 ? ['red', 'EGT', 'Above the limit'] : r.n < 8 ? ['amber', 'Probe broken', 'Average of ' + r.n] : null, tat: () => S.mach < 0.01 && S.heat ? ['amber', 'On the ground', 'Heater falsifies TAT'] : !S.heat && S.mach > 0.01 && R.tat(S.sat, S.mach) < 10 ? ['amber', 'Heater off', 'Probe can ice up'] : null,
  eng: r => r.bad ? ['red', 'Pt2 iced', r.dev > 0.02 ? 'EPR reads too high' : 'Probe blocked'] : S.ai ? ['blue', 'Engine anti-ice', 'Anti-ice on'] : null, tac: () => null, pho: () => null, tor: () => S.trq > 106 ? ['red', 'Torque', 'Above the limit'] : null, vib: r => r.n1 > 6 ? ['amber', 'Vibration', 'N1 high'] : r.n2 > 5 ? ['amber', 'Vibration', 'N2 high'] : null,
  qty: r => S.water ? ['red', 'Water', 'Gauge reads too high'] : Math.abs(r.floatL - r.litres) > 200 ? ['amber', 'Banked', 'Float is wrong'] : null, ff: () => FO.lost > 60 ? ['red', 'Fuel check', 'Fuel is missing'] : null,
  ra: r => { if (S.scn === 'lvl') return r.ra < 700 ? ['amber', 'Ridge below', 'Radio height falls'] : null; const c = R.callout(r.ra); return r.x < -5 ? ['green', 'Wheels on the runway', '0 ft'] : c && c - r.ra < (c > 99 ? 30 : 10) ? ['green', 'Automatic call', ({ 500: 'FIVE HUNDRED', 400: 'FOUR HUNDRED', 300: 'THREE HUNDRED', 200: 'TWO HUNDRED', 100: 'ONE HUNDRED', 50: 'FIFTY', 40: 'FORTY', 30: 'THIRTY', 20: 'TWENTY', 10: 'TEN' })[c]] : null; },
};
function updCall() { const c = CALL[S.mode](cur0), key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : ''; }

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
// Zustand → Orte, an denen er gilt (der erste wird geöffnet)
const HOMEOF = { alt: ['prs'], run: ['prs'], clog: ['prs'], psi: ['bou'], sp: ['sol'], bt: ['bim'], rt: ['res'], rf: ['res'], hot: ['tc', 'har'], cold: ['tc'], comp: ['tc'], brk: ['har'], mach: ['tat'], sat: ['tat'], heat: ['tat'], thr: ['eng'], ice: ['eng'], ai: ['eng'], rpm: ['tac'], link: ['tac'], prpm: ['pho'], trq: ['tor'], np: ['tor'], ub: ['vib'], vn: ['vib'], fill: ['qty'], bank: ['qty'], ftmp: ['qty'], water: ['qty'], flow: ['ff'], fft: ['ff'], leak: ['ff'], scn: ['ra'] };
function setS(k, v) { const h = HOMEOF[k]; if (!h.includes(S.mode)) setMode(h[0]); S[k] = v; if (k === 'scn') { S.t = 0; S.play = true; RH.last = null; step(0); follow(); go(S.view, true); } }
function setTime(t) { S.t = clamp(t, 0, 100); changed(); }
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'mode') { if (v !== S.mode) setMode(v); S.play = true; } else if (k === 't') { if (S.mode !== 'ra') setMode('ra'); setTime(+v); S.play = false; } else if (k === 'play') { if (S.mode !== 'ra') setMode('ra'); S.t = 0; S.play = true; }
  else if (k === 'epr') { setS('ai', 0); S.ice = 1; S.thr = Math.round(R.thrFor(+v) * 10) / 10; } else if (k === 'clear') { setS('ice', 0); S.ai = 0; S.thr = +v; } else if (k === 'used') { if (S.mode !== 'ff') setMode('ff'); FO.used = FO.lost = 0; S.leak = 0; }
  else setS(k, typeof S0[k] === 'number' ? +v : v); changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'mode') return S.mode === v; if (k === 't') return S.mode === 'ra' && !S.play && Math.abs(S.t - v) < 0.6; if (k === 'epr') return !!S.ice && !S.ai && Math.abs(R.jt8d(S.thr, 1, 0).ind - v) < 0.006; if (k === 'clear') return !S.ice && !S.ai && S.thr === +v; if (k in S0) return HOMEOF[k].includes(S.mode) && (typeof S0[k] === 'number' ? Math.abs(S[k] - v) < 0.006 : S[k] === v); return false;
}
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const SHOW = { alt: v => fmt(v) + ' ft', psi: v => v + ' psi', sp: pc, bt: v => fmt(v) + ' °C', rt: v => fmt(v) + ' °C', hot: v => v + ' °C', cold: v => fmt(v) + ' °C', mach: f2, sat: v => fmt(v) + ' °C', thr: pc, rpm: pc, prpm: pc, trq: pc, np: v => fmt(v) + ' rpm', vn: pc, fill: pc, bank: v => v ? Math.abs(v) + '° ' + (v > 0 ? 'right' : 'left') : 'level', ftmp: v => fmt(v) + ' °C', flow: pc, fft: v => fmt(v) + ' °C' };
$$('input[data-s]').forEach(e => e.addEventListener('input', () => { setS(e.dataset.s, +e.value); changed(); syncUi(); })); $$('input[data-b]').forEach(e => e.addEventListener('change', () => { setS(e.dataset.b, e.checked ? 1 : 0); changed(); syncUi(); })); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; if (S.play && S.t >= 100) S.t = 0; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey || !timed()) return; if (e.key === ' ') { togglePlay(); e.preventDefault(); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { S.play = false; setTime(S.t + (e.key === 'ArrowRight' ? 1 : -1)); syncUi(); e.preventDefault(); } });
const timeOut = () => cur0.x === undefined ? '' : cur0.x < 0 ? 'landed' : f1(cur0.x / 1000) + ' km';
function syncUi() {
  const m = S.mode; $$('[data-act]').forEach(b => { if (!/^(used|play)/.test(b.dataset.act)) b.setAttribute('aria-pressed', isActive(b.dataset.act)); }); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); $$('.sub[data-m]').forEach(e => { e.hidden = !e.dataset.m.split(' ').includes(m); });
  $$('input[data-s]').forEach(e => { const k = e.dataset.s; if (+e.value !== S[k]) e.value = S[k]; const o = $(`output[data-o="${k}"]`); if (o) { const t = SHOW[k](S[k]); if (o.textContent !== t) o.textContent = t; } }); $$('input[data-b]').forEach(e => { e.checked = !!S[e.dataset.b]; });
  $('#lblBtn').checked = S.labels; $('#timebar').hidden = !timed(); stage.classList.toggle('ar-has-time', timed()); tSl.value = S.t; setOut('#tOut', timeOut()); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#hudT', NAME[m]); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() { const sp = [['Chromel/Alumel', '41 µV per °C'], ['Platinum bulb', '100 Ω at 0 °C'], ['TAT', 'SAT × (1 + 0.2 M²)'], ['EPR', 'Pt7 / Pt2'], ['Power', 'torque × rpm'], ['Fuel, dielectric constant', 'about 2.1'], ['Radio altimeter band', '4.2 to 4.4 GHz'], ['Display range', '0 to 2,500 ft']]; $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.15 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
const seen = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
const CALC = { prs: () => R.press(S.alt, S.run, S.clog), res: () => R.bulb(S.rt, S.rf), tc: () => R.tc(S.hot, S.cold, S.comp), har: () => R.ring(S.hot, S.brk), tat: () => ({ t: R.tat(S.sat, S.mach) }), eng: () => R.jt8d(S.thr, S.ice, S.ai), tor: () => R.torque(S.trq, S.np), vib: () => R.vib(S.ub, S.vn), qty: () => R.tank(S.fill, S.bank, S.ftmp, S.water), ff: () => R.flow(S.flow, S.fft), ra: () => R.fly(S.t, S.scn) };
let shT = 0;
function step(dt) {
  const m = S.mode; cur0 = CALC[m] ? CALC[m]() : {}; draw[m](dt, cur0); for (const K of CURS) if (seen(K.im.parent)) stepCur(K, dt); if (SCOPE.visible) { drawScope(SCOPE.cv); SCOPE.tex.needsUpdate = true; }
  if (m === 'ra') { RH.sw = ((RH.sw || 0) + dt * 0.16) % 1; setLabel(raL, fmt(cur0.ra) + ' ft', 'radio height'); keyL.target.position.set(RH.b.position.x, RH.b.position.y / 2, 0); keyL.position.set(RH.b.position.x - 6, 12, 7); keyL.target.updateMatrixWorld(); } shT += dt; if (shT > 0.12) { shT = 0; renderer.shadowMap.needsUpdate = true; }
}
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 120) return; lastPanel = now; const m = S.mode, tab = TABOF[m], vis = n => !$('[data-panel=' + n + ']').hidden; if (OUT[m]) setHtml($('#' + tab + 'Out'), OUT[m](cur0)); if (vis('tmp') && tab === 'tmp' && m !== 'bim') drawTemp($('#tmpCv')); if (vis('ra') && m === 'ra') drawRa($('#raCv')); if (vis('eng') && wave()) drawScope($('#engCv')); }
function frame(now, dt) {
  if (S.play && timed()) { S.t += dt * (S.scn === 'lvl' ? 4.2 : cur0.ra < 120 && cur0.x > 0 ? 2.6 : 4.2); if (S.t >= 100) { S.t = 100; S.play = false; syncUi(); } }
  step(dt); follow(); if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  refit(); shift(dt); const m = S.mode, sc = m === 'ra' ? 2 : wave() && !(SCOPE.visible && S.view === 'scope') && !(m === 'tac' && S.link === 'cable') ? 1 : 0; if (now - lastUi > 100 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, HUD[m](cur0)); hudCv.hidden = !sc; if (sc === 1) drawScope(hudCv); else if (sc) drawFm(hudCv); if (timed()) { setOut('#tOut', timeOut()); if (document.activeElement !== tSl || S.play) tSl.value = S.t; } }
  renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); setMode('prs', 'all', true);
Rahmen.init({ onTab: n => { const h = { prs: 'prs', tmp: 'res', eng: 'eng', fue: 'qty', ra: 'ra' }[n]; if (h && TABOF[S.mode] !== n) { S.play = true; setMode(h); } syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.SENS3D = { S, R, act, go, setMode, setTime, syncUi, camera, controls, LESSONS, VIEWS, scene, renderer, LB, FO, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e4; lastUi = lastPanel = 0; frame(n, dt || 0); } };
