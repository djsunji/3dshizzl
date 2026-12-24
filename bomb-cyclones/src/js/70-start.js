// Start: Marke, Beschriftungen, Ansichten, Antippen, Anzeigen, Bedienung, Grösse, Bildschleife.
const hid = () => !!S.quiz && !QZ.answered;
function placeMark() { if (S.at) { const q = BC.city(S.at); if (q) { S.px = q.x; S.pn = q.y; } else S.at = ''; } }
const llS = (x, n) => { const q = BC.unproj(x, n); return `${Math.abs(Math.round(q[1]))}° N ${String(Math.abs(Math.round(q[0]))).padStart(3, '0')}° ${q[0] < 0 ? 'W' : 'E'}`; }, placeN = () => S.at || llS(S.px, S.pn);

/* ---------- Beschriftungen ---------- */
const open = () => !hid() && ready() && !!NOW, atI = (x, n, z) => V(X3(BC.IX[0] + x), z * YK * S.lift, Z3(BC.IX[1] + n)), deep = () => S.mode === 'deep' && !hid();
const lbMk = label('', '', COL.mk, () => pin.position.clone().add(V(0, S.view === 'map' ? 0.8 : 2.9 * pin.scale.y, 0)), () => S.mode === 'wx' && S.mk && !(hid() && !S.at), 1); lbMk.d.setAttribute('data-ar-keep', ''); const keep = (...L) => L.forEach(o => o.d.setAttribute('data-ar-keep', ''));
const lbSt = label('', '', COL.L, () => V(X3(NOW.x), S.view === 'aloft' ? relAt(NOW.x, NOW.n) + 0.6 : S.view === 'cut' ? 0.4 : 10.5 * YK, Z3(NOW.n)), () => open() && (S.mode === 'wx' && S.view !== 'map' || S.mode === 'fly' && S.view !== 'air' || S.mode === 'port' && S.view === 'map'), 2); lbSt.upd = () => { if (S.mode !== 'deep' && open()) setLabel(lbSt, S.view === 'aloft' ? 'Storm below' : 'Low', Math.round(NOW.p) + ' hPa'); };
keep(lbSt);
// Schnitt: tiefste Stelle der Tropopause und stärkster Wind
{ let k = '', E = null; const ext = () => { if (wallK !== k || !E) { k = wallK; const t = tq(), m = tropMin(t); E = { z: m[0], r: m[1], v: 0 }; for (let r = -950; r <= 950; r += 50) for (let z = 5; z < 12.5; z += 0.5) { const v = secAt('sw', t, r, z); if (v > E.v) Object.assign(E, { v, jr: r, jz: z }); } } return E; }, on = () => S.mode === 'wx' && open() && S.view === 'cut' && !tw, P = (r, z) => V(X3(NOW.x + r), z * YK * S.lift, Z3(NOW.n)); const a = label('Tropopause', '', '#d97706', () => P(ext().r, ext().z), on, 1), b = label('', '', C.violet, () => P(ext().jr, ext().jz + 0.6), on, 2); keep(a, b); a.upd = () => { if (on()) { setLabel(a, 'Tropopause', `down to ${fmt(Math.round(ext().z * 3.28084) * 1000)} ft`); setLabel(b, 'Jet stream', Math.round(ext().v) + ' kt'); } }; }
// Lehrbild: Luftströme und Fronten
for (const [k, i] of [['wcb', 0.42], ['ccb', 0.30], ['dry', 0.22], ['stj', 0.55], ['jet', 0.38]]) { const m = BLT.children.find(q => q.userData.k === k), L = m.userData.L, p = L[Math.round(i * (L.length - 1))]; label(BC.BELT[k].n, '', BC.BELT[k].c, () => p.clone().add(V(0, 0.7, 0)), () => deep() && S.view !== 'map' && m.visible && BC.beltOn(k, S.g) > 0.5 && !(S.view === 'sting' && k === 'jet'), k === 'stj' ? 1 : 3); }
const frP = (k, u) => { const L = BC.fronts(W0().g)[k], p = L[Math.round(u * (L.length - 1))]; return atI(p[0], p[1], 0.8); };
label('Cold front', '', '#2b6df2', () => frP('cf', 0.62), () => deep() && S.view !== 'sting', 4); label('Warm front', '', '#e5383b', () => frP('wf', 0.72), () => deep() && S.view !== 'sting', 4); label('Bent-back front', '', '#e5383b', () => frP('wf', 0.10), () => deep() && S.view !== 'map' && S.g > 1.7, 5);
// Flugplatz und Flug
const lbA = label('', '', COL.mk, () => FLD.position.clone().add(V(0, 1.0, 0)), () => S.mode === 'port' && open0(), 1); keep(lbA); lbA.upd = () => { if (S.mode === 'port') setLabel(lbA, S.apt, ''); }; const open0 = () => !hid() && ready();
const fl3 = () => S.mode === 'fly' && WXR() && !hid() && !!FT2 && S.view !== 'air', atP = u => { const q = BC.flightAt(FT2, u); return V(X3(q.x), FY0 + 0.3, Z3(q.n)); };
{ const a = label('', '', COL.mk, () => atP(0), fl3, 1), b = label('', '', COL.mk, () => atP(1), fl3, 1); keep(a, b); a.upd = () => { if (FT2 && S.mode === 'fly') { setLabel(a, FT2.A.n, ''); setLabel(b, FT2.B.n, ''); } }; }
function updTexts() { for (const o of LB) if (o.upd) o.upd(); if (S.mk) setLabel(lbMk, placeN(), ''); }

/* ---------- Ansichten ---------- */
const MV = {
  wx: [['map', 'Chart', 'Chart'], ['sky', '3D sky', 'Sky'], ['eye', 'At the storm', 'Storm'], ['cut', 'Section', 'Cut'], ['aloft', 'Jet stream', 'Jet']],
  deep: [['storm', 'Whole storm', 'Storm'], ['sting', 'Close to the centre', 'Close'], ['map', 'From above', 'Above']],
  port: [['field', 'At the airport', 'Airport'], ['map', 'From above', 'Above']],
  fly: [['air', 'At the aircraft', 'Aircraft'], ['route', 'Whole route', 'Route'], ['map', 'From above', 'Above']],
};
const TAB0 = { wx: 'sky', deep: 'storm', port: 'field', fly: 'route' };
function buildViews() { const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode; seg.innerHTML = MV[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); })); }
// Zentrum des Sturms im Bild; gibt es zur gewählten Zeit keinen, dann die Mitte der Karte
const stP = () => { const o = ready() ? cur() : null; return o ? V(X3(o.x), 0, Z3(o.n)) : V(0, 0, 0); };
function camPose(id) {
  const asp = Math.max(0.45, camera.aspect), tn = Math.tan(camera.fov * DEG / 2), far = (t, d, k) => ({ t, p: t.clone().add(d.clone().multiplyScalar(k)) }), c = stP(), top = (t, hw, hh) => ({ t, p: t.clone().add(V(0, Math.max(hh / tn, hw / (tn * asp)) * 1.03, 0.4)) }), wide = Math.max(1, 1.45 / asp);
  if (S.mode === 'fly') {
    if (!WXR()) return far(V(0, 0, 0), V(-6, 90, 130), 1); plan(); const P = FT2.P; if (id === 'air') { const q = FNOW; return far(V(X3(q.x), FY0 - 0.2, Z3(q.n)), V(-4.6, 2.9, 11), wide); }
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of P) { x0 = Math.min(x0, X3(p.x)); x1 = Math.max(x1, X3(p.x)); z0 = Math.min(z0, Z3(p.n)); z1 = Math.max(z1, Z3(p.n)); } const m = V((x0 + x1) / 2, 1.5, (z0 + z1) / 2), L = Math.max(46, x1 - x0, (z1 - z0) * 1.5); return id === 'map' ? top(m, L * 0.62, Math.max(20, (z1 - z0) * 0.7 + 6)) : far(m, V(-L * 0.07, L * 0.90, L * 0.82), wide);
  }
  if (S.mode === 'port') { const A = BC.city(S.apt), p = V(X3(A.x), 0, Z3(A.y)); return id === 'map' ? top(p, 42, 27) : far(p.setY(1), V(-7, 21, 34), wide); }
  if (S.mode === 'deep') return id === 'map' ? top(c, 40, 34) : id === 'sting' ? far(c.clone().add(V(-3, 0.8, 4)), V(-7, 17, 27), Math.max(1, 1.2 / asp)) : far(c.clone().add(V(0, 0, 3)), V(-11, 46, 58), wide);
  if (id === 'map') return top(V(0, 0, 0), HX, HZ); if (id === 'eye') return far(c.setY(1), V(-8, 32, 44), wide); if (id === 'cut') return far(c.setY(4.2), V(-2, 11, 46), wide);
  if (id === 'aloft') return far(V(0, 7, 4), V(-14, 124, 134), Math.max(1, 1.72 / asp)); return far(V(lerp(0, c.x, 0.7), 0, lerp(3, c.z, 0.6)), V(-10, 88, 92), wide);
}
let tw = null, liftT = 1, relT = 0, folP = null;
const follows = () => (S.mode === 'wx' && (S.view === 'eye' || S.view === 'cut')) || (S.mode === 'fly' && S.view === 'air') || S.mode === 'deep', folT = () => S.mode === 'fly' ? PLG.position.clone() : stP();
function follow() { if (!follows() || !ready()) { folP = null; return; } const p = folT(); if (folP) { const d = p.clone().sub(folP); if (d.lengthSq() > 0) { if (tw) { tw.t1.add(d); tw.p1.add(d); } else { camera.position.add(d); controls.target.add(d); } } } folP = p; }
function go(id, instant) {
  if (!MV[S.mode].some(v => v[0] === id)) id = MV[S.mode][0][0]; S.view = id; liftT = id === 'cut' ? CUTL : id === 'map' && S.mode === 'wx' ? 0 : 1; relT = id === 'aloft' ? 1 : 0; controls.minDistance = id === 'air' ? 3 : 8; flowKey = ''; if (S.mode === 'fly' && WXR()) updFlight();
  const c = camPose(id); folP = null; if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; S.lift = liftT; S.rel = relT; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, l0: S.lift, r0: S.rel, s: performance.now(), d: 1500 };
  refresh(); follow(); if (LES) LES.refresh();
}
function settle() { if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; S.lift = liftT; S.rel = relT; controls.update(); } refresh(); }

/* ---------- Alles neu ---------- */
let uiDirty = true, lastPanel = 0, booted = false;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function updAll() { placeMark(); if (WXR()) { if (S.mode === 'wx') S.t = clamp(S.t, W0().a0, W0().a1); else S.t = clamp(S.t, 0, real() ? W0().end : 99); if (S.mode === 'fly') plan(); fields(); } drawPlate(); updRaum(); updFlight(); }
function refresh() { updAll(); const w = $('#wait'); w.hidden = ready() || LD[S.cas] === 0 && !w.textContent; if (!w.hidden && LD[S.cas] === 1) setOut('#wait', 'Loading the weather data …'); legend(); updTexts(); changed(); }
function onWx(key) { lesK = panKey = ''; if (key !== S.cas) { changed(); return; } gKey = inkKey = ink5Key = wallK = ftK = ''; go(S.view, S.mode === 'fly' || !booted); syncUi(); }
function setMode(m, view) {
  if (S.mode !== m) { const k = { cas: S.cas, t: S.t, lift: S.lift, rel: S.rel }; Object.assign(S, DEF, k, { mode: m }); if (m === 'wx') { S.t = BC.CASES[S.cas].t0; Object.assign(S, { mk: true, at: AT0[S.cas] }); } if (m === 'port') { S.apt = BC.APT0[S.cas]; S.t = PT0[S.apt]; S.age = 3; } if (m === 'fly') { S.route = BC.ROUTE0[S.cas]; S.dep = BC.DEP0[S.cas]; S.u = 0.4; } }
  if (real()) loadWx(S.cas); placeMark(); buildViews(); go(view || TAB0[m]); syncUi();
}
const AT0 = { gra: 'New York', lot: 'Paris', bra: 'Lerwick', eun: 'London' }, PT0 = { 'New York': 39, Boston: 42, Halifax: 45, Paris: 30, Stuttgart: 36, Zurich: 36, Reykjavik: 57, Stornoway: 48, Bergen: 54, London: 36, Amsterdam: 42, Shannon: 33 };
const HEATG = '#293a8c,#268ac7,#6bc799,#fad65c,#f07333,#bf1438', LAYS = { t8: ['−24', HEATG, '+14 °C'], gu: ['20', HEATG, '85 kt'], rh: ['very dry', '#faa821,#ffe68c', 'dry'], ct: ['moderate', '#ffcc38,#cc0d4d', 'severe'] };
function legend() {
  const el = $('#legend'); let h = ''; const rb = (a, g, b) => `<span class="rg">${a} <i class="rb" style="--g:linear-gradient(90deg,${g})"></i> ${b}</span>`, wind = KTC.map(q => '#' + q[1].getHexString()).join();
  if (WXR()) {
    if (S.flow !== 'off' && S.view !== 'cut') h += rb('0', wind, (S.flow === 'sfc' ? 90 : 190) + ' kt'); if (S.lay && S.view !== 'aloft' && S.view !== 'cut' && !hid()) h += S.lay === 'fa' ? rb('falls', '#d40d29,#ffdba0,#ffffff,#b3dbff,#0f38b8', 'rises') : rb(...LAYS[S.lay]);
    if (S.view === 'aloft') h += rb('40', '#e6edf2,#9eccee,#9e73db,#e63885,#ffc740', '170 kt'); if (S.view === 'cut') h += rb('30', WCOL.map(q => `rgb(${q[1]})`).join(), '190 kt');
  } if (el._h !== h) { el._h = h; el.innerHTML = h; } el.hidden = !h;
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi2) => `<tr${mi2 ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`, w5 = (d, k) => k < 2 ? 'calm' : `${d3(Math.round(d / 10) * 10 % 360 || 360)}° / ${Math.round(k)} kt`, tend = v => (v > 0.05 ? '+' : v < -0.05 ? '−' : '') + Math.abs(v).toFixed(1) + ' hPa';
function hud() {
  let t = '', h = '';
  if (!hid() && ready()) {
    if (S.mode === 'wx') { const o = NOW; if (S.mk && (S.view === 'map' || S.view === 'sky')) { const m = BC.at(S.cas, S.t, S.px, S.pn); t = placeN(); h = row('Pressure', `${Math.round(m.p)} hPa`) + row('In 3 h', tend(m.fa), m.fa < -6 ? 'bad' : 'ok') + row('Wind', w5(m.dd, m.ff)) + row('Gusts', Math.round(m.g) + ' kt') + row('Air', mi(m.t2) + ' °C', 0, 1); }
      else if (o) { const b = BC.berg(S.cas, S.t); t = BC.CASES[S.cas].n; h = row('Pressure', `${Math.round(o.p)} hPa`) + (b.h > 23.9 ? row('In 24 h', tend(-b.dp).replace(/\.\d/, '')) + row('Bergeron', b.b > 0 ? b.b.toFixed(1) : 'filling', b.b >= 1 ? 'bad' : 'ok') : row('In 24 h', 'too young')) + row('Gusts', Math.round(o.g) + ' kt') + row('Moves', Math.round(o.spd) + ' kt', 0, 1); } }
    else if (S.mode === 'deep') { const p = NOW.p; t = BC.STG[Math.round(S.g)][0]; h = row('Pressure', Math.round(p) + ' hPa') + row('Time', 'about ' + Math.round(S.g * 9 / 3) * 3 + ' h'); }
    else if (S.mode === 'port') { const q = BC.port(S.apt, S.t); t = S.apt; h = row('Wind', w5(q.dd, q.ff)) + row('Gusts', Math.round(q.g) + ' kt') + row('Runway ' + q.best.n, `cross ${Math.round(q.best.x)} kt`, q.best.x > BC.XWL ? 'bad' : 'ok') + row('In 3 h', tend(q.fa), q.fa < -6 ? 'bad' : 'ok'); }
    else if (FT2 && FNOW) { const q = FNOW, al = Math.round(q.al); t = 'FL340'; h = row('Wind', w5(q.dir, q.kt)) + row(al < 0 ? 'Headwind' : 'Tailwind', Math.abs(al) + ' kt') + row('Ground speed', Math.round(q.gs) + ' kt') + row('Turbulence', q.ct > BC.CTS ? 'severe likely' : q.ct > BC.CTM ? 'moderate' : 'light or none', q.ct > BC.CTM ? 'bad' : 'ok'); }
  }
  setOut('#hudT', t); setOut('#hudTab', h); $('#hud').classList.toggle('empty', !h);
}

/* ---------- Menü ---------- */
let panKey = '';
function drawPanels(now) {
  if (now - lastPanel < 250) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden, key = [S.mode, S.view, S.cas, WXR(), S.t.toFixed(1), S.mk, Math.round(S.px), Math.round(S.pn), S.g, S.lat, S.p0, S.p1, S.apt, S.age, S.route, S.dep, S.dev, S.u.toFixed(2), isDark(), hid(), vis('wx'), vis('deep'), vis('port'), vis('fly')].join(); if (key === panKey) return; panKey = key;
  if (vis('wx') && S.mode === 'wx' && WXR()) {
    const Z = BC.CASES[S.cas], b = BC.berg(S.cas, S.t), full = b && b.h > 23.9; $('#dec').style.setProperty('--c', full && b.b >= 1 ? KCOL.bomb : full && b.b > 0 ? KCOL.deep : '#8796ab'); setOut('#dec', `<b class="h">${Z.n}</b><p>${Z.d}</p>`); setOut('#berg', !full ? '<b>Too young</b>The storm has not been on the chart for 24 hours yet.' : `<b>${b.b >= 1 ? 'Bomb: ' + b.b.toFixed(1) + ' bergerons' : b.b > 0 ? 'Not a bomb: ' + b.b.toFixed(1) + ' bergeron' : 'The low is filling'}</b>${b.b > 0 ? `${Math.round(b.dp)} hPa in the last 24 hours. Needed at ${Math.round(b.lat)}° N: ${Math.round(b.thr)} hPa.` : 'The pressure in the centre is higher than 24 hours ago.'}`); $('#berg').style.setProperty('--c', full && b.b >= 1 ? '#d3263f' : '#5a6b80'); drawLife($('#lifCv'), S.cas, S.t);
    $('#diaBox').hidden = !S.mk; if (S.mk) { setOut('#diaT', placeN()); drawDiary($('#diaCv'), S.cas, S.px, S.pn, S.t); }
  }
  if (vis('deep') && S.mode === 'deep') { const k = Math.round(S.g); setOut('#stgT', `<b class="h">${BC.STG[k][0]}</b><p>${BC.STG[k][1]}</p>`); const dp = S.p0 - S.p1, b = BC.bergOf(dp, S.lat), e = $('#calBox'); e.style.setProperty('--c', b >= 1 ? '#d3263f' : '#1d6fe0'); setOut('#calBox', `<b>${b >= 1 ? 'Bomb: ' : 'Not a bomb: '}${b < 0 ? '0.0' : b.toFixed(1)} bergeron${b >= 1.05 ? 's' : ''}</b>${dp} hPa ÷ (24 × sin ${S.lat}° ÷ sin 60°) = ${dp} ÷ ${BC.thr(S.lat).toFixed(1)}`); drawThr($('#thrCv'), true); }
  if (vis('port') && S.mode === 'port' && WXR()) { const q = BC.port(S.apt, S.t), e = $('#portBox'), a = BC.altErr(S.apt, S.t, S.age); e.style.setProperty('--c', STC[q.st]); setOut('#portBox', `<b>${BC.PST[q.st]}</b>${{ closed: `Gusts of ${Math.round(q.g)} kt. Above 60 kt no loading, no refuelling, no work on steps.`, snow: `Visibility about ${q.vis} m in snow.`, cross: `${Math.round(q.best.x)} kt across the best runway with gusts.`, care: 'Strong gusts or poor visibility. Check the limits before you start the approach.', ok: 'Wind and visibility are within the limits of this model.' }[q.st]}`); setOut('#metT', BC.PORTS[S.apt].ic + ' ' + BC.metar(q)); drawPort($('#tmlCv')); setOut('#altBox', `<b>${Math.abs(a.ft) < 30 ? 'Hardly any error' : a.ft > 0 ? `${fmt(Math.round(a.ft / 10) * 10)} ft too low` : `${fmt(Math.round(-a.ft / 10) * 10)} ft too high`}</b>${S.age ? `QNH then ${Math.floor(a.old)}, now ${Math.floor(a.now)} hPa.` : 'You use the current QNH.'}`); $('#altBox').style.setProperty('--c', a.ft > 100 ? '#d3263f' : a.ft < -100 ? '#c2790a' : '#1d9d55'); drawAlt($('#altCv')); }
  if (vis('fly') && S.mode === 'fly' && WXR()) { plan(); drawPro($('#proCv')); drawDev($('#devCv')); const F = FT2, D = BC.flight(S.cas, S.route, S.dep, 0), e = $('#flyBox'), dt = Math.round((F.h - D.h) * 60); e.style.setProperty('--c', F.sv > 40 ? '#d3263f' : F.md > 40 ? '#c2790a' : '#1d9d55'); setOut('#flyBox', `<b>${hmin(F.h)} h, ${F.wc < 0 ? 'headwind' : 'tailwind'} ${Math.abs(Math.round(F.wc))} kt</b>${S.dev ? `${Math.abs(dt)} min ${dt < 0 ? 'faster' : 'slower'} than direct, although it is ${fmt(F.nm - D.nm)} NM longer. ` : `${fmt(F.nm)} NM on the shortest line. `}${F.md > 5 ? `${Math.round(F.md)} NM with risk of clear-air turbulence${F.sv > 5 ? `, ${Math.round(F.sv)} NM of it severe` : ''}.` : 'Hardly any clear-air turbulence.'}`.replace('although it is', dt < 0 ? 'although it is' : 'and')); }
}

/* ---------- Bedienung ---------- */
const need = m => { if (S.mode !== m) setMode(m); };
const casH = Object.entries(BC.CASES).map(([k, s]) => `<button type="button" data-k="${k}">${s.n}<small>${s.s}</small></button>`).join('');
function setCas(k) { S.cas = k; S.play = false; if (S.mode === 'fly') { S.route = BC.ROUTE0[k]; S.dep = BC.DEP0[k]; S.dev = 0; S.u = 0.4; } else { S.t = BC.CASES[k].t0; S.at = AT0[k]; S.mk = true; } loadWx(k); go(S.view); syncUi(); }
for (const [id, m] of [['#casPick', 'wx'], ['#casPick2', 'fly']]) { $(id).innerHTML = casH; $(id).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { need(m); setCas(b.dataset.k); } }); }
const pickOf = (id, html, m, f) => { $(id).innerHTML = html; $(id).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { need(m); f(b.dataset.k); refresh(); syncUi(); } }); };
pickOf('#rtPick', Object.entries(BC.ROUTES).map(([k, [a, b]]) => `<button type="button" data-k="${k}">${a} to ${b}</button>`).join(''), 'fly', k => { S.route = k; S.dev = 0; go(S.view); });
pickOf('#aptPick', Object.entries(BC.PORTS).map(([k, p]) => `<button type="button" data-k="${k}">${k}<small>${BC.CASES[p.cas].s.replace(/.* /, '')}</small></button>`).join(''), 'port', k => act(`apt:${k}|h:${PT0[k]}`));
const EXE = [['lat:31|p0:1004|p1:955', 'January 2018', '49 hPa at 31° N'], ['lat:47|p0:998|p1:971', 'Lothar', '27 hPa at 47° N'], ['lat:60|p0:1005|p1:981', '60° north', '24 hPa'], ['lat:60|p0:1005|p1:985', 'Not quite', '20 hPa at 60° N']];
pickOf('#exPick', EXE.map(([k, a, b]) => `<button type="button" data-k="${k}">${a}<small>${b}</small></button>`).join(''), 'deep', k => act(k));
$('#beltPick').innerHTML = Object.entries(BC.BELT).map(([k, b]) => `<button type="button" data-k="${k}" style="--c:${b.c}">${b.n}</button>`).join(''); $('#beltPick').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; need('deep'); const k = b.dataset.k; S[k] = !S[k]; if (S.view === 'map') go('storm'); refresh(); syncUi(); });
for (const [id, k, m] of [['#cloudBtn', 'cloud', 'wx'], ['#isoBtn', 'iso', 'wx'], ['#trkBtn', 'trk', 'wx']]) $(id).addEventListener('change', e => { need(m); S[k] = e.target.checked; if (k === 'cloud' && (S.view === 'map' || S.view === 'aloft')) go('sky'); refresh(); syncUi(); });
for (const [id, k, m] of [['#flowSeg', 'flow', 'wx'], ['#laySeg', 'lay', 'wx']]) $$(id + ' [data-k]').forEach(b => b.addEventListener('click', () => { need(m); S[k] = b.dataset.k; if (k === 'lay' && S.lay && (S.view === 'aloft' || S.view === 'cut' || S.view === 'eye' || S.view === 'sky')) go('map'); if (k === 'flow' && S.view === 'cut') go('sky'); refresh(); syncUi(); }));
for (const [k, m] of [['g', 'deep'], ['lat', 'deep'], ['p0', 'deep'], ['p1', 'deep'], ['age', 'port'], ['dev', 'fly'], ['dep', 'fly']]) $('#' + k + 'Sl').addEventListener('input', e => { need(m); const v = +e.target.value; S.play = false; S[k] = v; refresh(); follow(); syncUi(); });
// Antippen der Zeichnungen: Zeit wählen
const cvU = (e, c, a, b) => { const r = c.getBoundingClientRect(); return clamp(((e.clientX - r.left) / r.width * c.width - a) / (c.width - a - b), 0, 1); }, jump = t => { S.play = false; S.t = clamp(Math.round(t), 0, W0().end); refresh(); follow(); syncUi(); };
$('#lifCv').addEventListener('click', e => { if (WXR()) { need('wx'); jump(cvU(e, $('#lifCv'), 78, 14) * W0().end); } }); $('#diaCv').addEventListener('click', e => { if (WXR()) { need('wx'); jump(cvU(e, $('#diaCv'), 70, 62) * W0().end); } });
$('#tmlCv').addEventListener('click', e => { if (WXR()) { need('port'); jump(cvU(e, $('#tmlCv'), 62, 74) * W0().end); } }); $('#proCv').addEventListener('click', e => { need('fly'); S.play = false; S.u = cvU(e, $('#proCv'), 78, 12); refresh(); follow(); syncUi(); });
$('#devCv').addEventListener('click', e => { need('fly'); const o = BC.DEVS[Math.min(8, Math.floor(cvU(e, $('#devCv'), 14, 14) * 9))]; S.dev = o; go(S.view); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
const barOn = () => !hid() && ready();
// Zeitleiste je Reiter: [Feld, Anfang, Ende, Schritt, Sekunden für alles]
const BAR = () => ({ wx: ['t', WXR() ? W0().a0 : 0, WXR() ? W0().a1 : 72, 1, 20], deep: ['g', 0, 4, 0.05, 18], port: ['t', 0, WXR() ? W0().end : 72, 1, 22], fly: ['u', 0, 1, 0.005, 24] })[S.mode], clk = t => BC.dayS(S.cas, t) + ' ' + String(BC.date(S.cas, t).getUTCHours()).padStart(2, '0') + 'Z';
const cap3 = () => S.mode === 'deep' ? `Step ${Math.round(S.g) + 1}` : S.mode === 'fly' ? `${hmin(FNOW ? FNOW.h : 0)} h` : clk(S.t);
function togglePlay() { if (!barOn()) return; const [k, a, b] = BAR(); if (!S.play && S[k] >= b - (b - a) * 0.004) S[k] = a; S.play = !S.play; refresh(); syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { if (!barOn()) return; const [k, a] = BAR(); S[k] = a; S.play = true; refresh(); follow(); syncUi(); });
const tSl = $('#tSl'), slSet = () => { const [k, a, b, st] = BAR(); tSl.min = a; tSl.max = b; tSl.step = st; tSl.value = S[k]; }; tSl.addEventListener('input', () => { S.play = false; const v = +tSl.value; S[BAR()[0]] = v; refresh(); follow(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const RC = new T.Raycaster(); let dn = null;
function hitAt(cx, cy) {
  const r = cv.getBoundingClientRect(); RC.setFromCamera(new T.Vector2((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2), camera); const o = RC.ray.origin, d = RC.ray.direction; if (d.y > -0.02) return null; const t = -o.y / d.y;
  if (S.rel > 0.5) for (let s = Math.max(0, (26 - o.y) / d.y); s < t; s += 0.3) { const p = o.clone().addScaledVector(d, s); if (Math.abs(p.x) < HX && Math.abs(p.z) < HZ && p.y <= relAt(p.x * UK, -p.z * UK)) return p; } return o.clone().addScaledVector(d, t);
}
function tap(cx, cy) {
  if (hid() || S.mode !== 'wx' || !WXR() || S.view === 'cut') return; const p = hitAt(cx, cy); if (!p) return; const x = p.x * UK, n = -p.z * UK; if (Math.abs(x) > BC.XW * 0.985 || Math.abs(n) > BC.NW * 0.98) return;
  let b = (phone() ? 230 : 130) * (S.view === 'eye' ? 0.5 : 1), q = null; for (const c of BC.CITY) { const d = Math.hypot(c.x - x, c.y - n); if (d < b) { b = d; q = c; } } S.mk = true; S.at = q ? q.n : ''; S.px = q ? q.x : x; S.pn = q ? q.y : n; refresh(); syncUi();
}
cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; if (tw) settle(); }, true);
cv.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6 || performance.now() - dn[2] > 600) return; dn = null; tap(e.clientX, e.clientY); });
function syncUi() {
  const pr = (id, v) => $$(id + ' [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v)));
  pr('#casPick', S.mode === 'wx' ? S.cas : ''); pr('#casPick2', S.mode === 'fly' ? S.cas : ''); pr('#rtPick', S.route); pr('#flowSeg', S.flow); pr('#laySeg', S.lay); pr('#aptPick', S.apt); pr('#exPick', `lat:${S.lat}|p0:${S.p0}|p1:${S.p1}`); $$('#beltPick [data-k]').forEach(b => b.setAttribute('aria-pressed', S[b.dataset.k])); for (const [id, k] of [['#cloudBtn', 'cloud'], ['#isoBtn', 'iso'], ['#trkBtn', 'trk']]) $(id).checked = S[k];
  for (const [k, t] of [['g', BC.STG[Math.round(S.g)][0]], ['lat', S.lat + '° N'], ['p0', S.p0 + ' hPa'], ['p1', S.p1 + ' hPa'], ['age', S.age ? `${S.age} h ago` : 'just now'], ['dep', WXR() && S.mode === 'fly' ? BC.dateS(S.cas, S.dep) : ''], ['dev', S.dev ? `${Math.abs(S.dev)} NM ${S.dev > 0 ? 'right' : 'left'}` : 'direct']]) { $('#' + k + 'Sl').value = S[k]; setOut('#' + k + 'Out', t); }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); stage.classList.toggle('five', S.mode === 'wx');
  setOut('#hint', S.mode === 'wx' ? 'Tap any place on the map. Drag to rotate, scroll or pinch to zoom.' : 'Drag to rotate, scroll or pinch to zoom.'); $('#timebar').hidden = !barOn(); $('#timebar').classList.toggle('wide5', S.mode === 'wx'); $('#camSeg').classList.toggle('five5', S.mode === 'wx'); slSet(); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); if (barOn()) setOut('#tOut', cap3()); if (LES) LES.refresh(); changed();
}
function buildInfo() { const sp = [['Threshold at 60° latitude', '24 hPa in 24 h'], ['Per year, northern hemisphere', 'about 45'], ['Season', 'mainly October to March'], ['Where', 'western Atlantic and Pacific'], ['Deepest known, North Atlantic', 'about 914 hPa'], ['Sting jet', 'a few hours, under 100 km wide']]; $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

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
  clock.value = (clock.value + dt) % 1000; PU.uTime.value = clock.value;
  if (S.play && barOn()) { const [k, a, b, , sec] = BAR(); S[k] = Math.min(b, S[k] + dt * (b - a) / sec); if (S[k] >= b) { S.play = false; syncUi(); } updAll(); follow(); uiDirty = true; }
  
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (S.lift !== liftT || S.rel !== relT ) { S.lift = lerp(tw.l0, liftT, e); S.rel = lerp(tw.r0, relT, e); drawPlate(); updRaum(); } if (u >= 1) { tw = null; S.lift = liftT; S.rel = relT; updAll(); legend(); } camera.lookAt(controls.target); } else controls.update();
  stepFlow(dt); const vol = S.lift > 0.03 && ready() && S.rel < 0.5 && S.cloud; volQuad.visible = vol; if (vol) { VU.uSolo.value = 1 - S.rel * 2; drawVol(); }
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
  let k = null; if (!hid() && ready()) { if (S.mode === 'wx') k = S.view === 'map' ? null : { s: BC.dateS(S.cas, S.t), b: BC.CASES[S.cas].n, c: 'blue' }; else if (S.mode === 'deep') k = { s: `Step ${Math.round(S.g) + 1} of 5`, b: BC.STG[Math.round(S.g)][0], c: 'blue' }; else if (S.mode === 'port') { const q = BC.port(S.apt, S.t); k = { s: BC.dateS(S.cas, S.t), b: BC.PST[q.st], c: { closed: 'red', snow: 'red', cross: 'amber', care: 'amber', ok: 'green' }[q.st] }; } else if (FT2) k = { s: BC.dateS(S.cas, Math.round(tn())), b: `${FT2.A.n} to ${FT2.B.n}, ${hmin(FT2.h)} h`, c: 'blue' }; }
  const key = k ? k.s + k.b + k.c : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.c : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; if (k) $('#hint').classList.add('gone');
}

/* ---------- Los ---------- */
loadWx(S.cas); buildLessons(); buildInfo(); applyTheme();
// Das kleine Bild während einer Lektionsfrage (Handy) nur im Reiter Lektionen, sonst bliebe es nach einem Wechsel klein
let wasQuiz = false;
function quizAway(n) { const c = document.body.classList, q = c.contains('rl-quiz'); if (n !== 'lessons') { if (q) { wasQuiz = true; c.remove('rl-quiz'); } } else if (wasQuiz) { wasQuiz = false; if (LES && LES.current >= 0) c.add('rl-quiz'); } }
Rahmen.init({ onTab: n => { quizAway(n); if (booted) { if (n !== 'practice' && S.quiz) { quizOff(); refresh(); } if (n === 'wx' && S.mode === 'wx' && !S.mk) { S.mk = true; S.at = AT0[S.cas]; refresh(); } if (n === 'practice') newQuestion(); else if (n !== 'lessons' && n !== S.mode) setMode(n); } syncUi(); changed(); }, onLayout: resize });
S.halt = !!window.BOMB_STOP; resize(); buildViews(); go('sky', true); syncUi(); showScore(); booted = true;
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
