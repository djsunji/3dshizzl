/* PC-12, Teil 05: Renderer, Szene, Kamera, Geometrie-Helfer, Materialien, Teileverzeichnis, Leitungen und Strömung */
const T = window.THREE, $ = id => document.getElementById(id);
const TESTMODE = !!window.__TEST;
const REDUCED = matchMedia('(prefers-reduced-motion:reduce)').matches, TOUCH = matchMedia('(pointer:coarse)').matches;
const stage = $('stage'), cv = $('cv');
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { $('err').style.display = 'flex'; $('load').style.display = 'none'; throw e; }
const DPR = Math.min(window.devicePixelRatio || 1, 2);
renderer.setPixelRatio(DPR);
renderer.outputEncoding = T.sRGBEncoding;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.localClippingEnabled = true;
renderer.setClearColor(0x000000, 0);

const scene = new T.Scene();
const camera = new T.PerspectiveCamera(32, 1, 0.05, 1300);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.09;
controls.minDistance = 0.1; controls.maxDistance = 95; controls.zoomSpeed = 0.9; controls.rotateSpeed = 0.8;
/* Koordinaten: x nach vorn, y nach oben (0 = Boden unter den Rädern), z nach rechts, in Metern. d = Abstand von der Spitze der Propellerhaube nach hinten: x = NX - d. */
const V3 = (x, y, z) => new T.Vector3(x, y, z);
const NX = 6.4, X = d => NX - d;
const GROUND = 0;
/* Flügel: Fläche 25,81 m², Spannweite 16,28 m mit Winglets, rund 6° V-Form (am Boden, aus dem Seitenfoto). w = Weg entlang der Spannweite, d-Werte der Kanten */
const WING = { w0: 0.7, wk: 7.28, le: w => 4.86 + 0.055 * w, te: w => 7.06 - 0.095 * w, y: z => 1.02 + 0.104 * z, flap: [0.86, 5.02], ail: [5.07, 7.2], hc: 0.74 };
const CG = V3(X(5.5), 1.62, 0), MAINW = V3(X(6.22), 0, 0), NOSEW = V3(X(2.74), 0, 0), AXIS = 1.65;                       // Schwerpunkt, Hauptrad, Bugrad, Höhe der Propellerwelle
const SHAPE = { body: [[6.3, 0], [5.7, 0.3], [4.6, 0.52], [3.2, 0.74], [2.2, 0.84], [-2.4, 0.84], [-4.4, 0.5], [-6.6, 0.1]], wing: [[1.5, 0.7], [1.13, 7.4], [0.3, 8.14], [-0.1, 8.14], [-0.02, 7.4], [-0.6, 0.7]], tail: [[-6.65, 0], [-7.05, 2.6], [-7.75, 2.6], [-7.85, 0]] };

/* Umgebung für Reflexe im Lack und im Metall: Himmel mit Sonne und Wolkenfeldern über dunklem Boden. Nach einem verlorenen Grafikkontext (Handy im Hintergrund) wird sie neu erzeugt. */
function makeEnv() {
  const es = new T.Scene();
  const sky = new T.Mesh(new T.SphereGeometry(40, 48, 24), new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true }));
  const p = sky.geometry.attributes.position, col = new Float32Array(p.count * 3), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const top = [0.20, 0.36, 0.78], mid = [0.42, 0.62, 1.0], hor = [1.05, 1.10, 1.16], gnd = [0.30, 0.31, 0.31], low = [0.16, 0.17, 0.17];
  for (let i = 0; i < p.count; i++) {
    const h = p.getY(i) / 40, t = Math.max(0, Math.min(1, h));
    const c = h >= 0.25 ? mix(mid, top, (t - 0.25) / 0.75) : h >= 0 ? mix(hor, mid, Math.pow(t / 0.25, 0.7)) : h > -0.06 ? mix(hor, gnd, -h / 0.06) : mix(gnd, low, Math.min(1, (-h - 0.06) / 0.6));
    col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
  }
  sky.geometry.setAttribute('color', new T.BufferAttribute(col, 3)); es.add(sky);
  const pane = (x, y, z, w, h, i, tint) => {
    const t = tint || [1, 1, 1], m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i * t[0], i * t[1], i * t[2]), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m);
  };
  pane(18, 27, 15, 7, 7, 16, [1, .96, .88]);                                       // Sonne, in der Richtung des Sonnenlichts
  pane(-20, 14, 16, 16, 5, 2.2); pane(22, 12, -18, 18, 5, 2.0); pane(-6, 16, -28, 20, 5, 1.8); pane(4, 30, -6, 12, 8, 1.5);          // Wolkenfelder
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(es, 0.03).texture;
  pm.dispose();
}
makeEnv();
cv.addEventListener('webglcontextrestored', () => { makeEnv(); dirty = true; });
scene.add(new T.HemisphereLight(0xdcebf8, 0x27313c, 0.5));
const sun = new T.DirectionalLight(0xfff6ea, 0.95); sun.position.set(6, 9, 5); scene.add(sun);
const rim = new T.DirectionalLight(0x9cc8ff, 0.38); rim.position.set(-7, 4, -8); scene.add(rim);

const root = new T.Group(); scene.add(root);
const V = V3;
const toWorld = v => v.applyMatrix4(root.matrixWorld);                // Punkt aus dem Rumpfsystem in die Szene

/* ---------- Materialien ---------- */
/* Farben sind als sRGB gemeint; three.js r128 rechnet intern linear, deshalb hier umrechnen */
const lin = c => new T.Color(c).convertSRGBToLinear();
function M(c, o) { return new T.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: 0.6, metalness: 0 }, o || {})); }
const SYS = { fuel: '#3b8cf0', oil: '#d99a2b', air: '#63c8f2', hot: '#ff8a3c', exh: '#e0603a', elec: '#f4c838', bleed: '#ff9d5c', ice: '#8fe3ff', ctl: '#e9eef3', drive: '#3fcf9a', fire: '#ff5a4a', warn: '#ff5a4a', oxy: '#6fd08c', cabin: '#7fd6c2' };
const COL = { white: 0xf1f2f2, navy: 0x14284a, red: 0xc8202c, silver: 0xa9b1ba, black: 0x101316 };
/* Flugzeuglack: Farbschicht mit Klarlack darüber */
const paint = c => new T.MeshPhysicalMaterial({ color: lin(c), roughness: 0.4, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.1, side: T.DoubleSide, envMapIntensity: 0.75 });
const MAT = {
  skin: paint(COL.white), navy: paint(COL.navy), skinC: paint(COL.white), navyC: paint(COL.navy), white: M(COL.white, { roughness: 0.4, side: T.DoubleSide, envMapIntensity: 0.45 }), black: M(COL.black, { roughness: 0.42, metalness: 0.15, side: T.DoubleSide }),
  boot: M(0x17191b, { roughness: 0.55, metalness: 0, side: T.DoubleSide, envMapIntensity: 0.55 }), polish: M(0xdde0e2, { roughness: 0.09, metalness: 1, envMapIntensity: 1.15, side: T.DoubleSide }),
  glass: M(0x20303a, { roughness: 0.03, metalness: 0.35, transparent: true, opacity: 0.44, side: T.DoubleSide, depthWrite: false, envMapIntensity: 2.1 }),
  liner: M(0x8f959a, { roughness: 0.85, side: T.DoubleSide }), linerD: M(0x43484e, { roughness: 0.9, side: T.DoubleSide }),
  alu: M(0xc9ced4, { roughness: 0.34, metalness: 0.92 }), steel: M(0x9da6b0, { roughness: 0.28, metalness: 1 }), chrome: M(0xe3e7ea, { roughness: 0.1, metalness: 1 }), titan: M(0x8d8a86, { roughness: 0.42, metalness: 0.9 }),
  dark: M(0x343a41, { roughness: 0.5, metalness: 0.65 }), rubber: M(0x1a1b1d, { roughness: 0.93 }), skid: M(0x1b1e22, { roughness: 0.45, metalness: 0.35 }), mesh: M(0x15181b, { roughness: 0.75, metalness: 0.4, side: T.DoubleSide }),
  kase: M(0x8f979f, { roughness: 0.5, metalness: 0.65 }), mag: M(0xa4a893, { roughness: 0.55, metalness: 0.45 }), gear: M(0xb9a26a, { roughness: 0.3, metalness: 0.95 }), gear2: M(0x8fa6bd, { roughness: 0.28, metalness: 0.95 }),
  hot: M(0x9b6a4b, { roughness: 0.45, metalness: 0.85, side: T.DoubleSide }), hotD: M(0x5d4a40, { roughness: 0.6, metalness: 0.75, side: T.DoubleSide }), soot: M(0x1d1b1a, { roughness: 0.7, metalness: 0.4, side: T.DoubleSide }), cold: M(0x9fc0d8, { roughness: 0.3, metalness: 0.95 }), turb: M(0xc58a55, { roughness: 0.35, metalness: 0.95 }), turb2: M(0xd8b36a, { roughness: 0.35, metalness: 0.95 }),
  nozI: M(0x7d7468, { roughness: 0.7, metalness: 0.4, side: T.DoubleSide }), nozO: M(0x5d5a57, { roughness: 0.42, metalness: 0.85, side: T.DoubleSide }), nozS: M(0x45413e, { roughness: 0.5, metalness: 0.8, side: T.DoubleSide }), duct: M(0x8d949b, { roughness: 0.45, metalness: 0.35, side: T.DoubleSide, envMapIntensity: 0.4 }), missile: M(0xd4d8da, { roughness: 0.45, metalness: 0.1 }), radarG: M(0xa9b7a0, { roughness: 0.5, metalness: 0.5, side: T.DoubleSide }),
  redS: M(0xd6362c, { roughness: 0.45, metalness: 0.2 }), yel: M(0xf0c020, { roughness: 0.55 }), orange: M(0xf07a1e, { roughness: 0.5 }),
  seat: M(0x2b3038, { roughness: 0.92 }), seatB: M(0x323c4c, { roughness: 0.9 }), belt: M(0x3a4048, { roughness: 0.8 }), floor: M(0x50555b, { roughness: 0.92, side: T.DoubleSide }), panel: M(0x1a1d21, { roughness: 0.75 }), panel2: M(0x2a2e33, { roughness: 0.7 }),
  tank: M(0x9cc4f0, { roughness: 0.4, metalness: 0.1, transparent: true, opacity: 0.15, depthWrite: false, side: T.DoubleSide }), tank2: M(0x7fd8e6, { roughness: 0.4, metalness: 0.1, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide }), liq: M(0x2f7fe6, { roughness: 0.2, transparent: true, opacity: 0.72, side: T.DoubleSide }),
  bay: M(0x3a4047, { roughness: 0.75, metalness: 0.3, side: T.DoubleSide })
};
Object.keys(SYS).forEach(k => { MAT['s_' + k] = M(SYS[k], { roughness: 0.5, metalness: 0.1, envMapIntensity: 0.5 }); });
const SKINS = [MAT.skin, MAT.navy];                 // 10-zelle.js ergänzt die bemalten Flächen
function ghostOf(m) {
  if (!m.userData.gh) { const g = m.clone(); g.transparent = true; g.opacity = 0.1; g.depthWrite = false; g.side = T.DoubleSide; g.clippingPlanes = null; g.userData = { isGhost: true }; m.userData.gh = g; }
  return m.userData.gh;
}
/* Schnitt durch das Triebwerk: senkrechte Ebene durch die Welle, die linke Hälfte der Gehäuse fällt weg.
   Die Ebene gilt im Rumpfsystem und wird mit dem Flugzeug mitbewegt (moveCuts). Schnittflächen = Rückseiten in fester Farbe. */
const ENG = { z: 0, y: AXIS }, EX0 = X(0.72);                                                          // Wellenmitte und vorderes Ende des Triebwerks (Propellerflansch)
const cutL = new T.Plane(V(0, 0, 1), 1e3), CUT0 = new T.Plane(V(0, 0, 1), 0);
let cutOn = false;
function moveCuts() { if (cutOn) cutL.copy(CUT0).applyMatrix4(root.matrixWorld); else cutL.constant = 1e3; }
const CAP = new T.MeshBasicMaterial({ color: lin(0xc4472f), side: T.BackSide, clippingPlanes: [cutL] }), capMeshes = [];
const CUTM = {};
function cutMat(m) { const k = m.uuid; if (!CUTM[k]) { const c = m.clone(); c.clippingPlanes = [cutL]; c.userData = { cut: true }; CUTM[k] = c; } return CUTM[k]; }
function withCap(m) { const c = new T.Mesh(m.geometry, CAP); c.visible = false; c.userData.cap = true; c.raycast = function () {}; m.add(c); capMeshes.push(c); return m; }

/* ---------- Teileverzeichnis ---------- */
const GROUPS = [
  { id: 'airframe', n: 'Airframe', c: '#aeb8c0' }, { id: 'ctl', n: 'Flight control surfaces', c: '#dfe6ee' }, { id: 'prop', n: 'Propeller', c: '#8fa6bd' }, { id: 'engine', n: 'Engine PT6E', c: SYS.hot }, { id: 'gear', n: 'Landing gear', c: '#8d97a3' }, { id: 'cockpit', n: 'Cockpit', c: '#7f93ab' }, { id: 'cabin', n: 'Cabin', c: '#c9a86a' },
  { id: 'fuel', n: 'Fuel system', c: SYS.fuel }, { id: 'elec', n: 'Electrics and lights', c: SYS.elec }, { id: 'ice', n: 'Ice protection and probes', c: SYS.ice }, { id: 'air', n: 'Cabin air and oxygen', c: SYS.cabin }, { id: 'lines', n: 'Control cables', c: SYS.ctl }
];
const parts = [], byId = {};
/* Ein Teil ist eine Gruppe im Modell. o: parent (Gruppe, in der es hängt), ex (Versatz in der Explosionsansicht) */
function part(id, grp, o) {
  const g = new T.Group(); g.name = id;
  const p = Object.assign({ id: id, grp: grp, g: g, on: true, ghost: false, only: null, ex: null, parent: root }, o || {});
  g.userData.part = p; parts.push(p); byId[id] = p; p.parent.add(g); return p;
}
function partOf(o) { while (o) { if (o.userData && o.userData.part) return o.userData.part; o = o.parent; } return null; }

/* ---------- Geometrie ---------- */
function mesh(geo, mat, x, y, z) { const m = new T.Mesh(geo, mat); if (x !== undefined) m.position.set(x, y, z); return m; }
function box(w, h, d, mat, x, y, z) { return mesh(new T.BoxGeometry(w, h, d), mat, x, y, z); }
function ball(r, mat, x, y, z, seg) { return mesh(new T.SphereGeometry(r, seg || 14, (seg || 14) * 0.7 | 0), mat, x, y, z); }
const _Y = V(0, 1, 0);
/* Stab oder Kegelstumpf von a nach b */
function rod(a, b, r, mat, seg, r2, open) {
  const d = b.clone().sub(a), len = d.length(), m = new T.Mesh(new T.CylinderGeometry(r2 == null ? r : r2, r, len, seg || 12, 1, !!open), mat);
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(_Y, d.normalize()); return m;
}
/* Rotationskörper aus einem Linienzug [Radius, Achslage]. Geschlossener Zug: Flächen zeigen nach aussen. axis 'x', 'y' oder 'z'. */
function revolve(prof, o) {
  o = o || {};
  let P = prof.map(p => [Math.max(p[0], 0), p[1]]);
  const open = !!o.open;
  if (!open) { let A = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; A += a[0] * b[1] - b[0] * a[1]; } if (A < 0) P.reverse(); }
  const n = P.length, ne = open ? n - 1 : n, seg = o.seg || 32, cc = Math.cos((o.crease == null ? 35 : o.crease) * D2R), en = [];
  for (let i = 0; i < ne; i++) { const a = P[i], b = P[(i + 1) % n], dr = b[0] - a[0], da = b[1] - a[1], l = Math.hypot(dr, da) || 1; en.push([da / l, -dr / l]); }
  const pos = [], nor = [], idx = [], mix = (a, b) => { const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  let vc = 0;
  for (let i = 0; i < ne; i++) {
    const a = P[i], b = P[(i + 1) % n]; if (a[0] < 1e-7 && b[0] < 1e-7) continue;
    const e = en[i], ep = (open && i === 0) ? e : en[(i + ne - 1) % ne], ex = (open && i === ne - 1) ? e : en[(i + 1) % ne];
    const ns = (ep[0] * e[0] + ep[1] * e[1] > cc) ? mix(ep, e) : e, nx = (ex[0] * e[0] + ex[1] * e[1] > cc) ? mix(ex, e) : e;
    for (let j = 0; j <= seg; j++) {
      const u = j / seg * TAU, c = Math.cos(u), s = Math.sin(u);
      pos.push(a[0] * c, a[1], a[0] * s, b[0] * c, b[1], b[0] * s); nor.push(ns[0] * c, ns[1], ns[0] * s, nx[0] * c, nx[1], nx[0] * s);
    }
    for (let j = 0; j < seg; j++) { const k = vc + j * 2; idx.push(k, k + 1, k + 3, k, k + 3, k + 2); }
    vc += (seg + 1) * 2;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  if (o.flip) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } const na = g.attributes.normal.array; for (let i = 0; i < na.length; i++) na[i] = -na[i]; }
  if (o.axis === 'x') g.rotateZ(-PI / 2); else if (o.axis === 'z') g.rotateX(PI / 2);
  return g;
}
/* Hülle über Ringe aus Punkten (alle gleich lang). o: open (Ring nicht schliessen), capA, capB (Deckel), mats (Funktion (i, j) -> Materialnummer), solid (Flächen nach aussen drehen),
   uvf (Funktion Punkt -> [u, v] für eine Textur, die von der Seite aufgelegt wird) */
function loft(rings, o) {
  o = o || {};
  const n = rings.length, m = rings[0].length, closed = !o.open, pos = [], uv = [];
  const UV = (p, a, b) => { if (o.uvf) { const q = o.uvf(p); uv.push(q[0], q[1]); } else uv.push(a, b); };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const p = rings[i][j]; pos.push(p.x, p.y, p.z); UV(p, i / (n - 1), j / m); }
  const buckets = {}, add = (k, a, b, c) => { (buckets[k] || (buckets[k] = [])).push(a, b, c); };
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < (closed ? m : m - 1); j++) {
    const a = i * m + j, b = i * m + (j + 1) % m, c = (i + 1) * m + (j + 1) % m, d = (i + 1) * m + j, k = o.mats ? o.mats(i, j) : 0;
    if (k < 0) continue;
    add(k, a, b, c); add(k, a, c, d);
  }
  const cap = (i, k, rev) => {
    const c = V(0, 0, 0); rings[i].forEach(p => c.add(p)); c.multiplyScalar(1 / m); const ci = pos.length / 3; pos.push(c.x, c.y, c.z); UV(c, 0, 0);
    rings[i].forEach(p => { pos.push(p.x, p.y, p.z); UV(p, 0, 0); });                     // eigene Punkte: harte Kante zum Deckel
    for (let j = 0; j < m; j++) { const a = ci + 1 + j, b = ci + 1 + (j + 1) % m; if (rev) add(k, ci, b, a); else add(k, ci, a, b); }
  };
  if (o.capA != null) cap(0, o.capA === true ? 0 : o.capA, true);
  if (o.capB != null) cap(n - 1, o.capB === true ? 0 : o.capB, false);
  const g = new T.BufferGeometry(), idx = []; let st = 0;
  Object.keys(buckets).sort((a, b) => a - b).forEach(k => { const b = buckets[k]; for (let i = 0; i < b.length; i++) idx.push(b[i]); g.addGroup(st, b.length, +k); st += b.length; });
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  if (o.solid) outward(g);
  g.computeVertexNormals();
  if (Object.keys(buckets).length < 2 && !o.mats) g.clearGroups();
  return g;
}
/* Dreht alle Dreiecke eines geschlossenen Körpers so, dass sie nach aussen zeigen */
function outward(g) {
  const p = g.attributes.position.array, ix = g.index.array; let v = 0;
  for (let i = 0; i < ix.length; i += 3) {
    const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3;
    v += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]);
  }
  if (v < 0) for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; }
  return g;
}
/* Linienzug mit runden Ecken: Punkte, Eckradius, Teilungen je Ecke */
function rline(pts, rad, n) {
  const P = pts.map(p => p.isVector3 ? p : V(p[0], p[1], p[2])), out = [P[0].clone()];
  n = n || 4;
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i - 1], b = P[i], c = P[i + 1], d1 = a.clone().sub(b), d2 = c.clone().sub(b), l1 = d1.length(), l2 = d2.length();
    const r = Math.min(rad == null ? 0.03 : rad, l1 * 0.45, l2 * 0.45);
    if (r < 1e-4 || d1.clone().normalize().dot(d2.clone().normalize()) < -0.999) { out.push(b.clone()); continue; }
    const p1 = b.clone().addScaledVector(d1.normalize(), r), p2 = b.clone().addScaledVector(d2.normalize(), r);
    for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t; out.push(V(u * u * p1.x + 2 * u * t * b.x + t * t * p2.x, u * u * p1.y + 2 * u * t * b.y + t * t * p2.y, u * u * p1.z + 2 * u * t * b.z + t * t * p2.z)); }
  }
  out.push(P[P.length - 1].clone()); return out;
}
/* Rohr entlang eines Linienzugs (Querschnitt wird ohne Verdrehen mitgeführt) */
function sweep(P, r, seg) {
  seg = seg || 6;
  const n = P.length, pos = [], nor = [], idx = [], tan = [];
  for (let i = 0; i < n; i++) tan.push(P[Math.min(i + 1, n - 1)].clone().sub(P[Math.max(i - 1, 0)]).normalize());
  let N = Math.abs(tan[0].y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0); N = N.sub(tan[0].clone().multiplyScalar(N.dot(tan[0]))).normalize();
  for (let i = 0; i < n; i++) {
    if (i > 0) { N = N.sub(tan[i].clone().multiplyScalar(N.dot(tan[i]))); if (N.lengthSq() < 1e-8) N = V(0, 1, 0); N.normalize(); }
    const B = tan[i].clone().cross(N), rr = typeof r === 'function' ? r(i / (n - 1)) : r;
    for (let j = 0; j <= seg; j++) { const a = j / seg * TAU, c = Math.cos(a), s = Math.sin(a), x = N.x * c + B.x * s, y = N.y * c + B.y * s, z = N.z * c + B.z * s; pos.push(P[i].x + x * rr, P[i].y + y * rr, P[i].z + z * rr); nor.push(x, y, z); }
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, a + 1, b + 1, a, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
/* Weg mit Bogenlänge, für die Strömungspunkte */
function mkPath(P) {
  const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1]));
  const len = cum[cum.length - 1];
  return { P: P, cum: cum, len: len, at(u, out) { const s = clamp(u, 0, 1) * len; let lo = 0, hi = cum.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; } const w = cum[hi] - cum[lo]; return out.copy(P[lo]).lerp(P[hi], w > 1e-9 ? (s - cum[lo]) / w : 0); } };
}
/* Strömung: Punkte, die einem Weg folgen. o: col, size, gap (Abstand der Punkte), v (m/s im Bild), on() und rate() */
const FLOWS = [];
function flow(P, o) { const path = mkPath(P); const f = Object.assign({ path: path, v: 0.5, size: 0.011, gap: 0.11, col: '#ffffff', on: null, rate: null, part: null, ph: Math.random() }, o); f.n = Math.max(2, Math.round(path.len / f.gap)); FLOWS.push(f); return f; }
/* Leitung als Teil des Modells: Punkte, Radius, Material; o.rad Eckradius, o.flow Strömung dazu, o.seg */
function pipe(p, pts, r, mat, o) {
  o = o || {};
  const P = rline(pts, o.rad, o.n), m = mesh(sweep(P, r, o.seg || 6), mat); (p.g || p).add(m);
  if (o.flow) flow(o.rev ? P.slice().reverse() : P, Object.assign({ part: p.g ? p : null, size: Math.max(r * 1.55, 0.008) }, o.flow));
  return m;
}
/* Gelenk: Gruppe mit eigener Achse von A nach B. Die Geometrie wird in das Achssystem umgerechnet; pivot.rotation.z dreht um die Achse. */
function hinge(A, B, fwd) {
  const z = B.clone().sub(A).normalize(), x = (fwd || V(1, 0, 0)).clone(); x.sub(z.clone().multiplyScalar(x.dot(z))).normalize(); const y = z.clone().cross(x);
  const mtx = new T.Matrix4().makeBasis(x, y, z).setPosition(A), inv = mtx.clone().invert();
  const g = new T.Group(); g.matrix.copy(mtx); g.matrix.decompose(g.position, g.quaternion, g.scale);
  const pivot = new T.Group(); g.add(pivot);
  return { g: g, pivot: pivot, inv: inv, add(o) { if (o.isBufferGeometry) { o.applyMatrix4(inv); return o; } o.applyMatrix4(inv); pivot.add(o); return o; } };
}
/* Beschriftete Fläche aus einem Canvas */
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }
/* Leuchtpunkt für Lichter, Funken und Flammen */
const glowTex = canvasTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
function glow(col, size) { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: lin(col), transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); s.scale.setScalar(size); s.raycast = function () {}; return s; }

/* Fasst die Körper einer Gruppe zusammen, die dasselbe Material haben und sich nicht einzeln bewegen: weniger Zeichenaufrufe.
   Erfasst nur direkte Kinder ohne eigene Kinder; userData.keep schützt einzelne Körper. */
function fuse(group) {
  const by = new Map();
  group.children.slice().forEach(m => {
    if (!m.isMesh || m.isInstancedMesh || m.children.length || Array.isArray(m.material) || m.userData.keep || m.userData.only || m.userData.cap || !m.visible || m.geometry.groups.length || m.material.map || m.material.alphaMap) return;
    const k = m.material.uuid; if (!by.has(k)) by.set(k, []); by.get(k).push(m);
  });
  by.forEach(list => {
    if (list.length < 2) return;
    const pos = [], nor = [], idx = []; let off = 0; const v = new T.Vector3(), nm = new T.Matrix3();
    list.forEach(m => {
      m.updateMatrix(); const g = m.geometry; if (!g.attributes.normal) g.computeVertexNormals();
      const p = g.attributes.position, n = g.attributes.normal; nm.getNormalMatrix(m.matrix);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrix); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); }
      if (g.index) { const ix = g.index.array; for (let i = 0; i < ix.length; i++) idx.push(ix[i] + off); } else for (let i = 0; i < p.count; i++) idx.push(i + off);
      off += p.count; group.remove(m);
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    const m = new T.Mesh(g, list[0].material); m.renderOrder = list[0].renderOrder; group.add(m);
  });
}
function fuseAll(o) { o.children.slice().forEach(c => { if (c.isGroup) fuseAll(c); }); if (o.isGroup) fuse(o); }
/* Fläche aus einer Funktion P(u, v) mit gerechneten Normalen. o: u0, u1, v0, v1, uv(u, v), out (Vektor oder Funktion p -> Richtung nach aussen) */
function surf(P, nu, nv, o) {
  o = o || {};
  const u0 = o.u0 || 0, u1 = o.u1 == null ? 1 : o.u1, v0 = o.v0 || 0, v1 = o.v1 == null ? 1 : o.v1, pos = [], nor = [], uv = [], idx = [], eu = (u1 - u0) * 2e-3, ev = (v1 - v0) * 2e-3;
  let sg = 0;
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = lerp(u0, u1, i / nu), v = lerp(v0, v1, j / nv), p = P(u, v);
    const du = P(Math.min(u + eu, Math.max(u0, u1)), v).sub(P(Math.max(u - eu, Math.min(u0, u1)), v)), dv = P(u, clamp(v + ev, Math.min(v0, v1), Math.max(v0, v1))).sub(P(u, clamp(v - ev, Math.min(v0, v1), Math.max(v0, v1))));
    const n = du.cross(dv); if (n.lengthSq() < 1e-20) n.copy(typeof o.out === 'function' ? o.out(p) : (o.out || V(0, 1, 0))).multiplyScalar(sg || 1); n.normalize();
    if (o.out) { const w = typeof o.out === 'function' ? o.out(p) : o.out; sg += n.dot(w) > 0 ? 1e-6 + (Math.abs(n.dot(w))) : -Math.abs(n.dot(w)); }
    pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); if (o.uv) { const q = o.uv(u, v); uv.push(q[0], q[1]); } else uv.push(u, v);
  }
  const f = sg < 0 ? -1 : 1; if (f < 0) for (let i = 0; i < nor.length; i++) nor[i] = -nor[i];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; if (f > 0) idx.push(a, b, b + 1, a, b + 1, a + 1); else idx.push(a, b + 1, b, a, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
/* Glatte Kurve durch Stützpunkte ohne Überschwingen (PCHIP). tab: [[x, a, b, …], …] mit fallendem oder steigendem x */
function curve(tab) {
  const T2 = tab.slice().sort((a, b) => a[0] - b[0]), n = T2.length, m = T2[0].length - 1, D = [];
  for (let k = 1; k <= m; k++) { const d = [], h = [], s = []; for (let i = 0; i < n - 1; i++) { h.push(T2[i + 1][0] - T2[i][0]); s.push((T2[i + 1][k] - T2[i][k]) / h[i]); } for (let i = 0; i < n; i++) { if (i === 0) d.push(s[0]); else if (i === n - 1) d.push(s[n - 2]); else if (s[i - 1] * s[i] <= 0) d.push(0); else { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; d.push((a + b) / (a / s[i - 1] + b / s[i])); } } D.push(d); }
  return x => { let i = 0; x = clamp(x, T2[0][0], T2[n - 1][0]); while (i < n - 2 && x > T2[i + 1][0]) i++; const h = T2[i + 1][0] - T2[i][0], t = (x - T2[i][0]) / h, t2 = t * t, t3 = t2 * t, r = []; for (let k = 1; k <= m; k++) r.push((2 * t3 - 3 * t2 + 1) * T2[i][k] + (t3 - 2 * t2 + t) * h * D[k - 1][i] + (-2 * t3 + 3 * t2) * T2[i + 1][k] + (t3 - t2) * h * D[k - 1][i + 1]); return r; };
}
