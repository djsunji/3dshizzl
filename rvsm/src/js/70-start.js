// Start: Teil wählen, Zeit, Kameras, Anzeigen (oben rechts, Tabellen, Verläufe, Ereignisse), Bedienung, hell/dunkel, Grösse, Bildschleife.

let uiDirty = true, lastPanel = 0, cur = null;
function setMode(m, t, view) {
  S.mode = m || S.mode;
  buildViews(); setTime(t || 0); placeAll(); go(view || defView(S.mode), false);
  evBuilt = null; changed();
}
function defView(m) { return { levels: 'side', alt: 'pair', cont: S.cont === 'offset' ? 'top' : 'chase' }[m]; }
function setTime(t) { S.t = clamp(t, 0, runT()); changed(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras ---------- */
const VIEWS = {
  levels: [['side', 'All levels from the side', 'Side'], ['along', 'Along the airway', 'Along'], ['own', 'Behind your aircraft', 'Behind']],
  alt: [['pair', 'Both aircraft', 'Both'], ['behind', 'Behind your aircraft', 'Behind'], ['ports', 'Static ports', 'Ports']],
  cont: [['chase', 'Behind your aircraft', 'Behind'], ['side', 'From the side', 'Side'], ['top', 'From above', 'Top']],
};
function buildViews() {
  const L = VIEWS[S.mode], key = S.mode;
  const seg = $('#camSeg'); if (seg._k === key) return; seg._k = key;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
const phone = () => matchMedia('(max-width:820px)').matches;
const ownPos = () => cur && cur.own ? V(cur.own.x, Y(cur.own.h), cur.own.z) : V(0, 0, 0);
function portPos() { const pts = STATIC.userData.pts; if (!A321 || !pts || !pts.length) return null; A321.ROOT.updateWorldMatrix(true, false); const p = pts.map(q => A321.ROOT.localToWorld(q.clone())); return p.reduce((a, b) => b.z > a.z ? b : a); }
// Kamera: Ziel t und Ort p (Welt); follow = mit dem eigenen Flugzeug mitführen
function camPose(id) {
  const f = phone() ? 1.35 : 1, o = ownPos();
  const rel = (tt, pp) => ({ t: o.clone().add(tt), p: o.clone().add(tt).add(pp.multiplyScalar(f)), follow: true });
  if (S.mode === 'levels') {
    if (id === 'along') return { t: V(5000, Y(35200), 0), p: V(-17000, Y(36300), 3200 * f) };
    if (id === 'own') { const a = (90 - S.trk) * DEG, rot = v => v.applyAxisAngle(V(0, 1, 0), a); return rel(rot(V(120, 30, 0)), rot(V(-420, 120, 260))); }
    return { t: V(0, Y(35600), 0), p: V(-2000, Y(37200), 30000 * Math.min(f, 1.1)) };
  }
  if (S.mode === 'alt') {
    if (id === 'behind') return { t: V(150, 30, 0), p: V(-95, 16, 22 * f) };
    if (id === 'ports') { const q = portPos(); if (q) return { t: q.clone(), p: q.clone().add(V(1.6, 0.7, 5.5 * f)), follow: false }; }
    return { t: V(0, 155, 0), p: V(-220, 270, 950 * f) };
  }
  if (id === 'top') { const zt = S.cont === 'offset' ? 4600 : 0; return rel(V(S.cont === 'offset' ? 9000 : 5000, 0, zt - o.z), V(0, 30000, 600)); }
  if (id === 'side') {
    if (S.cont === 'tcas') return { t: V(0, Y(33000), 0), p: V(0, Y(33400), 24000 * f) };
    if (S.cont === 'wake') return rel(V(600, 80, 0), V(0, 60, 2600));
    return rel(V(2500, Y(S.cont === 'equip' ? 33000 : 34500) - o.y, 0), V(0, 600, 10000));
  }
  if (S.cont === 'tcas') return rel(V(700, 120, 0), V(-1200, -80, 180));
  return rel(V(160, 20, 0), V(-480, 130, 210));
}
let tw = null, follow = null;
function go(id, instant) {
  S.view = id; const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  camera.near = S.mode === 'alt' && id === 'ports' ? 0.2 : S.mode === 'alt' ? 1 : 5; camera.updateProjectionMatrix();
  controls.minDistance = S.mode === 'alt' ? 3 : 40; controls.maxDistance = S.mode === 'alt' ? 8000 : 80000;
  follow = c.follow ? ownPos() : null;
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100, id };
}
function followCam() {
  if (!follow) return;
  const np = ownPos(), d = np.clone().sub(follow); follow = np;
  if (d.lengthSq() < 1e-8) return;
  if (d.length() > 3000) { go(S.view, true); return; }   // Sprung (Schleife): neu ausrichten
  camera.position.add(d); controls.target.add(d); if (tw) { tw.p1.add(d); tw.t1.add(d); }
}

/* ---------- Beschriftungen der Flugzeuge ---------- */
const OLB = label('A321neo', 'you', COL.own, () => OWN.g.position.clone().add(V(0, 14, 0)), () => OWN.g.visible && !(S.mode === 'alt' && S.view !== 'pair'), 1);
OLB.d.className = 'lbl ac own';
function trLabel(s) {
  if (!s.lb) { s.lb = label('', '', COL.E, () => s.g.position.clone().add(V(0, s.span * 0.3, 0)), () => s.g.visible && s.used && trLabelsOn(s), 6); s.lb.d.className = 'lbl ac'; }
  return s.lb;
}
// Im Flächen-Teil von der Seite zu viele: dort nur in der Nähe des eigenen Flugzeugs
function trLabelsOn(s) { if (S.mode !== 'levels') return true; return S.view === 'own' && s.g.position.distanceTo(OWN.g.position) < 6000; }
function updAcLabels() {
  const o = cur.own;
  if (S.mode === 'alt') setLabel(OLB, 'A321neo · FL350', 'real ' + ft(o.h));
  else if (S.mode === 'cont') setLabel(OLB, 'A321neo', 'shows ' + ft(cur.p.hc) + (S.cont === 'equip' && S.t > 15 ? ' / ' + ft(cur.p.hf) : ''));
  else setLabel(OLB, 'A321neo · ' + flTxt(S.fl), 'track ' + trkTxt(S.trk));
  for (const k in POOL) for (const s of POOL[k]) if (s.used) {
    const lb = trLabel(s), d = s.d || (s.hd.rotation.y === 0 ? 'E' : 'W');
    if (S.mode === 'alt') setLabel(lb, '777-9 · FL360', 'real ' + ft(cur.a.h7));
    else setLabel(lb, (s.type === 'b777' ? '777-9' : 'A321neo') + ' · ' + flTxt(s.fl), Math.abs(s.hd.rotation.y) < 0.1 ? 'eastbound' : 'westbound');
    lb.d.style.setProperty('--c', Math.abs(s.hd.rotation.y) < 0.1 ? COL.E : COL.W);
  }
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
function row(n, a, cls, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls === 1 ? 'bad' : 'ok'}">${a}</td></tr>`; }
function hudHtml(st) {
  if (st.k === 'levels') {
    const e = R.isEast(S.trk), n = R.levels(S.sep, e).filter(R.inRvsm).length;
    return row('Magnetic track', trkTxt(S.trk)) + row('Levels', e ? 'odd' : 'even', 0, 1) + row('Your level', flTxt(S.fl)) + row('Yours in FL290–410', n, 0, 1) +
      row('Next traffic', !S.app ? '2000 ft' : R.inRvsm(S.fl) || S.fl < 290 ? (S.sep === 'rvsm' || S.fl < 290 ? '1000 ft' : '2000 ft') : '2000 ft', !S.app ? 1 : 0);
  }
  if (st.k === 'alt') {
    const a = st.a, al = Math.abs(a.ind - 35000) > R.LIM.alert;
    return row('Altimeter shows', ft(a.ind), al ? 1 : 0) + row('Real altitude', ft(a.h)) + row('Altimeter error', a.ase ? Math.abs(a.ase) + ' ft ' + (a.ase > 0 ? 'high' : 'low') : '0', Math.abs(a.ase) >= 245 ? 1 : 0, 1) + row('FTE', sgn(a.fte) + ' ft', Math.abs(a.fte) > 65 ? 1 : 0, 1) +
      row('TVE', sgn(a.tve) + ' ft', Math.abs(a.tve) >= 300 ? 1 : 0) + row('Real gap to the 777', ft(a.gap), a.gap < 600 ? 1 : 0);
  }
  const p = st.p, r = st.r;
  let h = '';
  if (S.cont === 'equip') h += row('Captain altimeter', ft(p.hc)) + row('F/O altimeter', ft(p.hf), Math.abs(p.hc - p.hf) > 200 ? 1 : 0) + row('Difference', fmt(Math.abs(p.hc - p.hf)) + ' ft', Math.abs(p.hc - p.hf) > 200 ? 1 : 0);
  else h += row('Altitude', ft(p.hc));
  h += row('Selected', ft(p.sel), 0, 1);
  h += row('Vertical speed', Math.abs(p.vs) < 50 ? '0' : sgn(Math.round(p.vs / 100) * 100) + ' ft/min', S.cont === 'tcas' && p.vs > 1600 && p.dz < 2000 ? 1 : 0);
  if (S.cont === 'offset') h += row('Heading', trkTxt(p.psi)) + row('Offset right of track', (Math.round(p.z / NM * 10) / 10).toFixed(1) + ' NM');
  if (S.cont === 'wake') h += row('Offset', S.slop ? '1.5 NM right' : 'none', 0, 1) + row('Wake', p.w > 0.08 ? 'encounter' : 'clear', p.w > 0.08 ? 1 : 0) + row('Bank', Math.abs(p.ph) < 0.5 ? 'level' : Math.round(Math.abs(p.ph)) + '° ' + (p.ph > 0 ? 'right' : 'left'), Math.abs(p.ph) > 10 ? 1 : 0);
  if (S.cont === 'tcas') h += row('Traffic', p.dz > 0 ? fmt(Math.round(p.dz / 10) * 10) + ' ft above' : 'level') + row('Time to closest point', isFinite(p.tauR) ? Math.round(p.tauR) + ' s' : 'passed', 0, 1) + row('TCAS', p.ra ? 'RA' : p.ta ? 'TA' : 'clear', p.ra || p.ta ? 1 : 0);
  return h;
}
// Senkrechter Ausschnitt: wahre Höhen der Flugzeuge gegen die Flächen (für die Höhenmessung)
function drawHeights(cvs, a) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, lo = 34500, hi = 36500, Yh = h => H - 14 - (clamp(h, lo, hi) - lo) / (hi - lo) * (H - 28);
  g.font = `600 13px ${FONT}`;
  for (const [f, c] of [[35000, COL.own], [36000, COL.W]]) { g.strokeStyle = c; g.lineWidth = 2; g.setLineDash([7, 5]); g.beginPath(); g.moveTo(60, Yh(f)); g.lineTo(W - 10, Yh(f)); g.stroke(); g.setLineDash([]); g.fillStyle = c; g.textAlign = 'left'; g.fillText(flTxt(f / 100), 6, Yh(f) + 4); }
  const dot = (x, h, c, t) => { g.fillStyle = c; g.beginPath(); g.arc(x, Yh(h), 7, 0, TAU); g.fill(); g.fillStyle = ink; g.textAlign = 'left'; g.fillText(t, x + 12, Yh(h) + 4); };
  dot(110, a.h, COL.own, 'You, real'); dot(110 + 150, a.h7, COL.W, '777, real');
  g.strokeStyle = a.gap < 600 ? COL.bad : ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(W - 70, Yh(a.h)); g.lineTo(W - 70, Yh(a.h7)); g.stroke();
  for (const h of [a.h, a.h7]) { g.beginPath(); g.moveTo(W - 80, Yh(h)); g.lineTo(W - 60, Yh(h)); g.stroke(); }
  g.fillStyle = a.gap < 600 ? COL.bad : ink; g.textAlign = 'right'; g.font = `800 15px ${FONT}`; g.fillText(fmt(a.gap) + ' ft', W - 78, (Yh(a.h) + Yh(a.h7)) / 2 + 5);
  g.fillStyle = muted; g.font = `500 11px ${FONT}`; g.fillText('real gap', W - 78, (Yh(a.h) + Yh(a.h7)) / 2 + 20);
}
// Zwei Höhenmesser nebeneinander (Ausfall eines Luftdatenrechners)
function drawAlts(cvs, p) {
  const { g, ink, muted } = chartBase(cvs), W = cvs.width, H = cvs.height, bad = Math.abs(p.hc - p.hf) > 200;
  [['CAPT · ADC 1', p.hc, false], ['F/O · ADC 2', p.hf, bad]].forEach(([n, v, b], i) => {
    const x = 14 + i * (W / 2), w = W / 2 - 28;
    g.fillStyle = '#0b0f16'; g.fillRect(x, 30, w, H - 60); g.strokeStyle = b ? COL.amber : '#3a4658'; g.lineWidth = 3; g.strokeRect(x, 30, w, H - 60);
    g.fillStyle = b ? COL.amber : '#42e283'; g.font = `700 ${Math.round(H * 0.2)}px ${FONT}`; g.textAlign = 'center'; g.fillText(fmt(Math.round(v / 20) * 20), x + w / 2, H / 2 + H * 0.07);
    g.fillStyle = ink; g.font = `700 13px ${FONT}`; g.fillText(n, x + w / 2, 20);
    g.fillStyle = muted; g.font = `500 12px ${FONT}`; g.fillText('ft · STD', x + w / 2, H - 12);
  });
}
// Senkrechter Geschwindigkeitsmesser mit RA-Bändern (TCAS)
function drawVsi(cvs, p) {
  const { g, ink, muted } = chartBase(cvs), W = cvs.width, H = cvs.height, cx = W * 0.28, cy = H / 2, r = H * 0.44;
  const ang = v => { const s = Math.sign(v), a = Math.min(6000, Math.abs(v)); return Math.PI - s * (a <= 1000 ? a / 1000 * 0.33 : 0.33 + (a - 1000) / 5000 * 0.95) * Math.PI / 1.28 * 0.9; };
  g.fillStyle = '#0b0f16'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  if (p.ra) { g.lineWidth = 12; g.strokeStyle = '#e0364b'; g.beginPath(); g.arc(cx, cy, r - 8, -ang(0) + 0.03, -ang(6000), false); g.stroke(); g.strokeStyle = '#16c060'; g.beginPath(); g.arc(cx, cy, r - 8, -ang(-500), -ang(0), false); g.stroke(); }
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.font = `600 ${Math.round(r * 0.16)}px ${FONT}`; g.fillStyle = '#fff'; g.textAlign = 'center';
  for (const v of [-6000, -4000, -2000, -1000, 0, 1000, 2000, 4000, 6000]) { const a = ang(v); g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.78, cy - Math.sin(a) * r * 0.78); g.lineTo(cx + Math.cos(a) * r * 0.92, cy - Math.sin(a) * r * 0.92); g.stroke(); g.fillText(Math.abs(v / 1000), cx + Math.cos(a) * r * 0.62, cy - Math.sin(a) * r * 0.62 + 6); }
  const a = ang(p.vs); g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * 0.85, cy - Math.sin(a) * r * 0.85); g.stroke();
  const tx = W * 0.58, fs = Math.round(H * 0.085);
  g.textAlign = 'left'; g.font = `700 ${fs}px ${FONT}`; g.fillStyle = p.ra ? '#e0364b' : p.ta ? COL.amber : ink; g.fillText(p.ra ? 'LEVEL OFF' : p.ta ? 'TRAFFIC' : 'TCAS clear', tx, H * 0.35);
  g.font = `500 ${Math.round(fs * 0.8)}px ${FONT}`; g.fillStyle = muted; g.fillText(p.ra ? 'red: do not climb' : 'vertical speed', tx, H * 0.35 + fs * 1.3); g.fillText(fmt(Math.round(p.vs / 100) * 100) + ' ft/min', tx, H * 0.35 + fs * 2.5);
}

/* ---------- Tafeln im Menü ---------- */
function chartBase(cv) { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); const cs = getComputedStyle(document.documentElement); return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
// Tabelle der Reiseflughöhen FL250–FL510: links 000–179°, rechts 180–359°
const FLT = { top: 40, rows: 27, f0: 510 };
function flRowY(cvs, f) { const h = (cvs.height - FLT.top - 8) / FLT.rows; return FLT.top + (FLT.f0 - f) / 10 * h; }
function drawFlTable() {
  const cvs = $('#flCv'), { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, rh = (cvs.height - FLT.top - 8) / FLT.rows, cE = W * 0.36, cW = W * 0.73, cw = W * 0.3;
  g.font = `700 14px ${FONT}`; g.textAlign = 'center'; g.fillStyle = COL.E; g.fillText('000° – 179°', cE, 18); g.fillStyle = COL.W; g.fillText('180° – 359°', cW, 18);
  g.font = `500 11.5px ${FONT}`; g.fillStyle = muted; g.fillText('odd', cE, 33); g.fillText('even', cW, 33);
  // RVSM-Band
  const y0 = flRowY(cvs, 410), y1 = flRowY(cvs, 290) + rh;
  if (S.sep === 'rvsm') { g.fillStyle = 'rgba(214,36,110,.08)'; g.fillRect(6, y0, W - 12, y1 - y0); }
  g.save(); g.translate(18, (y0 + y1) / 2); g.rotate(-Math.PI / 2); g.fillStyle = S.sep === 'rvsm' ? COL.own : muted; g.font = `700 12px ${FONT}`; g.textAlign = 'center'; g.fillText(S.sep === 'rvsm' ? 'RVSM · 1000 ft' : 'CVSM · 2000 ft', 0, 4); g.restore();
  for (let f = FLT.f0; f >= 250; f -= 10) {
    const y = flRowY(cvs, f), d = R.dirOf(f, S.sep);
    g.strokeStyle = grid; g.lineWidth = 1; g.beginPath(); g.moveTo(34, y + rh); g.lineTo(W - 6, y + rh); g.stroke();
    if (!d) { g.fillStyle = muted; g.globalAlpha = 0.45; g.font = `500 11px ${FONT}`; g.textAlign = 'right'; g.fillText(flTxt(f), W - 8, y + rh * 0.7); g.globalAlpha = 1; continue; }
    const x = d === 'E' ? cE : cW, own = f === S.fl, blocked = !S.app && Math.abs(f - S.fl) === 10;
    g.fillStyle = own ? COL.own : blocked ? 'rgba(224,54,75,.18)' : d === 'E' ? 'rgba(29,111,224,.13)' : 'rgba(232,89,12,.13)';
    g.beginPath(); g.roundRect ? g.roundRect(x - cw / 2, y + 2, cw, rh - 4, 6) : g.rect(x - cw / 2, y + 2, cw, rh - 4); g.fill();
    g.fillStyle = own ? '#fff' : blocked ? COL.bad : ink; g.font = `${own ? 800 : 600} ${Math.min(13.5, rh * 0.62)}px ${FONT}`; g.textAlign = 'center'; g.fillText(flTxt(f) + (own ? ' · you' : blocked ? ' · kept clear' : ''), x, y + rh * 0.68);
  }
  setOut('#flCap', 'Tap a level to fly it. ' + (S.sep === 'rvsm' ? '13 levels between FL290 and FL410.' : 'Only 7 levels between FL290 and FL410.'));
}
$('#flCv').addEventListener('click', e => {
  const cvs = $('#flCv'), r = cvs.getBoundingClientRect(), y = (e.clientY - r.top) / r.height * cvs.height, x = (e.clientX - r.left) / r.width;
  const rh = (cvs.height - FLT.top - 8) / FLT.rows; if (y < FLT.top) return;
  const f = FLT.f0 - Math.floor((y - FLT.top) / rh) * 10, d = R.dirOf(f, S.sep); if (!d) return;
  if ((d === 'E' && x > 0.6) || (d === 'W' && x < 0.5)) return;
  act('fl:' + f);
});
// Fehlerbudget: ASE, FTE, TVE als Balken mit den Grenzen
function drawTve(a) {
  const cvs = $('#tveCv'), { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 70, Rr = 16, X = v => L + (clamp(v, -400, 400) + 400) / 800 * (W - L - Rr);
  g.font = `500 11px ${FONT}`; g.textAlign = 'center';
  for (const [v, c, n] of [[65, '#16a34a', '±65 autopilot'], [200, COL.amber, '±200 alert'], [300, COL.bad, '±300 report']]) for (const s of [-1, 1]) { g.strokeStyle = c; g.setLineDash([4, 4]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(s * v), 18); g.lineTo(X(s * v), H - 28); g.stroke(); g.setLineDash([]); if (s > 0) { g.fillStyle = c; g.fillText(n, X(v), 12); } }
  g.fillStyle = muted; for (let v = -400; v <= 400; v += 100) g.fillText((v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v), X(v), H - 10);
  g.strokeStyle = ink; g.lineWidth = 1; g.beginPath(); g.moveTo(X(0), 18); g.lineTo(X(0), H - 28); g.stroke();
  const rows = [['ASE', -a.ase, '#7c3aed'], ['FTE', a.fte, '#1d9bf0'], ['TVE', a.tve, Math.abs(a.tve) >= 300 ? COL.bad : Math.abs(a.tve) >= 200 ? COL.amber : COL.ok]];
  const bh = (H - 60) / 3;
  rows.forEach(([n, v, c], i) => { const y = 24 + i * bh + bh * 0.2; g.fillStyle = c; g.fillRect(Math.min(X(0), X(v)), y, Math.abs(X(v) - X(0)), bh * 0.6); g.fillStyle = ink; g.textAlign = 'left'; g.font = `700 13px ${FONT}`; g.fillText(n, 6, y + bh * 0.42); g.font = `500 11.5px ${FONT}`; g.fillStyle = muted; g.fillText(sgn(v) + ' ft', 6, y + bh * 0.42 + 14); });
}
function drawHpa() {
  const cvs = $('#hpaCv'), { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 56, Rr = 14, top = 14, bot = H - 30;
  const X = h => L + h / 45000 * (W - L - Rr), Yv = v => bot - v / 130 * (bot - top);
  g.font = `500 11px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.lineWidth = 1; g.textAlign = 'right';
  for (let v = 0; v <= 120; v += 30) { g.beginPath(); g.moveTo(L, Yv(v)); g.lineTo(W - Rr, Yv(v)); g.stroke(); g.fillText(v + ' ft', L - 6, Yv(v) + 4); }
  g.textAlign = 'center'; for (let h = 0; h <= 45000; h += 10000) g.fillText(h ? 'FL' + h / 100 : 'MSL', X(h), H - 10);
  g.fillStyle = 'rgba(214,36,110,.1)'; g.fillRect(X(29000), top, X(41000) - X(29000), bot - top);
  g.strokeStyle = '#1d6fe0'; g.lineWidth = 2.6; g.beginPath(); for (let h = 0; h <= 45000; h += 250) { const y = Yv(R.ftPerHpa(h)); h ? g.lineTo(X(h), y) : g.moveTo(X(h), y); } g.stroke();
  for (const h of [0, 35000]) { const v = R.ftPerHpa(h); g.fillStyle = ink; g.beginPath(); g.arc(X(h), Yv(v), 5, 0, TAU); g.fill(); g.font = `700 12px ${FONT}`; g.textAlign = h ? 'right' : 'left'; g.fillText(Math.round(v) + ' ft per hPa', X(h) + (h ? -8 : 8), Yv(v) - 8); }
  g.fillStyle = COL.own; g.font = `700 11px ${FONT}`; g.textAlign = 'center'; g.fillText('RVSM', (X(29000) + X(41000)) / 2, top + 12);
}
// Notfälle: Höhe über Zeit (Ausfall, TCAS), Seitenansicht der Wirbel, Draufsicht beim Offset
function drawCont(st) {
  const cvs = $('#contCv'), { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 62, Rr = 14, top = 14, bot = H - 30, r = st.r, p = st.p;
  g.font = `500 11px ${FONT}`; g.lineWidth = 1;
  if (S.cont === 'offset') {
    const x0 = r.run[0].x - 2000, x1 = r.run[r.run.length - 1].x + 2000, zmin = -2 * NM, zmax = 7 * NM;
    const X = x => L + (x - x0) / (x1 - x0) * (W - L - Rr), Z = z => top + (z - zmin) / (zmax - zmin) * (bot - top);
    g.strokeStyle = grid; g.fillStyle = muted; g.textAlign = 'right';
    for (let n = -1; n <= 6; n++) { g.beginPath(); g.moveTo(L, Z(n * NM)); g.lineTo(W - Rr, Z(n * NM)); g.stroke(); g.fillText(n + ' NM', L - 6, Z(n * NM) + 4); }
    g.textAlign = 'center'; for (let k = 0; k <= 4; k++) { const x = x0 + k * (x1 - x0) / 4; g.fillText(Math.round((x - x0) / NM) + ' NM', X(x), H - 10); }
    g.setLineDash([8, 5]); g.strokeStyle = ink; g.lineWidth = 1.6; g.beginPath(); g.moveTo(L, Z(0)); g.lineTo(W - Rr, Z(0)); g.stroke();
    g.strokeStyle = COL.amber; g.beginPath(); g.moveTo(L, Z(r.off)); g.lineTo(W - Rr, Z(r.off)); g.stroke(); g.setLineDash([]);
    g.strokeStyle = COL.own; g.lineWidth = 2.6; g.beginPath(); r.run.forEach((q, i) => { i ? g.lineTo(X(q.x), Z(q.z)) : g.moveTo(X(q.x), Z(q.z)); }); g.stroke();
    g.fillStyle = ink; g.beginPath(); g.arc(X(p.x), Z(p.z), 5, 0, TAU); g.fill();
    g.textAlign = 'left'; g.font = `600 11px ${FONT}`; g.fillStyle = muted; g.fillText('track', L + 6, Z(0) - 6); g.fillStyle = COL.amber; g.fillText('5 NM offset', L + 6, Z(r.off) + 14);
    setHtml($('#contLeg'), `<span><i style="--c:${COL.own}"></i>Flown, seen from above</span><span><i style="--c:${COL.amber}"></i>Parallel track 5 NM right</span>`);
    return;
  }
  const lo = { equip: 27000, wake: 34600, tcas: 30500 }[S.cont], hi = { equip: 37500, wake: 36300, tcas: 34600 }[S.cont], step = { equip: 1000, wake: 200, tcas: 500 }[S.cont];
  const X = t => L + t / r.T * (W - L - Rr), Yh = h => bot - (clamp(h, lo, hi) - lo) / (hi - lo) * (bot - top);
  g.strokeStyle = grid; g.fillStyle = muted; g.textAlign = 'right';
  for (let h = lo - lo % step + step; h <= hi; h += step) { g.beginPath(); g.moveTo(L, Yh(h)); g.lineTo(W - Rr, Yh(h)); g.stroke(); g.fillText(h % 1000 ? fmt(h) : flTxt(h / 100), L - 6, Yh(h) + 4); }
  g.textAlign = 'center'; const ts = r.T > 200 ? 60 : 20; for (let t = 0; t <= r.T; t += ts) g.fillText(mmss(t), X(t), H - 10);
  // Verkehr als waagrechte Linien
  for (const tr of r.tr) { if (tr.fl * 100 < lo || tr.fl * 100 > hi) continue; g.strokeStyle = tr.dir > 0 ? COL.E : COL.W; g.lineWidth = 1.5; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(L, Yh(tr.fl * 100)); g.lineTo(W - Rr, Yh(tr.fl * 100)); g.stroke(); g.setLineDash([]); }
  if (S.cont === 'wake') { g.strokeStyle = COL.wake; g.lineWidth = 2.4; g.beginPath(); let first = true; for (let t = R.WAKE.tx; t <= r.T; t += 1) { const h = R.wakeH(360, 2 * t - 2 * R.WAKE.tx); if (h < lo) break; first ? g.moveTo(X(t), Yh(h)) : g.lineTo(X(t), Yh(h)); first = false; } g.stroke(); }
  if (S.cont === 'tcas') for (const q of r.run) if (q.ra || q.ta) { g.fillStyle = q.ra ? 'rgba(224,54,75,.14)' : 'rgba(242,165,22,.12)'; g.fillRect(X(q.t), top, X(0.1) - X(0) + 0.5, bot - top); }
  const lines = S.cont === 'equip' ? [[q => q.hc, '#1d6fe0', 2.2], [q => q.hf, COL.amber, 2.2], [q => q.h, COL.own, 2.6]] : [[q => q.h, COL.own, 2.6]];
  for (const [fn, c, w] of lines) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); r.run.forEach((q, i) => { if (i % 3) return; i ? g.lineTo(X(q.t), Yh(fn(q))) : g.moveTo(X(q.t), Yh(fn(q))); }); g.stroke(); }
  g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(S.t), top - 4); g.lineTo(X(S.t), bot); g.stroke();
  const leg = S.cont === 'equip' ? `<span><i style="--c:#1d6fe0"></i>Captain altimeter</span><span><i style="--c:${COL.amber}"></i>F/O altimeter</span><span><i style="--c:${COL.own}"></i>Real altitude</span>`
    : S.cont === 'wake' ? `<span><i style="--c:${COL.own}"></i>Your altitude</span><span><i style="--c:${COL.wake}"></i>Wake where you meet it</span><span><i class="th" style="--c:${COL.W}"></i>777 on FL360</span>`
    : `<span><i style="--c:${COL.own}"></i>Your altitude</span><span><i class="th" style="--c:${COL.W}"></i>Traffic FL340</span><span><i style="--c:${COL.amber}"></i>TA</span><span><i style="--c:${COL.bad}"></i>RA</span>`;
  setHtml($('#contLeg'), leg);
}
function setHtml(el, h) { if (el._h !== h) { el._h = h; el.innerHTML = h; } }

/* ---------- Ereignisse ---------- */
let evBuilt = null;
function evList(el, Ev) {
  el.innerHTML = Ev.map(e => `<button type="button" class="ev" data-t="${e[0]}"><span>${mmss(e[0])}</span><b>${e[1]}</b><small>${e[2] || ''}</small></button>`).join('');
  el.querySelectorAll('.ev').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t); S.play = true; syncUi(); }));
}
function markEv(el) { let last = null; el.querySelectorAll('.ev').forEach(b => { b.classList.remove('now'); if (+b.dataset.t <= S.t + 1e-6) last = b; }); if (last) last.classList.add('now'); }

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall(st) {
  let c = null;
  if (st.k === 'levels') { if (!S.app) c = { k: 'red', s: 'Not RVSM approved', b: '2000 ft from all traffic' }; else if (S.sep === 'cvsm') c = { k: 'blue', s: 'Before RVSM', b: '2000 ft above FL290' }; }
  if (st.k === 'alt') {
    const a = st.a;
    if (Math.abs(a.ind - 35000) > R.LIM.alert) c = { k: 'amber', s: 'Altitude alert', b: sgn(a.ind - 35000) + ' ft from FL350' };
    else if (a.gap < 600) c = { k: 'red', s: 'Real gap', b: 'only ' + fmt(a.gap) + ' ft' };
    else if (Math.abs(a.tve) >= 300) c = { k: 'red', s: 'Reportable', b: 'TVE ' + sgn(a.tve) + ' ft' };
    else if (Math.abs(a.ase) >= 245) c = { k: 'red', s: 'Reportable', b: 'ASE ' + fmt(Math.abs(a.ase)) + ' ft' };
    else if (S.turb) c = { k: 'amber', s: 'Turbulence', b: 'UNABLE RVSM DUE TURBULENCE?' };
  }
  if (st.k === 'cont') {
    const p = st.p;
    if (S.cont === 'equip') { if (S.t >= 30 && p.h > 29000) c = { k: 'red', s: 'Report', b: 'UNABLE RVSM DUE EQUIPMENT' }; else if (Math.abs(p.hc - p.hf) > 200) c = { k: 'amber', s: 'Altimeters', b: 'Disagree by ' + fmt(Math.abs(p.hc - p.hf)) + ' ft' }; }
    if (S.cont === 'offset' && S.t >= 15) { const e = st.r.ev; c = S.t < e[4][0] ? { k: 'amber', s: 'Contingency', b: 'Turn 30°, offset 5 NM, lights on' } : S.t < e[5][0] ? { k: 'amber', s: 'On the offset', b: 'Descend 500 ft' } : { k: 'green', s: 'Clear of the levels', b: '5 NM right, 34,500 ft' }; }
    if (S.cont === 'wake' && p.w > 0.08) c = { k: 'red', s: 'Wake turbulence', b: 'Roll ' + Math.round(Math.abs(p.ph)) + '°' };
    if (S.cont === 'tcas') { if (p.ra) c = { k: 'red', s: 'TCAS RA', b: 'LEVEL OFF, LEVEL OFF' }; else if (p.ta) c = { k: 'amber', s: 'TCAS TA', b: 'TRAFFIC, TRAFFIC' }; }
  }
  const key = c ? c.k + c.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Bedienung ---------- */
const sw = (id, k, fn) => { const e = $(id); e.addEventListener('change', () => { S[k] = e.checked; if (fn) fn(); changed(); syncUi(); }); };
sw('#lblBtn', 'labels'); sw('#plBtn', 'plates');
$('#appBtn').addEventListener('change', e => act('app:' + (e.target.checked ? 1 : 0)));
$('#apBtn').addEventListener('change', e => act('ap:' + (e.target.checked ? 1 : 0)));
$('#turbBtn').addEventListener('change', e => act('turb:' + (e.target.checked ? 1 : 0)));
$('#slopBtn').addEventListener('change', e => act('slop:' + (e.target.checked ? 1 : 0)));
$('#slowBtn').addEventListener('change', e => act('slow:' + (e.target.checked ? 1 : 0)));
$$('#sepSeg [data-s]').forEach(b => b.addEventListener('click', () => act('sep:' + b.dataset.s)));
$$('#contSeg [data-c]').forEach(b => b.addEventListener('click', () => act('cont:' + b.dataset.c)));
$('#trkSl').addEventListener('input', e => { S.trk = +e.target.value; S.fl = R.nearest(S.sep, S.trk, S.fl); ensure('levels'); changed(); syncUi(); });
$('#aseSl').addEventListener('input', e => { S.ase = +e.target.value; ensure('alt'); changed(); syncUi(); });
$('#ase2Sl').addEventListener('input', e => { S.ase2 = +e.target.value; ensure('alt'); changed(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= runT() - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === ' ') { togglePlay(); e.preventDefault(); }
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { S.play = false; setTime(S.t + (e.key === 'ArrowRight' ? 1 : -1) * Math.max(1, runT() / 60) * (e.shiftKey ? 5 : 1)); syncUi(); e.preventDefault(); }
});
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
function syncUi() {
  $('#lblBtn').checked = S.labels; $('#plBtn').checked = S.plates; $('#appBtn').checked = S.app; $('#apBtn').checked = S.ap; $('#turbBtn').checked = S.turb; $('#slopBtn').checked = S.slop; $('#slowBtn').checked = S.slow;
  $$('#sepSeg [data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === S.sep));
  $$('#contSeg [data-c]').forEach(b => b.setAttribute('aria-pressed', S.mode === 'cont' && b.dataset.c === S.cont));
  $('#trkSl').value = S.trk; setOut('#trkOut', trkTxt(S.trk) + ' · ' + (R.isEast(S.trk) ? 'odd levels' : 'even levels'));
  $('#aseSl').value = S.ase; setOut('#aseOut', S.ase ? 'reads ' + Math.abs(S.ase) + ' ft ' + (S.ase > 0 ? 'high' : 'low') : 'exact');
  $('#ase2Sl').value = S.ase2; setOut('#ase2Out', S.ase2 ? 'reads ' + Math.abs(S.ase2) + ' ft ' + (S.ase2 > 0 ? 'high' : 'low') : 'exact');
  $('#slopRow').hidden = S.cont !== 'wake'; $('#slowRow').hidden = S.cont !== 'tcas';
  setOut('#contH', S.cont === 'offset' ? 'Seen from above' : 'Altitude over time');
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const T0 = runT(); tSl.max = T0; tSl.value = S.t; setOut('#tOut', mmss(S.t));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  const ttl = { levels: S.sep === 'rvsm' ? 'Flight levels with RVSM' : 'Flight levels before RVSM', alt: 'Altimetry at FL350', cont: { equip: 'Altimeter failure', offset: 'Contingency offset', wake: 'Wake from 1000 ft above', tcas: 'Climb to FL330, traffic FL340' }[S.cont] }[S.mode];
  setOut('#hudT', ttl);
  uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['RVSM airspace', 'FL290 – FL410'], ['Vertical separation inside', '1000 ft'], ['Above FL410 or not approved', '2000 ft'], ['Levels FL290–FL410', '13 instead of 7'],
    ['Track 000–179° / 180–359°', 'odd / even'], ['Autopilot height keeping', '±65 ft'], ['Altitude alert', '±200 ft (±300 old)'], ['Primary altimeters in flight', 'within 200 ft'],
    ['Altimeters on the ground', 'within 75 ft'], ['ASE (mean / mean + 3 SD)', '80 ft / 200 ft'], ['Reportable TVE / ASE / AAD', '300 / 245 / 300 ft'], ['Last 1000 ft before level', '≤ 1500 ft/min'],
    ['SLOP', '0.1 – 2 NM right'], ['Contingency', '30°, 5 NM, 500 ft'], ['Flight plan item 10', 'W'], ['1 hPa at MSL / FL350', '27 ft / 88 ft']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
function placeAll() {
  cur = S.mode === 'levels' ? placeLevels() : S.mode === 'alt' ? placeAlt() : placeCont();
  if (cur.k === 'cont') cur.r = contRun();
}
let last = performance.now(), lastUi = 0;
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 200 : 500)) return; lastPanel = now;
  const vis = n => !$('[data-panel=' + n + ']').hidden;
  if (vis('levels')) drawFlTable();
  if (vis('alt')) { drawTve(S.mode === 'alt' ? cur.a : altState(S.t)); drawHpa(); }
  if (vis('cont') && S.mode === 'cont') { drawCont(cur); const e = $('#contEv'), k = S.cont + S.slop + S.slow; if (evBuilt !== k) { evBuilt = k; evList(e, cur.r.ev); } markEv(e); }
}
let fanA = 0;
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { S.t += dt * speed(); if (S.t >= runT()) { if (loops()) S.t = S.t % runT(); else { S.t = runT(); S.play = false; syncUi(); } } }
  placeAll();
  // Sonne und Himmel mit der Kamera
  SKY.position.copy(camera.position); SUN.position.copy(camera.position).addScaledVector(SUN_DIR, 150000);
  if (A321 && A321.fans && OWN.model && OWN.model.visible) { fanA += dt * 31; for (const f of A321.fans) f.set(fanA); }
  followCam();
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else controls.update();
  lodSlots();
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(cur); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } hudTab.hidden = !hh;
    const cvKind = cur.k === 'alt' ? 'h' : cur.k === 'cont' && S.cont === 'equip' ? 'a' : cur.k === 'cont' && S.cont === 'tcas' ? 'v' : '';
    hudCv.hidden = !cvKind;
    if (cvKind === 'h') drawHeights(hudCv, cur.a); else if (cvKind === 'a') drawAlts(hudCv, cur.p); else if (cvKind === 'v') drawVsi(hudCv, cur.p);
    setOut('#hudCap', cur.k === 'alt' ? 'Dashed: the flight levels. Dots: where the aircraft really are.' : cur.k === 'levels' ? (R.isEast(S.trk) ? 'Blue' : 'Orange') + ' levels are yours.' : '');
    setOut('#tOut', mmss(S.t));
    if (document.activeElement !== tSl) tSl.value = S.t;
    updAcLabels();
  }
  renderer.render(scene, camera); updLabels();
  updCall(cur);
  if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
  drawPanels(now);
}

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
const TAB_MODE = { levels: 'levels', alt: 'alt', cont: 'cont' };
Rahmen.init({ onTab: n => { if (TAB_MODE[n] && S.mode !== TAB_MODE[n]) { setMode(TAB_MODE[n], 0); S.play = true; } syncUi(); }, onLayout: resize });
setMode('levels', 0, 'side'); resize(); syncUi(); go('side', true);
$('#load').classList.add('done');
setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
window.RVSM = { S, go, act, openLesson, setMode, setTime, syncUi, camera, controls, R, LESSONS, cur: () => cur, POOL, OWN };
