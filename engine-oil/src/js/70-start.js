// Start: Teil wählen, rechnen, Kameras, Beschriftungen, Anzeigen (oben rechts und im Menü), Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }

/* ---------- Teile: gebaut, wenn sie zum ersten Mal gebraucht werden ---------- */
const BUILD = { eng: makeEng, brg: makeBrg, film: makeFilm, sqz: makeSqz, sump: makeSump, tank: makeTank, chip: makeChip, e855: makeE855 };
const B = {}, part = m => { if (!B[m]) { B[m] = BUILD[m](scene); scene.updateMatrixWorld(true); } return B[m]; };
const FLOORS = { eng: [9, -8.6, 34, 16], brg: [0, -4.8, 20, 14], film: [0, -3.2, 22, 14], sqz: [0, -6.2, 18, 14], sump: [0, -6.4, 22, 14], tank: [0, -4.6, 26, 14], chip: [0, -3.8, 24, 14], e855: [0, -3.35, 26, 14] };
function setMode(m, view) {
  S.mode = m; const u = part(m); for (const k in B) B[k].g.visible = false; u.g.visible = true; const f = FLOORS[m]; FLOOR.put(f[0], f[1], 0, f[2], f[3]); keyL.target.position.set(f[0], f[1] + 4, 0); keyL.position.set(f[0] - 6, f[1] + 16, 13); if (m === 'sqz') keyL.position.set(14, 12, 6); keyL.target.updateMatrixWorld(); const w = f[2] * 0.62; Object.assign(keyL.shadow.camera, { left: -w, right: w, top: w, bottom: -w, far: 60 }); keyL.shadow.camera.updateProjectionMatrix();
  S.view = view || VIEWS[m][0][0]; buildViews(); slider(); place(0); snap = performance.now() + 600; go(S.view); changed();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  eng: [['all', 'Whole engine', 'All'], ['pipes', 'Oil lines', 'Lines'], ['a', 'Sump A', 'A'], ['b', 'Sump B', 'B'], ['c', 'Sump C', 'C'], ['lu', 'Pumps', 'Pumps'], ['tank', 'Oil tank', 'Tank']],
  brg: [['all', 'Whole bearing', 'All'], ['near', 'Close up', 'Close'], ['side', 'From the side', 'Side'], ['front', 'From the front', 'Front']],
  film: [['all', 'Oil film', 'Film'], ['near', 'Closer', 'Closer']],
  sqz: [['all', 'From behind', 'Behind'], ['gap', 'The oil gap', 'Gap']],
  sump: [['all', 'Whole sump', 'All'], ['lab', 'Labyrinth seal', 'Fins'], ['car', 'Carbon seal', 'Carbon'], ['jet', 'Oil jet', 'Jet'], ['low', 'Scavenge pump', 'Pump'], ['left', 'Air to the cabin', 'Cabin']],
  tank: [['all', 'Whole circuit', 'All'], ['tank', 'Oil tank', 'Tank'], ['cool', 'Oil cooler', 'Cooler'], ['brg', 'Bearing', 'Bearing']],
  chip: [['all', 'Everything', 'All'], ['race', 'Raceway', 'Race'], ['plug', 'Magnetic plug', 'Plug'], ['sample', 'Oil sample', 'Sample']],
  e855: [['all', 'All three engines', 'All'], ['plug', 'One plug', 'Plug']],
};
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('view:' + b.dataset.v); }));
}
// Freie Fläche im Bild neben Wertekarte und Knöpfen. Das Bild rückt in ihre Mitte (setViewOffset)
const phone = () => matchMedia('(max-width:820px)').matches;
let fitW = 10, fitH = 8;
function free() {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), hud = !document.body.classList.contains('ar-fk-nov'), hv = hud ? $('#hud').offsetHeight : 0, b = ph ? 48 : Math.min(120, $('#camSeg').offsetHeight + 24);
  const size = (w, h) => Math.min(w / fitW, h / fitH), below = Math.ceil((hv + 60) / 20) * 20, under = hud && !ph && size(W - 16, H - below - b) > size(W - 284, H - 52 - b), r = hud && !ph && !under ? 268 : 0, t = ph ? Math.max(44, hud ? hv + 48 : 0) : under ? below : 52;
  return { W, H, w: Math.max(120, W - r - 16), h: Math.max(100, H - t - b), x: r / 2, y: (b - t) / 2, k: r + '_' + t };
}
const off = { x: null, y: 0, w: 0, h: 0 };
let fitK = '', snap = 0; // direkt nach einem Wechsel des Teils springt die Kamera, statt zu fahren
function shift(dt) {
  const F = free(), k = off.x === null || !dt ? 1 : 1 - Math.exp(-dt / 0.18), x = off.x === null ? F.x : off.x + (F.x - off.x) * k, y = off.x === null ? F.y : off.y + (F.y - off.y) * k; if (fitK && fitK !== F.k && !moved) { fitK = F.k; const q = performance.now() < snap; go(S.view, q); if (q) { off.x = null; return shift(0); } } fitK = F.k; if (Math.abs(x - off.x) < 0.2 && Math.abs(y - off.y) < 0.2 && off.x !== null && off.w === F.W && off.h === F.H) return;
  Object.assign(off, { x, y, w: F.W, h: F.H }); camera.setViewOffset(F.W, F.H, x, y, F.W, F.H);
}
let moved = false; controls.addEventListener('start', () => { moved = true; tw = null; });
// Ziel, Richtung zur Kamera, Breite und Höhe, die ins Bild müssen
function camPose(id) {
  const P = (x, y, z, dx, dy, dz, w, h) => { fitW = w; fitH = h; const F = free(), tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; };
  const cy = B.tank ? (S.ty === 'hot' ? -3.2 : 3.9) : 0;
  return ({
    eng: { all: () => P(9.2, -1.2, 0, -0.1, 0.1, 1, 25, 15), pipes: () => P(9.6, -2.6, 0, -0.12, -0.02, 1, 23.5, 13), a: () => P(4.4, 0, 0, 0.05, 0.1, 1, 6.2, 3.6), b: () => P(14.0, 0, 0, 0.05, 0.1, 1, 5.2, 3.6), c: () => P(18.4, 0, 0, 0.05, 0.1, 1, 6.0, 3.6), lu: () => P(5.3, -5.4, 3.0, 0.2, 0.02, 1, 5.4, 4.6), tank: () => P(3.2, -0.8, -6.6, -0.5, 0.12, -1, 8.4, 7.2) },
    brg: { all: () => P(0, 0, 0, 0.86, 0.32, 1, 9.2, 8.9), near: () => P(0.2, 2.0, 1.4, 0.75, 0.5, 1, 4.8, 4.2), side: () => P(0, 0.2, 0, 0.16, 0.16, 1, 9.4, 8.9), front: () => P(0, 0, 0, 1, 0.14, 0.5, 8.9, 8.9) },
    film: { all: () => P(0, 0.8, 0.6, 0.05, 0.14, 1, 11.4, 5.4), near: () => P(0, 0.4, 1.2, 0.08, 0.12, 1, 5.6, 2.8) },
    sqz: { all: () => P(0, 0, 0, 1, 0.08, 0.26, 11.4, 11.4), gap: () => P(0.4, 3.6, 0.6, 1, 0.12, 0.2, 5.0, 3.6) },
    sump: { all: () => P(-0.2, -0.1, 0, 0.04, 0.1, 1, 14.2, 11.4), lab: () => P(-3.5, 1.5, 0, 0.02, 0.1, 1, 4.6, 2.9), car: () => P(3.2, 1.3, 0, 0.0, 0.08, 1, 3.2, 2.2), jet: () => P(-0.6, 1.9, 0, 0.1, 0.12, 1, 3.4, 2.4), low: () => P(0, -4.2, 0, 0.06, 0.1, 1, 6.6, 4.4), left: () => P(-4.7, 1.6, 0, 0.04, 0.06, 1, 6.2, 7.4) },
    tank: { all: () => P(0.2, 0.3, 0, 0.02, 0.08, 1, 16, 10), tank: () => P(-5.2, 0.8, 0, 0.08, 0.16, 1, 5.4, 6.0), cool: () => P(S.ty === 'hot' ? 0.8 : -0.6, cy, 0, 0.05, 0.12, 1, 5.6, 3.8), brg: () => P(5.2, 0.4, 0, 0.08, 0.1, 1, 6, 5.2) },
    chip: { all: () => P(0, -0.5, 0, 0.02, 0.2, 1, 17, 7.4), race: () => P(-4.6, -1.0, 0, 0.1, 0.72, 1, 7.2, 4.6), plug: () => P(3.4, -1.4, 0, 0.05, 0.08, 1, 5.6, 4.4), sample: () => P(2.6, 0.6, 0, 0.05, 0.12, 1, 4.6, 3.4) },
    e855: { all: () => P(0, phone() ? 1.6 : 0.9, 0, 0.0, 0.1, 1, 15, phone() ? 13.6 : 9.4), plug: () => P(-5.3, -0.85, 0, -0.2, 0.16, 1, 5.0, 3.6) },
  })[S.mode][id]();
}
let tw = null, lastMode = '';
function go(id, instant) {
  const L = VIEWS[S.mode].map(v => v[0]); if (L.indexOf(id) < 0) id = L[0]; moved = false; S.view = id; const fresh = lastMode !== S.mode; lastMode = S.mode;
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  const c = camPose(id); renderer.shadowMap.needsUpdate = true;
  if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
}

/* ---------- Beschriftungen ---------- */
const at = (m, v) => () => S.mode === m && (!v.length || v.includes(S.view)), LV = V(), W3 = p => () => LV.set(...p);
const L0 = (m, v, txt, sm, c, get, pr, cond) => { const a = at(m, v); return label(txt, sm, c, Array.isArray(get) ? W3(get) : get, cond ? () => a() && cond() : a, pr); };
const E3 = (s, r) => [s * KE, r * KE, 0], sv = () => S.view;
L0('eng', ['all', 'pipes', 'a'], 'Sump A', '4 bearings', KC.oil, () => LV.set(...(sv() === 'a' ? E3(0.62, 0.21) : E3(0.75, 0.24))), 1); L0('eng', ['all', 'pipes', 'b'], 'Sump B', '1 bearing', KC.oil, () => LV.set(...(sv() === 'b' ? E3(2.345, 0.165) : E3(2.345, 0.17))), 1); L0('eng', ['all', 'pipes', 'c'], 'Sump C', '1 bearing', KC.oil, E3(3.09, 0.15), 1);
for (const [n, k, x, r, , sp] of BRG) if (n !== '3R') L0('eng', ['a', 'b', 'c'], 'No. ' + n, k === 'B' ? (n === '3' ? 'ball + roller, N2' : 'ball, N' + sp) : 'roller, N' + sp, KC.st, E3(x + (n === '3' ? 0.015 : 0), -r - 0.04), 2, () => (sv() === 'a') === (x < 1.2) && (sv() !== 'b' || n === '4') && (sv() !== 'c' || n === '5'));
L0('eng', ['b'], 'Turbine', 'hot gas', KC.hot, E3(2.2, 0.25), 2); L0('eng', ['pipes', 'lu', 'all'], 'Lubrication unit', 'all pumps', KC.st, () => LV.set(...B.eng.pt.lu), 1); L0('eng', ['pipes'], 'Oil supply', 'under pressure', KC.oil, E3(1.4, -0.37), 1, () => S.way !== 'out'); L0('eng', ['pipes'], 'Oil return', 'hot, with air', KC.hot, E3(2.75, -0.62), 2, () => S.way !== 'in'); L0('eng', ['tank'], 'Oil tank', 'on the fan case', KC.oil, () => LV.set(...B.eng.pt.tank), 1); L0('eng', ['all'], 'Fan', '', KC.st, E3(0.1, 0.8), 4); L0('eng', ['all'], 'Vent', 'at the tail cone', KC.vent, E3(4.1, 0.03), 2, () => S.way === 'vent');
const bl = () => S.kind === 'ball', rl = () => !bl(); L0('brg', ['all', 'front', 'side'], 'Inner ring', 'turns with the shaft', KC.st, () => LV.set(0.5 + B.brg.mv.position.x, -0.75, 2.15), 2); L0('brg', [], 'Outer ring', 'stands still', KC.st, () => LV.set(...(sv() === 'near' ? [0.5, 3.35, 0] : [0.8, phone() ? 4.3 : 3.45, 0])), 2); L0('brg', ['all', 'near', 'front'], 'Cage', 'keeps them apart', KC.warn, () => LV.set(0.65, RP * 0.68, RP * 0.76), 2); L0('brg', [], 'Ball', '', KC.steel, () => LV.set(0, RP * 0.88, RP * 0.62), 1, bl); L0('brg', [], 'Roller', 'can slide along', KC.steel, () => phone() && sv() === 'side' ? LV.set(B.brg.mv.position.x, -0.7, RP) : sv() === 'side' ? LV.set(B.brg.mv.position.x, 0.1, RP) : LV.set(B.brg.mv.position.x, RP * 0.75, RP * 0.8), 2, rl);
L0('brg', ['all', 'side', 'front'], 'Shaft', 'hollow', KC.st, () => LV.set(2.7 + B.brg.mv.position.x, 1.6, 0), 3); L0('brg', ['all', 'side'], 'Thrust', 'along the shaft', KC.air, [-4.6, 0.25, 1.5], 1, () => bl() && ['ax', 'both'].includes(S.load) && !S.dry); L0('brg', ['all', 'side', 'front'], 'Weight', 'across the shaft', KC.ok, [-2.6, 0.5, 1.7], 1, () => ['ra', 'both'].includes(S.load) && !S.dry); L0('brg', ['side'], 'Force line', 'slanted', KC.bad, [-0.34, 3.5, 0], 1, () => bl() && ['ax', 'both'].includes(S.load)); L0('brg', ['near', 'all'], 'Oil jet', '', KC.oil, [1.55, 2.85, 1.15], 1, () => bl() && S.feed === 'jet' && !S.dry); L0('brg', ['near', 'all'], 'Holes in the ring', 'oil comes from inside', KC.oil, () => LV.set(0.52, 2.33 * Math.cos(0.95), 2.33 * Math.sin(0.95)), 1, () => bl() && S.feed === 'race' && !S.dry);
const push = L0('brg', [], 'Pushes outwards', '', KC.bad, () => LV.set(0.1, 0.71 * RP * 1.45, 0.71 * RP * 1.45), 0.5, () => bl() && !!S.fly); L0('brg', ['side', 'all', 'near'], 'Middle of the outer ring', '', KC.ok, () => LV.set(0, phone() ? 4.5 : 3.7, 0.05), 1, rl); L0('brg', ['side', 'all', 'near'], 'Middle of the roller', 'moves with the heat', KC.bad, () => LV.set(B.brg.mv.position.x, 2.35, 0.55), 1, rl);
L0('film', [], 'Ball', 'rolls', KC.steel, () => LV.set(sv() === 'near' ? 1.4 : 3.6, sv() === 'near' ? 1.9 : 3.2, 1.6), 1); L0('film', [], 'Raceway', 'of the ring', KC.steel, () => LV.set(sv() === 'near' ? 1.4 : 3.6, sv() === 'near' ? -0.6 : -1.4, 1.6), 2); L0('film', [], 'Oil film', '', KC.oil, () => LV.set(sv() === 'near' ? -1.6 : -3.4, sv() === 'near' ? 0.4 : 0.75, 1.6), 1); L0('film', [], 'Metal touches', '', KC.bad, [0, 0.35, 1.6], 1, () => B.film.hot > 2);
L0('sqz', [], 'Oil gap', 'drawn larger', KC.oil, () => LV.set(0.5, 4.02 * 0.8, 4.02 * 0.6), 1, () => S.sq); L0('sqz', [], 'No oil', 'ring sits tight', KC.bad, () => LV.set(0.5, 4.02 * 0.8, 4.02 * 0.6), 1, () => !S.sq); L0('sqz', ['all'], 'Casing', '', KC.st, [0.7, 4.7 * 0.5, -4.7 * 0.86], 2); L0('sqz', ['all'], 'Unbalance', 'a little too heavy', KC.bad, () => LV.set(1.1, 1.28 * Math.cos(B.sqz.a), 1.28 * Math.sin(B.sqz.a)), 1); L0('sqz', ['all', 'gap'], 'Outer ring', 'cannot turn', KC.st, () => LV.set(0.6, sv() === 'gap' ? 3.4 : -3.45 * 0.6, sv() === 'gap' ? -0.6 : -3.45 * 0.8), 3);
const okS = (...k) => () => k.includes(S.st); L0('sump', ['all', 'lab', 'left'], 'Labyrinth seal', 'never touches', KC.st, () => LV.set(-3.4, sv() === 'all' ? 1.75 : 1.46, 0), 1, () => S.st !== 'worn'); L0('sump', ['all', 'lab', 'left'], 'Worn seal', 'gap too wide', KC.bad, [-3.4, 1.76, 0], 1, okS('worn')); L0('sump', ['all', 'car'], 'Carbon seal', 'touches', KC.st, () => LV.set(3.05, sv() === 'all' ? 1.7 : 1.46, 0), 1); L0('sump', ['car'], 'Spring', 'presses it on', KC.st, [3.34, 1.18, 0], 2); L0('sump', ['car'], 'Polished ring', 'turns', KC.st, [2.8, 1.1, 0.9], 3);
L0('sump', ['all', 'lab', 'left'], 'Sealing air', 'from the compressor', KC.air, () => LV.set(...(sv() === 'all' ? [2.4, 4.6, 0] : [-3.95, 2.6, 0])), 1); L0('sump', ['all'], 'Vent', 'through the shaft', KC.vent, [5.9, 0.75, 0], 1, () => S.st !== 'vent'); L0('sump', ['all'], 'Blocked vent', 'pressure rises', KC.bad, [5.7, 0.8, 0], 1, okS('vent')); L0('sump', ['all'], 'Air/oil separator', 'throws oil back', KC.warn, [1.75, -0.75, 0], 2); L0('sump', ['all', 'jet'], 'Oil jet', '', KC.oil, () => LV.set(-1.1, sv() === 'all' ? 3.0 : 2.45, 0), 2, () => S.st !== 'coke' || sv() === 'jet'); L0('sump', ['all', 'jet'], 'Coke', 'baked oil', KC.bad, [-0.85, 2.1, 0], 1, okS('coke')); L0('sump', ['all', 'low'], 'Scavenge pump', '', KC.st, [0.9, -5.0, 0], 1); L0('sump', ['all', 'low'], 'Oil level', '', KC.oil, () => LV.set(-1.8, -3.1 + B.sump.lev() * 6.2, 0), 1); L0('sump', ['all', 'jet'], 'Bearing', '', KC.steel, [0.3, 2.3, 0], 3); L0('sump', ['all', 'lab', 'left'], 'Oil leaks out', '', KC.bad, () => LV.set(sv() === 'left' ? -4.9 : -4.1, 1.05, 0), 1, () => B.sump.lk > 0.02); L0('sump', ['all', 'left'], 'To the cabin', 'with the bleed air', KC.air, [-6.4, 4.0, 0], 2);
L0('tank', ['all', 'tank'], 'Oil tank', '', KC.st, () => LV.set(-6.2, 3.05, 0), 1); L0('tank', ['tank'], 'Air separator', 'swirl', KC.warn, [-4.35, 2.3, 0], 1); L0('tank', ['tank', 'all'], 'Oil level', '', KC.oil, () => LV.set(sv() === 'tank' ? -5.9 : -5.3, B.tank.ly, 0), 1, () => S.view === 'tank' || !!S.use); L0('tank', ['tank'], 'Air bubbles', 'rise', '#d9c9a0', () => LV.set(-5.2, B.tank.ly - 0.75, 0), 2, () => !S.use); L0('tank', ['tank', 'all'], 'Low level mark', '1.45 quarts', KC.bad, () => LV.set(-4.6, -1.2, 0), 1, () => !!S.use); L0('tank', ['all', 'cool'], 'Oil cooler', 'fuel takes the heat', KC.st, () => LV.set(B.tank.C.position.x, B.tank.y + 0.75, 0), 1); L0('tank', ['all', 'brg'], 'Bearing', '', KC.steel, [5.2, 1.9, 0], 2); L0('tank', ['all'], 'Pressure pump', '', KC.st, [-3.1, -2.5, 0], 2); L0('tank', ['all', 'brg'], 'Scavenge pump', '', KC.st, [3.0, 1.2, 0], 2);
L0('chip', ['all', 'race'], 'Raceway', 'of the outer ring', KC.st, [-2.2, -0.9, 0.9], 2, () => S.fh < 45); L0('chip', ['all', 'race'], 'Damaged raceway', 'metal breaks out', KC.bad, () => sv() === 'race' ? LV.set(-4.4, -1.75, 1.2) : LV.set(-4.1, -1.35, 0.6), 1, () => S.fh >= 45); L0('chip', ['all', 'race'], 'Ball', '', KC.steel, () => { const t = ((B.chip.a * 0.28 + 1 / 3) % 1) * 1.7 - 0.85; return LV.set(-4.7 + 5.6 * Math.sin(t), 5 - 5.6 * Math.cos(t) + 0.95, 0); }, 3); L0('chip', ['all', 'plug'], 'Magnetic plug', '', KC.st, [2.9, -3.0, 0.6], 1); L0('chip', ['all', 'plug'], 'Steel chips', 'stick to the magnet', KC.chip, [3.2, -1.05, 0.2], 1, () => S.fh > 70); L0('chip', ['all', 'plug'], 'Filter', 'catches the rest', KC.st, [6.0, -0.05, 0], 2); L0('chip', ['all', 'sample'], 'Oil sample', 'for the laboratory', KC.oil, () => LV.set(2.9, 1.9, 0), 1); L0('chip', ['sample'], 'Fine metal dust', '', KC.warn, [3.35, 0.55, 0.3], 1); L0('chip', ['all', 'plug', 'sample'], 'Return line', 'from the bearing', KC.hot, [0.9, -0.1, 0.5], 3);
const e8 = [1, 2, 3].map(i => L0('e855', [], 'Engine ' + i, '', KC.st, [(i - 2) * 5, 5.4, 0], 1)); L0('e855', ['plug', 'all'], 'Sealing rings', 'keep the oil in', KC.ok, () => LV.set(-5.55, -0.45, 0.3), 1, () => S.seal); L0('e855', ['plug', 'all'], 'Ring missing', 'gap', KC.bad, () => LV.set(-5.3, -0.45, 0.3), 1, () => !S.seal); L0('e855', ['plug'], 'Chip detector', 'with magnet', KC.st, [-7.1, -0.5, 0.4], 2); L0('e855', ['plug', 'all'], 'Oil sprays out', '', KC.oil, () => LV.set(-7.1, -1.9, 0.3), 1, () => !S.seal && B.e855.E[0].f.on); L0('e855', ['all'], 'Oil quantity', '', KC.oil, [-4.1, 2.6, 0], 3);

/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const TCH = { full: 'kept apart', mixed: 'touch a little', dry: 'metal on metal' }, um = h => (h < 10 ? f1(h) : fmt(h)) + ' µm', viscT = v => (v < 10 ? f1(v) : fmt(v)) + ' mm²/s', STN = { ok: 'Healthy', weak: 'Too little air', worn: 'Worn seal', vent: 'Vent blocked', flood: 'Pump stopped', coke: 'Coke in the jet' };
const mb = p => fmt(p) + ' mbar', q1 = q => f1(q) + ' qt', stT = { runs: 'runs', 'low oil': 'LOW OIL', 'shut down': 'shut down', failed: 'FAILED', restarted: 'runs again' }, e855 = () => R.e855(S.seal ? 0 : S.mi);
const dryNow = () => R.dry(S.tD);
function hudHtml() {
  const m = S.mode;
  if (m === 'eng') return row('Core speed N2', pct(S.n)) + row('Oil pressure', fmt(R.psi(S.n)) + ' psi') + row('Oil temperature', cel(lerp(82, 98, clamp((S.n - 60) / 40, 0, 1)))) + row('Limit', '140 °C');
  if (m === 'brg') { if (S.dry) { const d = dryNow(); return row('Without oil', fmt(S.tD) + ' s', true) + row('Bearing', cel5(d.T), d.T > 300) + row('Play left', pct(d.clear), d.clear < 40) + row('State', d.stuck ? 'LOCKED' : 'turns', d.stuck); } if (S.kind === 'roll') return row('Shaft', cel(S.sh)) + row('Longer by', f1(R.grow(S.sh)) + ' mm') + row('Load', 'weight only') + row('Contact', 'a line'); const f = R.ball(S.cer ? 'cer' : 'steel', S.n); return row('Core speed N2', pct(S.n)) + row('One ball weighs', fmt(f.m * 1000) + ' g') + row('Presses like', fmt(f.kg) + ' kg') + row('Load', 'both ways'); }
  if (m === 'film') { const h = R.film(S.ot, S.n), t = R.touch(S.ot, S.n); return row('Oil', cel(S.ot)) + row('Viscosity', viscT(R.visc(S.ot))) + row('Speed', pct(S.n)) + row('Film', um(h), t === 'dry') + row('Surfaces', TCH[t], t !== 'full'); }
  if (m === 'sqz') { const o = R.orbit(S.rp, S.sq); return row('Speed', pct(S.rp)) + row('Oil in the gap', S.sq ? 'yes' : 'no', !S.sq) + row('Shaking', o.F > 4 ? 'strong' : o.F > 1.6 ? 'medium' : 'weak', o.F > 4); }
  if (m === 'sump') { const q = R.sump(S.st, S.n); return row('Sealing air', '+' + mb(q.seal)) + row('In the sump', '+' + mb(q.in), q.d < 10) + row('Difference', (q.d > 0 ? '+' : '') + mb(q.d), q.d < 10) + row('Oil temperature', cel5(q.T), q.T > 160) + row('Oil used', f1(q.use) + ' qt/h', q.use > 0.5); }
  if (m === 'tank') { if (S.use) { const l = R.left(S.use, S.hr); return row('Flown', f1(S.hr) + ' h') + row('Uses', R.USE[S.use] + ' qt/h', S.use === 'leak') + row('In the tank', q1(l), l < R.ADV) + row('Low mark after', f1(R.until(S.use)) + ' h', S.use === 'leak'); } const h = R.heat(S.ty, S.n); return row('In the tank', cel(h.tank)) + row('To the bearings', cel(h.feed)) + row('From the bearings', cel(h.back)) + row('Air in the cooler', h.air) + row('Cooler size', pct(h.size)); }
  if (m === 'chip') { const w = R.wear(S.fh); return row('After the first crack', fmt(S.fh) + ' h') + row('Iron in the oil', f1(w.fe) + ' ppm', w.lab) + row('Chips on the magnet', w.chips, w.mag) + row('Vibration', f1(w.vib), w.vib > 3) + row('Oil temperature', cel(w.T), w.T > 125); }
  const x = e855(); return row('Time', R.clock(S.seal ? 0 : S.mi)) + row('Altitude', fmt(Math.round(x.alt / 500) * 500) + ' ft') + x.e.map((e, i) => row('Engine ' + (i + 1), stT[e.st], ['low oil', 'failed'].includes(e.st))).join('');
}
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function line(g, n, X, Y, c, w, dash) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; i ? g.lineTo(X(u), Y(u)) : g.moveTo(X(u), Y(u)); } g.stroke(); g.setLineDash([]); }
const dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
const txt = (q, s, x, y, c, al, small) => { q.g.font = `600 ${small ? 21 : 18}px ${FONT}`; q.g.textAlign = al || 'left'; q.g.fillStyle = c || q.muted; q.g.fillText(s, x, y); };
// Achsen: senkrecht min…max (ys Marken), waagrecht xs: [[Anteil, Text], …]
function axes(cvs, small, min, max, ys, xs, unit) {
  const q = chartBase(cvs), { g, W, H, muted, grid } = q, L = ys.length ? 62 : 14, Rr = 16, top = small ? 14 : 34, bot = H - 34; q.X = u => L + u * (W - L - Rr); q.Y = v => bot - clamp((v - min) / (max - min), -0.02, 1.02) * (bot - top); q.top = top; q.bot = bot;
  g.font = `500 ${small ? 20 : 17}px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; ys.forEach((v, i) => { if (small && ys.length > 3 && i % 2) return; g.beginPath(); g.moveTo(L, q.Y(v)); g.lineTo(W - Rr, q.Y(v)); g.stroke(); g.fillText(fmt(v), L - 6, q.Y(v) + 6); }); g.textAlign = 'left'; if (!small && unit) g.fillText(unit, 6, 20); g.textAlign = 'center'; for (const [u, t] of xs) g.fillText(t, clamp(q.X(u), L + g.measureText(t).width / 2, W - g.measureText(t).width / 2 - 4), bot + 26); return q;
}
const hline = (q, y, c, t, small, al) => { q.g.setLineDash([7, 6]); q.g.strokeStyle = c; q.g.lineWidth = 2; q.g.beginPath(); q.g.moveTo(q.X(0), q.Y(y)); q.g.lineTo(q.X(1), q.Y(y)); q.g.stroke(); q.g.setLineDash([]); txt(q, t, q.X(al === 'left' ? 0.02 : 0.99), q.Y(y) - 8, c, al || 'right', small); };
const vline = (q, u, c) => { q.g.strokeStyle = c || q.ink; q.g.lineWidth = 2.5; q.g.beginPath(); q.g.moveTo(q.X(u), q.top); q.g.lineTo(q.X(u), q.bot); q.g.stroke(); };
const bars = (cvs, small, L, max, unit, t) => { const q = chartBase(cvs), top = small ? 0 : 34, h = (q.H - top) / L.length; if (!small) txt(q, t, 6, 22, q.muted, 'left'); L.forEach(([n, v, c, s], i) => { const y = top + i * h + h * 0.18; q.g.fillStyle = q.grid; q.g.fillRect(190, y, q.W - 300, h * 0.62); q.g.fillStyle = c; q.g.fillRect(190, y, Math.max(3, (q.W - 300) * clamp(v / max, 0, 1)), h * 0.62); txt(q, n, 6, y + h * 0.31 + 7, q.ink, 'left', small); txt(q, s || fmt(v) + unit, q.W - 6, y + h * 0.31 + 7, q.ink, 'right', small); }); return q; };
function drawJobs(c, s) { bars(c, s, [['Cooling', 90, KC.hot, '90 %'], ['Less friction', 8, KC.oil, '5–10 %'], ['Clean, seal, rust', 3, KC.st, '2–3 %']], 100, ' %', 'What the oil does, share of the job'); }
function drawBallF(cvs, small) { const q = axes(cvs, small, 0, 150, [0, 50, 100, 150], small ? [[0.02, '0'], [1, 'N2 116 %']] : [[0.02, '0'], [0.43, 'N2 50 %'], [0.86, '100 %']], 'One ball presses on the outer ring like … kg'), X = 116.5; for (const [k, c, t] of [['steel', KC.steel, 'steel'], ['cer', KC.warn, 'ceramic']]) { const on = (k === 'cer') === S.cer; line(q.g, 60, q.X, u => q.Y(R.ball(k, u * X).kg), c, on ? 7 : 3, on ? null : [9, 6]); txt(q, t, q.X(0.62), q.Y(R.ball(k, 0.62 * X).kg) + (k === 'cer' ? 40 : -14), c, k === 'cer' ? 'left' : 'right', small); } dot(q.g, q.X(S.n / X), q.Y(R.ball(S.cer ? 'cer' : 'steel', S.n).kg), KC.bad, small ? 11 : 9); }
function drawGrow(cvs, small) { const q = axes(cvs, small, 0, 8, [0, 2, 4, 6, 8], small ? [[0.03, '0'], [1, '500 °C']] : [[0.03, '0 °C'], [0.5, 'shaft 250 °C'], [1, '500 °C']], 'The core shaft gets longer, in mm'); line(q.g, 2, q.X, u => q.Y(R.grow(u * 500)), KC.hot, 6); dot(q.g, q.X(S.sh / 500), q.Y(R.grow(S.sh)), KC.bad, small ? 11 : 9); }
function drawFilm(cvs, small) { const q = axes(cvs, small, 0, 3, [0, 1, 2, 3], small ? [[0.03, '20'], [1, '200 °C']] : [[0.03, '20 °C'], [0.45, 'oil 100 °C'], [1, '200 °C']], 'Thickness of the oil film in thousandths of a mm'), t = u => 20 + u * 180; q.g.fillStyle = 'rgba(220,51,64,.13)'; q.g.fillRect(q.X(0), q.Y(R.ROUGH * 1), q.X(1) - q.X(0), q.bot - q.Y(R.ROUGH)); q.g.fillStyle = 'rgba(232,160,19,.13)'; q.g.fillRect(q.X(0), q.Y(R.ROUGH * 3), q.X(1) - q.X(0), q.Y(R.ROUGH) - q.Y(R.ROUGH * 3)); line(q.g, 90, q.X, u => q.Y(Math.min(3.04, R.film(t(u), S.n))), KC.oil, 6); txt(q, 'kept apart', q.X(0.98), q.Y(1.2), KC.ok, 'right', small); txt(q, 'metal touches', q.X(0.02), q.Y(0.1), KC.bad, 'left', small); if (S.ot >= 20) dot(q.g, q.X((S.ot - 20) / 180), q.Y(Math.min(3, R.film(S.ot, S.n))), KC.bad, small ? 11 : 9); }
function drawVisc(cvs, small) { const lg = v => Math.log10(v), q = axes(cvs, small, 0, 4.4, [], small ? [[0.03, '−40'], [1, '200 °C']] : [[0.03, '−40 °C'], [0.33, '40 °C'], [0.58, '100 °C'], [1, '200 °C']], 'Viscosity in mm²/s, each line ten times more'), t = u => -40 + u * 240; q.g.textAlign = 'right'; for (let i = 0; i <= 4; i++) { q.g.strokeStyle = q.grid; q.g.lineWidth = 1; q.g.beginPath(); q.g.moveTo(q.X(0), q.Y(i)); q.g.lineTo(q.X(1), q.Y(i)); q.g.stroke(); if (i) txt(q, fmt(10 ** i), q.X(0.99), q.Y(i) - 6, q.muted, 'right', small); } line(q.g, 90, q.X, u => q.Y(lg(R.visc(t(u)))), KC.oil, 6); dot(q.g, q.X((S.ot + 40) / 240), q.Y(lg(R.visc(S.ot))), KC.bad, small ? 11 : 9); }
function drawDry(cvs, small) { const q = axes(cvs, small, 0, 900, [0, 300, 600, 900], small ? [[0.03, '0'], [1, '45 s']] : [[0.03, '0 s'], [0.31, '14 s'], [0.89, '40 s']], 'Temperature of the bearing without oil, °C'), X = 45, t = clamp(S.tD, 0, X); line(q.g, 40, u => q.X(u * R.SEIZE / X), u => q.Y(R.dry(u * R.SEIZE).T), KC.st, 2.5, [8, 6]); line(q.g, 40, u => q.X(u * Math.min(t, R.SEIZE) / X), u => q.Y(R.dry(u * Math.min(t, R.SEIZE)).T), KC.bad, 6); vline(q, 14 / X, KC.warn); txt(q, 'allowed', q.X(14 / X) - 6, q.top + 20, KC.warn, 'right', small); vline(q, R.SEIZE / X, KC.bad); txt(q, 'locked', q.X(R.SEIZE / X) - 6, q.top + 20, KC.bad, 'right', small); }
function drawOrb(cvs, small) { const q = axes(cvs, small, 0, 10, [], small ? [[0.03, '0'], [1, 'speed 120 %']] : [[0.03, '0'], [0.52, 'speed 62 %'], [1, '120 %']], 'How strongly the casing shakes'), X = 120; for (const [on, c, t] of [[false, KC.bad, 'no oil'], [true, KC.ok, 'oil in the gap']]) { line(q.g, 120, q.X, u => q.Y(Math.min(10, R.orbit(Math.max(1, u * X), on).F)), c, on === S.sq ? 7 : 3, on === S.sq ? null : [9, 6]); } txt(q, 'no oil', q.X(0.62), q.top + 26, KC.bad, 'left', small); txt(q, 'oil in the gap', q.X(0.03), q.Y(1.9), KC.ok, 'left', small); dot(q.g, q.X(S.rp / X), q.Y(Math.min(10, R.orbit(S.rp, S.sq).F)), S.sq ? KC.ok : KC.bad, small ? 11 : 9); }
function drawDp(cvs, small) { const q = axes(cvs, small, 0, 600, [0, 200, 400, 600], small ? [[0.05, 'idle'], [1, 'take-off']] : [[0.05, 'low idle'], [0.5, 'N2 80 %'], [1, 'take-off']], 'Pressure above outside air, mbar'), n = u => 60 + 40 * u, a = u => q.Y(R.sump(S.st, n(u)).seal), b = u => q.Y(R.sump(S.st, n(u)).in), g = q.g; g.fillStyle = S.st === 'vent' ? 'rgba(220,51,64,.16)' : 'rgba(63,155,255,.15)'; g.beginPath(); for (let i = 0; i <= 40; i++) g.lineTo(q.X(i / 40), a(i / 40)); for (let i = 40; i >= 0; i--) g.lineTo(q.X(i / 40), b(i / 40)); g.fill(); line(g, 60, q.X, a, KC.air, 6); line(g, 60, q.X, b, KC.oil, 6); txt(q, 'sealing air', q.X(0.55), a(0.55) - 16, KC.air, 'right', small); txt(q, 'in the sump', q.X(0.98), S.st === 'vent' ? b(1) + 50 : b(0.98) - 22, KC.oil, 'right', small); vline(q, (S.n - 60) / 40, q.muted); }
function drawTemps(cvs, small) { const h = R.heat(S.ty, S.n); bars(cvs, small, [['To bearings', h.feed], ['From bearings', h.back], ['In the tank', h.tank]].map(([n, v]) => [n, v, oilHex(v)]), 170, ' °C', 'Oil temperature'); }
function drawUse(cvs, small) { const q = axes(cvs, small, 0, 16, [0, 4, 8, 12, 16], small ? [[0.03, '0'], [1, '12 h']] : [[0.03, '0 h'], [0.5, '6 h'], [1, '12 h']], 'Oil in the tank, quarts'); for (const [k, c] of [['ok', KC.ok], ['high', KC.warn], ['leak', KC.bad]]) line(q.g, 60, q.X, u => q.Y(R.left(k, u * 12)), c, k === S.use ? 7 : 2.5, k === S.use ? null : [9, 6]); hline(q, R.ADV, KC.bad, 'low', small); if (S.use) dot(q.g, q.X(S.hr / 12), q.Y(R.left(S.use, S.hr)), KC.oil, small ? 11 : 9); }
function drawWear(cvs, small) { const q = axes(cvs, small, 0, 100, [], small ? [[0.03, '0'], [1, '200 h']] : [[0.03, '0 h'], [0.5, '100 flight hours'], [1, '200 h']], 'Who notices it first?'), H = R.HEND, C = [[w => (w.fe - 1.5) / 13 * 100, KC.oil, 'laboratory', 0.16], [w => w.chips / 60 * 100, KC.chip, 'magnet', 0.62], [w => (w.vib - 0.6) / 5.4 * 100, KC.bad, 'cockpit', 0.93]]; C.forEach(([f, c, t], i) => { line(q.g, 80, q.X, u => q.Y(f(R.wear(u * H))), c, 6); }); txt(q, 'laboratory', q.X(0.04), q.Y(80), KC.oil, 'left', small); txt(q, 'magnet', q.X(0.7), q.Y(58), KC.chip, 'right', small); txt(q, 'cockpit', q.X(0.985), q.Y(8), KC.bad, 'right', small); vline(q, S.fh / H); }
function drawQty(cvs, small) { const q = axes(cvs, small, 0, 21, [0, 5, 10, 15, 20], small ? [[0.03, '08:56'], [1, '09:46']] : [[0.03, '08:56'], [0.38, '09:15'], [0.54, '09:23'], [0.74, '09:33'], [1, '09:46']], 'Oil in the three engines, quarts, and altitude'), g = q.g; g.fillStyle = 'rgba(63,155,255,.16)'; g.beginPath(); g.moveTo(q.X(0), q.bot); for (let i = 0; i <= 50; i++) g.lineTo(q.X(i / 50), q.Y(R.at(R.ALT, i) / 23000 * 20)); g.lineTo(q.X(1), q.bot); g.fill(); line(g, 100, q.X, u => q.Y(R.e855(u * 50).e[0].q), KC.oil, 6); line(g, 100, q.X, u => q.Y(R.e855(u * 50).e[1].q), KC.bad, 5, [10, 6]); txt(q, '1 and 3', q.X(0.46), q.Y(11), KC.oil, 'left', small); txt(q, '2', q.X(0.33), q.Y(6), KC.bad, 'right', small); txt(q, 'altitude', q.X(0.63), q.Y(7), KC.air, 'left', small); if (!S.seal) vline(q, S.mi / 50); }
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
function outs() {
  const m = S.mode; let h = '';
  if (m === 'eng') h = { all: 'Yellow oil goes to the bearings, red oil comes back.', in: '<b>Supply:</b> one pump feeds all three sumps.', out: '<b>Return:</b> one line and one pump for each sump.', vent: '<b>Vent:</b> the air leaves the sumps through the hollow shaft.' }[S.way];
  else if (m === 'brg') { const d = S.dry && dryNow(); h = S.dry ? d.stuck ? bad('The bearing has locked.') : bad(`${cel5(d.T)}`) + ' and rising. No oil carries the heat away.' : S.kind === 'roll' ? `The shaft is <b>${f1(R.grow(S.sh))} mm</b> longer than when cold. The rollers slide along.` : S.feed === 'jet' && S.n > 88 ? bad('Little oil arrives.') + ' At this speed the jets bounce off.' : good('Runs well.') + ` Each ball presses outwards like ${fmt(R.ball(S.cer ? 'cer' : 'steel', S.n).kg)} kg.`; }
  else if (m === 'film') { const t = R.touch(S.ot, S.n); h = t === 'full' ? good('The film separates the metal.') : t === 'mixed' ? '<b>The highest points touch.</b> Slow wear begins.' : bad('Metal on metal.') + ' The surface wears quickly.'; }
  else if (m === 'sqz') { const o = R.orbit(S.rp, S.sq); h = o.F > 4 ? bad('Strong shaking.') + ' This is the worst speed.' : S.sq ? good('Calm.') + ' The oil takes the energy out.' : 'Without oil every swing goes into the casing.'; }
  else if (m === 'sump') h = { ok: good('Dry and tight.') + ' Air flows in, oil stays in.', weak: R.sump('weak', S.n).leak ? bad('Oil creeps out.') + ' The sealing air is too weak.' : good('Tight.') + ' At this speed there is enough air.', worn: '<b>Too much air comes in.</b> The vent takes more oil along.', vent: bad('The pressure inside is too high.') + ' Oil is pushed out.', flood: bad('The sump fills up.') + ' The balls churn the oil.', coke: bad('This bearing runs hot.') + ' Coke blocks its jet.' }[S.st];
  else if (m === 'tank') h = S.use ? (R.left(S.use, S.hr) < R.ADV ? bad('Below the low mark.') : `After ${f1(S.hr)} hours ${q1(R.left(S.use, S.hr))} are left.`) + ` The low mark is reached after <b>${f1(R.until(S.use))} hours</b>.` : S.ty === 'hot' ? '<b>Hot tank:</b> the cooler sits between tank and bearings.' : '<b>Cold tank:</b> the cooler sits between bearings and tank.';
  else if (m === 'chip') { const w = R.wear(S.fh); h = w.gau ? bad('Now the cockpit sees it.') + ' The bearing is almost gone.' : w.mag ? '<b>Chips on the magnet.</b> The bearing must be replaced.' : w.lab ? '<b>The laboratory sees more iron.</b> The magnet is still clean.' : good('All normal.'); }
  else { const x = e855(); h = S.seal ? good('Tight.') + ' With both rings no oil gets out.' : S.mi < 19 ? '<b>The oil sprays out.</b> Nobody in the cockpit knows yet.' : x.n === 0 ? bad('No engine runs.') + ` ${fmt(Math.round(x.alt / 500) * 500)} ft above the sea.` : `<b>${x.n} of 3</b> engines running.`; }
  setHtml($('#' + OUT[m]), h);
}
const OUT = { eng: 'eOut', tank: 'eOut', brg: 'bOut', film: 'bOut', sqz: 'bOut', sump: 'sOut', chip: 'kOut', e855: 'kOut' }, CVB = { eng: 'e', tank: 'e', brg: 'b', film: 'b', sqz: 'b', sump: 's', chip: 'k', e855: 'k' };

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode; if (m === 'brg' && S.dry) c = dryNow().stuck ? ['red', 'Bearing', 'Locked'] : ['red', 'No oil', fmt(S.tD) + ' s']; else if (m === 'film') { const t = R.touch(S.ot, S.n); if (t !== 'full') c = t === 'dry' ? ['red', 'Film', 'Metal on metal'] : ['amber', 'Film', 'Very thin']; } else if (m === 'sqz' && R.orbit(S.rp, S.sq).F > 4) c = ['red', 'Casing', 'Shakes strongly']; else if (m === 'sump' && S.st !== 'ok') { const q = R.sump(S.st, S.n); c = S.st === 'weak' && !q.leak ? null : [q.leak ? 'red' : 'amber', 'Sump', STN[S.st]]; } else if (m === 'tank' && S.use && R.left(S.use, S.hr) < R.ADV) c = ['red', 'Oil', 'Below the low mark']; else if (m === 'chip') { const w = R.wear(S.fh); c = w.gau ? ['red', 'Noticed by', 'Cockpit'] : w.mag ? ['amber', 'Noticed by', 'Magnet'] : w.lab ? ['blue', 'Noticed by', 'Laboratory'] : null; } else if (m === 'e855' && !S.seal && S.mi >= 1) { const x = e855(); c = [x.n === 3 ? 'blue' : x.n ? 'amber' : 'red', R.clock(S.mi), x.n === 0 ? 'No engine running' : x.n + ' of 3 running']; }
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
function reset() { Object.assign(S, { ch: '', n: 90, way: 'all', kind: 'ball', load: 'ax', cer: false, feed: 'race', dry: false, tD: 0, sh: 15, fly: false, ot: 100, rp: 60, sq: true, st: 'ok', ty: 'cold', use: '', hr: 0, fh: 0, mi: 0, seal: false }); }
const HOME = { eng: {}, brg: { load: 'ax', ch: 'ballf' }, film: { n: 100, ch: 'film' }, sqz: { rp: 62, sq: false }, sump: {}, tank: {}, chip: { fh: 90 }, e855: { mi: 10 } };
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = (...m) => { if (!m.includes(S.mode)) act('mode:' + m[0]); };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { S.view = v; go(v); syncUi(); return; }
  S.play = true;
  if (k === 'mode') { if (S.mode !== v) { reset(); Object.assign(S, HOME[v]); setMode(v); } }
  else if (k === 'n') { to('brg', 'eng', 'film', 'sump', 'tank'); S.n = +v; }
  else if (k === 'way') { to('eng'); S.way = v; } else if (k === 'kind') { to('brg'); S.kind = v; S.dry = false; if (v === 'roll') { S.fly = false; S.feed = 'race'; } } else if (k === 'load') { to('brg'); S.load = v; S.dry = S.fly = false; if (v === 'ax' || v === 'both') S.kind = 'ball'; }
  else if (k === 'cer') { to('brg'); S.kind = 'ball'; S.cer = v === '1'; } else if (k === 'fly') { to('brg'); S.kind = 'ball'; S.fly = v === '1'; S.load = 'no'; S.dry = false; } else if (k === 'feed') { to('brg'); S.kind = 'ball'; S.feed = v; S.dry = false; } else if (k === 'dry') { to('brg'); S.dry = v === '1'; S.tD = 0; if (S.dry) S.kind = 'ball'; } else if (k === 'sh') { to('brg'); S.kind = 'roll'; S.dry = false; S.sh = +v; }
  else if (k === 'ot') { to('film'); S.ot = +v; } else if (k === 'rp') { to('sqz'); S.rp = +v; } else if (k === 'sq') { to('sqz'); S.sq = v === '1'; }
  else if (k === 'st') { to('sump'); S.st = v; } else if (k === 'ty') { to('tank'); S.ty = v; S.use = ''; } else if (k === 'use') { to('tank'); S.use = v; } else if (k === 'hr') { to('tank'); S.use = S.use || 'ok'; S.hr = +v; }
  else if (k === 'fh') { to('chip'); S.fh = +v; } else if (k === 'mi') { to('e855'); S.mi = +v; S.seal = false; } else if (k === 'seal') { to('e855'); S.seal = v === '1'; if (!S.seal && S.mi < 1) S.mi = 3; }
  else if (k === 'ch') { to('film'); S.ch = v; }
  slider(); changed(); syncUi();
  if ((k === 'ty' && S.view === 'cool')) go('cool');
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  switch (k) { case 'n': case 'sh': case 'ot': case 'rp': case 'hr': case 'fh': return S[k] === +v; case 'mi': return !S.seal && S.mi === +v; case 'cer': case 'fly': case 'dry': case 'sq': case 'seal': return S[k] === (v === '1'); case 'ty': return !S.use && S.ty === v; case 'ch': return chart() === v; case 'view': case 'mode': case 'way': case 'kind': case 'load': case 'feed': case 'st': case 'use': return S[k] === v; } return false;
}
const bindActs = r => r.querySelectorAll('[data-act]').forEach(b => { if (!b._b) { b._b = 1; b.addEventListener('click', () => act(b.dataset.act)); } }); bindActs(document);
/* Der Regler im Bild gehört zum Teil: Drehzahl, Temperatur, Stunden, Uhrzeit */
const SL = { n: ['Core speed', 60, 100, 1, pct], nf: ['Speed', 5, 100, 1, pct], sh: ['Shaft', 15, 500, 5, cel], ot: ['Oil', -40, 200, 5, cel], rp: ['Speed', 10, 120, 1, pct], hr: ['Hours', 0, 12, 0.5, v => f1(v) + ' h'], fh: ['Flight hours', 0, 200, 5, v => fmt(v) + ' h'], mi: ['Time', 0, 50, 1, v => R.clock(v)] };
const sli = () => ({ eng: 'n', brg: S.kind === 'roll' ? 'sh' : 'n', film: 'ot', sqz: 'rp', sump: 'n', tank: S.use ? 'hr' : 'n', chip: 'fh', e855: 'mi' })[S.mode];
function slider() { const k = sli(), [n, a, b, st, f] = SL[k]; $('#timebar').hidden = !!(S.mode === 'brg' && S.dry); for (const [e, nm, o] of [[$('#tSl'), '#tNm', '#tOut'], [$('#' + CVB[S.mode] + 'Sl'), '#' + CVB[S.mode] + 'SlN', '#' + CVB[S.mode] + 'SlO']]) { if (!e) continue; if (e._k !== k) { e._k = k; e.min = a; e.max = b; e.step = st; e.setAttribute('aria-label', n); } setOut(nm, n); if (+e.value !== S[k]) e.value = S[k]; setOut(o, f(S[k])); } }
for (const id of ['#tSl', '#eSl', '#bSl', '#sSl', '#kSl']) $(id).addEventListener('input', e => act(sli() + ':' + e.target.value));
$('#fnSl').addEventListener('input', e => act('n:' + e.target.value));
const sw = (id, fn) => $('#' + id + 'Btn').addEventListener('change', e => { fn(e.target.checked); changed(); syncUi(); });
sw('lbl', v => { S.labels = v; }); sw('run', v => { S.play = v; }); sw('cer', v => act('cer:' + +v)); sw('fly', v => act('fly:' + +v)); sw('dry', v => act('dry:' + +v)); sw('sq', v => act('sq:' + +v)); sw('seal', v => act('seal:' + +v));
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === ' ') { S.play = !S.play; syncUi(); e.preventDefault(); } });
const TITLE = { eng: 'LEAP-1A', brg: 'Bearing', film: 'Oil film', sqz: 'Squeeze film', sump: 'Bearing sump', tank: 'Oil tank', chip: 'Wear in the oil', e855: 'Eastern 855' };
const DRAW = { jobs: [drawJobs, 'What the oil does'], ballf: [drawBallF, 'Force of one ball'], grow: [drawGrow, 'The shaft gets longer'], film: [drawFilm, 'Thickness of the film'], visc: [drawVisc, 'Viscosity'], dry: [drawDry, 'Bearing without oil'], orb: [drawOrb, 'Shaking of the casing'], dp: [drawDp, 'Air holds the oil back'], temps: [drawTemps, 'Oil temperature'], use: [drawUse, 'Oil in the tank'], wear: [drawWear, 'Who notices it first?'], qty: [drawQty, 'Oil and altitude'] };
const chart = () => ({ eng: 'jobs', brg: S.dry ? 'dry' : S.kind === 'roll' ? 'grow' : 'ballf', film: S.ch === 'visc' ? 'visc' : 'film', sqz: 'orb', sump: 'dp', tank: S.use ? 'use' : 'temps', chip: 'wear', e855: 'qty' })[S.mode];
const BOX = { engBox: () => S.mode === 'eng', tankBox: () => S.mode === 'tank', brgBox: () => S.mode === 'brg', ballBox: () => S.mode === 'brg' && S.kind === 'ball', filmBox: () => S.mode === 'film', sqzBox: () => S.mode === 'sqz', e855Box: () => S.mode === 'e855', bSlB: () => !(S.mode === 'brg' && S.dry) };
function syncUi() {
  const m = S.mode; setHtml($('#' + CVB[m] + 'H'), DRAW[chart()][1]); for (const k in BOX) $('#' + k).hidden = !BOX[k]();
  $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', !!isActive(b.dataset.act))); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  slider(); if (+$('#fnSl').value !== S.n) $('#fnSl').value = S.n; setOut('#fnO', pct(S.n));
  for (const [id, v] of [['lbl', S.labels], ['run', S.play], ['cer', S.cer], ['fly', S.fly], ['dry', S.dry], ['sq', S.sq], ['seal', S.seal]]) $('#' + id + 'Btn').checked = !!v; setOut('#hudT', TITLE[m]); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Main bearings of the LEAP-1A', '6 in 3 sumps'], ['Cooling, share of the job', 'about 90 %'], ['Oil temperature, steady', 'max. 140 °C'], ['Oil temperature, 15 minutes', 'max. 155 °C'], ['Oil temperature for take-off', 'min. 19 °C'], ['Oil temperature for the start', 'min. −40 °C'], ['Below minimum pressure', 'max. 14 s'], ['Squeeze film gap', 'about 0.25 mm']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.05 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
let shT = 0, dryWas = false;
function place(dt) {
  const m = S.mode, u = part(m); shT += dt; if (m === 'brg' && S.dry) { S.tD = Math.min(45, S.tD + dt); const st = S.tD >= R.SEIZE; if (st !== dryWas) { dryWas = st; uiDirty = true; } } if (m === 'e855') e8.forEach((l, i) => { const e = R.e855(S.seal ? 0 : S.mi).e[i]; setLabel(l, 'Engine ' + (i + 1), stT[e.st]); l.d.style.setProperty('--c', { runs: KC.ok, restarted: KC.ok, 'low oil': KC.warn, failed: KC.bad, 'shut down': KC.st }[e.st]); }); if (m === 'brg' && S.fly) setLabel(push, 'Pushes outwards', 'like ' + fmt(R.ball(S.cer ? 'cer' : 'steel', S.n).kg) + ' kg');
  u.upd(S, dt); for (const F of FLOWS) if (shownUp(F.im.parent)) stepFlow(F, dt); if (shT > 0.25) { shT = 0; renderer.shadowMap.needsUpdate = true; }
}
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 200) return; lastPanel = now; outs(); const c = $('#' + CVB[S.mode] + 'Cv'); if (!c.closest('.ar-panel').hidden) DRAW[chart()][0](c); $$('#lessons canvas[data-ch]').forEach(x => { if (x.dataset.ch === chart()) DRAW[chart()][0](x); }); }
function frame(now, dt) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (S.play) UT.value += dt; shift(dt); camera.updateMatrixWorld(); if (S.play || uiDirty) place(S.play ? dt : 0.0001);
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); DRAW[chart()][0](hudCv, true); }
  stepAllVols(UT.value); renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
reset(); buildLessons(); buildInfo(); applyTheme(); setMode('eng', 'all');
// Der Rahmen lässt am Handy nach einer Frage das kleine Bild stehen, wenn man den Reiter wechselt: hier zurücknehmen
let quizWas = false; const quizAway = n => { const c = document.body.classList; if (n !== 'lessons') { if (c.contains('rl-quiz')) { quizWas = true; c.remove('rl-quiz'); resize(); } } else if (quizWas) { quizWas = false; if (c.contains('rl-open')) { c.add('rl-quiz'); resize(); } } };
const TABS = { eng: ['eng', 'tank'], brg: ['brg', 'film', 'sqz'], sum: ['sump'], chk: ['chip', 'e855'] };
Rahmen.init({ onTab: n => { quizAway(n); if (TABS[n] && !TABS[n].includes(S.mode)) act('mode:' + TABS[n][0]); syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt, n) rechnet n Schritte und zeichnet ein Bild
window.OIL3D = { S, R, B, act, go, setMode, syncUi, camera, controls, LESSONS, scene, renderer, LB, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: (dt, n) => { for (let i = 1; i < (n || 1); i++) { UT.value += dt; place(dt); } const t = performance.now(); if (tw) tw.s = t - 1e4; lastUi = lastPanel = 0; frame(t, dt || 0); } };
