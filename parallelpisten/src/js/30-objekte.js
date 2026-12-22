// Flugzeuge: Dejans A321neo (27L) und A350-900 (27R) als bewegte Modelle; weitere Flugzeuge derselben Typen als Kopien, erst beim ersten
// Zeigen gebaut. Dazu Schatten, geflogene Spur, ILS-Strahlen, Abstandslinien und die Strahlen für den Winkel zwischen zwei Abflugwegen.
const headRot = t => (90 - t) * DEG, COL = { A321: '#d6246e', A359: '#1d6fe0' };
const dim = (o, k) => o.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= k; } });
const TYPES = { A321: { len: 0.0445, span: 0.0358 }, A359: { len: 0.0668, span: 0.0648 } };
// root in eine Gruppe setzen: Mitte des Rumpfs im Ursprung; gh: Höhe des Ursprungs über dem Boden mit ausgefahrenem Fahrwerk
function centre(ty, root) {
  dim(root, 0.45); root.scale.setScalar(0.001); const g = new T.Group(); g.add(root); g.updateMatrixWorld(true);
  const b = new T.Box3().setFromObject(g), c = b.getCenter(V(0, 0, 0)); root.position.x -= c.x; root.position.z -= c.z; ty.gh = -b.min.y; return g;
}
(function make() {
  const A = window.makeA321(T, renderer, { srgb: false });
  A.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
  A.pose({ gear: 1, conf: 3 }); Object.assign(TYPES.A321, { M: A, base: centre(TYPES.A321, A.ROOT), pose(g, f) { A.pose({ gear: g, conf: f * 3 }); } });
  const B = window.makeA359(T, renderer, { srgb: false, spin: false }); if (B.poseGear) B.poseGear(1);
  Object.assign(TYPES.A359, { M: B, base: centre(TYPES.A359, B.ROOT), pose(g, f) {
    if (B.poseGear) B.poseGear(g);
    if (B.ANIM && B.setPivot) B.ANIM.flaps.forEach(p => B.setPivot(p, -28 * f * DEG * p.side, V(0.55 * p.cf * f * 0.9, -0.08 * p.cf * f * 0.9, 0)));
  } });
})();
let fanA = 0;
function spinFans(dt) { fanA += dt * 9; if (TYPES.A321.M.fans) for (const f of TYPES.A321.M.fans) f.set(fanA); TYPES.A359.M.spin(fanA); }
// Grundriss als weicher Schatten
const shTex = (() => {
  const K = canvasTex(256, 256), g = K.g, m = 256 / 48, X = x => 128 + x * m, Z = z => 128 + z * m; g.filter = 'blur(2px)'; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(X(0), Z(0), 22.3 * m, 2.1 * m, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(X(5), Z(-2)); g.lineTo(X(-8), Z(-17.9)); g.lineTo(X(-10.5), Z(-17.9)); g.lineTo(X(-4), Z(-2)); g.lineTo(X(-4), Z(2)); g.lineTo(X(-10.5), Z(17.9)); g.lineTo(X(-8), Z(17.9)); g.lineTo(X(5), Z(2)); g.fill();
  g.beginPath(); g.moveTo(X(-15), Z(-1)); g.lineTo(X(-19.5), Z(-6.3)); g.lineTo(X(-21.5), Z(-6.3)); g.lineTo(X(-20), Z(-1)); g.lineTo(X(-20), Z(1)); g.lineTo(X(-21.5), Z(6.3)); g.lineTo(X(-19.5), Z(6.3)); g.lineTo(X(-15), Z(1)); g.fill();
  K.t.needsUpdate = true; return K.t;
})(), shGeo = new T.PlaneGeometry(1, 1); shGeo.rotateX(-Math.PI / 2);
/* ---------- Plätze: ein Halter je Flugzeug des laufenden Betriebs ---------- */
const SLOT = {};
function slot(id, type) {
  const k = id + type; if (SLOT[k]) return SLOT[k];
  const ty = TYPES[type], g = group(scene), main = (id === 'A' && type === 'A321') || (id === 'B' && type === 'A359'); g.rotation.order = 'YXZ';
  const s = SLOT[k] = { g, ty, type, main, gear: 1, flap: 1, pk: '' };
  if (main) g.add(ty.base); else { const old = [ty.g0, ty.f0]; ty.pose(1, 1); s.dn = ty.base.clone(true); ty.pose(0, 0.33); s.up = ty.base.clone(true); g.add(s.dn, s.up); ty.pose(old[0] === undefined ? 1 : old[0], old[1] === undefined ? 1 : old[1]); }
  s.sh = mesh(shGeo, new T.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, color: '#0b1a12' }), scene); s.sh.renderOrder = 2; s.sh.raycast = () => {};
  return s;
}
const wantGear = a => (a.ph === 'climb' || a.ph === 'ga' || a.ph === 'brk' || a.ph === 'back' ? (a.ft < THR_FT + 150 ? 1 : 0) : a.gs || a.ph === 'land' ? (a.nm < 5.4 ? 1 : 0) : a.ft > THR_FT + 200 ? 0 : 1);
const wantFlap = a => (a.ph === 'climb' ? (a.ft > THR_FT + 1200 ? 0 : 0.4) : a.ph === 'roll' || a.ph === 'hold' || a.ph === 'line' ? 0.4 : a.ph === 'land' ? 1 : clamp((12.5 - a.nm) / 7, 0.33, 1));
const inCab = v => v === 'pilot' || v === 'look';
const FLOOR = THR_FT * FTK + 0.0008;
// Lage aller Flugzeuge; dt < 0: Fahrwerk und Klappen springen auf den Sollwert
function placeAc(dt) {
  const seen = new Set();
  for (const a of S.ac) {
    const s = slot(a.id, a.type); seen.add(s); s.a = a; s.g.visible = a.on && !(inCab(S.view) && a.id === focId()); s.sh.visible = false; if (!a.on) continue;
    const gT = wantGear(a), fT = wantFlap(a);
    if (dt < 0) { s.gear = gT; s.flap = fT; } else { s.gear += clamp(gT - s.gear, -dt / 9, dt / 9); s.flap += clamp(fT - s.flap, -dt / 15, dt / 15); }
    if (s.main) { const k = Math.round(s.gear * 40) + '|' + Math.round(s.flap * 30); if (k !== s.pk) { s.pk = k; s.ty.g0 = Math.round(s.gear * 40) / 40; s.ty.f0 = Math.round(s.flap * 30) / 30; s.ty.pose(s.ty.g0, s.ty.f0); } }
    else { s.dn.visible = s.gear > 0.5; s.up.visible = !s.dn.visible; }
    const k = s.g.scale.x, up = s.ty.gh * k, gy = a.ft <= THR_FT + 1 ? FLOOR : hAt(a.x, a.z), agl = Y(a.ft) - Y(THR_FT);
    s.g.position.set(a.x, Math.max(Y(a.ft) + s.ty.gh, FLOOR + up), a.z);
    const gam = Math.atan2(a.vs * FTK * 1000 / 60, Math.max(30, a.kt * KT)) / DEG, pt = a.ph === 'land' ? clamp(4 - (THR27.x - a.x - 0.55) * 14, 0, 4) : a.ph === 'roll' ? clamp((a.kt - 138) * 0.8, 0, 9) : a.ph === 'hold' || a.ph === 'line' ? 0 : clamp(gam + (gam > 3 ? 5 : 5.5), -4, 15);
    s.g.rotation.set(a.bank * DEG, headRot(a.trk), pt * DEG);
    const o = 0.42 * (1 - sstep(0.12, 0.9, agl)); if (o > 0.01) { const t = Math.max(0, agl) / SUN.y, x = a.x - SUN.x * t, z = a.z - SUN.z * t; s.sh.visible = s.g.visible; s.sh.position.set(x, (agl < 0.02 ? FLOOR : Math.max(hAt(x, z), gy - 0.2)) + 0.0025, z); s.sh.rotation.y = headRot(a.trk); s.sh.scale.setScalar(s.ty.len * 1.08 * k); s.sh.material.opacity = o; }
  }
  for (const k in SLOT) if (!seen.has(SLOT[k])) { SLOT[k].g.visible = SLOT[k].sh.visible = false; }
}
// Grösse: nach Bildschirm, aber nie grösser als ein Bruchteil des Pistenabstands (sonst täuscht das Bild über die Nähe)
function scaleAc() {
  const cab = inCab(S.view), px = S.view === 'chase' ? 170 : S.view === 'pair' ? 104 : 50, cap = (S.view === 'over' || S.view === 'top' || S.view === 'side' ? 0.46 : 0.36) * S.sp / 1000;
  for (const a of S.ac) { const s = slot(a.id, a.type), low = sstep(0, 0.25, Y(a.ft) - Y(THR_FT)); const m = cab ? 1 : clamp(camera.position.distanceTo(s.g.position) * PX.k * px / s.ty.len, 1, Math.max(1, cap / 0.0668)); s.g.scale.setScalar(cab || (S.view === 'chase' && a.id === focId()) ? 1 : lerp(Math.min(m, 2.4), m, low)); }
}
const focId = () => { const a = acById(S.foc); if (a && a.on) return S.foc; const b = S.ac.find(q => q.on); return b ? b.id : 'A'; };

/* ---------- Linien ---------- */
const TRAILM = tubes(3.2), ILSM = tubes(1.4), SEPM = tubes(3, { depthTest: false }), RAYM = tubes(2.6);
TRAILM.renderOrder = 7; ILSM.renderOrder = 5; SEPM.renderOrder = 9; RAYM.renderOrder = 6; scene.add(TRAILM, ILSM, SEPM, RAYM);
const RWYL = [['#f4f6f8', 6.5], ['#2b3038', 4]].map(([c, w], i) => { const m = tubes(w, { depthTest: false }); m.renderOrder = 3 + i * 0.1; m.userData.c = c; scene.add(m); return m; });
let trK = '';
function drawTrails() {
  const k = FL_KEY + '|' + Math.floor(S.t * 2); if (k === trK) return; trK = k;
  const L = []; for (const a of FL.AC) { const n = Math.min(a.S.length - 1, Math.floor(S.t / DT)), p = []; for (let i = Math.max(0, n - 200); i <= n; i += 4) if (a.S[i][8] && a.S[i][5] > 40) p.push(V(a.S[i][0], Y(a.S[i][2]) + 0.004, a.S[i][1])); if (p.length > 1) L.push({ p, c: COL[a.type], a: 0, a1: 0.95 }); }
  tubeGeo(L, TRAILM.geometry);
}
const thrR = () => thrOf('R', S.sp, S.stg), DER = rwy => { const h = thrOf(rwy, S.sp, S.stg); return { x: h.x - RWY_LEN, z: h.z }; };
flHooks.push(() => {
  placeRwy2(S.sp / 1000, S.stg / 1000);
  const L = []; for (const r of ['L', 'R']) { const h = thrOf(r, S.sp, S.stg), e = r === 'L' ? gsNm(LOW_FT) : gsNm(HIGH_FT); L.push({ p: [V(h.x, Y(gsFt(0)), h.z), V(h.x + e * NMK, Y(gsFt(e)), h.z), V(h.x + 18 * NMK, Y(gsFt(e)), h.z)], c: '#eef4ff', a: 0.85, a1: 0.25, dash: 90 }); } tubeGeo(L, ILSM.geometry);
  RWYL.forEach(m => tubeGeo(['L', 'R'].map(r => { const h = thrOf(r, S.sp, S.stg); return { p: [V(h.x, Y(THR_FT) + 0.01, h.z), V(h.x - RWY_LEN, Y(THR_FT) + 0.01, h.z)], c: m.userData.c }; }), m.geometry));
});
/* ---------- Abstandslinien ---------- */
// lb: [{ p, t, s, c }] für die Schilder in 70-start.js
const SEPS = { lb: [] };
const okC = '#16a34a', noC = '#e0364b', neC = '#ffffff';
function drawSep() {
  SEPS.lb = []; const L = [], P = a => slot(a.id, a.type).g.position.clone(), on = S.sepL && !inCab(S.view);
  if (on && S.mode === 'ind') {
    const A = acById('A'), B = acById('B'); if (inAir(A) && inAir(B)) {
      const s = sepOf(A, B), a = P(A), b = P(B), both = A.est && B.est, ok = s.h >= 3 || s.v >= 990;
      if (!both) { const m = V(a.x, b.y, a.z), c = ok ? okC : noC; L.push({ p: [a, m], c }, { p: [m, b], c, a: 0.8, dash: 24 }); SEPS.lb.push({ p: a.clone().lerp(m, 0.96), t: fmt(s.v) + ' ft', s: 'vertical', c }, { p: m.clone().lerp(b, 0.5), t: s.h.toFixed(1) + ' NM', s: 'horizontal', c }); }
      else { const hot = ['dev', 'back'].includes(B.ph) || A.ph === 'brk', c = hot ? noC : neC; L.push({ p: [a, b], c, a: hot ? 1 : 0.75, dash: hot ? 0 : 14 }); SEPS.lb.push({ p: a.clone().lerp(b, 0.5), t: hTxt(s.h), s: hot ? 'closing' : 'no minimum', c: hot ? noC : '#64748b' }); }
    }
  }
  if (on && S.mode === 'dep') for (let k = 0; k < 3; k++) { const d = diagOf(FL, k, S.t); if (d === null) continue; const mn = diagMin(S.sp) || 1, a = P(S.ac[k]), b = P(S.ac[k + 1]), c = d >= mn - 0.005 ? okC : noC; L.push({ p: [a, b], c }); SEPS.lb.push({ p: a.lerp(b, 0.5), t: d.toFixed(1) + ' NM', s: 'diagonal', c }); }
  if (on && (S.mode === 'to' || S.mode === 'seg')) { const A = acById('A'), B = acById('B'); if (inAir(A) && inAir(B) && A.ph !== 'hold') { const a = P(A), b = P(B), s = sepOf(A, B); L.push({ p: [a, b], c: neC, a: 0.75, dash: 14 }); SEPS.lb.push({ p: a.lerp(b, 0.5), t: hTxt(s.h), s: 'between them', c: '#64748b' }); } }
  tubeGeo(L, SEPM.geometry); SEPM.visible = on;
}
// Winkel zwischen den Wegen nach dem Start oder Durchstarten: zwei Strahlen und ein Bogen über dem Pistenende
const RAY = { on: false, p: V(0, 0, 0), t: '' };
function drawRays() {
  const m = S.mode, on = (m === 'to' || m === 'seg' || (m === 'ind' && S.gaBoth)) && !inCab(S.view), L = []; RAY.on = on; RAYM.visible = on; if (!on) { RAYM.userData.k = ''; return; }
  const k = [m, S.sp, S.stg, S.div].join(); const dv = m === 'to' ? S.div : 30; RAY.t = dv + '°'; const rw = m === 'ind' ? 'R' : 'L', e = DER(rw), y = Y(THR_FT) + 0.05, sg = m === 'ind' ? 1 : -1, X = e.x - 0.75, R = 3.6;
  const q = (tr, r) => { const d = dirT(tr); return V(X + d.x * r, y + r * 0.02, e.z + d.z * r); }; RAY.p = q(270 + sg * Math.max(dv, 4) / 2, R * 0.8); if (k === RAYM.userData.k) return; RAYM.userData.k = k;
  L.push({ p: [q(270, 0), q(270, R)], c: '#ffffff', a: 0.9, dash: 20 }, { p: [q(270, 0), q(270 + sg * dv, R)], c: '#f2a516' }); const o = m === 'ind' ? 'L' : 'R', e2 = DER(o); L.push({ p: [V(e2.x - 0.75, y, e2.z), V(e2.x - 0.75 - R, y + R * 0.02, e2.z)], c: '#ffffff', a: 0.9, dash: 20 });
  if (dv) L.push({ p: [...Array(13)].map((_, i) => q(270 + sg * dv * i / 12, R * 0.7)), c: '#f2a516' }); tubeGeo(L, RAYM.geometry);
}
