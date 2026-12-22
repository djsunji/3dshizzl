// Start: Ort wählen, Zeit, Kameras, Schilder, Werte, Bedienung, hell/dunkel, Grösse, Bildschleife.
let simT = 0, uiDirty = true, lastPanel = 0;
const PLACES = { ac: ACG, bench: BEN, box: BOX, fus: FUS, con: CON, mat: MAT };
const TABOF = { ac: 'loads', bench: 'structure', box: 'structure', mat: 'structure', fus: 'structure', con: 'fatigue' };
function setPlace(p, view) {
  const ch = S.place !== p; S.place = p;
  for (const k in PLACES) PLACES[k].visible = k === p;
  HALL.visible = p !== 'ac'; renderer.toneMappingExposure = p === 'ac' ? 0.95 : 0.74; SKY.visible = p === 'ac';
  buildViews(); placeAll(0); go(view || 'all', ch); shadows(); changed();
}
function changed() { uiDirty = true; dirty = true; lastPanel = 0; shadows(); }

/* ---------- Kameras: [Name, kurz, Ziel, Ort] ---------- */
const VIEWS = {
  ac: { all: ['Whole aircraft', 'All', [0.5, 3.6, 0], [27, 13, 37]], front: ['From the front', 'Front', [0, 3.6, 0], [52, 9.5, 8]], top: ['Upper skin', 'Top', [-1, 3, 5], [15, 22, 26]], below: ['Lower skin', 'Below', [-1, 3, 6], [13, -14, 25]], gust: ['Along the wing', 'Wing', [0, 3.6, 4], [24, 8.5, 28]] },
  bench: { all: ['All five', 'All', [0, 1.95, 0], [0.6, 2.7, 7.6]], left: ['Tension and compression', 'Tens.', [-2.15, 1.95, 0], [-1.6, 2.5, 4.6]], mid: ['Shear and bending', 'Shear', [0.95, 1.95, 0], [0.95, 2.5, 4.6]], right: ['Torsion', 'Tors.', [2.9, 1.95, 0], [2.5, 2.8, 3.9]] },
  bench1: { one: ['Test piece', 'Piece', [0, 2.0, 0], [1.2, 2.5, 4.3]], neck: ['Close up', 'Close', [0, 2.0, 0], [0.7, 2.2, 2.1]] },
  box: { all: ['Wing box', 'Box', [0.1, 2.55, 0.1], [3.4, 7.2, 5.6]], top: ['Upper skin', 'Top', [0.2, 2.7, 0], [2.4, 7.0, 5.2]], end: ['Along the wing', 'Along', [1.2, 2.7, 0], [8.2, 4.3, 3.0]], below: ['Lower skin', 'Below', [0, 2.6, 0], [2.6, 0.45, 5.6]] },
  fus: { all: ['Whole barrel', 'All', [0, 2.95, 0], [3.7, 5.3, 8.6]], hoop: ['Skin stress', 'Skin', [-0.3, 3.3, 0.4], [1.4, 6.0, 7.2]], cyc: ['From the end', 'End', [0, 3.0, 0], [8.2, 4.4, 4.6]], in: ['Inside', 'In', [-1.6, 3.0, -0.2], [3.9, 3.7, 1.3]], bulk: ['Pressure bulkhead', 'Bulkhead', [-3.2, 3.15, 0.5], [0.9, 3.75, 0.95]], win: ['Windows', 'Win.', null, null], crack: ['Lap joint, close', 'Joint', null, null], msd: ['Rivet row', 'Rivets', null, null], burst: ['Around the crack', 'Crack', null, null] },
  con: { all: ['All three', 'All', [0, 2.35, 0], [0, 3.0, 12.6]], sl: ['Safe-life', 'Safe-life', [-4, 2.55, 0], [-2.9, 3.0, 7.7]], fs: ['Fail-safe', 'Fail-safe', [0, 2.85, 0], [1.1, 3.1, 6.3]], dt: ['Damage tolerance', 'Dam. tol.', [4, 2.75, 0], [3.4, 2.9, 6.8]] },
  mat: { all: ['All three', 'All', [0, 1.35, 0], [0.3, 4.6, 6.0]], al: ['Aluminium', 'Alu', [-2.35, 1.35, 0], [-1.9, 2.7, 2.6]], cf: ['Carbon fibre', 'Carbon', [0, 1.5, 0], [1.4, 2.7, 2.8]], hc: ['Honeycomb', 'Honeyc.', [2.4, 1.35, 0], [2.9, 2.5, 2.8]] },
};
const vkey = () => S.place === 'bench' && S.bench !== 'all' ? 'bench1' : S.place;
function onSkin(x, s, dist, dx, ds) { const p = skinP(x, s, 0), t = s / FR, n = V(0, Math.cos(t), Math.sin(t)); return [p, p.clone().addScaledVector(n, dist).add(V(dx || 0, 0, 0)).addScaledVector(V(0, -Math.sin(t), Math.cos(t)), ds || 0)]; }
function buildViews() {
  const key = vkey(), seg = $('#camSeg'); if (seg._k === key) return; seg._k = key; const HID = { cyc: 1, msd: 1, bulk: 1 };
  seg.innerHTML = Object.entries(VIEWS[key]).filter(e => key !== 'fus' || !HID[e[0]]).map(([v, a]) => `<button type="button" data-v="${v}"><span class="w">${a[0]}</span><span class="s">${a[1]}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const L = VIEWS[vkey()], v = L[id] || Object.values(L)[0]; let t, p;
  if (v[2]) { t = V(...v[2]); p = V(...v[3]); }
  else if (id === 'win') [t, p] = onSkin(FX0 + BAY0(3.5), WINS - 0.02, 1.9, 0.35, -0.2);
  else if (id === 'crack') [t, p] = S.fus === 'crack' ? onSkin(CX, ROW, 0.33, 0.04, 0.035) : onSkin(CX, ROW, 0.52, 0.06, 0.05);
  else if (id === 'msd') [t, p] = onSkin(CX, ROW, 0.3, 0.03, 0.03);
  else [t, p] = onSkin(CX + 0.05, ROW - 0.12, 1.75, 1.45, 1.15);
  const asp = Math.max(0.5, camera.aspect), wide = S.place === 'con' && id === 'all' || S.place === 'bench' && id === 'all' || S.place === 'mat' && id === 'all' ? 1.95 : ['ac', 'bench', 'box', 'mat'].includes(S.place) && id !== 'cf' ? 1.45 : 1.25, f = Math.max(1, wide / asp);
  return { t, p: t.clone().add(p.sub(t).multiplyScalar(f)) };
}
let tw = null;
function go(id, instant) {
  const L = VIEWS[vkey()]; if (!L[id]) id = Object.keys(L)[0]; buildViews();
  S.view = id; const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id, sg = $('#camSeg'); b.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = b.offsetLeft - (sg.clientWidth - b.offsetWidth) / 2; });
  controls.minDistance = S.place === 'fus' ? 0.12 : S.place === 'ac' ? 6 : 0.8; controls.maxDistance = S.place === 'ac' ? 130 : 20;
  camera.near = S.place === 'ac' ? 0.5 : 0.03; camera.far = S.place === 'ac' ? 6000 : 90; camera.updateProjectionMatrix();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 };
}

/* ---------- Schilder ---------- */
const at = (p, f) => () => S.place === p && (!f || f());
const wp = (sd, s, f, u) => { const p = A321.W[sd].pt(s, f, u); p.y += wAt(s); return p; };
label('Lift', 'spread along the wing', LC.lift, () => wp(1, 9.8, 0.36, true).add(V(0, 0.4 + 3.1 * AC.n * 0.8, 0)), at('ac', () => S.arrows && S.air !== 'ground' && AC.n > 0.2), 1);
label('Weight', 'fuselage and payload', LC.wt, () => V(10.5, -1.9 * Math.max(0.4, AC.n) + 0.6, 0), at('ac', () => S.arrows && S.air !== 'ground' && AC.n > 0.2), 2);
label('Engine', 'pulls the wing down', LC.wt, () => V(A321.OX - A321.DIM.eng.x - 1.6, A321.DIM.eng.y - 2.6 + wAt(R.ENG_S), A321.DIM.eng.z), at('ac', () => S.arrows && S.air !== 'ground' && AC.n > 0.2), 4);
label('Fuel', 'in the wing tanks', LC.fuel, () => wp(1, 9.4, 0.45, false).add(V(0, -1.2, 0)), at('ac', () => S.arrows && S.fuel > 1 && S.air !== 'ground' && AC.n > 0.2), 3);
const UP_L = label('Upper skin', '', '#1d6fe0', () => wp(1, 8.4, 0.4, true), at('ac', () => S.heat && !S.arrows && S.view !== 'below'), 1);
const LO_L = label('Lower skin', '', '#d62828', () => wp(1, 8.4, 0.5, false), at('ac', () => S.heat && !S.arrows && S.view !== 'top'), 1);
label('Ground reaction', 'on the landing gear', LC.react, () => V(A321.OX - A321.DIM.mlg.x + 2.2, 3.4, A321.DIM.mlg.z), at('ac', () => S.arrows && S.air === 'ground'), 1);
BARS.forEach(o => label(o.n, ['stretches', 'squeezes', 'slides', 'stretches and squeezes', 'twists'][o.i], ['#d62828', '#1d6fe0', '#7c3aed', '#e8590c', '#7c3aed'][o.i], () => V(o.x, 0.86, 0.68), at('bench', () => S.bench === 'all'), 1));
const TP_L = label('Test piece', 'aluminium', '#1d6fe0', () => V(0.2, 2.35, 0.17), at('bench', () => S.bench !== 'all'), 1);
label('Spar', 'shear and bending', '#7f8f9f', () => boxPoint(1.6, 0.05, bxC(0.75)), at('box'), 1);
label('Rib', 'shape of the wing', '#c98f3a', () => boxPoint(BX.x0 + 0.06 + 7 * 0.6978, 0.1, 0.15), at('box', () => !S.cover), 2);
label('Stringer', 'stops buckling', '#8a9444', () => boxPoint(2.35, 0.21, -0.25), at('box', () => !S.cover && S.stri), 3);
label('Skin', 'bending and torsion', '#b8c0c8', () => boxPoint(-1.5, 0.29, 0.1), at('box', () => !S.cover), 4);
label('Upper skin', '', '#1d6fe0', () => boxPoint(-0.6, 0.28, 0), at('box', () => S.cover), 2);
label('Aluminium alloy', 'skin and stringers, with corrosion', '#8f9aa6', () => V(-2.35, 1.72, -0.4), at('mat'), 1);
label('Carbon fibre laminate', '0°, ±45° and 90° layers', '#3b4654', () => V(0, 2.05, 0), at('mat'), 1);
label('Honeycomb sandwich', 'light core, thin skins', '#d9b463', () => V(2.35, 1.95, 0), at('mat'), 1);
const fusOpen = () => ['all', 'in', 'cyc'].includes(S.view);
label('Frame', 'ring', '#7f97b5', () => skinP(FX0 + BAY0(9), 0.5, -0.05), at('fus', fusOpen), 2);
label('Stringer', 'lengthwise', '#8a9444', () => skinP(1.35, 1.45, -0.03), at('fus', fusOpen), 3);
label('Floor beam', '', '#a8b2bd', () => V(FX0 + BAY0(10), FC - 0.55, 1.1), at('fus', fusOpen), 4);
label('Pressure bulkhead', 'dome', '#a3ab55', () => V(FX0 - 0.55, FC + 0.6, 0.2), at('fus', () => ['all', 'in', 'bulk'].includes(S.view)), 3);
label('Skin', '1.2 mm', '#b8c0c8', () => skinP(-1.6, 1.1, 0), at('fus', () => ['all', 'cyc', 'hoop'].includes(S.view)), 5);
label('Hoop stress', 'around the fuselage', '#d9480f', () => skinP(-1.6, 1.75, 0.08), at('fus', () => FA.hoop[0].visible), 1);
label('Longitudinal stress', 'half as large', '#7c3aed', () => skinP(-1.2, 1.12, 0.08), at('fus', () => FA.lon[0].visible), 1);
label('Window corner', 'stress concentration', '#d62828', () => skinP(FX0 + BAY0(3.5) + 0.19, WINS - 0.19, 0.01), at('fus', () => S.view === 'win' && S.win === 'square' && !FS.burst), 1);
label('Lap joint', 'three rivet rows', '#8f9aa6', () => skinP(CX - 0.09, LAP + 0.045, 0), at('fus', () => ['crack', 'msd', 'burst'].includes(S.view) && !FS.burst), 3);
label('Rivet hole', 'the crack starts here', '#e09a1c', () => skinP(CX, ROW - 0.03, 0), at('fus', () => S.fus === 'crack' && ['crack', 'msd'].includes(S.view) && !FS.burst && FS.a < 0.03), 2);
label('Crack tip', 'highest stress', '#d62828', () => skinP(CX + Math.min(FS.a || 0, 0.12), ROW - 0.03, 0), at('fus', () => S.fus === 'crack' && ['crack', 'msd', 'burst'].includes(S.view) && !FS.burst && FS.a > 0.004 && FS.a < 0.13), 1);
label('Tear strap', 'under the skin', '#d6246e', () => skinP(FX0 + BAY0(4), ROW - 0.24, 0), at('fus', () => S.strap && FS.burst && S.fus === 'crack'), 1);
label('Frame', '', '#7f97b5', () => skinP(FX0 + BAY0(3), ROW - 0.3, 0), at('fus', () => S.view === 'burst'), 3);
label('Front lug', '', '#16a34a', () => V(-0.33, 2.75, 0.12), at('con', () => S.view === 'fs'), 1);
label('Second lug', 'behind it', '#16a34a', () => V(0.3, 2.55, -0.1), at('con', () => S.view === 'fs'), 2);

/* ---------- Werte oben rechts und Ansage ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad) => `<tr><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
function hudHtml() {
  if (S.place === 'ac') return ['Wing', row('Load factor', f2(AC.n) + ' g', AC.n > 2.51 || AC.n < -1.01) + row('Mass', f1(S.zfm + S.fuel) + ' t') + row('Root bending', pct(AC.rootPct) + ' of limit', AC.rootPct > 101) + row('Wing tip', lesVal('tip'))];
  if (S.place === 'bench') { if (S.bench === 'all') return ['', '']; if (S.bench === 'pull') return ['Tensile test', row('Strain', f1(S.eps) + ' %') + row('Stress', mpa(R.sigma(S.eps)), S.eps > 0.47) + row('Stays longer by', S.eps >= 18 ? 'broken' : f1(R.setOf(S.eps)) + ' %', S.eps > 0.5)]; const nf = R.snN(S.sn, S.mat); return ['Fatigue test', row('Material', S.mat === 'al' ? 'Aluminium' : 'Steel') + row('Highest stress', S.sn + ' MPa') + row('Cycles', cyc(Math.min(snNow(), nf)), snNow() >= nf) + row('Breaks at', cyc(nf))]; }
  if (S.place === 'box') return ['Wing box', row('Load', S.load + ' % of limit', S.load > 100) + row('Upper skin', S.box === 'bend' ? (BXS.bk > 0.05 ? 'buckles' : 'compression') : S.box === 'down' ? 'tension' : S.box === 'twist' ? 'shear' : 'bending aft', BXS.bk > 0.05) + row('Lower skin', S.box === 'bend' ? 'tension' : S.box === 'down' ? 'compression' : S.box === 'twist' ? 'shear' : 'bending aft')];
  if (S.place === 'fus') { const c = S.fus === 'crack' || S.fus === 'msd' || S.fus === 'win'; return ['Fuselage skin', (c ? row('Flight cycles', k100(S.N), FS.burst) + row(S.fus === 'msd' ? 'Each crack' : 'Crack length', FS.burst ? 'torn open' : mmL(FS.a), FS.burst) : row('Pressure diff.', f1(FS.dp) + ' psi')) + row('Hoop stress', FS.burst ? '—' : mpa(R.hoop(c ? S.dp : FS.dp))) + (c ? '' : row('Longitudinal', mpa(R.longi(FS.dp))))]; }
    return ['', ''];
}
const callEl = $('#call');
function updCall() {
  let c = null; const r = AC.rootPct;
  if (S.place === 'ac') c = r > 149 ? ['red', 'Ultimate load', 'Must hold for 3 seconds'] : r > 101.5 ? ['red', 'Above the limit', 'Root bending ' + pct(r)] : AC.n > 2.4 || AC.n < -0.95 ? ['amber', 'Limit load', 'No harmful permanent bend'] : null;
  if (S.place === 'bench' && S.bench === 'pull') { const e = S.eps; c = e <= 0.47 ? ['green', 'Elastic', 'Springs back'] : e < 12.9 ? ['amber', 'Plastic', 'Stays longer'] : e < 18 ? ['red', 'Ultimate strength', 'The bar starts to neck'] : ['red', 'Fracture', 'Broken at 18 % strain']; }
  if (S.place === 'bench' && S.bench === 'fat') { const nf = R.snN(S.sn, S.mat); c = snNow() >= nf ? ['red', 'Fatigue failure', 'Broken after ' + cyc(nf) + ' cycles'] : S.u >= 0.999 ? ['green', 'Still whole', nf === Infinity ? 'Below the fatigue limit' : '100 million cycles'] : null; }
  if (S.place === 'box' && BXS.bk > 0.05) c = ['red', 'Buckling', 'Upper skin gives way'];
  if (S.place === 'fus') { if (S.fus === 'flight') c = ['blue', 'One flight', FS.fl.ph]; if (FS.burst) c = S.fus === 'win' ? ['red', 'Tank test', 'Failed after about 3,060 cycles'] : S.fus === 'msd' ? ['red', 'Cracks joined', 'Large part of the skin lost'] : S.strap ? ['amber', 'Tear stopped', 'Pressure escapes through a flap'] : ['red', 'Fast fracture', 'Runs through several bays']; }
  const k = c ? c.join() : ''; if (callEl._k === k) return; callEl._k = k; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}</b><span>${c[2]}</span>` : ''; if (c) $('#hint').classList.add('gone');
}

/* ---------- Zeitleiste: je Ort eine andere Grösse ---------- */
const tSl = $('#tSl');
// bis kurz nach dem Bruch, ohne Bruch bis 100 Millionen
const snEnd = () => { const n = R.snN(S.sn, S.mat); return n === Infinity ? 1 : Math.min(1, (Math.log10(n) + 0.02 - 2) / 6); };
function tl() {
  if (S.place === 'bench' && S.bench === 'fat') return { get: () => S.u, set: v => { S.u = v; }, max: snEnd(), rate: 0.09, out: () => cyc(Math.min(snNow(), R.snN(S.sn, S.mat))) };
  if (S.place === 'fus' && S.fus === 'flight') return { get: () => S.t, set: v => { S.t = v; }, max: R.FL.T, rate: 7, out: () => Math.round(S.t) + ' min' };
  if (S.place === 'fus' && (S.fus === 'crack' || S.fus === 'msd' || S.fus === 'win')) { const m = cycMax(), c = crN(), u = S.N / c; return { get: () => S.N, set: v => { S.N = v; }, max: m, rate: m / 26 * (u > 0.88 && u < 1.0 ? 0.35 : 1), out: () => k100(S.N) }; }
  if (S.place === 'con') return { get: () => S.cN, set: v => { S.cN = v; }, max: R.CON.T, rate: 2000, out: () => k100(S.cN) };
  return null;
}
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { const t = tl(); if (t && !S.play && t.get() >= t.max - 1e-6) { t.set(0); FS.burst = false; } S.play = !S.play; S.instant = false; changed(); syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { const t = tl(); if (t) t.set(0); FS.burst = false; S.play = true; changed(); syncUi(); });
tSl.addEventListener('input', () => { const t = tl(); if (!t) return; S.play = false; S.instant = true; t.set(+tSl.value); changed(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });

/* ---------- Bedienung ---------- */
const setOut = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
document.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => { const p = b.dataset.pl; if (p && (S.place !== p)) { leaveLesson(); setPlace(p, b.dataset.vw || 'all'); } act(b.dataset.act); if (b.dataset.vw) go(b.dataset.vw); }));
function leaveLesson() { S.play = true; S.corr = false; S.heat = true; S.arrows = true; }
document.querySelectorAll('[data-place]').forEach(b => b.addEventListener('click', () => { const [p, o] = b.dataset.place.split('/'); leaveLesson(); if (p === 'bench') { S.bench = o; S.u = 0; } if (p === 'fus') { S.fus = o; S.N = 0; S.t = 0; S.dp = 8.1; S.win = 'oval'; FS.burst = false; } if (p === 'box') { S.box = 'bend'; S.load = 60; S.cover = false; } if (p === 'con') S.cN = 0; setPlace(p, o === 'crack' ? 'crack' : o === 'press' ? 'hoop' : o && p === 'bench' && o !== 'all' ? 'one' : 'all'); changed(); syncUi(); }));
const slid = (id, fn) => $(id).addEventListener('input', e => { fn(+e.target.value); changed(); syncUi(); });
slid('#nSl', v => { S.n = v; S.air = 'fly'; }); slid('#zfSl', v => { S.zfm = v; if (S.zfm + S.fuel > 97) S.fuel = Math.max(0, 97 - S.zfm); }); slid('#fuSl', v => { S.fuel = Math.min(v, Math.max(0, 97 - S.zfm)); });
slid('#epSl', v => { S.eps = v; S.play = false; }); slid('#ldSl', v => { S.load = v; }); slid('#dpSl', v => { S.dp = v; if (S.fus === 'flight') S.fus = 'press'; }); slid('#snSl', v => { S.sn = v; S.u = 0; S.play = true; }); slid('#cdSl', v => { S.dp = v; S.N = Math.min(S.N, cycMax()); });
const sw = (id, k) => $(id).addEventListener('change', e => { S[k] = e.target.checked; changed(); syncUi(); });
sw('#heatBtn', 'heat'); sw('#arrBtn', 'arrows'); sw('#striBtn', 'stri'); sw('#covBtn', 'cover'); sw('#corrBtn', 'corr'); sw('#strapBtn', 'strap');
function syncUi() {
  buildViews(); if (!VIEWS[vkey()][S.view]) go(Object.keys(VIEWS[vkey()])[0]);
  HEAT.value = S.heat ? 1 : 0; const sv = (id, v) => { if (document.activeElement !== $(id)) $(id).value = v; };
  $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', (!b.dataset.pl || b.dataset.pl === S.place) && lesActive(b.dataset.act)));
  const cur = S.place === 'bench' ? 'bench/' + S.bench : S.place === 'fus' ? 'fus/' + (S.fus === 'flight' || S.fus === 'win' ? 'press' : S.fus) : S.place; $$('[data-place]').forEach(b => b.setAttribute('aria-pressed', b.dataset.place === cur));
  $$('[data-box]').forEach(b => { b.hidden = !b.dataset.box.split(' ').includes(cur); });
  sv('#nSl', S.n); setOut('#nOut', f2(S.n) + ' g'); sv('#zfSl', S.zfm); setOut('#zfOut', f1(S.zfm) + ' t'); sv('#fuSl', S.fuel); setOut('#fuOut', f1(S.fuel) + ' t');
  sv('#epSl', S.eps); setOut('#epOut', f1(S.eps) + ' %'); sv('#ldSl', S.load); setOut('#ldOut', S.load + ' % of limit'); sv('#dpSl', S.dp); setOut('#dpOut', f1(S.dp) + ' psi'); sv('#cdSl', S.dp); setOut('#cdOut', f1(S.dp) + ' psi');
  const sn = $('#snSl'); sn.min = S.mat === 'al' ? 120 : 350; sn.max = S.mat === 'al' ? 450 : 950; sn.value = S.sn; setOut('#snOut', S.sn + ' MPa');
  $('#heatBtn').checked = S.heat; $('#arrBtn').checked = S.arrows; $('#striBtn').checked = S.stri; $('#covBtn').checked = S.cover; $('#corrBtn').checked = S.corr; $('#strapBtn').checked = S.strap;
  const pl = R.plan(S.dp, S.insp); $('#planTbl').innerHTML = [['Can be found from', k100(pl.nd) + ' cycles'], ['Critical', k100(pl.nc) + ' cycles'], ['Window', k100(pl.win) + ' cycles'], ['Inspect every', k100(pl.step) + ' cycles']].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('');
  const t = tl(); $('#timebar').hidden = !t; document.body.classList.toggle('no-time', !t); if (t) { tSl.max = t.max; tSl.step = t.max > 1000 ? 10 : 0.001; tSl.value = t.get(); setOut('#tOut', t.out()); }
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  const lg = $('#legend'); lg.hidden = !S.heat || S.place === 'mat' || S.corr || S.place === 'fus' && S.fus === 'flight'; const f = S.place === 'fus' || S.place === 'con'; lg.className = f ? 'ten' : ''; $('#lgSh').hidden = !(S.place === 'box' || S.place === 'bench' && S.bench === 'all');
  if (LES) { LES.refresh(); lesAfter(); }
  uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  $('#specs').innerHTML = [['Factor of safety', '1.5'], ['Limit load factor, large aeroplanes', '+2.5 / −1.0 g'], ['With flaps extended', '+2.0 g'], ['Ultimate load held for', 'at least 3 s'], ['Cabin pressure in cruise', 'about 8 psi'], ['Load on 1 m² of skin at 8.1 psi', 'about 5.7 t'], ['Hoop : longitudinal stress', '2 : 1'], ['Comet G-ALYP', '1,290 flights'], ['Comet tank test', 'about 3,060 cycles'], ['Aloha 243', '89,680 cycles']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse, hell und dunkel ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const a0 = camera.aspect; camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a0 - camera.aspect) > 0.05) go(S.view, true); dirty = true; uiDirty = true; }
window.addEventListener('resize', resize);
const themeCh = () => { applyTheme(); changed(); };
new MutationObserver(themeCh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeCh);

/* ---------- Bildschleife ---------- */
let trT = 0;
function placeAll(dt) {
  simT += dt; skyU.uFly.value += dt * 0.06;
  if (S.place === 'ac') {
    const gr = S.air === 'ground', n = gr ? 1 : S.air === 'gust' ? R.gust(simT) : S.n; APRON.visible = gr; CLOUDS.g.visible = !gr; skyU.uGnd.value = gr ? 1 : 0;
    // weich zum neuen Lastvielfachen
    placeAll.n = dt > 0 ? lerp(placeAll.n === undefined ? n : placeAll.n, n, 1 - Math.exp(-dt * (S.air === 'gust' ? 25 : 4))) : n; if (Math.abs(placeAll.n - n) < 0.002) placeAll.n = n;
    if (placeAll.g !== gr) { placeAll.g = gr; A321.pose({ gear: gr ? 1 : 0 }); shadows(); }
    placeAc({ n: placeAll.n, zfm: S.zfm, fuel: S.fuel, ground: gr }); if (!gr) CLOUDS.step(dt);
    trT += dt; if (trT > 0.06) { trT = 0; TRACE.push(AC.rootPct); if (TRACE.length > 160) TRACE.shift(); }
    keyL.position.copy(SUN).multiplyScalar(60); hemiL.intensity = TH.hemi; keyL.intensity = TH.key;
    setLabel(UP_L, 'Upper skin', AC.rootPct >= 0 ? 'compression' : 'tension'); setLabel(LO_L, 'Lower skin', AC.rootPct >= 0 ? 'tension' : 'compression');
  } else { keyL.position.set(8, 14, 9); hemiL.intensity = TH.hemi * 0.42; keyL.intensity = TH.key * 0.95; }
  if (S.place === 'bench') { placeBench(dt); setLabel(TP_L, 'Test piece', S.bench === 'fat' && S.mat === 'st' ? 'steel' : 'aluminium'); }
  if (S.place === 'box') placeBox(dt); if (S.place === 'fus') { placeFus(dt); if (FS.go && dt > 0) { const v = FS.go; FS.go = null; syncUi(); if (S.view !== v) go(v); } } if (S.place === 'con') placeCon(dt);
}
function drawPanels(now) {
  if (now - lastPanel < 250) return; lastPanel = now; const vis = id => { const e = $(id); return e && e.offsetParent !== null; };
  if (vis('#bmCv')) drawBM(); if (vis('#ssCv')) drawSS(); if (vis('#snCv')) drawSN(); if (vis('#flCv')) drawFlight(); if (vis('#crCv')) drawCrack(); lesAfter();
}
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  const t = tl(); if (t && S.play) { t.set(Math.min(t.max, t.get() + dt * t.rate)); if (t.get() >= t.max) { S.play = false; syncUi(); } }
  placeAll(dt);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false; const [ti, h] = hudHtml(); setOut('#hudT', ti); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } $('#hud').classList.toggle('empty', !h);
    const tc = $('#trace'); tc.hidden = !(S.place === 'ac' && S.air === 'gust'); if (!tc.hidden) drawTrace(); if (t) { setOut('#tOut', t.out()); if (document.activeElement !== tSl || S.play) tSl.value = t.get(); } updCall();
  }
  renderer.render(scene, camera); updLabels(); drawPanels(now);
}
function tick(now) { if (window.STR.stop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
const TAB0 = { loads: ['ac', 'all'], structure: ['box', 'all'], fatigue: ['fus', 'crack'] };
Rahmen.init({ onTab: n => { const t = TAB0[n]; const ok = !t || n === 'loads' && S.place === 'ac' || n === 'structure' && (['box', 'mat'].includes(S.place) || S.place === 'bench' && S.bench !== 'fat' || S.place === 'fus' && ['press', 'flight', 'win'].includes(S.fus)) || n === 'fatigue' && (S.place === 'con' || S.place === 'bench' && S.bench === 'fat' || S.place === 'fus' && ['crack', 'msd'].includes(S.fus)); if (!ok) { leaveLesson(); if (n === 'structure') { S.box = 'bend'; S.load = 60; S.cover = false; } if (n === 'fatigue') { S.fus = 'crack'; S.N = 0; S.dp = 8.1; S.win = 'oval'; FS.burst = false; } if (n === 'loads') { S.air = 'fly'; S.n = 1; } setPlace(t[0], t[1]); } changed(); syncUi(); }, onLayout: resize });
setPlace('ac', 'all'); resize(); syncUi(); go('all', true);
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
