// Start: Marke, Beschriftungen, Ansichten, Antippen, Anzeigen, Bedienung, Grösse, Bildschleife.
const hid = () => !!S.quiz && !QZ.answered;
function placeMark() { if (S.at) { const q = MC.city(S.at); if (q) { S.px = q.x; S.pn = q.y; } else S.at = ''; } }
const llS = (x, n) => { const q = MC.unproj(x, n); return `${Math.abs(Math.round(q[1]))}° N ${String(Math.abs(Math.round(q[0]))).padStart(3, '0')}° ${q[0] < 0 ? 'W' : 'E'}`; }, placeN = () => S.at || llS(S.px, S.pn);

/* ---------- Beschriftungen ---------- */
const open = () => !hid() && ready() && !!NOW, atS = (dx, z, dn) => V(X3(NOW.x + dx), z * YK, Z3(NOW.n + (dn || 0)));
const lbMk = label('', '', COL.mk, () => pin.position.clone().add(V(0, S.view === 'map' ? 0.4 : 2.7 * pin.scale.y, 0)), () => S.mode === 'wx' && S.mk && !(hid() && !S.at), 1); lbMk.d.setAttribute('data-ar-keep', '');
const lbSt = label('', '', COL.L, () => atS(0, S.view === 'aloft' ? 0 : 13).setY(S.view === 'aloft' ? relAt(NOW.x, NOW.n) + 0.6 : 13 * YK), () => S.mode === 'wx' && open() && (S.view === 'sky' || S.view === 'aloft'), 2); lbSt.upd = () => { if (S.mode === 'wx' && open()) setLabel(lbSt, S.view === 'aloft' ? 'Storm below' : 'Low', Math.round(NOW.p) + ' hPa'); };
const lbE = label('Eye', '', COL.mk, () => atS(0, S.view === 'cut' ? 1.5 : 13), () => open() && NOW.e > 0.4 && (S.view === 'eye' || (S.mode === 'engine' && (S.view === 'storm' || S.view === 'cut') && !S.big)), 2);
label('Eyewall', '', '#8796ab', () => atS(-52, S.mode === 'engine' ? 6.5 : 7), () => open() && NOW.e > 0.4 && S.mode === 'engine' && S.view === 'cut', 3); label('Rainband', '', '#8796ab', () => atS(...((a => [a[0], 3, a[1]])(bandP()))), () => open() && S.mode === 'engine' && S.view === 'storm' && !S.big && NOW.s > 0.8, 4);
const bandP = () => { let b = [-150, -60], m = -1; for (let i = 0; i < 40; i++) { const a = Math.PI + (i / 39) * Math.PI, r = 135, w = MC.arm(r, a, NOW.ph); if (w > m) { m = w; b = [r * Math.cos(a), r * Math.sin(a)]; } } return b; };
// Schnitt: wärmste oder kälteste Stelle
{ let k = '', E = null; const ext = () => { const q = wallK; if (q !== k || !E) { k = q; const wm = real() ? NOW.VL > 0 : NOW.warm > 0; E = { a: 0, r: 0, z: 5 }; for (let r = 0; r <= 100; r += 20) for (let z = 1.4; z < 9.4; z += 0.4) { const a = anomAt(NOW, r, z); if (wm ? a > E.a : a < E.a) E = { a, r, z }; } } return E; }; const o = label('', '', '#de341e', () => atS(ext().r + 70, ext().z), () => open() && S.view === 'cut' && Math.abs(ext().a) > 1, 1); o.upd = () => { if (open() && S.view === 'cut') { const e = ext(); setLabel(o, e.a > 0 ? 'Warm core' : 'Cold core', `${e.a > 0 ? '+' : '−'}${Math.abs(e.a).toFixed(0)} °C`); o.d.style.setProperty('--c', e.a > 0 ? '#de341e' : '#1c5cd6'); } }; }
label('Hurricane', '', C.violet, () => V(X3(BIGX[0]), 15.5 * YK, Z3(BIGX[1])), () => S.mode === 'engine' && S.big && !hid(), 1); label('Medicane', '', COL.mk, () => atS(0, 11.5), () => S.mode === 'engine' && S.big && open(), 1);
// Flugplatz und Flug
const lbA = label('', '', COL.mk, () => FLD.position.clone().add(V(0, S.view === 'map' ? 0.6 : 1.0, 0)), () => S.mode === 'port' && open(), 1); lbA.upd = () => { if (S.mode === 'port') setLabel(lbA, S.apt, ''); };
const fl3 = () => S.mode === 'fly' && WXR() && !hid() && !!FT2 && S.view !== 'air', atP = u => { const q = MC.flightAt(FT2, u); return V(X3(q.x), FY0 + 0.3, Z3(q.n)); };
{ const a = label('', '', COL.mk, () => atP(0), fl3, 3), b = label('', '', COL.mk, () => atP(1), fl3, 3); a.upd = () => { if (FT2) { setLabel(a, FT2.A.n, ''); setLabel(b, FT2.B.n, ''); } }; }
function updTexts() { for (const o of LB) if (o.upd) o.upd(); if (S.mk) setLabel(lbMk, placeN(), ''); }

/* ---------- Ansichten ---------- */
const MV = {
  wx: [['map', 'Chart', 'Chart'], ['sky', '3D sky', 'Sky'], ['eye', 'At the storm', 'Storm'], ['cut', 'Section', 'Cut'], ['aloft', '500 hPa', '500 hPa']],
  engine: [['storm', 'Whole storm', 'Storm'], ['cut', 'Section', 'Cut']],
  port: [['field', 'At the airport', 'Airport'], ['map', 'From above', 'Above']],
  fly: [['air', 'At the aircraft', 'Aircraft'], ['route', 'Whole route', 'Route'], ['map', 'From above', 'Above']],
};
const TAB0 = { wx: 'sky', engine: 'storm', port: 'field', fly: 'route' };
function buildViews() { const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode; seg.innerHTML = MV[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); })); }
// Zentrum des Sturms im Bild; gibt es zur gewählten Zeit keinen, dann die Mitte der Karte
const stP = () => { const o = ready() ? cur() : null; return o ? V(X3(o.x), 0, Z3(o.n)) : V(6, 0, 4); };
function camPose(id) {
  const asp = Math.max(0.45, camera.aspect), tn = Math.tan(camera.fov * DEG / 2), far = (t, d, k) => ({ t, p: t.clone().add(d.clone().multiplyScalar(k)) }), w = Math.max(1, 1.72 / asp), c = stP(), top = (t, hw, hh) => ({ t, p: t.clone().add(V(0, Math.max(hh / tn, hw / (tn * asp)) * 1.03, 0.4)) }), wide = Math.max(1, 1.45 / asp);
  if (S.mode === 'fly') {
    if (!WXR()) return far(V(0, 0, 0), V(-6, 60, 110), 1); plan(); const P = FT2.P, a = P[0], b = P[P.length - 1], m = V(X3((a.x + b.x) / 2), 1.5, Z3((a.n + b.n) / 2)), L = Math.max(34, Math.hypot(a.x - b.x, a.n - b.n) / UK); if (id === 'air') { const q = MC.flightAt(FT2, S.u); return far(V(X3(q.x), FY0 - 0.2, Z3(q.n)), V(-4.6, 2.9, 11), wide); }
    return id === 'map' ? top(m, L * 0.62, Math.max(16, L * 0.36)) : far(m, V(-L * 0.10, L * 0.52, L * 1.12), wide);
  }
  if (S.mode === 'port') { const A = MC.city(S.apt), p = V(X3(A.x), 0, Z3(A.y)); return id === 'map' ? top(p, 25, 17) : far(p.setY(1), V(-5, 13, 34), wide); }
  if (S.mode === 'engine') { if (S.big) return id === 'cut' ? far(c.setY(2), V(-1, 6, 28), wide) : far(V(-14, 1, 0), V(-6, 72, 112), wide); return id === 'cut' ? far(c.setY(1.7), V(-1.2, 5.4, 23.5), wide) : far(c.setY(1), V(-5.6, 18.5, 29), wide); }
  if (id === 'map') return top(V(0, 0, 0), HX, HZ); if (id === 'eye') return far(c.setY(1), V(-5, 17, 23), wide); if (id === 'cut') return far(c.setY(1.7), V(-1.2, 5.4, 23.5), wide);
  if (id === 'aloft') return far(V(0, 9, 4), V(-14, 96, 152), w * 0.98); return far(V(lerp(0, c.x, 0.45), 0, lerp(3, c.z, 0.4)), V(-10, 66, 98), w * 0.98);
}
let tw = null, liftT = 1, relT = 0, folP = null;
const follows = () => (S.mode === 'wx' && (S.view === 'eye' || S.view === 'cut')) || (S.mode === 'fly' && S.view === 'air') || (S.mode === 'engine' && !S.big), folT = () => S.mode === 'fly' ? PLG.position.clone() : stP();
function follow() { if (!follows() || !ready()) { folP = null; return; } const p = folT(); if (folP) { const d = p.clone().sub(folP); if (d.lengthSq() > 0) { if (tw) { tw.t1.add(d); tw.p1.add(d); } else { camera.position.add(d); controls.target.add(d); } } } folP = p; }
function go(id, instant) {
  if (!MV[S.mode].some(v => v[0] === id)) id = MV[S.mode][0][0]; S.view = id; liftT = id === 'map' && S.mode === 'wx' ? 0 : 1; relT = id === 'aloft' ? 1 : 0; controls.minDistance = id === 'air' ? 3 : 8; flowKey = ''; if (S.mode === 'fly' && WXR()) updFlight();
  const c = camPose(id); folP = null; if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; S.lift = liftT; S.rel = relT; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, l0: S.lift, r0: S.rel, s: performance.now(), d: 1500 };
  refresh(); follow(); if (LES) LES.refresh();
}
function settle() { if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; S.lift = liftT; S.rel = relT; controls.update(); } refresh(); }

/* ---------- Alles neu ---------- */
let uiDirty = true, lastPanel = 0, booted = false;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function updAll() { placeMark(); if (real() && WXR()) { S.t = clamp(S.t, 0, W0().end); fields(); } drawPlate(); updRaum(); updFlight(); }
function refresh() { updAll(); const w = $('#wait'); w.hidden = ready() || LD[S.cas] === 0 && !w.textContent; if (!w.hidden && LD[S.cas] === 1) setOut('#wait', 'Loading the weather data …'); legend(); updTexts(); changed(); }
function onWx(key) { lesK = panKey = ''; if (key !== S.cas) { changed(); return; } gKey = inkKey = ink5Key = wallK = ftK = ''; go(S.view, S.mode === 'fly' || !booted); syncUi(); }
function setMode(m, view) {
  if (S.mode !== m) { const k = { cas: S.cas, t: S.t, lift: S.lift, rel: S.rel }; Object.assign(S, DEF, k, { mode: m }); if (m === 'wx') { S.t = MC.CASES[S.cas].t0; Object.assign(S, { mk: true, at: AT0[S.cas] }); } if (m === 'fly') { S.route = MC.ROUTE0[S.cas]; S.t = MC.FT0[S.cas]; S.u = 0.35; } }
  loadWx(S.cas); placeMark(); buildViews(); go(view || TAB0[m]); syncUi();
}
const AT0 = { ian: 'Kefalonia', qen: 'Malta', jan: 'Benghazi', dan: 'Benghazi' };
const LAYS = { st: ['Sea', [12, 20], '°C'], hf: ['Heat', [0, 900], 'W/m²'], rt: ['Rain', [0, 400], 'mm'], gu: ['Gusts', [10, 65], 'kt'] }, HEATG = '#293a8c,#268ac7,#6bc799,#fad65c,#f07333,#bf1438';
function legend() {
  const el = $('#legend'); let h = ''; const rb = (a, g, b) => `<span class="rg">${a} <i class="rb" style="--g:linear-gradient(90deg,${g})"></i> ${b}</span>`, wind = KTC.map(q => '#' + q[1].getHexString()).join();
  if (S.mode === 'wx' && WXR()) { if (S.flow !== 'off' && S.view !== 'cut') h += rb('0', wind, (S.flow === 'sfc' ? 90 : 145) + ' kt'); if (S.lay && S.view !== 'aloft') { const [, r, u] = LAYS[S.lay], q = S.lay === 'st' ? [PU.uSR.value.x, PU.uSR.value.y] : r; h += rb(q[0], HEATG, q[1] + ' ' + u); } if (S.view === 'aloft') h += rb(mi(PU.uRg.value.x), '#294dad,#5ca3eb,#edf2ed,#fabd61,#e6663d', mi(PU.uRg.value.y) + ' °C'); }
  if (S.mode === 'port' && !hid()) h += rb('0', wind, '90 kt'); if (S.view === 'cut' && ready()) h += rb('−' + AMAX(), '#1c5cd6,#f6f6f6,#de341e', `+${AMAX()} °C`); if (el._h !== h) { el._h = h; el.innerHTML = h; } el.hidden = !h;
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi2) => `<tr${mi2 ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`, w5 = (d, k) => k < 2 ? 'calm' : `${d3(Math.round(d / 10) * 10 % 360 || 360)}° / ${Math.round(k)} kt`, hmin = h => `${Math.floor(h + 1e-6)}:${String(Math.round(h * 60) % 60).padStart(2, '0')}`;
function hud() {
  let t = '', h = '';
  if (!hid() && ready()) {
    if (S.mode === 'wx') { const o = NOW, m = S.mk ? MC.at(S.cas, S.t, S.px, S.pn) : null; if (S.mk && (S.view === 'map' || S.view === 'sky')) { t = placeN(); h = row('Pressure', `${Math.round(m.p)} hPa`) + row('Wind', w5(m.dd, m.ff)) + row('Gusts', Math.round(m.g) + ' kt') + row('Rain', m.rr < 0.1 ? 'none' : m.rr.toFixed(1) + ' mm/h', 0, 1) + (o ? row('Storm centre', fmt(m.d / MC.NM) + ' NM') : ''); }
      else if (o) { t = MC.CASES[S.cas].n; h = row('Pressure', `${Math.round(o.p)} hPa`) + row('Gusts', Math.round(o.g) + ' kt') + row('Core', { cold: 'cold', low: 'warm below', deep: 'deep warm' }[MC.kern(o)]) + row('Sea', o.st === null || Number.isNaN(o.st) ? 'over land' : Math.round(o.st) + ' °C', 0, 1) + row('Moves', Math.round(o.spd) + ' kt', 0, 1); } }
    else if (S.mode === 'engine') { const v = MC.vmax(S.sst, S.t5); t = MC.STG[Math.round(S.g)][0]; h = row('Sea', S.sst + ' °C') + row('500 hPa', mi(S.t5) + ' °C') + row('Limit', Math.round(v) + ' kt') + row('Wind now', Math.round(NOW.v) + ' kt'); }
    else if (S.mode === 'port') { const q = NOW.q; t = S.apt; h = row('Wind', w5(q.dd, q.ff)) + row('Gusts', Math.round(q.ga) + ' kt') + row('Pressure', Math.floor(q.p) + ' hPa') + row('Runway ' + q.best.n, `cross ${Math.round(q.best.x)} kt`, q.best.x > MC.XWL ? 'bad' : 'ok'); }
    else if (FT2 && FNOW) { const q = FNOW, al = Math.round(q.al); t = 'FL350'; h = row('Wind', w5(q.dir, q.kt)) + row(al < 0 ? 'Headwind' : 'Tailwind', Math.abs(al) + ' kt') + row('Cloud tops', q.top > 1 ? 'FL' + Math.round(q.top * 3.28084 / 1) * 10 : 'low or none') + row('Here', q.hit > 0.5 ? 'inside CB' : 'clear of CB', q.hit > 0.5 ? 'bad' : 'ok'); }
  }
  setOut('#hudT', t); setOut('#hudTab', h); $('#hud').classList.toggle('empty', !h);
}

/* ---------- Menü ---------- */
let panKey = '';
const CORE = { cold: ['Cold core', '#3b82f6'], low: ['Warm core, but only below', '#f59e0b'], deep: ['Deep warm core', '#e11d48'] };
function drawPanels(now) {
  if (now - lastPanel < 250) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden, key = [S.mode, S.view, S.cas, WXR(), S.t.toFixed(1), S.mk, Math.round(S.px), Math.round(S.pn), S.g, S.sst, S.t5, S.apt, S.off, S.force, S.spd, S.tt, S.route, S.dev, S.u.toFixed(2), isDark(), hid(), vis('wx'), vis('engine'), vis('port'), vis('fly')].join(); if (key === panKey) return; panKey = key;
  if (vis('wx') && S.mode === 'wx' && WXR()) {
    const o = MC.storm(S.cas, S.t), k = o ? MC.kern(o) : 'cold', Z = MC.CASES[S.cas]; $('#dec').style.setProperty('--c', o ? CORE[k][1] : '#8796ab'); setOut('#dec', o ? `<b class="h">${CORE[k][0]}</b><p>${MC.dateS(S.cas, S.t)}: ${Math.round(o.p)} hPa, gusts ${Math.round(o.g)} kt. Deep warm core for ${MC.deepH(S.cas)} hours in all.</p>` : `<b class="h">${Z.n}</b><p>${Z.d}</p>`); drawLife($('#lifCv'), S.cas, S.t); drawPhase($('#phaCv'), S.cas, S.t);
    $('#diaBox').hidden = !S.mk; if (S.mk) { setOut('#diaT', placeN()); drawDiary($('#diaCv'), S.cas, S.px, S.pn, S.t); }
  }
  if (vis('engine') && S.mode === 'engine') { const v = MC.vmax(S.sst, S.t5), e = $('#engBox'); e.style.setProperty('--c', v < 34 ? '#1d6fe0' : v < 64 ? '#c2790a' : '#d3263f'); setOut('#engBox', `<b>${MC.klass(v)}</b>At most about ${Math.round(v / 5) * 5} kt with this sea and this air aloft.`); setOut('#stgT', `<b class="h">${MC.STG[Math.round(S.g)][0]}</b><p>${MC.STG[Math.round(S.g)][1]}</p>`); FIG.vmx($('#vmxCv')); }
  if (vis('port') && S.mode === 'port') { const q = MC.pass(S.apt, S.off, S.force, S.spd, S.tt), e = $('#portBox'); e.style.setProperty('--c', STC[q.st]); setOut('#portBox', `<b>${MC.PST[q.st]}</b>${{ closed: 'The gusts are above 60 kt. Everything outside must be parked and tied down.', cross: `${Math.round(q.best.x)} kt across the best runway with gusts.`, cb: 'Heavy rain, low visibility, wind shear under the cumulonimbus.', eye: 'Calm wind, breaks in the cloud, lowest pressure. The other side of the eyewall comes next.', ok: 'Watch the pressure and the next rainband.' }[q.st]}`); setOut('#metT', MC.PORTS[S.apt].ic + ' ' + MC.metar(q)); drawPass($('#tmlCv')); }
  if (vis('fly') && S.mode === 'fly' && WXR()) { drawPro($('#proCv')); const F = FT2, D = MC.flight(S.cas, S.route, S.t, 0), e = $('#flyBox'); e.style.setProperty('--c', F.cb > 5 ? '#d3263f' : F.near < 60 ? '#c2790a' : '#1d9d55'); setOut('#flyBox', `<b>${F.cb > 5 ? `${Math.round(F.cb)} NM inside cumulonimbus` : 'No cumulonimbus at FL350'}</b>${Math.round(F.nm)} NM in ${hmin(F.h)} h. ${S.dev ? `That is ${Math.round(F.nm - D.nm)} NM and ${Math.max(0, Math.round((F.h - D.h) * 60))} min more than direct. ` : ''}Closest to the centre: ${Math.round(F.near)} NM.`); }
}

/* ---------- Bedienung ---------- */
const need = m => { if (S.mode !== m) setMode(m); };
const casH = Object.entries(MC.CASES).map(([k, s]) => `<button type="button" data-k="${k}">${s.n}<small>${s.s}</small></button>`).join('');
function setCas(k) { S.cas = k; S.play = false; S.t = S.mode === 'fly' ? MC.FT0[k] : MC.CASES[k].t0; if (S.mode === 'fly') { S.route = MC.ROUTE0[k]; S.dev = 0; S.u = 0.35; } else { S.at = AT0[k]; S.mk = true; } loadWx(k); go(S.view); syncUi(); }
for (const [id, m] of [['#casPick', 'wx'], ['#casPick2', 'fly']]) { $(id).innerHTML = casH; $(id).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { need(m); setCas(b.dataset.k); } }); }
const pickOf = (id, html, m, f) => { $(id).innerHTML = html; $(id).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { need(m); f(b.dataset.k); refresh(); syncUi(); } }); };
pickOf('#rtPick', Object.entries(MC.ROUTES).map(([k, [a, b]]) => `<button type="button" data-k="${k}">${a} to ${b}</button>`).join(''), 'fly', k => { S.route = k; S.dev = 0; go(S.view); });
pickOf('#aptPick', Object.keys(MC.PORTS).map(k => `<button type="button" data-k="${k}">${k}</button>`).join(''), 'port', k => { S.apt = k; go(S.view); });
const EXE = [['sst:26|t5:-8', 'September 2020', 'Sea 26 °C, aloft −8 °C'], ['sst:16|t5:-28', 'January 1995', 'Sea 16 °C, aloft −28 °C'], ['sst:16|t5:-18', 'Normal winter day', 'Sea 16 °C, aloft −18 °C'], ['sst:29|t5:-5', 'Tropics', 'Sea 29 °C, aloft −5 °C']];
pickOf('#exPick', EXE.map(([k, a, b]) => `<button type="button" data-k="${k}">${a}<small>${b}</small></button>`).join(''), 'engine', k => act(k));
for (const [id, k, m] of [['#cloudBtn', 'cloud', 'wx'], ['#isoBtn', 'iso', 'wx'], ['#trkBtn', 'trk', 'wx'], ['#bigBtn', 'big', 'engine']]) $(id).addEventListener('change', e => { need(m); S[k] = e.target.checked; if (k === 'cloud' && (S.view === 'map' || S.view === 'aloft')) go('sky'); if (k === 'big') { if (S.big) S.g = 3; go(S.big ? 'storm' : S.view); } refresh(); syncUi(); });
for (const [id, k, m] of [['#flowSeg', 'flow', 'wx'], ['#laySeg', 'lay', 'wx'], ['#forceSeg', 'force', 'port']]) $$(id + ' [data-k]').forEach(b => b.addEventListener('click', () => { need(m); S[k] = b.dataset.k; if (k === 'lay' && S.lay && (S.view === 'aloft' || S.view === 'cut')) go('map'); if (k === 'flow' && S.view === 'cut') go('sky'); refresh(); syncUi(); }));
for (const [k, m] of [['g', 'engine'], ['sst', 'engine'], ['t5', 'engine'], ['off', 'port'], ['spd', 'port'], ['dev', 'fly']]) $('#' + k + 'Sl').addEventListener('input', e => { need(m); const v = +e.target.value; S.play = false; S[k] = v; if (k === 'g') S.big = false; refresh(); follow(); syncUi(); });
// Antippen der Zeichnungen: Zeit wählen
const cvU = (e, c, a, b) => { const r = c.getBoundingClientRect(); return clamp(((e.clientX - r.left) / r.width * c.width - a) / (c.width - a - b), 0, 1); }, jump = t => { S.play = false; S.t = clamp(Math.round(t), 0, W0().end); refresh(); follow(); syncUi(); };
$('#lifCv').addEventListener('click', e => { if (WXR()) { need('wx'); jump(cvU(e, $('#lifCv'), 70, 14) * W0().end); } }); $('#diaCv').addEventListener('click', e => { if (WXR()) { need('wx'); jump(cvU(e, $('#diaCv'), 70, 62) * W0().end); } });
$('#tmlCv').addEventListener('click', e => { need('port'); S.play = false; S.tt = Math.round(cvU(e, $('#tmlCv'), 62, 70) * 60) / 2 - 15; refresh(); syncUi(); }); $('#proCv').addEventListener('click', e => { need('fly'); S.play = false; S.u = cvU(e, $('#proCv'), 78, 12); refresh(); follow(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
const barOn = () => !hid() && ready();
// Zeitleiste je Reiter: [Feld, Anfang, Ende, Schritt, Sekunden für alles]
const BAR = () => ({ wx: ['t', 0, WXR() ? W0().end : 96, 1, 24], engine: ['g', 0, 4, 0.05, 16], port: ['tt', -15, 15, 0.25, 20], fly: ['u', 0, 1, 0.005, 24] })[S.mode], sgn = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(v % 1 ? 1 : 0) + ' h';
const cap3 = () => S.mode === 'wx' ? MC.dayS(S.cas, S.t) + ' ' + String(MC.date(S.cas, S.t).getUTCHours()).padStart(2, '0') + 'Z' : S.mode === 'engine' ? `Step ${Math.round(S.g) + 1}` : S.mode === 'port' ? sgn(Math.round(S.tt * 2) / 2) : `${Math.round(S.u * (FT2 ? FT2.nm : 0))} NM`;
function togglePlay() { if (!barOn()) return; const [k, a, b] = BAR(); if (!S.play && S[k] >= b - (b - a) * 0.004) S[k] = a; if (!S.play && S.mode === 'engine') S.big = false; S.play = !S.play; refresh(); syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { if (!barOn()) return; const [k, a] = BAR(); S[k] = a; S.big = false; S.play = true; refresh(); follow(); syncUi(); });
const tSl = $('#tSl'), slSet = () => { const [k, a, b, st] = BAR(); tSl.min = a; tSl.max = b; tSl.step = st; tSl.value = S[k]; }; tSl.addEventListener('input', () => { S.play = false; const v = +tSl.value; S[BAR()[0]] = v; if (S.mode === 'engine') S.big = false; refresh(); follow(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const RC = new T.Raycaster(); let dn = null;
function hitAt(cx, cy) {
  const r = cv.getBoundingClientRect(); RC.setFromCamera(new T.Vector2((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2), camera); const o = RC.ray.origin, d = RC.ray.direction; if (d.y > -0.02) return null; const t = -o.y / d.y;
  if (S.rel > 0.5) for (let s = Math.max(0, (23 - o.y) / d.y); s < t; s += 0.3) { const p = o.clone().addScaledVector(d, s); if (Math.abs(p.x) < HX && Math.abs(p.z) < HZ && p.y <= relAt(p.x * UK, -p.z * UK)) return p; } return o.clone().addScaledVector(d, t);
}
function tap(cx, cy) {
  if (hid() || S.mode !== 'wx' || !WXR() || S.view === 'cut') return; const p = hitAt(cx, cy); if (!p) return; const x = p.x * UK, n = -p.z * UK; if (Math.abs(x) > MC.XW * 0.985 || Math.abs(n) > MC.NW * 0.98) return;
  let b = (phone() ? 110 : 65) * (S.view === 'eye' ? 0.5 : 1), q = null; for (const c of MC.CITY) { const d = Math.hypot(c.x - x, c.y - n); if (d < b) { b = d; q = c; } } S.mk = true; S.at = q ? q.n : ''; S.px = q ? q.x : x; S.pn = q ? q.y : n; refresh(); syncUi();
}
cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; if (tw) settle(); }, true);
cv.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6 || performance.now() - dn[2] > 600) return; dn = null; tap(e.clientX, e.clientY); });
function syncUi() {
  const pr = (id, v) => $$(id + ' [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v)));
  pr('#casPick', S.mode === 'wx' ? S.cas : ''); pr('#casPick2', S.mode === 'fly' ? S.cas : ''); pr('#rtPick', S.route); pr('#flowSeg', S.flow); pr('#laySeg', S.lay); pr('#aptPick', S.apt); pr('#forceSeg', S.force); pr('#exPick', `sst:${S.sst}|t5:${S.t5}`); for (const [id, k] of [['#cloudBtn', 'cloud'], ['#isoBtn', 'iso'], ['#trkBtn', 'trk'], ['#bigBtn', 'big']]) $(id).checked = S[k];
  for (const [k, t] of [['g', MC.STG[Math.round(S.g)][0]], ['sst', S.sst + ' °C'], ['t5', mi(S.t5) + ' °C'], ['off', S.off ? `${Math.round(Math.abs(S.off) / MC.NM)} NM ${S.off > 0 ? 'right' : 'left'} of the airport` : 'straight over the airport'], ['spd', S.spd + ' kt'], ['dev', S.dev ? `${Math.abs(S.dev)} NM ${S.dev > 0 ? 'right' : 'left'}` : 'direct']]) { $('#' + k + 'Sl').value = S[k]; setOut('#' + k + 'Out', t); }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); stage.classList.toggle('five', S.mode === 'wx');
  setOut('#hint', S.mode === 'wx' ? 'Tap any place on the map. Drag to rotate, scroll or pinch to zoom.' : 'Drag to rotate, scroll or pinch to zoom.'); $('#timebar').hidden = !barOn(); $('#timebar').classList.toggle('wide5', S.mode === 'wx'); $('#camSeg').classList.toggle('five5', S.mode === 'wx'); slSet(); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); if (barOn()) setOut('#tOut', cap3()); if (LES) LES.refresh(); changed();
}
function buildInfo() { const sp = [['Per year', '1 to 2'], ['Main season', 'September to January'], ['Radius', '70 to 200 km'], ['Tropical phase', 'mostly under a day, up to 3 days'], ['Whole life', 'half a day to 5 days'], ['Sea temperature', '15 to 28 °C'], ['Core', 'warm, up to the upper troposphere'], ['Trigger', 'cold low aloft']]; $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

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
  else if (S.mode === 'engine' && !tw) updRaum();
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (S.lift !== liftT || S.rel !== relT || S.mode === 'engine') { S.lift = lerp(tw.l0, liftT, e); S.rel = lerp(tw.r0, relT, e); drawPlate(); updRaum(); } if (u >= 1) { tw = null; S.lift = liftT; S.rel = relT; updAll(); legend(); } camera.lookAt(controls.target); } else controls.update();
  stepFlow(dt); const vol = S.lift > 0.03 && ready() && S.rel < 0.5 && (S.cloud || !real()); volQuad.visible = vol; if (S.mode === 'fly') updFlight(); if (vol) { VU.uSolo.value = 1 - S.rel * 2; drawVol(); }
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
  let k = null; if (!hid() && ready()) { if (S.mode === 'wx') k = S.view === 'map' ? null : { s: MC.dateS(S.cas, S.t), b: MC.CASES[S.cas].n, c: 'blue' }; else if (S.mode === 'engine') k = S.big ? { s: 'Size', b: 'Hurricane and medicane', c: 'blue' } : { s: `Step ${Math.round(S.g) + 1} of 5`, b: MC.STG[Math.round(S.g)][0], c: 'blue' }; else if (S.mode === 'port') { const q = NOW.q; k = { s: S.tt < -0.2 ? `${sgn(Math.abs(S.tt)).slice(1)} before the closest point` : S.tt > 0.2 ? `${sgn(S.tt).slice(1)} after the closest point` : 'Closest point', b: MC.PST[q.st], c: { closed: 'red', cross: 'amber', cb: 'amber', eye: 'red', ok: 'green' }[q.st] }; } else if (FT2) k = { s: MC.dateS(S.cas, S.t), b: `${FT2.A.n} to ${FT2.B.n}, ${hmin(FT2.h)} h`, c: FT2.cb > 5 ? 'red' : 'green' }; }
  const key = k ? k.s + k.b + k.c : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.c : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; if (k) $('#hint').classList.add('gone');
}

/* ---------- Los ---------- */
loadWx(S.cas); buildLessons(); buildInfo(); applyTheme();
// Das kleine Bild während einer Lektionsfrage (Handy) nur im Reiter Lektionen, sonst bliebe es nach einem Wechsel klein
let wasQuiz = false;
function quizAway(n) { const c = document.body.classList, q = c.contains('rl-quiz'); if (n !== 'lessons') { if (q) { wasQuiz = true; c.remove('rl-quiz'); } } else if (wasQuiz) { wasQuiz = false; if (LES && LES.current >= 0) c.add('rl-quiz'); } }
Rahmen.init({ onTab: n => { quizAway(n); if (booted) { if (n !== 'practice' && S.quiz) { quizOff(); refresh(); } if (n === 'wx' && S.mode === 'wx' && !S.mk) { S.mk = true; S.at = AT0[S.cas]; refresh(); } if (n === 'practice') newQuestion(); else if (n !== 'lessons' && n !== S.mode) setMode(n); } syncUi(); changed(); }, onLayout: resize });
S.halt = !!window.MED_STOP; resize(); buildViews(); go('sky', true); syncUi(); showScore(); booted = true;
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
