// Start: Marke, Beschriftungen, Ansichten, Antippen, Anzeigen, Bedienung, Grösse, Bildschleife.
const hid = () => !!S.quiz && !QZ.answered;
function placeMark() { if (S.at) { const q = BK.city(S.at); if (q) { S.px = q.x; S.pn = q.y; } else S.at = ''; } }
const llS = (x, n) => { const q = BK.unproj(x, n); return `${Math.abs(Math.round(q[1]))}° N ${String(Math.abs(Math.round(q[0]))).padStart(3, '0')}° ${q[0] < 0 ? 'W' : 'E'}`; }, placeN = () => S.at || llS(S.px, S.pn);
const focP = () => { if (!S.foc) return null; const [a, b, k] = S.foc.split(',').map(Number), p = BK.proj(a, b); return { x: p[0], n: p[1], k }; };
// Lage des Schnitts: durch die Marke, sonst durch das nächste Höhentief beim Blickpunkt
const cutN = () => { const f = focP(); if (f && WXR()) { const l = BK.centres(S.cas, 'z5', tq(), 'L', 25).filter(c => Math.hypot(c.x - f.x, c.n - f.n) < 900).sort((a, b) => Math.hypot(a.x - f.x, a.n - f.n) - Math.hypot(b.x - f.x, b.n - f.n))[0]; return l ? l.n : f.n; } return S.mk ? S.pn : f ? f.n : 0; };

/* ---------- Beschriftungen ---------- */
const inW = () => S.mode === 'wx' && WXR() && !hid(), upC = () => S.view === 'sky' ? 'pm' : 'z5';
for (const k of ['L', 'H']) for (let i = 0; i < 4; i++) { const get = () => cent(upC(), k)[i], o = label('', '', COL[k], () => { const c = get(); return V(X3(c.x), relAt(c.x, c.n) + 0.6, Z3(c.n)); }, () => inW() && S.ctr && S.view !== 'chart' && S.view !== 'cut' && !!get(), 2 + i * 0.1); o.upd = () => { const c = inW() && get(); if (c) setLabel(o, k === 'L' ? 'Low' : 'High', upC() === 'pm' ? Math.round(c.v) + ' hPa' : fmt(c.v) + ' m'); }; }
const lbMk = label('', '', COL.mk, () => pin.position.clone().add(V(0, S.view === 'chart' ? 0.5 : 3.9, 0)), () => S.mode === 'wx' && S.mk && !(hid() && !S.at), 1); lbMk.d.setAttribute('data-ar-keep', '');
// Schnitt: wärmste und kälteste Stelle auf 500 hPa
{ let k = '', E = null; const ext = () => { const q = [S.cas, tq(), S.cn].join(); if (q !== k) { k = q; const L = anomRow(S.cas, tq(), S.cn); E = { w: L.reduce((a, b) => b.at5 > a.at5 ? b : a), c: L.reduce((a, b) => b.at5 < a.at5 ? b : a), t: L[Math.round(L.length * 0.08)] }; } return E; }, on = () => inW() && S.view === 'cut';
  label('Warm column', '', '#e8590c', () => V(X3(ext().w.x), 4.6 * YK, Z3(S.cn)), on, 1); label('Cold column', '', '#1d6fe0', () => V(X3(ext().c.x), 4.6 * YK, Z3(S.cn)), on, 1); label('Tropopause', '', COL.trop, () => V(X3(ext().t.x), ext().t.zt * YK, Z3(S.cn)), on, 2); }
// Wellen
const wv = () => S.mode === 'wave' && !hid(), wEnd = tr => { let b = null; const l = crest(tr); for (let a = 34; a <= 74; a += 1) { const z = BK.zWave(S, l, a, wph()); const u = BK.windW(S, l, a, wph())[0]; if (u < 0 && (!b || (tr ? z < b[0] : z > b[0]))) b = [z, a]; } return b ? b[1] : 0; };
const lbR = label('', '', '#e8590c', () => vPos(false, wEnd(false) || 58), () => wv() && S.A >= 20, 2), lbT = label('', '', '#1d6fe0', () => vPos(true, wEnd(true) || 48), () => wv() && S.A >= 20, 2); lbR.upd = () => { if (S.mode === 'wave') setLabel(lbR, wEnd(false) ? 'Closed high' : 'Ridge', 'warm air'); }; lbT.upd = () => { if (S.mode === 'wave') setLabel(lbT, wEnd(true) ? 'Closed low' : 'Trough', 'cold air'); }; label('North Pole', '', '#8796ab', () => V(...discP(0, 89.9)), wv, 4);
// Flug
const fl3 = () => S.mode === 'fly' && WXR() && !hid() && !!FT2, atP = (u, f) => { const q = BK.flightAt(FT2, u); return V(X3(q.x), f(q) * YK, Z3(q.n)); };
label('Tropopause', '', COL.trop, () => atP(0.86, q => q.zt), () => fl3() && S.view === 'route', 2); { const a = label('', '', COL.mk, () => atP(0, () => 0.6), () => fl3() && S.view !== 'air', 3), b = label('', '', COL.mk, () => atP(1, () => 0.6), () => fl3() && S.view !== 'air', 3); a.upd = () => { if (FT2) { setLabel(a, FT2.A.n, ''); setLabel(b, FT2.B.n, ''); } }; }
function updTexts() { for (const o of LB) if (o.upd) o.upd(); if (S.mk) setLabel(lbMk, placeN(), ''); }

/* ---------- Ansichten ---------- */
const MV = {
  wx: [['chart', 'Chart', 'Chart'], ['relief', '500 hPa surface', '500 hPa'], ['sky', '3D sky', 'Sky'], ['trop', 'Tropopause', 'Trop.'], ['cut', 'Section', 'Cut']],
  wave: [['tilt', 'Tilted', 'Tilted'], ['pole', 'From above', 'Above']],
  fly: [['air', 'At the aircraft', 'Aircraft'], ['route', 'Whole route', 'Route'], ['map', 'From above', 'Above']],
};
function buildViews() { const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode; seg.innerHTML = MV[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { const v = b.dataset.v; if (S.mode === 'wx' && v === 'cut') S.cn = cutN(); go(v); syncUi(); })); }
function camPose(id) {
  const asp = Math.max(0.45, camera.aspect), tn = Math.tan(camera.fov * DEG / 2), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k)) }), w = Math.max(1, 1.72 / asp);
  if (S.mode === 'wave') { if (id === 'pole') { const d = Math.max(90 / tn, 90 / (tn * asp)) * 1.02; return { t: V(0, 8, 0.4), p: V(0, d, 1.4) }; } return far(V(0, 6, 6), V(0, 176, 188), Math.max(1, 1.42 / asp)); }
  if (S.mode === 'fly') {
    if (!WXR()) return { t: V(0, 8, 0), p: V(0, 80, 160) }; plan(); if (id === 'air') { const q = BK.flightAt(FT2, S.u), c = V(X3(q.x), q.z / 1000 * YK, Z3(q.n)); return far(c.clone().add(V(0, -0.6, 0)), c.clone().add(V(-12, 6.5, 30)), Math.max(1, 1.3 / asp)); }
    const P = FT2.P, a = P[0], b = P[P.length - 1], c = V(X3((a.x + b.x) / 2), 5, Z3((a.n + b.n) / 2)), L = Math.hypot(a.x - b.x, a.n - b.n) / UK; if (id === 'map') { const d = Math.max(L * 0.62 / (tn * asp), 34 / tn); return { t: c, p: c.clone().add(V(0, d, 1)) }; } return far(c, c.clone().add(V(-L * 0.12, L * 0.62, L * 1.5)), Math.max(1, 1.45 / asp));
  }
  const f = focP(), z = f ? Z3(f.n) : 0, x = f ? X3(f.x) : 0, k = f ? f.k : 1;
  if (id === 'chart') { const d = Math.max(81 / tn, 101 / (tn * asp)) * 1.03 * k; return { t: V(x, 0, z + 0.4), p: V(x, d, z + 1) }; }
  if (id === 'cut') { const c = Z3(S.cn), m = f ? x : 0; return f ? far(V(m, 6, c), V(m - 6, 22, c + 92), Math.max(1, 1.5 / asp) * k) : far(V(0, 7, c), V(-8, 30, c + 176), Math.max(1, 1.5 / asp)); }
  if (id === 'relief') return f ? far(V(x, 14, z), V(x - 24, 98, z + 128), w * k) : far(V(2, 8, 8), V(-22, 132, 164), w * 1.08);
  if (id === 'trop') return f ? far(V(x, 9, z), V(x - 20, 62, z + 118), w * k) : far(V(2, 6, 8), V(-18, 96, 178), w * 1.06);
  return f ? far(V(x, 2, z), V(x - 14, 74, z + 128), w * k) : far(V(2, 0, 8), V(-14, 118, 172), w * 1.06);
}
let tw = null, liftT = 0, relT = 0, tropT = 0;
function go(id, instant) {
  if (!MV[S.mode].some(v => v[0] === id)) id = MV[S.mode][0][0]; S.view = id; const wa = S.mode === 'wave'; liftT = id === 'chart' ? 0 : 1; relT = id === 'relief' ? 1 : 0; tropT = id === 'trop' ? 1 : 0; const cs = WAVE.visible !== wa; WAVE.visible = wa; MAPG.visible = !wa; controls.minDistance = S.mode === 'fly' ? 8 : 14; flowKey = '';
  const c = camPose(id); if (instant || cs || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; S.lift = liftT; S.rel = relT; S.trop = tropT; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, l0: S.lift, r0: S.rel, q0: S.trop, s: performance.now(), d: 1500 };
  refresh(); if (LES) LES.refresh();
}
function settle() { if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; S.lift = liftT; S.rel = relT; S.trop = tropT; controls.update(); } refresh(); }

/* ---------- Alles neu ---------- */
let uiDirty = true, lastPanel = 0, booted = false;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function updAll() { placeMark(); if (S.mode === 'wave') { updBowl(); updMark(); updFlight(); PU.uDark.value = isDark() ? 1 : 0; return; } if (WXR()) S.t = clamp(S.t, 0, W0().end); fields(); drawPlate(); updRaum(); updFlight(); }
function refresh() { updAll(); const w = $('#wait'); w.hidden = S.mode === 'wave' || WXR() || LD[S.cas] === 0 && !w.textContent; if (!w.hidden && LD[S.cas] === 1) setOut('#wait', 'Loading the weather data …'); legend(); updTexts(); changed(); }
// Eine Wetterlage ist da: alles neu, der Schnitt braucht die Zentren
function onWx(key) { lesK = panKey = ''; if (key !== S.cas) { changed(); return; } gKey = inkKey = ink5Key = wallK = ftK = ''; if (S.view === 'cut' || S.foc) S.cn = cutN(); if (S.mode === 'fly' || S.view === 'cut') go(S.view, true); refresh(); syncUi(); }
function setMode(m, view) {
  if (S.mode !== m) { const k = { cas: S.cas, t: S.t, wt: S.wt, lift: S.lift, rel: S.rel, trop: S.trop }, wasW = S.mode === 'wave'; Object.assign(S, DEF, k, { mode: m }); if (m === 'wx') Object.assign(S, { mk: true, at: 'London', view: 'relief' }); if (m === 'wave') Object.assign(S, { n: 5, U: 15, A: 90, play: true }); if (m === 'fly') { const r = { west: 'gan-snn', omega: 'ber-mow', dipole: 'lon-hel', fog: 'par-vie', cut: 'lis-rom', flood: 'par-vie' }; S.route = r[S.cas]; S.u = 0.4; S.flow = 'jet'; S.t = Math.floor(S.t / 24) * 24 + 12; } void wasW; }
  loadWx(S.cas); buildViews(); go(view || (m === 'wx' ? 'relief' : MV[m][0][0])); syncUi();
}
function legend() {
  const el = $('#legend'); let h = ''; const rb = (a, g, b) => `<span class="rg">${a} <i class="rb" style="--g:linear-gradient(90deg,${g})"></i> ${b}</span>`, wind = KTC.map(q => '#' + q[1].getHexString()).join(), HT = '#294dad,#5ca3eb,#edf2ed,#fabd61,#e6663d';
  if (S.mode !== 'wave' && WXR() && S.flow !== 'off') h += rb('0', wind, (S.flow === 'sfc' ? 50 : 130) + ' kt'); if (S.mode === 'wave') h += rb('low', HT, 'high'); if (S.view === 'relief') h += S.col === 't' ? rb(mi(PU.uRg.value.x) + ' °C', HT, mi(PU.uRg.value.y) + ' °C') : rb('low', HT, 'high'); if (S.view === 'trop') h += rb('5 km', '#541284,#9e5cdb,#e6d6fa', '14 km'); if (S.view === 'cut') h += rb('colder', '#2a62d6,#f6f6f6,#d6402a', 'warmer');
  if (el._h !== h) { el._h = h; el.innerHTML = h; } el.hidden = !h;
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi2) => `<tr${mi2 ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`, w5 = (d, k) => k < 2 ? 'calm' : `${d3(Math.round(d / 10) * 10 % 360 || 360)}° / ${Math.round(k)} kt`, hm2 = h => hmin(h * 60);
function hud() {
  let t = '', h = '', c = '';
  if (!hid()) {
    if (S.mode === 'wx' && S.mk && WXR()) { const o = BK.at(S.cas, S.t, S.px, S.pn); t = placeN(); h = row('Weather', BK.WT[o.w]) + row('Surface', `${Math.round(o.p)} hPa, ${mi(o.T)} °C`) + row('Wind', w5(o.dd, o.ff), 0, 1) + row('500 hPa', `${fmt(o.z5)} m, ${mi(o.t5)} °C`) + row('FL300', w5(o.d3, o.f3), 0, 1) + row('Tropopause', o.zt.toFixed(1) + ' km', 0, 1); }
    else if (S.mode === 'wave') { const v = BK.phase(S.U, S.n); t = `${S.n} waves`; h = row('Length', fmt(Math.round(BK.waveL(S.n) / 100) * 100) + ' km') + row('Westerly wind', Math.round(S.U * BK.KTS) + ' kt') + row('The waves', Math.abs(v) < 0.8 ? 'stand still' : `${v > 0 ? 'east' : 'west'}, ${Math.round(Math.abs(v) * BK.KTS)} kt`); }
    else if (S.mode === 'fly' && FT2 && FNOW && WXR()) { const q = FNOW, st = q.z / 1000 > q.zt, al = Math.round(q.al), xw = Math.round(q.xw); t = `FL${S.fl}`; h = row('True altitude', fmt(Math.round(q.ft / 50) * 50) + ' ft') + row('Wind', w5(q.dir, q.kt)) + row(al < 0 ? 'Headwind' : 'Tailwind', Math.abs(al) + ' kt') + row('Crosswind', Math.abs(xw) < 3 ? 'none' : `${Math.abs(xw)} kt from ${xw > 0 ? 'left' : 'right'}`, 0, 1) + row('Outside air', `${mi(q.T)} °C`, 0, 1) + row('Here', inCb(q) ? 'CB likely' : st ? 'stratosphere' : 'troposphere', inCb(q) ? 'bad' : 'ok'); }
  }
  setOut('#hudT', t); setOut('#hudTab', h); setOut('#hudCap', c); $('#hud').classList.toggle('empty', !h);
}

/* ---------- Menü ---------- */
let panKey = '';
function drawPanels(now) {
  if (now - lastPanel < 250) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden, key = [S.mode, S.view, S.cas, WXR(), tq(), S.mk, Math.round(S.px), Math.round(S.pn), S.n, S.U, S.A, S.route, S.fl, S.u.toFixed(2), isDark(), hid(), vis('wx'), vis('wave'), vis('fly')].join(); if (key === panKey) return; panKey = key;
  if (vis('wx') && S.mode === 'wx' && WXR()) {
    const Z = BK.CASES[S.cas]; $('#dec').style.setProperty('--c', COL.mk); const D = BK.diary(S.cas, S.px, S.pn), o = BK.at(S.cas, tq(), S.px, S.pn); setOut('#dec', S.mk ? `<b class="h">${placeN()}</b><p>${BK.dateS(S.cas, tq())}: ${BK.WT[o.w].toLowerCase()}, ${mi(o.T)} °C, wind ${w5(o.dd, o.ff)}.</p><p>Pressure changes by ${D.dp.toFixed(0)} hPa from one day to the next. ${D.wet} of ${D.days} days with rain or snow.</p>` : `<b class="h">${Z.n}</b><p>${Z.d}</p>`);
    $('#metCv').hidden = !S.mk; if (S.mk) drawDiary($('#metCv'), S.cas, S.px, S.pn, { t: tq() }); drawHov($('#hovCv'), S.cas, tq()); const r = BK.runDays(S.cas, -60, 75); setOut('#hovT', `Longest: ${r < 1 ? 'less than one day' : Math.round(r) + ' days'}`);
  }
  if (vis('wave')) { const v = BK.phase(S.U, S.n), c = BK.closed(S), e = $('#wvBox'), st = Math.abs(v) < 0.8; e.style.setProperty('--c', st ? '#b3261e' : v > 0 ? '#1d6fe0' : '#7c3aed'); setOut('#wvBox', `<b>${st ? 'The waves stand still' : `The waves move ${v > 0 ? 'east' : 'west'} at ${Math.round(Math.abs(v) * BK.KTS)} kt`}</b>${st ? 'The weather below stays the same for days.' : v > 0 ? 'Ridges and troughs pass one after the other.' : 'The waves are so long that they swim faster than the wind carries them.'}${S.A && (c.ridge < 0 || c.trough < 0) ? ` The wind turns back in the ${c.ridge < 0 && c.trough < 0 ? 'ridges and troughs' : c.ridge < 0 ? 'ridges' : 'troughs'}: closed circles.` : ''}`); FIG.spd($('#spdCv')); }
  if (vis('fly') && S.mode === 'fly' && WXR()) { drawPro($('#proCv')); drawWeek($('#weekCv')); }
}

/* ---------- Bedienung ---------- */
const need = m => { if (S.mode !== m) setMode(m); };
const casH = Object.entries(BK.CASES).map(([k, s]) => `<button type="button" data-k="${k}">${s.n}<small>${s.s}</small></button>`).join('');
function setCas(k) { S.cas = k; S.t = BK.CASES[k].t0; S.foc = ''; S.play = false; if (S.mode === 'fly') { S.t = Math.floor(S.t / 24) * 24 + 12; } loadWx(k); if (S.view === 'cut') S.cn = cutN(); go(S.view); syncUi(); }
for (const [id, m] of [['#casPick', 'wx'], ['#casPick2', 'fly']]) { $(id).innerHTML = casH; $(id).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { need(m); setCas(b.dataset.k); } }); }
$('#rtPick').innerHTML = Object.entries(BK.ROUTES).map(([k, [a, b]]) => `<button type="button" data-k="${k}">${a} to ${b}</button>`).join(''); $('#rtPick').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { need('fly'); S.route = b.dataset.k; go(S.view); syncUi(); } });
const EXW = [['n:6|U:15|A:80', 'Moving train', '6 waves, 29 kt'], ['n:4|U:11|A:100', 'Standing wave', '4 waves, 21 kt'], ['n:4|U:11|A:220', 'Closed circles', 'High in the north, low in the south'], ['n:2|U:12|A:90', 'Swimming west', '2 waves, 23 kt']]; $('#wvPick').innerHTML = EXW.map(([k, a, b]) => `<button type="button" data-k="${k}">${a}<small>${b}</small></button>`).join(''); $('#wvPick').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { need('wave'); act(b.dataset.k + '|play:1'); } });
for (const [id, k] of [['#ctrBtn', 'ctr'], ['#jetBtn', 'jet'], ['#cloudBtn', 'cloud'], ['#idxBtn', 'idx']]) $(id).addEventListener('change', e => { need('wx'); S[k] = e.target.checked; if (k === 'cloud' && S.view !== 'sky' && S.view !== 'cut') go('sky'); if (k === 'jet' && S.jet && S.view !== 'relief') go('relief'); if (k === 'idx' && S.idx && (S.view === 'trop' || S.view === 'cut')) go('chart'); refresh(); syncUi(); });
for (const [id, k, v] of [['#flowSeg', 'flow'], ['#laySeg', 'lay', 'chart'], ['#colSeg', 'col', 'relief'], ['#trkSeg', 'trk']]) $$(id + ' [data-k]').forEach(b => b.addEventListener('click', () => { need('wx'); S[k] = b.dataset.k; if (v && S.view !== v) go(v); if (k === 'trk' && S.trk && (S.view === 'trop' || S.view === 'cut')) go('chart'); refresh(); syncUi(); }));
$$('#flSeg [data-k]').forEach(b => b.addEventListener('click', () => { need('fly'); S.fl = +b.dataset.k; go(S.view); syncUi(); }));
$('#cnSl').addEventListener('input', e => { need('wx'); S.cn = +e.target.value; S.foc = ''; if (S.view !== 'cut') go('cut'); else { const c = camPose('cut'), d = c.t.clone().sub(controls.target); camera.position.add(d); controls.target.add(d); } refresh(); syncUi(); });
for (const k of ['n', 'U', 'A']) $('#' + k + 'Sl').addEventListener('input', e => { need('wave'); S[k] = +e.target.value; refresh(); syncUi(); });
// Antippen der Zeichnungen: Tag, Index, Profil, Woche
const cvX = (e, c) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * c.width, (e.clientY - r.top) / r.height * c.height]; }, jump = t => { S.play = false; S.t = clamp(Math.round(t / 6) * 6, 0, W0().end); refresh(); syncUi(); };
$('#metCv').addEventListener('click', e => { if (!WXR()) return; need('wx'); const c = $('#metCv'), [x] = cvX(e, c); jump((x - 66) / (c.width - 80) * W0().end); }); $('#hovCv').addEventListener('click', e => { if (!WXR()) return; need('wx'); const c = $('#hovCv'), [, y] = cvX(e, c); jump(((y - 14) / (c.height - 58) * W0().n - 0.5) * W0().h); });
$('#proCv').addEventListener('click', e => { need('fly'); const c = $('#proCv'), [x] = cvX(e, c); S.play = false; S.u = clamp((x - 66) / (c.width - 76), 0, 1); follow(); refresh(); syncUi(); }); $('#weekCv').addEventListener('click', e => { if (!WXR()) return; need('fly'); const c = $('#weekCv'), L = BK.week(S.cas, S.route, S.fl), i = Math.floor((cvX(e, c)[0] - 74) / (c.width - 84) * L.length); if (L[i]) { S.play = false; S.t = L[i].t; follow(); refresh(); syncUi(); } });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
const barOn = () => !hid() && (S.mode === 'wave' || WXR()), WTM = 20;
const cap3 = () => S.mode === 'wx' ? BK.dayS(S.cas, S.t) + ' ' + String(BK.date(S.cas, S.t).getUTCHours()).padStart(2, '0') + 'Z' : S.mode === 'wave' ? 'Day ' + Math.floor(S.wt + 1) : `${Math.round(S.u * (FT2 ? FT2.nm : 0))} NM`;
function togglePlay() { if (!barOn()) return; if (!S.play) { if (S.mode === 'wx' && S.t >= W0().end - 0.5) S.t = 0; if (S.mode === 'fly' && S.u > 0.995) S.u = 0; } S.play = !S.play; refresh(); syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { if (!barOn()) return; if (S.mode === 'wx') S.t = 0; else if (S.mode === 'fly') { S.u = 0; follow(); } else S.wt = 0; S.play = true; refresh(); syncUi(); });
const tSl = $('#tSl'), slSet = () => { const m = S.mode; tSl.max = m === 'wx' ? (WXR() ? W0().end : 240) : m === 'wave' ? WTM : 1; tSl.step = m === 'wx' ? 3 : m === 'wave' ? 0.1 : 0.01; tSl.value = m === 'wx' ? S.t : m === 'wave' ? S.wt : S.u; }; tSl.addEventListener('input', () => { S.play = false; const v = +tSl.value; if (S.mode === 'wx') S.t = v; else if (S.mode === 'wave') S.wt = v; else { S.u = v; follow(); } refresh(); syncUi(); });
// Kamera mit dem Flugzeug mitnehmen
let folP = null; function follow() { if (S.mode !== 'fly' || S.view !== 'air' || !WXR()) { folP = null; return; } plan(); const q = BK.flightAt(FT2, S.u), p = V(X3(q.x), q.z / 1000 * YK - 0.6, Z3(q.n)); if (tw) { const d = p.clone().sub(tw.t1); tw.t1.add(d); tw.p1.add(d); } else { const d = p.clone().sub(folP || controls.target); if (d.length() > 0) { camera.position.add(d); controls.target.add(d); } } folP = p; }
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
// Antippen der Karte: Marke setzen
const RC = new T.Raycaster(); let dn = null;
function hitAt(cx, cy) {
  const r = cv.getBoundingClientRect(); RC.setFromCamera(new T.Vector2((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2), camera); const o = RC.ray.origin, d = RC.ray.direction; if (d.y > -0.02) return null; const t = -o.y / d.y;
  if (S.rel > 0.5 || S.trop > 0.5) for (let s = Math.max(0, (32 - o.y) / d.y); s < t; s += 0.4) { const p = o.clone().addScaledVector(d, s); if (Math.abs(p.x) < 100 && Math.abs(p.z) < 80 && p.y <= relAt(p.x * UK, -p.z * UK)) return p; } return o.clone().addScaledVector(d, t);
}
function tap(cx, cy) {
  if (hid() || S.mode !== 'wx' || !WXR()) return; const p = hitAt(cx, cy); if (!p) return; const x = p.x * UK, n = -p.z * UK; if (Math.abs(x) > BK.XW * 0.985 || Math.abs(n) > BK.NW * 0.98) return;
  let b = phone() ? 220 : 130, q = null; for (const c of BK.CITY) { const d = Math.hypot(c.x - x, c.y - n); if (d < b) { b = d; q = c; } } S.mk = true; S.at = q ? q.n : ''; S.px = q ? q.x : x; S.pn = q ? q.y : n; if (S.view === 'cut') { S.foc = ''; S.cn = S.pn; go('cut'); } refresh(); syncUi();
}
cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; if (tw) settle(); }, true);
cv.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6 || performance.now() - dn[2] > 600) return; dn = null; tap(e.clientX, e.clientY); });
function syncUi() {
  const pr = (id, v) => $$(id + ' [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v)));
  pr('#casPick', S.mode === 'wx' ? S.cas : ''); pr('#casPick2', S.mode === 'fly' ? S.cas : ''); pr('#rtPick', S.route); pr('#flSeg', S.fl); pr('#flowSeg', S.flow); pr('#laySeg', S.lay); pr('#colSeg', S.col); pr('#trkSeg', S.trk); pr('#wvPick', `n:${S.n}|U:${S.U}|A:${S.A}`); for (const [id, k] of [['#ctrBtn', 'ctr'], ['#jetBtn', 'jet'], ['#cloudBtn', 'cloud'], ['#idxBtn', 'idx']]) $(id).checked = S[k];
  $('#cnSl').value = S.cn; setOut('#cnOut', Math.round(BK.unproj(0, S.cn)[1]) + '° N'); for (const [k, t] of [['n', S.n], ['U', Math.round(S.U * BK.KTS) + ' kt'], ['A', `±${S.A} m`]]) { $('#' + k + 'Sl').value = S[k]; setOut('#' + k + 'Out', t); }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); stage.classList.toggle('five', S.mode === 'wx');
  setOut('#hint', S.mode === 'wx' ? 'Tap any place on the map. Drag to rotate, scroll or pinch to zoom.' : 'Drag to rotate, scroll or pinch to zoom.'); $('#timebar').hidden = !barOn(); slSet(); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); if (barOn()) setOut('#tOut', cap3()); if (LES) LES.refresh(); changed();
}
function buildInfo() { const sp = [['Usual place of a block', '50° to 70° N'], ['Lifetime of a block', '5 days to weeks'], ['Diameter of a cut-off low', '300 to 1000 km'], ['Lifetime of a cut-off low', 'days to over a week'], ['Best chart', '500 hPa'], ['Height of 500 hPa', 'about FL180'], ['Core of the high', 'warm'], ['Core of the cut-off low', 'cold']]; $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse ---------- */
let wasPh = phone();
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); volSize();
  if (booted && (Math.abs(a0 - camera.aspect) > 0.08 || wasPh !== phone())) { wasPh = phone(); go(S.view, true); } changed();
}
window.addEventListener('resize', resize);
const reTheme = () => { applyTheme(); inkKey = ink5Key = panKey = lesK = ''; refresh(); };
new MutationObserver(reTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', reTheme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, slow = 0;
function frame(now, dt) {
  clock.value = (clock.value + dt) % 1000;
  if (S.play && !hid() || S.play && S.mode === 'wave') {
    if (S.mode === 'wx' && WXR()) { S.t = Math.min(W0().end, S.t + dt * 5); if (S.t >= W0().end) { S.play = false; syncUi(); } updAll(); uiDirty = true; }
    else if (S.mode === 'wave') { S.wt += dt * 0.42; if (S.wt >= WTM) S.wt = 0; updAll(); uiDirty = true; }
    else if (S.mode === 'fly' && WXR()) { S.u = Math.min(1, S.u + dt / 28); follow(); if (S.u >= 1) { S.play = false; syncUi(); } updFlight(); uiDirty = true; }
  }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (S.lift !== liftT || S.rel !== relT || S.trop !== tropT) { S.lift = lerp(tw.l0, liftT, e); S.rel = lerp(tw.r0, relT, e); S.trop = lerp(tw.q0, tropT, e); drawPlate(); updRaum(); } if (u >= 1) { tw = null; S.lift = liftT; S.rel = relT; S.trop = tropT; updAll(); legend(); } camera.lookAt(controls.target); } else controls.update();
  if (S.mode === 'wave') { volQuad.visible = plinth.visible = false; stepFlow(S.play ? dt : 0); }
  else { stepFlow(dt); plinth.visible = true; const vol = S.lift > 0.03 && S.cloud && WXR() && S.rel < 0.5 && S.trop < 0.5; volQuad.visible = vol; if (S.lift > 0.03 && WXR()) drawFields(); if (S.mode === 'fly') updFlight(); if (vol) { VU.uSolo.value = (1 - S.rel * 2) * (1 - S.trop * 2); drawVol(); } }
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; updTexts(); hud(); if (barOn()) { setOut('#tOut', cap3()); if (document.activeElement !== tSl) slSet(); } if (LES && LES.current >= 0) lesAfter(); call(); }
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
  let k = null; if (!hid()) { if (S.mode === 'wave') k = { s: S.n + ' waves', b: (phone() ? 'It ' : 'The wave pattern ') + speedS(BK.phase(S.U, S.n)) }; else if (WXR() && S.view !== 'chart') k = { s: BK.dateS(S.cas, S.mode === 'fly' ? tq() : S.t), b: S.mode === 'fly' && FT2 ? `${FT2.A.n} to ${FT2.B.n}, ${hm2(FT2.h)} h` : BK.CASES[S.cas].n }; }
  const key = k ? k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on blue' : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; if (k) $('#hint').classList.add('gone');
}

/* ---------- Los ---------- */
loadWx(S.cas); buildLessons(); buildInfo(); applyTheme();
// Das kleine Bild während einer Lektionsfrage (Handy) nur im Reiter Lektionen, sonst bliebe es nach einem Wechsel klein
let wasQuiz = false;
function quizAway(n) { const c = document.body.classList, q = c.contains('rl-quiz'); if (n !== 'lessons') { if (q) { wasQuiz = true; c.remove('rl-quiz'); } } else if (wasQuiz) { wasQuiz = false; if (LES && LES.current >= 0) c.add('rl-quiz'); } }
Rahmen.init({ onTab: n => { quizAway(n); if (booted) { if (n !== 'practice' && S.quiz) { quizOff(); refresh(); } if (n === 'wx' && S.mode === 'wx' && !S.mk) { S.mk = true; S.at = 'London'; refresh(); } if (n === 'practice') newQuestion(); else if (n !== 'lessons' && n !== S.mode) setMode(n); } syncUi(); changed(); }, onLayout: resize });
S.halt = !!window.BLOCK_STOP; resize(); buildViews(); go('relief', true); syncUi(); showScore(); booted = true;
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
