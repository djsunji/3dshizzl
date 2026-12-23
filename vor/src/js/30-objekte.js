// Flugzeuge: Dejans A321neo und Cessna 172 (Propeller, tiefer Flug). Schatten, geflogene Spur.
const headRot = t => (90 - t) * DEG;
const dim = (o, k) => o.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= k; } });
const TYPES = { a321: { n: 'A321neo', len: 0.0445 }, c172: { n: 'Cessna 172', len: 0.0083 } };
// root in eine Gruppe setzen: Mitte im Ursprung; gh: Höhe des Ursprungs über dem Boden mit ausgefahrenem Fahrwerk
function centre(ty, root) { root.scale.setScalar(0.001); const g = new T.Group(); g.add(root); g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(g), c = b.getCenter(V(0, 0, 0)); root.position.x -= c.x; root.position.z -= c.z; ty.gh = -b.min.y; return g; }
const A3 = window.makeA321(T, renderer, { srgb: false });
A3.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; }); dim(A3.ROOT, 0.45); A3.pose({ gear: 1, conf: 0 }); TYPES.a321.base = centre(TYPES.a321, A3.ROOT);
const PROPS = [];
TYPES.c172.base = (() => {
  const c = makeC172(T), r = c.root; r.rotation.z = 0; r.updateMatrixWorld(true);
  // Cessna-Farben sind für sRGB-Ausgabe nach linear gerechnet; diese Bühne gibt linear aus: zurückrechnen
  if (c.byId.propeller) PROPS.push(c.byId.propeller.g || c.byId.propeller.group);
  r.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; for (const m of o.material ? [].concat(o.material) : []) { if (m._lin) continue; m._lin = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.35; if (m.color) m.color.convertLinearToSRGB().multiplyScalar(0.88); if (m.emissive) m.emissive.convertLinearToSRGB(); } });
  return centre(TYPES.c172, r);
})();
const shTex = (() => {
  const K = canvasTex(256, 256), g = K.g, m = 256 / 48, X = x => 128 + x * m, Z = z => 128 + z * m; g.filter = 'blur(2px)'; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(X(0), Z(0), 22.3 * m, 2.1 * m, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(X(5), Z(-2)); g.lineTo(X(-8), Z(-17.9)); g.lineTo(X(-10.5), Z(-17.9)); g.lineTo(X(-4), Z(-2)); g.lineTo(X(-4), Z(2)); g.lineTo(X(-10.5), Z(17.9)); g.lineTo(X(-8), Z(17.9)); g.lineTo(X(5), Z(2)); g.fill();
  g.beginPath(); g.moveTo(X(-15), Z(-1)); g.lineTo(X(-19.5), Z(-6.3)); g.lineTo(X(-21.5), Z(-6.3)); g.lineTo(X(-20), Z(-1)); g.lineTo(X(-20), Z(1)); g.lineTo(X(-21.5), Z(6.3)); g.lineTo(X(-19.5), Z(6.3)); g.lineTo(X(-15), Z(1)); g.fill();
  K.t.needsUpdate = true; return K.t;
})(), shGeo = new T.PlaneGeometry(1, 1); shGeo.rotateX(-Math.PI / 2);
const OWN = group(scene), OWNSH = mesh(shGeo, new T.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, color: '#0b1a12' }), scene); OWNSH.renderOrder = 2; OWNSH.raycast = () => {};
OWN.rotation.order = 'YXZ'; OWN.add(TYPES.a321.base, TYPES.c172.base);
const inCab = v => v === 'pilot', FLOOR = THR_FT * FTK + 0.0008;
let fanA = 0, gear0 = -1;
function spinFans(dt) { fanA += dt * 9; if (A3.fans) for (const f of A3.fans) f.set(fanA); for (const p of PROPS) if (p) p.rotation.x = fanA * 3; }
const acHidden = () => inCab(S.view) || !!S.quiz && S.quiz.hide || !!S.meas && !S.meas.done;
function placeAc() {
  const a = S.ac; if (!a) return; const ty = TYPES[a.ty], gT = a.gnd ? 1 : 0; TYPES.a321.base.visible = a.ty === 'a321'; TYPES.c172.base.visible = a.ty === 'c172';
  if (a.ty === 'a321' && gT !== gear0) { gear0 = gT; A3.pose({ gear: gT, conf: 0 }); }
  OWN.visible = !acHidden(); const k = OWN.scale.x; OWN.position.set(a.x, a.gnd ? FLOOR + ty.gh * k : Y(a.ft), a.z); OWN.rotation.set(a.bank * DEG, headRot(a.trk), a.gnd || a.ty === 'c172' ? 0 : 2 * DEG);
  const agl = a.gnd ? 0 : Y(a.ft) - hAt(a.x, a.z), o = 0.42 * (1 - sstep(0.2, 1.2, agl)); OWNSH.visible = OWN.visible && o > 0.01; if (OWNSH.visible) { const t = agl / SUN.y, sx = a.x - SUN.x * t, sz = a.z - SUN.z * t; OWNSH.position.set(sx, (a.gnd ? FLOOR : hAt(sx, sz)) + 0.0025, sz); OWNSH.rotation.y = headRot(a.trk); OWNSH.scale.setScalar(ty.len * k * 1.08); OWNSH.material.opacity = o; }
}
// Von weitem grösser gezeichnet, aus der Nähe in echter Grösse
function scaleAc() { const L = TYPES[S.ac.ty].len, m = inCab(S.view) || S.view === 'chase' || S.view === 'stn' ? 1 : clamp(camera.position.distanceTo(OWN.position) * PX.k * 60 / L, 1, S.ac.gnd ? 6 : 260); OWN.scale.setScalar(m); }
// Spur
const TRAILM = tubes(2.4); TRAILM.renderOrder = 6; scene.add(TRAILM); let trK = '';
function drawTrail() {
  const on = isFlight() && !inCab(S.view) && S.view !== 'stn' && !acHidden(); TRAILM.visible = on; if (!on) return; const k = S.scn + (S.t * 2 | 0) + S.view; if (k === trK) return; trK = k;
  const P = [], L = S.scn === 'orbit' ? 110 : 90; for (let i = 0; i <= 60; i++) { const t = S.t - L * (1 - i / 60); if (t < 0 && S.scn !== 'orbit') continue; const q = place(S.scn, S, t); P.push(V(q.x, Y(q.ft), q.z)); } if (P.length > 2) tubeGeo([{ p: P, c: '#d6246e', a: 0, a1: 0.9 }], TRAILM.geometry); else TRAILM.visible = false;
}
