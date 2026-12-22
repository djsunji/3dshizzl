// Start: Beschriftungen, Ansichten, Anzeigen, Bedienung, Grösse, Bildschleife.

/* ---------- Wolken finden: nächste zusammenhängende Stelle einer Art, von einem Startpunkt aus ---------- */
const GUESS = { Cumulonimbus: () => { if (S.scn === 'storm') { const c = WX.cell(3, S.t); return [c.x, c.n]; } return [WX.coldX(-60, S.t) + 8, -60]; }, Fog: () => S.scn === 'high' ? WX.proj(7.7, 47.1) : [130, 520], Cirrus: () => S.scn === 'high' ? [150, 460] : [WX.coldX(-400, S.t) + 120, -400], Nimbostratus: () => { const q = WX.triple(S.t); return [q[0] + 260, WX.warmN(q[0] + 260, S.t) + 130]; }, Stratus: () => { const q = WX.triple(S.t); return [q[0] + 240, q[1] - 260]; }, Cumulus: () => [WX.coldX(180, S.t) - 480, 180], 'Clear sky': () => [430, -470] };
let SPOT = '', SPAT = [0, 0];
function spot(k) {
  const g = (GUESS[k] || (() => [0, 0]))(); let best = null; const R = 170;
  for (let dn = -R; dn <= R; dn += 17) { const n = clamp(g[1] + dn, -760, 760), L = columns(clamp(g[0] - 255, -960, 960), n, clamp(g[0] + 255, -960, 960), n), K = L.map(c => WX.kind(c, c.h)); for (let i = 4; i < 252; i++) { if (K[i] !== k || K[i - 3] !== k || K[i + 3] !== k) continue; const c = L[i]; if (c.x > 250 && c.n > 360) continue; /* dort liegt die Wertetafel */ const w = (k === 'Cumulonimbus' ? c.dbz * 4 + c.ctau : k === 'Cirrus' ? -90 * Math.abs(c.itau - 1.6) : k === 'Fog' ? 8 * c.ltau : 0) - 0.5 * Math.hypot(c.x - g[0], c.n - g[1]); if (!best || w > best[0]) best = [w, c.x, c.n]; } }
  if (best) { S.px = best[1]; S.pn = best[2]; } else { S.px = g[0]; S.pn = g[1]; } S.mark = true; SPOT = k; SPAT = [S.px, S.pn]; if (S.hc !== 'cut') S.cn = S.pn; placeMark(); return !!best;
}

/* ---------- Beschriftungen ---------- */
const yS = () => S.sheet ? SHEET + 0.5 : 6, atW = (x, n, y) => V(X3(x), y === undefined ? yS() : y, Z3(n)), wxOn = () => S.mode === 'wx' && !S.stack && !(S.quiz && !QZ.answered), inn = (x, n) => Math.abs(x) < 960 && Math.abs(n) < 760;
const lbM = label('Marker', '', '#ff2f86', () => V(X3(S.px), mkRing.position.y + 0.6, Z3(S.pn)), () => S.mode === 'wx' && S.mark && !S.stack && !(S.quiz && !QZ.answered), 0); lbM.d.setAttribute('data-ar-keep', '');
const frOn = () => wxOn() && S.scn === 'front' && S.view !== 'spot';
const lbCF = label('Cold front', '', '#1d6fe0', () => atW(WX.coldX(-330, S.t), -330), () => frOn() && inn(WX.coldX(-330, S.t), -330), 1);
label('Warm front', '', '#e0364b', () => { const x = WX.triple(S.t)[0] + 420; return atW(x, WX.warmN(x, S.t)); }, () => frOn() && inn(WX.triple(S.t)[0] + 420, 0), 1);
label('Occlusion', '', '#8b3fd6', () => { const n = WX.low(S.t)[1] - 120; return atW(WX.coldX(n, S.t), n); }, () => frOn() && inn(WX.low(S.t)[0], 0), 2);
label('Low', 'centre', '#5a6b80', () => atW(...WX.low(S.t)), () => frOn() && inn(...WX.low(S.t)), 2);
label('Warm sector', 'low cloud', '#e8590c', () => atW(WX.triple(S.t)[0] + 250, WX.triple(S.t)[1] - 330), () => frOn() && S.t < 11, 3);
label('Open cells', 'showers', '#0ea5b7', () => atW(WX.coldX(120, S.t) - 480, 120), () => frOn() && inn(WX.coldX(120, S.t) - 480, 120), 3);
label('Dry air', 'dark band', '#1d6fe0', () => atW(WX.coldX(20, S.t) - 370, 20), () => frOn() && S.ch === 'wv' && inn(WX.coldX(20, S.t) - 370, 0), 1);
const jetN = x => 380 - 0.42 * (x + 500) + 10.4 * S.t + 262;
label('Jet stream', 'sharp edge', '#e8590c', () => atW(-260, jetN(-260)), () => wxOn() && S.scn === 'high' && S.t < 12.1, 1);
label('Dry air', 'dark band', '#1d6fe0', () => atW(-60, jetN(-60) + 75), () => wxOn() && S.scn === 'high' && S.ch === 'wv', 1);
label('Snow', 'Alps', '#64748b', () => atW(...WX.proj(10.4, 46.75)), () => wxOn() && S.scn === 'high' && ['vis', 'fog'].includes(S.ch), 1);
label('Fog', 'Po valley', '#16a34a', () => atW(...WX.proj(10.3, 45.1)), () => wxOn() && S.scn === 'high', 1);
label('Fog', 'Swiss plateau', '#16a34a', () => atW(...WX.proj(7.7, 47.1)), () => wxOn() && S.scn === 'high', 2);
label('Sea fog', '', '#16a34a', () => atW(150, 560), () => wxOn() && S.scn === 'storm' && ['vis', 'ir'].includes(S.ch), 2);
label('Anvil', 'ice', '#7c3aed', () => { const c = WX.cell(3, S.t); return atW(c.x + 90, c.n + 30); }, () => wxOn() && S.scn === 'storm' && WX.cell(3, S.t).R > 50 && S.ch !== 'rad' && S.view !== 'spot', 1);
STK.forEach((m, i) => { const o = label(['Radar', 'Infrared', 'Visible'][i], ['rain', 'temperature', 'sunlight'][i], '#ff2f86', () => V(-62, m.position.y, 44), () => S.mode === 'wx' && S.stack, 1); o.d.setAttribute('data-ar-keep', ''); });
label('Meteosat', '35,786 km', '#c98a00', () => MTG.position.clone().add(V(0, S.view === 'sat' ? 2.4 : 5, 0)), () => S.mode === 'orbit' && S.sat === 'geo' && S.view !== 'pixel' && S.view !== 'earth', 1);
label('Geostationary orbit', '', '#c98a00', () => llv(70, 0, GR), () => S.mode === 'orbit' && S.view === 'space' && S.sat === 'geo', 3);
label('Metop', '817 km', '#16a34a', () => MOP.position.clone().multiplyScalar(1.08), () => S.mode === 'orbit' && S.sat === 'pol', 1);
const lbPx = label('Pixel', '', '#ff2f86', () => latDot.clone().multiplyScalar(1.03), () => S.mode === 'orbit' && S.view === 'pixel', 0); lbPx.d.setAttribute('data-ar-keep', '');
label('Radar Albis', '3,080 ft', '#0f9d58', () => V(0, H0 * RY + 8.6, 0), () => S.mode === 'radar', 1);
label('Alps', '', '#64748b', () => rP(75, 165, 6), () => S.mode === 'radar', 3); label('Lake Constance', '', '#1d6fe0', () => rP(65, 63, 1.4), () => S.mode === 'radar' && S.view !== 'tower', 5); label('Black Forest', '', '#64748b', () => rP(75, 335, 2.4), () => S.mode === 'radar', 5);
label('Bright band', 'melting snow', '#c02bd0', () => rP(70, S.az + 40, 2.05), () => S.mode === 'radar' && S.rw === 'strat', 1);
label('Shadow', 'beam blocked', '#5a6b80', () => rP(100, 160, 4.4), () => S.mode === 'radar' && S.el < 2 && S.prod === 'ppi' && S.rw === 'cells', 1);
const lbBm = label('Beam', '', '#0f9d58', () => { const r = Math.min(reach(S.az, S.el), 112); return rP(r, S.az, bH(r, S.el) + r * 0.5 * DEG); }, () => S.mode === 'radar' && !S.spin && S.prod === 'ppi' && S.view !== 'top', 1);
function updTexts() {
  if (S.mode === 'wx' && PRB && SNS) setLabel(lbM, SNS.kind, topOf(PRB) ? 'top ' + ftK(topOf(PRB)) : '');
  if (S.mode === 'orbit') { const g = WX.geoView(S.lat, 0, S.band); setLabel(lbPx, S.lat + '°N', S.band + ' × ' + g.along.toFixed(1) + ' km'); }
  if (S.mode === 'radar') { const r = Math.min(reach(S.az, S.el), 112); setLabel(lbBm, 'Beam ' + elS(S.el), ftK(bH(r, S.el)) + ' at ' + Math.round(r) + ' km'); }
}
const elS = e => (e < 0 ? '−' : '') + Math.abs(e) + '°', topOf = c => { let z = 0; for (const [t, q] of WX.layers(c)) if (q > 0.4) z = Math.max(z, t); return z; };

/* ---------- Ansichten ---------- */
const MV = {
  wx: [['all', 'Clouds', '3D'], ['image', 'Image', 'Image'], ['stack', 'All sensors', 'Stack'], ['cut', 'Cut open', 'Cut'], ['spot', 'Marker', 'Mark']],
  orbit: [['space', 'Orbit', 'Orbit'], ['sat', 'Satellite', 'Sat'], ['earth', 'Earth', 'Earth'], ['pixel', 'Pixels', 'Pixels']],
  radar: [['all', 'Overview', 'All'], ['side', 'From the side', 'Side'], ['top', 'Map', 'Map'], ['tower', 'Antenna', 'Radar']],
};
const HOME = { wx: 'all', orbit: 'space', radar: 'all' };
function buildViews() { const seg = $('#camSeg'), k = S.mode + (S.mode === 'orbit' ? S.sat : ''); if (seg._k === k) return; seg._k = k; seg.innerHTML = MV[S.mode].filter(v => !(S.mode === 'orbit' && S.sat === 'pol' && v[0] === 'pixel')).map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); })); }
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const asp = Math.max(0.45, camera.aspect), f = Math.max(1, 1.45 / asp), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k || f)) }), tn = Math.tan(camera.fov * DEG / 2);
  if (S.mode === 'orbit') {
    if (S.sat === 'pol') { if (id === 'sat') { const p = MOP.position.clone(), u = p.clone().normalize(); return { t: p, p: p.clone().multiplyScalar(1.24).add(V(-u.z, 0.25, u.x).multiplyScalar(7.5)) }; } return far(V(0, 0, 0), V(27, 12, 26).multiplyScalar(id === 'earth' ? 0.8 : 1)); }
    if (id === 'sat') return { t: geoPos.clone().add(V(-7, -0.2, -1.5)), p: geoPos.clone().add(V(7.4, 3.0, 5.6).multiplyScalar(Math.max(1, 1.15 / asp))) };
    if (id === 'earth') return far(V(0, 0, 0), V(GR * 0.62, 0, 0), Math.max(1, 1.1 / asp)); if (id === 'pixel') { const c = llv(0, Math.min(S.lat, 62), RU); return far(c.clone().multiplyScalar(0.97), llv(7, Math.min(S.lat * 0.72, 50), RU * 2.15), Math.max(1, 1.1 / asp)); }
    return far(V(32, 0, 0), V(42, 40, 104), Math.max(1, 1.35 / asp));
  }
  if (S.mode === 'radar') {
    if (id === 'top') return { t: V(0, 0, 1), p: V(0, Math.max(100 / tn, 104 / (tn * asp)) * 1.08, 1.5) }; if (id === 'tower') return far(V(0, H0 * RY + 4.5, 0), V(-19, 13, 21), Math.max(1, 1.2 / asp));
    if (id === 'side' || id === 'band') { const a = S.az * DEG, d = V(Math.sin(a), 0, -Math.cos(a)), s = V(-d.z, 0, d.x), c = d.clone().multiplyScalar(48).setY(8); return far(c, c.clone().addScaledVector(s, id === 'band' ? 112 : 128).add(V(0, id === 'band' ? 34 : 24, 0)), Math.max(1, 1.45 / asp)); }
    if (id === 'south') return far(V(4, 2, 38), V(-38, 66, -88)); return far(V(2, 2, 6), V(-52, 88, 158));
  }
  if (id === 'image') { const w = stage.clientWidth, side = phone() ? 0 : 0.06, d = Math.max(82 / tn, 103 / (tn * asp)) * 1.06; return { t: V(0, SHEET, 0.5 + (phone() ? -8 : 0)), p: V(0, SHEET + d, 1.2 + (phone() ? -8 : 0)) }; }
  if (id === 'stack') return far(V(0, 30, 0), V(-78, 84, 172)); if (id === 'cut') return far(V(-6, 8, Z3(S.cn)), V(-18, 34, Z3(S.cn) + 104));
  if (id === 'warm') { const x = X3(WX.triple(S.t)[0] + 330), z = Z3(S.cn); return far(V(x, 6, z - 4), V(x + 34, 34, z + 74)); }
  if (id === 'alps') { const p = WX.proj(8.6, 46.6); return far(atW(p[0], p[1], 2), atW(p[0] - 90, p[1] - 330, 34)); } if (id === 'jet') return far(atW(-120, jetN(-120) - 110, 9), atW(-820, jetN(-820) - 90, 48));
  if (id === 'spot') { const t = atW(S.px, S.pn, 6); return far(t, t.clone().add(V(-14, 21, 38))); }
  return far(V(0, 2, 6), V(-34, 104, 158));
}
let tw = null;
function go(id, instant) {
  S.view = id; if (S.mode === 'wx') { S.sheet = id === 'image'; S.stack = id === 'stack'; if (id === 'warm') { S.cn = WX.warmN(WX.triple(S.t)[0] + 330, S.t); } S.cut = id === 'cut' || id === 'warm'; if (id === 'spot') S.mark = true; }
  updAll(); const c = camPose(id); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  controls.minDistance = S.mode === 'orbit' ? (id === 'sat' ? 2 : 11.5) : 6; controls.maxDistance = S.mode === 'orbit' ? 420 : S.mode === 'radar' ? 700 : 760; controls.maxPolarAngle = S.mode === 'orbit' ? Math.PI : Math.PI * 0.49; controls.enableRotate = true;
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; sheetOp = S.sheet ? 1 : 0; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 };
  legend(); changed(); if (LES) LES.refresh();
}
function settle() { if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; controls.update(); } sheetOp = S.sheet ? 1 : 0; }

/* ---------- Alles neu ---------- */
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function updAll() { updWeather(); updOrbit(); updRadar(); skyU.uSpace.value = S.mode === 'orbit' ? 1 : 0; const d = S.mode === 'wx' ? 1 - PU.uDay.value : S.mode === 'radar' ? 1 - GU.uDay.value : 0; skyU.uDark.value = Math.max(isDark() ? 1 : 0, d > 0.6 ? 1 : 0); if (skyU.uDark.value !== skyU._d) { skyU._d = skyU.uDark.value; const h = THEME[skyU.uDark.value ? 'dark' : 'light']; skyU.uTop.value.set(h.top); skyU.uHor.value.set(h.hor); skyU.uBot.value.set(h.bot); } }
function refresh() { updAll(); legend(); updTexts(); changed(); }
function setMode(m, view) { if (S.mode !== m) { const k = { scn: S.scn }; Object.assign(S, DEF, k, { mode: m, t: S.t }); } refresh(); buildViews(); go(view || HOME[m]); }
const GREY = '<i class="rb" style="background:linear-gradient(90deg,#000,#fff)"></i>';
const CB = WX.DBZ.map(q => `<i style="background:${q[1]}"></i>`).join('');
function legend() {
  const el = $('#legend'); let h = ''; const L = c => c === 'vis' ? `<span class="rg">dark ${GREY} bright</span>` : c === 'ir' ? `<span class="rg">+28 °C ${GREY} −62 °C</span>` : c === 'irc' ? '<span class="rg">−32 <i class="rb" style="background:linear-gradient(90deg,#40a6f2,#0d33bf,#1abf40,#bfe626,#facc1a,#e6261a,#730514)"></i> −55 °C</span>' : c === 'wv' ? `<span class="rg">dry ${GREY} moist</span>` : c === 'fog' ? '<span><i class="bx" style="--c:#8fd9a8;opacity:1"></i>Fog, low water cloud</span>' : `<span class="rg cs">${CB}</span><span style="font-weight:500">10 · 20 · 30 · 40 · 50+ dBZ</span>`;
  if (S.mode === 'wx' && S.sheet) h = `<span>${CH[S.ch].n}</span>` + L(S.ch) + (S.ch2 ? `<span>Right: ${CH[S.ch2].n}</span>` + L(S.ch2) : ''); else if (S.mode === 'radar') h = L('rad') + (S.prod === 'ppi' ? '<span style="font-weight:500">Dark: beam blocked</span>' : ''); else if (S.mode === 'orbit' && S.sat === 'pol') h = '<span><i class="bx" style="--c:#42e283"></i>Scanned by day</span><span><i class="bx" style="--c:#78aaff"></i>Scanned at night</span>'; else if (S.mode === 'orbit') h = '<span><i style="--c:#ffbf33"></i>Limit of view, 81°</span>';
  if (el._h !== h) { el._h = h; el.innerHTML = h; } el.hidden = !h;
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const vals = () => { const q = SNS, d = WX.dbzCol(q.dbz); return [['Visible', q.mu < 0.02 ? 'no sunlight' : Math.round(q.gv * 100) + ' % bright'], ['Infrared', degC(q.ir) + ' · ' + (q.ir < -35 ? 'white' : q.ir < -8 ? 'light grey' : q.ir < 8 ? 'grey' : 'dark')], ['Radar', d ? Math.round(q.dbz) + ' dBZ' : 'no echo']]; };
function hud() {
  let t = '', h = '', c = ''; const hid = S.quiz && !QZ.answered;
  if (S.mode === 'wx') { if (S.mark && SNS && !S.stack) { t = hid ? 'At the marker' : SNS.kind; h = vals().map(v => row(...v)).join('') + (hid || !topOf(PRB) ? '' : row('Cloud top', ftK(topOf(PRB)), 0, 1)); c = 'Tap the map to move the marker.'; } }
  else if (S.mode === 'orbit') { t = S.sat === 'pol' ? 'Metop, polar orbit' : 'Meteosat, geostationary'; h = S.view === 'pixel' ? (() => { const g = WX.geoView(S.lat, 0, S.band); return row('Latitude', S.lat + '°N') + row('Looks down at', Math.round(g.vza) + '° slant') + row('Pixel north–south', g.along.toFixed(1) + ' km') + row('Shift at 40,000 ft', Math.round(WX.parallax(12.2, S.lat, 0)) + ' km', 0, 1); })() : S.sat === 'pol' ? row('Height', '817 km') + row('One orbit', '101 min') + row('Elapsed', Math.floor(ot / 60) + ' h ' + String(Math.floor(ot % 60)).padStart(2, '0') + ' min') : row('Height', '35,786 km') + row('One orbit', '23 h 56 min') + row('Full picture', '10 min') + row('Europe only', '2.5 min', 0, 1); }
  else if (!hid) { t = S.prod === 'max' ? 'Maximum of all beams' : 'Elevation ' + elS(S.el); h = S.prod === 'max' ? row('Volume scan', '5 min') + row('Range shown', '120 km') : [50, 120].map(r => row('Beam at ' + r + ' km', bH(r, S.el) < 0.5 ? 'on the ground' : ftK(bH(r, S.el)))).join('') + row('Width at 120 km', '2.1 km'); }
  setOut('#hudT', t); setOut('#hudTab', h); setOut('#hudCap', c); $('#hud').classList.toggle('empty', !h);
}

/* ---------- Menü ---------- */
const r2 = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
let panKey = '';
function drawPix() {
  const c = $('#pCv'), g = c.getContext('2d'), W = c.width, H = c.height, I = ink(), v = WX.geoView(S.lat, 0, S.band), k = 25; g.fillStyle = I[3]; g.fillRect(0, 0, W, H); g.font = '600 20px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const box = (x, w, h, col, t) => { const y = 122; g.fillStyle = col; g.globalAlpha = 0.28; g.fillRect(x - w / 2, y - h / 2, w, h); g.globalAlpha = 1; g.strokeStyle = col; g.lineWidth = 3; g.strokeRect(x - w / 2, y - h / 2, w, h); g.fillStyle = I[0]; g.fillText(t[0], x, H - 48); g.fillStyle = I[1]; g.fillText(t[1], x, H - 20); };
  const s = Math.min(k, 220 / v.along); box(W * 0.27, S.band * s, S.band * s, '#c98a00', ['Below the satellite', S.band + ' × ' + S.band + ' km']); box(W * 0.73, v.across * s, v.along * s, '#d6246e', ['At ' + S.lat + '° latitude', v.across.toFixed(1) + ' × ' + v.along.toFixed(1) + ' km']);
}
function drawPanels(now) {
  if (now - lastPanel < 350) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden, key = [JSON.stringify([S.scn, S.play ? S.t.toFixed(1) : S.t, S.px, S.pn, S.mark, S.cn, S.lat, S.band, S.sat, S.rw, S.el, S.az, S.ducts, S.mode, S.ch]), isDark(), !!AH, !!HG, $('.ar-tab[aria-selected=true]').dataset.tab].join(); if (key === panKey) return; panKey = key;
  if (vis('images') && S.mode === 'wx') { drawCutCv($('#xCv')); setOut('#mTbl', S.mark && SNS ? r2('Cloud', SNS.kind) + vals().map(v => r2(...v)).join('') + (topOf(PRB) ? r2('Cloud top', ftK(topOf(PRB))) : '') : r2('Tap the map to set the marker', '')); }
  if (vis('orbit')) { drawPix(); setOut('#oTbl', S.sat === 'pol' ? r2('Height', '817 km') + r2('Period', '101 min') + r2('Area seen', 'strip of about 2,900 km') + r2('Same place again', 'a few times a day') + r2('Poles', 'every orbit') : r2('Height', '35,786 km') + r2('Period', '23 h 56 min') + r2('Area seen', 'one third of the Earth') + r2('Same place again', 'every 10 min') + r2('Poles', 'never')); setOut('#pRes', `<b>${WX.parallax(12.2, S.lat, 0).toFixed(0)} km parallax</b>A cloud top at 40,000 ft appears that far too far north at ${S.lat}°.`); }
  if (vis('radar')) drawRHI($('#rCv'));
}

/* ---------- Bedienung ---------- */
const pickB = (id, L, k) => { $(id).innerHTML = L.map(([v, n, s]) => `<button type="button" data-k="${v}">${n}${s ? `<small>${s}</small>` : ''}</button>`).join(''); $$(id + ' [data-k]').forEach(b => b.addEventListener('click', () => { k(b.dataset.k); syncUi(); })); };
const need = (m, v) => { if (S.mode !== m) setMode(m, v); };
pickB('#chPick', Object.entries(CH).map(([k, c]) => [k, c.n, c.s]), k => { need('wx'); act('ch:' + k); });
pickB('#chanSeg', Object.entries(CH).map(([k, c]) => [k, { vis: 'VIS', ir: 'IR', irc: 'IR colour', wv: 'WV', fog: 'Fog', rad: 'Radar' }[k]]), k => act('ch:' + k));
$$('#ch2Seg [data-k]').forEach(b => b.addEventListener('click', () => { need('wx'); S.ch2 = b.dataset.k === S.ch ? '' : b.dataset.k; if (S.view !== 'image') go('image'); refresh(); syncUi(); }));
pickB('#scnPick', Object.entries(WX.SCN).map(([k, s]) => [k, s.n]), k => { need('wx'); S.scn = k; S.mark = false; refresh(); });
pickB('#satPick', [['geo', 'Meteosat', 'Geostationary'], ['pol', 'Metop', 'Polar']], k => { need('orbit'); act('sat:' + k); buildViews(); });
pickB('#rwPick', Object.entries(RW).map(([k, s]) => [k, s.n, s.s]), k => { need('radar'); act('rw:' + k); });
$('#elSeg').innerHTML = EL.map(e => `<button type="button" data-k="${e}">${elS(e)}</button>`).join('');
$('#dbzLeg').innerHTML = WX.DBZ.map(q => `<span><i class="bx" style="--c:${q[1]}"></i>${q[0]}+ dBZ, ${q[2]}</span>`).join('');
$$('#elSeg [data-k]').forEach(b => b.addEventListener('click', () => { need('radar'); act('el:' + b.dataset.k); }));
$$('#prodSeg [data-k]').forEach(b => b.addEventListener('click', () => { need('radar'); act('prod:' + b.dataset.k); }));
$$('#bandSeg [data-k]').forEach(b => b.addEventListener('click', () => { need('orbit'); S.band = +b.dataset.k; refresh(); syncUi(); }));
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); refresh(); syncUi(); });
sl('#splitSl', v => { S.split = v; }); sl('#cnSl', v => { need('wx'); S.cn = v; if (S.view === 'cut') { const c = camPose('cut'); tw = null; camera.position.copy(c.p); controls.target.copy(c.t); } });
sl('#latSl', v => { need('orbit', 'pixel'); if (S.sat !== 'geo') { S.sat = 'geo'; buildViews(); } S.lat = v; go('pixel', S.view === 'pixel'); }); sl('#azSl', v => { need('radar'); S.az = v; S.spin = false; });
const sw = (id, m, f) => $(id).addEventListener('change', e => { need(m); f(e.target.checked); refresh(); syncUi(); });
sw('#cutBtn', 'wx', v => go(v ? 'cut' : 'all')); sw('#frBtn', 'wx', v => { S.fronts = v; if (v && S.scn !== 'front') S.scn = 'front'; }); sw('#spinBtn', 'radar', v => { S.spin = v; }); sw('#clBtn', 'radar', v => { S.clut = v; }); sw('#duBtn', 'radar', v => { S.ducts = v; if (v && S.el > 0.5) S.el = 0.5; });
const calc = () => { const r = +$('#brSl').value, e = +$('#beSl').value; setOut('#brOut', r + ' km'); setOut('#beOut', e + '°'); setOut('#bRes', `<b>${ftK(WX.beamH(r, e, 0))} above the radar</b>The beam is ${WX.beamW(r).toFixed(1)} km wide there. ${ftK(r * r / (2 * WX.KE))} of the height comes from the curved Earth.`); };
$('#brSl').addEventListener('input', calc); $('#beSl').addEventListener('input', calc); calc();
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', RUN = 12;
function togglePlay() { if (S.mode !== 'wx') return; if (!S.play && S.t >= RUN - 0.02) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; refresh(); syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; refresh(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
// Antippen: Marke, Strahl oder Breite setzen; am Bild lässt sich die rote Trennlinie ziehen
const RC = new T.Raycaster(); let dn = null, drag = false;
const hitY = (e, y) => { const r = cv.getBoundingClientRect(); RC.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera); return RC.ray.intersectPlane(new T.Plane(V(0, 1, 0), -y), V(0, 0, 0)); };
cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; if (S.mode === 'wx' && S.sheet && S.ch2) { const p = hitY(e, SHEET); if (p && Math.abs(p.x - (S.split * 200 - 100)) < 6) { drag = true; controls.enabled = false; } } }, true);
addEventListener('pointermove', e => { if (!drag) return; const p = hitY(e, SHEET); if (p) { S.split = clamp((p.x + 100) / 200, 0.02, 0.98); refresh(); syncUi(); } });
addEventListener('pointerup', () => { if (drag) { drag = false; controls.enabled = true; dn = null; } }, true);
cv.addEventListener('pointerup', e => {
  if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6 || performance.now() - dn[2] > 500 || (S.quiz && !QZ.answered)) return; dn = null;
  if (S.mode === 'orbit') return; const p = hitY(e, S.mode === 'wx' && S.sheet ? SHEET : S.mode === 'radar' ? H0 * RY : 0.5); if (!p) return;
  if (S.mode === 'radar') { if (Math.max(Math.abs(p.x), Math.abs(p.z)) > 100) return; S.az = (Math.round(Math.atan2(p.x, -p.z) / DEG) + 360) % 360; S.spin = false; } else { if (S.stack || Math.abs(p.x) > 99 || Math.abs(p.z) > 79) return; S.px = p.x * 10; S.pn = -p.z * 10; S.mark = true; if (S.view !== 'cut' && S.view !== 'warm') S.cn = S.pn; }
  refresh(); syncUi();
});
function syncUi() {
  const pr = (id, v) => $$(id + ' [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v)));
  pr('#chPick', S.mode === 'wx' && S.sheet ? S.ch : ''); pr('#chanSeg', S.ch); pr('#ch2Seg', S.ch2); pr('#scnPick', S.scn); pr('#satPick', S.sat); pr('#rwPick', S.rw); pr('#prodSeg', S.prod); pr('#elSeg', S.prod === 'ppi' ? S.el : ''); pr('#bandSeg', S.band);
  $('#chanSeg').hidden = !(S.mode === 'wx' && S.sheet); $('#splitBox').hidden = !S.ch2; $('#splitSl').value = S.split; setOut('#splitOut', Math.round(S.split * 100) + ' %'); $('#cnSl').value = S.cn; { const q = WX.unproj(0, S.cn)[1]; setOut('#cnOut', q.toFixed(1) + '°N'); }
  $('#cutBtn').checked = S.cut; $('#frBtn').checked = S.fronts && S.scn === 'front'; $('#spinBtn').checked = S.spin; $('#clBtn').checked = S.clut; $('#duBtn').checked = S.ducts; $('#latSl').value = S.lat; setOut('#latOut', S.lat + '°N'); $('#azSl').value = S.az; setOut('#azOut', String(Math.round(S.az)).padStart(3, '0') + '°');
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); $('#timebar').hidden = S.mode !== 'wx'; tSl.max = RUN; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#tOut', hm(WX.utc(S.scn, S.t)) + 'Z');
  if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Geostationary', '35,786 km, equator'], ['Full disc · Europe', 'every 10 · 2.5 min'], ['Polar orbit', '≈ 820 km, 101 min'], ['Visible', '0.6 µm, daylight only'], ['Infrared window', '10.8 µm, day and night'], ['Water vapour', '6.2 µm, upper air'], ['Swiss radar network', '5 radars, 20 elevations'], ['Volume scan', 'every 5 min'], ['Range', '246 km'], ['Beam width', '1°, 1.7 km per 100 km']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); volSize();
  if (Math.abs(a0 - camera.aspect) > 0.08 && LES) go(S.view, true); changed();
}
window.addEventListener('resize', resize);
const reTheme = () => { applyTheme(); skyU._d = -1; refresh(); };
new MutationObserver(reTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', reTheme);
texLoad.push(() => { if (LES) { refresh(); panKey = ''; } });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, slow = 0;
function frame(now, dt) {
  if (S.play && S.mode === 'wx') { S.t = Math.min(RUN, S.t + dt * 0.8); if (S.t >= RUN) { S.play = false; syncUi(); } updAll(); uiDirty = true; }
  animOrbit(dt); animRadar(dt); VU.uTm.value = 0;
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  sheetOp += clamp((S.sheet ? 1 : 0) - sheetOp, -dt * 1.8, dt * 1.8); sheet.visible = S.mode === 'wx' && sheetOp > 0.01; sheet.material.uniforms.uOp.value = sheetOp;
  const vol = S.mode === 'wx' ? sheetOp < 0.99 : S.mode === 'radar' && S.vol && S.view !== 'top' && S.rw !== 'clear'; volQuad.visible = vol; if (vol) S.mode === 'wx' ? drawVol(volMat, VU.uEye.value, VU.uInv.value) : drawVol(rVol, RVU.uEye.value, RVU.uInv.value);
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; updTexts(); hud(); if (S.mode === 'wx') { setOut('#tOut', hm(WX.utc(S.scn, S.t)) + 'Z'); if (document.activeElement !== tSl) tSl.value = S.t; } if (LES && LES.current >= 0) lesAfter(); call(); }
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
  let k = null; if (S.mode === 'wx' && !S.stack) k = { s: hm(WX.utc(S.scn, S.t)) + ' UTC', b: S.sheet ? CH[S.ch].n + (S.ch2 ? ' | ' + CH[S.ch2].n : '') : WX.SCN[S.scn].n }; else if (S.mode === 'radar') k = { s: RW[S.rw].n, b: S.prod === 'max' ? 'Maximum' : 'Elevation ' + elS(S.el) };
  const key = k ? k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on blue' : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; if (k) $('#hint').classList.add('gone');
}

/* ---------- Los ---------- */
const TAB_MODE = { images: 'wx', orbit: 'orbit', radar: 'radar' };
buildLessons(); buildInfo(); applyTheme(); let booted = false;
Rahmen.init({ onTab: n => { if (booted) { if (n !== 'practice' && S.quiz) quizOff(); if (n === 'practice') newQuestion(); else if (TAB_MODE[n] && TAB_MODE[n] !== S.mode) setMode(TAB_MODE[n], n === 'images' ? 'image' : undefined); } syncUi(); changed(); }, onLayout: resize });
resize(); refresh(); buildViews(); go('all', true); syncUi(); showScore(); booted = true;
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
