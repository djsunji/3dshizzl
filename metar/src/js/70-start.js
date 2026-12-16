// Start: Berichte zeigen, Kameras, Werte oben rechts, Ansage, Menü (METAR, TAF), Bedienung, Grösse, Bildschleife.

/* ---------- Farben der Gruppen ---------- */
const KCOL = { type: '#64748b', id: '#64748b', time: '#64748b', wind: '#2563eb', vis: '#0e9aa7', rvr: '#7c3aed', wx: '#d6246e', cloud: '#15803d', temp: '#e8590c', qnh: '#b45309', trend: '#9333ea', change: '#9333ea', sup: '#475569', rmk: '#94a3b8', '?': '#e0364b' };
const SECN = { main: 'Report', trend: 'Trend (next 2 hours)', rmk: 'Remarks', chg: 'Change groups' };
function decHtml(groups) {
  let h = '', sec = '';
  for (const g of groups) {
    if (g.sec !== sec) { sec = g.sec; if (sec !== 'main' || h) h += `<p class="sec">${SECN[sec] || sec}</p>`; }
    h += `<div class="gr${g.bad ? ' bad' : ''}" style="--c:${KCOL[g.k] || 'inherit'}"><code>${g.g}</code><span>${g.t}</span></div>`;
  }
  return h;
}
const setOut = (id, v) => { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; };

/* ---------- Bericht zeigen ---------- */
let PARSED = null, TAFP = null;
function showMetar(txt, keepT) {
  S.src = 'metar'; S.metar = txt.trim().toUpperCase(); PARSED = MET.parseMetar(S.metar);
  const tr = PARSED.W.trend.find(t => t.W);
  if (!tr) S.trend = false;
  const W = S.trend && tr ? tr.W : PARSED.W;
  if (!W.time) W.time = { d: 15, h: 12, mi: 0 };
  applyWeather(W);
  if (!keepT) { setTime(0); S.play = true; }
  syncUi(); panels();
}
function tafTime(h) { const v = TAFP.v; if (!v) return { d: 15, h: 12, mi: 0 }; const tot = v.h0 + Math.floor(h); return { d: v.d0 + Math.floor(tot / 24), h: tot % 24, mi: Math.round((h % 1) * 60) }; }
function showTaf(txt, h) {
  S.src = 'taf'; S.taf = txt.trim().toUpperCase(); TAFP = MET.parseTaf(S.taf);
  const len = TAFP.v ? TAFP.v.len : 24; $('#thSl').max = len; S.tafH = clamp(h === undefined ? S.tafH : h, 0, len);
  tafApply(); setTime(0); S.play = true; syncUi(); panels();
}
function tafApply() { const a = MET.tafAt(TAFP, S.tafH, { tempo: S.tempo }); a.W.time = tafTime(S.tafH); TAFP.now = a; applyWeather(a.W); }

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'Sky'], ['rwy', 'Runway', 'Runway'], ['cock', 'Cockpit', 'Cockpit'], ['side', 'Side', 'Side'], ['above', 'Above', 'Above']];
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const f = Math.max(phone() ? 1.3 : 1, 1.15 / Math.max(0.5, camera.aspect));
  const ceil = VIS.ceil ? VIS.ceil.ft * FT : null;
  if (id === 'over') {
    const [tx, tn] = on14(0.2, 0), t = P3(tx, tn, ELEV + 0.08);
    let h = ceil !== null && ceil < 1.3 ? clamp(ceil * 0.62, 0.07, 0.75) : 0.75;
    if (S.W && S.W.vv !== undefined) h = VIS.top - ELEV + 0.9;
    const dist = 2.9 * f, az = 222 * DEG, p = t.clone().add(V(Math.sin(az) * dist, 0, -Math.cos(az) * dist)); p.y = ELEV + h;
    // Gewitter: Blick etwas anheben, damit der CB samt Amboss im Bild ist
    if (TOWERS.some(c => c.cb)) return { t: P3(tx, tn, ELEV + h + 0.1 * dist), p };
    return { t: t.clone().add(V(0, (h - 0.12) * 0.25, 0)), p };
  }
  if (id === 'above') {
    let top = VIS.top; for (const L of LAYERS) if (L.base - ELEV < 3 && L.cov >= 0.6) top = Math.max(top, L.top);
    const t = P3(-2, -14, ELEV + 0.3), p = P3(3, 9, top + 0.9);
    return { t, p };
  }
  if (id === 'side') {
    const dm = D0 * 0.5, sd = clamp((VIS.km || 30) * 0.8, 1.2, 5.2) * f, [x, n] = on14(dm, 0), [px, pn] = on14(dm, -sd);
    let low = ceil; for (const L of LAYERS) if (L.kind !== 2) low = low === null ? L.base - ELEV : Math.min(low, L.base - ELEV);
    const h = low !== null ? clamp(low * 0.6, 0.06, 0.35) : 0.35;
    return { t: P3(x, n, ELEV + Math.min(0.25, h * 0.9)), p: P3(px, pn, ELEV + h) };
  }
  if (id === 'rwy') {
    const [x, n] = on14(-0.27, -0.1), e = P3(x, n, terrKm(x, n) + 0.0017), [tx, tn] = on14(0.4, 0.02);
    const t = P3(tx, tn, terrKm(tx, tn) + 0.06); return { t: e.clone().lerp(t, 0.08), p: e };
  }
  return null;
}
let tw = null;
function go(id, instant) {
  S.view = id; $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  controls.enabled = id !== 'cock'; $('#cockpit').classList.toggle('on', id === 'cock'); ownM.visible = id !== 'cock';
  controls.minDistance = id === 'rwy' ? 0.0005 : 0.02;
  const c = camPose(id); tw = null;
  if (!c) { changed(); return; }
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 };
  changed();
}
function buildViews() { const seg = $('#camSeg'); seg.innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }
// Blick aus dem Cockpit: Auge vorne im Rumpf, Blick auf den Zielpunkt der Piste (beim Durchstarten geradeaus)
function cockpitCam(f) {
  const hd = R14.qfu * DEG, fx = Math.sin(hd), fz = -Math.cos(hd), cp = Math.cos(f.pitch), sp = Math.sin(f.pitch);
  const e = ownM.position.clone().add(V(fx * 0.0185 * cp, 0.0012 + 0.0185 * sp, fz * 0.0185 * cp));
  let look;
  if (f.ph === 'app' || f.ph === 'flare') { const [ax, an] = on14(f.d > 0.6 ? -0.3 : f.d - 0.9, 0); look = P3(ax, an, R14.e); }
  else { look = e.clone().add(V(fx, f.ph === 'ga' ? Math.tan(f.pitch - 6 * DEG) : -0.035, fz)); }
  camera.position.copy(e); camera.lookAt(look);
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), hudEl = $('#hud'), hudMin = $('#hudMin');
const HUD_IC = { up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>', down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>' };
let hudSmall = false; try { hudSmall = localStorage.getItem('metar-hud-min') === '1'; } catch (e) {}
function setHudMin(v) {
  hudSmall = v; hudEl.classList.toggle('min', v); hudMin.innerHTML = v ? HUD_IC.down : HUD_IC.up;
  hudMin.setAttribute('aria-expanded', String(!v)); hudMin.setAttribute('aria-label', v ? 'Show the report' : 'Minimise the report'); hudMin.title = v ? 'Show' : 'Minimise';
  try { localStorage.setItem('metar-hud-min', v ? '1' : '0'); } catch (e) {}
}
hudMin.addEventListener('click', () => setHudMin(!hudSmall)); setHudMin(hudSmall);
const row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function windTxt(w) { if (!w) return '—'; if (w.calm) return 'calm'; return (w.vrb ? 'VRB' : pad(w.dir, 3) + '°') + ' ' + w.spd + ' kt' + (w.gust ? ', gusts ' + w.gust : '') + (w.from !== null && w.from !== undefined ? ' (' + pad(w.from, 3) + '–' + pad(w.to, 3) + '°)' : ''); }
function visTxt(W) { if (W.cavok || W.vis === null || W.vis >= 10000) return '10 km or more'; return W.vis >= 5000 ? W.vis / 1000 + ' km' : fmt(W.vis) + ' m'; }
function hudHtml() {
  const W = S.W; if (!W) return '';
  if (S.src === 'quiz' && QZ.mode === 'sky' && !QZ.done) return row('Report', 'hidden until you answer');
  const c = MET.ceiling(W), r = MET.rvrFor(W, '14');
  let h = row('Wind', windTxt(W.wind)) + row('Visibility', visTxt(W), W.vis !== null && W.vis < 1500 && !W.cavok ? 'bad' : 'ok');
  if (r) h += row('RVR 14', (r.pre === 'P' ? '> ' : r.pre === 'M' ? '< ' : '') + fmt(r.m) + ' m' + (r.tend ? ' ' + { U: '↗', D: '↘', N: '→' }[r.tend] : ''), r.m < 550 ? 'bad' : 'ok');
  if (W.wx.length) h += row('Weather', W.wx.map(w => w.g || '').join(' '), 'mono');
  h += row('Clouds', W.cavok ? 'CAVOK' : W.vv !== undefined ? 'VV' + (W.vv === null ? '///' : pad(W.vv / 100, 3)) : W.clouds.length ? W.clouds.map(l => l.cov + (l.ft === null ? '///' : pad(l.ft / 100, 3)) + (l.type || '')).join(' ') : W.ncd ? 'NCD' : 'NSC', 'mono');
  h += row('Ceiling', c ? fmt(c.ft) + ' ft' : 'none', c && c.ft < 1500 ? 'bad' : 'ok');
  if (W.t !== null && W.t !== undefined) h += row('Temp / dew pt', W.t + ' / ' + W.td + ' °C');
  if (W.qnh) h += row('QNH', W.qnh + ' hPa');
  const f = FL; if (f && (S.view === 'cock' || S.view === 'side')) h += row('Height', fmt(Math.max(0, f.aal)) + ' ft AAL');
  return h;
}

/* ---------- Ansage oben links: der Anflug ---------- */
const callEl = $('#call');
let FL = null;
function updCall() {
  let c = null; const f = FL, D = DEC;
  if (f && D) {
    const gaT = D.ga ? tAtAal(D.gaFt) : Infinity;
    if (S.t < 0.3 && !S.play) c = null;
    else if (f.ph === 'app' && f.aal > 1000) c = { k: 'blue', s: 'ILS 14', b: fmt(Math.round(f.aal / 50) * 50) + ' ft above the threshold' };
    else if (f.ph === 'app' && f.aal > D.M.dh + 60) c = D.ban ? { k: 'amber', s: 'Approach ban', b: 'RVR ' + fmt(D.rvr) + ' m below ' + fmt(D.M.rvr) + ' m' } : cloudDensity(camera.position) > 0.5 && S.view === 'cock' ? { k: 'blue', s: 'In cloud', b: 'Nothing to see outside' } : { k: 'blue', s: D.M.n, b: 'Minimum ' + D.M.dh + ' ft, RVR ' + D.M.rvr + ' m' };
    else if (f.ph === 'ga' || (S.t >= gaT - 0.1 && D.ga)) c = D.ban ? { k: 'red', s: 'Go around at 1,000 ft', b: 'Approach ban: reported RVR below the minimum' } : { k: 'red', s: 'Minimum: go around', b: 'No visual reference at ' + D.M.dh + ' ft' };
    else if (f.ph === 'app') c = { k: 'green', s: 'Minimum', b: 'Approach lights in sight: continue' };
    else if (f.ph === 'flare') c = { k: 'green', s: 'Over the threshold', b: 'Flare and touch down' };
    else c = { k: 'green', s: 'Landed', b: 'Runway 14' };
  }
  const key = c ? c.k + c.s + c.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Menü: METAR und TAF ---------- */
function sumHtml(W) {
  const r = (a, b, cls) => `<tr><td>${a}</td><td class="${cls || ''}">${b}</td></tr>`;
  const c = MET.ceiling(W), ck = MET.cavokOk(W), vf = MET.ctrVfr(W);
  let h = r('Ceiling', c ? fmt(c.ft) + ' ft (' + (c.by === 'VV' ? 'vertical visibility' : c.by) + ')' : 'none (no BKN or OVC below 20,000 ft)', c && c.ft < 1000 ? 'bad' : '');
  h += r('CAVOK conditions', W.cavok ? 'reported' : ck.ok ? 'met' : 'no: ' + ck.why.join(', '));
  h += r('VFR in the control zone', vf.ok ? 'yes (5 km, 1,500 ft)' : 'no: ' + vf.why.join(', ') + (vf.svfr ? '; special VFR possible' : ''), vf.ok ? 'good' : 'bad');
  if (W.wind && !W.wind.calm) for (const R of [R14, R28, R16]) {
    const x = MET.rwyWind(W, R.qfu);
    h += r('Runway ' + R.id, x.head === null ? 'variable: up to ' + x.gCross + ' kt from any side' : (x.head >= 0 ? 'headwind ' : 'tailwind ') + Math.abs(Math.round(x.head)) + ' kt, crosswind ' + Math.round(x.cross) + ' kt from the ' + x.side + (W.wind.gust ? ' (gusts ' + Math.round(x.gCross) + ')' : ''), x.head !== null && (x.head < -5 || x.gCross > 25) ? 'bad' : '');
  }
  if (W.t !== null && W.td !== null) { const sp = W.t - W.td; h += r('Spread', sp + ' °C' + (sp <= 2 ? ': fog or low cloud likely' : sp >= 10 ? ': dry air' : ''), sp <= 2 ? 'bad' : ''); }
  if (W.t !== null && W.t <= 3 && (MET.precip(W) || W.vv !== undefined || MET.obscKind(W) === 'FG')) h += r('Icing', W.t <= 0 ? 'temperature ' + W.t + ' °C: ice on the aircraft and the runway' : 'near 0 °C: watch for icing', 'bad');
  return h;
}
function catCap() {
  const D = DEC; if (!D) return '';
  const M = D.M;
  return `${M.n}: ${M.lbl} ${M.dh} ft, RVR ${M.rvr} m. ` + (D.rvr === null ? (S.cat === 1 ? 'No RVR or visibility below 10 km: no approach ban.' : 'No RVR reported: CAT II and III need a reported RVR.') : 'Here: ' + fmt(D.rvr) + ' m (' + D.how + '). ')
    + (D.ban ? ' <b>Approach ban</b>: the A321neo goes around at 1,000 ft.' : D.land ? ' The pilots see the approach lights at the minimum and land.' : ' At the minimum the pilots see no lights: <b>go around</b>.');
}
function panels() {
  if (S.src === 'metar' && PARSED) { setOut('#mDec', decHtml(PARSED.groups)); setOut('#mSum', sumHtml(S.W)); $('#trBox').hidden = !PARSED.W.trend.some(t => t.W); }
  if (TAFP) { setOut('#tDec', decHtml(TAFP.groups)); drawTafLine(); }
  if (S.src === 'taf' && TAFP) {
    const a = TAFP.now, W = S.W, tt = W.time;
    let h = `<tr><td>Time</td><td>Day ${tt.d}, ${pad(tt.h)}:${pad(tt.mi)} UTC</td></tr>`;
    h += `<tr><td>Applies</td><td>${a.active.length ? a.active.map(c => c.type === 'PROB' ? 'PROB' + c.p + (c.tempo ? ' TEMPO' : '') : c.type).join(', ') : 'Base forecast'}${a.becoming.length ? ' · BECMG running: change expected by ' + pad(tafTime(a.becoming[0].b).h) + ':00' : ''}</td></tr>`;
    h += `<tr><td>Wind</td><td>${windTxt(W.wind)}</td></tr><tr><td>Visibility</td><td>${visTxt(W)}</td></tr>`;
    h += `<tr><td>Weather</td><td>${W.wx.length ? W.wx.map(w => MET.wxText(w)).join(', ') : 'none'}</td></tr>`;
    const c = MET.ceiling(W); h += `<tr><td>Ceiling</td><td>${c ? fmt(c.ft) + ' ft' : 'none'}</td></tr>`;
    setOut('#tSum', h); setOut('#thOut', `Day ${tt.d}, ${pad(tt.h)}:${pad(tt.mi)} UTC`);
  }
  setOut('#catCap', catCap());
}
// Zeitleiste des TAF: Gruppen als Balken, darunter Sicht und Hauptwolkenuntergrenze im Lauf der Zeit
function drawTafLine() {
  const c = $('#tCv'), g = c.getContext('2d'), Wd = c.width, H = c.height, F = TAFP, len = F.v ? F.v.len : 24;
  const cs = getComputedStyle(document.body), ink = cs.getPropertyValue('--ar-text') || '#0e1b2c', mut = cs.getPropertyValue('--ar-muted') || '#5a6b80', brd = cs.getPropertyValue('--ar-border') || '#dde';
  g.clearRect(0, 0, Wd, H);
  const L = 70, Rr = 14, X = h => L + (Wd - L - Rr) * h / len;
  g.font = '600 17px Inter, system-ui, sans-serif'; g.textBaseline = 'middle';
  // Stunden
  g.strokeStyle = brd; g.fillStyle = mut; g.lineWidth = 1;
  for (let h = 0; h <= len; h += 3) { const x = X(h); g.beginPath(); g.moveTo(x, 18); g.lineTo(x, H - 26); g.stroke(); g.textAlign = 'center'; g.fillText(pad(tafTime(h).h), x, H - 12); }
  // Gruppen
  const rows = F.changes.filter(ch => ch.type !== 'FM'), fm = F.changes.filter(ch => ch.type === 'FM');
  g.textAlign = 'left';
  rows.forEach((ch, i) => {
    const y = 26 + i * 24; if (y > 130) return;
    const col = ch.type === 'BECMG' ? '#2563eb' : ch.type === 'TEMPO' ? '#d6246e' : '#b45309';
    g.fillStyle = col; g.globalAlpha = 0.22; g.fillRect(X(ch.a), y - 9, Math.max(3, X(ch.b) - X(ch.a)), 18); g.globalAlpha = 1;
    g.fillRect(X(ch.a), y - 9, 3, 18);
    g.fillStyle = col; g.fillText(ch.type === 'PROB' ? 'PROB' + ch.p : ch.type, 4, y);
  });
  for (const ch of fm) { g.strokeStyle = '#7c3aed'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(ch.a), 16); g.lineTo(X(ch.a), H - 26); g.stroke(); g.fillStyle = '#7c3aed'; g.fillText('FM', X(ch.a) + 4, 14); }
  // Sicht (Linie) und Ceiling (Fläche) über die Zeit, je mit und ohne TEMPO
  const y0 = 150, y1 = H - 34, yV = v => y1 - (y1 - y0) * Math.log10(Math.max(100, Math.min(10000, v)) / 100) / 2;
  g.fillStyle = mut; g.fillText('Vis', 4, yV(3000)); g.fillText('Ceil', 4, yV(300));
  for (const tempo of [false, true]) {
    g.beginPath(); let first = true;
    for (let h = 0; h <= len; h += 0.25) { const W = MET.tafAt(F, h, { tempo }).W, v = W.cavok || W.vis === null ? 10000 : W.vis, x = X(h), y = yV(v); if (first) { g.moveTo(x, y); first = false; } else g.lineTo(x, y); }
    g.strokeStyle = '#0e9aa7'; g.globalAlpha = tempo ? 0.45 : 1; g.lineWidth = tempo ? 2 : 3; g.setLineDash(tempo ? [6, 5] : []); g.stroke();
    g.beginPath(); first = true;
    for (let h = 0; h <= len; h += 0.25) { const W = MET.tafAt(F, h, { tempo }).W, c = MET.ceiling(W), v = c ? Math.max(100, c.ft * 2) : 10000, x = X(h), y = yV(v); if (first) { g.moveTo(x, y); first = false; } else g.lineTo(x, y); }
    g.strokeStyle = '#15803d'; g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
  }
  // Jetzt
  g.strokeStyle = ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(S.tafH), 10); g.lineTo(X(S.tafH), H - 26); g.stroke();
}

/* ---------- Bedienung ---------- */
function setTime(t) { S.t = clamp(t, 0, RUN); changed(); }
let uiDirty = true;
function changed() { uiDirty = true; dirty = true; }
$('#mIn').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); showMetar($('#mIn').value); } });
$('#mGo').addEventListener('click', () => showMetar($('#mIn').value));
let rndSeed = 1 + Math.floor(Math.random() * 9999);
$('#mRnd').addEventListener('click', () => { const z = MET.random(rndSeed++); $('#mIn').value = MET.write(z.W); showMetar($('#mIn').value); });
$('#mPick').innerHTML = EX_METAR.map(e => `<button type="button" data-k="${e.k}">${e.n}<small>${e.s}</small></button>`).join('');
$$('#mPick [data-k]').forEach(b => b.addEventListener('click', () => { const e = EX_METAR.find(x => x.k === b.dataset.k); S.trend = false; $('#mIn').value = e.c; showMetar(e.c); }));
$$('#trSeg [data-tr]').forEach(b => b.addEventListener('click', () => { S.trend = b.dataset.tr === '1'; showMetar(S.metar, true); }));
$$('#catSeg [data-c]').forEach(b => b.addEventListener('click', () => { S.cat = +b.dataset.c; DEC = decide(); setTime(0); S.play = true; syncUi(); panels(); }));
$$('#lightSeg [data-l]').forEach(b => b.addEventListener('click', () => { S.light = b.dataset.l; applyWeather(S.W); syncUi(); panels(); }));
$('#tGo').addEventListener('click', () => showTaf($('#tIn').value, 0));
$('#tPick').innerHTML = EX_TAF.map(e => `<button type="button" data-k="${e.k}">${e.n}<small>${e.s}</small></button>`).join('');
$$('#tPick [data-k]').forEach(b => b.addEventListener('click', () => { const e = EX_TAF.find(x => x.k === b.dataset.k); $('#tIn').value = e.c; showTaf(e.c, 0); }));
$('#thSl').addEventListener('input', e => { if (!TAFP) return; S.tafH = +e.target.value; if (S.src !== 'taf') S.src = 'taf'; tafApply(); syncUi(); panels(); });
$('#tempoBtn').addEventListener('change', e => { S.tempo = e.target.checked; if (TAFP) { tafApply(); panels(); } });
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
$('#rulerBtn').addEventListener('change', e => { S.ruler = e.target.checked; changed(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= RUN - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl'); tSl.max = RUN;
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  $('#lblBtn').checked = S.labels; $('#rulerBtn').checked = S.ruler; $('#tempoBtn').checked = S.tempo;
  $$('#catSeg [data-c]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.c === S.cat));
  $$('#lightSeg [data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === S.light));
  $$('#trSeg [data-tr]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.tr === '1') === S.trend));
  $$('#mPick [data-k]').forEach(b => b.setAttribute('aria-pressed', S.src === 'metar' && EX_METAR.find(x => x.k === b.dataset.k).c === S.metar));
  $$('#tPick [data-k]').forEach(b => b.setAttribute('aria-pressed', S.src === 'taf' && EX_TAF.find(x => x.k === b.dataset.k).c === S.taf));
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  $('#thSl').value = S.tafH; tSl.value = S.t;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', S.src === 'taf' ? 'TAF at this hour' : S.src === 'quiz' ? 'Practice' : S.trend ? 'METAR trend group' : 'METAR');
  if (typeof LES !== 'undefined' && LES) LES.refresh();
  uiDirty = true;
}
function buildInfo() {
  const sp = [['FEW · SCT · BKN · OVC', '1–2 · 3–4 · 5–7 · 8 oktas'], ['Cloud height', 'ft above the aerodrome'], ['Ceiling', 'lowest BKN/OVC below 20,000 ft'], ['CAVOK', '≥ 10 km, no cloud < 5,000 ft, no CB/TCU, no weather'],
    ['Mist BR · fog FG', '1,000–5,000 m · < 1,000 m'], ['RVR reported', 'when visibility or RVR < 1,500 m'], ['Gusts reported', '≥ 10 kt above the mean'], ['METAR trend', 'valid 2 hours'], ['TAF', '9 to 30 hours'], ['VFR in a CTR', '5 km, ceiling 1,500 ft']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Beschriftungen ---------- */
const LBL_LAYERS = [0, 1, 2, 3].map(i => label('', '', '#15803d', () => { const L = LAYERS[i]; return L ? V(RULER.base.x, L.base, RULER.base.z) : V(0, -9, 0); }, () => !!LAYERS[i] && LAYERS[i].cov0 && S.view !== 'cock' && !skyQuiz(), 3 + i));
function skyQuiz() { return S.src === 'quiz' && QZ.mode === 'sky' && !QZ.done; }
const LBL_RVR = label('RVR', '', '#7c3aed', () => RVRS[0].g.position.clone().add(V(0, 0.004, 0)), () => !skyQuiz() && (S.view === 'rwy' || S.view === 'over' && camera.position.distanceTo(RVRS[0].g.position) < 3), 6);
const LBL_SOCK = label('Windsock', '', '#e8590c', () => WSOCK.position.clone().add(V(0, 0.008 * WSOCK.scale.y, 0)), () => S.view !== 'cock' && S.view !== 'side', 4);
const LBL_DA = label('', '', '#d6246e', () => { const d = (CATS[S.cat].dh * FT - TCH) / Math.tan(GP), [x, n] = on14(d, 0); return P3(x, n, R14.e + CATS[S.cat].dh * FT); }, () => S.view === 'side', 2);
function updLabelTexts() {
  LAYERS.forEach((L, i) => { if (LBL_LAYERS[i] && L.cov0) setLabel(LBL_LAYERS[i], L.cov0 + ' ' + fmt((L.base - ELEV) / FT) + ' ft'); });
  const r = S.W && (MET.rvrFor(S.W, '14') || S.W.rvr[0]); setLabel(LBL_RVR, r ? 'RVR ' + fmt(r.m) + ' m' : 'RVR', '');
  setLabel(LBL_DA, CATS[S.cat].lbl + ' ' + CATS[S.cat].dh + ' ft');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); lightU.uPR.value = renderer.getPixelRatio();
  dirty = true; uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => { if (TAFP) drawTafLine(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function tick(now) {
  { const fv = S.view === 'over' && TOWERS.some(c => c.cb) ? 54 : 40; if (camera.fov !== fv) { camera.fov = fv; resize(); } }
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { S.t = Math.min(RUN, S.t + dt); if (S.t >= RUN) { S.play = false; syncUi(); } }
  U.uT.value = now / 1000;
  FL = placeAircraft(S.t);
  windsockTick(dt, now);
  boltTick(now, VIS.ts);
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else if (S.view === 'cock') cockpitCam(FL);
  else controls.update();
  // Windsack und Messgeräte von weitem grösser zeichnen, damit man sie sieht
  if (S.view !== 'cock') ownM.scale.setScalar(clamp(camera.position.distanceTo(ownM.position) * PX.k * 60 / 0.0445, 1, 30));
  const dS = camera.position.distanceTo(WSOCK.position); WSOCK.scale.setScalar(Math.max(1, dS * PX.k * 42 / 0.0065));
  RULER.visible = S.ruler && S.view !== 'cock' && S.view !== 'above'; GPATH.visible = S.view === 'side' || S.view === 'over';
  // Aussenansichten: liegt die Kamera selbst im Dunst, Regen oder Nebel, wird die Trübung so weit verringert, dass man den Flughafen
  // noch sieht (Modellansicht). Vom Pistenrand und aus dem Cockpit gilt die gemeldete Sicht.
  let kV = 1;
  const fogSea = S.W && (S.W.vv !== undefined || VIS.kind === 'FG') && camera.position.y > VIS.top;
  if ((S.view === 'over' || S.view === 'side') && !fogSea) kV = Math.min(1, (VIS.conv ? 0.15 : 0.7) / (VIS.sigma * Math.max(0.3, camera.position.distanceTo(controls.target))));
  U.uObsS.value = VIS.sigma * kV; lightU.uLtTau.value = VIS.sigma * kV * VIS.rvr;
  // Windsack, Massstab und Flugzeug im Nebel ausblenden (sie haben keinen eigenen Dunst)
  const hideIn = o => tauJs(camera.position, o.position || o) > 2.2;
  WSOCK.visible = !hideIn(WSOCK.position); ownM.visible = S.view !== 'cock' && !hideIn(ownM.position);
  for (const c of RULER.children) if (c.isSprite) c.material.opacity = Math.exp(-tauJs(camera.position, c.position) * 0.9);
  // In der Wolke: Bild wird weiss
  const cd = cloudDensity(camera.position); cloudFx.style.opacity = (smooth(cd, 0.05, 0.6) * 0.97).toFixed(3);
  sortSlices();
  // Himmel: grau nur, wenn Wolken über der Kamera liegen (über der Decke ist er blau)
  if (VIS.sky) { let ca = 0; for (const L of LAYERS) if (L.base > camera.position.y) ca = 1 - (1 - ca) * (1 - L.cov * (L.kind === 2 ? 0.3 : 0.92)); const k = VIS.sky.ovc > 0.01 ? clamp(ca / VIS.sky.ovc, 0, 1) : 0;
    U.uSkyTop.value.copy(VIS.sky.t0).lerp(VIS.sky.t1, k); U.uSkyHor.value.copy(VIS.sky.h0).lerp(VIS.sky.h1, k); }
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; }
    setOut('#hudCap', S.view === 'cock' ? 'Approach shown twice as fast as in reality' : '');
    setOut('#tOut', Math.floor(S.t + 1e-6) + ' s'); if (document.activeElement !== tSl) tSl.value = S.t;
    updLabelTexts();
  }
  renderer.render(scene, camera); updLabels();
  updCall();
  if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
}

/* ---------- Los ---------- */
buildViews(); buildInfo();
