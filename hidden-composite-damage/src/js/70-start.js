// Start: Teil wählen, Kameras, Beschriftungen, Anzeigen (oben rechts und im Menü), Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }

/* ---------- Teile: gebaut, wenn sie zum ersten Mal gebraucht werden ---------- */
const BUILD = { hit: makeHit, cmp: makeComp, fus: makeFus, air: makeAir, ndt: makeNdt, rep: makeRep };
const B = {}, part = m => { if (!B[m]) { B[m] = BUILD[m](scene); scene.updateMatrixWorld(true); } return B[m]; };
const FLOORS = { hit: -4.3, cmp: -5.2, fus: -34, air: 0, ndt: -3.65, rep: -4.4 };                // Höhe von Bank oder Vorfeld
function setMode(m, view) {
  S.mode = m; const u = part(m); for (const k in B) B[k].g.visible = false; u.g.visible = true; const big = m === 'air', fus = m === 'fus'; KUL.set(m, FLOORS[m]);
  const w = big ? 46 : fus ? 46 : 17; keyL.target.position.set(0, 0, fus ? 22 : -2); if (big) keyL.position.set(-34, 60, 48); else if (fus) keyL.position.set(-52, 62, 78); else keyL.position.set(-10, 21, 9); keyL.target.updateMatrixWorld(); Object.assign(keyL.shadow.camera, { left: -w, right: w, top: w, bottom: -w, near: 1, far: big || fus ? 190 : 60 }); keyL.shadow.camera.updateProjectionMatrix(); keyL.shadow.normalBias = big ? 0.12 : 0.05; camera.near = big || fus ? 0.6 : 0.2; camera.far = fus ? 2600 : 600; camera.updateProjectionMatrix();
  S.view = view || VIEWS[m][0][0]; buildViews(); slider(); place(0); snap = performance.now() + 600; go(S.view); changed();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  hit: [['cut', 'Cut open', 'Cut'], ['top', 'From outside', 'Top'], ['apart', 'Layers apart', 'Apart'], ['back', 'From below', 'Back']],
  cmp: [['cut', 'Cut open', 'Cut'], ['near', 'Middle', 'Near'], ['top', 'From above', 'Top']],
  fus: [['out', 'Outside', 'Out'], ['in', 'Inside', 'In'], ['near', 'Broken clips', 'Near'], ['side', 'From the side', 'Side']],
  air: [['spot', 'The spot', 'Spot'], ['all', 'Whole aircraft', 'All']],
  ndt: [['all', 'Panel', 'Panel'], ['near', 'Tool', 'Tool'], ['low', 'From the edge', 'Edge']],
  rep: [['all', 'Whole repair', 'All'], ['cut', 'Cross-section', 'Cut'], ['top', 'From above', 'Top']],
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
// t: Ziel, d: Richtung zur Kamera, w, h: Breite und Höhe, die ins Bild müssen
function camPose(id) {
  const P = (x, y, z, dx, dy, dz, w, h) => { fitW = w; fitH = h; const F = free(), tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; };
  return ({
    hit: { cut: () => P(0, 0, 0, 0.2, 0.3, 1, 14.4, 8.4), top: () => P(0, 0, -1.8, 0.3, 1.0, 1, 12.5, 7.5), apart: () => S.mat === 'sw' ? P(0, 0, -1, 0.3, 0.42, 1, 15, 8) : P(0, 3.2, -1.6, 0.42, 0.5, 1, 16, 13), back: () => P(0, -2, -1.8, 0.3, -0.75, 1, 12, 7.5) },
    cmp: { cut: () => P(0, -1.3, 0, 0.16, 0.26, 1, 25.5, 9), near: () => P(0, -1, 0, 0.1, 0.2, 1, 10, 6), top: () => P(0, -1, -2, 0.25, 1, 0.8, 21, 9) },
    fus: { out: () => P(2, 0, 3, -0.8, 0.3, 1, 33, 27), in: () => P(0, 0.2, -1.5, -0.42, 0.22, -1, 20, 17), near: () => P(2.6, 0.4, -1.2, -0.75, 0.3, -1, 8.6, 7.4), side: () => P(0, 0, 2.2, -1, 0.1, 0.16, 18, 18) },
    air: { spot: () => { const q = PLACE[S.cat], p = B.air.at[S.cat]; return P(p.x, p.y, p.z, ...q.d, q.w, q.h); }, all: () => P(0, 4.5, 2, 0.62, 0.23, 1, 74, 30) },
    ndt: { all: () => P(0, 0, S.me === 'heat' ? -2 : 0.4, 0.14, 0.8, 1, 32, S.me === 'heat' ? 28 : 20), near: () => P(clamp(S.px / 10, -9, 9), 0.6, clamp(-S.py / 10, -7, 7), 0.25, 0.7, 1, 13, 9), low: () => P(0, 0, 3, 0.1, 0.3, 1, 31, 12) },
    rep: { all: () => P(0, 0, -1.5, 0.26, 0.4, 1, 21, 11), cut: () => P(0, -0.6, 0, 0.05, 0.16, 1, 18.5, 6.5), top: () => P(0, 0, -3.6, 0.1, 1.5, 0.7, 20, 11) },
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
const at = (m, v) => () => S.mode === m && (!v.length || v.includes(S.view)), LV = V();
const L0 = (m, v, txt, sm, c, get, pr, cond) => { const a = at(m, v); return label(txt, sm, c, Array.isArray(get) ? (p => () => p)(V(...get)) : get, cond ? () => a() && cond() : a, pr); };
const hurt = () => S.ms > 2 && S.J > 6, cf = () => S.mat === 'cf', sw = () => S.mat === 'sw', E3 = () => R.delam(S.view === 'apart' ? 13 : 11, S.J, S.k).a / 10;
const LT0 = L0('hit', ['cut', 'top'], 'Wrench', '', KC.st, () => LV.copy(B.hit.tip), 2, () => B.hit.tip.y < 9); L0('hit', ['cut', 'top'], 'Dent', '', KC.dent, () => LV.set(0, sw() ? -B.hit.sw.u.uD.value : -B.hit.lam.userData.u.uDent.value * B.hit.tilt.scale.y, 0), 1, () => S.ms > 5.5 && S.J > 6);
L0('hit', ['cut', 'back', 'apart'], 'Delamination', 'layers torn apart', KC.del, () => LV.copy(B.hit.p(E3() * 0.62, S.view === 'apart' ? 14 : 11, S.view === 'apart' ? -0.1 : 0.05)), 1, () => cf() && hurt()); L0('hit', ['cut'], 'Cracks in the resin', '', KC.warn, () => LV.copy(B.hit.p(-E3() * 0.5, 4, 0.05)), 2, () => cf() && S.ms > 1 && S.J > 8); L0('hit', ['cut', 'back', 'apart'], 'Broken fibres', '', KC.fib, () => LV.copy(B.hit.p(0, 15, 0.05)), 1, () => cf() && S.ms > 2.6 && R.fibre(S.J, S.k) > 0.05); L0('hit', ['cut', 'top'], 'Paint', '', KC.st, () => LV.copy(B.hit.p(5.4, -0.5, -1)), 3); L0('hit', ['apart'], 'Outside', '', KC.st, () => LV.copy(B.hit.p(-6.2, -0.5, -2.5)), 2, cf); L0('hit', ['apart'], 'Inside', '', KC.st, () => LV.copy(B.hit.p(-6.2, 15, -0.2)), 2, cf);
L0('hit', ['cut', 'apart'], 'Layers', '', KC.cf, () => LV.copy(B.hit.p(-6, S.view === 'apart' ? 6 : 8, 0)), 2, cf); L0('hit', ['cut'], 'Aluminium', '', KC.al, [-5.6, -1, 0], 2, () => S.mat === 'al'); L0('hit', ['cut', 'apart', 'top'], 'Thin skin', '1 mm', KC.cf, () => LV.set(5.4, B.hit.sw.u.uUp.value, 0), 2, sw); L0('hit', ['cut', 'apart'], 'Honeycomb', '20 mm', KC.sw, [-5.4, -1.3, 0], 2, sw); L0('hit', ['cut', 'apart'], 'Crushed core', '', KC.del, () => LV.set(0, S.view === 'apart' ? -B.hit.sw.u.uCr.value - 0.1 : -B.hit.sw.u.uCr.value - 0.25, 0), 1, () => sw() && S.ms > 2 && S.J > 3); L0('hit', ['cut'], 'Gap', 'skin sprang back', KC.dent, () => LV.set(B.hit.sw.u.uR.value * 0.45, -B.hit.sw.u.uCr.value * 0.55, 0), 1, () => sw() && S.ms > 6 && S.J > 10);
const LP = L0('cmp', [], 'Load', '', KC.load, () => LV.copy(B.cmp.ar[1].position), 1, () => S.P > 1); L0('cmp', ['cut', 'near'], 'Damage from the blow', '', KC.del, [0.5, -1.1, 0.05], 1, () => S.dm !== 'none' && !S.broke && S.P < 90); L0('cmp', [], 'Layers buckle', '', KC.warn, () => LV.set(0, B.cmp.lam.userData.u.uBk.value * 0.9 - 0.1, 0), 1, () => !S.broke && B.cmp.lam.userData.u.uBk.value > 0.06); L0('cmp', [], 'Broken', '', KC.bad, [0, 0.9, 0], 1, () => S.broke); L0('cmp', ['cut', 'top'], 'Jaw', '', KC.st, [8.8, 1.2, 0], 3);
const FU = (x, s, d) => { const q = onArc(s / FR0, d); return LV.set(x, q[0], q[1] - bgJ(x, s)); }, bgJ = (x, s) => B.fus.u.uB.value * Math.exp(-x * x / 62 - s * s / 26), late = () => S.t > 2.6;
L0('fus', ['out', 'side'], 'Rubber bumper', '', KC.st, () => LV.copy(B.fus.L.position).add(V(-4, 0.8, 0.8)), 1, () => S.rub && B.fus.L.position.z < 12); L0('fus', ['out', 'side'], 'Steel edge', '', KC.st, () => LV.copy(B.fus.L.position).add(V(-4, 0.4, 0.6)), 1, () => !S.rub && B.fus.L.position.z < 12); L0('fus', ['out', 'side'], 'Belt loader', '3 tonnes', KC.warn, () => LV.copy(B.fus.L.position).add(V(-5.4, -1.2, 10)), 2, () => B.fus.L.position.z < 6); L0('fus', ['out'], 'Skin', 'carbon, painted', KC.st, () => FU(-9.5, 8, 0), 3); L0('fus', ['out'], 'Rubber marks', 'nothing else', KC.dent, () => FU(-2, 0.2, 0), 1, () => S.rub && S.t > 4 && B.fus.c.skin < 0.05); L0('fus', ['out'], 'Torn skin', '', KC.bad, () => FU(1, 0.3, 0), 1, () => S.t > 4 && B.fus.c.skin > 0.1);
L0('fus', ['in', 'near', 'side'], 'Broken clip', '', KC.bad, () => FU(FX[1], 1, 0.7), 1, () => S.t > 2.1 && B.fus.c.tie > 0.15); L0('fus', ['in', 'near'], 'Broken frame', '', KC.bad, () => FU(FX[2], 2.85, 2.2), 1, () => late() && B.fus.c.frame > 0.15); L0('fus', ['in', 'near'], 'Frame', '', KC.st, () => FU(FX[S.view === 'in' ? 0 : 2], S.view === 'in' ? 7 : -1, 2.3), 2); L0('fus', ['in'], 'Stringer', '', KC.cf, () => FU(9.5, SAy(), 0.4), 2); L0('fus', ['in', 'near'], 'Clip', 'holds frame to skin', KC.sw, () => FU(FX[S.view === 'in' ? 0 : 2], S.view === 'in' ? -5 : -3, 0.8), 2, () => S.view === 'in' || !late()); L0('fus', ['in'], 'Stringer torn off', '', KC.del, () => FU(3, 0, 0.3), 2, () => late() && B.fus.c.str > 0.2); const SAy = () => -4;
const PL5 = [1, 2, 3, 4, 5].map(k => L0('air', [], PLACE[k].n, PLACE[k].s, { 1: KC.ok, 2: KC.dent, 3: KC.warn, 4: KC.del, 5: KC.bad }[k], () => B.air.at[k], 1, () => S.view === 'all' || S.cat === k)); L0('air', ['spot'], 'Belt loader', '', KC.warn, () => LV.copy(B.air.lo.position).add(V(0, 1.8, 5)), 2, () => S.cat === 5);
const TOOLN = { eye: 'Lamp', tap: 'Light hammer', go: 'Ramp tool', us: 'Probe', heat: 'Infrared camera' }, LTL = L0('ndt', [], 'Tool', '', KC.us, () => S.me === 'heat' ? LV.set(0, 9.6, -13) : LV.copy(B.ndt.pos).add(V(0, { us: 2.4, go: 4.4, tap: 2, eye: 1.8 }[S.me], 0)), 2); R.SP.forEach(s => L0('ndt', [], s.n, 'at ' + (s.id === 'bvid' ? 'several depths' : f1(s.d) + ' mm'), KC.del, [s.x / 10, -s.d * 0.4, -s.y / 10 + s.r / 14], 1, () => S.see)); R.SP.forEach(s => L0('ndt', [], 'Found', '', KC.load, [s.x / 10 + s.r / 10, 0.1, -s.y / 10 - s.r / 12], 1, () => !S.see && foundNow().includes(s))); L0('ndt', ['low'], 'Early echo', 'sound comes back here', KC.us, () => LV.copy(B.ndt.pos).add(V(0, -R.depthAt(S.px, S.py) * 0.5, 0)), 1, () => S.me === 'us' && R.depthAt(S.px, S.py) < R.TH);
const rb = () => S.how === 'bond'; L0('rep', [], 'Damaged zone', '', KC.del, [0.9, -1, 0.05], 1, () => S.st < 0.5); L0('rep', [], 'Hole', '', KC.st, [0, -1, 0], 1, () => S.st >= 0.98 && S.st < 2.2 || !rb() && S.st >= 0.98 && S.st < 2.9); L0('rep', [], 'Heat lamp', 'drives out water', KC.heat, [0, 4.4, -2], 1, () => S.st > 1.05 && S.st < 2.05); L0('rep', [], 'Slope', '', KC.warn, () => LV.set(R.ringR(4, S.sc) / 20 + 0.1, -0.55, 0), 1, () => rb() && S.st > 2.7 && S.st < 4.05); L0('rep', [], 'New layers', '', KC.new, [0, -1.2, 0.05], 1, () => rb() && S.st > 3.3); L0('rep', [], 'Glue film', '', KC.film, () => LV.set(-R.ringR(8, S.sc) / 20, -1.05, 0.05), 2, () => rb() && S.st > 3.6 && S.st < 5.6); L0('rep', [], 'Vacuum bag', '', '#8aa83a', [-5.5, 0.4, -3.5], 1, () => rb() && S.st > 4.05 && S.st < 5.3); L0('rep', [], 'Heater mat', '', KC.heat, () => LV.set(3, 0.25, 0), 1, () => rb() && S.st > 4.05 && S.st < 5.3); L0('rep', [], 'New paint', '', KC.st, () => LV.set(R.ringR(0, S.sc) / 40, 0.05, -1.5), 2, () => rb() && S.st > 5.7); L0('rep', [], 'Titanium plate', '', KC.st, () => LV.set(-2.2, 0.5 + 1.6 * (1 - smooth(S.st, 2.9, 3.8)), -1.4), 1, () => !rb() && S.st > 3); L0('rep', [], 'Bolts', '', KC.dent, () => LV.set(4.6, 0.6 + 1.6 * (1 - smooth(S.st, 2.9, 3.8)), 0), 1, () => !rb() && S.st > 3); L0('rep', [], 'Old layers', '', KC.st, [-8.4, -1.2, 0], 3);

/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const MN = { cf: 'carbon', al: 'aluminium', sw: 'honeycomb' }, dentNow = () => S.mat === 'al' ? R.alDent(S.J, S.k) : S.mat === 'sw' ? R.swDent(S.J, S.k) : R.cfDent(S.J, S.k) * (S.day ? R.relax(24) : 1), inNow = () => S.mat === 'al' ? 0 : S.mat === 'sw' ? 2 * R.swR(S.J, S.k) : R.dia(R.cfArea(S.J, S.k));
const allRep = () => S.st >= (S.how === 'bond' ? 5.9 : 3.9), stepI = () => clamp(Math.floor(S.st + 0.02), 0, S.how === 'bond' ? 6 : 4);
function hudHtml() {
  const m = S.mode;
  if (m === 'hit') { const h = S.ms > 5; return row('Energy', fmt(S.J) + ' J') + row({ tool: 'Falls from', hail: 'Arrives with', stone: 'Arrives with' }[S.k], S.k === 'tool' ? f1(R.height('tool', S.J)) + ' m' : fmt(R.speed(S.k, S.J)) + ' m/s') + row('Dent outside', h ? mm(dentNow()) : '…') + row(S.mat === 'sw' ? 'Crushed inside' : 'Torn inside', h ? inNow() < 1 ? 'none' : fmt(inNow()) + ' mm wide' : '…', h && inNow() > 1) + row('An inspector', h ? dentNow() >= R.BVID ? 'will see it' : dentNow() < 0.02 && inNow() < 1 ? 'sees nothing' : 'may miss it' : '…', h && dentNow() < R.BVID && inNow() > 1); }
  if (m === 'cmp') { const A = R.DMG[S.dm].A, r = R.res(A); return row('Load', pct(S.P)) + row('Breaks at', pct(r), r < R.UL) + row('Limit load', '100 %') + row('Ultimate load', '150 %') + row('Damage inside', A ? fmt(R.dia(A)) + ' mm wide' : 'none', A > 0); }
  if (m === 'fus') { const c = B.fus.c, d = S.t > 2.7, w = x => x < 0.05 ? 'whole' : x < 0.5 ? 'cracked' : 'broken'; return row('Speed', f1(S.v) + ' km/h') + row('Energy', fmt(c.E) + ' J') + row('Skin outside', d ? c.skin < 0.05 ? 'looks fine' : 'torn' : '…', d && c.skin >= 0.05) + row('Clips', d ? w(c.tie) : '…', d && c.tie >= 0.05) + row('Frames', d ? w(c.frame) : '…', d && c.frame >= 0.05) + row('Stringers', d ? c.str < 0.05 ? 'whole' : 'torn off' : '…', d && c.str >= 0.05); }
  if (m === 'air') { const c = R.CAT[S.cat]; return row('Category', S.cat) + row('Must still carry', { 1: 'ultimate load', 2: 'over limit load', 3: 'about limit load', 4: 'a careful flight', 5: 'no rule' }[S.cat], S.cat > 3) + row('Found by', c.who) + row('How long', c.when, S.cat === 5); }
  if (m === 'ndt') { const d = R.depthAt(S.px, S.py), b = d < R.TH; if (S.me === 'heat') return row('Method', 'infrared') + row('After the flash', S.u < 4 ? 'not yet' : f1((S.u - 4) / 100 * 6) + ' s') + row('Found', foundNow().length + ' of 3'); return row('Method', TOOLN[S.me].toLowerCase()) + (S.me === 'us' ? row('Echo after', f2(R.tof(d)) + ' µs', b) + row('Depth', mm(d), b) : S.me === 'tap' ? row('Sound', b && R.FIND.tap[R.hitAt(S.px, S.py).id] ? 'dull' : 'clear', b && R.FIND.tap[R.hitAt(S.px, S.py).id]) : S.me === 'go' ? row('Display', b ? 'BAD' : 'GOOD', b) : row('Seen', 'nothing sure')) + row('Searched', pct(S.u)) + row('Found', foundNow().length + ' of 3'); }
  if (S.how === 'bolt') return row('Step', S.st < 1 ? 'cutting' : S.st < 3 ? 'drilling' : S.st < 3.9 ? 'fitting plates' : 'done') + row('Plates', 'titanium') + row('Bolts', '3 rows around') + row('Extra weight', 'more') + row('Surface', 'not smooth');
  const c = R.cure(B.rep.cureT()); return row('Step', R.STEP[stepI()][0].toLowerCase()) + row('Slope', '1 : ' + S.sc) + row('Width of the repair', fmt(2 * R.ringR(0, S.sc)) + ' mm') + row('Layers', Math.round(clamp((S.st - 3) / 0.95, 0, 1) * 32) + ' of 32') + row('Strength', S.st > 5 ? pct(R.bond(S.sc)) : 'not yet', S.st > 5 && R.bond(S.sc) < R.UL) + (S.st > 4 && S.st < 5 ? row('Temperature', fmt(c) + ' °C') : '');
}
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function line(g, n, X, Y, c, w, dash) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; i ? g.lineTo(X(u), Y(u)) : g.moveTo(X(u), Y(u)); } g.stroke(); g.setLineDash([]); }
const dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
// Achsen: senkrecht min…max (ys Marken), waagrecht xs: [[Anteil, Text], …]
function axes(cvs, small, min, max, ys, xs, unit, fy) {
  const q = chartBase(cvs), { g, W, H, muted, grid } = q, L = small ? 64 : 56, Rr = 16, top = small ? 14 : 40, bot = H - 34; q.X = u => L + u * (W - L - Rr); q.Y = v => bot - clamp((v - min) / (max - min), -0.02, 1.02) * (bot - top); q.top = top; q.bot = bot;
  g.font = `500 ${small ? 20 : 17}px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; ys.forEach((v, i) => { if (small && ys.length > 4 && i % 2) return; g.beginPath(); g.moveTo(L, q.Y(v)); g.lineTo(W - Rr, q.Y(v)); g.stroke(); g.fillText((fy || fmt)(v), L - 6, q.Y(v) + 6); }); g.textAlign = 'left'; if (!small) g.fillText(unit, 6, 18); g.textAlign = 'center'; for (const [u, t] of xs) g.fillText(t, clamp(q.X(u), L + g.measureText(t).width / 2, W - g.measureText(t).width / 2 - 4), bot + (small ? 26 : 24)); return q;
}
const txt = (g, s, x, y, c, a, z) => { g.font = `600 ${z || 17}px ${FONT}`; g.fillStyle = c; g.textAlign = a || 'left'; g.fillText(s, x, y); }, hl = (q, v, c, t, small) => { const g = q.g; line(g, 1, q.X, () => q.Y(v), c, 2, [7, 6]); txt(g, t, q.X(0.99), q.Y(v) - 7, c, 'right', small ? 19 : 16); };
/* Was man aussen sieht und was innen ist, über der Energie: oben Delle, unten Breite innen, in mm */
function drawSee(cvs, small) {
  const N = S.mat, mx = 60, d = J => N === 'al' ? R.alDent(J, S.k) : N === 'sw' ? R.swDent(J, S.k) : R.cfDent(J, S.k), w = J => N === 'al' ? 0 : N === 'sw' ? 2 * R.swR(J, S.k) : R.dia(R.cfArea(J, S.k)), q = axes(cvs, small, 0, 60, [0, 20, 40, 60], small ? [[0, '0'], [1, '60 J']] : [[0, '0'], [1 / 3, '20'], [2 / 3, '40'], [1, '60 joules']], 'Width of the damage inside, and depth of the dent, in mm'), g = q.g;
  line(g, 60, q.X, u => q.Y(w(u * mx)), KC.del, small ? 6 : 5); line(g, 60, q.X, u => q.Y(d(u * mx)), KC.dent, small ? 6 : 5); const u = S.J / mx; dot(g, q.X(u), q.Y(w(S.J)), KC.del, small ? 11 : 9); dot(g, q.X(u), q.Y(d(S.J)), KC.dent, small ? 11 : 9); txt(g, N === 'al' ? 'no layers inside' : 'inside', q.X(0.03), q.Y(N === 'al' ? 16 : 44), KC.del, 'left', small ? 20 : 17); txt(g, 'dent', q.X(0.03), q.Y(N === 'al' ? 9 : 5), KC.dent, 'left', small ? 20 : 17);
}
/* Festigkeit über der Breite des Schadens */
function drawRes(cvs, small) {
  const q = axes(cvs, small, 0, 280, [0, 100, 200], small ? [[0, '0'], [1, '90 mm']] : [[0, '0'], [1 / 3, '30'], [2 / 3, '60'], [1, '90 mm wide']], 'Load at which the plate breaks, % of limit load'), g = q.g, A = D => Math.PI * D * D / 4; g.fillStyle = 'rgba(31,168,102,.13)'; g.fillRect(q.X(0), q.Y(280), q.X(1) - q.X(0), q.Y(150) - q.Y(280)); g.fillStyle = 'rgba(232,160,19,.13)'; g.fillRect(q.X(0), q.Y(150), q.X(1) - q.X(0), q.Y(100) - q.Y(150)); g.fillStyle = 'rgba(220,51,64,.12)'; g.fillRect(q.X(0), q.Y(100), q.X(1) - q.X(0), q.bot - q.Y(100)); hl(q, 150, KC.ok, 'ultimate load', small); hl(q, 100, KC.bad, 'limit load', small);
  line(g, 90, q.X, u => q.Y(R.res(A(u * 90))), KC.cf, small ? 6 : 5); const D = R.dia(R.DMG[S.dm].A), x = q.X(D / 90); g.strokeStyle = KC.load; g.lineWidth = small ? 7 : 6; g.beginPath(); g.moveTo(x, q.bot); g.lineTo(x, q.Y(Math.min(S.P, R.res(A(D))))); g.stroke(); dot(g, x, q.Y(R.res(A(D))), KC.cf, small ? 11 : 9);
}
function drawGrow(cvs, small) {
  const q = axes(cvs, small, 0, 100, [0, 50, 100], small ? [[0, '0'], [1, '60,000']] : [[0, '0'], [1 / 3, '20,000'], [2 / 3, '40,000'], [1, '60,000 flights']], 'Size of the damage, mm'), g = q.g; line(g, 100, q.X, u => q.Y(Math.min(103, R.metal(u * R.NF))), KC.al, small ? 6 : 5); line(g, 1, q.X, () => q.Y(R.compG()), KC.del, small ? 6 : 5); txt(g, 'carbon: stands still', q.X(0.03), q.Y(R.compG()) - 12, KC.del, 'left', small ? 20 : 17); txt(g, 'metal: grows', q.X(0.95), q.Y(12), KC.al, 'right', small ? 20 : 17); for (const v of [0.36, 0.7]) { g.strokeStyle = KC.bad; g.lineWidth = 2; g.setLineDash([4, 5]); g.beginPath(); g.moveTo(q.X(v), q.bot); g.lineTo(q.X(v), q.top + 20); g.stroke(); g.setLineDash([]); }
}
/* Welche Teile bei welcher Geschwindigkeit brechen */
function drawParts(cvs, small) {
  const q = chartBase(cvs), g = q.g, W = cvs.width, H = cvs.height, L = small ? 118 : 132, top = small ? 12 : 40, bot = H - 34, rows = [['Clips', 'tie'], ['Frames', 'frame'], ['Stringers', 'str'], ['Skin outside', 'skin']], h = (bot - top) / 4, X = v => L + (v - 1) / 7 * (W - L - 16); if (!small) txt(g, 'What breaks at which speed', 6, 18, q.muted, 'left', 17);
  rows.forEach(([n, k], i) => { const y = top + i * h; txt(g, small ? n.split(' ')[0] : n, L - 10, y + h * 0.6, q.ink, 'right', small ? 20 : 17); for (let j = 0; j < 70; j++) { const v = 1 + j / 10, c = R.crash(v, S.rub)[k]; g.globalAlpha = 0.14 + 0.86 * c; g.fillStyle = c > 0.03 ? KC.bad : KC.ok; g.fillRect(X(v), y + h * 0.18, (W - L - 16) / 70 + 0.6, h * 0.62); } g.globalAlpha = 1; });
  g.strokeStyle = q.ink; g.lineWidth = small ? 5 : 4; g.beginPath(); g.moveTo(X(S.v), top); g.lineTo(X(S.v), bot); g.stroke(); g.font = `500 ${small ? 20 : 17}px ${FONT}`; g.fillStyle = q.muted; g.textAlign = 'center'; for (const v of small ? [1, 4, 8] : [1, 2, 3, 4, 5, 6, 7, 8]) g.fillText(v === 8 ? '8 km/h' : String(v), Math.min(X(v), W - 34), H - 9);
}
/* Kategorien: verlangte Last gegen die Grösse des Schadens */
function drawCats(cvs, small) {
  const q = axes(cvs, small, 0, 180, [0, 50, 100, 150], [], 'Load the structure must still carry, %'), g = q.g; hl(q, 150, KC.ok, small ? 'ultimate' : 'ultimate load', small); hl(q, 100, KC.bad, small ? 'limit' : 'limit load', small); [1, 2, 3, 4, 5].forEach((k, i) => { const x = q.X((i + 0.14) / 5), w = q.X(0.72 / 5) - q.X(0), v = R.CAT[k].load; g.globalAlpha = k === S.cat ? 1 : 0.35; g.fillStyle = { 1: KC.ok, 2: KC.dent, 3: KC.warn, 4: KC.del, 5: KC.bad }[k]; if (v) g.fillRect(x, q.Y(v), w, q.bot - q.Y(v)); g.globalAlpha = 1; if (!v) txt(g, '?', x + w / 2, q.Y(20), KC.bad, 'center', 46); g.font = `600 ${small ? 21 : 18}px ${FONT}`; g.fillStyle = k === S.cat ? q.ink : q.muted; g.textAlign = 'center'; g.fillText(String(k), x + w / 2, q.bot + 25); });
}
/* Echo auf dem Bildschirm */
function drawEcho(cvs, small) {
  if (S.me === 'heat' || S.me === 'eye' || S.me === 'go') return drawFind(cvs, small);
  const q = chartBase(cvs), g = q.g, W = cvs.width, H = cvs.height; g.fillStyle = '#07130f'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(90,200,140,.2)'; g.lineWidth = 1; for (let i = 1; i < 10; i++) { g.beginPath(); g.moveTo(i * W / 10, 0); g.lineTo(i * W / 10, H); g.stroke(); } for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(0, i * H / 5); g.lineTo(W, i * H / 5); g.stroke(); }
  const s = R.hitAt(S.px, S.py), d = R.depthAt(S.px, S.py), z = small ? 20 : 18; g.strokeStyle = '#4dffa0'; g.lineWidth = small ? 4 : 3; g.beginPath();
  if (S.me === 'tap') { const dull = s && R.FIND.tap[s.id]; for (let i = 0; i <= 400; i++) { const t = i / 400, v = dull ? Math.exp(-t * 9) * Math.sin(t * 38) * 0.95 : Math.exp(-t * 2.2) * Math.sin(t * 190) * 0.62; g[i ? 'lineTo' : 'moveTo'](t * W, H * 0.52 - v * H * 0.38); } g.stroke(); txt(g, dull ? 'dull, short' : 'clear, rings on', W - 14, 28, dull ? '#ff8a7a' : '#a9f5cc', 'right', z); return; }
  const X = mmv => W * (0.1 + 0.7 * mmv / 4), pk = (x, a, x0, w) => a * Math.exp(-Math.pow((x - x0) / w, 2)); for (let x = 0; x <= W; x += 2) { let v = pk(x, 0.92, X(0), W * 0.012) + (s ? pk(x, 0.72, X(d), W * 0.014) + (2 * d < 4.6 ? pk(x, 0.3, X(2 * d), W * 0.014) : 0) + pk(x, 0.05, X(4), W * 0.014) : pk(x, 0.72, X(4), W * 0.014)); v += 0.012 * Math.sin(x * 0.9) * Math.sin(x * 0.23 + UT.value * 6); g[x ? 'lineTo' : 'moveTo'](x, H * 0.84 - v * H * 0.68); } g.stroke(); txt(g, 'front', X(0), H - 12, '#a9f5cc', 'center', z); txt(g, 'back', X(4), H - 12, '#a9f5cc', 'center', z); if (s) txt(g, 'damage, ' + f1(d) + ' mm', Math.max(X(d), W * 0.36), 28, '#ffb06a', 'center', z);
}
function drawFind(cvs, small) {
  const q = chartBase(cvs), g = q.g, W = cvs.width, H = cvs.height, K = [['eye', 'Lamp'], ['tap', 'Tap test'], ['go', 'Yes or no'], ['us', 'Ultrasound'], ['heat', 'Infrared']], L = W * 0.27, w = (W - L) / 3, h0 = small ? 34 : 50, h = (H - h0 - 6) / 5; [['near', 'shallow'], ['bvid', 'dropped tool'], ['deep', 'deep']].forEach(([, n], i) => txt(g, n, L + (i + 0.5) * w, h0 - 12, q.muted, 'center', small ? 19 : 17)); K.forEach(([k, n], j) => { const y = h0 + j * h; if (k === S.me) { g.fillStyle = q.grid; g.fillRect(0, y, W, h); } txt(g, n, 10, y + h * 0.65, q.ink, 'left', small ? 20 : 18); ['near', 'bvid', 'deep'].forEach((d, i) => { const ok = R.FIND[k][d]; g.fillStyle = ok ? KC.ok : KC.bad; g.beginPath(); g.arc(L + (i + 0.5) * w, y + h * 0.5, h * 0.27, 0, TAU); g.fill(); txt(g, ok ? '✓' : '×', L + (i + 0.5) * w, y + h * 0.5 + h * 0.17, '#fff', 'center', h * 0.42); }); });
}
function drawCure(cvs, small) {
  const q = axes(cvs, small, 0, 200, [0, 50, 100, 150, 200], small ? [[0, '0'], [1, '5.5 h']] : [[0, '0'], [60 / 330, '1'], [120 / 330, '2'], [180 / 330, '3'], [240 / 330, '4'], [1, '5.5 hours']], 'Temperature under the heater mat, °C'), g = q.g, t = B.rep ? B.rep.cureT() : 0; line(g, 165, q.X, u => q.Y(R.cure(u * 330)), KC.heat, small ? 6 : 5); dot(g, q.X(t / 330), q.Y(R.cure(t)), KC.heat, small ? 11 : 9); if (!small) { txt(g, 'resin flows', q.X(0.13), q.Y(94), q.muted, 'left', 16); txt(g, 'resin hardens', q.X(0.45), q.Y(185), q.muted, 'left', 16); }
}
function drawSlope(cvs, small) {
  const q = axes(cvs, small, 0, 280, [0, 100, 200], small ? [[0, '1 : 5'], [1, '1 : 40']] : [[0, '1 : 5'], [5 / 35, '1 : 10'], [15 / 35, '1 : 20'], [25 / 35, '1 : 30'], [1, '1 : 40']], 'Strength of the glued repair, % of limit load'), g = q.g; hl(q, 150, KC.ok, 'ultimate load', small); hl(q, 100, KC.bad, 'limit load', small); line(g, 70, q.X, u => q.Y(R.bond(5 + 35 * u)), KC.cf, small ? 6 : 5); dot(g, q.X((S.sc - 5) / 35), q.Y(R.bond(S.sc)), KC.cf, small ? 11 : 9);
}
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
function outs() {
  const m = S.mode; let h = '';
  if (m === 'hit') { const d = dentNow(), w = inNow(); h = S.ms < 0 ? 'The plate is still whole.' : S.ms < 5 ? 'The blow lasts only a few milliseconds.' : S.mat === 'al' ? S.J < 1 ? 'No damage.' : `The dent is <b>${mm(d)}</b> deep and stays. ${good('Everybody can see it.')}` : w < 1 ? good('No damage.') + ' The plate has sprung back.' : `Outside: a dent of <b>${mm(d)}</b>. Inside: <b>${fmt(w)} mm</b> ${S.mat === 'sw' ? 'of crushed core' : 'of torn layers'}. ` + (d < R.BVID ? bad('Easy to miss.') : 'The dent can be seen, but it looks harmless.'); }
  else if (m === 'cmp') { const r = R.res(R.DMG[S.dm].A); h = S.broke ? bad('Broken') + ` at ${pct(r)} of limit load.` : R.buckle(S.P, R.DMG[S.dm].A) > 0.05 ? 'The loose layers <b>bulge out</b>. The load moves to the whole layers beside them.' : `This plate will break at <b>${pct(r)}</b>.`; h += ' ' + (r >= R.UL ? good('More than ultimate load.') : r >= R.LL ? 'Less than ultimate load, so it must be <b>found and repaired</b>.' : bad('Less than limit load.')); }
  else if (m === 'fus') { const c = B.fus.c; h = S.t < 1.5 ? 'The loader rolls closer.' : S.t < 2.6 ? 'The skin gives way and pushes the frames in.' : c.tie < 0.05 && c.skin < 0.05 ? good('Nothing is broken.') : c.skin < 0.05 ? bad('Clips' + (c.frame > 0.05 ? ' and frames' : '') + ' are broken.') + ' From outside the skin <b>looks fine</b>.' : bad('The skin is torn.') + ' Now everybody can see it.'; }
  else if (m === 'air') h = { 1: 'So small that nobody has to find it. The design still carries <b>ultimate load</b> with it, for its whole life.', 2: 'An inspector finds it at the next planned check. Until then the structure carries <b>more than limit load</b>.', 3: 'Everybody at the ramp can see it, <b>without special training</b>, within a few flights.', 4: 'The crew <b>knows</b> that something happened: a bird, a burst tyre, severe hail. The flight is finished with care.', 5: bad('No design case covers this.') + ' Only a person who <b>reports it</b> can keep the aircraft on the ground.' }[S.cat];
  else if (m === 'ndt') { const n = foundNow().length, s = R.hitAt(S.px, S.py); h = S.me === 'eye' ? 'The light shows no clear mark. A dent of 0.29 mm is just under the limit.' : S.me === 'tap' ? s && R.FIND.tap[s.id] ? bad('Dull.') + ' Loose layers just under the paint.' : s ? 'It sounds <b>clear</b>, but there is damage here. It is too deep for the hammer.' : 'A clear ring.' : S.me === 'go' ? s ? bad('BAD.') + ' The aircraft stays, a specialist must come.' : 'GOOD. No early echo at this point.' : S.me === 'us' ? s ? bad('The echo comes back early') + `, from ${mm(R.depthAt(S.px, S.py))}.` : 'The echo comes from the back of the plate, 4 mm deep.' : S.u < 4 ? 'The lamps are ready.' : 'Heat cannot pass the gap, so the paint above it stays <b>warm</b> for longer.'; h += ` Found: <b>${n} of 3</b>.`; }
  else h = S.how === 'bolt' ? S.st < 2.9 ? 'The damage is cut out and holes are drilled.' : 'Two plates carry the load around the hole. Quick and <b>easy to inspect</b>, but heavy.' : R.STEP[stepI()][1] + (S.st > 2.6 ? ` Slope 1 : ${S.sc}, ${fmt(2 * R.ringR(0, S.sc))} mm wide.` : '') + (S.st > 5 && R.bond(S.sc) < R.UL ? ' ' + bad('Too steep: the glue peels.') : '');
  setHtml($('#' + CVB[m] + 'Txt'), h);
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode;
  if (m === 'hit') c = S.ms < 5.5 ? null : S.mat === 'al' ? S.J > 2 ? ['green', 'Outside', 'Dent, easy to see'] : null : inNow() < 1 ? ['green', 'Plate', 'No damage'] : dentNow() < R.BVID ? ['red', 'Inside', 'Hidden damage'] : ['amber', 'Outside', 'Only a small mark'];
  else if (m === 'cmp') c = S.broke ? ['red', 'Plate', 'Plate broken'] : S.P >= 150 ? ['green', 'Plate', 'Holds ultimate load'] : S.P >= 100 ? ['green', 'Plate', 'Holds limit load'] : null;
  else if (m === 'fus') { const k = B.fus.c, o = S.view === 'out' || S.view === 'side'; c = S.t < 3 ? null : k.skin > 0.05 ? ['red', 'Outside', 'Skin torn'] : k.tie > 0.05 ? o ? ['amber', 'Outside', 'Skin looks fine'] : ['red', 'Inside', k.frame > 0.05 ? 'Clips and frames broken' : 'Clips broken'] : ['green', 'Fuselage', 'No damage']; }
  else if (m === 'air') c = [{ 1: 'green', 2: 'blue', 3: 'amber', 4: 'amber', 5: 'red' }[S.cat], 'Category', S.cat + ' · ' + R.CAT[S.cat].n];
  else if (m === 'ndt') { const s = R.hitAt(S.px, S.py), f = S.me !== 'heat' && S.me !== 'eye' && s && R.FIND[S.me][s.id]; c = f ? ['red', 'Signal', { tap: 'Dull sound', go: 'Bad', us: 'Early echo' }[S.me]] : S.u >= 99.9 ? [foundNow().length === 3 ? 'green' : 'amber', 'Result', 'Found ' + foundNow().length + ' of 3'] : null; }
  else c = allRep() ? S.how === 'bond' && R.bond(S.sc) < R.UL ? ['red', 'Repair', 'Repair too weak'] : ['green', 'Repair', 'Repair done'] : null;
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
function reset() { Object.assign(S, { ch: '', ms: -4, go: true, J: 35, k: 'tool', mat: 'cf', true: false, day: false, P: 0, cgo: false, dm: 'bvid', broke: false, t: 0, tgo: true, v: 3, rub: true, xr: false, u: 0, ugo: true, me: 'us', see: false, px: 0, py: 0, free: false, st: 0, sgo: false, sc: 30, how: 'bond', cat: 1 }); stT = null; }
const NUM = { ms: 'hit', J: 'hit', P: 'cmp', t: 'fus', v: 'fus', u: 'ndt', st: 'rep', sc: 'rep', cat: 'air' }, FLAG = { true: 'hit', day: 'hit', rub: 'fus', xr: 'fus', see: 'ndt', snd: 'ndt' }, WORD = { k: 'hit', mat: 'hit', dm: 'cmp', me: 'ndt', how: 'rep' }, CHS = { see: 'hit', res: 'cmp', grow: 'cmp', parts: 'fus', cats: 'air', echo: 'ndt', find: 'ndt', cure: 'rep', slope: 'rep' };
const drop = () => { S.ms = -4; S.go = true; S.day = false; if (S.view === 'apart' || S.view === 'back') { S.ms = 0.2; } }, ram = () => { S.t = 0; S.tgo = true; }, scan = () => { S.u = 0; S.ugo = true; S.free = false; }; let stT = null;
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = m => { if (S.mode !== m) act('mode:' + m); };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (S.mode === 'fus' && v !== S.view && S.t > 4.5) S.t = 6; S.view = v; go(v); changed(); syncUi(); return; }
  S.play = true;
  if (k === 'mode') { if (S.mode !== v) { reset(); setMode(v); } }
  else if (NUM[k]) { to(NUM[k]); S[k] = +v; if (k === 'ms') S.go = false; if (k === 'J') { S.ms = Math.max(S.ms, 0) > 5 && !S.go ? 16 : -4; if (S.ms < 0) drop(); } if (k === 'P') { S.cgo = false; S.broke = S.P >= R.res(R.DMG[S.dm].A); } if (k === 't') S.tgo = false; if (k === 'v') ram(); if (k === 'u') { S.ugo = false; S.free = false; } if (k === 'st') { S.sgo = false; stT = null; } if (k === 'sc' && S.st < 3) S.st = 3; if (k === 'cat') go(S.view === 'all' ? 'all' : 'spot'); }
  else if (FLAG[k]) { to(FLAG[k]); S[k] = v === '1'; if (k === 'day' && S.ms < 12) { S.ms = 16; S.go = false; } if (k === 'rub') ram(); }
  else if (WORD[k]) { to(WORD[k]); S[k] = v; if (k === 'k' || k === 'mat') drop(); if (k === 'dm') { S.P = 0; S.broke = false; S.cgo = false; } if (k === 'me') { const z = S.view; scan(); if (z !== 'near') go(z); } if (k === 'how') { S.st = 0; stT = v === 'bolt' ? 4 : 6; S.sgo = true; } }
  else if (k === 'go') { to('hit'); drop(); } else if (k === 'press') { to('cmp'); S.P = 0; S.broke = false; S.cgo = true; } else if (k === 'ram') { to('fus'); ram(); } else if (k === 'scan') { to('ndt'); scan(); }
  else if (k === 'spot') { to('ndt'); const s = R.SP.find(x => x.id === v), a = v === 'none' ? [-45, -5] : [s.x, s.y]; S.px = a[0]; S.py = a[1]; S.free = true; S.ugo = false; if (S.view === 'near') go('near'); }
  else if (k === 'step') { to('rep'); const n = +v; S.st = Math.max(0, Math.min(S.st, n - 1)); if (S.st < n - 1) S.st = n - 1; stT = n; S.sgo = true; if (n === 0) { S.st = 0; S.sgo = false; stT = null; } }
  else if (k === 'ch') { to(CHS[v]); S.ch = v; }
  slider(); changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view' || k === 'mode' || WORD[k]) return S[k] === v; if (k === 'ms' || k === 't' || k === 'st') return Math.abs(S[k] - v) < 0.051 && !{ ms: S.go, t: S.tgo, st: S.sgo }[k]; if (NUM[k]) return S[k] === +v; if (FLAG[k]) return S[k] === (v === '1'); if (k === 'ch') return chart() === v;
  if (k === 'go') return S.mode === 'hit' && S.go; if (k === 'press') return S.cgo; if (k === 'ram') return S.mode === 'fus' && S.tgo; if (k === 'scan') return S.mode === 'ndt' && S.ugo; if (k === 'spot') { if (!S.free) return false; const s = R.hitAt(S.px, S.py); return v === (s ? s.id : 'none'); } if (k === 'step') return S.mode === 'rep' && (stT === +v || !S.sgo && Math.abs(S.st - v) < 0.02); return false;
}
const bindActs = r => r.querySelectorAll('[data-act]').forEach(b => { if (!b._b) { b._b = 1; b.addEventListener('click', () => act(b.dataset.act)); } });
$('#steps').innerHTML = R.STEP.map(([n, d], i) => `<button type="button" class="ev" data-act="step:${i}"><span>${i + 1}</span><b>${n}</b><small>${d}</small></button>`).join(''); bindActs(document);
/* Der Regler im Bild gehört zum Teil: Zeit, Last, Weg oder Schritt */
const mul = f => ({ to: x => x * f, from: x => x / f }), FM = { ms: n => f1(Math.abs(n) < 0.05 ? 0 : n) + ' ms', P: pct, t: n => f1(n) + ' s', u: pct, st: n => 'Step ' + (Math.floor(n + 0.02) + 1), cat: n => 'No. ' + n, J: n => fmt(n) + ' J', v: n => f1(n) + ' km/h', sc: n => '1 : ' + n };
const SLI = { hit: ['ms', 'Time', -40, 160, mul(10), 'go'], cmp: ['P', 'Load', 0, 270, mul(1), 'cgo'], fus: ['t', 'Time', 0, 6, mul(1), 'tgo'], ndt: ['u', 'Searched', 0, 1000, mul(10), 'ugo'], rep: ['st', 'Work', 0, 600, mul(100), 'sgo'], air: ['cat', 'Category', 1, 5, mul(1), ''] };
const ICP = '<path d="M8 5l11 7-11 7z"/>', ICH = '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>';
const endOf = m => ({ hit: 16, cmp: R.res(R.DMG[S.dm].A), fus: 6, ndt: 100, rep: S.how === 'bolt' ? 4 : 6 })[m];
function slider() { const [k, n, a, b, f, gk] = SLI[S.mode], e = $('#tSl'), p = $('#tPl'), mx = S.mode === 'rep' && S.how === 'bolt' ? 400 : b; if (e._k !== S.mode || +e.max !== mx) { e._k = S.mode; e.min = a; e.max = mx; e.step = S.mode === 'fus' ? 0.01 : 1; e.setAttribute('aria-label', n); setOut('#tNm', n); p.hidden = !gk; p.style.display = gk ? '' : 'none'; } const x = S.mode === 'fus' ? +S[k].toFixed(2) : Math.round(f.to(S[k])); if (+e.value !== x) e.value = x; setOut('#tOut', FM[k](S[k])); const on = gk && S[gk] && S.play; if (p._on !== on) { p._on = on; p.firstElementChild.innerHTML = on ? ICH : ICP; p.setAttribute('aria-label', on ? 'Pause' : 'Play'); } }
$('#tSl').addEventListener('input', e => { const L = SLI[S.mode]; act(L[0] + ':' + L[4].from(+e.target.value)); });
const START = { hit: -4, cmp: 0, fus: 0, ndt: 0, rep: 0 };
$('#tPl').addEventListener('click', () => { const L = SLI[S.mode], g = L[5]; if (!g) return; if (S[g] && S.play) S[g] = false; else { if (S[L[0]] >= endOf(S.mode) - 1e-6 || S.mode === 'cmp' && S.broke) { S[L[0]] = START[S.mode]; S.broke = false; } if (S.mode === 'ndt') S.free = false; if (S.mode === 'rep') stT = null; S.play = true; S[g] = true; } slider(); syncUi(); });
const MS = ['J', 'P', 'v', 'sc']; for (const k of MS) $('#' + k + 'Sl').addEventListener('input', e => act(k + ':' + e.target.value));
const swi = (id, fn) => $('#' + id + 'Btn').addEventListener('change', e => { fn(e.target.checked); changed(); syncUi(); });
swi('lbl', v => { S.labels = v; }); swi('run', v => { S.play = v; });
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === ' ') { S.play = !S.play; syncUi(); e.preventDefault(); } });
/* Prüfen: Tippen auf die Platte setzt das Gerät dorthin (Ziehen dreht das Bild) */
const ray = new T.Raycaster(), pt = new T.Vector2(); let down = null; cv.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
cv.addEventListener('pointerup', e => { if (!down || S.mode !== 'ndt' || S.me === 'heat' || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7 || performance.now() - down.t > 600) return; const b = cv.getBoundingClientRect(); pt.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(pt, camera); const h = ray.intersectObject(B.ndt.pl, false)[0]; if (!h || h.point.y < -0.01) return; S.px = clamp(h.point.x * 10, -148, 148); S.py = clamp(-h.point.z * 10, -98, 98); S.free = true; S.ugo = false; TAP.ph = 0; S.play = true; slider(); changed(); syncUi(); });
const TITLE = { hit: 'Plate, 4 mm thick', cmp: 'Plate under load', fus: 'A350 fuselage', air: 'Airbus A350-900', ndt: 'Panel, 30 × 20 cm', rep: 'Repair' }, CVB = { hit: 'i', cmp: 'i', fus: 'f', air: 'f', ndt: 'n', rep: 'r' };
const CHN = { see: 'Outside and inside', res: 'Strength after the damage', grow: 'Growth over the years', parts: 'What breaks first', cats: 'The five categories', echo: 'Signal', find: 'Who finds what', cure: 'Temperature', slope: 'Why the slope is long' }, DRAW = { see: drawSee, res: drawRes, grow: drawGrow, parts: drawParts, cats: drawCats, echo: drawEcho, find: drawFind, cure: drawCure, slope: drawSlope };
const chart = () => CHS[S.ch] === S.mode ? S.ch : { hit: 'see', cmp: 'res', fus: 'parts', air: 'cats', ndt: S.me === 'us' || S.me === 'tap' ? 'echo' : 'find', rep: S.st > 4 && S.st < 5.05 ? 'cure' : 'slope' }[S.mode];
const SHOWN = [['hitBox', 'hit'], ['cmpBox', 'cmp'], ['fusBox', 'fus'], ['airBox', 'air']];
function syncUi() {
  const m = S.mode; for (const [b, k] of SHOWN) $('#' + b).hidden = m !== k; $('#stepBox').hidden = $('#scBox').hidden = S.how === 'bolt'; $('#' + CVB[m] + 'H').textContent = CHN[chart()]; cv.classList.toggle('aim', m === 'ndt');
  acts(); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  for (const k of MS) { const e = $('#' + k + 'Sl'); if (+e.value !== Math.round(S[k] * 2) / 2) e.value = S[k]; setOut('#' + k + 'Out', FM[k](S[k])); } slider();
  for (const [id, v] of [['lbl', S.labels], ['run', S.play]]) $('#' + id + 'Btn').checked = v; setOut('#hudT', m === 'hit' ? { cf: 'Carbon, 4 mm thick', al: 'Aluminium, 4 mm thick', sw: 'Honeycomb, 22 mm thick' }[S.mat] : TITLE[m]); $('#hud').classList.toggle('ch', !!S.ch || m === 'ndt' && S.me !== 'heat' && S.me !== 'eye'); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function acts() { $$('[data-act]').forEach(b => { const v = String(!!isActive(b.dataset.act)); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); if (b.classList.contains('ev')) b.classList.toggle('now', S.mode === 'rep' && +b.dataset.act.slice(5) === stepI()); }); }
function buildInfo() {
  const sp = [['Limit for «hard to see»', '0.3 mm dent'], ['Dent after 35 joules', mm(R.cfDent(35))], ['The same dent a day later', mm(R.cfDent(35) * R.relax(24))], ['Strength lost in compression', 'about 40 %'], ['Energy of a loader at 3 km/h', fmt(R.EL(3)) + ' J'], ['Frame distance of the A350', '0.635 m'], ['Ultimate load', '1.5 × limit load'], ['Slope of a glued repair', '1 : 30']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.05 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
let shT = 0, cT = 0;
function place(dt) {
  const m = S.mode, u = part(m), L = SLI[m]; shT += dt; cT += dt;
  if (dt > 0.001 && L[5] && S[L[5]]) {
    if (m === 'hit') S.ms += dt * (S.ms < -0.2 ? 3 : S.ms < 5 ? 1.5 : 4); else if (m === 'cmp') S.P += dt * (S.P < 90 ? 45 : 28); else if (m === 'fus') S.t += dt * (S.t > 1.4 && S.t < 3.4 ? 0.6 : 1); else if (m === 'ndt') S.u += dt * (S.me === 'heat' ? 8 : S.me === 'tap' ? 3.2 : 5.5); else S.st += dt * (S.st > 4 && S.st < 5 ? 0.16 : 0.42);
    const e = m === 'rep' && stT !== null ? stT : endOf(m); if (S[L[0]] >= e) { S[L[0]] = m === 'rep' ? e : endOf(m); S[L[5]] = false; stT = null; if (m === 'cmp') S.broke = true; syncUi(); } if (cT > 0.1) { cT = 0; slider(); acts(); if (m === 'cmp') { $('#PSl').value = S.P; setOut('#POut', pct(S.P)); } if (m === 'rep') $('#rH').textContent = CHN[chart()]; }
  }
  if (m === 'ndt' && S.me === 'tap' && dt > 0.001 && (S.ugo || S.free)) { TAP.ph += dt * 2.6; if (Math.floor(TAP.ph) !== TAP.n) { TAP.n = Math.floor(TAP.ph); if (!hold) tapSound(); } }
  u.upd(dt); KUL.look(); if (m === 'hit') setLabel(LT0, { tool: 'Wrench', hail: 'Hailstone', stone: 'Stone' }[S.k], ''); if (m === 'cmp') setLabel(LP, 'Load', pct(S.P)); if (m === 'ndt') setLabel(LTL, TOOLN[S.me], '');
  for (const F of FLOWS) if (shownUp(F.im.parent)) stepFlow(F, dt); if (shT > 0.1 && m !== 'air') { shT = 0; renderer.shadowMap.needsUpdate = true; }
}
const shownUp = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 200) return; lastPanel = now; outs(); const c = $('#' + CVB[S.mode] + 'Cv'); if (!c.closest('.ar-panel').hidden) DRAW[chart()](c); }
function frame(now, dt) {
  follow();
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  UT.value += dt; shift(dt); if (S.play || uiDirty) place(S.play ? dt : 0.0001);
  if (now - lastUi > 120 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); DRAW[chart()](hudCv, true); }
  camera.updateMatrixWorld(); renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
/* Beim Absuchen fährt die nahe Kamera mit dem Werkzeug mit */
let nearP = null;
function follow() { if (S.mode !== 'ndt' || S.view !== 'near') { nearP = null; return; } const x = clamp(S.px / 10, -9, 9), z = clamp(-S.py / 10, -7, 7); if (nearP && S.ugo) { const a = x - nearP[0], b = z - nearP[1]; if (tw) for (const v of [tw.p1, tw.t1]) { v.x += a; v.z += b; } camera.position.x += a; camera.position.z += b; controls.target.x += a; controls.target.z += b; } nearP = [x, z]; }
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
reset(); buildLessons(); buildInfo(); applyTheme(); setMode('hit', 'cut');
// Der Rahmen lässt am Handy nach einer Frage das kleine Bild stehen, wenn man den Reiter wechselt: hier zurücknehmen
let quizWas = false; const quizAway = n => { const c = document.body.classList; if (n !== 'lessons') { if (c.contains('rl-quiz')) { quizWas = true; c.remove('rl-quiz'); resize(); } } else if (quizWas) { quizWas = false; if (c.contains('rl-open')) { c.add('rl-quiz'); resize(); } } };
const TABS = { imp: ['hit', 'cmp'], fus: ['fus', 'air'], ndt: ['ndt'], rep: ['rep'] };
Rahmen.init({ onTab: n => { quizAway(n); if (TABS[n] && !TABS[n].includes(S.mode)) act('mode:' + TABS[n][0]); syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt, n) rechnet n Schritte und zeichnet ein Bild
window.HCD3D = { S, R, B, act, go, setMode, syncUi, camera, controls, LESSONS, scene, renderer, LB, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: (dt, n) => { for (let i = 1; i < (n || 1); i++) { UT.value += dt; place(dt); } const t = performance.now(); if (tw) tw.s = t - 1e4; lastUi = lastPanel = 0; frame(t, dt || 0); } };
