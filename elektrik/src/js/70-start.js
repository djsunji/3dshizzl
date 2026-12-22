// Start: Ort wählen, Drehung, Kameras, Beschriftungen, Kurven (Oszilloskop im Bild, Wertekarte, Menü), Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, cur0 = {}, lastMode = '';
const MO = { rpm: 0, i: 0 }, sm = { u: 28, fld: 1 }; let rotI = 0, snapNext = true; const snap = () => { snapNext = true; };
const PLACES = { cir: CIR, gen: DCM, dcm: DCM, alt: ALT, ind: IND, tra: TRA, rec: REC };
const isPn = () => S.mode === 'rec' && S.rk === 'pn', turns = () => S.mode !== 'cir' && !isPn();
const TABOF = { cir: 'cir', gen: 'dc', dcm: 'dc', alt: 'ac', ind: 'ac', tra: 'conv', rec: 'conv' };
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }
function motorReset() { MO.rpm = 0; MO.i = R.current(S.kind, 0); S.power = true; }
// Grad je Sekunde auf der Zeitleiste
function rate() { return { gen: 110 * S.spd, dcm: MO.rpm / 3000 * 260, alt: 45 * S.arpm / 12000, ind: 100, tra: 130 * (S.freq === 50 ? 0.3 : 1), rec: 75 }[S.mode] || 0; }

/* ---------- Kameras ---------- */
const VIEWS = {
  cir: [['all', 'Whole circuit', 'Circuit'], ['cb', 'Circuit breaker', 'Breaker'], ['bat', 'Battery', 'Battery']],
  gen: [['all', 'Whole machine', 'All'], ['coil', 'Coil in the field', 'Coil'], ['comm', 'Rings and brushes', 'Brushes'], ['scope', 'Oscilloscope', 'Scope']],
  dcm: [['all', 'Whole machine', 'All'], ['coil', 'Coil in the field', 'Coil'], ['comm', 'Commutator', 'Brushes']],
  alt: [['all', 'Whole generator', 'All'], ['main', 'Along the shaft', 'Shaft'], ['pmg', 'Permanent magnet', 'Magnet'], ['exc', 'Exciter', 'Exciter'], ['rect', 'Rotating diodes', 'Diodes'], ['gcu', 'Control unit', 'GCU'], ['scope', 'Oscilloscope', 'Scope']],
  ind: [['all', 'Motor and pump', 'All'], ['main', 'Along the shaft', 'Shaft'], ['cage', 'Cage rotor', 'Cage']],
  tra: [['all', 'Transformer', 'Transf.'], ['size', '50 or 400 Hz', 'Size']],
  rec: [['all', 'Whole circuit', 'All'], ['dio', 'Diodes', 'Diodes'], ['scope', 'Oscilloscope', 'Scope']],
  pn: [['all', 'Diode inside', 'Diode']],
};
const vKey = () => isPn() ? 'pn' : S.mode;
function buildViews() {
  const seg = $('#camSeg'), k = vKey(); if (seg._k === k) return; seg._k = k;
  seg.innerHTML = VIEWS[k].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
const FL0 = { cir: [0, -3.0, 0, 13, 5], gen: [0, -2.83, 1, 13, 11], dcm: [0, -2.83, 1, 13, 11], alt: [0.3, -3.45, 0.9, 14, 10], ind: [0.6, -3.05, 0.6, 14, 9], tra: [0, -2.05, 0, 15, 6], rec: [0.3, -2.7, 0, 15, 6], pn: [0, -3.85, 0.4, 13, 7] };
function setMode(m, view, force) {
  const same = S.mode === m && !force; S.mode = m; for (const k in PLACES) PLACES[k].visible = false; PLACES[m].visible = true; const pn = isPn(); PN.visible = pn; if (pn) REC.visible = false;
  FLOOR.put(...FL0[vKey()]); keyL.position.set(-6, 12, 9); keyL.target.position.set(0, 0, 0); keyL.target.updateMatrixWorld();
  const sp = { gen: [4.75, -1.55, 0.7, -0.35], alt: [4.75, -2.15, 2.9, -0.35], rec: [0.35, -3.75, 0.7, 0] }[m]; SCOPE.visible = !!sp && !pn; if (sp) { SCOPE.position.set(sp[0], sp[1], sp[2]); SCOPE.rotation.y = sp[3]; }
  if (m === 'dcm' && !same) { const q = R.motor(S.kind, S.mload); MO.rpm = Math.min(q.rpm, 9000); MO.i = q.i; } buildViews(); snap(); go(view || (same ? S.view : 'all')); changed();
}
// Freie Fläche im Bild neben Wertekarte, Knöpfen und Zeitleiste. Das Bild rückt in ihre Mitte (setViewOffset)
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
  const scope = () => { const s = SCOPE.position, a = SCOPE.rotation.y; return P(s.x, s.y, s.z, Math.sin(a), 0.1, Math.cos(a), 3.6, 2.7); };
  return {
    cir: { all: () => P(0, 0, 0, 0.05, 0.12, 1, 10.7, 6.4), cb: () => P(-2.5, 1.95, 0.2, 0.05, 0.12, 1, 2.6, 2.3), bat: () => P(-3.4, -0.5, 0.6, 0.12, 0.3, 1, 3.6, 3.2) },
    gen: { all: () => P(0.9, -0.55, 1.0, 0.32, 0.42, 1, 10.2, 7.0), coil: () => P(0, 0, 0.4, 0.42, 0.55, 1, 6.0, 4.2), comm: () => P(0, 0, 1.5, 0.45, 0.5, 1, 2.9, 2.3), scope },
    dcm: { all: () => P(0, -0.7, 1.0, 0.38, 0.42, 1, 8.2, 7.0), coil: () => P(0, 0, 0.4, 0.42, 0.55, 1, 6.0, 4.2), comm: () => P(0, 0, 1.5, 0.45, 0.5, 1, 2.9, 2.3) },
    alt: { all: () => P(0.75, -0.6, 0.4, 0.08, 0.38, 1, 10.8, 6.8), main: () => P(1.7, 0, 0, 1, 0.24, 0.34, 4.6, 4.3), pmg: () => P(-2.65, -0.1, 0, -0.5, 0.55, 1, 2.9, 2.9), exc: () => P(-1.0, 0, 0, 0.15, 0.6, 1, 3.4, 3.3), rect: () => P(0.0, 0.1, 0, 0.35, 0.6, 1, 2.5, 2.4), gcu: () => P(-1.4, -1.15, 1.2, -0.2, 0.36, 1, 5.8, 6.2), scope },
    ind: { all: () => P(0.95, -0.65, 0.2, -0.12, 0.38, 1, 8.8, 6.6), main: () => P(-1.0, 0, 0, -1, 0.26, 0.42, 4.6, 4.3), cage: () => P(0, 0.3, 0.2, -0.3, 0.75, 1, 3.6, 3.0) },
    tra: { all: () => P(0, -0.05, 0, 0.12, 0.22, 1, 10.9, 4.8), size: () => P(0.2, 0.75, 0, 0.12, 0.25, 1, 11.2, 7.2) },
    rec: { all: () => P(0.35, -1.1, 0, 0.03, 0.1, 1, 11.8, 7.8), dio: () => P(-0.3, 0, 0.3, 0.12, 0.15, 1, 7.2, 4.6), scope }, pn: { all: () => P(0, -0.95, 0, 0.12, 0.2, 1, 9.8, 6.7) },
  }[vKey()][id]();
}
let tw = null, home = null, novWas = null;
// Wertekarte auf oder zu: Bild neu einpassen, solange die Kamera noch dort steht, wo die Ansicht sie hingestellt hat
function refit() { const n = document.body.classList.contains('ar-fk-nov'); if (n === novWas) return; novWas = n; if (home && !phone() && (tw || camera.position.distanceTo(home) < 0.05)) go(S.view); }
function go(id, instant) {
  const L = VIEWS[vKey()].map(v => v[0]); if (L.indexOf(id) < 0) id = 'all'; S.view = id; const same = k => k === 'dcm' ? 'gen' : k, fresh = same(lastMode) !== same(vKey()); lastMode = vKey();
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  const c = camPose(id); home = c.p; renderer.shadowMap.needsUpdate = true;
  if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Beschriftungen ---------- */
const at = (m, ...v) => () => (Array.isArray(m) ? m : [m]).includes(vKey()) && (!v.length || v.includes(S.view)), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; }, G2 = ['gen', 'dcm'], GR = '#6b7784';
label('Battery', '24 V, 12 cells', '#2a56b8', W3(-3.5, 0.75, 0.6), at('cir', 'all'), 1); label('Circuit breaker', '10 A', '#c2402c', W3(-2.5, 2.75, 0.2), at('cir', 'all'), 2); label('Ammeter', 'in the line', GR, W3(-0.55, 2.3, 0.2), at('cir', 'all'), 1); label('Voltmeter', 'across the lamp', GR, W3(0.55, 0.25, 0.2), at('cir', 'all'), 2); label('Switch', '', GR, W3(1.05, 2.15, 0.2), at('cir', 'all'), 4);
label('Lamp', '', '#e59a12', W3(3.3, 0.5, 0.5), () => at('cir', 'all')() && S.wire === 'one', 1); label('Lamp 1', '', '#e59a12', () => S.wire === 'ser' ? V(4.15, 0.75, 0.3) : V(2.75, 0.55, 0.5), () => at('cir', 'all')() && S.wire !== 'one', 1); label('Lamp 2', '', '#e59a12', () => S.wire === 'ser' ? V(4.15, -1.05, 0.3) : V(4.15, 0.55, 0.5), () => at('cir', 'all')() && S.wire !== 'one', 1); label('Short circuit', '', '#e0364b', W3(2.05, -0.2, 0.9), () => at('cir', 'all')() && S.short, 1);
label('Bimetal', 'bends when hot', '#c98a4a', W3(-3.0, 1.62, 0.45), at('cir', 'cb'), 1); label('Button', '', GR, () => V(-2.1, 2.95 + CI0.btn.position.y - 0.72, 0.4), at('cir', 'cb'), 1); label('Contact', '', '#c8743a', W3(-2.0, 1.45, 0.45), at('cir', 'cb'), 2);
label('Lead plate', 'negative', '#7d858e', W3(-4.4, -0.35, 1.15), at('cir', 'bat'), 1); label('Lead dioxide plate', 'positive', '#6b3a22', W3(-3.2, -0.9, 1.15), at('cir', 'bat'), 1); label('Electrolyte', 'sulphuric acid and water', '#5cb6dc', W3(-2.75, -1.65, 1.2), at('cir', 'bat'), 2);
label('Magnetic field', 'from north to south', CF, W3(0, 0.85, 0.8), at(G2, 'coil', 'all'), 2); label('Coil', '', '#c8743a', W3(0, 0.15, -1.35), () => at(G2, 'coil', 'all')() && S.coils < 6, 1); label('Armature', 'coils in an iron drum', '#c8743a', W3(0, 1.25, 0.2), () => at(G2, 'all', 'coil')() && S.coils === 6, 1); label('Field winding', 'electromagnet', '#c8743a', W3(-2.15, 1.1, 0.6), at(G2, 'all', 'coil'), 2);
label('Slip rings', 'one per coil end', '#c8743a', W3(0, 0.38, 1.75), () => at('gen', 'comm', 'all', 'coil')() && S.ring === 'slip', 1); label('Commutator', '', '#c8743a', W3(0, 0.38, 1.75), () => at(G2, 'comm', 'all', 'coil')() && (S.mode === 'dcm' || S.ring === 'comm'), 1); label('Brush', 'carbon', '#2a2d31', W3(-0.6, 0.2, 1.7), at(G2, 'comm'), 1); label('Lamp', '', '#e59a12', W3(0, -1.5, 3.8), at('gen', 'all'), 2); label('Battery', '', '#2a56b8', W3(0, -1.35, 3.5), at('dcm', 'all'), 1); label('Oscilloscope', '', GR, () => V(SCOPE.position.x, SCOPE.position.y + 1.1, SCOPE.position.z), () => SCOPE.visible && S.view === 'all', 3); label('Force', '', CV, () => { const a = D0.F.find(x => x.visible); return a ? a.position : V(0, 0, 0); }, () => at(G2, 'coil', 'all')() && D0.F.some(x => x.visible), 1);
label('Permanent magnet', 'needs no battery', '#d23a3f', W3(-2.75, 1.0, 0), at('alt', 'all', 'pmg'), 1); label('Exciter', 'field stands, coils turn', '#c8743a', W3(-1.25, 1.95, 0), at('alt', 'all', 'exc', 'gcu'), 1); label('Rotating diodes', 'AC to DC', '#e59a12', W3(-0.1, 1.0, 0), at('alt', 'all', 'rect', 'exc'), 1); label('Main generator', '115/200 V', '#2f63c8', W3(1.75, 1.95, 0), at('alt', 'all', 'gcu'), 1); label('Control unit', 'GCU', GR, W3(-2.35, -2.0, 2.6), at('alt', 'all', 'gcu'), 2); label('Rotor', 'magnetised by DC', '#d23a3f', W3(2.95, 0.5, 0.5), at('alt', 'main', 'all'), 2);
const pa = (m, k, x) => { const a = (55 + 60 * k + 180) * DEG; return () => { const s = 1.5; return V(x, s * Math.sin(a), -s * Math.cos(a)); }; }; ['A', 'B', 'C'].forEach((n, k) => { label('Phase ' + n, '', PH[k], pa('alt', k, 3.3), at('alt', 'main'), 1); label('Phase ' + n, '', PH[k], () => V((k - 1) * 1.35, -2.0 - 0.1 * k, 2.4), at('ind', 'all'), 2); });
label('Rotating field', 'north and south poles', '#d23a3f', W3(-1.8, 1.55, 0), at('ind', 'all', 'main'), 1); label('Stator', 'three windings', '#e59a12', W3(0.4, 1.8, -0.3), at('ind', 'all', 'main', 'cage'), 2); label('Cage rotor', 'aluminium bars', '#8b939c', W3(0, 0.9, 0.7), at('ind', 'all', 'main', 'cage'), 1); label('Hydraulic pump', '', '#3d6fb4', W3(3.7, 1.05, 0), at('ind', 'all'), 2);
label('Primary winding', '', '#c8743a', W3(-1.3, 0.95, 0.5), at('tra', 'all'), 1); label('Secondary winding', '', '#d9b23a', W3(1.3, 0.95, 0.5), at('tra', 'all'), 1); label('Iron core', 'thin sheets', GR, W3(0, -1.35, 0.5), at('tra', 'all'), 2); label('Magnetic flux', '', CF, W3(0, 1.5, 0.5), at('tra', 'all'), 1); label('Lamp', '', '#e59a12', W3(4.1, 0.6, 0.5), at('tra', 'all'), 2); label('Transformer for 50 Hz', '', GR, W3(-1.9, 4.05, 0), at('tra', 'size'), 1); label('Transformer for 400 Hz', '', GR, W3(3.3, 1.75, 0), at('tra', 'size'), 1);
label('Holes', 'positive', '#e5484d', W3(-1.6, 1.1, 1), at('pn'), 1); label('Electrons', 'negative', '#2f7de0', W3(1.6, 1.1, 1), at('pn'), 1); label('Barrier', 'no free charges', '#7f8ea3', W3(0, -1.0, 1.05), () => at('pn')() && S.bias < 0, 1);
label('Transformer', '', GR, W3(-4.1, 1.25, 0.4), () => at('rec', 'all', 'dio')() && S.rk !== 'inv', 1); label('Diodes', '', '#e59a12', () => V(S.rk === 'half' ? 0.6 : S.rk === 'full' ? -0.05 : 0.6, 1.95, 0.3), () => at('rec', 'all', 'dio')() && S.rk !== 'inv', 1); label('Transistors', '', '#e59a12', W3(-0.1, 1.95, 0.3), () => at('rec', 'all', 'dio')() && S.rk === 'inv', 1); label('Capacitor', '', '#2a56b8', W3(3.15, 0.95, 0.5), () => at('rec', 'all', 'dio')() && S.cap && S.rk !== 'inv', 1); label('Lamp', '', '#e59a12', W3(4.9, 0.65, 0.5), () => at('rec', 'all')() && S.rk !== 'inv', 2); label('28 V DC', '', '#c8282c', W3(3.9, 1.9, 0.4), () => at('rec', 'all')() && S.rk === 'three', 2); label('Battery', '', '#2a56b8', W3(4.75, 0.75, 0.5), () => at('rec', 'all')() && S.rk === 'inv', 1);

/* ---------- Kurven ---------- */
const SC = { u: '#7fe3ff', bg: '#0a1a17', grid: '#1d3d37', v: '#ffd23d', i: '#ff9d00', dc: '#4be08a' }, OCOL = ['#ff6b70', '#ffc044', '#62a5ff'];
// Kanäle des Oszilloskops: [Funktion(Winkel) → Wert, Farbe], dazu Massstab, Einheit, Spanne in Grad
function wave() {
  const m = S.mode, a = S.t; if (m === 'gen') { const n = S.coils, u = cur0.u; return { span: 720 * S.spd, now: a, max: 45, min: S.ring === 'slip' ? -45 : -5, unit: 'V', ch: [[x => (S.ring === 'slip' ? R.emf(x) : R.comm(x, n)) * u, SC.v]] }; }
  if (m === 'alt') { const pk = cur0.u * Math.SQRT2, sp = 720 * S.arpm / 12000, e = 2 * a; if (S.wave === 'vi') return { span: sp, now: e, max: 215, min: -215, unit: 'V', ch: [[x => pk * R.phase(x, 0), SC.u], [x => 120 * (0.25 + 0.75 * S.aload) * (S.aload > 0.01 ? 1 : 0) * Math.cos((x - S.phi) * DEG), SC.i]] }; return { span: sp, now: e, max: 215, min: -215, unit: 'V', ch: [0, 1, 2].map(k => [x => pk * R.phase(x, k), OCOL[k]]) }; }
  if (m === 'ind') { const d = S.dir; return { span: 720, now: a, max: 215, min: -215, unit: 'V', ch: [0, 1, 2].map(k => [x => 163 * R.phase(x, d < 0 && k ? 3 - k : k), OCOL[k]]) }; }
  if (m === 'tra') { const f = S.freq, v2 = cur0.v2 * Math.SQRT2, mx = Math.max(200, v2 * 1.15); return { span: f === 50 ? 220 : 720, now: a, max: mx, min: -mx, unit: 'V', ch: f ? [[x => 163 * R.cosd(x), OCOL[0]], [x => v2 * R.cosd(x), SC.v]] : [[() => 115, OCOL[0]], [() => 0, SC.v]] }; }
  if (m === 'rec' && S.rk === 'inv') return { span: 720, now: a, max: 30, min: -30, unit: 'V', ch: [[x => R.inv(x).v[0], SC.u], [x => 14 * R.inv(x).i[0], SC.i]] };
  if (m === 'rec') { const k = S.rk, one = k !== 'three', l = [0, 1, 2].slice(0, one ? 1 : 3); return { span: 720, now: a, max: one ? 46 : 34, min: one ? -46 : -20, unit: 'V', ch: [...l.map(j => [x => (one ? R.P1 : R.P3) * R.phase(x, j), OCOL[j], 1]), [x => R.dc(k, x, S.cap).uo, SC.dc, 3.2]] }; } return null;
}
function drawScope(c, small) {
  const w = wave(), g = c.getContext('2d'), W = c.width, H = c.height; g.setTransform(1, 0, 0, 1, 0, 0); g.setLineDash([]); g.fillStyle = SC.bg; g.fillRect(0, 0, W, H); if (!w) return; const X = q => (q - (w.now - w.span)) / w.span * W * 0.94, Y = v => H * 0.94 - (v - w.min) / (w.max - w.min) * H * 0.88; g.lineWidth = 1; g.strokeStyle = SC.grid; g.beginPath(); for (let i = 1; i < 10; i++) { g.moveTo(W * i / 10, 0); g.lineTo(W * i / 10, H); } for (let i = 1; i < 6; i++) { g.moveTo(0, H * i / 6); g.lineTo(W, H * i / 6); } g.stroke();
  g.strokeStyle = '#4d7a70'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(W, Y(0)); g.stroke(); const N = 260, z = W / 480; for (const [f, col, lw] of w.ch) { g.strokeStyle = col; g.lineWidth = (lw || 2.4) * z; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= N; i++) { const q = w.now - w.span + i / N * w.span, y = Y(clamp(f(q), w.min, w.max)); i ? g.lineTo(X(q), y) : g.moveTo(X(q), y); } g.stroke(); g.fillStyle = col; g.beginPath(); g.arc(X(w.now), Y(clamp(f(w.now), w.min, w.max)), 5 * z, 0, TAU); g.fill(); }
  g.fillStyle = '#8fc2b5'; g.font = `600 ${15 * z}px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(Math.round(w.max * 0.9) + ' ' + w.unit, 6 * z, 5 * z); g.textBaseline = 'bottom'; g.fillText('0', 6 * z, Y(0) - 3 * z);
}
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
const dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
function axes(cvs, x1, y1, xs, ys, xl, yl) { const b = chartBase(cvs), g = b.g, L = 74, r = 16, t = 26, u = b.H - 48; b.X = v => L + v / x1 * (b.W - L - r); b.Y = v => u - v / y1 * (u - t); g.font = `500 17px ${FONT}`; g.fillStyle = b.muted; g.strokeStyle = b.grid; g.lineWidth = 1; g.textAlign = 'right'; g.textBaseline = 'middle'; for (const v of ys) { g.beginPath(); g.moveTo(L, b.Y(v)); g.lineTo(b.W - r, b.Y(v)); g.stroke(); g.fillText(fmt(v), L - 7, b.Y(v)); } g.textAlign = 'center'; g.textBaseline = 'top'; for (const v of xs) g.fillText(typeof v === 'number' ? String(v) : v, b.X(v), u + 6); g.textAlign = 'right'; g.fillText(xl, b.W - r, u + 26); g.textAlign = 'left'; g.fillText(yl, L + 6, 2); return b; }
const path = (g, pts, c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d || []); g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.setLineDash([]); };
// Drehzahl über dem Drehmoment (Nm) für beide Schaltungen
function drawMotor(cvs) { const X1 = 12, Y1 = 9000, b = axes(cvs, X1, Y1, [0, 2, 4, 6, 8, 10, 12], [0, 3000, 6000, 9000], 'torque, Nm', 'rpm'); for (const [k, c] of [['shunt', '#1d6fe0'], ['series', '#e8590c']]) { const p = []; for (let i = 0; i <= 120; i++) { const n = i / 120 * Y1, q = R.nm(k, R.current(k, n)); if (q <= X1 && !(k === 'shunt' && n > 3000)) p.push([b.X(q), b.Y(n)]); } path(b.g, p, c, k === S.kind ? 4 : 2.2, k === S.kind ? null : [7, 5]); } dot(b.g, b.X(clamp(R.nm(S.kind, MO.i), 0, X1)), b.Y(clamp(MO.rpm, 0, Y1)), S.kind === 'shunt' ? '#1d6fe0' : '#e8590c', 8); }
// Drehmoment des Käfigläufers über der Drehzahl
function drawInduction(cvs) { const b = axes(cvs, 12000, 3, [0, 3000, 6000, 9000, 12000], [0, 1, 2, 3], 'rpm', 'torque (1 = full load)'); const p = []; for (let i = 0; i <= 200; i++) { const s = 1 - i / 200; p.push([b.X(12000 * (1 - s)), b.Y(R.indT(Math.max(s, 1e-4)))]); } path(b.g, p, '#1d6fe0', 4); path(b.g, [[b.X(0), b.Y(S.iload)], [b.X(12000), b.Y(S.iload)]], '#e8590c', 2.2, [7, 5]); dot(b.g, b.X(cur0.n || 0), b.Y(S.iload), '#1d6fe0', 8); }

/* ---------- Werte ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv'), row = (n, a, bad) => `<tr><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`, amp = a => a >= 100 ? fmt(a) + ' A' : f1(a) + ' A';
function hudHtml() {
  const m = S.mode, r = cur0; if (m === 'cir') { if (S.view === 'bat') { const b = r.b; return row('No-load voltage', f1(b.e) + ' V') + row('Under load', f1(b.u) + ' V', b.u < 18) + row('Current', amp(S.draw)) + row('Charge left', f1(b.left) + ' Ah', S.soc < 0.25); } return row('Voltage', '24 V') + row('Resistance', S.short ? 'almost 0 Ω' : f1(r.R) + ' Ω', S.short) + row('Current', amp(r.i), r.i > 10) + (S.view === 'cb' ? row('Breaker', S.cb ? (S.heat > 1.02 ? 'getting hot' : 'closed') : 'tripped', !S.cb || S.heat > 1.02) : row('Power', fmt(r.p) + ' W')); }
  if (m === 'gen') return row('Speed', fmt(S.spd * 3000) + ' rpm') + row('Field', pc(r.f)) + (S.ring === 'slip' ? row('Peak voltage', f1(r.u) + ' V') : row(S.coils > 1 ? 'Voltage' : 'Peak voltage', f1(r.u) + ' V', S.reg && Math.abs(r.u - 28) > 1.5)) + row('Now', f1((S.ring === 'slip' ? R.emf(S.t) : R.comm(S.t, S.coils)) * r.u) + ' V');
  if (m === 'dcm') { const e = R.M.K * MO.rpm * R.flux(S.kind, MO.i); return row('Speed', fmt(Math.round(MO.rpm / 10) * 10) + ' rpm', MO.rpm > 6000) + row('Current', fmt(MO.i) + ' A', MO.i > 90) + row('Back EMF', f1(e) + ' V') + row('Torque', f1(R.nm(S.kind, MO.i)) + ' Nm'); }
  if (m === 'alt') { const p = R.pf(90 * S.aload, S.phi); return row('Speed', fmt(S.arpm) + ' rpm') + row('Frequency', fmt(r.f) + ' Hz') + row('Voltage', fmt(r.u) + ' V', Math.abs(r.u - 115) > 6) + (S.wave === 'vi' ? row('Apparent', f1(p.kva) + ' kVA') + row('Real', f1(p.kw) + ' kW') + row('Power factor', f2(p.pf)) : row('Field', pc(r.field / R.need(12000, 0)))); }
  if (m === 'ind') return row('Field', fmt(12000) + ' rpm') + row('Rotor', fmt(Math.round(r.n / 10) * 10) + ' rpm') + row('Slip', f1(r.s * 100) + ' %') + row('Current', pc(r.i / R.indI(R.ind(1).s)), S.iload > 1.2);
  if (m === 'tra') return S.view === 'size' ? row('Same power', '') + row('Core, 50 Hz', '100 %') + row('Core, 400 Hz', pc(1 / Math.pow(R.coreScale(50), 3))) : row('Turns', `20 : ${S.n2}`) + row('Primary', S.freq ? '115 V' : '115 V DC') + row('Primary current', amp(r.i1), r.hot > 0.2) + row('Secondary', f1(r.v2) + ' V') + row('Secondary current', amp(r.i2));
  if (isPn()) return row('Bias', S.bias > 0 ? 'forward' : 'reverse') + row('Current', S.bias > 0 ? 'flows' : 'blocked', S.bias < 0); if (S.rk === 'inv') return row('Input', '28 V DC') + row('Output', 'three-phase AC'); const w = R.swing(S.rk, S.cap); return row('Now', f1(r.uo) + ' V') + row('Average', f1(R.mean(S.rk, S.cap)) + ' V') + row('Lowest', f1(w[0]) + ' V') + row('Peak', f1(w[1]) + ' V');
}
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`, legendOf = l => l.map(([c, t]) => `<span><i style="--c:${c}"></i>${t}</span>`).join('');
const waitTxt = b => b.h === Infinity ? '' : b.h > 1 ? `By simple calculation it lasts <b>${f1(b.h)} h</b>.` : `By simple calculation it lasts <b>${Math.max(1, Math.round(b.h * 60))} min</b>.`;
function outs() {
  const m = S.mode, r = cur0; if (m === 'cir') { setHtml($('#ciOut'), !S.cb ? bad('Breaker tripped.') + (S.short ? ' Remove the short circuit first, then push the button in.' : ' Push the button in to close the circuit.') : !S.sw ? 'Switch open: no current anywhere.' : `24 V ÷ ${f1(r.R)} Ω = <b>${amp(r.i)}</b><br>24 V × ${f1(r.i)} A = <b>${fmt(r.p)} W</b>` + (r.i > 11.2 ? '<br>' + bad('Overload:') + ` the 10 A breaker trips after about ${f1(R.cbTime(r.i))} s.` : '')); const b = r.b; setHtml($('#baOut'), `${f2(b.cell)} V per cell, <b>${f1(b.u)} V</b> at the terminals. Acid density ${f2(b.sg)}. ` + waitTxt(b) + (b.u < 18 ? ' ' + bad('Too weak for the starter.') : '')); }
  else if (m === 'gen') setHtml($('#dcOut'), S.ring === 'slip' ? `Alternating voltage, <b>${f1(r.u)} V</b> peak, ${f1(r.u * Math.SQRT1_2)} V RMS.` : S.reg ? (r.u > 27.5 ? good('28 V held.') : bad('Too slow:') + ' even the full field is not enough.') + ` Field at ${pc(r.f)}.` : `Between <b>${f1(r.u * R.ripple(S.coils))} V</b> and <b>${f1(r.u)} V</b> with ${S.coils === 1 ? 'one coil' : S.coils + ' coils'}.`);
  else if (m === 'dcm') { const q = R.motor(S.kind, S.mload); setHtml($('#dcOut'), S.kind === 'series' && q.rpm > 9000 ? bad('Overspeed!') + ' A series motor without load destroys itself.' : `Settles at <b>${fmt(Math.round(q.rpm / 10) * 10)} rpm</b> and <b>${fmt(q.i)} A</b>. Starting current ${fmt(R.current(S.kind, 0))} A.`); }
  else if (m === 'alt') { const p = R.pf(90 * S.aload, S.phi); setHtml($('#acOut'), `${fmt(S.arpm)} × 2 ÷ 60 = <b>${fmt(r.f)} Hz</b>. Voltage <b>${fmt(r.u)} V</b> per phase, ${fmt(r.u * Math.sqrt(3))} V between phases.<br>${f1(p.kva)} kVA × ${f2(p.pf)} = <b>${f1(p.kw)} kW</b>`); }
  else if (m === 'ind') setHtml($('#acOut'), `Field 12,000 rpm, rotor <b>${fmt(Math.round(r.n / 10) * 10)} rpm</b>: slip ${f1(r.s * 100)} %.` + (S.iload > 1.2 ? '<br>' + bad('Overload:') + ' the current is too high, the motor gets hot.' : ''));
  else if (m === 'tra') setHtml($('#coOut'), !S.freq ? bad('Direct current:') + ' no voltage at the secondary, and the primary burns out.' : S.freq === 50 ? bad('Core saturated.') + ` The primary draws ${fmt(r.i1)} A and overheats.` : `115 V × ${S.n2} ÷ 20 = <b>${f1(r.v2)} V</b><br>${f1(r.i1)} A × 20 ÷ ${S.n2} = <b>${f1(r.i2)} A</b>`);
  else setHtml($('#coOut'), isPn() ? (S.bias > 0 ? good('Forward:') + ' the diode conducts.' : bad('Reverse:') + ' the diode blocks.') : S.rk === 'inv' ? 'Six transistors switch in turn. Each output wire is at plus for half a cycle and at minus for the other half.' : `Average <b>${f1(R.mean(S.rk, S.cap))} V</b>, between ${f1(R.swing(S.rk, S.cap)[0])} and ${f1(R.swing(S.rk, S.cap)[1])} V.`);
}
/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode, r = cur0; if (m === 'cir' && S.view !== 'bat') c = !S.cb ? ['red', 'Breaker', 'Tripped'] : S.heat > 1.02 ? ['amber', 'Overload', 'Bimetal heats up'] : !S.sw ? ['blue', 'Switch open', 'No current'] : null; else if (m === 'cir') c = r.b.u < 18 && S.draw > 100 ? ['red', 'Battery', 'Voltage collapses'] : null;
  else if (m === 'gen') { const x = Math.abs(R.emf(S.t)); if (S.reg && r.u < 27.5) c = ['amber', 'Too slow', 'Voltage below 28 V']; else if (S.coils === 1) c = x > 0.985 ? ['green', 'Coil flat', 'Highest voltage'] : x < 0.12 ? ['amber', 'Coil upright', S.ring === 'slip' ? 'Zero volts' : 'Brushes change over'] : null; }
  else if (m === 'dcm') c = S.kind === 'series' && MO.rpm > 6000 ? ['red', 'No load', 'Motor overspeeds'] : MO.i > 90 ? ['amber', 'Starting', 'High current'] : S.coils === 1 && Math.abs(R.emf(S.t)) < 0.12 ? ['amber', 'Dead point', 'Current reverses'] : null; else if (m === 'alt') c = Math.abs(r.u - 115) > 6 ? ['amber', 'Voltage', r.u > 115 ? 'Too high' : 'Too low'] : null; else if (m === 'ind') c = S.iload > 1.2 ? ['red', 'Overload', 'Motor overheats'] : S.dir < 0 ? ['amber', 'Phase sequence', 'Runs backwards'] : null; else if (m === 'tra' && S.view !== 'size') c = r.dc ? ['red', 'Direct current', 'Primary burns out'] : r.hot > 0.2 ? ['red', 'Core saturated', 'Primary overheats'] : null; else if (isPn()) c = S.bias > 0 ? ['green', 'Forward', 'Conducts'] : ['red', 'Reverse', 'Blocks'];
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
function setTime(t) { S.t = ((t % 360) + 360) % 360; changed(); }
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = m => { if (!(Array.isArray(m) ? m : [m]).includes(S.mode)) setMode(Array.isArray(m) ? m[0] : m); };
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { setTime(+v); S.play = false; }
  else if (k === 'mode') { if (v !== S.mode) setMode(v); S.play = true; if (v === 'gen' || v === 'dcm') S.force = false; }
  else if (k === 'wire') { to('cir'); S.wire = v; if (S.view !== 'all') go('all'); } else if (k === 'r') { to('cir'); S.r = +v; S.sw = S.cb = true; S.heat = 0; } else if (k === 'sw') { to('cir'); S.sw = v === '1'; }
  else if (k === 'reset') { to('cir'); S.short = false; S.cb = true; S.sw = true; S.heat = 0; if (v === '1') { S.wire = 'one'; S.r = 6; } } else if (k === 'over') { to('cir'); S.short = false; S.cb = S.sw = true; S.heat = 0; S.wire = 'par'; S.r = 3.6; } else if (k === 'short') { to('cir'); S.cb = S.sw = true; S.heat = 0; S.short = v === '1'; }
  else if (k === 'soc') { to('cir'); S.soc = +v / 100; if (S.view !== 'bat') go('bat'); } else if (k === 'draw') { to('cir'); S.draw = +v; if (S.view !== 'bat') go('bat'); } else if (k === 'cold') { to('cir'); S.cold = v === '1'; if (S.view !== 'bat') go('bat'); }
  else if (k === 'ring') { to('gen'); S.ring = v; if (v === 'slip') S.coils = 1; S.play = true; } else if (k === 'coils') { to(['gen', 'dcm']); S.coils = +v; if (+v > 1) S.ring = 'comm'; S.play = true; } else if (k === 'spd') { to('gen'); S.spd = +v; } else if (k === 'reg') { to('gen'); if (v !== '1') S.field = R.fieldFor(1, S.load); S.reg = v === '1'; } else if (k === 'load') { to('gen'); S.load = +v; S.play = true; }
  else if (k === 'kind') { to('dcm'); S.kind = v; S.play = true; } else if (k === 'mload') { to('dcm'); S.mload = +v; S.play = true; } else if (k === 'restart') { to('dcm'); motorReset(); S.play = true; }
  else if (k === 'arpm') { to('alt'); S.arpm = +v; } else if (k === 'aload') { to('alt'); S.aload = +v; } else if (k === 'gcu') { to('alt'); if (v !== '1' && S.gcu) S.fld = R.need(S.arpm, S.aload); S.gcu = v === '1'; } else if (k === 'phi') { to('alt'); S.phi = +v; S.wave = 'vi'; } else if (k === 'wave') { to('alt'); S.wave = v; if (v === 'three') S.phi = 0; }
  else if (k === 'iload') { to('ind'); S.iload = +v; } else if (k === 'dir') { to('ind'); S.dir = +v; }
  else if (k === 'n2') { to('tra'); S.n2 = +v; S.freq = 400; if (S.view !== 'all') go('all'); } else if (k === 'freq' || k === 'tf') { to('tra'); S.freq = +v; if (S.view !== 'all') go('all'); }
  else if (k === 'rk') { S.rk = v; if (v === 'inv') S.cap = false; setMode('rec', v === 'pn' ? 'all' : S.mode === 'rec' && S.view === 'scope' ? 'scope' : 'all', true); S.play = true; } else if (k === 'cap') { if (S.mode !== 'rec' || isPn() || S.rk === 'inv') { S.rk = 'full'; setMode('rec', 'all', true); } S.cap = v === '1'; } else if (k === 'bias') { S.bias = +v; if (!isPn()) { S.rk = 'pn'; setMode('rec', 'all', true); } S.play = true; }
  changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), eq = (a, b) => Math.abs(a - b) < 0.011, m = S.mode;
  switch (k) {
    case 'view': return S.view === v; case 't': return !S.play && eq(S.t, +v); case 'mode': return m === v; case 'wire': return m === 'cir' && S.wire === v; case 'r': return eq(S.r, +v); case 'sw': return S.sw === (v === '1');
    case 'reset': return v === '1' && !S.short && S.cb && S.wire === 'one'; case 'over': return !S.short && S.wire === 'par' && eq(S.r, 3.6); case 'short': return S.short; case 'soc': return eq(S.soc * 100, +v); case 'draw': return S.draw === +v; case 'cold': return S.cold === (v === '1');
    case 'ring': return S.ring === v; case 'coils': return S.coils === +v; case 'spd': return eq(S.spd, +v); case 'reg': return S.reg === (v === '1'); case 'load': return eq(S.load, +v); case 'kind': return S.kind === v; case 'mload': return eq(S.mload, +v); case 'restart': return false;
    case 'arpm': return S.arpm === +v; case 'aload': return eq(S.aload, +v); case 'gcu': return S.gcu === (v === '1'); case 'phi': return S.phi === +v; case 'wave': return S.wave === v; case 'iload': return eq(S.iload, +v); case 'dir': return S.dir === +v;
    case 'n2': return S.n2 === +v; case 'freq': return S.freq === +v; case 'tf': return S.view !== 'size' && S.freq === +v; case 'rk': return m === 'rec' && S.rk === v; case 'cap': return S.cap === (v === '1'); case 'bias': return S.bias === +v;
  } return false;
}
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const slide = (id, fn) => $(id + 'Sl').addEventListener('input', e => { fn(+e.target.value); changed(); syncUi(); });
slide('#re', v => { S.r = v; if (S.view !== 'all') go('all'); }); slide('#so', v => { S.soc = v / 100; if (S.view !== 'bat') go('bat'); }); slide('#sp', v => { S.spd = v / 100; }); slide('#fi', v => { S.field = v / 100; S.reg = false; }); slide('#lo', v => { S.load = v / 100; }); slide('#ml', v => { S.mload = v / 100; }); slide('#ar', v => { S.arpm = v; }); slide('#al', v => { S.aload = v / 100; }); slide('#af', v => { S.fld = v / 100; S.gcu = false; }); slide('#ph', v => { S.phi = v; S.wave = 'vi'; }); slide('#il', v => { S.iload = v / 100; }); slide('#n2', v => { S.n2 = v; if (S.view !== 'all') go('all'); });
const swi = (id, k, fn) => $(id + 'Btn').addEventListener('change', e => { S[k] = e.target.checked; if (fn) fn(); changed(); syncUi(); });
swi('#lbl', 'labels'); swi('#sw', 'sw'); swi('#sh', 'short', () => { if (S.short) { S.cb = S.sw = true; S.heat = 0; } if (S.view === 'bat') go('all'); }); swi('#co', 'cold', () => { if (S.view !== 'bat') go('bat'); }); swi('#rg', 'reg', () => { if (!S.reg) S.field = Math.round(R.fieldFor(S.spd, S.load) * 20) / 20; }); swi('#fo', 'force'); swi('#gc', 'gcu', () => { if (!S.gcu) S.fld = R.need(S.arpm, S.aload); }); swi('#ca', 'cap');
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { setTime(0); if (S.mode === 'dcm') motorReset(); S.play = true; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; setTime(Math.min(359.9, +tSl.value)); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === ' ') { togglePlay(); e.preventDefault(); } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && turns()) { S.play = false; setTime(S.t + (e.key === 'ArrowRight' ? 5 : -5)); syncUi(); e.preventDefault(); }
});
function syncUi() {
  const m = S.mode, sh = (id, on) => { $(id).hidden = !on; }; $$('[data-act]').forEach(b => { if (!b.dataset.act.startsWith('reset') && !b.dataset.act.startsWith('restart')) b.setAttribute('aria-pressed', b.dataset.act === 'mode:tra' ? m === 'tra' : isActive(b.dataset.act)); }); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  $('#cbBtn').disabled = S.cb; sh('#geBox', m !== 'dcm'); sh('#moBox', m === 'dcm'); sh('#gvBox', m !== 'dcm'); sh('#mcBox', m === 'dcm'); sh('#alBox', m !== 'ind'); sh('#inBox', m === 'ind'); sh('#afBox', !S.gcu); sh('#trBox', m === 'tra'); sh('#pnBox', isPn()); sh('#caBox', m === 'rec' && !isPn() && S.rk !== 'inv'); sh('#cvBox', !isPn());
  setOut('#acT', m === 'ind' ? 'Torque over speed' : 'Oscilloscope'); setHtml($('#acL'), m === 'ind' ? legendOf([['#1d6fe0', 'Motor'], ['#e8590c', 'Load']]) : S.wave === 'vi' ? legendOf([[SC.u, 'Voltage'], [SC.i, 'Current']]) : legendOf([[OCOL[0], 'Phase A'], [OCOL[1], 'Phase B'], [OCOL[2], 'Phase C']])); setHtml($('#cvL'), m === 'tra' ? legendOf([[OCOL[0], 'Primary'], [SC.v, 'Secondary']]) : S.rk === 'inv' ? legendOf([[SC.u, 'Voltage, one wire'], [SC.i, 'Current']]) : legendOf([[OCOL[0], 'AC in'], [SC.dc, 'DC out']]));
  const sl = (id, v, o) => { const e = $(id + 'Sl'); if (+e.value !== v) e.value = v; setOut(id + 'Out', o); }; const F = m === 'gen' ? (S.reg ? R.fieldFor(S.spd, S.load) : S.field) : S.field, af = S.gcu ? R.need(S.arpm, S.aload) : S.fld;
  sl('#re', S.r, f1(S.r) + ' Ω'); sl('#so', Math.round(S.soc * 100), pc(S.soc)); sl('#sp', Math.round(S.spd * 100), fmt(S.spd * 3000) + ' rpm'); sl('#fi', Math.round(F * 100), pc(F)); sl('#lo', Math.round(S.load * 100), pc(S.load)); sl('#ml', Math.round(S.mload * 100), pc(S.mload)); sl('#ar', S.arpm, fmt(S.arpm) + ' rpm'); sl('#al', Math.round(S.aload * 100), pc(S.aload)); sl('#af', Math.round(af * 100), pc(af)); sl('#ph', S.phi, S.phi ? Math.abs(S.phi) + '° ' + (S.phi > 0 ? 'lagging' : 'leading') : 'in phase'); sl('#il', Math.round(S.iload * 100), pc(S.iload)); sl('#n2', S.n2, String(S.n2));
  for (const [id, k] of [['lbl', 'labels'], ['sw', 'sw'], ['sh', 'short'], ['co', 'cold'], ['rg', 'reg'], ['fo', 'force'], ['gc', 'gcu'], ['ca', 'cap']]) $('#' + id + 'Btn').checked = S[k];
  const tb = turns() && !(m === 'tra' && (S.view === 'size' || !S.freq)); $('#timebar').hidden = !tb; stage.classList.toggle('ar-has-time', tb); tSl.value = S.t; setOut('#tOut', Math.round(S.t) + '°'); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', m === 'cir' ? (S.view === 'bat' ? 'Battery' : 'Circuit') : { gen: 'DC generator', dcm: S.kind === 'series' ? 'Series motor' : 'Shunt motor', alt: 'AC generator', ind: 'Induction motor', tra: 'Transformer', rec: isPn() ? 'Diode' : S.rk === 'inv' ? 'Inverter' : S.rk === 'three' ? 'TRU' : 'Rectifier' }[m]); if (m === 'gen' && S.ring === 'slip') setOut('#hudT', 'Simple AC generator');
  if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() { const sp = [['Ohm\'s law', 'V = I × R'], ['Power', 'P = V × I'], ['Peak of 115 V AC', '163 V'], ['Between two phases', '200 V'], ['Frequency', 'rpm × pole pairs / 60'], ['Transformer', 'V2 / V1 = N2 / N1'], ['Real power', 'kVA × power factor'], ['DC bus', '28 V']]; $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.15 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
const seen = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
let shT = 0;
function step(dt, dth) {
  const m = S.mode, jump = snapNext || !dt; snapNext = false; const near = (k, v, tau) => { sm[k] = jump ? v : sm[k] + (v - sm[k]) * (1 - Math.exp(-dt / tau)); }, d0 = jump ? 0 : dt;
  if (m === 'cir') { const r = cur0 = R.circuit(S); r.b = R.battery(S.soc, S.cold, S.draw); const i = r.i; if (S.cb && dt) { const n = Math.max(1, Math.ceil(dt / 0.02)); for (let k = 0; k < n && S.cb; k++) { S.heat = R.cbHeat(S.heat, Math.min(i, 200), dt / n); if (S.heat >= R.CB.trip) { S.cb = false; CI0.pop = S.short ? 0.35 : 0.18; syncUi(); } } } else if (dt) S.heat = R.cbHeat(S.heat, 0, dt); if (S.heat > 1.6) S.heat = 1.6; if (!S.cb) Object.assign(r, R.circuit(S)); drawCir(d0, r); }
  else if (m === 'gen') { const f = S.reg ? R.fieldFor(S.spd, S.load) : S.field; near('fld', f, 0.35); const r = cur0 = R.dcg(S.spd, sm.fld, S.load); r.f = sm.fld; drawDc(S.t, d0, { i: clamp(r.i / 40, 0, 1.5), u: clamp(r.u / 28 / Math.max(0.2, clamp(r.i / 40, 0, 1.5)), 0, 6), fld: sm.fld }); }
  else if (m === 'dcm') { cur0 = {}; if (dt && S.play) { const Tl = S.mload * R.nm('shunt', 40) + 0.03, n = 8; for (let k = 0; k < n; k++) { MO.i = R.current(S.kind, MO.rpm); MO.rpm = clamp(MO.rpm + (R.nm(S.kind, MO.i) - Tl) * 55 * dt / n * (MO.rpm < 1500 ? 0.8 : 3), 0, 9500); } } MO.i = R.current(S.kind, MO.rpm); drawDc(S.t, d0, { i: clamp(0.3 + MO.i / 70, 0, 1.6), u: 1, fld: S.kind === 'series' ? clamp(R.flux('series', MO.i), 0.1, 1.3) : 1 }); }
  else if (m === 'alt') { const t = S.gcu ? R.need(S.arpm, S.aload) : S.fld; near('fld', t, 0.5); const r = cur0 = R.acg(S.arpm, S.aload, false, sm.fld); drawAlt(S.t, d0, r); }
  else if (m === 'ind') { const r = cur0 = R.ind(S.iload); rotI += S.dir * dth / 2 * (1 - r.s); drawInd(S.t, rotI, d0, r); }
  else if (m === 'tra') { const r = cur0 = R.trafo(S.n2, S.freq); drawTra(S.t, d0, r); }
  else if (isPn()) { cur0 = {}; drawPn(S.play ? dt : 0); } else { const r = cur0 = S.rk === 'inv' ? {} : R.dc(S.rk, S.t, S.cap); drawRec(S.t, d0, r); }
  const mv = S.play || !turns() ? dt : 0; for (const K of CURS) if (seen(K.im.parent)) stepCur(K, mv); if (SCOPE.visible) { drawScope(SCOPE.cv); SCOPE.tex.needsUpdate = true; } shT += dt; if (shT > 0.12) { shT = 0; renderer.shadowMap.needsUpdate = true; }
}
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 120) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden; outs(); if (vis('dc')) { if (S.mode === 'gen') drawScope($('#gvCv')); if (S.mode === 'dcm') drawMotor($('#mcCv')); } if (vis('ac')) S.mode === 'ind' ? drawInduction($('#acCv')) : S.mode === 'alt' && drawScope($('#acCv')); if (vis('conv') && !isPn()) drawScope($('#cvCv')); }
function frame(now, dt) {
  let d = 0; if (S.play && turns()) { d = dt * rate(); const a = S.t + d; S.t = ((a % 360) + 360) % 360; }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  refit(); shift(dt); step(dt, d); const sc = S.mode !== 'cir' && !isPn() && S.mode !== 'dcm' && !(S.mode === 'tra' && S.view === 'size') && !(SCOPE.visible && S.view === 'scope');
  if (now - lastUi > 100 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); hudCv.hidden = !sc; if (sc) drawScope(hudCv, true); setOut('#tOut', Math.round(S.t) + '°'); if (document.activeElement !== tSl || S.play) tSl.value = S.t; }
  renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); setMode('cir', 'all', true);
Rahmen.init({ onTab: n => { const h = { cir: 'cir', dc: 'gen', ac: 'alt', conv: 'tra' }[n]; if (h && TABOF[S.mode] !== n) { S.play = true; setMode(h); } syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.ELEK3D = { S, R, MO, act, go, setMode, setTime, syncUi, camera, controls, LESSONS, scene, renderer, LB, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e4; lastUi = lastPanel = 0; frame(n, dt || 0); } };
