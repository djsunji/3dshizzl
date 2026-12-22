// Flug: Dejans A350-900 (aus a350-900/src) auf FL390 entlang des Grosskreises, Wind auf 200 hPa aus dem Klimamittel des Monats.
const OWN = group(scene), OWN_IN = group(OWN); OWN.rotation.order = 'YXZ'; let A350 = null;
function makeOwn() {
  if (A350) return;
  try {
    A350 = window.makeA359(T, renderer, { srgb: false }); const k = 1 / 66; A350.ROOT.scale.setScalar(k); A350.ROOT.position.x = 0.5;
    A350.ROOT.traverse(c => { if (c.isSprite) c.visible = false; if (!c.isMesh) return; c.renderOrder = 30; for (const m of [].concat(c.material)) if (!m.transparent) { m.transparent = true; m.depthWrite = true; } }); if (A350.poseGear) A350.poseGear(0); OWN_IN.add(A350.ROOT);
  } catch (e) { console.error('A350', e); A350 = {}; }
}
const RUN = 48, KM = 12, FP = tubes(4), FG = tubes(2), FDR = tubes(2.2); [FP, FG, FDR].forEach((m, i) => { m.renderOrder = 17 + i; scene.add(m); });
const FEND = [group(scene), group(scene)]; FEND.forEach(g => { mesh(new T.SphereGeometry(1, 20, 14), new T.MeshBasicMaterial({ color: '#ffffff' }), g).renderOrder = 19; });
const BELT = {
  itcz: { n: 'ITCZ', c: '#ff5a4a', w: 'Cb lines and clusters, tops to FL500 and higher', d: 'light winds at the surface' }, trade: { n: 'Trade wind belt', c: '#ffb347', w: 'scattered Cu below the trade wind inversion', d: 'steady easterly winds below' },
  high: { n: 'Subtropical high', c: '#ffd76a', w: 'sinking air: clear, dry, hot below; dust and haze', d: 'subtropical jet above' }, west: { n: 'Westerlies', c: '#5fe08a', w: 'frontal depressions, changeable', d: 'westerly winds at all levels' },
  front: { n: 'Polar front', c: '#58b4ff', w: 'fronts, icing, low cloud; CAT near the jet', d: 'polar front jet above' }, pole: { n: 'Polar air', c: '#c9d9ee', w: 'cold and dry, low tropopause', d: 'light easterly winds below' },
};
let FL = null, FN = null, flKey = '';
function updFlight() {
  const on = S.mode === 'fly'; [FP, FG, FDR, OWN, ...FEND].forEach(m => { m.visible = on; }); if (!on) return; makeOwn(); const key = S.route + S.m.toFixed(2); if (key === flKey) return; flKey = key; FL = GC.flight(S.route, S.m);
  FL.P.forEach(p => { p.k = GC.belt(p.lat, p.lon, S.m); }); const c = FL.P.map(p => new T.Color(BELT[p.k].c));
  FP.geometry = tubeGeo([{ p: FL.P.map(p => P3(p.lon, p.lat, KM)), c: '#fff', cs: c }], FP.geometry); FG.geometry = tubeGeo([{ p: FL.P.map(p => P3(p.lon, p.lat, 0.7)), c: '#ffffff', a: 0.55, dash: 70 }], FG.geometry);
  [FL.P[0], FL.P[240]].forEach((p, i) => { FEND[i].position.copy(P3(p.lon, p.lat, 0.8)); });
}
function placeOwn(dt) {
  if (S.mode !== 'fly' || !FL) return; const u = clamp(S.t / RUN, 0, 1) * 240, i = Math.min(239, Math.floor(u)), f = u - i, a = FL.P[i], b = FL.P[i + 1], q = {}; for (const k of ['nm', 'h', 'tail', 'u', 'v', 'gs', 'T']) q[k] = lerp(a[k], b[k], f); q.k = a.k; q.lat = lerp(a.lat, b.lat, f); let dl = b.lon - a.lon; if (dl > 180) dl -= 360; if (dl < -180) dl += 360; q.lon = a.lon + dl * f; let dc = b.crs - a.crs; if (dc > 180) dc -= 360; if (dc < -180) dc += 360; q.crs = a.crs + dc * f; FN = q;
  const p = P3(q.lon, q.lat, KM), up = p.clone().normalize(), fw = eastV(q.lon).multiplyScalar(Math.sin(q.crs * DEG)).addScaledVector(northV(q.lon, q.lat), Math.cos(q.crs * DEG)).normalize(), rt = fw.clone().cross(up);
  OWN.position.copy(p); OWN.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(fw, up, rt)); const d = camera.position.distanceTo(p); OWN.scale.setScalar(Math.max(3, d * PX.k * (phone() ? 62 : 88))); FEND.forEach(g => g.scale.setScalar(Math.max(0.3, camera.position.distanceTo(g.position) * PX.k * 5)));
  FDR.geometry = tubeGeo([{ p: seg(p, P3(q.lon, q.lat, 0.5), 8), c: BELT[q.k].c, a: 0.9 }], FDR.geometry); if (A350 && A350.spin) A350.spin(dt * 9);
}
// Wind längs der Strecke, darunter die Gürtel als Farbband
function drawFly() {
  if (!FL) return; const c = $('#fCv'), g = c.getContext('2d'), W = c.width, H = c.height, L = 62, R = 14, T0 = 30, B = 74, w = W - L - R, h = H - T0 - B, P = FL.P, m = Math.max(40, Math.ceil(Math.max(...P.map(p => Math.abs(p.tail))) / 20) * 20), X = n => L + n / FL.nm * w, Y = k => T0 + (m - k) / (2 * m) * h;
  g.clearRect(0, 0, W, H); g.font = '600 17px Inter, system-ui, sans-serif'; g.textBaseline = 'middle'; for (const k of [-m, -m / 2, 0, m / 2, m]) { g.strokeStyle = k ? gridC() : mut(); g.lineWidth = 1; poly(g, [[L, Y(k)], [W - R, Y(k)]]); g.textAlign = 'right'; g.fillStyle = mut(); g.fillText((k < 0 ? '−' : k ? '+' : '') + Math.abs(k), L - 7, Y(k)); }
  g.textAlign = 'left'; g.fillText('kt', 6, 13); for (let i = 0; i < 240; i++) { g.fillStyle = BELT[P[i].k].c; g.fillRect(X(P[i].nm), H - B + 12, w / 240 + 1, 16); const y = Y(P[i].tail); g.globalAlpha = 0.35; g.fillStyle = P[i].tail > 0 ? '#22a35a' : '#e0364b'; g.fillRect(X(P[i].nm), Math.min(y, Y(0)), w / 240 + 0.6, Math.abs(y - Y(0))); g.globalAlpha = 1; }
  g.strokeStyle = ink(); g.lineWidth = 3; poly(g, P.map(p => [X(p.nm), Y(p.tail)])); g.fillStyle = mut(); g.textAlign = 'center'; for (let n = 0; n < FL.nm - 400; n += 1000) g.fillText(fmt(n), X(n), H - 28); g.fillText('Distance (NM)', L + w / 2, H - 9);
  if (FN) { g.fillStyle = '#d6246e'; g.strokeStyle = isDark() ? '#0c1628' : '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(X(FN.nm), Y(FN.tail), 8, 0, TAU); g.fill(); g.stroke(); }
}
const hm = h => Math.floor(Math.round(h * 60) / 60) + ' h ' + String(Math.round(h * 60) % 60).padStart(2, '0') + ' min';
