// Flugzeuge: Dejans A321neo als eigenes Flugzeug; die anderen A321neo als vereinfachte Kopie desselben Modells (Punkte auf ein
// Raster gezogen), damit auch 240 davon flüssig laufen. Schatten, geflogene Spur.
const headRot = t => (90 - t) * DEG;
const dim = (o, k) => o.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= k; } });
const TYPES = { a321: { len: 0.0445 } };
// root in eine Gruppe setzen: Mitte im Ursprung; gh: Höhe des Ursprungs über dem Boden mit ausgefahrenem Fahrwerk
function centre(ty, root) { root.scale.setScalar(0.001); const g = new T.Group(); g.add(root); g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(g), c = b.getCenter(V(0, 0, 0)); root.position.x -= c.x; root.position.z -= c.z; ty.gh = -b.min.y; return g; }
const A3 = window.makeA321(T, renderer, { srgb: false });
A3.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; }); dim(A3.ROOT, 0.45); A3.pose({ gear: 1, conf: 3 }); TYPES.a321.base = centre(TYPES.a321, A3.ROOT);
// Vereinfachte Kopie: alle sichtbaren Dreiecke, Ecken auf ein Raster von w (km) gerundet, Farbe je Fläche; doppelte und entartete fallen weg
function coarseGeo(root, w) {
  root.updateMatrixWorld(true); const inv = new T.Matrix4().copy(root.matrixWorld).invert(), P = [], C = [], seen = new Set(), v = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)], m = new T.Matrix4();
  root.traverse(o => {
    if (!o.isMesh || o.isSprite) return; for (let q = o; q; q = q.parent) if (!q.visible) return; const mats = [].concat(o.material), g = o.geometry, pa = g.attributes.position; if (!pa || mats.some(q => q.transparent && q.opacity < 0.6 || q.isShaderMaterial)) return;
    m.multiplyMatrices(inv, o.matrixWorld); const ix = g.index, n = ix ? ix.count : pa.count, k = o.isInstancedMesh ? 0 : 1; if (!k) return; const grp = g.groups && g.groups.length && mats.length > 1 ? g.groups : [{ start: 0, count: n, materialIndex: 0 }];
    for (const G of grp) { const mt = mats[G.materialIndex] || mats[0], c = mt.map ? new T.Color('#eef1f5') : mt.color || new T.Color('#eef1f5'); for (let i = G.start; i + 2 < Math.min(n, G.start + G.count); i += 3) {
      const K = []; for (let e = 0; e < 3; e++) { const a = ix ? ix.getX(i + e) : i + e; v[e].fromBufferAttribute(pa, a).applyMatrix4(m); v[e].set(Math.round(v[e].x / w) * w, Math.round(v[e].y / w) * w, Math.round(v[e].z / w) * w); K.push(v[e].x.toFixed(5) + ',' + v[e].y.toFixed(5) + ',' + v[e].z.toFixed(5)); }
      if (K[0] === K[1] || K[1] === K[2] || K[0] === K[2]) continue; const key = K.slice().sort().join('|'); if (seen.has(key)) continue; seen.add(key); for (const q of v) { P.push(q.x, q.y, q.z); C.push(c.r, c.g, c.b); }
    } }
  });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
const LITE = (() => { A3.pose({ gear: 0, conf: 0 }); const g = coarseGeo(TYPES.a321.base, 0.0008); return g; })();
const liteMat = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.05, side: T.DoubleSide, envMapIntensity: 0.4, flatShading: true });
const shTex = (() => {
  const K = canvasTex(256, 256), g = K.g, m = 256 / 48, X = x => 128 + x * m, Z = z => 128 + z * m; g.filter = 'blur(2px)'; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(X(0), Z(0), 22.3 * m, 2.1 * m, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(X(5), Z(-2)); g.lineTo(X(-8), Z(-17.9)); g.lineTo(X(-10.5), Z(-17.9)); g.lineTo(X(-4), Z(-2)); g.lineTo(X(-4), Z(2)); g.lineTo(X(-10.5), Z(17.9)); g.lineTo(X(-8), Z(17.9)); g.lineTo(X(5), Z(2)); g.fill();
  g.beginPath(); g.moveTo(X(-15), Z(-1)); g.lineTo(X(-19.5), Z(-6.3)); g.lineTo(X(-21.5), Z(-6.3)); g.lineTo(X(-20), Z(-1)); g.lineTo(X(-20), Z(1)); g.lineTo(X(-21.5), Z(6.3)); g.lineTo(X(-19.5), Z(6.3)); g.lineTo(X(-15), Z(1)); g.fill();
  K.t.needsUpdate = true; return K.t;
})(), shGeo = new T.PlaneGeometry(1, 1); shGeo.rotateX(-Math.PI / 2);
const shadow = () => { const m = mesh(shGeo, new T.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, color: '#0b1a12' }), scene); m.renderOrder = 2; m.raycast = () => {}; return m; };
const OWN = group(scene), OWNSH = shadow(); OWN.rotation.order = 'YXZ'; OWN.add(TYPES.a321.base);
// Andere Flugzeuge im Umkreis (Lektionen «Whose reply is it?»): ruhige Bahnen um die Station
const OTHERS = [{ r: 9, a: 200, ft: 7000, v: 0.9 }, { r: 15, a: 318, ft: 12000, v: -0.7 }, { r: 20, a: 118, ft: 15000, v: 0.6 }];
const OTH = OTHERS.map(o => { const g = group(scene); g.rotation.order = 'YXZ'; mesh(LITE, liteMat(), g); g.visible = false; return g; });
const othPos = i => { const o = OTHERS[i], a = o.a + o.v * S.clk * (S.slow ? 0 : 0.35), d = dirT(a); return V(STN.WAL.x + d.x * o.r, Y(o.ft), STN.WAL.z + d.z * o.r); };
let fanA = 0, pose0 = '', gearN = 1, flapN = 1;
function spinFans(dt) { fanA += dt * 9; if (A3.fans) for (const f of A3.fans) f.set(fanA); }
const inCab = v => v === 'pilot';
const near = v => v === 'sta', regV = v => v === 'reg' || v === 'regs' || v === 'regt';
const FLOOR = THR_FT * FTK + 0.0008;
function setShadow(sm, x, y, z, trk, len, on) { const agl = y - hAt(x, z), o = 0.42 * (1 - sstep(0.12, 0.9, agl)); sm.visible = on && o > 0.01; if (!sm.visible) return; const t = Math.max(0, agl) / SUN.y, sx = x - SUN.x * t, sz = z - SUN.z * t; sm.position.set(sx, (agl < 0.02 ? FLOOR : hAt(sx, sz)) + 0.0025, sz); sm.rotation.y = headRot(trk); sm.scale.setScalar(len * 1.08); sm.material.opacity = o; }
// dt < 0: Fahrwerk und Klappen springen auf den Sollwert
function placeAc(dt) {
  const a = S.ac; if (!a) return; const k = OWN.scale.x, ap = S.scn === 'app' && !S.reg, d = ap ? a.u / NMK : 99, gT = d < 5.2 ? 1 : 0, fT = ap ? clamp((11 - d) / 6.5, 0.33, 1) : 0;
  if (dt < 0) { gearN = gT; flapN = fT; } else { gearN += clamp(gT - gearN, -dt / 9, dt / 9); flapN += clamp(fT - flapN, -dt / 15, dt / 15); }
  const pk = Math.round(gearN * 40) + '|' + Math.round(flapN * 30); if (pk !== pose0) { pose0 = pk; A3.pose({ gear: Math.round(gearN * 40) / 40, conf: Math.round(flapN * 30) / 10 }); }
  OWN.visible = !inCab(S.view) && !S.reg; OWN.position.set(a.x, Math.max(Y(a.ft) + TYPES.a321.gh, FLOOR + TYPES.a321.gh * k), a.z); OWN.rotation.set(a.bank * DEG, headRot(a.trk), a.pitch * DEG);
  setShadow(OWNSH, a.x, Y(a.ft), a.z, a.trk, TYPES.a321.len * k, OWN.visible);
  OTH.forEach((g, i) => { g.visible = S.crowd && !S.reg && !inCab(S.view); if (!g.visible) return; const p = othPos(i), o = OTHERS[i]; g.position.copy(p); g.rotation.set(0, headRot(o.a + o.v * S.clk * (S.slow ? 0 : 0.35) + (o.v > 0 ? 90 : -90)), 0.03); g.scale.setScalar(clamp(camera.position.distanceTo(p) * PX.k * 46 / TYPES.a321.len, 1, 40)); });
}
// Von weitem grösser gezeichnet, am Boden und aus der Nähe in echter Grösse
function scaleAc() { const px = S.view === 'chase' ? 170 : 62, m = inCab(S.view) || S.view === 'chase' || near(S.view) ? 1 : clamp(camera.position.distanceTo(OWN.position) * PX.k * px / TYPES.a321.len, 1, 40), low = sstep(0, 0.2, Y(S.ac.ft - THR_FT)); OWN.scale.setScalar(lerp(Math.min(m, 3), m, low)); }
const TRAILM = tubes(3); TRAILM.renderOrder = 7; scene.add(TRAILM);
let trK = '';
function drawTrail() {
  const n = isFlight() ? Math.floor(S.t) : -1, k = S.scn + n + S.ft; if (k === trK) return; trK = k; const p = []; for (let i = Math.max(0, n - 170); i <= n; i += 2) { const q = pos(S.scn, i, S); p.push(V(q.x, Y(q.ft) + 0.004, q.z)); }
  tubeGeo(p.length > 1 ? [{ p, c: '#d6246e', a: 0.05, a1: 0.95 }] : [], TRAILM.geometry);
}
