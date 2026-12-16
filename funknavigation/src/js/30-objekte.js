// Flugzeug und Linien: Dejans A321neo (aus a321neo/src), für die Bildschirmgrösse vergrössert; Spur am Boden, Lot zum Boden,
// Peillinien zur VOR und zum NDB, Dreieck für den DME-Schrägabstand.
const OWN = group(scene), OWN_IN = group(OWN);
OWN.rotation.order = 'YXZ';
let A321 = null;
(function makeOwn() {
  try {
    A321 = window.makeA321(T, renderer, { srgb: false });
    A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
    const k = 0.001; A321.ROOT.scale.setScalar(k);
    A321.ROOT.position.set(-(A321.OX - 21.5) * k, -A321.CY * k, 0);
    OWN_IN.add(A321.ROOT);
    A321.pose({ gear: 0, conf: 0 });
  } catch (e) {
    console.error('A321', e);
    const m = mStd('#f2f4f7'); mesh(new T.CylinderGeometry(0.002, 0.002, 0.044, 12), m, OWN_IN, [0, 0, 0], [0, 0, Math.PI / 2]);
    mesh(new T.BoxGeometry(0.006, 0.0006, 0.035), m, OWN_IN, [0.002, -0.0008, 0]);
  }
})();
const PLANE_L = 0.0445;
function spinFans(dt) { if (!A321 || !A321.fans) return; spinFans.a = (spinFans.a || 0) + dt * 9; for (const f of A321.fans) f.set(spinFans.a); }
function placeOwn() {
  const a = S.ac;
  OWN.position.set(a.x, Y(a.ft), a.z);
  OWN.rotation.set(a.bank * DEG, (90 - trueOf(a.hdg)) * DEG, 0);
}
function scaleOwn() { const d = camera.position.distanceTo(OWN.position); OWN.scale.setScalar(clamp(d * PX.k * (S.view === 'chase' ? 120 : 70) / PLANE_L, 1, 3000)); }

/* ---------- Spur am Boden und Lot ---------- */
const TRAIL = { pts: [], mesh: tubes(2.4), last: null };
scene.add(TRAIL.mesh);
function trailAdd(force) {
  const a = S.ac, p = V(a.x, 0.06, a.z);
  if (!force && TRAIL.last && TRAIL.last.distanceTo(p) < 0.35) return;
  TRAIL.pts.push(p); if (TRAIL.pts.length > 700) TRAIL.pts.shift(); TRAIL.last = p;
  if (TRAIL.pts.length > 1) tubeGeo([{ p: TRAIL.pts, c: isDark() ? '#ffffff' : '#0e1b2c', a: 0.05, a1: 0.85 }], TRAIL.mesh.geometry);
}
function trailClear() { TRAIL.pts = []; TRAIL.last = null; tubeGeo([], TRAIL.mesh.geometry); trailAdd(true); }

/* ---------- Linien, die jeden Bildwechsel neu entstehen ---------- */
const LIVE = tubes(2.2), LIVE2 = tubes(3.2);
scene.add(LIVE, LIVE2);
function liveLines() {
  const a = S.ac, P = V(a.x, Y(a.ft), a.z), G = V(a.x, 0.06, a.z), vor = V(STN.vor.x, 0.08, STN.vor.z), ndb = V(STN.ndb.x, 0.08, STN.ndb.z), L = [], L2 = [];
  L.push({ p: [P, G], c: isDark() ? '#dbe6f5' : '#334155', a: 0.6, dash: Math.max(4, a.ft / 600) });
  if (S.rays && !S.slant) {
    L.push({ p: [G, vor], c: '#16a34a', a: 0.85, dash: Math.max(6, groundKm(a, STN.vor) * 0.9) });
    L.push({ p: [G, ndb], c: '#e8900c', a: 0.85, dash: Math.max(6, groundKm(a, STN.ndb) * 0.9) });
  }
  if (S.slant) {
    L2.push({ p: [P, vor], c: '#7c3aed', a: 1 });
    L2.push({ p: [G, vor], c: '#16a34a', a: 1 });
    L2.push({ p: [P, G], c: '#e8590c', a: 1 });
  }
  tubeGeo(L, LIVE.geometry); tubeGeo(L2, LIVE2.geometry);
}
