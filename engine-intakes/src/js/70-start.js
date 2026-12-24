// Start: Teil wählen, Kameras, Beschriftungen, Anzeigen (oben rechts und im Menü), Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }
camera.far = 420; controls.maxDistance = 240;

/* ---------- Teile: gebaut, wenn sie zum ersten Mal gebraucht werden. air und fan zeigen dasselbe Triebwerk ---------- */
const BUILD = { air: makeEngine, gnd: makeGround, sup: makeSup, typ: makeTypes };
const B = {}, part = m => { const k = m === 'fan' ? 'air' : m; if (!B[k]) { B[k] = BUILD[k](scene); scene.updateMatrixWorld(true); if (B[k].place) { B[k].upd(0.0001); B[k].place(); } } return B[k]; };
const LIT = { air: [2, -5.2, 34, 24, 9], fan: [2, -6.6, 38, 26, 9], gnd: [2, 0, 0, 0, 14], sup: [0, -4.6, 26, 14, 9], typ: [0, 0, 46, 46, 30] };
function setMode(m, view) {
  S.mode = m; const u = part(m); for (const k in B) B[k].g.visible = false; u.g.visible = true; const f = LIT[m], w = f[4]; if (f[2]) FLOOR.put(f[0], f[1], 0, f[2], f[3]); FLOOR.m.visible = BENCH.visible = !!f[2]; FLOOR.s.visible = !!f[2]; FLOOR.s.scale.setScalar(m === 'typ' ? 2 : 1); keyL.target.position.set(f[0], f[1] + w * 0.35, 0); keyL.position.set(f[0] - w * 0.7, f[1] + w * 1.9, w * 1.5); keyL.target.updateMatrixWorld(); Object.assign(keyL.shadow.camera, { left: -w, right: w, top: w, bottom: -w, near: 0.5, far: w * 5 }); keyL.shadow.camera.updateProjectionMatrix(); keyL.shadow.normalBias = m === 'typ' ? 0.09 : m === 'gnd' ? 0.05 : 0.03;
  S.view = view || VIEWS[m][0][0]; buildViews(); slider(); place(0.0001); snap = performance.now() + 600; go(S.view); changed();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  air: [['all', 'Whole flow', 'Flow'], ['duct', 'Into the duct', 'Duct'], ['lip', 'At the lip', 'Lip'], ['ice', 'From ahead', 'Ahead']],
  fan: [['front', 'From the front', 'Front'], ['half', 'From the side', 'Side'], ['insp', 'Look inside', 'Inside']],
  gnd: [['side', 'Engine', 'Engine'], ['lip', 'Into the intake', 'Intake'], ['vort', 'At the ground', 'Ground'], ['zone', 'Danger zone', 'Zone'], ['top', 'From above', 'Top'], ['all', 'Aircraft', 'Aircraft']],
  sup: [['all', 'Whole intake', 'Intake'], ['shock', 'At the shocks', 'Shocks'], ['duct', 'Behind the shock', 'Duct']],
  typ: [['in', 'At the intake', 'Intake'], ['sep', 'Through the cowling', 'Inside'], ['all', 'Whole aircraft', 'Aircraft']],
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
const TYP = { a321: [[-1.2, 0, 0], [-1, 0.22, 0.75], 5.2, 3.6], dash: [[0, 0, 0], [-1, -0.05, 0.6], 4.4, 3.2], f18: [[0, 0, 0], [-1, -0.05, 0.75], 4.4, 3.0], conc: [[0, 0, 0], [-1, -0.12, 0.5], 6.4, 3.4] };
function camPose(id) {
  const P = (x, y, z, dx, dy, dz, w, h) => { fitW = w; fitH = h; const F = free(), tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; };
  if (S.mode === 'typ') { const b = B.typ.get(S.ac), q = TYP[S.ac]; if (id === 'all') return P(0, 2.4, 0, -0.75, 0.32, 1, b.L * 0.95, b.L * 0.5); const a = INP(S.ac); if (id === 'sep') return P(a.x + 1.0, a.y + 0.15, a.z, -0.22, 0.04, 1, 5.4, 3.2); return P(a.x + q[0][0], a.y + q[0][1], a.z + q[0][2], ...q[1], q[2], q[3]); }
  return ({
    air: { all: () => P(-3.2, 0, 0, -0.12, 0.14, 1, 15.5, 10.5), duct: () => P(-1.5, 0, 0, -0.30, 0.10, 1, 6.6, 7.6), lip: () => P(-2.5, 3.0, -0.6, -0.35, 0.12, 1, 4.2, 3.6), ice: () => P(-2.3, 0, 0, -1, 0.16, 0.62, 8.0, 8.4) },
    fan: { front: () => P(-0.8, 0, 0, -1, 0.03, 0.04, 13.0, 13.4), half: () => P(-0.8, 0, 0, -1, 0.22, 0.72, 14.6, 13.0), insp: () => P(-1.6, -0.1, 0, -1, 0.12, 0.42, 7.6, 7.8) },
    gnd: { side: () => P(-1.0, 1.55, 0.2, -0.62, 0.18, 1, 7.6, 4.6), lip: () => P(-0.7, 1.75, 0.2, -1, 0.10, -0.36, 3.6, 3.0), vort: () => P(-1.1, 0.72, 0.3, -0.55, 0.16, 1, 3.6, 2.4), zone: () => P(-3.2, 0.6, 0, -0.75, 0.75, 1, 21, 12), top: () => P(-1.4, 1.2, 0.8, -0.05, 1, 0.12, 9.5, 7.5), all: () => P(4, 4.5, -5, -0.7, 0.3, 1, 38, 17) },
    sup: { all: () => P(0.6, -0.1, 0, -0.10, 0.10, 1, 20, 9.6), shock: () => P(-2.4, -0.05, 0, -0.10, 0.08, 1, 10.0, 5.4), duct: () => P(3.0, -0.2, 0, -0.16, 0.12, 1, 12, 7) },
  })[S.mode][id]();
}
let tw = null, lastMode = '';
function go(id, instant) {
  const L = VIEWS[S.mode].map(v => v[0]); if (L.indexOf(id) < 0 || (id === 'sep' && S.ac !== 'dash')) id = L[0]; const sb = $('#camSeg [data-v=sep]'); if (sb) sb.hidden = S.ac !== 'dash'; moved = false; S.view = id; const fresh = lastMode !== S.mode; lastMode = S.mode;
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  const c = camPose(id); renderer.shadowMap.needsUpdate = true;
  if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
}

/* ---------- Beschriftungen ---------- */
const at = (m, v) => () => S.mode === m && (!v.length || v.includes(S.view)), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; }, LV = V();
const L0 = (m, v, txt, sm, c, get, pr, cond) => { const a = at(m, v); return label(txt, sm, c, Array.isArray(get) ? W3(...get) : get, cond ? () => a() && cond() : a, pr); };
const E3 = (x, y, z) => [x * KE, y * KE, (z || 0) * KE], sepA = () => B.air.sep > 0.05, G1 = (x, y, z) => [x, y, z];
L0('air', [], 'Lip', '', KC.st, E3(-0.86, 1.08, 0), 2); L0('air', ['all', 'duct', 'lip'], 'Throat', 'narrowest point', '#d9a800', E3(-0.72, -0.94, 0), 1); L0('air', ['duct'], 'Diffuser', 'gets wider', KC.mach, E3(-0.36, 0.72, 0), 2); L0('air', ['all', 'duct'], 'Fan', '', KC.rot || KC.wind, E3(-0.02, -0.5, 0), 1); L0('air', ['all'], 'Air for the engine', '', KC.cap, () => LV.set(-2.6 * KE, 0, 0), 2, () => S.tube && S.M > 0.1); L0('air', ['all', 'lip'], 'Spilled air', 'flows past', KC.ext, () => LV.set(-1.0 * KE, 1.42 * KE, 0), 2, () => S.M > 0.1 && B.air.q && B.air.q.mfr < 0.9); L0('air', ['all', 'duct', 'ice'], 'Separated air', '', KC.bad, E3(-0.42, -0.72, 0), 0.5, sepA); L0('air', ['duct', 'ice', 'all'], 'Fog', 'moisture condenses', KC.st, E3(-0.5, 0.2, 0), 2, () => !!S.fog); L0('air', ['ice', 'lip'], 'Ice', '', KC.cold, E3(-0.82, 0.76, 0.76), 1, () => B.air.th > 0.05); L0('air', ['ice', 'lip'], 'Heated lip', 'bleed air inside', KC.press, E3(-0.82, -0.76, 0.76), 1, () => S.ice === 2);
const bad60 = () => { const a = B.air.face ? B.air.face.d : { at: 0, sep: 0 }; return LV.set(-0.06 * KE, 0.72 * Math.cos(a.sep > 0.05 ? a.at : Math.PI) * KE, 0.72 * Math.sin(a.sep > 0.05 ? a.at : Math.PI) * KE); };
L0('fan', ['front', 'half'], 'Total pressure lost', '', KC.bad, bad60, 1, () => B.air.face && (B.air.face.d.sep > 0.05 || B.air.face.d.vx > 0.05)); L0('fan', ['front', 'half'], 'Upwind side', '', KC.wind, () => LV.set(-0.5 * KE, 0.5 * KE, 1.55 * KE), 2, () => (S.src === 'wind' || S.src === 'both') && S.w > 5); L0('fan', ['front', 'half'], 'Stall limit', 'red ring', KC.bad, () => LV.set(-0.5 * KE, 1.32 * KE, -1.28 * KE), 1); L0('fan', ['front', 'half'], 'Blade angle', 'one bar per position', KC.ok, () => LV.set(-0.5 * KE, -1.05 * KE, -1.05 * KE), 2); L0('fan', ['insp'], 'Lip', 'dents?', KC.st, E3(-0.85, 0.73, 0.73), 1); L0('fan', ['insp'], 'Fan blades', 'nicks?', KC.wind, E3(-0.02, 0.62, -0.35), 1); L0('fan', ['insp'], 'Acoustic lining', 'loose?', KC.warn, E3(-0.4, -0.75, -0.6), 1); L0('fan', ['insp'], 'Spinner', '', KC.mach, E3(-0.45, 0.02, 0.05), 2);
const gsep = () => B.gnd.X && B.gnd.X.sep > 0.05, vor = () => B.gnd.X && B.gnd.X.vx.s > 0.08;
L0('gnd', ['side', 'lip', 'top', 'vort'], 'Separated air', '', KC.bad, G1(-0.45, HG + 0.05, 0.74), 1, gsep); L0('gnd', ['lip', 'top'], 'Windward lip', '', KC.wind, G1(-0.86, HG + 0.80, 0.68), 2, () => S.w > 5); L0('gnd', ['side', 'top', 'vort', 'zone', 'all', 'lip'], 'Wind', 'from the left', KC.wind, () => LV.set(...(S.view === 'top' ? [-2.4, HG, 3.2] : S.view === 'lip' ? [-1.2, HG + 0.5, 1.7] : S.view === 'vort' ? [-1.9, 1.35, 1.0] : S.view === 'side' ? [-2.9, 2.4, 1.4] : [-4, 2, 6])), 2, () => S.w > 1); L0('gnd', ['side', 'vort', 'lip'], 'Ground vortex', '', KC.mach, () => LV.copy(B.gnd.cr.getPointAt(0.30)), 1, vor); L0('gnd', ['vort', 'side'], 'Stones', '', KC.st, () => LV.copy(B.gnd.cr.getPointAt(0)).add(V(-0.7, 0.03, 0.25)), 2); L0('gnd', ['zone', 'top', 'side'], 'At idle', '2.9 m', KC.warn, () => LV.set(-0.853 - 2.05, 0.05, 2.05), 1, () => S.dz && S.view !== 'side'); L0('gnd', ['zone', 'top'], 'At take-off power', '10 m', KC.bad, () => LV.set(...(S.view === 'top' ? [-4.6, 0.05, 2.6] : [-0.853 - 7.07, 0.05, 7.07])), 1, () => B.gnd.z1.visible);
const sx = (x, y) => () => LV.copy(B.sup.at(x, y, ZH)), shp = () => { const X = B.sup.X, s = X.sh[0], q = S.kind === 'var' ? 0.12 : 0.62; return LV.copy(B.sup.at(q, S.kind === 'var' ? -0.62 : s.y - 0.62 * Math.tan(s.an), ZH)); }, isM = () => S.sM > 1.01;
L0('sup', [], 'Normal shock', 'subsonic behind it', KC.bad, () => B.sup.ns, 1, () => isM() && B.sup.ns); L0('sup', [], 'Oblique shock', 'still supersonic behind it', KC.shock, shp, 1, () => S.kind === 'fix' && B.sup.X.sh.length > 0); L0('sup', [], 'Oblique shocks', 'still supersonic behind them', KC.shock, shp, 1, () => S.kind === 'var' && B.sup.X.sh.length > 0); L0('sup', [], 'Wedge', '10°', KC.st, sx(0.45, 0.02), 2, () => S.kind === 'fix'); L0('sup', ['all', 'shock', 'duct'], 'Movable ramps', '', KC.wind, sx(1.7, 0.06), 2, () => S.kind === 'var'); L0('sup', ['all', 'shock'], 'Sharp lip', '', KC.st, sx(1.42, -1.3), 2, () => S.kind === 'pitot' || S.view === 'all'); L0('sup', ['all', 'duct'], 'Engine', 'wants about Mach 0.5', KC.st, sx(XE + 0.2, -0.3), 2); L0('sup', ['all', 'duct'], 'Door', '', '#d98a1a', () => LV.copy(B.sup.at(3.1, -1.5, ZH)), 1, () => S.kind === 'var' && (B.sup.X.aux > 0.05 || B.sup.X.dump > 0)); L0('sup', [], 'Spilled air', '', KC.ext, sx(1.75, -1.75), 2, () => isM() && B.sup.X.q.st === 'spill');
/* Orte der Einläufe an den Flugzeugen, in deren eigenen Koordinaten (Nase nach +x) */
const INS = { a321: { p: [6.7, 1.77, -5.75], L: [['Pitot intake', 'one opening, no moving parts', [0, 1.1, 0]]] }, dash: { p: [-11.35, 0.33, -4.4], L: [['Engine intake', 'below the spinner', [0, -0.25, 0]], ['Propeller', '', [-0.2, 1.15, 0]]] }, f18: { p: [1.7, 2.2, -1.15], L: [['Fixed ramp', '', [0.35, -0.25, 0.15]], ['Boundary layer gap', '', [-0.3, -0.75, -0.3]]] }, conc: { p: [-3.2, 3.3, -5.55], L: [['Two intakes side by side', 'movable ramps inside', [0, -0.6, 0]], ['Boundary layer gap', '', [0.3, 0.82, 0.9]]] } };
const IV = V(), INP = k => { const b = B.typ.get(k); return b.r.localToWorld(IV.set(...INS[k].p)).clone(); };
for (const k in INS) INS[k].L.forEach(([n, s, o], i) => label(n, s, i ? KC.warn : KC.wind, () => { const a = INP(k); return LV.set(a.x + INS[k].L[i][2][0], a.y + INS[k].L[i][2][1], a.z + INS[k].L[i][2][2]); }, () => S.mode === 'typ' && S.ac === k && (S.view === 'in' || (i === 0 && S.view === 'all')), i + 1));

L0('typ', ['sep'], 'Air to the engine', 'follows the bend', KC.cap, () => LV.copy(B.typ.sepAt(1.85, 0.95, 0)), 1); L0('typ', ['sep'], 'Ice and water', 'fly straight on', KC.st, () => LV.copy(B.typ.sepAt(2.0, -0.25, 0)), 1); L0('typ', ['sep'], 'Bypass door', 'lets them out', '#d98a1a', () => LV.copy(B.typ.sepAt(3.2, -0.62, 0)), 2);
/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`, dC = v => (v > 0.5 ? '+' : '') + fmt(v) + ' °C';
const gq = () => B.gnd.X || groundState(), fq = () => B.air.face || faceState();
const SITN = { sub: 'subsonic', crit: 'critical', spill: 'subcritical', deep: 'supercritical' };
function hudHtml() {
  const m = S.mode;
  if (m === 'air') { const q = B.air.q, A = R.atm(S.ft); if (S.ch === 'cool') { const c = R.cool(S.oat, q); return row('Outside air', dC(S.M > 0.1 ? A.T - 273.15 : S.oat)) + row('Fan power', pct(S.n)) + row('In the throat', dC(S.M > 0.1 ? A.T * (1 + 0.2 * S.M * S.M) * R.tOf(q.MT) - 273.15 : c.th), S.M < 0.1 && c.th < 0) + row('At the fan', dC(S.M > 0.1 ? A.T * (1 + 0.2 * S.M * S.M) * R.tOf(q.M2) - 273.15 : c.fan)); } return row('Flight Mach', f2(S.M)) + row('Mach in the throat', f2(q.MT)) + row('Mach at the fan', f2(q.M2)) + row('Air per second', fmt(R.flow(q, S.ft) / 5) * 1 >= 0 ? fmt(Math.round(R.flow(q, S.ft) / 5) * 5) + ' kg' : '') + (S.aoa ? row('Angle of attack', deg(S.aoa), B.air.sep > 0.05) : ''); }
  if (m === 'fan') { if (S.n < 5) return row('Engine', 'off'); const X = fq(); return row('Fan power', pct(S.n)) + row('Distortion DC60', f2(X.L.dc), X.L.dc > 0.2) + row('Blade angle, worst', deg(X.L.mx), X.L.stall) + row('Limit', deg(R.LIM)); }
  if (m === 'gnd') { const X = gq(); return row('Crosswind', fmt(S.w) + ' kt') + row('Speed', fmt(GN.v) + ' kt') + row('Fan power', pct(GN.n)) + row('Flow at the lip', X.sep > 0.05 ? 'separated' : 'attached', X.sep > 0.05) + row('Ground vortex', X.vx.s > 0.5 ? 'strong' : X.vx.s > 0.08 ? 'weak' : 'none', X.vx.s > 0.5); }
  if (m === 'sup') { const X = B.sup.X, q = X.q; return row('Flight Mach', f2(S.sM)) + (q.s.length ? row('After the wedge' + (q.s.length > 1 ? 's' : ''), 'M ' + f2(q.M1)) : '') + (S.sM > 1 ? row('After the last shock', 'M ' + f2(R.normal(Math.max(1.001, q.Ms)).M)) : '') + row('Pressure kept', pct(100 * supPr(X)), supPr(X) < 0.75) + row('Operation', SITN[q.st], q.st === 'spill' || q.st === 'deep'); }
  const D = { a321: [['Type', 'pitot'], ['Fastest', 'Mach 0.82'], ['Moving parts', 'none']], dash: [['Type', 'turboprop'], ['Engine', 'PW150A'], ['Protection', 'bypass door']], f18: [['Type', 'fixed ramp'], ['Fastest', 'Mach 1.8'], ['Moving parts', 'none']], conc: [['Type', 'variable ramps'], ['Cruise', 'Mach 2.0'], ['Control', 'computer']] }[S.ac]; return D.map(r => row(...r)).join('');
}
/* mit Klappe und Rampe verliert der Einlauf auch bei gedrosseltem Triebwerk kaum */
const supPr = X => X.q.pr * (X.q.st === 'spill' && X.kind !== 'var' ? 1 - 0.05 * X.q.x : 1);
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function line(g, n, X, Y, c, w, dash) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; i ? g.lineTo(X(u), Y(u)) : g.moveTo(X(u), Y(u)); } g.stroke(); g.setLineDash([]); }
const poly = (g, P, c, w, dash) => { if (P.length < 2) return; line(g, P.length - 1, u => P[Math.round(u * (P.length - 1))][0], u => P[Math.round(u * (P.length - 1))][1], c, w, dash); };
const dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
// Achsen: senkrecht min…max (ys Marken), waagrecht xs: [[Anteil, Text], …]
function axes(cvs, small, min, max, ys, xs, unit) {
  const q = chartBase(cvs), { g, W, H, muted, grid } = q, L = small ? 50 : 50, Rr = 16, top = small ? 14 : 30, bot = H - (small ? 34 : 34); q.X = u => L + u * (W - L - Rr); q.Y = v => bot - clamp((v - min) / (max - min), -0.02, 1.02) * (bot - top); q.top = top; q.bot = bot;
  g.font = `500 ${small ? 20 : 17}px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right'; ys.forEach((v, i) => { if (small && ys.length > 4 && i % 2) return; g.beginPath(); g.moveTo(L, q.Y(v)); g.lineTo(W - Rr, q.Y(v)); g.stroke(); g.fillText(fmt(v), L - 6, q.Y(v) + 6); }); g.textAlign = 'left'; if (!small) g.fillText(unit, 6, 18); g.textAlign = 'center'; for (const [u, t] of xs) g.fillText(t, clamp(q.X(u), L + g.measureText(t).width / 2, W - g.measureText(t).width / 2 - 4), bot + (small ? 26 : 24)); return q;
}
const tag = (g, t, x, y, c, small, al) => { g.font = `600 ${small ? 20 : 17}px ${FONT}`; g.fillStyle = c; g.textAlign = al || 'left'; g.fillText(t, x, y); };
/* Auf dem Weg: Machzahl, statischer und Gesamtdruck, bezogen auf den Gesamtdruck der Anströmung */
const WX = u => lerp(-3.6, 0, u), wayTicks = [[(-3.6 + 0.853) / -3.6 * 0 + 1 - 0.853 / 3.6, 'lip'], [1, 'fan']];
function drawWay(cvs, small) {
  const Q = B.air ? B.air.q : R.state({ M: S.M, n: S.n }), q = axes(cvs, small, 0, 110, [0, 50, 100], [[0.08, 'far ahead'], ...wayTicks], 'Percent of the total pressure, and Mach number × 100'), g = q.g, A = u => R.along(Q, WX(u)); g.fillStyle = 'rgba(61,155,255,.12)'; g.fillRect(q.X(1 - 0.853 / 3.6), q.top, q.X(1) - q.X(1 - 0.853 / 3.6), q.bot - q.top);
  line(g, 60, q.X, u => q.Y(100 - 1.2 * smooth(u, 0.7, 1)), KC.tot, small ? 4 : 3.5, [12, 8]); line(g, 80, q.X, u => q.Y(A(u).p * 100), KC.press, small ? 6 : 5); line(g, 80, q.X, u => q.Y(A(u).M * 100), KC.mach, small ? 6 : 5);
  const p0 = q.Y(A(0.12).p * 100), m0 = q.Y(A(0.12).M * 100); tag(g, 'total pressure', q.X(0.03), q.Y(100) - 7, KC.tot, small); tag(g, 'static pressure', q.X(0.03), S.M < 0.1 ? p0 + 24 : p0 - 9 + (Math.abs(p0 - m0) < 30 ? 0 : 0) + (p0 > m0 ? 32 : 0), KC.press, small); tag(g, 'speed (Mach)', q.X(0.03), p0 > m0 ? m0 - 9 : m0 + (m0 > q.bot - 30 ? -9 : 26), KC.mach, small);
}
function drawRam(cvs, small) { const q = axes(cvs, small, 100, 160, [100, 120, 140, 160], [[0, '0'], [0.5, 'Mach 0.45'], [1, '0.9']], 'Total pressure in percent of the outside pressure'), r = u => 100 / R.pOf(u * 0.9); line(q.g, 50, q.X, u => q.Y(r(u)), KC.tot, small ? 6 : 5); dot(q.g, q.X(clamp(S.M / 0.9, 0, 1)), q.Y(r(clamp(S.M / 0.9, 0, 1))), KC.press, small ? 11 : 9); }
/* Temperatur auf dem Weg hinein, am Stand (im Flug mit der Luft der Höhe) */
function drawCool(cvs, small) { const Q = B.air ? B.air.q : R.state({ M: 0, n: S.n }), fl = S.M > 0.1, T0 = fl ? R.atm(S.ft).T * (1 + 0.2 * S.M * S.M) : S.oat + 273.15, t = u => T0 * R.along(Q, WX(u)).T - 273.15, lo = fl ? -60 : -20, hi = fl ? 0 : 15, q = axes(cvs, small, lo, hi, fl ? [-60, -40, -20, 0] : [-20, -10, 0, 10], [[0.08, 'outside'], ...wayTicks], 'Temperature of the air, °C'), g = q.g; g.fillStyle = 'rgba(59,143,232,.14)'; g.fillRect(q.X(0), q.Y(0), q.X(1) - q.X(0), q.bot - q.Y(0)); line(g, 2, q.X, () => q.Y(0), KC.cold, 2.5, [8, 6]); line(g, 80, q.X, u => q.Y(t(u)), KC.press, small ? 6 : 5); tag(g, 'freezing', q.X(0.98), q.Y(0) + 22, KC.cold, small, 'right'); }
/* Ablösung je nach Fan und Seitenwind bei der jetzigen Fahrt */
function drawWind(cvs, small) { const v = GN.v, q = axes(cvs, small, 0, 50, [0, 10, 20, 30, 40, 50], [[0, '20'], [0.5, small ? 'fan 60 %' : '60'], [1, small ? '100' : 'fan 100 %']], 'Crosswind in knots, at ' + fmt(v) + ' kt forward speed'), g = q.g, NX = 40, NY = 25, w = (q.X(1) - q.X(0)) / NX, h = (q.Y(0) - q.Y(50)) / NY; for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const s = R.sepWind((j + 0.5) * 2, v, 20 + 80 * (i + 0.5) / NX); g.fillStyle = s > 0.03 ? `rgba(220,51,64,${(0.18 + 0.6 * s).toFixed(2)})` : 'rgba(31,168,102,.20)'; g.fillRect(q.X(0) + i * w, q.Y(0) - (j + 1) * h, w + 0.6, h + 0.6); } dot(g, q.X(clamp((GN.n - 20) / 80, 0, 1)), q.Y(S.w), '#7c3aed', small ? 11 : 10); tag(g, 'attached', q.X(0.45), q.Y(6), KC.ok, small); if (R.sepWind(47, v, 60) > 0.3) tag(g, 'separated', q.X(0.4), q.Y(45), q.ink, small); }
/* Winkel an der Schaufel rund um den Fan */
function drawBlade(cvs, small) { const X = B.air && B.air.face || faceState(), q = axes(cvs, small, -8, 24, [0, 8, 16, 24], [[0, 'top'], [0.25, small ? '' : 'upwind'], [0.5, 'bottom'], [1, 'top']], 'Extra angle at the fan blade during one turn, degrees'), g = q.g, b = u => S.n < 5 ? 0 : R.blade(u * TAU, X.d, S.n, X.q.M2); g.fillStyle = 'rgba(220,51,64,.12)'; g.fillRect(q.X(0), q.top, q.X(1) - q.X(0), q.Y(R.LIM) - q.top); line(g, 2, q.X, () => q.Y(R.LIM), KC.bad, 3, [10, 7]); line(g, 140, q.X, u => q.Y(b(u)), KC.wind, small ? 6 : 5); tag(g, 'stall limit', q.X(0.98), q.Y(R.LIM) - 8, KC.bad, small, 'right'); const a = -B.air.ang() % TAU; dot(g, q.X(a / TAU), q.Y(b(a / TAU)), '#7c3aed', small ? 10 : 8); }
/* Druckrückgewinn der drei Bauarten */
let RECD = null; const recData = () => RECD || (RECD = ['pitot', 'fix', 'var'].map(k => [...Array(41)].map((_, i) => 97 * R.sup(k, 0.8 + i * 0.035).pr)));
function drawRec(cvs, small) { const D = recData(), q = axes(cvs, small, 60, 100, [60, 70, 80, 90, 100], [[0.143, 'Mach 1'], [0.5, small ? '' : '1.5'], [0.857, '2']], 'Total pressure that reaches the engine, percent'), g = q.g, K = [['pitot', KC.bad, 'one normal shock'], ['fix', KC.warn, 'wedge'], ['var', KC.ok, 'movable ramps']]; K.forEach(([k, c, n], i) => { const on = S.kind === k; g.globalAlpha = on ? 1 : 0.55; line(g, 40, q.X, u => q.Y(D[i][Math.round(u * 40)]), c, on ? 6 : 3.5); g.globalAlpha = 1; tag(g, n, q.X(0.02), q.Y(60) - 12 - (2 - i) * (small ? 24 : 22), c, small); }); if (B.sup && B.sup.X) dot(g, q.X(clamp((S.sM - 0.8) / 1.4, 0, 1)), q.Y(clamp(100 * supPr(B.sup.X), 60, 100)), '#7c3aed', small ? 11 : 9); }
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
function outs() {
  const m = S.mode; let h = '', id = 'a';
  if (m === 'air') { const q = B.air.q, s = B.air.sep; h = s > 0.05 ? bad('The flow breaks away') + ' inside the lower lip.' : S.M < 0.05 ? '<b>Standing still.</b> The air speeds up into the intake.' : q.mfr > 1.05 ? `<b>The engine wants more than it meets.</b> The stream tube is ${f1(q.mfr)} times as large as the opening.` : `${good('Slowed down')} from Mach ${f2(S.M)} to ${f2(q.M2)}. ${fmt(100 * (1 - q.mfr))} % of the air ahead of the opening spills over the lip.`; }
  else if (m === 'gnd') { id = 'g'; const X = gq(); h = X.sep > 0.05 ? bad('Separated') + ' at the windward lip. ' + (GN.n < R.nNeed(S.w) + 25 ? 'The fan pulls too weakly.' : 'At standstill the fan pulls too hard.') : good('Attached') + ' at the lip.'; h += X.vx.s > 0.08 ? ` The ground vortex can lift stones up to about <b>${fmt(stoneMax(X.vx.s))} mm</b>.` : ' No ground vortex.'; }
  else if (m === 'fan') { id = 'f'; if (S.n < 5) h = '<b>Engine off.</b>'; else { const L = fq().L; h = L.stall ? bad('Over the limit.') + ` In the worst place the angle is ${fmt(L.mx)}° steeper than normal.` : L.mx > 3 ? '<b>Uneven,</b> but still below the limit.' : good('Even air.') + ' All blades work at the same angle.'; } }
  else if (m === 'sup') { id = 'y'; const X = B.sup.X, st = X.q.st; h = st === 'sub' ? '<b>Subsonic.</b> No shock.' + (X.aux > 0.05 ? ' The door lets in extra air.' : '') : st === 'crit' ? good('Critical.') + ' The shock stands in the right place.' : st === 'deep' ? bad('Supercritical.') + ' The shock is deep in the duct and stronger.' : X.kind === 'var' ? '<b>Too much air.</b> The door dumps it and the shock stays near its place.' : bad('Subcritical.') + ' The shock stands ahead of the lip. Air spills.' + (B.sup.buzz ? ' It swings: buzz.' : ''); }
  else { id = 'y'; h = `<b>${ACS[S.ac].n}</b>`; }
  setHtml($('#' + id + 'Out'), h);
}
const stoneMax = s => { let d = 0; for (let k = 2; k <= 120; k += 2) if (R.stone(k, s, GN.n).up) d = k; return Math.round(d / 5) * 5 || d; };

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode;
  if (m === 'air') c = B.air.sep > 0.05 ? ['red', 'Lower lip', 'Separated'] : null; else if (m === 'gnd') c = B.gnd.X.sep > 0.05 ? ['red', 'Windward lip', 'Separated'] : S.seq ? ['green', 'Lip', 'Attached'] : null; else if (m === 'fan') { const L = S.n > 5 && B.air.face ? B.air.face.L : null; c = L && L.stall ? ['red', 'Fan blades', 'Stall in one sector'] : null; } else if (m === 'sup') { const X = B.sup.X, st = X.q.st; c = st === 'spill' ? (X.kind === 'var' ? ['amber', 'Door', 'Dumps air'] : ['red', 'Shock', B.sup.buzz ? 'Buzz' : 'Ahead of the lip']) : st === 'deep' ? ['amber', 'Shock', 'Deep in the duct'] : null; }
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
const AIR = { stand: { M: 0, n: 100, ft: 0, aoa: 0 }, to: { M: 0.22, n: 100, ft: 0, aoa: 0 }, climb: { M: 0.6, n: 98, ft: 20000, aoa: 0 }, cruise: { M: 0.78, n: 90, ft: 35000, aoa: 0 }, idle: { M: 0.76, n: 30, ft: 33000, aoa: 0 } };
const SUPC = { crit: { sM: 2, dem: 1 }, dump: { sM: 2, dem: 0.75 }, low: { sM: 0.3, dem: 1 } }, GNDC = { calm: { w: 0, v: 0, n: 60 }, cross: { w: 35, v: 0, n: 40 }, vort: { w: 12, v: 0, n: 80 }, tax: { w: 12, v: 40, n: 60 } };
const settleGnd = () => { GN.n = S.n; GN.v = S.v; GN.t = 0; };
function reset() { Object.assign(S, AIR.cruise); S.col = 'M'; S.oat = 5; S.tube = true; S.ice = 0; S.fog = 0; S.w = S.v = 0; S.dz = false; S.seq = ''; S.src = 'none'; S.kind = 'pitot'; S.sM = 2; S.dem = 1; S.ac = 'a321'; S.ch = 'way'; }
const DEF = { air: {}, gnd: { w: 12, v: 0, n: 60, ch: 'wind' }, fan: { src: 'wind', w: 36, v: 0, n: 40, M: 0.22, aoa: 32, ch: 'blade' }, sup: { kind: 'var', sM: 2, ch: 'rec' }, typ: {} };
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i); let v = c.slice(i + 1); const to = (...m) => { if (!m.includes(S.mode)) act('mode:' + m[0]); };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { S.view = v; go(v); syncUi(); return; }
  S.play = true;
  if (k === 'mode') { const [m, s] = v.split(':'); if (S.mode !== m) { reset(); Object.assign(S, DEF[m]); if (s) { S.src = s; if (s === 'aoa') S.n = 90; } if (m === 'gnd') settleGnd(); setMode(m); } }
  else if (k === 'air') { to('air'); Object.assign(S, AIR[v]); if (v !== 'stand') S.fog = 0; }
  else if (k === 'col') { to('air'); S.col = v; } else if (k === 'tube') { to('air'); S.tube = v === '1'; }
  else if (k === 'M') { to('air'); const m0 = S.M; S.M = +v; if ((m0 < 0.35) !== (S.M < 0.35)) S.ft = S.M < 0.35 ? 0 : 35000; if (S.M > 0.1) S.fog = 0; } else if (k === 'aoa') { to('air', 'fan'); S.aoa = +v; }
  else if (k === 'n') { to('air', 'gnd', 'fan'); S.n = +v; S.seq = ''; } else if (k === 'oat') { to('air'); S.oat = +v; if (S.M > 0.1) Object.assign(S, AIR.stand, { n: 70 }); S.fog = 1; } else if (k === 'ice') { to('air'); S.ice = +v; if (S.ice === 2 && B.air.th < 0.1) B.air.iceNow(0.5); }
  else if (k === 'w') { to('gnd', 'fan'); S.w = +v; S.seq = ''; if (S.mode === 'fan' && S.src !== 'both') S.src = 'wind'; } else if (k === 'v') { to('gnd', 'fan'); S.v = +v; S.seq = ''; }
  else if (k === 'gnd') { to('gnd'); Object.assign(S, GNDC[v]); S.seq = ''; } else if (k === 'dz') { to('gnd'); S.dz = v === '1'; if (S.dz) { S.view = 'zone'; go('zone'); } } else if (k === 'seq') { to('gnd'); S.seq = v; GN.t = 0; if (S.w < 25) S.w = 32; }
  else if (k === 'src') { to('fan'); if (S.n < 5) S.n = 40; S.src = v; if (v === 'aoa') { S.M = 0.22; if (S.aoa < 20) S.aoa = 32; S.n = 90; } else if (v === 'vortex') { S.w = 12; S.n = 70; S.v = 0; } else if (v === 'both') { S.w = 30; S.n = 95; S.v = 0; } else if (v === 'wind' && R.sepWind(S.w, S.v, S.n) < 0.1) { S.w = 36; S.n = 40; S.v = 0; } if (S.view === 'insp') { S.view = 'front'; go('front'); } }
  else if (k === 'kind') { to('sup'); S.kind = v; } else if (k === 'sm') { to('sup'); S.sM = +v; if (S.sM < 1) S.dem = 1; } else if (k === 'dem') { to('sup'); S.dem = +v; if (S.sM < 1.2 && S.dem !== 1) S.sM = 2; } else if (k === 'sup') { to('sup'); S.kind = 'var'; Object.assign(S, SUPC[v]); }
  else if (k === 'ac') { to('typ'); S.ac = v; place(0.0001); snap = performance.now() + 600; go(S.view, true); } else if (k === 'ch') { S.ch = v; }
  slider(); changed(); syncUi();
}
const same = (o) => Object.keys(o).every(k => S[k] === o[k]);
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  switch (k) { case 'mode': return S.mode === v.split(':')[0]; case 'view': case 'col': case 'src': case 'kind': case 'ac': case 'ch': case 'seq': return S[k] === v; case 'oat': return S.oat === +v && S.M < 0.1; case 'M': case 'n': case 'aoa': case 'ice': case 'w': case 'v': case 'dem': return S[k] === +v && !(S.seq && (k === 'n' || k === 'v')); case 'sm': return S.sM === +v; case 'tube': return S.tube === (v === '1'); case 'dz': return S.dz === (v === '1'); case 'air': return S.mode === 'air' && same(AIR[v]); case 'gnd': return S.mode === 'gnd' && !S.seq && same(GNDC[v]); case 'sup': return S.mode === 'sup' && S.kind === 'var' && same(SUPC[v]); } return false;
}
const bindActs = r => r.querySelectorAll('[data-act]').forEach(b => { if (!b._b) { b._b = 1; b.addEventListener('click', () => act(b.dataset.act)); } }); bindActs(document);
/* Der Regler im Bild gehört zum Teil */
const SLI = { air: ['n', 'Fan power', 25, 100, 1, pct], fan: ['w', 'Crosswind', 0, 45, 1, v => fmt(v) + ' kt'], gnd: ['w', 'Crosswind', 0, 45, 1, v => fmt(v) + ' kt'], sup: ['sm', 'Mach', 30, 210, 100, v => f2(v)] }, SK = { sm: 'sM' };
function slider() { const q = SLI[S.mode], e = $('#tSl'); $('#timebar').hidden = !q || (S.mode === 'fan' && (S.src === 'aoa' || S.src === 'none' || S.src === 'vortex' || S.n < 5)); if (!q) return; const [k, n, a, b, m, f] = q, v = S[SK[k] || k]; if (e._k !== S.mode) { e._k = S.mode; e.min = a; e.max = b; e.setAttribute('aria-label', n); setOut('#tNm', n); } if (+e.value !== Math.round(v * m)) e.value = Math.round(v * m); setOut('#tOut', f(v)); }
$('#tSl').addEventListener('input', e => { const q = SLI[S.mode]; if (q) act(q[0] + ':' + e.target.value / q[4]); });
const kt = v => fmt(v) + ' kt', MS = [['M', 'M', 'M', 100, f2], ['n', 'n', 'n', 1, pct], ['aoa', 'aoa', 'aoa', 1, deg], ['w', 'w', 'w', 1, kt], ['v', 'v', 'v', 1, kt], ['n2', 'n', 'n', 1, pct], ['w3', 'w', 'w', 1, kt], ['n3', 'n', 'n', 1, pct], ['v3', 'v', 'v', 1, kt], ['sm', 'sm', 'sM', 100, f2], ['dem', 'dem', 'dem', 100, v => pct(v * 100)]]; for (const [id, k, , m] of MS) $('#' + id + 'Sl').addEventListener('input', e => act(k + ':' + e.target.value / m));
const sw = (id, fn) => $('#' + id + 'Btn').addEventListener('change', e => { fn(e.target.checked); changed(); syncUi(); });
sw('lbl', v => { S.labels = v; }); sw('run', v => { S.play = v; }); sw('tube', v => { S.tube = v; }); sw('dz', v => act('dz:' + (v ? 1 : 0)));
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === ' ') { S.play = !S.play; syncUi(); e.preventDefault(); } });
const TITLE = { air: 'Intake of the LEAP-1A', fan: 'In front of the fan', gnd: 'On the ground', sup: 'Supersonic intake', typ: '' }, CVB = { air: 'a', gnd: 'g', fan: 'f', sup: 'y', typ: 'y' };
const CHN = { way: 'On the way to the fan', ram: 'Ram effect', cool: 'Temperature on the way in', wind: 'When the flow breaks away', blade: 'Angle at the fan blade', rec: 'Pressure kept' }, DRAW = { way: drawWay, ram: drawRam, cool: drawCool, wind: drawWind, blade: drawBlade, rec: drawRec };
const chart = () => S.mode === 'air' ? (['way', 'ram', 'cool'].includes(S.ch) ? S.ch : 'way') : ({ gnd: 'wind', fan: 'blade', sup: 'rec' })[S.mode];
function syncUi() {
  const m = S.mode, c = chart(); if (c) $('#' + CVB[m] + 'H').textContent = CHN[c]; $('#supBox').hidden = m !== 'sup'; $('#typBox').hidden = m !== 'typ'; $('#windBox').hidden = !(S.src === 'wind' || S.src === 'both'); $('#hudCv').hidden = !c || (m === 'fan' && S.n < 5);
  $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', !!isActive(b.dataset.act))); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  for (const [id, , k, q, f] of MS) { const e = $('#' + id + 'Sl'), v = S[k]; if (+e.value !== Math.round(v * q)) e.value = Math.round(v * q); setOut('#' + id + 'Out', f(v)); } slider();
  for (const [id, v] of [['lbl', S.labels], ['run', S.play], ['tube', S.tube], ['dz', S.dz]]) $('#' + id + 'Btn').checked = v; setOut('#hudT', m === 'typ' ? ACS[S.ac].n : TITLE[m]); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const q = R.state({ M: 0.78, n: 90 }), s = R.state({ M: 0, n: 100 }), sp = [['Fan diameter', '1.98 m'], ['Throat diameter', '1.88 m'], ['Air at take-off', fmt(Math.round(R.flow(s, 0) / 10) * 10) + ' kg/s'], ['Mach at the fan, cruise', f2(q.M2)], ['Engine axis above ground', '1.77 m'], ['Total pressure kept, Mach 2, one shock', pct(97 * R.sup('pitot', 2).pr)], ['The same with movable ramps', pct(97 * R.sup('var', 2).pr)]];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.05 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
let shT = 0;
function place(dt) { const u = part(S.mode); shT += dt; if (S.mode === 'air' || S.mode === 'fan' || S.mode === 'gnd' || S.mode === 'sup' || S.mode === 'typ') u.upd(dt); if (shT > 0.12) { shT = 0; renderer.shadowMap.needsUpdate = true; } }
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 200) return; lastPanel = now; outs(); const k = chart(), c = $('#' + CVB[S.mode] + 'Cv'); if (k && !c.closest('.ar-panel').hidden) DRAW[k](c); $$('#lessons canvas[data-ch]').forEach(x => { const q = x.dataset.ch; if (x.offsetParent && ({ wind: 'gnd', blade: 'fan', rec: 'sup' }[q] || 'air') === S.mode) DRAW[q](x); }); }
function frame(now, dt) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  UT.value += dt; pointScale(); shift(dt); if (S.play || uiDirty) place(S.play ? dt : 0.0001);
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); const k = chart(); if (k) DRAW[k](hudCv, true); }
  camera.updateMatrixWorld(); stepAllVols(UT.value); renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
reset(); buildLessons(); buildInfo(); applyTheme(); setMode('air', 'all');
// Der Rahmen lässt am Handy nach einer Frage das kleine Bild stehen, wenn man den Reiter wechselt: hier zurücknehmen
let quizWas = false; const quizAway = n => { const c = document.body.classList; if (n !== 'lessons') { if (c.contains('rl-quiz')) { quizWas = true; c.remove('rl-quiz'); resize(); } } else if (quizWas) { quizWas = false; if (c.contains('rl-open')) { c.add('rl-quiz'); resize(); } } };
const TABS = { air: ['air'], gnd: ['gnd'], fan: ['fan'], typ: ['sup', 'typ'] };
Rahmen.init({ onTab: n => { quizAway(n); if (TABS[n] && !TABS[n].includes(S.mode)) act('mode:' + TABS[n][0]); syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt, n) rechnet n Schritte und zeichnet ein Bild
window.INTAKE3D = { S, R, B, GN, act, go, setMode, syncUi, camera, controls, LESSONS, scene, renderer, LB, INS, TYP, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: (dt, n) => { for (let i = 1; i < (n || 1); i++) place(dt); const t = performance.now(); if (tw) tw.s = t - 1e4; lastUi = lastPanel = 0; frame(t, dt || 0); } };
