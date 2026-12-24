// Start: Ort wählen, Kameras, Beschriftungen, Kurven, Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, lastMode = '', snapNext = true, res = {};
const snap = () => { snapNext = true; };
const vKey = () => S.mode, TABOF = { chf: 'chf', ins: 'chf', brk: 'brk', trk: 'trk', fir: 'jet', jet: 'jet' };
const GR = { chf: CHF, ins: INS, brk: BRK, trk: TRK, fir: FIR, jet: JET };
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }

/* ---------- Kameras ---------- */
const VIEWS = {
  chf: [['all', 'Everything', 'All'], ['spot', 'Contact point', 'Contact'], ['wire', 'Inside a wire', 'Wire']],
  ins: [['all', 'Whole wall', 'All'], ['mid', 'Middle clamp', 'Clamp'], ['line', 'Fuel line', 'Fuel'], ['loop', 'Connector', 'Plug']],
  brk: [['all', 'Whole circuit', 'All'], ['cb', 'Breaker', 'Breaker'], ['arc', 'Fault', 'Fault'], ['term', 'Terminal', 'Terminal']],
  trk: [['all', 'Everything', 'All'], ['close', 'Cracks', 'Cracks']],
  fir: [['all', 'Everything', 'All'], ['close', 'Arc', 'Arc']],
  jet: [['all', 'Whole aircraft', 'All'], ['top', 'From above', 'Top'], ['front', 'From the front', 'Front'], ['spot', 'Selected place', 'Place']],
};
function buildViews() {
  const seg = $('#camSeg'), k = vKey(); if (seg._k === k) return; seg._k = k;
  seg.innerHTML = VIEWS[k].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { act('view:' + b.dataset.v); }));
}
function place() {
  const m = S.mode, wire = m === 'chf' && S.view === 'wire'; if (m === 'jet') buildJet(); for (const k in GR) GR[k].visible = k === m; CHF.visible = m === 'chf' && !wire; WIR.visible = wire; const jet = m === 'jet'; setRoom(wire ? 'wire' : m);
  FLOOR.m.visible = m === 'brk' || wire; FLOOR.s.visible = false; if (wire) FLOOR.put(0, -1.8, 0, 15, 8); else FLOOR.put(-0.4, BK.RAIL - 0.4, 0, 19, 8); keyL.position.set(...{ chf: [4, 9, 12], ins: [-4, 9, 12], brk: [-4, 11, 13], trk: [-4, 11, 9], fir: [3, 2, 13], jet: [6, 14, 10] }[m]); if (wire) keyL.position.set(4, 12, 9); keyL.target.position.set(0, 0, 0); keyL.target.updateMatrixWorld();
  camera.near = jet ? 0.3 : 0.1; camera.far = jet ? 400 : 200; camera.updateProjectionMatrix(); controls.maxDistance = jet ? 170 : 45; controls.minDistance = jet ? 2.5 : 0.8;
}
function setMode(m, view, force) { const same = S.mode === m && !force; S.mode = m; buildViews(); if (!same) snap(); go(view || (same ? S.view : 'all')); changed(); }
// Freie Fläche im Bild neben Wertekarte, Knöpfen und Zeitleiste. Das Bild rückt in ihre Mitte (setViewOffset)
const phone = () => matchMedia('(max-width:820px)').matches;
// Zwei Anordnungen: neben der Wertekarte oder darunter. Beim Anfahren gewinnt die, in der das Ziel grösser wird
let under = false;
function free(un) {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), hud = !document.body.classList.contains('ar-fk-nov'), r = hud && !ph ? 268 : 0, t = ph ? 46 : hud ? 10 : 46, b = ph ? 48 : Math.min(120, $('#camSeg').offsetHeight + 24);
  if (un && r) { const t2 = $('#hud').offsetTop + $('#hud').offsetHeight + 12; return { W, H, w: W - 32, h: Math.max(100, H - t2 - b), x: 0, y: (b - t2) / 2 }; }
  return { W, H, w: Math.max(120, W - r - 16), h: Math.max(100, H - t - b), x: r / 2, y: (b - t) / 2 };
}
const off = { x: null, y: 0, w: 0, h: 0 };
function shift(dt) {
  const F = free(under), k = off.x === null || !dt ? 1 : 1 - Math.exp(-dt / 0.18), x = off.x === null ? F.x : off.x + (F.x - off.x) * k, y = off.x === null ? F.y : off.y + (F.y - off.y) * k; if (off.x !== null && Math.abs(x - off.x) < 0.2 && Math.abs(y - off.y) < 0.2 && off.w === F.W && off.h === F.H) return;
  Object.assign(off, { x, y, w: F.W, h: F.H }); camera.setViewOffset(F.W, F.H, x, y, F.W, F.H);
}
// Ziel x, y, z, Richtung zur Kamera, Breite und Höhe, die ins Bild müssen
function camPose(id) {
  const P = (x, y, z, dx, dy, dz, w, h) => { const A = free(false), B = free(true), q = f => Math.min(f.w / w, f.h / h); under = q(B) > q(A) * 1.05; const F = under ? B : A, tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; }, sp = SPOTS[S.spot || 'wheel'];
  return {
    chf: { all: () => P(0.2, -0.35, -0.6, 0.62, 0.2, 1, 9.6, 5.8), spot: () => P(0, -1.12, 0.1, 0.62, S.lift ? -0.32 : -0.06, 1, 2.9, 2.3), wire: () => P(0.2, -0.1, 0, 0.42, 0.28, 1, 10.2, 4.4) },
    ins: { all: () => P(0.9, 0.1, -0.2, 0.06, 0.14, 1, 16.4, 6.4), mid: () => P(0.2, 0.75, 0, 0.25, 0.42, 1, 5.4, 2.8), line: () => P(0.6, 0.25, 0, 0.3, 0.12, 1, 6.2, 3.6), loop: () => P(6.0, -0.3, 0, 0.05, 0.1, 1, 4.6, 4.6) },
    brk: { all: () => P(-0.5, 0.05, 0, 0.05, 0.12, 1, 14.4, 6.8), cb: () => P(-3.9, 0.75, 0, 0.12, 0.12, 1, 5.4, 6.0), arc: () => P(BK.FX, 0.6, 0, 0.35, 0.16, 1, 3.4, 3.0), term: () => P(BK.TX, 0.65, 0, 0.12, 0.3, 1, 2.8, 2.4) },
    trk: { all: () => P(0, 1.5, 0, 0.1, 0.26, 1, 11.4, 7.6), close: () => P(0, 0.75, 0.3, 0.12, 0.42, 1, 5.2, 3.8) },
    fir: { all: () => P(-0.5, 0.15, -0.6, 0.12, -0.03, 1, 7.6, 4.3), close: () => P(FK.O[0], FK.wy + 0.2, FK.wz - 0.3, 0.45, -0.1, 1, 4.6, 3.0) },
    jet: { all: () => P(-0.5, 1.2, 0, 0.75, 0.55, 1, 41, 19), top: () => P(-0.3, 0, 0, 0, 1, 0.02, 45, 36), front: () => P(6, 1.4, 0, 1, 0.12, 0.05, 37, 15), spot: () => { const q = AQ(...sp.p); return P(q.x, q.y, q.z, sp.d[0], sp.d[1], -sp.d[2] * (sp.p[2] < 0 ? -1 : 1), 6.2, 4.4); } },
  }[vKey()][id]();
}
let tw = null, home = null, novWas = null;
function refit() { const n = document.body.classList.contains('ar-fk-nov'); if (n === novWas) return; novWas = n; if (home && !phone() && (tw || camera.position.distanceTo(home) < 0.05)) go(S.view); }
function go(id, instant) {
  const L = VIEWS[vKey()].map(v => v[0]); if (L.indexOf(id) < 0) id = 'all'; if (S.mode === 'jet' && id === 'spot' && !S.spot) S.spot = 'wheel'; const ww = WIR.visible; S.view = id; place(); const fresh = lastMode !== vKey() || ww !== WIR.visible; lastMode = vKey();
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  const c = camPose(id); home = c.p; renderer.shadowMap.needsUpdate = true;
  if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Beschriftungen ---------- */
const at = (m, ...v) => () => vKey() === m && (!v.length || v.includes(S.view)), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; }, G = KC.grey, H3 = (x, y, z) => W3(x - 3.9, y + 0.35, z);
label('Frame', 'sheet aluminium', '#7f8c3f', W3(0, 1.9, 1.1), at('chf', 'all'), 1); label('Frame', 'sharp edge', '#7f8c3f', W3(0, -2.05, 0.9), at('chf', 'spot'), 2); label('Clamp', 'rubber lined', G, () => V(4.3, CF.cl[1].g.position.y + 0.75, 0.2), at('chf', 'all'), 1); label('Clamp', 'holds', G, W3(-4.3, 0.85, 0.2), at('chf', 'all'), 4); label('Edge guard', 'rubber', G, W3(0, 1.12, -1.0), () => at('chf', 'all', 'spot')() && S.grom, 2); label('Wear mark', '', KC.bad, () => V(0.3, midY(0, CF.kc, CF.kl, 0, S.grom) - 0.55, 0.3), () => at('chf', 'all', 'spot')() && res.d > 0.01 && (S.view === 'spot' || S.lift), 1); label('Lost screw', '', G, () => CF.lost.position, () => at('chf', 'all')() && !S.clamp, 5);
label('Strands', 'plated copper', '#c8743a', W3(3.0, 1.2, 0.3), at('chf', 'wire'), 1); label('Inner layer', 'insulates', '#d98f1f', W3(0.2, 1.45, 0.3), at('chf', 'wire'), 1); label('Outer layer', 'protects, carries the marking', G, W3(-2.9, 1.65, 0.3), at('chf', 'wire'), 1);
label('Clamp', 'every 24 in or less', G, W3(-5.27, 2.05, 0), at('ins', 'all'), 1); label('Clamp', '', G, W3(0.23, 2.05, 0), () => at('ins', 'all', 'mid')() && S.iclamp, 2); label('Bundle', '', '#a08a52', () => V(2.2, IK.lo + 0.55, 0.2), at('ins', 'all', 'mid', 'line'), 1); label('Fuel line', '', '#d8342e', () => V(-3.3, IK.fy + 0.3, 0.2), at('ins', 'all', 'line'), 1); const dimL = label('Distance', '', KC.ok, () => V(1.75, (IK.lo + IK.fy) / 2 + 0.4, 0.2), at('ins', 'all', 'line'), 1); label('Drip loop', 'lowest point', KC.s1, W3(6.0, -1.95, 0.2), () => at('ins', 'all', 'loop')() && S.loop, 1); label('Connector', '', G, W3(6.5, 0.05, 0.3), at('ins', 'all', 'loop'), 1); label('Metal shavings', '', KC.bad, () => V(-1.4, IK.lo + 0.6, 0.2), () => at('ins', 'all', 'mid')() && S.swarf, 1);
label('Bimetal strip', 'bends when warm', '#c9862e', H3(1.05, 0.1, 0.3), at('brk', 'all', 'cb'), 1); label('Contacts', '', '#c8743a', H3(-0.95, 1.4, 0.4), at('brk', 'cb'), 1); label('Button', 'white ring: tripped', G, () => V(-3.55, 0.35 + BK.btn.position.y + 0.75, 0.3), at('brk', 'all', 'cb'), 2); label('Arc detector', '', '#14633f', H3(-0.35, -0.2, 0.2), () => at('brk', 'all', 'cb')() && S.prot === 'af', 1); label('Fault', 'wire touches the airframe', KC.bad, () => V(BK.FX, BK.yW + 0.3, 0.1), () => at('brk', 'all', 'arc')() && BK.sore.visible, 1); label('Loose terminal', '', KC.bad, W3(BK.TX, 1.45, 0.1), () => at('brk', 'all', 'term')() && S.fault === 'series', 1); label('Load', 'lamp', '#e59a12', W3(BK.LX + 0.1, 0.55, 0.3), at('brk', 'all'), 3); label('Bus bar', '', '#c8743a', W3(-6.9, 3.05, 0.1), at('brk', 'all'), 4); label('Latch', '', G, H3(0.5, 0.7, 0.3), at('brk', 'cb'), 3);
label('Seven breakers', '7.5 A each', G, W3(-2.8, 4.7, -1.5), at('trk', 'all'), 1); label('Crack', 'in two wires', KC.bad, () => V(0.25, TR.mid[0] + 0.12, TR.mid[1]), () => at('trk')() && (res.char || 0) < 0.12 && !(res.film > 0.3), 1); label('Water', 'conducts a little', '#2f8fe6', () => res.film > 0.3 ? V(-0.9, TR.mid[0] + 0.25, TR.mid[1]) : TR.dp.position.clone().add(V(0.35, 0.05, 0)), () => at('trk')() && S.wet && S.tk < 13 && !(S.mat === 'et' && S.tk > 10), 2); label('Carbon track', 'conducts', '#30343a', () => V(-Math.min(1.6, (res.char || 0) * 1.6), 1.25, 0.5), () => at('trk')() && (res.char || 0) > 0.14 && S.mat === 'pi', 1); label('Pipe', 'cold, sweating', G, W3(0, 2.8, 2.0), at('trk', 'all'), 5);
label('Insulation blanket', '', '#8d98a5', () => FK.pt(2.6, 3.4, 0.35), at('fir'), 1); label('Arc', '', KC.bad, () => V(FK.O[0], FK.wy + 0.35, FK.wz), at('fir'), 1); label('Air duct', '', G, W3(4.2, -0.6, -1.0), at('fir', 'all'), 3); label('Ceiling panel', 'cabin below', G, W3(-4.4, -2.2, 1.4), at('fir', 'all'), 4);
label('Bundle 1', 'left, above the cabin', KC.s1, () => AQ(14, 1.75, 0.95), () => at('jet')() && S.view !== 'spot' && S.sys !== 's2', 1); label('Bundle 2', 'right, under the floor', KC.s2, () => AQ(27.5, -0.7, -1.25), () => at('jet')() && S.view !== 'spot' && S.sys !== 's1', 1); for (const k in SPOTS) label(SPOTS[k].t, SPOTS[k].s, KC.warn, () => AQ(SPOTS[k].p[0], SPOTS[k].p[1] + (S.view === 'spot' ? 0.4 : 0.8), SPOTS[k].p[2]), () => at('jet')() && (S.view === 'spot' ? S.spot === k : S.sys === 'all'), 2);

/* ---------- Kurven ---------- */
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
const path = (g, pts, c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d || []); g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.setLineDash([]); };
const lg = Math.log10;
function drawTrip(cvs) {                                                          // Auslösekurve, beide Achsen logarithmisch
  const b = chartBase(cvs), g = b.g, L = 74, r = 18, t = 34, u = b.H - 56, X = k => L + lg(k / 0.5) / lg(40 / 0.5) * (b.W - L - r), Y = s => u - lg(s / 0.002) / lg(200 / 0.002) * (u - t); g.font = `500 19px ${FONT}`; g.fillStyle = b.muted; g.strokeStyle = b.grid; g.lineWidth = 1; g.textAlign = 'right'; g.textBaseline = 'middle'; for (const [s, n] of [[100, '100 s'], [10, '10 s'], [1, '1 s'], [0.1, '0.1 s'], [0.01, '10 ms']]) { g.beginPath(); g.moveTo(L, Y(s)); g.lineTo(b.W - r, Y(s)); g.stroke(); g.fillText(n, L - 7, Y(s)); } g.textAlign = 'center'; g.textBaseline = 'top'; for (const k of [1, 2, 5, 10, 20]) { g.beginPath(); g.moveTo(X(k), t); g.lineTo(X(k), u); g.stroke(); g.fillText(k + '×', X(k), u + 7); } g.textAlign = 'right'; g.fillText('current, times rated', b.W - r, u + 30); g.textAlign = 'left'; g.fillText('time to trip', L + 2, 6);
  const lo = [[1.15, 200], [1.3, 12], [2, 2], [5, 0.16], [10, 0.046], [40, 0.012]], hi = [[40, 0.2], [10, 0.8], [5, 1.2], [2, 20], [1.5, 200]]; g.fillStyle = 'rgba(29,111,224,.16)'; g.beginPath(); lo.concat(hi).forEach(([k, s], i) => i ? g.lineTo(X(k), Y(s)) : g.moveTo(X(k), Y(s))); g.closePath(); g.fill(); const p = []; for (let k = 1.302; k < 40; k *= 1.03) p.push([X(k), Y(clamp(R.tripTime(k, 0.36), 0.002, 200))]); path(g, p, '#1d6fe0', 4);
  const dot = (k, s, c, n, al) => { g.fillStyle = c; g.beginPath(); g.arc(X(k), Y(s), 9, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.fillStyle = b.ink; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.font = `700 19px ${FONT}`; g.fillText(n, X(k) + (al === 'right' ? -14 : 14), Y(s)); }; const f = S.fault; if (f === 'tick') dot(10, 0.00375, KC.bad, 'one spark', 'right'); else if (f === 'series') dot(0.52, 60, KC.bad, 'loose terminal: never'); else if (f === 'none') dot(0.6, 60, KC.ok, 'normal: never'); else { const k = R.FAULT[f].k; dot(k, R.tripTime(k, 0.36), KC.bad, { over: 'overload', short: 'short circuit', cont: 'steady arc' }[f], 'right'); }
}
function drawTrace(cvs) {                                                         // Strom der letzten Sekunden
  const g = cvs.getContext('2d'), W = cvs.width, H = cvs.height, span = 3 / (slowmo() === 1 ? 1 : 8); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0a1a17'; g.fillRect(0, 0, W, H); const t1 = Math.max(BN.t, span), X = t => (t - t1 + span) / span * W, Y = i => H - 26 - Math.min(i, 20) / 20 * (H - 62); g.strokeStyle = '#1d3d37'; g.lineWidth = 1; g.beginPath(); for (const i of [0, 10, 20]) { g.moveTo(0, Y(i)); g.lineTo(W, Y(i)); } g.stroke(); g.setLineDash([7, 6]); g.strokeStyle = '#ffc861'; g.beginPath(); g.moveTo(0, Y(1)); g.lineTo(W, Y(1)); g.stroke(); g.setLineDash([]); g.strokeStyle = '#7ff2c0'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); let a = true; for (const [t, i] of BN.tr) { if (t < t1 - span - 0.05) continue; a ? g.moveTo(X(t), Y(i)) : g.lineTo(X(t), Y(i)); a = false; } g.stroke(); g.fillStyle = '#8fc2b5'; g.font = `600 20px ${FONT}`; g.textBaseline = 'top'; g.textAlign = 'left'; g.fillText('Current', 8, 6); g.textAlign = 'right'; g.fillText('150 A', W - 8, 6); g.fillStyle = '#ffc861'; g.textBaseline = 'bottom'; g.fillText('7.5 A', W - 8, Y(1) - 4); g.fillStyle = '#8fc2b5'; g.textAlign = 'left'; g.fillText('last ' + (span < 1 ? '0.4 s' : '3 s'), 8, H - 2);
}

/* ---------- Werte ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv'), row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c ? 'bad' : 'ok'}">${a}</td></tr>`, good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`, mark = ok => ok ? good('✓') : bad('✗');
const secs = t => t < 0.1 ? fmt(t * 1000) + ' ms' : t < 10 ? f2(t) + ' s' : fmt(t) + ' s', STG = { new: 'as new', worn: 'worn', bare: 'copper bare', cut: 'strands cut' }, clock = m => { const t = 22 * 60 + 11 + Math.round(m); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
function hudHtml() {
  const m = S.mode;
  if (m === 'chf') { if (S.view === 'wire') return row('Conductor', '19 strands') + row('Copper', '1.0 mm thick') + row('Coat', '0.25 mm') + row('Breaker', '7.5 A'); const c = res; return row('Flight hours', fmt(S.h)) + row('Coat left', c.st === 'new' ? '0.25 mm' : f2(Math.max(0, 0.25 - c.d)) + ' mm', c.wall < 0.5) + row('Wire', STG[c.st], c.arc) + row('Lamp', c.strands > 0.3 ? 'flickers' : 'works', c.strands > 0.3); }
  if (m === 'ins') { const i = R.install({ clamp: S.iclamp, far: S.far, loop: S.loop, swarf: S.swarf }); return row('Clamps', i.span + ' cm ' + mark(i.ok.clamp)) + row('Slack', (i.sag < 1 ? f1(i.sag) : i.sag) + ' cm ' + mark(i.ok.clamp)) + row('To fuel line', i.line + ' cm ' + mark(i.ok.line)) + row('Drip loop', (S.loop ? 'yes ' : 'no ') + mark(i.ok.loop)) + row('Clean', (S.swarf ? 'no ' : 'yes ') + mark(i.ok.clean)); }
  if (m === 'brk') { const f = R.FAULT[S.fault], on = BN.on, th = Math.min(100, BN.th / R.CB.th * 100); return row('Breaker', on ? 'closed' : 'tripped', !on) + row(on ? 'Time' : 'Tripped after', secs(on ? Math.max(0, BN.t - BN.begin) : BN.at)) + row('Bimetal', fmt(th) + ' % of trip', th > 95) + (f.gap ? row('Sparks', fmt(BN.hits), true) : '') + (f.arc ? row('Heat at the arc', BN.E < 1000 ? fmt(BN.E) + ' J' : f1(BN.E / 1000) + ' kJ', true) : row('Current', f1((on ? BN.t > BN.begin ? f.k : 0.6 : 0) * 7.5) + ' A', on && f.k > 1)); }
  if (m === 'trk') { const o = res, n = o.off.reduce((a, b) => a + b, 0); return row('Insulation', S.mat === 'pi' ? 'polyimide' : 'ETFE') + row('Current', o.arc ? 'over 75 A' : o.fizz ? 'some mA' : o.film > 0.3 ? 'under 1 mA' : 'none', !!o.arc) + row('Breakers out', n + ' of 7', n > 0) + row('Wires damaged', o.hurt ? o.hurt + ' of 7' : '2 of 7', o.hurt > 2); }
  if (m === 'fir') { return S.sr ? row('Local time', clock(S.fm)) + row('Since the smell', fmt(S.fm) + ' min') + row('Event', R.SR[R.srNow(S.fm)][1], S.fm >= 3) : row('Time', f1(S.fm) + ' min') + row('Cover film', S.old ? 'older type' : 'meets 25.856') + row('Burnt radius', S.old ? f1(res.r) + ' m' : 'under 0.1 m', S.old) + row('Smoke', res.s < 0.08 ? 'hardly any' : res.s < 0.4 ? 'some' : 'dense', res.s >= 0.4); }
  if (S.view === 'spot' && S.spot) { const q = SPOTS[S.spot]; return `<tr><td colspan="2" class="wr"><b>${q.t}</b><br>${q.c}</td></tr>`; } return row('Bundle 1', S.sys === 's2' ? 'lost' : 'working', S.sys === 's2') + row('Bundle 2', S.sys === 's1' ? 'lost' : 'working', S.sys === 's1') + row('Marked places', '8');
}
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
function outs() {
  const m = S.mode; if (m === 'chf') { const c = res; setHtml($('#chOut'), S.clamp ? good('Bundle floats.') + ' It touches nothing, so nothing wears.' : S.grom ? 'The bundle rests on the ' + good('edge guard') + '. It wears very slowly.' : c.st === 'cut' ? bad('Strands are being cut.') + ' It sparks at every touch.' : c.arc ? bad('Copper touches the frame.') + ' It sparks at every touch.' : `The edge has rubbed <b>${f2(c.d)} mm</b> into the coat of 0.25 mm. No instrument shows it.`); }
  if (m === 'ins') { const i = R.install({ clamp: S.iclamp, far: S.far, loop: S.loop, swarf: S.swarf }).ok, L = [!i.clamp && 'clamp missing', !i.line && 'too close to the fuel line', !i.loop && 'no drip loop', !i.clean && 'metal shavings'].filter(Boolean); setHtml($('#inOut'), L.length ? bad('Not acceptable:') + ' ' + L.join(', ') + '.' : good('Correctly installed.')); }
  if (m === 'brk') setHtml($('#brOut'), BN.on ? S.fault === 'tick' ? bad('Arcing.') + ` ${BN.hits} sparks, and the bimetal strip is at ${fmt(BN.th / R.CB.th * 100)} %.` : S.fault === 'series' ? bad('Arcing at the terminal.') + ' The current is below normal.' : S.fault === 'none' ? good('Normal load.') + ' 4.5 A on a 7.5 A breaker.' : 'The strip is warming up …' : bad('Tripped') + ` after <b>${secs(BN.at)}</b>` + (BN.why === 'arc' ? ', by the arc detector.' : ', by heat.'));
  if (m === 'trk') setHtml($('#trOut'), { dry: 'Dry. Two cracks, no current between them.', drop: 'A drop of water is falling.', film: 'Water joins the two cracks. A tiny current creeps across.', fizz: 'Small sparks dry the water in bands' + (S.mat === 'pi' ? ' and leave carbon.' : '.'), dried: good('Dried out.') + ' No carbon track, no breaker out. The wires must still be replaced.', over: bad('Flashover.') + ' The carbon carries the full current.', off: bad('Five of seven breakers are out.') + ' The carbon track remains.', again: bad('The arc is back.') + ' It runs further along the bundle.', dead: bad('All seven wires are damaged.') + ' The reset made it worse.' }[res.st]);
}
/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode, r = res; if (m === 'chf' && S.view !== 'wire') c = r.arc && !S.clamp && !S.grom ? S.lift ? ['red', 'Wear mark', r.st === 'cut' ? 'Strands cut' : 'Bare copper'] : ['red', 'Arcing', 'Sparks at every touch'] : !S.clamp && !S.grom && S.h > 200 ? ['amber', 'Chafing', 'No warning'] : null;
  else if (m === 'brk') c = !BN.on ? BN.why === 'arc' ? ['green', 'Arc detected', 'Off after ' + secs(BN.at)] : ['amber', 'Tripped', 'after ' + secs(BN.at)] : S.fault === 'tick' && BN.hits > 5 ? ['red', 'Arcing', 'Breaker stays closed'] : S.fault === 'series' && BN.t > 2 ? ['red', 'Series arc', 'Breaker stays closed'] : slowmo() > 1 ? ['blue', 'Slow motion', '20 times slower'] : null;
  else if (m === 'trk') c = { fizz: ['amber', S.mat === 'pi' ? 'Charring' : 'Drying', S.mat === 'pi' ? 'No breaker notices' : 'Small sparks'], over: ['red', 'Flashover', 'The arc feeds itself'], off: ['amber', 'Quiet', '5 breakers out'], again: ['red', 'After the reset', 'The arc is back'], dead: ['red', 'After the reset', 'All 7 wires damaged'], dried: ['green', 'Dried out', 'No carbon track'] }[r.st] || null;
  else if (m === 'fir') { if (S.sr) { const e = R.SR[R.srNow(S.fm)]; c = [S.fm < 3.4 ? 'amber' : 'red', e[2], e[1]]; } else c = S.old ? S.fm > 8 ? ['red', 'Hidden fire', 'Hard to stop now'] : ['amber', 'Hidden fire', 'Nobody sees it'] : S.fm > 0.5 ? ['green', 'New cover film', 'Fire goes out'] : null; }
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
const COND = { ok: { clamp: true, grom: true, h: 0 }, clamp: { clamp: false, grom: true, h: 0 }, both: { clamp: false, grom: false, h: 0 } };
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = m => { if (S.mode !== m) setMode(m, 'all'); }, onOff = v === '1';
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'mode') to(v);
  else if (k === 'cond') { to('chf'); if (S.view === 'wire') go('all'); Object.assign(S, COND[v], { lift: false }); } else if (k === 'h') { to('chf'); if (S.view === 'wire') go('spot'); Object.assign(S, { clamp: false, grom: false, h: +v }); S.play = true; } else if (k === 'lift') { to('chf'); S.lift = onOff; if (S.view === 'spot') go('spot'); }
  else if (k === 'run') { to('brk'); S.fault = v; if (v === 'series' && S.view === 'arc' || v !== 'series' && S.view === 'term') go('all'); resetBench(); S.play = true; } else if (k === 'prot') { to('brk'); S.prot = v; resetBench(); S.play = true; } else if (k === 'rst') { to('brk'); const th = BN.th; resetBench(); BN.th = Math.min(th, 1.2); S.play = true; }
  else if (k === 'tk') { to('trk'); S.wet = true; S.rst = +v >= 20 && S.mat === 'pi'; S.tk = +v; S.play = false; } else if (k === 'mat') { to('trk'); S.mat = v; S.wet = true; S.rst = false; S.tk = 0; S.play = true; } else if (k === 'film') { to('trk'); S.wet = true; S.rst = false; S.tk = 0; S.play = true; } else if (k === 'wet') { to('trk'); S.wet = onOff; S.rst = false; S.tk = 0; S.play = true; } else if (k === 'again') { to('trk'); Object.assign(S, { mat: 'pi', wet: true, rst: true, tk: 19.6, play: true }); }
  else if (k === 'ic') { to('ins'); S.iclamp = onOff; } else if (k === 'far') { to('ins'); S.far = onOff; } else if (k === 'loop') { to('ins'); S.loop = onOff; } else if (k === 'swf') { to('ins'); S.swarf = onOff; }
  else if (k === 'fm') { to('fir'); S.old = true; S.fm = +v; S.play = true; } else if (k === 'blk') { to('fir'); S.old = v === 'old'; S.sr = false; S.fm = S.old ? 4 : 1; S.play = true; } else if (k === 'sr') { to('fir'); S.sr = onOff; S.old = true; S.fm = 0; S.play = true; }
  else if (k === 'spot') { to('jet'); S.sys = 'all'; S.spot = v; go('spot'); } else if (k === 'sys') { to('jet'); S.sys = v; if (S.view === 'spot') go('all'); }
  changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), m = S.mode, b = v === '1', eq = (a, d) => Math.abs(a - +v) < (d || 0.01);
  switch (k) {
    case 'view': return S.view === v; case 'mode': return m === v; case 'cond': return m === 'chf' && S.view !== 'wire' && S.clamp === COND[v].clamp && S.grom === COND[v].grom && S.h === COND[v].h; case 'h': return m === 'chf' && !S.clamp && !S.grom && eq(S.h, 0.5); case 'lift': return S.lift === b;
    case 'run': return m === 'brk' && S.fault === v; case 'prot': return m === 'brk' && S.prot === v; case 'tk': return m === 'trk' && eq(S.tk, 0.1) && S.wet; case 'mat': return m === 'trk' && S.mat === v; case 'wet': return m === 'trk' && S.wet === b; case 'again': return m === 'trk' && S.rst;
    case 'ic': return S.iclamp === b; case 'far': return S.far === b; case 'loop': return S.loop === b; case 'swf': return S.swarf === b; case 'fm': return m === 'fir' && eq(S.fm, 0.05); case 'blk': return m === 'fir' && !S.sr && S.old === (v === 'old'); case 'sr': return m === 'fir' && S.sr === b; case 'spot': return m === 'jet' && S.spot === v && S.view === 'spot'; case 'sys': return m === 'jet' && S.sys === v;
  } return false;
}
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const swi = (id, k, fn) => $(id + 'Btn').addEventListener('change', e => { S[k] = e.target.checked; if (fn) fn(); changed(); syncUi(); });
swi('#lbl', 'labels'); swi('#li', 'lift', () => { if (S.view === 'spot') go('spot'); }); swi('#cl', 'clamp'); swi('#gm', 'grom'); swi('#we', 'wet', () => { S.tk = 0; S.rst = false; S.play = true; });
$('#rsBtn').addEventListener('click', () => act('rst:1')); $('#agBtn').addEventListener('click', () => act('again:1'));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
// Zeitleiste: Flugstunden, Sekunden des Films, Minuten des Brandes
const TL = { chf: { k: 'h', max: 3000, st: 10, f: v => fmt(v) + ' h', n: 'Flight hours' }, trk: { k: 'tk', max: 24, st: 0.1, f: v => f1(v) + ' s', n: 'Seconds of the film' }, fir: { k: 'fm', max: 20, st: 0.1, f: v => f1(v) + ' min', n: 'Minutes' } }, tl = () => S.mode === 'chf' && S.view === 'wire' ? null : TL[S.mode];
const tEnd = () => S.mode === 'trk' && !S.rst ? S.mat === 'et' ? 24 : 19.5 : TL[S.mode].max;
function togglePlay() { const q = tl(); if (!S.play && q && S.mode !== 'chf' && S[q.k] >= tEnd() - 0.05) S[q.k] = 0, S.rst = false; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); const tSl = $('#tSl');
function setTime(v) { const q = tl(); if (!q) return; if (S.mode === 'chf') { if (S.clamp) S.clamp = false, S.grom = false; } else S.play = false; if (S.mode === 'trk') S.rst = v >= 20 && S.mat === 'pi'; S[q.k] = clamp(v, 0, q.max); changed(); syncUi(); }
tSl.addEventListener('input', () => setTime(+tSl.value));
document.addEventListener('keydown', e => {
  if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === ' ') { togglePlay(); e.preventDefault(); } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && tl()) { const q = tl(); setTime(S[q.k] + (e.key === 'ArrowRight' ? 1 : -1) * q.max / 60); e.preventDefault(); }
});
function syncUi() {
  const m = S.mode; $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.act))); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); for (const [id, k] of [['#cfBox', 'chf'], ['#inBox', 'ins'], ['#jeBox', 'jet'], ['#fiBox', 'fir']]) $(id).hidden = m !== k;
  for (const [id, k] of [['lbl', 'labels'], ['li', 'lift'], ['cl', 'clamp'], ['gm', 'grom'], ['we', 'wet']]) $('#' + id + 'Btn').checked = S[k]; $('#rsBtn').disabled = m === 'brk' && BN.on; $('#agBtn').disabled = m === 'trk' && !(S.mat === 'pi' && S.wet && S.tk >= 15 && !S.rst);
  const q = tl(); $('#timebar').classList.toggle('solo', !q); stage.classList.add('ar-has-time'); if (q) { tSl.max = q.max; tSl.step = q.st; tSl.setAttribute('aria-label', q.n); tSl.value = S[q.k]; } const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#hudT', { chf: S.view === 'wire' ? 'AWG 20 wire' : 'Yellow wire', ins: 'Installation', brk: S.prot === 'af' ? 'Arc fault breaker' : 'Thermal breaker', trk: 'Bundle of seven', fir: S.sr ? 'Swissair 111' : 'Above the ceiling', jet: S.view === 'spot' ? 'What harms wires here' : 'A321neo' }[m]); setLabel(dimL, 'Distance', R.install({ clamp: S.iclamp, far: S.far }).line + ' cm'); dimL.d.style.setProperty('--c', S.far && S.iclamp ? KC.ok : KC.bad); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() { const sp = [['Coat of the wire', '0.25 mm'], ['Breaker for AWG 20', '7.5 A'], ['Overload 200 %', '2 to 20 s'], ['Ten times the current', '0.05 to 0.8 s'], ['Clamps at least every', '24 in, 61 cm'], ['Slack at most', '½ in, 1.3 cm'], ['Distance to fuel lines', '6 in, 15 cm'], ['Copper melts at', '1,085 °C'], ['Resets in flight', 'none, or one if needed']]; $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.15 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
const seenUp = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
let shT = 0, wall = 0;
function step(dt) {
  const m = S.mode, jump = snapNext || !dt && !lastDrawn; snapNext = false; const pd = S.play ? dt : 0; wall += pd; lastDrawn = true; if (jump) for (const a of ARCS) a.clear();
  if (m === 'trk' && pd) { S.tk = Math.min(tEnd(), S.tk + pd); if (S.tk >= tEnd()) { S.play = false; syncUi(); } } if (m === 'fir' && pd && !S.sr && S.fm < 20) S.fm = Math.min(20, S.fm + pd * 0.12);
  if (m === 'chf') { if (WIR.visible) res = R.chafe({ h: 0, clamp: true, grom: true }); else res = drawChafe(pd, jump); } else if (m === 'ins') drawIns(pd); else if (m === 'brk') drawBench(pd, jump); else if (m === 'trk') res = drawTrack(pd, jump); else if (m === 'fir') res = drawFire(pd); else drawJet(dt);
  for (const a of ARCS) if (seenUp(a.g.parent) && (pd || jump)) a.step(pd); for (const K of CURS) if (seenUp(K.im.parent)) stepCur(K, pd); shT += dt; if (shT > (m === 'chf' ? 0.05 : 0.15)) { shT = 0; renderer.shadowMap.needsUpdate = m !== 'jet'; }
}
let lastDrawn = false, last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 150) return; lastPanel = now; outs(); if (!$('[data-panel=brk]').hidden && S.mode === 'brk') { drawTrace($('#trCv')); drawTrip($('#tcCv')); } }
function frame(now, dt) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  refit(); shift(dt); step(dt); camera.updateMatrixWorld(); stepAllVols(wall);
  if (now - lastUi > 100 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); const sc = S.mode === 'brk'; hudCv.hidden = !sc; if (sc) drawTrace(hudCv); const q = tl(); if (q) { setOut('#tOut', q.f(S[q.k])); if (document.activeElement !== tSl || S.play) tSl.value = S[q.k]; } }
  renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); setMode('chf', 'all', true);
Rahmen.init({ onTab: n => { if (n !== 'lessons' && TABOF[S.mode] !== n) { S.play = true; if (n === 'chf') Object.assign(S, { clamp: false, grom: false, h: 0, lift: false }); if (n === 'brk') { S.fault = 'tick'; resetBench(); } if (n === 'trk') Object.assign(S, { tk: 0, mat: 'pi', wet: true, rst: false }); if (n === 'jet') Object.assign(S, { spot: '', sys: 'all' }); setMode(n, 'all'); } syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt, n) rechnet n Bilder und zeichnet das letzte
window.ARC3D = { S, R, act, go, setMode, syncUi, camera, controls, LESSONS, scene, renderer, LB, get BN() { return BN; }, get res() { return res; }, isActive, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: (dt, n) => { if (tw) tw.s = performance.now() - 1e4; for (let i = 1; i < (n || 1); i++) step(dt); lastUi = lastPanel = 0; frame(performance.now(), dt || 0); } };
