// Start: Marke, Beschriftungen, Ansichten, Antippen, Anzeigen, Bedienung, Grösse, Bildschleife.
const hid = () => !!S.quiz && !QZ.answered, clean = () => S.mode === 'task' && !TK2.r;
// Marke auf Station oder benannten Ort legen; Punkte auf Fronten wandern mit
function placeMark() { if (S.pt) { const p = PLACES[S.pt][1](S.t); S.px = p[0]; S.pn = p[1]; S.at = ''; } else if (S.at) { const q = SY.STN.find(x => x.n === S.at); if (q) { S.px = q.x; S.pn = q.y; } else S.at = ''; } }
const placeN = () => { if (S.pt) return PLACES[S.pt][0]; if (S.at) return S.at; const q = SY.unproj(S.px, S.pn); return `${Math.abs(Math.round(q[1]))}° N ${String(Math.abs(Math.round(q[0]))).padStart(3, '0')}° ${q[0] < 0 ? 'W' : 'E'}`; };

/* ---------- Beschriftungen ---------- */
const up3 = () => S.lift > 0.5, inC = () => S.mode === 'chart' && !hid();
for (const s in SY.SCN) for (const c of SY.SCN[s].C) if (Math.abs(c.d[0]) >= 6) { let k = '', q = null; const get = () => { const e = S.scn + tq(); if (e !== k) { k = e; q = SY.centre(s, c, tq()); } return q; }, o = label('', '', c.k === 'L' ? '#e0364b' : '#1d6fe0', () => { const e = get(); return V(X3(e.p[0]), relAt(e.p[0], e.p[1]) + (S.rel > 0.5 ? 0.6 : 0.4), Z3(e.p[1])); }, () => S.scn === s && S.view !== 'chart' && S.view !== 'spot' && S.view !== 'cut' && S.ctr && !clean() && !hid() && S.mode !== 'plot' && Math.abs(get().p[0]) < 2600 && Math.abs(get().p[1]) < 2060, 2); o.upd = () => { if (S.scn === s) setLabel(o, (c.k === 'L' ? 'Low ' : 'High ') + Math.round(get().hpa), ''); }; }
const lbMk = label('', '', COL.mk, () => AE.name || pin.position.clone().add(V(0, 3.9, 0)), () => inC() && S.mk, 1); lbMk.d.setAttribute('data-ar-keep', '');
for (const [k, n, c] of [['geo', 'Wind at 2000 ft', COL.geo], ['sfc', 'Surface wind', COL.sfc], ['pgf', 'Pressure force', COL.pgf], ['cor', 'Coriolis force', COL.cor], ['fri', 'Friction', '#8a5a12']]) { const o = label(n, '', c, () => AE[k] || V(0, 0, 0), () => inC() && S.mk && !!AE[k], 1); o.d.setAttribute('data-ar-keep', ''); if (k === 'geo') o.upd = () => setLabel(o, S.arr === 'force' ? 'Geostrophic wind' : 'Wind at 2000 ft', ''); }
// Flächen und Luft im Schnitt
const shPos = (id, k) => { const f = SY.SCN[S.scn].f[id]; if (!f) return V(0, 0, 0); const P = SY.line(f, S.t), n = P.length - 1; let i = Math.round(n * 0.45); if (S.view === 'cut') { let b = 1e9; P.forEach((p, j) => { const d = Math.abs(p[1] - S.cn); if (d < b) { b = d; i = j; } }); } const a = P[Math.max(0, i - 3)], b = P[Math.min(n, i + 3)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), h = k === 'c' ? 5.2 : 4.4, d = h * SLOPE[k] * (k === 'c' ? -1 : 1), y = S.view === 'cut' ? 0 : (b[0] - a[0]) / l * d; return V(X3(P[i][0] - (b[1] - a[1]) / l * d), h * YK * S.lift + 0.4, S.view === 'cut' ? Z3(S.cn) : Z3(P[i][1] + y)); };
for (const [k, n, c] of [['c', 'Cold front 1 : 80', '#1d6fe0'], ['w', 'Warm front 1 : 150', '#e0364b']]) { const id = () => SY.SCN[S.scn].fr.find(f => f.k === k); label(n, '', c, () => shPos(id().id, k), () => inC() && SHT.visible && up3() && !!id() && S.view !== 'spot', 2); }
const cutX = id => { const f = SY.SCN[S.scn].f[id]; if (!f) return null; const P = SY.line(f, S.t); for (let i = 0; i < P.length - 1; i++) if ((P[i][1] - S.cn) * (P[i + 1][1] - S.cn) <= 0) return lerp(P[i][0], P[i + 1][0], (S.cn - P[i][1]) / (P[i + 1][1] - P[i][1] || 1)); return null; };
const lbWm = label('Warm air', '', '#e8590c', () => { const a = cutX('c'), b = cutX('w'); return V(X3((a + b) / 2), 2.6 * S.lift, Z3(S.cn)); }, () => inC() && S.view === 'cut' && S.scn === 'west' && cutX('c') !== null && cutX('w') !== null, 1), lbCd = label('Cold air', '', '#3b82c4', () => V(X3((cutX('w') || 0) + 420), 1.5, Z3(S.cn)), () => inC() && S.view === 'cut' && S.scn === 'west' && cutX('w') !== null, 3); void lbWm; void lbCd;
// Station: was am Himmel steht
{ const inP = p => S.mode === 'plot' && !!S.o && !hid() && (S.view !== 'top') && (!S.part || p.includes(S.part)), D = '#1d6fe0', mk = (get, parts, on, tx) => { const o = label('', '', D, get, () => inP(parts) && on(S.o), 2); o.upd = () => { if (S.mode === 'plot' && S.o) { const [a, b] = tx(S.o); setLabel(o, a, b || ''); } }; };
  mk(() => cloudTop().low, ['CL', 'h', 'N'], o => !!o.CL && o.ww !== 45, o => [SY.CLN[o.CL], 'base ' + SY.HTX[o.h]]); mk(() => cloudTop().mid, ['CM', 'N'], o => !!o.CM, o => [SY.CMN[o.CM]]); mk(() => cloudTop().high, ['CH', 'N'], o => !!o.CH, o => [SY.CHN[o.CH]]); mk(() => cloudTop().wx, ['ww', 'vis'], o => !!o.ww && !/last hour/.test(SY.WW[o.ww]), o => [SY.WW[o.ww]]);
  mk(() => (STG.userData.wa || V(0, 0, 0)).clone().add(V(0, 0.9, 0)), ['wind'], o => o.ff > 0.5, o => [`Wind ${d3(o.dd)}° / ${o.ff} kt`]); mk(() => V(-20.5, 4, 6), ['T', 'Td'], () => S.part === 'T' || S.part === 'Td', o => [S.part === 'T' ? `Air ${mi(o.T)} °C` : `Dew point ${mi(o.Td)} °C`]); }
function updTexts() { for (const o of LB) if (o.upd) o.upd(); if (S.mk) setLabel(lbMk, placeN(), ''); }

/* ---------- Ansichten ---------- */
const MV = {
  chart: [['chart', 'Flat chart', 'Chart'], ['sky', '3D sky', 'Sky'], ['relief', 'Relief', 'Relief'], ['cut', 'Section', 'Cut'], ['spot', 'At the marker', 'Spot']],
  plot: [['scene', 'Scene', 'Scene'], ['top', 'From above', 'Above'], ['near', 'Instruments', 'Tools']],
  task: [['chart', 'Flat chart', 'Chart'], ['sky', '3D sky', 'Sky'], ['relief', 'Relief', 'Relief']],
};
function buildViews() { const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode; seg.innerHTML = MV[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { S.zm = 1; S.foc = ''; go(b.dataset.v); syncUi(); })); }
function camPose(id) {
  const asp = Math.max(0.45, camera.aspect), tn = Math.tan(camera.fov * DEG / 2), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k)) });
  if (S.mode === 'plot') { if (id === 'top') { const d = Math.max(14.5 / tn, 14.5 / (tn * asp)) * 1.06; return { t: V(0, 0, 12), p: V(0, d, 12.6) }; } if (id === 'near') return far(V(-18, 3.4, 4), V(-7, 6, 27), Math.max(1, 1.1 / asp)); return far(V(0, 6.6, 2), V(-9, 24, 66), Math.max(1, 1.38 / asp)); }
  if (id === 'chart') { const d = Math.max(81 / tn, 101 / (tn * asp)) * 1.03; if (S.zm < 1 && S.mk) { const x = X3(S.px), z = Z3(S.pn); return { t: V(x, 0, z), p: V(x, d * S.zm, z + 0.6) }; } return { t: V(0, 0, 0.4), p: V(0, d, 1) }; }
  if (id === 'relief') return far(V(2, 8, 8), V(-34, 112, 168), Math.max(1, 1.75 / asp));
  if (id === 'cut') { const z = Z3(S.cn), a = cutX('c'), b = cutX('w'), x = a !== null && b !== null ? X3(S.foc === 'c' ? a : S.foc === 'w' ? b : (a + b) / 2) + (S.foc === 'c' ? -4 : S.foc === 'w' ? 12 : 6) : 0; return far(V(x, 5, z), V(x - 4, 15, z + 66), Math.max(1, 1.3 / asp)); }
  if (id === 'spot') { const c = V(X3(S.px), 4.5, Z3(S.pn)); return far(c, c.clone().add(V(-7, 16, 44)), Math.max(1, 1.3 / asp)); }
  return far(V(2, 0, 8), V(-20, 104, 176), Math.max(1, 1.72 / asp));
}
let tw = null, liftT = 0, relT = 0;
function go(id, instant) {
  if (!MV[S.mode].some(v => v[0] === id)) id = MV[S.mode][0][0]; if (id === 'spot' && !S.mk) id = 'sky'; S.view = id; const pl = S.mode === 'plot'; liftT = pl || id === 'chart' || id === 'relief' ? 0 : 1; relT = id === 'relief' ? 1 : 0; const cs = STG.visible !== pl; STG.visible = pl; MAPG.visible = RAUM.visible = !pl; controls.minDistance = pl ? 12 : 10;
  const c = camPose(id); if (instant || cs || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; S.lift = liftT; S.rel = relT; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, l0: S.lift, r0: S.rel, s: performance.now(), d: 1500 };
  refresh(); if (LES) LES.refresh();
}
function settle() { if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; S.lift = liftT; S.rel = relT; controls.update(); } refresh(); }

/* ---------- Alles neu ---------- */
let uiDirty = true, lastPanel = 0, booted = false;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function updAll() { placeMark(); if (S.mode === 'plot') { MK.visible = flowM.visible = false; drawDio(); return; } drawPlate(); updRaum(); }
function refresh() { updAll(); legend(); updTexts(); changed(); }
function setMode(m, view) {
  if (S.mode !== m) { const k = { scn: S.scn, t: S.t, lift: S.lift, rel: S.rel, ex: S.ex }; Object.assign(S, DEF, k, { mode: m }); if (m === 'chart') Object.assign(S, { mk: true, at: 'London' }); if (m === 'plot') { if (!S.o) S.o = exObs(S.ex); } }
  if (m === 'task') { startTask(TK2.cur ? TK2.cur.id : (TASKS.find(q => TK2.best[q.id] !== 2) || TASKS[0]).id); return; } TK2.cur = null; buildViews(); go(view || MV[m][0][0]); syncUi();
}
function legend() {
  const el = $('#legend'); let h = ''; if (S.mode === 'chart' && S.flow !== 'off') h += `<span class="rg">0 <i class="rb" style="background:linear-gradient(90deg,${KTC.map(q => '#' + q[1].getHexString()).join()})"></i> 85 kt</span>`; if (S.view === 'relief') h += '<span class="rg">low <i class="rb" style="background:linear-gradient(90deg,#ed9e99,#f7f2e6,#99c2f5)"></i> high</span>';
  if (el._h !== h) { el._h = h; el.innerHTML = h; } el.hidden = !h;
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi2) => `<tr${mi2 ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`, w5 = (d, k) => k < 1.5 ? 'calm' : `${d3(Math.round(d / 10) * 10 % 360 || 360)}° / ${Math.round(k)} kt`;
function hud() {
  let t = '', h = '', c = '';
  if (!hid()) {
    if (S.mode === 'chart' && S.mk) { const o = obsAt(); t = placeN(); h = row('Pressure', o.p.toFixed(1) + ' hPa') + row('2000 ft', w5(o.W.from, o.W.kt)) + row('Surface', w5(o.dd, o.ff)) + row('Temp / dew', `${mi(o.T)} / ${mi(o.Td)} °C`, 0, 1) + row('Weather', o.ww ? SY.WW[o.ww] : SY.NN[o.N], 0, 1); if (S.rul) c = `4 hPa in ${Math.round(o.W.sp / 5) * 5} km: ${Math.round(o.W.geo)} kt geostrophic`; }
    else if (S.mode === 'plot' && S.o) { const o = S.o; if (S.part) { t = PN[S.part]; h = row('Reads', explain(S.part, o)[0]); } else { t = 'This station'; h = row('Wind', o.ff ? `${d3(o.dd)}° / ${o.ff} kt` : 'calm') + row('Weather', SY.WW[o.ww]) + row('Pressure', o.p.toFixed(1) + ' hPa', 0, 1); } }
  }
  setOut('#hudT', t); setOut('#hudTab', h); setOut('#hudCap', c); $('#hud').classList.toggle('empty', !h);
}

/* ---------- Menü ---------- */
let panKey = '';
function drawPanels(now) {
  if (now - lastPanel < 250) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden, key = [S.mode, S.view, S.scn, tq(), S.mk, Math.round(S.px), Math.round(S.pn), S.part, S.mode === 'plot' && plotK, isDark(), !!HG, hid(), vis('chart'), vis('plot'), vis('task'), !!TK2.r, TK2.cur && TK2.cur.id].join(); if (key === panKey) return; panKey = key;
  if (vis('chart') && S.mode === 'chart') { const o = obsAt(), Z = SY.SCN[S.scn]; $('#dec').style.setProperty('--c', COL.mk); setOut('#dec', `<b class="h">${placeN()}</b><p>${Z.n}, ${hm(tq())} UTC. ${o.ww ? SY.WW[o.ww] : o.N > 4 ? 'Cloudy' : 'No significant weather'}, ${o.N === 9 ? 'sky not visible' : SY.NN[o.N]}, visibility ${visT(o.vis)}.</p>`); drawBig($('#mkCv'), o, ''); drawMet($('#metCv')); }
  if (vis('plot') && S.mode === 'plot' && S.o) { drawBig($('#bigCv'), S.o, S.part); const e = $('#ptDec'); if (S.part) { const x = explain(S.part, S.o); e.style.setProperty('--c', '#d6246e'); setOut('#ptDec', `<b class="h">${PN[S.part]}: ${x[0]}</b><p>${x[1]}</p>`); } else { e.style.setProperty('--c', 'var(--ar-border)'); setOut('#ptDec', '<b class="h">Nothing selected</b><p>Tap a figure or a symbol, or pick one below.</p>'); } }
  if (vis('task')) taskPanel();
}

/* ---------- Bedienung ---------- */
const need = m => { if (S.mode !== m) setMode(m); };
$('#scnPick').innerHTML = Object.entries(SY.SCN).map(([k, s]) => `<button type="button" data-k="${k}">${s.n}<small>${s.s}</small></button>`).join(''); $('#scnPick').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; need('chart'); S.scn = b.dataset.k; if (S.pt) { S.pt = ''; S.at = 'London'; } if (S.view === 'spot') go('spot'); refresh(); syncUi(); });
$('#exPick').innerHTML = Object.entries(EX).map(([k, q]) => `<button type="button" data-k="${k}">${q[0]}<small>${q[3]}, ${hm(q[2])}</small></button>`).join(''); $('#exPick').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { need('plot'); act('ex:' + b.dataset.k); } });
$('#ptBtns').innerHTML = PORD.map(k => `<button type="button" data-k="${k}">${PN[k]}</button>`).join(''); $('#ptBtns').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { need('plot'); setPart(b.dataset.k); } });
$('#bigCv').addEventListener('click', e => { need('plot'); const k = tapBig($('#bigCv'), e, S.o); if (k) setPart(k); }); const toPlot = o => { const q = Object.assign({}, o); setMode('plot'); S.o = q; S.ex = ''; refresh(); Rahmen.show('plot', true); syncUi(); };
$('#toPlot').addEventListener('click', () => toPlot(obsAt())); $('#mkCv').addEventListener('click', e => { const o = obsAt(), k = tapBig($('#mkCv'), e, o); toPlot(o); if (k) setPart(k); });
for (const [id, k] of [['#isoBtn', 'iso'], ['#frBtn', 'fr'], ['#stnBtn', 'stn'], ['#ctrBtn', 'ctr'], ['#trkBtn', 'trk'], ['#rulBtn', 'rul'], ['#cloudBtn', 'cloud'], ['#sheetBtn', 'sheet']]) $(id).addEventListener('change', e => { need('chart'); S[k] = e.target.checked; if ((k === 'cloud' || k === 'sheet') && (S.view === 'chart' || S.view === 'relief')) go('sky'); refresh(); syncUi(); });
for (const [id, k] of [['#stepSeg', 'step'], ['#flowSeg', 'flow'], ['#arrSeg', 'arr']]) $$(id + ' [data-k]').forEach(b => b.addEventListener('click', () => { need('chart'); act(k + ':' + b.dataset.k); }));
$('#cnSl').addEventListener('input', e => { need('chart'); S.cn = +e.target.value; if (S.view !== 'cut') go('cut'); else { const c = camPose('cut'), d = c.t.clone().sub(controls.target); camera.position.add(d); controls.target.add(d); } refresh(); syncUi(); });
// Eigene Station: Regler; Wetter und Wolken bleiben zueinander stimmig
$('#wwSel').innerHTML = Object.entries(SY.WW).map(([k, n]) => `<option value="${k}">${n}</option>`).join(''); for (const [id, L] of [['#clSel', SY.CLN], ['#cmSel', SY.CMN], ['#chSel', SY.CHN]]) $(id).innerHTML = L.map((n, i) => `<option value="${i}">${n}</option>`).join('');
const edit = f => { need('plot'); S.o = Object.assign({}, S.o); f(S.o); S.ex = ''; refresh(); syncUi(); }, num = e => +e.target.value;
$('#ddSl').addEventListener('input', e => edit(o => { o.dd = num(e); if (!o.ff) o.ff = 5; })); $('#ffSl').addEventListener('input', e => edit(o => { o.ff = num(e); if (!o.dd) o.dd = 270; if (!o.ff) o.dd = 0; }));
$('#ttSl').addEventListener('input', e => edit(o => { o.T = num(e); o.Td = Math.min(o.Td, o.T); })); $('#tdSl').addEventListener('input', e => edit(o => { o.Td = num(e); o.T = Math.max(o.T, o.Td); })); $('#ppSl').addEventListener('input', e => edit(o => { o.p = num(e); }));
$('#nnSl').addEventListener('input', e => edit(o => { o.N = num(e); o.Nh = o.CL || o.CM ? Math.max(1, o.N) : 0; if (!o.N) { o.CL = o.CM = o.CH = o.Nh = o.ww = 0; o.h = 9; } else if (!o.CL && !o.CM && !o.CH) { o.CL = 1; o.h = 6; o.Nh = o.N; } if (o.ww === 45) o.ww = 10; o.vis = SY.visOf(o.ww); }));
const lowOf = (o, c, h) => { o.CL = c; o.h = h; };
$('#wwSel').addEventListener('change', e => edit(o => {
  const w = o.ww = num(e); o.vis = SY.visOf(w); if (w === 45) { o.N = 9; o.CL = o.CM = o.CH = o.Nh = 0; o.h = 0; o.Td = o.T; if (o.ff > 5) o.ff = 5; return; } if (o.N === 9) { o.N = 4; lowOf(o, 6, 2); o.Nh = 4; }
  if (w >= 95) { lowOf(o, 9, 5); o.CM = 0; o.CH = 0; o.N = 7; o.Nh = 7; } else if (w >= 80) { lowOf(o, w % 5 ? 3 : 2, 5); o.CM = 0; o.N = 5; o.Nh = 5; } else if (w >= 60) { lowOf(o, 7, 4); o.CM = 2; o.CH = 0; o.N = 8; o.Nh = 6; } else if (w >= 50) { lowOf(o, 6, 3); o.CM = o.CH = 0; o.N = o.Nh = 8; }
  if (SY.wet(w)) { o.Td = Math.max(o.Td, o.T - 2); if (w >= 70 && w < 80 || w === 85 || w === 86) { o.T = Math.min(o.T, 1); o.Td = o.T - 1; } else if (o.T < 1) { o.T = 3; o.Td = 2; } }
}));
$('#clSel').addEventListener('change', e => edit(o => { const c = num(e); lowOf(o, c, [9, 6, 5, 5, 5, 5, 3, 4, 6, 5][c]); if (o.ww === 45) { o.ww = 0; o.N = 4; } if (c && !o.N) o.N = 3; o.Nh = c ? clamp(o.N, 1, 8) : 0; if (c && c !== 7 && o.ww >= 60 && o.ww < 80) o.ww = 0; if (c !== 9 && o.ww >= 95) o.ww = 0; if ([2, 3, 9].indexOf(c) < 0 && o.ww >= 80) o.ww = 0; if (c !== 6 && o.ww >= 50 && o.ww < 60) o.ww = 0; if (!c && !o.CM && !o.CH) o.N = 0; o.vis = SY.visOf(o.ww); }));
$('#cmSel').addEventListener('change', e => edit(o => { o.CM = num(e); if (o.ww === 45) { o.ww = 0; o.N = 4; } if (o.CM && o.N < 4) o.N = 4; if (o.CM < 3 && o.CM) o.N = Math.max(o.N, 7); if (o.CM !== 2 && o.ww >= 60 && o.ww < 80) o.ww = 0; if (!o.CL && !o.CM && !o.CH) o.N = 0; o.vis = SY.visOf(o.ww); }));
$('#chSel').addEventListener('change', e => edit(o => { o.CH = num(e); if (o.ww === 45) { o.ww = 0; o.N = 4; o.vis = SY.visOf(0); } if (o.CH && !o.N) o.N = 3; if (o.CH === 7) o.N = 8; if (!o.CL && !o.CM && !o.CH) o.N = 0; }));
$('#tkList').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) startTask(b.dataset.k); }); $('#tkAgain').addEventListener('click', () => startTask(TK2.cur.id)); $('#tkNext').addEventListener('click', () => startTask(TASKS[(TASKS.indexOf(TK2.cur) + 1) % TASKS.length].id)); $('#tkSky').addEventListener('click', () => { go(TK2.cur.v === 'relief' ? 'relief' : 'sky'); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
const barOn = () => S.mode === 'chart' && !hid();
function togglePlay() { if (!barOn()) return; if (!S.play && S.t >= 23.98) S.t = 0; S.play = !S.play; refresh(); syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; refresh(); syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; refresh(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
// Antippen: Ort auf der Karte, Teil des Zeichens auf der Wiese
const RC = new T.Raycaster(); let dn = null;
function hitAt(cx, cy) {
  const r = cv.getBoundingClientRect(); RC.setFromCamera(new T.Vector2((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2), camera); const o = RC.ray.origin, d = RC.ray.direction; if (d.y > -0.02) return null; let t = -o.y / d.y, a = o.clone().addScaledVector(d, t);
  if (S.rel > 0.5) for (let s = Math.max(0, (25 - o.y) / d.y); s < t; s += 0.4) { const p = o.clone().addScaledVector(d, s); if (Math.abs(p.x) < 100 && Math.abs(p.z) < 80 && p.y <= relAt(p.x * UK, -p.z * UK)) { a = p; break; } } return a;
}
function tap(cx, cy) {
  const p = hitAt(cx, cy); if (!p || hid()) return; if (S.mode === 'plot') { const u = p.x / 27 * 1024 - 16, v = (p.z - 12) / 27 * 1024, k = partAt(u / 62, v / 62, S.o); if (k) setPart(k); return; }
  const x = p.x * UK, n = -p.z * UK; if (Math.abs(x) > SY.XW * 0.985 || Math.abs(n) > SY.NW * 0.98) return; if (S.mode === 'task') { guess(x, n); return; }
  let b = phone() ? 130 : 75, q = null; if (S.stn) for (const s of stnNow()) { const d = Math.hypot(s.x - x, s.y - n); if (d < b) { b = d; q = s; } } S.mk = true; S.pt = ''; S.at = q ? q.n : ''; S.px = q ? q.x : x; S.pn = q ? q.y : n; if (S.view === 'spot') go('spot'); refresh(); syncUi();
}
cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; }, true);
cv.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6 || performance.now() - dn[2] > 600) return; dn = null; tap(e.clientX, e.clientY); });
function syncUi() {
  const pr = (id, v) => $$(id + ' [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v)));
  pr('#scnPick', S.mode === 'chart' ? S.scn : ''); pr('#exPick', S.mode === 'plot' ? S.ex : ''); pr('#ptBtns', S.part); pr('#stepSeg', S.step); pr('#flowSeg', S.flow); pr('#arrSeg', S.arr); for (const [id, k] of [['#isoBtn', 'iso'], ['#frBtn', 'fr'], ['#stnBtn', 'stn'], ['#ctrBtn', 'ctr'], ['#trkBtn', 'trk'], ['#rulBtn', 'rul'], ['#cloudBtn', 'cloud'], ['#sheetBtn', 'sheet']]) $(id).checked = S[k]; $('#cnSl').value = S.cn; setOut('#cnOut', Math.round(SY.unproj(0, S.cn)[1]) + '° N');
  if (S.o) { const o = S.o; for (const [id, v, t] of [['dd', o.dd || 360, o.ff ? d3(o.dd) + '°' : 'calm'], ['ff', o.ff, o.ff + ' kt'], ['tt', o.T, mi(o.T) + ' °C'], ['td', o.Td, mi(o.Td) + ' °C'], ['pp', o.p, o.p.toFixed(1) + ' hPa'], ['nn', Math.min(8, o.N), SY.NN[o.N]]]) { const e = $('#' + id + 'Sl'); if (document.activeElement !== e) e.value = v; setOut('#' + id + 'Out', t); } $('#wwSel').value = o.ww; $('#clSel').value = o.CL; $('#cmSel').value = o.CM; $('#chSel').value = o.CH; }
  $$('#camSeg [data-v]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === S.view); if (b.dataset.v === 'spot') b.hidden = !S.mk; }); stage.classList.toggle('five', S.mode === 'chart' && S.mk);
  setOut('#hint', S.mode === 'plot' ? 'Tap a figure or a symbol. Drag to rotate, scroll or pinch to zoom.' : 'Tap any place on the chart. Drag to rotate, scroll or pinch to zoom.'); $('#timebar').hidden = !barOn(); tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#tOut', hm(S.t) + 'Z'); if (LES) LES.refresh(); changed();
}
function buildInfo() { const sp = [['Isobars', 'every 4 or 5 hPa'], ['Surface wind over land', '½ speed, 30° backed'], ['Surface wind over sea', '70 %, 10° backed'], ['Cold front moves with', 'geostrophic wind'], ['Warm front moves with', '⅔ of it'], ['Slope of a warm front', 'about 1 : 150'], ['Slope of a cold front', 'about 1 : 80'], ['Feathers', '5 · 10 · 50 kt']]; $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse ---------- */
let wasPh = phone();
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); volSize();
  if (booted && (Math.abs(a0 - camera.aspect) > 0.08 || wasPh !== phone())) { wasPh = phone(); go(S.view, true); } changed();
}
window.addEventListener('resize', resize);
const reTheme = () => { applyTheme(); inkKey = plotK = panKey = ''; qFig(); refresh(); };
new MutationObserver(reTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', reTheme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, slow = 0;
function drawDioVol() { camera.updateMatrixWorld(); DU.uEye.value.copy(camera.position); DU.uInv.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); blit(dioMat, VRT); }
function frame(now, dt) {
  clock.value = (clock.value + dt) % 1000; const pl = S.mode === 'plot';
  if (S.play) { S.t = Math.min(24, S.t + dt * 1.0); if (S.t >= 24) { S.play = false; syncUi(); } updAll(); uiDirty = true; }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (S.lift !== liftT || S.rel !== relT) { S.lift = lerp(tw.l0, liftT, e); S.rel = lerp(tw.r0, relT, e); drawPlate(); updRaum(); } if (u >= 1) { tw = null; S.lift = liftT; S.rel = relT; updAll(); legend(); } camera.lookAt(controls.target); } else controls.update();
  if (pl) { stepDio(dt, clock.value); volQuad.visible = true; drawDioVol(); }
  else { stepFlow(dt); plinth.visible = S.rel < 0.02; const vol = S.lift > 0.03 && S.cloud && S.rel < 0.9; volQuad.visible = vol; if (S.lift > 0.03) drawFields(); if (vol) drawVol(); }
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; updTexts(); hud(); setOut('#tOut', hm(S.t) + 'Z'); if (document.activeElement !== tSl) tSl.value = S.t; if (LES && LES.current >= 0) lesAfter(); call(); }
  drawPanels(now); renderer.render(scene, camera); updLabels(); dirty = false;
}
function tick(now) {
  requestAnimationFrame(tick); const raw = (now - last) / 1000, dt = clamp(raw, 0, 0.1); last = now; if (S.halt) return;
  // langsame Geräte: Wolken gröber rechnen
  if (volQuad.visible && raw > 0.045 && raw < 1) slow++; else if (slow > 0) slow -= 0.5; if (slow > 40 && volScale > 0.25) { volScale *= 0.75; slow = 0; volSize(); }
  frame(now, dt);
}
const callEl = $('#call');
function call() {
  let k = null; if (!hid() && S.view !== 'chart' && S.mode !== 'plot') k = { s: `${hm(S.t)} UTC · ${S.t <= SY.NOW ? 'analysis' : 'forecast'}`, b: SY.SCN[S.scn].n }; const key = k ? k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on blue' : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; if (k) $('#hint').classList.add('gone');
}

/* ---------- Los ---------- */
buildLessons(); buildInfo(); applyTheme();
// Das kleine Bild während einer Lektionsfrage (Handy) nur im Reiter Lektionen, sonst bliebe es nach einem Wechsel klein
let wasQuiz = false;
function quizAway(n) { const c = document.body.classList, q = c.contains('rl-quiz'); if (n !== 'lessons') { if (q) { wasQuiz = true; c.remove('rl-quiz'); } } else if (wasQuiz) { wasQuiz = false; if (LES && LES.current >= 0) c.add('rl-quiz'); } }
Rahmen.init({ onTab: n => { quizAway(n); if (booted) { if (n !== 'practice' && S.quiz) { quizOff(); refresh(); } if (n === 'practice') newQuestion(); else if (n !== 'lessons' && n !== S.mode) setMode(n); } syncUi(); changed(); }, onLayout: resize });
S.halt = !!window.SYN_STOP; resize(); refresh(); buildViews(); go('chart', true); syncUi(); showScore(); booted = true;
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
