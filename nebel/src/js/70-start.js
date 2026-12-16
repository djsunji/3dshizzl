// Start: Kameras, Werte oben rechts, Ansage, Menü (Nebel, Anflug) mit Diagrammen, Bedienung, Grösse, Bildschleife.

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'Over'], ['rwy', 'Runway', 'Runway'], ['cock', 'Cockpit', 'Cockpit'], ['side', 'Side', 'Side'], ['above', 'Plateau', 'Plateau']];
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const f = Math.max(phone() ? 1.3 : 1, 1.2 / Math.max(0.5, camera.aspect));
  const covered = VIS.kind === 'HN' || VIS.kind === 'ST' || (VIS.kind === 'FG' && VIS.top - ELEV > 0.025);
  if (id === 'over') {
    // im Nebel oder unter der Wolke (Modellansicht: der Nebel um die Kamera wird dünner gezeichnet), sonst etwas höher
    const [tx, tn] = on14(0.1, 0), t = P3(tx, tn, ELEV + 0.03);
    const fogTop = VIS.top - ELEV, base = VIS.bot - ELEV;
    const h = VIS.kind === 'FG' && fogTop > 0.12 ? clamp(fogTop * 0.6, 0.07, 0.16) : (VIS.kind === 'ST' || VIS.kind === 'HN') ? clamp(base * 0.55, 0.05, 0.22) : 0.45;
    const dist = 2.9 * f, az = 222 * DEG, p = t.clone().add(V(Math.sin(az) * dist, 0, -Math.cos(az) * dist)); p.y = ELEV + h;
    return { t: t.clone().add(V(0, h * 0.25, 0)), p };
  }
  if (id === 'above') {
    // über dem Nebelmeer nach Süden zu den Alpen
    const t = P3(4, -40, ELEV + 1.0), p = P3(-6, 12, Math.max(VIS.top, ELEV + 0.5) + 1.3);
    return { t, p };
  }
  if (id === 'side') {
    // von links auf die Entscheidungshöhe und das Sichtsegment; im Anflug folgt die Kamera dem Flugzeug (siehe tick)
    const g = SEGV, mid = g ? g.eye.clone().lerp(g.far, 0.5) : pathPoint(0.3, ELEV + 0.03), side = 0.8 * f;
    const q = mid.clone(); q.x += -R14.un * side; q.z += -R14.ux * side; q.y += 0.02;
    return { t: mid, p: q };
  }
  if (id === 'rwy') {
    // wie bei der RVR-Messung: Auge auf der Pistenachse, 5 m über der Piste, Blick die Piste entlang
    const [x, n] = on14(0.02, 0), e = P3(x, n, terrKm(x, n) + 0.005), [tx, tn] = on14(-0.7, 0);
    const t = P3(tx, tn, terrKm(tx, tn) + 0.004); return { t: e.clone().lerp(t, 0.02), p: e };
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
// Blick aus dem Cockpit: Auge vorne im Rumpf, Blick geradeaus über die Nase (im Anflug 2.5° Nase hoch, Blick 3° unter den Horizont)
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
let hudSmall = false; try { hudSmall = localStorage.getItem('nebel-hud-min') === '1'; } catch (e) {}
function setHudMin(v) {
  hudSmall = v; hudEl.classList.toggle('min', v); hudMin.innerHTML = v ? HUD_IC.down : HUD_IC.up;
  hudMin.setAttribute('aria-expanded', String(!v)); hudMin.setAttribute('aria-label', v ? 'Show the values' : 'Minimise the values'); hudMin.title = v ? 'Show' : 'Minimise';
  try { localStorage.setItem('nebel-hud-min', v ? '1' : '0'); } catch (e) {}
}
hudMin.addEventListener('click', () => setHudMin(!hudSmall)); setHudMin(hudSmall);
const row = (n, a, cls, tr) => `<tr${tr ? ' class="' + tr + '"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const KIND = { none: 'Clear', BR: 'Mist', MIFG: 'Shallow fog', FG: 'Fog', ST: 'Lifted fog: stratus', HN: 'Low stratus (Hochnebel)' };
const rvrTxt = r => (r.pre === 'P' ? '>' : r.pre === 'M' ? '<' : '') + fmt(r.m);
const visTxt = v => v >= 10000 ? '10 km +' : v >= 5000 ? Math.floor(v / 1000) + ' km' : fmt(v < 800 ? Math.floor(v / 50) * 50 : Math.floor(v / 100) * 100) + ' m';
function hudHtml() {
  const st = FS; if (!st) return '';
  let h = row('Time', st.clock + ' local');
  h += row('Temp / dew pt', Math.round(st.T) + ' / ' + Math.round(Math.min(st.T, st.Td)) + ' °C', '', 'mi');
  h += row('Visibility', visTxt(st.vis), st.vis < 1000 ? 'bad' : 'ok');
  if (st.rvr) h += row('RVR T·M·E', rvrTxt(st.rvr.tdz) + ' · ' + rvrTxt(st.rvr.mid) + ' · ' + rvrTxt(st.rvr.end), st.rvr.tdz.m < 550 ? 'bad' : 'ok');
  h += row('Ceiling', st.ceil ? (st.ceil.vv ? 'VV ' : '') + fmt(st.ceil.ft) + ' ft' : 'none', st.ceil && st.ceil.ft < 200 ? 'bad' : 'ok');
  h += row('LVP', { on: 'in force', prep: 'preparing', off: 'no' }[st.lvp], st.lvp === 'on' ? 'bad' : 'ok');
  const f = FL; if (S.mode === 'app' && f) h += row('Height', fmt(Math.max(0, f.aal)) + ' ft');
  return h;
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
let FL = null;
function dayCall() {
  const st = FS; if (!st) return null;
  const k = st.kind, morning = st.h > FOG.H_RISE;
  if (S.sc === 'hoch') return { k: 'blue', s: 'Low stratus', b: 'Base ' + fmt(st.ceil.ft) + ' ft' };
  if (k === 'FG') return { k: st.lvp === 'on' ? 'red' : 'amber', s: st.T < -0.5 ? 'Freezing fog' : 'Fog', b: 'Visibility ' + visTxt(st.vis) };
  if (k === 'MIFG') return { k: 'amber', s: 'Shallow fog', b: 'Only ' + Math.round(st.top) + ' m deep' };
  if (k === 'ST') return { k: 'amber', s: morning ? 'Fog lifts' : 'Low stratus', b: 'Base ' + fmt(st.ceil.ft) + ' ft' };
  if (k === 'BR') return { k: 'blue', s: 'Mist', b: 'Visibility ' + visTxt(st.vis) };
  return { k: 'green', s: st.night ? 'Clear night' : 'Clear', b: 'Spread ' + Math.max(0, Math.round(st.T - st.Td)) + ' °C' };
}
function updCall() {
  let c = null; const f = FL, D = DEC;
  if (S.mode === 'day') c = dayCall();
  else if (f && D) {
    const gaT = D.ga ? tAtAal(D.gaFt) : Infinity, M = D.M;
    if (S.t < 0.3 && !S.play) c = null;
    else if (f.ph === 'app' && f.aal > 1000) c = { k: 'blue', s: 'ILS 14 · ' + M.n, b: fmt(Math.round(f.aal / 50) * 50) + ' ft' };
    else if (f.ph === 'app' && f.aal > (M.dh || 0) + 60) c = D.ban ? { k: 'amber', s: 'Approach ban', b: D.why.join(', ') + ' RVR below the minimum' } : { k: 'blue', s: M.n, b: M.dh ? M.lbl + ' ' + M.dh + ' ft' : 'No DH · autoland' };
    else if (f.ph === 'ga' || (S.t >= gaT - 0.1 && D.ga)) c = D.ban ? { k: 'red', s: 'Go around at 1,000 ft', b: 'Approach ban' } : { k: 'red', s: M.lbl + ': go around', b: 'Not enough lights in sight' };
    else if (f.ph === 'app' && D.ga) c = { k: 'amber', s: M.lbl + ' ' + M.dh + ' ft', b: 'Looking for the lights' };
    else if (f.ph === 'app') c = { k: 'green', s: M.dh ? M.lbl + ' ' + M.dh + ' ft' : 'Autoland', b: M.dh ? D.seen + ' lights in sight: land' : 'Flare and land' };
    else if (f.ph === 'flare') c = { k: 'green', s: 'Over the threshold', b: 'Flare and touch down' };
    else c = { k: 'green', s: 'Landed', b: M.dh ? 'Runway 14' : 'Rollout on autopilot' };
  }
  const key = c ? c.k + c.s + c.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Menü: Nebel ---------- */
const setOut = (id, v) => { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; };
function css(n, d) { const v = getComputedStyle(document.body).getPropertyValue(n).trim(); return v || d; }
// 24 Stunden: Temperatur und Taupunkt, darunter die Sicht (log) und die Nebelschicht als Band
let SERIES = null;
function series() {
  const k = S.sc + JSON.stringify(S.opt); if (SERIES && SERIES.k === k) return SERIES.a;
  const a = []; for (let h = 0; h <= 24 + 1e-9; h += 0.25) a.push(FOG.at(S.sc, h, S.opt)); SERIES = { k, a }; return a;
}
function drawDay() {
  const c = $('#dayCv'), g = c.getContext('2d'), W = c.width, H = c.height, A = series();
  const ink = css('--ar-text', '#0e1b2c'), mut = css('--ar-muted', '#5a6b80'), brd = css('--ar-border', '#dde');
  g.clearRect(0, 0, W, H);
  const L = 58, R = 14, X = h => L + (W - L - R) * h / 24, y0 = 16, y1 = 150, y2 = 176, y3 = H - 30;
  let tmin = 99, tmax = -99; for (const s of A) { tmin = Math.min(tmin, s.T, s.Td); tmax = Math.max(tmax, s.T, s.Td); }
  tmin = Math.floor(tmin) - 1; tmax = Math.ceil(tmax) + 1;
  const YT = t => y1 - (y1 - y0) * (t - tmin) / (tmax - tmin);
  const YV = v => y3 - (y3 - y2) * Math.log10(clamp(v, 50, 10000) / 50) / Math.log10(200);
  g.font = '600 17px Inter, system-ui, sans-serif'; g.textBaseline = 'middle';
  // Nacht schattiert
  g.fillStyle = 'rgba(40,60,110,.10)'; g.fillRect(X(FOG.H_SET), y0, X(FOG.H_RISE) - X(FOG.H_SET), y3 - y0);
  g.strokeStyle = brd; g.fillStyle = mut; g.lineWidth = 1; g.textAlign = 'center';
  for (let h = 0; h <= 24; h += 4) { const x = X(h); g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y3); g.stroke(); g.fillText(FOG.clock(h).slice(0, 2), x, H - 13); }
  g.textAlign = 'right';
  for (let t = Math.ceil(tmin / 2) * 2; t <= tmax; t += 2) { g.fillText(t + '°', L - 8, YT(t)); g.beginPath(); g.moveTo(L, YT(t)); g.lineTo(W - R, YT(t)); g.stroke(); }
  for (const v of [100, 1000, 5000]) { g.fillText(v >= 1000 ? v / 1000 + ' km' : v + ' m', L - 8, YV(v)); g.beginPath(); g.moveTo(L, YV(v)); g.lineTo(W - R, YV(v)); g.stroke(); }
  // Nebel / Stratus als Balken
  for (const s of A) { if (s.kind === 'none' || s.kind === 'BR') continue; g.fillStyle = s.kind === 'FG' ? 'rgba(214,36,110,.22)' : s.kind === 'MIFG' ? 'rgba(214,36,110,.12)' : 'rgba(100,116,139,.25)'; g.fillRect(X(s.h) - 1, y2, (W - L - R) / 96 + 2, y3 - y2); }
  const line = (get, col, w, y) => { g.beginPath(); A.forEach((s, i) => { const x = X(s.h), v = y(get(s)); if (i) g.lineTo(x, v); else g.moveTo(x, v); }); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
  line(s => s.T, '#e8590c', 3, YT); line(s => Math.min(s.T, s.Td), '#2563eb', 3, YT); line(s => s.vis, '#0e9aa7', 3, YV);
  g.textAlign = 'left'; g.fillStyle = '#e8590c'; g.fillText('Temp', L + 6, y0 + 10); g.fillStyle = '#2563eb'; g.fillText('Dew point', L + 70, y0 + 10); g.fillStyle = '#0e9aa7'; g.fillText('Visibility', L + 6, y2 + 10);
  g.strokeStyle = ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(S.h), y0 - 6); g.lineTo(X(S.h), y3); g.stroke();
}
// Temperatur über der Höhe zur gewählten Uhrzeit, Nebel oder Stratus als graue Fläche
function drawProfile() {
  const c = $('#profCv'), g = c.getContext('2d'), W = c.width, H = c.height, st = FS, P = FOG.profile(st);
  const ink = css('--ar-text', '#0e1b2c'), mut = css('--ar-muted', '#5a6b80'), brd = css('--ar-border', '#dde');
  g.clearRect(0, 0, W, H);
  const L = 64, R = 16, T0 = 18, B = 34, zmax = 1400, tmin = -10, tmax = 8;
  const X = t => L + (W - L - R) * (t - tmin) / (tmax - tmin), Y = z => H - B - (H - B - T0) * z / zmax;
  g.font = '600 17px Inter, system-ui, sans-serif'; g.textBaseline = 'middle';
  if (st.kind !== 'none' && st.kind !== 'BR') { g.fillStyle = 'rgba(160,170,182,.45)'; g.fillRect(L, Y(st.top), W - L - R, Y(st.bot) - Y(st.top)); }
  g.strokeStyle = brd; g.lineWidth = 1; g.fillStyle = mut; g.textAlign = 'right';
  for (let z = 0; z <= zmax; z += 200) { g.beginPath(); g.moveTo(L, Y(z)); g.lineTo(W - R, Y(z)); g.stroke(); g.fillText(fmt(Math.round((z + 432) / 0.3048 / 100) * 100), L - 8, Y(z)); }
  g.textAlign = 'center';
  for (let t = tmin; t <= tmax; t += 4) { g.beginPath(); g.moveTo(X(t), T0); g.lineTo(X(t), H - B); g.stroke(); g.fillText(t + '°', X(t), H - 14); }
  g.beginPath(); P.forEach(([z, t], i) => { if (i) g.lineTo(X(t), Y(z)); else g.moveTo(X(t), Y(z)); }); g.strokeStyle = '#e8590c'; g.lineWidth = 3.5; g.stroke();
  g.fillStyle = '#2563eb'; g.beginPath(); g.arc(X(Math.min(st.T, st.Td)), Y(0), 7, 0, TAU); g.fill();
  g.textAlign = 'left'; g.fillStyle = mut; g.fillText('ft', 8, T0); g.fillStyle = ink;
  if (st.kind !== 'none' && st.kind !== 'BR') g.fillText(st.kind === 'FG' || st.kind === 'MIFG' ? 'Fog' : 'Stratus', L + 8, (Y(st.top) + Y(st.bot)) / 2);
}
function fogPanel() {
  const st = FS; if (!st) return;
  setOut('#metarOut', st.metar);
  const r = (a, b, cls) => `<tr><td>${a}</td><td class="${cls || ''}">${b}</td></tr>`;
  let h = r('Now', KIND[st.kind] + (st.kind === 'FG' && Math.round(st.T) < 0 ? ' (freezing)' : ''));
  if (st.kind === 'FG' || st.kind === 'MIFG') h += r('Fog top', fmt(st.top) + ' m above ground');
  if (st.kind === 'ST' || st.kind === 'HN') h += r('Cloud', fmt(st.bot / 0.3048 / 10) * 10 + ' to ' + fmt(Math.round(st.top / 0.3048 / 100) * 100) + ' ft above ground');
  h += r('Spread', Math.max(0, Math.round((st.T - st.Td) * 10) / 10) + ' °C', st.T - st.Td < 1 ? 'bad' : '');
  h += r('Visibility', visTxt(st.vis), st.vis < 1000 ? 'bad' : '');
  setOut('#fogSum', h);
  drawDay(); drawProfile();
  $('#radBox').hidden = S.sc !== 'rad';
}

/* ---------- Menü: Anflug ---------- */
function appPanel() {
  const st = FS, D = DEC; if (!st || !D) return;
  const M = D.M, rv = st.rvr, r = (a, b, c, cls) => `<tr><td>${a}</td><td>${b}</td><td class="${cls || ''}">${c}</td></tr>`;
  let h = '<tr><th></th><th>Minimum</th><th>Now</th></tr>';
  h += r(M.dh ? M.lbl : 'Decision height', M.dh ? M.dh + ' ft' : 'none (AH ' + M.ah + ' ft)', '');
  const cell = (k, need) => !rv ? '> 1,500' : rvrTxt(rv[k]);
  const bad = k => rv && D.why.includes(k.toUpperCase());
  h += r('RVR TDZ', fmt(M.rvr) + ' m', cell('tdz') + ' m', bad('tdz') ? 'bad' : 'good');
  h += r('RVR MID', M.mid ? fmt(M.mid) + ' m' : '—', cell('mid') + ' m', bad('mid') ? 'bad' : M.mid ? 'good' : '');
  h += r('RVR END', M.end ? fmt(M.end) + ' m' : '—', cell('end') + ' m', bad('end') ? 'bad' : M.end ? 'good' : '');
  setOut('#appTab', h);
  const sg = SEGV && SEGV.g;
  let t = D.ban ? `<b>Approach ban:</b> the ${D.why.join(', ')} RVR is below the ${M.n} minimum. The A321neo must not continue below 1,000 ft.`
    : !M.dh ? `<b>Land:</b> no decision height. The autopilot lands and keeps the aircraft on the centreline during the rollout.`
    : D.land ? `<b>Land:</b> at ${M.dh} ft the pilots see ${D.seen >= 8 ? '8 or more' : D.seen} lights ahead (need: ${M.ref}).`
    : `<b>Go around:</b> at ${M.dh} ft the pilots see only ${D.seen} light${D.seen === 1 ? '' : 's'} (need: ${M.ref}).`;
  if (sg && M.dh) t += ` Visual segment: ${fmt(sg.len)} m of ground, from ${fmt(sg.near)} m to ${fmt(sg.far)} m ahead.`;
  setOut('#appCap', t);
  setOut('#lvpCap', st.lvp === 'on' ? '<b>LVP in force</b>: ILS critical and sensitive areas protected, more spacing between arrivals, CAT II/III holding points in use.' : st.lvp === 'prep' ? '<b>LVP preparation</b>: RVR below 800 m or ceiling below 300 ft.' : 'No LVP: RVR 550 m or more and ceiling 200 ft or more.');
}
function panels() { fogPanel(); appPanel(); setOut('#hOut', FS ? FS.clock : ''); setOut('#hOut2', FS ? FS.clock : ''); }

/* ---------- Bedienung ---------- */
function setTime(t) { S.t = clamp(t, 0, RUN); changed(); }
function setH(h) { S.h = clamp(h, 0, 24); applyFog(); panels(); changed(); }
function setMode(m) { if (S.mode === m) return; S.mode = m; S.play = false; tSl.max = m === 'day' ? 24 : RUN; tSl.step = m === 'day' ? 0.05 : 0.05; syncUi(); }
let uiDirty = true;
function changed() { uiDirty = true; dirty = true; }
$('#scPick').innerHTML = Object.entries(FOG.SCEN).map(([k, v]) => `<button type="button" data-k="${k}">${v.n}<small>${v.s}</small></button>`).join('');
$$('#scPick [data-k]').forEach(b => b.addEventListener('click', () => { S.sc = b.dataset.k; setMode('day'); setH(S.h); syncUi(); }));
$$('[data-o]').forEach(b => b.addEventListener('click', () => { const [k, v] = b.dataset.o.split(':'); S.opt[k] = k === 'sky' ? v : +v; S.sc = 'rad'; setH(S.h); syncUi(); }));
$$('#catSeg [data-c]').forEach(b => b.addEventListener('click', () => { S.cat = +b.dataset.c; DEC = decide(); updSegment(); setTime(0); syncUi(); panels(); }));
$('#flyBtn').addEventListener('click', () => { setMode('app'); setTime(0); S.play = true; go('cock'); syncUi(); });
for (const id of ['#hSl', '#hSl2']) $(id).addEventListener('input', e => { setMode('day'); S.play = false; setH(+e.target.value); syncUi(); });
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
$('#rulerBtn').addEventListener('change', e => { S.ruler = e.target.checked; changed(); });
$('#areaBtn').addEventListener('change', e => { S.areas = e.target.checked; updAreas(); changed(); });
$('#segBtn').addEventListener('change', e => { S.seg = e.target.checked; changed(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
const tEnd = () => S.mode === 'day' ? 24 : RUN;
function togglePlay() { const v = S.mode === 'day' ? S.h : S.t; if (!S.play && v >= tEnd() - 0.05) { if (S.mode === 'day') setH(0); else setTime(0); } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { if (S.mode === 'day') setH(0); else setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl'); tSl.max = 24;
tSl.addEventListener('input', () => { S.play = false; if (S.mode === 'day') setH(+tSl.value); else setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  $('#lblBtn').checked = S.labels; $('#rulerBtn').checked = S.ruler; $('#areaBtn').checked = S.areas; $('#segBtn').checked = S.seg;
  $$('#scPick [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.sc));
  $$('[data-o]').forEach(b => { const [k, v] = b.dataset.o.split(':'); b.setAttribute('aria-pressed', String(S.opt[k]) === v); });
  $$('#catSeg [data-c]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.c === S.cat));
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  $('#hSl').value = S.h; $('#hSl2').value = S.h; tSl.value = S.mode === 'day' ? S.h : S.t;
  $('#timebar').setAttribute('aria-label', S.mode === 'day' ? 'Time of day' : 'Approach');
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', S.mode === 'app' ? 'Approach · ' + FOG.CATS[S.cat].n : FOG.SCEN[S.sc].n);
  if (typeof LES !== 'undefined' && LES) LES.refresh();
  uiDirty = true;
}
function buildInfo() {
  const sp = [['Fog FG · mist BR', '< 1,000 m · 1,000–5,000 m'], ['RVR reported', 'when visibility or RVR < 1,500 m'], ['LVP', 'RVR < 550 m or ceiling < 200 ft'], ['Approach ban', 'below 1,000 ft above the aerodrome'],
    ['CAT I', 'DA 200 ft · RVR 550 m'], ['CAT II', 'DH 100 ft · RVR 300 m'], ['CAT IIIA', 'DH < 100 ft · RVR 175 m'], ['CAT IIIB', 'DH < 50 ft or none · RVR 75 m'], ['MID · END (CAT II/III)', '125 m · 75 m'], ['LVTO', 'take-off with RVR < 400 m']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Beschriftungen ---------- */
const sensorUp = i => RVRS[i].g.position.clone().add(V(0, 0.004, 0));
const LBL_RVR = ['TDZ', 'MID', 'END'].map((k, i) => label('RVR ' + k, '', '#7c3aed', () => sensorUp(i), () => !!(FS && FS.rvr) && S.view !== 'cock' && S.view !== 'above' && camera.position.distanceTo(RVRS[i].g.position) < 4, 3 + i));
const LBL_TOP = label('Fog top', '', '#64748b', () => RULER.base.clone().setY(VIS.kind === 'HN' || VIS.kind === 'ST' ? VIS.bot : VIS.top), () => S.view !== 'cock' && S.view !== 'above' && VIS.kind !== 'none' && VIS.kind !== 'BR', 2);
const LBL_INV = label('Inversion', '', '#e8590c', () => P3(-6, -8, VIS.top + 0.05), () => S.view === 'above' && (VIS.kind === 'HN' || VIS.kind === 'FG' && VIS.top - ELEV > 0.1), 2);
const LBL_DH = label('', '', '#d6246e', () => SEGV ? SEGV.eye : V(0, -9, 0), () => S.view === 'side' && !!SEGV, 1);
const LBL_SEG = label('Visual segment', '', '#15803d', () => SEGV ? SEGV.near.clone().lerp(SEGV.far, 0.5) : V(0, -9, 0), () => S.view === 'side' && S.seg && !!SEGV && SEGV.dh > 0, 2);
const LBL_LOC = label('ILS critical area', '', '#e0364b', () => { const [x, n] = on14(LOC_D + 0.15, 0); return P3(x, n, terrKm(x, n) + 0.002); }, () => S.areas && S.view !== 'cock', 2);
const LBL_SOCK = label('Windsock', '', '#e8590c', () => WSOCK.position.clone().add(V(0, 0.008 * WSOCK.scale.y, 0)), () => S.view === 'rwy' && WSOCK.visible, 6);
function updLabelTexts() {
  const st = FS; if (!st) return;
  if (st.rvr) ['tdz', 'mid', 'end'].forEach((k, i) => setLabel(LBL_RVR[i], 'RVR ' + k.toUpperCase() + ' ' + rvrTxt(st.rvr[k]) + ' m'));
  setLabel(LBL_TOP, VIS.kind === 'HN' || VIS.kind === 'ST' ? 'Cloud base ' + fmt(st.ceil.ft) + ' ft' : 'Fog top ' + fmt(Math.round(st.top / 0.3048 / 10) * 10) + ' ft');
  const M = FOG.CATS[S.cat]; setLabel(LBL_DH, M.dh ? M.lbl + ' ' + M.dh + ' ft' : 'AH ' + M.ah + ' ft');
  if (SEGV) setLabel(LBL_SEG, 'Visual segment ' + fmt(SEGV.g.len) + ' m');
  setLabel(LBL_INV, 'Inversion ' + fmt(Math.round((VIS.top) / FT / 100) * 100) + ' ft');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); lightU.uPR.value = renderer.getPixelRatio();
  dirty = true; uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => { if (FS) { drawDay(); drawProfile(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, lastFog = 0;
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play && S.mode === 'app') { S.t = Math.min(RUN, S.t + dt); if (S.t >= RUN) { S.play = false; syncUi(); } }
  if (S.play && S.mode === 'day') { S.h = Math.min(24, S.h + dt * 0.5); if (now - lastFog > 120 || S.h >= 24) { lastFog = now; applyFog(); panels(); } if (S.h >= 24) { S.play = false; syncUi(); } }
  U.uT.value = now / 1000;
  // Zeitleiste Uhrzeit: das Flugzeug steht an der Entscheidungshöhe (für die Seitenansicht mit dem Sichtsegment)
  FL = placeAircraft(S.mode === 'app' ? S.t : tAtAal(FOG.CATS[S.cat].dh || FOG.CATS[S.cat].ah), S.mode !== 'app');
  windsockTick(dt, now);
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else if (S.view === 'cock') cockpitCam(FL);
  else {
    if (S.view === 'side' && S.mode === 'app') { const d = ownM.position.clone().sub(controls.target); controls.target.add(d); camera.position.add(d); }
    controls.update();
  }
  ownM.visible = S.view !== 'cock' && S.mode === 'app' || S.view === 'side';
  if (S.view !== 'cock') ownM.scale.setScalar(clamp(camera.position.distanceTo(ownM.position) * PX.k * 60 / 0.0445, 1, S.view === 'side' ? 3 : 30));
  const dS = camera.position.distanceTo(WSOCK.position); WSOCK.scale.setScalar(Math.max(1, dS * PX.k * 42 / 0.0065));
  RULER.visible = S.ruler && S.view !== 'cock' && S.view !== 'above'; GPATH.visible = S.view === 'side' || S.view === 'over' && S.mode === 'app';
  SEG.visible = S.view === 'side' && S.seg && !!SEGV && SEGV.dh > 0;
  // Aussenansichten: liegt die Kamera selbst im Nebel oder Dunst, wird die Trübung verringert, damit man den Flughafen noch sieht
  // (Modellansicht). Vom Pistenrand und aus dem Cockpit gilt die gemessene Sicht.
  let kV = 1;
  if (S.view === 'over' || S.view === 'side') {
    // Weg der Blickrichtung im Nebelband bis zum Boden (mindestens 300 m); darauf höchstens τ = 0.9
    _dv.subVectors(controls.target, camera.position); _dv.normalize();
    const L = Math.max(0.3, _dv.y < -0.01 ? (camera.position.y - ELEV) / -_dv.y : camera.position.distanceTo(controls.target));   // bis zum Boden
    const inB = slabJs(camera.position, _dv, L, VIS.bot, VIS.top) || (camera.position.y > VIS.bot && camera.position.y < VIS.top ? L : 0);
    if (inB > 0) kV = Math.min(1, 0.9 / (VIS.sigma * inB));
  }
  U.uObsS.value = VIS.sigma * kV; lightU.uLtTau.value = VIS.sigma * (kV < 1 ? 1 : kV) * VIS.rvr;   // Modellansicht: Lichter bleiben sichtbar
  // Oberseite des Bodennebels nur von oben zeigen (darin oder darunter verdeckt sie sonst die Lichter), nicht in der Modellansicht
  if (DECK && DECK.on && VIS.kind === 'FG') { const vis = camera.position.y > DECK.top - 0.001 && kV > 0.6; for (const m of DECK.slices) m.visible = vis; }
  // Windsack, Massstab und Flugzeug im Nebel ausblenden (sie haben keinen eigenen Dunst)
  const hideIn = p => tauJs(camera.position, p) > 2.2;
  WSOCK.visible = !hideIn(WSOCK.position); if (ownM.visible && S.view !== 'side') ownM.visible = !hideIn(ownM.position);
  for (const c of RULER.children) if (c.isSprite) c.material.opacity = Math.exp(-tauJs(camera.position, c.position) * 0.9);
  // In der Wolke: Bild wird weiss
  const cd = VIS.kind === 'ST' || VIS.kind === 'HN' ? cloudDensity(camera.position) : 0;   // die Oberseite des Bodennebels ist nur Bild cloudFx.style.opacity = (smooth(cd, 0.05, 0.6) * 0.97).toFixed(3);
  sortSlices();
  // Himmel: grau nur unter der Decke, darüber blau
  if (VIS.sky) { const k = VIS.sky.covered && camera.position.y < VIS.top ? 1 : 0;
    U.uSkyTop.value.copy(VIS.sky.t0).lerp(VIS.sky.t1, k); U.uSkyHor.value.copy(VIS.sky.h0).lerp(VIS.sky.h1, k); }
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; }
    setOut('#hudCap', S.mode === 'app' && S.view === 'cock' ? 'Approach shown twice as fast as in reality' : '');
    const v = S.mode === 'day' ? S.h : S.t;
    setOut('#tOut', S.mode === 'day' ? FOG.clock(S.h) : Math.floor(S.t + 1e-6) + ' s'); if (document.activeElement !== tSl) tSl.value = v;
    if (S.mode === 'day' && document.activeElement !== $('#hSl')) { $('#hSl').value = S.h; $('#hSl2').value = S.h; }
    updLabelTexts();
  }
  renderer.render(scene, camera); updLabels();
  updCall();
  if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
}

/* ---------- Los ---------- */
buildViews(); buildInfo();
