// Dinge im Bild: Satelliten, Bahnen, Flugzeug, Horizont und Maskenwinkel, Bodenstationen, Entfernungskugeln, Ionosphäre, GBAS, Signale.

/* ---------- Satelliten (gross gezeichnet, auf dem Bildschirm immer gleich gross) ---------- */
const NS = SATS.length;
// Massstab des Symbols: Spannweite der Segel 10 Einheiten
const satBody = new T.InstancedMesh(new T.BoxGeometry(2.3, 2.6, 2.3), new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0x333333 }), NS);
const satPanel = new T.InstancedMesh((() => { const a = new T.BoxGeometry(3.6, 2.3, 0.12), b = a.clone(); a.translate(3.2, 0, 0); b.translate(-3.2, 0, 0);
  const g = new T.BufferGeometry(), pa = a.attributes.position.array, pb = b.attributes.position.array, na = a.attributes.normal.array, nb = b.attributes.normal.array, ia = a.index.array, n = pa.length / 3;
  g.setAttribute('position', new T.BufferAttribute(Float32Array.from([...pa, ...pb]), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from([...na, ...nb]), 3));
  g.setIndex([...ia, ...b.index.array.map(i => i + n)]); return g; })(), new T.MeshLambertMaterial({ color: 0x2b55b8, emissive: 0x10265c }), NS);
const satBoom = new T.InstancedMesh(new T.BoxGeometry(2.8, 0.22, 0.22), new T.MeshBasicMaterial({ color: 0x9aa7b8 }), NS);
[satBody, satPanel, satBoom].forEach(m => { m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; scene.add(m); });
const _m4 = new T.Matrix4(), _x = new T.Vector3(), _y = new T.Vector3(), _z = new T.Vector3(), _q = new T.Vector3();
const ZERO = new T.Matrix4().makeScale(0, 0, 0);
function satColors() { SATS.forEach(s => satBody.setColorAt(s.idx, _col.set(colOf(s)))); if (satBody.instanceColor) satBody.instanceColor.needsUpdate = true; }
satColors();
let satPx = 26;
function placeSats() { // Rumpf zeigt zur Erde, Sonnensegel drehen sich zur Sonne (Gierlenkung wie bei GPS)
  for (const s of SATS) {
    if (!S.sys[s.sys]) { satBody.setMatrixAt(s.idx, ZERO); satPanel.setMatrixAt(s.idx, ZERO); satBoom.setMatrixAt(s.idx, ZERO); continue; }
    const sc = satPx * PX.k * camera.position.distanceTo(s.p) / 10;
    _y.copy(s.p).normalize(); _x.crossVectors(_y, sunDir);
    if (_x.lengthSq() < 1e-6) _x.crossVectors(_y, _q.set(0, 1, 0.01));
    _x.normalize(); _z.crossVectors(_x, _y);
    _m4.makeBasis(_x.clone().multiplyScalar(sc), _y.clone().multiplyScalar(sc), _z.clone().multiplyScalar(sc)).setPosition(s.p); satBody.setMatrixAt(s.idx, _m4); satBoom.setMatrixAt(s.idx, _m4);
    _z.copy(sunDir).addScaledVector(_x, -sunDir.dot(_x)).normalize(); _y.crossVectors(_z, _x);
    _m4.makeBasis(_x.clone().multiplyScalar(sc), _y.clone().multiplyScalar(sc), _z.clone().multiplyScalar(sc)).setPosition(s.p); satPanel.setMatrixAt(s.idx, _m4);
  }
  satBody.instanceMatrix.needsUpdate = true; satPanel.instanceMatrix.needsUpdate = true; satBoom.instanceMatrix.needsUpdate = true;
}
// Ringe um gewählte und fehlerhafte Satelliten
function hiRing(c) { const m = new T.Mesh(new T.RingGeometry(0.78, 1, 48), new T.MeshBasicMaterial({ color: c, transparent: true, depthTest: false, depthWrite: false })); m.renderOrder = 9; m.visible = false; scene.add(m); return m; }
const selRing = hiRing(0xffffff), badRing = hiRing(0xe0364b);
function placeRing(m, p, px) { m.position.copy(p); m.quaternion.copy(camera.quaternion); m.scale.setScalar(px * PX.k * camera.position.distanceTo(p)); }

/* ---------- Bahnen ---------- */
// In einem Kreis im raumfesten System gezeichnet; die Gruppe dreht mit -Sternzeit, so passen sie zur erdfesten Erde.
const orbG = new T.Group(); scene.add(orbG);
const PLANES = [];
SATS.forEach(s => { if (s.geo === undefined && !PLANES.some(p => p.sys === s.sys && p.pl === s.pl)) PLANES.push({ sys: s.sys, pl: s.pl, om: s.om, inc: s.inc, a: s.a, s }); });
function planePts(p, n) { return [...Array(n)].map((_, k) => eciPos(Object.assign({}, p.s, { u0: k / n * 2 * Math.PI, n: 0 }), 0, new T.Vector3())); }
const ORB = {};
['gps', 'gal', 'glo', 'bds'].forEach(k => { ORB[k] = tubes(2); orbG.add(ORB[k]); });
const geoRing = tubes(1.6); scene.add(geoRing);
function buildOrbits() {
  ['gps', 'gal', 'glo', 'bds'].forEach(k => tubeGeo(PLANES.filter(p => p.sys === k).map(p => ({ p: planePts(p, 240), c: colOf(p.s), a: TH.orbitA, closed: true })), ORB[k].geometry));
  tubeGeo([{ p: circle(new T.Vector3(), new T.Vector3(1, 0, 0), new T.Vector3(0, 0, 1), R_GEO, 240), c: '#8b7fd0', a: TH.orbitA * 0.8, closed: true, dash: 120 }], geoRing.geometry);
}
// Punkt oben auf einer Bahn (Argument der Breite 90°), erdfest, für die Beschriftung
function planeTop(p, th) { return rotY(eciPos(Object.assign({}, p.s, { u0: Math.PI / 2, n: 0 }), 0, new T.Vector3()), -th); }

/* ---------- Flugzeug mit Empfänger ---------- */
function flat(pts, depth) { const sh = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y))); return new T.ExtrudeGeometry(sh, { depth, bevelEnabled: false }); }
const plane = (() => {
  const g = new T.Group(), w = new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0x3a4250 }), acc = new T.MeshLambertMaterial({ color: 0xd6246e, emissive: 0x52102c }), grey = new T.MeshLambertMaterial({ color: 0x9aa7b8, emissive: 0x2a313c });
  const fus = new T.Mesh(new T.CylinderGeometry(0.52, 0.52, 6.4, 18), w); fus.rotation.z = Math.PI / 2; g.add(fus);
  const nose = new T.Mesh(new T.SphereGeometry(0.52, 18, 12), w); nose.scale.set(2.3, 1, 1); nose.position.x = 3.2; g.add(nose);
  const tail = new T.Mesh(new T.ConeGeometry(0.52, 2.0, 18), w); tail.rotation.z = Math.PI / 2; tail.position.x = -4.2; g.add(tail);
  const wing = new T.Mesh(flat([[1.1, 0], [-1.2, 4.8], [-2.0, 4.8], [-1.3, 0], [-2.0, -4.8], [-1.2, -4.8]], 0.14), w); wing.rotation.x = -Math.PI / 2; wing.position.y = -0.22; g.add(wing);
  const hs = new T.Mesh(flat([[-3.4, 0], [-4.4, 1.9], [-4.9, 1.9], [-4.6, 0], [-4.9, -1.9], [-4.4, -1.9]], 0.1), w); hs.rotation.x = -Math.PI / 2; hs.position.y = 0.05; g.add(hs);
  const fin = new T.Mesh(flat([[-3.0, 0.3], [-4.5, 2.3], [-5.1, 2.3], [-4.8, 0.3]], 0.12), acc); fin.position.z = -0.06; g.add(fin);
  [-1.75, 1.75].forEach(z => { const e = new T.Mesh(new T.CylinderGeometry(0.3, 0.27, 1.3, 14), grey); e.rotation.z = Math.PI / 2; e.position.set(0.4, -0.5, z); g.add(e); });
  const ant = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.12, 14), acc); ant.position.set(0.6, 0.56, 0); g.add(ant); // GNSS-Antenne oben auf dem Rumpf
  return g;
})();
scene.add(plane);
const HDG = 240 * DEG;
(() => { const nose = new T.Vector3().addScaledVector(NORTH, Math.cos(HDG)).addScaledVector(EAST, Math.sin(HDG)), right = new T.Vector3().crossVectors(nose, UP);
  plane.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(nose, UP, right)); plane.position.copy(R0); })();
let planePx = 36;
function placePlane() { plane.scale.setScalar(planePx * PX.k * camera.position.distanceTo(R0) / 10); }

/* ---------- Horizont und Maskenwinkel am Flugzeug ---------- */
const HOR_R = 3.2;
const horG = new T.Group(); scene.add(horG);
const horDisc = new T.Mesh(new T.CircleGeometry(HOR_R, 96), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false }));
horDisc.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), UP); horDisc.position.copy(R0); horG.add(horDisc);
const horEdge = tubes(1.6); horG.add(horEdge);
tubeGeo([{ p: circle(R0, EAST, NORTH, HOR_R, 160), c: '#8c9cab', a: 0.9, closed: true }], horEdge.geometry);
const maskCone = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0xe08a00, transparent: true, opacity: 0.07, side: T.DoubleSide, depthWrite: false })); horG.add(maskCone);
const maskEdge = tubes(2); horG.add(maskEdge);
function buildMask() {
  const n = 96, p = new Float32Array((n + 2) * 3); p.set([R0.x, R0.y, R0.z], 0);
  const ring = [];
  for (let k = 0; k <= n; k++) { const v = R0.clone().addScaledVector(dirAE(k / n * 360, S.mask), HOR_R); p.set([v.x, v.y, v.z], (k + 1) * 3); if (k < n) ring.push(v); }
  const idx = []; for (let k = 1; k <= n; k++) idx.push(0, k, k + 1);
  const g = maskCone.geometry; g.dispose(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setIndex(idx); g.computeBoundingSphere();
  tubeGeo([{ p: ring, c: '#e08a00', a: 0.95, closed: true, dash: 60 }], maskEdge.geometry);
}

/* ---------- Bodenstationen ---------- */
const STATIONS = [
  { g: 'ctrl', n: 'Master control station', s: 'Schriever, Colorado', lat: 38.80, lon: -104.53, c: '#d6246e', big: 1 },
  { g: 'ctrl', n: 'Alternate master control station', s: 'Vandenberg, California', lat: 34.74, lon: -120.57, c: '#d6246e' },
  { g: 'ctrl', n: 'Ground antenna, monitor station', s: 'Cape Canaveral', lat: 28.49, lon: -80.58, c: '#f08c1a' },
  { g: 'ctrl', n: 'Ground antenna, monitor station', s: 'Ascension Island', lat: -7.95, lon: -14.41, c: '#f08c1a' },
  { g: 'ctrl', n: 'Ground antenna, monitor station', s: 'Diego Garcia', lat: -7.27, lon: 72.37, c: '#f08c1a' },
  { g: 'ctrl', n: 'Ground antenna, monitor station', s: 'Kwajalein', lat: 8.72, lon: 167.73, c: '#f08c1a' },
  { g: 'ctrl', n: 'Monitor station', s: 'Hawaii', lat: 21.56, lon: -158.24, c: '#0fa37f' },
  { g: 'mcc', n: 'Mission control centre', s: 'Torrejón, Spain', lat: 40.48, lon: -3.45, c: '#7c5cf0', big: 1 },
  { g: 'mcc', n: 'Mission control centre', s: 'Fucino, Italy', lat: 41.98, lon: 13.60, c: '#7c5cf0', big: 1 },
];
// EGNOS-Referenzstationen (RIMS): ungefähre Orte, nur zur Veranschaulichung
const RIMS = [[64.1, -21.9], [69.7, 18.9], [60.7, 17.1], [55.9, -4.3], [51.9, -8.5], [50.9, -1.3], [48.9, 2.4], [43.6, 1.4], [52.5, 13.4], [52.2, 21.0],
  [38.7, -9.1], [42.9, -8.5], [36.7, -4.4], [39.6, 2.7], [28.1, -15.4], [37.5, 15.1], [37.9, 23.7], [42.7, 23.3], [34.9, 33.6], [30.4, -9.6], [33.9, 10.8], [31.2, 29.9], [47.5, 19.0], [59.4, 24.7]];
STATIONS.forEach(st => { st.p = llh(st.lat, st.lon, RE); });
const stMat = c => new T.MeshLambertMaterial({ color: c, emissive: new T.Color(c).multiplyScalar(0.35) });
const pinGeo = (() => { const g = new T.CylinderGeometry(0.16, 0.16, 1.4, 10); g.translate(0, 0.7, 0); return g; })(), headGeo = new T.SphereGeometry(0.42, 16, 12);
const stG = new T.Group(); scene.add(stG);
function pin(p, c, s) { const m = new T.Group(); m.add(new T.Mesh(pinGeo, stMat(c))); const h = new T.Mesh(headGeo, stMat(c)); h.position.y = 1.5; m.add(h); m.position.copy(p); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p.clone().normalize()); m.userData.s = s || 1; stG.add(m); return m; }
STATIONS.forEach(st => { st.m = pin(st.p, st.c, st.big ? 1.25 : 1); });
const rimsPins = RIMS.map(([la, lo]) => { const p = llh(la, lo, RE); return { p, m: pin(p, '#9b8af0', 0.7) }; });
let stPx = 7;
function placeStations() { stG.children.forEach(m => m.scale.setScalar(stPx * m.userData.s * PX.k * camera.position.distanceTo(m.position))); }
const sbasLines = tubes(1.6); scene.add(sbasLines);
const ctrlLines = tubes(2); scene.add(ctrlLines);

/* ---------- Entfernungskugeln (Ausschnitte nahe am Flugzeug) ---------- */
const CAPC = ['#2f6fe4', '#0fa37f', '#f08c1a', '#d6246e'];
const capG = new T.Group(); scene.add(capG);
const capMesh = CAPC.map(c => { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false })); capG.add(m); return m; });
const capEdge = tubes(2.4); capG.add(capEdge);
const capRays = tubes(1.6); capG.add(capRays);
const fixDot = new T.Mesh(new T.SphereGeometry(1, 20, 14), new T.MeshBasicMaterial({ color: 0xe0364b, depthTest: false, transparent: true })); fixDot.renderOrder = 10; capG.add(fixDot);
const fixLine = tubes(2.2, { depthTest: false }); fixLine.renderOrder = 10; capG.add(fixLine);
let capTheta = 0;
function capGeo(th) { capMesh.forEach(m => { m.geometry.dispose(); m.geometry = new T.SphereGeometry(1, 72, 10, 0, 2 * Math.PI, 0, th); }); capTheta = th; }

/* ---------- Ionosphäre ---------- */
const IONO = [RE + 0.05, RE + 1.0];
const ionoU = { uC: { value: new T.Color('#9b5cf6') }, uK: { value: 1 } };
const iono = new T.Mesh(new T.SphereGeometry(IONO[1], 128, 64), new T.ShaderMaterial({ uniforms: ionoU, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: ATM_VS,
  fragmentShader: 'uniform vec3 uC; uniform float uK; varying vec3 vN; varying vec3 vV; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(uC, (0.02 + pow(f, 4.0) * 0.26) * uK); }' }));
iono.visible = false; scene.add(iono);
const ionoLines = tubes(6.5); scene.add(ionoLines);

/* ---------- GBAS am Flughafen Zürich: Abdeckung etwa 23 NM ---------- */
const APT = llh(47.4647, 8.5492, RE), GB_R = 23 * 1.852 / 1000;
const gbasG = new T.Group(); gbasG.visible = false; scene.add(gbasG);
const gbasDome = new T.Mesh(new T.SphereGeometry(GB_R, 48, 16, 0, 2 * Math.PI, 0, Math.PI / 2), new T.MeshBasicMaterial({ color: 0x0fa37f, transparent: true, opacity: 0.38, side: T.DoubleSide, depthWrite: false }));
gbasDome.position.copy(APT); gbasDome.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), UP); gbasDome.scale.set(1, 0.3, 1); gbasG.add(gbasDome);
const gbasEdge = tubes(3.2); gbasG.add(gbasEdge);
tubeGeo([{ p: circle(APT, EAST, NORTH, GB_R, 72), c: '#0fa37f', a: 1, closed: true }], gbasEdge.geometry);

/* ---------- Linien zum Flugzeug und Signale ---------- */
const sigLines = tubes(2); scene.add(sigLines);
const PULSE_N = 3, pulseMax = NS * PULSE_N;
const pulseGeo = new T.BufferGeometry();
pulseGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(pulseMax * 3), 3).setUsage(T.DynamicDrawUsage));
pulseGeo.setAttribute('color', new T.BufferAttribute(new Float32Array(pulseMax * 3), 3).setUsage(T.DynamicDrawUsage));
const pulses = new T.Points(pulseGeo, dotMat(7)); pulses.frustumCulled = false; scene.add(pulses);
