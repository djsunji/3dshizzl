// Start: Beschriftungen, Ansichten, Antippen, Anzeigen, Bedienung, Grösse, Bildschleife.
const hid = () => !!S.quiz && !QZ.answered, inE = v => S.mode === 'ens' && S.view === v && RDY() && !hid();
const cityOf = n => RDY() ? R0().city.find(c => c.n === n) : null, NM = m => m === 0 ? 'Run 1' : 'Run ' + (m + 1);

/* ---------- Beschriftungen ---------- */
for (const d of [2, 4, 6, 8, 10]) { const o = label('Day ' + d, '', '#6b7f9c', () => V(-103, tY(d * 24) - 1, -80), () => inE('tree'), 3 + d / 100); o.d.classList.add('ax'); o.d.setAttribute('data-ar-keep', ''); }
const lbBal = label('Balloon', '', COL.run, () => { const c = cityOf(BL()); return c ? V(X3(c.x), 2, Z3(c.y)) : V(0, 0, 0); }, () => inE('tree'), 1); lbBal.upd = () => setLabel(lbBal, BL(), 'launch'); lbBal.d.setAttribute('data-ar-keep', '');
const lbTr = label('What happened', '', COL.tru, () => { const p = FC.fan(R0(), BL(), S.t).P[50]; return V(X3(clamp(p[0], -3500, 3500)), tY(S.t), Z3(clamp(p[1], -2800, 2800))); }, () => inE('tree') && S.tru, 1); lbTr.d.setAttribute('data-ar-keep', '');
const lbTile = label('Run', '', COL.hi, () => { const p = tilePos(Math.max(0, S.hi)); return V(p[0], 2, p[1] - THH / 2); }, () => inE('maps') && S.hi >= 0, 1); lbTile.upd = () => setLabel(lbTile, NM(Math.max(0, S.hi)), ''); lbTile.d.setAttribute('data-ar-keep', '');
const lbT50 = label('What happened', '', COL.tru, () => { const p = tilePos(50); return COLS() === 8 ? V(p[0] - TW - 14, 1, p[1] + 3) : V(p[0] + TW * 0.63 + 16, 1, p[1] + 4); }, () => inE('maps') && S.tru, 1); lbT50.d.setAttribute('data-ar-keep', '');
const lbLow = label('What happened', '', COL.tru, () => { const c = FC.lows(R0(), S.ld).c; return V(X3(c.x), lowY(c.p), Z3(c.n)); }, () => inE('prob') && lowQ() && S.tru, 1); lbLow.d.setAttribute('data-ar-keep', '');
const lbAt = label('', '', COL.tru, () => { const c = cityOf(AT()); if (!c) return V(0, 0, 0); return V(X3(c.x), S.view === 'prob' && !lowQ() ? sheetAt(c.x, c.y) + 0.4 : 0.4, Z3(c.y)); }, () => S.mode === 'ens' && RDY() && ['lines', 'prob', 'sky'].includes(S.view) && !(S.view === 'prob' && lowQ()) && !hid(), 2); lbAt.upd = () => { const c = cityOf(AT()); if (c) setLabel(lbAt, AT(), S.view === 'prob' && !lowQ() && !S.tru ? probAt(R0(), QK(), S.ld, c) + ' %' : ''); }; lbAt.d.setAttribute('data-ar-keep', '');
// grösste Fehler der Fläche
{ let k = '', E = null; const ext = () => { const q = S.cas + S.net; if (q !== k && obsV) { k = q; let a = -1e9, b = 1e9; E = {}; for (let j = 5; j < FC.GY - 5; j++) for (let i = 5; i < FC.GX - 5; i++) { const v = obsV.E[j * FC.GX + i], x = i * FC.DX - FC.XW, n = FC.NW - j * FC.DX; if (v > a) { a = v; E.h = { x, n, v }; } if (v < b) { b = v; E.l = { x, n, v }; } } } return E || { h: { x: 0, n: 0, v: 0 }, l: { x: 0, n: 0, v: 0 } }; }, on = () => S.mode === 'obs' && S.view === 'err' && RDY() && !!obsV && !hid();
  const a = label('Too high', '', '#e0364b', () => { const e = ext().h; return V(X3(e.x), sheetAt(e.x, e.n) + 0.6, Z3(e.n)); }, () => on() && ext().h.v > 25, 1), b = label('Too low', '', '#1d6fe0', () => { const e = ext().l; return V(X3(e.x), sheetAt(e.x, e.n) + 0.6, Z3(e.n)); }, () => on() && ext().l.v < -25, 1); a.upd = () => { if (on()) setLabel(a, 'Too high', Math.round(ext().h.v) + ' m'); }; b.upd = () => { if (on()) setLabel(b, 'Too low', Math.round(-ext().l.v) + ' m'); }; }
const lbPl = label('', '', COL.tru, () => { const p = plcOf(); return p ? V(XA(p.x), POLE.position.y + POLE.scale.y / 2, ZA(p.y)) : V(0, 0, 0); }, () => S.mode === 'grid' && !!plcOf() && S.view !== 'side' && !hid(), 1); lbPl.upd = () => { const p = plcOf(); if (p) setLabel(lbPl, p.n, S.cell ? `real ${fmt(p.h)} m, model ${fmt(plErr(p).m)} m` : fmt(p.h) + ' m'); }; lbPl.d.setAttribute('data-ar-keep', '');
label('14 km', '', '#1d4fa8', () => V(-22, LTOP * YK, ZC), () => S.mode === 'grid' && S.view === 'side' && S.lev && !hid(), 3);
label('Start', '', COL.hi, () => CP(chaos().at(0, S.ct)), () => S.mode === 'chaos' && S.ct < 0.03 && !hid(), 1).d.setAttribute('data-ar-keep', '');
function updTexts() { for (const o of LB) if (o.upd) o.upd(); }

/* ---------- Ansichten ---------- */
const MV = {
  obs: [['err', 'Error landscape', 'Errors'], ['chart', 'As a chart', 'Chart']],
  grid: [['tilt', 'Tilted', 'Tilted'], ['side', 'Section', 'Section'], ['top', 'From above', 'Above']],
  ens: [['lines', 'Chart', 'Chart'], ['tree', 'Balloon tracks', 'Balloon'], ['maps', '50 maps', '50 maps'], ['prob', 'Probability', 'Chance'], ['sky', '3D sky', 'Sky']],
  chaos: [['tilt', 'Tilted', 'Tilted'], ['front', 'From the front', 'Front']],
};
function buildViews() { const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode; seg.innerHTML = MV[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { S.play = false; go(b.dataset.v); syncUi(); })); }
function camPose(id) {
  const asp = Math.max(0.45, camera.aspect), tn = Math.tan(camera.fov * DEG / 2), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k)) }), w = Math.max(1, 1.72 / asp), top = (a, b) => { const d = Math.max(b / tn, a / (tn * asp)) * 1.03; return { t: V(0, 0, 0.4), p: V(0, d, 1) }; };
  if (S.mode === 'chaos') return id === 'front' ? far(V(0, 32, 0), V(84, 34, 105), Math.max(1, 1.05 / asp)) : far(V(-7, 31, 3), V(47, 72, 128), Math.max(1.08, 1.14 / asp));
  if (S.mode === 'grid') { const p = plcOf(); if (id === 'top') return top(101, 81); if (id === 'side') return far(V(-14, 6, ZC), V(-22, 15, ZC + 68), Math.max(1, 1.25 / asp)); if (p && S.pl) { const t = V(XA(p.x), 3, ZA(p.y)); return far(t, t.clone().add(V(-16, 34, 56)), Math.max(1, 1.3 / asp)); } return far(V(0, 0, 8), V(-20, 104, 150), w * 1.08); }
  if (S.mode === 'obs') return id === 'chart' ? top(101, 81) : far(V(2, 12, 6), V(-24, 112, 176), w * 1.08);
  if (id === 'lines') return top(101, 81); if (id === 'tree') return far(V(-3, 20, 8), V(-62, 104, 204), Math.max(1, 1.62 / asp)); if (id === 'maps') { const c = COLS(), r = ROWS(), u = V(0, 0.9, 0.436), big = S.tru && c === 10, z = big ? 11 : c === 8 ? 10 : 1, d = Math.max((c * 9.55 + 2) * 1.09 / (tn * asp), (r * 7.9 + (big ? 13 : phone() ? 14 : 2)) * 1.04 / tn); return { t: V(0, 0, z), p: V(0, 0, z).addScaledVector(u, d) }; }
  if (id === 'prob' && RDY() && lowQ()) { const c = FC.lows(R0(), 1).c, t = V(X3(c.x), 4, Z3(c.n)); return far(t, t.clone().add(V(-8, 92, 84)), Math.max(1, 1.5 / asp)); }
  if (id === 'prob') return far(V(0, 2, 5), V(-10, 146, 128), w * 1.02); return far(V(2, 0, 8), V(-14, 118, 172), w * 1.06);
}
const FLAT = () => S.mode === 'chaos' || ['lines', 'chart', 'maps'].includes(S.view), liftOf = () => FLAT() ? 0 : 1;
let tw = null, liftT = 0;
function go(id, instant) {
  if (!MV[S.mode].some(v => v[0] === id)) id = MV[S.mode][0][0]; const o = S.mode + (S.mode === 'ens' && S.view === 'maps' ? 'm' : ''); S.view = id; const n = S.mode + (S.mode === 'ens' && id === 'maps' ? 'm' : ''), cs = o !== n || go.m !== n; go.m = n; liftT = liftOf(); controls.minDistance = 14;
  const c = camPose(id); if (instant || cs || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; S.lift = liftT; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, l0: S.lift, s: performance.now(), d: 1400 };
  refresh(); if (LES) LES.refresh();
}
function settle() { if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; S.lift = liftT; controls.update(); } if (shU < 1) { shU = 0.999; stepSheet(1); } if (cmT !== S.cm) { S.cm = cmT; PU.uCell.value = S.cm; } mpU = 1; MU.uU.value = 1; refresh(); }

/* ---------- Alles neu ---------- */
let uiDirty = true, lastPanel = 0, booted = false, cmT = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function updAll() {
  const eu = needRun(); MAPG.visible = S.mode !== 'chaos' && !(S.mode === 'ens' && S.view === 'maps'); PU.uAlp.value = S.mode === 'grid' ? 1 : 0; PU.uTK.value = S.mode === 'grid' ? TKA : TK; PU.uLift.value = LIFT.value = S.lift; PU.uDark.value = VU.uDark.value = isDark() ? 1 : 0; PU.uPaper.value = S.mode === 'grid' ? 0 : 1 - S.lift;
  cmT = S.mode === 'grid' && S.cell ? 1 : 0; if (S.mode !== 'grid') { S.cm = 0; } PU.uCell.value = S.cm; if (eu && RDY()) drawPlate(); updGrid(); updObs(); updTree(); updMaps(booted && !S.play ? 0 : 0); updProb(); updChaos(); if (skyOn()) { if (S.mode === 'grid') useSky(true); else { useSky(false); skyFields(); } }
}
function refresh() { updAll(); const w = $('#wait'); w.hidden = !needRun() || RDY() || LD[S.cas] === 0 && !w.textContent; if (!w.hidden && LD[S.cas] === 1) setOut('#wait', 'Loading the forecast data …'); legend(); updTexts(); changed(); }
function onRun(key) { lesK = panKey = ''; if (key === S.cas) { inkKey = obsK = obK = treeK = mpK = prK = fKey = ''; go(S.view, true); syncUi(); } changed(); }
function setMode(m, view) {
  if (S.mode !== m) { const k = { cas: S.cas, lift: S.lift }; Object.assign(S, DEF, k, { mode: m, view: MV[m][0][0] }); if (m === 'ens') S.view = 'tree'; if (m === 'grid') Object.assign(S, { cell: 9 }); if (m === 'obs') S.net = ''; if (m === 'chaos') Object.assign(S, { play: true, p0: 'later' }); }
  if (needRun()) loadRun(S.cas); buildViews(); go(view || S.view); syncUi();
}
function legend() {
  const el = $('#legend'); let h = ''; const rb = (a, g, b) => `<span class="rg">${a} <i class="rb" style="--g:linear-gradient(90deg,${g})"></i> ${b}</span>`, ln = (c, t) => `<span><i style="--c:${c}"></i>${t}</span>`;
  if (needRun() && RDY() && !hid()) { if (S.mode === 'obs' && S.view === 'err') h = rb('too low', '#2161db,#f2f4f7,#e0453a', 'too high'); if (S.mode === 'obs' && S.view === 'chart') h = ln('#1d6fe0', S.net ? 'Analysis' : 'First guess') + ln(COL.tru, 'Truth'); if (S.mode === 'ens' && S.view === 'prob' && !lowQ() && !S.tru) h = rb('0 %', '#f5f5eb,#fcd973,#f2802e,#c71a4d', '100 %'); if (S.view === 'maps') h = rb('960', '#291a73,#296bdb,#cce6f5,#fae0ad,#e68547', '1035 hPa'); if (S.view === 'lines' && S.map === 'mean') h = rb('agree', '#fff4d6,#ffe296,#f8a046,#dc3c3c,#82145a', 'disagree'); if (S.tru && ['lines', 'tree'].includes(S.view)) h += ln(COL.tru, 'What happened'); }
  if (S.mode === 'grid' && S.cell && !S.sky && S.view !== 'side') h = rb('300', '#6b9e61,#c7c280,#a88061,#f7f7fa', '3,000 m');
  if (el._h !== h) { el._h = h; el.innerHTML = h; } el.hidden = !h;
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`, dT1 = v => (Math.abs(v) < 0.05 ? '' : v < 0 ? '−' : '+') + Math.abs(v).toFixed(1), km50 = v => fmt(v < 200 ? Math.round(v / 10) * 10 : Math.round(v / 50) * 50) + ' km', dy = d => d === 1 ? '1 day' : d + ' days';
function hud() {
  let t = '', h = ''; const R = R0();
  if (!hid()) {
    if (S.mode === 'obs' && R && obsV) { t = S.net ? 'Analysis' : 'First guess'; h = row('Error before', Math.round(obsV.e0) + ' m') + row('Error now', Math.round(obsV.e1) + ' m') + row('Reports used', S.net ? fmt(obsV.P.length) : 'none'); }
    else if (S.mode === 'grid') { const c = FC.CELLS.find(q => q[0] === S.cell), G = S.cell && cellsOf(S.cell); t = c ? `${S.cell} km cells` : 'Real terrain'; if (G) { let m = 0; for (const v of G.A) m = Math.max(m, v); h = row('Cells in this area', fmt(G.nx * G.ny)) + row('Highest point', fmt(m * 1000) + ' m'); } else h = row('Highest point', '4,634 m'); const p = plcOf(); if (p && G) h += row(p.n, `${fmt(plErr(p).m)} m`) + row('Temperature error', dT1(plErr(p).dT) + ' °C', Math.abs(plErr(p).dT) > 3 ? 'bad' : 'ok'); }
    else if (S.mode === 'chaos') { const s = chStat(S.ct); t = '300 runs'; h = row('Distance between runs', s.sd.toFixed(1)) + row('Right wing', s.right + ' %') + row('Left wing', 100 - s.right + ' %'); }
    else if (R && S.view === 'tree') { const f = FC.fan(R, BL(), S.t); t = `Balloon from ${BL()}`; h = row('Time', `day ${(S.t / 24).toFixed(1)}`) + row('Furthest apart', km50(f.far)); }
    else if (R && S.view === 'lines') { t = FC.dayS(R, S.t); const L = FC.plumes(R, AT(), 'p').map(l => l[Math.round(S.t / 6)]); h = row(`Pressure in ${AT()}`, `${Math.round(Math.min(...L))} to ${Math.round(Math.max(...L))} hPa`); }
    else if (R && (S.view === 'maps' || S.view === 'prob')) { t = `${dy(S.ld)} before`; const W = FC.lows(R, S.ld); if (W && (S.view === 'maps' || lowQ())) h = row('Low within 300 km', `${W.near} of 50`) + row('Lowest pressure', `${Math.round(Math.min(...W.L.map(l => l.p)))} to ${Math.round(Math.max(...W.L.map(l => l.p)))} hPa`); else if (S.view === 'prob') h = row(FC.Q[QK()].n, '') + row(AT(), probAt(R, QK(), S.ld, cityOf(AT())) + ' %'); }
    else if (R && S.view === 'sky') { t = S.tru ? 'What happened' : NM(S.mem); const c = cityOf(AT()), m = S.tru ? 50 : S.mem, i = R.tT / 6, v = k => FC.plume(R, AT(), k, m)[i]; h = row(AT(), `${Math.round(v('p'))} hPa`) + row('Wind', Math.round(v('w')) + ' kt') + row('Temperature', mi(v('t')) + ' °C') + row('Rain in 6 h', v('r').toFixed(0) + ' mm'); void c; }
  }
  setOut('#hudT', t); setOut('#hudTab', h); setOut('#hudCap', ''); $('#hud').classList.toggle('empty', !h);
}

/* ---------- Menü ---------- */
let panKey = '';
function drawPanels(now) {
  if (now - lastPanel < 250) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden, key = [S.mode, S.view, S.cas, RDY(), S.t | 0, S.ld, S.hi, S.mem, S.tru, AT(), QK(), S.pv, S.net, S.cell, S.sky, S.pl, S.p0, S.eps, S.ct.toFixed(1), BL(), S.map, HG.al ? 1 : 0, isDark(), hid(), vis('obs'), vis('grid'), vis('ens'), vis('chaos')].join(); if (key === panKey) return; panKey = key;
  if (vis('obs') && RDY() && S.mode === 'obs') { const O = obsNow(), e = $('#obBox'), p = Math.round((1 - O.e1 / O.e0) * 100); e.style.setProperty('--c', !S.net ? '#e0364b' : p > 65 ? '#1d9d55' : '#e8900c'); setOut('#obBox', S.net ? `<b>${Math.round(O.e0)} m becomes ${Math.round(O.e1)} m</b>${fmt(O.P.length)} reports removed ${p} % of the error.` : `<b>Average error ${Math.round(O.e0)} m</b>Only the first guess, no observations yet.`); }
  if (vis('grid')) { if (HG.al) { setOut('#plTab', FC.PLACES.map(p => { const e = plErr(p); return `<tr data-k="${p.n}"${S.pl === p.n ? ' class="on"' : ''}><td>${p.n}</td><td>${fmt(p.h)} m</td><td>${S.cell ? fmt(e.m) + ' m' : ''}</td><td class="${S.cell && Math.abs(e.dT) > 3 ? 'bad' : ''}">${S.cell ? dT1(e.dT) + ' °C' : ''}</td></tr>`; }).join('')); } setOut('#costBox', S.cell ? `Compared with 9 km cells: <b>${S.cell === 9 ? 'the same work' : S.cell < 9 ? fmt(FC.cost(S.cell, 9)) + ' times the work' : '1/' + fmt(1 / FC.cost(S.cell, 9)) + ' of the work'}</b> for the same area, levels and time.` : 'Pick a cell size.'); }
  if (vis('ens') && S.mode === 'ens' && RDY()) { drawPlume($('#plCv'), S.cas, AT(), S.pv, { tru: S.tru, t: S.view === 'lines' || S.view === 'tree' ? tq() : S.view === 'sky' ? R0().tT : undefined, hi: S.view === 'sky' ? S.mem : S.hi }); if (S.view === 'prob') drawDays($('#dyCv'), S.cas, QK(), AT(), S.ld); }
  if (vis('chaos') && S.mode === 'chaos') { drawChaos($('#chCv')); FIG.hor($('#hoCv')); }
}

/* ---------- Bedienung ---------- */
const need = m => { if (S.mode !== m) setMode(m); };
const casH = Object.entries(FC.CASES).map(([k, s]) => `<button type="button" data-k="${k}">${s.n}<small>${s.s}</small></button>`).join('');
function setCas(k) { S.cas = k; S.at = S.bal = S.q = ''; S.hi = -1; S.play = false; S.t = 144; loadRun(k); go(S.view, true); syncUi(); }
for (const [id, m] of [['#casPick', 'ens'], ['#casPick2', 'obs']]) { $(id).innerHTML = casH; $(id).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { need(m); setCas(b.dataset.k); } }); }
$('#netPick').innerHTML = Object.entries(FC.NETS).map(([k, n]) => `<button type="button" data-k="${k}" style="--c:${n.c}">${n.n}</button>`).join(''); $('#netPick').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; need('obs'); const k = b.dataset.k; S.net = 'bags'.split('').filter(q => (q === k) !== S.net.includes(q)).join(''); refresh(); syncUi(); });
$('#cellPick').innerHTML = [[0, 'Real terrain', 'no cells']].concat(FC.CELLS).map(([k, a, b]) => `<button type="button" data-k="${k}">${k ? k + ' km' : a}<small>${k ? a : b}</small></button>`).join(''); $('#cellPick').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { need('grid'); setCell(+b.dataset.k); syncUi(); } });
function setCell(k) { S.cell = k; refresh(); }
$$('#skySeg [data-k]').forEach(b => b.addEventListener('click', () => { need('grid'); S.sky = b.dataset.k; if (S.view === 'side') go('tilt'); refresh(); syncUi(); }));
$('#levBtn').addEventListener('change', e => { need('grid'); S.lev = e.target.checked; if (S.lev) S.sky = ''; if (S.lev && S.view !== 'side') go('side'); refresh(); syncUi(); });
$('#plTab').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; need('grid'); S.pl = S.pl === b.dataset.k ? '' : b.dataset.k; go('tilt'); syncUi(); });
$('#truBtn').addEventListener('change', e => { need('ens'); S.tru = e.target.checked; if (S.view === 'maps') go('maps'); refresh(); syncUi(); });
$$('#mapSeg [data-k]').forEach(b => b.addEventListener('click', () => { need('ens'); S.map = b.dataset.k; refresh(); syncUi(); }));
$$('#pvSeg [data-k]').forEach(b => b.addEventListener('click', () => { need('ens'); S.pv = b.dataset.k; refresh(); syncUi(); }));
$('#qPick').innerHTML = [['w', 'Wind', '30 kt or more'], ['r', 'Rain', '10 mm in 24 h'], ['h', 'Heat', '32 °C or more'], ['s', 'Storm centre', 'the low of each run']].map(([k, a, b]) => `<button type="button" data-k="${k}">${a}<small>${b}</small></button>`).join(''); $('#qPick').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { need('ens'); S.q = b.dataset.k; go('prob'); syncUi(); } });
$('#balPick').addEventListener('change', e => { need('ens'); S.bal = e.target.value; refresh(); syncUi(); }); $('#atPick').addEventListener('change', e => { need('ens'); S.at = e.target.value; refresh(); syncUi(); });
$('#memSl').addEventListener('input', e => { need('ens'); S.tru = false; S.mem = +e.target.value - 1; refresh(); syncUi(); });
$('#stPick').innerHTML = Object.entries(STARTS).map(([k, [, a, b]]) => `<button type="button" data-k="${k}">${a}<small>${b}</small></button>`).join(''); $('#stPick').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { need('chaos'); S.p0 = b.dataset.k; S.ct = 0; S.play = true; refresh(); syncUi(); } });
const EPSV = [0.05, 0.1, 0.2, 0.3, 0.6, 1, 1.5, 2]; $('#epSl').addEventListener('input', e => { need('chaos'); S.eps = EPSV[+e.target.value]; refresh(); syncUi(); });
const cvX = (e, c) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * c.width, (e.clientY - r.top) / r.height * c.height]; };
$('#plCv').addEventListener('click', e => { if (!RDY()) return; need('ens'); const c = $('#plCv'), x = cvX(e, c)[0]; S.play = false; if (S.view !== 'lines' && S.view !== 'tree') go('lines'); S.t = clamp(Math.round((x - PLX) / (c.width - PLX - 14) * 40) * 6, 0, 240); refresh(); syncUi(); });
$('#dyCv').addEventListener('click', e => { if (!RDY()) return; const c = $('#dyCv'), i = Math.floor((cvX(e, c)[0] - 72) / (c.width - 82) * 8); if (i >= 0 && i < 8) { S.play = false; S.ld = R0().leads[i]; S.tru = false; refresh(); syncUi(); } });
$('#chCv').addEventListener('click', e => { const c = $('#chCv'); S.play = false; S.ct = clamp((cvX(e, c)[0] - 56) / (c.width - 70) * CT, 0, CT); refresh(); syncUi(); });

/* ---------- Zeitleiste ---------- */
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
const barT = () => S.mode === 'chaos' ? 'ct' : S.mode === 'ens' && RDY() ? { lines: 't', tree: 't', maps: 'ld', prob: 'ld' }[S.view] : '', barOn = () => !hid() && !!barT(), cap3 = () => { const b = barT(); return b === 't' ? 'Day ' + (S.t / 24).toFixed(1) : b === 'ld' ? `${dy(S.ld)} before` : 'Time ' + S.ct.toFixed(1); };
let ldW = 0; function togglePlay() { if (!barOn()) return; const b = barT(); if (!S.play) { if (b === 't' && S.t >= 239.5) S.t = 0; if (b === 'ct' && S.ct >= CT - 0.01) S.ct = 0; if (b === 'ld' && S.ld <= 1) S.ld = 8; ldW = 0; } S.play = !S.play; refresh(); syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { if (!barOn()) return; const b = barT(); if (b === 't') S.t = 0; else if (b === 'ct') S.ct = 0; else S.ld = 8; ldW = 0; S.play = true; refresh(); syncUi(); });
const tSl = $('#tSl'), slSet = () => { const b = barT(); tSl.max = b === 't' ? 240 : b === 'ld' ? 7 : CT; tSl.step = b === 't' ? 3 : b === 'ld' ? 1 : 0.02; tSl.value = b === 't' ? S.t : b === 'ld' ? 8 - S.ld : S.ct; }; tSl.addEventListener('input', () => { S.play = false; const v = +tSl.value, b = barT(); if (b === 't') S.t = v; else if (b === 'ld') S.ld = 8 - v; else S.ct = v; refresh(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });

/* ---------- Antippen ---------- */
const RC = new T.Raycaster(); let dn = null;
function hitAt(cx, cy, y) { const r = cv.getBoundingClientRect(); RC.setFromCamera(new T.Vector2((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2), camera); const o = RC.ray.origin, d = RC.ray.direction; if (d.y > -0.02) return null; return o.clone().addScaledVector(d, (y - o.y) / d.y); }
function tap(cx, cy) {
  if (hid()) return; if (S.mode === 'grid' && S.view !== 'side') { const p = hitAt(cx, cy, 1); if (!p) return; let b = phone() ? 14 : 9, q = ''; for (const c of FC.PLACES) { const d = Math.hypot(XA(c.x) - p.x, ZA(c.y) - p.z); if (d < b) { b = d; q = c.n; } } S.pl = q; refresh(); syncUi(); return; }
  if (S.mode !== 'ens' || !RDY()) return; const p = hitAt(cx, cy, S.view === 'maps' ? 0 : 0.3); if (!p) return;
  if (S.view === 'maps') { let q = -1; for (let m = 0; m < 50; m++) { const t = tilePos(m); if (Math.abs(p.x - t[0]) < TW / 2 + 0.6 && Math.abs(p.z - t[1]) < THH / 2 + 0.7) q = m; } S.hi = q === S.hi ? -1 : q; if (q >= 0) S.mem = q; refresh(); syncUi(); return; }
  const x = p.x * UK, n = -p.z * UK; let b = phone() ? 520 : 320, q = null; for (const c of R0().city) { if (S.view === 'tree' && !R0().bal.includes(c.n)) continue; const d = Math.hypot(c.x - x, c.y - n); if (d < b) { b = d; q = c; } } if (!q) return; if (S.view === 'tree') S.bal = q.n; else S.at = q.n; refresh(); syncUi();
}
cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; if (tw) settle(); }, true);
cv.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6 || performance.now() - dn[2] > 600) return; dn = null; tap(e.clientX, e.clientY); });

const HINT = { obs: 'Switch on the observations in the menu and watch the errors shrink.', grid: 'Tap a place. Drag to rotate, scroll or pinch to zoom.', ens: 'Drag to rotate, scroll or pinch to zoom.', chaos: 'Drag to rotate, scroll or pinch to zoom.' };
function syncUi() {
  const pr = (id, v) => $$(id + ' [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v))), R = R0(), e = S.mode === 'ens', v = S.view;
  pr('#casPick', S.cas); pr('#casPick2', S.cas); $$('#netPick [data-k]').forEach(b => b.setAttribute('aria-pressed', S.net.includes(b.dataset.k))); pr('#cellPick', S.cell); pr('#skySeg', S.sky); $('#levBtn').checked = S.lev; $('#truBtn').checked = S.tru; pr('#mapSeg', S.map); pr('#pvSeg', S.pv); pr('#stPick', S.p0); $('#epSl').value = EPSV.indexOf(S.eps); setOut('#epOut', String(S.eps));
  if (R) { const op = (id, L, x) => { const s = $(id), h = L.map(n => `<option>${n}</option>`).join(''); if (s._h !== h) { s._h = h; s.innerHTML = h; } s.value = x; }; op('#balPick', R.bal, BL()); op('#atPick', R.city.map(c => c.n).sort(), AT()); pr('#qPick', QK()); $('#qPick [data-k=s]').hidden = !R.lows; $('#qPick [data-k=h]').hidden = !!R.lows; }
  $('#mapBox').hidden = !e || v !== 'lines'; $('#balBox').hidden = !e || v !== 'tree'; $('#hiBox').hidden = !e || v !== 'maps'; $('#prBox').hidden = !e || v !== 'prob'; $('#skBox').hidden = !e || v !== 'sky'; $('#memSl').value = S.mem + 1; setOut('#memOut', S.tru ? 'what happened' : NM(S.mem)); setOut('#hiTxt', S.hi < 0 ? 'Tap a map in the picture to pick a run.' : `${NM(S.hi)} is picked. Its lines stay highlighted in the other views.`);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); stage.classList.toggle('five', e); setOut('#hint', HINT[S.mode]); $('#timebar').hidden = !barOn(); if (barOn()) slSet(); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); if (barOn()) setOut('#tOut', cap3()); if (LES) LES.refresh(); changed();
}
function buildInfo() { const sp = [['ECMWF ensemble', '51 runs, 9 km'], ['Vertical levels at ECMWF', '137'], ['New runs a day', '4'], ['Longest ECMWF medium range', '15 days'], ['ICON-CH1 (MeteoSwiss)', '11 runs, 1 km'], ['ICON-CH2 (MeteoSwiss)', '21 runs, 2.1 km'], ['TAF validity', '9 to 30 h'], ['TREND validity', '2 h']]; $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse ---------- */
let wasPh = phone();
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); volSize();
  if (booted && (Math.abs(a0 - camera.aspect) > 0.08 || wasPh !== phone())) { wasPh = phone(); go(S.view, true); } changed();
}
window.addEventListener('resize', resize);
const reTheme = () => { applyTheme(); inkKey = panKey = lesK = levK = ''; refresh(); };
new MutationObserver(reTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', reTheme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, slow = 0;
function frame(now, dt) {
  clock.value = (clock.value + dt) % 1000;
  if (S.play && barOn()) {
    const b = barT(), stop = () => { S.play = false; syncUi(); };
    if (b === 't') { S.t = Math.min(240, S.t + dt * 20); if (S.t >= 240) stop(); drawPlate(); updTree(); uiDirty = true; }
    else if (b === 'ct') { S.ct = Math.min(CT, S.ct + dt * 0.8); if (S.ct >= CT) stop(); updChaos(); uiDirty = true; }
    else { ldW += dt; if (ldW > 1.6) { ldW = 0; if (S.ld > 1) { S.ld--; refresh(); } if (S.ld <= 1) stop(); } }
  }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (S.lift !== liftT) { S.lift = lerp(tw.l0, liftT, e); updAll(); } if (u >= 1) { tw = null; S.lift = liftT; updAll(); legend(); } camera.lookAt(controls.target); } else controls.update();
  if (S.cm !== cmT && S.mode === 'grid') { S.cm = cmT > S.cm ? Math.min(1, S.cm + dt * 1.8) : Math.max(0, S.cm - dt * 1.8); PU.uCell.value = S.cm; } stepSheet(dt); stepMaps(dt); plinth.visible = MAPG.visible && !(S.mode === 'grid' && S.view === 'side');
  const vol = skyOn() && S.lift > 0.03 && !hid0(); volQuad.visible = vol; if (vol) drawVol();
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; updTexts(); hud(); if (barOn()) { setOut('#tOut', cap3()); if (document.activeElement !== tSl) slSet(); } if (LES && LES.current >= 0) lesAfter(); call(); }
  drawPanels(now); renderer.render(scene, camera); updLabels(); dirty = false;
}
const hid0 = () => S.mode === 'grid' && S.cm > 0.5;
function tick(now) {
  requestAnimationFrame(tick); const raw = (now - last) / 1000, dt = clamp(raw, 0, 0.1); last = now; if (S.halt) return;
  // langsame Geräte: Wolken gröber rechnen
  if (volQuad.visible && raw > 0.045 && raw < 1) slow++; else if (slow > 0) slow -= 0.5; if (slow > 40 && volScale > 0.25) { volScale *= 0.75; slow = 0; volSize(); }
  frame(now, dt);
}
const callEl = $('#call');
function call() {
  let k = null; const R = R0(); if (!hid()) { if (S.mode === 'chaos') k = { s: STARTS[S.p0][1], b: chStat(S.ct).sd < 4 ? 'The runs are still together' : 'The runs have split' }; else if (S.mode === 'grid') { const c = FC.CELLS.find(q => q[0] === S.cell); k = c ? { s: c[1], b: `Cells of ${c[0]} km` } : { s: 'The Alps', b: 'Real terrain' }; } else if (R && S.mode === 'obs' && S.view === 'err') k = { s: 'Errors at 500 hPa', b: S.net ? 'After the observations' : 'First guess only' }; else if (R && S.mode === 'ens' && S.view !== 'lines') k = S.view === 'tree' ? { s: FC.dateS(R, S.t), b: '50 runs, 50 tracks' } : S.view === 'sky' ? { s: FC.dateS(R, R.tT), b: S.tru ? 'What happened' : `${NM(S.mem)}, 6 days before` } : { s: 'For ' + FC.dateS(R, R.tT), b: S.tru && S.view === 'prob' && !lowQ() ? 'What happened' : `Forecast ${dy(S.ld)} before` }; }
  const key = k ? k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on blue' : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; if (k) $('#hint').classList.add('gone');
}

/* ---------- Los ---------- */
loadRun(S.cas); buildLessons(); buildInfo(); applyTheme();
// Das kleine Bild während einer Lektionsfrage (Handy) nur im Reiter Lektionen, sonst bliebe es nach einem Wechsel klein
let wasQuiz = false;
function quizAway(n) { const c = document.body.classList, q = c.contains('rl-quiz'); if (n !== 'lessons') { if (q) { wasQuiz = true; c.remove('rl-quiz'); } } else if (wasQuiz) { wasQuiz = false; if (LES && LES.current >= 0) c.add('rl-quiz'); } }
Rahmen.init({ onTab: n => { quizAway(n); if (booted) { if (n !== 'practice' && S.quiz) { quizOff(); refresh(); } if (n === 'practice') newQuestion(); else if (n !== 'lessons' && n !== S.mode) setMode(n); } syncUi(); changed(); }, onLayout: resize });
S.halt = !!window.FORECAST_STOP; resize(); buildViews(); go('tree', true); syncUi(); showScore(); booted = true;
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
