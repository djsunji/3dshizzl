// Start: Zeit, Kameras, Beschriftungen, Anzeigen, Grafiken, Bedienung, Bildschleife.
const phone = () => matchMedia('(max-width:820px)').matches;
/* ---------- Zeit: der Flare läuft langsam, die ruhigen Stunden schnell ---------- */
const TMAP = [[0, -0.3], [2, -0.133], [6, 0], [16, 2.5], [25, 12], [32, 38.8], [38, 40.2], [48, 50], [66, 96]], TINV = TMAP.map(([a, b]) => [b, a]);
const nowH = () => tab(TMAP, S.t), runT = () => S.mode === 'storm' ? 66 : 0;
const since = t => t < 0 ? '−' + Math.round(-t * 60) + ' min' : t < 3 ? '+' + (t >= 1 ? Math.floor(t) + ' h ' : '') + Math.round(t % 1 * 60) + ' min' : '+' + Math.round(t) + ' h';

/* ---------- Ansichten und Kameras ---------- */
const VIEWS = {
  storm: [['sun', 'Sun', 'Sun'], ['field', 'Shield', 'Shield'], ['globe', 'Dayside', 'Day'], ['night', 'Night', 'Night'], ['pole', 'Pole', 'Pole']],
  hf: [['link', 'The path', 'Path'], ['globe', 'Dayside', 'Day'], ['nightg', 'Night side', 'Night'], ['pole', 'Pole', 'Pole']], sat: [['sat', 'Satellites', 'Sats'], ['link', 'Aircraft', 'Aircraft']],
  gnss: [['sky', 'Signals', 'Signals'], ['near', 'Aircraft', 'Aircraft'], ['tec', 'Globe', 'Globe'], ['all', 'All satellites', 'All']],
  adv: [['area', 'Area', 'Area'], ['world', 'Dayside', 'Day'], ['pole', 'Pole', 'Pole']],
};
const vk = () => S.mode === 'hf' && S.com !== 'hf' ? 'sat' : S.mode;
const Y = V(0, 1, 0), O = V(0, 0, 0), perp = (a, b) => V(0, 0, 0).crossVectors(a, b).normalize();
function camPose(id) {
  const as = Math.max(0.45, camera.aspect), f = Math.max(phone() ? 1.1 : 1, 1.35 / as), globe = (d, r) => ({ t: O.clone(), p: d.clone().normalize().multiplyScalar(r * f), up: Y }), sd = perp(sunDir, Y);
  // hud: Bildmitte etwas nach links, damit die Werte rechts oben nichts verdecken
  if (id === 'sun') { const z = Math.max(1, 1.25 / as); return { t: sunDir.clone().multiplyScalar(62).addScaledVector(Y, 15), p: sunDir.clone().multiplyScalar(-95 * z).addScaledVector(sd, 64).addScaledVector(Y, 24), up: Y }; }
  if (id === 'field') return { t: sunDir.clone().multiplyScalar(8), p: sd.clone().multiplyScalar(275 * f).addScaledVector(sunDir, 45).addScaledVector(Y, 62), up: Y };
  if (id === 'globe' || id === 'world') { const d = sunDir.clone().multiplyScalar(0.86).addScaledVector(sd, S.mode === 'hf' ? 0 : -0.35).addScaledVector(Y, 0.18); if (S.mode === 'hf') d.addScaledVector(posOf(WAYS[S.way].ac, 0).normalize(), 0.9); return globe(d, 24); }
  if (id === 'night' || id === 'nightg') return globe(sunDir.clone().multiplyScalar(-1).setY(0).normalize().addScaledVector(Y, 0.75), 24);
  if (id === 'pole') { const w = S.mode === 'hf' ? posOf(WAYS[S.way].ll, 0) : sunDir.clone(); return globe(Y.clone().multiplyScalar(1.6).addScaledVector(w.setY(0).normalize(), 0.75), 24); }
  if (S.mode === 'hf') {
    const w = WAYS[S.way], a = posOf(w.ac, 0);
    if (id === 'sat') { if (S.com === 'leo') return globe(a.clone().normalize().addScaledVector(Y, -0.25), 29); const b = GEO.map(g => ({ p: g.p, el: geoEl(w.ac, g.l) })).sort((x, y) => y.el - x.el)[0].p, n = perp(b, Y); if (n.dot(a) < 0) n.negate(); return { t: b.clone().multiplyScalar(0.42).addScaledVector(Y, 2), p: b.clone().multiplyScalar(0.42).addScaledVector(n, 78 * f).addScaledVector(Y, 24), up: Y }; }
    const sat = S.com !== 'hf', m = slerpLL(w.ac, w.ll, 0.5), up = posOf(m, 0).normalize(), D = distKm(w.ac, w.ll) / 1000, fw = dirOf(m, courseOf(m, w.ll)); let s = perp(fw, up); if (S.way === 'pol' ? s.dot(posOf([0, -100], 0)) < 0 : s.y > 0) s.negate();
    if (sat) { const u = a.clone().normalize(), t = u.clone().multiplyScalar(RAC + 0.05); return { t, p: t.clone().addScaledVector(s, 0.85 * f).addScaledVector(u, 0.32), up: u }; }
    const W = Math.max(D * 1.42 / Math.min(1.45, as), 1.75) / (2 * Math.tan(camera.fov * DEG / 2)); const t = up.clone().multiplyScalar(RE + 0.42 - D * D * 0.012); return { t, p: t.clone().addScaledVector(s, W).addScaledVector(up, W * 0.2), up };
  }
  if (S.mode === 'gnss') {
    const a = posOf(PLACES[S.place].ll, 0).setLength(RAC), u = a.clone().normalize(), e = frameOf(PLACES[S.place].ll), s = e.north.clone().multiplyScalar(PLACES[S.place].ll[0] < 0 ? 1 : -1).addScaledVector(e.east, 0.35).normalize();
    if (id === 'near') return { t: a.clone().addScaledVector(u, 0.16), p: a.clone().addScaledVector(s, 1.05 * f).addScaledVector(u, 0.22), up: u };
    if (id === 'all') return globe(a.clone().normalize().addScaledVector(Y, 0.1), 92); if (id === 'tec') return globe(u.clone().addScaledVector(Y, -0.1), 25);
    return { t: a.clone().addScaledVector(u, 0.85), p: a.clone().addScaledVector(s, 4.9 * f).addScaledVector(u, 1.5), up: u };
  }
  if (S.quiz) { const c = CASES[S.qk]; return globe(posOf(slerpLL(c.a, c.b, c.u > 0.7 ? 0.7 : 0.5), 0).normalize().addScaledVector(Y, 0.05), 24); }
  if (S.adv === 'flare') return globe(sunDir.clone().addScaledVector(sd, -0.45), 24); if (S.adv === 'gnss') { const l = lineOf()[0] === 'f6' ? -157 : -52; return globe(posOf([-8, l], 0), 23); }
  return globe(posOf([48, -35], 0), 24);
}

function go(id, instant) {
  const v0 = VIEWS[vk()]; if (!v0.some(v => v[0] === id)) id = v0[0][0]; S.view = id; ENV = envNow(); setSun(ENV.utc); lastSun = sunLon; buildViews(); const c = camPose(id), upJ = camera.up.distanceTo(c.up);
  if (upJ > 1e-3) { camera.up.copy(c.up); makeControls(); } controls.minDistance = 0.12; controls.maxDistance = 420; controls.maxPolarAngle = Math.PI;
  if (instant || upJ > 0.5 || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 };
  uiDirty = true;
}
function setMode(m, view, t) { S.mode = m; S.t = m === 'storm' ? clamp(t === undefined ? S.t : t, 0, runT()) : 0; if (m === 'storm' && S.t >= runT() - 0.1) S.t = 0; if (m === 'gnss' && !/tec|sci/.test(S.layer)) S.layer = 'tec'; if (m === 'storm' && !S.layer) S.layer = 'hf'; const V0 = VIEWS[vk()]; go(V0.some(v => v[0] === view) ? view : V0[0][0]); syncUi(); }
function buildViews() {
  const seg = $('#camSeg'), k = vk(); if (seg._k !== k) { seg._k = k; seg.innerHTML = VIEWS[k].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); })); }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
}

/* ---------- Beschriftungen ---------- */
const M = m => S.mode === m, tagL = (h, c, get, show, pr) => mkLabel(h, 'tag', get, { c, pr: pr || 3, show }), H2W = p => p.clone().applyMatrix4(HELIO.matrixWorld), far = () => M('storm') && (S.view === 'sun' || S.view === 'field');
tagL('Sun', '#ffb340', () => H2W(sunG.position.clone().addScaledVector(Y, SUNR * 1.05)), () => far() && S.view === 'sun' && !(nowH() > -0.15 && nowH() < 1), 3);
tagL('Solar flare', '#ffb340', () => H2W(sunG.position.clone().addScaledVector(Y, SUNR * 1.05)), () => S.view === 'sun' && nowH() > -0.15 && nowH() < 1, 1);
tagL('X-rays<small>8 minutes to the Earth</small>', '#cfe4ff', () => H2W(src.clone().multiplyScalar(0.62)), () => S.view === 'sun' && nowH() > -0.14 && nowH() < 0.6, 2);
tagL('Protons<small>follow the magnetic field of the Sun</small>', '#ffd37a', () => H2W(src.clone().multiplyScalar(0.45).addScaledVector(sideS, 26)), () => S.view === 'sun' && nowH() > 0.8 && nowH() < 26, 2);
tagL('Plasma cloud (CME)', '#ff8a4a', () => { const R = frontR(nowH()); return H2W(SUN0.clone().multiplyScalar(SUND - R * 0.97).addScaledVector(Y, R * 0.34)); }, () => S.view === 'sun' && nowH() > 1.5 && nowH() < TA + 1, 1);
tagL('L1 satellite<small>1.5 million km in front</small>', '#9fd6ff', () => H2W(l1.position.clone().addScaledVector(Y, 2.5)), () => far(), 2);
tagL('Earth', '#5b9dff', () => V(0, RE * 1.05, 0), () => S.view === 'sun', 3);
tagL('Magnetopause<small>edge of the magnetic shield</small>', '#4f8dff', () => H2W(SUN0.clone().multiplyScalar(MPR.value * RE)), () => S.view === 'field', 1);
tagL('Magnetic field lines', '#5b9dff', () => sunDir.clone().multiplyScalar(-34).addScaledVector(Y, 26), () => S.view === 'field', 3);
tagL('Solar wind', '#ffb27a', () => sunDir.clone().multiplyScalar(105).addScaledVector(Y, 30), () => S.view === 'field', 2);
tagL('Aurora', '#42e283', () => { const v = V(...AXIS), n = sunDir.clone().multiplyScalar(-1); n.addScaledVector(v, -n.dot(v)).normalize(); const m = (ovalEdge(ENV.kp) + 1.5) * DEG; return v.multiplyScalar(Math.sin(m)).addScaledVector(n, Math.cos(m)).multiplyScalar(RE + 0.7); }, () => !far() && (M('storm') || M('hf') && S.view !== 'link' && S.com === 'hf' || M('gnss') && S.view === 'tec') && ENV.kp >= 4, 3);
const acLb = mkLabel('A350-900', 'ac', () => AC350.root.position.clone().addScaledVector(_u, AC350.root.scale.x * 9), { pr: 0, show: () => AC350.root.visible });
const stLb = tagL('', '#ffffff', () => posOf(WAYS[S.way].ll, 0).addScaledVector(posOf(WAYS[S.way].ll, 0).normalize(), mast.scale.x * 1.6), () => mast.visible, 1);
const layP = (h, u) => { const w = WAYS[S.way]; return posOf(slerpLL(w.ac, w.ll, u), h); }, inLink = () => M('hf') && S.com === 'hf' && S.view === 'link';
const dLb = tagL('D layer<small>60–90 km, absorbs HF</small>', '#ffb340', () => layP(90, 1.13), inLink, 1), fLb = tagL('F layer<small>about 300 km, reflects HF</small>', '#5fd8ff', () => layP(365, 0.5), inLink, 2);
const loLb = tagL('', COL.lost, () => lostP || O, () => M('hf') && S.com === 'hf' && !!lostP, 0);
const saLb = tagL('', '#ffd23f', () => satInfo.p, () => M('hf') && S.com !== 'hf' && S.view === 'sat', 1), io = tagL('Ionosphere<small>delays the signal</small>', '#5fd8ff', () => { const s = G && G.L.slice().sort((a, b) => a.el - b.el)[1]; return s ? s.dot : O; }, () => M('gnss') && S.view === 'sky', 3);
for (let i = 0; i < 3; i++) { const l = mkLabel('', 'tag', () => { const s = G && G.L.slice().sort((a, b) => (S.layer === 'sci' ? b.q - a.q : b.del - a.del))[i]; l.s = s; if (s) setLabel(l, S.layer === 'sci' ? (s.ok ? s.noisy ? 'Noisy' : 'Good' : 'Lost') : `${f1(s.del)} m<small>${Math.round(s.el)}° above the horizon</small>`, sCol(s)); return s ? S.view === 'sky' && s.ok ? s.dot : s.dot : null; }, { pr: 2 + i, c: '#fff', show: () => M('gnss') && (S.view === 'sky' || S.view === 'tec') }); l.d.dataset.arKeep = '1'; }
for (const k of ['a', 'b']) { const l = mkLabel('', 'ap', () => { const c = CASES[S.qk], id = Object.keys(AP).find(n => AP[n] === c[k]); setLabel(l, id); return posOf(c[k], 5); }, { pr: 1, c: '#ffffff', show: () => M('adv') && S.quiz }); }

/* ---------- Werte oben rechts, Ansage, Zeile der Meldung ---------- */
let uiDirty = true, lastPanel = 0; const hudTab = $('#hudTab');
const row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`, lv = n => n === 2 ? ['SEV', 'bad'] : n === 1 ? ['MOD', 'warn'] : ['–', 'ok'];
const LEG = { hf: [['#ffc94a', 'weak'], ['#ff3344', 'lost'], ['#9e80ff', 'above MUF']], tec: [['#1fb8c4', 'low'], ['#ffb829', '125'], ['#ff3344', '175 TECU']], sci: [['#ffb829', 'MOD'], ['#ff3344', 'SEV']], adv: [['#ffb02e', 'MOD'], ['#ff3f5c', 'SEV']] };
const legRow = k => LEG[k] ? `<tr class="lg"><td colspan="2">${k === 'hf' ? S.f + ' MHz' : k === 'tec' ? 'TEC' : k === 'sci' ? 'Flicker' : 'Area'}${LEG[k].map(([c, n]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}</td></tr>` : '';
function hudHtml(e) {
  if (M('storm')) { const s = status(e), r = (n, k) => row(n, ...lv(s[k])); return row('X-rays', `${xClass(e.xf)} · R${rScale(e.xf)}`, rScale(e.xf) >= 3 ? 'bad' : 'ok') + row('Protons', `${e.J < 10 ? 'low' : fmt(e.J) + ' pfu'} · S${sScale(e.J)}`, sScale(e.J) >= 3 ? 'bad' : 'ok') + row('Kp', `${Math.round(e.kp)} · G${gScale(e.kp)}`, gScale(e.kp) >= 4 ? 'bad' : 'ok') + r('HF COM', 'hf') + r('GNSS', 'gnss') + row('Radiation', ...lv(s.rad), 1).replace('class="ok"', 'class="ok"') + legRow(layKind()); }
  if (M('hf')) { if (S.com !== 'hf') return row('Radio', S.com === 'geo' ? 'Geostationary' : 'Low orbit') + row('Satellite', satInfo.el < 0 ? 'below the horizon' : Math.round(satInfo.el) + '° high', satInfo.ok ? 'ok' : 'bad') + row('Contact', satInfo.ok ? 'good' : 'none', satInfo.ok ? 'good' : 'bad'); const L = link; if (!L) return ''; const b = best(WAYS[S.way].ac, WAYS[S.way].ll, e); return row('Frequency', S.f + ' MHz') + row('Contact', HOW[L.how], L.how === 'good' ? 'good' : L.how === 'weak' ? 'warn' : 'bad') + row('Loss', L.how === 'escape' ? '–' : L.loss > 99 ? 'over 99 dB' : Math.round(L.loss) + ' dB') + row('MUF', Math.round(L.muf) + ' MHz', S.f > L.muf ? 'bad' : 'ok') + row('Best choice', b ? b[0] + ' MHz' : 'none on HF', b ? 'ok' : 'bad', 1) + legRow('hf'); }
  if (M('gnss')) { if (!G) return ''; const sb = PLACES[S.place].sbas; return row('Satellites', `${G.used} of ${G.view}`, G.used < 5 ? 'bad' : 'ok') + row('Worst delay', f1(G.max) + ' m') + row('Height error', G.fix ? f1(G.v) + ' m' : 'no position', G.fix ? 'ok' : 'bad') + (S.rx === 'sbas' ? row('LPV', !sb ? 'no SBAS here' : G.lpv ? 'available' : 'not available', G.lpv && sb ? 'good' : 'bad') : row('Receiver', S.rx === 'l1' ? 'L1 only' : 'L1 and L5', '', 1)) + row('Local time', hhmm(ltOf(PLACES[S.place].ll[1], e.utc)), '', 1) + legRow(layKind()); }
  return row(S.quiz ? 'Case' : 'Effect', S.quiz ? `${S.qk + 1} of ${CASES.length}` : advOf().s) + row('Time', hhmm(e.utc) + ' UTC') + legRow('adv');
}
const hudTitle = () => M('storm') ? 'After the flare: ' + since(nowH()) : M('hf') ? WAYS[S.way].n : M('gnss') ? PLACES[S.place].n : S.quiz ? 'Your flight' : 'Space weather advisory';
const callEl = $('#call');
function updCall(e) {
  let c = null; const t = nowH();
  if (M('storm')) c = t < -0.15 ? ['blue', 'Quiet', 'The Sun is calm'] : t < 0 ? ['amber', 'Flare on the Sun', 'Its light is on the way'] : e.xf >= 1e-4 ? ['red', 'Flare X12', 'HF fades on the dayside'] : t < 2.5 ? ['amber', 'Protons arrive', 'HF fades over the poles'] : t < TA - TL1 ? ['amber', 'Protons keep coming', 'Plasma cloud on the way'] : t < TA ? ['red', 'Cloud at L1', 'Arrives in under an hour'] : t < 52 ? ['red', 'Magnetic storm', 'Kp ' + Math.round(e.kp) + ', GNSS disturbed'] : t < 78 ? ['amber', 'After the storm', 'Low MUF: lower frequencies'] : ['green', 'Calming down', 'Nearly normal'];
  if (M('hf') && S.com === 'hf' && link && link.how === 'lost') c = ['red', 'No contact', S.xf >= 1e-4 ? 'Absorbed: flare' : S.J > 5 ? 'Absorbed: protons' : S.kp >= 6 ? 'Absorbed: aurora' : 'Absorbed in the D layer']; else if (M('hf') && S.com === 'hf' && link && link.how === 'escape') c = ['pink', 'No contact', 'Above the MUF: lost to space'];
  if (M('hf') && S.com !== 'hf' && !satInfo.ok) c = ['red', 'No contact', 'Satellite too low'];
  if (M('gnss') && S.rx === 'sbas' && G && PLACES[S.place].sbas && !G.lpv) c = ['red', 'LPV not available', 'Protection level too high']; else if (M('gnss') && G && G.used < G.view) c = ['amber', 'Signals lost', `${G.view - G.used} of ${G.view} satellites lost`];
  const key = c ? c.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}
const advHtml = () => `<div class="advtx" role="group" aria-label="Advisory text">${advOf().L.map(([k, x]) => `<button type="button" data-l="${k}" aria-pressed="${!S.quiz && S.line === k}">${x}</button>`).join('')}</div>`;
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-l]'); if (b) act('line:' + b.dataset.l); });
function updCard() { const on = M('adv'), c = $('#card'); c.hidden = !on; if (updCard.o !== on) { updCard.o = on; $('#stage').classList.toggle('adv', on); shiftView(); } if (!on) return; const h = S.quiz ? `<pre>${CASES[S.qk].x}</pre><p>${CASES[S.qk].n}</p>` : `<pre>${lineOf()[1].replace(/ {2,}/g, m => m.length > 6 ? '  ' : ' ')}</pre><p>${lineOf()[2]}</p>`; if (c._h !== h) { c._h = h; c.innerHTML = h; } }

/* ---------- Grafiken ---------- */
function axes(cvs, o) {
  const g = cvs.getContext('2d'), W = cvs.width, H = cvs.height, cs = getComputedStyle(document.documentElement), q = n => cs.getPropertyValue(n).trim(), L = 64, R = 18, Tp = o.tp || 16, B = o.b || 40; g.clearRect(0, 0, W, H);
  const lx = o.log ? Math.log : x => x, X = v => L + (lx(v) - lx(o.x0)) / (lx(o.x1) - lx(o.x0)) * (W - L - R), Yy = v => H - B - (v - o.y0) / (o.y1 - o.y0) * (H - B - Tp), ink = q('--ar-text'), muted = q('--ar-muted'); g.font = `500 17px ${FONT}`; g.lineWidth = 1;
  for (const v of o.yt) { g.strokeStyle = q('--ar-border'); g.beginPath(); g.moveTo(L, Yy(v)); g.lineTo(W - R, Yy(v)); g.stroke(); g.fillStyle = muted; g.textAlign = 'right'; g.fillText(v, L - 7, Yy(v) + 6); }
  for (const v of o.xt) { g.textAlign = 'center'; g.fillStyle = muted; g.fillText(v, X(v), H - B + 24); } return { g, X, Y: Yy, W, H, L, R, Tp, B, ink, muted, line: q('--ar-border') };
}
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function drawStorm() {
  const c = $('#stCv'), g = c.getContext('2d'), W = c.width, H = c.height, ink = css('--ar-text'), mu = css('--ar-muted'), bd = css('--ar-border'), L = 14, R = 14, X = s => L + s / 66 * (W - L - R); g.clearRect(0, 0, W, H);
  const rows = [['X-rays', '#1d6fe0', e => (Math.log10(e.xf) + 6) / 3.2, 'R'], ['Protons', '#d98a00', e => (Math.log10(Math.max(1, e.J))) / 3.5, 'S'], ['Kp', '#e0364b', e => e.kp / 9, 'G'], ['MUF loss', '#7a5cd6', e => e.dep / 0.6, '']], h = (H - 44) / 4;
  rows.forEach(([n, col, f], i) => { const y0 = 8 + (i + 1) * h - 6, hh = h - 30; g.strokeStyle = bd; g.lineWidth = 1; g.beginPath(); g.moveTo(L, y0); g.lineTo(W - R, y0); g.stroke(); g.beginPath(); g.moveTo(X(0), y0); for (let s = 0; s <= 66; s += 0.25) g.lineTo(X(s), y0 - clamp(f(storm(tab(TMAP, s))), 0, 1) * hh); g.lineTo(X(66), y0); g.closePath(); g.globalAlpha = 0.22; g.fillStyle = col; g.fill(); g.globalAlpha = 1; g.strokeStyle = col; g.lineWidth = 3; g.stroke(); g.fillStyle = ink; g.font = `700 17px ${FONT}`; g.textAlign = 'left'; g.fillText(n, L, y0 - hh - 6); });
  g.font = `500 16px ${FONT}`; g.fillStyle = mu; for (const t of [0, 2.5, 12, 40, 60, 96]) { const x = X(tab(TINV, t)); g.textAlign = t === 96 ? 'right' : 'center'; g.fillText(t ? '+' + (t === 2.5 ? '2½' : t) + ' h' : 'Flare', x + (t === 96 ? 8 : 0), H - 10); }
  if (M('storm')) { g.strokeStyle = ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(S.t), 6); g.lineTo(X(S.t), H - 32); g.stroke(); }
}
function drawHf(e) {
  const w = WAYS[S.way], A = axes($('#hfCv'), { x0: 3, x1: 30, y0: 0, y1: 60, log: true, xt: [3, 5, 10, 20, 30], yt: [0, 30, 60] }), g = A.g, m = hfLink(w.ac, w.ll, 5, e).muf;
  g.fillStyle = 'rgba(224,54,75,0.12)'; g.fillRect(A.L, A.Y(60), A.W - A.L - A.R, A.Y(30) - A.Y(60)); const xm = A.X(clamp(m, 3, 30)); g.fillStyle = 'rgba(122,92,214,0.20)'; g.fillRect(xm, A.Tp, A.W - A.R - xm, A.H - A.B - A.Tp);
  g.strokeStyle = '#1d6fe0'; g.lineWidth = 4; g.beginPath(); let st = false; for (let f = 3; f <= Math.min(30, m); f *= 1.02) { const y = A.Y(Math.min(60, hfLink(w.ac, w.ll, f, e).loss)); st ? g.lineTo(A.X(f), y) : g.moveTo(A.X(f), y); st = true; } g.stroke();
  g.font = `700 17px ${FONT}`; g.textAlign = 'left'; g.fillStyle = '#e0364b'; g.fillText('lost', A.L + 8, A.Y(60) + 22); if (m < 28) { g.fillStyle = '#7a5cd6'; g.textAlign = xm > A.W - 120 ? 'right' : 'left'; g.fillText('above MUF', xm > A.W - 120 ? A.W - A.R - 4 : xm + 8, A.H - A.B - 12); }
  for (const f of FREQS) { const l = hfLink(w.ac, w.ll, f, e), y = A.Y(Math.min(60, l.loss)); g.fillStyle = COL[l.how]; g.strokeStyle = A.ink; g.lineWidth = f === S.f ? 4 : 1.5; g.beginPath(); g.arc(A.X(f), y, f === S.f ? 9 : 6, 0, TAU); g.fill(); g.stroke(); }
}
function drawSky() {
  if (!G) return; const c = $('#skyCv'), g = c.getContext('2d'), W = c.width, H = c.height, R = H / 2 - 30, cx = W / 2, cy = H / 2, bd = css('--ar-border'), mu = css('--ar-muted'); g.clearRect(0, 0, W, H); g.strokeStyle = bd; g.lineWidth = 2; for (const a of [0, 30, 60]) { g.beginPath(); g.arc(cx, cy, R * (1 - a / 90), 0, TAU); g.stroke(); } g.beginPath(); g.moveTo(cx - R, cy); g.lineTo(cx + R, cy); g.moveTo(cx, cy - R); g.lineTo(cx, cy + R); g.stroke(); g.fillStyle = mu; g.font = `600 17px ${FONT}`; g.textAlign = 'center'; g.fillText('N', cx, cy - R - 9); g.fillText('S', cx, cy + R + 22); g.fillText('E', cx + R + 16, cy + 6); g.fillText('W', cx - R - 16, cy + 6);
  for (const s of G.L) { const r = R * (1 - s.el / 90), x = cx + Math.sin(s.az * DEG) * r, y = cy - Math.cos(s.az * DEG) * r; g.fillStyle = sCol(s); g.strokeStyle = css('--ar-text'); g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); g.stroke(); if (!s.ok) { g.lineWidth = 3; g.beginPath(); g.moveTo(x - 6, y - 6); g.lineTo(x + 6, y + 6); g.moveTo(x + 6, y - 6); g.lineTo(x - 6, y + 6); g.stroke(); } }
}

/* ---------- Menü ---------- */
const setOut = (id, h) => { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
const pick = (id, L, k) => { $(id).innerHTML = L.map(([v, a, b]) => `<button type="button" data-p="${k}:${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); $$(id + ' [data-p]').forEach(b => b.addEventListener('click', () => act(b.dataset.p))); };
pick('#laySeg', [['hf', 'HF', 'loss on 8.9 MHz'], ['tec', 'TEC', 'delay of GPS'], ['sci', 'Flicker', 'scintillation'], ['none', 'Off', 'only aurora']], 'layer'); pick('#waySeg', Object.entries(WAYS).map(([k, w]) => [k, w.n, w.st]), 'way'); pick('#comSeg', [['hf', 'HF'], ['geo', 'SATCOM', 'geostationary'], ['leo', 'SATCOM', 'low orbit']], 'com'); pick('#fSeg', FREQS.map(f => [f, f + ' MHz']), 'f');
pick('#xSeg', [['1e-6', 'Quiet'], ['5e-5', 'M5', 'R2'], ['1e-4', 'X1', 'R3'], ['1.2e-3', 'X12', 'R4']], 'xf'); pick('#jSeg', [['0.02', 'Quiet'], ['10', 'S1'], ['1500', 'S3']], 'J'); pick('#depSeg', [['0', 'Normal MUF'], ['0.55', 'After a storm', 'MUF down by half']], 'dep');
pick('#plSeg', Object.entries(PLACES).map(([k, p]) => [k, p.n, p.sbas || 'no SBAS']), 'place'); pick('#rxSeg', [['l1', 'L1 only'], ['sbas', 'SBAS'], ['dual', 'L1 and L5']], 'rx'); pick('#gmSeg', [['tec', 'TEC', 'delay'], ['sci', 'Flicker', 'scintillation']], 'layer'); pick('#tsSeg', [['0', 'Normal TEC'], ['1', 'Storm TEC']], 'ts'); pick('#scSeg', [['0.1', 'Calm evening'], ['1', 'Bubbles after sunset']], 'sc');
pick('#advSeg', Object.entries(ADV).map(([k, a]) => [k, a.n, a.s]), 'adv'); pick('#qzSeg', [['0', 'Read'], ['1', 'Decide', CASES.length + ' cases']], 'quiz');
const slide = (id, k) => $(id).addEventListener('input', e => { S[k] = +e.target.value; syncUi(); }); slide('#kpSl', 'kp'); slide('#utSl', 'utc'); slide('#gkSl', 'gkp'); slide('#guSl', 'gutc');
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl');
function togglePlay() { if (!S.play && S.t >= runT() - 0.05) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; syncUi(); }); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const done = {};
function quizUi() {
  const c = CASES[S.qk], rot = (S.qk * 2 + 1) % 3, ord = [0, 1, 2].map(i => (i + rot) % 3), a = S.qa; if (a >= 0) done[S.qk] = done[S.qk] === undefined ? a === 0 : done[S.qk]; const n = Object.values(done).filter(Boolean).length;
  setOut('#qzBox', `<div class="qh"><b>Case ${S.qk + 1} of ${CASES.length}</b><span>${n} right</span></div><p class="qn">${c.n}</p><pre class="qx">${c.x}</pre><p class="qq">${c.q}</p>` + ord.map(i => `<button type="button" class="qo${a >= 0 ? i === 0 ? ' ok' : i === a ? ' bad' : '' : ''}" data-p="qa:${i}"${a >= 0 ? ' disabled' : ''}>${c.o[i]}</button>`).join('') + (a >= 0 ? `<div class="verdict${a ? ' bad' : ''}"><b>${a ? 'Not quite.' : 'Right.'}</b> ${c.w}</div>` : '') + `<div class="qnav"><button type="button" class="btn" data-p="qk:${(S.qk + CASES.length - 1) % CASES.length}">‹ Previous</button><button type="button" class="btn prim" data-p="qk:${(S.qk + 1) % CASES.length}">Next case ›</button></div>`);
}
$('#qzBox').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b && !b.disabled) act(b.dataset.p); });
function syncUi() {
  buildViews(); ENV = envNow(); quizUi(); $('#advRead').hidden = S.quiz; $('#advQuiz').hidden = !S.quiz; const h = advHtml(); $$('.advhost').forEach(b => setOut(b, h)); setOut('#advEx', lineOf()[2]);
  $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.p)));
  $('#kpSl').value = S.kp; setOut('#kpOut', 'Kp ' + S.kp); $('#gkSl').value = S.gkp; setOut('#gkOut', 'Kp ' + S.gkp); $('#utSl').value = S.utc; setOut('#utOut', hhmm(S.utc) + ' UTC · ' + (cosZ(WAYS[S.way].ac, S.utc) > 0 ? 'day' : 'night') + ' at the aircraft'); $('#guSl').value = S.gutc; setOut('#guOut', hhmm(S.gutc) + ' UTC · ' + hhmm(ltOf(PLACES[S.place].ll[1], S.gutc)) + ' local');
  $('#hfOnly').hidden = S.com !== 'hf'; setLabel(stLb, WAYS[S.way].st); setLabel(saLb, S.com === 'geo' ? 'Geostationary satellite<small>35,786 km above the equator</small>' : 'Low orbit satellite<small>780 km, over the poles too</small>');
  $('#timebar').hidden = !runT(); tSl.max = runT() || 1; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#lblBtn').checked = S.labels;
  if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function gpsUi(e) {
  const p = PLACES[S.place], R = ['l1', 'sbas', 'dual'].map(r => gps(p.ll, e, r)), N = { l1: 'L1 only', sbas: 'SBAS', dual: 'L1 and L5' };
  setOut('#rxTbl', '<tr><th>Receiver</th><th>Height error</th></tr>' + ['l1', 'sbas', 'dual'].map((r, i) => `<tr${r === S.rx ? ' class="hi"' : ''}><td>${N[r]}</td><td>${r === 'sbas' && !p.sbas ? 'no service here' : R[i].fix ? f1(R[i].v) + ' m' : 'no position'}</td></tr>`).join(''));
  const v = R[1].vpl, ok = v <= VAL; $('#vplBox').hidden = !p.sbas; if (p.sbas) { $('#vplBar').style.width = clamp(v / 100 * 100, 0, 100) + '%'; $('#vplBar').style.background = ok ? '#1d9e6a' : '#e0364b'; setOut('#vplOut', v > 99 ? 'over 99 m' : Math.round(v) + ' m'); const q = $('#vplV'); q.className = 'verdict' + (ok ? '' : ' bad'); setOut(q, ok ? '<b>LPV available.</b> The protection level is below the alert limit.' : '<b>LPV not available.</b> The protection level is above the alert limit. Use an ILS.'); }
}
$('#specs').innerHTML = [['8 min', 'light and X-rays'], ['Hours', 'protons, for days'], ['1–3 days', 'plasma cloud'], ['Kp 0–9', 'magnetic activity'], ['X1 / X10', 'HF: MOD / SEV'], ['2 / 5 dB', 'polar cap: MOD / SEV'], ['Kp 8 / 9', 'auroral HF: MOD / SEV'], ['125 / 175', 'TECU: MOD / SEV'], ['0.5 / 0.8', 'S4 flicker: MOD / SEV'], ['30 / 80', 'µSv/h: MOD / SEV']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse und Bildschleife ---------- */
// Handy: der Text einer Meldung steht oben im Bild, die Erde rückt dafür etwas nach unten
function shiftView() { const w = stage.clientWidth, h = stage.clientHeight, d = M('adv') && w < 600 ? -Math.round(h * 0.06) : 0; if (d) camera.setViewOffset(w, h, 0, d, w, h); else if (camera.view && camera.view.enabled) camera.clearViewOffset(); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; shiftView(); camera.updateProjectionMatrix(); RES.value.set(w, h); uiDirty = true; if (!resize.a || Math.abs(resize.a - camera.aspect) > 0.08) { resize.a = camera.aspect; go(S.view, true); } }
window.addEventListener('resize', resize); new MutationObserver(() => { lastPanel = 0; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
let last = performance.now(), lastUi = 0, hold = false, lastSun = 0; const _q = new T.Quaternion();
function frame(now, dt, dry) {
  if (S.play && runT()) { S.t = Math.min(runT(), S.t + dt); if (S.t >= runT()) { S.play = false; syncUi(); } }
  const e = ENV = envNow(); setSun(e.utc); const d = wrap(sunLon - lastSun) * DEG; lastSun = sunLon;
  // im Sturm steht die Kamera gegenüber der Sonne still, und die Erde dreht sich darunter
  if (M('storm') && d) { _q.setFromAxisAngle(Y, d); for (const p of tw ? [tw.p0, tw.t0, tw.p1, tw.t1, camera.position, controls.target] : [camera.position, controls.target]) p.applyQuaternion(_q); }
  if (dry) return;
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), k = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, k); const r = lerp(tw.p0.length(), tw.p1.length(), k); if (S.view !== 'sat') camera.position.setLength(Math.max(r, RE + 0.2)); controls.target.lerpVectors(tw.t0, tw.t1, k); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  const alt = camera.position.length() - RE; camera.near = clamp(alt * 0.15, 0.004, 2); camera.far = 3500; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  placeSpace(e, dt); placeSun(e, S.play || !runT() ? dt : 0); placeLinks(e, dt); stepRays(dt); placeLayer(e, now); placeAdv(); placeRoute(); earthU.uDim.value = M('adv') ? 0.8 : layer.visible ? 0.72 : 1;
  if (now - lastUi > 180 || uiDirty) { lastUi = now; uiDirty = false; setOut('#hudT', hudTitle()); setOut(hudTab, hudHtml(e)); setOut('#tOut', since(nowH())); if (document.activeElement !== tSl) tSl.value = S.t; updCall(e); updCard(); if (M('hf')) { setLabel(loLb, link && link.how === 'escape' ? 'Above the MUF<small>lost to space</small>' : 'Absorbed', link && link.how === 'escape' ? COL.escape : COL.lost); setLabel(dLb, 'D layer<small>60–90 km, absorbs HF</small>'); } }
  renderer.render(scene, camera); updLabels(); if (callEl.classList.contains('on') || M('adv')) $('#hint').classList.add('gone');
  if (now - lastPanel > 250) { lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden; if (vis('storm')) drawStorm(); if (vis('hf') && S.com === 'hf') drawHf(e); if (vis('gnss') && M('gnss')) { drawSky(); gpsUi(e); } }
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Los ---------- */
buildLessons();
Rahmen.init({ onTab: n => { if (VIEWS[n] && S.mode !== n) { setMode(n); S.play = true; } syncUi(); }, onLayout: resize });
setMode('storm', 'sun', 0); resize(); go('sun', true); syncUi();
setTimeout(() => $('#hint').classList.add('gone'), 8000); requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, run(s) lässt die Zeit laufen, step(dt) zeichnet ein Bild
window.SWX3D = { S, act, go, setMode, syncUi, camera, LESSONS, renderer, scene, get controls() { return controls; }, get link() { return link; }, get G() { return G; }, openLesson: (k, s) => LES.open(k, s || 0), hold: v => { hold = v; }, run: s => { for (let i = 0; i < s * 10; i++) frame(performance.now(), 0.1, true); }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e5; lastUi = lastPanel = layT = 0; frame(n, dt || 0); } };
