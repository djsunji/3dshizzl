// Start: Beschriftungen, Teile, Kameras, Anzeigen, Bedienung, Grösse, Bildschleife.

/* ---------- Beschriftungen ---------- */
const atLL = (p, lon, lat, dy) => { const q = ll(lon, lat); return P3(p, q[0], q[1], dy || 0.6); };
const surfOn = p => SURF[p].o.visible;
for (const L of WX.LEVELS) label(L.p + ' hPa', flS(L.fl), LCOL[L.p], () => S.mode === 'therm' && S.mast ? V(X3(S.px), Yz(L.p, mastA[L.p].userData.w ? mastA[L.p].userData.w.z : WX.isaZ(L.p)) + 0.2, Z3(S.pn)).addScaledVector(mastTip(L.p), 1) : S.view === 'top' ? V(BX0 + 6, 0.2, BZ1 - 1.5) : P3(L.p, WX.X0 + 60, WX.N0 + 60, 0.2),
  () => S.mode === 'therm' && S.mast ? MAST.visible && (S.view !== 'hodo' || L.p === S.l0 || L.p === S.l1) : S.mode === 'surf' && (surfOn(L.p) || (S.view === 'top' && L.p === S.lv)), L.p === S.lv ? 1 : 4);
const mastTip = p => { const a = mastA[p].userData.w; return a ? w3(a.u, a.v).multiplyScalar(WX.KTS * KL) : V(0, 0, 0); };
const waveS = () => S.mode === 'surf' && S.scn === 'wave' && S.view !== 'probe';
const onS = (lon, lat) => S.view === 'top' ? V(X3(ll(lon, lat)[0]), 0.3, Z3(ll(lon, lat)[1])) : atLL(S.lv, lon, lat);
label('Trough', 'low heights', '#1d6fe0', () => onS(8, 47), waveS, 2);
label('Ridge', 'high heights', '#e8590c', () => onS(-22, 49), waveS, 2);
label('Cut-off low', 'closed contours', '#1d6fe0', () => onS(-13, 39), () => S.mode === 'surf' && S.scn === 'cut', 2);
const tipOf = a => { a.updateWorldMatrix(true, false); const p = V(0, 0, 0); a.userData.hd.getWorldPosition(p); return p; };
label('Pressure gradient force', 'to the low', '#1d6fe0', () => tipOf(FA.p), () => FORCE.visible, 1);
label('Coriolis force', 'right of the wind', '#e8590c', () => tipOf(FA.c), () => FORCE.visible, 1);
label('Centrifugal force', 'outwards', '#7c3aed', () => tipOf(FA.f).add(FA.f.userData.hd.getWorldPosition(V(0, 0, 0)).sub(FA.f.position).setY(0).normalize().multiplyScalar(0.4)).addScaledVector(w3(PR.u, PR.v).normalize(), S.view === 'top' ? -9 : -4.4), () => FORCE.visible && FA.f.visible, 2);
const lbW = label('Wind', '', '#16a34a', () => tipOf(FA.w), () => FORCE.visible, 1);
const lbP = label('Marker', '', '#d6246e', () => ball.position.clone().add(V(0, 0.5, 0)), () => PROBE.visible && S.mode === 'surf' && !S.forces, 3);
const hodoL = () => Math.max(2.6, Math.max(TW.a.kt, TW.b.kt) * KL);
const lbLo = label('Lower wind', '', '#0ea5b7', () => tipOf(HODO.lo).add(V(-0.8 * hodoL(), 0, 0)), () => MAST.visible && S.view === 'hodo', 1), lbUp = label('Upper wind', '', '#e8590c', () => tipOf(HODO.up).add(V(-0.1 * hodoL(), 0, 0.42 * hodoL())), () => MAST.visible && S.view === 'hodo', 1);
const lbTh = label('Thermal wind', '', '#d6246e', () => HODO.th.position.clone().lerp(tipOf(HODO.th), 0.5).add(V(0, 0, S.view === 'hodo' ? -0.12 * hodoL() - Math.max(0, 3.5 - hodoL()) : 0)), () => MAST.visible && S.view !== 'all', 1);
const colTop = k => { const q = ll(...COLP[k]); return V(X3(q[0]), colY(500, k) + 0.5, Z3(q[1])); };
const lbCW = label('Warm column', '', '#e8590c', () => colTop('warm'), () => COLS.visible, 1), lbCC = label('Cold column', '', '#1d6fe0', () => colTop('cold'), () => COLS.visible, 1);
const coreAt = () => { const L = axis('pf'); return L.reduce((a, b) => Math.abs(b.lon - S.lon) < Math.abs(a.lon - S.lon) ? b : a); };
const secOn = () => SECM.visible;
const lbCore = label('Core', '', '#e0364b', () => { const c = coreAt(); return V(X3(c.x), Yp(c.p, c.x, c.n) + 0.3, Z3(c.n)); }, () => S.mode === 'jet' && secOn() && S.view !== 'top', 1);
label('Tropopause', 'break at the jet', '#7c3aed', () => { const s = secData(), i = Math.floor(s.nx * 0.2); return secPt(s.b + (s.a - s.b) * i / (s.nx - 1), s.P[i]); }, secOn, 3);
label('Cold air', '', '#1d6fe0', () => secPt(Math.min(SG.b - 4, coreAt().lat + 9), 620), () => secOn() && S.view === 'sect', 3);
label('Warm air', '', '#e8590c', () => secPt(coreAt().lat - 8, 620), () => secOn() && S.view === 'sect', 3);
const jetPt = (k, lon) => { if (S.view === 'top') { const s = sigStat(k, lon); return V(X3(s.x), 0.3, Z3(s.n)); } const L = axis(k), c = L.reduce((a, b) => Math.abs(b.lon - lon) < Math.abs(a.lon - lon) ? b : a); return V(X3(c.x), Yp(c.p, c.x, c.n) + 1.6, Z3(c.n)); };
label('Polar front jet', '80 kt and 120 kt', '#e8590c', () => jetPt('pf', -24), () => S.mode === 'jet' && S.tube && S.view !== 'sect' && S.view !== 'top', 1);
label('Subtropical jet', '80 kt', '#0ea5b7', () => jetPt('st', 14), () => S.mode === 'jet' && ((S.tube && S.view !== 'sect' && !S.cirrus) || S.view === 'top'), 2);
label('CAT', 'shear above the limit', '#c2253b', () => { const c = coreAt(); return secOn() ? secPt(c.lat + 3.2, c.p * 1.08) : jetPt('pf', 2).add(V(0, -1, -2)); }, () => S.mode === 'jet' && S.cat && S.view !== 'top', 2);
label('Cirrus', 'warm side', '#64748b', () => jetPt('pf', -14).add(V(0, -1.6, 3.4)), () => S.mode === 'jet' && S.cirrus && S.view !== 'top', 2);
const lbA = label('True altitude', '', '#d6246e', () => OWN.position.clone().add(V(0, 0.6, 0)), () => S.mode === 'fly' && !(S.quiz && !QZ.answered), 1);
const lbR = label('Start height', '', '#5a6b80', () => { const q = FL.pts[Math.min(160, Math.floor(clamp(S.t / RUN + 0.12, 0, 1) * 160))]; return V(X3(q.x), flY(FL.pts[0].z) + 0.4, Z3(q.n)); }, () => S.mode === 'fly' && !!FL && S.t / RUN > 0.25 && S.view !== 'top', 3);
const lbE1 = label('Start', '', '#2b8a3e', () => V(X3(FL.A[0]), 0.3, Z3(FL.A[1])), () => S.mode === 'fly' && !!FL, 4), lbE2 = label('End', '', '#2b8a3e', () => V(X3(FL.B[0]), 0.3, Z3(FL.B[1])), () => S.mode === 'fly' && !!FL, 4);
function updTexts() {
  if (PR) { setLabel(lbW, 'Wind', WX.windS(PR.dir, PR.kt)); setLabel(lbP, S.quiz && !QZ.answered ? 'Marker' : dam(PR.z) + ' dam', S.quiz && !QZ.answered ? '' : WX.windS(PR.dir, PR.kt)); }
  if (TW && MAST.visible) { setLabel(lbLo, 'Lower wind', S.l0 + ' hPa · ' + WX.windS(TW.a.dir, TW.a.kt)); setLabel(lbUp, 'Upper wind', S.l1 + ' hPa · ' + WX.windS(TW.b.dir, TW.b.kt)); setLabel(lbTh, 'Thermal wind', WX.windS(TW.dir, TW.kt)); lbLo.d.style.setProperty('--c', LCOL[S.l0]); lbUp.d.style.setProperty('--c', LCOL[S.l1]); }
  if (COLS.visible) { setLabel(lbCW, 'Warm column', fmt(colD.warm.th) + ' m'); setLabel(lbCC, 'Cold column', fmt(colD.cold.th) + ' m'); }
  if (S.mode === 'jet') { const c = coreAt(); setLabel(lbCore, 'Core', Math.round(c.kt / 5) * 5 + ' kt · ' + flS(Math.round(plv(c.p) / 10) * 10)); }
  if (S.mode === 'fly' && FN) { setLabel(lbA, 'True altitude', ftS(FN.ft)); const n = FL.r.n.split(' → '); setLabel(lbE1, n[0], ''); setLabel(lbE2, n[1], ''); setLabel(lbR, 'Start height', ftS(FL.pts[0].ft)); }
}

/* ---------- Ansichten ---------- */
const MV = {
  surf: [['all', 'Overview', 'All'], ['side', 'From the side', 'Side'], ['top', 'Chart', 'Chart'], ['probe', 'Marker', 'Marker']],
  therm: [['all', 'Overview', 'All'], ['mast', 'Wind mast', 'Mast'], ['hodo', 'Arrows', 'Arrows'], ['cols', 'Air columns', 'Cols']],
  jet: [['all', 'Overview', 'All'], ['sect', 'Cross-section', 'Cut'], ['along', 'Along the jet', 'Along'], ['top', 'Map', 'Map']],
  fly: [['all', 'Overview', 'All'], ['side', 'From the side', 'Side'], ['follow', 'Follow', 'Follow'], ['top', 'Map', 'Map']],
};
function buildViews() {
  const seg = $('#camSeg'); if (seg._k !== S.mode) { seg._k = S.mode; seg.innerHTML = MV[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (b.dataset.v === 'cols') { S.cols = true; S.mast = false; } else if (S.mode === 'therm' && b.dataset.v !== 'all') { S.cols = false; S.mast = true; } if (b.dataset.v === 'sect') S.sect = true; go(b.dataset.v); refresh(); syncUi(); })); }
}
const phone = () => matchMedia('(max-width:820px)').matches;
function followPose() {
  const p = OWN.position.clone(), a = OWN.rotation.y, d = V(Math.cos(a), 0, -Math.sin(a)), s = V(-d.z, 0, d.x);
  return { t: p.clone().addScaledVector(d, 1), p: p.clone().addScaledVector(d, -9).addScaledVector(s, 5).add(V(0, 4.2, 0)) };
}
function camPose(id) {
  const asp = Math.max(0.45, camera.aspect), f = Math.max(1, 1.3 / asp), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k || f)) });
  if (id === 'top') return { t: V(0, 0, 1), p: V(0, Math.max(92, 112 / asp), 1.2) };
  if (id === 'follow') return followPose();
  if (id === 'side') { if (S.mode === 'fly') { const west = V(X3((FL.A[0] + FL.B[0]) / 2), flY(FL.pts[80].z) - 1.5, Z3((FL.A[1] + FL.B[1]) / 2)); return S.route === 'east' || S.route === 'west' ? far(west, west.clone().add(V(0, 5, 62))) : far(west, west.clone().add(V(48, 5, 9)), Math.max(1, 1.25 / asp)); } if (S.cols) { const c = camPose('cols'); c.p.y = 7.5; c.t.y = 6.5; return c; } return far(V(0, S.stack ? 11 : 7, 2), V(-52, S.stack ? 22 : 17, 78)); }
  if (id === 'probe') { const y = Yz(PR.p, PR.z), t = V(X3(S.px), y, Z3(S.pn)); return far(t, t.clone().add(V(-9, 21, 25)), Math.max(1, 1.2 / asp)); }
  if (id === 'mast') { const t = V(X3(S.px) + 3.5, 11, Z3(S.pn)); return far(t, t.clone().add(V(-12, 13, 42)), Math.max(1, 1.2 / asp)); }
  if (id === 'hodo') { const o = V(X3(S.px), 0, Z3(S.pn)), k = KL * WX.KTS / 2, L = Math.max(2.6, Math.max(TW.a.kt, TW.b.kt) * KL), t = o.clone().add(w3(TW.b.u * k, TW.b.v * k)); return far(t, t.clone().add(V(-1, L * 2.6 + 2.5, L * 1.8 + 2.2)), Math.max(1, 1.25 / asp)); }
  if (id === 'cols') { const t = V(2.5, 5, 1.5); return far(t.clone().add(V(4, 2.5, -4.6)), t.clone().add(V(46, 21, 35)), Math.max(1, 1.2 / asp)); }
  if (id === 'sect') {    // Schnitt links von der Wertetafel, Kaltluft links
    secData(); const n = secPt(SG.b, 1000), s = secPt(SG.a, 1000), m = n.clone().add(s).multiplyScalar(0.5), L = n.distanceTo(s) / 2, w = stage.clientWidth, free = w > 640 ? Math.max(0.7, (w - 270) / w) : 1, tn = Math.tan(camera.fov * DEG / 2);
    const d = Math.max(76, L / (tn * asp * free * 0.95)), sh = Math.max(0, Math.min(tn * asp * d * 0.96 - L, tn * asp * d * (1 - free))), r = s.clone().sub(n).setY(0).normalize(), t = V(m.x + r.x * sh, 15, m.z + r.z * sh);
    return { t, p: t.clone().add(V(-r.z * d, 2, r.x * d).multiplyScalar(Math.sign(r.z) || 1).setY(2)) };
  }
  if (id === 'along') { const L = axis('pf'), g = l => L.reduce((a, b) => Math.abs(b.lon - l) < Math.abs(a.lon - l) ? b : a), a = g(-44), b = g(-16), p = V(X3(a.x) - 13, Yp(a.p, a.x, a.n) + 6, Z3(a.n) + 7), t = V(X3(b.x), Yp(b.p, b.x, b.n) - 1.5, Z3(b.n)); return { t, p }; }
  if (id === 'cirrus') { const t = jetPt('pf', -12).add(V(2, -2.8, 3)); return far(t, t.clone().add(V(-8, 19, 15)), Math.max(1, 1.2 / asp)); }
  if (S.mode === 'jet') return far(V(2, 9, 0), V(-62, 42, 62));
  return far(V(0, S.mode === 'fly' ? 10 : 5, 1), V(-28, S.mode === 'fly' ? 47 : 52, 76));
}
let tw = null;
function go(id, instant) {
  S.view = id; updAll(); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
  legend(); changed(); if (LES) LES.refresh();
}
const following = () => S.view === 'follow' && S.mode === 'fly' && !tw;

/* ---------- Alles neu ---------- */
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function updAll() { updSurfs(); updProbe(); updWind(); updJet(); updFlight(); drawPlate(); PLATE.visible = true; }
function refresh() {
  setField(); updAll(); placeOwn(0); legend(); $('#timebar').hidden = S.mode !== 'fly'; updTexts(); changed();
}
function setMode(m, view) { if (S.mode !== m) { S.mode = m; S.t = 0; S.play = true; if (m === 'therm') { S.cols = false; S.mast = true; } if (m === 'jet') { S.sect = true; S.tube = true; } } refresh(); buildViews(); go(view && MV[m].some(v => v[0] === view) ? view : 'all'); }
function legend() {
  const el = $('#legend'), bar = (R, a, b) => { const n = 12, L = []; for (let i = 0; i <= n; i++) { const c = ramp(R, a + (b - a) * i / n); L.push(`rgb(${c.map(Math.round).join()})`); } return `<i class="rb" style="background:linear-gradient(90deg,${L.join()})"></i>`; };
  let h = '';
  if (S.mode === 'jet' && S.view === 'top') h = '<span><i style="--c:var(--ar-text)"></i>Jet core, 80 kt or more</span>' + (S.cat ? '<span><i class="ds" style="--c:#c2253b"></i>CAT area</span>' : '');
  else if (S.mode === 'jet') h = (S.tube && S.cirrus ? '<span><i class="bx" style="--c:#e0364b"></i>120 kt</span>' : S.tube && S.view !== 'sect' ? '<span><i class="bx" style="--c:#f2a516"></i>80 kt</span><span><i class="bx" style="--c:#e0364b"></i>120 kt</span><span><i class="bx" style="--c:#0ea5b7"></i>Subtropical jet, 80 kt</span>' : '') + (SECM.visible ? '<span><i style="--c:var(--ar-text)"></i>Isotachs (kt)</span><span><i class="ds" style="--c:#c2253b"></i>Isotherms (°C)</span><span><i style="--c:#7c3aed"></i>Tropopause</span>' : '') + (S.cat ? '<span><i class="bx" style="--c:#c2253b"></i>CAT likely</span>' : '');
  else if (S.mode === 'therm') h = S.cols ? `<span>Layer temperature</span><span class="rg">−40 °C ${bar(TMP, -40, 20)} +20 °C</span>` : '<span><i style="--c:#d6246e"></i>Thermal wind</span><span style="font-weight:500">Arrow length = wind speed</span>';
  else { const sl = slice(S.lv); h = S.col === 'height' ? `<span>Height of ${S.lv} hPa</span><span class="rg">${dam(sl.mn)} ${bar(HGT, 0, 1)} ${dam(sl.mx)} dam</span>` : S.col === 'temp' ? `<span>Temperature</span><span class="rg">−65 ${bar(TMP, -65, 22)} +22 °C</span>` : `<span>Wind speed</span><span class="rg">0 ${bar(SPD, 0, 200)} 200 kt</span>`; }
  if (el._h !== h) { el._h = h; el.innerHTML = h; } el.hidden = !h;
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const isaS = d => 'ISA ' + (Math.round(d) < 0 ? '−' : '+') + Math.abs(Math.round(d)), dirS = d => String(WX.r10(d)).padStart(3, '0') + '°';
function hud() {
  let t = '', h = '', c = '';
  if (S.mode === 'surf') { t = lvS(S.lv); if (!(S.quiz && !QZ.answered)) h = row('Contour height', dam(PR.z) + ' dam') + row('True altitude', ftS(PR.ft)) + row('Temperature', degC(PR.T) + ' · ' + isaS(PR.isaD), 0, 1) + row('Wind', WX.windS(PR.dir, PR.kt)) + (S.forces ? row('From contours only', Math.round(PR.gkt) + ' kt') : ''); c = 'At the marker. Tap the map to move it.'; }
  else if (S.mode === 'therm') { t = S.cols ? 'Thickness 1000–500 hPa' : 'Winds at the mast'; if (S.cols) h = row('Warm column', fmt(colD.warm.th) + ' m') + row('Mean temperature', degC(colD.warm.T), 0, 1) + row('Cold column', fmt(colD.cold.th) + ' m') + row('Mean temperature', degC(colD.cold.T), 0, 1); else if (!(S.quiz && !QZ.answered)) { h = row(S.l0 + ' hPa', WX.windS(TW.a.dir, TW.a.kt)) + row(S.l1 + ' hPa', WX.windS(TW.b.dir, TW.b.kt)) + row('Thermal wind', WX.windS(TW.dir, TW.kt)) + row('With height', turnS(), 0, 1); c = 'Tap the map to move the mast.'; } }
  else if (S.mode === 'jet') { const k = coreAt(); t = 'Polar front jet at ' + lonS(S.lon); h = row('Core', Math.round(k.kt / 5) * 5 + ' kt') + row('Level', flS(Math.round(plv(k.p) / 10) * 10) + ' · ' + Math.round(k.p / 10) * 10 + ' hPa') + row('Latitude', Math.round(k.lat) + '°N', 0, 1); c = 'Teaching values'; }
  else if (FN && S.quiz && !QZ.answered) t = '';
  else if (FN) { t = 'A321neo at ' + flS(lvOf(S.lv).fl); h = row('True altitude', ftS(FN.ft)) + row('Drift', Math.round(Math.abs(FN.drift)) < 1 ? 'none' : Math.round(Math.abs(FN.drift)) + '° ' + (FN.drift > 0 ? 'right' : 'left')) + row('Wind', WX.windS(FN.dir, FN.kt)) + row('Ground speed', Math.round(FN.gs) + ' kt') + row('Temperature', degC(FN.T) + ' · ' + isaS(FN.isaD), 0, 1); c = 'True airspeed ' + TAS + ' kt'; }
  setOut('#hudT', t); setOut('#hudTab', h); setOut('#hudCap', c); $('#hud').classList.toggle('empty', !h);
}
const lonS = l => Math.abs(l) + '°' + (l < 0 ? 'W' : l > 0 ? 'E' : '');
const turnS = () => Math.abs(TW.turn) < 8 ? 'no turn' : (TW.turn > 0 ? 'veers ' : 'backs ') + Math.round(Math.abs(TW.turn) / 5) * 5 + '°';

/* ---------- Menü ---------- */
const r2 = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
const CWIN = () => { const w = 3300, x = clamp(S.px, WX.X0 + w / 2, WX.X1 - w / 2), h = w * 0.72, n = clamp(S.pn, WX.N0 + h / 2, WX.N1 - h / 2); return [x - w / 2, x + w / 2, n + h / 2]; };
let panKey = '';
function drawPanels(now) {
  if (now - lastPanel < 400) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden;
  const key = [JSON.stringify([S.scn, S.lv, S.px, S.pn, S.l0, S.l1, S.lon, S.cat, S.iso, S.isot, S.route, S.mode]), isDark(), $$('.ar-tab[aria-selected=true]')[0].dataset.tab].join(); 
  if (key !== panKey) {
    panKey = key;
    if (vis('levels')) { const c = $('#lCv'); drawChart(c.getContext('2d'), c.width, c.height, { p: S.lv, w: CWIN(), base: true, iso: S.isot, tach: true, barbs: 470, temps: true, fs: 20, mark: [{ x: S.px, n: S.pn, c: '#d6246e' }] }); const a = WX.at(F, S.px, S.pn, S.lv); setOut('#lTbl', r2('Contour height', dam(a.z) + ' dam = ' + ftS(a.ft)) + r2('Standard height', ftS(WX.isaZ(S.lv) * WX.FTM)) + r2('Temperature', degC(a.T) + ' · ' + isaS(a.isaD)) + r2('Wind', WX.windS(a.dir, a.kt)) + r2('Geostrophic wind', Math.round(a.gkt) + ' kt')); }
    if (vis('therm')) { probeNow(); updProbe(); const c = $('#hCv'); drawHodo(c.getContext('2d'), c.width, c.height); setOut('#tTbl', MLV.slice().reverse().map(p => { const a = WX.at(F, S.px, S.pn, p); return `<tr><td><i style="--c:${LCOL[p]}"></i>${p} hPa · ${flS(lvOf(p).fl)}</td><td>${WX.windS(a.dir, a.kt)}</td><td>${degC(a.T)}</td></tr>`; }).join('')); setOut('#tVer', `<b>${Math.abs(TW.turn) < 8 ? 'The wind hardly turns' : TW.turn > 0 ? 'Veering with height: warm advection' : 'Backing with height: cold advection'}</b>Thermal wind ${WX.windS(TW.dir, TW.kt)}. Cold air lies to the ${compass(TW.dir + 90)}.`); $('#tVer').style.setProperty('--c', Math.abs(TW.turn) < 8 ? '#5a6b80' : TW.turn > 0 ? '#c2410c' : '#1d6fe0'); }
    if (vis('jet')) { const c = $('#sCv'); drawSection(c.getContext('2d'), c.width, c.height, { fs: 24 }); }
    if (vis('fly')) { drawFly(); }
  }
  if (vis('fly') && S.mode === 'fly') drawFly();
}
const compass = d => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(((d % 360) + 360) % 360 / 45) % 8];
function drawFly() {
  if (!FL) return; const c = $('#fCv'), g = c.getContext('2d'), W = c.width, H = c.height, dark = isDark(), ink = dark ? '#eaf1fb' : '#0e1b2c', mut = dark ? '#8fa0bc' : '#5a6b80', L = 78, R = 14, T0 = 16, B = 46, P = FL.pts;
  const fts = P.map(p => p.ft), nom = lvOf(S.lv).fl * 100, lo = Math.floor((Math.min(...fts, nom) - 300) / 1000) * 1000, hi = Math.ceil((Math.max(...fts, nom) + 300) / 1000) * 1000, X = d => L + d / FL.L * (W - L - R), Y = f => T0 + (hi - f) / (hi - lo) * (H - T0 - B);
  g.clearRect(0, 0, W, H); g.font = '600 17px Inter, system-ui, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'right';
  for (let f = lo; f <= hi; f += 1000) { g.strokeStyle = dark ? '#22355a' : '#dce5f0'; g.lineWidth = 1; strokeLine(g, [[L, Y(f)], [W - R, Y(f)]]); g.fillStyle = mut; g.fillText(fmt(f), L - 8, Y(f)); }
  g.textAlign = 'center'; const nm = FL.nm; for (let d = 0; d < nm; d += nm > 1500 ? 500 : 300) g.fillText(d, X(d * WX.NM), H - 30); g.fillText('NM', W - R - 12, H - 30); g.fillText('True altitude (ft) along the track', L + (W - L - R) / 2, H - 9);
  g.strokeStyle = ink; g.lineWidth = 2.5; g.setLineDash([9, 6]); strokeLine(g, [[L, Y(nom)], [W - R, Y(nom)]]); g.setLineDash([]); g.strokeStyle = '#d6246e'; g.lineWidth = 4; strokeLine(g, P.map(p => [X(p.d), Y(p.ft)]));
  if (FN) { g.fillStyle = '#d6246e'; g.strokeStyle = dark ? '#0c1628' : '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(X(FN.d), Y(FN.ft), 8, 0, TAU); g.fill(); g.stroke(); }
  setOut('#fTbl', r2('Distance', Math.round(FL.nm) + ' NM') + r2('Mean wind component', (FL.wc < 0 ? '−' : '+') + Math.abs(Math.round(FL.wc)) + ' kt') + r2('Flight time', FRAGEN.hm(FL.h)) + r2('True altitude', ftS(P[0].ft) + ' → ' + ftS(P[160].ft)));
}

/* ---------- Bedienung ---------- */
const pickB = (id, L, k) => { $(id).innerHTML = L.map(([v, n, s]) => `<button type="button" data-k="${v}">${n}${s ? `<small>${s}</small>` : ''}</button>`).join(''); $$(id + ' [data-k]').forEach(b => b.addEventListener('click', () => k(b.dataset.k))); };
const need = m => { if (S.mode !== m) setMode(m); };
const scnL = Object.entries(WX.SCN).map(([k, s]) => [k, s.n, s.s]);
$$('.scnPick').forEach(e => { e.innerHTML = scnL.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join(''); e.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { S.scn = b.dataset.k; refresh(); go(S.view); syncUi(); })); });
pickB('#lvPick', WX.LEVELS.map(l => [l.p, l.p + ' hPa', flS(l.fl)]), k => { need('surf'); S.lv = +k; refresh(); syncUi(); });
pickB('#flvPick', WX.LEVELS.slice(2).map(l => [l.p, flS(l.fl), l.p + ' hPa']), k => { need('fly'); S.lv = +k; refresh(); syncUi(); });
pickB('#rtPick', Object.entries(WX.ROUTES).map(([k, r]) => [k, r.n, r.s]), k => { need('fly'); act('route:' + k); });
const segB = (id, key, f) => $$(id + ' [data-k]').forEach(b => b.addEventListener('click', () => { f && f(); S[key] = NUM.includes(key) ? +b.dataset.k : b.dataset.k; refresh(); syncUi(); }));
segB('#colSeg', 'col', () => need('surf')); segB('#windSeg', 'wind', () => need('surf')); segB('#isoSeg', 'iso', () => need('jet'));
$$('#laySeg [data-k]').forEach(b => b.addEventListener('click', () => { need('therm'); const q = b.dataset.k.split('-').map(Number); S.l0 = q[0]; S.l1 = q[1]; S.cols = false; S.mast = true; refresh(); syncUi(); }));
const sw = (id, key, m, f) => $(id).addEventListener('change', e => { need(m); S[key] = e.target.checked; f && f(); refresh(); syncUi(); });
sw('#stackBtn', 'stack', 'surf'); sw('#isotBtn', 'isot', 'surf'); sw('#forceBtn', 'forces', 'surf', () => { if (S.forces) go('probe'); }); sw('#colsBtn', 'cols', 'therm', () => { S.mast = !S.cols; go(S.cols ? 'cols' : 'mast'); });
sw('#catBtn', 'cat', 'jet'); sw('#cirBtn', 'cirrus', 'jet'); sw('#tubeBtn', 'tube', 'jet'); sw('#sectBtn', 'sect', 'jet');
$('#lonSl').addEventListener('input', e => { need('jet'); S.lon = +e.target.value; S.sect = true; refresh(); if (S.view === 'sect') go('sect', true); syncUi(); });
const calc = () => { const d = +$('#gSp').value, la = +$('#gLa').value; setOut('#gSpO', d + ' km'); setOut('#gLaO', la + '°'); setOut('#gRes', `<b>${Math.round(WX.geo(120 / d, la))} kt</b>Geostrophic wind for contours of 120 m, ${d} km apart, at ${la}° latitude.`); };
$('#gSp').addEventListener('input', calc); $('#gLa').addEventListener('input', calc); calc();
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.mode !== 'fly') return; if (!S.play && S.t >= RUN - 0.05) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; syncUi(); changed(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
// Antippen: Marke, Mast oder Schnitt versetzen
const RC = new T.Raycaster(); let dn = null;
cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; });
cv.addEventListener('pointerup', e => {
  if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6 || performance.now() - dn[2] > 500 || S.mode === 'fly' || (S.quiz && !QZ.answered)) return;
  const r = cv.getBoundingClientRect(); RC.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
  const L = S.mode === 'surf' && SURF[S.lv].o.visible ? [SURF[S.lv].o] : [], h = RC.intersectObjects(L.concat(PLATE.children))[0]; if (!h) return;
  const x = h.point.x * 100, n = -h.point.z * 100; if (!inside(x, n, 60)) return;
  if (S.mode === 'jet') { S.lon = clamp(Math.round(WX.unproj(x, n)[0] / 2) * 2, -40, 24); S.sect = true; } else { S.px = x; S.pn = n; if (S.mode === 'therm') { S.cols = false; S.mast = true; } }
  refresh(); syncUi(); if (LES) lesAfter();
});
function syncUi() {
  const pr = (id, v) => $$(id + ' [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v)));
  $$('.scnPick button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.scn)); pr('#lvPick', S.lv); pr('#flvPick', S.lv); pr('#rtPick', S.route); pr('#colSeg', S.col); pr('#windSeg', S.wind); pr('#isoSeg', S.iso); pr('#laySeg', S.l0 + '-' + S.l1);
  for (const [i, k] of [['#stackBtn', 'stack'], ['#isotBtn', 'isot'], ['#forceBtn', 'forces'], ['#colsBtn', 'cols'], ['#catBtn', 'cat'], ['#cirBtn', 'cirrus'], ['#tubeBtn', 'tube'], ['#sectBtn', 'sect']]) $(i).checked = S[k];
  $('#lonSl').value = S.lon; setOut('#lonOut', lonS(S.lon)); setOut('#lvName', lvS(S.lv));
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  $('#timebar').hidden = S.mode !== 'fly'; tSl.max = RUN; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['850 · 700 hPa', 'FL050 · FL100'], ['500 hPa', 'FL180'], ['300 · 250 · 200 hPa', 'FL300 · FL340 · FL390'], ['Thickness 1000–500 hPa', '≈ 20 m per °C'], ['Jet stream (WMO)', '60 kt or more'], ['Jet on the SIGWX chart', '80 kt or more'], ['Polar front jet', '≈ FL300, 40–60°'], ['Subtropical jet', '≈ FL390, 25–40°'], ['Moderate CAT likely', '5 kt per 1,000 ft'], ['', '40 kt per 150 miles']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a || 'or horizontally'}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  if (Math.abs(a0 - camera.aspect) > 0.12 && LES) go(S.view, true); changed();
}
window.addEventListener('resize', resize);
const reTheme = () => { applyTheme(); refresh(); };
new MutationObserver(reTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', reTheme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  if (S.play && S.mode === 'fly') { S.t = Math.min(RUN, S.t + dt); if (S.t >= RUN) { S.play = false; syncUi(); } uiDirty = true; }
  jetU.uT.value += dt; FLOW.material.uniforms.uT.value += dt; cirU.uT.value += dt;
  const p0 = OWN.position.clone(); placeOwn(dt);
  if (tw) {
    if (S.view === 'follow') { const c = followPose(); tw.p1 = c.p; tw.t1 = c.t; }
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else { if (following()) { const d = OWN.position.clone().sub(p0); if (d.length() < 20) { controls.target.add(d); camera.position.add(d); } } controls.update(); }
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; updTexts(); hud(); if (S.mode === 'fly' && FL) { setOut('#tOut', FN ? Math.round(FN.d / WX.NM) + ' NM' : ''); if (document.activeElement !== tSl) tSl.value = S.t; } if (LES && LES.current >= 0) lesAfter(); call(); }
  drawPanels(now); renderer.render(scene, camera); updLabels(); dirty = false;
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.halt) return; frame(now, dt); }
const callEl = $('#call');
function call() {
  let k = null; if (S.mode === 'fly' && FN && !(S.quiz && !QZ.answered)) { const d = Math.round((FN.ft - FL.pts[0].ft) / 100) * 100; k = { c: d < -300 ? 'amber' : d > 300 ? 'green' : 'blue', s: flS(lvOf(S.lv).fl) + ' on the altimeter', b: Math.abs(d) <= 300 ? 'True altitude ' + ftS(FN.ft) : fmt(Math.abs(d)) + ' ft ' + (d < 0 ? 'lower' : 'higher') + ' than at the start' }; }
  const key = k ? k.c + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.c : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; if (k) $('#hint').classList.add('gone');
}

/* ---------- Los ---------- */
const TAB_MODE = { levels: 'surf', therm: 'therm', jet: 'jet', fly: 'fly' };
setAt(-14, 47); buildLessons(); buildInfo(); applyTheme();
let booted = false;
Rahmen.init({ onTab: n => { if (booted) { if (n !== 'practice' && S.quiz) quizOff(); if (n === 'practice') newQuestion(); else if (TAB_MODE[n] && TAB_MODE[n] !== S.mode) setMode(TAB_MODE[n], n === 'therm' ? 'mast' : n === 'fly' ? 'side' : 'all'); } syncUi(); changed(); }, onLayout: resize });
resize(); refresh(); buildViews(); go('all', true); syncUi(); showScore(); booted = true;
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
