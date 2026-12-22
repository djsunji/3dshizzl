// Start: Ort wählen, Zeit, Kameras, Beschriftungen, Werte und Kurven, Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, cur = {}, lastUi = 0;
const minOf = t => t < 1 ? Math.round(t * 60) + ' s' : f1(t) + ' min';
const fuelRun = () => R.fuelling(S.t, { kg: S.kg, T: S.jT, g: 'a1' });
const DIP = 3500, NEED = 12000, calcNow = () => R.uplift({ need: NEED, dip: DIP, f: S.fac, rho: 0.8 });
const runT = () => S.place === 'tank' ? { water: R.TW, grow: R.TG, cold: R.TC, ice: R.TI }[S.tp] : S.place === 'jet' ? S.jt === 'fill' ? Math.ceil((fuelRun().tEnd + 0.2) * 10) / 10 : S.jt === 'spill' ? R.TS : 0 : S.place === 'ga' ? { fill: 60, drain: 8, mis: R.TM, nozzle: 0 }[S.gp] : 0;
const speed = () => S.place === 'tank' ? { water: 0.8, grow: 0.4, cold: 0.33, ice: 1.5 }[S.tp] : S.place === 'jet' ? S.jt === 'fill' ? 0.6 : 0.11 : { fill: 1.6, drain: 1, mis: 1.25 }[S.gp] || 1;
function compute() {
  if (S.place === 'tank') return { water: () => R.water(S.t), grow: () => R.grow(S.t, { drain: S.add === 'drain', bio: S.add === 'bio' }), cold: () => R.coldAt({ g: S.cg, sat: S.sat, act: S.act }, S.t), ice: () => R.iceRun(S.t, { fsii: S.add === 'fsii', act: S.idle }) }[S.tp]();
  if (S.place === 'jet') {
    if (S.jt === 'spill') return R.spill(S.t, { stop: S.stop });
    if (S.jt === 'calc') { const u = calcNow(), v = u.total; return { v, wing: Math.min(R.WING, v / 2), ctr: Math.max(0, v - 2 * R.WING), kg: u.kg, l: u.add, u }; }
    return S.jt === 'fill' ? fuelRun() : R.fuelling(6, { kg: 12000, T: 15, g: 'a1' });
  }
  return S.place === 'ga' && S.gp === 'mis' ? R.mis(S.j, S.t) : {};
}
function changed() { uiDirty = true; lastPanel = 0; }
function setTime(t) { const n = clamp(t, 0, runT() || 0); if (S.place === 'tank' && S.tp === 'water' && n < S.t) S.drained = S.drain = false; S.t = n; changed(); }

/* ---------- Orte ---------- */
const mode = () => S.place === 'lab' ? S.exp : S.place === 'tank' ? S.tp : S.place === 'jet' ? S.jt : S.gp;
const OUTD = () => S.place === 'jet' || S.place === 'ga';
function setPlace(p, t, view) {
  S.place = p; const o = OUTD();
  LAB.visible = p === 'lab'; TANK.visible = p === 'tank' && S.tp !== 'ice'; HXG.visible = p === 'tank' && S.tp === 'ice'; APR.visible = ENV.visible = o; scene.fog = o ? apronFog : null; CG.visible = GAG.visible = CHG.visible = p === 'ga'; PUF.forEach(s => { s.visible = false; });
  HMG(o); if (o) placePeople();
  S.drained = S.drain = false; S.t = 0; setTime(t || 0); light(); buildViews(); go(view || VIEWS[p][mode()][0][0]); changed();
}
function light() {
  const k = { lab: 9, tank: 15, jet: 34, ga: 11 }[S.place], c = S.place === 'lab' ? V(EX[S.exp], 1, 0) : S.place === 'tank' ? S.tp === 'ice' ? V(-0.8, 0, 0) : V(8, 1, -3) : S.place === 'jet' ? V(CPL.x - 1, 0, 4) : CG.position.clone();
  renderer.toneMappingExposure = OUTD() ? 0.74 : S.place === 'tank' ? 0.76 : 0.7; placeLight(c, k); keyL.shadow.bias = o3k(k); keyL.shadow.normalBias = k > 20 ? 0.03 : 0.02;
}
const o3k = k => k > 20 ? -0.0004 : -0.0006;

/* ---------- Kameras ---------- */
const VIEWS = {
  lab: {
    grades: [['all', 'All five', 'All'], ['g_ll', '100LL', '100LL'], ['g_ul', 'UL91', 'UL91'], ['g_a1', 'Jet A-1', 'A-1'], ['g_saf', 'SAF blend', 'SAF'], ['g_b', 'Jet B', 'Jet B']],
    dens: [['all', 'Everything', 'All'], ['hyd', 'Hydrometers', 'Floats'], ['scale', 'Scales', 'Scales']],
    flash: [['all', 'Everything', 'All'], ['cup', 'Into the cup', 'Cup']], boil: [['all', 'Everything', 'All'], ['glass', 'The glass', 'Glass']],
    cold: [['all', 'All samples', 'All'], ['jets', 'Jet A and A-1', 'Jet A']], water: [['all', 'Everything', 'All'], ['jar', 'The jar', 'Jar'], ['cap', 'Water detector', 'Test']],
  },
  tank: { water: [['all', 'Whole tank', 'Tank'], ['low', 'The bottom', 'Bottom'], ['pump', 'Fuel pump', 'Pump'], ['smp', 'Drain valve', 'Drain']], ice: [['all', 'Pipe and exchanger', 'All'], ['face', 'Tube face', 'Face'], ['pipe', 'Fuel pipe', 'Pipe']] },
  jet: { fill: [['wing', 'Wing', 'Wing'], ['cpl', 'Coupling', 'Coupling'], ['truck', 'Fuel truck', 'Truck'], ['tanks', 'All tanks', 'Tanks']], spill: [['vent', 'Vent opening', 'Vent'], ['wing', 'Whole wing', 'Wing']], zones: [['zones', 'From above', 'Above'], ['cpl', 'Coupling', 'Coupling'], ['vent', 'Vent opening', 'Vent'], ['truck', 'Fuel truck', 'Truck']], pax: [['pax', 'Whole aircraft', 'All'], ['cab', 'Cabin', 'Cabin'], ['truck', 'Refueller', 'Truck']] },
  ga: { fill: [['all', 'Whole aircraft', 'All'], ['spark', 'Filler', 'Filler'], ['tank', 'Fuel tank', 'Tank']], nozzle: [['noz', 'Nozzle', 'Nozzle'], ['wide', 'Aircraft', 'Aircraft']], drain: [['cup', 'Sampler cup', 'Cup'], ['under', 'Under the wing', 'Wing']], mis: [['chase', 'Behind', 'Behind'], ['side', 'From the side', 'Side'], ['tanks', 'Fuel tanks', 'Tanks']] },
};
VIEWS.tank.grow = VIEWS.tank.cold = VIEWS.tank.water.slice(0, 3); VIEWS.jet.calc = [VIEWS.jet.fill[2], VIEWS.jet.fill[3], VIEWS.jet.fill[0]];
function buildViews() {
  const seg = $('#camSeg'), k = S.place + mode(); if (seg._k === k) return; seg._k = k;
  seg.innerHTML = VIEWS[S.place][mode()].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
// Freie Fläche neben Wertekarte, Knöpfen und Zeitleiste: das Bild rückt in ihre Mitte (setViewOffset)
const phone = () => matchMedia('(max-width:820px)').matches;
function free() {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), hud = !document.body.classList.contains('ar-fk-nov'), r = hud && !ph ? 268 : 0, t = ph ? 46 : hud ? 10 : 46, b = ph ? 48 : Math.min(120, $('#camSeg').offsetHeight + 24);
  return { W, H, w: Math.max(120, W - r - 16), h: Math.max(100, H - t - b), x: r / 2, y: (b - (ph && hud && S.place === 'tank' ? 110 : t)) / 2 };
}
// Wertekarte an oder aus: gleiche Ansicht neu einpassen, solange die Person die Kamera nicht selbst bewegt hat
let moved = false, hudW = -1; controls.addEventListener('start', () => { moved = true; });
function refit() { const w = free().w; if (hudW < 0 || w === hudW) { hudW = w; return; } hudW = w; if (!moved) go(S.view); }
const off = { x: null, y: 0, w: 0, h: 0 };
function shift(dt) {
  const F = free(), k = off.x === null || !dt ? 1 : 1 - Math.exp(-dt / 0.18), x = off.x === null ? F.x : off.x + (F.x - off.x) * k, y = off.y === null ? F.y : off.y + (F.y - off.y) * k; if (Math.abs(x - off.x) < 0.2 && Math.abs(y - off.y) < 0.2 && off.x !== null && off.w === F.W && off.h === F.H) return;
  Object.assign(off, { x, y, w: F.W, h: F.H }); camera.setViewOffset(F.W, F.H, x, y, F.W, F.H);
}
// Ziel (x, y, z), Richtung zur Kamera (dx, dy, dz), Breite und Höhe, die ins Bild müssen
function camPose(id) {
  const F = free(), P = (x, y, z, dx, dy, dz, w, h) => { const tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; }, N = (v, ...a) => P(v.x, v.y, v.z, ...a), X = EX[S.exp], m = mode();
  if (S.place === 'lab') {
    if (id.slice(0, 2) === 'g_') return P(X + GR[id.slice(2)].x, 1.55, 0, 0, 0.2, 1, 3.4, 4.4);
    return { grades: { all: () => P(X, 1.6, 0, 0, 0.24, 1, 12.6, 5) }, dens: { all: () => P(X + 1.1, 2.7, -0.4, 0, 0.12, 1, 11, 6.6), hyd: () => P(X - 1.35, 4.5, -0.8, 0, 0.06, 1, 4.6, 2.6), scale: () => P(X + 3.85, 1.15, -0.3, 0, 0.16, 1, 5, 2.8) },
      flash: { all: () => P(X - 0.2, 2.9, 0, 0.1, 0.16, 1, 7.6, 7.3), cup: () => P(X, 2.6, 0, 0, 0.1, 1, 4.2, 4.6) }, boil: { all: () => P(X + 0.2, 2.35, 0, 0.05, 0.16, 1, 10.6, 5.8), glass: () => P(X, 1.5, 0, 0, 0.14, 1, 3.6, 3.2) },
      cold: { all: () => P(X + 0.5, 1.85, 0, 0, 0.14, 1, 13, 5), jets: () => P(X - 2.4, 1.7, 0, 0, 0.1, 1, 5.2, 4) }, water: { all: () => P(X + 1.3, 1.9, 0, 0, 0.12, 1, 10.4, 5), jar: () => P(X - 1.6, 1.9, 0, 0, 0.08, 1, 4, 4.4), cap: () => P(X + 3.8, 1.6, 0.2, 0, 0.1, 1, 5, 4) } }[m][id]();
  }
  if (S.place === 'tank') return m === 'ice' ? { all: () => P(-0.9, 0, 0, -0.32, 0.18, 1, 19, 8.4), face: () => P(-0.7, 0, 0, -1, 0.14, 0.62, 5.4, 5.2), pipe: () => P(-5.4, 0, 0, -0.2, 0.2, 1, 9.6, 4) }[id]()
    : { all: () => m === 'water' || m === 'grow' ? P(8, 1.25, -2, 0.06, 0.24, 1, 19, 10) : P(8, 2.3, -2, 0.06, 0.24, 1, 18.6, 8), low: () => P(6.2, 0.55, -1.2, 0.05, 0.42, 1, 8.6, 3.6), pump: () => P(2.9, 1.1, -2.6, 0.25, 0.28, 1, 5, 3.4), smp: () => P(6, -1.5, -0.7, 0.1, 0.1, 1, 6, 5.6) }[id]();
  if (S.place === 'jet') return JV[id](P, N);
  const at = m === 'mis' ? CG.position : GP0, f = CW(C1.wingPt(FZ, FX, true, 1));
  return { all: () => P(at.x + 0.7, 1.2, at.z + 1.8, -0.85, 0.5, 1, 11.5, 5), wide: () => P(at.x, 1.2, at.z, -0.8, 0.42, 1, 11, 4.4), spark: () => N(f.clone().add(V(0.03, 0.1, 0)), 0.9, 0.5, 0.75, 0.62, 0.5), noz: () => N(f.clone().add(V(0.05, 0.1, 0)), 0.55, 0.42, 1, 0.62, 0.42), tank: () => N(f, -0.7, 0.75, 1, 3.6, 2.2),
    cup: () => N(CW(DP.clone().add(V(0, -0.14, 0))), 0.5, 0.05, 1, 0.32, 0.22), under: () => P(at.x - 0.2, 1.95, at.z + 1.45, -0.6, -0.62, 0.55, 2.6, 1.5), chase: () => P(at.x + 1, at.y + 1.6, at.z, -1, 0.3, 0.45, 15, 6), side: () => P(at.x, at.y + 1.6, at.z, 0.15, 0.08, 1, 13, 5), tanks: () => P(at.x, at.y + 2, at.z, 0.35, 0.8, 0.75, 9, 4) }[id]();
}
const JV = {
  wing: (P, N) => P(CPL.x + 2, 2.2, CPL.z + 1.6, 0.55, 0.62, 1, 22, 9), tanks: P => P(CPL.x - 1, 3.2, 0, 0.75, 1.25, 0.05, 37, 18), cpl: (P, N) => N(V(CPL.x + 0.3, CPL.y - 0.9, CPL.z + 0.1), -0.7, 0.05, 1, 3.4, 2.7), truck: P => P(TK.position.x - 2.4, 1.7, TK.position.z - 0.9, 1, 0.42, -0.12, 9, 5),
  vent: (P, N) => N(V(VENT[1].x, VENT[1].y * 0.55, VENT[1].z), 0.9, 0.2, 0.75, 7.5, 5), zones: P => P(CPL.x + 2, 0, 1, 0.5, 1.25, 0.6, 46, 26), pax: P => P(ST(20), 1.5, 3, -0.12, 0.42, 1, 41, 14), cab: P => P(ST(14), SILL + 1, 0, -0.1, 0.45, 1, 14, 4),
};
let tw = null, lastPlace = ''; const cg0 = V(0, 0, 0);
function go(id, instant) {
  const L = VIEWS[S.place][mode()].map(v => v[0]); if (L.indexOf(id) < 0) id = L[0];
  if (S.place === 'ga') { cur = compute(); placeGa(0); CG.updateMatrixWorld(true); cg0.copy(CG.position); }
  const pk = S.place + (S.place === 'lab' ? S.exp : S.place === 'tank' ? S.tp === 'ice' : S.gp === 'mis' && S.place === 'ga'), fresh = lastPlace !== pk; lastPlace = pk; S.view = id; moved = false; hudW = free().w;
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  controls.maxPolarAngle = Math.PI * (OUTD() ? 0.66 : 0.56); controls.maxDistance = { lab: 40, tank: 70, jet: 220, ga: 120 }[S.place]; controls.minDistance = S.place === 'ga' ? 0.2 : 1;
  const c = camPose(id); if (OUTD()) c.p.y = Math.max(0.25, c.p.y);
  if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Beschriftungen ---------- */
const inL = (e, ...v) => () => S.place === 'lab' && S.exp === e && (!v.length || v.includes(S.view)), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; };
for (const k in GR) label(R.G[k].n, R.G[k].look, R.G[k].mark === 'red' ? '#c8202a' : '#16181b', W3(EX.grades + GR[k].x, 3.4, -0.6), () => S.place === 'lab' && S.exp === 'grades' && (S.view === 'all' || S.view === 'g_' + k), 1);
label('Hydrometer', 'floats in the fuel', '#6b7784', () => V(EX.dens + 0.2, DN.a1.h.position.y + 4.0, -0.8), inL('dens', 'all', 'hyd'), 1);
const RDL = ['ll', 'a1'].map(k => label('Reading', '', '#e0364b', W3(EX.dens + DN[k].x + 0.7, 4.75, -0.2), inL('dens', 'all', 'hyd'), 2)); label('One litre', '', '#16a34a', W3(EX.dens + 3.85, 2.2, -0.5), inL('dens', 'all', 'scale'), 1);
label('Fuel vapour', '', '#ff8a1f', () => S.exp === 'flash' ? V(EX.flash - 0.7, 3.0, 0.8) : V(EX.boil - 0.8, 3.2, 0.8), () => S.place === 'lab' && (S.exp === 'flash' && R.vap(S.fg, S.lt) > 0.15 || S.exp === 'boil' && R.pvap(S.fg, S.lt) > 6), 1);
label('Pilot flame', '', '#3a7bff', () => V(EX.flash, FP.arm.position.y - 0.9, 0), inL('flash'), 2); label('Lid opening', '', '#6b7784', W3(EX.flash + 0.5, 3.75, 0.6), inL('flash'), 3);
label('Bubbles', '', '#3f8fe8', W3(EX.boil + 0.4, 1.3, 1), () => S.place === 'lab' && S.exp === 'boil' && BO.b > 0.05, 1); label('Bell jar', 'the pump removes the air', '#6b7784', W3(EX.boil + 1.4, 4.0, 0), inL('boil', 'all'), 2);
CO.L.forEach(c => label(R.G[c.k].n, '', '#2f86d8', W3(EX.cold + c.x, 3.8, 0), () => S.place === 'lab' && S.exp === 'cold' && (S.view === 'all' || c.x < 0), 1));
label('Jet A-1 sample', '', '#16181b', W3(EX.water - 1.6, 3.75, -0.3), inL('water', 'all', 'jar'), 1); label('Test capsule', 'yellow to green', '#4fae4e', W3(EX.water + 4.9, 2.4, 0.2), inL('water', 'all', 'cap'), 1); label('Stripes behind the jar', '', '#6b7784', W3(EX.water + 0.2, 2.9, -2.5), inL('water', 'all', 'jar'), 3);
const inT2 = (f, ...tp) => () => S.place === 'tank' && tp.includes(S.tp) && f(cur), yes = () => true, vw = (...v) => v.includes(S.view);
label('Water drops', '', '#2f8fd6', W3(9.5, 2.3, -0.4), inT2(c => c.sus > 0.015 && !vw('pump', 'smp'), 'water'), 1); label('Ice', 'frozen water', '#7fb2d8', W3(4.2, 1.4, -0.4), inT2(c => c.ice > 0.05 && S.add !== 'fsii' && !vw('smp'), 'water'), 1); label('Condensation', 'on the cold skin', '#2f8fd6', () => V(12, yU(12, -1), -1), inT2(c => c.h > 5.3 && c.h < 17 && vw('all'), 'water'), 1);
label('Water at the bottom', '', '#1d6fb8', W3(8, 0.35, 0), inT2(c => c.pool > 0.03 && !S.drained && !vw('pump'), 'water', 'grow'), 1); label('Slime', 'bacteria and fungi', '#5b5426', () => V(5, poolY + 0.2, 0), inT2(c => c.g > 0.12, 'grow'), 1);
label('Pump strainer', '', '#6b7784', () => V(PUMP.position.x, PUMP.position.y + 1.2, PUMP.position.z), inT2(() => !vw('smp', 'low'), 'grow', 'water', 'cold'), 3); label('Drain valve', '', '#cfa550', W3(DRN.x + 0.4, -0.5, 0), inT2(() => vw('smp', 'all'), 'water', 'grow'), 4);
label('Wax crystals', '', '#8d8a78', W3(10.5, 1.0, 0), inT2(() => R.wax(S.cg, cur.T) > 0.01 || cur.T < R.G[S.cg].fz + 0.8, 'cold'), 1); label('Cold lower skin', '', '#2f86d8', () => V(13, yL(13, 0) - 0.1, 0), inT2(yes, 'cold'), 2); const FTL = label('Fuel temperature', '', '#f0a51c', W3(6, 3.0, 0), inT2(() => vw('all', 'low'), 'cold'), 1);
label('Ice in the pipe', '', '#7fb2d8', W3(-5.4, -1.1, 0.6), inT2(c => c.line > 0.12, 'ice'), 1); label('Tube face', '', '#6b7784', W3(0.1, 2.3, 0), inT2(yes, 'ice'), 2); label('Hot oil', 'from the engine', '#d98a1c', W3(1.2, 3.8, -0.4), inT2(() => !vw('pipe'), 'ice'), 2); label('To the engine', '', '#f0c542', W3(8, 0.7, 0), inT2(() => vw('all'), 'ice'), 3);
const inJ = (f, ...m) => () => S.place === 'jet' && (!m.length || m.includes(S.jt)) && f(), wp = (s, f, u) => { const p = E.W[1].pt(s, f, u); return () => p; };
label('Fuel truck', '', '#17498f', W3(TK.position.x - 1, 3.5, TK.position.z), inJ(() => vw('wing', 'truck', 'zones'), 'fill', 'calc', 'zones'), 2); label('Refuelling coupling', '', '#c2402c', wp(7.8, 0.24, 0), inJ(() => vw('wing', 'cpl', 'zones', 'truck'), 'fill', 'calc', 'zones'), 1);
label('Wing tank', '', '#ffb21c', wp(9, 0.4, 1), inJ(() => vw('wing', 'tanks'), 'fill', 'calc', 'spill'), 1); label('Centre tank', '', '#ffb21c', () => V(CPL.x - 0.5, 2.6, 0), inJ(() => vw('tanks', 'wing'), 'fill', 'calc'), 1);
label('Vent opening', '', '#e0364b', () => VENT[1], inJ(() => vw('vent', 'zones', 'wing'), 'spill', 'zones'), 1); label('Surge tank', 'normally empty', '#e0364b', wp(16.3, 0.3, 1), inJ(() => vw('vent', 'wing'), 'spill'), 1); label('Fuel spill', '', '#b07c10', () => V(VENT[1].x, 0.1, VENT[1].z + 0.8), inJ(() => cur.out > 5, 'spill'), 1);
label('Escape route', 'stays free', '#1fae5a', W3(TK.position.x + 13, 0.2, TK.position.z), inJ(() => vw('zones', 'truck'), 'zones'), 1); label('Slide area', 'stays free', '#1fae5a', () => V(DOOR.R4.x, 0.1, DOOR.R4.z + 5), inJ(() => vw('pax'), 'pax'), 1); label('Cabin crew', '', '#7c3aed', () => V(ST(13.6), SILL + 1.9, 0.6), inJ(() => vw('pax', 'cab'), 'pax'), 1); label('Voice contact', 'cockpit and refueller', '#2f7de1', () => COMC.getPoint(0.42), inJ(() => vw('pax', 'truck'), 'pax'), 1);
const inG = (f, ...m) => () => S.place === 'ga' && m.includes(S.gp) && f(), GW = p => V(p.x + GP0.x, p.y, p.z + GP0.z);
label('Bonding cable', '', '#c9b010', () => GW(BC.userData.curve.getPoint(0.55)), inG(() => BC.visible && vw('all'), 'fill'), 1); label('Filler', '', '#c8202a', () => CW(C1.wingPt(FZ, FX, true, 1)).add(V(0, 0.01, S.gp === 'nozzle' ? 0.08 : 0)), inG(() => vw('all', 'noz', 'spark', 'tank'), 'fill', 'nozzle'), 2); label('Fuel pump', '', '#c8202a', () => GW(V(PUA.position.x, 2.05, PUA.position.z)), inG(() => vw('all'), 'fill'), 2);
label('Fuel tank', '', '#3f8fe8', () => CW(C1.wingPt(1.75, 0.3, true, 1)), inG(() => vw('all', 'tank', 'tanks'), 'fill', 'mis'), 3); label('Fuel sample', '', '#3f8fe8', () => SMP.getWorldPosition(V(0, 0, 0)).add(V(0.03, 0.05, 0)), inG(() => vw('cup'), 'drain'), 1); label('Drain valve', '', '#cfa550', () => CW(DP), inG(() => vw('cup'), 'drain'), 2); label('Drain points', '', '#cfa550', () => CW(DVA[1]), inG(() => vw('under'), 'drain'), 1);
const NZL = label('Nozzle', '', '#6b7784', () => CW(NZ[S.noz].position.clone().add(V(0.03, 0.2, 0))), inG(() => vw('noz'), 'nozzle'), 1); label('Cessna 172', '', '#1c4f96', () => CG.position.clone().add(V(0, 2.9, 0)), inG(() => vw('chase', 'side', 'wide'), 'mis', 'nozzle'), 2);

/* ---------- Werte ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, bad) => `<tr><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const tempG = () => S.view.slice(0, 2) === 'g_' ? S.view.slice(2) : S.pickG, FLN = { lean: 'too lean', burn: 'burns', rich: 'too rich' }, NOZ = { av: ['Avgas nozzle', '45 mm, round'], jet: ['Jet nozzle', '67 mm, wide'], jr: ['Narrow jet nozzle', '45 mm, round'] };
function hudHtml() {
  const c = cur, m = mode();
  if (S.place === 'lab') {
    const G = R.G[S.fg];
    if (m === 'grades') { const g = R.G[tempG()]; return row('Label', g.mark) + row('Density', f2(g.rho / 1000) + ' kg/l') + row('Flash point', tC(g.fp), g.fp < 30) + row('Freezing point', tC(g.fz)); }
    if (m === 'dens') return row('Temperature', tC(S.dt)) + row('Avgas 100LL', (R.rho('ll', S.dt) / 1000).toFixed(3) + ' kg/l') + row('Jet A-1', (R.rho('a1', S.dt) / 1000).toFixed(3) + ' kg/l');
    if (m === 'flash') { const r = R.flash(S.fg, S.lt); return row('Fuel', G.n) + row('Temperature', tC(S.lt)) + row('Flash point', tC(G.fp)) + row('Vapour in the cup', FLN[r], r === 'burn'); }
    if (m === 'boil') { const p = R.press(S.ft), v = R.pvap(S.fg, S.lt); return row('Fuel', G.n) + row('Temperature', tC(S.lt)) + row('Air pressure', Math.round(p) + ' kPa') + row('Vapour pressure', v < 10 ? f1(v) + ' kPa' : Math.round(v) + ' kPa', v > p); }
    if (m === 'cold') return row('Bath', tC(S.ct)) + CO.L.map(q => row(R.G[q.k].n, R.wax(q.k, S.ct) > 0.8 ? 'solid' : R.wax(q.k, S.ct) > 0 ? 'wax' : 'liquid', R.wax(q.k, S.ct) > 0)).join('');
    return row('Free water', S.ppm + ' ppm', S.ppm > 5) + row('In 1,000 litres', S.ppm + ' ml') + row('Your eye', S.ppm > 100 ? 'cloudy' : S.ppm > 27 ? 'hazy' : 'clear', S.ppm > 27) + row('Detector', S.ppm < 5 ? 'yellow' : S.ppm < 60 ? 'green' : 'dark', S.ppm >= 5);
  }
  if (m === 'water') return row('Phase', R.phaseW(S.t)) + row('Fuel', tC(c.T)) + row('Ice', f2(S.add === 'fsii' ? 0 : c.ice) + ' l', c.ice > 0.05 && S.add !== 'fsii') + row('Water at the bottom', f2(S.drained ? 0 : c.pool) + ' l', c.pool > 0.05 && !S.drained);
  if (m === 'grow') return row('Week', Math.floor(S.t + 0.001)) + row('Water at the bottom', f1(c.pool) + ' l', c.pool > 0.3) + row('Growth', c.g < 0.08 ? 'none' : c.g < 0.35 ? 'starting' : c.g < 0.75 ? 'strong' : 'heavy', c.g > 0.35) + row('Strainer blocked', Math.round(c.clog * 100) + ' %', c.clog > 0.2);
  if (m === 'cold') { const q = R.cold({ g: S.cg, sat: S.sat, act: S.act }); return row('Fuel', tC(c.T), c.T <= q.lim) + row('Limit', tC(q.lim)) + row('Outside (SAT)', tC(c.sat)) + row('TAT', tC(c.tat)) + row('Mach', c.M.toFixed(2)); }
  if (m === 'ice') return row('Fuel wanted', Math.round(c.want * 100) + ' %') + row('Fuel delivered', Math.round(c.flow * 100) + ' %', c.flow < c.want - 0.03) + row('Tubes blocked', Math.round(c.block * 100) + ' %', c.block > 0.1);
  if (m === 'fill') { if (S.place === 'ga') return row('Right tank', fmt(lerp(0.25, 0.97, smooth(S.t, 12, 55)) * 106) + ' l') + row('Bonding cable', S.bond ? 'connected' : 'missing', !S.bond) + row('Voltage', S.bond ? 'equal' : Math.round(S.kv || 0) + ' kV', !S.bond); return row('Fuel on board', fmt(Math.round(c.kg / 10) * 10) + ' kg') + row('Added', fmt(Math.round(c.l / 10) * 10) + ' l') + row('Each wing', fmt(Math.round(c.wing / 10) * 10) + ' l') + row('Centre tank', fmt(Math.round(c.ctr / 10) * 10) + ' l'); }
  if (m === 'calc') return row('Needed', fmt(NEED) + ' kg') + row('Factor used', S.fac.toFixed(2)) + row('Litres added', fmt(c.l) + ' l') + row('Really on board', fmt(c.kg) + ' kg', c.kg < NEED - 50);
  if (m === 'spill') return row('Right wing tank', Math.round(c.wing / R.WING * 100) + ' %') + row('Surge tank', fmt(c.surge) + ' l', c.surge > 5) + row('On the ground', fmt(c.out) + ' l', c.out > 0) + row('Flow', c.stop ? 'stopped' : 'running', !c.stop);
  if (m === 'zones') return row('Radius', '3 m') + row('Coupling', '1 zone') + row('Vents', '2 zones') + row('Escape route', 'free');
  if (m === 'pax') return row('Fuel', 'Jet A-1') + row('Seat belts', 'open') + row('Doors', '4 crew') + row('Contact', 'cockpit');
  if (m === 'nozzle') { const n = NOZ[S.noz], bad = S.noz !== 'av'; return row('Filler opening', 'up to 60 mm') + row('Spout', n[1]) + row('Fits', S.noz === 'jet' ? 'no' : 'yes', S.noz === 'jr') + row('Right fuel', bad ? 'no' : 'yes', bad); }
  if (m === 'drain') return row('Colour', { ok: 'blue', water: 'blue', allwater: 'none', jet: 'pale' }[S.smp], S.smp === 'allwater' || S.smp === 'jet') + row('Water', S.smp === 'ok' ? 'none' : S.smp === 'water' ? 'a layer' : S.smp === 'jet' ? 'none' : 'only water', S.smp === 'water' || S.smp === 'allwater') + row('Fly', S.smp === 'ok' ? 'yes' : 'no', S.smp !== 'ok');
  return row('Jet fuel in tank', Math.round(S.j * 100) + ' %', S.j > 0) + row('Octane at engine', Math.round(c.oct), c.oct < R.KNOCK) + row('Power', Math.round(c.p * 100) + ' %', c.p < 0.5 && S.t > LOSS) + row('Speed', Math.round(c.v * 1.944) + ' kt') + row('Height', fmt(Math.round(c.y * 3.281 / 5) * 5) + ' ft');
}
const LOSS = R.LINE;

/* ---------- Kurven ---------- */
function plot(cvs, small, o) {
  const g = cvs.getContext('2d'), W = cvs.width, H = cvs.height; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d, muted = c('--ar-muted', TH.muted), grid = c('--ar-border', TH.line), ink = c('--ar-text', TH.ink), fs = small ? 19 : 15;
  g.font = `500 ${fs}px ${FONT}`; const L = o.yt ? Math.max(...o.yt.map(v => g.measureText((o.yf || String)(v)).width)) + 12 : 10, Rr = 14, top = small ? 14 : 18, bot = H - (small ? 32 : 40), X = v => L + (v - o.x[0]) / (o.x[1] - o.x[0]) * (W - L - Rr), Y = v => bot - (v - o.y[0]) / (o.y[1] - o.y[0]) * (bot - top);
  (o.bands || []).forEach(b => { g.fillStyle = b.c; const y0 = b.y ? Y(b.y[1]) : top, y1 = b.y ? Y(b.y[0]) : bot, xa = b.x ? X(b.x[0]) : L, xb = b.x ? X(b.x[1]) : W - Rr; g.fillRect(xa, y0, xb - xa, y1 - y0); });
  g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; g.textBaseline = 'middle'; (o.yt || []).forEach(v => { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText((o.yf || String)(v), L - 6, Y(v)); });
  g.textAlign = 'center'; o.xt.forEach(v => { const s = (o.xf || String)(v), w = g.measureText(s).width / 2; g.fillText(s, clamp(X(v), w + 2, W - w - 2), bot + (small ? 18 : 21)); });
  g.save(); g.beginPath(); g.rect(L, top - 6, W - L - Rr, bot - top + 12); g.clip(); (o.lines || []).forEach(q => { g.strokeStyle = q.c; g.lineWidth = q.w || 3; g.lineJoin = 'round'; g.setLineDash(q.d || []); g.beginPath(); const a = q.x || o.x; for (let i = 0; i <= 200; i++) { const x = lerp(a[0], a[1], i / 200), y = q.f(x); i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); } g.stroke(); g.setLineDash([]); }); g.restore();
  (o.bars || []).forEach(b => { g.fillStyle = b.c; const y = Y(b.at) - (b.h || 26) / 2; g.fillRect(X(b.x[0]), y, X(b.x[1]) - X(b.x[0]), b.h || 26); if (b.t) { g.fillStyle = b.tc || ink; g.textAlign = 'left'; g.font = `600 ${fs}px ${FONT}`; g.fillText(b.t, X(b.x[0]) + 8, Y(b.at) + 1); g.font = `500 ${fs}px ${FONT}`; } });
  (o.texts || []).forEach(t => { g.fillStyle = t.c || muted; g.textAlign = t.a || 'left'; g.font = `600 ${fs}px ${FONT}`; g.fillText(t.t, X(t.x), Y(t.y) + (t.dy || 0)); });
  if (o.v !== undefined) { g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(X(o.v), top); g.lineTo(X(o.v), bot); g.stroke(); } (o.dots || []).forEach(d => { g.fillStyle = d.c; g.beginPath(); g.arc(X(d.x), Y(clamp(d.y, o.y[0], o.y[1])), small ? 9 : 8, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); });
}
const DS = [7, 5], RED = '#d6362c', BLU = '#1d6fe0', ORA = '#e8860c', GRN = '#16a34a', GRY = '#7f8ea3', deg = v => String(v).replace('-', '−') + '°';
// Kurve zum gezeigten Zustand; null = keine Kurve
function chart(sm) {
  const m = mode(), c = cur;
  if (S.place === 'lab') {
    if (m === 'dens') return { x: [-40, 50], y: [680, 860], xt: [-40, -15, 15, 40], yt: [700, 750, 800, 850], xf: deg, yf: v => (v / 1000).toFixed(2), bands: [{ y: [775, 840], c: 'rgba(127,142,163,.15)' }], lines: [{ f: t => R.rho('a1', t), c: ORA }, { f: t => R.rho('ll', t), c: BLU }], dots: [{ x: S.dt, y: R.rho('a1', S.dt), c: ORA }, { x: S.dt, y: R.rho('ll', S.dt), c: BLU }] };
    if (m === 'flash') { const B = [['a1', 3, 'Jet A-1'], ['b', 2, 'Jet B'], ['ll', 1, 'Avgas']]; return { x: [-50, 70], y: [0.4, 3.6], xt: [-40, -20, 0, 20, 40, 60], xf: deg, bars: B.flatMap(([k, at]) => { const f = R.G[k].fp, r = Math.min(70, R.tRich(k)); return [{ x: [-50, 70], at, c: 'rgba(127,142,163,.18)', h: 40 }, { x: [Math.max(-50, f), r], at, c: S.fg === k ? RED : 'rgba(214,54,44,.45)', h: 40 }]; }), texts: B.map(([k, y, t]) => ({ x: k === 'a1' ? -48 : 68, a: k === 'a1' ? 'left' : 'right', y, t })), v: S.lt }; }
    if (m === 'boil') { const f = t => R.boilFt('ll', t); return { x: [0, 60], y: [0, 40000], xt: [0, 20, 40, 60], yt: [0, 10000, 20000, 30000, 40000], xf: deg, yf: v => v ? v / 1000 + ',000' : '0 ft', lines: [{ f, c: BLU }], texts: [{ x: 58, y: 34000, t: 'Avgas boils', a: 'right' }, { x: 3, y: 5000, t: 'stays liquid' }], dots: [{ x: clamp(S.lt, 0, 60), y: S.ft, c: S.fg === 'll' ? BLU : ORA }] }; }
    if (m === 'cold') return { x: [-70, 0], y: [0.4, 4.6], xt: sm ? [-60, -40, -20, 0] : [-60, -47, -40, -20, 0], xf: deg, bars: [['a', 4, 'Jet A'], ['a1', 3, 'Jet A-1'], ['b', 2, 'Jet B'], ['ll', 1, 'Avgas']].map(([k, at, t]) => ({ x: [R.G[k].fz, 0], at, c: S.ct > R.G[k].fz ? 'rgba(29,111,224,.35)' : 'rgba(214,54,44,.4)', t, h: sm ? 34 : 44 })), v: S.ct };
    if (m === 'water') return { x: [0, 200], y: [0, 3], xt: sm ? [0, 100, 200] : [0, 30, 100, 200], xf: v => v + ' ppm', bars: [{ x: [5, 200], at: 2.2, c: 'rgba(79,174,78,.45)', t: 'Detector reacts', h: sm ? 48 : 70 }, { x: [30, 200], at: 0.9, c: 'rgba(127,142,163,.35)', t: 'Eye sees a haze', h: sm ? 48 : 70 }], v: S.ppm }; return null;
  }
  if (m === 'water') { const k = S.add === 'fsii' ? 0 : 1; return { x: [0, 24], y: [0, 0.8], xt: [0, 5, 12, 18, 24], yt: [0, 0.4, 0.8], xf: v => v + ' h', yf: v => v ? f1(v) + ' l' : '0', bands: [{ x: [0, 5.5], c: 'rgba(29,111,224,.10)' }], lines: [{ f: h => R.water(h).ice * k, c: '#58b4e8' }, { f: h => R.water(h).pool, c: BLU }], texts: [{ x: 0.4, y: 0.74, t: 'flight' }], dots: [{ x: S.t, y: c.ice * k, c: '#58b4e8' }, { x: S.t, y: S.drained ? 0 : c.pool, c: BLU }] }; }
  if (m === 'grow') { const f = o => w => R.grow(w, o).g * 100, now = S.add; return { x: [0, 8], y: [0, 100], xt: sm ? [0, 4, 8] : [0, 2, 4, 6, 8], yt: [0, 50, 100], xf: v => 'week ' + v, yf: v => v + ' %', lines: [{ f: f({}), c: RED, w: now ? 2 : 4, d: now ? DS : null }, { f: f({ drain: true }), c: GRN, w: now === 'drain' ? 4 : 2, d: now === 'drain' ? null : DS }, { f: f({ bio: true }), c: BLU, w: now === 'bio' ? 4 : 2, d: now === 'bio' ? null : DS }], dots: [{ x: S.t, y: c.g * 100, c: now === 'drain' ? GRN : now === 'bio' ? BLU : RED }] }; }
  if (m === 'cold') { const q = a => h => R.coldAt({ g: S.cg, sat: S.sat, act: a }, h).T, L = R.cold({ g: S.cg, sat: S.sat, act: S.act }), C = { none: RED, desc: GRN, fast: ORA }; return { x: [0, 8], y: [-50, 20], xt: [0, 2, 4, 6, 8], yt: [-40, -20, 0, 20], xf: v => v + ' h', yf: deg, bands: [{ y: [-50, L.fz], c: 'rgba(214,54,44,.16)' }], lines: ['none', 'desc', 'fast'].map(a => ({ f: q(a), c: C[a], w: a === S.act ? 4 : 2, d: a === S.act ? null : DS })).concat([{ f: () => L.lim, c: RED, w: 1.6, d: [3, 4] }]), texts: [{ x: 0.2, y: L.lim, dy: -13, t: 'limit ' + deg(L.lim) + 'C', c: RED }], dots: [{ x: S.t, y: c.T, c: C[S.act] }] }; }
  if (m === 'ice') { const o = { fsii: S.add === 'fsii', act: S.idle }; return { x: [0, 60], y: [0, 110], xt: [0, 15, 30, 45, 60], yt: [0, 50, 100], xf: v => v + ' s', yf: v => v + ' %', lines: [{ f: t => R.iceRun(t, o).want * 100, c: GRY, w: 2.4, d: DS }, { f: t => R.iceRun(t, o).flow * 100, c: ORA, w: 4 }], dots: [{ x: S.t, y: c.flow * 100, c: ORA }] }; }
  if (S.place === 'jet') {
    if (m === 'fill') { const o = { kg: S.kg, T: S.jT, g: 'a1' }, e = runT(); return { x: [0, e], y: [0, 8500], xt: [0, Math.round(e / 2), Math.floor(e)], yt: [0, 4000, 8000], xf: v => v + ' min', yf: v => v ? fmt(v) + ' l' : '0', lines: [{ f: t => R.fuelling(t, o).wing, c: ORA }, { f: t => R.fuelling(t, o).ctr, c: BLU }], dots: [{ x: S.t, y: c.wing, c: ORA }, { x: S.t, y: c.ctr, c: BLU }] }; }
    if (m === 'calc') return { x: [0, 13500], y: [0.4, 3.6], xt: [0, 5000, 10000], xf: v => v ? fmt(v) + ' kg' : '0', bars: [{ x: [0, NEED], at: 3, c: 'rgba(127,142,163,.35)', t: 'Needed', h: sm ? 42 : 56 }, { x: [0, NEED], at: 2, c: 'rgba(29,111,224,.35)', t: 'Crew believes', h: sm ? 42 : 56 }, { x: [0, c.kg], at: 1, c: c.kg < NEED - 50 ? 'rgba(214,54,44,.5)' : 'rgba(22,163,74,.45)', t: 'In the tanks', h: sm ? 42 : 56 }] };
    if (m === 'spill') { const o = { stop: S.stop }; return { x: [0, 2], y: [0, 520], xt: [0, 0.5, 1, 1.5, 2], yt: [0, 250, 500], xf: v => v * 60 + ' s', yf: v => v ? v + ' l' : '0', lines: [{ f: t => R.spill(t, o).surge, c: ORA }, { f: t => R.spill(t, o).out, c: RED }], dots: [{ x: S.t, y: c.surge, c: ORA }, { x: S.t, y: c.out, c: RED }] }; } return null;
  }
  if (m === 'fill') return { x: [0, 60], y: [0, 20], xt: [0, 20, 40, 60], yt: [0, 10, 20], xf: v => v + ' s', yf: v => v ? v + ' kV' : '0', lines: [{ f: t => 6 + R.charge(Math.max(0, t - 9), false) * 0.7, c: RED, w: S.bond ? 2 : 4, d: S.bond ? DS : null }, { f: () => 0, c: GRN, w: S.bond ? 5 : 2 }], dots: [{ x: S.t, y: S.bond ? 0 : S.kv || 0, c: S.bond ? GRN : RED }] };
  if (m === 'mis') { const f = j => t => R.mis(j, t).y * 3.281, now = S.j, L = [[0, GRN], [0.2, ORA], [1, RED]], C = now < 0.1 ? GRN : now < 0.35 ? ORA : RED; return { x: [0, 95], y: [0, 900], xt: [0, 30, 60, 90], yt: [0, 400, 800], xf: v => v + ' s', yf: v => v ? v + ' ft' : '0', lines: L.map(([j, k]) => ({ f: f(j), c: k, w: 2, d: DS })).concat([{ f: f(now), c: C, w: 4 }]), dots: [{ x: S.t, y: c.y * 3.281, c: C }] }; }
  return null;
}
function drawChart(cvs, small) { const o = chart(small); cvs.hidden = !o; if (o) plot(cvs, small, o); return !!o; }
const LG = { dens: [[ORA, 'Jet A-1'], [BLU, 'Avgas 100LL'], [GRY, 'Allowed for Jet A-1']], flash: [[RED, 'Vapour burns'], [GRY, 'Too lean or too rich']], boil: [[BLU, 'Avgas starts to boil']], cold: [[BLU, 'Liquid'], [RED, 'Wax']], water_l: [], water: [['#58b4e8', 'Ice'], [BLU, 'Water at the bottom']], grow: [[RED, 'Nothing done'], [GRN, 'Drained every week'], [BLU, 'Biocide']], cold_t: [[RED, 'No action'], [GRN, 'Descent'], [ORA, 'Faster']], ice: [[GRY, 'Fuel wanted'], [ORA, 'Fuel delivered']], fill: [[ORA, 'Each wing tank'], [BLU, 'Centre tank']], spill: [[ORA, 'Surge tank'], [RED, 'On the ground']], fill_g: [[RED, 'Without cable'], [GRN, 'With cable']], mis: [[GRN, 'Pure 100LL'], [ORA, '20 % jet fuel'], [RED, 'Only jet fuel']] };
const lgOf = () => { const m = mode(), p = S.place; return LG[p === 'lab' && m === 'water' ? 'water_l' : p === 'tank' && m === 'cold' ? 'cold_t' : p === 'ga' && m === 'fill' ? 'fill_g' : m] || []; };
const CHT = { dens: 'Density and temperature', flash: 'When the vapour burns', boil: 'Boiling height of Avgas', cold: 'Freezing points', water: 'What finds the water', water_t: 'Water in the tank', grow: 'Growth', cold_t: 'Fuel temperature', ice: 'Fuel flow', fill: 'Fuel in the tanks', calc: 'Fuel on board', spill: 'Overflow', fill_g: 'Voltage between nozzle and aircraft', mis: 'Height after take-off' };

/* ---------- Texte im Menü ---------- */
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
function outTxt() {
  const c = cur, m = mode();
  if (S.place === 'lab') {
    if (m === 'grades') { const g = R.G[tempG()]; return `<b>${g.n}</b>: ${g.look.toLowerCase()}, ${g.mark} label. ${g.eng}.`; }
    if (m === 'dens') return `A full tank of 1,000 litres holds <b>${fmt(R.rho('a1', S.dt))} kg</b> of Jet A-1 or <b>${fmt(R.rho('ll', S.dt))} kg</b> of Avgas.`;
    if (m === 'flash') { const r = R.flash(S.fg, S.lt); return r === 'lean' ? good('Too lean.') + ' There is not enough vapour above the fuel.' : r === 'rich' ? 'Too rich inside the cup. ' + bad('It burns only at the opening.') : bad('It burns.') + ' Vapour and air have the right mixture.'; }
    if (m === 'boil') { const p = R.press(S.ft), v = R.pvap(S.fg, S.lt); return v > p ? bad('The fuel boils.') + ' In a fuel line this means vapour lock.' : S.fg === 'll' ? good('No bubbles.') + ` At this temperature Avgas boils above about <b>${fmt(Math.round(R.boilFt('ll', S.lt) / 500) * 500)} ft</b>.` : good('No bubbles.') + ' Jet A-1 hardly evaporates.'; }
    if (m === 'cold') { const w = CO.L.filter(q => R.wax(q.k, S.ct) > 0).map(q => R.G[q.k].n); return w.length ? bad('Wax in: ') + w.join(', ') + '.' : good('All four are liquid.'); }
    return S.ppm < 5 ? good('Clear and bright.') + ' No free water.' : S.ppm < 28 ? 'You see nothing yet. ' + bad('The detector already turns green.') : bad('Free water.') + ' Do not use this fuel.';
  }
  if (m === 'water') return S.add === 'fsii' && c.ice > 0.05 ? good('No ice.') + ' The additive keeps the water liquid.' : S.drained ? good('The sump is empty.') + ' Only fuel comes out now.' : c.h > 9 && c.pool > 0.05 ? bad(`${f2(c.pool)} litres of water`) + ' lie at the bottom. Drain them.' : c.ice > 0.05 ? 'The free water is frozen. It melts after landing.' : 'The fuel is getting ' + (c.h < 5 ? 'colder and holds less water.' : 'warmer again.');
  if (m === 'grow') return S.add === 'drain' ? good('Almost no growth.') + ' Without water nothing can live here.' : S.add === 'bio' ? good('The biocide stops the growth.') + ' The water must still be drained.' : c.clog > 0.2 ? bad('The strainer is getting blocked.') : c.g > 0.1 ? 'Slime grows between water and fuel.' : 'There is water at the bottom. Growth starts slowly.';
  if (m === 'cold') { const q = R.cold({ g: S.cg, sat: S.sat, act: S.act }); return q.on < 0 ? good('The limit is not reached in 8 hours.') + ` Lowest value: ${tC(q.min)}.` : c.T <= q.fz ? bad('Below the freezing point.') + ' Wax forms in the fuel.' : q.on > S.t ? `The limit of ${tC(q.lim)} is reached after <b>${f1(q.on)} hours</b>.` : S.act === 'none' ? bad('Below the limit.') + ' Descend or fly faster.' : S.act === 'desc' ? good('It gets no colder than ') + `<b>${tC(q.min)}</b>.` : bad('Not enough.') + ` It still falls to ${tC(q.min)}.`; }
  if (m === 'ice') return S.add === 'fsii' ? good('No ice.') + ' The water stays liquid and passes through.' : c.block > 0.3 ? bad('Ice blocks the tubes.') + ' The engine gets too little fuel.' : c.line > 0.3 ? 'Soft ice covers the wall of the pipe. The engine runs normally.' : 'Fuel flows freely.';
  if (S.place === 'jet') {
    if (m === 'fill') return c.full ? bad('The tanks are full.') + ` At this temperature only ${fmt(c.want * c.d)} kg fit in.` : c.done ? good('Preselected mass reached.') + ' All valves are closed.' : c.ctr > 0 ? 'The wing tanks are full. The centre tank fills.' : 'The wing tanks fill first.';
    if (m === 'calc') { const u = c.u; return `Dipstick: ${fmt(DIP)} l × ${S.fac.toFixed(2)} = ${fmt(u.think)} "kg".<br>Missing: ${fmt(NEED)} − ${fmt(u.think)} = ${fmt(NEED - u.think)} "kg".<br>Order: ${fmt(NEED - u.think)} ÷ ${S.fac.toFixed(2)} = <b>${fmt(u.add)} l</b>.<br>` + (S.fac < 1 ? good('Correct.') : bad(`In fact ${fmt(u.kg)} kg.`) + ' The number 1.77 gives pounds, not kilograms.'); }
    if (m === 'spill') return c.stop ? good('Flow stopped') + (c.out > 0 ? `, but ${fmt(c.out)} litres are on the ground.` : ' before fuel reached the ground.') : c.out > 0 ? bad('Fuel runs onto the ground.') + ' Release the switch.' : c.surge > 0 ? 'The surge tank takes the overflow.' : 'The tank is almost full. The valve does not close.';
    return m === 'zones' ? 'Inside the red circles: no ignition source, no engine, no unnecessary equipment.' : 'Allowed only with Jet A or Jet A-1. The crew must be able to evacuate at any time.';
  }
  if (m === 'fill') return S.bond ? good('Same potential.') + ' No spark is possible.' : bad('No bonding cable.') + ' A spark can ignite the vapour at the filler.';
  if (m === 'nozzle') return S.noz === 'av' ? good('It fits, and it is the right fuel.') : S.noz === 'jet' ? good('It does not fit.') + ' The shape stops the mistake.' : bad('It fits, but it is the wrong fuel.') + ' Only the label and the colour warn you.';
  if (m === 'drain') return { ok: good('Blue, clear, no water.'), water: bad('Water below the fuel.') + ' Drain again until only blue comes.', allwater: bad('Only water.') + ' There is no line and no blue colour.', jet: bad('Wrong fuel mixed in.') + ' The blue has gone pale and it smells of kerosene.' }[S.smp];
  return S.j < 0.02 ? good('The right fuel.') + ' Normal climb.' : !R.misRun(S.j).fails ? 'The mixture has an octane number of about ' + Math.round(R.mon(S.j)) + '. The engine still runs, ' + bad('but do not fly.') : c.p < 0.4 && S.t > LOSS ? bad('Detonation and loss of power.') + ' Nose down, land straight ahead.' : 'The engine runs on the Avgas left in the lines.';
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = mode(), k = cur, p = S.place;
  if (p === 'lab') {
    if (m === 'flash' && FP.now) c = { lean: ['green', 'Too lean', 'No fire'], burn: ['red', 'Right mixture', 'Flash!'], rich: ['amber', 'Too rich inside', 'Burns at the opening'] }[FP.now]; else if (m === 'boil' && BO.b > 0.05) c = ['red', 'Vapour lock', 'The fuel boils'];
    else if (m === 'cold') { const w = CO.L.filter(q => R.wax(q.k, S.ct) > 0); if (w.length) c = ['amber', tC(S.ct), 'Wax in ' + (w.length > 2 ? 'most samples' : w.map(q => R.G[q.k].n).join(', '))]; }
  } else if (m === 'water') { const h = S.t; c = h < 5 && k.ice > 0.05 && S.add !== 'fsii' ? ['blue', R.phaseW(h), 'Water freezes'] : h < 5 ? ['blue', R.phaseW(h), S.add === 'fsii' && k.ice > 0.05 ? 'Water stays liquid' : k.sus > 0.02 ? 'Water drops appear' : 'Fuel cools down'] : h < 5.6 ? ['blue', 'Descent', 'Moist air enters'] : S.drained ? ['green', 'Sump', 'Drained'] : h < 9 ? ['amber', 'Parked', 'Ice melts, water sinks'] : ['amber', h > 18 ? 'Next morning' : 'Night', 'Water at the bottom']; }
  else if (m === 'grow') c = k.clog > 0.25 ? ['red', 'Week ' + Math.floor(S.t), 'Strainer blocked'] : k.g > 0.12 ? ['amber', 'Week ' + Math.floor(S.t), 'Slime grows'] : ['green', 'Week ' + Math.floor(S.t), S.add ? 'Tank stays clean' : 'Water at the bottom'];
  else if (m === 'cold') { const q = R.cold({ g: S.cg, sat: S.sat, act: S.act }); c = k.T <= q.fz ? ['red', 'Fuel ' + tC(k.T), 'Wax in the fuel'] : k.T <= q.lim ? S.act === 'none' ? ['amber', 'Fuel ' + tC(k.T), 'Limit reached'] : ['green', 'Fuel ' + tC(k.T), S.act === 'desc' ? 'Descend' : 'Fly faster'] : ['blue', 'Cruise', 'Fuel ' + tC(k.T)]; if (c[0] === 'green' && S.act === 'fast' && k.T < q.lim - 2) c = ['amber', 'Fuel ' + tC(k.T), 'Speed is not enough']; }
  else if (m === 'ice') c = k.block > 0.4 ? idle2(k) : k.move > 0.05 ? ['amber', 'High fuel flow', 'Ice breaks loose'] : k.want > 0.5 ? S.idle === 'idle' && S.t > 50 ? ['green', 'Ice melted', 'Full fuel flow'] : ['green', 'More thrust', 'Fuel flows freely'] : S.t > 44 && S.idle === 'idle' ? ['blue', 'Idle', 'Ice melts'] : ['blue', 'Cruise', k.line > 0.15 ? 'Ice in the pipe' : S.add === 'fsii' ? 'No ice' : 'Cold fuel'];
  else if (p === 'jet') { if (m === 'fill') c = k.done ? ['green', 'Finished', 'Valves closed'] : S.t < 0.25 ? ['blue', 'Ready', 'Hose connected'] : ['blue', 'Refuelling', k.ctr > 0 ? 'Centre tank' : 'Wing tanks']; else if (m === 'calc') c = k.kg < NEED - 50 ? ['red', 'Wrong factor', fmt(k.kg) + ' kg on board'] : ['green', 'Right factor', fmt(k.kg) + ' kg on board']; else if (m === 'spill') c = k.stop ? ['green', 'Switch released', 'Flow stopped'] : k.out > 0 ? ['red', 'Overflow', 'Fuel on the ground'] : k.surge > 0 ? ['amber', 'Valve open', 'Surge tank fills'] : ['blue', 'Refuelling', 'Tank almost full']; }
  else if (m === 'fill') { const t = S.t; c = !S.bond && t > 7 ? ['red', 'Static electricity', t < 8.3 ? 'Spark!' : 'Fire at the filler'] : t < 2 ? ['blue', 'Step 1', S.bond ? 'Connect the cable' : 'Cable forgotten'] : t < 6 ? ['blue', 'Step 2', 'Open the cap'] : t < 12 ? ['blue', 'Step 3', 'Nozzle in the filler'] : t < 55 ? ['green', 'Step 4', 'Fuel flows'] : ['blue', 'Step 5', t < 58 ? 'Nozzle out' : 'Close the cap']; }
  else if (m === 'nozzle') c = { av: ['green', 'Avgas nozzle', 'It fits'], jet: ['amber', 'Jet nozzle', 'Too wide'], jr: ['red', 'Narrow jet nozzle', 'It fits: wrong fuel'] }[S.noz];
  else if (m === 'drain') { if (S.t > 5) c = { ok: ['green', 'Sample', 'Good fuel'], water: ['amber', 'Sample', 'Water at the bottom'], allwater: ['red', 'Sample', 'Only water'], jet: ['red', 'Sample', 'Wrong fuel'] }[S.smp]; }
  else if (m === 'mis') { const t = S.t; c = t < 4 ? ['blue', 'Start', 'Engine runs'] : t < 11 ? ['blue', 'Run-up', 'All normal'] : k.sick > 0.05 && t > LOSS && k.p < 0.95 ? k.p < 0.4 ? k.y < 0.5 ? ['amber', 'On the ground', 'Stopped straight ahead'] : ['red', 'No power', 'Land straight ahead'] : ['red', 'Detonation', 'Power falls'] : k.y > 1 ? [S.j > 0.02 ? 'amber' : 'green', 'Climb', S.j > 0.02 ? 'Still Avgas in the lines' : 'Full power'] : ['blue', 'Take-off run', Math.round(k.v * 1.944) + ' kt']; }
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}
const idle2 = k => S.idle === 'idle' && S.t > 44 ? ['blue', 'Idle', 'Warm tubes melt the ice'] : ['red', 'Tubes blocked', 'Too little fuel'];

/* ---------- Handeln ---------- */
const HOME = { lab: 'grades', tank: 'water', jet: 'fill', ga: 'fill' };
// Ort und Versuch wählen, ohne die übrigen Einstellungen zu verlieren
function to(p, m, t, view) { const key = { lab: 'exp', tank: 'tp', jet: 'jt', ga: 'gp' }[p]; if (S.place === p && S[key] === m) { if (t !== undefined) setTime(t); if (view) go(view); return; } S[key] = m; if (p === 'tank' && (m === 'ice' ? !['', 'fsii'].includes(S.add) : m === 'water' ? !['', 'fsii'].includes(S.add) : m === 'grow' ? S.add === 'fsii' : false)) S.add = ''; S.play = false; setPlace(p, t || 0, view); }
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), P = v.split(':');
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { setTime(+v); S.play = +v === 0; }
  else if (k === 'go') { to(P[0], P[1], P[2] ? +P[2] : 0); S.play = !!runT(); }
  else if (k === 'pick') { S.pickG = v; if (S.view !== 'all') go('g_' + v); }
  else if (k === 'fgt') { S.fg = P[0]; S.lt = +P[1]; to('lab', 'flash'); dip.t = 0; } else if (k === 'lt') { S.lt = +v; dip.t = 0; } else if (k === 'fg') { S.fg = v; dip.t = 0; }
  else if (k === 'bo') { S.fg = P[0]; S.lt = +P[1]; S.ft = +P[2]; to('lab', 'boil'); } else if (k === 'dt') S.dt = +v; else if (k === 'ct') S.ct = +v; else if (k === 'ppm') S.ppm = +v;
  else if (k === 'ad') { S.add = v; if (S.tp === 'ice') { S.idle = ''; setTime(20); S.play = true; } else if (S.tp === 'grow' && !S.play && S.t < 0.5) S.play = true; }
  else if (k === 'id') { S.idle = v; S.add = ''; setTime(28); S.play = true; } else if (k === 'cg') S.cg = v; else if (k === 'sat') S.sat = +v; else if (k === 'ac') { S.act = v; if (S.t > 7.5 || S.t < 4.8) setTime(5); S.play = true; }
  else if (k === 'drain') { if (S.t < 14) setTime(20); S.play = false; S.drained = false; S.drain = true; DJ.t0 = tkT; go('smp'); }
  else if (k === 'fac') S.fac = +v; else if (k === 'st') { S.stop = v === '1'; if (S.stop) { setTime(Math.max(1, S.t)); } else setTime(0.4); S.play = true; }
  else if (k === 'bd') { S.bond = v === '1'; setTime(0); S.play = true; } else if (k === 'noz') S.noz = v; else if (k === 'smp') { S.smp = v; setTime(0); S.play = true; if (S.view !== 'cup') go('cup'); } else if (k === 'j') { S.j = +v; setTime(0); S.play = true; }
  changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), P = v.split(':');
  switch (k) {
    case 'view': return S.view === v; case 'go': return S.place === P[0] && mode() === P[1]; case 'pick': return tempG() === v; case 'fgt': return S.fg === P[0] && S.lt === +P[1]; case 'lt': return S.lt === +v; case 'fg': return S.fg === v; case 'bo': return S.fg === P[0] && S.lt === +P[1] && S.ft === +P[2];
    case 'dt': return S.dt === +v; case 'ct': return S.ct === +v; case 'ppm': return S.ppm === +v; case 'ad': return S.add === v; case 'id': return S.idle === v && S.add !== 'fsii'; case 'cg': return S.cg === v; case 'sat': return S.sat === +v; case 'ac': return S.act === v; case 'drain': return S.drain; case 'fac': return S.fac === +v; case 'st': return S.stop === (v === '1');
    case 'bd': return S.bond === (v === '1'); case 'noz': return S.noz === v; case 'smp': return S.smp === v; case 'j': return Math.abs(S.j - v) < 0.001;
  } return false;
}
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const slide = (id, fn) => $(id + 'Sl').addEventListener('input', e => { fn(+e.target.value); changed(); syncUi(); });
slide('#lt', v => { S.lt = v; dip.t = 0; }); slide('#ft', v => { S.ft = v; }); slide('#dt', v => { S.dt = v; }); slide('#ct', v => { S.ct = v; }); slide('#pm', v => { S.ppm = v; }); slide('#sa', v => { S.sat = v; }); slide('#kg', v => { S.kg = v; setTime(S.t); }); slide('#jt', v => { S.jT = v; setTime(S.t); }); slide('#mj', v => { S.j = v / 100; setTime(S.t); });
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!runT()) return; if (!S.play && S.t >= runT() - 0.02) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === ' ') { togglePlay(); e.preventDefault(); } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && runT()) { S.play = false; setTime(S.t + (e.key === 'ArrowRight' ? 1 : -1) * runT() / 60); syncUi(); e.preventDefault(); }
});
const fmtT = t => S.place === 'tank' ? S.tp === 'grow' ? 'week ' + Math.floor(t + 0.001) : S.tp === 'ice' ? Math.round(t) + ' s' : f1(t) + ' h' : S.place === 'jet' && S.jt === 'fill' ? f1(t) + ' min' : S.place === 'jet' ? Math.round(t * 60) + ' s' : Math.round(t) + ' s';
const TITLE = { grades: 'Fuel grades', dens: 'Density', flash: 'Flash point', boil: 'Vapour pressure', cold: 'Freezing point', water: 'Water test', water_t: 'Wing tank', grow: 'Wing tank', cold_t: 'Fuel in cruise', ice: 'Fuel/oil heat exchanger', fill: 'A321neo', calc: 'A321neo', spill: 'Overflow', zones: 'Safety zones', pax: 'Passengers on board', fill_g: 'Cessna 172', nozzle: 'Nozzle and filler', drain: 'Fuel sample', mis: 'Cessna 172' };
const keyOf2 = () => { const m = mode(); return S.place === 'tank' && (m === 'water' || m === 'cold') ? m + '_t' : S.place === 'ga' && m === 'fill' ? 'fill_g' : m; };
function syncUi() {
  $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.act))); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  $$('[data-for]').forEach(b => { const [p, m] = b.dataset.for.split(':'); b.hidden = S.place !== p || !m.split(',').includes(mode()); });
  const sl = (id, v, o) => { const e = $(id + 'Sl'); if (+e.value !== v) e.value = v; setOut(id + 'Out', o); };
  sl('#lt', S.lt, tC(S.lt)); sl('#ft', S.ft, fmt(S.ft) + ' ft'); sl('#dt', S.dt, tC(S.dt)); sl('#ct', S.ct, tC(S.ct)); sl('#pm', S.ppm, S.ppm + ' ppm'); sl('#sa', S.sat, tC(S.sat)); sl('#kg', S.kg, fmt(S.kg) + ' kg'); sl('#jt', S.jT, tC(S.jT)); sl('#mj', Math.round(S.j * 100), Math.round(S.j * 100) + ' %'); $('#lblBtn').checked = S.labels;
  const T0 = runT(); $('#timebar').hidden = !T0; stage.classList.toggle('ar-has-time', !!T0); tSl.max = T0 || 1; tSl.step = (T0 || 1) / 400; tSl.value = S.t; setOut('#tOut', fmtT(S.t));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#hudT', TITLE[keyOf2()]); setLabel(NZL, NOZ[S.noz][0], NOZ[S.noz][1]);
  if (LES) LES.refresh(); changed();
}
function buildInfo() {
  const sp = [['Flash point, Jet A-1', 'at least 38 °C'], ['Freezing point, Jet A / A-1', '−40 / −47 °C'], ['Freezing point, Avgas', '−58 °C'], ['Density, Avgas', '0.72 kg/l'], ['Density, Jet A-1', '0.775 to 0.840 kg/l'], ['Colour, Avgas 100LL', 'blue'], ['Margin to the freezing point', '3 °C'], ['Zones around vents', '3 m'], ['A321neo tanks', '23,490 l'], ['Cessna 172S, usable', '201 l']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.15 && lastPlace) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
function place(dt) {
  cur = compute(); const jm = S.place + S.jt + S.gp; if (OUTD() && place.k !== jm) { place.k = jm; placePeople(); }
  if (S.place === 'lab') { for (const k in EG) EG[k].visible = k === S.exp; placeLab(dt); RDL.forEach((o, i) => setLabel(o, 'Reading ' + (DN[i ? 'a1' : 'll'].r / 1000 || 0).toFixed(3))); }
  else if (S.place === 'tank') { placeTank(dt); if (S.tp === 'cold') setLabel(FTL, 'Fuel temperature ' + tC(cur.T)); }
  else if (S.place === 'jet') placeJet(dt);
  else { placeGa(dt); if (S.gp === 'mis') { const d = CG.position.clone().sub(cg0); if (d.lengthSq() > 1e-9) { camera.position.add(d); controls.target.add(d); if (tw) { tw.p0.add(d); tw.p1.add(d); tw.t0.add(d); tw.t1.add(d); } cg0.copy(CG.position); light(); } } }
  if (OUTD()) {
    if (camera.position.y < 0.15) camera.position.y = 0.15; const cd = camera.position.distanceTo(controls.target); camera.near = clamp(cd * 0.03, 0.01, 2); camera.far = 30000; sky.position.copy(camera.position).setY(0); MASTG.forEach(m => { m.visible = Math.hypot(m.position.x - camera.position.x, m.position.z - camera.position.z) > 50; });
  } else { camera.near = 0.1; camera.far = 300; } camera.updateProjectionMatrix();
}
function panels(now) {
  if (now - lastPanel < 200) return; lastPanel = now; const o = S.place === 'lab' ? 'lab' : S.place === 'tank' ? 'tank' : 'fuel'; if ($('[data-panel=' + o + ']').hidden) return;
  setHtml($('#' + o + 'Txt'), outTxt()); const has = drawChart($('#' + o + 'Cv'), false); $('#' + o + 'Ch').hidden = !has; if (has) { setOut('#' + o + 'T', CHT[keyOf2()] || ''); setHtml($('#' + o + 'Lg'), lgOf().map(([c, t]) => `<span><i style="--c:${c}"></i>${t}</span>`).join('')); }
}
let last = performance.now();
function frame(now, dt) {
  if (S.play && runT()) { S.t += dt * speed(); if (S.t >= runT()) { S.t = runT(); S.play = false; syncUi(); } }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  refit(); place(dt); shift(dt);
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); drawChart(hudCv, true); setOut('#tOut', fmtT(S.t)); if (document.activeElement !== tSl) tSl.value = S.t; }
  renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); setPlace('lab', 0, 'all');
Rahmen.init({ onTab: n => { if (n === 'lab' && S.place !== 'lab') to('lab', S.exp); else if (n === 'tank' && S.place !== 'tank') { to('tank', S.tp, 0); S.play = true; } else if (n === 'fuel' && !OUTD()) { to('jet', S.jt, 0); S.play = !!runT(); } syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.FUEL3D = { S, R, T, act, go, to, setPlace, setTime, syncUi, camera, controls, LESSONS, scene, renderer, LB, pos: { CPL, VENT, TK, RF, CPT, DOOR, GP0, ST, SILL, CW, DP }, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e4; lastUi = lastPanel = 0; frame(n, dt || 0); } };
