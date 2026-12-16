// Start: Teil wählen, Zeit, Kameras, Anzeigen (oben rechts, Grafiken im Menü, Ereignisse), Bedienung, hell/dunkel, Grösse, Bildschleife.

let uiDirty = true, lastPanel = 0, cur = null;
function setMode(m, t, view) {
  S.mode = m || S.mode;
  buildViews(); setTime(t || 0); placeAll(); go(view && VIEWS[S.mode].some(v => v[0] === view) ? view : defView(S.mode), false);
  evBuilt = null; changed();
}
function defView(m) { return { long: 'side', lat: 'top', radar: 'oblique', nat: S.nc === 'ots' ? 'wide' : S.nc === 'slop' ? 'ahead' : 'top' }[m]; }
function setTime(t) { S.t = clamp(t, 0, runT()); changed(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras ---------- */
const VIEWS = {
  long: [['side', 'From the side', 'Side'], ['behind', 'Behind your aircraft', 'Behind'], ['top', 'From above', 'Top']],
  lat: [['top', 'From above', 'Top'], ['oblique', 'Oblique', 'Oblique'], ['behind', 'Behind your aircraft', 'Behind']],
  radar: [['oblique', 'Oblique', 'Oblique'], ['top', 'From above', 'Top'], ['behind', 'Behind your aircraft', 'Behind']],
  nat: [['wide', 'All tracks', 'All'], ['top', 'From above', 'Top'], ['behind', 'Behind your aircraft', 'Behind'], ['ahead', 'Looking ahead', 'Ahead']],
};
function buildViews() {
  const L = VIEWS[S.mode], key = S.mode;
  const seg = $('#camSeg'); if (seg._k === key) return; seg._k = key;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
const phone = () => matchMedia('(max-width:820px)').matches;
const ownPos = () => OWN.g.position.clone();
// Punkt, dem die Kamera folgt
function focus() {
  if (!cur) return V(0, 0, 0);
  const c = cs(), o = ownPos(), I = cur.I;
  if (S.view === 'behind' || S.view === 'ahead') return o;
  if (S.mode === 'long') return c === 'opp' ? V(0, Y(35000), 0) : V((I.lead.x + I.fol.x) / 2, Y(35000), 0);
  if (S.mode === 'lat') return V(13 * NM, Y(35000), 0);
  if (S.mode === 'radar') return c === 'cross' ? V(0, Y(35000), 0) : V(I.own.x + (S.lost ? 38 * NM : (I.tr.x - I.own.x) / 2), Y(35000), 0);
  if (c === 'wx') return V(0, Y(35000), 0);
  if (c === 'slop') return V((I.own.x + I.tr.x) / 2, Y(35000), 0);
  return V(o.x, Y(35000), 0);
}
// Kamera relativ zum Fokus: Ziel t und Ort p
function camPose(id) {
  const ph = phone(), asp = Math.max(0.6, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(ph ? 1.3 : 1, 1.2 / asp), F = focus(), c = cs(), I = cur ? cur.I : null;
  const rel = (tt, pp) => ({ t: F.clone().add(tt), p: F.clone().add(tt).add(pp.multiplyScalar(f)) });
  // Spannweite, die zu sehen sein soll (m)
  let span = 40 * NM;
  if (S.mode === 'long') span = c === 'opp' ? 180 * NM : Math.max(30 * NM, Math.abs(I.lead.x - I.fol.x) + 25 * NM);
  if (S.mode === 'lat') span = 64 * NM;
  if (S.mode === 'radar') span = c === 'cross' ? 50 * NM : S.lost ? 100 * NM : 40 * NM;
  if (S.mode === 'nat') span = c === 'ots' ? 260 * NM : c === 'slop' ? 40 * NM : 90 * NM;
  const D = span / 2 / Math.tan(camera.fov * DEG / 2) / Math.min(asp, 1.8) * 1.05;
  if (id === 'behind') {
    const psi = OWN.hd.rotation.y, back = V(-Math.cos(psi), 0, Math.sin(psi)), side = V(Math.sin(psi), 0, Math.cos(psi));
    return rel(back.clone().multiplyScalar(-160).add(V(0, 25, 0)), back.multiplyScalar(420).add(side.multiplyScalar(160)).add(V(0, 110, 0)));
  }
  // nach vorn: hinter und über dem eigenen Flugzeug, Blick weit voraus (SLOP: der Gegenverkehr kommt von dort)
  if (id === 'ahead') { const psi = OWN.hd.rotation.y, fw = V(Math.cos(psi), 0, -Math.sin(psi)), mz = -F.z / 2; return { t: F.clone().add(fw.clone().multiplyScalar(6000)).add(V(0, -250, mz)), p: F.clone().add(fw.multiplyScalar(-5200 * f)).add(V(0, 1900 * f, mz)) }; }
  if (id === 'top') return rel(V(0, 0, 0), V(0, D, D * 0.02));
  if (id === 'wide') return rel(V(0, 0, 0), V(D * 0.05, D * 0.75, D * 0.62));
  if (id === 'oblique') return rel(V(0, 0, 0), V(-D * 0.25, D * 0.55, D * 0.75));
  // von der Seite: tief, damit man die Höhen sieht
  return rel(V(0, 0, 0), V(0, D * 0.16, D * 0.95));
}
let tw = null, follow = null;
function go(id, instant) {
  S.view = id; const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  const close = id === 'behind' || id === 'ahead';
  camera.near = close ? 2 : 20; camera.updateProjectionMatrix();
  controls.minDistance = close ? 30 : 500; controls.maxDistance = 1500000;
  follow = focus();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100, id };
}
function followCam() {
  if (!follow) return;
  const np = focus(), d = np.clone().sub(follow); follow = np;
  if (d.lengthSq() < 1e-8) return;
  if (d.length() > 60000) { go(S.view, true); return; }   // Sprung (Schleife, neue Zeit): neu ausrichten
  camera.position.add(d); controls.target.add(d); if (tw) { tw.p1.add(d); tw.t1.add(d); }
}

/* ---------- Beschriftungen der Flugzeuge ---------- */
const OLB = label('A321neo', 'you', COL.own, () => OWN.g.position.clone().add(V(0, 14, 0)), () => OWN.g.visible, 1);
OLB.d.className = 'lbl ac own';
function trLabel(s) {
  if (!s.lb) { s.lb = label('', '', COL.E, () => s.g.position.clone().add(V(0, s.span * 0.3, 0)), () => s.g.visible && s.used && trLabelsOn(s), 6); s.lb.d.className = 'lbl ac'; }
  return s.lb;
}
// Im Nordatlantik zu viele: nur auf dem eigenen Track in der Nähe
function trLabelsOn(s) { if (!(S.mode === 'nat' && S.nc === 'ots')) return true; return s.info && s.info.trk === curTrk() && Math.abs(s.g.position.x - OWN.g.position.x) < 130 * NM; }
const curTrk = () => { const o = cur && cur.r.ac.find(a => a.own); return o ? o.trk : 'C'; };
const typ = s => s.type === 'b777' ? '777-9' : 'A321neo';
function updAcLabels() {
  const own = cur.ac.find(x => x.a.own);
  const p = own.p;
  setLabel(OLB, 'A321neo · ' + (Math.abs(p.h - Math.round(p.h / 1000) * 1000) < 30 ? flTxt(Math.round(p.h / 100)) : ft(p.h)), S.mode === 'nat' ? 'Mach 0.80' : Math.round(p.v) + ' kt');
  for (const x of cur.ac) {
    if (x.a.own) continue; const lb = trLabel(x.s), q = x.p;
    setLabel(lb, typ(x.s) + ' · ' + (Math.abs(q.h - Math.round(q.h / 1000) * 1000) < 30 ? flTxt(Math.round(q.h / 100)) : ft(q.h)), S.mode === 'nat' ? 'Track ' + (x.a.trk || '') + (x.a.trk ? ' · ' : '') + 'M0.80' : Math.round(q.v) + ' kt');
    lb.d.style.setProperty('--c', q.psi < 180 ? COL.E : COL.W);
  }
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
function row(n, a, cls, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls === 1 ? 'bad' : 'ok'}">${a}</td></tr>`; }
function hudHtml(st) {
  const I = st.I, c = cs();
  if (S.mode === 'long' && c === 'opp') return row('Opposite traffic', nm(I.d) + (I.passed ? ' behind' : ' ahead')) + row('Passing', I.dt < 0 ? 'in ' + mmss(-I.dt) : mmss(I.dt) + ' ago', 0, 1) + row('Your altitude', ft(I.own.h)) +
    row('Descent through FL350', S.t >= st.r.allow ? 'cleared' : I.win ? 'not yet' : 'wait', S.t >= st.r.allow ? 0 : 1) + row('Separation', I.vert ? 'vertical' : I.ok ? 'passed' : 'none', I.ok ? 0 : 1);
  if (S.mode === 'long') return row('Gap', mn(I.dMin) + (I.req.u === 'NM' ? '' : ''), I.ok ? 0 : 1) + row('Gap in NM', nm(I.dNm), I.ok ? 0 : 1, c === 'dme' ? 0 : 1) + row('Minimum', I.req.v + ' ' + I.req.u) +
    row(c === 'mnt' ? 'Mach ahead / you' : 'Speed ahead / you', c === 'mnt' ? (0.8 + S.dm / 100).toFixed(2) + ' / 0.80' : Math.round(st.r.vL) + ' / ' + Math.round(st.r.vF) + ' kt', 0, 1) + (c === 'dme' ? row('DME you / ahead', nm(I.dmeF) + ' / ' + nm(I.dmeL), 0, 1) : '');
  if (S.mode === 'lat') return row('Angle', S.ang + '° (need ' + st.r.L.ang + '°)', S.ang < st.r.L.ang ? 1 : 0) + row('You from ' + (S.la === 'dr' ? 'fix' : st.r.L.name), nm(I.dA)) + row('777 from ' + (S.la === 'dr' ? 'fix' : st.r.L.name), nm(I.dB), 0, 1) +
    row('Apart', nm(I.gap), 0, 1) + row('Separation', I.est ? 'lateral' : I.vert >= 999 ? 'vertical' : 'none', I.ok ? 0 : 1);
  if (S.mode === 'radar') return row('Distance', nm(I.d), I.ok ? 0 : 1) + row('Minimum', I.proc ? '10 min (no radar)' : I.rmin + ' NM') + (c === 'cross' ? row('Closest point', nm(st.r.cpa), st.r.cpa < I.rmin ? 1 : 0, 1) : row('Gap in min', mn(I.dMin), 0, 1)) +
    row('Your heading', trkTxt(I.own.psi), 0, 1) + row('Your speed', Math.round(I.own.v) + ' kt', 0, 1) + row('Separation', I.vert && I.d < I.rmin + 80 ? 'vertical' : I.ok ? 'radar' : 'lost', I.ok ? 0 : 1);
  if (c === 'ots') return row('Track', curTrk() + (S.pbcs ? ' (PBCS)' : '')) + row('Track spacing', S.pbcs ? '½° · 23 NM min.' : '1° · 60 NM') + row('Ahead on FL350', I.ahead !== null ? mn(I.ahead) : '–') + row('Minimum in trail', (S.pbcs ? 5 : 10) + ' min', 0, 1) + row('Airspace', 'NAT HLA FL285–420', 0, 1);
  if (c === 'slop') return row('Your offset', S.off.toFixed(1) + ' NM right') + row('777 offset', S.slop2 ? '1.5 NM right' : 'none', 0, 1) + row('Distance', nm(I.d), I.d < 0.3 ? 1 : 0) + row('Passing apart', nm(st.r.pass), st.r.pass < 0.05 ? 1 : 0);
  return row('Off track', nm(I.off)) + row('Altitude', ft(I.own.h), Math.abs(I.dh) > 10 ? 1 : 0) + row('Rule', (S.dir === 'W' ? 'West' : 'East') + ', ' + S.dev + ': ' + (st.r.dh > 0 ? '+' : '−') + '300 ft', 0, 1) + row('Heading', trkTxt(I.own.psi), 0, 1);
}

/* ---------- Grafiken im Menü ---------- */
function chartBase(cv) { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); const cs = getComputedStyle(document.documentElement); return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
function setHtml(el, h) { if (el._h !== h) { el._h = h; el.innerHTML = h; } }
// Linie über der Zeit: f(t) → Wert; Achsen, Minimum als waagrechte Linie, Zeitmarke
function timeChart(cvs, r, fns, lo, hi, step, unit, minV, minLbl, extra) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 62, Rr = 14, top = 16, bot = H - 30;
  const X = t => L + t / r.T * (W - L - Rr), Yv = v => bot - (clamp(v, lo, hi) - lo) / (hi - lo) * (bot - top);
  g.font = `500 11px ${FONT}`; g.lineWidth = 1; g.strokeStyle = grid; g.fillStyle = muted; g.textAlign = 'right';
  for (let v = lo; v <= hi + 1e-6; v += step) { g.beginPath(); g.moveTo(L, Yv(v)); g.lineTo(W - Rr, Yv(v)); g.stroke(); g.fillText(unit(v), L - 6, Yv(v) + 4); }
  g.textAlign = 'center'; const ts = r.T > 1000 ? 300 : r.T > 400 ? 120 : 60; for (let t = 0; t <= r.T; t += ts) g.fillText(mmss(t), X(t), H - 10);
  if (extra) extra(g, X, Yv, top, bot);
  if (minV !== null) { g.strokeStyle = COL.bad; g.setLineDash([7, 5]); g.lineWidth = 1.8; g.beginPath(); g.moveTo(L, Yv(minV)); g.lineTo(W - Rr, Yv(minV)); g.stroke(); g.setLineDash([]); g.fillStyle = COL.bad; g.textAlign = 'left'; g.font = `700 11px ${FONT}`; g.fillText(minLbl, L + 6, Yv(minV) - 6); }
  for (const [fn, c, w] of fns) { g.strokeStyle = c; g.lineWidth = w || 2.6; g.beginPath(); for (let t = 0, i = 0; t <= r.T; t += r.T / 300, i++) { const v = fn(t); i ? g.lineTo(X(t), Yv(v)) : g.moveTo(X(t), Yv(v)); } g.stroke(); }
  g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(S.t), top - 4); g.lineTo(X(S.t), bot); g.stroke();
}
function drawLong(st) {
  const cvs = $('#longCv'), r = st.r, c = cs();
  if (c === 'opp') {
    timeChart(cvs, r, [[t => r.info(t).own.h, COL.own], [t => r.info(t).tr.h, COL.E, 2]], 33500, 36500, 500, v => v % 1000 ? '' : flTxt(v / 100), null, '',
      (g, X, Yv, top, bot) => { g.fillStyle = 'rgba(224,54,75,.13)'; g.fillRect(X(r.P - 600), top, X(r.P + 600) - X(r.P - 600), bot - top); g.fillStyle = COL.bad; g.font = `700 11px ${FONT}`; g.textAlign = 'center'; g.fillText('±10 min around passing', X(r.P), top + 12); });
    setHtml($('#longLeg'), `<span><i style="--c:${COL.own}"></i>Your altitude</span><span><i style="--c:${COL.E}"></i>777 eastbound</span><span><i style="--c:rgba(224,54,75,.5)"></i>Vertical separation needed</span>`);
    return;
  }
  const nmU = r.req.u === 'NM', f = t => nmU ? r.info(t).dNm : r.info(t).dMin, mx = Math.max(nmU ? 30 : 16, f(0) * 1.3, f(r.T) * 1.15);
  const step = nmU ? 5 : 2;
  timeChart(cvs, r, [[f, COL.ok]], 0, Math.ceil(mx / step) * step, step, v => v + (nmU ? ' NM' : ' min'), r.req.v, 'minimum ' + r.req.v + ' ' + r.req.u);
  setHtml($('#longLeg'), `<span><i style="--c:${COL.ok}"></i>Gap (${nmU ? 'NM' : 'min'})</span><span><i class="th" style="--c:${COL.bad}"></i>Minimum</span>`);
}
function drawLat(st) {
  const cvs = $('#latCv'), { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, r = st.r, I = st.I, L = r.L;
  const sc = (H - 40) / 40, ox = 40, oy = H / 2, P = (x, z) => [ox + x / NM * sc, oy + z / NM * sc];
  g.strokeStyle = grid; g.lineWidth = 1; for (let k = 5; k <= 40; k += 5) { g.beginPath(); g.arc(ox, oy, k * sc, -Math.PI / 2, Math.PI / 2); g.stroke(); }
  g.fillStyle = I.est ? 'rgba(22,163,74,.12)' : 'rgba(242,165,22,.1)'; g.beginPath(); g.arc(ox, oy, L.dist * sc, -Math.PI / 2, Math.PI / 2); g.lineTo(ox, oy); g.fill();
  g.strokeStyle = I.est ? COL.ok : ink; g.lineWidth = 2.4; g.beginPath(); g.arc(ox, oy, L.dist * sc, -Math.PI / 2, Math.PI / 2); g.stroke();
  for (const [sg, c] of [[-1, COL.own], [1, COL.W]]) { const a = (90 + sg * r.ang / 2) * DEG; g.strokeStyle = c; g.setLineDash([8, 5]); g.lineWidth = 2; g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + Math.sin(a) * 42 * sc, oy - Math.cos(a) * 42 * sc); g.stroke(); g.setLineDash([]); }
  for (const [p, c] of [[I.a, COL.own], [I.b, COL.W]]) { const [x, y] = P(p.x, p.z); g.fillStyle = c; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); }
  g.fillStyle = ink; g.beginPath(); g.arc(ox, oy, 5, 0, TAU); g.fill();
  g.font = `700 12px ${FONT}`; g.textAlign = 'left'; g.fillText(S.la === 'dr' ? 'Fix' : L.name, ox - 30, oy + 22);
  g.fillStyle = I.est ? COL.ok : muted; g.fillText(L.dist + ' NM', ox + L.dist * sc * 0.72, oy - L.dist * sc * 0.72 - 6);
  g.fillStyle = muted; g.font = `500 11px ${FONT}`; g.textAlign = 'right'; g.fillText('40 NM', ox + 40 * sc, oy + 14);
  g.textAlign = 'left'; g.fillStyle = r.ang >= L.ang ? COL.ok : COL.bad; g.font = `700 13px ${FONT}`; g.fillText(r.ang + '° ' + (r.ang >= L.ang ? '≥ ' : '< ') + L.ang + '°', ox + 12, 20);
}
function drawRadar(st) {
  const cvs = $('#radCv'), r = st.r, c = cs();
  const f = t => r.info(t).d, mx = c === 'cross' ? 60 : 16;
  timeChart(cvs, r, [[f, COL.ok]], 0, mx, c === 'cross' ? 10 : 2, v => v + ' NM', r.rmin, r.rmin + ' NM radar minimum',
    c === 'trail' && r.tLost !== null ? (g, X, Yv, top, bot) => { g.fillStyle = 'rgba(242,165,22,.12)'; g.fillRect(X(r.tLost), top, X(r.T) - X(r.tLost), bot - top); g.fillStyle = COL.amber; g.font = `700 11px ${FONT}`; g.textAlign = 'left'; g.fillText('no radar: 10 min needed', X(r.tLost) + 6, top + 12); } : null);
  setHtml($('#radLeg'), `<span><i style="--c:${COL.ok}"></i>Distance</span><span><i class="th" style="--c:${COL.bad}"></i>${r.rmin} NM</span>` + (c === 'trail' && S.lost ? `<span><i style="--c:rgba(242,165,22,.6)"></i>Radar lost</span>` : ''));
}
// Nordatlantik: Karte mit Küsten (aus dem Navigationsglobus) und den Tracks; SLOP von vorn; Gewitter von oben
function decodeLand(s) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', TB = new Uint8Array(128);
  for (let i = 0; i < 64; i++) TB[A.charCodeAt(i)] = i;
  let i = 0, x = 0, y = 0; const rings = [];
  const num = () => { let r = 0, sh = 0, b; do { b = TB[s.charCodeAt(i++) & 127]; r |= (b & 31) << sh; sh += 5; } while (b & 32 && i < s.length); return r; };
  const zz = () => { const v = num(); return v & 1 ? -((v + 1) >> 1) : v >> 1; };
  while (i < s.length) { const n = num(), r = []; for (let k = 0; k < n; k++) { x += zz(); y += zz(); r.push([x / 50, y / 50]); } if (r.length > 2) rings.push(r); }
  return rings;
}
let RINGS = null;
const NAT_BOX = { lon0: -68, lon1: -2, lat0: 40, lat1: 66 };
// Westwärts-Tracks über 20°W, 30°W, 40°W, 50°W (Breite), Track C = eigener; mit PBCS dazwischen halbe Grade
const NAT_TR = [58, 59, 59, 58];
function natLetters() { return R.OTS.filter(k => S.pbcs || !(k.pb && !k.own)).map((k, i) => Object.assign({}, k, { n: 'ABCDE'[i] })); }
function drawNat(st) {
  const cvs = $('#natCv'), { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, c = cs(), I = st.I;
  if (c === 'ots') {
    if (!RINGS) { try { RINGS = typeof window.LAND === 'string' ? decodeLand(window.LAND) : []; } catch (e) { RINGS = []; } }
    const B = NAT_BOX, k = Math.cos(53 * DEG), sx = W / ((B.lon1 - B.lon0) * k), sy = H / (B.lat1 - B.lat0), s = Math.min(sx, sy);
    const P = (lon, lat) => [(lon - B.lon0) * k * s + (W - (B.lon1 - B.lon0) * k * s) / 2, H - (lat - B.lat0) * s - (H - (B.lat1 - B.lat0) * s) / 2];
    g.fillStyle = isDark() ? '#0d1b33' : '#e6f0fa'; g.fillRect(0, 0, W, H);
    g.fillStyle = isDark() ? '#22314d' : '#f6f2e8'; g.strokeStyle = isDark() ? '#3b4f73' : '#c9c0a8'; g.lineWidth = 1;
    for (const r of RINGS) { let inb = false; for (const q of r) if (q[0] > B.lon0 - 15 && q[0] < B.lon1 + 15 && q[1] > B.lat0 - 10 && q[1] < B.lat1 + 10) { inb = true; break; } if (!inb) continue; g.beginPath(); r.forEach((q, i) => { const [x, y] = P(q[0], q[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill(); g.stroke(); }
    g.strokeStyle = grid; g.fillStyle = muted; g.font = `500 10.5px ${FONT}`; g.textAlign = 'center';
    for (let lon = -60; lon <= -10; lon += 10) { const [x0, y0] = P(lon, B.lat0), [x1, y1] = P(lon, B.lat1); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.fillText(-lon + '°W', x0, H - 6); }
    g.textAlign = 'left'; for (let lat = 45; lat <= 65; lat += 5) { const [x0, y0] = P(B.lon0, lat), [x1] = P(B.lon1, lat); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.stroke(); g.fillText(lat + '°N', 4, y0 - 3); }
    // Tracks: Eintritt bei 15°W (Shanwick) bis Ausgang bei 55°W (Gander), Breite aus NAT_TR mit Versatz
    const L = natLetters(), own = L.findIndex(q => q.own);
    L.forEach((q, i) => {
      const off = -q.z / 60, pts = [[-15, NAT_TR[0] - 1 + off], [-20, NAT_TR[0] + off], [-30, NAT_TR[1] + off], [-40, NAT_TR[2] + off], [-50, NAT_TR[3] + off], [-55, NAT_TR[3] - 1.5 + off]];
      const pb = S.pbcs && q.pb; g.strokeStyle = q.own ? COL.own : pb ? '#3b82c4' : ink; g.lineWidth = q.own ? 3 : 2; g.setLineDash(pb && !q.own ? [6, 4] : []);
      g.beginPath(); pts.forEach((p, j) => { const [x, y] = P(p[0], p[1]); j ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.setLineDash([]);
      const [lx, ly] = P(pts[0][0], pts[0][1]); g.fillStyle = q.own ? COL.own : ink; g.font = `800 13px ${FONT}`; g.textAlign = 'left'; g.fillText(q.n, lx + 5, ly + 4);
    });
    // eigenes Flugzeug bei etwa 30°W
    const [ax, ay] = P(-30 - (S.t / 1200) * 4, NAT_TR[1] + 0.05 * 0); g.fillStyle = COL.own; g.beginPath(); g.arc(ax, ay, 6, 0, TAU); g.fill();
    g.fillStyle = ink; g.font = `700 11.5px ${FONT}`; g.textAlign = 'right'; g.fillText('Shanwick', P(-12, 62)[0], P(-12, 62)[1]); g.textAlign = 'left'; g.fillText('Gander', P(-62, 44)[0], P(-62, 44)[1]);
    const msg = L.map(q => { const off = -q.z / 60, f = v => { const d = Math.floor(v + 1e-6), m = Math.round((v - d) * 60); return d + (m ? String(m).padStart(2, '0') : ''); }; return q.n + ' ' + [20, 30, 40, 50].map((lo, j) => f(NAT_TR[j] + off) + '/' + lo).join(' '); });
    setHtml($('#natLeg'), `<span style="font-family:ui-monospace,monospace;font-size:11.5px;line-height:1.5;display:block;white-space:pre">${msg.join('\n')}</span>`);
    return;
  }
  if (c === 'slop') {
    // von vorn: seitlicher Versatz (NM) gegen Höhe
    const L = 50, Rr = 14, top = 18, bot = H - 30, X = z => L + (z + 3) / 6 * (W - L - Rr), Yh = h => bot - (h - 34000) / 2000 * (bot - top);
    g.font = `500 11px ${FONT}`; g.strokeStyle = grid; g.fillStyle = muted; g.textAlign = 'right';
    for (const h of [34000, 35000, 36000]) { g.beginPath(); g.moveTo(L, Yh(h)); g.lineTo(W - Rr, Yh(h)); g.stroke(); g.fillText(flTxt(h / 100), L - 6, Yh(h) + 4); }
    g.textAlign = 'center'; for (let z = -3; z <= 3; z++) g.fillText((z ? Math.abs(z) + ' ' + (z < 0 ? 'L' : 'R') : '0'), X(z), H - 10);
    g.strokeStyle = ink; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(X(0), top); g.lineTo(X(0), bot); g.stroke(); g.setLineDash([]);
    g.fillStyle = 'rgba(22,163,74,.12)'; g.fillRect(X(0), top, X(2) - X(0), bot - top); g.fillStyle = COL.ok; g.font = `700 11px ${FONT}`; g.fillText('SLOP 0–2 NM right', (X(0) + X(2)) / 2, top + 12);
    // vom eigenen Flugzeug aus gesehen (Blick nach Westen): rechts = Norden
    const dot = (z, c, t) => { g.fillStyle = c; g.beginPath(); g.arc(X(z), Yh(35000), 8, 0, TAU); g.fill(); g.fillStyle = ink; g.font = `600 11px ${FONT}`; g.fillText(t, X(z), Yh(35000) - 14); };
    dot(S.off, COL.own, 'you'); dot(-(S.slop2 ? 1.5 : 0), COL.E, '777');
    setHtml($('#natLeg'), `<span><i style="--c:${COL.own}"></i>You, seen from behind</span><span><i style="--c:${COL.E}"></i>777 (its right is your left)</span>`);
    return;
  }
  // Gewitter: von oben, Strecke ±70 NM, Versatz ±20 NM
  const r = st.r, L = 12, X = x => L + (x / NM + 70) / 140 * (W - 2 * L), Zp = z => H / 2 + z / NM / 20 * (H / 2 - 20);
  g.fillStyle = 'rgba(224,54,75,.25)'; g.beginPath(); g.arc(X(0), Zp(0), 8 / 140 * (W - 2 * L), 0, TAU); g.fill();
  g.strokeStyle = ink; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(L, Zp(0)); g.lineTo(W - L, Zp(0)); g.stroke();
  const sz = (S.dir === 'W' ? -1 : 1) * (S.dev === 'left' ? -1 : 1); g.strokeStyle = COL.amber; g.beginPath(); g.moveTo(L, Zp(sz * 5 * NM)); g.lineTo(W - L, Zp(sz * 5 * NM)); g.stroke(); g.setLineDash([]);
  g.lineWidth = 3; let last = null;
  for (let t = 0; t <= r.T; t += 4) { const p = R.at(r.ac[0].path, t), c2 = Math.abs(p.h - 35000) > 5 ? (p.h > 35000 ? COL.E : COL.W) : COL.own; if (last) { g.strokeStyle = c2; g.beginPath(); g.moveTo(X(last.x), Zp(last.z)); g.lineTo(X(p.x), Zp(p.z)); g.stroke(); } last = p; }
  const p = I.own; g.fillStyle = ink; g.beginPath(); g.arc(X(p.x), Zp(p.z), 6, 0, TAU); g.fill();
  g.fillStyle = COL.bad; g.font = `700 11px ${FONT}`; g.textAlign = 'center'; g.fillText('CB', X(0), Zp(0) + 4);
  g.fillStyle = muted; g.textAlign = 'left'; g.fillText((S.dir === 'W' ? '← westbound' : 'eastbound →'), L + 4, Zp(0) - 6); g.fillStyle = COL.amber; g.fillText('5 NM', L + 4, Zp(sz * 5 * NM) + (sz < 0 ? -6 : 14));
  g.fillStyle = muted; g.fillText('north ↑', W - 60, 14);
  setHtml($('#natLeg'), `<span><i style="--c:${COL.own}"></i>On FL350</span><span><i style="--c:${r.dh > 0 ? COL.E : COL.W}"></i>${r.dh > 0 ? '300 ft above' : '300 ft below'}</span><span><i style="--c:${COL.amber}"></i>5 NM from track</span>`);
}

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
  let c = null; const I = st.I, k = cs(), r = st.r;
  if (S.mode === 'long') {
    if (k === 'opp') { if (S.t >= r.allow && I.own.h > 34010) c = { k: 'green', s: 'ATC', b: 'Descend FL340' }; else if (I.win && S.t < r.allow) c = { k: 'amber', s: 'Within 10 min of passing', b: 'Maintain FL360' }; }
    else if (!I.ok) c = { k: 'red', s: 'Separation lost', b: (I.req.u === 'NM' ? nm(I.dNm) : mn(I.dMin)) + ' < ' + I.req.v + ' ' + I.req.u };
  }
  if (S.mode === 'lat') { if (I.est && I.b.h > 35010) c = { k: 'green', s: 'ATC to the 777', b: 'Descend FL350' }; else if (!I.est && r.okAt === null && S.t > 120) c = { k: 'red', s: 'Angle too small', b: 'Vertical separation stays' }; }
  if (S.mode === 'radar') {
    if (k === 'cross' && r.tv !== null && S.t >= r.tv && S.t < r.tv + 40) c = { k: 'blue', s: 'ATC', b: 'Turn right heading 120' };
    else if (k === 'trail' && r.tSlow !== null && S.t >= r.tSlow && S.t < r.tSlow + 40) c = { k: 'blue', s: 'ATC', b: 'Reduce Mach .78' };
    else if (k === 'trail' && r.tLost !== null && S.t >= r.tLost && S.t < r.tLost + 70) c = { k: 'amber', s: 'ATC', b: 'Radar service terminated, descend FL330' };
    else if (!I.ok) c = { k: 'red', s: 'Separation lost', b: nm(I.d) };
  }
  if (S.mode === 'nat') {
    if (k === 'slop' && I.d < 6) c = r.pass > 0.05 ? { k: 'green', s: 'Passing', b: nm(r.pass) + ' sideways' } : { k: 'red', s: 'Same level, same line', b: 'Only SLOP would have helped' };
    if (k === 'wx') { const e = r.ev; if (S.t >= e[1][0] && S.t < e[2][0]) c = { k: 'amber', s: 'Deviating', b: '121.5: deviating ' + (S.dev === 'right' ? 'right' : 'left') }; else if (Math.abs(I.dh) > 5) c = { k: 'amber', s: 'More than 5 NM off track', b: (r.dh > 0 ? 'Climb' : 'Descend') + ' 300 ft' }; }
  }
  const key = c ? c.k + c.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Bedienung ---------- */
const sw = (id, k) => { const e = $(id); e.addEventListener('change', () => { S[k] = e.checked; changed(); syncUi(); }); };
sw('#lblBtn', 'labels'); sw('#plBtn', 'plates');
for (const [id, k] of [['#fixBtn', 'fix'], ['#passBtn', 'pass'], ['#vecBtn', 'vec'], ['#lostBtn', 'lost'], ['#pbcsBtn', 'pbcs'], ['#slop2Btn', 'slop2']]) $(id).addEventListener('change', e => act(k + ':' + (e.target.checked ? 1 : 0)));
$$('[data-set]').forEach(b => b.addEventListener('click', () => act(b.dataset.set)));
for (const [id, k] of [['#gapSl', 'gap'], ['#dvSl', 'dv'], ['#dmSl', 'dm'], ['#angSl', 'ang'], ['#offSl', 'off']]) $(id).addEventListener('input', e => { S[k] = +e.target.value; const m = MODE_OF[k]; setMode(m, 0, S.mode === m ? S.view : defView(m)); S.play = true; syncUi(); });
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
  $('#lblBtn').checked = S.labels; $('#plBtn').checked = S.plates;
  $('#fixBtn').checked = S.fix; $('#passBtn').checked = S.pass; $('#vecBtn').checked = S.vec; $('#lostBtn').checked = S.lost; $('#pbcsBtn').checked = S.pbcs; $('#slop2Btn').checked = S.slop2;
  $$('[data-set]').forEach(b => { const [k, v] = b.dataset.set.split(':'); b.setAttribute('aria-pressed', String(S[k]) === v && S.mode === MODE_OF[k]); });
  const lc = S.lc;
  $('#gapRow').hidden = lc === 'opp'; $('#dvRow').hidden = lc === 'opp' || lc === 'mnt'; $('#dmRow').hidden = lc !== 'mnt'; $('#fixRow').hidden = lc !== 'time'; $('#passRow').hidden = lc !== 'opp';
  const gs = $('#gapSl'); gs.min = lc === 'dme' ? 5 : 2; gs.max = lc === 'dme' ? 40 : 20; gs.step = 1; gs.value = S.gap;
  setOut('#gapOut', S.gap + (lc === 'dme' ? ' NM' : ' min') + (lc !== 'dme' ? ' ≈ ' + Math.round(S.gap * (lc === 'mnt' ? R.tas(0.8) : 470) / 60) + ' NM' : ''));
  $('#dvSl').value = S.dv; setOut('#dvOut', S.dv ? (S.dv > 0 ? 'ahead ' + S.dv + ' kt faster' : 'you ' + -S.dv + ' kt faster') : 'same speed');
  $('#dmSl').value = S.dm; setOut('#dmOut', S.dm ? (S.dm > 0 ? 'ahead Mach .' + String(80 + S.dm) : 'you Mach .' + String(80 - S.dm)) : 'both Mach .80');
  $('#angSl').value = S.ang; setOut('#angOut', S.ang + '° (need ' + R.LAT[S.la].ang + '°)');
  $('#offSl').value = S.off; setOut('#offOut', S.off ? S.off.toFixed(1) + ' NM right' : 'on the centre line');
  $('#lostRow').hidden = S.rc !== 'trail';
  $('#natOts').hidden = S.nc !== 'ots'; $('#natSlop').hidden = S.nc !== 'slop'; $('#natWx').hidden = S.nc !== 'wx';
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const T0 = runT(); tSl.max = T0; tSl.value = S.t; setOut('#tOut', mmss(S.t));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  const ttl = { long: { time: 'Time, same track', dme: 'DME distance', mnt: 'Mach number technique', opp: 'Opposite direction' }[S.lc], lat: { vor: 'Diverging from a VOR', ndb: 'Diverging from an NDB', dr: 'Dead reckoning' }[S.la], radar: { cross: 'Radar, crossing', trail: 'Radar, catching up' }[S.rc], nat: { ots: 'North Atlantic tracks', slop: 'Strategic lateral offset', wx: 'Weather deviation' }[S.nc] }[S.mode];
  setOut('#hudT', ttl);
  uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Time, same track', '15 / 10 min'], ['Leader +20 / +40 kt', '5 / 3 min'], ['DME, same track', '20 NM (10 NM)'], ['Mach number technique', '10 → 5 min'],
    ['Reciprocal tracks', '±10 min vertical'], ['VOR / NDB / DR', '15° / 30° / 45°, 15 NM'], ['Radar', '5 NM (3 NM)'], ['Final approach', '2.5 NM'],
    ['NAT HLA', 'FL285 – FL420'], ['OTS west / east (30°W)', '1130–1900 / 0100–0800'], ['NAT tracks', '1° · 60 NM'], ['PBCS tracks FL350–390', '½° · 23 NM · 5 min'],
    ['ADS-B (ASEPS)', '19 NM / 14 NM'], ['SLOP', 'up to 2 NM right'], ['Weather deviation', '300 ft at 5 NM'], ['Contingency', '30°, 5 NM, 500 ft']];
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
  cur = S.mode === 'long' ? placeLong() : S.mode === 'lat' ? placeLat() : S.mode === 'radar' ? placeRadar() : placeNat();
  for (const f of FLS) if (!S.plates) PLATES[f].g.visible = false;
  cloudShift(0);
}
let last = performance.now(), lastUi = 0;
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 200 : 500)) return; lastPanel = now;
  const vis = n => !$('[data-panel=' + n + ']').hidden;
  const pane = { long: ['long', drawLong, '#longEv'], lat: ['lat', drawLat, '#latEv'], radar: ['radar', drawRadar, '#radEv'], nat: ['nat', drawNat, '#natEv'] }[S.mode];
  if (vis(pane[0])) { pane[1](cur); const e = $(pane[2]), k = cs() + JSON.stringify(opts()); if (evBuilt !== k) { evBuilt = k; evList(e, cur.r.ev); } markEv(e); }
}
let fanA = 0;
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { S.t += dt * speed(); if (S.t >= runT()) { if (loops()) S.t = S.t % runT(); else { S.t = runT(); S.play = false; syncUi(); } } }
  placeAll();
  followCam();
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else controls.update();
  // Bänder und Marken nach dem Kamera-Abstand neu setzen (ein zweites Mal, nun mit der neuen Kamera)
  placeAll();
  // Sonne, Himmel und Dunst mit der Kamera
  SKY.position.copy(camera.position); SUN.position.copy(camera.position).addScaledVector(SUN_DIR, 150000);
  const cd = camera.position.distanceTo(controls.target); scene.fog.near = Math.max(40000, cd * 1.2); scene.fog.far = Math.max(170000, cd * 3.5); CLOUD_U.fogC.value.copy(scene.fog.color); CLOUD_U.fogN.value = scene.fog.near; CLOUD_U.fogF.value = scene.fog.far;
  fanA += dt * 31; if (A321 && A321.fans && OWN.model && OWN.model.visible) { for (const f of A321.fans) f.set(fanA); }
  for (const k in POOL) for (const s of POOL[k]) if (s.used) for (const f of s.fans) f.rotation.x = -fanA * (k === 'b777' ? 0.8 : 1);
  lodSlots();
  for (const t of FLOW) t.offset.x = (t.offset.x - dt * 0.6) % 1;   // Pfeile wandern
  CELL.tick(now);
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(cur); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } hudTab.hidden = !hh;
    hudCv.hidden = true;
    setOut('#hudCap', { long: 'Green band: the gap. Gate: the minimum.', lat: 'Ring: 15 NM. Green when separated.', radar: 'The puck: minimum around you, ±1000 ft.', nat: '' }[S.mode]);
    setOut('#tOut', mmss(S.t));
    if (document.activeElement !== tSl) tSl.value = S.t;
    updAcLabels();
  }
  TOWERS.sort(camera); renderer.render(scene, camera); updLabels();
  updCall(cur);
  if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
  drawPanels(now);
}

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
const TAB_MODE = { long: 'long', lat: 'lat', radar: 'radar', nat: 'nat' };
Rahmen.init({ onTab: n => { if (TAB_MODE[n] && S.mode !== TAB_MODE[n]) { setMode(TAB_MODE[n], 0); S.play = true; } syncUi(); }, onLayout: resize });
setMode('long', 120, 'side'); resize(); syncUi(); go('side', true);
$('#load').classList.add('done');
setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
window.SEP = { S, go, act, openLesson, setMode, setTime, syncUi, camera, controls, R, LESSONS, cur: () => cur, POOL, OWN };
