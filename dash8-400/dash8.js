/* De Havilland Canada Dash 8-400, interaktives Turboprop-Systemmodell */
(function () {
"use strict";
function init() {
/* ====================== GRUNDLAGEN ====================== */
const T = window.THREE, PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const hex = n => '#' + ('00000' + n.toString(16)).slice(-6);
const nf = (v, d) => v.toFixed(d || 0).replace('.', ',');
const stage = $('stage'), cv = $('cv');
const mq = q => window.matchMedia ? window.matchMedia(q) : { matches: false };
const PHONE = mq('(max-width: 900px)'), REDUCED = mq('(prefers-reduced-motion: reduce)').matches, TOUCH = mq('(pointer: coarse)').matches;
const LOW = TOUCH || PHONE.matches;                 // sparsamere Texturen und Schatten auf Telefon und Tablet
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: 'high-performance' }); }
catch (e) { $('err').style.display = 'flex'; $('load').classList.add('done'); return; }
const DPR = Math.min(window.devicePixelRatio || 1, LOW ? 1.75 : 2);
renderer.setPixelRatio(DPR);
renderer.outputEncoding = T.sRGBEncoding;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.localClippingEnabled = true;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
const MAXANI = renderer.capabilities.getMaxAnisotropy();

/* ---------- Mathe ---------- */
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const spow = (v, e) => v < 0 ? -Math.pow(-v, e) : Math.pow(v, e);
const lin = h => new T.Color(h).convertSRGBToLinear();
const V = (x, y, z) => new T.Vector3(x, y, z);
const range = (a, b, n) => { const o = []; for (let i = 0; i <= n; i++) o.push(a + (b - a) * i / n); return o; };
const stepsBy = (a, b, d) => range(a, b, Math.max(1, Math.ceil(Math.abs(b - a) / d - 1e-6)));
const uniq = a => a.slice().sort((p, q) => p - q).filter((v, i, r) => !i || v - r[i - 1] > 1e-5);
/* monotone kubische Interpolation durch Stützpunkte [[x,y],...] */
function pchip(pts) {
  const n = pts.length, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else { const h0 = xs[i] - xs[i - 1], h1 = xs[i + 1] - xs[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); }
  }
  return x => {
    if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

/* ---------- Szene, Kamera ---------- */
const GY = -2.09;                        // Boden unter dem Hauptfahrwerk (Reifenaufstandsfläche), Rumpfmitte = 0
/* Am Boden steht die Dash 8-400 leicht nach vorn geneigt (Frontfoto beim Rollen: Propellernabe 3,01 m und Kiel am Bugrad 0,74 m über dem Boden, also 0,85°; beim Ausrollen nach der Landung
   stehen beide Federbeine rund 0,2 m länger): das Modell wird um den Aufstandspunkt
   des Hauptfahrwerks gedreht, solange das Vorfeld zu sehen ist. gyAt(x) = Bodenhöhe in Rumpfkoordinaten an der Stelle x. */
const TILT = 0.85 * Math.PI / 180, TILT_X = 15.75, gyAt = x => GY + (TILT_X - x) * Math.tan(TILT);
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(30, 1, 0.1, 2400);
camera.position.set(-16, 7, 30);
const controls = new T.OrbitControls(camera, cv);
controls.target.set(16, 0, 0);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.minDistance = 0.4; controls.maxDistance = 130;
controls.zoomSpeed = 1.0; controls.rotateSpeed = 0.7; controls.screenSpacePanning = true;
controls.maxPolarAngle = PI * 0.6;

let shadowDirty = true;
/* Licht, Himmel, Spiegelungen und Vorfeld: siehe 01b-zurich.js */

const root = new T.Group(); scene.add(root);

/* ---------- Geometrie-Helfer ---------- */
/* Gitterfläche: f(u,v) -> [x,y,z]; Dreiecke so gewickelt, dass (du x dv) die Vorderseite ist.
   o.uv(u,v) Texturkoordinaten, o.skip(u0,u1,v0,v1) lässt Felder aus, o.seam mittelt die Normalen der ersten und letzten v-Reihe */
function gridGeo(us, vs, f, o) {
  o = o || {};
  const nu = us.length, nv = vs.length, pos = new Float32Array(nu * nv * 3), uv = new Float32Array(nu * nv * 2), idx = [];
  let k = 0;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const p = f(us[i], vs[j]); pos[k * 3] = p[0]; pos[k * 3 + 1] = p[1]; pos[k * 3 + 2] = p[2];
    if (o.uv) { const q = o.uv(us[i], vs[j]); uv[k * 2] = q[0]; uv[k * 2 + 1] = q[1]; }
    k++;
  }
  for (let i = 0; i < nu - 1; i++) for (let j = 0; j < nv - 1; j++) {
    if (o.skip && o.skip(us[i], us[i + 1], vs[j], vs[j + 1])) continue;
    const a = i * nv + j, b = (i + 1) * nv + j, c = i * nv + j + 1, d = (i + 1) * nv + j + 1;
    if (o.flip) idx.push(a, c, b, c, d, b); else idx.push(a, b, c, c, b, d);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  if (o.seam) {
    const n = g.attributes.normal;
    for (let i = 0; i < nu; i++) {
      const a = i * nv, b = i * nv + nv - 1, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1;
      n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l);
    }
  }
  return g;
}
/* Geometrie einfärben (Eckenfarben), für zusammengefasste mehrfarbige Bauteile */
function tint(g, hex) {
  const c = lin(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new T.BufferAttribute(a, 3)); return g;
}
/* Geometrien zusammenfassen (position/normal/uv, wahlweise color; indiziert) */
function merge(list) {
  list = list.filter(Boolean);
  let nv = 0, ni = 0, hasC = false;
  list.forEach(g => { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; if (g.attributes.color) hasC = true; });
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = hasC ? new Float32Array(nv * 3).fill(1) : null, idx = new Uint32Array(ni);
  let vo = 0, io = 0;
  list.forEach(g => {
    if (!g.attributes.normal) g.computeVertexNormals();
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, cc = g.attributes.color, c = p.count;
    pos.set(p.array.subarray(0, c * 3), vo * 3); nor.set(n.array.subarray(0, c * 3), vo * 3);
    if (u) uv.set(u.array.subarray(0, c * 2), vo * 2);
    if (cc) col.set(cc.array.subarray(0, c * 3), vo * 3);
    if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[io + i] = a[i] + vo; io += a.length; }
    else { for (let i = 0; i < c; i++) idx[io + i] = vo + i; io += c; }
    vo += c;
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  if (col) g.setAttribute('color', new T.BufferAttribute(col, 3));
  g.setIndex(new T.BufferAttribute(idx, 1)); return g;
}
/* Spiegelung an der Symmetrieebene (z -> -z) mit umgedrehter Wicklung */
function mirrorZ(g) {
  const m = g.clone(); m.scale(1, 1, -1);
  if (m.index) { const a = m.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } m.index.needsUpdate = true; }
  return m;
}
const both = g => merge([g, mirrorZ(g)]);
function place(g, x, y, z, o) { if (o) { if (o.rx) g.rotateX(o.rx); if (o.ry) g.rotateY(o.ry); if (o.rz) g.rotateZ(o.rz); } g.translate(x, y, z); return g; }
function box(w, h, d, x, y, z, o) { return place(new T.BoxGeometry(w, h, d), x, y, z, o); }
/* Quader mit gerundeten Kanten (Radius r) */
function rbox(w, h, d, r, x, y, z, o) {
  const sg = (o && o.seg) || 3, g = new T.BoxGeometry(w, h, d, sg, sg, sg), p = g.attributes.position, n = g.attributes.normal;
  r = Math.min(r, w / 2, h / 2, d / 2);
  const a = w / 2 - r, b = h / 2 - r, c = d / 2 - r, v = V(), q = V();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); q.set(clamp(v.x, -a, a), clamp(v.y, -b, b), clamp(v.z, -c, c));
    v.sub(q); if (v.lengthSq() < 1e-12) v.fromBufferAttribute(n, i); v.normalize();
    n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, q.x + v.x * r, q.y + v.y * r, q.z + v.z * r);
  }
  return place(g, x || 0, y || 0, z || 0, o);
}
function cyl(r0, r1, len, ax, x, y, z, seg, open) {   // ax: 'x' | 'y' | 'z'; r0 am positiven Ende
  const g = new T.CylinderGeometry(r0, r1, len, seg || 16, 1, !!open);
  if (ax === 'x') g.rotateZ(-PI / 2); else if (ax === 'z') g.rotateX(PI / 2);
  g.translate(x, y, z); return g;
}
/* Zylinder zwischen zwei Punkten */
function rod(a, b, r, seg, r2) {
  const A = a.isVector3 ? a : V(a[0], a[1], a[2]), B = b.isVector3 ? b : V(b[0], b[1], b[2]), d = B.clone().sub(A), L = d.length();
  const g = new T.CylinderGeometry(r2 == null ? r : r2, r, L, seg || 10);
  g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())));
  g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); return g;
}
function sph(r, x, y, z, sx, sy, sz, ws, hs) { const g = new T.SphereGeometry(r, ws || 18, hs || 12); g.scale(sx || 1, sy || 1, sz || 1); g.translate(x, y, z); return g; }
/* Rohr entlang Stützpunkten; uv.x = Bogenlänge in Metern (für die Strömungsanzeige) */
function tube(pts, r, o) {
  o = o || {};
  const v = pts.map(p => p.isVector3 ? p : V(p[0], p[1], p[2]));
  let len = 0; for (let i = 1; i < v.length; i++) len += v[i].distanceTo(v[i - 1]);
  const cu = v.length === 2 ? new T.LineCurve3(v[0], v[1]) : new T.CatmullRomCurve3(v, false, 'catmullrom', o.tension == null ? 0.12 : o.tension);
  const g = new T.TubeGeometry(cu, v.length === 2 ? 1 : Math.max(6, Math.min(360, Math.round(len * (o.dens || 5)))), r, o.rs || 6, false);
  const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * len);
  return g;
}
function lathe(pts, seg, ax) {   // Profil [[Radius, Höhe], ...] um die y-Achse, wahlweise auf x oder z gelegt
  const g = new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg || 32);
  if (ax === 'x') g.rotateZ(-PI / 2); else if (ax === 'z') g.rotateX(PI / 2);
  return g;
}
/* Körper aus Querschnitten: secs = [{x, y0, y1, w, z}] entlang x, superelliptischer Querschnitt mit Exponent n */
function loft(secs, n, seg) {
  const as = range(0, TAU, seg || 20), e = 2 / (n || 2.6);
  return gridGeo(secs.map((_, i) => i), as, (i, a) => { const s = secs[i]; return [s.x, (s.y0 + s.y1) / 2 + (s.y1 - s.y0) / 2 * spow(Math.sin(a), e), (s.z || 0) + s.w * spow(Math.cos(a), e)]; }, { seam: true });
}

/* ---------- Werkstoffe ---------- */
function mat(color, o) {
  o = o || {};
  const P = { color: lin(color), metalness: o.metal == null ? 0.3 : o.metal, roughness: o.rough == null ? 0.5 : o.rough, side: o.side == null ? T.DoubleSide : o.side, map: o.map || null };
  let m;
  if (o.cc) { P.clearcoat = o.cc; P.clearcoatRoughness = o.ccr == null ? 0.08 : o.ccr; m = new T.MeshPhysicalMaterial(P); } else m = new T.MeshStandardMaterial(P);
  if (o.op) { m.transparent = true; m.opacity = o.op; m.depthWrite = false; }
  if (o.glow) { m.emissive = lin(o.glow); m.emissiveIntensity = o.gi == null ? 1 : o.gi; }
  if (o.vc) m.vertexColors = true;
  m.envMapIntensity = o.env == null ? 0.85 : o.env;
  return m;
}
const PAINT = { metal: 0.0, rough: 0.42, cc: 0.6, ccr: 0.09, env: 0.7, side: T.FrontSide };   // glänzender Decklack
const paint = (o) => Object.assign({}, PAINT, o || {});

/* ---------- Bauteil-Register ---------- */
const comps = [], byId = {};
function comp(d) {
  const c = Object.assign({ vis: true, ghost: false, mats: [], clip: false, label: true, facts: [], parts: [], anchor: [0, 0, 0], color: 0xcccccc, cast: false, recv: false }, d);
  c.g = new T.Group(); c.g.name = c.id; root.add(c.g);
  c.m = (col, o) => { const m = mat(col, o); c.mats.push(m); return m; };
  c.add = (geo, m, parent, sub, o) => {
    const me = new T.Mesh(geo, m); if (sub) me.userData.sub = sub;
    me.castShadow = o && o.cast != null ? o.cast : c.cast; me.receiveShadow = o && o.recv != null ? o.recv : c.recv;
    (parent || c.g).add(me); return me;
  };
  comps.push(c); byId[c.id] = c; return c;
}
/* Drehgelenk: Gruppe um die Achse A->B; Teile im inneren Knoten behalten Weltkoordinaten */
function pivot(parent, A, B, side) {
  const g = new T.Group(); g.position.copy(A); parent.add(g);
  const inner = new T.Group(); inner.position.copy(A).multiplyScalar(-1); g.add(inner);
  return { g, inner, A: A.clone(), ax: B.clone().sub(A).normalize(), side: side || 1 };
}
function setPivot(p, ang, off) { p.g.quaternion.setFromAxisAngle(p.ax, ang); p.g.position.copy(p.A); if (off) p.g.position.add(off); }
/* Punkt in das Bezugssystem eines Gelenks umrechnen, das um ang verdreht ist (für Teile, die in Endlage konstruiert werden) */
function unrot(geo, A, ax, ang) {
  const m = new T.Matrix4().makeTranslation(A.x, A.y, A.z).multiply(new T.Matrix4().makeRotationAxis(ax, -ang)).multiply(new T.Matrix4().makeTranslation(-A.x, -A.y, -A.z));
  geo.applyMatrix4(m); return geo;
}
const SIDES = [1, -1];
const sideGeo = (g, side) => side > 0 ? g : mirrorZ(g);
const sideV = (v, side) => V(v.x, v.y, v.z * side);

/* ====================== UMGEBUNG: VORFELD EINES REGIONALFLUGHAFENS ======================
   Klarer Tag, Betonplatten mit Rollführungslinie, dahinter Gras, eine Piste und flache Hügel im Dunst.
   Die Umgebung bleibt ruhig, damit das Flugzeug im Vordergrund steht. */
const ENV = { g: new T.Group() };
scene.add(ENV.g);
const HORIZON = 0xa3b7ca;
scene.background = new T.Color(HORIZON);
scene.fog = new T.Fog(HORIZON, 140, 2200);
const SUN_DIR = V(-28, 62, 36).normalize();

/* Himmel: dunstiger Horizont, oben tiefes Blau, heller Schimmer in Sonnenrichtung */
(function () {
  const g = new T.SphereGeometry(1900, 64, 32), p = g.attributes.position, col = new Float32Array(p.count * 3);
  const c0 = lin(HORIZON), c1 = lin(0x5f8ec6), c2 = lin(0x214f96), c = new T.Color(), sd = V(SUN_DIR.x, 0, SUN_DIR.z).normalize(), d = V();
  for (let i = 0; i < p.count; i++) {
    const h = p.getY(i) / 1900;
    if (h <= 0) c.copy(c0); else if (h < 0.16) c.copy(c0).lerp(c1, sstep(0, 0.16, h)); else c.copy(c1).lerp(c2, sstep(0.16, 0.75, h));
    d.set(p.getX(i), 0, p.getZ(i)).normalize(); const glow = Math.pow(Math.max(0, d.dot(sd)), 6) * (1 - sstep(0, 0.5, Math.abs(h))) * 0.22;
    col[i * 3] = c.r + glow; col[i * 3 + 1] = c.g + glow * 0.95; col[i * 3 + 2] = c.b + glow * 0.8;
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true, fog: false, depthWrite: false }));
  m.renderOrder = -10; m.frustumCulled = false; scene.add(m); ENV.sky = m;
})();

/* Spiegelungen: Himmelskuppel mit Sonne über grauem Boden, gedämpft, damit Weiss nicht ausläuft */
const ENV_K = 0.6;
(function () {
  const es = new T.Scene();
  const dome = new T.Mesh(new T.SphereGeometry(60, 64, 32), new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true }));
  const p = dome.geometry.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const h = p.getY(i) / 60; let r, g, b;
    if (h >= 0) { const k = Math.pow(h, 0.55); r = lerp(0.78, 0.16, k); g = lerp(0.84, 0.30, k); b = lerp(0.92, 0.62, k); }
    else { const k = Math.min(1, -h * 4); r = lerp(0.30, 0.12, k); g = lerp(0.31, 0.12, k); b = lerp(0.32, 0.13, k); }
    col[i * 3] = r * ENV_K; col[i * 3 + 1] = g * ENV_K; col[i * 3 + 2] = b * ENV_K;
  }
  dome.geometry.setAttribute('color', new T.BufferAttribute(col, 3)); es.add(dome);
  const sunM = new T.Mesh(new T.SphereGeometry(2.6, 16, 8), new T.MeshBasicMaterial({ color: new T.Color(40 * ENV_K, 37 * ENV_K, 33 * ENV_K) }));
  sunM.position.copy(SUN_DIR).multiplyScalar(50); es.add(sunM);
  const bm = new T.MeshBasicMaterial({ color: new T.Color(0.20 * ENV_K, 0.22 * ENV_K, 0.25 * ENV_K), side: T.DoubleSide });
  [[-0.6, 0.5, 7], [0.9, 0.35, 5], [2.3, 0.6, 4], [3.6, 0.4, 9], [5.0, 0.3, 6]].forEach(q => {
    const m = new T.Mesh(new T.PlaneGeometry(q[2] * 6, q[1] * 9), bm); m.position.set(Math.cos(q[0]) * 55, q[1] * 4.5, Math.sin(q[0]) * 55); m.lookAt(0, q[1] * 4.5, 0); es.add(m);
  });
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(es, 0.02).texture;
  pm.dispose();
})();
const hemi = new T.HemisphereLight(0xd3e2f2, 0x4a4b4c, 0.24); scene.add(hemi);
const sun = new T.DirectionalLight(0xfff1df, 1.3); sun.position.set(16 - 28 * 1.0, 62 * 0.85, 36 * 1.0); sun.target.position.set(16, -1.5, 0); scene.add(sun, sun.target);
sun.castShadow = true;
sun.shadow.mapSize.set(LOW ? 2048 : 4096, LOW ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 22, bottom: -22, near: 15, far: 120 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; sun.shadow.radius = 2.0;
sun.shadow.camera.updateProjectionMatrix();
const rim = new T.DirectionalLight(0xbcd4f0, 0.35); rim.position.set(60, 16, -50); scene.add(rim);

/* ---------- Boden ---------- */
(function () {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  /* Gras, Rollweg und Piste als grobe Textur */
  const N = 1024, S = 3000, cg = document.createElement('canvas'); cg.width = cg.height = N; const q = cg.getContext('2d');
  q.fillStyle = '#62704f'; q.fillRect(0, 0, N, N);
  for (let i = 0; i < 22000; i++) { const g = rnd(); q.fillStyle = g < 0.5 ? 'rgba(84,98,64,.18)' : 'rgba(140,150,110,.12)'; q.fillRect(rnd() * N, rnd() * N, 2 + rnd() * 4, 2 + rnd() * 4); }
  const W2P = (x, z) => [(x + S / 2) / S * N, (z + S / 2) / S * N];
  const rect = (x0, x1, z0, z1, col) => { const a = W2P(x0, z0), b = W2P(x1, z1); q.fillStyle = col; q.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); };
  rect(-60, 110, -110, 110, '#81858a');
  rect(130, 160, -1200, 1200, '#7d8186');
  rect(330, 375, -1300, 1300, '#6c7075');
  const tg = new T.CanvasTexture(cg); tg.encoding = T.sRGBEncoding; tg.anisotropy = MAXANI;
  const gnd = new T.Mesh(new T.PlaneGeometry(S, S), new T.MeshStandardMaterial({ map: tg, roughness: 0.96, metalness: 0 }));
  gnd.rotation.x = -PI / 2; gnd.position.set(0, GY - 0.03, 0); gnd.receiveShadow = true; ENV.g.add(gnd);

  /* Betonplatten 5 m x 5 m mit Fugen, leicht fleckig; eine Kachel = 20 m */
  const M = LOW ? 512 : 1024, cc = document.createElement('canvas'); cc.width = cc.height = M; const x = cc.getContext('2d');
  x.fillStyle = '#878b8f'; x.fillRect(0, 0, M, M);
  for (let i = 0; i < 16; i++) { x.fillStyle = 'rgba(' + (120 + rnd() * 30 | 0) + ',' + (124 + rnd() * 30 | 0) + ',' + (128 + rnd() * 30 | 0) + ',.35)'; x.fillRect((i % 4) * M / 4, (i >> 2) * M / 4, M / 4, M / 4); }
  for (let i = 0; i < 9000; i++) { x.fillStyle = rnd() < 0.5 ? 'rgba(60,62,66,.10)' : 'rgba(190,192,196,.10)'; x.fillRect(rnd() * M, rnd() * M, 1 + rnd() * 3, 1 + rnd() * 3); }
  for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(40,40,42,.06)'; x.beginPath(); x.ellipse(rnd() * M, rnd() * M, 10 + rnd() * 50, 6 + rnd() * 30, rnd() * 3, 0, TAU); x.fill(); }
  x.strokeStyle = 'rgba(48,50,54,.55)'; x.lineWidth = M / 512 * 1.6;
  for (let i = 0; i <= 4; i++) { const v = i * M / 4; x.beginPath(); x.moveTo(v, 0); x.lineTo(v, M); x.stroke(); x.beginPath(); x.moveTo(0, v); x.lineTo(M, v); x.stroke(); }
  const tc = new T.CanvasTexture(cc); tc.encoding = T.sRGBEncoding; tc.anisotropy = MAXANI; tc.wrapS = tc.wrapT = T.RepeatWrapping; tc.repeat.set(170 / 20, 220 / 20);
  const ap = new T.Mesh(new T.PlaneGeometry(170, 220), new T.MeshStandardMaterial({ map: tc, roughness: 0.9, metalness: 0 }));
  ap.rotation.x = -PI / 2; ap.position.set(25, GY - 0.015, 0); ap.receiveShadow = true; ENV.g.add(ap);

  /* Markierungen: gelbe Rollführungslinie durch die Flugzeugachse mit Haltebalken an der Bugradposition, rote Sperrlinie */
  const mk = new T.MeshStandardMaterial({ color: lin(0xe3b21c), roughness: 0.7, metalness: 0 }), mr = new T.MeshStandardMaterial({ color: lin(0xb3322a), roughness: 0.7, metalness: 0 });
  const plane = (w, d, px, pz, m) => { const e = new T.Mesh(new T.PlaneGeometry(w, d), m); e.rotation.x = -PI / 2; e.position.set(px, GY - 0.008, pz); e.receiveShadow = true; ENV.g.add(e); };
  plane(110, 0.15, 25, 0, mk); plane(0.45, 3.2, 1.8, 0, mk);
  plane(0.18, 70, -14, 0, mr); plane(80, 0.18, 26, 22, mr); plane(80, 0.18, 26, -22, mr);
  /* flache Hügel am Horizont */
  const hm = new T.MeshBasicMaterial({ color: lin(0x8a9fb2), fog: true });
  for (let i = 0; i < 14; i++) {
    const a = -1.2 + i * 0.42 + rnd() * 0.2, r = 900 + rnd() * 300, w = 260 + rnd() * 260, h = 30 + rnd() * 60;
    const g = new T.SphereGeometry(1, 24, 8, 0, TAU, 0, PI / 2); g.scale(w, h, w * 0.5);
    const e = new T.Mesh(g, hm); e.position.set(Math.cos(a) * r + 40, GY - 2, Math.sin(a) * r); ENV.g.add(e);
  }
})();
/* ====================== RUMPF-GEOMETRIE ======================
   Achsen: x nach hinten (0 = Radomspitze), y nach oben (0 = Mitte des oberen Rumpfkreises), z nach links (Backbord).
   Alle Masse stammen aus eingemessenen Fotos der echten Q400 (Seitenansicht, Frontansicht, Draufsicht von unten):
   Rumpf 2,69 m breit, oben Halbkreis, unten abgeflacht (Kiel 1,20 m unter der Mitte, Rumpfhöhe 2,55 m);
   Radomspitze 0,73 m unter der Mitte, gerade Linie von der Spitze zur Unterkante der Frontscheibe, Frontscheibe 43° geneigt;
   Heck: der Rücken bleibt bis zur Seitenflosse gerade und fällt dann um 0,3 m, der Kiel steigt ab x 22 mit 14° an,
   stumpfes Heckkonus-Ende bei 31,4 m. Waagrechte Bezugslinie aller Höhen ist die Fensterreihe (gleich dem Rumpfrücken).
   Gesamtlänge 32,83 m bis zur Spitze der Leitwerksverkleidung. */
const LEN = 32.83, FLEN = 31.28;
const NTIP = -0.73;                        // Höhe der Radomspitze
const noseFn = (f, y1) => x => x < 0.12 ? NTIP + (y1 - NTIP) * Math.sqrt(Math.max(0, x) / 0.12) : f(x);
const FT = noseFn(pchip([[0.12, -0.632], [0.40, -0.445], [0.95, -0.10], [1.79, 0.426], [1.865, 0.475], [1.946, 0.546], [2.087, 0.673], [2.30, 0.866], [2.57, 0.993], [2.92, 1.119], [3.39, 1.255], [3.665, 1.31], [4.0, 1.337], [4.4, 1.345], [27.0, 1.345], [28.5, 1.29], [29.5, 1.20], [30.3, 1.10], [30.9, 1.05], [FLEN, 1.02]]), -0.632);
const FB = noseFn(pchip([[0.12, -0.827], [0.30, -0.899], [0.67, -0.987], [1.0, -1.056], [1.48, -1.125], [2.0, -1.145], [3.0, -1.18], [4.2, -1.204], [21.3, -1.204], [22.07, -1.165], [22.97, -1.088], [23.97, -0.919], [25.16, -0.671], [27.135, -0.192], [29.12, 0.286], [31.02, 0.626], [FLEN, 0.70]]), -0.827);
const FWp = pchip([[0.12, 0.17], [0.3, 0.31], [0.6, 0.48], [1.0, 0.65], [1.5, 0.84], [2.0, 0.99], [2.6, 1.14], [3.3, 1.26], [4.0, 1.32], [4.8, 1.345], [21.5, 1.345], [23.5, 1.28], [25.5, 1.10], [27.5, 0.82], [29.4, 0.50], [30.6, 0.30], [31.07, 0.21], [FLEN, 0.15]]);
const FW = x => x < 0.12 ? 0.17 * Math.sqrt(Math.max(0, x) / 0.12) : FWp(x);
/* Exponent der oberen Hälfte: am Cockpit unter 2, weil die ebenen Scheiben dachförmig nach innen fallen; sonst Kreis.
   Untere Hälfte etwas voller als eine Ellipse (abgeflachter Bauch mit runden Ecken). */
const NU = pchip([[0, 2.0], [1.6, 2.0], [1.8, 1.75], [1.93, 1.34], [2.1, 1.34], [2.4, 1.5], [2.8, 1.8], [3.4, 2.0], [40, 2.0]]);
const NL = pchip([[0, 2.2], [2.0, 2.35], [22, 2.35], [27, 2.1], [40, 2.0]]);
/* Höhe der grössten Breite: im Kabinenbereich die Kreismitte (y = 0), an Nase und Heck die Mitte zwischen Rücken und Kiel */
const YCK = x => 0.0705 * sstep(2.6, 4.5, x) * (1 - sstep(20.0, 23.5, x));
function sec(x) { const t = FT(x), b = FB(x), yc = (t + b) / 2 - YCK(x); return { w: FW(x), yc, hu: t - yc, hd: yc - b, hh: (t - b) / 2, nu: NU(x), nl: NL(x) }; }
function fpt(x, t, off) {
  const s = sec(x), st = Math.sin(t), ct = Math.cos(t), up = st >= 0, n = up ? s.nu : s.nl, h = up ? s.hu : s.hd, e = 2 / n, a = spow(ct, e), b = spow(st, e);
  let y = s.yc + h * b, z = s.w * a;
  if (off) { const nz = spow(a, n - 1) / s.w, ny = spow(b, n - 1) / h, l = Math.hypot(nz, ny) || 1; y += off * ny / l; z += off * nz / l; }
  return [x, y, z];
}
const fv3 = (x, t, off) => { const p = fpt(x, t, off); return V(p[0], p[1], p[2]); };
function halfW(x, y, inset) { const s = sec(x), up = y >= s.yc, q = (y - s.yc) / (up ? s.hu : s.hd), n = up ? s.nu : s.nl, aq = Math.abs(q); return aq >= 1 ? 0 : Math.max(0, s.w * Math.pow(1 - Math.pow(aq, n), 1 / n) - (inset || 0)); }
function yOfZ(x, z, up) { const s = sec(x), n = up ? s.nu : s.nl, q = Math.min(1, Math.abs(z) / s.w), h = (up ? s.hu : s.hd) * Math.pow(1 - Math.pow(q, n), 1 / n); return up ? s.yc + h : s.yc - h; }
function tOf(x, y, side) { const s = sec(x), up = y >= s.yc, q = clamp((y - s.yc) / (up ? s.hu : s.hd), -1, 1), n = up ? s.nu : s.nl, a = Math.asin(spow(q, n / 2)); return side > 0 ? a : PI - a; }
function tOfZ(x, z, up) { const s = sec(x), n = up ? s.nu : s.nl, a = Math.acos(spow(clamp(z / s.w, -1, 1), n / 2)); return up ? a : (-a < -PI / 2 ? TAU - a : -a); }
/* Wie loft(), aber nur der Teil ausserhalb des Rumpfs: Punkte, die im Rumpf lägen, werden knapp unter die Haut gehoben und
   Felder ganz im Rumpf weggelassen. Sonst hingen Rückenverkleidung und Rückengrat von innen gesehen in der Kabine. */
function loftOut(secs, n, seg, uvFn) {
  const as = range(0, TAU, seg || 20), e = 2 / (n || 2.6);
  const raw = (i, a) => { const s = secs[i]; return [s.x, (s.y0 + s.y1) / 2 + (s.y1 - s.y0) / 2 * spow(Math.sin(a), e), (s.z || 0) + s.w * spow(Math.cos(a), e)]; };
  const inside = p => Math.abs(p[2]) < halfW(p[0], p[1], 0.006);
  return gridGeo(secs.map((_, i) => i), as, (i, a) => { const p = raw(i, a); if (inside(p)) p[1] = yOfZ(p[0], p[2], true) - 0.006; return p; },
    { seam: true, uv: uvFn ? (i, a) => uvFn(raw(i, a)) : null, skip: (i0, i1, a0, a1) => inside(raw(i0, a0)) && inside(raw(i0, a1)) && inside(raw(i1, a0)) && inside(raw(i1, a1)) });
}
const NT = LOW ? 96 : 144;
const TS = range(-PI / 2, 3 * PI / 2, NT);
const FLOOR = -0.78;                      // Oberkante Kabinenboden = Türschwelle (rund 1,2 m über dem Vorfeld)
const skinUV = (xx, t) => [xx / LEN, (t + PI / 2) / TAU];

/* ====================== LACKIERUNG UND AUSSCHNITTE ====================== */
const ANIM = { flaps: [], ail: [], spoil: [], elev: [], rud: [], gearM: [], gearN: null, mDoors: [], nDoors: [], links: [], doors: [], props: [], blades: [], boots: [], steer: null };
/* Lackierung ATPLReady «Horizont» (vom Nutzer am A321neo gewählt, gilt für alle Flugzeuge): weisser Rumpf über nachtblauem Bauch,
   dazwischen ein signalblaues Band (der Horizont des Fluglageanzeigers), das nach hinten breiter wird und mit der Pfeilung der
   Seitenflosse über den Rücken ins Leitwerk steigt. Gondeln, Heck und Leitwerk nachtblau, weisser Ring mit AR-Monogramm. */
const LIV = { navy: '#081446', sky: '#0868e2', tail: '#0b1a47', night: '#0b1a47', white: '#f4f5f6' }, NIGHT = 0x0b1a47;
/* LVH(x): Oberkante des dunklen Bauchs in der Seitenansicht; ab x 24,8 läuft sie parallel zur Flossenvorderkante (x = 24,50 + 0,567 y) */
const LVH = pchip([[1.4, -1.06], [2.5, -0.93], [4.0, -0.80], [7.0, -0.66], [11, -0.58], [17, -0.54], [20.5, -0.48], [22.0, -0.36], [23.2, -0.12], [24.0, 0.12], [24.55, 0.42], [24.95, 0.80], [25.26, 1.345], [25.80, 2.3], [26.31, 3.2], [33, 3.3]]);
/* Oberkante des Bands: LVH um die Bandbreite senkrecht nach oben-vorn versetzt (0,05 m am Bug, 0,36 m am Heck) */
function livUp(x) { const s = (LVH(x + 0.01) - LVH(x - 0.01)) / 0.02, d = 0.05 + 0.31 * sstep(11, 24, x), l = Math.hypot(1, s); return [x - d * s / l, LVH(x) + d / l]; }
const LIVX = []; for (let x = 1.4; x <= 30.0001; x += 0.05) LIVX.push(x);
/* Ring mit AR-Monogramm um (cx, cy), Ringradius R in Pixeln */
function livMono(q, cx, cy, R, col) {
  q.save(); q.strokeStyle = col; q.lineWidth = R * 0.06; q.beginPath(); q.arc(cx, cy, R, 0, TAU); q.stroke();
  const h = R * 0.98, ox = cx + 0.02 * h, oy = cy + 0.5 * h, P = (x, y) => [ox + x * h, oy - y * h];
  q.lineWidth = 0.118 * h; q.lineJoin = 'miter'; q.miterLimit = 6; q.lineCap = 'butt';
  const line = pts => { q.beginPath(); pts.forEach((p, i) => { const r = P(p[0], p[1]); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.stroke(); };
  line([[-0.60, 0], [-0.24, 1.0], [-0.11, 0]]); line([[-0.47, 0.34], [-0.15, 0.34]]);
  q.beginPath(); { const a = P(0.05, -0.0), b = P(0.05, 1.0), c1 = P(0.30, 1.0), r = 0.255 * h, m = P(0.30, 0.49);
    q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.lineTo(c1[0], c1[1]); q.arc(m[0], m[1] - r, r, -PI / 2, PI / 2); const d = P(0.05, 0.49); q.lineTo(d[0], d[1]); } q.stroke();
  line([[0.25, 0.49], [0.55, 0]]);
  q.restore();
}
const FONT_LIV = '"Montserrat", "Helvetica Neue", Helvetica, Arial, sans-serif';
/* Türen: Mitte x, Breite, Unter- und Oberkante, Seite (+1 links, -1 rechts). Lage aus der Seitenansicht zurückgerechnet.
   Rechts vorn liegen zwei Türen: die glatte Gepäcktür gleich hinter dem Cockpit und dahinter der Notausstieg mit Fenster. */
const DOORS = [
  { id: 'L1', nm: 'Vordere Passagiertür mit Treppe', x: 5.01, w: 0.84, y0: FLOOR, y1: 0.98, side: 1, stair: true },
  { id: 'R1', nm: 'Vordere Gepäcktür', x: 5.01, w: 0.76, y0: -0.665, y1: 0.745, side: -1 },
  { id: 'R1N', nm: 'Vorderer Notausstieg', x: 6.615, w: 0.63, y0: FLOOR, y1: 0.68, side: -1, win: true, exit: true },
  { id: 'L2', nm: 'Hintere Passagiertür', x: 21.77, w: 0.72, y0: FLOOR, y1: FLOOR + 1.60, side: 1, win: true },
  { id: 'R2', nm: 'Hintere Servicetür', x: 21.77, w: 0.74, y0: FLOOR, y1: FLOOR + 1.51, side: -1, win: true },
  { id: 'L3', nm: 'Hintere Gepäcktür', x: 23.65, w: 1.37, y0: -0.50, y1: 0.80, side: 1 }
];
/* Kabinenfenster: klein und hochkant (0,22 x 0,32 m), Mitte 1,07 m über dem Kabinenboden, Teilung 0,508 m (20 Zoll).
   Am Seitenfoto ausgezählt: vordere Gruppe ab x 7,70 und hintere Gruppe bis x 21,07; zwischen beiden (unter dem Flügel) ist
   eine Lücke um 0,16 m breiter. Links 30 Fenster (drei mehr vorn), rechts 27 und das Fenster im Notausstieg. */
const WIN = { y0: 0.125, y1: 0.445, w: 0.22, r: 0.10, p: 0.508 }, WINL = [], WINR = [];
for (let i = -3; i <= 15; i++) { WINL.push(7.70 + i * WIN.p); if (i >= 0) WINR.push(7.70 + i * WIN.p); }
for (let k = 10; k >= 0; k--) { WINL.push(21.07 - k * WIN.p); WINR.push(21.07 - k * WIN.p); }
const WINX = WINL, winOf = side => side > 0 ? WINL : WINR;
/* Cockpitscheiben der linken Seite: {x, z} auf dem Rücken, {x, y} auf der Seite. Je Seite eine ebene Frontscheibe und
   EIN langes Seitenfenster; der Pfosten dazwischen läuft parallel zur Frontscheibe. Brüstung 0,475 m, Oberkante 0,865 m. */
const CWIN = [
  [{ x: 1.885, z: 0.045 }, { x: 2.37, y: 0.475 }, { x: 2.785, y: 0.865 }, { x: 2.315, z: 0.045 }],
  [{ x: 2.51, y: 0.475 }, { x: 3.46, y: 0.47 }, { x: 3.447, y: 0.74 }, { x: 3.403, y: 0.82 }, { x: 3.313, y: 0.855 }, { x: 2.905, y: 0.865 }]
];
const RADX = 1.30;                         // Radom-Fuge
/* Bugfahrwerksschacht im Bauch: Länge, halber Umfangswinkel, Klappenteilung (vorn schliessend, hinten offen bleibend) */
const NGBAY = { x0: 1.00, x1: 2.20, a: 0.27, segs: [[1.00, 1.74, true], [1.74, 2.20, false]] };
const cwT = (p, side) => p.z != null ? (side > 0 ? tOfZ(p.x, p.z, true) : PI - tOfZ(p.x, p.z, true)) : tOf(p.x, p.y, side);
/* Kanten einer Cockpitscheibe: gerade im Raum, also (x, z) oder (x, y) linear teilen und erst dann auf den Umfang abbilden */
function cwEdge(w, side, n) { const o = []; n = n || 12; for (let i = 0; i < w.length; i++) { const a = w[i], b = w[(i + 1) % w.length];
  for (let k = 0; k < n; k++) { const f = k / n, x = lerp(a.x, b.x, f);
    if (a.z != null && b.z != null) o.push([x, cwT({ x, z: lerp(a.z, b.z, f) }, side)]);
    else { const ya = a.z != null ? yOfZ(a.x, a.z, true) : a.y, yb = b.z != null ? yOfZ(b.x, b.z, true) : b.y; o.push([x, tOf(x, Math.min(lerp(ya, yb, f), FT(x) - 0.002), side)]); } } }
  return o; }

const SKIN = (function () {
  const NX = LOW ? 2048 : 4096, NY = LOW ? 512 : 1024, K = NX / 4096;
  const mk = bg => { const cv = document.createElement('canvas'); cv.width = NX; cv.height = NY; const q = cv.getContext('2d'); q.fillStyle = bg; q.fillRect(0, 0, NX, NY); return q; };
  const C = mk(LIV.white), A = mk('#fff'), G = mk('#000');
  const P = (x, t) => [x / LEN * NX, (1 - (t + PI / 2) / TAU) * NY];
  const poly = pts => { const o = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; for (let k = 0; k < 10; k++) { const f = k / 10; o.push(P(lerp(a[0], b[0], f), lerp(a[1], b[1], f))); } } return o; };
  const path = (q, pp, open) => { q.beginPath(); pp.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); if (!open) q.closePath(); };
  const fill = (q, pp, col) => { path(q, pp); q.fillStyle = col; q.fill(); };
  const stroke = (q, pp, col, lw, open) => { path(q, pp, open); q.strokeStyle = col; q.lineWidth = lw * K; q.lineJoin = 'round'; q.stroke(); };
  /* abgerundetes Rechteck auf der Seite in (x, y) */
  const rr = (x0, x1, y0, y1, r, side) => { const o = [], n = 6;
    const corner = (cx, cy, a0) => { for (let k = 0; k <= n; k++) { const a = a0 + k / n * PI / 2; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
    corner(x1 - r, y0 + r, -PI / 2); corner(x1 - r, y1 - r, 0); corner(x0 + r, y1 - r, PI / 2); corner(x0 + r, y0 + r, PI);
    return o.map(p => P(p[0], tOf(p[0], p[1], side))); };
  /* Längslinie auf Höhe y von xa bis xb */
  const lng = (xa, xb, y, side) => { const o = []; for (let x = xa; x <= xb + 1e-6; x += 0.25) o.push(P(x, tOf(x, y, side))); return o; };
  /* Bauch leicht abgedunkelt, damit der Rumpf Tiefe bekommt */
  { const g = C.createLinearGradient(0, NY * 0.80, 0, NY); g.addColorStop(0, 'rgba(120,128,136,0)'); g.addColorStop(1, 'rgba(120,128,136,.20)'); C.fillStyle = g; C.fillRect(0, NY * 0.80, NX, NY * 0.2);
    const h = C.createLinearGradient(0, 0, 0, NY * 0.2); h.addColorStop(0, 'rgba(120,128,136,.20)'); h.addColorStop(1, 'rgba(120,128,136,0)'); C.fillStyle = h; C.fillRect(0, 0, NX, NY * 0.2); }
  /* Lackierung Horizont: erst das Band, dann der nachtblaue Bauch darüber (beide Seiten, in der Seitenansicht gezeichnet) */
  SIDES.forEach(side => {
    const keel = side > 0 ? -PI / 2 : 3 * PI / 2, T2 = p => P(p[0], tOf(clamp(p[0], 0.05, FLEN), p[1], side));
    fill(C, LIVX.map(x => T2(livUp(x))).concat(LIVX.slice().reverse().map(x => T2([x, LVH(x) - 0.04]))), LIV.sky);
    fill(C, LIVX.map(x => T2([x, LVH(x)])).concat([P(LEN, tOf(FLEN, 3.3, side)), P(LEN, keel), P(1.4, keel)]), LIV.night);
  });
  /* Spantfugen (Blechstösse) sehr dezent */
  C.fillStyle = 'rgba(110,120,130,.13)'; for (let x = 4.152; x < 24.5; x += 1.024) { const a = P(x, -PI / 2); C.fillRect(a[0], 0, Math.max(1, K * 1.2), NY); }
  SIDES.forEach(side => {
    /* Längsstösse */
    [[4.2, 24.5, -0.80], [3.6, 26.5, 0.95], [3.0, 24.0, -0.22]].forEach(l => stroke(C, lng(l[0], l[1], l[2], side), 'rgba(110,120,130,.16)', 1.3, true));
    /* Kabinenfenster mit hellgrauem Rahmen */
    winOf(side).forEach(x => { const p = rr(x - WIN.w / 2, x + WIN.w / 2, WIN.y0, WIN.y1, WIN.r, side); fill(A, p, '#000'); fill(G, p, '#fff');
      stroke(C, rr(x - WIN.w / 2 - 0.025, x + WIN.w / 2 + 0.025, WIN.y0 - 0.025, WIN.y1 + 0.025, WIN.r + 0.02, side), 'rgba(150,158,166,.55)', 1.6); stroke(C, p, '#59626b', 2.6); });
    /* Cockpitscheiben: dunkle Dichtung, dahinter schmaler grauer Rahmen */
    CWIN.forEach(w => { const pts = cwEdge(w, side).map(q => P(q[0], q[1])); stroke(C, pts, '#8d959d', 11); fill(A, pts, '#000'); fill(G, pts, '#fff'); stroke(C, pts, '#22272d', 5); });
    /* Türen */
    DOORS.filter(d => d.side === side).forEach(d => {
      const p = rr(d.x - d.w / 2, d.x + d.w / 2, d.y0, d.y1, 0.11, side); stroke(C, p, '#5d6670', 3.4);
      /* Türausschnitt in der Haut; das Türblatt selbst (eigenes Bauteil) trägt dieselbe Textur ohne Ausschnitt */
      fill(A, rr(d.x - d.w / 2 + 0.012, d.x + d.w / 2 - 0.012, d.y0 + 0.012, d.y1 - 0.012, 0.10, side), '#000');
      if (d.win) { const w = rr(d.x - 0.095, d.x + 0.095, WIN.y0 + 0.01, WIN.y1 - 0.03, 0.08, side); fill(C, w, '#141c26'); stroke(C, w, '#59626b', 2.4); }
      /* Griffmulde */
      stroke(C, rr(d.x - 0.09, d.x + 0.09, d.y0 + (d.y1 - d.y0) * 0.36, d.y0 + (d.y1 - d.y0) * 0.36 + 0.07, 0.03, side), '#7b848d', 2);
    });
    /* Servicedeckel und Sondenflächen */
    [[1.55, 1.85, -0.58, -0.36], [7.6, 8.1, -0.98, -0.80], [18.6, 19.1, -0.98, -0.78], [26.0, 26.6, 0.45, 0.85]].forEach(r => stroke(C, rr(r[0], r[1], r[2], r[3], 0.04, side), 'rgba(120,130,140,.6)', 2));
    /* Radom-Fuge */
    const rad = []; for (let t = -PI / 2; t <= PI / 2 + 1e-6; t += PI / 30) rad.push(P(RADX + 0.07 * Math.sin(t), side > 0 ? t : PI - t));
    stroke(C, rad, '#98a1aa', 3, true);
  });
  /* Ausschnitt für den Bugfahrwerksschacht (liegt auf der Texturnaht am Bauch) */
  { const a = P(NGBAY.x0, -PI / 2), b = P(NGBAY.x1, -PI / 2), h = NGBAY.a / TAU * NY; A.fillStyle = '#000'; A.fillRect(a[0], 0, b[0] - a[0], h); A.fillRect(a[0], NY - h, b[0] - a[0], h); }
  /* Radom eine Spur grauer als der Lack */
  { const b = P(RADX - 0.06, 3 * PI / 2); C.fillStyle = 'rgba(150,158,166,.22)'; C.fillRect(0, 0, b[0], NY); }
  const tex = new T.CanvasTexture(C.canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const aTex = new T.CanvasTexture(A.canvas), gTex = new T.CanvasTexture(G.canvas); aTex.anisotropy = gTex.anisotropy = 4;
  return { tex, aTex, gTex };
})();

/* Schriftzug „ATPLReady“ als eigene Folie über den vorderen Fenstern */
const TITLE = (function () {
  const capH = 0.40, yB = 0.60, x0 = 5.78, k = LOW ? 170 : 320, fs = capH / 0.70 * k;
  const q0 = document.createElement('canvas').getContext('2d');
  q0.font = '700 ' + fs + 'px ' + FONT_LIV; const w1 = q0.measureText('ATPL').width;
  q0.font = '600 ' + fs + 'px ' + FONT_LIV; const w2 = q0.measureText('Ready').width;
  const pad = 0.05 * k, gap = 0.03 * fs, yT = yB + capH * 1.12, yL = yB - capH * 0.40;
  const cvs = document.createElement('canvas'); cvs.width = Math.ceil(w1 + gap + w2 + 2 * pad); cvs.height = Math.ceil((yT - yL) * k);
  const q = cvs.getContext('2d'), by = (yT - yB) * k; q.textBaseline = 'alphabetic';
  q.font = '700 ' + fs + 'px ' + FONT_LIV; q.fillStyle = LIV.navy; q.fillText('ATPL', pad, by);
  q.font = '600 ' + fs + 'px ' + FONT_LIV; q.fillStyle = LIV.sky; q.fillText('Ready', pad + w1 + gap, by);
  const tex = new T.CanvasTexture(cvs); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  return { tex, x0, x1: x0 + cvs.width / k, yT, yL };
})();

let c;
c = comp({
  id: 'rumpf', name: 'Rumpfhaut', short: 'Rumpf', cat: 'Struktur', ata: '53', color: 0xf0f2f4, clip: true, cast: true, recv: true, anchor: [8.2, 1.5, 0.6],
  text: 'Der Rumpf der Dash 8-400 ist eine Halbschalenbauweise aus Aluminium. Der Querschnitt ist oben ein Halbkreis, der Bauch ist abgeflacht. Vorn sitzt das tief heruntergezogene Radom mit dem Wetterradar, dahinter das Zwei-Mann-Cockpit, dann die Druckkabine mit vier Sitzen pro Reihe (2 + 2). Hinter der Kabine liegt das hintere Gepäckabteil, das Heck steigt lang zum Leitwerk an. Der Flügel liegt oben auf dem Rumpf (Schulterdecker), deshalb liegt der Rumpf tief über dem Vorfeld und die Treppe in der vorderen Tür reicht zum Einsteigen.',
  facts: [['Länge', '32,83 m'], ['Rumpfbreite', '2,69 m'], ['Rumpfhöhe', '2,53 m (Bauch abgeflacht)'], ['Kabinenbreite', '2,51 m'], ['Kabinenhöhe', '1,95 m'], ['Druckdifferenz', 'höchstens ca. 5,5 psi (0,38 bar)'], ['Werkstoff', 'Aluminiumlegierungen, Verkleidungen aus Verbundwerkstoff']],
  parts: ['Aussenhaut', 'Radom', 'Kabinenfenster', 'Cockpitscheiben', 'Heckkonus', 'Flügel-Rumpf-Verkleidung', 'Seitliche Bauchverkleidung']
});
(function () {
  const xs = uniq([].concat(stepsBy(0, 0.12, 0.02), stepsBy(0.12, 1.2, 0.05), stepsBy(1.2, 1.7, 0.07), stepsBy(1.7, 2.9, 0.04), stepsBy(2.9, 4.8, 0.07), stepsBy(4.8, 20.0, 0.45), stepsBy(20.0, FLEN, 0.20)));
  const g = gridGeo(xs, TS, (xx, t) => fpt(xx, t), { uv: skinUV, seam: true });
  const mO = c.m(0xffffff, paint({ map: SKIN.tex })), mI = c.m(0xb9bfc4, { metal: 0.1, rough: 0.8, side: T.BackSide });
  [mO, mI].forEach(m => { m.alphaMap = SKIN.aTex; m.alphaTest = 0.5; });
  const skin = c.add(g, mO, null, 'Aussenhaut'); c.add(g, mI, null, 'Aussenhaut, Innenseite', { cast: false, recv: false });
  skin.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, alphaMap: SKIN.aTex, alphaTest: 0.5 });
  /* Schriftzug: links von vorn nach hinten lesbar, rechts ebenso von aussen */
  const xsT = stepsBy(TITLE.x0, TITLE.x1, 0.08), xm = (TITLE.x0 + TITLE.x1) / 2, mT = c.m(0xffffff, { map: TITLE.tex, metal: 0, rough: 0.8, side: T.FrontSide, env: 0.3 });
  mT.transparent = true; mT.depthWrite = false; mT.polygonOffset = true; mT.polygonOffsetFactor = -2; mT.polygonOffsetUnits = -2;
  SIDES.forEach(side => {
    const ts = range(tOf(xm, TITLE.yL, side), tOf(xm, TITLE.yT, side), 24);
    const gT = gridGeo(xsT, ts, (xx, t) => fpt(xx, t, 0.002), { flip: side < 0, uv: (xx, t) => { const u = (xx - TITLE.x0) / (TITLE.x1 - TITLE.x0); return [side > 0 ? u : 1 - u, (fpt(xx, t)[1] - TITLE.yL) / (TITLE.yT - TITLE.yL)]; } });
    c.add(gT, mT, null, 'Schriftzug ATPLReady', { cast: false });
  });
  /* Scheiben: von aussen dunkel spiegelnd, von innen fast klar */
  const gg = gridGeo(uniq(stepsBy(1.8, 3.56, 0.04).concat(stepsBy(5.9, 22.4, 0.25))), TS, (xx, t) => fpt(xx, t, -0.012), { uv: skinUV, skip: (x0, x1) => x0 >= 3.56 - 1e-6 && x1 <= 5.9 + 1e-6 });
  const mG1 = c.m(0x0b1620, { metal: 0.9, rough: 0.06, op: 0.88, side: T.FrontSide }), mG2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.12, side: T.BackSide });
  [mG1, mG2].forEach(m => { m.alphaMap = SKIN.gTex; m.alphaTest = 0.5; m.envMapIntensity = 1.1; });
  c.add(gg, mG1, null, 'Fensterscheibe', { cast: false }); c.add(gg, mG2, null, 'Fensterscheibe', { cast: false });
  /* Flügel-Rumpf-Verkleidung auf dem Rücken (der Flügel liegt oben auf): vorn steil, höchster Punkt 0,47 m über dem Rumpfrücken,
     hinter dem Flügel läuft sie bis x 19 in den Rücken aus; dahinter sitzt nur noch der schmale Rückengrat. */
  const secs = []; range(12.20, 19.0, 40).forEach(x => {
    const u = clamp((x - 12.20) / 6.6, 0, 1), sh = Math.pow(Math.sin(PI * Math.pow(u, 0.55)), 0.6), e = sstep(17.4, 19.0, x);
    secs.push({ x, y0: 0.70, y1: 1.345 + 0.47 * sh, w: (0.62 + 0.52 * sh) * lerp(1, 0.72, e) });
  });
  c.add(loftOut(secs, 2.7, 44), c.m(0xf4f5f6, paint()), null, 'Flügel-Rumpf-Verkleidung');
  /* Seitliche Bauchverkleidungen hinter dem Flügel: flache Kästen an der unteren Rumpfseite, vorn spitz, hinten stumpf */
  SIDES.forEach(side => {
    const vs = [[16.20, 0.02], [16.50, 0.08], [16.85, 0.14], [17.2, 0.145], [20.2, 0.145], [20.50, 0.13], [20.62, 0.04]].map(q => { const zi = 0.96; return { x: q[0], y0: -1.09, y1: -0.80, w: q[1], z: side * (zi + q[1]) }; });
    c.add(loft(vs, 4.5, 20), c.m(NIGHT, paint()), null, 'Seitliche Bauchverkleidung');
  });
  /* Heckkonus: stumpfes, rundes Ende mit APU-Auslass */
  { const e = sec(FLEN); c.add(sph(1, FLEN - 0.005, e.yc, 0, 0.115, e.hu, e.w, 18, 14), c.m(NIGHT, paint()), null, 'Heckkonus');
    c.add(cyl(0.05, 0.05, 0.05, 'x', FLEN + 0.105, e.yc, 0, 16), c.m(0x33383e, { metal: 0.6, rough: 0.5 }), null, 'APU-Auslass'); }
  /* Scheibenwischer: in Parkstellung waagrecht unter der Frontscheibe, Arm zur Mitte zeigend */
  const mw = c.m(0x1b1f24, { metal: 0.4, rough: 0.5 });
  SIDES.forEach(side => { const tz = (x, z) => side > 0 ? tOfZ(x, z, true) : PI - tOfZ(x, z, true), a = fv3(2.31, tOf(2.31, 0.43, side), 0.014), b = fv3(1.89, tz(1.89, 0.13), 0.014);
    c.add(rod(a, b, 0.007, 6), mw, null, 'Scheibenwischer'); c.add(sph(0.022, a.x, a.y, a.z, 1, 1, 1, 8, 6), mw, null, 'Scheibenwischer'); });
})();
/* ====================== FLÜGEL, LEITWERK, GONDELN ====================== */
/* Profil: NACA-Vierziffer-Dicke mit leichter Wölbung; f = Anteil der Flügeltiefe, up = Ober- (true) oder Unterseite */
const nacaT = f => 5 * (0.2969 * Math.sqrt(Math.max(0, f)) - 0.126 * f - 0.3516 * f * f + 0.2843 * f * f * f - 0.1036 * f * f * f * f);
const camb = (f, m) => { const p = 0.4; return f < p ? m / (p * p) * (2 * p * f - f * f) : m / ((1 - p) * (1 - p)) * (1 - 2 * p + 2 * p * f - f * f); };
/* Tragflügel (aus der Draufsicht von unten vermessen): durchgehend gerade zugespitzt, Vorderkante 4,3° gepfeilt,
   Hinterkante 4,3° nach vorn laufend; Tiefe in der Mitte 3,30 m, an der Spitze 1,18 m (ergibt 63,6 m² bei 28,42 m Spannweite).
   Randkappe schräg geschnitten: die Vorderkante endet 0,5 m vor der Spitze. V-Form 2,3° ab der Gondel (am Boden gemessen). */
const SB = 4.95, ST = 14.21, ZN = 4.40, SR = 13.72;  // Knick aussen an der Gondel, Flügelspitze, Gondelmitte (seitlich), Beginn der Randkappe
const WLE = 13.42, WCR = 3.30, WCT = 1.176;          // Vorderkante in der Mitte, Flügeltiefe in der Mitte und an der Spitze
const wCh0 = s => lerp(WCR, WCT, s / ST), wRake = s => s > SR ? 0.90 * (s - SR) / (ST - SR) : 0;
const W = {
  le: s => WLE + 0.075 * s + wRake(s) * wCh0(s),
  ch: s => wCh0(s) * (1 - wRake(s)),
  y: s => 1.49 + (s > SB ? (s - SB) * Math.tan(2.3 * D2R) : 0),
  th: s => lerp(0.165, 0.13, clamp((s - 1) / 13, 0, 1)),
  cam: 0.022, tip: ST
};
const tipK = (F, s) => { const a = F.tip - 0.16; return s <= a ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow((s - a) / 0.16, 2))); };
function foilPt(F, s, f, up, side) {
  const ch = F.ch(s), k = tipK(F, s), t = F.th(s) * nacaT(f) * k * (up ? 1 : -1);
  return [F.le(s) + f * ch + (1 - k) * 0.06 * ch, F.y(s) + ch * (camb(f, F.cam) * k + t), s * (side || 1)];
}
/* Fläche eines Spannweitenbereichs [s0, s1] von der Vorderkante bis fMax (unten herum nach oben) */
function wingSurf(F, s0, s1, fMax, ds, side, fMin) {
  fMin = fMin || 0;
  const ss = uniq(stepsBy(s0, s1, ds || 0.25).concat(F.tip <= s1 + 1e-6 ? range(F.tip - 0.16, F.tip, 6) : []).filter(s => s >= s0 - 1e-6 && s <= s1 + 1e-6));
  const us = range(0, 1, 40);
  const fOf = u => { const w = Math.abs(2 * u - 1); return fMin + (fMax - fMin) * (1 - Math.cos(w * PI / 2)); };
  const g = gridGeo(ss, us, (s, u) => foilPt(F, s, fOf(u), u > 0.5, side), { flip: side < 0, uv: (s, u) => [fOf(u), s / 15] });
  return g;
}
/* Rückwand bei f (zwischen Ober- und Unterseite), z. B. Hinterholm hinter einer Klappe */
function wingWall(F, s0, s1, f, side) {
  return gridGeo(stepsBy(s0, s1, 0.3), [0, 1], (s, v) => { const a = foilPt(F, s, f, false, side), b = foilPt(F, s, f, true, side); return [a[0], lerp(a[1], b[1], v), a[2]]; }, { flip: side > 0 });
}
/* Endrippe eines Bereichs bei s, von f0 bis f1 */
function wingRib(F, s, f0, f1, side) {
  return gridGeo(range(f0, f1, 10), [0, 1], (f, v) => { const a = foilPt(F, s, f, false, side), b = foilPt(F, s, f, true, side); return [a[0], lerp(a[1], b[1], v), a[2]]; });
}
/* Ruderfläche mit rundem Nasenradius: von f0 bis 1, bezogen auf die Profildicke des Flügels */
function surfGeo(F, s0, s1, f0, side, ds) {
  const ss = stepsBy(s0, s1, ds || 0.3), us = range(0, 1, 26);
  const pt = (s, u) => {
    const w = Math.abs(2 * u - 1), g = 1 - Math.cos(w * PI / 2), f = f0 + 0.012 + g * (1 - f0 - 0.012);
    const ch = F.ch(s), k = tipK(F, s), nose = Math.sqrt(clamp(g / 0.10, 0, 1)), t = F.th(s) * nacaT(f) * k * nose * 0.97 * (u > 0.5 ? 1 : -1);
    return [F.le(s) + f * ch, F.y(s) + ch * (camb(f, F.cam) * k + t), s * side];
  };
  return gridGeo(ss, us, pt, { flip: side < 0 });
}
const WINGC = 0xe3e6e9;
c = comp({
  id: 'fluegel', name: 'Tragflügel', short: 'Flügel', cat: 'Struktur', ata: '57', color: WINGC, cast: true, recv: true, anchor: [14.6, 2.0, 9.5],
  text: 'Der Flügel der Dash 8-400 ist ein schlanker, gerader Schulterdecker-Flügel mit grosser Streckung. Er besteht aus einem durchgehenden Mittelkasten über dem Rumpf und zwei Aussenflügeln, die an der Gondel ansetzen. Der Holmkasten ist zugleich Integraltank. Vorn tragen Innen- und Aussenflügel pneumatische Enteisungsmatten (die schwarzen Streifen), hinten sitzen doppelt spaltige Landeklappen, aussen die Querruder und oben die Störklappen.',
  facts: [['Spannweite', '28,42 m'], ['Flügelfläche', '63,1 m²'], ['Streckung', 'ca. 12,8'], ['Pfeilung', 'Vorderkante 4°, Viertellinie praktisch gerade'], ['Zuspitzung', '3,30 m in der Mitte, 1,18 m an der Spitze'], ['V-Form', 'aussen ca. 2,5°'], ['Bauart', 'Zweiholmkasten, Integraltanks']],
  parts: ['Mittelkasten', 'Innenflügel', 'Aussenflügel', 'Hinterholm', 'Flügelspitze', 'Positionslichter']
});
const ZONES = [[0.95, 1.45, 1], [1.45, 3.85, 0.71, 'fi'], [3.85, 4.95, 1], [4.95, 10.85, 0.71, 'fo'], [10.85, 11.00, 1], [11.00, 13.50, 0.73, 'ail'], [13.50, ST, 1]];
(function () {
  const m = c.m(WINGC, paint({ rough: 0.45, side: T.DoubleSide })), mw = c.m(0x8d949b, { metal: 0.3, rough: 0.6 });
  SIDES.forEach(side => {
    ZONES.forEach(zn => {
      c.add(wingSurf(W, zn[0], zn[1], zn[2], 0.25, side, 0), m, null, zn[3] ? 'Flügelkasten' : 'Flügel');
      if (zn[2] < 1) {
        c.add(wingWall(W, zn[0], zn[1], zn[2], side), mw, null, 'Hinterholm');
        c.add(wingRib(W, zn[0], zn[2], 1, side), mw, null, 'Endrippe'); c.add(wingRib(W, zn[1], zn[2], 1, side), mw, null, 'Endrippe');
      }
    });
    /* Positionslichter an der Spitze: links rot, rechts grün */
    c.add(sph(0.05, W.le(SR + 0.06) + 0.03, W.y(SR) + 0.035, (SR + 0.06) * side, 1.5, 0.6, 0.9), c.m(side > 0 ? 0xff2020 : 0x20ff50, { glow: side > 0 ? 0xff2020 : 0x20ff50, gi: 0.6, rough: 0.2 }), null, 'Positionslicht');
  });
})();

/* ---------- Landeklappen, Querruder, Störklappen ---------- */
c = comp({
  id: 'klappen', name: 'Landeklappen', short: 'Klappen', cat: 'Flugsteuerung', ata: '27', color: 0x8ab4d8, cast: true, recv: true, anchor: [16.6, 1.4, 7.5],
  text: 'Vier doppelt spaltige Fowler-Klappen (je zwei pro Seite, innen und aussen der Gondel) fahren nach hinten aus und klappen ab. Sie vergrössern Fläche und Wölbung, damit die Dash 8-400 trotz ihres schnellen Reiseflügels mit rund 120 kt landen kann. Angetrieben werden sie hydraulisch aus System Nr. 1, mechanisch über Wellen synchronisiert; der Hebel hat die Stufen 0, 5, 10, 15 und 35.',
  facts: [['Stellungen', '0, 5, 10, 15, 35°'], ['Bauart', 'doppelt spaltig, Fowler'], ['Antrieb', 'Hydraulik Nr. 1, Antriebseinheit im Rumpf, Wellen und Spindeln'], ['Schutz', 'Asymmetrie-Abschaltung']],
  parts: ['Innenklappe', 'Aussenklappe', 'Klappenschienen', 'Antriebswelle']
});
(function () {
  const m = c.m(0xdfe2e5, paint({ rough: 0.45, side: T.DoubleSide })), mt = c.m(0xd9dcdf, paint({ rough: 0.5, side: T.DoubleSide }));
  SIDES.forEach(side => {
    [[1.47, 3.83, 'Innenklappe', []], [4.97, 10.83, 'Aussenklappe', [7.20, 9.90]]].forEach(q => {
      const f0 = 0.71, sa = q[0], sb = q[1];
      const pA = foilPt(W, side > 0 ? sa : sb, f0 + 0.03, false, side), pB = foilPt(W, side > 0 ? sb : sa, f0 + 0.03, false, side);
      const pv = pivot(c.g, V(pA[0], pA[1], pA[2]), V(pB[0], pB[1], pB[2]));
      c.add(surfGeo(W, sa, sb, f0, side), m, pv.inner, q[2]);
      [sa + 0.08, sb - 0.08].forEach(s => c.add(wingRib(W, s, f0 + 0.015, 0.99, side), m, pv.inner, q[2]));
      /* Vorflügelchen der Doppelspaltklappe (Vane): fährt mit */
      ANIM.flaps.push({ p: pv, side, ch: W.ch((sa + sb) / 2) });
      /* Schienenverkleidungen: zwei grosse, kanuförmige Verkleidungen unter jeder Aussenklappe (innen laufen die Schienen in Rumpf und Gondel) */
      q[3].forEach(s => {
        const a = foilPt(W, s, 0.40, false, side), L = W.ch(s) * 0.60 + 0.32;
        c.add(loft(range(0, 1, 12).map(u => { const sh = Math.pow(Math.sin(PI * Math.pow(u, 0.72)), 0.8); return { x: a[0] + u * L, y0: a[1] - 0.03 - 0.25 * sh, y1: a[1] + 0.03, w: 0.025 + 0.085 * sh, z: s * side }; }), 2.2, 14), mt, null, 'Klappenschiene');
      });
    });
  });
})();
c = comp({
  id: 'querruder', name: 'Querruder', short: 'Querruder', cat: 'Flugsteuerung', ata: '27', color: 0x6fd0c0, cast: true, recv: true, anchor: [15.3, 2.2, 12.4],
  text: 'Die Querruder sitzen aussen an der Flügelhinterkante und werden mechanisch über Seilzüge vom Steuerhorn bewegt, ohne Hydraulik. Trimmklappen an den Querrudern erleichtern die Steuerkräfte. Zusammen mit den Roll-Störklappen ergeben sie die Rollsteuerung.',
  facts: [['Antrieb', 'mechanisch, Seilzüge (keine Hydraulik)'], ['Hilfen', 'Trimm- und Ausgleichsklappen'], ['Zusammenspiel', 'Roll-Störklappen ab kleinem Ausschlag']],
  parts: ['Querruder', 'Trimmklappe', 'Ruderscharniere']
});
(function () {
  const m = c.m(0xdfe2e5, paint({ rough: 0.45, side: T.DoubleSide }));
  SIDES.forEach(side => {
    const sa = 11.02, sb = 13.48, f0 = 0.73;
    const pA = foilPt(W, side > 0 ? sa : sb, f0 + 0.04, true, side), pB = foilPt(W, side > 0 ? sb : sa, f0 + 0.04, true, side), qA = foilPt(W, side > 0 ? sa : sb, f0 + 0.04, false, side), qB = foilPt(W, side > 0 ? sb : sa, f0 + 0.04, false, side);
    const pv = pivot(c.g, V(pA[0], (pA[1] + qA[1]) / 2, pA[2]), V(pB[0], (pB[1] + qB[1]) / 2, pB[2]));
    c.add(surfGeo(W, sa, sb, f0, side), m, pv.inner, 'Querruder');
    [sa, sb].forEach(s => c.add(wingRib(W, s, f0 + 0.015, 0.99, side), m, pv.inner, 'Querruder'));
    ANIM.ail.push({ p: pv, side });
  });
})();
c = comp({
  id: 'spoiler', name: 'Störklappen', short: 'Spoiler', cat: 'Flugsteuerung', ata: '27', color: 0xe0a060, cast: true, recv: true, anchor: [15.2, 2.1, 7.0],
  text: 'Auf der Flügeloberseite liegen pro Seite zwei Roll-Störklappen (innen und aussen) und eine Boden-Störklappe. Die Roll-Störklappen fahren nur auf der Seite des abwärts gehenden Flügels aus und unterstützen die Querruder. Nach dem Aufsetzen fahren alle Störklappen als Lift Dumper aus, damit das Gewicht auf die Räder kommt und die Bremsen wirken.',
  facts: [['Roll-Störklappen', '2 pro Seite, hydraulisch (System 1 innen, System 2 aussen)'], ['Boden-Störklappen', '1 pro Seite, nur am Boden'], ['Steuerung', 'Spoiler Control Unit (SCU)']],
  parts: ['Roll-Störklappe innen', 'Roll-Störklappe aussen', 'Boden-Störklappe']
});
(function () {
  const m = c.m(0xe4e7ea, paint({ rough: 0.45, side: T.DoubleSide }));
  SIDES.forEach(side => {
    [[5.30, 7.95, 'roll', 'Roll-Störklappe innen'], [8.00, 10.65, 'roll', 'Roll-Störklappe aussen'], [1.60, 3.70, 'gnd', 'Boden-Störklappe']].forEach(q => {
      const f0 = 0.55, f1 = 0.71, sa = q[0], sb = q[1];
      const pA = foilPt(W, side > 0 ? sa : sb, f0, true, side), pB = foilPt(W, side > 0 ? sb : sa, f0, true, side);
      const pv = pivot(c.g, V(pA[0], pA[1], pA[2]), V(pB[0], pB[1], pB[2]));
      const g = gridGeo(stepsBy(sa, sb, 0.3), range(0, 1, 8), (s, u) => { const p = foilPt(W, s, lerp(f0, f1 + 0.03, u), true, side); return [p[0], p[1] + 0.004, p[2]]; }, { flip: side < 0 });
      c.add(g, m, pv.inner, q[3]);
      c.add(gridGeo(stepsBy(sa, sb, 0.3), [0, 1], (s, v) => { const p = foilPt(W, s, f1 + 0.03, true, side); return [p[0], p[1] + 0.004 - v * 0.03, p[2]]; }, { flip: side > 0 }), m, pv.inner, q[3]);
      ANIM.spoil.push({ p: pv, side, kind: q[2], inner: q[3].indexOf('innen') > 0 });
    });
  });
})();

/* ---------- Leitwerk (T-Leitwerk) ---------- */
/* Seitenflosse in (x, y), aus der Seitenansicht vermessen: h = Höhe über der Wurzel y 1.15; Vorderkante 29° gepfeilt,
   Hinterkante 19°. Das Höhenleitwerk sitzt 5,43 m über der Rumpfmitte; seine Hinterkante ist gerade, die Vorderkante 13° gepfeilt. */
const VT = { base: 1.15, h: 4.275, le: h => 27.043 + h * 0.567, ch: h => 3.925 - 0.208 * h, th: 0.145 };
const HT = { le: s => 29.24 + s * 0.228, ch: s => 2.57 - 0.228 * s, y: s => VT.base + VT.h, th: () => 0.11, cam: 0, tip: 4.635 };
/* Rückengrat: ab der Flügelverkleidung rund 0,2 m über dem Rumpfrücken, ab x 22 mit 8° ansteigend in die Flossenvorderkante */
const DORS = pchip([[16.2, 1.52], [17.0, 1.54], [20.0, 1.56], [22.0, 1.62], [23.0, 1.72], [24.0, 1.85], [26.0, 2.13], [27.76, 2.40]]);
/* Rückenflosse: Band und Nachtblau laufen vom Rumpf weiter über den Grat (Textur in der Seitenansicht, x 16..28, y 1.0..2.7) */
const DTEX = (function () {
  const NX = LOW ? 1024 : 2048, NY = NX / 8, cvs = document.createElement('canvas'); cvs.width = NX; cvs.height = NY;
  const q = cvs.getContext('2d'), P = p => [(p[0] - 16) / 12 * NX, (1 - (p[1] - 1.0) / 1.7) * NY];
  const fill = (pts, col) => { q.beginPath(); pts.forEach((p, i) => { const r = P(p); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.closePath(); q.fillStyle = col; q.fill(); };
  q.fillStyle = LIV.white; q.fillRect(0, 0, NX, NY);
  fill(LIVX.map(x => livUp(x)).concat(LIVX.slice().reverse().map(x => [x, LVH(x) - 0.04])), LIV.sky);
  fill(LIVX.map(x => [x, LVH(x)]).concat([[30, 3.3], [30, 0], [1.4, -2]]), LIV.night);
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
/* Seitenleitwerk-Textur: Nachtblau mit weissem Ring und AR-Monogramm */
const VTL = { xc: 30.10, yc: VT.base + 2.42, span: 2.30 };
const VTEX = (function () {
  const N = LOW ? 512 : 1024, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const q = cvs.getContext('2d'); q.fillStyle = LIV.tail; q.fillRect(0, 0, N, N);
  const cx = N / 2, cy = N / 2, R = N * 0.40;
  q.strokeStyle = '#fff'; q.lineWidth = N * 0.024; q.beginPath(); q.arc(cx, cy, R, 0, TAU); q.stroke();
  const h = R * 0.98, ox = cx + 0.02 * h, oy = cy + 0.5 * h, P = (x, y) => [ox + x * h, oy - y * h];
  q.lineWidth = 0.118 * h; q.lineJoin = 'miter'; q.miterLimit = 6; q.lineCap = 'butt';
  const line = pts => { q.beginPath(); pts.forEach((p, i) => { const r = P(p[0], p[1]); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.stroke(); };
  line([[-0.60, 0], [-0.24, 1.0], [-0.11, 0]]);
  line([[-0.47, 0.34], [-0.15, 0.34]]);
  q.beginPath(); { const a = P(0.05, -0.0), b = P(0.05, 1.0), c1 = P(0.30, 1.0), r = 0.255 * h, m = P(0.30, 0.49);
    q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.lineTo(c1[0], c1[1]); q.arc(m[0], m[1] - r, r, -PI / 2, PI / 2); const d = P(0.05, 0.49); q.lineTo(d[0], d[1]); } q.stroke();
  line([[0.25, 0.49], [0.55, 0]]);
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const vtUV = (x, y, side) => [0.5 + side * (x - VTL.xc) / VTL.span, 0.5 + (y - VTL.yc) / VTL.span];
/* Punkt auf der Seitenflosse: h Höhe, f Tiefenanteil, side Seite */
function finPt(h, f, side, kTh) {
  const ch = VT.ch(h), t = VT.th * nacaT(f) * ch * (kTh == null ? 1 : kTh);
  return [VT.le(h) + f * ch, VT.base + h, t * side];
}
function finSurf(h0, h1, f0, f1, side, mapUV) {
  const us = range(0, 1, 22), hs = stepsBy(h0, h1, 0.25);
  const fOf = u => f0 + (f1 - f0) * (f0 === 0 ? 1 - Math.cos(u * PI / 2) : u);
  return gridGeo(hs, us, (h, u) => finPt(h, fOf(u), side), { flip: side > 0, uv: (h, u) => { const p = finPt(h, fOf(u), side); return vtUV(p[0], p[1], side); } });
}
c = comp({
  id: 'seitenleitwerk', name: 'Seitenleitwerk', short: 'Seitenleitwerk', cat: 'Struktur', ata: '55', color: 0x1b2a4a, cast: true, recv: true, anchor: [29.4, 4.7, 0.3],
  text: 'Die Seitenflosse trägt oben das Höhenleitwerk (T-Leitwerk). Dadurch liegt das Höhenleitwerk ausserhalb des Propellerstrahls und des Flügelabwinds, was die Längsstabilität ruhig macht. Vorn ist eine Rückenflosse angesetzt, die bei grossem Schiebewinkel die Richtungsstabilität verbessert. Die Vorderkante trägt eine Enteisungsmatte.',
  facts: [['Bauart', 'T-Leitwerk, Zweiholmkasten'], ['Pfeilung', '29° an der Vorderkante'], ['Flugzeughöhe', '8,34 m über dem Boden']],
  parts: ['Seitenflosse', 'Rückenflosse', 'Übergangsverkleidung zum Höhenleitwerk']
});
(function () {
  const m = c.m(0xffffff, paint({ map: VTEX })), mw = c.m(0x2a3448, { metal: 0.3, rough: 0.6 });
  SIDES.forEach(side => c.add(finSurf(0, VT.h, 0, 0.62, side), m, null, 'Seitenflosse'));
  c.add(gridGeo(stepsBy(0, VT.h, 0.3), [0, 1], (h, v) => { const p = finPt(h, 0.62, 1); return [p[0], p[1], lerp(p[2], -p[2], v)]; }), mw, null, 'Hinterholm');
  /* Rückengrat und Rückenflosse: schmaler Grat auf dem Rumpfrücken, läuft ansteigend in die Flossenvorderkante */
  const secs = range(16.2, 27.76, 44).map(x => ({ x, y0: FT(x) - 0.30, y1: DORS(x), w: lerp(0.17, 0.05, sstep(18.5, 23.5, x)) }));
  c.add(loftOut(secs, 2.2, 16, p => [(p[0] - 16) / 12, (p[1] - 1.0) / 1.7]), c.m(0xffffff, paint({ map: DTEX, side: T.DoubleSide })), null, 'Rückenflosse');
  /* Übergang Seiten- zu Höhenleitwerk: spindelförmige Verkleidung von x 29,0 bis zum Flugzeugende bei 32,83 m */
  const bs = range(29.04, LEN, 26).map(x => { const u = (x - 29.04) / (LEN - 29.04), sh = Math.pow(Math.sin(PI * Math.pow(u, 0.62)), 0.75); return { x, y0: HT.y(0) - 0.03 - 0.25 * sh, y1: HT.y(0) + 0.03 + 0.28 * sh, w: 0.015 + 0.27 * sh }; });
  c.add(loft(bs, 2.1, 24), c.m(LIV.tail, paint({ side: T.DoubleSide })), null, 'Übergangsverkleidung');
})();
c = comp({
  id: 'hoehenleitwerk', name: 'Höhenleitwerk', short: 'Höhenleitwerk', cat: 'Struktur', ata: '55', color: 0xb9c0c7, cast: true, recv: true, anchor: [31.4, 6.2, 3.4],
  text: 'Das Höhenleitwerk sitzt oben auf der Seitenflosse. Die feste Flosse hat keine verstellbare Trimmflosse wie bei grossen Jets; getrimmt wird mit Trimmklappen an den Höhenrudern. Das T-Leitwerk liegt im Reiseflug sauber in ungestörter Luft. Im überzogenen Flug mit sehr hohem Anstellwinkel kann es aber in den Nachlauf des Flügels geraten (Deep Stall), deshalb warnt und schützt der Stick Pusher.',
  facts: [['Bauart', 'feste Flosse, T-Anordnung'], ['Trimmung', 'Trimmklappen am Höhenruder'], ['Enteisung', 'pneumatische Matten an der Vorderkante']],
  parts: ['Höhenflosse links', 'Höhenflosse rechts', 'Hinterholm']
});
(function () {
  const m = c.m(0xe4e7ea, paint({ rough: 0.45, side: T.DoubleSide })), mw = c.m(0x8d949b, { metal: 0.3, rough: 0.6 });
  SIDES.forEach(side => { c.add(wingSurf(HT, 0.0, HT.tip, 0.62, 0.25, side), m, null, 'Höhenflosse'); c.add(wingWall(HT, 0.0, HT.tip - 0.16, 0.62, side), mw, null, 'Hinterholm'); });
})();
c = comp({
  id: 'hoehenruder', name: 'Höhenruder', short: 'Höhenruder', cat: 'Flugsteuerung', ata: '27', color: 0x9ad06f, cast: true, recv: true, anchor: [32.4, 6.1, 2.4],
  text: 'Zwei Höhenruder, jedes mit drei hydraulischen Stellzylindern (PCU) aus den Systemen 1, 2 und 3. Die Steuersäule bewegt sie über Seilzüge, die Stellzylinder liefern die Kraft. Klemmt eine Seite, lassen sich die Seiten mechanisch trennen (Pitch Disconnect). Trimmklappen am Ruder halten die Längstrimmung.',
  facts: [['Antrieb', 'hydraulisch, 3 PCU je Seite'], ['Steuerung', 'Seilzüge von den Steuersäulen'], ['Trimmung', 'Trimmklappen, elektrisch'], ['Pitch Disconnect', 'trennt linke und rechte Seite']],
  parts: ['Höhenruder links', 'Höhenruder rechts', 'Trimmklappen', 'Stellzylinder']
});
(function () {
  const m = c.m(0xdfe2e5, paint({ rough: 0.45, side: T.DoubleSide }));
  SIDES.forEach(side => {
    const sa = 0.24, sb = HT.tip - 0.12, f0 = 0.62;
    const a = foilPt(HT, side > 0 ? sa : sb, f0 + 0.04, true, side), b = foilPt(HT, side > 0 ? sb : sa, f0 + 0.04, true, side);
    const pv = pivot(c.g, V(a[0], HT.y(0) + 0.0, a[2]), V(b[0], HT.y(HT.tip) + 0.0, b[2]));
    c.add(surfGeo(HT, sa, sb, f0, side, 0.25), m, pv.inner, 'Höhenruder');
    [sa, sb].forEach(s => c.add(wingRib(HT, s, f0 + 0.015, 0.99, side), m, pv.inner, 'Höhenruder'));
    ANIM.elev.push({ p: pv, side });
  });
})();
c = comp({
  id: 'seitenruder', name: 'Seitenruder', short: 'Seitenruder', cat: 'Flugsteuerung', ata: '27', color: 0xd06f9a, cast: true, recv: true, anchor: [31.3, 3.6, 0.3],
  text: 'Das Seitenruder ist zweiteilig: Ein vorderes Ruder hängt an der Flosse, ein hinteres Ruder ist daran angelenkt und schlägt doppelt so weit aus. So entsteht viel Seitenkraft auf kleiner Fläche, wichtig bei Triebwerksausfall (Vmca). Zwei hydraulische Stellzylinder aus den Systemen 1 und 2 treiben es an, die Pedale wirken über Seilzüge. Der Ausschlag wird mit zunehmender Fahrt begrenzt.',
  facts: [['Bauart', 'Tandem-Ruder (vorderes und hinteres Segment)'], ['Antrieb', '2 Stellzylinder, Systeme 1 und 2'], ['Begrenzung', 'fahrtabhängig'], ['Gierdämpfer', 'über Autopilot-Rechner']],
  parts: ['Vorderes Ruder', 'Hinteres Ruder', 'Stellzylinder']
});
(function () {
  const m = c.m(0xffffff, paint({ map: VTEX }));
  const segGeo = (f0, f1, side) => {
    const us = range(0, 1, 14), hs = stepsBy(0.12, VT.h - 0.24, 0.25);
    return gridGeo(hs, us, (h, u) => { const f = lerp(f0 + 0.008, f1, u), nose = Math.sqrt(clamp(u / 0.12, 0, 1)); return finPt(h, f, side, nose * 0.97); }, { flip: side > 0, uv: (h, u) => { const p = finPt(h, lerp(f0, f1, u), side); return vtUV(p[0], p[1], side); } });
  };
  const A = V(VT.le(0) + 0.63 * VT.ch(0), VT.base, 0), B = V(VT.le(VT.h) + 0.63 * VT.ch(VT.h), VT.base + VT.h, 0);
  const p1 = pivot(c.g, A, B);
  SIDES.forEach(side => c.add(segGeo(0.62, 0.83, side), m, p1.inner, 'Vorderes Ruder'));
  const A2 = V(VT.le(0) + 0.835 * VT.ch(0), VT.base, 0), B2 = V(VT.le(VT.h) + 0.835 * VT.ch(VT.h), VT.base + VT.h, 0);
  const p2 = pivot(p1.inner, A2, B2);
  SIDES.forEach(side => c.add(segGeo(0.83, 1.0, side), m, p2.inner, 'Hinteres Ruder'));
  ANIM.rud.push({ p: p1, k: 1 }, { p: p2, k: 1 });
})();

/* ====================== TRIEBWERKSGONDELN ======================
   Aus der Seitenansicht vermessen: schlanke Gondel (1,55 m hoch, 1,0 m breit) mit gerader Unterkante, Oberkante auf Höhe
   der Flügelvorderkante; hinter dem Flügel läuft sie bis x 18,1 fast gleich hoch weiter und endet in der schräg
   angeschnittenen Abgasdüse mit spitzem Ende bei x 18,9. Vorn das Propellergetriebe mit Spinner, darunter der Kinn-Lufteinlauf. */
const XP = 11.145, YP = 0.99;                            // Propellerebene, Höhe der Propellerachse
const NACL = 7.78;                                      // Länge der Gondel ab Propellerebene
/* Schnitte: Abstand hinter der Propellerebene, Ober- und Unterkante relativ zur Propellerachse, halbe Breite */
const NAC = [[0.24, 0.49, -0.89, 0.41], [0.54, 0.57, -0.92, 0.44], [1.07, 0.605, -0.935, 0.46], [1.60, 0.615, -0.94, 0.475], [2.93, 0.627, -0.955, 0.50], [4.57, 0.59, -0.97, 0.51],
  [5.57, 0.47, -0.96, 0.50], [6.27, 0.41, -0.92, 0.47], [6.60, 0.38, -0.89, 0.44], [6.87, 0.315, -0.855, 0.40], [7.17, 0.09, -0.80, 0.33], [7.47, -0.17, -0.69, 0.24], [7.67, -0.35, -0.59, 0.15], [NACL, -0.465, -0.52, 0.06]
].map(q => ({ x: XP + q[0], y1: YP + q[1], y0: YP + q[2], w: q[3] }));
const nacFn = { y0: pchip(NAC.map(s => [s.x, s.y0])), y1: pchip(NAC.map(s => [s.x, s.y1])), w: pchip(NAC.map(s => [s.x, s.w])) };
const NDOOR = { x0: 14.35, xm: 15.85, x1: 17.90, a: 0.80 };   // vorn (am Bein) bleiben die Klappen offen, hinten schliessen sie nach dem Ausfahren
/* Punkt auf der Gondelhaut: a Umfangswinkel (0 = aussen links, PI/2 = oben, 3PI/2 = unten), off nach aussen */
function nacPt(x, a, z0, off) {
  const y0 = nacFn.y0(x), y1 = nacFn.y1(x), w = Math.max(0.01, nacFn.w(x)) + (off || 0), e = 2 / 2.7, hh = (y1 - y0) / 2 + (off || 0);
  return [x, (y0 + y1) / 2 + hh * spow(Math.sin(a), e), z0 + w * spow(Math.cos(a), e)];
}
c = comp({
  id: 'gondel', name: 'Triebwerksgondeln', short: 'Gondel', cat: 'Triebwerke', ata: '54', color: 0xdfe3e6, cast: true, recv: true, clip: true, anchor: [XP + 2.2, YP - 1.0, ZN + 0.7],
  text: 'Die lange Gondel hängt unter dem Flügel und reicht weit hinter die Flügelhinterkante. Vorn sitzt das Propellergetriebe mit dem Spinner, darunter der Kinn-Lufteinlauf, der die Luft über einen S-Kanal zum Kerntriebwerk führt. Das Abgas läuft durch ein langes Strahlrohr und tritt am hinteren Ende der Gondel aus. Unter dem Strahlrohr liegt der Schacht für das Hauptfahrwerk, das nach hinten einfährt. Die Verkleidungen lassen sich für die Wartung aufklappen; durchsichtig geschaltet zeigt das Modell Triebwerk und Fahrwerksschacht.',
  facts: [['Lage', '4,40 m neben der Rumpfmitte'], ['Länge', 'ca. 7,5 m ab Propellerebene'], ['Inhalt', 'PW150A, Getriebe, Ölkühler, Strahlrohr, Hauptfahrwerk'], ['Brandschutz', 'Brandschott, 2 Löschflaschen']],
  parts: ['Einlauflippe', 'Obere Verkleidung', 'Seitenklappen', 'Abgasdüse', 'Fahrwerkstüren']
});
(function () {
  const m2 = c.m(NIGHT, paint({ side: T.DoubleSide })), m = c.m(NIGHT, paint()), mIn = c.m(0x3b4047, { metal: 0.2, rough: 0.75, side: T.BackSide }), mi = c.m(0x1f2328, { metal: 0.4, rough: 0.6 }), mx = c.m(0x6a6f75, { metal: 0.85, rough: 0.35 }), mlip = c.m(0x15171a, { metal: 0.1, rough: 0.55 });
  const xa = NAC[0].x, xe = XP + NACL, xn = XP + 7.20;                 // ab xn blankes Metall: Abgasdüse
  const mN = c.m(0x8d9299, { metal: 0.85, rough: 0.38 }), mSeam = c.m(0x4a5a8c, { metal: 0, rough: 0.8, op: 0.75 });
  /* Weisser Ring mit AR-Monogramm auf beiden Seiten jeder Gondel (Folie knapp über der Haut) */
  const NLG = { dx: 3.27, dy: -0.04, r: 0.36 };
  const mLogo = (function () { const N = LOW ? 256 : 512, cvs = document.createElement('canvas'); cvs.width = cvs.height = N; livMono(cvs.getContext('2d'), N / 2, N / 2, N * 0.44, '#ffffff');
    const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; const mm = c.m(0xffffff, { map: t, metal: 0, rough: 0.7, side: T.DoubleSide, env: 0.3 });
    mm.transparent = true; mm.depthWrite = false; mm.polygonOffset = true; mm.polygonOffsetFactor = -2; mm.polygonOffsetUnits = -2; return mm; })();
  const xs = uniq(stepsBy(xa, xa + 1.2, 0.06).concat(stepsBy(xa + 1.2, xe - 1.2, 0.14), stepsBy(xe - 1.2, xe, 0.06), [NDOOR.x0, NDOOR.xm, NDOOR.x1, xn])), as = uniq(range(0, TAU, 56).concat([1.5 * PI - NDOOR.a, 1.5 * PI + NDOOR.a]));
  SIDES.forEach(side => {
    const z0 = ZN * side;
    const g = gridGeo(xs.filter(x => x <= xn + 1e-6), as, (x, a) => nacPt(x, a, z0), { seam: true, skip: (x0, x1, a0, a1) => x0 >= NDOOR.x0 - 1e-6 && x1 <= NDOOR.x1 + 1e-6 && a0 >= 1.5 * PI - NDOOR.a - 1e-6 && a1 <= 1.5 * PI + NDOOR.a + 1e-6 });
    c.add(g, m, null, 'Gondelverkleidung'); c.add(g, mIn, null, 'Gondelverkleidung, Innenseite', { cast: false });
    c.add(gridGeo(xs.filter(x => x >= xn - 1e-6), as, (x, a) => nacPt(x, a, z0), { seam: true }), mN, null, 'Abgasdüse');
    /* Blechstösse der Verkleidung: Ringe an den Haubenteilungen, Längsfugen der seitlichen Wartungsklappen */
    const seams = [];
    [0.95, 2.55, 3.98].forEach(dx => seams.push(gridGeo([XP + dx - 0.006, XP + dx + 0.006], as, (x, a) => nacPt(x, a, z0, 0.0025))));
    [0.42, -0.55, PI - 0.42, PI + 0.55].forEach(a0 => seams.push(gridGeo(stepsBy(XP + 0.95, XP + 3.98, 0.15), [a0 - 0.008, a0 + 0.008], (x, a) => nacPt(x, a, z0, 0.0025))));
    c.add(merge(seams), mSeam, null, 'Gondelverkleidung', { cast: false });
    [1, -1].forEach(face => {
      const xc = XP + NLG.dx, yM = x => (nacFn.y0(x) + nacFn.y1(x)) / 2, hh = x => (nacFn.y1(x) - nacFn.y0(x)) / 2, yc = yM(xc) + NLG.dy;
      const aOf = (x, y) => { const a = Math.asin(spow(clamp((y - yM(x)) / hh(x), -1, 1), 1.35)); return face > 0 ? a : PI - a; };
      c.add(gridGeo(range(xc - NLG.r, xc + NLG.r, 14), range(yc - NLG.r, yc + NLG.r, 14), (x, y) => nacPt(x, aOf(x, y), z0, 0.004),
        { uv: (x, y) => { const u = (x - xc) / (2 * NLG.r) + 0.5; return [face > 0 ? u : 1 - u, (y - yc) / (2 * NLG.r) + 0.5]; } }), mLogo, null, 'Gondelverkleidung', { cast: false });
    });
    /* Stirnwand hinter dem Spinner */
    const yc0 = (nacFn.y0(xa) + nacFn.y1(xa)) / 2;
    c.add(gridGeo(range(0, 1, 3), as, (r, a) => { const p = nacPt(xa, a, z0); return [xa - 0.035 * (1 - r * r), lerp(yc0, p[1], r), lerp(z0, p[2], r)]; }, { flip: true }), m2, null, 'Gondelverkleidung');
    c.add(place(new T.CircleGeometry(0.44, 36).rotateY(-PI / 2), xa - 0.05, YP, z0), mi, null, 'Getriebegehäuse');
    /* Kinn-Lufteinlauf: breites Oval unter dem Spinner mit schwarzer, enteister Lippe */
    const yi = YP - 0.655, ih = 0.22, iw = 0.38;
    const chin = [0.20, 0.27, 0.36, 0.52].map((dx, i) => ({ x: XP + dx, y0: yi - ih - 0.03 - i * 0.012, y1: yi + ih + 0.02 + i * 0.01, w: iw + 0.03 + i * 0.02, z: z0 }));
    c.add(loft(chin, 2.5, 28), m2, null, 'Einlaufverkleidung');
    const lip = new T.TorusGeometry(1, 0.11, 10, 36); lip.scale(iw + 0.005, ih + 0.01, 0.36); lip.rotateY(PI / 2); lip.translate(XP + 0.21, yi - 0.005, z0);
    c.add(lip, mlip, null, 'Einlauflippe (enteist)');
    const hole = new T.CircleGeometry(1, 28); hole.scale(iw - 0.02, ih - 0.015, 1); hole.rotateY(-PI / 2); hole.translate(XP + 0.245, yi - 0.005, z0);
    c.add(hole, c.m(0x07080a, { metal: 0, rough: 0.9 }), null, 'Einlaufkanal');
    /* Abgasdüse: schräg nach hinten oben angeschnittene Öffnung am Gondelende, innen dunkel */
    c.add(gridGeo(stepsBy(XP + 7.30, XP + 7.72, 0.06), range(PI / 2 - 0.80, PI / 2 + 0.80, 14), (x, a) => nacPt(x, a, z0, 0.004)), c.m(0x0b0c0e, { metal: 0.2, rough: 0.9 }), null, 'Abgasdüse', { cast: false });
    c.add(gridGeo(stepsBy(XP + 7.26, XP + 7.75, 0.06), [PI / 2 - 0.86, PI / 2 - 0.80, PI / 2 + 0.80, PI / 2 + 0.86], (x, a) => nacPt(x, a, z0, 0.006), { skip: (x0, x1, a0, a1) => a0 > PI / 2 - 0.81 && a1 < PI / 2 + 0.81 }), mx, null, 'Abgasdüse', { cast: false });
    /* Gondelrücken über dem Flügel: flache Verkleidung von der Vorderkante bis hinter den Hinterholm */
    { const le = W.le(ZN), ch = W.ch(ZN), up = x => foilPt(W, ZN, clamp((x - le) / ch, 0, 1), true, 1)[1];
      c.add(loft(range(le - 0.25, le + ch * 0.80, 18).map(x => { const u = (x - le + 0.25) / (ch * 0.80 + 0.25), sh = Math.pow(Math.sin(PI * Math.pow(u, 0.55)), 0.7); return { x, y0: up(x) - 0.22, y1: up(x) + 0.012 + 0.065 * sh, w: 0.05 + 0.41 * sh, z: z0 }; }), 2.4, 20), m2, null, 'Gondelrücken'); }
    /* Fahrwerkstüren unter der Gondel: das vordere Paar am Bein bleibt bei ausgefahrenem Fahrwerk offen,
       das lange hintere Paar öffnet nur während des Fahrens (seq) */
    [[NDOOR.x0, NDOOR.xm, false], [NDOOR.xm, NDOOR.x1, true]].forEach(seg => [1, -1].forEach(ds => {
      const ah = 1.5 * PI + ds * NDOOR.a, h0 = nacPt(seg[0], ah, z0), h1 = nacPt(seg[1], ah, z0);
      const pv = pivot(c.g, V(h0[0], h0[1], h0[2]), V(h1[0], h1[1], h1[2]));
      const g = gridGeo(stepsBy(seg[0] + 0.004, seg[1] - 0.004, 0.12), range(1.5 * PI, ah, 6), (x, a) => nacPt(x, a, z0, -0.004), { flip: ds < 0 });
      c.add(g, m, pv.inner, 'Fahrwerkstür'); c.add(g, mIn, pv.inner, 'Fahrwerkstür, Innenseite', { cast: false });
      ANIM.mDoors.push({ p: pv, ds, seq: seg[2] });
    }));
  });
})();
/* ====================== FAHRWERK ======================
   Lage nach Seitenfoto: Hauptfahrwerksachse 4,4 m hinter der Propellerebene, Radstand 13,94 m, langes Bein aus der Gondel
   mit schräger Knickstrebe nach vorn oben; kurzes Bugfahrwerk unter dem Cockpit. */
const MG = { x: 15.57, y: YP - 0.53, ax: TILT_X, ay: GY + 0.41, r: 0.41, wz: 0.21, up: 97 * D2R };       // Hauptfahrwerk: Drehpunkt, Achse, Reifenradius
const NG = { x: 1.97, y: -0.93, ax: MG.ax - 13.94, ay: gyAt(MG.ax - 13.94) + 0.26, r: 0.26, wz: 0.175, up: -100 * D2R };          // Bugfahrwerk
function wheel(r, w, x, y, z) {
  /* Reifenquerschnitt als Drehkörper: flache Lauffläche, runde Schultern, eingezogene Flanken */
  const ri = r * 0.56, h = w / 2, pts = [[ri, -h * 0.72], [r * 0.80, -h], [r * 0.93, -h * 0.94], [r * 0.985, -h * 0.70], [r, -h * 0.35], [r, h * 0.35], [r * 0.985, h * 0.70], [r * 0.93, h * 0.94], [r * 0.80, h], [ri, h * 0.72]];
  const tyre = lathe(pts, 40, 'z'); tyre.translate(x, y, z);
  const rim = lathe([[0.02, -h * 0.30], [r * 0.20, -h * 0.34], [r * 0.30, -h * 0.55], [ri + 0.005, -h * 0.70], [ri + 0.005, h * 0.70], [r * 0.30, h * 0.55], [r * 0.20, h * 0.34], [0.02, h * 0.30]], 28, 'z'); rim.translate(x, y, z);
  return [tyre, rim];
}
c = comp({
  id: 'hauptfahrwerk', name: 'Hauptfahrwerk', short: 'Hauptfahrwerk', cat: 'Fahrwerk', ata: '32', color: 0x8f98a2, cast: true, recv: true, anchor: [MG.ax, -1.0, ZN + 0.7],
  text: 'Zwei Hauptfahrwerksbeine mit je zwei Rädern. Sie hängen in den Triebwerksgondeln und fahren nach hinten ein, angetrieben aus Hydrauliksystem Nr. 2. Jedes Bein hat ein Öl-Gas-Federbein, Mehrscheibenbremsen mit Anti-Skid (System Nr. 1) und eine Knickstrebe, die es ausgefahren verriegelt. Fällt die Hydraulik aus, entriegelt ein Zug am Notablass-Griff die Beine; sie fallen durch Schwerkraft und Luftkraft, eine Handpumpe (System Nr. 4) drückt sie in die Verriegelung.',
  facts: [['Einfahren', 'nach hinten in die Gondel'], ['Spurweite', '8,80 m'], ['Radstand', '13,94 m'], ['Bremsen', 'Mehrscheibenbremsen, Anti-Skid'], ['Notausfahren', 'Schwerkraft + Handpumpe (System 4)']],
  parts: ['Federbein', 'Knickstrebe', 'Federbeinschere', 'Räder und Reifen', 'Bremsen', 'Achse']
});
(function () {
  const mS = c.m(0xc3c9cf, { metal: 0.75, rough: 0.32 }), mC = c.m(0xeef1f3, { metal: 0.95, rough: 0.10 }), mT = c.m(0x17181a, { metal: 0, rough: 0.88 }), mR = c.m(0xb4bac0, { metal: 0.75, rough: 0.32 }), mD = c.m(0x3c4045, { metal: 0.6, rough: 0.5 });
  SIDES.forEach(side => {
    const z0 = ZN * side, pv = pivot(c.g, V(MG.x, MG.y, z0), V(MG.x, MG.y, z0 + 1));
    const top = V(MG.x, MG.y, z0), ax = V(MG.ax, MG.ay, z0), dir = ax.clone().sub(top).normalize(), at = f => top.clone().lerp(ax, f);
    c.add(rod(top, at(0.60), 0.085, 16), mS, pv.inner, 'Federbein (Zylinder)');
    c.add(rod(at(0.585), at(0.63), 0.095, 16), mS, pv.inner, 'Federbein (Zylinder)');
    c.add(rod(at(0.60), at(0.97), 0.056, 14), mC, pv.inner, 'Federbein (Kolben)');
    c.add(rod(at(0.93), at(1.04), 0.085, 14), mS, pv.inner, 'Achsträger');
    c.add(cyl(0.055, 0.055, MG.wz * 2 + 0.16, 'z', ax.x, ax.y, z0, 12), mS, pv.inner, 'Achse');
    c.add(rbox(0.36, 0.22, 0.34, 0.05, MG.x, MG.y + 0.02, z0), mS, pv.inner, 'Drehlager');
    /* Federbeinschere hinter dem Kolben */
    const s1 = at(0.61).add(V(0.10, 0, 0)), s2 = at(0.80).add(V(0.30, 0, 0)), s3 = at(0.97).add(V(0.09, 0, 0));
    [-0.05, 0.05].forEach(dz => { c.add(rod(s1.clone().setZ(z0 + dz), s2.clone().setZ(z0 + dz), 0.02, 6), mS, pv.inner, 'Federbeinschere'); c.add(rod(s2.clone().setZ(z0 + dz), s3.clone().setZ(z0 + dz), 0.02, 6), mS, pv.inner, 'Federbeinschere'); });
    [-1, 1].forEach(k => {
      const w = wheel(MG.r, 0.24, ax.x, ax.y, z0 + k * MG.wz);
      c.add(w[0], mT, pv.inner, 'Reifen'); c.add(w[1], mR, pv.inner, 'Felge mit Bremse');
      c.add(cyl(0.20, 0.20, 0.07, 'z', ax.x, ax.y, z0 + k * (MG.wz - 0.15), 20), mD, pv.inner, 'Mehrscheibenbremse');
    });
    /* Knickstrebe: oben fest an der Gondel, unten am Bein; sie folgt dem Bein beim Einfahren (ANIM.links) */
    const b0 = V(MG.x - 1.05, MG.y - 0.34, z0), b1 = at(0.86), lg = new T.Group(); lg.position.copy(b0); c.g.add(lg);
    [-0.07, 0.07].forEach(dz => c.add(rod(V(0, 0, dz * 2.2), V(0, 1, dz), 0.03, 8), mS, lg, 'Knickstrebe'));
    c.add(rod(b0.clone().setZ(z0 - 0.17), b0.clone().setZ(z0 + 0.17), 0.028, 8), mS, null, 'Knickstrebe');
    ANIM.links.push({ g: lg, a: b0, o: top, rel: b1.clone().sub(top), ang: () => A.gear * MG.up });
    /* Bremsleitung am Bein */
    c.add(tube([at(0.10).add(V(-0.09, 0, 0.05 * side)), at(0.55).add(V(-0.09, 0, 0.05 * side)), at(0.85).add(V(-0.07, 0, 0.09 * side)), at(0.98).add(V(-0.03, 0, 0.14 * side))], 0.009, { rs: 5 }), mD, pv.inner, 'Bremsleitung');
    ANIM.gearM.push({ p: pv, side });
  });
})();
c = comp({
  id: 'bugfahrwerk', name: 'Bugfahrwerk', short: 'Bugfahrwerk', cat: 'Fahrwerk', ata: '32', color: 0xa7b0b9, cast: true, recv: true, clip: false, anchor: [NG.ax, -1.75, 0.45],
  text: 'Das Bugfahrwerk mit Doppelrad fährt nach vorn in den Bug ein. Es wird hydraulisch (System Nr. 2) gelenkt: mit dem Handrad bis 70° zu jeder Seite zum Rollen auf dem Vorfeld, mit den Pedalen bis 8° beim Start und bei der Landung. Bei Hydraulikausfall fällt es nach dem Entriegeln durch Schwerkraft heraus, der Fahrtwind drückt es in die Verriegelung.',
  facts: [['Einfahren', 'nach vorn'], ['Lenkung', 'Handrad ±70°, Pedale ±8°, frei schwenkend ±120°'], ['Räder', '2'], ['Antrieb', 'Hydraulik Nr. 2']],
  parts: ['Federbein', 'Lenkzylinder', 'Doppelrad', 'Fahrwerkstüren']
});
(function () {
  const mS = c.m(0xc3c9cf, { metal: 0.75, rough: 0.32 }), mC = c.m(0xeef1f3, { metal: 0.95, rough: 0.10 }), mT = c.m(0x17181a, { metal: 0, rough: 0.88 }), mR = c.m(0xb4bac0, { metal: 0.75, rough: 0.32 });
  const pv = pivot(c.g, V(NG.x, NG.y, 0), V(NG.x, NG.y, 1));
  const top = V(NG.x, NG.y, 0), ax = V(NG.ax, NG.ay, 0), at = f => top.clone().lerp(ax, f);
  c.add(rod(top, at(0.52), 0.065, 14), mS, pv.inner, 'Federbein');
  c.add(rbox(0.22, 0.14, 0.24, 0.03, NG.x, NG.y + 0.02, 0), mS, pv.inner, 'Lenkzylinder');
  { const b0 = V(NG.x + 0.55, NG.y + 0.05, 0), lg = new T.Group(); lg.position.copy(b0); c.g.add(lg);
    c.add(rod(V(0, 0, 0), V(0, 1, 0), 0.025, 8), mS, lg, 'Knickstrebe');
    ANIM.links.push({ g: lg, a: b0, o: top, rel: at(0.25).sub(top), ang: () => A.gear * NG.up }); }
  /* Lenkteil: dreht um die Beinachse */
  const sp = pivot(pv.inner, at(0.5), ax);
  c.add(rod(at(0.50), at(0.94), 0.045, 12), mC, sp.inner, 'Kolben');
  c.add(rod(at(0.88), at(1.05), 0.06, 12), mS, sp.inner, 'Achsträger');
  c.add(cyl(0.04, 0.04, NG.wz * 2 + 0.10, 'z', ax.x, ax.y, 0, 10), mS, sp.inner, 'Achse');
  [-0.04, 0.04].forEach(dz => { const s1 = at(0.52).add(V(0.07, 0, dz)), s2 = at(0.72).add(V(0.20, 0, dz)), s3 = at(0.92).add(V(0.06, 0, dz)); c.add(rod(s1, s2, 0.014, 6), mS, sp.inner, 'Federbeinschere'); c.add(rod(s2, s3, 0.014, 6), mS, sp.inner, 'Federbeinschere'); });
  [-1, 1].forEach(k => { const w = wheel(NG.r, 0.15, ax.x, ax.y, k * NG.wz); c.add(w[0], mT, sp.inner, 'Bugrad'); c.add(w[1], mR, sp.inner, 'Felge'); });
  c.add(box(0.04, 0.035, 0.14, at(0.35).x - 0.09, at(0.35).y, 0), c.m(0xd4dadf, { glow: 0xffffff, gi: 0 }), pv.inner, 'Rollscheinwerfer');
  ANIM.gearN = pv; ANIM.steer = sp;
  /* Bugfahrwerkstüren: das vordere Paar schliesst nach dem Ausfahren wieder (seq), das kurze hintere Paar am Bein bleibt offen.
     Der Schacht ist in der Rumpfhaut ausgeschnitten (Alpha-Maske NGBAY), innen dunkel ausgekleidet. */
  const mO = c.m(0xffffff, paint({ map: SKIN.tex })), mDi = c.m(0x7b838b, { metal: 0.3, rough: 0.6, side: T.BackSide }), mBay = c.m(0x2a2e33, { metal: 0.2, rough: 0.8 });
  NGBAY.segs.forEach(seg => [1, -1].forEach(ds => {
    const t0 = -PI / 2 + ds * NGBAY.a, h0 = fpt(seg[0], t0), h1 = fpt(seg[1], t0);
    const p = pivot(c.g, V(h0[0], h0[1], h0[2]), V(h1[0], h1[1], h1[2]));
    const g = gridGeo(stepsBy(seg[0] + 0.004, seg[1] - 0.004, 0.1), range(-PI / 2, t0, 5), (x, t) => fpt(x, t, 0.003), { flip: ds > 0, uv: skinUV });
    c.add(g, mO, p.inner, 'Bugfahrwerkstür'); c.add(g, mDi, p.inner, 'Bugfahrwerkstür innen', { cast: false });
    ANIM.nDoors.push({ p, ds, seq: seg[2] });
  }));
  { const xs = stepsBy(NGBAY.x0, NGBAY.x1, 0.14), yr = -0.66, zb = x => fpt(x, -PI / 2 + NGBAY.a)[2] + 0.012, yb = x => fpt(x, -PI / 2 + NGBAY.a)[1] - 0.01;
    c.add(gridGeo(xs, [-1, 1], (x, v) => [x, yr, v * zb(x)]), mBay, null, 'Fahrwerksschacht', { cast: false });
    [1, -1].forEach(k => c.add(gridGeo(xs, [0, 1], (x, v) => [x, lerp(yb(x), yr, v), k * zb(x)]), mBay, null, 'Fahrwerksschacht', { cast: false }));
    [NGBAY.x0, NGBAY.x1].forEach(x => c.add(gridGeo(range(-1, 1, 6), [0, 1], (u, v) => { const q = fpt(x, -PI / 2 + u * NGBAY.a, -0.006); return [x, lerp(q[1], yr, v), q[2]]; }), mBay, null, 'Fahrwerksschacht', { cast: false })); }
})();

/* ====================== PROPELLER DOWTY R408 ======================
   Sechs breite, schwarze Verbundblätter mit gepfeilter Spitze und gelbem Warnstreifen, grosser dunkler Spinner. */
const PR_R = 2.055, NBL = 6;
const bChord = pchip([[0.36, 0.15], [0.50, 0.19], [0.75, 0.30], [1.05, 0.385], [1.40, 0.405], [1.70, 0.365], [1.90, 0.285], [2.00, 0.20], [2.055, 0.10]]);
const bSweep = r => r > 1.10 ? 0.34 * Math.pow((r - 1.10) / 0.955, 2) : 0;
const bTwist = r => clamp(24 * (1.45 / r - 1), -8, 26) * D2R;
const bThick = r => r < 0.50 ? lerp(0.95, 0.30, sstep(0.36, 0.50, r)) : lerp(0.30, 0.04, sstep(0.50, 2.055, Math.pow(r, 0.8)));
/* Blatt in lokalen Koordinaten: y = radial, -z = Vorderkante (Drehrichtung), -x = Saugseite (nach vorn) */
function bladeGeo() {
  const rs = uniq([].concat(stepsBy(0.36, 0.5, 0.035), stepsBy(0.5, 1.84, 0.09), [1.87, 1.985], range(1.9, PR_R, 6))), us = range(0, 1, 28);
  return gridGeo(rs, us, (r, u) => {
    const w = Math.abs(2 * u - 1), f = 1 - Math.cos(w * PI / 2), ch = bChord(r), tr = bThick(r), up = u > 0.5;
    const tipK = r > PR_R - 0.06 ? Math.sqrt(Math.max(0.02, (PR_R - r) / 0.06)) : 1;
    let zz = bSweep(r) + (-0.42 + f) * ch, xx = -(camb(f, 0.03 * (1 - tr)) + (up ? 1 : -1) * tr * nacaT(f) * tipK) * ch;
    const a = bTwist(r), ca = Math.cos(a), sa = Math.sin(a);
    return [xx * ca + zz * sa, r, -xx * sa + zz * ca];
  }, { flip: true });
}
c = comp({
  id: 'propeller', name: 'Propeller', short: 'Propeller', cat: 'Triebwerke', ata: '61', color: 0x2a2d31, cast: true, recv: true, anchor: [XP - 0.3, YP + 1.9, ZN],
  text: 'Jeder Dowty-R408-Propeller hat sechs Blätter aus Verbundwerkstoff mit gepfeilten Spitzen und 4,11 m Durchmesser. Der Blattwinkel wird hydraulisch mit Triebwerksöl verstellt und vom Propellerregler (PEC) so geführt, dass die Drehzahl konstant bleibt (Constant Speed): 1020 U/min beim Start, 850 U/min im Reiseflug. Fällt ein Triebwerk aus, stellt die Segelstellung die Blätter fast in den Wind, damit der Propeller stehen bleibt und wenig Widerstand erzeugt. Am Boden gibt der Bereich Beta und Reverse Bremsschub. Beide Propeller drehen von hinten gesehen im Uhrzeigersinn.',
  facts: [['Blätter', '6, Verbundwerkstoff, gepfeilte Spitzen'], ['Durchmesser', '4,11 m'], ['Drehzahl', '1020 U/min Start, 850 U/min Reise'], ['Regelung', 'PEC + Propeller Valve Module, Öldruck'], ['Segelstellung', 'Autofeather, Alternate Feather'], ['Enteisung', 'elektrische Heizmatten an den Blattwurzeln']],
  parts: ['Spinner', 'Nabe', '6 Blätter', 'Blattverstellung', 'Heizmatten']
});
(function () {
  const bg = bladeGeo(), mB = c.m(0x1b1d20, { metal: 0.05, rough: 0.50, cc: 0.25, ccr: 0.3 }), mTip = c.m(0xe6c417, { metal: 0.05, rough: 0.55 }), mS = c.m(0x1a1c1f, { metal: 0.1, rough: 0.30, cc: 0.6, ccr: 0.12, env: 0.9 }), mH = c.m(0x3d4146, { metal: 0.7, rough: 0.4 });
  /* gelber Warnstreifen kurz vor der Spitze */
  const band = (r0, r1) => { const g = bg.clone(), p = g.attributes.position, idx = [], a = g.index.array, ok = i => { const y = p.getY(i); return y > r0 - 1e-4 && y < r1 + 1e-4; };
    for (let i = 0; i < a.length; i += 3) if (ok(a[i]) && ok(a[i + 1]) && ok(a[i + 2])) idx.push(a[i], a[i + 1], a[i + 2]);
    g.setIndex(idx); return g; };
  const tipG = band(1.87, 1.985), bodyG = merge([band(0, 1.87), band(1.985, 9)]);
  /* Spinner: von der Spitze (x = -0.77) bis zur Rückplatte (x = +0.21) */
  const spin = lathe([[0.001, 0], [0.07, 0.022], [0.15, 0.075], [0.23, 0.17], [0.30, 0.30], [0.36, 0.46], [0.405, 0.64], [0.43, 0.82], [0.435, 0.98]], 44, 'x');
  SIDES.forEach(side => {
    const z0 = ZN * side, g = new T.Group(); g.position.set(XP, YP, z0); c.g.add(g);
    const hub = new T.Group(); g.add(hub);
    const sg = spin.clone(); sg.translate(-0.77, 0, 0); c.add(sg, mS, hub, 'Spinner');
    c.add(cyl(0.28, 0.28, 0.30, 'x', 0.02, 0, 0, 24), mH, hub, 'Nabe');
    const blades = [];
    for (let k = 0; k < NBL; k++) {
      const a = new T.Group(); a.rotation.x = k * TAU / NBL; hub.add(a);
      const pb = new T.Group(); a.add(pb);
      c.add(bodyG, mB, pb, 'Propellerblatt'); c.add(tipG, mTip, pb, 'Blattspitze');
      c.add(cyl(0.070, 0.082, 0.16, 'y', 0, 0.40, 0, 14), mB, pb, 'Blattwurzel mit Heizmatte');
      blades.push(pb);
    }
    /* Propellerkreis: halbdurchsichtige Scheibe, wenn er schnell dreht */
    const dm = new T.MeshBasicMaterial({ color: 0x23262a, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide });
    const disc = new T.Mesh(new T.RingGeometry(0.45, PR_R, 64, 1).rotateY(PI / 2), dm); disc.userData.noHi = true; disc.visible = false; g.add(disc);
    const tipRing = new T.Mesh(new T.RingGeometry(1.87, 1.985, 64, 1).rotateY(PI / 2), new T.MeshBasicMaterial({ color: 0xe6c417, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })); tipRing.visible = false; g.add(tipRing);
    ANIM.props.push({ g, hub, blades, disc, tipRing, side, ang: side * 0.3 });
  });
})();

/* ====================== TRIEBWERK PW150A (Kerntriebwerk in der Gondel) ====================== */
c = comp({
  id: 'triebwerk', name: 'Triebwerk PW150A', short: 'PW150A', cat: 'Triebwerke', ata: '72', color: 0xd08a3c, cast: false, recv: true, inner: true, anchor: [XP + 2.9, YP - 0.3, ZN + 0.6],
  text: 'Das Pratt & Whitney Canada PW150A ist eine Wellenturbine mit freier Arbeitsturbine. Der Gasgenerator hat zwei Wellen: einen dreistufigen Axialverdichter (Niederdruck) und einen Radialverdichter (Hochdruck), dazu eine Ringbrennkammer und je eine Hochdruck- und Niederdruckturbine. Dahinter treibt eine zweistufige Arbeitsturbine über eine lange Welle das Untersetzungsgetriebe vorne an. Weil Arbeitsturbine und Gasgenerator mechanisch getrennt sind, lässt sich der Propeller mit eigener Drehzahl regeln. Das Abgas strömt durch ein langes Strahlrohr über dem Fahrwerksschacht zum Gondelende. Die Leistung regelt ein FADEC, die Propellerdrehzahl der PEC.',
  facts: [['Bauart', 'Wellenturbine, freie Arbeitsturbine, 3 Wellen'], ['Leistung', '5071 shp (3781 kW) max. Start, 4580 shp normal'], ['Verdichter', '3 Axial + 1 Radial'], ['Turbinen', '1 HP, 1 LP, 2 Arbeitsturbine'], ['Getriebe', 'Untersetzung ca. 17:1, Abtrieb höher als Kernachse'], ['Regelung', 'FADEC (Leistung), PEC (Propeller)']],
  parts: ['Lufteinlauf (S-Kanal)', 'Niederdruckverdichter', 'Hochdruck-Radialverdichter', 'Brennkammer', 'HP- und LP-Turbine', 'Arbeitsturbine', 'Strahlrohr', 'Untersetzungsgetriebe', 'Zubehörgetriebe']
});
const YC = YP - 0.32, XC = XP + 1.75;                // Kernachse liegt unter der Propellerachse; XC = Verdichtereintritt
(function () {
  const M = (col, o) => c.m(col, Object.assign({ metal: 0.6, rough: 0.38 }, o || {}));
  const mGB = M(0x8a9097), mIn = M(0x6c7c8c), mLP = M(0x8fb2cf), mHP = M(0x6f98c0), mCb = M(0xd08a3c), mTu = M(0xb05a3a), mPT = M(0x9a4a34), mEx = M(0x50555b), mSh = M(0xd8dde2, { metal: 0.9, rough: 0.2 }), mAcc = M(0x7d8a6a);
  SIDES.forEach(side => {
    const z0 = ZN * side, add = (g, m, sub) => c.add(g, m, null, sub);
    add(rbox(0.78, 0.88, 0.76, 0.16, XP + 0.68, YP - 0.05, z0), mGB, 'Untersetzungsgetriebe');
    add(cyl(0.10, 0.10, 0.5, 'x', XP + 0.25, YP, z0, 16), mSh, 'Propellerwelle');
    add(tube([[XP + 0.10, YP - 0.70, z0], [XP + 0.70, YP - 0.73, z0], [XP + 1.30, YP - 0.58, z0], [XC, YC, z0]], 0.15, { rs: 16, dens: 10 }), mIn, 'Lufteinlauf (S-Kanal)');
    /* Kerntriebwerk als Drehkörper: [Radius, Abstand hinter dem Verdichtereintritt] */
    const prof = [[0.27, 0], [0.31, 0.12], [0.31, 0.55], [0.40, 0.70], [0.43, 0.92], [0.42, 1.05], [0.40, 1.45], [0.35, 1.55], [0.36, 1.95], [0.38, 2.05], [0.36, 2.35]];
    const seg = (a, b, m, sub) => { const pts = prof.filter(p => p[1] >= a - 1e-6 && p[1] <= b + 1e-6).map(p => [p[0], p[1]]); const g = lathe(pts, 32, 'x'); g.translate(XC, YC, z0); add(g, m, sub); };
    seg(0, 0.55, mLP, 'Niederdruckverdichter (3 Axialstufen)'); seg(0.55, 1.05, mHP, 'Hochdruck-Radialverdichter'); seg(1.05, 1.45, mCb, 'Ringbrennkammer');
    seg(1.45, 1.95, mTu, 'HP- und LP-Turbine'); seg(1.95, 2.35, mPT, 'Arbeitsturbine (2 Stufen)');
    /* Strahlrohr: über dem Fahrwerksschacht nach hinten zur Düse am Gondelende */
    add(tube([[XC + 2.35, YC, z0], [XP + 4.9, YP + 0.30, z0], [XP + 5.7, YP + 0.42, z0], [XP + 6.5, YP + 0.40, z0], [XP + 7.15, YP + 0.14, z0], [XP + NACL - 0.5, YP - 0.08, z0]], 0.19, { rs: 18, dens: 10 }), mEx, 'Strahlrohr');
    /* Arbeitswelle von der Arbeitsturbine nach vorn zum Getriebe */
    add(tube([[XC + 2.1, YC, z0], [XC - 0.05, YC, z0], [XP + 1.05, YP - 0.17, z0]], 0.035, { rs: 8 }), mSh, 'Arbeitswelle');
    add(rbox(0.6, 0.26, 0.42, 0.06, XC + 0.8, YC - 0.37, z0), mAcc, 'Zubehörgetriebe');
    /* Triebwerksaufhängung zum Flügelholm */
    [[XC + 0.7, 0.42], [XC + 1.7, 0.47]].forEach(q => SIDES.forEach(k => add(rod(V(q[0], YC + 0.3, z0 + k * 0.2), V(q[0] + 0.3, YC + q[1] + 0.25, z0 + k * 0.40), 0.025, 8), mGB, 'Triebwerksaufhängung')));
  });
})();
/* ====================== SYSTEME: LEITUNGEN, BEHÄLTER, GERÄTE ======================
   Leitungen tragen eine Streifentextur, deren Versatz die Strömung zeigt (uv.x = Bogenlänge in m). */
const FLOWS = {};
function flowMat(c, key, col) {
  if (!FLOWS[key]) {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 8; const q = cv.getContext('2d');
    q.fillStyle = '#fff'; q.fillRect(0, 0, 64, 8); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(0, 0, 26, 8);
    const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / 0.7, 1); t.encoding = T.sRGBEncoding;
    FLOWS[key] = { tex: t, on: false, sp: 1 };
  }
  const m = c.m(col, { metal: 0.2, rough: 0.45, map: FLOWS[key].tex, glow: col, gi: 0.18 });
  return m;
}
const P3 = a => V(a[0], a[1], a[2]);
const WR = f => WLE + f * WCR;                                   // x bei Tiefenanteil f an der Flügelwurzel
const finX = (h, f) => VT.le(h) + f * VT.ch(h);                    // x auf der Seitenflosse in Höhe h
const wpt = (s, f, side, dy) => { const p = foilPt(W, s, f, true, side); const q = foilPt(W, s, f, false, side); return [p[0], (p[1] + q[1]) / 2 + (dy || 0), p[2]]; };

/* ---------- Struktur (nur im Röntgen- und Strukturbild) ---------- */
c = comp({
  id: 'struktur', label: false, name: 'Spante, Holme, Rippen', short: 'Struktur', cat: 'Struktur', ata: '53', color: 0x9fb0bf, recv: true, anchor: [8, 1.2, -1.2],
  text: 'Unter der Haut tragen Ringspante (etwa alle 50 cm) und Längsstringer den Rumpf. Der Druck in der Kabine wird von der vorderen und hinteren Druckwand abgeschlossen. Im Flügel bilden Vorder- und Hinterholm mit den Rippen und den Beplankungen einen Kasten, der Biegung und Torsion aufnimmt und zugleich als Tank dient.',
  facts: [['Spantabstand', 'ca. 0,5 m'], ['Druckwände', 'vorn hinter dem Radom, hinten hinter dem Gepäckraum'], ['Flügelkasten', 'Vorderholm ca. 15 %, Hinterholm ca. 62 % der Tiefe']],
  parts: ['Ringspante', 'Druckwände', 'Vorderholm', 'Hinterholm', 'Rippen', 'Kabinenbodenträger']
});
(function () {
  const m = c.m(0x9fb0bf, { metal: 0.5, rough: 0.5 }), mb = c.m(0x7f8f9e, { metal: 0.4, rough: 0.55, op: 0.55 });
  const frames = [];
  for (let x = 1.592; x < FLEN - 0.4; x += 0.512) frames.push(tube(range(-PI / 2, 3 * PI / 2, 48).map(t => fpt(x, t, -0.03)), 0.022, { rs: 4, tension: 0 }));
  c.add(merge(frames), m, null, 'Ringspant');
  /* Druckwände */
  const bulk = x => { const g = gridGeo(range(0, 1, 6), range(0, TAU, 40), (r, t) => { const p = fpt(x, t - PI / 2, -0.04); return [x, lerp(sec(x).yc, p[1], r), p[2] * r]; }); return g; };
  c.add(bulk(RADX + 0.04), mb, null, 'Vordere Druckwand'); c.add(bulk(24.9), mb, null, 'Hintere Druckwand');
  SIDES.forEach(side => {
    [0.15, 0.62].forEach(f => c.add(gridGeo(stepsBy(0.2, SR - 0.1, 0.4), [0, 1], (s, v) => { const a = foilPt(W, s, f, false, side), b = foilPt(W, s, f, true, side); return [a[0], lerp(a[1], b[1], v), a[2]]; }), m, null, f < 0.3 ? 'Vorderholm' : 'Hinterholm'));
    const ribs = []; for (let s = 1.4; s < SR - 0.1; s += 0.55) ribs.push(wingRib(W, s, 0.15, 0.62, side));
    c.add(merge(ribs), m, null, 'Rippe');
  });
})();

/* ---------- Kraftstoff ---------- */
const FUEL = { plane: new T.Plane(V(0, -1, 0), 1.75) };
c = comp({
  id: 'kraftstoff', name: 'Kraftstoffanlage', short: 'Kraftstoff', cat: 'Systeme', ata: '28', color: 0xff9f1c, recv: true, anchor: [15.0, 1.75, 8.0],
  text: 'Der Kraftstoff liegt in zwei Flügeltanks, die als Integraltanks zwischen Vorder- und Hinterholm gebaut sind. Jeder Tank hat innen an der Gondel einen Sammeltank (Collector Bay), den Strahlpumpen (Ejector Pumps) stets gefüllt halten. Von dort fördert eine elektrische Zusatzpumpe zum Triebwerk, wo die triebwerksgetriebene Pumpe und die FMU die Menge zumessen. Über die Querleitung (Crossfeed) kann ein Tank beide Triebwerke versorgen, eine Umpumpleitung gleicht ungleiche Tankinhalte aus. Betankt wird per Druckbetankung an der rechten Gondel.',
  facts: [['Inhalt', '5318 kg (ca. 6526 l)'], ['Tanks', '2 Flügeltanks mit Sammeltank'], ['Pumpen', 'Strahlpumpen, elektrische Zusatzpumpen, Triebwerkspumpe'], ['Querspeisung', 'Crossfeed-Ventil'], ['Betankung', 'Druckbetankung rechte Gondel']],
  parts: ['Flügeltank links', 'Flügeltank rechts', 'Sammeltanks', 'Zusatzpumpen', 'Querleitung', 'Leitungen zum Triebwerk']
});
(function () {
  const mF = c.m(0xff9f1c, { metal: 0.1, rough: 0.5, op: 0.55 }); mF.userData.fuel = true; mF.clippingPlanes = [FUEL.plane];
  const mC = c.m(0xffb84d, { metal: 0.1, rough: 0.5, op: 0.7 }); mC.userData.fuel = true; mC.clippingPlanes = [FUEL.plane];
  const mL = flowMat(c, 'fuel', 0xff9f1c);
  const tank = (s0, s1, side, k) => { const g = wingSurf({ le: W.le, ch: W.ch, y: W.y, th: s => W.th(s) * k, cam: W.cam, tip: 99 }, s0, s1, 0.60, 0.35, side, 0.17); return merge([g, wingRib(W, s0, 0.17, 0.6, side).scale(1, 1, 1), wingRib(W, s1, 0.17, 0.6, side)]); };
  SIDES.forEach(side => {
    c.add(tank(1.3, 12.6, side, 0.86), mF, null, side > 0 ? 'Flügeltank links' : 'Flügeltank rechts');
    c.add(tank(3.85, 5.0, side, 0.9), mC, null, 'Sammeltank (Collector Bay)');
    const pump = wpt(4.4, 0.45, side, -0.12);
    c.add(cyl(0.07, 0.07, 0.18, 'y', pump[0], pump[1], pump[2], 12), c.m(0x6d757d, { metal: 0.7, rough: 0.35 }), null, 'Elektrische Zusatzpumpe');
    c.add(tube([pump, [pump[0] - 0.5, YP + 0.38, ZN * side], [XC + 1.0, YC + 0.46, ZN * side + 0.15 * side], [XC + 0.9, YC - 0.22, ZN * side + 0.12 * side]], 0.03, { rs: 6 }), mL, null, 'Leitung zum Triebwerk');
    c.add(tube([wpt(9.5, 0.3, side, -0.05), wpt(6.5, 0.32, side, -0.05), wpt(4.6, 0.35, side, -0.08)], 0.02, { rs: 6 }), mL, null, 'Strahlpumpen-Leitung');
  });
  c.add(tube([wpt(4.3, 0.5, 1, -0.1), wpt(1.2, 0.52, 1, -0.12), wpt(1.2, 0.52, -1, -0.12), wpt(4.3, 0.5, -1, -0.1)], 0.028, { rs: 6 }), mL, null, 'Querleitung (Crossfeed)');
  const cf = wpt(0.1, 0.52, 1, -0.12); c.add(sph(0.07, cf[0], cf[1], 0), c.m(0xe0e4e8, { metal: 0.7, rough: 0.3 }), null, 'Crossfeed-Ventil');
})();

/* ---------- Hydraulik: Systeme 1, 2 und 3 ---------- */
const HYDC = { h1: 0x3d8bff, h2: 0x2fbf71, h3: 0xb070ff };
function hydComp(id, nm, col, txt, facts, parts, anchor, build) {
  c = comp({ id, name: nm, short: nm.replace('Hydraulik ', 'Hyd '), cat: 'Systeme', ata: '29', color: col, recv: true, anchor, text: txt, facts, parts });
  const mL = flowMat(c, id, col), mD = c.m(col, { metal: 0.5, rough: 0.35 }), mG = c.m(0x8c949c, { metal: 0.7, rough: 0.3 });
  build(mL, mD, mG);
}
hydComp('hyd1', 'Hydraulik Nr. 1', HYDC.h1,
  'System Nr. 1 wird von der Pumpe am linken Triebwerk (EDP, 3000 psi, verstellbare Fördermenge) gespeist. Es versorgt die Landeklappen, die Radbremsen mit Anti-Skid, die inneren Roll-Störklappen, den unteren Stellzylinder des Seitenruders, die äusseren Höhenruder-Stellzylinder und die Power Transfer Unit (PTU). Fällt der Druck unter 2100 psi, sperrt ein Vorrangventil Klappen und PTU, damit die Ruder genug Druck behalten. Als Ersatz dient eine elektrische Standby-Pumpe.',
  [['Druck', '3000 psi'], ['Pumpe', 'EDP linkes Triebwerk + AC-Standby-Pumpe'], ['Verbraucher', 'Klappen, Bremsen, Spoiler innen, Seitenruder unten, Höhenruder aussen, PTU'], ['Inhalt', 'ca. 8 US qt']],
  ['Triebwerkspumpe links', 'Behälter', 'Standby-Pumpe', 'Vorrangventil', 'Klappenantrieb'], [XC + 0.8, YC - 0.75, ZN + 0.9],
  (mL, mD, mG) => {
    const z0 = ZN, pump = [XC + 0.78, YC - 0.40, z0 - 0.25], res = [XP + 4.40, YP + 0.42, z0 - 0.22], pdu = [WR(0.78), 1.40, 0];
    c.add(cyl(0.08, 0.08, 0.22, 'x', pump[0], pump[1], pump[2], 14), mD, null, 'Triebwerkspumpe (EDP) links');
    c.add(rbox(0.36, 0.30, 0.24, 0.06, res[0], res[1], res[2]), mD, null, 'Behälter System 1');
    c.add(cyl(0.07, 0.07, 0.2, 'x', XP + 4.95, YP - 0.32, z0 - 0.28, 12), mG, null, 'Standby-Pumpe');
    c.add(rbox(0.4, 0.22, 0.4, 0.05, pdu[0], pdu[1], 0), mG, null, 'Klappenantrieb (PDU)');
    c.add(tube([pump, [XC + 1.5, YC + 0.46, z0 - 0.30], [XP + 3.6, YP + 0.55, z0 - 0.27], res], 0.025), mL, null, 'Druckleitung');
    c.add(tube([res, [res[0] - 0.25, 1.50, z0 - 0.35], [WR(0.74), 1.52, 2.0], [pdu[0], pdu[1], 0.4]], 0.025), mL, null, 'Leitung zum Klappenantrieb');
    SIDES.forEach(side => c.add(tube([[pdu[0], pdu[1], 0.3 * side], wpt(2.5, 0.66, side, 0.0), wpt(8.5, 0.66, side, 0.0)], 0.012, { rs: 5 }), mG, null, 'Klappenwelle'));
    c.add(tube([[pdu[0], pdu[1], 0.4], [pdu[0] + 1.6, 1.12, 0.5], [22.0, 1.12, 0.5], [26.2, 1.12, 0.3], [finX(0.6, 0.58), VT.base + 0.6, 0.08], [finX(2.4, 0.58), VT.base + 2.4, 0.06], [finX(4.45, 0.58), VT.base + 4.45, 0.06], [HT.le(1.4) + 0.58 * HT.ch(1.4), HT.y(0), 1.4]], 0.02), mL, null, 'Leitung zum Leitwerk');
    c.add(tube([res, [MG.x + 0.06, MG.y + 0.06, z0 + 0.10], [MG.ax - 0.07, MG.ay + 0.40, z0 + 0.12]], 0.016), mL, null, 'Bremsleitung links');
    c.add(tube([[pdu[0], pdu[1], -0.2], [WR(0.80), 1.48, -2.5], [XP + 4.40, YP + 0.42, -ZN + 0.22], [MG.x + 0.06, MG.y + 0.06, -ZN - 0.10], [MG.ax - 0.07, MG.ay + 0.40, -ZN - 0.12]], 0.016), mL, null, 'Bremsleitung rechts');
    c.add(tube([wpt(2.6, 0.62, 1, 0.08), wpt(5.6, 0.60, 1, 0.12), wpt(7.2, 0.60, 1, 0.12)], 0.014), mL, null, 'Leitung zur Störklappe innen');
  });
hydComp('hyd2', 'Hydraulik Nr. 2', HYDC.h2,
  'System Nr. 2 wird von der Pumpe am rechten Triebwerk gespeist. Es fährt das Fahrwerk ein und aus, lenkt das Bugrad, versorgt die Not- und Parkbremse, die äusseren Roll-Störklappen, den oberen Stellzylinder des Seitenruders und die mittleren Höhenruder-Stellzylinder. Fällt System 2 aus, treibt die PTU mit Druck aus System 1 eine Pumpe in System 2 an, damit das Fahrwerk noch einfährt.',
  [['Druck', '3000 psi'], ['Pumpe', 'EDP rechtes Triebwerk + PTU'], ['Verbraucher', 'Fahrwerk, Bugradlenkung, Not-/Parkbremse, Spoiler aussen, Seitenruder oben, Höhenruder Mitte'], ['Inhalt', 'ca. 12 US qt']],
  ['Triebwerkspumpe rechts', 'Behälter', 'PTU', 'Fahrwerksventile', 'Bugradlenkung'], [XC + 0.8, YC - 0.75, -ZN - 0.9],
  (mL, mD, mG) => {
    const z0 = -ZN, pump = [XC + 0.78, YC - 0.40, z0 + 0.25], res = [XP + 4.40, YP + 0.42, z0 + 0.22], hub = [WR(0.76), 1.42, -0.5];
    c.add(cyl(0.08, 0.08, 0.22, 'x', pump[0], pump[1], pump[2], 14), mD, null, 'Triebwerkspumpe (EDP) rechts');
    c.add(rbox(0.40, 0.32, 0.26, 0.06, res[0], res[1], res[2]), mD, null, 'Behälter System 2');
    c.add(rbox(0.3, 0.2, 0.2, 0.05, XP + 4.95, YP - 0.30, z0 + 0.28), c.m(0xffb224, { metal: 0.5, rough: 0.4 }), null, 'Power Transfer Unit (PTU)');
    c.add(tube([pump, [XC + 1.5, YC + 0.46, z0 + 0.30], [XP + 3.6, YP + 0.55, z0 + 0.27], res], 0.025), mL, null, 'Druckleitung');
    SIDES.forEach(side => c.add(tube([res, [res[0] - 0.25, 1.50, z0 * 0.9], [WR(0.72), 1.52, ZN * side * 0.6], [XP + 3.9, YP + 0.35, ZN * side - 0.25 * side], [MG.x + 0.1, MG.y + 0.12, ZN * side - 0.15 * side]], 0.02), mL, null, 'Leitung zum Fahrwerk'));
    c.add(tube([hub, [WR(0.25), 0.95, -0.85], [9, -0.92, -0.80], [3.3, -0.98, -0.4], [NG.x + 0.1, NG.y + 0.05, -0.1]], 0.018), mL, null, 'Leitung zum Bugfahrwerk');
    c.add(tube([[hub[0], hub[1], -0.6], [hub[0] + 1.6, 1.12, -0.5], [22.0, 1.12, -0.5], [26.2, 1.12, -0.3], [finX(0.6, 0.58), VT.base + 0.6, -0.08], [finX(2.4, 0.58), VT.base + 2.4, -0.06], [finX(4.45, 0.58), VT.base + 4.45, -0.06], [HT.le(1.4) + 0.58 * HT.ch(1.4), HT.y(0), -1.4]], 0.02), mL, null, 'Leitung zum Leitwerk');
    c.add(tube([wpt(5.4, 0.62, -1, 0.08), wpt(8.5, 0.60, -1, 0.12), wpt(10.0, 0.60, -1, 0.12)], 0.014), mL, null, 'Leitung zur Störklappe aussen');
  });
hydComp('hyd3', 'Hydraulik Nr. 3', HYDC.h3,
  'System Nr. 3 ist ein kleines Reservesystem im Heck. Eine elektrische Gleichstrompumpe (DCMP) hält einen Druckspeicher zwischen 2600 und 3250 psi. Es versorgt nur die inneren Höhenruder-Stellzylinder, damit die Längssteuerung auch dann bleibt, wenn System 1 oder 2 oder beide Triebwerke ausfallen. Dazu kommt System Nr. 4: eine Handpumpe hinter dem Copiloten, die beim Notausfahren das Hauptfahrwerk in die Verriegelung drückt.',
  [['Druck', '2600 bis 3250 psi (Speicher)'], ['Pumpe', 'elektrische DC-Pumpe (DCMP)'], ['Verbraucher', 'innere Höhenruder-Stellzylinder'], ['System 4', 'Handpumpe für das Notausfahren']],
  ['DC-Motorpumpe', 'Druckspeicher', 'Isolationsventil'], [26.2, 0.9, 0.8],
  (mL, mD, mG) => {
    c.add(cyl(0.08, 0.08, 0.24, 'x', 26.0, 0.72, 0.38, 12), mD, null, 'DC-Motorpumpe (DCMP)');
    c.add(sph(0.13, 26.5, 0.78, -0.28, 1.6, 1, 1), mD, null, 'Druckspeicher');
    c.add(tube([[26.0, 0.72, 0.38], [26.9, 1.05, 0.12], [finX(0.6, 0.60), VT.base + 0.6, 0.0], [finX(2.4, 0.60), VT.base + 2.4, 0.0], [finX(4.45, 0.60), VT.base + 4.45, 0.0], [HT.le(0.6) + 0.58 * HT.ch(0.6), HT.y(0), 0.6]], 0.018), mL, null, 'Leitung zum Höhenruder');
  });

/* ---------- Elektrik ---------- */
c = comp({
  id: 'elektrik', name: 'Elektrische Anlage', short: 'Elektrik', cat: 'Systeme', ata: '24', color: 0xf5e04a, recv: true, anchor: [3.4, -0.9, -1.1],
  text: 'Die Dash 8-400 hat zwei getrennte Netze. Gleichstrom (28 V DC) liefern zwei Starter-Generatoren am Zubehörgetriebe der Triebwerke; sie lassen beim Anlassen auch die Triebwerke an. Dazu kommen Haupt-, Hilfs- und Notbatterie und zwei Transformator-Gleichrichter. Wechselstrom mit veränderlicher Frequenz (115 V, ca. 360 bis 500 Hz) kommt von zwei Generatoren am Propellergetriebe und speist vor allem Heizungen und Enteisung. Wechselstrom mit fester Frequenz (400 Hz) für Instrumente erzeugen statische Wechselrichter aus dem Gleichstromnetz.',
  facts: [['DC', '2 Starter-Generatoren 28 V, je 400 A'], ['Batterien', 'Haupt-, Hilfs- und Notbatterie (NiCd)'], ['AC wild', '2 Generatoren 115 V, frequenzvariabel, am Propellergetriebe'], ['AC fest', 'statische Wechselrichter 115/26 V, 400 Hz'], ['Bodenstrom', 'DC- und AC-Anschluss']],
  parts: ['DC-Starter-Generatoren', 'AC-Generatoren', 'Batterien', 'Transformator-Gleichrichter', 'Wechselrichter', 'Verteiler']
});
(function () {
  const mL = flowMat(c, 'elec', 0xf5e04a), mD = c.m(0xd8c23a, { metal: 0.5, rough: 0.4 }), mB = c.m(0x3a4048, { metal: 0.3, rough: 0.6 });
  SIDES.forEach(side => {
    const z0 = ZN * side, dc = [XC + 0.55, YC - 0.40, z0 + 0.28 * side], ac = [XP + 0.75, YP + 0.42, z0 - 0.18 * side];
    c.add(cyl(0.10, 0.10, 0.26, 'x', dc[0], dc[1], dc[2], 14), mD, null, 'DC-Starter-Generator');
    c.add(cyl(0.11, 0.11, 0.22, 'x', ac[0], ac[1], ac[2], 14), c.m(0xe8a33a, { metal: 0.5, rough: 0.4 }), null, 'AC-Generator (frequenzvariabel)');
    c.add(tube([dc, [XC + 1.5, YC + 0.50, z0 + 0.3 * side], [XP + 2.9, YP + 0.62, z0], wpt(2.0, 0.18, side, -0.02), [WR(0.15), 1.38, 0.5 * side], [12.4, 1.0, 0.78 * side], [6.0, 1.0, 0.78 * side], [3.6, -0.72, 0.6 * side]], 0.02), mL, null, 'Hauptleitung');
    c.add(tube([ac, [XP + 1.6, YP + 0.64, z0], [XP + 2.4, YP + 0.74, z0 - 0.2 * side], wpt(1.5, 0.12, side, 0.0)], 0.018), mL, null, 'AC-Leitung');
  });
  /* Elektronikraum unter dem Cockpitboden */
  c.add(rbox(1.2, 0.20, 0.80, 0.04, 3.35, -0.97, 0), mB, null, 'Verteiler (DC/AC Power)');
  c.add(rbox(0.32, 0.22, 0.26, 0.03, 2.85, -0.74, 0.36), mD, null, 'Hauptbatterie');
  c.add(rbox(0.26, 0.22, 0.22, 0.03, 2.85, -0.74, -0.05), mD, null, 'Hilfsbatterie');
  c.add(rbox(0.26, 0.22, 0.22, 0.03, 2.85, -0.74, -0.40), mD, null, 'Notbatterie');
  [0.45, -0.45].forEach(z => c.add(rbox(0.3, 0.2, 0.25, 0.03, 3.8, -0.74, z), mB, null, 'Transformator-Gleichrichter (TRU)'));
  c.add(rbox(0.25, 0.16, 0.2, 0.03, 4.4, -0.92, 0), mB, null, 'Statischer Wechselrichter');
})();

/* ---------- Zapfluft und Klimaanlage ---------- */
c = comp({
  id: 'zapfluft', name: 'Zapfluft (Pneumatik)', short: 'Zapfluft', cat: 'Systeme', ata: '36', color: 0xf0663c, recv: true, anchor: [15.0, 1.2, 2.6],
  text: 'Jedes Triebwerk gibt verdichtete heisse Luft aus dem Niederdruck- oder Hochdruckverdichter ab. Sie dient der Klimaanlage und Kabinendruck, den pneumatischen Enteisungsmatten und der Rücklauf-Kühlung. Ventile wählen je nach Leistung die Niederdruck- oder Hochdruckstufe, damit Druck und Temperatur passen. Die Leitungen laufen durch den Flügel und hinten im Rumpf zu den beiden Klimapaketen.',
  facts: [['Quellen', 'LP- und HP-Verdichter je Triebwerk, APU (Option)'], ['Nutzer', 'Klimaanlage, Druckkabine, Enteisungsmatten'], ['Ventile', 'HP-Ventil, Zapfluft-Absperrventil'], ['Überwachung', 'Leckage- und Überhitzungswarnung']],
  parts: ['HP-Ventil', 'Zapfluft-Absperrventil', 'Leitungen im Flügel', 'Querleitung im Rumpf']
});
(function () {
  const mL = flowMat(c, 'bleed', 0xf0663c), mV = c.m(0xd04a24, { metal: 0.6, rough: 0.35 });
  SIDES.forEach(side => {
    const z0 = ZN * side;
    c.add(sph(0.08, XC + 0.75, YC + 0.50, z0 - 0.25 * side), mV, null, 'Zapfluft-Absperrventil');
    c.add(tube([[XC + 0.8, YC + 0.30, z0 - 0.15 * side], [XC + 0.75, YC + 0.50, z0 - 0.25 * side], [XP + 2.6, YP + 0.64, z0 - 0.4 * side], wpt(2.2, 0.10, side, 0.0), [WR(0.10), 1.38, 0.8 * side], [WR(1.0) + 0.5, 1.0, 0.80 * side], [23.0, 0.30, 0.95 * side], [25.2, 0.12, 0.55 * side]], 0.045, { rs: 8 }), mL, null, 'Zapfluftleitung');
  });
  c.add(tube([[24.6, 0.1, 0.7], [24.9, 0.0, 0], [24.6, 0.1, -0.7]], 0.04, { rs: 8 }), mL, null, 'Querleitung');
})();
c = comp({
  id: 'klima', name: 'Klimaanlage und Druck', short: 'Klima', cat: 'Systeme', ata: '21', color: 0x56c2f0, recv: true, anchor: [25.8, 0.1, -1.1],
  text: 'Zwei Klimapakete im Heck kühlen die Zapfluft mit je einer Air Cycle Machine (Verdichter und Turbine auf einer Welle) und einem gemeinsamen Doppel-Wärmetauscher. Die aufbereitete Luft strömt über Kanäle an der Kabinendecke nach vorn, etwa ein Viertel ins Cockpit, drei Viertel in die Kabine. Ein Auslassventil an der hinteren Druckwand regelt den Kabinendruck. Ohne Zapfluft im Flug belüftet Stauluft über einen Einlass in der Rückenflosse.',
  facts: [['Pakete', '2 Air Cycle Machines im Heck'], ['Aufteilung', 'ca. 25 % Cockpit, 75 % Kabine'], ['Druckdifferenz', 'max. ca. 5,5 psi'], ['Kabinenhöhe', 'ca. 8000 ft bei 25 000 ft Flughöhe'], ['Notbelüftung', 'Stauluft über die Rückenflosse']],
  parts: ['Klimapaket 1', 'Klimapaket 2', 'Wärmetauscher', 'Verteilkanäle', 'Auslassventil', 'Stauluft-Einlass']
});
(function () {
  const mL = flowMat(c, 'pack', 0x56c2f0), mP = c.m(0x3b8fb5, { metal: 0.5, rough: 0.4 }), mH = c.m(0x8fa7b5, { metal: 0.6, rough: 0.35 });
  [0.42, -0.42].forEach((z, i) => c.add(rbox(0.9, 0.40, 0.38, 0.08, 25.65, 0.10, z * 0.93), mP, null, 'Klimapaket ' + (i + 1) + ' (Air Cycle Machine)'));
  c.add(rbox(0.35, 0.44, 0.90, 0.05, 26.6, 0.34, 0), mH, null, 'Doppel-Wärmetauscher');
  SIDES.forEach(side => c.add(tube([[25.3, 0.15, 0.42 * side], [24.6, 0.75, 0.85 * side], [22.8, 1.08, 0.62 * side], [6.0, 1.08, 0.62 * side], [4.0, 1.0, 0.42 * side], [3.2, 0.86, 0.32 * side]], 0.06, { rs: 8 }), mL, null, 'Verteilkanal Decke'));
  c.add(cyl(0.13, 0.13, 0.06, 'x', 24.95, -0.35, 0.4, 16), c.m(0xe0e4e8, { metal: 0.7, rough: 0.3 }), null, 'Auslassventil (Outflow Valve)');
  c.add(rbox(0.55, 0.13, 0.17, 0.03, 23.5, FT(23.5) + 0.20, 0), mH, null, 'Stauluft-Einlass in der Rückenflosse');
})();

/* ---------- Eis- und Regenschutz ---------- */
c = comp({
  id: 'eisschutz', name: 'Enteisung und Eisschutz', short: 'Enteisung', cat: 'Systeme', ata: '30', color: 0x3a3f46, recv: true, anchor: [13.9, 1.9, 11.0],
  text: 'Die Dash 8-400 enteist Flügel, Leitwerk und Triebwerkseinläufe mit pneumatischen Gummimatten (Boots), den schwarzen Streifen an den Vorderkanten. Zapfluft bläst ihre Kammern zyklisch auf, angesetztes Eis bricht ab und wird vom Fahrtwind weggetragen; dazwischen saugt Unterdruck die Matten flach an. Die Propellerblätter werden an den Wurzeln elektrisch beheizt, Frontscheiben, Staudrucksonden und Sonden ebenfalls. Ein Eisdetektor warnt, sobald sich Eis bildet.',
  facts: [['Flügel und Leitwerk', 'pneumatische Boots, zyklisch (Fast/Slow)'], ['Triebwerk', 'Einlauflippen mit Boots, Einlaufklappe gegen Eispartikel'], ['Propeller', 'elektrische Heizmatten'], ['Scheiben und Sonden', 'elektrisch beheizt'], ['Erkennung', 'Eisdetektor'], ['Ref Speeds INCR', 'höhere Mindestgeschwindigkeiten und frühere Stallwarnung bei Vereisung']],
  parts: ['Flügel-Boots innen', 'Flügel-Boots aussen', 'Höhenleitwerk-Boots', 'Seitenleitwerk-Boot', 'Verteilerventile', 'Eisdetektor']
});
(function () {
  const mk = () => c.m(0x15171a, { metal: 0, rough: 0.6, cc: 0.15 });
  const bootW = (F, s0, s1, side, nm, ord) => {
    const ss = stepsBy(s0, s1, 0.25), us = range(0, 1, 16), fOf = u => { const w = Math.abs(2 * u - 1); return 0.075 * w * w; };
    const g = gridGeo(ss, us, (s, u) => { const ch = F.ch(s), f = fOf(u), k = tipK(F, s), t = F.th(s) * nacaT(f) * k * (u > 0.5 ? 1 : -1), off = 0.006;
      const nx = f < 0.003 ? -1 : 0; return [F.le(s) + f * ch + nx * off, F.y(s) + ch * (camb(f, F.cam) * k + t) + (u > 0.5 ? off : -off) * (1 - Math.abs(nx)), s * side]; }, { flip: side < 0 });
    const m = mk(); m.emissive = lin(0x000000); const me = c.add(g, m, null, nm); ANIM.boots.push({ m, ord }); return me;
  };
  SIDES.forEach(side => {
    bootW(W, 1.45, 3.86, side, 'Flügel-Boot innen', 0); bootW(W, 4.94, 9.6, side, 'Flügel-Boot aussen', 1); bootW(W, 9.6, SR - 0.03, side, 'Flügel-Boot aussen', 1);
    bootW(HT, 0.30, HT.tip - 0.2, side, 'Höhenleitwerk-Boot', 2);
  });
  /* Seitenleitwerk: Boot an der Vorderkante */
  const g = gridGeo(stepsBy(1.45, VT.h - 0.3, 0.25), range(0, 1, 14), (h, u) => { const w = 2 * u - 1, f = 0.07 * w * w, ch = VT.ch(h); return [VT.le(h) + f * ch - (f < 0.003 ? 0.006 : 0), VT.base + h, (VT.th * nacaT(f) * ch + 0.006) * Math.sign(w || 1)]; });
  const m = mk(); c.add(g, m, null, 'Seitenleitwerk-Boot'); ANIM.boots.push({ m, ord: 3 });
  { const p = fpt(3.3, tOf(3.3, -0.35, 1), 0.03); c.add(rbox(0.10, 0.05, 0.05, 0.02, p[0], p[1], p[2]), c.m(0x707880, { metal: 0.6, rough: 0.4 }), null, 'Eisdetektor'); }
})();

/* ---------- APU ---------- */
c = comp({
  id: 'apu', name: 'Hilfstriebwerk (APU)', short: 'APU', cat: 'Systeme', ata: '49', color: 0x9a7bd8, recv: true, anchor: [30.2, 1.20, 0.5],
  text: 'Die Dash 8-400 kann im Heckkonus eine kleine Hilfsturbine tragen (Option). Sie liefert am Boden Gleichstrom und Zapfluft für die Klimaanlage, ohne dass ein Triebwerk laufen muss. Ohne APU nutzen viele Betreiber den Hotel-Modus: Das rechte Triebwerk läuft, die Propellerbremse hält den Propeller fest. Die Triebwerke selbst lassen die DC-Starter-Generatoren an, Batterie oder Bodenstrom genügt.',
  facts: [['Einbau', 'Option, im Heckkonus'], ['Liefert', 'DC-Strom und Zapfluft am Boden'], ['Alternative', 'Hotel-Modus mit Propellerbremse (rechtes Triebwerk)']],
  parts: ['Gasturbine', 'Generator', 'Lufteinlass', 'Abgasrohr']
});
(function () {
  const m = c.m(0x9a7bd8, { metal: 0.5, rough: 0.4 }), mx = c.m(0x50555b, { metal: 0.7, rough: 0.4 });
  c.add(cyl(0.16, 0.19, 0.7, 'x', 29.75, 0.80, 0, 20), m, null, 'Gasturbine');
  c.add(cyl(0.11, 0.11, 0.36, 'x', 29.2, 0.77, 0, 14), c.m(0xf5e04a, { metal: 0.5, rough: 0.4 }), null, 'Generator');
  c.add(tube([[30.1, 0.82, 0], [30.7, 0.84, 0], [FLEN + 0.09, sec(FLEN).yc, 0]], 0.05, { rs: 10 }), mx, null, 'Abgasrohr');
  c.add(tube([[29.6, 0.87, 0.05], [29.7, 0.97, 0.20]], 0.06, { rs: 10 }), mx, null, 'Lufteinlass');
})();

/* ---------- Avionik, Sonden, Licht ---------- */
c = comp({
  id: 'avionik', name: 'Radar, Sonden, Antennen', short: 'Avionik', cat: 'Avionik und Licht', ata: '34', color: 0x7fd3a8, recv: true, anchor: [0.5, -0.45, 0.6],
  text: 'Im Radom sitzt die Antenne des Wetterradars. Seitlich an der Nase messen Staudrucksonden (Pitot) und statische Anschlüsse den Luftdruck für die Air Data Computer, Anstellwinkelgeber liefern den Winkel für Stallwarnung und Stick Pusher. Auf und unter dem Rumpf sitzen Antennen für Funk (VHF), Transponder, DME, GPS und TCAS. Die Avionik Thales/Collins-Glascockpit zeigt alles auf fünf grossen Bildschirmen.',
  facts: [['Radar', 'Wetterradar im Radom'], ['Luftdaten', '2 ADC + Standby, beheizte Pitotrohre'], ['Stallschutz', 'Stick Shaker und Stick Pusher'], ['Bildschirme', '5 LCD (2 PFD, 2 MFD, ED)']],
  parts: ['Radarantenne', 'Pitotrohre', 'Anstellwinkelgeber', 'VHF-Antennen', 'Transponder/TCAS-Antennen', 'GPS-Antenne']
});
(function () {
  const m = c.m(0x7fd3a8, { metal: 0.5, rough: 0.4 }), mm = c.m(0xc8ced4, { metal: 0.9, rough: 0.2 }), ma = c.m(0xe9ecef, paint());
  const dish = new T.CircleGeometry(0.27, 32); dish.rotateY(-PI / 2 + 0.0); dish.translate(0.66, -0.70, 0);
  c.add(dish, m, null, 'Radarantenne'); c.add(rbox(0.22, 0.26, 0.26, 0.05, 0.84, -0.70, 0), c.m(0x5a6068, { metal: 0.6, rough: 0.4 }), null, 'Radarantrieb');
  SIDES.forEach(side => {
    const p = fpt(1.55, tOf(1.55, -0.62, side)), q = fpt(2.3, tOf(2.3, -0.25, side));
    c.add(rod(V(p[0], p[1], p[2]), V(p[0] - 0.12, p[1], p[2] + 0.18 * side), 0.012, 6), mm, null, 'Pitotrohr');
    c.add(cyl(0.032, 0.032, 0.012, 'z', q[0], q[1], q[2] + 0.004 * side, 14), mm, null, 'Anstellwinkelgeber'); c.add(box(0.075, 0.012, 0.035, q[0] + 0.03, q[1], q[2] + 0.024 * side), mm, null, 'Anstellwinkelgeber');
  });
  /* Blattantennen: flache, nach hinten geneigte Finnen oben und unten am Rumpf */
  [[6.6, 1], [9.2, 1], [11.4, 1], [5.6, -1], [10.2, -1], [19.4, -1]].forEach(a => {
    const y = a[1] > 0 ? FT(a[0]) : FB(a[0]), g = new T.CylinderGeometry(0.035, 0.085, 0.22, 10); g.scale(1, a[1], 0.14); g.rotateZ(-0.42 * a[1]);
    c.add(place(g, a[0] + 0.03, y + a[1] * 0.10, 0), ma, null, 'Antenne');
  });
  c.add(rbox(0.25, 0.03, 0.15, 0.015, 8.0, FT(8.0) + 0.01, 0), ma, null, 'GPS-Antenne');
})();
c = comp({
  id: 'licht', label: false, name: 'Aussenbeleuchtung', short: 'Licht', cat: 'Avionik und Licht', ata: '33', color: 0xff4040, recv: true, anchor: [14.9, 2.1, 0.3],
  text: 'Rote Anti-Collision-Blitzer (Beacon) oben und unten am Rumpf, weisse Blitzlichter an den Flügelspitzen und am Heck, Positionslichter links rot, rechts grün, hinten weiss. Landescheinwerfer sitzen in der Flügelvorderkante ausserhalb der Gondeln, Taxi- und Abrollscheinwerfer am Bugfahrwerk, Eisscheinwerfer beleuchten die Flügelvorderkante.',
  facts: [['Beacon', 'oben und unten, rot'], ['Strobe', 'Flügelspitzen und Heck, weiss'], ['Landelicht', 'Flügelvorderkante ausserhalb der Gondeln'], ['Eisscheinwerfer', 'beleuchten die Boots']],
  parts: ['Beacon oben', 'Beacon unten', 'Strobes', 'Landescheinwerfer', 'Eisscheinwerfer']
});
const LIGHTS = [];
(function () {
  const lm = (col, nm, g) => { const m = c.m(col, { glow: col, gi: 0, rough: 0.3 }); c.add(g, m, null, nm); LIGHTS.push({ m, col, nm }); return m; };
  lm(0xff2a20, 'Beacon oben', sph(0.055, 14.9, 1.825, 0, 1.6, 0.8, 1));
  lm(0xff2a20, 'Beacon unten', sph(0.055, 15.0, FB(15.0) - 0.02, 0, 1.6, 0.8, 1));
  SIDES.forEach(side => lm(0xffffff, 'Strobe', sph(0.04, W.le(SR) + W.ch(SR) - 0.10, W.y(ST) + 0.02, (ST - 0.06) * side, 1.2, 0.8, 0.8)));
  lm(0xffffff, 'Strobe Heck', sph(0.04, LEN - 0.03, HT.y(0), 0, 1, 1, 1));
  SIDES.forEach(side => lm(0xfff4d8, 'Landescheinwerfer', sph(0.07, W.le(5.35) + 0.012, W.y(5.35) - 0.035, 5.35 * side, 0.4, 0.8, 1.6)));
  SIDES.forEach(side => lm(0xe8f4ff, 'Eisscheinwerfer', sph(0.035, XP + 0.95, YP + 0.45, (ZN - 0.485) * side, 0.6, 1, 0.5)));
})();
/* ====================== COCKPIT UND KABINE ====================== */
/* ---------- Bildschirme als Canvas: PFD, MFD, ED ---------- */
const DU = {};
function duCanvas(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return { cv, q: cv.getContext('2d'), t }; }
['pfd1', 'mfd1', 'ed', 'mfd2', 'pfd2'].forEach(k => { DU[k] = duCanvas(320, 400); });
const DUF = '600 15px "Barlow Condensed", Arial, sans-serif';
function drawPFD(d, st) {
  const q = d.q, W0 = 320, H0 = 400; q.fillStyle = '#000'; q.fillRect(0, 0, W0, H0);
  const cx = 160, cy = 180, pitch = st.pitch, roll = st.roll;
  q.save(); q.beginPath(); q.rect(60, 60, 200, 240); q.clip();
  q.translate(cx, cy); q.rotate(-roll * D2R); q.translate(0, pitch * 5);
  q.fillStyle = '#2f7fd0'; q.fillRect(-300, -600, 600, 600); q.fillStyle = '#8a5a2b'; q.fillRect(-300, 0, 600, 600);
  q.strokeStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.moveTo(-300, 0); q.lineTo(300, 0); q.stroke();
  q.font = '600 12px Arial'; q.fillStyle = '#fff'; q.textAlign = 'center';
  for (let p = -20; p <= 20; p += 5) { if (!p) continue; const y = -p * 5, w = p % 10 ? 18 : 34; q.beginPath(); q.moveTo(-w, y); q.lineTo(w, y); q.stroke(); if (!(p % 10)) { q.fillText(Math.abs(p), -w - 12, y + 4); q.fillText(Math.abs(p), w + 12, y + 4); } }
  q.restore();
  q.strokeStyle = '#ffd400'; q.lineWidth = 4; q.beginPath(); q.moveTo(cx - 60, cy); q.lineTo(cx - 20, cy); q.lineTo(cx - 20, cy + 10); q.moveTo(cx + 60, cy); q.lineTo(cx + 20, cy); q.lineTo(cx + 20, cy + 10); q.stroke();
  q.fillStyle = '#ffd400'; q.fillRect(cx - 3, cy - 3, 6, 6);
  /* Fahrtband und Höhenband */
  q.fillStyle = 'rgba(60,60,60,.9)'; q.fillRect(4, 60, 50, 240); q.fillRect(266, 60, 50, 240);
  q.fillStyle = '#fff'; q.font = '600 14px Arial'; q.textAlign = 'right';
  for (let v = Math.floor(st.ias / 10) * 10 - 40; v <= st.ias + 60; v += 10) { const y = cy - (v - st.ias) * 2.4; if (y < 64 || y > 296 || v < 0) continue; q.fillText(v, 44, y + 5); q.fillRect(46, y, 8, 2); }
  q.textAlign = 'left'; for (let a = Math.floor(st.alt / 100) * 100 - 400; a <= st.alt + 500; a += 100) { const y = cy - (a - st.alt) * 0.24; if (y < 64 || y > 296 || a < 0) continue; q.fillRect(266, y, 8, 2); if (!(a % 200)) q.fillText(a, 276, y + 5); }
  q.fillStyle = '#000'; q.strokeStyle = '#fff'; q.lineWidth = 1.5; q.fillRect(2, cy - 13, 54, 26); q.strokeRect(2, cy - 13, 54, 26); q.fillRect(264, cy - 13, 54, 26); q.strokeRect(264, cy - 13, 54, 26);
  q.fillStyle = '#0f0'; q.font = '700 17px Arial'; q.textAlign = 'right'; q.fillText(Math.round(st.ias), 50, cy + 6); q.fillText(Math.round(st.alt), 314, cy + 6);
  q.fillStyle = '#0ff'; q.font = '600 14px Arial'; q.textAlign = 'center'; q.fillText('IAS', 29, 52); q.fillText('ALT', 291, 52);
  /* Kurs */
  q.fillStyle = '#222'; q.fillRect(60, 330, 200, 56); q.fillStyle = '#fff'; q.font = '600 14px Arial';
  for (let h = -30; h <= 30; h += 10) { const x = cx + h * 3, hd = (st.hdg + h + 360) % 360; q.fillText(String(Math.round(hd / 10)).padStart(2, '0'), x, 360); q.fillRect(x - 1, 333, 2, 8); }
  q.fillStyle = '#ffd400'; q.beginPath(); q.moveTo(cx, 344); q.lineTo(cx - 6, 333); q.lineTo(cx + 6, 333); q.fill();
  q.fillStyle = '#0f0'; q.font = '600 13px Arial'; q.fillText(st.fma, cx, 26); d.t.needsUpdate = true;
}
function gauge(q, x, y, r, v, max, col, lbl, txt) {
  q.strokeStyle = '#555'; q.lineWidth = 6; q.beginPath(); q.arc(x, y, r, PI * 0.75, PI * 2.25); q.stroke();
  q.strokeStyle = col; q.beginPath(); q.arc(x, y, r, PI * 0.75, PI * 0.75 + PI * 1.5 * clamp(v / max, 0, 1)); q.stroke();
  q.fillStyle = '#fff'; q.font = '700 18px Arial'; q.textAlign = 'center'; q.fillText(txt, x, y + 6); q.fillStyle = '#0ff'; q.font = '600 11px Arial'; q.fillText(lbl, x, y + r + 10);
}
function drawED(d, E) {
  const q = d.q; q.fillStyle = '#000'; q.fillRect(0, 0, 320, 400);
  E.forEach((e, i) => {
    const x = 85 + i * 150;
    gauge(q, x, 55, 36, e.tq, 125, e.tq > 100 ? '#ffd400' : '#0f0', 'TRQ %', Math.round(e.tq));
    gauge(q, x, 150, 36, e.np, 1100, '#0f0', 'NP RPM', Math.round(e.np));
    gauge(q, x, 245, 30, e.nh, 110, '#0f0', 'NH %', e.nh.toFixed(1));
    gauge(q, x, 330, 30, e.itt, 1000, e.itt > 850 ? '#ffd400' : '#0f0', 'ITT °C', Math.round(e.itt));
  });
  q.fillStyle = '#0ff'; q.font = '600 12px Arial'; q.textAlign = 'center'; q.fillText('ENG 1', 85, 392); q.fillText('ENG 2', 235, 392);
  d.t.needsUpdate = true;
}
function drawMFD(d, kind, st) {
  const q = d.q; q.fillStyle = '#000'; q.fillRect(0, 0, 320, 400); q.textAlign = 'center';
  if (kind === 'nd') {
    q.strokeStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.arc(160, 300, 220, PI * 1.25, PI * 1.75); q.stroke();
    q.strokeStyle = '#0f0'; q.beginPath(); q.arc(160, 300, 110, PI * 1.25, PI * 1.75); q.stroke();
    q.strokeStyle = '#f0f'; q.beginPath(); q.moveTo(160, 300); q.lineTo(190, 160); q.lineTo(230, 90); q.stroke();
    q.fillStyle = '#ffd400'; q.beginPath(); q.moveTo(160, 290); q.lineTo(150, 315); q.lineTo(170, 315); q.fill();
    q.fillStyle = '#fff'; q.font = '600 14px Arial'; q.fillText('HDG ' + String(Math.round(st.hdg)).padStart(3, '0'), 160, 30);
    q.fillStyle = '#0ff'; q.fillText('GS ' + Math.round(st.gs) + '  TAS ' + Math.round(st.tas), 160, 380);
  } else {
    q.fillStyle = '#0ff'; q.font = '600 15px Arial'; q.fillText('HYDRAULICS', 160, 28);
    const hy = st.hyd; [['1', hy.h1], ['2', hy.h2], ['3', hy.h3]].forEach((h, i) => {
      const x = 60 + i * 100; q.strokeStyle = h[1] ? '#0f0' : '#777'; q.lineWidth = 3; q.strokeRect(x - 30, 50, 60, 150);
      q.fillStyle = h[1] ? '#0f0' : '#777'; q.font = '700 22px Arial'; q.fillText(h[0], x, 80); q.font = '600 14px Arial'; q.fillText(h[1] ? (i === 2 ? '3000' : '3000') : '0', x, 120); q.fillText('PSI', x, 140);
    });
    q.fillStyle = st.ptu ? '#0f0' : '#777'; q.font = '600 14px Arial'; q.fillText('PTU ' + (st.ptu ? 'ON' : 'OFF'), 160, 230);
    q.fillStyle = '#0ff'; q.fillText('FUEL', 160, 275); q.fillStyle = '#0f0'; q.font = '700 18px Arial'; q.fillText(Math.round(st.fuel / 2) + '   ' + Math.round(st.fuel / 2) + ' KG', 160, 300);
    q.fillStyle = '#0ff'; q.font = '600 14px Arial'; q.fillText('FLAP ' + st.flap + '   GEAR ' + (st.gear ? 'UP' : 'DN'), 160, 350);
  }
  d.t.needsUpdate = true;
}
c = comp({
  id: 'cockpit', label: false, name: 'Cockpit', short: 'Cockpit', cat: 'Kabine und Cockpit', ata: '31', color: 0x7f8a96, recv: false, anchor: [2.6, 0.7, 0.7],
  text: 'Zwei-Mann-Cockpit mit fünf grossen Flüssigkristall-Bildschirmen: links und rechts je ein PFD (Fluglage, Fahrt, Höhe) und ein MFD (Navigation oder Systemseiten), in der Mitte das Engine Display mit Drehmoment, Propellerdrehzahl NP, Gasgenerator-Drehzahl NH und Turbinentemperatur ITT. Auf dem Mittelsockel stehen je zwei Leistungshebel (Power Lever) und Zustandshebel (Condition Lever), dazu der Klappenhebel. Gesteuert wird mit klassischen Steuerhörnern und Pedalen.',
  facts: [['Bildschirme', '5 LCD: PFD, MFD, ED, MFD, PFD'], ['Power Lever', 'Reverse, Disc, Flight Idle bis Max'], ['Condition Lever', 'Fuel Off, Start & Feather, Min 850, Max 1020'], ['Steuerung', 'Steuerhorn und Pedale, Seilzüge'], ['HUD', 'optional (HGS)']],
  parts: ['Instrumentenbrett', 'Blendschutz', 'Mittelsockel mit Hebeln', 'Steuerhörner', 'Pilotensitze', 'Overhead Panel']
});
const COCK = {};
const CKX = 0.30, CKY = 0.045;                                    // das ganze Cockpit sitzt 0,30 m weiter hinten als in der ersten Fassung (Scheiben nach Foto)
const FLC = -0.58;                                   // Cockpitboden (Augenhöhe der Piloten ca. 0,62)
(function () {
  const mP = c.m(0x3a4048, { metal: 0.2, rough: 0.7 }), mD = c.m(0x22262b, { metal: 0.2, rough: 0.6 }), mF = c.m(0x2b3036, { metal: 0.1, rough: 0.9 }), mS = c.m(0x2c3a4e, { metal: 0.1, rough: 0.8 });
  c.add(gridGeo(stepsBy(1.70, 3.75, 0.41), [-1, 1], (x, v) => [x, FLC, v * (halfW(x + CKX, FLC + CKY) - 0.02)]), mF, null, 'Cockpitboden');
  /* Instrumentenbrett mit fünf Bildschirmen, darüber der Blendschutz knapp unter der Scheibenunterkante */
  c.add(rbox(0.06, 0.60, 1.52, 0.02, 2.13, 0.03, 0), mP, null, 'Instrumentenbrett');
  c.add(gridGeo(stepsBy(1.74, 2.22, 0.048), [-1, 1], (x, v) => [x, 0.345 - (2.22 - x) * 0.10, v * Math.min(0.80, Math.max(0.05, halfW(x + CKX, CKY + 0.345 - (2.22 - x) * 0.10) - 0.05))]), mD, null, 'Blendschutz');
  [['pfd1', 0.58], ['mfd1', 0.30], ['ed', 0], ['mfd2', -0.30], ['pfd2', -0.58]].forEach(a => {
    const m = new T.MeshBasicMaterial({ map: DU[a[0]].t, toneMapped: false }); c.mats.push(m);
    const g = new T.PlaneGeometry(0.21, 0.26); g.rotateY(PI / 2); g.translate(2.165, 0.06, a[1]);
    c.add(g, m, null, a[0] === 'ed' ? 'Engine Display (ED)' : a[0].slice(0, 3).toUpperCase());
  });
  /* Beschriftete Flächen als Canvas: Instrumentenbrett (Bildschirmrahmen, Glareshield-Bedienteil, Warnfeld, Fahrwerk),
     Mittelsockel (Hebelkulissen, Trimmräder, Funkgeräte) und Overhead Panel (Schalterreihen) */
  const K = 800, pnl = duCanvas(1216, 480), pq = pnl.q, PX = z => (0.76 - z) * K, PY = y => (0.33 - y) * K;
  const rr2 = (q, x, y, w, h, r, f, st, lw) => { q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); if (f) { q.fillStyle = f; q.fill(); } if (st) { q.strokeStyle = st; q.lineWidth = lw || 2; q.stroke(); } };
  const knob = (q, x, y, r, c) => { q.fillStyle = '#0d0f11'; q.beginPath(); q.arc(x, y, r + 3, 0, TAU); q.fill(); q.fillStyle = c || '#5c636b'; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); q.strokeStyle = '#d9dde1'; q.lineWidth = 2; q.beginPath(); q.moveTo(x, y); q.lineTo(x, y - r); q.stroke(); };
  { const g = pq.createLinearGradient(0, 0, 0, 480); g.addColorStop(0, '#3b4149'); g.addColorStop(1, '#2a2f35'); pq.fillStyle = g; pq.fillRect(0, 0, 1216, 480);
    pq.font = '600 11px Arial'; pq.textAlign = 'center';
    /* Bildschirmrahmen mit Tastenleiste */
    [0.58, 0.30, 0, -0.30, -0.58].forEach(z => { rr2(pq, PX(z) - 96, PY(0.06) - 117, 192, 234, 8, '#101215', '#6a727b', 2); for (let i = -2; i <= 2; i++) rr2(pq, PX(z) + i * 30 - 9, PY(0.06) + 122, 18, 9, 2, '#565d66'); });
    /* Glareshield-Bedienteil (Flight Guidance): Drehknöpfe und Anzeigefenster */
    rr2(pq, PX(0.46), 8, 0.92 * K, 70, 6, '#23272c', '#59616a', 2);
    [['HDG', 0.36, '270'], ['NAV', 0.22], ['APPR', 0.12], ['ALT', -0.02, '17000'], ['VS', -0.14], ['IAS', -0.26, '210'], ['AP', -0.38]].forEach(k => {
      const x = PX(k[1]); if (k[2]) { rr2(pq, x - 30, 16, 60, 22, 3, '#06110a', '#3d444b', 1); pq.fillStyle = '#39e07a'; pq.font = '700 15px Arial'; pq.fillText(k[2], x, 33); knob(pq, x, 58, 9); }
      else { rr2(pq, x - 22, 30, 44, 26, 4, '#3f464e', '#7b838c', 1); pq.fillStyle = '#e8ecef'; pq.font = '600 11px Arial'; pq.fillText(k[0], x, 47); } });
    /* Master Warning / Caution links und rechts */
    [0.66, -0.66].forEach(z => { rr2(pq, PX(z) - 26, 14, 52, 26, 3, '#b3261e', '#111', 2); rr2(pq, PX(z) - 26, 46, 52, 26, 3, '#c98a12', '#111', 2); pq.fillStyle = '#fff'; pq.font = '700 9px Arial'; pq.fillText('WARNING', PX(z), 31); pq.fillText('CAUTION', PX(z), 63); });
    /* Unter den Bildschirmen: EFIS-Bedienteile, Standby-Instrumente, Fahrwerkshebel mit drei grünen Lampen */
    [0.58, 0.30, -0.30, -0.58].forEach(z => { rr2(pq, PX(z) - 80, 356, 160, 110, 6, '#262a30', '#555c65', 1.5); [-48, 0, 48].forEach(d => knob(pq, PX(z) + d, 392, 12)); [-48, -16, 16, 48].forEach(d => rr2(pq, PX(z) + d - 11, 428, 22, 16, 3, '#4a5159', '#868e97', 1)); });
    rr2(pq, PX(0) - 100, 356, 200, 110, 6, '#262a30', '#555c65', 1.5);
    [-62, 0].forEach((d, i) => { pq.fillStyle = '#07090b'; pq.beginPath(); pq.arc(PX(0) + d, 411, 34, 0, TAU); pq.fill(); pq.strokeStyle = '#8a929b'; pq.lineWidth = 2; pq.stroke();
      if (!i) { pq.save(); pq.beginPath(); pq.arc(PX(0) + d, 411, 30, 0, TAU); pq.clip(); pq.fillStyle = '#2f7fd0'; pq.fillRect(PX(0) + d - 34, 377, 68, 34); pq.fillStyle = '#8a5a2b'; pq.fillRect(PX(0) + d - 34, 411, 68, 34); pq.restore(); }
      else { pq.strokeStyle = '#e8ecef'; pq.lineWidth = 2; for (let a = 0; a < 12; a++) { const an = a / 12 * TAU; pq.beginPath(); pq.moveTo(PX(0) + d + Math.cos(an) * 24, 411 + Math.sin(an) * 24); pq.lineTo(PX(0) + d + Math.cos(an) * 30, 411 + Math.sin(an) * 30); pq.stroke(); } pq.beginPath(); pq.moveTo(PX(0) + d, 411); pq.lineTo(PX(0) + d + 14, 393); pq.stroke(); } });
    rr2(pq, PX(0) + 50, 372, 22, 78, 6, '#0b0d0f', '#6f7780', 1.5); pq.fillStyle = '#f2f4f5'; pq.beginPath(); pq.arc(PX(0) + 61, 430, 11, 0, TAU); pq.fill();
    [0, 1, 2].forEach(i => { pq.fillStyle = '#2fe36b'; pq.beginPath(); pq.arc(PX(0) + 84, 384 + i * 24, 5, 0, TAU); pq.fill(); });
    pnl.t.needsUpdate = true; }
  { const g = new T.PlaneGeometry(1.52, 0.60); g.rotateY(PI / 2); g.translate(2.1625, 0.03, 0); c.add(g, c.m(0xffffff, { map: pnl.t, metal: 0.1, rough: 0.8 }), null, 'Instrumentenbrett'); }
  const ped = duCanvas(640, 272), dq = ped.q, QX = x => (x - 2.18) * K, QZ = z => (0.17 - z) * K;
  { dq.fillStyle = '#2b3036'; dq.fillRect(0, 0, 640, 272); rr2(dq, 4, 4, 632, 264, 8, null, '#5a626b', 2);
    [0.07, -0.07].forEach(z => rr2(dq, QX(2.40), QZ(z) - 7, 0.22 * K, 14, 6, '#08090a', '#70777f', 1.5));
    [0.105, -0.105].forEach(z => rr2(dq, QX(2.63), QZ(z) - 6, 0.16 * K, 12, 5, '#08090a', '#70777f', 1.5));
    rr2(dq, QX(2.58), QZ(-0.15) - 6, 0.10 * K, 12, 5, '#08090a', '#70777f', 1.5);
    [0.15, -0.15].forEach(z => { rr2(dq, QX(2.22), QZ(z) - 10, 0.14 * K, 20, 9, '#15181b', '#7b838c', 1.5); for (let i = 0; i < 9; i++) { dq.fillStyle = '#4d545c'; dq.fillRect(QX(2.225) + i * 12, QZ(z) - 9, 3, 18); } });
    [[2.82, 0.085], [2.82, -0.085], [2.91, 0.085], [2.91, -0.085]].forEach(p => { rr2(dq, QX(p[0]) - 30, QZ(p[1]) - 50, 60, 100, 4, '#1b1e22', '#666e77', 1.5); rr2(dq, QX(p[0]) - 22, QZ(p[1]) - 40, 44, 22, 2, '#06110a'); dq.fillStyle = '#39e07a'; dq.fillRect(QX(p[0]) - 16, QZ(p[1]) - 33, 32, 3); dq.fillRect(QX(p[0]) - 16, QZ(p[1]) - 26, 22, 3); knob(dq, QX(p[0]), QZ(p[1]) + 18, 10); });
    ped.t.needsUpdate = true; }
  /* Mittelsockel mit Power und Condition Levers */
  c.add(rbox(0.80, 0.36, 0.34, 0.03, 2.58, FLC + 0.20, 0), mP, null, 'Mittelsockel');
  { const g = new T.PlaneGeometry(0.80, 0.34); g.rotateX(-PI / 2); g.translate(2.58, FLC + 0.3815, 0); c.add(g, c.m(0xffffff, { map: ped.t, metal: 0.1, rough: 0.8 }), null, 'Mittelsockel'); }
  COCK.pl = []; COCK.cl = [];
  [0.07, -0.07].forEach((z, i) => {
    const g = new T.Group(); g.position.set(2.50, FLC + 0.38, z); c.g.add(g);
    c.add(rod(V(0, 0, 0), V(0, 0.2, 0), 0.008, 6), c.m(0xcfd4d8, { metal: 0.8, rough: 0.3 }), g, 'Power Lever ' + (i + 1));
    c.add(rbox(0.05, 0.04, 0.06, 0.01, 0, 0.21, 0), c.m(0x1c1f22, { rough: 0.5 }), g, 'Power Lever ' + (i + 1)); COCK.pl.push(g);
    const h = new T.Group(); h.position.set(2.70, FLC + 0.38, z * 1.5); c.g.add(h);
    c.add(rod(V(0, 0, 0), V(0, 0.16, 0), 0.007, 6), c.m(0xcfd4d8, { metal: 0.8, rough: 0.3 }), h, 'Condition Lever ' + (i + 1));
    c.add(rbox(0.035, 0.035, 0.05, 0.01, 0, 0.17, 0), c.m(0x8a8f94, { rough: 0.5 }), h, 'Condition Lever ' + (i + 1)); COCK.cl.push(h);
  });
  c.add(rbox(0.04, 0.03, 0.04, 0.01, 2.62, FLC + 0.56, -0.15), c.m(0xe8e8e8, { rough: 0.5 }), null, 'Klappenhebel');
  /* Steuerhörner und Sitze */
  COCK.yoke = [];
  SIDES.forEach(side => {
    const z = 0.46 * side, g = new T.Group(); g.position.set(2.50, FLC, z); c.g.add(g);
    c.add(rod(V(0, 0, 0), V(-0.05, 0.56, 0), 0.025, 8), mD, g, 'Steuersäule');
    const y = new T.Group(); y.position.set(-0.07, 0.62, 0); g.add(y);
    c.add(rbox(0.04, 0.05, 0.30, 0.02, 0, 0, 0), mD, y, 'Steuerhorn'); SIDES.forEach(k => c.add(rbox(0.04, 0.12, 0.04, 0.02, 0, 0.04, 0.15 * k), mD, y, 'Steuerhorn'));
    COCK.yoke.push({ g, y });
    c.add(rbox(0.48, 0.12, 0.48, 0.05, 2.98, FLC + 0.40, z), mS, null, 'Pilotensitz');
    c.add(rbox(0.12, 0.72, 0.46, 0.05, 3.24, FLC + 0.80, z), mS, null, 'Pilotensitz');
    c.add(rbox(0.28, 0.06, 0.18, 0.02, 2.26, FLC + 0.16, z), mD, null, 'Pedale');
  });
  const ovh = duCanvas(512, 512), oq = ovh.q;
  { oq.fillStyle = '#2c3137'; oq.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) { const x = 10 + k * 126, y = 10 + r * 100; rr2(oq, x, y, 114, 88, 5, '#23272c', '#59616a', 1.5);
      for (let i = 0; i < 4; i++) { const sx = x + 16 + i * 27, lit = (r * 7 + k * 3 + i) % 5 === 0; rr2(oq, sx - 8, y + 14, 16, 14, 2, lit ? '#2fbf62' : '#11151a', '#6f7780', 1); rr2(oq, sx - 4, y + 44, 8, 26, 3, '#d7dbdf'); oq.fillStyle = '#0d0f11'; oq.beginPath(); oq.arc(sx, y + 70, 7, 0, TAU); oq.fill(); } }
    ovh.t.needsUpdate = true; }
  c.add(gridGeo(range(2.62, 3.45, 4), range(-1, 1, 6), (x, v) => { const y = FT(x + CKX) - 0.12 - CKY; return [x, y, v * Math.min(0.40, halfW(x + CKX, y + CKY) - 0.1)]; }, { uv: (x, v) => [(1 - v) / 2, (x - 2.62) / 0.83] }), c.m(0xffffff, { map: ovh.t, metal: 0.1, rough: 0.8 }), null, 'Overhead Panel');
  c.add(gridGeo(range(FLC, FT(3.76 + CKX) - 0.05 - CKY, 12), [-1, 1], (y, v) => [3.76, y, v * Math.max(0.02, halfW(3.76 + CKX, y + CKY) - 0.04)]), c.m(0x6b737b, { metal: 0.1, rough: 0.8 }), null, 'Cockpitrückwand mit Tür');
  c.g.position.x = CKX; c.g.position.y = CKY;
})();

c = comp({
  id: 'kabine', label: false, name: 'Kabine', short: 'Kabine', cat: 'Kabine und Cockpit', ata: '25', color: 0x3c5a8a, recv: false, anchor: [12.0, 0.2, 0.6],
  text: 'Die Kabine bietet in der Standardausstattung 78 bis 82 Sitze, vier pro Reihe (2 + 2) mit einem Mittelgang, bis 90 Sitze in enger Bestuhlung. Über den Sitzen liegen Gepäckfächer, vorn und hinten Bordküche und Toilette. Die Passagiere steigen über die Treppen in der vorderen und hinteren linken Tür ein. Weil der Flügel oben liegt, haben alle Fenstersitze freie Sicht nach unten, ausser hinter den Propellern.',
  facts: [['Sitze', '78 bis 82 (max. 90), 2 + 2'], ['Sitzabstand', 'ca. 30 Zoll (76 cm)'], ['Gepäckfächer', 'ca. 4,05 m³'], ['Notausgänge', 'Türen vorn und hinten, Notausstiege']],
  parts: ['Sitze', 'Gepäckfächer', 'Kabinenboden', 'Bordküche', 'Toilette']
});
(function () {
  const seats = [], mS = c.m(0xffffff, { metal: 0.05, rough: 0.8, vc: true }), mF = c.m(0x4a5560, { metal: 0.05, rough: 0.95 }), mB = c.m(0xe9e7e2, { metal: 0.05, rough: 0.7 });
  c.add(gridGeo(stepsBy(4.08, 23.0, 0.5), [-1, 1], (x, v) => [x, FLOOR, v * (halfW(x, FLOOR) - 0.02)]), mF, null, 'Kabinenboden');
  const seat = (x, z) => [tint(rbox(0.46, 0.10, 0.44, 0.04, x, FLOOR + 0.42, z), '#1e3a6e'), tint(rbox(0.10, 0.62, 0.44, 0.04, x + 0.23, FLOOR + 0.78, z), '#1e3a6e'), tint(rbox(0.06, 0.10, 0.40, 0.02, x + 0.24, FLOOR + 1.06, z), '#0868e2'), tint(box(0.36, 0.36, 0.05, x + 0.02, FLOOR + 0.2, z), '#3a3f45')];
  for (let i = 0; i < 20; i++) { const x = 6.02 + i * 0.775; [0.80, 0.33, -0.33, -0.80].forEach(z => seats.push(...seat(x, z))); }
  c.add(merge(seats), mS, null, 'Passagiersitze');
  SIDES.forEach(side => {
    const g = gridGeo(stepsBy(5.8, 21.3, 0.5), range(0, 1, 5), (x, v) => { const y = lerp(0.72, 1.04, v), w = halfW(x, y) - 0.04; return [x, y, side * lerp(w - 0.05, w - 0.46 + v * 0.2, Math.sin(v * PI / 2) * 0.6 + 0.4)]; }, { flip: side < 0 });
    c.add(g, mB, null, 'Gepäckfächer');
  });
  c.add(rbox(0.6, 1.58, 0.50, 0.04, 22.58, FLOOR + 0.80, -0.52), mB, null, 'Bordküche');
  c.add(rbox(0.6, 1.58, 0.50, 0.04, 22.58, FLOOR + 0.80, 0.52), mB, null, 'Toilette');
})();
c = comp({
  id: 'fracht', label: false, name: 'Gepäckräume', short: 'Gepäck', cat: 'Kabine und Cockpit', ata: '25', color: 0xb98a4a, recv: false, anchor: [23.9, 0.0, 1.0],
  text: 'Die Dash 8-400 hat keinen Unterflur-Frachtraum wie ein Jet, weil der Kabinenboden niedrig liegt. Gepäck und Fracht kommen in ein vorderes Abteil hinter dem Cockpit (Tür rechts) und in ein grosses hinteres Abteil hinter der Kabine (Tür links), beide in der Druckkabine.',
  facts: [['Volumen', 'bis ca. 11,6 m³'], ['Zuladung', 'bis ca. 1724 kg'], ['Lage', 'vorn rechts und hinten links, im Druckrumpf']],
  parts: ['Vorderes Gepäckabteil', 'Hinteres Gepäckabteil', 'Frachtnetze']
});
(function () {
  const m = c.m(0xb98a4a, { metal: 0, rough: 0.9, op: 0.45 });
  c.add(rbox(1.10, 1.40, 0.74, 0.05, 4.99, FLOOR + 0.74, -0.62), m, null, 'Vorderes Gepäckabteil');
  c.add(rbox(1.50, 1.20, 1.26, 0.08, 23.95, 0.32, 0), m, null, 'Hinteres Gepäckabteil');
})();
c = comp({
  id: 'tueren', name: 'Türen und Treppe', short: 'Türen', cat: 'Kabine und Cockpit', ata: '52', color: 0xc9d1d9, recv: true, cast: true, anchor: [4.4, 0.3, 1.5],
  text: 'Die vordere linke Tür ist die Passagiertür mit eingebauter Treppe: Sie klappt um ihre Unterkante nach unten auf, die Stufen und Handläufe sitzen auf der Innenseite. Weil der Rumpf so tief liegt, reicht sie bis fast auf das Vorfeld. Hinten links liegt eine zweite Passagiertür, rechts gegenüber die Servicetür; beide schwenken nach aussen vorn. Rechts vorn liegen die Gepäcktür gleich hinter dem Cockpit und dahinter der Notausstieg mit Fenster, hinten links die Tür des grossen Gepäckabteils. Alle Türen sind Teil der Druckkabine und werden vor dem Start auf Verriegelung überwacht.',
  facts: [['Passagiertüren', 'vorn links mit Treppe, hinten links'], ['Gepäcktüren', 'vorn rechts, hinten links'], ['Notausstieg', 'vorn rechts'], ['Servicetür', 'hinten rechts'], ['Schwellenhöhe', 'ca. 1,2 m über dem Vorfeld']],
  parts: DOORS.map(d => d.nm)
});
(function () {
  const mO = c.m(0xffffff, paint({ map: SKIN.tex })), mI = c.m(0xc4c9ce, { metal: 0.1, rough: 0.8, side: T.BackSide }), mSt = c.m(0x4b5158, { metal: 0.4, rough: 0.6 }), mRail = c.m(0xd6dade, { metal: 0.85, rough: 0.25 }), mEdge = c.m(0xe2b21c, { metal: 0, rough: 0.7 });
  DOORS.forEach(d => {
    const side = d.side, xa = d.x - d.w / 2, xb = d.x + d.w / 2;
    const ts = range(tOf(d.x, d.y0, side), tOf(d.x, d.y1, side), 14);
    const g = gridGeo(stepsBy(xa, xb, 0.1), ts, (x, t) => fpt(x, t, 0.004), { flip: side < 0, uv: skinUV });
    let p;
    if (d.stair) {
      /* Treppentür: klappt um die Unterkante nach aussen-unten, bis die Oberkante knapp über dem Vorfeld liegt.
         Stufen und Handläufe werden in der offenen Lage konstruiert und in das Türgelenk zurückgedreht. */
      const B = fpt(d.x, ts[0], 0.004), Tp = fpt(d.x, ts[ts.length - 1], 0.004), A = V(xa, B[1], B[2]);
      p = pivot(c.g, A, V(xb, B[1], B[2]));
      c.add(g, mO, p.inner, d.nm); c.add(g, mI, p.inner, d.nm);
      const L = Math.hypot(Tp[1] - B[1], Tp[2] - B[2]), a0 = Math.atan2((Tp[2] - B[2]) * side, Tp[1] - B[1]);          // Länge der Tür, Neigung geschlossen (gegen die Senkrechte, nach aussen positiv)
      const drop = B[1] - (gyAt(d.x) + 0.10), a1 = PI / 2 + Math.asin(clamp(drop / L, 0, 1));                               // offen: Winkel gegen die Senkrechte
      const ang = (a1 - a0) * side, n = 5, parts = [], rails = [], edges = [];
      const open = f => V(d.x, B[1] + Math.cos(a1) * L * f, B[2] + side * Math.sin(a1) * L * f);                    // Punkt auf der offenen Tür, f = 0 Schwelle .. 1 Türoberkante
      for (let k = 1; k <= n; k++) { const q = open((k - 0.35) / (n + 0.4)); parts.push(box(d.w * 0.80, 0.03, 0.26, d.x, q.y + 0.07, q.z)); edges.push(box(d.w * 0.80, 0.032, 0.03, d.x, q.y + 0.07, q.z + side * 0.115)); }
      [xa + 0.05, xb - 0.05].forEach(xr => {
        const r0 = open(0.10).add(V(0, 0.85, 0)), r1 = open(0.92).add(V(0, 0.85, 0)); r0.x = r1.x = xr;
        rails.push(rod(r0, r1, 0.016, 8));
        [0.12, 0.50, 0.90].forEach(f => { const b = open(f); b.x = xr; const t = b.clone().add(V(0, 0.85, 0)); rails.push(rod(b, t, 0.013, 6)); });
      });
      const axv = V(1, 0, 0);
      [[merge(parts), mSt, 'Treppenstufen'], [merge(edges), mEdge, 'Stufenkante'], [merge(rails), mRail, 'Handlauf']].forEach(q => c.add(unrot(q[0], A, axv, ang), q[1], p.inner, q[2]));
      ANIM.doors.push({ p, kind: 'stair', side, ang });
    } else {
      /* Schwenktür: um die vordere Kante nach aussen */
      const y0 = fpt(xa, ts[0], 0.004), y1 = fpt(xa, ts[ts.length - 1], 0.004);
      p = pivot(c.g, V(xa - 0.03, y0[1], y0[2] + side * 0.03), V(xa - 0.03, y1[1], y1[2] + side * 0.03));
      c.add(g, mO, p.inner, d.nm); c.add(g, mI, p.inner, d.nm);
      ANIM.doors.push({ p, kind: 'swing', side, ang: d.exit ? 0 : -side * (d.w > 1 ? 1.75 : 2.3) });   // der Notausstieg bleibt am Boden zu
    }
  });
})();
/* ====================== BEDIENUNG, SIMULATION UND DARSTELLUNG ====================== */
let dirty = true;
const S = { sel: null, hit: '', cut: 'aus', labels: true, preset: 'aussen', view: 'home', inside: false, mode: 'model', doc: null, flow: true };
/* Zustand: Fahrwerk 0 = aus, 1 = eingefahren; Klappen in Grad; Hebel: pl -1 (Reverse) .. 0 (DISC) .. 0,25 (Flight Idle) .. 1 (Max) */
const A = { gear: 0, gearT: 0, flap: 0, flapT: 0, door: 1, doorT: 1, roll: 0, pitch: 0, yaw: 0, gs: 0, gsT: 0, pl: 0, cl: 0, tas: 0, alt: 0, air: false,
  ext: false, stby: false, ptuSw: false, deice: false, fuel: 55, light: false, phase: 'park', hdg: 280, fail: false, t: 0 };
const ENG = [0, 1].map(i => ({ i, on: false, nh: 0, np: 0, beta: 80, tq: 0, itt: 15, ang: 0 }));
const HY = { h1: false, h2: false, h3: true, ptu: false };
const FL_IDLE = 0.25;

/* ---------- Bauteile vorbereiten ---------- */
const SELC = lin(0x5c3c00);
comps.forEach(c => {
  const set = new Set();
  c.g.traverse(o => { if (o.isMesh) { o.userData.c = c; o.userData.cs0 = o.castShadow; (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => set.add(m)); } });
  c.all = Array.from(set);
  c.mats = c.all.filter(m => m.isMeshStandardMaterial);
  c.mats.forEach(m => { m.userData.e0 = m.emissive.clone(); m.userData.o0 = { t: m.transparent, o: m.opacity, d: m.depthWrite }; });
  if (c.clip) c.all.forEach(m => { m.clipShadows = true; if (!m.clippingPlanes) m.clippingPlanes = []; });
});
LIGHTS.forEach(l => { l.m.userData.noHi = true; });
ANIM.boots.forEach(b => { b.m.userData.noHi = true; });
function applyGhost(c) {
  c.mats.forEach(m => {
    const o = m.userData.o0;
    if (o.env == null) { o.env = m.envMapIntensity; o.cc = m.clearcoat || 0; o.at = m.alphaTest || 0; }
    if (c.ghost) { m.transparent = true; m.opacity = Math.min(o.o, 0.22); m.depthWrite = false; m.envMapIntensity = 0.45; m.alphaTest = 0; if (m.isMeshPhysicalMaterial) m.clearcoat = 0; }      // ohne Alpha-Test, sonst verschwindet die durchsichtige Haut ganz
    else { m.transparent = o.t; m.opacity = o.o; m.depthWrite = o.d; m.envMapIntensity = o.env; m.alphaTest = o.at; if (m.isMeshPhysicalMaterial) m.clearcoat = o.cc; }
    m.needsUpdate = true;
  });
  c.g.traverse(o => { if (o.isMesh) o.castShadow = !c.ghost && !!o.userData.cs0; });
  shadowDirty = true; dirty = true;
}
function applyHi(c) {
  const on = S.sel === c;
  c.mats.forEach(m => { if (m.userData.noHi) return; m.emissive.copy(m.userData.e0); if (on) m.emissive.add(SELC); });
  dirty = true;
}
function engInner() { const g = byId.gondel; byId.triebwerk.g.visible = !!(byId.triebwerk.vis && (!g.vis || g.ghost || S.cut !== 'aus')); }
function applyVis() {
  comps.forEach(c => { c.g.visible = !!c.vis; if (c.row) { c.chk.checked = !!c.vis; c.row.classList.toggle('off', !c.vis); c.ghBtn.setAttribute('aria-pressed', c.ghost); } });
  engInner(); syncPresets(); syncLegend(); shadowDirty = true; dirty = true;
}
const CUTS = { aus: [], laengs: [new T.Plane(V(0, 0, -1), 0.02)], oben: [new T.Plane(V(0, -1, 0), 0.55)] };
function applyCut() {
  const pl = CUTS[S.cut];
  comps.forEach(c => { if (c.clip) c.all.forEach(m => { m.clippingPlanes = pl; m.needsUpdate = true; }); });
  engInner(); syncBar(); shadowDirty = true; dirty = true;
}

/* ---------- Systemliste ---------- */
const CAT_ORDER = ['Struktur', 'Flugsteuerung', 'Fahrwerk', 'Triebwerke', 'Systeme', 'Kabine und Cockpit', 'Avionik und Licht'];
const listEl = $('list'), infoEl = $('info');
const ICON_GHOST = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor"/></svg>';
CAT_ORDER.forEach(cat => {
  const ids = comps.filter(c => c.cat === cat); if (!ids.length) return;
  const h = document.createElement('div'); h.className = 'grp-h'; h.innerHTML = '<h3>' + esc(cat) + '</h3><button type="button" data-cat="' + esc(cat) + '">alle ein/aus</button>'; listEl.appendChild(h);
  const ul = document.createElement('ul');
  ids.forEach(c => {
    const li = document.createElement('li'); li.className = 'row'; li.dataset.id = c.id;
    li.innerHTML = '<input type="checkbox" aria-label="' + esc(c.name) + ' anzeigen"><button type="button" class="nm"><i class="sw" style="background:' + hex(c.color) + '"></i><span>' + esc(c.name) + '</span><small>' + esc(c.ata) + '</small></button><button type="button" class="gh" aria-pressed="false" aria-label="' + esc(c.name) + ' durchsichtig" title="Durchsichtig">' + ICON_GHOST + '</button>';
    ul.appendChild(li); c.row = li; c.chk = li.firstChild; c.ghBtn = li.lastChild;
  });
  listEl.appendChild(ul);
});
listEl.addEventListener('change', e => { const li = e.target.closest('.row'); if (!li) return; byId[li.dataset.id].vis = e.target.checked; S.preset = null; applyVis(); });
listEl.addEventListener('click', e => {
  const gb = e.target.closest('[data-cat]');
  if (gb) { const cs = comps.filter(c => c.cat === gb.dataset.cat), any = cs.some(c => c.vis); cs.forEach(c => { c.vis = !any; }); S.preset = null; applyVis(); return; }
  const li = e.target.closest('.row'); if (!li) return; const c = byId[li.dataset.id];
  if (e.target.closest('.gh')) { c.ghost = !c.ghost; if (c.ghost) c.vis = true; applyGhost(c); S.preset = null; applyVis(); if (S.sel === c) renderInfo(); }
  else if (e.target.closest('.nm')) { if (!c.vis) { c.vis = true; applyVis(); } select(c, '', true); }
});

/* ---------- Ansichten ---------- */
const ALL = comps.map(c => c.id), without = (a, b) => a.filter(x => b.indexOf(x) < 0);
const SKINS = ['rumpf', 'tueren', 'fluegel', 'seitenleitwerk', 'hoehenleitwerk', 'gondel'];
const CTRL = ['klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder'];
const SYS = ['kraftstoff', 'hyd1', 'hyd2', 'hyd3', 'elektrik', 'zapfluft', 'klima', 'apu'];
const GEARS = ['hauptfahrwerk', 'bugfahrwerk'];
const EXT = without(ALL, ['struktur', 'triebwerk'].concat(SYS));
const PRESETS = [
  { id: 'aussen', name: 'Aussen', vis: EXT, ghost: [], cut: 'aus', view: 'home' },
  { id: 'roentgen', name: 'Röntgen', vis: without(ALL, ['struktur', 'kabine']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'struktur', name: 'Struktur', vis: SKINS.concat(CTRL, GEARS, ['struktur', 'propeller']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'systeme', name: 'Alle Systeme', vis: SKINS.concat(CTRL, GEARS, SYS, ['propeller', 'triebwerk', 'eisschutz', 'avionik', 'licht']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'hydraulik', name: 'Hydraulik', vis: SKINS.concat(CTRL, GEARS, ['propeller', 'triebwerk', 'hyd1', 'hyd2', 'hyd3']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'kraftstoff', name: 'Kraftstoff', vis: SKINS.concat(['propeller', 'triebwerk', 'kraftstoff']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'luft', name: 'Luft und Enteisung', vis: SKINS.concat(['propeller', 'triebwerk', 'zapfluft', 'klima', 'eisschutz', 'apu']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'kabine', name: 'Kabine', vis: EXT, ghost: [], cut: 'oben', view: 'top' },
  { id: 'triebwerk', name: 'Triebwerk frei', vis: without(EXT, ['gondel']).concat(['triebwerk']), ghost: [], cut: 'aus', view: 'eng' }
];
const presetEl = $('presets');
PRESETS.forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.textContent = p.name; b.dataset.p = p.id; presetEl.appendChild(b); p.btn = b; });
function syncPresets() { PRESETS.forEach(p => p.btn.setAttribute('aria-pressed', S.preset === p.id)); }
function runPreset(p, dur) {
  comps.forEach(c => { c.vis = p.vis.indexOf(c.id) >= 0; const g = p.ghost.indexOf(c.id) >= 0; if (g !== c.ghost) { c.ghost = g; applyGhost(c); } });
  S.preset = p.id; S.cut = p.cut; applyCut(); applyVis(); goView(p.view, dur);
  if (!S.lblUser) { S.labels = p.id !== 'aussen' && p.id !== 'kabine'; syncBar(); }      // Aussenansicht ohne Schilder, bis der Nutzer selbst wählt
  if (S.sel) renderInfo();
}
presetEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) runPreset(PRESETS.filter(p => p.id === b.dataset.p)[0]); });

/* ---------- Kamera ---------- */
const VIEWS = {
  home: { dir: [-0.66, 0.24, 0.71], t: [15.4, 0.9, 0], span: 27 }, side: { dir: [0, 0.03, 1], t: [16.4, 1.6, 0], span: 35 },
  top: { dir: [0.0001, 1, 0.012], t: [17.0, 0, 0], span: 38 }, front: { dir: [-1, 0.10, 0.05], t: [12, 1.5, 0], span: 30 },
  rear: { dir: [1, 0.22, 0.34], t: [17, 1.6, 0], span: 32 }, eng: { dir: [-0.72, 0.18, 0.67], t: [XP + 1.8, YP - 0.1, ZN], span: 8.5 },
  cockpit: { pos: [3.92, 0.785, 0], t: [2.5, 0.245, 0], fov: 74 }, pilot: { pos: [3.10, 0.68, 0.46], t: [2.2, 0.47, 0.44], fov: 72 },
  cabin: { pos: [20.8, 0.50, 0.0], t: [8, 0.25, 0], fov: 62 }
};
let camAnim = null;
function flyTo(pos, tgt, dur) {
  if (REDUCED || dur === 0) { camera.position.copy(pos); controls.target.copy(tgt); camAnim = null; dirty = true; return; }
  camAnim = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: tgt, k: 0, dur: dur || 1.1 };
}
function stepCam(dt) {
  if (!camAnim) return false;
  camAnim.k = Math.min(1, camAnim.k + dt / camAnim.dur); const e = sstep(0, 1, camAnim.k);
  camera.position.lerpVectors(camAnim.p0, camAnim.p1, e); controls.target.lerpVectors(camAnim.t0, camAnim.t1, e);
  if (camAnim.k >= 1) camAnim = null; return true;
}
function distFor(span) {
  const vf = camera.fov * D2R / 2, hf = Math.atan(Math.tan(vf) * camera.aspect);
  return span / 2 / Math.tan(Math.min(vf, hf)) * 1.06 + span * 0.1;
}
function setInside(on) {
  S.inside = on; document.body.classList.toggle('inside', on);
  camera.near = on ? 0.03 : 0.1; camera.updateProjectionMatrix();
  controls.minDistance = on ? 0.02 : 0.4; controls.maxDistance = on ? 2.0 : S.mode === 'pof' ? 200 : 130; controls.maxPolarAngle = on ? PI * 0.97 : S.mode === 'pof' ? PI * 0.96 : PI * 0.6;
  controls.rotateSpeed = on ? 0.45 : 0.7;
}
function goView(v, dur) {
  const w = VIEWS[v]; if (!w) return; S.view = v;
  const inside = !!w.pos; if (inside || S.inside) dur = 0;
  if (inside) {
    ['rumpf', 'tueren', 'cockpit', 'kabine'].forEach(id => { const c = byId[id]; c.vis = true; if (c.ghost) { c.ghost = false; applyGhost(c); } });
    if (S.cut !== 'aus') { S.cut = 'aus'; applyCut(); }
    S.preset = null; applyVis();
  }
  setInside(inside);
  const fov = inside ? w.fov : 30; if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  if (inside) { const p = V(w.pos[0], w.pos[1], w.pos[2]), t = V(w.t[0], w.t[1], w.t[2]); flyTo(p, p.clone().addScaledVector(t.sub(p).normalize(), 0.25), dur); }
  else {
    const portrait = camera.aspect < 0.9, dd = v === 'top' && portrait ? [0.012, 1, 0.0001] : w.dir;
    const d = V(dd[0], dd[1], dd[2]).normalize(), t = V(w.t[0], w.t[1], w.t[2]); flyTo(t.clone().addScaledVector(d, distFor(v === 'top' && portrait ? 30 : w.span)), t, dur);
  }
  syncBar(); dirty = true;
}
function focusComp(c) {
  if (S.inside) setInside(false);
  if (camera.fov !== 30) { camera.fov = 30; camera.updateProjectionMatrix(); }
  const b = new T.Box3(); c.g.traverseVisible(o => { if (o.isMesh) b.expandByObject(o); });
  if (b.isEmpty()) b.setFromObject(c.g); if (b.isEmpty()) return;
  const ctr = b.getCenter(V()), size = b.getSize(V()).length();
  const dir = camera.position.clone().sub(controls.target).normalize();
  flyTo(ctr.clone().addScaledVector(dir, Math.max(3, distFor(size * 0.72))), ctr); S.view = null; syncBar();
}

/* ---------- Infokarte ---------- */
const INTRO = '<div class="ih"><h2>Bauteil wählen</h2></div><p class="txt" style="margin-top:8px">' + (TOUCH ? 'Ein Tipp' : 'Ein Klick') + ' auf ein Bauteil im Modell oder in der Liste zeigt Aufgabe, Kenndaten und Bestandteile. Oben rechts wechselt der Modus zu den Systemerklärungen nach ATA und zur Turboprop-Flugphysik.</p>';
const FLOWKEY = { kraftstoff: 'fuel', hyd1: 'hyd1', hyd2: 'hyd2', hyd3: 'hyd3', elektrik: 'elec', zapfluft: 'bleed', klima: 'pack', propeller: 'prop', triebwerk: 'prop', eisschutz: 'boots' };
function renderInfo() {
  const c = S.sel;
  infoEl.hidden = !c && !PHONE.matches;
  if (!c) { infoEl.innerHTML = INTRO; return; }
  infoEl.innerHTML = '<div class="ih"><h2>' + esc(c.name) + '</h2><button type="button" data-act="close" aria-label="Schliessen" title="Schliessen">✕</button></div>' +
    '<p class="meta"><span>ATA ' + esc(c.ata) + '</span><span>' + esc(c.cat) + '</span></p>' +
    (S.hit ? '<p class="hit">Angeklickt: ' + esc(S.hit) + '</p>' : '') +
    (FLOWKEY[c.id] ? '<p class="live" id="liveStat"></p>' : '') + '<p class="txt">' + esc(c.text) + '</p>' +
    (c.facts.length ? '<dl class="facts">' + c.facts.map(f => '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>').join('') + '</dl>' : '') +
    (c.parts.length ? '<h3>Bestandteile</h3><ul class="parts">' + c.parts.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') +
    '<div class="acts"><button type="button" class="btn" data-act="focus">Heranfahren</button><button type="button" class="btn" data-act="iso">Nur dies zeigen</button>' +
    '<button type="button" class="btn" data-act="ghost" aria-pressed="' + c.ghost + '">' + (c.ghost ? 'Deckend zeigen' : 'Durchsichtig') + '</button><button type="button" class="btn" data-act="hide">' + (c.vis ? 'Ausblenden' : 'Einblenden') + '</button></div>';
  infoEl.scrollTop = 0; lastLive = ''; syncLive(true);
}
infoEl.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'), c = S.sel; if (!b || !c) return;
  const a = b.dataset.act;
  if (a === 'close') { select(null); return; }
  if (a === 'focus') { if (!c.vis) { c.vis = true; applyVis(); } focusComp(c); return; }
  if (a === 'iso') { comps.forEach(x => { x.vis = x === c; }); if (c.ghost) { c.ghost = false; applyGhost(c); } S.preset = null; applyVis(); focusComp(c); }
  if (a === 'ghost') { c.ghost = !c.ghost; if (c.ghost) c.vis = true; applyGhost(c); S.preset = null; applyVis(); }
  if (a === 'hide') { c.vis = !c.vis; S.preset = null; applyVis(); }
  renderInfo();
});
function select(c, hit, fromList) {
  const prev = S.sel; S.sel = c || null; S.hit = hit || '';
  if (prev && prev !== c) applyHi(prev);
  if (c) { applyHi(c); if (!fromList && c.row && c.row.scrollIntoView) c.row.scrollIntoView({ block: 'nearest' }); if (PHONE.matches) setTab('info'); }
  comps.forEach(x => x.row && x.row.classList.toggle('sel', x === S.sel));
  renderInfo(); dirty = true;
}
PHONE.addEventListener && PHONE.addEventListener('change', renderInfo);

/* ---------- Ansichtsleiste und Reiter ---------- */
function syncBar() {
  document.querySelectorAll('#cutSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.cut));
  document.querySelectorAll('#lblSeg button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.l === '1') === S.labels));
  document.querySelectorAll('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
}
$('cutSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.cut = b.dataset.c; S.preset = null; if (S.inside) goView('home'); applyCut(); syncPresets(); });
$('lblSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.labels = b.dataset.l === '1'; S.lblUser = true; syncBar(); dirty = true; });
$('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });
function setTab(t) { document.body.dataset.tab = t; document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t)); onResize(); }
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTab(b.dataset.tab); });

/* ---------- Bedienfeld ---------- */
const PHASES = {
  park: { gear: 0, flap: 0, door: 1, eng: [0, 0], pl: 0, cl: 0, tas: 0, alt: 0, air: false, gs: 0, deice: false, light: false },
  taxi: { gear: 0, flap: 10, door: 0, eng: [1, 1], pl: 0.08, cl: 3, tas: 14, alt: 0, air: false, gs: 0, deice: false, light: true },
  to: { gear: 0, flap: 5, door: 0, eng: [1, 1], pl: 1, cl: 3, tas: 125, alt: 300, air: true, gs: 0, deice: false, light: true },
  cruise: { gear: 1, flap: 0, door: 0, eng: [1, 1], pl: 0.82, cl: 2, tas: 345, alt: 25000, air: true, gs: 0, deice: true, light: true },
  ldg: { gear: 0, flap: 35, door: 0, eng: [1, 1], pl: 0.4, cl: 3, tas: 120, alt: 800, air: true, gs: 0, deice: false, light: true },
  roll: { gear: 0, flap: 35, door: 0, eng: [1, 1], pl: -0.7, cl: 3, tas: 70, alt: 0, air: false, gs: 1, deice: false, light: true }
};
function setPhase(id) {
  const p = PHASES[id]; A.phase = id;
  A.gearT = p.gear; A.flapT = p.flap; A.doorT = p.door; A.pl = p.pl; A.cl = p.cl; A.tas = p.tas; A.alt = p.alt; A.air = p.air; A.gsT = p.gs; A.deice = p.deice; A.light = p.light; A.fail = false;
  ENG.forEach((e, i) => { e.on = !!p.eng[i]; if (e.on && e.nh < 60) { e.nh = 64; e.itt = 520; } });
  if (id === 'to' || id === 'cruise' || id === 'ldg') A.doorT = 0;
  syncCtl(); dirty = true;
}
$('phases').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPhase(b.dataset.p); });
$('engBtns').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'failBtn') { A.fail = !A.fail; }
  else { const en = ENG[+b.dataset.e]; en.on = !en.on; if (en.on && A.cl < 1) A.cl = 1; }
  A.phase = null; syncCtl();
});
$('plS').addEventListener('input', e => { A.pl = +e.target.value / 100; if (A.pl > 0 && A.pl < 0.06) A.pl = 0; A.phase = null; syncCtl(); });
$('clSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; A.cl = +b.dataset.c; A.phase = null; syncCtl(); });
$('gearBtn').addEventListener('click', () => { A.gearT = A.gearT ? 0 : 1; if (!A.air && A.gearT) { A.air = true; A.tas = Math.max(A.tas, 140); } syncCtl(); });
$('doorBtn').addEventListener('click', () => { A.doorT = A.doorT ? 0 : 1; syncCtl(); });
$('flapSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; A.flapT = +b.dataset.f; syncCtl(); });
[['rollS', 'roll'], ['pitchS', 'pitch'], ['yawS', 'yaw']].forEach(q => $(q[0]).addEventListener('input', e => { A[q[1]] = +e.target.value / 100; syncCtl(); }));
$('ctrNeutral').addEventListener('click', () => { A.roll = A.pitch = A.yaw = 0; syncCtl(); });
$('gsBtn').addEventListener('click', () => { A.gsT = A.gsT ? 0 : 1; syncCtl(); });
$('sysBtns').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.s; if (k === 'ext') A.ext = !A.ext; if (k === 'stby') A.stby = !A.stby; if (k === 'ptu') A.ptuSw = !A.ptuSw; if (k === 'deice') A.deice = !A.deice; syncCtl(); });
$('fuelS').addEventListener('input', e => { A.fuel = +e.target.value; FUEL.plane.constant = lerp(1.38, 2.06, A.fuel / 100); syncCtl(); dirty = true; });
$('lightBtn').addEventListener('click', () => { A.light = !A.light; syncCtl(); });
$('flowBtn').addEventListener('click', () => { S.flow = !S.flow; syncCtl(); });
$('rpBack').addEventListener('click', () => { document.body.dataset.rp = ''; });
const plTxt = p => p < -0.05 ? 'REV ' + Math.round(-p * 100) + ' %' : p < 0.06 ? 'DISC' : p < FL_IDLE ? 'BETA' : p < FL_IDLE + 0.03 ? 'FLT IDLE' : p > 0.97 ? 'MAX' : Math.round((p - FL_IDLE) / (1 - FL_IDLE) * 100) + ' %';
const CLN = ['FUEL OFF', 'START & FEATHER', 'MIN 850', 'MAX 1020'];
function syncCtl() {
  document.querySelectorAll('#phases button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === A.phase));
  document.querySelectorAll('#engBtns [data-e]').forEach(b => { const en = ENG[+b.dataset.e]; b.setAttribute('aria-pressed', en.on); b.textContent = 'ENG ' + (en.i + 1) + (en.on ? ' Stopp' : ' Start'); });
  $('failBtn').setAttribute('aria-pressed', A.fail);
  $('plS').value = Math.round(A.pl * 100); $('plOut').textContent = plTxt(A.pl);
  document.querySelectorAll('#clSeg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.c === A.cl));
  $('gearBtn').textContent = A.gearT ? 'Fahrwerk ausfahren' : 'Fahrwerk einfahren';
  $('doorBtn').setAttribute('aria-pressed', !!A.doorT); $('doorBtn').textContent = A.doorT ? 'Türen schliessen' : 'Türen öffnen';
  document.querySelectorAll('#flapSeg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === A.flapT));
  [['rollS', 'roll', 'rollOut'], ['pitchS', 'pitch', 'pitchOut'], ['yawS', 'yaw', 'yawOut']].forEach(q => { $(q[0]).value = Math.round(A[q[1]] * 100); $(q[2]).textContent = Math.round(A[q[1]] * 100); });
  $('gsBtn').setAttribute('aria-pressed', !!A.gsT); $('gsBtn').textContent = A.gsT ? 'Boden-Störklappen einfahren' : 'Boden-Störklappen ausfahren';
  document.querySelectorAll('#sysBtns button').forEach(b => { const k = b.dataset.s; b.setAttribute('aria-pressed', !!(k === 'ext' ? A.ext : k === 'stby' ? A.stby : k === 'ptu' ? A.ptuSw : A.deice)); });
  $('fuelS').value = A.fuel; $('fuelOut').textContent = Math.round(A.fuel) + ' %';
  $('lightBtn').setAttribute('aria-pressed', A.light); $('lightBtn').textContent = A.light ? 'Licht aus' : 'Licht ein';
  $('flowBtn').setAttribute('aria-pressed', S.flow);
  LIGHTS.forEach(l => { l.m.emissiveIntensity = A.light ? (l.nm.indexOf('Beacon') === 0 || l.nm.indexOf('Strobe') === 0 ? 0 : 2.2) : 0; });
  syncLive(true); dirty = true;
}

/* ---------- Simulation ---------- */
const approach = (v, t, r) => v < t ? Math.min(t, v + r) : Math.max(t, v - r);
function step(dt) {
  A.t += dt; let moved = false, active = false;
  const mv = (k, t, r) => { const o = A[k]; A[k] = approach(o, t, r); if (o !== A[k]) moved = true; };
  /* Triebwerke */
  ENG.forEach((e, i) => {
    const run = e.on && A.cl >= 1 && !(i === 0 && A.fail);
    const plEff = Math.max(0, (A.pl - FL_IDLE) / (1 - FL_IDLE)), rev = Math.max(0, -A.pl);
    const nhT = run ? 64 + 34 * plEff + 22 * rev : 0;
    const o = e.nh; e.nh = approach(e.nh, nhT, dt * (run ? (e.nh < 60 ? 9 : 14) : 12));
    let npT, betaT;
    const tasMS = A.tas * 0.5144;
    if (!run || A.cl === 1) {
      betaT = 80; npT = run ? 0 : (i === 0 && A.fail && A.air && A.cl >= 2 ? (A.featherFail ? 0 : 620) : 0);
      if (i === 0 && A.fail && A.air && !A.featherFail && A.cl >= 2) betaT = 22;          // ausgefallen, noch nicht in Segelstellung: Windmühle
    } else if (A.pl < FL_IDLE && !A.air) {
      betaT = A.pl < 0 ? lerp(0, -13, rev) : lerp(2, 9, A.pl / FL_IDLE); npT = A.pl < 0 ? lerp(780, 1020, rev) : 700;
    } else {
      npT = A.cl === 3 ? 1020 : 850;
      const w = npT / 60 * TAU, phi = Math.atan2(tasMS, w * 1.54) / D2R;
      betaT = phi + 3 + 8 * plEff;
    }
    npT *= run ? sstep(35, 62, e.nh) : 1;
    e.np = approach(e.np, npT, dt * 260); e.beta = approach(e.beta, betaT, dt * 22);
    e.tq = approach(e.tq, run && e.np > 100 ? clamp(7 + 88 * plEff + 45 * rev, 0, 110) : 0, dt * 60);
    e.itt = approach(e.itt, run ? 430 + 380 * plEff + 150 * rev : 15, dt * (run ? 160 : 60));
    if (o !== e.nh || Math.abs(e.np) > 1) active = true;
    if (e.np > 1) { e.ang += Math.min(e.np, 1020) / 1020 * 10 * dt; moved = true; }
  });
  /* Hydraulik und Strom */
  const g1 = ENG[0].nh > 50, g2 = ENG[1].nh > 50;
  HY.h1 = g1 || A.stby || (A.flap > 0 && !g1 && g2);
  HY.ptu = HY.h1 && (A.ptuSw || (!g2 && (A.flapT > 0 || A.air)));
  HY.h2 = g2 || HY.ptu; HY.h3 = true;
  if (HY.h2 || A.gearT === 0) mv('gear', A.gearT, dt / (HY.h2 ? 6 : 12));
  if (HY.h1) mv('flap', A.flapT, dt * 3.2);
  mv('door', A.doorT, dt * 0.35); mv('gs', A.gsT, dt * 1.5);
  /* Enteisungszyklus */
  if (A.deice) { active = true; }
  /* Strömung in den Leitungen */
  const fl = (k, on) => { if (FLOWS[k]) { FLOWS[k].on = S.flow && on; } };
  fl('fuel', ENG.some(e => e.nh > 30)); fl('hyd1', HY.h1 && (g1 || A.stby || HY.ptu)); fl('hyd2', HY.h2); fl('hyd3', true);
  fl('elec', true); fl('bleed', g1 || g2); fl('pack', g1 || g2);
  Object.keys(FLOWS).forEach(k => { const f = FLOWS[k]; if (f.on) { f.tex.offset.x -= dt * 1.1; active = true; } });
  return { moved, active };
}
const DOOR_OPEN = 85 * D2R;
function applyAnim() {
  /* Klappen: Fowler-Bewegung nach hinten und unten, dazu Drehung */
  const fr = Math.pow(A.flap / 35, 0.6);
  ANIM.flaps.forEach(f => { setPivot(f.p, -A.flap * D2R * 0.95, V(0.30 * f.ch * fr, -0.06 * fr, 0)); });
  ANIM.ail.forEach(a => setPivot(a.p, -a.side * A.roll * 20 * D2R));
  ANIM.spoil.forEach(s => {
    let d = 0;
    if (s.kind === 'roll') d = sstep(0.12, 1, Math.max(0, -s.side * A.roll)) * 42;
    d = Math.max(d, A.gs * (s.kind === 'gnd' ? 50 : 42));
    setPivot(s.p, d * D2R);
  });
  ANIM.elev.forEach(e => setPivot(e.p, A.pitch * 18 * D2R));
  ANIM.rud.forEach(r => setPivot(r.p, A.yaw * 18 * D2R * r.k));
  /* Fahrwerk und Türen */
  const dOpen = 1 - sstep(0.86, 1, A.gear);
  ANIM.gearM.forEach(g => setPivot(g.p, A.gear * MG.up));
  ANIM.links.forEach(l => { const a = l.ang(), ca = Math.cos(a), sa = Math.sin(a), vx = l.o.x + l.rel.x * ca - l.rel.y * sa - l.a.x, vy = l.o.y + l.rel.x * sa + l.rel.y * ca - l.a.y;
    l.g.rotation.z = Math.atan2(-vx, vy); l.g.scale.y = Math.hypot(vx, vy); });
  /* im Flug mit eingefahrenem Fahrwerk kein Vorfeld */
  { const gnd = S.mode !== 'pof' && !(A.air && A.gearT > 0.5 && A.gear > 0.5); if (ENV.g.visible !== gnd) { ENV.g.visible = gnd; shadowDirty = true; }
    /* Standlage am Boden: 0,7° nach vorn geneigt, gedreht um den Aufstandspunkt des Hauptfahrwerks */
    const tl = gnd && !S.noTilt ? TILT : 0; if (root.rotation.z !== tl) { const cs = Math.cos(tl), sn = Math.sin(tl); root.rotation.z = tl; root.position.set(TILT_X - (TILT_X * cs - GY * sn), GY - (TILT_X * sn + GY * cs), 0); root.updateMatrixWorld(true); shadowDirty = true; } }
  setPivot(ANIM.gearN, A.gear * NG.up);
  setPivot(ANIM.steer, A.air ? 0 : -A.yaw * 8 * D2R);
  const dSeq = sstep(0.01, 0.10, A.gear) * dOpen;                     // Klappen, die nur während des Fahrens offen stehen
  ANIM.mDoors.forEach(d => setPivot(d.p, -d.ds * DOOR_OPEN * (d.seq ? dSeq : dOpen)));
  ANIM.nDoors.forEach(d => setPivot(d.p, -d.ds * DOOR_OPEN * (d.seq ? dSeq : dOpen)));
  ANIM.doors.forEach(d => setPivot(d.p, d.ang * sstep(0, 1, A.door)));
  /* Propeller */
  ANIM.props.forEach((p, i) => {
    const e = ENG[p.side > 0 ? 0 : 1];
    p.hub.rotation.x = -e.ang;
    p.blades.forEach(b => { b.rotation.y = e.beta * D2R; });
    const k = S.mode === 'pof' && S.les && (S.les.id === 'prop' || S.les.id === 'cs') ? 0 : sstep(280, 900, e.np); p.disc.material.opacity = 0.16 * k; p.tipRing.material.opacity = 0.35 * k; p.disc.visible = p.tipRing.visible = k > 0.01;
  });
  /* Hebel im Cockpit */
  if (COCK.pl) {
    COCK.pl.forEach(g => { g.rotation.z = -A.pl * 0.55; });
    COCK.cl.forEach(g => { g.rotation.z = -(A.cl / 3 - 0.5) * 0.7; });
    COCK.yoke.forEach(y => { y.g.rotation.z = -A.pitch * 0.12; y.y.rotation.x = A.roll * 0.6; });
  }
}
let bootT = 0;
function animBoots(dt) {
  bootT += dt;
  ANIM.boots.forEach(b => {
    const ph = (bootT / 1.6) % 4, on = A.deice && Math.floor(ph) === b.ord, k = on ? Math.sin((ph % 1) * PI) : 0;
    b.m.emissive.setRGB(0.10 * k, 0.32 * k, 0.55 * k);
  });
  /* Blitzlichter */
  LIGHTS.forEach(l => {
    if (l.nm.indexOf('Beacon') === 0) l.m.emissiveIntensity = A.light ? (Math.sin(A.t * 6.5) > 0.6 ? 4 : 0.2) : 0;
    if (l.nm.indexOf('Strobe') === 0) l.m.emissiveIntensity = A.light && (A.t % 1.3) < 0.07 ? 6 : 0;
  });
}

/* ---------- Anzeige der Werte ---------- */
let lastLive = '';
function hydTxt() { return [['1', HY.h1, HYDC.h1], ['2', HY.h2, HYDC.h2], ['3', HY.h3, HYDC.h3]].map(h => '<span class="' + (h[1] ? 'on' : '') + '" style="--c:' + hex(h[2]) + '"><b>Hyd ' + h[0] + '</b>' + (h[1] ? '3000 psi' : '0 psi') + '</span>').join('') + '<span class="ptu' + (HY.ptu ? ' on' : '') + '">PTU</span>'; }
function engHtml() {
  return ENG.map(e => '<div class="' + (e.nh > 50 ? 'on' : '') + '"><b>ENG ' + (e.i + 1) + (e.i === 0 && A.fail ? ' · Ausfall' : '') + '</b>TRQ <span>' + Math.round(e.tq) + ' %</span><br>NP <span>' + Math.round(e.np) + '</span> NH <span>' + Math.round(e.nh) + ' %</span><br>β <span>' + nf(e.beta, 0) + '°</span> ITT <span>' + Math.round(e.itt) + '°C</span></div>').join('');
}
function liveText(id) {
  const e1 = ENG[0], e2 = ENG[1], run = ENG.filter(e => e.nh > 50).length;
  switch (id) {
    case 'propeller': return 'NP ' + Math.round(e1.np) + ' | ' + Math.round(e2.np) + ' U/min, Blattwinkel ' + nf(e1.beta, 0) + '° | ' + nf(e2.beta, 0) + '°' + (e1.beta > 70 ? ' (Segelstellung)' : e1.beta < 0 ? ' (Reverse)' : '');
    case 'triebwerk': return 'NH ' + Math.round(e1.nh) + ' | ' + Math.round(e2.nh) + ' %, Drehmoment ' + Math.round(e1.tq) + ' | ' + Math.round(e2.tq) + ' %, ITT ' + Math.round(e1.itt) + ' | ' + Math.round(e2.itt) + ' °C';
    case 'kraftstoff': return 'Inhalt ' + Math.round(A.fuel / 100 * 5318) + ' kg' + (run ? ', Förderung zu ' + run + ' Triebwerk' + (run > 1 ? 'en' : '') : ', keine Förderung');
    case 'hyd1': return 'System 1: ' + (HY.h1 ? '3000 psi' + (ENG[0].nh > 50 ? ' (Triebwerkspumpe)' : A.stby ? ' (Standby-Pumpe)' : '') : 'drucklos');
    case 'hyd2': return 'System 2: ' + (HY.h2 ? '3000 psi' + (HY.ptu && ENG[1].nh <= 50 ? ' (über PTU)' : '') : 'drucklos') + ', Fahrwerk ' + (A.gear < 0.02 ? 'ausgefahren' : A.gear > 0.98 ? 'eingefahren' : 'fährt');
    case 'hyd3': return 'System 3: Speicher geladen, DC-Pumpe bereit';
    case 'elektrik': return 'DC: ' + (run ? run + ' Starter-Generator' + (run > 1 ? 'en' : '') : A.ext ? 'Bodenstrom' : 'Batterie') + ', AC wild: ' + (ENG.filter(e => e.np > 300).length ? 'Generatoren am Netz' : 'aus');
    case 'zapfluft': case 'klima': return run ? 'Zapfluft von ' + run + ' Triebwerk' + (run > 1 ? 'en' : '') + ', Klimapakete laufen' : 'keine Zapfluft (Triebwerke aus)';
    case 'eisschutz': return A.deice ? 'Boots im Zyklus: Flügel innen, aussen, Höhen-, Seitenleitwerk' : 'Boots aus, Matten angesaugt';
  }
  return '';
}
function syncLive(force) {
  $('engOut').innerHTML = engHtml(); $('hydOut').innerHTML = hydTxt();
  const run = ENG.filter(e => e.nh > 50).length;
  $('sysOut').textContent = run ? run + ' Generator' + (run > 1 ? 'en' : '') : A.ext ? 'Bodenstrom' : 'Batterie';
  $('gearOut').textContent = A.gear < 0.02 ? 'ausgefahren' : A.gear > 0.98 ? 'eingefahren' : 'fährt';
  $('flapOut').textContent = Math.round(A.flap) + '°';
  $('stat').innerHTML = [['Boden', !A.air], ['Flug', A.air], ['TAS ' + Math.round(A.tas) + ' kt', A.tas > 0], ['Enteisung', A.deice], ['PTU', HY.ptu]].map(s => '<span class="' + (s[1] ? 'on' : '') + '">' + esc(s[0]) + '</span>').join('');
  const el = $('liveStat'); if (el && S.sel) { const t = liveText(S.sel.id); if (t !== lastLive || force) { el.textContent = t; lastLive = t; } }
}

/* ---------- Legende der Leitungen ---------- */
const LEG = [['kraftstoff', 'Kraftstoff', 'fuel'], ['hyd1', 'Hydraulik 1', 'hyd1'], ['hyd2', 'Hydraulik 2', 'hyd2'], ['hyd3', 'Hydraulik 3', 'hyd3'], ['elektrik', 'Strom', 'elec'], ['zapfluft', 'Zapfluft', 'bleed'], ['klima', 'Klimaluft', 'pack']];
function syncLegend() {
  const items = LEG.filter(l => byId[l[0]].vis);
  $('legend').innerHTML = items.map(l => '<span class="' + (FLOWS[l[2]] && FLOWS[l[2]].on ? '' : 'off') + '" style="--c:' + hex(byId[l[0]].color) + '"><i></i>' + esc(l[1]) + (FLOWS[l[2]] && FLOWS[l[2]].on ? '' : ' <em>steht</em>') + '</span>').join('');
}

/* ---------- Beschriftungen ---------- */
const lblEl = $('labels');
comps.forEach(c => {
  if (!c.label) return;
  const d = document.createElement('div'); d.className = 'lbl'; d.textContent = c.short || c.name; d.style.setProperty('--c', hex(c.color)); lblEl.appendChild(d); c.lbl = d;
  c.anc = V(c.anchor[0], c.anchor[1], c.anchor[2]);
});
const _v = V();
function drawLabels(w, h) {
  const show = S.labels && !S.inside && S.mode !== 'pof', list = [], placed = [];
  comps.forEach(c => {
    if (!c.lbl) return;
    const on = show && c.vis && (!c.ghost || S.sel === c) && (S.mode !== 'sys' || !S.doc || S.doc.comps.indexOf(c.id) >= 0);
    if (!on) { c.lbl.style.visibility = 'hidden'; return; }
    _v.copy(c.anc).project(camera);
    if (_v.z > 1 || Math.abs(_v.x) > 1.02 || Math.abs(_v.y) > 1.02) { c.lbl.style.visibility = 'hidden'; return; }
    list.push({ c, x: Math.round((_v.x + 1) / 2 * w), y: Math.round((1 - _v.y) / 2 * h - 12), z: _v.z });
  });
  /* Schilder dürfen sich nicht überdecken: das gewählte zuerst, dann von vorn nach hinten; ausweichen nach oben oder unten, sonst weglassen */
  if (list.length) { const lg = $('legend'), r = lg.getBoundingClientRect(), cr = cv.getBoundingClientRect(); if (r.width > 0 && r.height > 0) placed.push([r.left - cr.left, r.right - cr.left, r.top - cr.top, r.bottom - cr.top]); }   // Legende freihalten
  list.sort((a, b) => (S.sel === b.c) - (S.sel === a.c) || a.z - b.z);
  list.forEach(l => {
    const c = l.c, lw = c.lw || (c.lw = c.lbl.offsetWidth || 96), lh = 22; let yy = null;
    for (const dy of [0, -25, 25, -50, 50]) { const y0 = l.y + dy; if (y0 < 4 || y0 > h - 96) continue; if (!placed.some(p => l.x < p[1] + 6 && l.x + lw > p[0] - 6 && y0 < p[3] + 3 && y0 + lh > p[2] - 3)) { yy = y0; break; } }
    if (yy == null) { c.lbl.style.visibility = 'hidden'; return; }
    placed.push([l.x, l.x + lw, yy, yy + lh]);
    c.lbl.style.visibility = 'visible'; c.lbl.classList.toggle('sel', S.sel === c);
    c.lbl.style.transform = 'translate(' + l.x + 'px,' + yy + 'px)';
  });
}

/* ---------- Auswahl mit Maus und Finger ---------- */
const ray = new T.Raycaster(), ptr = new T.Vector2();
let downXY = null;
function pick(ev) {
  const r = cv.getBoundingClientRect(); ptr.set((ev.clientX - r.left) / r.width * 2 - 1, -(ev.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const objs = []; comps.forEach(c => { if (c.g.visible && !c.ghost) objs.push(c.g); });
  let hits = ray.intersectObjects(objs, true).filter(h => h.object.visible && h.object.userData.c && h.object.material.opacity > 0.05);
  if (!hits.length) { const g = []; comps.forEach(c => { if (c.g.visible && c.ghost) g.push(c.g); }); hits = ray.intersectObjects(g, true).filter(h => h.object.userData.c); }
  const cut = CUTS[S.cut]; if (cut.length) hits = hits.filter(h => !h.object.userData.c.clip || cut[0].distanceToPoint(h.point) >= 0);
  return hits[0];
}
cv.addEventListener('pointerdown', e => { downXY = [e.clientX, e.clientY]; $('hint').classList.add('gone'); });
cv.addEventListener('pointerup', e => {
  if (!downXY || Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]) > 6 || S.mode === 'pof') return;
  const h = pick(e); if (h) select(h.object.userData.c, h.object.userData.sub || ''); else if (!PHONE.matches) select(null);
});
cv.addEventListener('dblclick', e => { const h = pick(e); if (h) focusComp(h.object.userData.c); });
controls.addEventListener('change', () => { dirty = true; });

/* ---------- Grösse und Bildschleife ---------- */
let CW = 1, CH = 1;
function onResize() {
  const r = stage.getBoundingClientRect(); CW = Math.max(1, r.width); CH = Math.max(1, r.height);
  renderer.setSize(CW, CH, false); camera.aspect = CW / CH; camera.updateProjectionMatrix(); dirty = true;
}
window.addEventListener('resize', onResize); if (window.ResizeObserver) new ResizeObserver(onResize).observe(stage);
onResize();
const CKC = V(3.0, 0.3, 0);
let duT = 0;
function drawDU(dt) {
  duT += dt; if (duT < 0.2) return; duT = 0;
  const e = ENG.map(x => ({ tq: x.tq, np: x.np, nh: x.nh, itt: x.itt }));
  const st = { pitch: A.pitch * 8 + (A.air ? 3 : 0), roll: A.roll * 25, ias: A.air ? (A.alt > 10000 ? A.tas * 0.66 : A.tas) : A.tas * 0.98, alt: A.alt, hdg: A.hdg, fma: A.air ? 'IAS   ALT   ' : 'TO   ', tas: A.tas, gs: A.tas, hyd: HY, ptu: HY.ptu, fuel: A.fuel / 100 * 5318, flap: Math.round(A.flap), gear: A.gear > 0.5 };
  drawPFD(DU.pfd1, st); drawPFD(DU.pfd2, st); drawMFD(DU.mfd1, 'nd', st); drawMFD(DU.mfd2, 'sys', st); drawED(DU.ed, e);
}
let last = performance.now(), liveT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
  const st = step(dt), cam = stepCam(dt), md = modeFrame(dt);
  controls.update();
  applyAnim(); animBoots(dt);
  liveT += dt; if (liveT > 0.25) { liveT = 0; syncLive(); syncLegend(); }
  if (byId.cockpit.vis && camera.position.distanceToSquared(CKC) < 64) drawDU(dt);
  if (st.moved && liveT === 0) shadowDirty = true;
  if (dirty || st.active || st.moved || cam || md || A.deice || A.light) {
    if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
    renderer.render(scene, camera); drawLabels(CW, CH); if (S.mode === 'pof') drawPofLabels(CW, CH); dirty = false;
  }
}
/* ====================== MODI: SYSTEME (ATA) UND FLUGPHYSIK ====================== */
/* ---------- Vorführ-Aktionen ---------- */
const ACTS = {
  park: ['Parken', () => setPhase('park')],
  taxi: ['Triebwerke laufen', () => setPhase('taxi')],
  cruise: ['Reiseflug', () => setPhase('cruise')],
  to: ['Start', () => setPhase('to')],
  ldg: ['Landeanflug', () => setPhase('ldg')],
  eng1: ['Nur ENG 1 starten', () => { setPhase('park'); A.doorT = 0; ENG[0].on = true; A.cl = 3; A.pl = 0.08; A.phase = null; syncCtl(); }],
  ext: ['Bodenstrom ein/aus', () => { A.ext = !A.ext; syncCtl(); }],
  stby: ['Standby-Pumpe', () => { A.stby = !A.stby; syncCtl(); }],
  ptu: ['PTU ein/aus', () => { A.ptuSw = !A.ptuSw; syncCtl(); }],
  gear: ['Fahrwerk ein/aus', () => { A.gearT = A.gearT ? 0 : 1; if (A.gearT) { A.air = true; A.tas = Math.max(A.tas, 140); A.doorT = 0; ENG.forEach(e => { e.on = true; }); if (A.cl < 2) A.cl = 3; } syncCtl(); }],
  steer: ['Bugrad lenken', () => { A.air = false; A.yaw = A.yaw ? 0 : 1; syncCtl(); }],
  roll: ['Rollen rechts', () => { A.roll = A.roll ? 0 : 1; syncCtl(); }],
  pitch: ['Ziehen', () => { A.pitch = A.pitch ? 0 : 1; syncCtl(); }],
  yaw: ['Seitenruder rechts', () => { A.yaw = A.yaw ? 0 : 1; syncCtl(); }],
  flap35: ['Klappen 0 ↔ 35', () => { if (!ENG[0].on) setPhase('taxi'); A.flapT = A.flapT ? 0 : 35; syncCtl(); }],
  gs: ['Boden-Störklappen', () => { A.gsT = A.gsT ? 0 : 1; syncCtl(); }],
  deice: ['Boots ein/aus', () => { A.deice = !A.deice; syncCtl(); }],
  np1020: ['Condition MAX 1020', () => { if (!ENG[0].on) setPhase('taxi'); A.cl = 3; A.phase = null; syncCtl(); }],
  np850: ['Condition MIN 850', () => { if (!ENG[0].on) setPhase('cruise'); A.cl = 2; A.phase = null; syncCtl(); }],
  feather: ['Start & Feather', () => { if (!ENG[0].on) setPhase('taxi'); A.cl = 1; A.phase = null; syncCtl(); }],
  rev: ['Reverse', () => setPhase('roll')],
  door: ['Türen auf/zu', () => { A.doorT = A.doorT ? 0 : 1; syncCtl(); }],
  fuel: ['Tank fast leer / voll', () => { A.fuel = A.fuel > 30 ? 15 : 85; FUEL.plane.constant = lerp(1.38, 2.06, A.fuel / 100); syncCtl(); }],
  light: ['Licht ein/aus', () => { A.light = !A.light; syncCtl(); }]
};
const SYSDOC = [
  { id: 'ata21', ata: '21', name: 'Klimaanlage und Druckkabine', comps: ['klima', 'zapfluft', 'triebwerk'], view: 'home', act: ['taxi', 'cruise', 'park'],
    kurz: 'Zwei Klimapakete im Heck machen aus heisser Zapfluft kühle, trockene Kabinenluft und halten den Kabinendruck.',
    ablauf: ['Zapfluft der Triebwerke strömt durch den Flügel und den hinteren Rumpf zu den beiden Paketen.', 'Im Paket kühlt der Wärmetauscher mit Stauluft vor; die Air Cycle Machine verdichtet, kühlt erneut und entspannt die Luft über die Turbine, dabei wird sie sehr kalt.', 'Ein Wasserabscheider trocknet die Luft, Heissluft wird für die gewünschte Temperatur beigemischt.', 'Kanäle an der Kabinendecke verteilen die Luft, etwa ein Viertel geht ins Cockpit.', 'Das Auslassventil an der hinteren Druckwand lässt so viel Luft hinaus, dass die geplante Kabinenhöhe eingehalten wird.'],
    cockpit: 'Overhead: Bleed-Schalter 1 und 2, Pack-Schalter, Temperaturwähler Cockpit und Kabine; Druckregelung automatisch mit Landeplatzhöhe, Anzeige Kabinenhöhe, Steigrate und Druckdifferenz.',
    pruef: ['Air Cycle Machine: Kühlung durch Expansion in der Turbine (Bootstrap-Prinzip).', 'Der Kabinendruck wird über die ausströmende Luft (Outflow Valve) geregelt, nicht über die zuströmende.', 'Maximale Druckdifferenz Dash 8-400 rund 5,5 psi, Kabinenhöhe rund 8000 ft auf 25 000 ft.', 'Sicherheitsventile begrenzen Überdruck und verhindern negativen Differenzdruck.'] },
  { id: 'ata24', ata: '24', name: 'Elektrische Energieversorgung', comps: ['elektrik', 'triebwerk'], view: 'home', act: ['ext', 'eng1', 'taxi'],
    kurz: 'Gleichstrom aus Starter-Generatoren und Batterien, Wechselstrom mit wilder Frequenz aus Generatoren am Propellergetriebe.',
    ablauf: ['Ohne Triebwerk liefern Batterien oder der Bodenstromanschluss 28 V DC.', 'Beim Anlassen arbeitet der DC-Starter-Generator als Motor und dreht den Gasgenerator hoch (NH).', 'Läuft das Triebwerk selbständig, schaltet er auf Generatorbetrieb und speist das DC-Netz.', 'Dreht der Propeller, liefern die AC-Generatoren 115 V wilde Frequenz für Heizungen, Enteisung und grosse Verbraucher.', 'Statische Wechselrichter erzeugen aus Gleichstrom 115/26 V AC mit 400 Hz für Instrumente.'],
    cockpit: 'Overhead: Batterie-Schalter (Main, Aux, Standby), DC- und AC-Generator-Schalter, Bus-Tie, Bodenstrom; MFD-Seite ELECTRICAL.',
    pruef: ['Frequenzvariabler (wilder) Wechselstrom: Frequenz folgt der Propellerdrehzahl, gut für ohmsche Verbraucher wie Heizungen.', 'Starter-Generator: eine Maschine für Anlassen und Stromerzeugung.', 'Transformator-Gleichrichter (TRU) wandelt AC in DC, Wechselrichter (Inverter) DC in AC.', 'Bei Generatorausfall versorgt das andere Netz über Bus-Tie, mit Lastabwurf (Load Shedding).'] },
  { id: 'ata26', ata: '26', name: 'Brandschutz', comps: ['gondel', 'triebwerk', 'apu'], ghost: ['gondel'], view: 'eng', act: ['taxi'],
    kurz: 'Brandmelder in Gondeln und Gepäckräumen, Löschflaschen für die Triebwerke, Rauchmelder in den Toiletten.',
    ablauf: ['Melderschleifen in jeder Gondel erkennen Feuer oder Überhitzung.', 'Im Cockpit leuchtet der Feuergriff (PULL FUEL/HYD OFF) des betroffenen Triebwerks.', 'Ziehen des Griffs schliesst Kraftstoff- und Hydraulik-Absperrventile und trennt Zapfluft und Generator.', 'Dann wird eine Löschflasche in die Gondel entladen; die zweite steht bereit und kann ebenfalls in jede Gondel geschossen werden.'],
    cockpit: 'Glareshield: Feuergriffe ENG 1 und ENG 2, Schalter für vordere und hintere Löschflasche, Test der Melderschleifen.',
    pruef: ['Zwei Löschflaschen, jede kann in jedes Triebwerk geleitet werden (Two-Shot-System).', 'Feuergriff ziehen: Kraftstoff, Hydraulik und Zapfluft zu, Generator getrennt.', 'Gepäckräume mit Rauchmeldern; der hintere Gepäckraum wird mit Halon gelöscht.'] },
  { id: 'ata27', ata: '27', name: 'Flugsteuerung', comps: ['querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'klappen'], view: 'rear', act: ['roll', 'pitch', 'yaw', 'flap35', 'gs'],
    kurz: 'Steuerhorn und Pedale: Querruder mechanisch, Höhen- und Seitenruder hydraulisch unterstützt, Roll-Störklappen und Fowler-Klappen.',
    ablauf: ['Das Steuerhorn bewegt über Seilzüge die Querruder direkt; ab kleinem Ausschlag fahren die Roll-Störklappen auf der abwärts gehenden Seite.', 'Die Steuersäule bewegt die Höhenruder, deren Kraft je drei Stellzylinder aus den Systemen 1, 2 und 3 liefern.', 'Die Pedale steuern das zweiteilige Seitenruder; das hintere Segment schlägt weiter aus.', 'Der Klappenhebel fährt die doppelt spaltigen Fowler-Klappen über Wellen auf 0, 5, 10, 15 oder 35°.', 'Nach dem Aufsetzen fahren alle Störklappen als Lift Dumper aus.'],
    cockpit: 'Steuerhörner, Pedale, Klappenhebel, Trimmschalter am Horn, Roll- und Pitch-Disconnect-Griffe, Gierdämpfer im Autopilot.',
    pruef: ['Roll-Störklappen verringern das negative Wendemoment (adverse yaw) der Querruder.', 'Fowler-Klappe: vergrössert Fläche und Wölbung, die Spalte energetisieren die Grenzschicht.', 'T-Leitwerk: Gefahr des Deep Stall, deshalb Stick Pusher.', 'Tandem-Seitenruder: hohe Seitenkraft für Vmca auf kleiner Fläche.'] },
  { id: 'ata28', ata: '28', name: 'Kraftstoff', comps: ['kraftstoff', 'triebwerk'], ghost: ['fluegel', 'gondel', 'rumpf'], view: 'top', act: ['taxi', 'fuel', 'park'],
    kurz: 'Zwei Integraltanks im Flügel mit Sammeltanks an den Gondeln, Strahlpumpen und elektrischen Zusatzpumpen.',
    ablauf: ['Strahlpumpen, angetrieben von Kraftstoff unter Druck, fördern aus dem Haupttank in den Sammeltank.', 'Die elektrische Zusatzpumpe drückt aus dem Sammeltank zum Triebwerk.', 'Die triebwerksgetriebene Hochdruckpumpe und die Zumesseinheit (FMU) liefern die Menge, die das FADEC verlangt.', 'Über Crossfeed versorgt ein Tank beide Seiten, Transfer gleicht Unterschiede aus.'],
    cockpit: 'Fuel-Panel: Tank-Zusatzpumpen 1 und 2, Transfer, Crossfeed; Tankinhalte und Kraftstofftemperatur auf dem Engine Display.',
    pruef: ['Integraltank: Der Flügelkasten selbst ist der Tank (abgedichtet).', 'Strahlpumpe (Ejector) ohne bewegliche Teile, nutzt einen Treibstrahl.', 'Kraftstoffmenge wird kapazitiv gemessen.', 'Dash 8-400: rund 5318 kg Normalkapazität.'] },
  { id: 'ata29', ata: '29', name: 'Hydraulik', comps: ['hyd1', 'hyd2', 'hyd3', 'hauptfahrwerk', 'bugfahrwerk', 'klappen', 'spoiler', 'hoehenruder', 'seitenruder', 'triebwerk'], view: 'top', act: ['eng1', 'ptu', 'stby', 'gear'],
    kurz: 'Drei getrennte 3000-psi-Systeme: Nr. 1 vom linken, Nr. 2 vom rechten Triebwerk, Nr. 3 elektrisch als Reserve für das Höhenruder.',
    ablauf: ['Jede Triebwerkspumpe (EDP) mit verstellbarer Fördermenge hält 3000 psi.', 'System 1 bedient Klappen, Bremsen, innere Spoiler, Seitenruder unten, Höhenruder aussen.', 'System 2 bedient Fahrwerk, Bugradlenkung, Parkbremse, äussere Spoiler, Seitenruder oben, Höhenruder Mitte.', 'Fehlt System 2 (z. B. Triebwerk 2 aus), treibt die PTU mit Druck aus System 1 eine Pumpe in System 2.', 'System 3 versorgt über einen Speicher die inneren Höhenruderzylinder.'],
    cockpit: 'Hydraulik-Panel: Standby-Pumpe, PTU-Schalter, Isolationsventile; Druck und Inhalt auf der MFD-Seite HYD.',
    pruef: ['Die PTU überträgt Leistung, nicht Flüssigkeit, zwischen zwei Systemen.', 'Ein Vorrangventil (Priority Valve) schützt die Flugsteuerung bei Druckabfall.', 'Druckspeicher puffern Spitzen und liefern Notbremsleistung (Parkbremse rund 6 Betätigungen).', 'Isolationsventile schliessen bei Leck, damit die Ruder Druck behalten.'] },
  { id: 'ata30', ata: '30', name: 'Eis- und Regenschutz', comps: ['eisschutz', 'propeller'], view: 'front', act: ['deice', 'cruise'],
    kurz: 'Pneumatische Boots an Flügel, Leitwerk und Einläufen, elektrische Heizung für Propeller, Scheiben und Sonden.',
    ablauf: ['Der Eisdetektor oder die Besatzung erkennt Vereisung, die Enteisung wird eingeschaltet.', 'Verteilventile blasen die Boots nacheinander mit Zapfluft auf (Fast- oder Slow-Zyklus).', 'Das aufgeblähte Gummi knackt die Eisschicht, der Fahrtwind reisst sie ab.', 'Zwischen den Zyklen saugt Unterdruck die Boots flach an die Kontur.', 'Die Propellerblätter werden elektrisch an den Wurzeln beheizt, die Frontscheiben ebenfalls.'],
    cockpit: 'Ice-Protection-Panel: Airframe Mode (Fast, Slow, Manual), Prop, Windshield, Pitot, Ref Speeds INCR.',
    pruef: ['Boots sind ein Enteisungssystem (de-icing), keine Vorbeugung (anti-icing).', 'Zu frühes Aufblasen kann bei alten Boots Eisbrücken bilden (klassische Prüfungsfrage).', 'Ref Speeds INCR: höhere Anfluggeschwindigkeiten und frühere Stallwarnung bei Vereisung.', 'Eis am Leitwerk kann zum Tailplane Stall führen, besonders beim Ausfahren der Klappen.'] },
  { id: 'ata32', ata: '32', name: 'Fahrwerk', comps: ['hauptfahrwerk', 'bugfahrwerk', 'hyd2'], ghost: ['gondel'], view: 'home', act: ['gear', 'steer', 'park'],
    kurz: 'Einziehfahrwerk: Hauptfahrwerk nach hinten in die Gondeln, Bugfahrwerk nach vorn, alles aus Hydraulik Nr. 2.',
    ablauf: ['Der Fahrwerkshebel steuert die Ventile von System 2.', 'Die Türen öffnen, Verriegelungen lösen sich, die Beine schwenken ein.', 'Uplocks halten die Beine oben, die Türen schliessen.', 'Beim Ausfahren verriegeln die Knickstreben (Downlocks), drei grüne Lampen.', 'Notausfahren: Griffe entriegeln, Schwerkraft und Luft fahren aus, die Handpumpe drückt nach.'],
    cockpit: 'Fahrwerkshebel mit Anzeige (3 grün), Notausfahr-Griffe, Lenkrad (Tiller) links.',
    pruef: ['Weight-on-Wheels-Schalter (WOW) sperren das Einfahren am Boden.', 'Anti-Skid verhindert blockierende Räder.', 'Notausfahren über Schwerkraft (free fall).', 'Bugradlenkung: Pedale kleiner Winkel, Tiller grosser Winkel.'] },
  { id: 'ata34', ata: '34', name: 'Navigation und Luftdaten', comps: ['avionik', 'cockpit'], ghost: ['rumpf'], view: 'front', act: ['light'],
    kurz: 'Staudruck- und statische Sonden für Fahrt und Höhe, Anstellwinkelgeber für den Stallschutz, Wetterradar, Funk- und Satellitennavigation.',
    ablauf: ['Pitotrohre messen den Gesamtdruck, statische Anschlüsse den Umgebungsdruck.', 'Air Data Computer rechnen daraus IAS, Höhe, Vertikalgeschwindigkeit, TAS und Mach.', 'Anstellwinkelgeber und Rechner lösen Stick Shaker und kurz vor dem Stall den Stick Pusher aus.', 'Das Wetterradar im Radom zeigt Niederschlag auf dem MFD.'],
    cockpit: 'PFD mit Fahrt, Höhe, Fluglage; MFD mit Navigation, Radar und TCAS; Standby-Instrument.',
    pruef: ['Pitotrohr verstopft, Drain offen: IAS fällt auf null; Pitot und Drain zu: IAS wirkt wie ein Höhenmesser.', 'Stick Pusher beim T-Leitwerk verhindert den Deep Stall.', 'Statische Anschlüsse beidseitig gleichen Schiebewinkel-Fehler aus.'] },
  { id: 'ata36', ata: '36', name: 'Zapfluft (Pneumatik)', comps: ['zapfluft', 'triebwerk', 'eisschutz'], view: 'home', act: ['taxi', 'deice'],
    kurz: 'Verdichterluft aus den Triebwerken versorgt Klima, Druck und Enteisungs-Boots.',
    ablauf: ['Bei hoher Leistung wird aus der Niederdruckstufe gezapft.', 'Bei niedriger Leistung öffnet das HP-Ventil und nimmt Luft aus der Hochdruckstufe.', 'Absperrventile trennen jede Seite, Leck- und Überhitzungsmelder überwachen die Leitungen.'],
    cockpit: 'Bleed 1 und 2, Bleed-Menge (Min, Norm, Max), Leak-Warnungen.',
    pruef: ['Zapfluftentnahme kostet Leistung: höhere ITT, kleineres verfügbares Drehmoment.', 'Für Starts mit knapper Leistung wird Bleed reduziert oder abgeschaltet.'] },
  { id: 'ata49', ata: '49', name: 'Hilfstriebwerk und Hotel-Modus', comps: ['apu', 'triebwerk'], ghost: ['rumpf'], view: 'rear', act: ['taxi'],
    kurz: 'Die APU im Heck ist bei der Dash 8-400 eine Option; ohne APU läuft am Boden oft das rechte Triebwerk mit Propellerbremse.',
    ablauf: ['Die APU wird elektrisch angelassen und liefert DC-Strom und Zapfluft.', 'Im Hotel-Modus hält die Propellerbremse den rechten Propeller fest, der Gasgenerator läuft und liefert Strom und Luft.'],
    cockpit: 'APU-Panel (falls eingebaut), Propellerbremse am Mittelsockel.',
    pruef: ['Die freie Arbeitsturbine erlaubt die Propellerbremse bei laufendem Gasgenerator.'] },
  { id: 'ata52', ata: '52', name: 'Türen', comps: ['tueren', 'kabine'], view: 'home', act: ['door'],
    kurz: 'Zwei Passagiertüren mit eingebauter Treppe links, dazu Gepäck- und Servicetüren.',
    ablauf: ['Die Treppentür klappt um die Unterkante nach aussen und bildet die Stufen.', 'Die Gepäcktüren schwenken nach oben.', 'Sensoren melden jede Tür an das Warnsystem; mit offener Tür gibt es eine Startwarnung.'],
    cockpit: 'Türanzeige auf dem MFD (DOORS), Warnlicht.',
    pruef: ['Plug-Türen werden vom Kabinendruck in den Rahmen gepresst.', 'Notausgänge müssen innerhalb der Evakuierungszeit nutzbar sein.'] },
  { id: 'ata61', ata: '61', name: 'Propeller', comps: ['propeller', 'triebwerk'], view: 'eng', act: ['np1020', 'np850', 'feather', 'rev'],
    kurz: 'Sechsblättrige Verstellpropeller mit konstanter Drehzahl, Segelstellung und Reverse.',
    ablauf: ['Der Condition Lever wählt die Propellerdrehzahl: 850 oder 1020 U/min, oder Start & Feather.', 'Im Flug hält der PEC die Drehzahl konstant: mehr Leistung oder mehr Fahrt bedeutet grösseren Blattwinkel.', 'Unterhalb Flight Idle (nur am Boden) stellt der Power Lever den Blattwinkel direkt ein (Beta-Bereich), bis Reverse.', 'Bei Triebwerksausfall stellt Autofeather den Propeller in Segelstellung, der Widerstand sinkt stark.', 'Overspeed-Regler und mechanische Anschläge schützen vor Überdrehzahl und zu kleinem Blattwinkel im Flug.'],
    cockpit: 'Condition Lever 1 und 2, Power Lever mit Flight-Idle-Sperre, Alternate Feather, Autofeather, NP-Anzeige auf dem ED.',
    pruef: ['Constant-Speed-Propeller: Drehzahl konstant, Blattwinkel variabel, guter Wirkungsgrad über weiten Fahrtbereich.', 'Segelstellung: Blattwinkel um 80°, Propeller steht, Widerstand minimal.', 'Ein windmühlender Propeller erzeugt grossen Widerstand und ein starkes Giermoment.', 'Beta-Bereich und Reverse nur am Boden; im Flug droht Kontrollverlust.'] },
  { id: 'ata72', ata: '72', name: 'Triebwerk PW150A', comps: ['triebwerk', 'propeller'], view: 'eng', preset: 'triebwerk', act: ['eng1', 'to', 'park'],
    kurz: 'Wellenturbine mit Zwei-Wellen-Gasgenerator und freier Arbeitsturbine, die über ein Getriebe den Propeller dreht.',
    ablauf: ['Luft kommt über den Einlauf unter dem Spinner und den S-Kanal zum Verdichter.', 'Drei Axialstufen (Niederdruck) und ein Radialverdichter (Hochdruck) verdichten die Luft.', 'In der Ringbrennkammer verbrennt Kerosin; HP- und LP-Turbine treiben die Verdichter (NH, NL).', 'Die zweistufige Arbeitsturbine treibt über eine Welle das Untersetzungsgetriebe und damit den Propeller (NP).', 'Das Abgas tritt seitlich aussen aus und liefert noch etwas Restschub.'],
    cockpit: 'Engine Display: Drehmoment (TRQ), NP, NH, ITT, Öldruck und Öltemperatur; Start über den Engine-Start-Wahlschalter.',
    pruef: ['Freie Turbine: Propeller und Gasgenerator mechanisch getrennt, leichter Start, Propellerbremse möglich.', 'Leistung = Drehmoment × Drehzahl; im Cockpit wird das Drehmoment angezeigt.', 'Die ITT ist beim Start die wichtigste Temperaturgrenze.', 'Flachratiert: volle Startleistung bis rund 37 °C auf Meereshöhe.'] },
  { id: 'ata76', ata: '76', name: 'Triebwerkssteuerung: Power und Condition Lever', comps: ['cockpit', 'propeller', 'triebwerk'], view: 'pilot', act: ['taxi', 'to', 'cruise', 'rev'],
    kurz: 'Zwei Hebel pro Triebwerk: Power Lever für die Leistung, Condition Lever für Propellerdrehzahl und Kraftstoff.',
    ablauf: ['Power Lever: von Max Reverse über Disc und Flight Idle bis Max; das FADEC setzt die Hebelstellung in Leistung (Drehmoment) um.', 'Condition Lever: Fuel Off, Start & Feather, Min 850, Max 1020; er bestimmt die Solldrehzahl des Propellers.', 'Zum Start: Condition auf 1020, Power Lever in die Rating-Raste; das FADEC liefert das Startdrehmoment.', 'Im Reiseflug: Condition 850 senkt Lärm und Verbrauch.', 'Nach der Landung: Power Lever über das Flight-Idle-Gate in Disc und Reverse.'],
    cockpit: 'Mittelsockel: Power Levers mit Gate, Condition Levers; Rating-Wahl (NTOP, MTOP, MCL, MCR).',
    pruef: ['Beim Turboprop regelt der Power Lever das Drehmoment, der Condition Lever die Drehzahl.', 'Die Flight-Idle-Sperre verhindert Beta im Flug.', 'Uptrim: Fällt ein Triebwerk aus, erhöht das FADEC die Leistung des anderen.'] }
];
const sysListEl = $('sysList'), docEl = $('doc');
SYSDOC.forEach((d, i) => {
  const li = document.createElement('li'), col = byId[d.comps[0]] ? byId[d.comps[0]].color : 0x888888;
  li.innerHTML = '<button type="button" data-i="' + i + '"><span class="ata"><i style="--c:' + hex(col) + '"></i>ATA ' + esc(d.ata) + '</span><b>' + esc(d.name) + '</b></button>';
  sysListEl.appendChild(li); d.btn = li.firstChild; d.col = col;
});
const BASEV = ['rumpf', 'tueren', 'fluegel', 'seitenleitwerk', 'hoehenleitwerk', 'gondel', 'propeller', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hauptfahrwerk', 'bugfahrwerk', 'eisschutz'];
const SYSIDS = ['kraftstoff', 'hyd1', 'hyd2', 'hyd3', 'elektrik', 'zapfluft', 'klima', 'apu', 'triebwerk', 'avionik'];
function showSysDoc(d) {
  S.doc = d;
  SYSDOC.forEach(x => x.btn.setAttribute('aria-current', x === d));
  if (d.preset) runPreset(PRESETS.filter(p => p.id === d.preset)[0]);
  else {
    const inner = d.comps.some(id => SYSIDS.indexOf(id) >= 0), vis = d.comps.concat(inner ? SKINS.concat(['propeller', 'hauptfahrwerk', 'bugfahrwerk']) : BASEV);
    const ghost = d.ghost || (inner ? SKINS : []);
    comps.forEach(c => { c.vis = vis.indexOf(c.id) >= 0; const g = ghost.indexOf(c.id) >= 0; if (g !== c.ghost) { c.ghost = g; applyGhost(c); } });
    S.preset = null; S.cut = 'aus'; applyCut(); applyVis(); goView(d.view);
    if (!S.lblUser) { S.labels = true; syncBar(); }
  }
  docEl.innerHTML = '<div class="dh"><div><span class="ata"><i style="--c:' + hex(d.col) + '"></i>ATA ' + esc(d.ata) + '</span><h2>' + esc(d.name) + '</h2></div></div>' +
    '<p class="kurz">' + esc(d.kurz) + '</p><p class="live" id="docLive"></p>' +
    '<div class="demo">' + d.act.map(k => '<button type="button" class="btn" data-a="' + k + '">' + esc(ACTS[k][0]) + '</button>').join('') + '<button type="button" class="btn rpopen" data-a="__ctl">Alle Bedienelemente</button></div>' +
    '<h3>So funktioniert es</h3><ol class="steps">' + d.ablauf.map(t => '<li>' + esc(t) + '</li>').join('') + '</ol>' +
    '<h3>Im Cockpit</h3><p class="cock">' + esc(d.cockpit) + '</p>' +
    '<h3>Prüfungswissen ATPL</h3><ul class="exam">' + d.pruef.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
    '<h3>Bauteile im Modell</h3><div class="chips">' + d.comps.filter(id => byId[id]).map(id => '<button type="button" data-c="' + id + '"><i style="--c:' + hex(byId[id].color) + '"></i>' + esc(byId[id].name) + '</button>').join('') + '</div>' +
    '<div class="pn">' + (function () { const i = SYSDOC.indexOf(d), p = SYSDOC[i - 1], n = SYSDOC[i + 1];
      return '<button type="button" data-n="' + (i - 1) + '"' + (p ? '' : ' disabled') + '><small>‹ ATA ' + (p ? esc(p.ata) : '') + '</small>' + (p ? esc(p.name) : '') + '</button><button type="button" data-n="' + (i + 1) + '"' + (n ? '' : ' disabled') + '><small>ATA ' + (n ? esc(n.ata) : '') + ' ›</small>' + (n ? esc(n.name) : '') + '</button>'; })() + '</div>';
  docEl.scrollTop = 0; syncDocLive();
  if (PHONE.matches) setTab('info');
}
function syncDocLive() { const el = $('docLive'); if (!el || !S.doc) return; el.textContent = liveText(S.doc.comps[0]); }
sysListEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) showSysDoc(SYSDOC[+b.dataset.i]); });
docEl.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.a === '__ctl') { document.body.dataset.rp = 'ctl'; return; }
  if (b.dataset.a) { ACTS[b.dataset.a][1](); setTimeout(syncDocLive, 300); return; }
  if (b.dataset.c) { const c = byId[b.dataset.c]; if (!c.vis) { c.vis = true; applyVis(); } focusComp(c); return; }
  if (b.dataset.n != null) showSysDoc(SYSDOC[+b.dataset.n]);
});

/* ====================== FLUGPHYSIK TURBOPROP ====================== */
const PF = { tas: 150, pwr: 80, np: 1020, pl: 50, phi: 0, ice: 0, e1: 'run', boots: false, show: { forces: true, angles: true, flow: false } };
const KT = 0.5144, RHO0 = 1.225, PMAX = 3781e3, R75 = 0.75 * PR_R, ADISC = PI * PR_R * PR_R, WGT = 27000 * 9.81, SW = 63.1, ARW = 12.8;
const PCOL = { thr: '#0aac23', drag: '#dc3c3d', rot: '#ffb224', tas: '#56c2f0', res: '#e8e8e8', chord: '#ff6ad5', yaw: '#fbb315', rud: '#b070ff' };
/* Propeller an einem Betriebspunkt (75 % Radius): Helixwinkel, Blattwinkel (Constant Speed), Anstellwinkel, Schub */
function propPt(tas, pwr, np) {
  const V0 = Math.max(0.1, tas * KT), w = np / 60 * TAU, phi = Math.atan2(V0, Math.max(1, w * R75)) / D2R;
  const alpha = np < 50 ? 0 : 1.5 + 7 * pwr / 100, beta = np < 50 ? 80 : phi + alpha;
  const P = PMAX * pwr / 100, eta = 0.86 * (1 - Math.exp(-V0 / 32));
  const T0 = 0.75 * Math.cbrt(2 * RHO0 * ADISC * P * P);
  const Th = np < 50 ? 0 : Math.min(T0, eta * P / V0);
  return { V: V0, w, phi, alpha, beta, T: Th, P, u: w * R75 };
}
const thrTP = (tas, pwr) => propPt(tas, pwr, 1020).T;
const dragA = (tas, ice) => { const V0 = Math.max(25, tas * KT), q = 0.5 * RHO0 * V0 * V0, k = 1 / (PI * 0.8 * ARW), cl = WGT / (q * SW), cd0 = 0.027 * (1 + 0.6 * (ice || 0)); return q * SW * (cd0 + k * cl * cl); };
const VMD = Math.sqrt(2 * WGT / (RHO0 * SW)) * Math.pow(1 / (PI * 0.8 * ARW) / 0.027, 0.25) / KT;
/* Giermoment bei Ausfall links: rechts Startschub, links Windmühlen- oder Segelstellungswiderstand */
const deadDrag = (tas, st) => { const q = 0.5 * RHO0 * Math.pow(tas * KT, 2); return st === 'feather' ? 0.0015 * q * ADISC : 0.10 * q * ADISC; };
function yawReq(tas, st) { return (thrTP(tas, 100) + (st === 'run' ? -thrTP(tas, 100) : deadDrag(tas, st))) * (ZN + 0.45); }
const KRUD = 70;
const yawAvail = (tas, phi) => KRUD * Math.pow(tas * KT, 2) * (1 + 0.045 * clamp(phi, -5, 5));
function vmca(st, phi) { for (let t = 40; t < 260; t += 0.5) if (yawAvail(t, phi) >= yawReq(t, st === 'run' ? 'wind' : st)) return t; return 260; }
function iceCL(a, ice) { const amax = lerp(15.5, 9.5, ice), clmax = lerp(1.62, 1.12, ice), sl = (clmax - 0.25) / (amax - 1.2); const l0 = 0.25 + sl * a; if (a <= amax - 2) return l0; if (a <= amax) return lerp(l0, clmax, sstep(amax - 2, amax, a)); return clmax - (a - amax) * 0.09; }

const LESSONS = [
  { id: 'prop', no: 1, name: 'Blattwinkel und Anstellwinkel des Propellerblatts', chart: 'blatt', view: 'pprop', set: { tas: 150, pwr: 70, np: 1020, e1: 'run', ice: 0 }, show: { forces: true, angles: true, flow: false },
    html: '<p>Jedes Propellerblatt ist ein drehender Flügel. Sein Profil sieht eine Anströmung aus zwei Teilen: der Umfangsgeschwindigkeit <b>ω·r</b> aus der Drehung und der Fluggeschwindigkeit <b>TAS</b> von vorn. Zusammen ergeben sie die Bahn des Blatts entlang einer Schraubenlinie.</p><div class="fx">tan φ = TAS / (ω·r)<br>α = β − φ</div><p>φ ist der Helix- oder Steigungswinkel der Bahn, β der Blattwinkel (Profilsehne gegen die Drehebene), α der Anstellwinkel des Blattprofils. Weil ω·r nach aussen zunimmt, ist das Blatt verwunden: innen grosser, aussen kleiner Blattwinkel, damit α überall ähnlich bleibt.</p><p class="key"><span style="--c:#ffb224">ω·r Umfangsgeschwindigkeit</span> <span style="--c:#56c2f0">TAS</span> <span style="--c:#e8e8e8">Bahn des Blatts</span> <span style="--c:#ff6ad5">Profilsehne</span></p><p class="try">Ziehe die Fahrt TAS hoch: Bei festem Blattwinkel würde α kleiner, bis der Propeller keinen Schub mehr liefert. Der Constant-Speed-Regler vergrössert β, α bleibt im guten Bereich. Senke dann NP: φ wird grösser.</p>' },
  { id: 'cs', no: 2, name: 'Constant Speed, Beta, Reverse und Segelstellung', chart: 'bereich', view: 'pprop', set: { tas: 0, pwr: 10, np: 1020, pl: 10, e1: 'run' }, show: { forces: false, angles: true, flow: false },
    html: '<p>Der Propellerregler (PEC) hält im Flug die Drehzahl, die der Condition Lever vorgibt (850 oder 1020 U/min). Gibt man Leistung, würde der Propeller schneller drehen; der Regler vergrössert den Blattwinkel, bis die Drehzahl wieder stimmt. Der Pilot steuert mit dem Power Lever das Drehmoment, mit dem Condition Lever die Drehzahl.</p><p>Unter <b>Flight Idle</b> (nur am Boden, über eine Sperre) stellt der Power Lever den Blattwinkel direkt ein: den <b>Beta-Bereich</b> zum Rollen mit kleinem Schub, dahinter <b>Reverse</b> mit negativem Blattwinkel als Bremse. In der <b>Segelstellung</b> steht das Blatt fast parallel zur Anströmung (um 80°), der Propeller dreht nicht mehr und erzeugt kaum Widerstand.</p><div class="fx">Leistung P = Drehmoment Q × ω</div><p class="try">Bewege den Power Lever von +100 über Flight Idle (+25) und Disc (0) bis −100 und schau auf das Blattprofil; mit der Kamera «Vorn» siehst du die ganzen Blätter. Mit «Segelstellung» bei Triebwerk 1 drehen die Blätter in den Wind.</p>' },
  { id: 'schub', no: 3, name: 'Schub und Leistung: Turboprop gegen Jet', chart: 'schub', view: 'p34', set: { tas: 160, pwr: 100, np: 1020, e1: 'run' }, show: { forces: true, angles: false, flow: false },
    html: '<p>Eine Wellenturbine liefert annähernd konstante <b>Leistung</b>, ein Strahltriebwerk annähernd konstanten <b>Schub</b>. Beim Propeller gilt</p><div class="fx">T = η · P / TAS</div><p>Der Schub ist bei niedriger Fahrt sehr hoch (kurze Startstrecke, gute Beschleunigung) und fällt mit zunehmender Fahrt ab. Wo die Schubkurve die Widerstandskurve schneidet, liegt die höchste Horizontalgeschwindigkeit.</p><p>Für Propellerflugzeuge liegt die <b>beste Reichweite</b> bei der Geschwindigkeit des geringsten Widerstands (V<sub>md</sub>, bestes L/D), die <b>längste Flugdauer</b> bei der geringsten erforderlichen Leistung (V<sub>mp</sub> ≈ 0,76 V<sub>md</sub>). Beim Jet liegen beide höher (beste Reichweite ≈ 1,32 V<sub>md</sub>, längste Flugdauer bei V<sub>md</sub>).</p><p class="key"><span style="--c:#0aac23">Schub</span> <span style="--c:#dc3c3d">Widerstand</span></p><p class="try">Reduziere die Leistung: Die grüne Kurve sinkt, der Schnittpunkt mit dem Widerstand wandert nach links.</p>' },
  { id: 'asym', no: 4, name: 'Triebwerksausfall, kritisches Triebwerk und Vmca', chart: 'vmca', view: 'ptop', set: { tas: 130, pwr: 100, np: 1020, e1: 'wind', phi: 0 }, show: { forces: true, angles: false, flow: false },
    html: '<p>Fällt ein Triebwerk aus, erzeugt der Schub des anderen ein Giermoment um den Schwerpunkt. Ein <b>windmühlender</b> Propeller verstärkt es durch grossen Widerstand; in <b>Segelstellung</b> sinkt dieser Widerstand stark. Das Seitenruder muss das Moment ausgleichen; seine Kraft wächst mit dem Staudruck, also mit V².</p><div class="fx">V<sub>mca</sub>: Rudermoment(V) = Giermoment(V)</div><p>Beide Propeller der Dash 8-400 drehen von hinten gesehen im Uhrzeigersinn. Bei hohem Anstellwinkel liefert das abwärts gehende Blatt (rechts) mehr Schub (P-Faktor), die Schubachse wandert nach rechts. Das rechte Triebwerk hat dadurch den längeren Hebelarm: Fällt das <b>linke</b> aus, ist das Giermoment am grössten. Das linke Triebwerk ist das <b>kritische</b>.</p><p>Bis zu 5° Querlage zum laufenden Triebwerk verringern V<sub>mca</sub>, weil eine Komponente des Gewichts beim Ausgleich hilft und der Schiebewinkel kleiner wird.</p><p class="key"><span style="--c:#0aac23">Schub rechts</span> <span style="--c:#dc3c3d">Widerstand links</span> <span style="--c:#fbb315">Giermoment</span> <span style="--c:#b070ff">Ruderkraft</span></p><p class="try">Stelle Triebwerk 1 auf Segelstellung und sieh, wie V<sub>mca</sub> sinkt. Dann Querlage +5° (Richtung laufendes Triebwerk) und −5°.</p>' },
  { id: 'strahl', no: 5, name: 'Propellerstrahl, Drall und angeblasener Flügel', chart: 'strahl', view: 'prear', set: { tas: 110, pwr: 90, np: 1020, e1: 'run' }, show: { forces: true, angles: false, flow: true },
    html: '<p>Der Propeller beschleunigt die Luft nach hinten. Im Strahl ist der Staudruck höher als in der freien Strömung:</p><div class="fx">q<sub>Strahl</sub> / q<sub>∞</sub> = 1 + T / (q<sub>∞</sub> · A)</div><p>Bei niedriger Fahrt und hoher Leistung ist der Effekt gross. Der Flügel hinter dem Propeller trägt dann mehr (<b>angeblasener Flügel</b>): Leistung erhöhen verringert die Sinkrate, Leistung wegnehmen kostet Auftrieb.</p><p>Der Strahl dreht sich mit dem Propeller (<b>Drall</b>). Bei Rechtsdrehung von hinten gesehen trifft der obere Teil das Seitenleitwerk von links und drückt das Heck nach rechts: Die Nase giert nach links. Beim T-Leitwerk liegt das Höhenleitwerk über dem Strahl und bleibt weitgehend ungestört.</p><p class="try">Erhöhe die Leistung bei kleiner Fahrt und beobachte die Strahllinien und das Diagramm.</p>' },
  { id: 'eis', no: 6, name: 'Vereisung und pneumatische Enteisung', chart: 'eis', view: 'pwing', set: { tas: 180, pwr: 70, np: 850, e1: 'run', ice: 0.6 }, show: { forces: false, angles: false, flow: false },
    html: '<p>Schon wenige Millimeter raues Eis an der Vorderkante stören die Umströmung stark. Der maximale Auftriebsbeiwert sinkt, der Flügel überzieht bei <b>kleinerem Anstellwinkel</b> und oft ohne gewohnte Vorwarnung, der Widerstand steigt.</p><p>Die Dash 8-400 sprengt Eis mit <b>pneumatischen Boots</b> ab: Kammern aus Gummi werden zyklisch mit Zapfluft aufgeblasen. Weil der Stallschutz auf den sauberen Flügel abgestimmt ist, schaltet die Besatzung bei Vereisung <b>Ref Speeds INCR</b>: höhere Anfluggeschwindigkeiten und eine früher einsetzende Stallwarnung.</p><p class="key"><span style="--c:#56c2f0">sauberer Flügel</span> <span style="--c:#dc3c3d">vereister Flügel</span></p><p class="try">Erhöhe den Eisansatz, dann «Boots aufblasen». Das Eis bricht ab, die rote Kurve springt zurück.</p>' }
];
/* ---------- Szene: Pfeile, Bögen, Linien ---------- */
const POF = new T.Group(); scene.add(POF); POF.visible = false;
function pArrow(col) {
  const m = new T.MeshBasicMaterial({ color: new T.Color(col), depthTest: false, transparent: true, opacity: 0.95, toneMapped: false });
  const g = new T.Group(), sh = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 10), m), hd = new T.Mesh(new T.ConeGeometry(1, 1, 14), m);
  sh.renderOrder = hd.renderOrder = 20; g.add(sh, hd); POF.add(g); return { g, sh, hd };
}
function setArrow(a, from, dir, len, w) {
  w = w || 0.06; if (len < 0.02) { a.g.visible = false; return; } a.g.visible = true;
  const d = dir.clone().normalize(), hl = Math.min(len * 0.4, w * 5);
  a.g.position.copy(from); a.g.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  a.sh.scale.set(w, len - hl, w); a.sh.position.set(0, (len - hl) / 2, 0); a.hd.scale.set(w * 2.4, hl, w * 2.4); a.hd.position.set(0, len - hl / 2, 0);
}
function pLine(col, n) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array((n || 64) * 3), 3));
  const l = new T.Line(g, new T.LineBasicMaterial({ color: new T.Color(col), depthTest: false, transparent: true, toneMapped: false })); l.renderOrder = 21; l.frustumCulled = false; POF.add(l); return l;
}
function setLine(l, pts) { const p = l.geometry.attributes.position, n = pts.length; for (let i = 0; i < p.count; i++) { const q = pts[Math.min(i, n - 1)]; p.setXYZ(i, q.x, q.y, q.z); } p.needsUpdate = true; l.visible = n > 1; }
function arcPts(c0, a, b, r, ang0, ang1, n) { const o = []; n = n || 32; for (let i = 0; i <= n; i++) { const t = lerp(ang0, ang1, i / n); o.push(c0.clone().addScaledVector(a, Math.cos(t) * r).addScaledVector(b, Math.sin(t) * r)); } return o; }
const PA = { rot: pArrow(PCOL.rot), tas: pArrow(PCOL.tas), res: pArrow(PCOL.res), thrL: pArrow(PCOL.thr), thrR: pArrow(PCOL.thr), drag: pArrow(PCOL.drag), dragL: pArrow(PCOL.drag), rud: pArrow(PCOL.rud) };
const PL = { chord: pLine(PCOL.chord, 2), plane: pLine('#8c9cab', 2), phi: pLine(PCOL.res, 33), alpha: pLine(PCOL.chord, 33), yaw: pLine(PCOL.yaw, 41), foil: pLine(PCOL.chord, 61), scale: pLine('#8c9cab', 61), bmark: pLine(PCOL.rot, 2), yawHead: pLine(PCOL.yaw, 3) };
/* Propellerstrahl als Schraubenlinien hinter beiden Propellern */
const SLIP = []; SIDES.forEach(side => { for (let k = 0; k < 3; k++) SLIP.push({ l: pLine(0x9fdcff, 120), side, k }); });
/* Eisansatz an der Flügelvorderkante */
const ICE = (function () {
  const g = []; SIDES.forEach(side => { [[1.47, 3.78], [5.04, ST - 0.18]].forEach(r => { g.push(gridGeo(stepsBy(r[0], r[1], 0.15), range(0, TAU, 10), (s, a) => { const p = foilPt(W, s, 0, true, side), rr = 0.055 * (1 + 0.35 * Math.sin(s * 9.1) * Math.sin(s * 3.3)) * (1 + 0.25 * Math.sin(a * 3 + s * 17)); return [p[0] - 0.02 + Math.cos(a) * rr * 0.8, p[1] + Math.sin(a) * rr + 0.012, p[2]]; })); }); });
  const m = new T.Mesh(merge(g), new T.MeshStandardMaterial({ color: lin(0xe9f4ff), roughness: 0.35, metalness: 0, transparent: true, opacity: 0.9, side: T.DoubleSide })); POF.add(m); return m;
})();
/* Beschriftungen */
const pofLblEl = $('pofLabels'), PLB = {};
function plbl(id, cls) { const d = document.createElement('div'); d.className = 'plbl ' + (cls || ''); pofLblEl.appendChild(d); PLB[id] = { d, p: V(), on: false }; return PLB[id]; }
['rot', 'tas', 'res', 'chord', 'phi', 'alpha', 'thrL', 'thrR', 'drag', 'dragL', 'yaw', 'rud', 'beta', 'pf', 'swirl'].forEach(k => plbl(k, ['phi', 'alpha', 'beta'].indexOf(k) >= 0 ? 'ang' : ''));
function setLbl(id, p, txt, col) { const L = PLB[id]; L.on = true; L.p.copy(p); if (L.t !== txt) { L.d.innerHTML = txt; L.t = txt; } L.d.style.setProperty('--c', col || '#8c9cab'); }
function drawPofLabels(w, h) {
  const top = PHONE.matches ? 70 : 130;
  Object.keys(PLB).forEach(k => {
    const L = PLB[k]; if (!L.on) { L.d.style.visibility = 'hidden'; return; }
    _v.copy(L.p).project(camera); if (_v.z > 1) { L.d.style.visibility = 'hidden'; return; }
    const x = clamp((_v.x + 1) / 2 * w, 8, w - L.d.offsetWidth - 8), y = clamp((1 - _v.y) / 2 * h, top, h - 80);
    L.d.style.visibility = 'visible'; L.d.style.transform = 'translate(' + Math.round(x + 6) + 'px,' + Math.round(y - 10) + 'px)';
  });
}
/* ---------- Kamera der Lektionen ---------- */
const PCL = V(XP, YP, ZN);
const PVIEWS = {
  pprop: { p: PCL.clone().add(V(-0.75, R75 + 7.5, -0.85)), t: PCL.clone().add(V(-0.7, R75, -0.9)) },
  pfront: { p: V(-3.6, 1.9, ZN + 2.2), t: PCL.clone().add(V(0, 0, -0.6)) },
  ptop: { p: V(17.0, 66, 0.01), t: V(17.0, 0, 0) },
  p34: { p: V(-13, 8.5, 24), t: V(14.2, 0.8, 0) },
  pside: { p: V(16.4, 1.4, 46), t: V(16.4, 1.4, 0) },
  prear: { p: V(46, 9, 16), t: V(18, 1.6, 0) },
  pwing: { p: V(6.6, 4.3, 13.2), t: V(14.2, 1.95, 8.4) }
};
function pofView(v, dur) {
  S.pview = v; const lv = v === 'lesson' ? (S.les ? S.les.view : 'p34') : v, w = PVIEWS[lv]; if (!w) return;
  if (camera.fov !== 30) { camera.fov = 30; camera.updateProjectionMatrix(); }
  flyTo(w.p.clone(), w.t.clone(), dur);
  document.querySelectorAll('#pofCam button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
}
$('pofCam').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pofView(b.dataset.v); });
$('pofShow').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; PF.show[b.dataset.k] = !PF.show[b.dataset.k]; syncPof(); });

/* ---------- Lektionen laden, Regler ---------- */
const lesListEl = $('lesList'), lesTextEl = $('lesText');
LESSONS.forEach((l, i) => { const li = document.createElement('li'); li.innerHTML = '<button type="button" data-i="' + i + '"><span>' + l.no + '</span>' + esc(l.name) + '</button>'; lesListEl.appendChild(li); l.btn = li.firstChild; });
lesListEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) loadLesson(LESSONS[+b.dataset.i]); });
function loadLesson(l, dur) {
  S.les = l; LESSONS.forEach(x => x.btn.setAttribute('aria-current', x === l));
  Object.assign(PF, { tas: 150, pwr: 80, np: 1020, pl: 50, phi: 0, ice: 0, e1: 'run', boots: false }, l.set); PF.show = Object.assign({}, l.show);
  lesTextEl.innerHTML = '<h2>' + esc(l.name) + '</h2><p class="sub">Lektion ' + l.no + ' von ' + LESSONS.length + '</p>' + l.html;
  S.chart = l.chart; syncPof(); pofView('lesson', dur);
}
const SLD = [['pTas', 'tas', v => Math.round(v) + ' kt'], ['pPwr', 'pwr', v => Math.round(v) + ' %'], ['pNp', 'np', v => Math.round(v)], ['pPl', 'pl', v => plTxt(v / 100)], ['pPhi', 'phi', v => (v > 0 ? '+' : '') + nf(v, 1) + '°'], ['pIce', 'ice', v => Math.round(v * 100) + ' %']];
SLD.forEach(s => $(s[0]).addEventListener('input', e => { let v = +e.target.value; if (s[1] === 'ice') v /= 100; PF[s[1]] = v; if (s[1] === 'pl') PF.pwr = clamp((v / 100 - FL_IDLE) / (1 - FL_IDLE) * 100, 0, 100); syncPof(); }));
[['pE1run', 'run'], ['pE1wind', 'wind'], ['pE1fth', 'feather']].forEach(q => $(q[0]).addEventListener('click', () => { PF.e1 = q[1]; syncPof(); }));
$('pBoots').addEventListener('click', () => { PF.boots = true; PF.bootT = 0; syncPof(); });
$('pofReset').addEventListener('click', () => { if (S.les) loadLesson(S.les); });
$('chartSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.chart = b.dataset.c; syncPof(); } });

/* Flugzeugzustand aus den Reglern */
function pofApply() {
  const L = S.les ? S.les.id : '', ground = L === 'cs' && PF.pl / 100 < FL_IDLE;
  A.air = !ground; A.gear = A.gearT = ground ? 0 : 1; A.flap = A.flapT = L === 'strahl' ? 15 : 0; A.door = A.doorT = 0; A.gs = A.gsT = 0; A.tas = PF.tas;
  A.roll = 0; A.pitch = 0; A.yaw = L === 'asym' && PF.e1 !== 'run' ? clamp(yawReq(PF.tas, PF.e1) / yawAvail(PF.tas, PF.phi), 0, 1) : 0;
  const pp = propPt(PF.tas, PF.pwr, PF.np);
  ENG.forEach((e, i) => {
    const dead = i === 0 && PF.e1 !== 'run';
    e.on = true; e.nh = dead ? (PF.e1 === 'wind' ? 18 : 0) : 64 + 34 * PF.pwr / 100;
    if (L === 'cs') {
      const pl = PF.pl / 100; e.beta = dead && PF.e1 === 'feather' ? 80 : pl < FL_IDLE ? (pl < 0 ? lerp(0, -13, -pl) : lerp(2, 9, pl / FL_IDLE)) : pp.beta; e.np = dead && PF.e1 === 'feather' ? 0 : PF.np;
    } else { e.beta = dead ? (PF.e1 === 'feather' ? 80 : 18) : pp.beta; e.np = dead ? (PF.e1 === 'feather' ? 0 : 640) : PF.np; }
    e.tq = dead ? 0 : 7 + 88 * PF.pwr / 100; e.itt = dead ? 200 : 430 + 380 * PF.pwr / 100;
  });
}
function syncPof() {
  SLD.forEach(s => { const v = PF[s[1]]; $(s[0]).value = s[1] === 'ice' ? Math.round(v * 100) : v; $(s[0] + 'O').textContent = s[2](v); });
  const L = S.les ? S.les.id : '';
  /* nur die Regler zeigen, die in der Lektion wirken */
  const use = { prop: ['pTas', 'pPwr', 'pNp'], cs: ['pPl', 'pNp'], schub: ['pTas', 'pPwr'], asym: ['pTas', 'pPhi'], strahl: ['pTas', 'pPwr'], eis: ['pIce'] }[L] || [];
  SLD.forEach(s => { $(s[0]).closest('.sl').style.display = use.indexOf(s[0]) >= 0 ? '' : 'none'; });
  $('pE1run').closest('.blk').querySelector('.grid-btn').style.display = L === 'asym' || L === 'cs' || L === 'strahl' ? '' : 'none';
  $('pE1run').closest('.blk').querySelector('h3').style.display = L === 'asym' || L === 'cs' || L === 'strahl' ? '' : 'none';
  $('pBoots').style.display = L === 'eis' ? '' : 'none';
  [['pE1run', 'run'], ['pE1wind', 'wind'], ['pE1fth', 'feather']].forEach(q => $(q[0]).setAttribute('aria-pressed', PF.e1 === q[1]));
  document.querySelectorAll('#pofShow button').forEach(b => b.setAttribute('aria-pressed', !!PF.show[b.dataset.k]));
  document.querySelectorAll('#chartSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.chart));
  pofApply(); pofScene(); drawChart(); drawHud(); dirty = true;
}

/* ---------- 3D-Überlagerungen ---------- */
let swT = 0;
function pofScene() {
  Object.keys(PLB).forEach(k => { PLB[k].on = false; PLB[k].d.classList.remove('warn'); });
  Object.keys(PA).forEach(k => { PA[k].g.visible = false; }); Object.keys(PL).forEach(k => { PL[k].visible = false; });
  SLIP.forEach(s => { s.l.visible = false; });
  const L = S.les ? S.les.id : '', pp = propPt(PF.tas, PF.pwr, PF.np);
  ICE.visible = PF.ice > 0.01; ICE.material.opacity = 0.35 + 0.6 * PF.ice; const ks = 0.3 + 0.7 * PF.ice; ICE.scale.set(1, 1, 1);
  ICE.material.color.setRGB(0.85, 0.92 * ks + 0.05, 1);
  /* Geschwindigkeitsdreieck am oberen Blatt des linken Propellers bei 75 % Radius */
  if ((L === 'prop' || L === 'cs') && PF.show.angles) {
    const e = ENG[0], bd = L === 'cs' ? e.beta : pp.beta, b = bd * D2R, P0 = PCL.clone().add(V(0, R75, 0)), k = 0.011;
    const ur = pp.u * k, vt = pp.V * k, ex = V(-1, 0, 0), ez = V(0, 0, -1);
    if (L === 'prop') {
      setArrow(PA.rot, P0, ez, ur, 0.025); setLbl('rot', P0.clone().addScaledVector(ez, ur + 0.1), 'ω·r ' + Math.round(pp.u) + ' m/s', PCOL.rot);
      setArrow(PA.tas, P0.clone().addScaledVector(ez, ur), ex, vt, 0.025); setLbl('tas', P0.clone().addScaledVector(ez, ur).addScaledVector(ex, vt * 0.6), 'TAS ' + Math.round(PF.tas) + ' kt', PCOL.tas);
      const rd = ez.clone().multiplyScalar(ur).addScaledVector(ex, vt); setArrow(PA.res, P0, rd, rd.length(), 0.02); setLbl('res', P0.clone().addScaledVector(rd, 0.45).add(V(0.3, 0, 0)), 'Bahn des Blatts', PCOL.res);
      const ph = Math.atan2(vt, ur);
      setLine(PL.phi, arcPts(P0, ez, ex, 0.7, 0, ph, 32)); setLbl('phi', P0.clone().addScaledVector(ez, 0.75 * Math.cos(ph / 2)).addScaledVector(ex, 0.75 * Math.sin(ph / 2)), 'φ ' + nf(pp.phi, 1) + '°', PCOL.res);
      setLine(PL.alpha, arcPts(P0, ez, ex, 1.15, ph, b, 32)); setLbl('alpha', P0.clone().addScaledVector(ez, 1.2 * Math.cos((ph + b) / 2)).addScaledVector(ex, 1.2 * Math.sin((ph + b) / 2)), 'α ' + nf(pp.alpha, 1) + '°', PCOL.chord);
    }
    const cd = ez.clone().multiplyScalar(Math.cos(b)).addScaledVector(ex, Math.sin(b)), nrm = V(-Math.cos(b), 0, Math.sin(b)).multiplyScalar(-1);
    setLine(PL.chord, [P0.clone().addScaledVector(cd, -0.6), P0.clone().addScaledVector(cd, 1.9)]); setLbl('chord', P0.clone().addScaledVector(cd, 1.95), 'Sehne β ' + nf(bd, 1) + '°', PCOL.chord);
    setLine(PL.plane, [P0.clone().addScaledVector(ez, -0.6), P0.clone().addScaledVector(ez, 2.6)]);
    /* Profilschnitt des Blatts (vergrössert) */
    const ch = 0.8, pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60, w = Math.abs(2 * u - 1), f = 1 - Math.cos(w * PI / 2), t = 0.10 * nacaT(f) * (u > 0.5 ? 1 : -1) + camb(f, 0.04); pts.push(P0.clone().addScaledVector(cd, (0.5 - f) * ch + 0.2).addScaledVector(nrm, t * ch)); }
    setLine(PL.foil, pts);
  }
  if (L === 'cs') {
    /* Blattwinkel-Skala vor dem linken Propeller: 0° = Drehebene, 90° = in Flugrichtung */
    const c0 = PCL.clone().add(V(-0.1, R75, 0)), r = 1.4, ez = V(0, 0, -1), ex = V(-1, 0, 0), b = ENG[0].beta;
    setLine(PL.scale, arcPts(c0, ez, ex, r, -15 * D2R, 85 * D2R, 60));
    const d = ez.clone().multiplyScalar(Math.cos(b * D2R)).addScaledVector(ex, Math.sin(b * D2R));
    setLine(PL.bmark, [c0, c0.clone().addScaledVector(d, r + 0.3)]);
    setLbl('beta', c0.clone().addScaledVector(d, r + 0.45), 'β ' + nf(b, 0) + '° · ' + (b > 70 ? 'Segelstellung' : b < -1 ? 'Reverse' : PF.pl / 100 < FL_IDLE ? 'Beta (Boden)' : 'Constant Speed'), PCOL.rot);
  }
  /* Schub- und Widerstandspfeile */
  if ((L === 'schub' || L === 'asym' || L === 'strahl') && PF.show.forces) {
    const sc = 1 / 9000, tR = pp.T, tL = PF.e1 === 'run' ? pp.T : 0, pf = L === 'asym' ? 0.45 : 0;
    const pR = V(XP - 0.9, YP, -ZN - pf), pLp = V(XP - 0.9, YP, ZN - pf);
    setArrow(PA.thrR, pR, V(-1, 0, 0), tR * sc, 0.08); setLbl('thrR', pR.clone().add(V(-tR * sc, 0.4, 0)), 'Schub ' + nf(tR / 1000, 0) + ' kN', PCOL.thr);
    if (tL > 0) { setArrow(PA.thrL, pLp, V(-1, 0, 0), tL * sc, 0.08); setLbl('thrL', pLp.clone().add(V(-tL * sc, 0.4, 0)), 'Schub ' + nf(tL / 1000, 0) + ' kN', PCOL.thr); }
    else { const dd = deadDrag(PF.tas, PF.e1); setArrow(PA.dragL, V(XP + 0.3, YP, ZN), V(1, 0, 0), Math.max(0.25, dd * sc * 2), 0.08); setLbl('dragL', V(XP + 1.4, YP + 0.5, ZN + 0.6), (PF.e1 === 'wind' ? 'Windmühle ' : 'Segelstellung ') + nf(dd / 1000, 1) + ' kN', PCOL.drag); }
    if (L === 'schub') { const D = dragA(PF.tas, 0); setArrow(PA.drag, V(17.0, 0.6, 0), V(1, 0, 0), D * sc * 2, 0.08); setLbl('drag', V(17.0 + D * sc * 2, 0.9, 0), 'Widerstand ' + nf(D / 1000, 0) + ' kN', PCOL.drag); }
    if (L === 'asym' && PF.e1 !== 'run') {
      const cg = V(14.5, 1.3, 0), nr = yawReq(PF.tas, PF.e1), na = yawAvail(PF.tas, PF.phi);
      const arc = arcPts(cg, V(-1, 0, 0), V(0, 0, 1), 4.0, -0.35, 0.9, 40); setLine(PL.yaw, arc);
      const e0 = arc[arc.length - 1], e1 = arc[arc.length - 3]; setLine(PL.yawHead, [e0.clone().add(V(0.35, 0, -0.25)), e0, e1.clone().add(V(-0.1, 0, -0.45))]);
      setLbl('yaw', e0.clone().add(V(0, 0.4, 0.3)), 'Giermoment ' + nf(nr / 1000, 0) + ' kNm', PCOL.yaw);
      const fr = Math.min(nr, na) / 17; setArrow(PA.rud, V(30.7, VT.base + 2.4, 0), V(0, 0, 1), fr * sc * 2.5, 0.07); setLbl('rud', V(30.7, VT.base + 2.9, fr * sc * 2.5 + 0.3), nr > na ? 'Ruder reicht nicht' : 'Ruderkraft', nr > na ? '#dc3c3d' : PCOL.rud);
      PLB.rud.d.classList.toggle('warn', nr > na);
      setLbl('pf', V(XP, YP - 1.2, -ZN - 0.5), 'Schubachse nach rechts versetzt (P-Faktor)', PCOL.thr);
    }
  }
  if (L === 'strahl' && PF.show.flow) setLbl('swirl', V(28.2, VT.base + 1.7, 0.8), 'Drall trifft das Seitenleitwerk von links', '#9fdcff');
  POF.visible = S.mode === 'pof';
}
function pofSlip(dt) {
  if (!(PF.show.flow && S.les)) { SLIP.forEach(s => { s.l.visible = false; }); return false; }
  swT += dt; const pp = propPt(PF.tas, PF.pwr, PF.np), vs = Math.sqrt(Math.max(0, pp.V * pp.V + 2 * pp.T / (RHO0 * ADISC))), pitch = TAU * Math.max(6, vs) / Math.max(10, pp.w) * 1.8;
  SLIP.forEach(s => {
    if (s.side > 0 && PF.e1 !== 'run') { s.l.visible = false; return; }
    const pts = [], c0 = V(XP, YP, ZN * s.side), r0 = PR_R * 0.62;
    for (let i = 0; i < 120; i++) { const x = i * 0.16, a = -(x / pitch * TAU) - s.k * TAU / 3 - swT * 1.5, r = r0 * (1 - 0.18 * sstep(0, 3, x)); pts.push(V(c0.x + x, c0.y + Math.cos(a) * r, c0.z + Math.sin(a) * r)); }
    setLine(s.l, pts);
  });
  return true;
}
/* ---------- Werte oben links ---------- */
function drawHud() {
  const L = S.les ? S.les.id : '', pp = propPt(PF.tas, PF.pwr, PF.np), it = [];
  it.push(['TAS', Math.round(PF.tas) + ' kt']); it.push(['NP', Math.round(ENG[1].np) + ' U/min']);
  if (L === 'prop' || L === 'cs') { it.push(['Helix φ', nf(pp.phi, 1) + '°']); it.push(['Blatt β', nf(ENG[1].beta, 1) + '°']); if (L === 'prop') it.push(['Blatt-α', nf(pp.alpha, 1) + '°']); it.push(['ω·r (75 %)', Math.round(pp.u) + ' m/s']); }
  if (L === 'schub' || L === 'strahl') { it.push(['Schub je Tw.', nf(pp.T / 1000, 1) + ' kN']); it.push(['Leistung je Tw.', Math.round(pp.P / 1000) + ' kW']); it.push(['Widerstand', nf(dragA(PF.tas) / 1000, 1) + ' kN']); }
  if (L === 'schub') it.push(['V_md', Math.round(VMD) + ' kt']);
  if (L === 'strahl') it.push(['q Strahl / q', nf(1 + pp.T / (0.5 * RHO0 * Math.max(1, pp.V * pp.V) * ADISC), 2)]);
  if (L === 'asym') { it.push(['Giermoment', nf(yawReq(PF.tas, PF.e1) / 1000, 0) + ' kNm']); it.push(['Ruder max.', nf(yawAvail(PF.tas, PF.phi) / 1000, 0) + ' kNm']); it.push(['V_mca', Math.round(vmca(PF.e1, PF.phi)) + ' kt']); }
  if (L === 'eis') { it.push(['Eisansatz', Math.round(PF.ice * 100) + ' %']); it.push(['C_L max', nf(lerp(1.62, 1.12, PF.ice), 2)]); it.push(['α Stall', nf(lerp(15.5, 9.5, PF.ice), 1) + '°']); }
  const st = [];
  if (L === 'asym') { if (PF.e1 === 'run') st.push(['info', 'i', 'Beide Triebwerke laufen: kein Giermoment']); else { const v = vmca(PF.e1, PF.phi); st.push(PF.tas < v ? ['crit', '!', 'Unter V_mca: Richtung nicht zu halten'] : ['good', '✓', 'Richtung mit Seitenruder haltbar']); st.push(['info', 'i', PF.e1 === 'wind' ? 'Propeller windmühlt' : 'Segelstellung']); } }
  if (L === 'cs') { const b = ENG[1].beta; st.push(ENG[0].beta > 70 ? ['warn', '!', 'Triebwerk 1 in Segelstellung'] : b < -1 ? ['ser', '!', 'Reverse, nur am Boden'] : PF.pl / 100 < FL_IDLE ? ['warn', '!', 'Beta-Bereich, nur am Boden'] : ['good', '✓', 'Constant Speed im Flug']); }
  if (L === 'prop') st.push(pp.alpha > 7.5 ? ['warn', '!', 'hohe Blattbelastung'] : ['good', '✓', 'Blatt im guten α-Bereich']);
  if (L === 'eis' && PF.ice > 0.3) st.push(['ser', '!', 'Ref Speeds INCR wählen']);
  const sub = s => esc(s).replace(/_(\w+)/, '<sub>$1</sub>');
  $('pofHud').innerHTML = '<dl>' + it.map(x => '<div><dt>' + sub(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>').join('') + '</dl>' + (st.length ? '<div class="st">' + st.map(s => '<span class="' + s[0] + '"><b>' + s[1] + '</b>' + sub(s[2]) + '</span>').join('') + '</div>' : '');
}

/* ---------- Diagramm ---------- */
const pcEl = $('pc'), pcq = pcEl.getContext('2d'), pcTip = $('pcTip');
const KF_T = '500 11px "Barlow", Arial, sans-serif', KF_L = '600 11px "Barlow Condensed", Arial, sans-serif';
let CHM = null;
function drawChart() {
  if (S.mode !== 'pof') return;
  const box = $('pcBox').getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(200, box.width), h = Math.max(150, box.height);
  pcEl.width = w * dpr; pcEl.height = h * dpr; const q = pcq; q.setTransform(dpr, 0, 0, dpr, 0, 0); q.clearRect(0, 0, w, h);
  const m = { l: 40, r: 10, t: 10, b: 30 }, pw = w - m.l - m.r, ph = h - m.t - m.b;
  const chf = CHARTS[S.chart]; if (!chf) return; const d = chf();
  const X = x => m.l + (x - d.x[0]) / (d.x[1] - d.x[0]) * pw, Y = y => m.t + ph - (y - d.y[0]) / (d.y[1] - d.y[0]) * ph;
  q.strokeStyle = '#27394b'; q.lineWidth = 1; q.font = KF_T; q.fillStyle = '#8c9cab';
  d.xt.forEach(t => { q.beginPath(); q.moveTo(X(t), m.t); q.lineTo(X(t), m.t + ph); q.stroke(); q.textAlign = 'center'; q.fillText(String(t).replace('.', ','), X(t), h - m.b + 14); });
  d.yt.forEach(t => { q.beginPath(); q.moveTo(m.l, Y(t)); q.lineTo(m.l + pw, Y(t)); q.stroke(); q.textAlign = 'right'; q.fillText(String(t).replace('.', ','), m.l - 5, Y(t) + 4); });
  q.font = KF_L; q.textAlign = 'right'; q.fillText(d.xl, m.l + pw, h - 3); q.save(); q.translate(11, m.t); q.rotate(-PI / 2); q.textAlign = 'right'; q.fillText(d.yl, 0, 0); q.restore();
  (d.bands || []).forEach(b => { q.fillStyle = b.c; q.fillRect(X(b.x0), m.t, X(b.x1) - X(b.x0), ph); q.fillStyle = '#cbd5de'; q.font = KF_L; q.textAlign = 'center'; q.fillText(b.t, (X(b.x0) + X(b.x1)) / 2, m.t + 16 + (b.dy || 0)); });
  q.save(); q.beginPath(); q.rect(m.l, m.t, pw, ph); q.clip();
  d.lines.forEach(L => { q.strokeStyle = L.c; q.lineWidth = L.w || 2; q.setLineDash(L.dash ? [5, 4] : []); q.beginPath(); L.pts.forEach((p, i) => i ? q.lineTo(X(p[0]), Y(p[1])) : q.moveTo(X(p[0]), Y(p[1]))); q.stroke(); });
  q.setLineDash([]);
  (d.vlines || []).forEach(v => { q.strokeStyle = v.c; q.lineWidth = 1.2; q.setLineDash([3, 3]); q.beginPath(); q.moveTo(X(v.x), m.t); q.lineTo(X(v.x), m.t + ph); q.stroke(); q.setLineDash([]); q.fillStyle = v.c; q.font = KF_L; q.textAlign = X(v.x) > m.l + pw - 80 ? 'right' : 'left'; q.fillText(v.t.replace(/_/g, ''), X(v.x) + (q.textAlign === 'right' ? -3 : 3), m.t + ph - 6 - (v.dy || 0)); });
  (d.dots || []).forEach(p => { q.fillStyle = p.c; q.strokeStyle = '#121b25'; q.lineWidth = 2; q.beginPath(); q.arc(X(p.x), Y(p.y), 5, 0, TAU); q.fill(); q.stroke(); });
  q.restore();
  $('pcLeg').innerHTML = d.lines.filter(L => L.n).map(L => '<span><i class="' + (L.dash ? 'dash' : '') + '" style="--c:' + L.c + '"></i>' + L.n + '</span>').join('');
  $('pcCap').innerHTML = d.cap || ''; $('pcSub').textContent = d.sub || '';
  CHM = { d, m, pw };
}
const fnPts = (x0, x1, f, n) => range(x0, x1, n || 80).map(x => [x, f(x)]);
const CHARTS = {
  blatt: () => {
    const fix = 32, pp = propPt(PF.tas, PF.pwr, PF.np);
    return { x: [0, 360], y: [-20, 70], xt: [0, 60, 120, 180, 240, 300, 360], yt: [-20, 0, 20, 40, 60], xl: 'TAS in kt', yl: 'Winkel in °', sub: '75 % Radius, NP ' + Math.round(PF.np),
      lines: [{ n: 'Helixwinkel φ', c: PCOL.res, pts: fnPts(0, 360, t => propPt(t, PF.pwr, PF.np).phi) }, { n: 'Blattwinkel β (Constant Speed)', c: PCOL.chord, pts: fnPts(0, 360, t => propPt(t, PF.pwr, PF.np).beta) },
        { n: 'α bei festem β = 32°', c: PCOL.rot, dash: true, pts: fnPts(0, 360, t => fix - propPt(t, PF.pwr, PF.np).phi) }],
      dots: [{ x: PF.tas, y: pp.phi, c: PCOL.res }, { x: PF.tas, y: pp.beta, c: PCOL.chord }],
      cap: 'Mit fester Steigung fällt der Anstellwinkel des Blatts bei steigender Fahrt (gestrichelt), bei kleiner Fahrt wird er zu gross. Der Constant-Speed-Propeller führt β mit φ mit, α bleibt klein und günstig.' };
  },
  bereich: () => {
    const b = ENG[0].beta;
    return { x: [-20, 90], y: [0, 1], xt: [-20, 0, 20, 40, 60, 80], yt: [], xl: 'Blattwinkel β in ° (Lehrwerte)', yl: '', sub: 'Bereiche des Blattwinkels',
      bands: [{ x0: -15, x1: -1, c: 'rgba(220,60,61,.22)', t: 'Reverse', dy: 36 }, { x0: -1, x1: 10, c: 'rgba(251,179,21,.18)', t: 'Beta (Boden)', dy: 18 }, { x0: 10, x1: 60, c: 'rgba(10,172,35,.16)', t: 'Flugbereich, Constant Speed' }, { x0: 76, x1: 86, c: 'rgba(140,156,171,.25)', t: 'Feather', dy: 18 }],
      lines: [], vlines: [{ x: b, c: '#ffb224', t: 'β ' + nf(b, 0) + '°' }],
      cap: 'Flight Idle trennt den Flugbereich vom Beta-Bereich. Darunter steuert der Power Lever den Blattwinkel direkt, nur am Boden erlaubt. Die Winkel sind gerundete Lehrwerte, keine Herstellerdaten.' };
  },
  schub: () => {
    const v = PF.tas, D = t => dragA(t) / 1000, Tt = t => 2 * thrTP(t, PF.pwr) / 1000, Tj = t => 2 * 0.62 * thrTP(60, 100) / 1000 * (1 - 0.0011 * t);
    let vmax = 0; for (let t = 100; t <= 400; t += 1) if (Tt(t) >= D(t)) vmax = t;
    return { x: [0, 360], y: [0, 140], xt: [0, 60, 120, 180, 240, 300, 360], yt: [0, 40, 80, 120], xl: 'TAS in kt (Meereshöhe)', yl: 'Kraft in kN', sub: 'Leistung ' + Math.round(PF.pwr) + ' %',
      lines: [{ n: 'Schub Turboprop (2 Tw.)', c: PCOL.thr, pts: fnPts(5, 360, Tt) }, { n: 'Schub Jet (Vergleich)', c: '#8c9cab', dash: true, pts: fnPts(0, 360, Tj) }, { n: 'Widerstand', c: PCOL.drag, pts: fnPts(70, 360, D) }],
      vlines: [{ x: VMD * 0.76, c: '#56c2f0', t: 'V_mp', dy: 22 }, { x: VMD, c: '#ffb224', t: 'V_md' }].concat(vmax && vmax < 360 ? [{ x: vmax, c: PCOL.thr, t: 'V_max', dy: 28 }] : []),
      dots: [{ x: v, y: Tt(v), c: PCOL.thr }, { x: Math.max(70, v), y: D(Math.max(70, v)), c: PCOL.drag }],
      cap: 'Der Schub der Wellenturbine T = η·P/V fällt mit der Fahrt, der Jet-Schub bleibt fast gleich. Beste Reichweite des Propellerflugzeugs bei V<sub>md</sub> (' + Math.round(VMD) + ' kt EAS), längste Flugdauer bei V<sub>mp</sub>. Vereinfachtes Modell, 27 t.' };
  },
  vmca: () => {
    const st = PF.e1 === 'run' ? 'wind' : PF.e1, v = vmca(st, PF.phi);
    return { x: [60, 220], y: [0, 400], xt: [60, 100, 140, 180, 220], yt: [0, 100, 200, 300, 400], xl: 'Fahrt in kt', yl: 'Giermoment in kNm', sub: 'Ausfall links, rechts Startleistung',
      lines: [{ n: 'Giermoment, windmühlend', c: PCOL.drag, w: st === 'wind' ? 2.5 : 1.2, dash: st !== 'wind', pts: fnPts(60, 220, t => yawReq(t, 'wind') / 1000) }, { n: 'Giermoment, Segelstellung', c: PCOL.yaw, w: st === 'feather' ? 2.5 : 1.2, dash: st !== 'feather', pts: fnPts(60, 220, t => yawReq(t, 'feather') / 1000) },
        { n: 'Rudermoment max. (φ ' + nf(PF.phi, 1) + '°)', c: PCOL.rud, pts: fnPts(60, 220, t => yawAvail(t, PF.phi) / 1000) }],
      vlines: [{ x: v, c: '#ffb224', t: 'Vmca ' + Math.round(v) + ' kt' }], dots: [{ x: PF.tas, y: yawReq(PF.tas, st) / 1000, c: '#e8e8e8' }],
      cap: 'Links vom Schnittpunkt reicht das Seitenruder nicht mehr. Segelstellung senkt das Giermoment und damit V<sub>mca</sub>, ebenso bis 5° Querlage zum laufenden Triebwerk. Lehrmodell, keine zugelassenen Werte.' };
  },
  strahl: () => {
    const r = (t, p) => { const pp = propPt(t, p, PF.np); return 1 + pp.T / (0.5 * RHO0 * Math.max(1, pp.V * pp.V) * ADISC); };
    return { x: [60, 300], y: [1, 3], xt: [60, 120, 180, 240, 300], yt: [1, 1.5, 2, 2.5, 3], xl: 'TAS in kt', yl: 'q im Strahl / q frei', sub: 'Staudruck im Propellerstrahl',
      lines: [{ n: 'Leistung ' + Math.round(PF.pwr) + ' %', c: PCOL.thr, pts: fnPts(60, 300, t => r(t, PF.pwr)) }, { n: '100 %', c: '#8c9cab', dash: true, pts: fnPts(60, 300, t => r(t, 100)) }, { n: '30 %', c: '#56c2f0', dash: true, pts: fnPts(60, 300, t => r(t, 30)) }],
      dots: [{ x: clamp(PF.tas, 60, 300), y: r(clamp(PF.tas, 60, 300), PF.pwr), c: PCOL.thr }],
      cap: 'Bei kleiner Fahrt und hoher Leistung ist der Staudruck hinter dem Propeller ein Mehrfaches der freien Strömung: Der Flügel im Strahl trägt mehr, Leitwerksteile im Strahl wirken stärker.' };
  },
  eis: () => ({ x: [0, 20], y: [0, 1.8], xt: [0, 4, 8, 12, 16, 20], yt: [0, 0.5, 1, 1.5], xl: 'Anstellwinkel α in °', yl: 'C_L', sub: 'Flügel ohne Klappen',
    lines: [{ n: 'sauber', c: '#56c2f0', pts: fnPts(0, 20, a => iceCL(a, 0), 120) }, { n: 'Eisansatz ' + Math.round(PF.ice * 100) + ' %', c: PCOL.drag, pts: fnPts(0, 20, a => iceCL(a, PF.ice), 120) }],
    vlines: [{ x: lerp(15.5, 9.5, PF.ice), c: PCOL.drag, t: 'Stall vereist', dy: 14 }, { x: 15.5, c: '#56c2f0', t: 'Stall sauber' }],
    cap: 'Eis senkt C<sub>L max</sub> und den Anstellwinkel des Strömungsabrisses. Die Stallwarnung ist auf den sauberen Flügel abgestimmt, deshalb Ref Speeds INCR. Qualitatives Modell.' })
};
pcEl.addEventListener('pointermove', e => {
  if (!CHM) return; const r = pcEl.getBoundingClientRect(), x = e.clientX - r.left, d = CHM.d; if (!d.lines.length) { pcTip.hidden = true; return; }
  const xv = d.x[0] + (x - CHM.m.l) / CHM.pw * (d.x[1] - d.x[0]); if (xv < d.x[0] || xv > d.x[1]) { pcTip.hidden = true; return; }
  const rows = d.lines.map(L => { let best = L.pts[0]; L.pts.forEach(p => { if (Math.abs(p[0] - xv) < Math.abs(best[0] - xv)) best = p; }); return '<i style="--c:' + L.c + '"></i>' + (L.n || '') + ': ' + nf(best[1], best[1] < 10 ? 2 : 0); });
  pcTip.innerHTML = nf(xv, 0) + ' · ' + d.xl.split(' in ')[0] + '<br>' + rows.join('<br>'); pcTip.hidden = false;
  pcTip.style.transform = 'translate(' + Math.max(0, Math.min(x + 12, r.width - 210)) + 'px, 8px)';
});
pcEl.addEventListener('pointerleave', () => { pcTip.hidden = true; });

/* ---------- Moduswechsel ---------- */
function setMode(m) {
  if (m === S.mode) return; const prev = S.mode; S.mode = m; document.body.dataset.mode = m; document.body.dataset.rp = '';
  document.querySelectorAll('#modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
  if (prev === 'pof') { ENV.g.visible = true; POF.visible = false; sun.castShadow = true; setPhase('park'); ENG.forEach(e => Object.assign(e, { nh: 0, np: 0, tq: 0, itt: 15, beta: 80 })); A.gear = A.gearT; A.flap = A.flapT; A.door = A.doorT; }
  if (m === 'pof') {
    select(null); runPreset(PRESETS[0], 0); ENV.g.visible = false; sun.castShadow = false; setInside(false);
    loadLesson(S.les || LESSONS[0]); POF.visible = true;
  }
  if (m === 'sys') { select(null); showSysDoc(S.doc || SYSDOC[0]); }
  if (m === 'model') { S.doc = null; runPreset(PRESETS[0]); }
  if (PHONE.matches) setTab('teile');
  setTimeout(() => { onResize(); drawChart(); }, 30); shadowDirty = true; dirty = true;
}
$('modes').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setMode(b.dataset.m); });
window.addEventListener('resize', () => { if (S.mode === 'pof') drawChart(); });
let docT = 0;
function modeFrame(dt) {
  if (S.mode === 'sys') { docT += dt; if (docT > 0.5) { docT = 0; syncDocLive(); } }
  if (S.mode !== 'pof') return false;
  pofApply();
  let act = pofSlip(dt);
  if (PF.boots) { PF.bootT = (PF.bootT || 0) + dt; A.deice = true; if (PF.bootT > 1.0 && PF.ice > 0) { PF.ice = Math.max(0, PF.ice - dt * 1.2); syncPof(); } if (PF.bootT > 3.5) { PF.boots = false; A.deice = false; } act = true; }
  /* Propeller steht in den Lektionen mit Blattschnitt, sonst dreht er */
  const still = S.les && (S.les.id === 'prop' || S.les.id === 'cs');
  if (still) ENG.forEach(e => { e.ang = 0; });
  return act || !still;
}
/* ====================== START ====================== */
FUEL.plane.constant = lerp(1.38, 2.06, A.fuel / 100);
runPreset(PRESETS[0], 0);
setPhase('park');
syncCtl(); syncLive(true); renderInfo(); applyAnim(); drawDU(1);
$('load').classList.add('done');
window.D8 = { camera, controls, scene, renderer, comps, byId, T, A, S, ENG, HY, ANIM, goView, runPreset, setPhase, select, focusComp, PRESETS, syncCtl,
  setMode, loadLesson, LESSONS, pofView, PF, syncPof, SYSDOC, showSysDoc, touch: () => { shadowDirty = true; dirty = true; }, geo: { halfW, FT, FB, FW, fpt } };
requestAnimationFrame(frame);
window.READY = true;
}
function start() { try { init(); } catch (e) { console.error('INITERR ' + (e && e.stack || e)); var el = document.getElementById('err'); if (el) { el.style.display = 'flex'; } var l = document.getElementById('load'); if (l) l.classList.add('done'); } }
var fl = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 40px "Barlow Condensed"'), document.fonts.load('600 40px "Montserrat"')]) : Promise.resolve();
Promise.race([fl, new Promise(function (r) { setTimeout(r, 1800); })]).then(function () { requestAnimationFrame(function () { setTimeout(start, 30); }); }, function () { setTimeout(start, 30); });
})();
