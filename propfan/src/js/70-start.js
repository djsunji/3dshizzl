// Start: Bild wählen, Kameras, Beschriftungen, Werte und Kurven, Bedienung, Bildschleife (Aufbau wie thrust/).
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }
const BUILD = { eng: makeEngines, row: makeRow, air: makeAir, cowl: makeCowl, blade: makeBlades, noise: makeNoise, plane: makePlane }, B = {};
const part = m => { if (!B[m]) { try { B[m] = BUILD[m](scene); } catch (e) { console.error(m, e); fail('This part could not be built. Please reload the page.'); throw e; } scene.updateMatrixWorld(true); } return B[m]; };
const FLOORS = { eng: [1, -3.1, 22, 9], row: [0, -2.4, 24, 8], air: [2.5, -3.1, 24, 9], cowl: [0, -3.3, 24, 9], blade: [0, -2.62, 20, 8], noise: null, plane: null };
const CH0 = { eng: 'bpr', row: 'eff', air: 'swirl', cowl: 'fuel', blade: 'eff', noise: 'pulse', plane: 'time' };
function setMode(m, view) {
  S.mode = m; const u = part(m); for (const k in B) B[k].g.visible = false; u.g.visible = true; if (u.reset) u.reset(); const f = FLOORS[m]; FLOOR.m.visible = FLOOR.s.visible = BENCH.visible = !!f; const q = f || [0, -4, 40, 12]; if (f) FLOOR.put(f[0], f[1], 0, f[2], f[3]);
  keyL.target.position.set(q[0], q[1] + 3, 0); keyL.position.set(q[0] - 9, q[1] + 18, 14); keyL.target.updateMatrixWorld(); const w = q[2] * 0.6; Object.assign(keyL.shadow.camera, { left: -w, right: w, top: w, bottom: -w, near: 1, far: 70 }); keyL.shadow.camera.updateProjectionMatrix();
  S.view = view || 'all'; buildViews(); place(0); snap = performance.now() + 600; go(S.view, true); changed();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  eng: [['all', 'Whole engine', 'All'], ['core', 'Inside', 'Inside'], ['front', 'From the front', 'Front'], ['gear', 'Gearbox', 'Gear'], ['turb', 'Turbine', 'Turbine'], ['pitch', 'Blade angle', 'Blades']],
  row: [['all', 'All four', 'All'], ['left', 'LEAP and GE36', 'Left'], ['right', 'Open Fan and D-27', 'Right']],
  air: [['all', 'From the side', 'Side'], ['gap', 'Behind the rotor', 'Close'], ['back', 'From behind', 'Behind']],
  cowl: [['all', 'Both', 'Both'], ['cowl', 'With cowl', 'Cowl'], ['open', 'Without cowl', 'Open']],
  blade: [['all', 'All three', 'All'], ['str', 'Straight', 'Straight'], ['mid', 'Slightly swept', 'Swept'], ['fan', 'Propfan', 'Propfan']],
  noise: [['all', 'Sound waves', 'Sound'], ['gap', 'Between the rotors', 'Between'], ['side', 'From the side', 'Side']],
  plane: [['all', 'Whole aircraft', 'Aircraft'], ['eng', 'Engine', 'Engine'], ['back', 'From behind', 'Behind'], ['front', 'From the front', 'Front'], ['off', 'Lost blade', 'Blade']],
};
// Ansichten, die es für den gewählten Gegenstand nicht gibt
const viewOk = v => !(S.mode === 'eng' && (v === 'gear' && !['rise', 'd27'].includes(S.eng) || v === 'pitch' && S.eng === 'leap') || S.mode === 'plane' && v === 'off' && S.ac !== 'md80');
function buildViews() {
  const seg = $('#camSeg'); const kk = S.mode + S.eng + S.ac; if (seg._k === kk) return; seg._k = kk;
  seg.innerHTML = VIEWS[S.mode].filter(v => viewOk(v[0])).map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
const phone = () => matchMedia('(max-width:820px)').matches;
let fitW = 10, fitH = 8;
// Freie Fläche im Bild neben Wertekarte und Knöpfen. Das Bild rückt in ihre Mitte (setViewOffset)
function free() {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), hud = !document.body.classList.contains('ar-fk-nov'), hv = hud ? $('#hud').offsetHeight : 0, b = ph ? 48 : Math.min(120, $('#camSeg').offsetHeight + 24);
  const size = (w, h) => Math.min(w / fitW, h / fitH), below = Math.ceil((hv + 60) / 20) * 20, under = hud && !ph && size(W - 16, H - below - b) > size(W - 284, H - 52 - b), r = hud && !ph && !under ? 268 : 0, t = ph ? Math.max(44, hud ? hv + 40 : 0) : under ? below : 52;
  return { W, H, w: Math.max(120, W - r - 16), h: Math.max(100, H - t - b), x: r / 2, y: (b - t) / 2, k: r + '_' + t };
}
const off = { x: null, y: 0, w: 0, h: 0 }; let fitK = '', snap = 0;
function shift(dt) {
  const F = free(), k = off.x === null || !dt ? 1 : 1 - Math.exp(-dt / 0.18), x = off.x === null ? F.x : off.x + (F.x - off.x) * k, y = off.x === null ? F.y : off.y + (F.y - off.y) * k; if (fitK && fitK !== F.k && !moved) { fitK = F.k; const q = performance.now() < snap; go(S.view, q); if (q) { off.x = null; return shift(0); } } fitK = F.k; if (Math.abs(x - off.x) < 0.2 && Math.abs(y - off.y) < 0.2 && off.x !== null && off.w === F.W && off.h === F.H) return;
  Object.assign(off, { x, y, w: F.W, h: F.H }); camera.setViewOffset(F.W, F.H, x, y, F.W, F.H);
}
let moved = false; controls.addEventListener('start', () => { moved = true; tw = null; });
// t: Ziel, d: Richtung zur Kamera, w, h: Breite und Höhe, die ins Bild müssen
function camPose(id) {
  const P = (x, y, z, dx, dy, dz, w, h) => { fitW = w; fitH = h; const F = free(), tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; };
  const e = S.eng, D = R.ENG[e].D, L = { rise: [-1.1, 5.3], ge36: [-3.3, 2.4], d27: [-1.45, 5.7], leap: [-0.9, 4.2] }[e], mx = (L[0] + L[1]) / 2, ln = L[1] - L[0], U = B.cowl, gp = U ? 3.1 + S.D * 0.12 : 3.5, rw = B.row, md = S.ac === 'md80', EZ = 3.72, az = B.plane && B.plane.P.a380 ? B.plane.P.a380.z : 14;
  return ({
    eng: { all: () => P(mx, 0, 0, e === 'ge36' ? 0.55 : -0.62, 0.24, 1, ln * 1.05 + 1.5, Math.max(D, 2.6) + 0.7), core: () => P(mx + (e === 'ge36' ? -0.3 : 0.4), 0, 0, e === 'ge36' ? -0.12 : -0.18, 0.14, 1, ln * 1.12 + 0.5, e === 'leap' ? 2.6 : D + 0.7), front: () => P(e === 'ge36' ? -0.2 : 0.3, 0, 0, -1, 0.12, 0.42, D + 1.4, D + 0.6), gear: () => e === 'rise' ? P(0.6, 0, 0.1, -0.16, 0.34, 1, 2.3, 1.6) : P(1.65, 0, 0.1, 0.62, 0.42, 1, 2.5, 1.7), turb: () => e === 'ge36' ? P(0.25, 0.05, 0.2, 0.1, 0.34, 1, 2.9, 1.9) : e === 'rise' ? P(3.1, 0, 0.1, 0.1, 0.25, 1, 2.6, 1.6) : e === 'd27' ? P(4.0, 0, 0.1, 0.1, 0.25, 1, 2.6, 1.6) : P(2.6, 0, 0.1, 0.1, 0.2, 1, 2.8, 1.8), pitch: () => P(e === 'ge36' ? -0.9 : 1.1, 0, 0, -0.55, 0.36, 1, e === 'ge36' ? 8.8 : 8.8, D + 0.7) },
    row: { all: () => P((rw.x0 + rw.px) / 2, -0.15, 0, -0.1, 0.07, 1, rw.px - rw.x0 + 3.0, 5.7), left: () => P(-4.4, -0.1, 0, -0.12, 0.1, 1, 7.4, 5), right: () => P(4.2, 0.1, 0, -0.12, 0.1, 1, 10, 5.6) },
    air: { all: () => P(2.6, 0, 0, -0.34, 0.24, 1, 14.6, 4.9), gap: () => P(1.1, 0.1, 0, 0.32, 0.2, 1, 6.6, 4.4), back: () => P(2.4, 0, 0, 1, 0.24, 0.5, 6.6, 4.8) },
    cowl: { all: () => P(0.4, 0, 0, -0.32, 0.18, 1, gp * 2 + 7.6, Math.max(S.D + 1, 4)), cowl: () => P(-gp + 0.6, 0, 0, -0.5, 0.24, 1, 6.4, S.D * 1.3 + 1.4), open: () => P(gp + 1.2, 0, 0, -0.5, 0.24, 1, 6.4, S.D + 1) },
    blade: { all: () => P(-0.55, -0.05, 0, -0.42, 0.2, 1, 7.2, 4.6), str: () => P(-2.7, 0.3, 0.3, -0.6, 0.42, 1, 3.6, 3.7), mid: () => P(-0.4, 0.3, 0.3, -0.6, 0.42, 1, 3.6, 3.7), fan: () => P(2.0, 0.3, 0.3, -0.6, 0.42, 1, 3.6, 3.7) },
    noise: { all: () => P(0.4, 0, 0, -1, 0.22, 0.75, 15.5, 13.2), gap: () => P(0.4, 0.4, 0.3, -0.12, 0.42, 1, 4.4, 4.2), side: () => P(0.9, 0, 0, -0.26, 0.16, 1, 7.4, 4.8) },
    plane: { all: () => md ? P(-12.5, 1.2, 1, -0.62, 0.22, 1, 45, 13) : P(6, 2, 2, -0.8, 0.30, 1, 74, 24), eng: () => md ? P(-0.4, 1.0, 3.0, 0.5, 0.2, 1, 8.2, 5) : P(3.4, -0.2, az, -0.75, 0.08, 1, 11, 6), back: () => md ? P(1, 2.6, 0.6, 1, 0.2, 0.42, 13, 10) : P(12, 2, 0, 1, 0.25, 0.7, 62, 24), front: () => md ? P(-16, 0.4, 0, -1, 0.1, 0.35, 32, 13) : P(0, 1.5, 0, -1, 0.10, 0.22, 66, 20), off: () => S.dir === 'body' ? P(0.2, 0.3, 2.2, 0.5, -0.42, 1, 7.8, 5.6) : P(-0.3, 1.0, 2.6, -0.72, 0.42, 1, 8, 6.6) },
  })[S.mode][id]();
}
let tw = null;
function go(id, instant) {
  const L = VIEWS[S.mode].map(v => v[0]).filter(viewOk); if (L.indexOf(id) < 0) id = 'all'; moved = false; S.view = id;
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  const c = camPose(id); renderer.shadowMap.needsUpdate = true;
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
}

/* ---------- Beschriftungen ---------- */
const KC = { a: CF, r: '#e0364b', o: CR, g: CV, st: '#6b7784', w: '#35a8c8', y: '#d99a10', v: '#8a63c0' };
const L0 = (m, v, txt, sm, c, get, pr, cond) => { const a = () => S.mode === m && (!v.length || v.includes(S.view)); return label(txt, sm, c, Array.isArray(get) ? () => V(...get) : get, cond ? () => a() && cond() : a, pr); };
const E1 = (k, v, txt, sm, c, p, pr, cut) => L0('eng', v, txt, sm, c, p, pr, () => S.eng === k && (!cut || S.cut));
const AL = ['all', 'core', 'front'];
E1('rise', AL.concat('pitch'), 'Rotor', '12 blades, 4 m', KC.a, [0, 2.02, 0], 1); E1('rise', ['all', 'core', 'gear'], 'Gearbox', '', KC.y, [0.62, -0.2, 0.36], 2, 1); E1('rise', AL.concat('pitch', 'gear'), 'Standing vanes', '', KC.g, () => S.view === 'gear' ? V(1.05, 0.95, 0.3) : S.view === 'front' ? V(1.05, -1.7, 0.3) : V(1.15, 1.72, 0), 2); E1('rise', ['all', 'core', 'front'], 'Core intake', '', KC.w, () => S.view === 'front' ? V(0.4, 0.1, 0.72) : V(0.42, -0.68, 0.1), 3); E1('rise', ['core', 'all', 'turb'], 'Low-pressure turbine', 'drives the rotor', KC.o, [3.25, 0.5, 0.1], 4, 1); E1('rise', ['core', 'turb'], 'Combustor', '', KC.st, [2.6, -0.3, 0.1], 5, 1); E1('rise', ['core'], 'High-pressure compressor', '', KC.st, [2.0, 0.3, 0.1], 6, 1);
E1('ge36', AL.concat('pitch', 'turb'), 'Front rotor', '8 blades, 3.56 m', KC.a, () => S.view === 'turb' ? V(-0.02, 0.86, 0.1) : V(0, 1.8, 0), 1); E1('ge36', AL.concat('pitch', 'turb'), 'Rear rotor', '8 blades', KC.o, () => S.view === 'turb' ? V(0.8, 0.86, 0.1) : V(0.9, 1.62, 0), 1); E1('ge36', ['core', 'all', 'turb'], 'Power turbine', '12 rows, all turning', KC.v, () => V(0.1, -0.42, 0.45), 2, 1); E1('ge36', ['core', 'all'], 'Core', 'gas generator', KC.st, [-1.5, 0.36, 0.1], 3, 1); E1('ge36', ['core'], 'Combustor', '', KC.st, [-1.08, -0.3, 0.1], 5, 1);
E1('d27', AL.concat('pitch'), 'Front rotor', '8 blades, 4.5 m', KC.a, [0, 2.27, 0], 1); E1('d27', AL.concat('pitch'), 'Rear rotor', '6 blades', KC.o, [0.95, 2.27, 0], 1); E1('d27', ['core', 'all', 'gear'], 'Gearbox', 'planetary gear', KC.y, [1.55, -0.12, 0.36], 2, 1); E1('d27', ['core', 'all'], 'Core intake', 'ring around the shaft', KC.w, [1.3, -0.7, 0.2], 3); E1('d27', ['core', 'all', 'turb'], 'Power turbine', '4 stages', KC.v, [4.3, 0.42, 0.1], 2, 1); E1('d27', ['core', 'turb'], 'Combustor', '', KC.st, [3.52, -0.34, 0.1], 5, 1); E1('d27', ['core'], 'Compressor', '', KC.st, [2.5, 0.36, 0.1], 5, 1); E1('leap', AL, 'Fan', '18 blades, 1.98 m', KC.a, [0.1, 0.95, 0], 1); E1('leap', AL, 'Cowl', '', KC.r, [1.2, 1.2, 0], 2);
L0('eng', ['pitch'], 'Blades', '', KC.a, () => V(-0.2, -R.ENG[S.eng].D / 2 - 0.1, 0.2), 1, () => S.eng !== 'leap'); L0('eng', ['pitch', 'all'], 'Thrust', '', '#1fae6a', () => B.eng.f.mid().add(V(0, 0.26, 0)), 1, () => B.eng.f.visible); L0('eng', ['pitch', 'all'], 'Air', '', KC.w, () => B.eng.w[0].mid().add(V(0, 0.22, 0)), 2, () => B.eng.w[0].visible);
const RN = { leap: 'with cowl', ge36: '8 + 8 blades', rise: '12 blades + vanes', d27: '8 + 6 blades' }; ROWK.forEach((k, i) => L0('row', [], R.ENG[k].n, f2(R.ENG[k].D) + ' m · ' + RN[k], k === 'leap' ? KC.r : KC.a, () => { const q = B.row.it[i]; return V(q.x, q.y + q.r + (k === 'leap' ? 0.1 : 0.05), 0); }, 1 + i)); L0('row', ['all'], '1.80 m', '', KC.st, () => V(B.row.px, B.row.base + 1.9, 0), 6);
L0('air', ['all', 'gap'], 'Straight', 'before the rotor', KC.w, () => S.view === 'gap' ? V(-1.6, 1.75, 0.6) : V(-3.4, 2.0, 0.4), 3); const lSw = L0('air', [], 'Swirl', '', KC.o, () => S.kind === 'one' ? V(S.view === 'gap' ? 2.6 : 5, 1.75, 0.6) : V(0.55, -1.5, 1.0), 2); L0('air', [], 'Straight again', '', KC.g, () => V(S.view === 'gap' ? 3.2 : 6.2, 1.7, 0.6), 2, () => S.kind !== 'one'); L0('air', [], 'Front rotor', '', KC.a, [0, 2.02, 0], 1, () => S.kind === 'two'); L0('air', [], 'Rotor', '', KC.a, [0, 2.02, 0], 1, () => S.kind !== 'two'); L0('air', [], 'Rear rotor', '', KC.o, [1.15, 1.95, 0], 1, () => S.kind === 'two'); L0('air', [], 'Standing vanes', '', KC.g, [1.2, 1.9, 0], 1, () => S.kind === 'vane');
const lCw = L0('cowl', ['all', 'cowl'], 'With cowl', '', KC.r, () => V(-B.cowl.gap, B.cowl.D * 0.66 + 0.1, 0), 1), lOp = L0('cowl', ['all', 'open'], 'Without cowl', '', KC.a, () => V(B.cowl.gap, B.cowl.D * 0.5 + 0.1, 0), 1), lFr = L0('cowl', ['all', 'cowl'], 'Friction on the cowl', '', KC.r, () => B.cowl.fd[1].mid().add(V(0, -0.35 - B.cowl.a.dnp, 0)), 2);
BLK.forEach((k, i) => { const o = L0('blade', ['all', k], R.BL[k].n, '', [KC.st, KC.a, KC.g][i], () => V(B.blade.it[i].x + (k === 'fan' ? 0.5 : 0.1), B.blade.it[i].top + 0.08, 0), 1 + i); o.k = k; }); const bA = i => B.blade.it[S.view === 'mid' ? 1 : S.view === 'fan' ? 2 : 0].ar[i]; for (const [i, t, c] of [[0, 'Forward speed', '#4aa8ff'], [1, 'Rotation', '#1fae6a'], [2, 'Together', '#8c9cab']]) L0('blade', ['str', 'mid', 'fan'], t, '', c, () => { const A = B.blade.it[S.view === 'mid' ? 1 : S.view === 'fan' ? 2 : 0], a = A.a, K = 1.35, p = A.p0.clone().add(V(A.x, B.blade.base, 0)); return i === 0 ? p.add(V(-S.M * K, 0.16, 0)) : i === 1 ? p.add(V(0, -0.12, a.mt * K)) : p.add(V(-S.M * K, 0.02, a.mt * K)); }, 5 + i);
L0('noise', ['all'], 'Sound waves', '', KC.o, [0.4, 5.2, 2.4], 2); L0('noise', [], 'Blades meet', '', KC.y, () => { const a = B.noise.a, n = +S.nz.split(',')[0]; return V(B.noise.x2 - 0.2, 1.45, 0); }, 2, () => S.view !== 'side'); L0('noise', ['side', 'gap'], 'Tip vortices', '', KC.w, [2.7, 1.9, 0.2], 2); const lGap = L0('noise', ['side', 'gap'], 'Gap', '', KC.st, () => V(B.noise.x2 / 2, -0.62, 0.62), 1); L0('noise', ['side'], 'Front rotor', '', KC.a, [-0.1, 2.03, 0], 3); L0('noise', ['side'], 'Rear rotor', '', KC.o, () => V(B.noise.x2 + 0.15, S.clip ? 1.72 : 2.03, 0), 3);
L0('plane', ['all', 'eng', 'back'], 'GE36', 'open rotor', KC.a, [0, 2.55, 3.72], 1, () => S.ac === 'md80' && !S.off); L0('plane', ['back', 'front'], 'JT8D', 'normal engine', KC.st, [0, 1.5, -2.72], 2, () => S.ac === 'md80' && !S.off); L0('plane', [], 'Open Fan', 'planned, place 2', KC.a, () => V(1.4, 1.8, B.plane.P.a380.z), 1, () => S.ac === 'a380'); L0('plane', ['all', 'front', 'back'], 'Trent 900', '', KC.st, () => V(1.6, 1.8, -B.plane.P.a380.z), 3, () => S.ac === 'a380'); L0('plane', ['off', 'eng'], 'Reinforced skin', '', KC.y, () => { const p = mPt(34.9, 62 * DEG, 0.05); return p; }, 2, () => S.off > 0); L0('plane', ['off', 'eng'], 'Rotor plane', '', KC.r, () => S.dir === 'body' ? V(0, -2.3, 4.6) : V(0.4, 4.0, 4.6), 3, () => S.off > 0); L0('plane', ['off', 'eng'], 'Lost blade', '', KC.o, () => B.plane.O.bl.position.clone().add(V(0, 0.45, 0)), 1, () => S.off > 0 && B.plane.O.bl.visible);
function f2(n) { return n.toFixed(2); }
function names() {
  if (S.mode === 'air') setLabel(lSw, 'Swirl', fmt(B.air.q.vt) + ' m/s · ' + fmt(B.air.q.ang) + '°'); if (S.mode === 'cowl') { const c = B.cowl; setLabel(lCw, 'With cowl', f1(c.a.sfc) + ' g/kNs'); setLabel(lOp, 'Without cowl', f1(c.b.sfc) + ' g/kNs'); setLabel(lFr, 'Friction on the cowl', pc(c.a.dnp) + ' of the thrust'); }
  if (S.mode === 'blade') for (const o of LB) if (o.k) setLabel(o, R.BL[o.k].n, 'tip at Mach ' + f2(R.at(o.k, S.M, 1).hel)); if (S.mode === 'noise') setLabel(lGap, 'Gap', f1(S.gap * 4) + ' m');
}

/* ---------- Werte ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv'), row = (n, a, bad) => `<tr><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const two2 = (n, a, b, c) => `<tr><td>${n}</td><td class="ok">${a}</td><td class="ok">${b}</td>${c === undefined ? '' : `<td class="ok">${c}</td>`}</tr>`;
function hudHtml() {
  const m = S.mode;
  if (m === 'eng') { const e = R.ENG[S.eng]; return row('Diameter', f2(e.D) + ' m') + row('Blades', e.z.join(' + ')) + row('Speed at take-off', fmt(e.rpm) + ' rpm') + row('Blade tips', ms(R.tip(e))) + row('Drive', e.drive) + row('Bypass ratio', e.B ? 'about ' + e.B : 'like a propeller') + (S.pit !== 'cruise' && S.eng !== 'leap' ? row('Blades set to', PIT[S.pit].n) : ''); }
  if (m === 'row') return '<tr><th></th><th>rpm</th><th>tips</th></tr>' + ROWK.map(k => two2(R.ENG[k].n, fmt(R.ENG[k].rpm), ms(R.tip(R.ENG[k])))).join('');
  if (m === 'air') { const q = B.air.q; return row('Flight', q.f.n + ' · ' + ms(q.f.V)) + row('Thrust', kN(q.f.F)) + row('Swirl behind rotor', ms(q.vt)) + row('Swirl at the end', ms(q.vt2), q.vt2 > 20) + row('Power needed', MW(q.P)) + row('Lost in the swirl', MW(q.left), q.left > 4e5); }
  if (m === 'cowl') { const a = B.cowl.a, b = B.cowl.b; return '<tr><th></th><th>with</th><th>without</th></tr>' + two2('Diameter', f2(a.D) + ' m', f2(b.D) + ' m') + two2('Air', kgs(a.m), kgs(b.m)) + two2('Cowl drag', pc(a.dnp), '0 %') + two2('Efficiency', pc(a.eta), pc(b.eta)) + two2('Fuel g/kNs', f1(a.sfc), f1(b.sfc)); }
  if (m === 'blade') { const q = BLK.map(k => R.at(k, S.M, 1)); return '<tr><th></th><th>straight</th><th>swept</th><th>propfan</th></tr>' + two2('Tip Mach', ...q.map(x => f2(x.hel))) + two2('It feels', ...q.map(x => f2(x.eff))) + `<tr><td>With shocks</td>${BLK.map(k => { const b = R.bad(k, S.M); return `<td class="${b > 0.02 ? 'bad' : 'ok'}">${pc(b)}</td>`; }).join('')}</tr>`; }
  if (m === 'noise') { const h = B.noise.h; return row('Blades', S.nz.replace(',', ' + ')) + row('Pairs meet at once', h.at, h.at > 4) + row('Moments per turn', h.moments) + row('Gap', f1(S.gap * 4) + ' m') + row('Rear blades', S.clip ? 'shorter' : 'full length') + row('Hits, compared', (B.noise.lv < -0.5 ? '−' + fmt(-B.noise.lv) + ' dB' : '0 dB'), B.noise.lv > -3); }
  if (S.off) { const q = B.plane.O.q; return row('Blade', f1(q.m) + ' kg') + row('Rotor', fmt(R.ENG.ge36.rpm) + ' rpm') + row('Leaves at', ms(q.v)) + row('Energy', fmt(q.E / 1e3) + ' kJ', true); }
  return S.ac === 'md80' ? row('Aircraft', 'MD-81, test') + row('First flight', '18 May 1987') + row('Left', 'GE36, 111 kN') + row('Right', 'JT8D') + row('Fastest', 'Mach 0.865') : row('Aircraft', 'A380, test') + row('Place', 'No. 2, inner left') + row('Conversion', 'from 2027') + row('Test flights', 'planned 2029');
}

/* ---------- Kurven ---------- */
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function line(g, n, X, Y, c, w, dash) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; i ? g.lineTo(X(u), Y(u)) : g.moveTo(X(u), Y(u)); } g.stroke(); g.setLineDash([]); }
const dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
function axes(cvs, small, min, max, ys, xs, unit) {
  const q = chartBase(cvs), { g, W, H, muted, grid } = q, L = 62, Rr = 18, top = small ? 14 : 30, bot = H - (small ? 34 : 44); q.X = u => L + u * (W - L - Rr); q.Y = v => bot - clamp((v - min) / (max - min), 0, 1.02) * (bot - top); q.top = top; q.bot = bot;
  g.font = `500 ${small ? 20 : 16}px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; ys.forEach((v, i) => { if (small && ys.length > 4 && i % 2) return; g.beginPath(); g.moveTo(L, q.Y(v)); g.lineTo(W - Rr, q.Y(v)); g.stroke(); g.fillText(fmt(v), L - 6, q.Y(v) + 6); }); g.textAlign = 'left'; if (!small) g.fillText(unit, 6, 17); g.textAlign = 'center'; for (const [u, t] of xs) { const w = g.measureText(t).width / 2; g.fillText(t, clamp(q.X(u), L + w - 8, W - w - 4), bot + (small ? 26 : 25)); } return q;
}
const note = (q, small, u, v, t, c, al) => { if (small) return; q.g.fillStyle = c || q.muted; q.g.textAlign = al || 'left'; q.g.fillText(t, q.X(u), q.Y(v) - 8); };
const EC = { prop: '#16a34a', one: '#4aa3ff', two: '#1d6fe0', fan: '#d6362c' }, EN = { prop: 'propeller', one: 'propfan, one rotor', two: 'propfan, two rotors', fan: 'turbofan' };
const bars = (cvs, s, L, max, unit, title) => { const q = chartBase(cvs), { g, W, H } = q, n = L.length, y0 = s ? 6 : 34, h = (H - y0 - 6) / n; if (!s) { g.font = `500 16px ${FONT}`; g.fillStyle = q.muted; g.textAlign = 'left'; g.fillText(title, 6, 18); } g.textBaseline = 'middle'; g.font = `600 ${s ? 21 : 18}px ${FONT}`; const w0 = 16 + Math.max(...L.map(r => g.measureText(r[0]).width)), w1 = 16 + Math.max(...L.map(r => g.measureText(r[3] || fmt(r[1]) + unit).width)); L.forEach(([t, v, c, txt], i) => { const y = y0 + i * h, w = (W - w0 - w1) * v / max; g.fillStyle = q.ink; g.font = `600 ${s ? 21 : 18}px ${FONT}`; g.textAlign = 'left'; g.fillText(t, 6, y + h / 2); g.fillStyle = c; g.fillRect(w0, y + h * 0.18, Math.max(3, w), h * 0.64); g.fillStyle = q.ink; g.fillText(txt || fmt(v) + unit, w0 + Math.max(3, w) + 8, y + h / 2); }); g.textBaseline = 'alphabetic'; };
const TL = [[1986, '727 with GE36'], [1987, 'MD-81 with GE36'], [1994, 'An-70 with four D-27'], [2017, 'Safran, two rotors, ground test'], [2021, 'CFM RISE starts'], [2029, 'Open Fan on A380 (plan)']];
const DRAW = {
  eff(cvs, s) { const q = axes(cvs, s, 0, 100, [0, 25, 50, 75, 100], [[0, '0.2'], [2 / 7, '0.4'], [4 / 7, '0.6'], [6 / 7, s ? '0.8' : 'Mach 0.8']], 'Propulsive efficiency in %, installed'), M = u => 0.2 + 0.7 * u; for (const k of ['fan', 'prop', 'one', 'two']) { const e = k === 'prop' ? 0.857 : 1; line(q.g, 80, u => q.X(u * e), u => q.Y(R.cur(k, M(u * e)) * 100), EC[k], 4, k === 'one' ? [8, 6] : null); } note(q, s, 0.02, 90, 'propeller', EC.prop); note(q, s, 0.6, 91, 'two rotors', EC.two); note(q, s, 0.38, 67, '- - one rotor', EC.one); note(q, s, 0.3, 38, 'turbofan with cowl', EC.fan); if (S.mode === 'blade') { const u = (S.M - 0.2) / 0.7; line(q.g, 1, () => q.X(u), v => lerp(q.top, q.bot, v), q.muted, 1.6, [4, 5]); for (const k of ['fan', 'prop', 'two']) if (k !== 'prop' || S.M <= 0.8) dot(q.g, q.X(u), q.Y(R.cur(k, S.M) * 100), EC[k], s ? 9 : 7); } },
  fuel(cvs, s) { const q = axes(cvs, s, 11, 19, [11, 13, 15, 17, 19], [[0, '1.5'], [0.2857, '2.5'], [0.5714, '3.5'], [0.857, s ? '4.5' : '4.5 m']], 'Fuel in g per kN and second, cruise'), D = u => 1.5 + 3.5 * u; line(q.g, 80, q.X, u => q.Y(R.cowl(D(u), false).sfc), '#d6362c', 4); line(q.g, 80, u => q.X(lerp(0.075, 1, u)), u => q.Y(R.cowl(D(lerp(0.075, 1, u)), true).sfc), '#1d6fe0', 4); note(q, s, 0.76, 17.1, 'with cowl', '#d6362c', 'right'); note(q, s, 0.76, 13.0, 'without cowl', '#1d6fe0', 'right'); const u = (S.D - 1.5) / 3.5; dot(q.g, q.X(u), q.Y(R.cowl(S.D, false).sfc), '#d6362c', s ? 10 : 8); dot(q.g, q.X(u), q.Y(R.cowl(S.D, true).sfc), '#1d6fe0', s ? 10 : 8); },
  bpr(cvs, s) { bars(cvs, s, [['CFM56', 5.5, '#8c9cab'], ['LEAP-1A', 11, '#d6362c'], ['GE36', 35, S.eng === 'ge36' ? '#1d6fe0' : '#7fb0ee'], ['Open Fan', 70, S.eng === 'rise' ? '#1d6fe0' : '#7fb0ee']].map(r => [r[0], r[1], r[2], (r[0] === 'CFM56' ? '5 to 6' : fmt(r[1])) + ' : 1']), 70, '', 'Bypass ratio'); },
  tip(cvs, s) { bars(cvs, s, ROWK.map(k => [R.ENG[k].n, R.tip(R.ENG[k]), k === 'leap' ? '#d6362c' : '#1d6fe0']), 400, ' m/s', 'Speed of the blade tips at take-off, standing still'); },
  swirl(cvs, s) { bars(cvs, s, ['one', 'two', 'vane'].map(k => { const q = R.disc(S.fly, k); return [{ one: 'One rotor', two: 'Two rotors', vane: 'With vanes' }[k], q.P / 1e6, { one: '#8c9cab', two: CR, vane: CV }[k], f1(q.P / 1e6) + ' MW']; }), R.disc(S.fly, 'one').P / 1e6, '', 'Power needed for the same thrust'); },
  pitch(cvs, s) { const L = [['Reverse', 'rev'], ['Take-off', 'to'], ['Cruise', 'cruise'], ['Feathered', 'feather']], q = chartBase(cvs), { g, W, H } = q, b0 = SHAPE[S.eng === 'leap' ? 'rise' : S.eng].b75, w = W / 4; L.forEach(([t, k], i) => { const x = (i + 0.5) * w, y = H * (s ? 0.42 : 0.46), a = (b0 + PIT[k].d) * DEG, l = Math.min(w, H) * 0.34, on = S.pit === k; g.strokeStyle = q.grid; g.lineWidth = 2; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(x, y - l * 1.1); g.lineTo(x, y + l * 1.1); g.stroke(); g.setLineDash([]); g.strokeStyle = on ? '#1d6fe0' : '#8c9cab'; g.lineWidth = on ? 14 : 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - Math.sin(a) * l, y - Math.cos(a) * l * -1 * -1); g.lineTo(x + Math.sin(a) * l, y + Math.cos(a) * l); g.stroke(); g.lineCap = 'butt'; g.fillStyle = on ? '#1d6fe0' : q.muted; g.font = `${on ? 700 : 500} ${s ? 20 : 18}px ${FONT}`; g.textAlign = 'center'; g.fillText(t, x, H - (s ? 14 : 34)); if (!s) g.fillText(fmt(b0 + PIT[k].d) + '°', x, H - 10); }); },
  pulse(cvs, s) { const [a, b] = S.nz.split(',').map(Number), q = axes(cvs, s, 0, 10, [0, 5, 10], [[0, '0°'], [0.5, '45°'], [1, s ? '90°' : '90° of a turn']], 'Blade pairs that meet at the same moment'), F = Math.pow(10, B.noise.lv / 26), f = u => { const t = u * Math.PI / 2 + 0.05; let z = 0; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { let d = (2 * t + i / a * TAU - j / b * TAU) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; z += Math.exp(-d * d / 0.0016); } return z; }; line(q.g, 400, q.X, u => q.Y(f(u)), a === b ? '#d6362c' : '#1d6fe0', 3); },
  time(cvs, s) { const q = chartBase(cvs), { g, W, H } = q, X = y => 22 + (y - 1984) / 48 * (W - 44), y0 = H * 0.5; g.strokeStyle = q.muted; g.lineWidth = 3; g.beginPath(); g.moveTo(16, y0); g.lineTo(W - 16, y0); g.stroke(); const sel = S.mode === 'plane' ? (S.ac === 'md80' ? 1987 : 2029) : 0; TL.forEach(([y, t], i) => { const on = y === sel; if (s && !on && ![1986, 2017, 2021].includes(y) ) { dot(g, X(y), y0, '#8c9cab', 6); return; } dot(g, X(y), y0, on ? '#1d6fe0' : '#8c9cab', on ? 11 : 7); g.font = `${on ? 700 : 500} ${s ? 20 : 17}px ${FONT}`; g.fillStyle = on ? '#1d6fe0' : q.muted; const lv = s ? 0 : i % 3, up = i % 2 === 0; if (s) { if (on) { g.textAlign = 'center'; const w = g.measureText(t).width / 2; g.fillText(y + '', clamp(X(y), 30, W - 40), y0 - 24); g.fillText(t, clamp(X(y), w + 6, W - w - 6), y0 + 44); } return; } const dy = (up ? -1 : 1) * (34 + Math.floor(i / 2) * 36); g.strokeStyle = q.grid; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(y), y0); g.lineTo(X(y), y0 + dy * 0.86); g.stroke(); g.textAlign = X(y) > W * 0.55 ? 'right' : 'left'; g.fillText(y + '  ' + t, X(y) + (X(y) > W * 0.55 ? 6 : -6), y0 + dy + (up ? 0 : 12)); }); if (s) { g.fillStyle = q.muted; g.font = `500 18px ${FONT}`; g.textAlign = 'left'; g.fillText('1986', X(1986) - 14, H - 10); g.textAlign = 'right'; g.fillText('2029', X(2029) + 20, H - 10); } },
  energy(cvs, s) { const g = R.off(R.ENG.ge36, R.MB); bars(cvs, s, [['Car, 50 km/h', 1300 * Math.pow(50 / 3.6, 2) / 2 / 1e3, '#8c9cab'], ['GE36 blade', g.E / 1e3, '#ee7a12']], 140, ' kJ', 'Energy of motion (car of 1,300 kg)'); },
};
const CHN = { eff: 'Efficiency and Mach number', fuel: 'Fuel and diameter', bpr: 'Bypass ratios', tip: 'Speed of the blade tips', swirl: 'Power for the same thrust', pitch: 'Blade angle', pulse: 'When blades meet', time: 'Open rotors in flight and on test', energy: 'Energy of a lost blade' };
const CHM = { eng: ['bpr', 'pitch'], row: ['eff', 'tip'], air: ['swirl'], cowl: ['fuel'], blade: ['eff'], noise: ['pulse'], plane: ['time', 'energy'] };
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
const OUTB = { eng: 'eOut', row: 'eOut', air: 'aOut', cowl: 'cOut', blade: 'bOut', noise: 'nOut', plane: 'pOut' };
const ETXT = { rise: '<b>CFM RISE Open Fan</b>. One geared rotor pulls, standing vanes behind it straighten the air. Inside: typical layout, not published.', ge36: '<b>General Electric GE36</b>. Two rotors push. Every second row of the power turbine belongs to the other rotor, so no gearbox is needed.', d27: '<b>Progress D-27</b>, Antonov An-70. One planetary gearbox drives two rotors in opposite directions.', leap: '<b>CFM LEAP-1A</b>, A321neo. For comparison: the fan runs in a cowl.' };
function outs() {
  const m = S.mode; let h;
  if (m === 'eng') h = ETXT[S.eng] + (S.eng !== 'leap' && S.pit !== 'cruise' ? '<br>' + { to: 'Take-off: fine pitch for slow air.', feather: good('Feathered: ') + 'edge-on to the airflow, least drag after a failure.', rev: 'Reverse: the air is pushed forwards and brakes the aircraft.' }[S.pit] : '');
  else if (m === 'row') h = 'Same scale and same slow motion, 60 times slower than at take-off.';
  else if (m === 'air') { const q = B.air.q; h = S.kind === 'one' ? `The air leaves with <b>${fmt(q.vt)} m/s</b> of swirl. ` + bad(`${MW(q.left)} are lost in it.`) : `${S.kind === 'two' ? 'The rear rotor' : 'The vanes'} straighten${S.kind === 'two' ? 's' : ''} the air again. For the same thrust <b>${pc(q.back)}</b> less power is needed.`; }
  else if (m === 'cowl') { const a = B.cowl.a, b = B.cowl.b, d = b.sfc / a.sfc - 1; h = `At ${f2(b.D)} m the open rotor needs <b>${pc(Math.abs(d))} ${d < 0 ? 'less' : 'more'}</b> fuel than the fan with a cowl. ` + (a.dnp > 0.1 ? bad('The cowl has become a brake.') : ''); }
  else if (m === 'blade') { const s = R.bad('str', S.M), f = R.bad('fan', S.M); h = `Mach ${f2(S.M)}. ` + (s < 0.02 ? good('All three blades are fine.') : `Shock waves on <b>${pc(s)}</b> of the straight blade` + (f < 0.02 ? ', none on the propfan blade.' : ` and on <b>${pc(f)}</b> of the propfan blade.`)); }
  else if (m === 'noise') { const q = B.noise.h; h = `<b>${q.at} pairs</b> of blades meet at the same moment, ${q.moments} times per turn. ` + (q.at > 4 ? bad('All at once: closed rings of sound.') : good('One after the other: a spiral with ' + q.arms + ' arms.')); }
  else h = S.off ? `A lost blade flies off in the plane of its rotor, with <b>${ms(B.plane.O.q.v)}</b>. Shown 110 times slower.` : S.ac === 'md80' ? '<b>MD-81</b> of McDonnell Douglas with a GE36 on the left, 1987 and 1988.' : '<b>A380</b> of Airbus with the CFM Open Fan at place 2. Planned for 2029.';
  setHtml($('#' + OUTB[m]), h);
}
/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  const m = S.mode; let c = null;
  if (m === 'blade') c = R.bad(S.view === 'fan' ? 'fan' : S.view === 'mid' ? 'mid' : 'str', S.M) > 0.02 ? ['red', 'Mach ' + f2(S.M), S.view === 'all' ? (R.bad('fan', S.M) > 0.02 ? 'Shocks on all three' : R.bad('mid', S.M) > 0.02 ? 'Shocks on two blades' : 'Shocks on the straight blade') : 'Shock waves'] : ['green', 'Mach ' + f2(S.M), 'No shocks']; else if (m === 'air') c = ['blue', B.air.q.f.n, S.kind === 'one' ? 'Swirl stays in the air' : 'Swirl removed']; else if (m === 'eng' && S.eng !== 'leap' && (S.view === 'pitch' || S.pit !== 'cruise')) c = [S.pit === 'rev' ? 'red' : S.pit === 'feather' ? 'amber' : 'green', 'Blades', PIT[S.pit].n]; else if (m === 'noise') c = B.noise.h.at > 4 ? ['red', 'Blades', 'All meet at once'] : ['green', 'Blades', 'Two pairs at a time']; else if (m === 'plane' && S.off) c = ['red', 'Slow motion', 'A blade is lost']; else if (m === 'plane' && S.ac === 'a380') c = ['amber', 'Plan', 'Not flown yet'];
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; if (c) $('#hint').classList.add('gone'); callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Schieber im Bild ---------- */
const SLD = {
  cowl: { l: 'Diameter', a: 1.75, b: 5, st: 0.01, get: () => S.D, set: v => { S.D = v; }, f: v => f2(v) + ' m' }, blade: { l: 'Flight speed', a: 0.4, b: 0.88, st: 0.01, get: () => S.M, set: v => { S.M = v; }, f: v => 'M ' + f2(v) }, noise: { l: 'Gap', a: 0.15, b: 0.35, st: 0.01, get: () => S.gap, set: v => { S.gap = v; }, f: v => f1(v * 4) + ' m' },
};
const tSl = $('#tSl');
function syncSlider() { const d = SLD[S.mode], b = $('#timebar'); b.hidden = !d; if (!d) return; $('#tLab').textContent = d.l; tSl.setAttribute('aria-label', d.l); tSl.min = d.a; tSl.max = d.b; tSl.step = d.st; if (Math.abs(+tSl.value - d.get()) > 1e-6) tSl.value = d.get(); setOut('#tOut', d.f(d.get())); }

/* ---------- Handeln ---------- */
function reset() { S.eng = 'rise'; S.pit = 'cruise'; S.cut = true; S.kind = 'one'; S.fly = 'cruise'; S.D = 3; S.M = 0.6; S.nz = '8,8'; S.gap = 0.2; S.clip = false; S.ac = 'md80'; S.off = 0; S.dir = 'body'; }
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = (m, w) => { if (S.mode !== m) { S.ch = CH0[m]; setMode(m, w || 'all'); } };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (S.mode === 'eng' && ['core', 'gear', 'turb'].includes(v) && !S.cut) { S.cut = true; changed(); } go(v); syncUi(); return; }
  S.play = true;
  if (k === 'mode') to(v);
  else if (k === 'eng') { to('eng'); S.eng = v; S.cut = !['front', 'pitch'].includes(S.view); if (v === 'leap') S.pit = 'cruise'; buildViews(); place(0); go(S.view, true); } else if (k === 'cut') { to('eng'); S.cut = v === '1'; if (!S.cut && ['gear', 'turb'].includes(S.view)) go('all');  if (S.cut && ['front', 'pitch'].includes(S.view)) go('core'); } else if (k === 'pit') { to('eng', 'pitch'); if (S.eng === 'leap') { S.eng = 'rise'; buildViews(); } S.pit = v; S.ch = 'pitch'; if (!['pitch', 'all'].includes(S.view)) go('pitch'); }
  else if (k === 'kind') { to('air'); S.kind = v; } else if (k === 'fly') { to('air'); S.fly = v; }
  else if (k === 'D') { to('cowl'); S.D = +v; go(S.view); } else if (k === 'M') { to('blade'); S.M = +v; }
  else if (k === 'nz') { to('noise'); S.nz = v; } else if (k === 'gap') { to('noise'); S.gap = +v; } else if (k === 'clip') { to('noise'); S.clip = v === '1'; }
  else if (k === 'ac') { to('plane'); S.ac = v; S.off = 0; S.ch = 'time'; buildViews(); place(0); go(S.view === 'off' ? 'all' : S.view, true); } else if (k === 'off') { to('plane'); S.off = +v; S.ch = +v ? 'energy' : 'time'; if (+v) { S.ac = 'md80'; B.plane.reset(); buildViews(); place(0); go('off', true); } } else if (k === 'dir') { to('plane'); S.ac = 'md80'; S.off = 1; S.dir = v; S.ch = 'energy'; B.plane.reset(); buildViews(); place(0); go(S.view === 'back' ? 'back' : 'off', true); }
  else if (k === 'ch') { const m = CHM[S.mode].includes(v) ? S.mode : Object.keys(CHM).find(x => CHM[x].includes(v)); to(m); S.ch = v; if (document.body.classList.contains('ar-fk-nov')) { const b = $('[data-fk=vals]'); if (b) b.click(); } }
  changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), on = v === '1', near = (a, b) => Math.abs(a - b) < 0.004;
  switch (k) { case 'view': return S.view === v; case 'mode': return S.mode === v; case 'eng': case 'ac': return S[k] === v && S.mode === (k === 'eng' ? 'eng' : 'plane'); case 'cut': return S.cut === on; case 'pit': case 'kind': case 'fly': case 'nz': case 'ch': return S[k] === v; case 'dir': return S.off > 0 && S.dir === v; case 'D': case 'M': case 'gap': return near(S[k], +v); case 'clip': return S.clip === on; case 'off': return S.off === +v; }
  return false;
}
document.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
tSl.addEventListener('input', e => { const d = SLD[S.mode]; if (!d) return; d.set(+e.target.value); S.play = true; changed(); syncUi(); });
tSl.addEventListener('change', () => { if (S.mode === 'cowl' && !moved) go(S.view); });
const sw = (id, fn) => $('#' + id + 'Btn').addEventListener('change', e => { fn(e.target.checked); changed(); syncUi(); }); sw('lbl', v => { S.labels = v; }); sw('run', v => { S.play = v; }); sw('cut', v => act('cut:' + (v ? 1 : 0))); sw('clip', v => act('clip:' + (v ? 1 : 0)));
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === ' ') { S.play = !S.play; syncUi(); e.preventDefault(); } });
const TITLE = { eng: 'The engine', row: 'Four engines to scale', air: 'Swirl behind the rotor', cowl: 'With and without a cowl', blade: 'Blades in fast flight', noise: 'Two rotors and their noise', plane: 'Test aircraft' }, CVB = { eng: 'e', row: 'e', air: 'a', cowl: 'c', blade: 'b', noise: 'n', plane: 'p' };
function syncUi() {
  const m = S.mode; if (!CHM[m].includes(S.ch)) S.ch = CH0[m]; for (const [id, v] of [['engBox', m === 'eng'], ['airBox', m === 'air'], ['cowlBox', m === 'cowl'], ['pitBox', m === 'eng' && S.eng !== 'leap'], ['cutRow', m === 'eng' && S.eng !== 'leap']]) $('#' + id).hidden = !v; $('#' + CVB[m] + 'H').textContent = CHN[S.ch]; $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', !!isActive(b.dataset.act))); syncSlider();
  for (const [id, v] of [['lbl', S.labels], ['run', S.play], ['cut', S.cut], ['clip', S.clip]]) $('#' + id + 'Btn').checked = v; setOut('#hudT', m === 'eng' ? R.ENG[S.eng].n : m === 'plane' && S.off ? 'Lost blade' : TITLE[m]); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Bypass ratio, LEAP-1A', '11 : 1'], ['Bypass ratio, GE36', 'about 35 : 1'], ['Bypass ratio, Open Fan', 'about 70 : 1'], ['Rotor of the D-27', '4.50 m'], ['Tip Mach number at Mach 0.8', f2(R.at('fan', 0.8, 1).hel)], ['NASA propfan at Mach 0.8', '79 %'], ['Gain from the second rotor', 'about 6 to 8 %'], ['Turbine rows of the GE36', '12, all turning']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
let ready = false;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); PXS.value = renderer.getPixelRatio() * h / 2 / Math.tan(camera.fov / 2 * DEG); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.05 && ready) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
let shT = 0;
function place(dt) { const u = part(S.mode); shT += dt; u.upd(dt); names(); if (shT > 0.12) { shT = 0; if (FLOORS[S.mode]) renderer.shadowMap.needsUpdate = true; } }
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 250) return; lastPanel = now; outs(); const c = $('#' + CVB[S.mode] + 'Cv'); if (!c.closest('.ar-panel').hidden) DRAW[S.ch](c); }
function frame(now, dt) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  UT.value += dt; shift(dt); if (S.play || uiDirty) place(S.play ? dt : 0.0001);
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); DRAW[S.ch](hudCv, true); }
  camera.updateMatrixWorld(); renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
reset(); buildLessons(); buildInfo(); applyTheme(); resize(); setMode('eng', 'all'); ready = true;
const TABS = { eng: ['eng', 'row'], air: ['air', 'cowl'], blade: ['blade'], noise: ['noise'], plane: ['plane'] };
// Am Handy ist das Bild während einer Frage klein. Wer dann den Reiter wechselt, bekommt es wieder gross
let quizWas = false; const quizAway = n => { const c = document.body.classList; if (n !== 'lessons') { if (c.contains('rl-quiz')) { quizWas = true; c.remove('rl-quiz'); resize(); } } else if (quizWas) { quizWas = false; if (c.contains('rl-open')) { c.add('rl-quiz'); resize(); } } };
Rahmen.init({ onTab: n => { quizAway(n); if (TABS[n] && !TABS[n].includes(S.mode)) act('mode:' + TABS[n][0]); syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt, n) rechnet n Schritte und zeichnet ein Bild
window.PROPFAN = { S, R, B, act, go, setMode, syncUi, camera, controls, LESSONS, scene, renderer, LB, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: (dt, n) => { for (let i = 1; i < (n || 1); i++) place(dt); const t = performance.now(); if (tw) tw.s = t - 1e4; lastUi = lastPanel = 0; frame(t, dt || 0); } };
