// Start: Betriebsart, Zeit, Kameras, Beschriftungen, Anzeige oben rechts, Kurven im Menü, Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, SIM = R.run('norm', []), cur0 = null;
const evStr = e => e.map(x => x[0] + '-' + x[1]).join(','), evOf = s => s ? s.split(',').map(x => { const i = x.indexOf('-'); return [+x.slice(0, i), x.slice(i + 1)]; }) : [];
/* Eine Zeitleiste für drei Betriebsarten: Sekunden im Netz, Minuten bei den Batterien */
const TB = { net: { get: () => S.t, set: v => { S.t = v; }, max: () => SIM.T, r: 1, f: t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0') }, bat: { get: () => S.m, set: v => { S.m = v; }, max: () => 40, r: 1.2, f: t => Math.floor(t) + ' min' }, c172: { get: () => S.cm, set: v => { S.cm = v; }, max: () => 80, r: 2.4, f: t => Math.floor(t) + ' min' } };
function calc() { cur0 = SIM.at(S.t); }
function resim() { if (S.mode === 'net') { SIM = R.run(S.sc, S.ev); if (S.t > SIM.T) S.t = SIM.T; } calc(); if (TB[S.mode]) tSl.max = TB[S.mode].max(); changed(); }
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }
const tSl = $('#tSl');
function setTime(t) { const b = TB[S.mode]; if (!b) return; b.set(clamp(t, 0, b.max())); calc(); changed(); }

/* ---------- Kameras ---------- */
const VIEWS = {
  net: [['board', 'Power board', 'Board'], ['ess', 'Essential buses', 'Essential'], ['ac', 'Whole aircraft', 'Aircraft'], ['cock', 'Cockpit', 'Cockpit'], ['ovh', 'Overhead panel', 'Overhead'], ['belly', 'RAT', 'RAT']],
  rat: [['ratall', 'RAT cut open', 'RAT'], ['prop', 'Propeller', 'Propeller'], ['egen', 'Emergency generator', 'Generator'], ['belly', 'On the aircraft', 'Aircraft']],
  bat: [['batall', 'Batteries and inverter', 'All'], ['cell', 'Inside a battery', 'Battery'], ['inv', 'Static inverter', 'Inverter']],
  c172: [['c172', 'Whole aircraft', 'Aircraft'], ['nose', 'Alternator and battery', 'Nose']],
};
const defView = () => VIEWS[S.mode][0][0], phone = () => matchMedia('(max-width:820px)').matches;
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
// Freie Fläche neben Anzeige, Knöpfen und Zeitleiste; das Bild rückt in ihre Mitte
function free() {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), r = ph ? 8 : Math.min(262, W * 0.42), t = ph ? S.view === 'board' ? 40 : Math.min(H * 0.3, 88) : 58, tb = $('#timebar'), b = Math.min(H * 0.34, Math.max(60, H - (tb.hidden || ph && S.view !== 'board' ? $('#camSeg').offsetTop : tb.offsetTop) + 10));
  return { W, H, w: Math.max(120, W - r - 12), h: Math.max(100, H - t - b), x: r / 2, y: (b - t) / 2 };
}
const off = { x: null, y: 0, w: 0, h: 0 };
function shift(dt) { const F = free(), k = off.x === null || !dt ? 1 : 1 - Math.exp(-dt / 0.18), x = off.x === null ? F.x : off.x + (F.x - off.x) * k, y = off.x === null ? F.y : off.y + (F.y - off.y) * k; if (Math.abs(x - off.x) < 0.2 && Math.abs(y - off.y) < 0.2 && off.x !== null && off.w === F.W && off.h === F.H) return; Object.assign(off, { x, y, w: F.W, h: F.H }); camera.setViewOffset(F.W, F.H, x, y, F.W, F.H); }
const eyeOf = (X, y, z) => E.ROOT.localToWorld(E.PK(X, y, z));
function camPose(id) {
  const F = free(), P = (x, y, z, dx, dy, dz, w, h) => { const tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; }; ACI.updateMatrixWorld(true);
  return {
    board: () => P(0, -0.45, 0, -0.03, 0.03, 1, 22.8, 15.8), ess: () => P(0.6, -1.7, 0, 0.05, 0.03, 1, 11.4, 11.6),
    ac: () => P(1.0, 3.6, 0, -0.5, 0.36, 1, 45, 16), belly: () => { const w = WF(22.9, -1.8, 1.0); return P(w.x, w.y, w.z, 0.42, 0.02, 1, 8, 4.6); },
    cock: () => { const t = eyeOf(1.75, 4.3, 0); return P(t.x, t.y, t.z, 1, 0.34, 0, 1.75, 0.62); }, ovh: () => { const t = OVP(322, 446, 0), n = OVP(322, 446, 1).sub(t); return P(t.x, t.y, t.z, n.x, n.y, n.z, 0.62, 0.32); },
    ratall: () => P(2.6, 0.2, 0, -0.42, 0.14, 1, 21, 13.6), prop: () => P(-1.3, -1.6, 0, -0.75, 0.16, 1, 10, 9.4), egen: () => P(7.0, 4.2, 0, 0.12, 0.2, 1, 12.4, 6.4),
    batall: () => P(0.2, 0.45, 0, -0.12, 0.34, 1, 21.5, 9.8), cell: () => P(-6.3, -0.3, 0, -0.28, 0.42, 1, 6.6, 5.8), inv: () => P(6.6, 0.3, 0, -0.14, 0.24, 1, 8.6, 6.0),
    c172: () => P(-2.2, 0.2, 0, 0.55, 0.42, 1, 11.4, 5.4), nose: () => P(0.2, -0.02, 0, 0.62, 0.5, 1, 1.75, 1.15),
  }[id]();
}
let tw = null, grp = '';
const GRP = v => ({ board: 'bd', ess: 'bd', ac: 'ac', belly: 'ac', cock: 'ck', ovh: 'ck', ratall: 'rt', prop: 'rt', egen: 'rt', batall: 'bt', cell: 'bt', inv: 'bt', c172: 'cs', nose: 'cs' }[v]);
/* Was sichtbar ist und wie das Licht steht */
function setGroup() {
  const v = S.view, g = GRP(v), key = g + (v === 'belly'), ch = key !== grp; BD.visible = g === 'bd'; ACW.visible = g === 'ac' || g === 'ck'; RB.visible = g === 'rt'; BB.visible = g === 'bt'; CS.visible = g === 'cs';
  if (ch) {
    const ck = g === 'ck'; NW.g.visible = g === 'ac'; for (const k in E.G) E.G[k].visible = ck ? k === 'cabin' || k === 'interior' || k === 'skin' || k === 'surf' : !!SHOWN[k]; INNER.forEach(([o, keep]) => { o.visible = ck || keep; }); CKBULK.forEach(o => { o.visible = !ck; }); if (g === 'ac' || ck) skin(ck ? 1 : v === 'belly' ? 0.5 : 0.24);
    scene.environment = ck ? null : ENV; const [b, c, d] = { bd: [14, V(0, 0, 0), 26], ac: [26, V(1, 3, 0), 50], ck: [3, V(-18, 4, 0), 6], rt: [13, V(2, 0, 0), 30], bt: [13, V(0, 0, 0), 26], cs: [7, V(-2.5, 0, 0), 14] }[g]; keyL.target.position.copy(c); keyL.position.set(c.x - d * 0.3, c.y + d * 0.75, c.z + d * 0.65); keyL.target.updateMatrixWorld(); Object.assign(keyL.shadow.camera, { left: -b, right: b, top: b, bottom: -b, near: 1, far: d * 3 }); keyL.shadow.camera.updateProjectionMatrix(); keyL.shadow.normalBias = b / 500; keyL.castShadow = g === 'rt' || g === 'bt';
    camera.fov = v === 'cock' ? 58 : 32; camera.near = ck ? 0.05 : g === 'cs' ? 0.1 : 0.5; camera.far = 600; camera.updateProjectionMatrix(); controls.minDistance = ck ? 0.2 : g === 'cs' ? 0.8 : 2.5; controls.maxDistance = ck ? 2.0 : g === 'ac' ? 160 : g === 'cs' ? 40 : 90;
  } else if (g === 'ck') { camera.fov = v === 'cock' ? 58 : 32; camera.updateProjectionMatrix(); }
  if (g === 'bt') FLOOR.put(0, -2.56, 0, 28, 15); else if (g === 'cs') FLOOR.put(-2.5, -1.35, 0, 13, 13); FLOOR.m.visible = g === 'bt' || g === 'cs'; FLOOR.s.visible = g === 'bt'; stage.classList.toggle('night', g === 'ac' || g === 'ck' || g === 'cs'); stage.classList.toggle('sky', g === 'rt'); stage.classList.toggle('noval', v === 'board'); lights();
  grp = key; scrK = ''; renderer.shadowMap.needsUpdate = true; return ch;
}
function lights() { const g = GRP(S.view), n = CKL.k; if (S.view === 'ovh') { hemiL.intensity = 0.75; keyL.intensity = 0.1; rimL.intensity = 0.03; hemiL.groundColor.set('#cfd8e4'); } else { hemiL.groundColor.set('#2a333e'); if (g === 'ck') { hemiL.intensity = 0.05 + 0.5 * n; keyL.intensity = 0.02 + 0.22 * n; rimL.intensity = 0.03; } else if (g === 'ac' || g === 'cs') { hemiL.intensity = 0.45; keyL.intensity = 0.55; rimL.intensity = 0.6; } else if (g === 'rt') { hemiL.intensity = 0.35; keyL.intensity = 0.85; rimL.intensity = 0.3; } else { hemiL.intensity = TH.hemi; keyL.intensity = TH.key; rimL.intensity = 0.35; } } }
function go(id, instant) {
  const L = VIEWS[S.mode].map(v => v[0]); if (L.indexOf(id) < 0) id = defView(); const was = S.view; S.view = id; const fresh = setGroup() || GRP(id) === 'ck' && was !== id;
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  const c = camPose(id); if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}
function setMode(m, view) { S.mode = m; $('#timebar').hidden = !TB[m]; if (!TB[m]) S.play = false; buildViews(); resim(); go(view || defView()); }

/* ---------- Beschriftungen ---------- */
const inV = (...v) => () => v.includes(S.view), W3 = (x, y, z) => { const p = V(x, y, z || 0); return () => p; }, wA = (x, y, z) => { const p = WF(x, y, z); return () => p; }, GR = '#7d8a99', RED = '#ff5a7a', BLU = '#38a8ff', GLD = '#ffb020', PUR = '#b98bff', GRE = '#3ddc84';
const isA = v => () => S.view === v;
label('GEN 1', '', BLU, wA(15.5, -1.4, 5.8), isA('ac'), 1); label('GEN 2', '', GLD, wA(15.5, -1.4, -5.8), isA('ac'), 2); label('APU generator', '', PUR, wA(41, 1.6, 0), isA('ac'), 2); label('Electrical bay', 'under the cockpit', GR, wA(6.6, -1.7, 0.8), isA('ac'), 1); label('Galleys', 'shed first', GR, wA(37.4, 1.6, 0), isA('ac'), 3); label('Emergency lights', 'own batteries', '#2bd96b', wA(17, 0.1, 0.5), () => S.view === 'ac' && !cur0.on.cab, 2);
label('RAT', '', RED, () => _r.copy(E.rat.blades.getWorldPosition(_r)), () => S.view === 'ac' && cur0.rat > 0.5 || S.view === 'belly' && ratOut() > 0.5, 1); label('Emergency generator', '', RED, wA(22.2, -1.15, 0.8), inV('belly'), 1); label('Blue hydraulic line', '', '#2f86f0', wA(23.4, -1.25, 1.2), inV('belly'), 2); const _r = V(0, 0, 0);
label('Propeller', 'constant speed', GR, W3(-3.4, -1.9, 0), inV('ratall', 'prop'), 1); label('Governor', 'spring and weights', '#d2aa52', W3(-0.9, -1.75, 0.3), inV('prop'), 2); label('Drive shaft', '', GR, W3(0.35, 0.3, 0), inV('ratall', 'prop'), 3); label('Hydraulic pump', '', '#3d6fb4', W3(-0.95, 3.9, 0), inV('ratall'), 1); label('Blue hydraulic line', '', '#2f86f0', W3(3.9, 4.95, 0.2), inV('ratall', 'egen'), 2); label('Hydraulic motor', '', '#3d6fb4', W3(4.8, 2.25, 0.5), inV('ratall', 'egen'), 1); label('Emergency generator', '5 kVA', RED, W3(7.5, 1.9, 0.8), () => S.view === 'ratall' || S.view === 'egen', 1); label('Shut-off valve', '', RED, W3(3.1, 4.6, 0.4), () => (S.view === 'ratall' || S.view === 'egen') && S.rt === 'old', 1);
label('Static inverter', 'makes AC from the battery', GRE, W3(4.8, 1.5, -0.6), inV('batall', 'inv'), 1); label('DC ESS', 'radio on BAT 2', GRE, W3(6.9, -1.0, 1.6), inV('batall', 'inv'), 2); label('AC ESS', 'captain’s screen', GRE, W3(8.3, 2.7, 0.1), inV('batall', 'inv'), 2); label('Cell', '20 cells, 1.2 V each', GRE, W3(-6.3, 0.85, 1.3), inV('cell'), 1); label('Plates', 'nickel and cadmium', '#c8743a', W3(-6.3, -0.9, 1.6), inV('cell'), 2);
label('Alternator', '', BLU, W3(0.86, -0.02, 0.19), inV('c172', 'nose'), 1); label('Main battery', '', GRE, W3(0.14, 0.1, -0.34), inV('c172', 'nose'), 1); label('Main bus', '', GR, W3(-0.32, -0.08, 0.32), inV('nose'), 2); label('Standby battery', '', GRE, W3(-0.12, 0.07, 0.1), inV('nose'), 2); label('Pitot heat', '', GR, W3(-0.5, 0.45, -1.85), () => S.view === 'c172' && S.on.pit, 3); label('Landing light', '', GR, W3(0.0, 0.75, -2.95), () => S.view === 'c172' && S.on.land, 3);
const oV = (x, y) => { let p = null; return () => p || (p = OVP(x, y, 0.004)); };
label('GEN 1', '', BLU, oV(230, 556), isA('ovh'), 1); label('GEN 2', '', GLD, oV(560, 556), isA('ovh'), 1); label('APU GEN', '', PUR, oV(330, 556), isA('ovh'), 2); label('MAN ON', 'RAT by hand', RED, oV(42, 370), isA('ovh'), 1); label('AC ESS FEED', '', GR, oV(470, 474), isA('ovh'), 2);
const ratOut = () => S.mode === 'rat' ? 1 : cur0.rat;

/* ---------- Anzeige oben rechts ---------- */
const ecCv = $('#ecCv'), ecT = $('#ecT'), GRN = '#3ddc84', AMB = '#ffb224', RD = '#ff5a5f', CY = '#5cc8ff', DIM = '#7d8da1';
const BLIST = [['ac1', 'AC BUS 1', 0, 0], ['ac2', 'AC BUS 2', 1, 0], ['ess', 'AC ESS', 0, 1], ['dce', 'DC ESS', 1, 1], ['dc1', 'DC BUS 1', 0, 2], ['dc2', 'DC BUS 2', 1, 2]];
const srcN = k => k ? SRC[k][1] : 'off', minT = m => Math.round(m) + ' min', CB_ = () => R.cessna({ alt: S.alt, m: S.cm, on: S.on }), BT_ = () => R.battery({ cap: S.cap, chg: S.chg, starts: S.st, inv: S.inv }), LD_ = r => r.dead ? R.CL.reduce((a, l) => a + (r.live(l) ? l[2] : 0), 0) : r.amp, RT_ = () => R.rat({ kt: S.kt, type: S.rt, gear: S.gear });
function vals() {
  const c = cur0; if (S.mode === 'net') return [['AC BUS 1', srcN(c.B.ac1), !c.B.ac1], ['AC BUS 2', srcN(c.B.ac2), !c.B.ac2], ['AC ESS', srcN(c.B.ess), !c.B.ess], ['DC ESS', srcN(c.B.dce), !c.B.dce], ['Loads on', c.n + ' of ' + R.LOADS.length, c.n < 6]].concat(c.onBat ? [['Battery', minT(c.minB), true]] : []);
  if (S.mode === 'rat') { const r = RT_(); return [['Airspeed', S.kt + ' kt', r.stall], ['Air power', Math.round(r.air * 100) + ' %', r.air < 1], ['Blue pressure', fmt(Math.round(r.psi / 50) * 50) + ' psi', r.psi < 2400], ['EMER GEN', r.kva.toFixed(1) + ' kVA', r.kva < 4]]; }
  if (S.mode === 'bat') { const b = BT_(); return [['Voltage', b.v(S.m).toFixed(1) + ' V', b.v(S.m) < 23], ['Used', S.m.toFixed(0) + ' min', 0], ['Left', minT(Math.max(0, b.min - S.m)), b.min - S.m < 5], ['Load', b.load + ' A', 0]]; }
  const r = CB_(); return [['Bus', r.v.toFixed(1) + ' V', r.low], ['Battery', (r.a > 0 ? '+' : '') + f1(r.a) + ' A', r.a < 0], ['Load', LD_(r) + ' A', 0], ['Left', S.alt ? 'charging' : r.sby ? 'standby' : minT(r.left), !S.alt]];
}
const box_ = (g, x, y, w, h, col, on) => { rr(g, x, y, w, h, 9); g.fillStyle = on ? '#13202f' : '#151b24'; g.fill(); g.lineWidth = 3; g.strokeStyle = on ? col : '#3a4554'; g.stroke(); };
function drawEc() {
  const g = ecCv.getContext('2d'), c = cur0, W = 460; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0a0f16'; g.fillRect(0, 0, W, 520); g.textBaseline = 'alphabetic'; const T_ = (s, x, y, px, col, al, wt) => { g.font = `${wt || 700} ${px}px ${FONT}`; g.fillStyle = col; g.textAlign = al || 'left'; g.fillText(s, x, y); };
  if (S.mode === 'net') {
    T_('Who feeds what', 18, 32, 21, '#fff'); T_(Math.round(c.kt) + ' kt', W - 18, 32, 19, CY, 'right'); BLIST.forEach(([k, n, ix, iy]) => { const on = !!c.B[k], xx = 14 + ix * 220, yy = 46 + iy * 76; box_(g, xx, yy, 212, 68, srcCol(c.B[k]), on); T_(n, xx + 14, yy + 27, 17, '#c3cddb', 'left', 600); T_(on ? srcN(c.B[k]) : 'dead', xx + 14, yy + 56, 25, on ? srcCol(c.B[k]) : RD); });
    T_('Load on each source, kVA', 18, 300, 18, '#c3cddb', 'left', 600); const Q = ['g1', 'g2', 'ga', 'eg'].map(k => [k, c.kva[k]]); Q.forEach(([k, v], i) => { const y = 316 + i * 30, mx = k === 'eg' ? R.L.eg : R.L.gen; T_(SRC[k][1], 18, y + 16, 16, c[k] ? '#fff' : DIM, 'left', 600); g.fillStyle = '#1c2634'; g.fillRect(124, y + 1, 250, 19); g.fillStyle = srcCol(k); g.fillRect(124, y + 1, 250 * clamp(v / mx, 0, 1), 19); T_(c[k] ? (v < 10 ? v.toFixed(1) : Math.round(v)) + ' / ' + mx : 'off', W - 16, y + 17, 16, c[k] ? '#fff' : DIM, 'right'); });
    T_('Batteries', 18, 464, 17, c.onBat ? GRN : DIM, 'left', 600); g.fillStyle = '#1c2634'; g.fillRect(124, 449, 250, 19); g.fillStyle = c.minB < 6 ? RD : GRN; g.globalAlpha = c.onBat ? 1 : 0.45; g.fillRect(124, 449, 250 * c.minB / R.L.batMin, 19); g.globalAlpha = 1; T_(minT(c.minB), W - 16, 465, 16, c.onBat ? GRN : DIM, 'right'); T_(c.n + ' of ' + R.LOADS.length + ' loads have power', 18, 503, 20, c.n < 6 ? RD : c.n < 13 ? AMB : GRN); return;
  }
  if (S.mode === 'rat') { const r = RT_(), row = (i, n, v, b) => { T_(n, 20, 40 + i * 42, 19, '#c3cddb', 'left', 600); T_(v, W - 20, 41 + i * 42, 25, b ? RD : GRN, 'right'); }; row(0, 'Airspeed', S.kt + ' kt', r.stall); row(1, 'Power in the air', Math.round(r.air * 100) + ' %', r.air < 1); row(2, 'Blue pressure', fmt(Math.round(r.psi / 50) * 50) + ' psi', r.psi < 2400); row(3, 'Emergency generator', r.kva.toFixed(1) + ' kVA', r.kva < 4); g.save(); g.translate(0, 192); ratChart(g, W, 320, 1); g.restore(); return; }
  if (S.mode === 'bat') { const b = BT_(), v = b.v(S.m), lf = Math.max(0, b.min - S.m); T_('Time on batteries', 20, 38, 20, '#c3cddb', 'left', 600); T_(minT(lf), 20, 96, 54, lf < 5 ? RD : lf < 12 ? AMB : GRN); T_('left', 32 + g.measureText(minT(lf)).width, 94, 22, DIM); T_('Voltage', 20, 140, 19, '#c3cddb', 'left', 600); T_(v.toFixed(1) + ' V', W - 20, 141, 25, v < 23 ? RD : GRN, 'right'); T_('Load', 20, 176, 19, '#c3cddb', 'left', 600); T_(b.load + ' A', W - 20, 177, 25, GRN, 'right'); g.save(); g.translate(0, 192); batChart(g, W, 320, 1); g.restore(); return; }
  const r = CB_(), dl = (x, y, v, lo, hi, z, n, u, col) => { const a = q => (150 + 240 * clamp((q - lo) / (hi - lo), 0, 1)) * DEG; g.lineWidth = 9; g.strokeStyle = '#3f4c5c'; g.beginPath(); g.arc(x, y, 74, a(lo), a(hi)); g.stroke(); if (z) { g.strokeStyle = z[2]; g.beginPath(); g.arc(x, y, 74, a(z[0]), a(z[1])); g.stroke(); } g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 66 * Math.cos(a(v)), y + 66 * Math.sin(a(v))); g.stroke(); T_(n, x, y - 92, 18, '#c3cddb', 'center', 600); T_(u, x, y + 68, 27, col, 'center'); };
  dl(118, 128, r.v, 18, 34, [24.5, 32, GRN], 'Bus voltage', r.v.toFixed(1) + ' V', r.low ? RD : GRN); dl(340, 128, r.a, -60, 60, [0, 60, GRN], 'Battery current', (r.a > 0 ? '+' : '') + f1(r.a) + ' A', r.a < 0 ? RD : GRN); const lo = r.low; rr(g, 20, 222, 200, 46, 8); g.fillStyle = lo ? RD : '#1a222d'; g.fill(); T_('LOW VOLTS', 120, 252, 20, lo ? '#1a0508' : DIM, 'center', 800); T_('Load ' + LD_(r) + ' A', W - 20, 254, 24, '#fff', 'right'); g.save(); g.translate(0, 282); csChart(g, W, 230, 1); g.restore();
}
const tcol = () => { const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; };
const thm = dark => dark ? { ink: '#fff', muted: '#93a3b6', grid: '#243040' } : tcol();
/* Achsenkreuz: xs, ys = Teilung; gibt X und Y zurück */
function axes(g, W, H, dark, xm, xs, xu, ym, ys, yu, y0, x0) { const th = thm(dark), Lx = 52, Rr = 16, top = 30, bot = H - 28; x0 = x0 || 0; y0 = y0 || 0; const X = v => Lx + (v - x0) / (xm - x0) * (W - Lx - Rr), Y = v => bot - clamp((v - y0) / (ym - y0), 0, 1.02) * (bot - top); g.font = `500 14px ${FONT}`; g.lineWidth = 1; g.strokeStyle = th.grid; g.fillStyle = th.muted; g.textAlign = 'right'; for (let v = y0; v <= ym + 0.01; v += ys) { g.beginPath(); g.moveTo(Lx, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(v, Lx - 6, Y(v) + 5); } g.textAlign = 'center'; for (let v = x0; v <= xm + 0.01; v += xs) g.fillText(v + (v + xs > xm ? ' ' + xu : ''), Math.min(X(v), W - 28), H - 8); g.textAlign = 'left'; g.fillText(yu, 8, 18); return { X, Y, th, top, bot, Lx, Rx: W - Rr }; }
const plot = (g, A, f, a, b, st, col, w, dash) => { g.strokeStyle = col; g.lineWidth = w || 3; g.setLineDash(dash || []); g.beginPath(); let n = 0; for (let x = a; x <= b + 1e-6; x += st) g[n++ ? 'lineTo' : 'moveTo'](A.X(x), A.Y(f(x))); g.stroke(); g.setLineDash([]); };
function ratChart(g, W, H, dark) { const A = axes(g, W, H, dark, 300, 60, 'kt', 400, 100, '% of the power needed', 0, 60), a = v => R.rat({ kt: v, type: S.rt, gear: S.gear }).air * 100; g.fillStyle = 'rgba(255,90,95,.16)'; g.fillRect(A.X(60), A.top, A.X(R.L.ratMin) - A.X(60), A.bot - A.top); plot(g, A, () => 100, 60, 300, 240, '#ff5a7a', 2.5, [6, 5]); g.save(); g.beginPath(); g.rect(A.Lx, A.top, A.Rx - A.Lx, A.bot - A.top); g.clip(); plot(g, A, a, 60, 300, 4, '#5cb4ff', 3.5); g.restore(); g.fillStyle = '#ff5a7a'; g.font = `700 14px ${FONT}`; g.textAlign = 'left'; g.fillText('needed', A.X(62), A.Y(100) - 7); g.textAlign = 'center'; g.fillStyle = A.th.ink; g.fillText('140 kt', A.X(140) + 26, A.bot - 8); g.fillStyle = A.th.ink; g.beginPath(); g.arc(A.X(clamp(S.kt, 60, 300)), A.Y(a(S.kt)), 7, 0, TAU); g.fill(); }
function batChart(g, W, H, dark) { const A = axes(g, W, H, dark, 40, 10, 'min', 28, 2, 'Volt', 18), b = BT_(), n = R.battery({ cap: 1, chg: 1, starts: 0, inv: true }); g.save(); g.beginPath(); g.rect(A.Lx, A.top, A.Rx - A.Lx, A.bot - A.top); g.clip(); if (Math.abs(n.min - b.min) > 0.5) plot(g, A, n.v, 0, 40, 0.25, A.th.muted, 2, [5, 5]); plot(g, A, b.v, 0, 40, 0.25, '#3ddc84', 3.5); g.restore(); g.strokeStyle = A.th.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(A.X(S.m), A.top); g.lineTo(A.X(S.m), A.bot); g.stroke(); g.fillStyle = A.th.ink; g.beginPath(); g.arc(A.X(S.m), A.Y(b.v(S.m)), 6, 0, TAU); g.fill(); }
function csChart(g, W, H, dark) { const A = axes(g, W, H, dark, 80, 20, 'min', 28, 4, 'Volt', 16), f = on => m => R.cessna({ alt: false, m, on }).v, all = Object.fromEntries(R.CL.map(l => [l[0], true])); g.save(); g.beginPath(); g.rect(A.Lx, A.top, A.Rx - A.Lx, A.bot - A.top); g.clip(); plot(g, A, f(all), 0, 80, 0.5, A.th.muted, 2, [5, 5]); plot(g, A, f(S.on), 0, 80, 0.5, '#3ddc84', 3.5); g.restore(); if (!S.alt) { g.strokeStyle = A.th.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(A.X(S.cm), A.top); g.lineTo(A.X(S.cm), A.bot); g.stroke(); } }

/* ---------- Ansage oben links und Texte ---------- */
const callEl = $('#call');
function state() {
  const c = cur0;
  if (S.mode === 'net') {
    if (c.lock1 && !c.B.ess) return ['red', 'AC BUS 1, AC ESS and DC ESS dead', 'Captain’s screens dark']; if (c.lock1) return ['amber', c.feed === 'man' ? 'AC ESS FEED on ALTN' : 'AC ESS feed switches itself', 'AC BUS 1 lost'];
    if (c.B.ac1 && c.B.ac2) { if (!c.tr1 && !c.tr2) return ['amber', 'ESS TR feeds DC ESS', 'Both main TRs failed']; if (!c.tr1 || !c.tr2) return ['amber', c.K.x ? 'The other TR takes both DC buses' : 'Transfer after 5 s', 'One TR failed']; if (c.g1 && c.g2) return ['green', 'Each engine feeds its side', 'Normal supply']; if (c.single) return ['amber', c.apuT >= 0 ? 'APU starts, galleys off' : 'Galleys are shed', (c.g1 || c.g2 ? 'One engine generator' : 'APU generator alone')]; return ['green', 'One generator per side again', c.ga ? 'APU generator helps' : 'Two generators']; }
    if (c.eg) return ['red', 'Only essential buses', 'EMER GEN supplies']; if (c.onBat) { if (c.kt < R.L.essOff) return ['red', 'AC ESS off, radio stays', 'Below 50 kt']; if (c.kt < R.L.ratAuto) return ['red', 'Emergency generator off', 'Below 100 kt: batteries']; if (c.rat > 0 && c.egOk && !(c.old && c.gear > 0.5)) return ['red', 'RAT and generator run up', 'Batteries bridge']; return ['red', minT(c.minB) + ' left', c.old && c.gear > 0.5 ? 'Gear down: batteries only' : 'Batteries only']; } return ['red', 'No supply', 'All dark'];
  }
  if (S.mode === 'rat') { const r = RT_(); if (r.cut) return ['red', 'Old type: valve closes', 'Gear down, generator off']; if (r.stall) return ['red', 'Too slow', 'RAT stalls']; if (r.weak) return ['amber', 'Below 140 kt', 'Barely enough']; return ['green', 'Pressure and electricity', 'RAT works']; }
  if (S.mode === 'bat') { const b = BT_(), l = b.min - S.m; return l <= 0 ? ['red', 'Screen and radio off', 'Battery empty'] : l < 6 ? ['red', 'Voltage falls fast', 'Nearly empty'] : ['green', S.inv ? 'Inverter on' : 'Inverter off', 'Batteries supply']; }
  const r = CB_(); return S.alt ? ['green', 'Battery is charging', 'Alternator supplies'] : r.sby ? ['red', 'Only essential avionics', 'Standby battery'] : r.dead ? ['red', 'Engine still runs', 'No electricity'] : ['amber', 'Battery is discharging', 'Alternator failed'];
}
function updCall() { const c = state(), key = c.join('|'); if (callEl._k === key) return; callEl._k = key; callEl.className = 'on ' + c[0]; callEl.innerHTML = `<small>${c[1]}</small><b>${c[2]}</b>`; }
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
const good = s => `<span class="good">${s}</span>`, badT = s => `<span class="bad">${s}</span>`;
function outs() {
  const c = cur0;
  if (S.mode === 'net') {
    const on = R.LOADS.filter(l => c.on[l.id]), of = R.LOADS.filter(l => !c.on[l.id]); setHtml($('#ntOut'), `<b>${on.length} of ${R.LOADS.length} loads have power.</b> ` + (of.length ? badT('Off: ') + of.map(l => l.n.replace(/^Captain/, 'captain').replace(/^[A-Z](?=[a-z])/, x => x.toLowerCase())).join(', ') + '.' : 'Everything works.'));
    setHtml($('#ntLog'), SIM.notes.filter(n => n[0] <= S.t + 0.01).map(n => `<button type="button" class="ev" data-jump="${n[0]}"><span>${TB.net.f(n[0])}</span><b>${n[2]}</b></button>`).join('') || '<p class="scrcap">Nothing has happened yet.</p>');
    const B = (id, on_, n, t) => { const b = $(id); b.dataset.on = on_ ? 1 : 0; setHtml(b, `${n}<small>${t}</small>`); }; B('#sG1', c.g1, 'GEN 1', c.g1 ? 'Running: tap to fail' : 'Failed: tap to restore'); B('#sG2', c.g2, 'GEN 2', c.g2 ? 'Running: tap to fail' : 'Failed: tap to restore'); B('#sGA', c.ga, 'APU generator', c.ga ? 'Running: tap to fail' : c.apuT >= 0 ? 'Starting' : 'Off: tap to start'); B('#sEG', c.egOk, 'Emergency generator', !c.egOk ? 'Failed: tap to repair' : c.eg ? 'Running: tap to fail' : 'Ready: tap to fail'); B('#sGR', c.gear > 0.5, 'Landing gear', c.gear > 0.01 ? 'Down' : 'Up'); B('#sRT', c.rat > 0.5, 'RAT', c.rat > 0.01 ? 'Out, cannot go back in flight' : 'Tap to extend by hand');
  }
  if (S.mode === 'rat') { const r = RT_(); setHtml($('#rtOut'), r.cut ? badT('The gear is down. ') + 'On this old type a valve cuts the emergency generator off. The batteries take over.' : r.stall ? badT('Too slow. ') + 'The blades stall and the pressure collapses.' : r.weak ? 'The air gives just about enough. ' + badT('Fly at least 140 kt.') : `The air offers <b>${fmt(r.air * 100)} %</b> of the power needed. The governor turns the blades to a coarser angle and holds the speed.`); }
  if (S.mode === 'bat') { const b = BT_(); setHtml($('#btOut'), `<b>${Math.round(b.min)} minutes</b> in total with these settings. ` + (S.st ? `${S.st} start attempt${S.st > 1 ? 's' : ''} cost about ${Math.round(S.st * b.start / b.load * 60)} minutes.` : 'No energy spent on an APU start.')); }
  if (S.mode === 'c172') { const r = CB_(), all = R.cessna({ alt: false, m: 0, on: Object.fromEntries(R.CL.map(l => [l[0], true])) }); setHtml($('#csOut'), S.alt ? `The alternator supplies ${r.amp} A and charges the battery.` : `${r.amp} A come from the battery: about <b>${Math.round(r.min)} minutes</b>. With everything on: ${Math.round(all.min)}.` + (r.sby ? ' ' + badT('Now the standby battery keeps the flight display alive.') : '')); }
}
function panels(now) { if (now - lastPanel < 220) return; lastPanel = now; outs(); const vis = n => !$('[data-panel=' + n + ']').hidden, big = (id, f) => { const cvs = $(id), g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); f(g, cvs.width, cvs.height); }; if (vis('rat') && S.mode === 'rat') big('#rtCv', ratChart); if (vis('bat') && S.mode === 'bat') big('#btCv', batChart); if (vis('bat') && S.mode === 'c172') big('#csCv', csChart); }

/* ---------- Handeln ---------- */
function runNet(k, ev, t) { S.sc = k; S.ev = ev || []; S.t = t || 0; S.k = 1; S.play = !t; if (S.mode !== 'net') setMode('net'); else resim(); }
function addEv(code) { S.ev = S.ev.filter(e => e[0] < S.t).concat([[+(S.t + 0.05).toFixed(2), code]]); resim(); S.play = true; }
const LSET = { all: () => true, night: l => !['land', 'pit', 'pump', 'mfd'].includes(l), min: l => ['pfd', 'adc', 'com1'].includes(l) }, lk = () => Object.keys(LSET).find(k => R.CL.every(l => S.on[l[0]] === !!LSET[k](l[0]))) || '';
function act(c) {
  const p = c.split(':'), k = p[0], v = p[1], n = cur0;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (!VIEWS[S.mode].some(x => x[0] === v)) setMode(Object.keys(VIEWS).find(m => VIEWS[m].some(x => x[0] === v)), v); else go(v); syncUi(); return; }
  if (k === 't') { setTime(+v); S.play = +v === 0; }
  else if (k === 'run') runNet(v, evOf(p[3]), +(p[2] || 0));
  else if (k === 'ev') addEv(v);
  else if (k === 'src') addEv({ g1: n.g1 ? 'g1x' : 'g1o', g2: n.g2 ? 'g2x' : 'g2o', ga: n.ga || n.apuT >= 0 ? 'gax' : 'apu', eg: n.egOk ? 'egx' : 'ego', gear: n.gear > 0.01 ? 'gup' : 'gear', rat: 'rat' }[v]);
  else if (k === 'rat') { S.kt = +v; S.rt = p[2] || 'new'; S.gear = p[3] === '1'; if (S.mode !== 'rat') setMode('rat'); }
  else if (k === 'rt') { S.rt = v; } else if (k === 'gear') { S.gear = v === '1'; }
  else if (k === 'bat') { S.cap = +v; S.chg = +p[2]; S.st = +p[3]; S.inv = p[4] !== '0'; S.m = +(p[5] || 0); S.k = 1; S.play = p[5] === undefined; if (S.mode !== 'bat') setMode('bat'); else resim(); }
  else if (k === 'st') S.st = +v; else if (k === 'inv') S.inv = v === '1';
  else if (k === 'c') { S.alt = v === '1'; S.cm = +(p[2] || 0); for (const l of R.CL) S.on[l[0]] = !!LSET[p[3] || 'all'](l[0]); S.k = 1; S.play = !S.alt && !S.cm; if (S.mode !== 'c172') setMode('c172'); else resim(); }
  else if (k === 'cl') S.on[v] = !S.on[v]; else if (k === 'cs') { for (const l of R.CL) S.on[l[0]] = !!LSET[v](l[0]); }
  changed(); syncUi();
}
function isActive(c) {
  const p = c.split(':'), k = p[0], v = p[1];
  switch (k) { case 'view': return S.view === v; case 'run': return S.mode === 'net' && S.sc === v && evStr(S.ev) === (p[3] || '') && (p[2] === undefined || Math.abs(S.t - p[2]) < 0.3); case 'ev': return S.ev.some(e => e[1] === v); case 'src': return !(+{ g1: cur0.g1, g2: cur0.g2, ga: 1, eg: cur0.egOk, gear: 1, rat: 1 }[v]); case 'rat': return S.mode === 'rat' && S.kt === +v && S.rt === (p[2] || 'new') && S.gear === (p[3] === '1'); case 'rt': return S.rt === v; case 'gear': return S.gear === (v === '1');
    case 'bat': return S.mode === 'bat' && S.cap === +v && S.chg === +p[2] && S.st === +p[3] && S.inv === (p[4] !== '0') && (p[5] === undefined || Math.abs(S.m - p[5]) < 0.5); case 'st': return S.st === +v; case 'inv': return S.inv === (v === '1'); case 'c': return S.mode === 'c172' && S.alt === (v === '1') && lk() === (p[3] || 'all') && (!+p[2] || Math.abs(S.cm - p[2]) < 0.5); case 'cl': return S.on[v]; case 'cs': return lk() === v; }
  return false;
}
document.addEventListener('click', e => { const a = e.target.closest('[data-act]'); if (a) { act(a.dataset.act); return; } const b = e.target.closest('[data-jump]'); if (b) { S.play = false; setTime(+b.dataset.jump); syncUi(); } });
const slide = (id, fn) => $(id).addEventListener('input', e => { fn(+e.target.value); changed(); syncUi(); }); slide('#ktSl', v => { S.kt = v; }); slide('#capSl', v => { S.cap = v / 100; }); slide('#chgSl', v => { S.chg = v / 100; });
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
const toggle = () => { const b = TB[S.mode]; if (!b) return; if (b.get() >= b.max() - 0.01 && !S.play) setTime(0); S.play = !S.play; syncUi(); };
$('#playBtn').addEventListener('click', toggle); $('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); }); $('#spBtn').addEventListener('click', () => { S.k = { 1: 2, 2: 4, 4: 1 }[S.k]; syncUi(); });
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; }); document.addEventListener('keydown', e => { if (e.target.matches('input,textarea,button')) return; if (e.key === ' ') { e.preventDefault(); toggle(); } });
cv.addEventListener('pointerdown', () => { tw = null; $('#hint').classList.add('gone'); }); cv.addEventListener('wheel', () => { tw = null; }, { passive: true });
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function syncUi() {
  $$('[data-act]').forEach(b => { b.setAttribute('aria-pressed', isActive(b.dataset.act) ? 'true' : 'false'); }); const pb = $('#playBtn'); setHtml(pb, S.play ? PAUSE : PLAY); pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#spBtn').textContent = S.k + '×';
  $('#ktSl').value = S.kt; $('#ktOut').textContent = S.kt + ' kt'; $('#capSl').value = S.cap * 100; $('#capOut').textContent = Math.round(S.cap * 100) + ' % of 23 Ah'; $('#chgSl').value = S.chg * 100; $('#chgOut').textContent = Math.round(S.chg * 100) + ' %'; $('#btBox').hidden = S.mode === 'c172'; $('#csBox').hidden = S.mode !== 'c172'; if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  $('#specs').innerHTML = [['Engine generators', '2 × 90 kVA'], ['APU generator', '90 kVA'], ['Emergency generator', '5 kVA'], ['Batteries', '2 × 23 Ah'], ['RAT extends by itself', 'AC BUS 1 and 2 lost, above 100 kt'], ['Minimum RAT speed', '140 kt'], ['Emergency generator ready', 'about 8 s'], ['Batteries alone', 'about 22 to 30 min'], ['One APU start attempt', 'about 3.5 min'], ['AC ESS off on the ground', 'below 50 kt']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
  $('#csLoads').innerHTML = R.CL.map(l => `<button type="button" data-act="cl:${l[0]}">${l[1]}<small>${l[2]} A</small></button>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.05 && cur0) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
themeHooks.push(lights); new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
const seen = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
let shT = 0, lastUi = 0, hold = false, last = performance.now();
function frame(now, dt) {
  const tb = TB[S.mode]; if (S.play && tb) { tb.set(tb.get() + dt * S.k * tb.r); if (tb.get() >= tb.max()) { tb.set(tb.max()); S.play = false; syncUi(); } } calc(); const c = cur0; shT += dt;
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  shift(dt); const g = GRP(S.view), mv = S.mode === 'net' && !S.play ? dt * 0.6 : dt;
  if (g === 'bd') drawBoard(c, mv); else if (g === 'ac') { const q = S.mode === 'rat' ? (r => Object.assign({}, c, { g1: false, g2: false, ga: false, eg: r.kva > 0.5, rat: 1, kt: S.kt, gear: S.gear ? 1 : 0, B: { ess: r.kva > 0.5 ? 'eg' : 'b1' }, on: {}, dip: {}, onBat: r.kva <= 0.5 }))(RT_()) : c; placeAc(q, mv); } else if (g === 'ck') { drawCockpit(c); lights(); } else if (g === 'rt') drawRat({ kt: S.kt, type: S.rt, gear: S.gear }, dt); else if (g === 'bt') drawBat(dt); else if (g === 'cs') drawCessna(dt);
  for (const F of FLOWS) if (seen(F.im.parent)) stepFlow(F, mv); for (const K of CURS) if (seen(K.im.parent)) stepCur(K, mv); camera.updateMatrixWorld();
  if (now - lastUi > 120 || uiDirty) { lastUi = now; uiDirty = false; if (phone()) setHtml(ecT, vals().map(([n, v, b]) => `<tr><td>${n}</td><td class="${b ? 'bad' : ''}">${v}</td></tr>`).join('')); else drawEc(); if (tb) { const o = tb.f(tb.get()); if ($('#tOut').textContent !== o) $('#tOut').textContent = o; if (document.activeElement !== tSl) tSl.value = tb.get(); } }
  if (shT > 0.12) { shT = 0; if (g === 'rt') renderer.shadowMap.needsUpdate = true; } renderer.render(scene, camera); updLabels(); updCall(); panels(now);
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
if (phone()) for (const id of ['#rtCv', '#btCv', '#csCv']) { const c = $(id); c.width = 430; c.height = 260; }   // Schrift am Handy lesbar
buildLessons(); buildInfo(); applyTheme(); setMode('net', 'board'); S.play = true;
Rahmen.init({ onTab: n => { if (n === 'net' && S.mode !== 'net') runNet(S.sc, S.ev); else if (n === 'rat' && S.mode !== 'rat') setMode('rat'); else if (n === 'bat' && S.mode !== 'bat' && S.mode !== 'c172') setMode('bat'); syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 5000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.NOT3D = { S, R, act, go, setTime, syncUi, camera, controls, LESSONS, scene, renderer, LB, state, E, AK, isActive, frame, get cur() { return cur0; }, get SIM() { return SIM; }, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e4; lastUi = lastPanel = 0; frame(n, dt || 0); } };
