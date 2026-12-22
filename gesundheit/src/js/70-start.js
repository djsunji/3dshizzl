// Start: Teil wählen, Zeit, Kameras, Beschriftungen, Anzeigen (oben rechts und im Menü), Bedienung, Bildschleife.
scene.add(PILOT); PILOT.visible = false;
/* ---------- Läufe ---------- */
const memo = f => { let k = null, v = null; return (...a) => { const q = a.join('|'); if (q !== k) { k = q; v = f(...a); } return v; }; };
const mDive = memo((D, bt, W, A) => R.diveRun({ D, bt, W, A })), mAlt = memo((H, pre) => R.altRun({ H, pre })), mBot = memo(s => R.bottle(s === true)), mGerm = memo((T0, h) => R.germs(T0, h));
const dRun = () => S.src === 'alt' ? mAlt(S.H, S.pre) : mDive(S.D, S.bt, S.W, S.A);
const DIVES = ['sea', 'body', 'vessel'], isDive = () => DIVES.includes(S.mode), inCk = () => S.mode === 'meal' || S.mode === 'fumes';
const lerpRun = (r, t) => { const x = clamp(t / r.dt, 0, r.run.length - 1), i = Math.floor(x), a = r.run[i], b = r.run[Math.min(i + 1, r.run.length - 1)], o = {}; for (const k in a) o[k] = lerp(a[k], b[k], x - i); return o; };
const runT = () => isDive() ? 100 : { bottle: 24, tray: 12, meal: R.FL, mos: 24, mal: R.MD, merc: R.MH, fumes: 60 }[S.mode] || 0;
const speed = () => isDive() ? 4 : { bottle: 1, tray: 0.6, meal: 0.45, mos: 1.5, mal: 1.1, merc: 3, fumes: 1.6 }[S.mode] || 1;
let uiDirty = true, lastPanel = 0, cur = null;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function setTime(t) { S.t = clamp(t, 0, runT()); changed(); }
// Beim Wechsel zwischen Tauchgang, Gefäss und Körper bleibt die Zeit stehen: alle drei zeigen denselben Lauf
function setMode(m, t, view) {
  if (m === 'sea') S.src = 'dive'; S.mode = m;
  if (m === 'meal' || m === 'fumes' || m === 'ac') buildAC();
  SEA.visible = m === 'sea'; BLOOD.visible = m === 'vessel' || m === 'mal'; BOT.visible = m === 'bottle'; FOOD.visible = m === 'tray'; MOS.visible = m === 'mos'; GLB.visible = m === 'globe'; HG.visible = m === 'merc'; PILOT.visible = m === 'body' || m === 'route';
  CKP.visible = m === 'ac' || inCk(); ROUTE.visible = STOM.visible = KIDN.visible = m === 'route'; VDOT.visible = VBUB.visible = m === 'vessel'; ACTS(m === 'mal'); CELLS.s4.visible = false;
  if (CKP.visible) { const L = m === 'ac' ? SHOWAC : SHOWCK; for (const k in L) if (E.G[k]) E.G[k].visible = !!L[k]; setSkin(m === 'ac' ? 0.2 : 1); SKYD.visible = m !== 'ac'; for (const k in SPM) SPM[k].g.visible = m === 'ac'; for (const o of AC.cut) o.visible = m === 'ac'; for (const i in HAZE) HAZE[i].visible = m === 'fumes'; }
  if (m === 'globe') paintGlobe();
  keyL.color.copy(lin('#fff6ea')); applyTheme(); keyL.position.set(6, 12, 8);
  buildViews(); setTime(t || 0); place(0); go(view || VIEWS[m][0][0]); changed();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  sea: [['all', 'Whole scene', 'All'], ['diver', 'Diver', 'Diver'], ['plane', 'Cessna 172', 'Plane']],
  body: [['all', 'Whole body', 'Body'], ['joint', 'Knee', 'Knee'], ['chest', 'Lungs', 'Lungs'], ['head', 'Brain', 'Brain']],
  vessel: [['all', 'Vessel', 'Vessel'], ['cell', 'Close up', 'Close']],
  bottle: [['all', 'Bottle', 'Bottle'], ['close', 'Bubbles', 'Bubbles']],
  tray: [['all', 'Meal and lens', 'Meal'], ['lens', 'Lens', 'Lens']],
  meal: [['crew', 'Both pilots', 'Both'], ['capt', 'Captain', 'Capt.'], ['fo', 'First officer', 'F/O']],
  mos: [['both', 'Both', 'Both'], ['ano', 'Anopheles', 'Anoph.'], ['aed', 'Aedes', 'Aedes'], ['bite', 'In the skin', 'Skin']],
  mal: [['all', 'Vessel', 'Vessel'], ['cell', 'Red cells', 'Cells']],
  globe: [['africa', 'Africa', 'Africa'], ['america', 'Americas', 'Amer.'], ['asia', 'Asia', 'Asia']],
  route: [['all', 'Whole body', 'Body'], ['head', 'Head', 'Head'], ['gut', 'Stomach', 'Gut']],
  merc: [['all', 'Whole plate', 'Plate'], ['near', 'Close up', 'Close']],
  ac: [['all', 'Whole aircraft', 'All'], ['spot', 'The substance', 'Spot']],
  fumes: [['crew', 'Both pilots', 'Both'], ['capt', 'Captain', 'Capt.'], ['fo', 'First officer', 'F/O']],
};
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
const fobj = () => S.mode === 'sea' ? S.view === 'diver' ? DIVER : S.view === 'plane' ? PLANE : null : null;
function camPose(id) {
  const asp = Math.max(0.45, camera.aspect), Q = (t, d, k, ref) => ({ t, p: t.clone().addScaledVector(d.normalize(), k * Math.max(1, (ref || 1.25) / asp)) });
  switch (S.mode) {
    case 'sea': if (id === 'diver') return Q(DIVER.position.clone().add(V(0.15, 0.1, 0)), V(0.35, 0.16, 1), 3.4, 1.2); if (id === 'plane') return Q(PLANE.position.clone(), V(0.75, 0.22, 1), 5.6, 1.2); return Q(V(0.2, -1.6, 0), V(0.42, 0.3, 1), 20.5, 1.12);
    case 'body': if (id === 'joint') return Q(V(0.42, 0.5, 0.02), V(1, 0.35, 0.9), 1.15, 1.1); if (id === 'chest') return Q(V(0, 0.98, 0), V(1, 0.14, 0.3), 1.25, 1.05); if (id === 'head') return Q(V(0.0, 1.28, 0), V(1, 0.14, 0.8), 1.15, 1.05); return Q(V(0.2, 0.72, 0), V(1, 0.18, 0.75), 3.0, 1.15);
    case 'vessel': case 'mal': return id === 'cell' ? Q(V(-0.35, 0.05, 0.1), V(0.12, 0.42, 1), 1.8, 1.2) : Q(V(0, -0.02, 0), V(0.16, 0.5, 1), 4.7, 1.45);
    case 'bottle': return id === 'close' ? Q(V(0, 1.75, 0), V(-0.1, 0.12, 1), 3.0, 1.1) : Q(V(0.5, 1.55, 0), V(0.12, 0.16, 1), 6.7, 1.1);
    case 'tray': return id === 'lens' ? Q(V(0.55, 1.33, 0.25), V(0, 0.02, 1), 3.9, 1.15) : Q(V(0.3, 0.75, 0), V(-0.12, 0.42, 1), 6.8, 1.3);
    case 'mos': if (id === 'ano') return Q(V(-0.1, 0.75, 1.15), V(0.25, 0.22, 1), 5.2, 1.3); if (id === 'aed') return Q(V(-0.35, 0.7, -1.2), V(0.5, 0.55, 1), 5.6, 1.3); if (id === 'bite') return Q(V(0.55, 0.05, 1.7), V(0.3, 0.12, 1), 3.4, 1.2); return Q(V(0, 0.5, 0), V(0.42, 0.45, 1), 12.5, 1.3);
    case 'globe': { const c = { africa: [4, 18], america: [2, -72], asia: [12, 100] }[id]; return { t: V(0, 0, 0), p: geo(c[0], c[1], 8.2 * Math.max(1, 1.12 / asp)) }; }
    case 'route': if (id === 'head') return Q(V(0.12, 1.26, 0), V(0.8, 0.16, 1), 1.25, 1.1); if (id === 'gut') return Q(V(0.02, 0.85, 0), V(1, 0.12, 0.55), 1.25, 1.05); return Q(V(0.22, 0.74, 0), V(1, 0.18, 0.95), 3.05, 1.15);
    case 'merc': return id === 'near' ? Q(V(0.15, 0.1, 0.05), V(0.25, 0.55, 1), 2.6, 1.15) : Q(V(0, 0.05, 0), V(0.3, 0.72, 1), 6.6, 1.3);
    case 'ac': if (id === 'spot') { const s = SPOTS[S.spot]; return Q(P(...s.at), V(-s.cam[0], s.cam[1], s.cam[2]), s.r, 1.2); } return Q(P(22, 3.6, 0), V(0.75, 0.42, -1), 47, 1.35);
    default: { const w = id === 'capt' ? -0.56 : id === 'fo' ? 0.56 : 0; return Q(P(2.7, id === 'crew' ? 4.36 : 4.42, w), V(1, id === 'crew' ? 0.72 : 0.45, -w * 0.5), id === 'crew' ? 3.6 : 1.95, 1.0); }
  }
}
let tw = null, lastMode = '';
const FP = V(); // letzte Lage des verfolgten Körpers
function go(id, instant) {
  if (!VIEWS[S.mode].some(v => v[0] === id)) id = VIEWS[S.mode][0][0];
  if (S.mode === 'sea' && id === 'plane' && S.t < R.U.wait) setTime(72); if (S.mode === 'sea' && id === 'diver' && S.t >= R.U.wait) setTime(12);
  if (S.mode === 'mos' && (id === 'ano' || id === 'bite') && R.bite.ano(S.t) < 0.3) setTime(23); if (S.mode === 'mos' && id === 'aed' && R.bite.aed(S.t) < 0.3) setTime(17);
  S.view = id; place(0); const same = lastMode === S.mode; lastMode = S.mode; const ck = inCk(), big = S.mode === 'ac';
  camera.fov = ck ? 40 : 34; camera.near = ck ? 0.04 : big ? 0.4 : 0.05; camera.far = 900; camera.updateProjectionMatrix();
  controls.maxDistance = big ? 130 : ck ? 4 : S.mode === 'sea' ? 45 : S.mode === 'body' || S.mode === 'route' ? 9 : 22; controls.minDistance = big ? 3 : S.mode === 'globe' ? 3 : 0.3; controls.enablePan = S.mode !== 'globe';
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); dirty = true; const fo = fobj(); if (fo) FP.copy(fo.position);
  const c = camPose(id); if (instant || !same || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100, arc: S.mode === 'globe' };
}

/* ---------- Beschriftungen ---------- */
const is = (m, ...v) => () => S.mode === m && (!v.length || v.includes(S.view)), pl = (x, y, z) => () => PILOT.localToWorld(V(x, y, z));
label('Diver', '', '#1d6fe0', () => DIVER.position.clone().add(V(0.1, 0.3, 0)), () => S.mode === 'sea' && DIVER.visible && S.t < R.U.wait, 1);
const PLL = label('Cessna 172', '', '#d6246e', () => PLANE.position.clone().add(V(0, 0.45, 0)), () => S.mode === 'sea' && PLANE.visible && S.view !== 'diver', 1);
label('Air bubbles', 'grow on the way up', '#38bdf8', () => DIVER.position.clone().add(V(0.6, 0.85, 0)), () => S.mode === 'sea' && S.view === 'diver' && S.t < 27, 2);
for (const k in SITES) label(SITES[k].n, { joint: 'joints', skin: 'skin', lung: 'lungs', nerve: 'nerves' }[k], SITES[k].c, { joint: () => V(0.47, 0.59, 0.11), skin: () => V(0.03, 0.8, 0.27), lung: () => V(0.03, 1.0, 0.13), nerve: () => V(0.02, 1.4, 0) }[k], () => S.mode === 'body' && cur && R.site(k, cur.bub) > 0.05 && (S.site === 'all' || S.site === k) && (S.view === 'all' || S.view === { joint: 'joint', lung: 'chest', nerve: 'head' }[k]), 1);
let bigBub = null; label('Nitrogen bubble', '', '#4f7fe0', () => bigBub || V(), () => S.mode === 'vessel' && !!bigBub, 1); label('Dissolved nitrogen', '', '#8b5cf6', () => V(-1.35, -0.25, 0.4), is('vessel'), 2); label('Red cell', '', '#d81f26', () => CELLS.at || V(), () => S.mode === 'vessel' && S.view === 'all', 4);
label('Dissolved gas', 'nothing to see', '#8b5cf6', () => V(-0.5, 0.9, 0.2), is('bottle'), 1); label('Pressure', '', '#5a6b80', () => V(1.15, 2.1, 0), is('bottle', 'all'), 2);
label('Bacteria', 'Staphylococcus aureus', '#e0a000', () => V(0.2, 1.55, 0.35), is('tray'), 1); label('Toxin', 'survives heating', '#c026d3', () => V(1.05, 1.85, 0.35), () => S.mode === 'tray' && cur && cur.tox > 0.05, 1);
const headAt = i => () => AC.built ? AC.CREW[i].userData.head.localToWorld(V(0, 0.24, 0)) : V(), CAPL = label('Captain', '', '#1d6fe0', headAt(0), () => inCk() && S.view !== 'fo', 1), FOL = label('First officer', '', '#d6246e', headAt(1), () => inCk() && S.view !== 'capt', 1);
label('Anopheles', 'malaria', '#e8590c', () => MQ.ano.g.position.clone().add(V(-0.9, 2.0, 0)), () => S.mode === 'mos' && MQ.ano.g.visible && ['both', 'ano'].includes(S.view), 1); label('Aedes', 'yellow fever, dengue', '#1d6fe0', () => MQ.aed.g.position.clone().add(V(-0.7, 1.75, 0)), () => S.mode === 'mos' && MQ.aed.g.visible && ['both', 'aed'].includes(S.view), 1); label('Blood vessel', '', '#c8252d', () => V(1.5, -0.6, 2.65), is('mos', 'bite', 'ano'), 3);
let sickAt = null; label('Red cell with parasite', '', '#7c3aed', () => sickAt || V(), () => S.mode === 'mal' && !!sickAt, 1);
label('Lungs', '', '#e58f9a', pl(-0.012, 1.03, 0.09), () => S.mode === 'route' && S.route === 'breathe' && S.view === 'all', 1); label('Eyes', '', '#ef4444', pl(0.1, 1.34, 0.03), () => S.mode === 'route' && S.route === 'eyes', 1); label('Skin', '', '#f59e0b', pl(0.23, 0.82, 0.19), () => S.mode === 'route' && S.route === 'skin', 1); label('Stomach', '', '#e0a070', pl(0.045, 0.87, -0.03), () => S.mode === 'route' && S.route === 'swallow' && S.view !== 'head', 1); label('Kidneys', '', '#a8433c', pl(-0.055, 0.72, 0.07), () => S.mode === 'route' && S.route === 'swallow' && S.view !== 'head', 2);
label('Mercury', '', '#94a3b8', () => V(-0.42, 0.12, -0.32), is('merc'), 1); label('Aluminium oxide', 'white needles', '#64748b', () => V(0.55, 0.55, -0.3), () => S.mode === 'merc' && cur && cur.grow > 0.35, 1); label('Crack', '', '#d6362c', () => V(0.15, 0.02, 1.25), () => S.mode === 'merc' && cur && cur.crack > 0.25, 2);
for (const k in SPOTS) label(SPOTS[k].n, '', SPOTS[k].c, () => SPM[k] ? SPM[k].g.getWorldPosition(V()).add(V(0, S.view === 'spot' ? 0.2 : 0.6, 0)) : V(), () => S.mode === 'ac' && (S.view === 'all' || k === S.spot), 2);

/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const clock = h => { const m = Math.round((h % 24) * 60) % 1440; return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
const bubW = b => b < 0.03 ? 'none' : b < 0.2 ? 'first ones' : b < 0.5 ? 'many' : 'very many', PHN = { dive: 'Under water', wait: 'On the surface', flight: 'In flight' };
const act3 = a => a > 0.6 ? 'biting' : a > 0.25 ? 'some' : 'resting', FIT = s => s < 0.08 ? 'fit' : s < 0.6 ? 'feels sick' : 'out of action', STG = { bite: 'bitten', liver: 'hidden in the liver', blood: 'enters the blood', ill: 'burst red cells', better: 'recovering' };
const sicks = () => S.mode === 'meal' ? R.crew(S.t, S.germ, S.split) : (s => [s, s])(S.mask ? 0 : smooth(S.t, 22, 46));
const cells = l => l < 0.5 ? 'dead' : l >= 8.95 ? '1 billion' : l >= 6 ? fmt(Math.pow(10, l - 6)) + ' million' : l >= 4 ? fmt(Math.round(Math.pow(10, l - 3)) * 1000) : fmt(Math.round(Math.pow(10, l) / 100) * 100);
let nMal = 0, nYf = 0; for (const [, f] of LAND) { if (f & 1) nMal++; if (f & 2) nYf++; }
function hudHtml() {
  const c = cur; if (isDive()) return row('Phase', S.src === 'alt' ? 'Cabin' : PHN[c.ph]) + (c.ph === 'dive' && c.depth > 0.3 ? row('Depth', Math.round(c.depth) + ' m') : row('Altitude', ft(c.alt))) + row('Pressure outside', c.pa.toFixed(2) + ' bar', 0, 1) + row('Nitrogen inside', Math.max(...c.P).toFixed(2) + ' bar', c.ph === 'flight' && c.bub > 0.2) + row('Nitrogen outside', R.N2(c.pa).toFixed(2) + ' bar') + row('Bubbles', bubW(c.bub), c.bub > 0.2);
  switch (S.mode) {
    case 'bottle': return row('Pressure', c.p.toFixed(1) + ' bar') + row('Gas dissolved', pc(c.c / 3)) + row('Bubbles', c.n < 0.06 ? 'none' : c.n < 0.5 ? 'some' : 'very many', c.n > 0.5);
    case 'tray': return row('Time out', f1(S.t) + ' h') + row('Food', Math.round(c.T) + ' °C', c.T > 5 && c.T < 60) + row('Germs per gram', cells(c.l), c.l > 5) + row('Toxin', c.tox < 0.04 ? 'none' : c.tox < 0.4 ? 'enough to be ill' : 'a lot', c.tox > 0.04);
    case 'meal': return row('Since take-off', hm(S.t * 60)) + row('Captain', FIT(c[0]), c[0] > 0.08) + row('First officer', FIT(c[1]), c[1] > 0.08);
    case 'mos': return row('Local time', clock(S.t)) + row('Anopheles', act3(R.bite.ano(S.t)), R.bite.ano(S.t) > 0.25) + row('Aedes', act3(R.bite.aed(S.t)), R.bite.aed(S.t) > 0.25);
    case 'mal': return row('After the bite', 'day ' + Math.floor(S.t)) + row('Parasites', STG[c.stage], c.stage === 'ill') + row('Temperature', f1(c.T) + ' °C', c.T > 38) + row('Where you are', c.home ? 'home' : 'layover', 0, 1);
    case 'globe': return row('Map', S.map === 'mal' ? 'Malaria' : 'Yellow fever') + row('Carried by', S.map === 'mal' ? 'Anopheles' : 'Aedes') + row('Bites', S.map === 'mal' ? 'at night' : 'by day');
    case 'route': return row('Way', WAYS[S.route].n) + row('Reaches the blood', { breathe: 'in seconds', skin: 'slowly', eyes: 'hardly', swallow: 'in minutes to hours' }[S.route], S.route === 'breathe');
    case 'merc': return row('Time', Math.round(S.t) + ' h') + row('Aluminium', c.film < 0.3 ? 'intact' : c.grow < 0.35 ? 'amalgam forms' : 'corroding', c.film > 0.3) + row('Strength', c.crack < 0.05 ? 'normal' : c.crack < 0.6 ? 'brittle' : S.load ? 'broken' : 'very brittle', c.crack > 0.05);
    case 'ac': { const s = SPOTS[S.spot]; return row('Substance', s.n) + row('Where', s.w, 0, 1) + row('Way in', s.way.map(w => ({ breathe: 'lungs', skin: 'skin', eyes: 'eyes', swallow: 'mouth' }[w])).join(', ')); }
  }
  return row('Time', Math.round(S.t) + ' s') + row('Masks', S.mask && S.t > 12 ? 'on, 100 %' : 'off', !(S.mask && S.t > 12) && S.t > 5) + row('Crew', S.mask ? 'fit' : FIT(c[0]), c[0] > 0.08);
}
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; g.textBaseline = 'alphabetic'; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function line(g, n, X, Y, c, w, dash) { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; i ? g.lineTo(X(u), Y(u)) : g.moveTo(X(u), Y(u)); } g.stroke(); g.setLineDash([]); }
function mark(g, x, a, b, ink) { g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(x, a); g.lineTo(x, b); g.stroke(); }
// Balken: Stickstoffdruck in sieben Geweben, gestrichelt der Druck draussen
function drawTis(cvs) {
  const { g, W, H, muted, ink } = chartBase(cvs), c = cur, top = 30, bot = H - 34, mx = (S.src === 'alt' ? 0.85 : R.N2(R.pDepth(S.D))) * 1.06, Y = v => bot - v / mx * (bot - top), w = (W - 16) / 7; c.P.forEach((p, i) => { g.fillStyle = c.ph === 'flight' && c.bub > 0.15 && R.load1(p, i, c.pa) > (S.src === 'alt' ? 0.95 : 0.25) ? '#e0364b' : p > R.N2(c.pa) + 0.02 ? '#8b5cf6' : '#6fa8f5'; const x = 8 + i * w + 5, y = Y(p); g.beginPath(); g.rect(x, y, w - 10, bot - y); g.fill(); });
  const y = Y(R.N2(c.pa)); g.strokeStyle = ink; g.lineWidth = 3; g.setLineDash([10, 7]); g.beginPath(); g.moveTo(4, y); g.lineTo(W - 4, y); g.stroke(); g.setLineDash([]); g.font = `600 20px ${FONT}`; g.fillStyle = muted; g.textAlign = 'left'; g.fillText('Blood, brain', 8, H - 10); g.textAlign = 'right'; g.fillText('Fat, joints', W - 8, H - 10); g.textAlign = 'left'; g.fillText('Nitrogen in the tissues (line: outside)', 8, 20);
}
// Oben Tiefe und Höhe, unten Stickstoffdruck: höchster Wert im Körper (violett) und draussen (gestrichelt)
const surplus = memo(() => Math.max(0, ...dRun().run.filter(p => p.ph === 'flight').map(p => Math.max(...p.P) - R.N2(p.pa))));
function drawDive(cvs) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), r = dRun(), alt = S.src === 'alt', L = 46, Rr = 12, m0 = 14, m1 = H * 0.4, t0 = H * 0.5, bot = H - 30, zero = alt ? m1 : lerp(m0, m1, 0.5), X = u => L + u / 100 * (W - L - Rr), mxA = alt ? S.H : Math.max(S.A, 8000), Ya = p => p.depth > 0 ? zero + p.depth / 40 * (m1 - zero) : zero - p.alt / mxA * (zero - m0), mx = (alt ? 0.8 : R.N2(R.pDepth(S.D))) * 1.05, Y = v => bot - v / mx * (bot - t0), path = f => { g.beginPath(); r.run.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p.u), f(p))); };
  g.font = `500 13px ${FONT}`; g.fillStyle = 'rgba(29,111,224,.14)'; path(Ya); g.lineTo(X(100), zero); g.lineTo(X(0), zero); g.fill(); g.strokeStyle = '#1d6fe0'; g.lineWidth = 2.6; path(Ya); g.stroke(); g.strokeStyle = grid; g.lineWidth = 1; for (const y of [zero, bot]) { g.beginPath(); g.moveTo(L, y); g.lineTo(W - Rr, y); g.stroke(); }
  g.fillStyle = muted; g.textAlign = 'right'; g.fillText('0', L - 6, zero + 4); g.fillText('0', L - 6, bot + 4); g.fillText(mx.toFixed(1), L - 6, t0 + 9); g.fillText('bar', L - 6, t0 + 24);
  g.strokeStyle = '#8b5cf6'; g.lineWidth = 3; path(p => Y(Math.max(...p.P))); g.stroke(); g.strokeStyle = ink; g.lineWidth = 1.8; g.setLineDash([6, 5]); path(p => Y(R.N2(p.pa))); g.stroke(); g.setLineDash([]);
  g.fillStyle = muted; g.textAlign = 'center'; if (alt) { g.fillText('climb', X(9), H - 9); g.fillText('one hour at altitude', X(50), H - 9); g.fillText('descent', X(91), H - 9); } else { g.fillText('dive', X(15), H - 9); g.fillText('waiting ' + hm(S.W * 60), X(45), H - 9); g.fillText('flight', X(80), H - 9); } mark(g, X(S.t), m0, bot, ink);
}
function drawGerm(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), r = mGerm(S.temp, S.heat), L = small ? 10 : 62, Rr = 12, top = 16, bot = H - (small ? 12 : 30), X = t => L + t / 12 * (W - L - Rr), Y = l => bot - l / 9.3 * (bot - top); g.font = `500 13px ${FONT}`; g.fillStyle = 'rgba(192,38,211,.2)'; g.beginPath(); g.moveTo(X(0), bot); r.run.forEach(p => g.lineTo(X(p.t), bot - p.tox * (bot - top) * 0.55)); g.lineTo(X(12), bot); g.fill();
  if (!small) { g.strokeStyle = grid; g.lineWidth = 1; g.fillStyle = muted; for (const [l, n] of [[3, '1,000'], [6, '1 million'], [9, '1 billion']]) { g.beginPath(); g.moveTo(L, Y(l)); g.lineTo(W - Rr, Y(l)); g.stroke(); g.textAlign = 'right'; g.fillText(n, L - 5, Y(l) + 4); } g.textAlign = 'center'; for (let t = 0; t <= 12; t += 3) g.fillText(t + ' h', X(t), H - 9); if (S.heat >= 0) { g.fillStyle = '#e8590c'; g.textAlign = 'left'; g.fillText('oven', X(S.heat) + 6, top + 6); } }
  g.strokeStyle = '#e0a000'; g.lineWidth = small ? 5 : 3.4; g.beginPath(); r.run.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p.t), Y(p.l))); g.stroke(); mark(g, X(S.t), top, bot, ink);
}
function drawOnset(cvs) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), L = 122, Rr = 16, top = 12, bot = H - 32, a = Math.log(0.4), b = Math.log(200), X = h => L + (Math.log(h) - a) / (b - a) * (W - L - Rr), K = Object.keys(R.GERM).sort((p, q) => R.GERM[p].lo - R.GERM[q].lo || R.GERM[p].hi - R.GERM[q].hi), hh = (bot - top) / 4; g.font = `500 13px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.textAlign = 'center'; for (const [h, n] of [[0.5, '30 min'], [2, '2 h'], [8, '8 h'], [24, '1 day'], [144, '6 days']]) { g.beginPath(); g.moveTo(X(h), top); g.lineTo(X(h), bot); g.stroke(); g.fillText(n, X(h), H - 11); }
  K.forEach((k, i) => { const q = R.GERM[k], y = top + i * hh, on = k === S.germ; g.fillStyle = on ? '#e8590c' : '#9fb0c4'; g.beginPath(); g.rect(X(q.lo), y + hh * 0.24, X(q.hi) - X(q.lo), hh * 0.52); g.fill(); g.fillStyle = on ? ink : muted; g.font = `${on ? 700 : 500} 13.5px ${FONT}`; g.textAlign = 'right'; g.fillText({ staph: 'Staphylococcus', perf: 'Clostridium', noro: 'Norovirus', salm: 'Salmonella' }[k], L - 8, y + hh * 0.5 + 5); }); g.strokeStyle = '#1d6fe0'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(R.FL - R.EAT), top); g.lineTo(X(R.FL - R.EAT), bot); g.stroke();
}
function drawBite(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), L = 12, Rr = 12, top = 16, bot = H - (small ? 26 : 30), X = h => L + h / 24 * (W - L - Rr), Y = v => bot - v * (bot - top); g.fillStyle = 'rgba(30,41,82,.13)'; g.fillRect(X(0), top, X(6) - X(0), bot - top); g.fillRect(X(18), top, X(24) - X(18), bot - top); g.font = `500 ${small ? 19 : 13}px ${FONT}`; g.fillStyle = muted; g.textAlign = 'center'; for (let h = 6; h < 24; h += 6) { g.strokeStyle = grid; g.lineWidth = 1; g.beginPath(); g.moveTo(X(h), top); g.lineTo(X(h), bot); g.stroke(); g.fillText(h + ':00', X(h), H - 8); }
  line(g, 200, u => X(u * 24), u => Y(R.bite.ano(u * 24)), '#e8590c', small ? 5 : 3.4); line(g, 200, u => X(u * 24), u => Y(R.bite.aed(u * 24)), '#1d6fe0', small ? 5 : 3.4); mark(g, X(S.t), top, bot, ink);
}
function drawFever(cvs, small) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), L = small ? 10 : 48, Rr = 12, top = 14, bot = H - (small ? 26 : 30), X = d => L + d / R.MD * (W - L - Rr), Y = v => bot - (v - 36) / 5 * (bot - top); g.font = `500 ${small ? 19 : 13}px ${FONT}`; g.fillStyle = muted; g.strokeStyle = grid; g.lineWidth = 1; if (!small) for (let t = 36; t <= 41; t++) { g.beginPath(); g.moveTo(L, Y(t)); g.lineTo(W - Rr, Y(t)); g.stroke(); g.textAlign = 'right'; g.fillText(t + ' °C', L - 5, Y(t) + 4); } g.textAlign = 'center'; for (const d of [0, 7, 14, 21]) g.fillText('day ' + d, clamp(X(d), 28, W - 32), H - 8);
  line(g, 420, u => X(u * R.MD), u => Y(R.mal(u * R.MD, S.treat).T), '#e0364b', small ? 5 : 3); mark(g, X(S.t), top, bot, ink);
}
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
const G = s => `<span class="good">${s}</span>`, B = s => `<span class="bad">${s}</span>`;
function outs() {
  const c = cur;
  if (isDive()) {
    const r = dRun(); if (S.src === 'alt') setHtml($('#dvOut'), (r.peak < 0.95 ? G('Unlikely.') + ' Below about 18,000 ft hardly any cases are known.' : r.peak < 1.4 ? B('Possible.') + ' The longer you stay, the more likely.' : B('High risk.') + ' With symptoms: oxygen, descend, land.') + (S.pre ? `<br>${S.pre} min of oxygen before the climb washed nitrogen out.` : '') + `<br>Highest surplus inside the body: ${surplus(S.H, S.pre, 'a').toFixed(2)} bar.`);
    else { const k = R.rule(S.W, r.deco, S.A); setHtml($('#dvOut'), (r.deco ? `This dive needs about <b>${Math.max(1, r.stops)} min of stops</b> on the way up.<br>` : 'Dive without decompression stops.<br>') + (k === 'ok' ? G('24 hours or more:') + ' meets the EASA guidance and the FAA advice.' : k === 'faa' ? B('Only the FAA advice is met.') + ' The EASA guidance for flying duty is 24 hours.' : B('Too early.') + (r.deco || S.A > 8000 ? ' Wait 24 hours.' : ' Wait at least 12, for flying duty 24 hours.')) + `<br>Highest nitrogen surplus in the flight: ${surplus(S.D, S.bt, S.W, S.A).toFixed(2)} bar.`); }
  }
  switch (S.mode) {
    case 'bottle': setHtml($('#boOut'), S.slow ? 'The gas leaves through the surface. ' + G('Hardly any bubbles.') : 'The liquid holds more gas than 1 bar can keep dissolved. ' + B('It bubbles out everywhere.')); break;
    case 'tray': { const d = R.dbl(S.temp); setHtml($('#trOut'), S.temp > 47 ? S.temp >= 60 ? G('Too hot for bacteria:') + ' they die.' : 'The bacteria stop growing and slowly die.' : d > 1e5 ? G('Cold enough:') + ' they rest, but they do not die.' : `The bacteria double every <b>${hm(d)}</b>.` + (d < 60 ? ' ' + B('Danger zone.') : ''));
      break; }
    case 'meal': { const q = R.GERM[S.germ]; setHtml($('#meOut'), `<b>${q.n}</b>: from ${q.src}. ` + (q.on + R.EAT > R.FL ? 'It usually starts only after this flight, on the layover or at home.' : S.split ? G('One pilot stays fit') + ' and can land the aircraft.' : B('Both pilots are ill') + ' at the same time.')); break; }
    case 'mos': setHtml($('#moOut'), `<b>${clock(S.t)}</b>: ` + (R.bite.ano(S.t) > 0.25 ? R.bite.aed(S.t) > 0.25 ? 'both are biting. Repellent and long clothes.' : 'Anopheles is out. Net, screens, repellent.' : R.bite.aed(S.t) > 0.25 ? 'Aedes is out. Repellent and long clothes, by day too.' : 'hardly any bites now.')); break;
    case 'mal': setHtml($('#maOut'), `Day <b>${Math.floor(S.t)}</b>: ` + { bite: 'the mosquito injects parasites with its saliva.', liver: 'you feel well. The parasites multiply in the liver.', blood: 'the parasites leave the liver and enter the red cells.', ill: B('fever in waves.') + ' Each wave is a burst of red cells.', better: G('the medicine kills the parasites.') + ' The fever is gone.' }[c.stage]); break;
    case 'globe': setHtml($('#glOut'), S.map === 'mal' ? `Malaria is transmitted in ${nMal} of the countries on this map, at least in part of the country.` : `Risk of yellow fever in ${nYf} countries on this map, all in Africa and Central or South America.`); break;
    case 'ac': { const s = SPOTS[S.spot]; setHtml($('#acOut'), `<b>${s.n}</b>, ${s.w}.<br>Enters through: ${s.way.map(w => ({ breathe: 'the lungs', skin: 'the skin', eyes: 'the eyes', swallow: 'the mouth' }[w])).join(', ')}.<br><b>What to do:</b> ${s.do}`); break; }
    case 'route': setHtml($('#roOut'), { breathe: '<b>Fresh air</b> or 100 % oxygen, away from the source.', skin: 'Take off wet clothes, wash with <b>soap and water</b>.', eyes: 'Rinse with <b>plenty of water</b> for many minutes, then see a doctor.', swallow: '<b>Do not make the person vomit</b> after fuel or acid. Call the poison centre.' }[S.route]); break;
    case 'merc': setHtml($('#hgOut'), c.crack > 0.6 && S.load ? B('The plate cracks') + ' at a load it would normally carry with ease.' : c.grow > 0.35 ? 'White oxide grows from the amalgam. The mercury is not used up: it eats on.' : 'Mercury gets through a scratch in the oxide skin of the aluminium.'); break;
    case 'fumes': setHtml($('#fuOut'), S.mask ? S.t < 12 ? 'First smell of oil. The crew reaches for the masks.' : G('Both breathe pure oxygen') + ' and can work through the checklist.' : S.t < 20 ? '«Do you smell that too?»' : S.t < 40 ? B('Headache, dizziness, slow thinking.') + ' Neither pilot notices how bad it is.' : B('Nobody is flying the aircraft.'));
  }
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const q = cur;
  if (isDive()) { if (q.ph === 'flight') c = q.bub > 0.2 ? ['red', 'Bubbles form', 'Decompression sickness'] : S.t > 97 && S.src === 'dive' && q.bub < 0.08 ? ['green', 'Landed', 'No symptoms'] : null; else if (q.ph === 'dive') c = q.depth < 0.5 ? null : S.t > 2 && S._dz > 0.12 ? ['amber', 'Coming up', 'Nitrogen comes out'] : ['blue', 'Under water', 'Nitrogen goes in']; else c = ['blue', 'Waiting', hm(q.t - dRun().tS) + ' after the dive']; }
  else if (S.mode === 'bottle') c = S.t > 3.2 && S.t < 23.5 && q.n > 0.3 ? ['red', 'Opened', 'Gas comes out as bubbles'] : S.t > 3.2 && S.slow ? ['green', 'Opened slowly', 'Gas leaves unseen'] : null;
  else if (S.mode === 'tray') c = S.heat >= 0 && S.t >= S.heat ? q.tox > 0.04 ? ['red', 'Heated', 'The toxin is still there'] : ['green', 'Heated in time', 'No toxin yet'] : q.tox > 0.04 ? ['red', 'Toxin', 'This meal makes you ill'] : null;
  else if (S.mode === 'meal') { const n = q.filter(s => s > 0.5).length; c = n === 2 ? ['red', 'Both ill', 'Nobody fit to fly'] : n === 1 ? ['amber', 'One ill', 'The other lands the aircraft'] : S.t > R.EAT - 0.2 && S.t < R.EAT + 0.6 ? ['blue', 'Crew meal', S.split ? 'Chicken and pasta' : 'Chicken for both'] : S.t > 7 && R.GERM[S.germ].on + R.EAT > R.FL ? ['amber', 'Still well', 'It starts after the flight'] : null; }
  else if (S.mode === 'mal') c = q.stage === 'liver' ? ['blue', 'Day ' + Math.floor(S.t), 'You feel fine'] : q.T > 38 ? ['red', 'Fever', f1(q.T) + ' °C'] : null;
  else if (S.mode === 'merc') c = q.crack > 0.6 && S.load ? ['red', 'Under load', 'The plate cracks'] : null;
  else if (S.mode === 'fumes') c = S.mask ? S.t > 12 ? ['green', 'Masks on', 'Fit to fly'] : S.t > 5 ? ['amber', 'Smell', 'Masks on, 100 %'] : null : S.t > 40 ? ['red', 'Too late', 'Crew incapacitated'] : S.t > 22 ? ['red', 'Symptoms', 'Judgement is going'] : S.t > 5 ? ['amber', 'Smell', '«It will pass»'] : null;
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = (m, t) => { if (S.mode !== m) setMode(m, t); }, num = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (isDive() && !VIEWS[S.mode].some(q => q[0] === v)) setMode('sea', S.t, v); else go(v); syncUi(); return; }
  if (k === 't') { setTime(num); S.play = num === 0; }
  else if (k === 'mode') { S.play = m1(v) ? S.play : true; setMode(v, keepT(v)); if (v === 'mos') S.play = false; }
  else if (k === 'dv') { setMode(v, S.t); S.play = false; } else if (k === 'src') { S.src = v; S.t = v === 'alt' ? 20 : 0; S.play = true; if (S.mode === 'sea' && v === 'alt') setMode('vessel', 20); }
  else if (k === 'w') { S.W = num; if (!isDive()) setMode('vessel'); setTime(R.U.wait); S.play = true; if (S.mode === 'sea') go('all'); }
  else if (k === 'h') { S.H = num; S.pre = 0; S.src = 'alt'; if (S.mode === 'body') { setTime(74); S.play = false; } else { setTime(12); S.play = true; } } else if (k === 'pre') { S.pre = num; S.H = 35000; S.src = 'alt'; setTime(12); S.play = true; }
  else if (k === 'site') { S.site = v; go({ joint: 'all', skin: 'all', lung: 'chest', nerve: 'head', all: 'all' }[v]); }
  else if (k === 'bot') { S.slow = v === '1'; to('bottle', 0); setTime(2.4); S.play = true; }
  else if (k === 'temp') { S.temp = num; S.heat = -1; to('tray', 0); setTime(0); S.play = true; } else if (k === 'heat') { S.heat = num; to('tray', 0); setTime(Math.max(0, num < 0 ? 0 : num - 1)); S.play = true; }
  else if (k === 'germ') { S.germ = v; to('meal', 0); setTime(0.8); S.play = true; } else if (k === 'split') { S.split = v === '1'; to('meal', 0); setTime(0.8); S.play = true; }
  else if (k === 'hour') { to('mos', num); setTime(num); S.play = false; if (S.view !== 'both' && R.bite[S.view === 'aed' ? 'aed' : 'ano'](num) < 0.3) go('both'); } else if (k === 'treat') { S.treat = v === '1'; to('mal', 0); setTime(12); S.play = true; } else if (k === 'map') { S.map = v; to('globe'); paintGlobe(); if (v === 'yf' && S.view === 'asia') go('africa'); }
  else if (k === 'route') { S.route = v; to('route'); go({ breathe: 'all', skin: 'all', eyes: 'head', swallow: 'all' }[v]); } else if (k === 'spot') { S.spot = v; to('ac'); go('spot'); } else if (k === 'load') { S.load = v === '1'; to('merc', 0); if (S.load && S.t < 44) { setTime(44); S.play = true; } }
  else if (k === 'mask') { S.mask = v === '1'; to('fumes', 0); setTime(0); S.play = true; }
  changed(); syncUi();
}
const m1 = v => DIVES.includes(v) && isDive(), keepT = v => m1(v) ? S.t : v === 'mos' ? 21 : v === 'merc' ? 0 : isDive() || !DIVES.includes(v) ? 0 : 60;
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  switch (k) {
    case 'view': return S.view === v; case 't': return Math.abs(S.t - n) < 1e-3 && !S.play; case 'dv': return S.mode === v; case 'w': return S.W === n; case 'h': return S.H === n && !S.pre; case 'pre': return S.pre === n; case 'site': return S.site === v; case 'bot': return S.slow === (v === '1');
    case 'temp': return S.temp === n && S.heat < 0; case 'heat': return S.heat === n; case 'germ': return S.germ === v; case 'split': return S.split === (v === '1'); case 'hour': return Math.abs(S.t - n) < 0.01; case 'treat': return S.treat === (v === '1'); case 'map': return S.map === v; case 'route': return S.route === v; case 'spot': return S.spot === v && S.view === 'spot'; case 'load': return S.load === (v === '1'); case 'mask': return S.mask === (v === '1');
  }
  return false;
}
$('#spSeg').innerHTML = Object.keys(SPOTS).map(k => `<button type="button" data-p="${k}"><i class="dot" style="--c:${SPOTS[k].c}"></i>${SPOTS[k].n}</button>`).join('');
const pick = (box, d, pre) => $$(box + ' button').forEach(b => b.addEventListener('click', () => act(pre + ':' + b.dataset[d])));
for (const q of ['#dvSeg', '#fdSeg', '#tpSeg', '#txSeg']) pick(q, 'v', 'mode'); pick('#srSeg', 'r', 'src'); pick('#siSeg', 's', 'site'); pick('#boSeg', 'b', 'bot'); pick('#htSeg', 'h', 'heat'); pick('#geSeg', 'g', 'germ'); pick('#mpSeg', 'm', 'map'); pick('#roSeg', 'r', 'route'); pick('#spSeg', 'p', 'spot'); pick('#fuSeg', 'm', 'mask');
const slide = (id, fn) => $(id + 'Sl').addEventListener('input', e => { fn(+e.target.value); changed(); syncUi(); });
slide('#de', v => { S.D = v; }); slide('#bt', v => { S.bt = v; }); slide('#wt', v => { S.W = v; }); slide('#fa', v => { S.A = v; }); slide('#ha', v => { S.H = v; }); slide('#pr', v => { S.pre = v; }); slide('#tp', v => { S.temp = v; });
const swi = (id, k, fn) => $(id).addEventListener('change', e => { S[k] = e.target.checked; if (fn) fn(); changed(); syncUi(); });
swi('#lblBtn', 'labels'); swi('#spBtn', 'split', () => { setTime(0.8); S.play = true; }); swi('#trBtn', 'treat', () => { setTime(12); S.play = true; }); swi('#ldBtn', 'load', () => { if (S.load && S.t < 44) { setTime(44); S.play = true; } });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && runT() && S.t >= runT() - 0.02) setTime(0); S.play = !S.play; if (S.play && S.mode === 'sea' && S.view === 'plane' && S.t < R.U.wait) go('all'); syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; if (S.view === 'plane') go('all'); syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === ' ') { togglePlay(); e.preventDefault(); } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && runT()) { S.play = false; setTime(S.t + (e.key === 'ArrowRight' ? 1 : -1) * runT() / 60); syncUi(); e.preventDefault(); }
});
// Antippen eines Punktes am Flugzeug wählt den Stoff
let dn = null; cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; });
cv.addEventListener('pointerup', e => { if (S.mode !== 'ac' || !dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6) return; const b = cv.getBoundingClientRect(); let bk = null, bd = 30; for (const k in SPM) { const q = SPM[k].g.getWorldPosition(V()).project(camera), d = Math.hypot((q.x + 1) / 2 * b.width + b.left - e.clientX, (1 - q.y) / 2 * b.height + b.top - e.clientY); if (q.z < 1 && d < bd) { bd = d; bk = k; } } if (bk) act('spot:' + bk); });
function fmtT() { const c = cur; if (isDive()) { const r = dRun(); if (!c || c.t === undefined) return ''; return S.src === 'alt' ? hm(c.t) : c.ph === 'dive' ? hm(c.t) : c.ph === 'wait' ? '+' + hm(c.t - r.tS) : hm(c.t - r.tW); } return { bottle: Math.round(S.t) + ' s', tray: f1(S.t) + ' h', meal: hm(S.t * 60), mos: clock(S.t), mal: 'day ' + Math.floor(S.t), merc: Math.round(S.t) + ' h', fumes: Math.round(S.t) + ' s' }[S.mode] || ''; }
function syncUi() {
  const p = (box, d, v) => $$(box + ' button').forEach(b => b.setAttribute('aria-pressed', b.dataset[d] === String(v))), sub = (id, on) => { $(id).hidden = !on; };
  for (const q of ['#dvSeg', '#fdSeg', '#tpSeg', '#txSeg']) p(q, 'v', S.mode); p('#srSeg', 'r', S.src); p('#siSeg', 's', S.site); p('#boSeg', 'b', S.slow ? 1 : 0); p('#htSeg', 'h', S.heat); p('#geSeg', 'g', S.germ); p('#mpSeg', 'm', S.map); p('#roSeg', 'r', S.route); p('#spSeg', 'p', S.spot); p('#fuSeg', 'm', S.mask ? 1 : 0); p('#camSeg', 'v', S.view);
  sub('#plBox', S.mode !== 'bottle'); sub('#boBox', S.mode === 'bottle'); sub('#srBox', S.mode !== 'sea'); sub('#diBox', S.src === 'dive'); sub('#alBox', S.src === 'alt'); sub('#siBox', S.mode === 'body'); sub('#trBox', S.mode !== 'meal'); sub('#meBox', S.mode === 'meal'); sub('#moBox', S.mode === 'mos'); sub('#maBox', S.mode === 'mal'); sub('#glBox', S.mode === 'globe'); sub('#acBox', S.mode === 'ac'); sub('#roBox', S.mode === 'route'); sub('#hgBox', S.mode === 'merc'); sub('#fuBox', S.mode === 'fumes');
  const sl = (id, v, o) => { const e = $(id + 'Sl'); if (document.activeElement !== e || +e.value !== v) e.value = v; setOut(id + 'Out', o); };
  sl('#de', S.D, S.D + ' m, about ' + f1(S.D / 10 + 1) + ' bar'); sl('#bt', S.bt, S.bt + ' min'); sl('#wt', S.W, S.W ? hm(S.W * 60) : 'none'); sl('#fa', S.A, ft(S.A)); sl('#ha', S.H, ft(S.H)); sl('#pr', S.pre, S.pre ? S.pre + ' min' : 'none'); sl('#tp', S.temp, S.temp + ' °C');
  for (const [id, k] of [['lbl', 'labels'], ['sp', 'split'], ['tr', 'treat'], ['ld', 'load']]) $('#' + id + 'Btn').checked = S[k];
  const T0 = runT(); $('#timebar').hidden = !T0; stage.classList.toggle('ar-has-time', !!T0); tSl.max = T0 || 1; tSl.value = S.t; setOut('#tOut', fmtT());
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', { sea: 'Dive and flight', body: 'Bubbles in the body', vessel: 'Blood vessel', bottle: 'Henry\'s law', tray: 'Crew meal', meal: 'Eight-hour flight', mos: 'Mosquitoes', mal: 'Malaria', globe: 'World map', route: 'Way into the body', merc: 'Mercury on aluminium', ac: 'Harmful substance', fumes: 'Fumes in the cockpit' }[S.mode]);
  if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Pressure under water', '+1 bar per 10 m'], ['After sport diving, EASA guidance', '24 h'], ['After sport diving, FAA', '12 h or 24 h'], ['Rare without diving below', '18,000 ft'], ['Danger zone for food', '5 to 60 °C'], ['Staphylococcus starts after', '30 min to 8 h'], ['Malaria starts after', '10 to 15 days'], ['Yellow fever vaccine valid', 'after 10 days'], ['Ozone, highest value', '0.25 ppm'], ['Ozone, 3 h average', '0.1 ppm']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = uiDirty = true; if (Math.abs(a0 - camera.aspect) > 0.12 && lastMode) go(S.view, true); }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
let travel = 0, wall = 0; const NORM = { o2: 0.97, x: 0, ven: 0.72 }, MX4 = new T.Matrix4();
function frontCell(ok) { let best = null, bs = -9; const q = V(); for (let i = 0; i < NC; i++) { if (ok && !ok(i)) continue; CELLS.im.getMatrixAt(i, MX4); q.setFromMatrixPosition(MX4); const s = q.z + q.y * 0.5 - Math.abs(q.x + 0.3) * 0.6; if (s > bs) { bs = s; best = q.clone(); } } return best; }
function place(dt) {
  wall += dt; const m = S.mode, mv = S.play || !runT() ? dt : dt * 0.35;
  if (isDive()) {
    const r = dRun(); cur = R.atU(r, S.t); const nx = R.atU(r, Math.min(100, S.t + 0.6)); S._dz = S.t < R.U.dive ? (cur.depth - nx.depth) * 0.35 : 0;
    if (m === 'sea') { placeSea(cur, dt, wall); setLabel(PLL, 'Cessna 172', ft(cur.alt)); const fo = fobj(); if (fo) { const d = fo.position.clone().sub(FP); { if (tw) { tw.p1.add(d); tw.t1.add(d); } else { camera.position.add(d); controls.target.add(d); } } FP.copy(fo.position); } }
    else if (m === 'body') { setPilot(wall * 1.2, wall * 1.2, { G: 1, Ps: 100, gx: 0, amp: 0.4, supply: 1 }); placeBodyBub(cur.bub * 1.25, wall); }
    else { travel += mv * 0.42; placeBlood(NORM, 8.5, travel, wall); placeVesselGas(Math.max(...cur.P.slice(0, 5)), clamp(cur.bub * 1.15, 0, 1), travel, wall); CELLS.at = frontCell(); bigBub = null; let bs = 0.07; const q = V(); for (let i = 0; i < 46; i++) { VBUB.getMatrixAt(i, MX4); const s = MX4.elements[0], x = MX4.elements[12]; if (Math.abs(x) < 1.7 && s * 2 + MX4.elements[14] * 0.12 > bs * 2) { bs = s; q.setFromMatrixPosition(MX4); bigBub = q.clone().add(V(0, s, 0)); } } }
  } else switch (m) {
    case 'bottle': cur = lerpRun(mBot(S.slow), S.t); placeBottle(Object.assign(cur, { t: S.t }), wall); break;
    case 'tray': { const r = mGerm(S.temp, S.heat); cur = lerpRun(r, S.t); let pk = 0; for (const p of r.run) { if (p.t > S.t) break; pk = Math.max(pk, p.l); } placeFood(cur, Math.max(pk, cur.l), wall); break; }
    case 'meal': case 'fumes': cur = sicks(); placeCrew(m, cur, S.t, wall); setLabel(CAPL, 'Captain', FIT(cur[0])); setLabel(FOL, 'First officer', FIT(cur[1])); break;
    case 'mos': cur = {}; placeMos(S.t, wall, dt); break;
    case 'mal': travel += mv * 0.32; cur = R.mal(S.t, S.treat); placeBlood(NORM, 15, travel, wall); placeMal(cur, wall); sickAt = cur.inf > 0.008 ? frontCell(i => ((i * 61) % NC + 0.5) / NC < cur.inf) : null; break;
    case 'globe': cur = {}; break;
    case 'route': cur = {}; setPilot(wall * 1.2, wall * 1.2, { G: 1, Ps: 100, gx: 0, amp: 0.4, supply: 1 }); placeBodyBub(0, wall); placeRoute(wall); break;
    case 'merc': cur = R.merc(S.t); placeHg(cur, wall); break;
    case 'ac': cur = {}; placeSpots(wall); break;
  }
  if (PILOT.visible) { const pp = (wall * 1.2) % 1; HU.uV.value = R.vent(pp); HU.uA.value = HU.uIsch.value = HU.uDead.value = 0; heartS.scale.setScalar(0.105); }
}
// Neben der Wertekarte bleibt links Platz: die Bildmitte rückt dorthin
let offX = 0; function shift() { const w = stage.clientWidth, h = stage.clientHeight, on = !phone() && hudEl.offsetWidth > 0 && getComputedStyle(hudEl).visibility !== 'hidden', x = on ? Math.min(inCk() ? 45 : 135, w * 0.2) : 0; offX += (x - offX) * 0.2; if (Math.abs(x - offX) < 0.5) offX = x; const k = [w, h, offX].join(); if (shift.k === k) return; shift.k = k; if (offX) camera.setViewOffset(w, h, offX, 0, w, h); else camera.clearViewOffset(); }
const hudEl = $('#hud'), phone = () => matchMedia('(max-width:820px)').matches;
let last = performance.now(), lastUi = 0;
const HUDC = () => isDive() ? drawTis : { tray: drawGerm, mos: drawBite, mal: drawFever }[S.mode];
function panels(now) {
  if (now - lastPanel < 200) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden; outs();
  if (vis('dive') && isDive()) drawDive($('#dvCv')); if (vis('food')) { if (S.mode === 'tray') drawGerm($('#grCv')); if (S.mode === 'meal') drawOnset($('#onCv')); } if (vis('trop')) { if (S.mode === 'mos') drawBite($('#biCv')); if (S.mode === 'mal') drawFever($('#feCv')); }
}
function frame(now, dt) {
  if (S.play && runT() > 0) { S.t += dt * speed(); if (S.t >= runT()) { if (S.mode === 'mos') S.t -= 24; else { S.t = runT(); S.play = false; syncUi(); } } }
  if (S.mode === 'sea') { if (S.view === 'diver' && S.t >= R.U.wait) go('all'); if (S.view === 'plane' && S.t < R.U.wait) go('all'); }
  if (S.mode === 'mos' && S.play && S.view !== 'both' && R.bite[S.view === 'aed' ? 'aed' : 'ano'](S.t) < 0.2) { go('both'); syncUi(); }
  place(dt);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); if (tw.arc) camera.position.setLength(lerp(tw.p0.length(), tw.p1.length(), e)); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); }
  else controls.update();
  if (now - lastUi > 150 || uiDirty) {
    lastUi = now; uiDirty = false; const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; }
    const k = HUDC(); hudCv.hidden = !k; if (k) k(hudCv, true); setOut('#hudCap', S.mode === 'ac' ? SPOTS[S.spot].do : S.mode === 'mos' ? 'Orange: Anopheles. Blue: Aedes.' : '');
    setOut('#tOut', fmtT()); if (document.activeElement !== tSl) tSl.value = S.t;
  }
  shift(); renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
const TABM = { dive: ['sea', 'vessel', 'body', 'bottle'], food: ['tray', 'meal'], trop: ['mos', 'mal', 'globe'], tox: ['ac', 'route', 'merc', 'fumes'] };
buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { const L = TABM[n]; if (L && !L.includes(S.mode)) { S.play = L[0] !== 'mos'; setMode(L[0], L[0] === 'mos' ? 21 : 0); } syncUi(); }, onLayout: resize });
resize(); if (!lastMode) setMode('sea', 0, 'all'); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.HEALTH3D = { S, AC, P: (...a) => P(...a), E: () => E, V, R, act, go, setMode, setTime, syncUi, isActive, camera, controls, LESSONS, scene, renderer, cur: () => cur, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e4; lastUi = lastPanel = 0; frame(n, dt || 0); } };
