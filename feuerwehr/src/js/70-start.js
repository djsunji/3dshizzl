// Start: Ort wählen, Zeit, Kameras, Beschriftungen, Anzeigen, Reiter mit Reglern und Grafiken, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0, quiz = null;
function changed() { uiDirty = true; lastPanel = 0; }
function setMode(m, t, view, play) {
  quiz = null; S.mode = m; S.t = t || 0; recompute(); if (typeof t === 'string') S.t = 0; applyMode(); buildViews(); S.play = !!play; const L = VIEWS[m].map(v => v[0]); S.view = L.includes(view) ? view : L[0]; runAll(S.t); go(S.view); changed(); syncUi();
}
// neu rechnen nach einer Änderung; t null: Zeit behalten
function restart(t) { recompute(); if (t !== null) S.t = Math.min(t, R.T); applyMode(); if (S.mode !== 'cat') S.play = true; runAll(S.t); go(S.view); changed(); syncUi(); if (LES) LES.refresh(); }
let recT = 0; const soon = t => { clearTimeout(recT); recT = setTimeout(() => restart(t), 140); };

/* ---------- Kameras ---------- */
const VIEWS = {
  resp: [['over', 'Overview', 'All'], ['truck', 'Behind the truck', 'Truck'], ['fire', 'At the fire', 'Fire'], ['station', 'Fire station', 'Base'], ['high', 'From above', 'Top']],
  cat: [['all', 'Whole aircraft', 'All'], ['nose', 'At the nose', 'Nose'], ['tank', 'Trucks and water', 'Water'], ['top', 'From above', 'Above']],
  pit: [['pit', 'Fuel tray', 'Tray'], ['cut', 'The layers', 'Layers'], ['crew', 'Behind the crew', 'Crew'], ['wide', 'Overview', 'All']],
  brake: [['gear', 'At the wheel', 'Wheel'], ['zones', 'Danger sectors', 'Sectors'], ['wide', 'Overview', 'All']],
  sig: [['pilot', 'From the flight deck', 'Pilot'], ['near', 'Close', 'Close'], ['side', 'From the side', 'Side']],
};
function buildViews() { const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode; seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.2 : 1, 1.3 / asp), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k || f)) });
  if (S.mode === 'resp') { const x = S.px, u = R.u, q = TRUCKS[0].g.position;
    if (id === 'truck') return truckCam();
    if (id === 'fire') return far(V(x + u * 15, 2, -13), V(x + u * 32, 12, -56));
    if (id === 'station') { const sx = NF.STATIONS[S.st].x; return far(V(sx - 4, 2.6, -238), V(sx + 17, 9, -200)); }
    if (id === 'high') { const a = Math.min(x, NF.STATIONS[S.st].x, R.trucks[0].cn), b = Math.max(x, NF.STATIONS[S.st].x, R.trucks[0].cn), w = Math.max(520, b - a + 260), c = (a + b) / 2, h = w / 2 / Math.tan(18 * DEG) / asp; return { t: V(c, 0, -80 - h * 0.05), p: V(c, h * 1.03, -80 + h * 0.36) }; }
    return far(V(x + u * 10, 1, 4), V(x + u * 62, 33, -66)); }
  if (S.mode === 'cat') { const L = R.f.L, n = CATP.nose, w = R.crit.wid, z = PAD.z, m = Math.max(L, 24);
    if (id === 'top') { const h = Math.max((L + 34) / asp, w + 18) / 2 / Math.tan(18 * DEG); return { t: V(PAD.x + 10, 0, z - h * 0.06), p: V(PAD.x + 10, h * 1.14, z + h * 0.06) }; }
    if (id === 'nose') return far(V(n - 3, R.f.W * 0.62, z), V(n + 5 + R.f.W * 3.2, R.f.W * 0.9 + 1.6, z + 2 + R.f.W * 1.7));
    if (id === 'tank') { const zc = (z - 5 - (R.veh - 1) * 5.4 + CATP.z1) / 2, sp = CATP.z1 - (z - 8 - (R.veh - 1) * 5.4); return far(V(CATP.tx + 1, 1.8 + sp * 0.06, zc), V(CATP.tx + 10 + sp * 0.95, 3.4 + sp * 0.26, zc + sp * 0.62)); }
    return far(V(PAD.x + L * 0.2 + 7, 1, z), V(n + m * 0.66 + 4, m * 0.42 + 5, z + m * 0.98 + 8), f * 1.14); }
  if (S.mode === 'pit') { const c = V(PITC.x, 0, PITC.z), at = (x, y, z) => V(c.x + x, y, c.z + z);
    if (id === 'cut') return far(at(1.0, 1.25, 2.2), at(3.8, 2.3, 12)); if (id === 'crew') return far(at(2, 1.2, 0), at(16, 4.4, 5.5)); if (id === 'wide') return far(at(5, 1.5, -2), at(18, 9, 34)); return far(at(4.2, 1.7, 0), at(8.5, 5.2, 18)); }
  if (S.mode === 'brake') { if (id === 'zones') { const d = S.bk === 'hot' ? 0 : S.way === 'rear' ? -4 : S.way === 'side' ? 0 : 4; return far(V(GX + d, 0, GZ - 7), V(GX + d + 9, 30, GZ - 41)); } if (id === 'wide') return far(V(6, 1.5, -5), V(40, 13, -40)); if (S.bk === 'fire' && S.way === 'front') return { t: V(GX + 2.6, 1.05, GZ), p: V(GX + 11.5, 1.55, GZ + 6.2) }; const s = S.way === 'rear' && S.bk === 'fire' ? -1 : 1; return far(V(GX + s * 2.2, 1.0, GZ + 0.2), V(GX + s * 9.5, 2.4, GZ - 9.5)); }
  if (id === 'pilot') return { t: V(MARP.x, 1.75, MARP.z + 0.3), p: V(OX + 0.6 - (f - 1) * 1.2, 4.9, -0.55), fov: 32 };
  if (id === 'near') return far(V(MARP.x, 1.25, MARP.z), V(MARP.x - 5.2, 1.7, MARP.z + 0.7)); return far(V(MARP.x - 4, 1.6, MARP.z), V(MARP.x + 2, 3.6, MARP.z - 15));
}
// Beim Ausrücken steht die Kamera vor dem Tor und schwenkt auf den ersten 60 m hinter das Fahrzeug
const OUT_S = 60, outS = () => R.trucks[0].at(S.t).s;
function truckCam() { const T0 = TRUCKS[0].g, y = T0.rotation.y, u = smooth(outS(), 4, OUT_S), a = y + lerp(-0.62, -Math.PI - 0.28 + 2 * 0.0, u), r = lerp(27, 22, u), p = T0.position, l = 9 * u; return { t: V(p.x + Math.cos(y) * l, 2.2, p.z - Math.sin(y) * l), p: V(p.x + Math.cos(a) * r, lerp(4.6, 8.5, u), p.z - Math.sin(a) * r) }; }
let tw = null, lastMode = '', camK = '';
function go(id, instant) {
  S.view = id; $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on) { const s = b.closest('#camSeg'); if (s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } });
  if (S.mode === 'resp') runAll(S.t);
  const c = camPose(id); camera.fov = c.fov || 36; camera.updateProjectionMatrix(); controls.maxDistance = S.mode === 'resp' ? 7000 : 400; controls.maxPolarAngle = Math.PI * 0.497;
  const jump = c.p.distanceTo(camera.position) > 700;
  if (instant || jump || lastMode !== S.mode || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
  lastMode = S.mode; folP.copy(TRUCKS[0].g.position); folY = TRUCKS[0].g.rotation.y; if (LES) LES.refresh(); changed();
}
const folP = V(0, 0, 0); let folY = 0;

/* ---------- Beschriftungen ---------- */
const inR = () => S.mode === 'resp', inC = () => S.mode === 'cat', inP = () => S.mode === 'pit', inB = () => S.mode === 'brake';
label('Fire', '', C.fire, () => V(S.px + NF.FIRE.x, 5.5, NF.FIRE.z), () => inR() && R.at(S.t).q > 0.05 && S.view !== 'station' && S.view !== 'high', 2);
const TKL = label('First truck', '', C.red, () => V(TRUCKS[0].g.position.x, 4.6, TRUCKS[0].g.position.z), () => inR() && S.view !== 'fire' && (S.view !== 'station' || S.t >= S.turn), 1);
label('Aircraft', '', C.fire, () => V(S.px, 8, 0), () => inR() && S.view === 'high', 2);
label('Fire station', '', C.red, () => V(NF.STATIONS[S.st].x, 9, -245), () => inR() && (S.view === 'high' || S.view === 'station'), 3);
label('Assembly point', 'upwind', C.green, () => V(S.px + R.ev.as.x, 2.5, R.ev.as.z), () => inR() && S.view === 'over', 3);
label('Wind', '', C.wind, () => V(WINDA.position.x, 1, WINDA.position.z), () => inR() && WINDA.visible, 4);
const LL = label('Overall length', '', C.blue, () => V(PAD.x - R.f.L * 0.1, 1, PAD.z + R.crit.wid / 2 + 2), () => inC() && S.view !== 'nose' && S.view !== 'tank', 1), WL = label('Fuselage width', '', C.mag, () => V(CATP.nose + 1.6, 1, PAD.z), () => inC() && S.view !== 'tank', 1);
const CRL = label('Critical area', '', C.amber, () => V(PAD.x - R.f.L * 0.32, 0.2, PAD.z + R.crit.wid * 0.42), () => inC() && S.view === 'top', 2), PRL = label('Practical area', '', C.red, () => V(PAD.x - R.f.L * 0.36, 0.2, PAD.z - R.crit.wid * 0.22), () => inC() && S.view === 'top', 2);
const VEL = label('Trucks', '', C.red, () => V(CATP.tx + 5, 4.6, PAD.z - 5 - (R.veh - 1) * 2.7), () => inC() && S.view !== 'nose', 3), WAL = label('Water', '', C.blue, () => CATP[S.lv], () => inC() && (S.view === 'tank' || S.view === 'all'), 2), PWL = label('Powder', '', '#b8a048', () => CATP.P, () => inC() && S.view === 'tank', 3);
const tz = (x, y) => () => V(PITC.x + x, y, PITC.z + 2.55);
label('Foam', 'floats, shuts in the vapour', C.grey, () => V(PITC.x + 2.6, 1.45, PITC.z + 1.5), () => inP() && R.at(S.t).c > 0.3, 1);
label('Kerosene', '', '#c98a1c', () => V(PITC.x - 3.1, 0.12 + 0.42 + 0.42 * (R.at(S.t).w || 0) + 0.2, PITC.z + 2.6), () => inP() && S.view !== 'wide', 2);
label('Water', 'below the fuel', '#2f86c9', () => V(PITC.x + 0.6, 0.3, PITC.z + 2.6), () => inP() && S.view === 'cut', 3);
label('Dry powder', '', C.blue, () => V(PITC.x + 9.6, 1.9, PITC.z + 1.2), () => inP() && S.agent === 'powder' && S.view !== 'cut', 2);
label('Hot brake', '', C.red, () => V(GX, 1.5, GZ - 0.6), () => inB() && S.bk === 'hot', 1); label('Fire', '', C.fire, () => V(GX, 1.9, GZ - 0.6), () => inB() && S.bk === 'fire' && VU.uPl.value > 0.05, 1);
label('Danger sector', 'along the axle', C.red, () => V(GX, 0.1, GZ - 17), () => inB() && S.view !== 'gear', 2); label('Safe approach', 'front', C.green, () => V(GX + 13, 0.1, GZ), () => inB() && S.view !== 'gear', 3); label('Safe approach', 'rear', C.green, () => V(GX - 13, 0.1, GZ), () => inB() && S.view !== 'gear', 4);
const metres = v => v.toFixed(v < 10 ? 2 : 1).replace(/0$/, '') + ' m';
function dynLabels() {
  if (inR()) { const k = R.trucks[0], q = k.at(S.t); setLabel(TKL, 'First truck', S.t < S.turn ? 'crew boarding' : S.t < k.end ? Math.round(q.v * 3.6) + ' km/h' : S.t < R.first ? 'in position' : (R.out && S.t > R.out + 18) ? 'foam off' : 'foam on'); }
  if (inC()) { setLabel(LL, 'Overall length', metres(R.f.L)); setLabel(WL, 'Fuselage width', metres(R.f.W)); setLabel(CRL, 'Critical area', fmt(R.crit.th) + ' m²'); setLabel(PRL, 'Practical area', fmt(R.crit.pr) + ' m²'); setLabel(VEL, R.veh + (R.veh > 1 ? ' trucks' : ' truck'), 'at least'); setLabel(WAL, 'Water, foam ' + S.lv, fmt(R.ag[S.lv][0]) + ' l'); setLabel(PWL, 'Powder', R.ag.P + ' kg'); }
}

/* ---------- Anzeige oben rechts, Ansage ---------- */
const row = (a, b, c) => `<tr><td>${a}</td><td class="${c || ''}">${b}</td></tr>`, hudTab = $('#hudTab'), callEl = $('#call');
function hudHtml() {
  const t = S.t;
  if (inR()) { const a = R.at(t), k = R.trucks[0], q = k.at(t), g = R.ev.pax.filter(p => t - NF.CMD >= p.gnd).length; return row('Since the call', mmss(t), t < R.first && t > 180 ? 'bad' : t < R.first && t > 120 ? 'bad' : 'ok') + row('First truck', t < S.turn ? 'in the station' : t < k.end ? fmt((k.len - q.s) / 10) * 10 + ' m to go' : 'in position') + row('First foam at', mmss(R.first), R.ok3 ? 'ok' : 'bad') + row('Fire', a.q < 0.02 ? 'out' : Math.round(a.q * 100) + ' %', a.q > 0.4 ? 'bad' : '') + row('Water used', a.used > 1 ? fmt(a.used / 100) * 1 / 10 + ' m³' : '–') + row('On the ground', g + ' of ' + NF.NPAX); }
  if (inC()) return row('By length', 'category ' + R.k.byL) + row('Width limit', R.k.wMax + ' m', R.k.wide ? 'bad' : 'ok') + row('Aeroplane', 'category ' + R.k.cat, 'ok') + row('Level to provide', 'category ' + R.cat, 'ok') + row('Water, foam ' + S.lv, fmt(R.ag[S.lv][0]) + ' l') + row('Discharge', fmt(R.ag[S.lv][1]) + ' l/min');
  if (inP()) { const q = R.at(t); return row('Time', Math.floor(t) + ' s') + row('Fire', q.q < 0.02 ? 'out' : Math.round(q.q * 100) + ' %', q.q > 0.4 ? 'bad' : 'ok') + row('Fuel covered', Math.round(Math.min(1, q.c) * 100) + ' %', q.c >= 1 ? 'ok' : '') + row('Re-ignition', R.safe && q.c >= 1 ? 'prevented' : 'possible', R.safe && q.c >= 1 ? 'ok' : 'bad'); }
  if (inB()) return S.bk === 'hot' ? row('After the stop', (t / 2).toFixed(0) + ' min') + row('Wheel', fmt(NF.brakeT(t / 2) / 10) * 1 * 10 + ' °C', NF.brakeT(t / 2) > 400 ? 'bad' : '') + row('Trend', t / 2 < NF.peak ? 'rising' : 'falling', t / 2 < NF.peak ? 'bad' : 'ok') : row('Approach', S.way === 'side' ? 'from the side' : 'from the ' + S.way, S.way === 'side' ? 'bad' : 'ok') + row('Agent', 'dry powder') + row('Fire', S.way === 'side' ? 'burning' : t < 19 ? 'burning' : t < 27 ? 'going out' : 'out', S.way !== 'side' && t >= 27 ? 'ok' : 'bad');
  return '';
}
function updCall() { const e = evAt(S.t), h = S.mode === 'sig' && quiz ? '<small>Test</small><b>Which signal?</b>' : `<small>${inR() ? '+' + mmss(e[0]) : inC() ? R.f.n : inP() ? 'Tray' : inB() ? 'Left main gear' : 'Signal'}</small><b>${e[1]}</b>`; if (callEl._h !== h) { callEl._h = h; callEl.innerHTML = h; callEl.className = 'on ' + (quiz ? 'blue' : e[3]); } }

/* ---------- Reiter ---------- */
const box3 = (b, s, bad) => `<div class="${bad ? 'bad' : ''}"><b>${b}</b><small>${s}</small></div>`, note = (t, x, c) => `<div class="stg" style="--c:${c}"><b>${t}</b><span>${x}</span></div>`;
const evl = id => setHtml(id, R.E.map(e => `<button type="button" class="ev${evAt(S.t) === e ? ' now' : ''}" data-go="t:${e[0]}"><span>${mmss(e[0])}</span><b>${e[1]}</b><small>${e[2]}</small></button>`).join(''));
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
function setHtml(el, h) { el = $(el); if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }
const cssv = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#888';
const frame = (id, h) => { const c = $(id), g = c.getContext('2d'); g.clearRect(0, 0, 640, h); g.font = '600 18px ' + FONT; g.textBaseline = 'alphabetic'; g.setLineDash([]); return g; };
// Eingreifzeit über dem Unfallort: eine Kurve je Lage der Wache
let RC = { k: '', d: {} };
function respChart() {
  const g = frame('#rpCv', 330), k = [S.from, S.vis, S.surf, S.turn].join(), xs = []; for (let x = -1400; x <= 1400; x += 50) xs.push(x); if (RC.k !== k) { RC = { k, d: {} }; for (const st in NF.STATIONS) RC.d[st] = xs.map(px => NF.response({ st, px, from: S.from, vis: S.vis, surf: S.surf, turn: S.turn }).first); }
  const x0 = 62, x1 = 624, y0 = 284, y1 = 16, mx = Math.max(240, Math.ceil(Math.max(...RC.d.mid, ...RC.d.end) / 60) * 60), X = v => lerp(x0, x1, (v + 1400) / 2800), Y = s => y0 - s / mx * (y0 - y1); g.strokeStyle = cssv('--ar-border'); g.fillStyle = cssv('--ar-muted'); g.lineWidth = 1.5; g.textAlign = 'right';
  for (let s = 0; s <= mx; s += 60) { g.beginPath(); g.moveTo(x0, Y(s)); g.lineTo(x1, Y(s)); g.stroke(); g.fillText(s / 60 + ' min', x0 - 6, Y(s) + 6); }
  for (const [s, c] of [[120, '#16a34a'], [180, '#e0364b']]) { g.strokeStyle = c; g.lineWidth = 3; g.setLineDash([9, 6]); g.beginPath(); g.moveTo(x0, Y(s)); g.lineTo(x1, Y(s)); g.stroke(); } g.setLineDash([]);
  g.textAlign = 'center'; g.fillStyle = cssv('--ar-muted'); g.fillText('West end', x0 + 40, 314); g.fillText('Midfield', (x0 + x1) / 2, 314); g.fillText('East end', x1 - 40, 314);
  for (const st in RC.d) { g.strokeStyle = st === 'mid' ? '#1d6fe0' : '#d6246e'; g.lineWidth = st === S.st ? 5 : 2.5; g.globalAlpha = st === S.st ? 1 : 0.55; g.beginPath(); RC.d[st].forEach((s, i) => g[i ? 'lineTo' : 'moveTo'](X(xs[i]), Y(s))); g.stroke(); } g.globalAlpha = 1; g.fillStyle = cssv('--ar-text'); g.beginPath(); g.arc(X(S.px), Y(R.first), 9, 0, TAU); g.fill();
}
const AG = { foam: ['#7f8ea3', 'Foam'], powder: ['#1d6fe0', 'Powder'], both: ['#16a34a', 'Both'], co2: ['#7c5ce0', 'CO₂'], water: ['#e8590c', 'Water'] };
function pitChart() {
  const g = frame('#agCv', 300), x0 = 40, x1 = 626, y0 = 258, y1 = 16, X = t => lerp(x0, x1, t / 70), Y = q => y0 - q / 1.5 * (y0 - y1); g.strokeStyle = cssv('--ar-border'); g.fillStyle = cssv('--ar-muted'); g.lineWidth = 1.5; g.textAlign = 'center'; for (let t = 0; t <= 70; t += 10) { g.beginPath(); g.moveTo(X(t), y0); g.lineTo(X(t), y1); g.stroke(); g.fillText(t + (t === 70 ? ' s' : ''), Math.min(X(t), 612), 286); }
  for (const a in AG) { const r = NF.pit({ agent: a, lv: S.lv }); g.strokeStyle = AG[a][0]; g.lineWidth = a === S.agent ? 6 : 2.5; g.globalAlpha = a === S.agent ? 1 : 0.5; g.beginPath(); for (let t = 0; t <= 70; t += 0.5) g[t ? 'lineTo' : 'moveTo'](X(t), Y(r.at(t).q)); g.stroke(); } g.globalAlpha = 1;
  if (S.t < 70) { g.strokeStyle = cssv('--ar-text'); g.lineWidth = 2; g.beginPath(); g.moveTo(X(S.t), y0); g.lineTo(X(S.t), y1); g.stroke(); }
}
function hotChart() {
  const g = frame('#hbCv', 300), x0 = 78, x1 = 626, y0 = 258, y1 = 16, X = m => lerp(x0, x1, m / 30), Y = T0 => y0 - T0 / 700 * (y0 - y1); g.strokeStyle = cssv('--ar-border'); g.fillStyle = cssv('--ar-muted'); g.lineWidth = 1.5; g.textAlign = 'right'; for (let T0 = 0; T0 <= 700; T0 += 200) { g.beginPath(); g.moveTo(x0, Y(T0)); g.lineTo(x1, Y(T0)); g.stroke(); g.fillText(T0 + ' °C', x0 - 5, Y(T0) + 6); } g.textAlign = 'center'; for (let m = 0; m <= 30; m += 5) g.fillText(m + (m === 30 ? ' min' : ''), Math.min(X(m), 598), 286);
  g.strokeStyle = '#e8590c'; g.lineWidth = 5; g.beginPath(); for (let m = 0; m <= 30; m += 0.25) g[m ? 'lineTo' : 'moveTo'](X(m), Y(NF.brakeT(m))); g.stroke(); if (S.bk === 'hot') { g.fillStyle = cssv('--ar-text'); g.beginPath(); g.arc(X(S.t / 2), Y(NF.brakeT(S.t / 2)), 9, 0, TAU); g.fill(); }
}
const EXT = ['', 'Cessna 172', 'King Air 90', 'Learjet 45, PC-12', 'ATR 42', 'ATR 72', 'A320, Dash 8-400', 'A321neo', '767-300', '787-9, A350-900', 'A380, 747-8'];
function catPanel() {
  const a = R.ag, fr = i => i ? NF.CATS[i - 1][0] : 0; setHtml('#caBig', box3(R.k.cat, 'aeroplane category') + box3(R.cat, 'level to provide') + box3(R.veh, R.veh > 1 ? 'vehicles at least' : 'vehicle at least'));
  setHtml('#caNote', note(R.k.wide ? 'Length ' + R.k.byL + ', width one more' : 'Length and width fit category ' + R.k.byL, `${R.f.n}: ${metres(R.f.L)} long, ${metres(R.f.W)} wide. Limit for this length: ${R.k.wMax} m.` + (S.cargo ? ` All-cargo: ${R.k.cat} → ${R.full}.` : S.mov < 700 ? ` Fewer than 700 movements: ${R.full} → ${R.cat}.` : ''), R.k.wide ? C.mag : C.blue));
  setHtml('#agTab', '<tr><th>Foam level</th><th>Water</th><th>Per minute</th></tr>' + ['A', 'B', 'C'].map(l => `<tr class="${l === S.lv ? 'now' : ''}"><td>${l}</td><td>${fmt(a[l][0])} l</td><td>${fmt(a[l][1])} l</td></tr>`).join('') + `<tr><td>Dry powder</td><td></td><td>${a.P} kg</td></tr>`);
  setHtml('#catTab', '<tr><th>Cat.</th><th>Length</th><th>Width up to</th><th>Example</th></tr>' + NF.CATS.map((c, i) => `<tr class="${i + 1 === R.k.cat ? 'now' : ''}"><td>${i + 1}</td><td>${fr(i)}–${c[0]} m</td><td>${c[1]} m</td><td>${EXT[i + 1]}</td></tr>`).join(''));
  const m = NF.minRffs({ cat: R.k.cat, heavy: R.f.heavy, role: S.role, temp: S.temp, notice: S.notice, ra: S.ra }), ok = S.ad >= m, rn = { dest: 'destination', alt: 'alternate', era: 'en-route alternate' }[S.role];
  setHtml('#plNote', note(ok ? 'Acceptable as ' + rn : 'Not acceptable as ' + rn, `${R.f.n}, category ${R.k.cat}. At least category ${m} is needed here, the aerodrome offers ${S.ad}.`, ok ? C.green : C.red));
}
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 250 : 500)) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden;
  if (vis('resp') && inR()) { respChart(); evl('#rpEv'); setHtml('#rpBig', box3(mmss(R.first), 'first foam', !R.ok3) + box3(R.ok2 ? 'Under 2 min' : R.ok3 ? 'Under 3 min' : 'Too late', R.ok2 ? 'objective met' : R.ok3 ? 'limit met, objective not' : 'over the limit', !R.ok3) + box3(R.ctrl ? mmss(R.ctrl) : '–', 'fire under control')); }
  if (vis('cat') && inC()) catPanel();
  if (vis('agents')) { $('#boxPit').hidden = !inP(); $('#boxBrake').hidden = !inB(); if (inP()) { pitChart(); evl('#agEv'); } if (inB()) { hotChart(); evl('#hbEv'); } }
  if (vis('sig') && S.mode === 'sig') setHtml('#sgNote', quiz ? (quiz.a ? note(quiz.a === S.sig ? 'Correct' : 'Not quite', `This is “${SIGN[S.sig].n}”. ${SIGN[S.sig].d}`, quiz.a === S.sig ? C.green : C.red) : note('What does the firefighter tell you?', 'Watch the arms, then tap the answer above.', C.blue)) : note(SIGN[S.sig].n, SIGN[S.sig].d, C[SIGN[S.sig].c]));
}

/* ---------- Bedienung ---------- */
const segs = (sel, f) => $$(sel + ' [data-v]').forEach(b => b.addEventListener('click', () => f(b.dataset.v)));
for (const [id, k] of [['#stSeg', 'st'], ['#fromSeg', 'from'], ['#visSeg', 'vis'], ['#surfSeg', 'surf'], ['#fastSeg', 'fast'], ['#acSeg', 'ac'], ['#lvSeg', 'lv'], ['#roleSeg', 'role'], ['#agSeg', 'agent'], ['#lv2Seg', 'lv'], ['#bkSeg', 'bk'], ['#waySeg', 'way']]) segs(id, v => act(k + ':' + v));
segs('#agMode', v => { if (S.mode !== v) setMode(v, v === 'pit' ? 4 : 0, null, true); });
segs('#sgSeg', v => { if (quiz && !quiz.a) { quiz.a = v; changed(); syncUi(); } else { quiz = null; act('sig:' + v); } });
$('#sgTest').addEventListener('click', () => { const L = Object.keys(SIGN).filter(k => k !== S.sig), v = L[Math.floor(Math.random() * L.length)]; S.sig = v; quiz = { a: null }; S.t = 0; recompute(); S.play = true; changed(); syncUi(); });
const sl = (id, f, t) => $(id).addEventListener('input', e => { f(+e.target.value); syncUi(); soon(t); });
sl('#pxSl', v => { S.px = v; }, 0); sl('#turnSl', v => { S.turn = v; }, 0); sl('#movSl', v => { S.mov = v; }, null); sl('#adSl', v => { S.ad = v; }, null);
for (const [id, k] of [['#cargoBtn', 'cargo'], ['#tempBtn', 'temp'], ['#noticeBtn', 'notice'], ['#raBtn', 'ra']]) $(id).addEventListener('change', e => act(k + ':' + (e.target.checked ? 1 : 0)));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); }); $('#nightBtn').addEventListener('change', e => { S.night = e.target.checked; lightMode(); shadowT = 0; changed(); });
for (const id of ['#rpEv', '#agEv', '#hbEv']) $(id).addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) act(b.dataset.go); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.mode === 'cat') return; if (!S.play && S.t >= R.T - 0.05) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; shadowT = 0; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const pr = (sel, v) => $$(sel + ' [data-v]').forEach(b => { const on = b.dataset.v === String(v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  for (const [id, v] of [['#stSeg', S.st], ['#fromSeg', S.from], ['#visSeg', S.vis], ['#surfSeg', S.surf], ['#fastSeg', S.fast ? 1 : 0], ['#acSeg', S.ac], ['#lvSeg', S.lv], ['#lv2Seg', S.lv], ['#roleSeg', S.role], ['#agSeg', S.agent], ['#bkSeg', S.bk], ['#waySeg', S.way], ['#agMode', S.mode], ['#sgSeg', quiz ? quiz.a || '' : S.sig]]) pr(id, v);
  const sv = (id, v, o) => { const e = $(id); if (document.activeElement !== e) e.value = v; setOut(id + 'Out', o); };
  sv('#pxSl', S.px, Math.abs(S.px) < 40 ? 'midfield' : Math.abs(S.px) + ' m ' + (S.px < 0 ? 'west' : 'east')); sv('#turnSl', S.turn, S.turn + ' s'); sv('#movSl', S.mov, fmt(S.mov) + (S.mov < 700 ? ' · below 700' : '')); sv('#adSl', S.ad, 'category ' + S.ad);
  $('#cargoBtn').checked = S.cargo; $('#tempBtn').checked = S.temp; $('#noticeBtn').checked = S.notice; $('#raBtn').checked = S.ra; $('#lblBtn').checked = S.labels; $('#nightBtn').checked = S.night; $('#movSl').disabled = S.cargo; $('#optNotice').hidden = S.role !== 'era'; $('#optRa').hidden = S.role !== 'dest' || S.temp; $('#optTemp').hidden = S.role === 'era' && S.notice; $('#wayBox').hidden = S.bk !== 'fire'; $('#lv2Box').hidden = S.agent !== 'foam' && S.agent !== 'both';
  tSl.max = R.T; tSl.value = S.t; setOut('#tOut', mmss(S.t)); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  $('#timebar').style.visibility = S.mode === 'cat' ? 'hidden' : ''; $('#hud').classList.toggle('empty', S.mode === 'sig'); setOut('#hudT', inR() ? 'Response' + (S.fast ? ', time ×4' : '') : inC() ? 'Category' : inP() ? 'Fuel tray, time ×2' : 'Hot brakes'); changed();
}
$('#specs').innerHTML = [['3 min / 2 min', 'response time: limit / objective'], ['50 %', 'of the discharge rate ends the clock'], ['1–10', 'categories by length and fuselage width'], ['700', 'movements in three months'], ['1 · 2 · 3', 'vehicles: cat 1–5 · 6–7 · 8–10'], ['2/3', 'practical of theoretical critical area'], ['1 min', 'to control the fire'], ['72 h', 'longest temporary downgrade']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse, hell und dunkel ---------- */
let szK = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const k = w + 'x' + h; if (k === szK) return; const first = !szK; szK = k; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (PIPE) PIPE.size(w, h); JETH.value = h * renderer.getPixelRatio() / (2 * Math.tan(18 * DEG)); if (!first) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
const theme = () => { S.night = isDark(); lightMode(); shadowT = 0; syncUi(); };
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function step(dt, now) {
  if (S.play && S.mode !== 'cat') { S.t = Math.min(R.T, S.t + dt * speed()); if (S.t >= R.T) { if (S.mode === 'sig') S.t = 0; else { S.play = false; syncUi(); } } uiDirty = true; }
  runAll(S.t);
  if (S.mode === 'resp' && S.view === 'truck') {                          // Kamera fährt mit dem ersten Fahrzeug mit und dreht mit ihm
    const g = TRUCKS[0].g, dy = Math.atan2(Math.sin(g.rotation.y - folY), Math.cos(g.rotation.y - folY)), mv = v => { v.sub(folP).applyAxisAngle(_up, dy).add(g.position); }; if (tw) { const c = truckCam(); tw.p1.copy(c.p); tw.t1.copy(c.t); } else if (S.play && outS() > 0 && outS() < OUT_S) { const c = truckCam(); camera.position.copy(c.p); controls.target.copy(c.t); } else { mv(camera.position); mv(controls.target); } folP.copy(g.position); folY = g.rotation.y; }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  camera.position.y = Math.max(0.5, camera.position.y);
  const near = clamp(camera.position.distanceTo(controls.target) * 0.012, 0.08, 20); if (Math.abs(near - camera.near) > camera.near * 0.15) { camera.near = near; camera.updateProjectionMatrix(); }
}
const _up = V(0, 1, 0);
function draw(now) { if (now > shadowT) { shadowT = now + (S.play ? 90 : 400); renderer.shadowMap.needsUpdate = true; } drawScene(); }
function ui(now) {
  if (now - lastUi > 180 || uiDirty) { lastUi = now; uiDirty = false; dynLabels(); const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } setOut('#hudCap', S.mode === 'cat' ? '' : evAt(S.t)[2]); setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl || S.play) tSl.value = S.t; updCall(); $('#hint').classList.add('gone'); }
  updLabels(); drawPanels(now);
}
let stopLoop = false;
function tick(now) { if (stopLoop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt, now); draw(now); ui(now); }

/* ---------- Start ---------- */
S.night = isDark(); buildLessons(); setMode('resp', 0, 'over', false);
const TABM = { resp: ['resp', 0, 'over'], cat: ['cat', 0, 'all'], agents: ['pit', 4, 'pit'], sig: ['sig', 0, 'pilot'] };
Rahmen.init({ onTab: n => { S.tab = n; const m = TABM[n]; if (m && S.mode !== m[0] && !(n === 'agents' && S.mode === 'brake')) setMode(m[0], m[1], m[2], m[0] !== 'cat'); changed(); }, onLayout: resize });
resize(); go('over', true); syncUi(); $('#load').classList.add('done');
requestAnimationFrame(tick);
window.RFF = { S, NF, E, get R() { return R; }, go, act, openLesson, camera, controls, setMode, restart, LESSONS, lessonItems, renderer, scene, LB, frame(t) { stopLoop = true; if (t !== undefined) S.t = t; S.play = false; runAll(S.t); go(S.view, true); step(0, performance.now()); shadowT = 0; draw(performance.now()); uiDirty = true; lastPanel = 0; ui(performance.now()); return renderer.info.render.triangles; }, run(on) { stopLoop = !on; if (on) { last = performance.now(); requestAnimationFrame(tick); } } };
