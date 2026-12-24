// Start: Marke, Beschriftungen, Ansichten, Antippen, Anzeigen, Bedienung, Grösse, Bildschleife.
const hid = () => !!S.quiz && !QZ.answered;
function placeMark() { if (S.at) { const q = AR.city(S.at); if (q && q.r === REGN()) { S.px = q.x; S.pn = q.y; } else { S.at = ''; S.mk = false; } } }
const llS = (x, n) => { const q = AR.unproj(REGN(), x, n), l = ((q[0] + 540) % 360) - 180; return `${Math.abs(Math.round(q[1]))}° N ${String(Math.abs(Math.round(l))).padStart(3, '0')}° ${l < 0 ? 'W' : 'E'}`; }, placeN = () => S.at || llS(S.px, S.pn);
const AT0 = { cal: 'San Francisco', bc: 'Vancouver', des: 'Dublin', vaia: 'Venice' };

/* ---------- Beschriftungen ---------- */
const lbMk = label('', '', COL.mk, () => MK.position.clone().add(V(0, S.view === 'map' ? 0.6 : 3.9 * MK.scale.y, 0)), () => S.mode === 'wx' && S.mk && S.view !== 'cut' && ready() && !(hid() && !S.at), 1); lbMk.d.setAttribute('data-ar-keep', '');
{ const o = label('River', '', '#2f8fe0', () => { const R = rivNow(), q = AR.riverAt(R, 0.45); return V(X3(q.x), 3.4 * YK * S.lift + 0.4, Z3(q.n)); }, () => S.mode === 'wx' && ready() && !hid() && (S.view === 'sky' || S.view === 'map') && S.haze && !!rivNow() && rivNow().len > 1500, 3); o.upd = () => { const R = S.mode === 'wx' && ready() ? rivNow() : null; if (R) setLabel(o, 'River', fmt(Math.round(R.len / 100) * 100) + ' km'); }; }
const wallAt = (s, z) => { const q = cutAt(); return q ? V(X3(q.x + q.tn * s), z * YK, Z3(q.n - q.tx * s)) : V(0, 0, 0); }, cutOn = () => S.mode === 'wx' && S.view === 'cut' && ready() && !!rivNow() && !hid();
label('Cold side', '', '#1c5cd6', () => wallAt(-850, 11.4), cutOn, 2); label('Warm side', '', '#de341e', () => wallAt(850, 11.4), cutOn, 2);
// Gebirge: Orte mit Regen; Nullgradgrenze
AR.BLK && [0, 1, 2, 3, 4].forEach(i => { const L = () => AR.BLK[S.cas].pts[i], o = label('', '', '#8796ab', () => SITE[i].position.clone().add(V(0, 1.75 * SITE[i].scale.y, 0)), () => S.mode === 'hill' && ready() && !!L() && !(hid() && S.view !== 'lee'), L() && i < 1 ? 2 : 3 + i); o.upd = () => { const q = S.mode === 'hill' && ready() && L(); if (!q) return; const v = siteRain(q); setLabel(o, q[0], S.hl === 'rr' ? v.toFixed(1) + ' mm/h' : fmt(Math.round(v * S.hr)) + ' mm'); o.d.style.setProperty('--c', q[0] === S.pt ? COL.mk : '#8796ab'); o.pr = q[0] === S.pt ? 1 : 3 + i; }; });
const siteRain = q => { const [s, t] = AR.toBlk(S.cas, q[1], q[2]); return BLOCK.M ? AR.blkAt(BLOCK.M.o.P, s, t) : 0; };
label('0 °C', '', '#2f8fe0', () => V(-BHX * 0.96, BLOCK.now.fz * BK + 0.1, S.view === 'lee' ? -BHZ : BHZ), () => isBlk() && ready() && !!BLOCK.now && !hid() && S.view !== 'map' && S.view !== 'field', 4);
const lbA = label('', '', COL.mk, () => PORT.position.clone().add(V(0, S.view === 'map' ? 1 : 3 * HSC + 0.8, 0)), () => S.mode === 'port' && ready(), 1); lbA.upd = () => { if (S.mode === 'port') setLabel(lbA, S.apt, ''); };
for (const [z, n] of [[0, 'Surface'], [0.5, '1,600 ft'], [1, '3,300 ft'], [2, '6,600 ft']]) { const o = label(n, '', '#c99a00', () => PORT.position.clone().add(V(-0.2, 0.35 + z * HSC, 0)), () => S.mode === 'port' && S.view === 'field' && ready() && !hid(), 2 + z); o.upd = () => { if (S.mode === 'port' && BLOCK.now && BLOCK.now.q) { const q = BLOCK.now.q, u = z ? q.up.find(x => x.z === z).kt : q.ff; setLabel(o, n, Math.round(u) + ' kt'); } }; }
// Flug
const fl3 = () => S.mode === 'fly' && WXR() && !hid() && !!FT2 && S.view !== 'air', atP = u => { const q = AR.flightAt(FT2, u); return V(X3(q.x), FT2.z * YK + 0.3, Z3(q.n)); };
{ const a = label('', '', COL.mk, () => atP(0), fl3, 3), b = label('', '', COL.mk, () => atP(1), fl3, 3); a.upd = () => { if (FT2) { setLabel(a, FT2.A.n, ''); setLabel(b, FT2.B.n, ''); } }; }
function updTexts() { for (const o of LB) if (o.upd) o.upd(); if (S.mk) setLabel(lbMk, placeN(), ''); }

/* ---------- Ansichten ---------- */
const MV = {
  wx: [['map', 'Chart', 'Chart'], ['sky', '3D sky', 'Sky'], ['coast', 'At the coast', 'Coast'], ['cut', 'Section', 'Cut']],
  hill: [['side', 'From the side', 'Side'], ['map', 'From above', 'Above'], ['lee', 'From behind', 'Behind']],
  port: [['field', 'At the airport', 'Airport'], ['side', 'Whole area', 'Area'], ['map', 'From above', 'Above']],
  fly: [['air', 'At the aircraft', 'Aircraft'], ['route', 'Whole route', 'Route'], ['map', 'From above', 'Above']],
};
const TAB0 = { wx: 'sky', hill: 'side', port: 'field', fly: 'route' };
function buildViews() { const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode; seg.innerHTML = MV[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); })); }
function camPose(id) {
  const asp = Math.max(0.45, camera.aspect), tn = Math.tan(camera.fov * DEG / 2), far = (t, d, k) => ({ t, p: t.clone().add(d.clone().multiplyScalar(k)) }), w = Math.max(1, 1.72 / asp), top = (t, hw, hh) => ({ t, p: t.clone().add(V(0, Math.max(hh / tn, hw / (tn * asp)) * 1.03, 0.4)) }), wide = Math.max(1, 1.45 / asp);
  if (S.mode === 'fly') {
    if (!WXR()) return far(V(0, 0, 0), V(-6, 80, 150), 1); plan(); const P = FT2.P, a = P[0], b = P[P.length - 1], m = V(X3((a.x + b.x) / 2), 2, Z3((a.n + b.n) / 2)), L = Math.max(30, Math.hypot(a.x - b.x, a.n - b.n) / UK); if (id === 'air') { const q = AR.flightAt(FT2, S.u); return far(V(X3(q.x), FT2.z * YK - 0.2, Z3(q.n)), V(-4.6, 2.9, 11), wide); }
    return id === 'map' ? top(m, Math.max(24, Math.abs(X3(a.x - b.x)) * 0.62), Math.max(16, Math.abs(Z3(a.n - b.n)) * 0.68)) : far(m, V(-L * 0.12, L * 0.5, L * 1.02), wide);
  }
  if (S.mode === 'port' && ready()) { const p = portPos(); if (id === 'map') return top(p, 17, 11); if (id === 'field') return far(p.clone().add(V(1.0, 2.5, 0)), V(-2.8, 2.6, 13.5), wide * 1.05); }
  if (isBlk()) { if (id === 'map') return top(V(0, 0, 0), BHX, BHZ); if (id === 'lee') return far(V(12, 0.5, 2), V(48, 21, 33), w * 0.92); return far(V(1, 1.2, 1), V(-8, 20, 50), w * 0.96); }
  if (id === 'map') return top(V(0, 0, 0), HX, HZ); const h = AR.proj(REGN(), ...AR.CASES[S.cas].hit);
  if (id === 'cut') { const q = WXR() && cutAt(); if (q) { const c = V(X3(q.x), 4.2, Z3(q.n)), f = V(q.tx, 0, -q.tn); return far(c, f.clone().multiplyScalar(-46).add(V(0, 11, 0)), Math.max(1, 1.6 / asp)); } }
  if (id === 'coast') return far(V(X3(h[0]) + 3, 0, Z3(h[1])), S.cas === 'vaia' ? V(-20, 36, 46) : V(-34, 32, 40), wide * 0.95);
  return S.cas === 'vaia' ? far(V(60, 0, 14), V(-18, 74, 84), w * 0.8) : far(V(4, 0, 4), V(-12, 96, 118), w * 0.98);
}
let tw = null, liftT = 1, folP = null;
const follows = () => (S.mode === 'fly' && S.view === 'air') || (S.mode === 'wx' && S.view === 'cut' && !S.play), folT = () => S.mode === 'fly' ? PLG.position.clone() : null;
function follow() { if (!(S.mode === 'fly' && S.view === 'air') || !ready()) { folP = null; return; } const p = folT(); if (folP) { const d = p.clone().sub(folP); if (d.lengthSq() > 0) { if (tw) { tw.t1.add(d); tw.p1.add(d); } else { camera.position.add(d); controls.target.add(d); } } } folP = p; }
let camM = '';
function go(id, instant) {
  if (!MV[S.mode].some(v => v[0] === id)) id = TAB0[S.mode]; S.view = id; liftT = id === 'map' && isMap() ? 0 : 1; controls.minDistance = id === 'air' ? 3 : 6; flowKey = ''; updAll();
  // Zwischen Karte und Geländeblock springt die Kamera, sonst flöge sie durch die falsche Welt
  const world = isMap() ? 'm' : S.mode + S.cas, c = camPose(id); if (camM !== world) { camM = world; instant = true; } folP = null; if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; S.lift = liftT; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, l0: S.lift, s: performance.now(), d: 1500 };
  refresh(); follow(); if (LES) LES.refresh();
}
function settle() { if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; S.lift = liftT; controls.update(); } refresh(); }

/* ---------- Alles neu ---------- */
let uiDirty = true, lastPanel = 0, booted = false;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function updAll() { placeMark(); if (WXR()) { S.t = clamp(S.t, 0, W0().end); if (isMap()) fields(); } drawPlate(); updRaum(); updBlock(); updFlight(); portJet(); }
function refresh() { updAll(); const w = $('#wait'); w.hidden = ready() || LD[S.cas] === 0 && !w.textContent; if (!w.hidden && (LD[S.cas] || S.mode === 'hill')) setOut('#wait', S.mode === 'hill' ? 'Loading the terrain …' : 'Loading the weather data …'); legend(); updTexts(); changed(); }
function onWx(key) { lesK = panKey = ''; if (key !== S.cas) { changed(); return; } gKey = inkKey = wallK = ftK = axK = ''; go(S.view, S.mode === 'fly' || !booted || S.view === 'cut'); syncUi(); }
function setMode(m, view) {
  if (S.mode !== m) { const k = { cas: S.cas, t: S.t, lift: S.lift }; Object.assign(S, DEF, k, { mode: m }); if (m === 'wx') Object.assign(S, { t: AR.CASES[S.cas].t0, mk: true, at: AT0[S.cas] }); if (m === 'fly') { S.route = AR.ROUTE0[S.cas]; S.t = AR.CASES[S.cas].t0; } if (m === 'hill') { hillSet(); S.pt = AR.BLK[S.cas].pts[{ des: 0, cal: 4, bc: 2, vaia: 2 }[S.cas]][0]; } if (m === 'port') { S.apt = APT0[S.cas]; S.t = AR.CASES[S.cas].t0; } }
  if (m !== 'hill') loadWx(S.cas); placeMark(); buildViews(); go(view || TAB0[m]); syncUi();
}
const APT0 = { des: 'Newcastle', cal: 'San Francisco', bc: 'Vancouver', vaia: 'Venice' };
// Reiter Airport: der A321neo im Endanflug auf die beste Piste, mit Vorhaltewinkel gegen den Seitenwind
function portJet() {
  if (S.mode !== 'port' || !ready() || S.view !== 'field') { if (S.mode === 'port') PLG.visible = false; return; } buildPlane(); if (!JET) return; const q = BLOCK.now.q, d = brgV(q.best.b), dd = (q.dd - q.best.b) * DEG, x = q.ff * Math.sin(dd), crab = Math.asin(clamp(x / 140, -1, 1)), a = Math.atan2(-d.z, d.x);
  PLG.visible = true; PLG.position.copy(PORT.position).addScaledVector(d, -4.6).add(V(0, 0.3 + 0.55 * HSC, 0)); PLG.rotation.set(0, a - crab, 0); PLG.scale.setScalar(0.62); PLG.updateMatrixWorld(true);
}

/* ---------- Legende ---------- */
const LAYS = { wv: ['Vapour', 5, 45, 'mm', HEATG], pr: ['Rain', 0, 12, 'mm/h', HEATG], rt: ['Total rain', 0, 250, 'mm', HEATG], fz: ['0 °C at', 0, '15,000', 'ft', '#dbedff,#5294ed,#f59e40,#d63d33'] };
function legend() {
  const el = $('#legend'); let h = ''; const rb = (a, g, b) => `<span class="rg">${a} <i class="rb" style="--g:linear-gradient(90deg,${g})"></i> ${b}</span>`, wind = KTC.map(q => '#' + q[1].getHexString()).join(), sw = L => `<span class="rg">${L.map(([c, n]) => `<i class="bx" style="--c:${c}"></i>${n}`).join('&nbsp; ')}</span>`;
  if (S.mode === 'wx' && WXR()) { if (S.view === 'cut') h += rb('0', FLG, '400 g/m² per s'); else { if (S.haze || S.lay === 'iv') h += rb('IVT 250', IVC.map(q => q[2]).join(), '1250'); if (LAYS[S.lay]) { const [n, a, b, u, g] = LAYS[S.lay]; h += rb(`${n} ${a}`, g, `${b} ${u}`); } if (S.flow === 'sfc' || S.flow === 'jet') h += rb('Wind 0', wind, (S.flow === 'sfc' ? 90 : 145) + ' kt'); } }
  if (S.mode === 'hill' && S.hl !== 'none') h += rb('0', TOTC.join(), S.hl === 'rt' ? '800 mm' : '12.5 mm/h'); if (S.mode === 'hill' && S.view !== 'map') h += sw([['#1f7ff0', 'moist air'], ['#f08a2c', 'dry air']]); if (S.mode === 'port' && !hid()) h += rb('0', wind, '90 kt'); if (S.mode === 'fly' && !hid()) h += sw([['#ff2f86', 'clear'], [CLDC, 'cloud'], [ICEC, 'icing']]);
  if (el._h !== h) { el._h = h; el.innerHTML = h; } el.hidden = !h;
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi2) => `<tr${mi2 ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`, w5 = (d, k) => k < 2 ? 'calm' : `${d3(Math.round(d / 10) * 10 % 360 || 360)}° / ${Math.round(k)} kt`, ft = km => fmt(Math.round(km * AR.FTM * 10) * 100) + ' ft', amz = f => { const a = f / AR.AMAZON; return a >= 0.95 ? `${a.toFixed(1)} × Amazon` : `${Math.round(f / AR.MISS)} × Mississippi`; };
function hud() {
  let t = '', h = '';
  if (!hid() && ready()) {
    if (S.mode === 'wx') {
      if (S.view === 'cut') { const R = rivNow(); if (R) { const a = AR.across(R, S.cu), C = AR.column(S.cas, S.t, a.x, a.n); t = 'Section'; h = row('From the coast', fmt(Math.max(0, a.km) / AR.NM) + ' NM') + row('IVT', Math.round(a.ivt)) + row('Flow', amz(a.flow)) + row('Width', fmt(Math.round(a.w / 10) * 10) + ' km', 0, 1) + row('Below 10,000 ft', Math.round(AR.below(C, 3) * 100) + ' %'); } else { t = 'Section'; h = row('River', 'none at this time'); } }
      else if (S.mk) { const m = AR.at(S.cas, S.t, S.px, S.pn); t = placeN(); h = row('IVT', Math.round(m.ivt)) + row('Vapour', Math.round(m.wv) + ' mm') + row('Wind', w5(m.dd, m.ff)) + row('Rain', m.rr < 0.1 ? 'none' : m.rr.toFixed(1) + ' mm/h', 0, 1) + row('0 °C level', ft(Math.max(0, m.fz / 1000)), 0, 1); }
      else { const R = rivNow(); t = AR.CASES[S.cas].n; h = R ? row('Length', fmt(Math.round(R.len / 100) * 100) + ' km') + row('Highest IVT', Math.round(R.max)) : row('River', 'none at this time'); }
    } else if (S.mode === 'hill') { const L = AR.BLK[S.cas].pts.find(q => q[0] === S.pt); t = L ? L[0] : AR.CASES[S.cas].s.split(',')[0]; if (L) { const v = siteRain(L); h = row('Rain', v.toFixed(1) + ' mm/h') + row('Total', fmt(Math.round(v * S.hr)) + ' mm') + row('After', Math.round(S.hr) + ' h'); } h += row('Snow above', ft(Math.max(0, S.fz - AR.SNOWD)), 0, 1); }
    else if (S.mode === 'port') { const q = BLOCK.now.q; t = S.apt; h = row('Wind', w5(q.dd, q.ff)) + row('Gusts', Math.round(q.g) + ' kt') + row('Runway ' + q.best.n, `cross ${Math.round(q.best.x)} kt`, q.best.x > AR.XWL ? 'bad' : 'ok') + row('Shear to 1,600 ft', Math.round(q.sh) + ' kt', q.sh >= 25 ? 'bad' : 'ok') + row('0 °C level', ft(Math.max(0, q.fz)), 0, 1); }
    else if (FT2 && FNOW) { const q = FNOW, al = Math.round(q.al); t = 'FL' + S.fl; h = row('Wind', w5(q.dir, q.kt)) + row(al < 0 ? 'Headwind' : 'Tailwind', Math.abs(al) + ' kt') + row('Temperature', mi(q.T) + ' °C') + row('Here', { ice: 'icing', cld: 'cloud', ok: 'clear' }[stOf(q)], stOf(q) === 'ice' ? 'bad' : 'ok') + row('Below you', 'IVT ' + Math.round(q.ivt), 0, 1); }
  }
  setOut('#hudT', t); setOut('#hudTab', h); $('#hud').classList.toggle('empty', !h);
}

/* ---------- Menü ---------- */
let panKey = '';
function drawPanels(now) {
  if (now - lastPanel < 250) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden, key = [S.mode, S.view, S.cas, WXR(), S.t.toFixed(1), S.mk, Math.round(S.px), Math.round(S.pn), S.cu, S.iv, S.ang, S.fz, S.hr.toFixed(0), S.pt, BLOCK.key, S.apt, S.route, S.fl, S.back, S.u.toFixed(2), isDark(), hid(), !!HGN(), vis('wx'), vis('hill'), vis('port'), vis('fly')].join(); if (key === panKey) return; panKey = key;
  if (vis('wx') && S.mode === 'wx' && WXR()) {
    const R = rivNow(), Z = AR.CASES[S.cas], D = S.mk ? AR.diary(S.cas, S.px, S.pn) : null; setOut('#dec', `<b class="h">${Z.n}</b><p>${Z.d}</p>`); $('#diaBox').hidden = !D;
    if (D) { const b = D.best; $('#catBox').style.setProperty('--c', CATC[D.cat]); setOut('#diaT', placeN()); setOut('#catBox', `<b>${AR.CATN[D.cat]}</b>${b ? `Highest IVT ${Math.round(b.mx)}, ${Math.round(b.h)} hours above 250. ` : `Highest IVT ${Math.round(D.mx)}. `}${AR.CATE[D.cat]} Rain in the data: ${Math.round(D.rain)} mm.`); drawDiary($('#diaCv'), S.cas, S.px, S.pn, S.t); drawScale($('#scaCv'), D); }
    drawSec($('#secCv')); drawProfile($('#profCv')); if (R) { const a = AR.across(R, S.cu); setOut('#cutT', `${Math.round(Math.max(0, a.km) / AR.NM / 10) * 10} NM from the coast: the river is about ${fmt(Math.round(a.w / 10) * 10)} km wide and carries ${fmt(Math.round(a.flow / 5e6) * 5)} million kg of water per second. That is ${amz(a.flow).replace(' × ', ' times the ')}.`); } else setOut('#cutT', 'At this time no river reaches this coast.');
  }
  if (vis('hill') && S.mode === 'hill' && ready()) { const L = AR.BLK[S.cas].pts.find(q => q[0] === S.pt), Z = AR.CASES[S.cas], v = L ? siteRain(L) * S.hr : 0; setOut('#hillBox', L ? `<b>${L[0]}: ${fmt(Math.round(v / 5) * 5)} mm in ${Math.round(S.hr)} h</b>${v > 200 ? 'As much as falls in several months in many places. Floods and landslides are likely.' : v > 80 ? 'Rivers rise and slopes get soft.' : v > 20 ? 'A rainy day, nothing special.' : 'Hardly any rain here.'} Measured in reality: ${Z.mm} mm in ${Z.mh} h (${Z.mp}).` : 'Tap a place on the block.'); $('#hillBox').style.setProperty('--c', v > 200 ? '#d3263f' : v > 80 ? '#c2790a' : '#1d6fe0'); drawHill($('#hilCv')); }
  if (vis('port') && S.mode === 'port' && ready()) { const q = BLOCK.now.q, e = $('#portBox'); e.style.setProperty('--c', STC[q.st]); setOut('#portBox', `<b>${AR.PST[q.st]}</b>${{ cross: `${Math.round(q.best.x)} kt across the best runway with gusts.`, shear: `${Math.round(q.sh)} kt change of wind between the runway and 1,600 ft.`, rain: 'Expect standing water on the runway and poor visibility.', ok: 'Watch the wind aloft and the rain that is still to come.' }[q.st]}`); setOut('#metT', q.ic + ' ' + AR.metar(q)); drawPort($('#prtCv')); }
  if (vis('fly') && S.mode === 'fly' && WXR()) { drawPro($('#proCv')); const F = FT2, e = $('#flyBox'); e.style.setProperty('--c', F.ice > 100 ? '#7c3aed' : '#1d9d55'); setOut('#flyBox', `<b>${F.ice > 5 ? `${Math.round(F.ice / 10) * 10} NM with icing` : 'No icing at this level'}</b>${fmt(F.nm)} NM in ${hmS(F.h)} h, on average ${Math.abs(Math.round(F.wc))} kt ${F.wc < 0 ? 'headwind' : 'tailwind'}. ${fmt(Math.round(F.riv / 10) * 10)} NM of it above the river.`); }
}

/* ---------- Bedienung ---------- */
const need = m => { if (S.mode !== m) setMode(m); };
const casH = Object.entries(AR.CASES).map(([k, s]) => `<button type="button" data-k="${k}">${s.n}<small>${s.s}</small></button>`).join('');
function setCas(k) { S.cas = k; S.play = false; S.t = AR.CASES[k].t0; if (S.mode === 'fly') { S.route = AR.ROUTE0[k]; S.u = 0.5; } else if (S.mode === 'hill') { hillSet(); S.pt = AR.BLK[k].pts[{ des: 0, cal: 4, bc: 2, vaia: 2 }[k]][0]; } else { S.at = AT0[k]; S.mk = true; } if (S.mode !== 'hill') loadWx(k); go(S.view); syncUi(); }
for (const [id, m] of [['#casPick', 'wx'], ['#casPick2', 'fly'], ['#casPick3', 'hill']]) { $(id).innerHTML = casH; $(id).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { need(m); setCas(b.dataset.k); } }); }
const pickOf = (id, html, m, f) => { $(id).innerHTML = html; $(id).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { need(m); f(b.dataset.k); refresh(); syncUi(); } }); };
const rtH = () => Object.entries(AR.ROUTES).filter(q => q[1][0] === REGN()).map(([k, [, a, b]]) => `<button type="button" data-k="${k}">${a} to ${b}</button>`).join('');
$('#rtPick').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { need('fly'); S.route = b.dataset.k; go(S.view); syncUi(); } });
pickOf('#aptPick', Object.entries(AR.PORTS).map(([k, q]) => `<button type="button" data-k="${k}">${k}<small>${AR.CASES[q.c].s.split(', ')[1]}</small></button>`).join(''), 'port', k => { S.apt = k; S.play = false; if (S.cas !== AR.PORTS[k].c) { S.cas = AR.PORTS[k].c; S.t = AR.CASES[S.cas].t0; loadWx(S.cas); } go(S.view); });
$('#siteP').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { need('hill'); S.pt = b.dataset.k; refresh(); syncUi(); } });
for (const [id, k, m] of [['#cloudBtn', 'cloud', 'wx'], ['#hazeBtn', 'haze', 'wx'], ['#isoBtn', 'iso', 'wx'], ['#axBtn', 'axis', 'wx'], ['#hcBtn', 'hc', 'hill']]) $(id).addEventListener('change', e => { need(m); S[k] = e.target.checked; if ((k === 'cloud' || k === 'haze') && S.view === 'map' && S[k]) go('sky'); refresh(); syncUi(); });
for (const [id, k, m] of [['#flowSeg', 'flow', 'wx'], ['#laySeg', 'lay', 'wx'], ['#hlSeg', 'hl', 'hill'], ['#flSeg', 'fl', 'fly'], ['#backSeg', 'back', 'fly']]) $$(id + ' [data-k]').forEach(b => b.addEventListener('click', () => { need(m); const v = b.dataset.k; S[k] = k === 'fl' ? +v : k === 'back' ? v === '1' : v; if (k === 'lay' && v && S.view !== 'map' && S.view !== 'coast') go('map'); if (k === 'flow' && S.view === 'cut') go('sky'); if (m === 'fly' && S.view !== 'map') go(S.view); refresh(); syncUi(); }));
for (const [k, m] of [['cu', 'wx'], ['iv', 'hill'], ['ang', 'hill'], ['fz', 'hill']]) $('#' + k + 'Sl').addEventListener('input', e => { need(m); S.play = false; S[k] = +e.target.value; if (k === 'cu') { S.axis = true; if (S.view === 'cut') { go('cut', true); } else if (S.view === 'coast') go('sky'); } refresh(); syncUi(); });
// Antippen der Zeichnungen: Zeit oder Ort auf der Strecke wählen
const cvU = (e, c, a, b) => { const r = c.getBoundingClientRect(); return clamp(((e.clientX - r.left) / r.width * c.width - a) / (c.width - a - b), 0, 1); }, jump = t => { S.play = false; S.t = clamp(Math.round(t), 0, W0().end); refresh(); syncUi(); };
$('#diaCv').addEventListener('click', e => { if (WXR()) { need('wx'); jump(cvU(e, $('#diaCv'), 70, 14) * W0().end); } }); $('#prtCv').addEventListener('click', e => { need('port'); if (WXR()) jump(cvU(e, $('#prtCv'), 56, 14) * W0().end); }); $('#proCv').addEventListener('click', e => { need('fly'); S.play = false; S.u = cvU(e, $('#proCv'), 84, 12); refresh(); follow(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
const barOn = () => !hid() && ready();
// Zeitleiste je Reiter: [Feld, Anfang, Ende, Schritt, Sekunden für alles]
const BAR = () => { const E = WXR() ? W0().end : 96; return { wx: ['t', 0, E, 1, 24], hill: ['hr', 0, 96, 1, 14], port: ['t', 0, E, 1, 24], fly: ['u', 0, 1, 0.005, 24] }[S.mode]; };
const cap3 = () => S.mode === 'wx' || S.mode === 'port' ? AR.dayS(S.cas, S.t) + ' ' + String(AR.date(S.cas, S.t).getUTCHours()).padStart(2, '0') + 'Z' : S.mode === 'hill' ? `${Math.round(S.hr)} h` : `${Math.round(S.u * (FT2 ? FT2.nm : 0))} NM`;
function togglePlay() { if (!barOn()) return; const [k, a, b] = BAR(); if (!S.play && S[k] >= b - (b - a) * 0.004) S[k] = a; S.play = !S.play; refresh(); syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { if (!barOn()) return; const [k, a] = BAR(); S[k] = a; S.play = true; refresh(); follow(); syncUi(); });
const tSl = $('#tSl'), slSet = () => { const [k, a, b, st] = BAR(); tSl.min = a; tSl.max = b; tSl.step = st; tSl.value = S[k]; }; tSl.addEventListener('input', () => { S.play = false; S[BAR()[0]] = +tSl.value; refresh(); follow(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const RC = new T.Raycaster(); let dn = null;
function tap(cx, cy) {
  if (hid() || !ready()) return; const r = cv.getBoundingClientRect(); RC.setFromCamera(new T.Vector2((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2), camera); const o = RC.ray.origin, d = RC.ray.direction;
  if (S.mode === 'hill') { let b = phone() ? 46 : 36, q = null; for (const [i, L] of AR.BLK[S.cas].pts.entries()) { v3.copy(SITE[i].position).add(V(0, 1, 0)).project(camera); const m = Math.hypot((v3.x + 1) / 2 * r.width + r.left - cx, (1 - v3.y) / 2 * r.height + r.top - cy); if (m < b) { b = m; q = L; } } if (q) { S.pt = q[0]; refresh(); syncUi(); } return; }
  if (S.mode !== 'wx' || S.view === 'cut' || d.y > -0.02) return; const p = o.clone().addScaledVector(d, -o.y / d.y), x = p.x * UK, n = -p.z * UK; if (Math.abs(x) > AR.XW * 0.985 || Math.abs(n) > AR.NW * 0.98) return;
  let b = (phone() ? 190 : 110) * (S.view === 'coast' ? 0.55 : 1), q = null; for (const c of AR.CITY) { if (c.r !== REGN()) continue; const e = Math.hypot(c.x - x, c.y - n); if (e < b) { b = e; q = c; } } S.mk = true; S.at = q ? q.n : ''; S.px = q ? q.x : x; S.pn = q ? q.y : n; refresh(); syncUi();
}
cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; if (tw) settle(); }, true);
cv.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6 || performance.now() - dn[2] > 600) return; dn = null; tap(e.clientX, e.clientY); });
let siteK = '';
function syncUi() {
  const rk = REGN(); if ($('#rtPick')._k !== rk) { $('#rtPick')._k = rk; $('#rtPick').innerHTML = rtH(); } if (siteK !== S.cas) { siteK = S.cas; $('#siteP').innerHTML = AR.BLK[S.cas].pts.map(q => `<button type="button" data-k="${q[0]}">${q[0]}</button>`).join(''); }
  const pr = (id, v) => $$(id + ' [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v)));
  pr('#casPick', S.mode === 'wx' ? S.cas : ''); pr('#casPick2', S.mode === 'fly' ? S.cas : ''); pr('#casPick3', S.mode === 'hill' ? S.cas : ''); pr('#siteP', S.pt); pr('#rtPick', S.route); pr('#flowSeg', S.flow); pr('#laySeg', S.lay); pr('#aptPick', S.apt); pr('#hlSeg', S.hl); pr('#flSeg', S.fl); pr('#backSeg', S.back ? 1 : 0); for (const [id, k] of [['#cloudBtn', 'cloud'], ['#hazeBtn', 'haze'], ['#isoBtn', 'iso'], ['#axBtn', 'axis'], ['#hcBtn', 'hc']]) $(id).checked = S[k];
  if (S.mode === 'fly') { const [, a, b] = AR.ROUTES[S.route]; $('#backSeg [data-k="0"]').textContent = 'To ' + b; $('#backSeg [data-k="1"]').textContent = 'To ' + a; }
  for (const [k, t] of [['cu', S.cu < 0.03 ? 'at the coast' : S.cu > 0.97 ? 'at the start' : Math.round(S.cu * 100) + ' % of its length'], ['iv', S.iv + ' (' + ['below 250', 'weak', 'moderate', 'strong', 'extreme', 'exceptional'][Math.min(5, Math.floor(S.iv / 250))] + ')'], ['ang', S.ang ? `${Math.abs(S.ang)}° from the ${S.ang > 0 ? 'right' : 'left'}` : 'along the axis'], ['fz', ft(S.fz)]]) { $('#' + k + 'Sl').value = S[k]; setOut('#' + k + 'Out', t); }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  setOut('#hint', S.mode === 'wx' ? 'Tap any place on the map. Drag to rotate, scroll or pinch to zoom.' : S.mode === 'hill' ? 'Tap a place. Drag to rotate, scroll or pinch to zoom.' : 'Drag to rotate, scroll or pinch to zoom.'); $('#timebar').hidden = !barOn(); slSet(); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); if (barOn()) setOut('#tOut', cap3()); if (LES) LES.refresh(); changed();
}
function buildInfo() { const sp = [['Length', '2000 km and more'], ['Strong core', '400 to 600 km wide'], ['Main flow', 'lowest 3 km'], ['Threshold', 'IVT 250 kg/m/s'], ['At the same time', '3 to 5 per hemisphere'], ['Share', 'over 90 % of the poleward vapour'], ['Vapour in the column', 'over 20 mm'], ['Scale', 'AR 1 to AR 5']]; $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse ---------- */
let wasPh = phone();
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); volSize();
  if (booted && (Math.abs(a0 - camera.aspect) > 0.08 || wasPh !== phone())) { wasPh = phone(); go(S.view, true); } changed();
}
window.addEventListener('resize', resize);
const reTheme = () => { applyTheme(); inkKey = panKey = lesK = ''; refresh(); };
new MutationObserver(reTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', reTheme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, slow = 0;
function frame(now, dt) {
  clock.value = (clock.value + dt) % 1000; PU.uTime.value = clock.value;
  if (S.play && barOn()) { const [k, a, b, , sec] = BAR(); S[k] = Math.min(b, S[k] + dt * (b - a) / sec); if (S[k] >= b) { S.play = false; syncUi(); } updAll(); follow(); uiDirty = true; }
  if (AXL.visible) AXL.material.uniforms.uT.value = clock.value;
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (S.lift !== liftT) { S.lift = lerp(tw.l0, liftT, e); drawPlate(); updRaum(); } if (u >= 1) { tw = null; S.lift = liftT; updAll(); legend(); } camera.lookAt(controls.target); } else controls.update();
  stepFlow(dt); const vol = ready() && (isMap() ? S.lift > 0.03 && (S.mode === 'fly' || S.cloud || S.haze) : S.view !== 'map'); volQuad.visible = vol; if (S.mode === 'fly') updFlight(); if (vol) drawVol();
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
  let k = null; if (!hid() && ready()) { if (S.mode === 'wx') k = S.view === 'map' ? null : { s: AR.dateS(S.cas, S.t), b: AR.CASES[S.cas].n, c: 'blue' }; else if (S.mode === 'hill') k = { s: AR.CASES[S.cas].s, b: S.cas === 'des' ? 'Lake District' : S.cas === 'cal' ? 'Sierra Nevada' : S.cas === 'bc' ? 'Coast Mountains' : 'Eastern Alps', c: 'blue' }; else if (S.mode === 'port') { const q = BLOCK.now.q; k = { s: AR.dateS(S.cas, S.t), b: AR.PST[q.st], c: { cross: 'red', shear: 'amber', rain: 'blue', ok: 'green' }[q.st] }; } else if (FT2) k = { s: AR.dateS(S.cas, S.t), b: `${FT2.A.n} to ${FT2.B.n}, ${hmS(FT2.h)} h`, c: FT2.ice > 100 ? 'amber' : 'green' }; }
  const key = k ? k.s + k.b + k.c : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.c : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; if (k) $('#hint').classList.add('gone');
}

/* ---------- Los ---------- */
loadWx(S.cas); buildLessons(); buildInfo(); applyTheme();
// Das kleine Bild während einer Lektionsfrage (Handy) nur im Reiter Lektionen, sonst bliebe es nach einem Wechsel klein
let wasQuiz = false;
function quizAway(n) { const c = document.body.classList, q = c.contains('rl-quiz'); if (n !== 'lessons') { if (q) { wasQuiz = true; c.remove('rl-quiz'); } } else if (wasQuiz) { wasQuiz = false; if (LES && LES.current >= 0) c.add('rl-quiz'); } }
Rahmen.init({ onTab: n => { quizAway(n); if (booted) { if (n !== 'practice' && S.quiz) { quizOff(); refresh(); } if (n === 'wx' && S.mode === 'wx' && !S.mk) { S.mk = true; S.at = AT0[S.cas]; refresh(); } if (n === 'practice') newQuestion(); else if (n !== 'lessons' && n !== S.mode) setMode(n); } syncUi(); changed(); }, onLayout: resize });
S.halt = !!window.RIVER_STOP; resize(); buildViews(); go('sky', true); syncUi(); showScore(); booted = true;
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
