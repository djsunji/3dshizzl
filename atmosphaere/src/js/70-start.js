// Start: Teil wählen, Kameras, Anzeigen (oben rechts, Ansage, Diagramme im Menü), Bedienung, hell/dunkel, Grösse, Bildschleife.

/* ---------- Teil wählen ---------- */
const MODE_VIEWS = {
  oro: [['all', 'Overview', 'All'], ['follow', 'Follow the parcel', 'Parcel'], ['section', 'From the side', 'Side'], ['board', 'Diagram', 'Chart']],
  conv: [['all', 'Overview', 'All'], ['follow', 'Follow the parcel', 'Parcel'], ['cloud', 'At the cloud', 'Cloud'], ['board', 'Diagram', 'Chart']],
  push: [['all', 'Overview', 'All'], ['close', 'Close up', 'Close'], ['board', 'Diagram', 'Chart']],
  clouds: [['all', 'All clouds', 'All'], ['low', 'Low', 'Low'], ['high', 'Medium and high', 'High'], ['focus', 'Selected cloud', 'One']],
};
let uiDirty = true, lastPanel = 0, lastLift = 'oro';
function setMode(m, view) {
  const prev = S.mode; S.mode = m || S.mode;
  if (S.mode === 'oro' || S.mode === 'conv') lastLift = S.mode;
  if (prev !== S.mode) S.t = 0;
  const v = view || MODE_VIEWS[S.mode][0][0];
  S.view = MODE_VIEWS[S.mode].some(x => x[0] === v) ? v : MODE_VIEWS[S.mode][0][0];
  refresh(); buildViews(); go(S.view);
}
function visibility() {
  GAL.visible = S.mode === 'clouds'; CLD.visible = S.mode === 'oro' || S.mode === 'conv';
  BOARD.mesh.visible = BOARD.frame.visible = BOARD.foot.visible = S.board; levels.visible = S.mode !== 'clouds';
  $('#legend').hidden = !(S.board && S.mode !== 'clouds');
  if (S.mode === 'clouds') galleryFocus();
}
// alles für den Teil neu rechnen
function refresh() {
  Td0Clamp(); compute();
  if (S.mode === 'oro' || S.mode === 'conv') buildClouds(); else clearClouds();
  buildLevels(); drawBoard(); visibility(); changed();
}
function setTime(t) { S.t = clamp(t, 0, RUNS[S.mode] || 0); changed(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras ---------- */
function buildViews() {
  const L = MODE_VIEWS[S.mode], seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
// Lowest camera height from which the line to the target t passes above the terrain (the follow camera sits off the
// pass, where peaks and ridges are much higher than the parcel's path, and would otherwise look at a mountainside).
function clearY(t, p) {
  if (S.mode !== 'oro' && S.mode !== 'conv') return -Infinity;
  let need = -Infinity;
  for (let k = 0.25; k <= 1.001; k += 0.125) {
    const x = t.x + (p.x - t.x) * k, z = t.z + (p.z - t.z) * k, g = Y(hFt(x, z)) + 0.8;
    need = Math.max(need, t.y + (g - t.y) / k);
  }
  return need;
}
function followPose() { const p = PARCEL.position, c = p.clone().add(S.mode === 'push' ? V(-3, 1.2, 8) : V(-6, 3.2, 14)); c.y = Math.max(c.y, clearY(p, c)); return { t: p.clone(), p: c }; }
function camPose(id) {
  const f = Math.max(phone() ? 1.3 : 1, 1.22 / Math.max(0.5, camera.aspect)), far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) });
  const bx = BOARD.mesh.position.x, bh = BOARD.h || 13;
  if (id === 'board') return far(V(bx + 0.6, bh * 0.45, 0), V(bx - 3.4, bh * 0.5, bh * 1.85)); // board left of the parcel table (top right)
  if (S.mode === 'oro') {
    if (id === 'follow') return followPose();
    if (id === 'section') return far(V(4, 4.5, 0), V(4, 5, 72));
    if (phone()) return MD && MD.R.free ? { t: V(3, 9, 0), p: V(-8, 30, 100) } : { t: V(1, 2, 0), p: V(-8, 42, 72) };
    if (MD && MD.R.free) return far(V(8, 9, 0), V(5, 19, 92));
    return far(V(8.5, 4.5, 0), V(6, 18, 84));
  }
  if (S.mode === 'conv') {
    if (id === 'follow') return followPose();
    if (id === 'cloud') { const R = MD.R, top = R.cloud ? R.top : R.top + 1500, mid = Y(((R.base || R.lcl) + top) / 2), h = Y(top) - Y(R.base || R.path[0].ft); return far(V(GEO.xTh, mid, GEO.zTh), V(GEO.xTh - 7 - h * 0.4, mid + 2 + h * 0.1, GEO.zTh + 12 + h * 1.3)); }
    if (phone()) return { t: V(9, 10, 0), p: V(-1, 30, 100) };
    return far(V(9, 9, 0), V(6, 19, 92));
  }
  if (S.mode === 'push') {
    if (id === 'close') return followPose();
    const y = Y(S.h1); return far(V(GEO.xTh + 6.5, y - 0.3, 0), V(GEO.xTh - 1, y + 4.5, 44));
  }
  // Wolken
  if (id === 'low') return far(V(0, 2.5, 0), V(-3, 10, 50));
  if (id === 'high') return far(V(2, 13, 0), V(-2, 18, 62));
  if (id === 'focus') { const G = GENERA.find(g => g.k === S.genus) || GENERA[0], [x, z] = G.at, y0 = Y(G.h[0]), y1 = Y(G.h[1]), h = y1 - y0, m = (y0 + y1) / 2; return far(V(x, m, z), V(x - 6 - h * 0.3, m + 3 + h * 0.15, z + 15 + h * 1.25)); }
  if (phone()) return { t: V(-1, 10, 0), p: V(-8, 34, 104) };
  return far(V(1, 9, 0), V(-4, 22, 76));
}
let tw = null;
function go(id, instant) {
  S.view = id;
  const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
  changed();
}
const following = () => (S.view === 'follow' || S.view === 'close') && !tw;

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
function row(n, a, cls, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`; }
function coolRate(cu) {
  if (S.mode === 'push') return '';
  if (cu.ph === 'down') return 'warms ' + lr(DALR).replace(' °C', ' °C');
  if (cu.ph === 'top') return '—';
  return cu.sat ? lr(salr(cu.t, cu.ft)) + ' (SALR)' : lr(DALR) + ' (DALR)';
}
function hudHtml() {
  if (S.mode === 'clouds') {
    const G = GENERA.find(g => g.k === S.genus);
    if (!G) return row('Low', 'St · Sc · (Cu, Cb bases)') + row('Medium', 'Ac · As · (Ns)') + row('High', 'Ci · Cc · Cs') + row('Tropopause', '36,000 ft', 0, 1);
    return row('Level', G.et) + row('Typical heights', fmt(G.h[0]) + '–' + fmt(G.h[1]) + ' ft', 0, 1) + row('Precipitation', G.p) + row('Icing', G.i, /severe/i.test(G.i) ? 'bad' : 'ok') + row('Turbulence', G.tb, /severe/i.test(G.tb) ? 'bad' : 'ok', 1);
  }
  const cu = sample(); if (!cu) return '';
  const d = cu.t - cu.te, verdict = cu.ph === 'down' ? sgnC(d) + (MD.R && MD.R.base != null && d > 0.05 ? ': föhn air' : ': sinking in the lee') : cu.ph === 'top' && cu.ft <= TROPO ? 'about equal: top' : cu.ft > TROPO && d > 0 ? sgnC(d) + ': overshoot' : Math.abs(d) < 0.05 ? 'same: stays' : d > 0 ? sgnC(d) + ': rises' : S.mode === 'oro' && cu.ph === 'up' ? sgnC(d) + ': forced up' : sgnC(d) + ': sinks';
  let h = row('Height', ftS(cu.ft)) + row('Parcel', tC1(cu.t)) + row('Surrounding air', tC1(cu.te)) + row('Parcel vs. around', verdict, d > 0.05 ? 'bad' : 'ok');
  if (S.mode === 'push') { const st = stability(lapseAt(MD.env.E, cu.ft), salr(cu.te, cu.ft)); return h + row('Parcel is', S.pSat ? 'saturated (SALR)' : 'dry (DALR 3.0)', 0, 1) + row('Layer here', st.n, /unstable/i.test(st.n) ? 'bad' : 'ok', 1); }
  h += row(cu.sat ? 'In cloud' : 'Dew point', cu.sat ? 'saturated' : tC1(cu.td) + ' · RH ' + Math.round(rhOf(cu.t, cu.td)) + ' %', 0, 1) + row('Cooling now', coolRate(cu), 0, 1);
  return h;
}
const callEl = $('#call');
function updCall() {
  let c = null; const cu = sample();
  if (S.mode === 'oro' && cu) {
    const R = MD.R, s = runS();
    if (cu.ph === 'up' && R.base != null && Math.abs(cu.ft - R.lcl) < 450) c = { k: 'green', s: 'Condensation', b: 'Cloud base ' + ftS(R.lcl) + ': now SALR' };
    else if (cu.ph === 'up' && !cu.sat) c = { k: 'amber', s: 'Lifted by the mountain', b: 'Dry: cools 3 °C/1000 ft' };
    else if (cu.ph === 'up' && MD.zero && cu.ft > MD.zero) c = { k: 'blue', s: 'Above the freezing level', b: 'Snow, icing in the cloud' };
    else if (cu.ph === 'free') c = s > 0.97 ? { k: 'red', s: 'Cumulonimbus', b: 'The stable air above the tropopause stops the tower: anvil' } : { k: 'red', s: 'Free convection', b: 'Warmer than its surroundings: Cb over the Alps' };
    else if (cu.ph === 'down' && s < 0.97) c = { k: 'amber', s: 'Descending in the lee', b: 'Warms 3 °C/1000 ft all the way' };
    else if (cu.ph === 'down') c = R.base != null ? { k: 'red', s: 'Föhn in Zürich', b: tC(R.lee.t) + ', relative humidity ' + Math.round(R.rhLee) + ' %' } : { k: 'blue', s: 'No cloud, no föhn', b: tC(R.lee.t) + ' in Zürich' };
  }
  if (S.mode === 'conv' && cu) {
    const R = MD.R;
    if (cu.ph === 'top') c = R.cloud ? (R.kind === 'cb' ? { k: 'red', s: 'Cumulonimbus', b: 'Anvil at the tropopause' } : R.capped ? { k: 'amber', s: 'Stopped by the inversion', b: 'Cumulus spreads out' } : { k: 'green', s: 'Cloud top', b: 'Parcel as cold as its surroundings' }) : { k: 'blue', s: 'Thermal stops', b: R.capped ? 'Under the inversion, below the condensation level: no cloud' : 'Colder than its surroundings before reaching the cloud base' };
    else if (R.base != null && Math.abs(cu.ft - R.base) < 450) c = { k: 'green', s: 'Condensation', b: 'Cloud base ' + ftS(R.base) };
    else if (!cu.sat) c = { k: 'amber', s: 'Thermal', b: 'Warmer than around: rises, cools 3 °C/1000 ft' };
  }
  if (S.mode === 'push' && cu && S.t > 1.5) {
    const tr = MD.traj, n = Math.min(tr.length - 1, Math.round(S.t / 0.05)), z0 = tr[0].ft; let back = false, away = false;
    for (let i = 1; i <= n; i++) { if ((tr[i].ft - S.h1) * (z0 - S.h1) < 0) back = true; if (Math.abs(tr[i].ft - S.h1) > Math.abs(z0 - S.h1) + 400) away = true; }
    c = away ? { k: 'red', s: 'Unstable', b: 'The parcel moves away from where it started' } : back ? { k: 'green', s: 'Stable', b: 'The parcel returns and swings around its level' } : Math.abs(cu.t - cu.te) < 0.1 && Math.abs(cu.ft - z0) < 200 ? { k: 'blue', s: 'Neutral', b: 'Same temperature as around: it stays' } : null;
  }
  const key = c ? c.k + c.s + c.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Menü: Diagramme, Ergebnisse, Wolkenkarte ---------- */
function setOut(id, v) { const e = $(id); if (e.innerHTML !== v) e.innerHTML = v; }
function drawParcelPanel() {
  if (S.mode !== 'oro' && S.mode !== 'conv') { const c = $('#dCv'), g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); setOut('#resTbl', '<tr><td>Choose «Over the Alps» or «Thermal» above.</td><td></td></tr>'); return; }
  const D = diagSpec(); drawDiag($('#dCv').getContext('2d'), 640, 560, D, false);
  const R = MD.R, r = (a, b, bad) => `<tr><td>${a}</td><td${bad ? ' style="color:var(--ar-bad)"' : ''}>${b}</td></tr>`;
  let h = '';
  if (S.mode === 'oro') {
    h += r('Spread at the start', (S.T0 - S.Td0).toFixed(0) + ' °C · RH ' + Math.round(R.rhStart) + ' %');
    h += r('Cloud base', R.base != null ? ftS(R.lcl) + ' (' + fmt(R.lcl - GEO.south) + ' ft above Ticino)' : 'none: no saturation below the crest');
    h += r('Freezing level', MD.zero ? ftS(MD.zero) : '—');
    h += r('Parcel at the crest', tC1(R.crest.t) + ' · around ' + tC1(R.env.at(GEO.crest)));
    if (R.free) h += r('Free convection from', ftS(R.lfc) + ' to ' + ftS(R.free), true);
    else { h += r('In Zürich (1,500 ft)', tC1(R.lee.t) + ' · RH ' + Math.round(R.rhLee) + ' %'); h += r('Föhn effect', sgnC(R.gain) + ' compared with a crossing without cloud'); }
  } else {
    h += r('Parcel at the ground', tC1(S.T0 + S.heat) + ' (' + sgnC(S.heat) + ' from the sun)');
    h += r('Condensation level', ftS(R.lcl));
    h += r('Cloud', R.cloud ? ({ cu: 'Cumulus', tcu: 'Towering cumulus', cb: 'Cumulonimbus' })[R.kind] + (R.capped ? ', capped by the inversion' : '') : 'none: the thermal stops at ' + ftS(R.top), R.kind === 'cb');
    if (R.cloud) { h += r('Cloud base · top', ftS(R.base) + ' · ' + ftS(R.top)); }
    h += r('Freezing level', MD.zero ? ftS(MD.zero) : '—');
  }
  setOut('#resTbl', h);
}
function drawStabPanel() {
  const ft = S.h1, te = MD.env.at(ft), sl = salr(te, ft), lap = lapseAt(MD.env.E, ft), st = stability(lap, sl);
  drawFan($('#fanCv'), clamp(lap, -1, 4.4), sl);
  setOut('#fanCap', `At ${ftS(ft)} the surrounding air is ${tC1(te)}. Saturated air there cools at <b>${sl.toFixed(1)} °C/1000 ft</b>, dry air at 3.0.`);
  const col = /unstable/i.test(st.n) ? (st.k === 'cond' ? '#b45309' : '#c2253b') : '#15803d';
  const why = st.k === 'cond' ? `A dry parcel returns, a saturated one keeps rising: switch between <i>Dry</i> and <i>Saturated</i> and lift it.` : st.k === 'unstable' ? 'Dry and saturated parcels both run away once lifted.' : st.k === 'neutralDry' ? 'A dry parcel stays where you put it; a saturated one rises.' : st.k === 'neutralSat' ? 'A saturated parcel stays where you put it; a dry one returns.' : 'Dry and saturated parcels both return.';
  $('#verdict').style.setProperty('--c', col);
  setOut('#verdict', `<b>${st.n}</b>Lapse rate at ${ftS(ft)}: ${lr(lap)}. ${why}`);
}
function cardHtml(G) {
  if (!G) return '<h4>Ten cloud types</h4><p>Low: stratus, stratocumulus, and the bases of cumulus and cumulonimbus. Medium: altocumulus, altostratus, nimbostratus. High: cirrus, cirrocumulus, cirrostratus (ice crystals).</p><p>Heaped clouds come from unstable air, layer clouds from stable air.</p>';
  return `<h4>${G.n}<small>${G.a} · ${G.et}</small></h4><p>${G.t}</p><dl><dt>Forms by</dt><dd>${G.f}</dd><dt>Precipitation</dt><dd>${G.p}</dd><dt>Icing</dt><dd>${G.i}</dd><dt>Turbulence</dt><dd>${G.tb}</dd><dt>Heights</dt><dd>${fmt(G.h[0])} to ${fmt(G.h[1])} ft in the model</dd></dl>`;
}
function drawCloudPanel() {
  const G = GENERA.find(g => g.k === S.genus); const c = $('#gCard'); c.style.setProperty('--c', G ? G.c : 'var(--ar-primary)'); setOut('#gCard', cardHtml(G));
  drawEtages($('#eCv').getContext('2d'), 640, 520, 40000, false);
}

/* ---------- Bedienung ---------- */
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
$('#boardBtn').addEventListener('change', e => { S.board = e.target.checked; visibility(); changed(); });
$$('#modeSeg [data-m]').forEach(b => b.addEventListener('click', () => { setMode(b.dataset.m); S.play = true; syncUi(); }));
const liftSl = (id, k) => $(id).addEventListener('input', e => { S[k] = +e.target.value; S.sit = null; if (S.mode !== 'oro' && S.mode !== 'conv') setMode(lastLift); else refresh(); syncUi(); });
liftSl('#t0Sl', 'T0'); liftSl('#tdSl', 'Td0'); liftSl('#heatSl', 'heat');
const stabChange = () => { S.sit = null; if (S.mode !== 'push') setMode('push'); else refresh(); setTime(0); S.play = true; syncUi(); };
$('#elrSl').addEventListener('input', e => { S.elr = +e.target.value; S.top = 18000; stabChange(); });
$$('#elrPick [data-e]').forEach(b => b.addEventListener('click', () => { S.elr = +b.dataset.e; S.top = S.elr > 3 ? 9000 : 18000; if (S.elr > 3 && S.h1 > 7000) S.h1 = 4000; stabChange(); }));
$$('#invSeg [data-i]').forEach(b => b.addEventListener('click', () => { S.inv = b.dataset.i; stabChange(); }));
$('#ibSl').addEventListener('input', e => { S.invBase = +e.target.value; stabChange(); });
$$('#satSeg [data-s]').forEach(b => b.addEventListener('click', () => { S.pSat = b.dataset.s === '1'; stabChange(); }));
$('#h1Sl').addEventListener('input', e => { S.h1 = +e.target.value; stabChange(); });
$('#upBtn').addEventListener('click', () => act('push:1')); $('#dnBtn').addEventListener('click', () => act('push:-1'));
$('#gPick').innerHTML = GENERA.map(G => `<button type="button" data-g="${G.k}" style="--c:${G.c}" title="${G.n}">${G.a}<small>${G.n}</small></button>`).join('');
$$('#gPick [data-g]').forEach(b => b.addEventListener('click', () => act('genus:' + b.dataset.g)));
$('#gAll').addEventListener('click', () => act('genus:all'));
// Wolke im Bild antippen: Gattung wählen (Raycast auf die Galerie), Zeiger als Hand über einer Wolke
const ray = new T.Raycaster(), ndc = new T.Vector2();
function cloudAt(e) {
  if (S.mode !== 'clouds') return null; const r = cv.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(ndc, camera); const hit = ray.intersectObjects(GAL.children, true)[0]; let o = hit && hit.object;
  while (o && o.parent !== GAL) o = o.parent; return o && o.userData.k || null;
}
let downAt = null;
cv.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
cv.addEventListener('pointerup', e => { if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return; const k = cloudAt(e); if (k) { act('genus:' + k); if (S.view !== 'focus') go('focus'); } });
let hovT = 0; cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons || performance.now() - hovT < 80) return; hovT = performance.now(); cv.style.cursor = cloudAt(e) ? 'pointer' : ''; });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= (RUNS[S.mode] || 0) - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  $('#lblBtn').checked = S.labels; $('#boardBtn').checked = S.board;
  $$('#modeSeg [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === S.mode));
  const lift = S.mode === 'conv' ? 'conv' : 'oro', sits = Object.keys(SITS).filter(k => SITS[k].mode === lift), sp = $('#sitPick');
  if (sp._k !== lift) { sp._k = lift; sp.innerHTML = sits.map(k => `<button type="button" data-k="${k}">${SITS[k].n}<small>${SITS[k].s}</small></button>`).join(''); sp.classList.toggle('three', sits.length === 3); sp.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => act('sit:' + b.dataset.k))); }
  sp.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.sit));
  setOut('#t0L', S.mode === 'conv' ? 'Temperature in Zürich' : 'Temperature in Ticino');
  $('#t0Sl').value = S.T0; setOut('#t0Out', tC(S.T0)); $('#tdSl').value = S.Td0; setOut('#tdOut', tC(S.Td0) + ' · spread ' + (S.T0 - S.Td0) + ' °C');
  $('#heatBox').hidden = S.mode !== 'conv'; $('#heatSl').value = S.heat; setOut('#heatOut', S.heat ? '+' + S.heat.toFixed(1) + ' °C' : 'no sun');
  $('#elrSl').value = S.elr; setOut('#elrOut', lr(S.elr) + (S.top < 18000 ? ' up to ' + fmt(S.top) + ' ft' : ''));
  $$('#elrPick [data-e]').forEach(b => b.setAttribute('aria-pressed', Math.abs(+b.dataset.e - S.elr) < 0.001));
  $$('#invSeg [data-i]').forEach(b => b.setAttribute('aria-pressed', b.dataset.i === S.inv));
  $('#invBox').hidden = S.inv === 'off'; $('#ibSl').value = S.invBase; setOut('#ibOut', ftS(S.invBase) + ' to ' + ftS(S.invBase + S.invDepth));
  $$('#satSeg [data-s]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.s === '1') === S.pSat));
  $('#h1Sl').value = S.h1; setOut('#h1Out', ftS(S.h1));
  $$('#gPick [data-g]').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === S.genus));
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const rt = RUNS[S.mode] || 0; $('#timebar').hidden = !rt; tSl.max = rt || 1; tSl.value = S.t;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', S.mode === 'oro' ? 'Air parcel over the Alps' : S.mode === 'conv' ? 'Thermal over the Swiss Plateau' : S.mode === 'push' ? 'Parcel lifted and let go' : (GENERA.find(g => g.k === S.genus) || { n: 'Cloud levels' }).n);
  if (LES) LES.refresh();
  visibility(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Dry adiabatic (DALR)', '3 °C/1000 ft'], ['Saturated adiabatic (SALR)', '≈ 1.8 °C/1000 ft'], ['Dew point, rising air', '−0.5 °C/1000 ft'], ['Cloud base', 'spread × 400 ft'],
    ['ISA lapse rate', '1.98 °C/1000 ft'], ['Tropopause (ISA)', '36,090 ft · −56.5 °C'], ['Absolutely stable', 'ELR < SALR'], ['Conditionally unstable', 'SALR < ELR < DALR'], ['Absolutely unstable', 'ELR > DALR'], ['Föhn', 'up wet, down dry']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  dirty = true; uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); refresh(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); refresh(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, lastBoard = 0;
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 220 : 500)) return; lastPanel = now;
  const vis = n => !$(`[data-panel=${n}]`).hidden;
  if (vis('parcel')) drawParcelPanel();
  if (vis('stability')) drawStabPanel();
  if (vis('clouds')) drawCloudPanel();
}
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1), rt = RUNS[S.mode] || 0; last = now;
  if (S.play && rt > 0) { S.t = Math.min(rt, S.t + dt); if (S.t >= rt) { S.play = false; syncUi(); } uiDirty = true; }
  placeParcel(dt, now); boltTick(now); for (const m of puffMats) m.uniforms.uT.value = now / 1000; dirty = true;
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else {
    if (following() && PARCEL.visible) { const d = PARCEL.position.clone().sub(controls.target); controls.target.add(d); camera.position.add(d); const need = clearY(controls.target, camera.position); if (camera.position.y < need) camera.position.y += (need - camera.position.y) * Math.min(1, dt * 5); }
    controls.update();
  }
  if (S.board && S.mode !== 'clouds' && (now - lastBoard > (S.play ? 100 : 400))) { lastBoard = now; drawBoard(); }
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } hudTab.hidden = !hh;
    setOut('#hudCap', S.mode === 'clouds' ? 'Typical values; the real cloud decides' : S.mode === 'push' ? 'Motion about 40 times faster than in reality' : 'Ball: red warmer, blue colder than the air around');
    setOut('#tOut', Math.floor(S.t + 1e-6) + ' s');
    if (document.activeElement !== tSl) tSl.value = S.t;
    if (MD && MD.lcl != null) setLabel(lblBase, 'Cloud base', ftS(MD.lcl) + (S.mode === 'oro' ? ' · spread × 400 ft' : ''));
    if (MD && MD.zero != null) setLabel(lblZero, 'Freezing level', ftS(MD.zero));
    setLabel(lblInv, S.inv === 'iso' ? 'Isothermal layer' : 'Inversion', ftS(S.invBase) + ' · haze below');
    if (S.mode === 'oro' && MD) setLabel(lblFoehn, 'Föhn ' + tC(MD.R.lee.t), 'dry: RH ' + Math.round(MD.R.rhLee) + ' %');
    if (S.mode === 'conv' && MD && MD.R.cloud) setLabel(lblTop, 'Cloud top', ftS(MD.R.top));
    if (LES && LES.current >= 0) lesAfter();
  }
  drawPanels(now);
  if (dirty) { renderer.render(scene, camera); updLabels(); dirty = false; }
  updCall();
  const hint = $('#hint'); if (callEl.classList.contains('on')) hint.classList.add('gone');
}

/* ---------- Los ---------- */
const TAB_MODE = { parcel: () => (S.mode === 'oro' || S.mode === 'conv' ? null : lastLift), stability: () => (S.mode === 'push' ? null : 'push'), clouds: () => (S.mode === 'clouds' ? null : 'clouds') };
buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { const m = TAB_MODE[n] && TAB_MODE[n](); if (m) { setMode(m); S.play = true; } syncUi(); changed(); }, onLayout: resize });
applySit('foehn'); setMode('oro', 'all'); go('all', true); syncUi(); resize();
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
