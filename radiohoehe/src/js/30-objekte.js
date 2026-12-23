// Dejans A321neo mit den vier Antennen der beiden Radiohöhenmesser am Bauch, Schatten, geflogene Spur, Schneedecke, 5G-Mast.
const headRot = t => (90 - t) * DEG;
const dim = (o, k) => o.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= k; } });
const AC = { len: 0.0445 };
const A3 = window.makeA321(T, renderer, { srgb: false });
A3.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; }); dim(A3.ROOT, 0.45); A3.pose({ gear: 1, conf: 3 });
const OWN = group(scene); OWN.rotation.order = 'YXZ';
// Ursprung in der Mitte des Flugzeugs; gh: Höhe des Ursprungs über dem Boden mit ausgefahrenem Fahrwerk
{ A3.ROOT.scale.setScalar(0.001); const g = new T.Group(); g.add(A3.ROOT); g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(g), c = b.getCenter(V(0, 0, 0)); A3.ROOT.position.x -= c.x; A3.ROOT.position.z -= c.z; AC.gh = -b.min.y; OWN.add(g); g.updateMatrixWorld(true); }
// Antennen: Lage in m hinter der Flugzeugmitte, Höhe per Strahl von unten auf die Rumpfhaut (knapp neben der Mitte, dort ist die Naht der Haut offen)
const ANTS = [[-6.6, 't', 1], [-7.9, 'r', 1], [-9.9, 't', 2], [-11.2, 'r', 2]].map(([x, k, n]) => {
  const rc = new T.Raycaster(V(x * 0.001, -1, 0.0002), V(0, 1, 0)); const vis = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const side = new Map(); OWN.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) if (!side.has(m)) { side.set(m, m.side); m.side = T.DoubleSide; } });   // die Unterseite auch treffen, wenn ihre Flächen nach innen zeigen
  const hit = rc.intersectObject(OWN, true).find(q => vis(q.object)); side.forEach((v, m) => { m.side = v; }); const y = hit ? hit.point.y : 0, mat = new T.MeshBasicMaterial({ color: '#ffffff' });
  mesh(new T.CylinderGeometry(0.00013, 0.00013, 0.00004, 28), mStd('#d9dde2', { roughness: 0.5, envMapIntensity: 0.3 }), OWN, [x * 0.001, y - 0.00002, 0]);
  mesh(new T.CylinderGeometry(0.00009, 0.00009, 0.00005, 24), mat, OWN, [x * 0.001, y - 0.000035, 0]);
  return { k, n, mat, at: V(x * 0.001, y - 0.00004, 0) };
});
const antW = i => ANTS[i].at.clone().applyMatrix4(OWN.matrixWorld);

const shTex = (() => {
  const K = canvasTex(256, 256), g = K.g, m = 256 / 48, X = x => 128 + x * m, Z = z => 128 + z * m; g.filter = 'blur(2px)'; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(X(0), Z(0), 22.3 * m, 2.1 * m, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(X(5), Z(-2)); g.lineTo(X(-8), Z(-17.9)); g.lineTo(X(-10.5), Z(-17.9)); g.lineTo(X(-4), Z(-2)); g.lineTo(X(-4), Z(2)); g.lineTo(X(-10.5), Z(17.9)); g.lineTo(X(-8), Z(17.9)); g.lineTo(X(5), Z(2)); g.fill();
  g.beginPath(); g.moveTo(X(-15), Z(-1)); g.lineTo(X(-19.5), Z(-6.3)); g.lineTo(X(-21.5), Z(-6.3)); g.lineTo(X(-20), Z(-1)); g.lineTo(X(-20), Z(1)); g.lineTo(X(-21.5), Z(6.3)); g.lineTo(X(-19.5), Z(6.3)); g.lineTo(X(-15), Z(1)); g.fill();
  K.t.needsUpdate = true; return K.t;
})();
const OWNSH = (() => { const g = new T.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); const m = mesh(g, new T.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, color: '#0b1a12' }), scene); m.renderOrder = 2; m.raycast = () => {}; return m; })();

/* ---------- Gelände für den Rechenkern ---------- */
// Baumkronen: wo die Seite dichten Wald zeichnet, kommt das Echo aus etwa 20 m Höhe
const onStrip = (x, z) => Math.abs(z) < 0.35 && x > THR09.x - 0.9 && x < THR27.x + 0.35;
W.ground = (x, z) => (onStrip(x, z) ? THR_EL : hAt(x, z));
W.cover = (x, z) => { if (onStrip(x, z)) return 0; const L = land(x, z); return 0.02 * sstep(0.45, 0.75, L.forest * (1 - L.rock) * (1 - L.snow)); };

/* ---------- Flugzeug setzen ---------- */
let fanA = 0, pose0 = '', gearN = 1, flapN = 1;
function spinFans(dt) { fanA += dt * 9; if (A3.fans) for (const f of A3.fans) f.set(fanA); }
const inCab = v => v === 'pilot', FLOOR = THR_EL + 0.0008;
const groundY = (x, z) => (onStrip(x, z) ? FLOOR : hAt(x, z));
// dt < 0: Fahrwerk und Klappen springen auf den Sollwert
function placeAc(dt) {
  const a = S.ac; if (!a) return; const k = OWN.scale.x, app = S.scn === 'app' || S.scn === 'user', low = S.scn === 'probe' && S.h <= 200;
  const gT = (app && a.ph !== 'ga' && a.d < 9) || low ? 1 : 0, fT = app ? clamp((18 - a.d) / 11, 0, 1) * (a.ph === 'ga' ? 0.6 : 1) : low ? 1 : 0;
  if (dt < 0) { gearN = gT; flapN = fT; } else { gearN += clamp(gT - gearN, -dt / 9, dt / 9); flapN += clamp(fT - flapN, -dt / 15, dt / 15); }
  const pk = Math.round(gearN * 40) + '|' + Math.round(flapN * 30); if (pk !== pose0) { pose0 = pk; A3.pose({ gear: Math.round(gearN * 40) / 40, conf: Math.round(flapN * 30) / 10 }); }
  OWN.visible = !inCab(S.view); OWN.position.set(a.x, Math.max(Y(a.ft), groundY(a.x, a.z)) + AC.gh * k, a.z); OWN.rotation.set(a.bank * DEG, headRot(a.trk), a.pitch * DEG); OWN.updateMatrixWorld(true);
  const y = Y(a.ft), gy = groundY(a.x, a.z), agl = Math.max(0, y - gy), o = 0.42 * (1 - sstep(0.12, 0.9, agl)); OWNSH.visible = OWN.visible && o > 0.01;
  if (OWNSH.visible) { const t = agl / SUN.y, sx = a.x - SUN.x * t, sz = a.z - SUN.z * t; OWNSH.position.set(sx, groundY(sx, sz) + 0.0015 + (S.scn === 'probe' ? S.snow / 1000 : 0), sz); OWNSH.rotation.y = headRot(a.trk); OWNSH.scale.setScalar(AC.len * 1.08 * k); OWNSH.material.opacity = o; }
}
// Von weitem grösser gezeichnet, aus der Nähe und tief über dem Boden in echter Grösse
function scaleAc() {
  const far = S.view === 'over' || S.view === 'side', px = 62, m = far ? clamp(camera.position.distanceTo(OWN.position) * PX.k * px / AC.len, 1, 40) : 1, agl = Math.max(0, Y(S.ac.ft) - groundY(S.ac.x, S.ac.z));
  OWN.scale.setScalar(S.view === 'side' ? Math.min(m, Math.max(1, agl * 0.45 / AC.len)) : lerp(Math.min(m, 3), m, sstep(0, 0.2, agl)));
}
const TRAILM = tubes(3); TRAILM.renderOrder = 7; scene.add(TRAILM);
let trK = '';
function drawTrail() {
  let p = [], k = 'p'; if (S.scn === 'user') { p = US.tr.map(q => V(q[0], Y(q[1]) + 0.004, 0)); k = 'u' + US.tr.length + US.n; }
  else if (isFlight()) { const n = Math.min(FL.S.length - 1, Math.floor(S.t / DT)); k = FL_KEY + '|' + Math.floor(n / 2); if (k === trK) return; for (let i = 0; i <= n; i += 4) p.push(V(FL.S[i][0], Y(FL.S[i][2]) + 0.004, FL.S[i][1])); }
  if (k === trK) return; trK = k; tubeGeo(p.length > 1 ? [{ p, c: '#d6246e', a: 0.15, a1: 0.95 }] : [], TRAILM.geometry);
}

/* ---------- Schneedecke, 5G-Mast, Fläche vor der Schwelle ---------- */
const SNOWM = (() => { const g = new T.BoxGeometry(0.17, 1, 0.1); g.translate(0, 0.5, 0); return mesh(g, new T.MeshStandardMaterial({ color: '#f3f8ff', emissive: '#7f93ab', emissiveIntensity: 0.5, roughness: 0.9, transparent: true, opacity: 0.8, envMapIntensity: 0.25, depthWrite: false }), scene); })(); SNOWM.renderOrder = 3; SNOWM.raycast = () => {};
const MAST = { d: 1.9, z: 0.16, h: 0.035 };
const mastG = (() => {
  const g = group(scene), wh = mStd('#e9ecef', { roughness: 0.6, envMapIntensity: 0.3 }), rd = mStd('#d63a2f', { roughness: 0.6, envMapIntensity: 0.3 }), gy = mStd('#8d969f', { roughness: 0.6, envMapIntensity: 0.3 }), x = THR27.x + MAST.d; g.position.set(x, hAt(x, MAST.z), MAST.z);
  for (let i = 0; i < 7; i++) mesh(new T.CylinderGeometry(0.0004 - i * 0.00003, 0.00043 - i * 0.00003, MAST.h / 7, 10), i % 2 ? wh : rd, g, [0, (i + 0.5) * MAST.h / 7, 0]);
  for (let s = 0; s < 3; s++) { const a = s / 3 * TAU, p = group(g, [0, MAST.h * 0.92, 0]); p.rotation.y = a; mesh(new T.BoxGeometry(0.0004, 0.0026, 0.0009), wh, p, [0.0011, 0, 0]); mesh(new T.BoxGeometry(0.0009, 0.0001, 0.0001), gy, p, [0.0005, 0.0006, 0]); }
  mesh(new T.CylinderGeometry(0.0015, 0.0015, 0.0002, 16), gy, g, [0, MAST.h * 0.84, 0]); mesh(new T.BoxGeometry(0.003, 0.0024, 0.0022), gy, g, [0.003, 0.0012, 0.002]); return g;
})();
const mastTop = () => V(mastG.position.x, mastG.position.y + MAST.h * 0.95, MAST.z);
