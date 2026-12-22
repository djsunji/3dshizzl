// Gegenstände im Bild: Dejans A321neo (a321neo/src) und Cessna 172 (cessna-172/src), nach Bildschirmgrösse vergrössert, ihr Schatten,
// die geflogene Bahn mit Höhe, ihre Spur am Boden, Durchstarten (bernstein), Sichtlinie zur Landeschwelle, voranfliegender Verkehr.
const OWN = group(scene), OWN_A = group(OWN), OWN_C = group(OWN), TRF = group(scene);
OWN.rotation.order = TRF.rotation.order = 'YXZ';
let A321 = null, PROP = null;
const PLANE_L = { a: 0.0445, c: 0.0083 };
const ownLen = () => S.mode === 'vfr' ? PLANE_L.c : PLANE_L.a;
(function makeOwn() {
  try {
    A321 = window.makeA321(T, renderer, { srgb: false });
    A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
    const k = 0.001; A321.ROOT.scale.setScalar(k); A321.ROOT.position.set(-(A321.OX - 21.5) * k, -A321.CY * k, 0);
    A321.ROOT.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= 0.45; } });
    A321.pose({ gear: 1, conf: 3 }); TRF.add(A321.ROOT.clone(true)); OWN_A.add(A321.ROOT);
  } catch (e) {
    console.error('A321', e);
    for (const p of [OWN_A, TRF]) { const m = mStd('#f2f4f7'); mesh(new T.CylinderGeometry(0.002, 0.002, 0.044, 12), m, p, [0, 0, 0], [0, 0, Math.PI / 2]); mesh(new T.BoxGeometry(0.006, 0.0006, 0.035), m, p, [0.002, -0.0008, 0]); }
  }
  try {
    const C2 = makeC172(T), r = C2.root; r.rotation.z = 0;
    // Die Cessna-Farben sind für sRGB-Ausgabe nach linear gerechnet; diese Bühne gibt linear aus: zurückrechnen
    r.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; for (const m of o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []) { if (m._lin) continue; m._lin = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.35; if (m.color) m.color.convertLinearToSRGB().multiplyScalar(0.88); if (m.emissive) m.emissive.convertLinearToSRGB(); } });
    const pr = r.getObjectByName('propeller'); PROP = pr ? pr.children[0] : null;
    r.scale.setScalar(0.001); r.updateMatrixWorld(true);
    const b = new T.Box3().setFromObject(r), c = b.getCenter(V(0, 0, 0)); r.position.sub(c); PLANE_L.c = b.max.x - b.min.x; OWN_C.add(r);
  } catch (e) { console.error('C172', e); mesh(new T.CylinderGeometry(0.0005, 0.0005, 0.008, 12), mStd('#f2f4f7'), OWN_C, [0, 0, 0], [0, 0, Math.PI / 2]); mesh(new T.BoxGeometry(0.0015, 0.0002, 0.011), mStd('#f2f4f7'), OWN_C, [0.001, 0.0005, 0]); }
})();
// Schatten am Boden: weicher Grundriss, in Richtung der Sonne versetzt; verblasst mit der Höhe
const SHADOW = (() => {
  const K = canvasTex(256, 256), g = K.g, m = 256 / 48, X = x => 128 + x * m, Z = z => 128 + z * m;
  g.filter = 'blur(2px)'; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(X(0), Z(0), 22.3 * m, 2.1 * m, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(X(5), Z(-2)); g.lineTo(X(-8), Z(-17.9)); g.lineTo(X(-10.5), Z(-17.9)); g.lineTo(X(-4), Z(-2)); g.lineTo(X(-4), Z(2)); g.lineTo(X(-10.5), Z(17.9)); g.lineTo(X(-8), Z(17.9)); g.lineTo(X(5), Z(2)); g.fill();
  g.beginPath(); g.moveTo(X(-15), Z(-1)); g.lineTo(X(-19.5), Z(-6.3)); g.lineTo(X(-21.5), Z(-6.3)); g.lineTo(X(-20), Z(-1)); g.lineTo(X(-20), Z(1)); g.lineTo(X(-21.5), Z(6.3)); g.lineTo(X(-19.5), Z(6.3)); g.lineTo(X(-15), Z(1)); g.fill();
  K.t.needsUpdate = true;
  const geo = new T.PlaneGeometry(0.048, 0.048); geo.rotateX(-Math.PI / 2);
  const sm = mesh(geo, new T.MeshBasicMaterial({ map: K.t, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, color: '#0b1a12' }), scene);
  sm.renderOrder = 2; sm.raycast = () => {};
  return { update(hdg) {
    const p = OWN.position, agl = p.y - hAt(p.x, p.z), t = Math.max(0, agl) / SUN.y, x = p.x - SUN.x * t, z = p.z - SUN.z * t, o = 0.42 * (1 - sstep(0.25, 1.1, agl));
    sm.visible = OWN.visible && o > 0.01; if (!sm.visible) return;
    sm.position.set(x, hAt(x, z) + 0.0045, z); sm.rotation.y = headRot(hdg); sm.scale.setScalar(OWN.scale.x * (S.mode === 'vfr' ? 0.19 : 1)); sm.material.opacity = o;
  } };
})();
let poseNow = '';
function poseOwn(gear, conf) { const k = gear + '|' + conf; if (!A321 || k === poseNow) return; poseNow = k; try { A321.pose({ gear, conf }); } catch (e) {} }
const FANS = { a: 0 };
function spinFans(dt) { if (S.mode === 'vfr') { if (PROP) PROP.rotation.x += dt * 40; return; } if (!A321 || !A321.fans) return; FANS.a += dt * 9; for (const f of A321.fans) f.set(FANS.a); }
const headRot = t => (90 - t) * DEG;

/* ---------- Bahn, Spur am Boden, Vergleichsweg über das ILS ---------- */
const PATHL = tubes(3), PATHG = tubes(1.5), ILSL = tubes(2.4), SIGHTL = tubes(2.2, { depthTest: false }), VISL = tubes(2), TRAIL = { mesh: tubes(3.4), pts: [] };
PATHL.renderOrder = 6; PATHG.renderOrder = 2; ILSL.renderOrder = 6; SIGHTL.renderOrder = 9; VISL.renderOrder = 5; TRAIL.mesh.renderOrder = 7;
scene.add(PATHL, PATHG, ILSL, SIGHTL, VISL, TRAIL.mesh);
// Piste aus grosser Entfernung: dunkler Strich mit hellem Rand in fester Breite, sonst ginge sie zwischen den Feldern verloren
const RWYL = [['#f4f6f8', 6.5], ['#2b3038', 4]].map(([c, w], i) => { const m = tubes(w, { depthTest: false }); m.renderOrder = 3 + i * 0.1; tubeGeo([{ p: [V(THR09.x, Y(THR_FT) + 0.01, 0), V(THR27.x, Y(THR_FT) + 0.01, 0)], c }], m.geometry); m.visible = false; scene.add(m); return m; });
const MAG = '#d6246e', AMB = '#f2a516';
flHooks.push(R => {
  const a = [], b = [], g = [], n = R.X.length;
  for (let i = 0; i < n; i++) {
    const v = V(R.X[i], Y(R.FT[i]) + 0.004, R.Z[i]), ga = R.gaT !== undefined && R.T[i] >= R.gaT; if (R.PH[i] === 'land' || R.PH[i] === 'to' || i % 2) continue;
    if (ga) { if (!b.length && a.length) b.push(a[a.length - 1]); b.push(v); } else a.push(v);
    if (i % 8 === 0) g.push(V(R.X[i], hAt(R.X[i], R.Z[i]) + 0.02, R.Z[i]));
  }
  const L = [{ p: a, c: MAG }]; if (b.length > 1) L.push({ p: b, c: AMB }); tubeGeo(L, PATHL.geometry);
  tubeGeo([{ p: g, c: '#ffffff', a: 0.5, dash: Math.round(g.length * 0.6) }], PATHG.geometry); trailClear();
});
const ILSR = ilsRoute();
tubeGeo([{ p: ILSR.P.map(p => V(p.x, Y(p.ft), p.z)), c: '#64748b', a: 0.95, dash: 60 }], ILSL.geometry);
function trailClear() { TRAIL.pts = []; tubeGeo([], TRAIL.mesh.geometry); }
function trailAdd() {
  const a = S.ac, p = V(a.x, Y(a.ft) + 0.004, a.z), l = TRAIL.pts[TRAIL.pts.length - 1]; if (l && l.distanceTo(p) < 0.1) return;
  TRAIL.pts.push(p); if (TRAIL.pts.length > 500) TRAIL.pts.shift(); if (TRAIL.pts.length > 1) tubeGeo([{ p: TRAIL.pts, c: '#0ea5e9', a: 0.15, a1: 0.95 }], TRAIL.mesh.geometry);
}
/* ---------- Sicht: Linie zum nächsten Punkt der Piste, Sichtkreis ---------- */
let sightK = '', visK = '';
const landThr = () => (FL.rwy === '27' ? THR27 : THR09);
function sightPt() { const a = S.ac; return { x: clamp(a.x, THR09.x, THR27.x), z: 0 }; }
function drawSight() {
  const a = S.ac, on = S.sight && a.ph !== 'land' && a.ph !== 'to' && S.view !== 'pilot' && S.view !== 'look';
  SIGHTL.visible = on; if (on) {
    const k = [a.x.toFixed(2), a.z.toFixed(2), a.sight].join(); if (k !== sightK) { sightK = k; const q = sightPt(); tubeGeo([{ p: [V(a.x, Y(a.ft), a.z), V(q.x, Y(THR_FT) + 0.01, q.z)], c: a.sight ? '#22c55e' : '#e0364b', a: 0.95, dash: a.sight ? 0 : 24 }], SIGHTL.geometry); }
  }
  VISL.visible = S.visRing && a.ph !== 'land' && S.view !== 'pilot' && S.view !== 'look'; if (VISL.visible) {
    if (visK !== '' + S.vis) { visK = '' + S.vis; const P = []; for (let i = 0; i < 96; i++) P.push(V(Math.cos(i / 96 * TAU) * S.vis, 0, Math.sin(i / 96 * TAU) * S.vis)); tubeGeo([{ p: P, c: '#38bdf8', a: 0.95, closed: true }], VISL.geometry); }
    VISL.position.set(a.x, Y(a.ft), a.z);
  }
}
/* ---------- Verkehr voraus auf dem ILS 27 ---------- */
const TR_T = 222;                                 // Schwelle nach 222 s Flugzeit
function traffic(t) {
  let u = (TR_T - t) * 0.0715, x, ft; if (u >= 0) { x = THR27.x + u; ft = Math.min(5000, THR_FT + TCH + u * Math.tan(GPA * DEG) / FTK); }
  else { const q = Math.min(28, -(TR_T - t)); x = THR27.x - (0.07 * q - 0.00122 * q * q); ft = THR_FT + Math.max(0, TCH * (1 - q / 6)); if (-(TR_T - t) > 34) return null; }
  return { x, ft, z: 0, gs: u >= 0 ? 139 : 0 };
}
