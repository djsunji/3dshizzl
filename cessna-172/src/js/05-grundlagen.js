/* Cessna 172, Teil 05: Renderer, Szene, Kamera, Geometrie-Helfer, Materialien, Teileverzeichnis, Leitungen und Strömung */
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
const camera = new T.PerspectiveCamera(32, 1, 0.03, 300);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.09;
controls.minDistance = 0.1; controls.maxDistance = 45; controls.zoomSpeed = 0.9; controls.rotateSpeed = 0.8;
/* Stand am Boden: die 172 steht nicht waagrecht, sondern mit der Nase rund 4° nach oben. Alle Masse des Flugzeugs gelten im Rumpfsystem
   (x entlang der Kurbelwellenachse); gedreht wird das ganze Modell um die Querachse, bis Bugrad und Haupträder den Boden berühren. */
const WHEEL = { nx: 0.185, ny: -1.03, nr: 0.18, mx: -1.47, my: -0.87, mr: 0.2225, mz: 1.275 };          // Bugrad und Haupträder: Achse und Reifenradius, halbe Spur
const STANCE = Math.atan2((WHEEL.my - WHEEL.mr) - (WHEEL.ny - WHEEL.nr), WHEEL.nx - WHEEL.mx);
const GROUND = WHEEL.nx * Math.sin(STANCE) + (WHEEL.ny - WHEEL.nr) * Math.cos(STANCE);       // Höhe des Bodens in der Szene

/* Umgebung für Metallreflexe: Halle mit Lichtbändern. Nach einem verlorenen Grafikkontext (Handy im Hintergrund) wird sie neu erzeugt. */
function makeEnv() {
  const es = new T.Scene();
  const sky = new T.Mesh(new T.SphereGeometry(40, 32, 16), new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true }));
  const p = sky.geometry.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const h = p.getY(i) / 40, k = Math.max(0, h);
    col[i * 3] = 0.06 + 0.24 * k; col[i * 3 + 1] = 0.08 + 0.29 * k; col[i * 3 + 2] = 0.11 + 0.36 * k;
    if (h < 0) { col[i * 3] = 0.06 - 0.02 * h; col[i * 3 + 1] = 0.07 - 0.02 * h; col[i * 3 + 2] = 0.08 - 0.02 * h; }
  }
  sky.geometry.setAttribute('color', new T.BufferAttribute(col, 3)); es.add(sky);
  const pane = (x, y, z, w, h, i, tint) => {
    const t = tint || [1, 1, 1], m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i * t[0], i * t[1], i * t[2]), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m);
  };
  pane(0, 24, 0, 34, 10, 7); pane(-12, 22, 12, 6, 18, 5); pane(13, 22, -11, 6, 18, 5);
  pane(-24, 6, 9, 10, 13, 2.4, [1, .96, .9]); pane(24, 7, -7, 10, 15, 2.0, [.85, .93, 1]);
  pane(0, 5, 28, 20, 8, 2.2); pane(0, 4, -28, 20, 8, 1.5, [.8, .9, 1]); pane(0, -16, 0, 44, 44, .4);
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(es, 0.035).texture;
  pm.dispose();
}
makeEnv();
cv.addEventListener('webglcontextrestored', () => { makeEnv(); dirty = true; });
scene.add(new T.HemisphereLight(0xdcebf8, 0x27313c, 0.5));
const sun = new T.DirectionalLight(0xfff6ea, 0.95); sun.position.set(6, 9, 5); scene.add(sun);
const rim = new T.DirectionalLight(0x9cc8ff, 0.38); rim.position.set(-7, 4, -8); scene.add(rim);

const root = new T.Group(); scene.add(root);
root.rotation.z = STANCE; root.updateMatrix();
const V = (x, y, z) => new T.Vector3(x, y, z);
const toWorld = v => v.applyMatrix4(root.matrix);                // Punkt aus dem Rumpfsystem in die Szene

/* ---------- Materialien ---------- */
/* Farben sind als sRGB gemeint; three.js r128 rechnet intern linear, deshalb hier umrechnen */
const lin = c => new T.Color(c).convertSRGBToLinear();
function M(c, o) { return new T.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: 0.6, metalness: 0 }, o || {})); }
const SYS = { fuel: '#3b8cf0', oil: '#d99a2b', air: '#63c8f2', exh: '#e0603a', heat: '#f39a52', elec: '#f4c838', ign: '#ff8f1f', vac: '#b98ae6', pitot: '#3fcf9a', stat: '#35b9c8', hyd: '#e8558c', ctl: '#e9eef3' };
const paint = c => M(c, { roughness: 0.3, metalness: 0.06, side: T.DoubleSide, envMapIntensity: 0.9 });
const MAT = {
  white: paint(0xf1f3f5), blue: paint(0x1d5fd1), sky: paint(0x3ea2ff),
  cwhite: paint(0xf1f3f5), cblue: paint(0x1d5fd1), csky: paint(0x3ea2ff),
  surf: paint(0xf1f3f5), surfBlue: paint(0x1d5fd1),                                  // Ruder und Klappen: bleiben sichtbar, wenn die Haut durchsichtig wird          // Motorhaube, eigene Kopien für «See-through»
  glass: M(0xa9cbe0, { roughness: 0.04, metalness: 0.2, transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false, envMapIntensity: 1.8 }),
  alu: M(0xc9ced4, { roughness: 0.34, metalness: 0.92 }),
  steel: M(0x9da6b0, { roughness: 0.28, metalness: 1 }),
  chrome: M(0xe3e7ea, { roughness: 0.1, metalness: 1 }),
  dark: M(0x343a41, { roughness: 0.5, metalness: 0.65 }),
  black: M(0x16191d, { roughness: 0.78, metalness: 0.1 }),
  rubber: M(0x1a1b1d, { roughness: 0.93 }),
  kase: M(0x8c949c, { roughness: 0.56, metalness: 0.6 }),
  barrel: M(0x30353b, { roughness: 0.42, metalness: 0.75 }),
  head: M(0xb3b9bf, { roughness: 0.5, metalness: 0.78 }),
  crank: M(0xcdd1d5, { roughness: 0.2, metalness: 1 }),
  piston: M(0xdcdfe2, { roughness: 0.3, metalness: 0.95 }),
  rod: M(0xa7aeb5, { roughness: 0.36, metalness: 0.95 }),
  cam: M(0x8fa6bd, { roughness: 0.25, metalness: 1 }),
  vin: M(0x9fc0d8, { roughness: 0.3, metalness: 0.95 }),
  vex: M(0xb0744c, { roughness: 0.38, metalness: 0.9 }),
  spring: M(0x5d6a78, { roughness: 0.35, metalness: 0.95 }),
  brass: M(0xc9a34a, { roughness: 0.3, metalness: 0.95 }),
  copper: M(0xc27a48, { roughness: 0.35, metalness: 0.95 }),
  gear: M(0xb9a26a, { roughness: 0.3, metalness: 0.95 }),
  red: M(0xd6362c, { roughness: 0.45, metalness: 0.2 }),
  rust: M(0x8b6048, { roughness: 0.55, metalness: 0.7 }),
  baffle: M(0x59626c, { roughness: 0.55, metalness: 0.3, side: T.DoubleSide }),
  seal: M(0xc9442d, { roughness: 0.8, side: T.DoubleSide }),
  seat: M(0x34475e, { roughness: 0.85 }),
  floor: M(0x3a4048, { roughness: 0.9, side: T.DoubleSide }),
  panel: M(0x22262b, { roughness: 0.7 }),
  ceramic: M(0xeeeae0, { roughness: 0.4 }),
  filt: M(0xe08a2a, { roughness: 0.55, metalness: 0.3 }),
  tank: M(0x3b8cf0, { roughness: 0.4, metalness: 0.1, transparent: true, opacity: 0.42, depthWrite: false, side: T.DoubleSide }),
  oilLiq: M(0xd99a2b, { roughness: 0.25, transparent: true, opacity: 0.6, depthWrite: false })
};
Object.keys(SYS).forEach(k => { MAT['s_' + k] = M(SYS[k], { roughness: 0.5, metalness: 0.1, envMapIntensity: 0.5 }); });
const SKINS = [MAT.white, MAT.blue, MAT.sky], COWLS = [MAT.cwhite, MAT.cblue, MAT.csky];
function ghostOf(m) {
  if (!m.userData.gh) { const g = m.clone(); g.transparent = true; g.opacity = 0.1; g.depthWrite = false; g.side = T.DoubleSide; g.clippingPlanes = null; g.userData = { isGhost: true }; m.userData.gh = g; }
  return m.userData.gh;
}
/* Schnitt durch den Motor: zwei Ebenen auf Höhe der Kurbelwellenachse, eine für Zylinder und Köpfe, eine für das Gehäuse.
   Aus = Ebene weit oben. Schnittflächen entstehen aus den Rückseiten der geschlossenen Körper in einer festen Farbe. */
const cutCyl = new T.Plane(V(0, -1, 0).applyAxisAngle(V(0, 0, 1), STANCE), 1e3), cutCase = new T.Plane(V(0, -1, 0).applyAxisAngle(V(0, 0, 1), STANCE), 1e3);      // Ebenen stehen in der Szene, also mit dem Modell gedreht
const CAPS = { cyl: new T.MeshBasicMaterial({ color: lin(0xd4553a), side: T.BackSide, clippingPlanes: [cutCyl] }), kase: new T.MeshBasicMaterial({ color: lin(0xb8452f), side: T.BackSide, clippingPlanes: [cutCase] }) };
const capMeshes = { cyl: [], kase: [] };
function cutMat(m, level) { const c = m.clone(); c.clippingPlanes = [level === 'cyl' ? cutCyl : cutCase]; c.userData = { cut: level }; return c; }
function withCap(m, level) { const c = new T.Mesh(m.geometry, CAPS[level]); c.visible = false; c.userData.cap = true; c.raycast = function () {}; m.add(c); capMeshes[level].push(c); return m; }

/* ---------- Teileverzeichnis ---------- */
const GROUPS = [
  { id: 'airframe', n: 'Airframe', c: '#dfe6ee' }, { id: 'cabin', n: 'Cabin and cockpit', c: '#7f93ab' }, { id: 'gear', n: 'Landing gear and brakes', c: SYS.hyd },
  { id: 'engine', n: 'Engine', c: '#9aa3ad' }, { id: 'inside', n: 'Inside the engine', c: '#cdd1d5' }, { id: 'ign', n: 'Ignition', c: SYS.ign },
  { id: 'fuel', n: 'Fuel system', c: SYS.fuel }, { id: 'oil', n: 'Lubrication', c: SYS.oil }, { id: 'air', n: 'Induction, exhaust and cooling', c: SYS.air },
  { id: 'elec', n: 'Electrical system', c: SYS.elec }, { id: 'ctl', n: 'Flight controls', c: SYS.ctl }, { id: 'inst', n: 'Pitot-static, vacuum and stall warning', c: SYS.pitot }, { id: 'light', n: 'Lights and antennas', c: '#ff5a5a' }
];
const parts = [], byId = {};
/* Ein Teil ist eine Gruppe im Modell. o: parent (Gruppe, in der es hängt), only ('carb' oder 'inj'), ex (Versatz in der Explosionsansicht) */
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

/* ---------- Himmel wie beim E195-E2: Verlauf mit Sonne und einer Wolkendecke unter dem Flugzeug; ist die Seite dunkel, Dämmerung ---------- */
const SKY = { day: { top: '#1550ad', mid: '#3b7dd3', hor: '#d5e6f5', gnd: '#b7c9de', cloud: '#ffffff' }, dusk: { top: '#040b1c', mid: '#0c2149', hor: '#3d5d8a', gnd: '#1d2c45', cloud: '#6f7f9c' } };
const SKYR = 250, skyGeo = new T.SphereGeometry(SKYR, 48, 24), skyCol = new Float32Array(skyGeo.attributes.position.count * 3);
skyGeo.setAttribute('color', new T.BufferAttribute(skyCol, 3));
const sky = new T.Mesh(skyGeo, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, depthWrite: false, fog: false, toneMapped: false }));
sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
const sunSpr = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: 0xfff3d6, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false, toneMapped: false }));
sunSpr.scale.setScalar(SKYR * 0.18); sunSpr.position.copy(sun.position).normalize().multiplyScalar(SKYR * 0.9); sky.add(sunSpr);
function skyAt(c, y) { if (y >= 0.3) return c.mid.clone().lerp(c.top, sstep(0.3, 0.95, y)); if (y >= 0) return c.hor.clone().lerp(c.mid, sstep(0, 0.3, y)); return c.hor.clone().lerp(c.gnd, sstep(0, -0.1, y)); }
const CLOUDS = new T.Group(); scene.add(CLOUDS);
(function () {
  let seed = 20260; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const tex = [0, 1, 2].map(() => canvasTex(256, 256, (g, W, H) => {
    for (let k = 0; k < 30; k++) { const x = 44 + rnd() * 168, y = 100 + rnd() * 70 - k * 0.6, r = 20 + rnd() * 46, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.6, 'rgba(250,252,255,0.55)'); gr.addColorStop(1, 'rgba(245,248,252,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    const sh = g.createLinearGradient(0, 120, 0, 230); sh.addColorStop(0, 'rgba(120,140,165,0)'); sh.addColorStop(1, 'rgba(120,140,165,0.35)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = sh; g.fillRect(0, 0, W, H);
  }));
  const k0 = SKYR / 780;                                       // Anordnung wie beim E195, auf den kleineren Himmel verkleinert
  for (let k = 0; k < 90; k++) {
    const deck = k < 60, s = new T.Sprite(new T.SpriteMaterial({ map: tex[k % 3], transparent: true, depthWrite: false, fog: false, opacity: deck ? 0.95 : 0.85 }));
    const sc = (deck ? 90 + rnd() * 120 : 40 + rnd() * 60) * k0; s.scale.set(sc * 1.6, sc, 1);
    s.position.set((-700 + rnd() * 1400) * k0, (deck ? -150 + rnd() * 40 : -40 + rnd() * 120) * k0, ((deck ? -700 : -640) + rnd() * (deck ? 1400 : 1280)) * k0);
    if (!deck && Math.abs(s.position.z) < 160 * k0) s.position.z += Math.sign(s.position.z || 1) * 200 * k0;
    s.userData.op = s.material.opacity; s.raycast = function () {}; CLOUDS.add(s);
  }
})();
let skyNow = '';
/* skin: Deckkraft der Aussenhaut. Ist sie durchsichtig, wird der Himmel zur Dämmerung ohne Wolken, damit Leitungen und Strömungspunkte gut zu sehen sind */
function paintSky(redraw, skin) {
  const th = document.documentElement.getAttribute('data-theme'), dark = th ? th === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const xr = Math.round(sstep(0.75, 0.25, skin == null ? 1 : skin) * 20) / 20, d = dark ? 1 : xr, key = d + '/' + xr;
  if (key === skyNow) return; skyNow = key;
  const c = {}; ['top', 'mid', 'hor', 'gnd'].forEach(k => { c[k] = lin(SKY.day[k]).lerp(lin(SKY.dusk[k]), d); });
  const pos = skyGeo.attributes.position; for (let i = 0; i < pos.count; i++) { const k = skyAt(c, pos.getY(i) / SKYR); skyCol[i * 3] = k.r; skyCol[i * 3 + 1] = k.g; skyCol[i * 3 + 2] = k.b; }
  skyGeo.attributes.color.needsUpdate = true; sunSpr.visible = d < 0.5;
  const cc = new T.Color(SKY.day.cloud).lerp(new T.Color(SKY.dusk.cloud), d), fade = 1 - 0.88 * xr;
  CLOUDS.children.forEach(s => { s.material.color.copy(cc); s.material.opacity = s.userData.op * fade; }); CLOUDS.visible = fade > 0.02;
  if (redraw) dirty = true;
}
paintSky(false, 1);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => paintSky(true, S.skin));
new MutationObserver(() => paintSky(true, S.skin)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
/* Fasst die Körper einer Gruppe zusammen, die dasselbe Material haben und sich nicht einzeln bewegen: weniger Zeichenaufrufe.
   Erfasst nur direkte Kinder ohne eigene Kinder; userData.keep schützt einzelne Körper. */
function fuse(group) {
  const by = new Map();
  group.children.slice().forEach(m => {
    if (!m.isMesh || m.isInstancedMesh || m.children.length || Array.isArray(m.material) || m.userData.keep || m.userData.only || m.userData.cap || !m.visible || m.geometry.groups.length) return;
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
